import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { cacheVerses, getCachedVerses } from "@/lib/db";
import { scheduleVerseReminder, cancelVerseReminder } from "@/lib/notifications";
import { fetchVerse } from "@/lib/bibleApi";
import { Category, Verse, VerseStatus } from "@/types";

export function useVerses(userId: string | null) {
  const [verses, setVerses] = useState<Verse[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const [{ data: verseRows, error: verseErr }, { data: catRows, error: catErr }] =
        await Promise.all([
          supabase.from("verses").select("*").order("created_at", { ascending: false }),
          supabase.from("categories").select("*").order("name"),
        ]);

      if (verseErr) throw verseErr;
      if (catErr) throw catErr;

      const fresh = (verseRows as Verse[]) ?? [];
      setVerses(fresh);
      setCategories((catRows as Category[]) ?? []);
      await cacheVerses(fresh);
    } catch (e) {
      // Offline or request failed — fall back to the local cache so the
      // 500-verse queue is still usable on a plane, weak signal, etc.
      console.warn("Falling back to local cache:", e);
      setVerses(await getCachedVerses());
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addVerse = useCallback(
    async (params: {
      reference: string;
      categoryId: string | null;
      reminderIntervalMinutes: number;
      translation?: string;
    }) => {
      if (!userId) throw new Error("Not signed in.");
      const result = await fetchVerse(params.reference, params.translation);

      const { data, error } = await supabase
        .from("verses")
        .insert({
          user_id: userId,
          reference: result.reference,
          content: result.text,
          translation: result.translation,
          category_id: params.categoryId,
          status: "learning",
          date_started: new Date().toISOString().slice(0, 10),
          reminder_interval_minutes: params.reminderIntervalMinutes,
        })
        .select()
        .single();

      if (error) throw error;

      const newVerse = data as Verse;
      await scheduleVerseReminder(newVerse);
      await refresh();
      return newVerse;
    },
    [userId, refresh]
  );

  const markStatus = useCallback(
    async (verseId: string, status: VerseStatus) => {
      const patch: Partial<Verse> =
        status === "mastered"
          ? { status, date_mastered: new Date().toISOString().slice(0, 10) }
          : { status, date_mastered: null };

      const { error } = await supabase.from("verses").update(patch).eq("id", verseId);
      if (error) throw error;

      if (status === "mastered") {
        await cancelVerseReminder(verseId);
      }
      await refresh();
    },
    [refresh]
  );

  const deleteVerse = useCallback(
    async (verseId: string) => {
      await cancelVerseReminder(verseId);
      const { error } = await supabase.from("verses").delete().eq("id", verseId);
      if (error) throw error;
      await refresh();
    },
    [refresh]
  );

  const addCategory = useCallback(
    async (name: string, color: string) => {
      if (!userId) throw new Error("Not signed in.");
      const { error } = await supabase.from("categories").insert({ user_id: userId, name, color });
      if (error) throw error;
      await refresh();
    },
    [userId, refresh]
  );

  const learning = verses.filter((v) => v.status === "learning");
  const mastered = verses.filter((v) => v.status === "mastered");

  return {
    verses,
    learning,
    mastered,
    categories,
    loading,
    refresh,
    addVerse,
    markStatus,
    deleteVerse,
    addCategory,
  };
}
