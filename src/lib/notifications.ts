import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Platform } from "react-native";
import { Verse } from "@/types";
import { saveNotificationId, getNotificationId, clearNotificationId } from "./db";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/** Asks for permission once. Safe to call on every app launch. */
export async function ensureNotificationPermission(): Promise<boolean> {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("verse-reminders", {
      name: "Verse reminders",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 150],
    });
  }

  const existing = await Notifications.getPermissionsAsync();
  if (existing.status === "granted") return true;

  if (!Device.isDevice) {
    console.warn("Notifications need a physical device or a real simulator/emulator.");
  }

  const requested = await Notifications.requestPermissionsAsync();
  return requested.status === "granted";
}

/**
 * Schedules a repeating reminder that shows the verse text, at the verse's
 * own reminder_interval_minutes. This is today's "lock screen" experience —
 * the notification appears on the lock screen without unlocking the phone.
 */
export async function scheduleVerseReminder(verse: Verse) {
  // Cancel any existing reminder for this verse first, so editing the
  // interval doesn't stack duplicate notifications.
  await cancelVerseReminder(verse.id);

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: verse.reference,
      body: verse.content,
      data: { verseId: verse.id },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: Math.max(60, verse.reminder_interval_minutes * 60),
      repeats: true,
    },
  });

  await saveNotificationId(verse.id, id);
}

export async function cancelVerseReminder(verseId: string) {
  const existingId = await getNotificationId(verseId);
  if (existingId) {
    await Notifications.cancelScheduledNotificationAsync(existingId);
    await clearNotificationId(verseId);
  }
}
