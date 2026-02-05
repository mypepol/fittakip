import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { MealType } from '../types';

// ─── Bildirim Handler Ayarlari ───
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// ─── Identifier Olusturma ───
const IDENTIFIERS = {
  meal: (mealType: string) => `meal_reminder_${mealType}`,
  supplement: (name: string) => `supplement_reminder_${name.toLowerCase().replace(/\s+/g, '_')}`,
  weeklySummary: 'weekly_summary_reminder',
  weight: 'weight_reminder',
} as const;

// ─── Ogun Mesajlari ───
const MEAL_MESSAGES: Record<string, { title: string; body: string }> = {
  breakfast: {
    title: 'Kahvalti zamani!',
    body: 'Bugun ne yedin? Kahvaltini kaydetmeyi unutma.',
  },
  lunch: {
    title: 'Ogle yemegi zamani!',
    body: 'Ogle yemegini kaydetmeyi unutma.',
  },
  dinner: {
    title: 'Aksam yemegi zamani!',
    body: 'Aksam yemegini kaydetmeyi unutma.',
  },
};

// ─── Izin Isteme ───
async function requestPermissions(): Promise<boolean> {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();

    if (existingStatus === 'granted') {
      return true;
    }

    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  } catch (error) {
    console.error('Notification permission error:', error);
    return false;
  }
}

// ─── Izin Durumu Kontrolu ───
async function checkPermissions(): Promise<boolean> {
  try {
    const { status } = await Notifications.getPermissionsAsync();
    return status === 'granted';
  } catch (error) {
    console.error('Permission check error:', error);
    return false;
  }
}

// ─── Gunluk Tekrarlayan Bildirim Planlama (ortak) ───
async function scheduleDailyNotification(
  title: string,
  body: string,
  hour: number,
  minute: number,
  identifier: string,
): Promise<string | null> {
  try {
    // Oncekileri iptal et (ayni identifier ile)
    await Notifications.cancelScheduledNotificationAsync(identifier).catch(() => {});

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
      identifier,
    });

    return id;
  } catch (error) {
    console.error(`Schedule notification error (${identifier}):`, error);
    return null;
  }
}

// ─── Haftalik Tekrarlayan Bildirim Planlama (ortak) ───
async function scheduleWeeklyNotification(
  title: string,
  body: string,
  weekday: number, // 1=Pazar, 2=Pzt, ... 7=Cmt (expo convention)
  hour: number,
  minute: number,
  identifier: string,
): Promise<string | null> {
  try {
    await Notifications.cancelScheduledNotificationAsync(identifier).catch(() => {});

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday,
        hour,
        minute,
      },
      identifier,
    });

    return id;
  } catch (error) {
    console.error(`Schedule weekly notification error (${identifier}):`, error);
    return null;
  }
}

// ─── 1. Ogun Hatirlatmasi ───
async function scheduleMealReminder(
  mealType: 'breakfast' | 'lunch' | 'dinner',
  hour: number,
  minute: number,
): Promise<string | null> {
  const message = MEAL_MESSAGES[mealType];
  if (!message) return null;

  const identifier = IDENTIFIERS.meal(mealType);
  return scheduleDailyNotification(message.title, message.body, hour, minute, identifier);
}

// ─── 2. Supplement Hatirlatmasi ───
async function scheduleSupplementReminder(
  supplementName: string,
  hour: number,
  minute: number,
): Promise<string | null> {
  const identifier = IDENTIFIERS.supplement(supplementName);
  return scheduleDailyNotification(
    'Supplement zamani!',
    `${supplementName} alma zamani!`,
    hour,
    minute,
    identifier,
  );
}

// ─── 3. Haftalik Ozet (Pazar 20:00) ───
async function scheduleWeeklySummary(): Promise<string | null> {
  // expo-notifications'da weekday: 1 = Pazar
  return scheduleWeeklyNotification(
    'Haftalik ozetin hazir!',
    'Bu haftaki performansini gor.',
    1, // Pazar
    20,
    0,
    IDENTIFIERS.weeklySummary,
  );
}

// ─── 4. Kilo Hatirlatmasi (Pazartesi 09:00) ───
async function scheduleWeightReminder(): Promise<string | null> {
  // expo-notifications'da weekday: 2 = Pazartesi
  return scheduleWeeklyNotification(
    'Haftalik tarti zamani!',
    'Kilonu kaydet ve ilerlemeyi takip et.',
    2, // Pazartesi
    9,
    0,
    IDENTIFIERS.weight,
  );
}

// ─── 5. Belirli Bildirimi Iptal Et ───
async function cancelNotification(identifier: string): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(identifier);
  } catch (error) {
    console.error(`Cancel notification error (${identifier}):`, error);
  }
}

// ─── 6. Ogun Hatirlatmasini Iptal Et ───
async function cancelMealReminder(mealType: 'breakfast' | 'lunch' | 'dinner'): Promise<void> {
  await cancelNotification(IDENTIFIERS.meal(mealType));
}

// ─── 7. Supplement Hatirlatmasini Iptal Et ───
async function cancelSupplementReminder(supplementName: string): Promise<void> {
  await cancelNotification(IDENTIFIERS.supplement(supplementName));
}

// ─── 8. Haftalik Ozeti Iptal Et ───
async function cancelWeeklySummary(): Promise<void> {
  await cancelNotification(IDENTIFIERS.weeklySummary);
}

// ─── 9. Kilo Hatirlatmasini Iptal Et ───
async function cancelWeightReminder(): Promise<void> {
  await cancelNotification(IDENTIFIERS.weight);
}

// ─── 10. Tum Bildirimleri Iptal Et ───
async function cancelAllNotifications(): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (error) {
    console.error('Cancel all notifications error:', error);
  }
}

// ─── 11. Planlanmis Bildirimleri Listele ───
async function getScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
  try {
    return await Notifications.getAllScheduledNotificationsAsync();
  } catch (error) {
    console.error('Get scheduled notifications error:', error);
    return [];
  }
}

// ─── 12. Varsayilan Hatirlatmalari Kur ───
async function setupDefaultReminders(): Promise<void> {
  const hasPermission = await requestPermissions();
  if (!hasPermission) return;

  await Promise.all([
    scheduleMealReminder('breakfast', 8, 0),
    scheduleMealReminder('lunch', 12, 0),
    scheduleMealReminder('dinner', 19, 0),
    scheduleWeeklySummary(),
    scheduleWeightReminder(),
  ]);
}

// ─── Export ───
export const notificationService = {
  // Izinler
  requestPermissions,
  checkPermissions,

  // Planlama
  scheduleMealReminder,
  scheduleSupplementReminder,
  scheduleWeeklySummary,
  scheduleWeightReminder,
  setupDefaultReminders,

  // Iptal - spesifik
  cancelMealReminder,
  cancelSupplementReminder,
  cancelWeeklySummary,
  cancelWeightReminder,

  // Iptal - genel
  cancelNotification,
  cancelAllNotifications,

  // Sorgulama
  getScheduledNotifications,

  // Identifier'lar (disaridan erisim icin)
  IDENTIFIERS,
};
