# Scripture Memory — MVP

An Expo (React Native) app for memorizing scripture, with lock-screen-style
notification reminders, a swipeable daily learning queue, categories, and
mastered-verse history — synced to Postgres via Supabase.

## 1. Install

```bash
npm install
```

If Expo complains about package versions not matching your SDK, run:

```bash
npx expo install --fix
```

## 2. Set up Supabase (your Postgres + auth, no custom backend needed)

1. Create a free project at https://supabase.com.
2. In the SQL Editor, run everything in `supabase/schema.sql`.
3. In Project Settings → API, copy the **Project URL** and **anon public key**.
4. Copy `.env.example` to `.env` and fill those two values in.

## 3. Run it

```bash
npx expo start
```

Scan the QR code with Expo Go on your phone (notifications need a real
device, not the web preview).

## 4. What's here

- `app/` — screens, file-based routing via expo-router (auth, then 4 tabs:
  Today, Add, Categories, History)
- `src/lib/supabase.ts` — Postgres + auth client
- `src/lib/bibleApi.ts` — fetches verse text by reference from bible-api.com
- `src/lib/db.ts` — local SQLite cache (offline-first) + notification ID tracking
- `src/lib/notifications.ts` — schedules the repeating lock-screen reminders
- `src/theme/` — the manuscript-style design tokens (Lora + Inter, the color palette)
- `widgets/android/` — Phase 2 scaffold for a real native widget (not part of MVP)

## 5. Known limits of this MVP (by design, see the plan doc)

- "Lock screen" today = rich local notifications, not a true OS widget.
  A real widget needs a native build — see `widgets/android/README.md` for
  Android, and a Mac+Xcode for iOS (not attempted here).
- Bible API is bible-api.com (free, no key). If you want more translations
  (NIV, ESV, etc.) later, swap `src/lib/bibleApi.ts` for scripture.api.bible.
- This was generated in one pass without a real device/build to test
  against — expect to fix small things (a missing import, a type nit) on
  first run. Nothing here is exotic; it should be a quick fix if something
  breaks.
