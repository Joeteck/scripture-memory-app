import * as SQLite from "expo-sqlite";
import { Verse } from "@/types";

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

function getDb() {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync("scripture_memory.db");
  }
  return dbPromise;
}

/** Creates local tables on first launch. Call once at app startup. */
export async function initDb() {
  const db = await getDb();
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS verses_cache (
      id TEXT PRIMARY KEY,
      data TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS notification_map (
      verse_id TEXT PRIMARY KEY,
      notification_id TEXT NOT NULL
    );
  `);
}

/** Mirrors the latest known verse list locally so the app works offline. */
export async function cacheVerses(verses: Verse[]) {
  const db = await getDb();
  const now = new Date().toISOString();
  await db.withTransactionAsync(async () => {
    for (const v of verses) {
      await db.runAsync(
        `INSERT OR REPLACE INTO verses_cache (id, data, updated_at) VALUES (?, ?, ?)`,
        [v.id, JSON.stringify(v), now]
      );
    }
  });
}

export async function getCachedVerses(): Promise<Verse[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ data: string }>(
    `SELECT data FROM verses_cache ORDER BY updated_at DESC`
  );
  return rows.map((r) => JSON.parse(r.data) as Verse);
}

export async function removeCachedVerse(id: string) {
  const db = await getDb();
  await db.runAsync(`DELETE FROM verses_cache WHERE id = ?`, [id]);
}

/** Tracks which local notification belongs to which verse, so we can cancel it later. */
export async function saveNotificationId(verseId: string, notificationId: string) {
  const db = await getDb();
  await db.runAsync(
    `INSERT OR REPLACE INTO notification_map (verse_id, notification_id) VALUES (?, ?)`,
    [verseId, notificationId]
  );
}

export async function getNotificationId(verseId: string): Promise<string | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ notification_id: string }>(
    `SELECT notification_id FROM notification_map WHERE verse_id = ?`,
    [verseId]
  );
  return row?.notification_id ?? null;
}

export async function clearNotificationId(verseId: string) {
  const db = await getDb();
  await db.runAsync(`DELETE FROM notification_map WHERE verse_id = ?`, [verseId]);
}
