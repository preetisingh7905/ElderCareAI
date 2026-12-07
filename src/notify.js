import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true, shouldShowBanner: true, shouldShowList: true,
    shouldPlaySound: true, shouldSetBadge: false,
  }),
});

export async function setupNotifications() {
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Reminders', importance: Notifications.AndroidImportance.MAX,
      });
    }
  } catch (e) {
    console.log('Channel setup skip (Expo Go):', e?.message);
  }
  try {
    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  } catch (e) {
    return false;
  }
}

// "08:30" ya "20:00" (24 ghante wala format)
export function parseTime(t) {
  const m = /^(\d{1,2}):(\d{2})$/.exec((t || '').trim());
  if (!m) return null;
  const hour = +m[1], minute = +m[2];
  if (hour > 23 || minute > 59) return null;
  return { hour, minute };
}

// "05-12-2026" + "10:30" -> Date
export function parseDateTime(d, t) {
  const m = /^(\d{1,2})-(\d{1,2})-(\d{4})$/.exec((d || '').trim());
  const tm = parseTime(t);
  if (!m || !tm) return null;
  const date = new Date(+m[3], +m[2] - 1, +m[1], tm.hour, tm.minute);
  return isNaN(date.getTime()) ? null : date;
}

export function scheduleDaily(title, body, { hour, minute }) {
  return Notifications.scheduleNotificationAsync({
    content: { title, body, sound: true },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute },
  });
}

export async function scheduleOnce(title, body, date) {
  if (date <= new Date()) return null;
  return Notifications.scheduleNotificationAsync({
    content: { title, body, sound: true },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date },
  });
}

export const cancelReminder = (id) => (id ? Notifications.cancelScheduledNotificationAsync(id) : null);