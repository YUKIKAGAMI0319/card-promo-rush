import * as Notifications from 'expo-notifications';
import { AndroidImportance, IosAuthorizationStatus } from 'expo-notifications';
import { Platform } from 'react-native';

import type { CreditCard, PromoEvent, ScheduledReminderItem } from '@/types/models';
import { buildNotificationPlan } from '@/utils/promo-engine';
import { JCB_EASYCARD_REGISTRATION_URL } from '@/utils/seed-data';

let handlerConfigured = false;
let syncQueue: Promise<unknown> = Promise.resolve();
let latestSyncTicket = 0;

export function configureForegroundNotifications(): void {
  if (handlerConfigured || Platform.OS === 'web') return;
  handlerConfigured = true;

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export type NotificationPermState = 'granted' | 'denied' | 'undetermined' | 'web';

export async function getNotificationPermissionState(): Promise<NotificationPermState> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (window.Notification.permission === 'granted') return 'granted';
      if (window.Notification.permission === 'denied') return 'denied';
      return 'undetermined';
    }
    return 'web';
  }

  try {
    const settings = await Notifications.getPermissionsAsync();
    if (settings.granted || settings.ios?.status === IosAuthorizationStatus.PROVISIONAL) {
      return 'granted';
    }
    if (!settings.canAskAgain && settings.status === 'denied') {
      return 'denied';
    }
    return settings.status === 'denied' ? 'denied' : 'undetermined';
  } catch {
    return 'undetermined';
  }
}

export async function requestNotificationPermissionAsync(): Promise<NotificationPermState> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      const res = await window.Notification.requestPermission();
      return res === 'granted' ? 'granted' : res === 'denied' ? 'denied' : 'undetermined';
    }
    return 'web';
  }

  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('promo-rush', {
        name: '信用卡搶優惠提醒',
        importance: AndroidImportance.MAX,
        vibrationPattern: [0, 250, 200, 250],
        lightColor: '#6E5F93',
        sound: 'default',
      });
    }

    const result = await Notifications.requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowBadge: true,
        allowSound: true,
      },
    });

    if (result.granted || result.ios?.status === IosAuthorizationStatus.PROVISIONAL) {
      return 'granted';
    }
    return result.status === 'denied' ? 'denied' : 'undetermined';
  } catch {
    return 'undetermined';
  }
}

export async function syncLocalNotificationsAsync(
  promos: PromoEvent[],
  cards: CreditCard[],
  maxOffsetsPerPromo?: number
): Promise<{ plan: ScheduledReminderItem[]; scheduledCount: number; stale?: boolean }> {
  const plan = buildNotificationPlan(promos, cards, new Date(), 60, maxOffsetsPerPromo);

  if (Platform.OS === 'web') {
    return { plan, scheduledCount: 0 };
  }

  const ticket = ++latestSyncTicket;

  const runSync = async (): Promise<{
    plan: ScheduledReminderItem[];
    scheduledCount: number;
    stale?: boolean;
  }> => {
    if (ticket !== latestSyncTicket) {
      return { plan, scheduledCount: 0, stale: true };
    }

    const perm = await getNotificationPermissionState();
    if (perm !== 'granted' || ticket !== latestSyncTicket) {
      return { plan, scheduledCount: 0, stale: ticket !== latestSyncTicket };
    }

    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      if (ticket !== latestSyncTicket) {
        return { plan, scheduledCount: 0, stale: true };
      }

      let count = 0;
      for (const item of plan) {
        if (ticket !== latestSyncTicket) {
          return { plan, scheduledCount: count, stale: true };
        }
        const triggerDate = new Date(item.triggerDateIso);
        if (triggerDate.getTime() <= Date.now() + 1500) continue;

        await Notifications.scheduleNotificationAsync({
          identifier: item.id,
          content: {
            title: item.title,
            subtitle: item.subtitle,
            body: item.body,
            sound: 'default',
            interruptionLevel: 'timeSensitive',
            data: {
              promoId: item.promoId,
              cardId: item.cardId,
              registrationUrl: item.registrationUrl ?? '',
            },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: triggerDate,
            channelId: Platform.OS === 'android' ? 'promo-rush' : undefined,
          },
        });
        count += 1;
      }

      return { plan, scheduledCount: count };
    } catch {
      return { plan, scheduledCount: 0 };
    }
  };

  const nextTask = syncQueue.then(runSync, runSync);
  syncQueue = nextTask.then(
    () => undefined,
    () => undefined
  );
  return nextTask;
}

export async function sendTestNotificationIn3SecondsAsync(): Promise<{
  ok: boolean;
  message: string;
}> {
  const perm = await requestNotificationPermissionAsync();

  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && 'Notification' in window && perm === 'granted') {
      setTimeout(() => {
        new window.Notification('倒數 5 分鐘搶優惠！（測試提醒）', {
          body: 'JCB 晶緻悠遊卡｜自動加值 10% 回饋即將開搶，點擊即可開啟銀行登錄網頁！',
        });
      }, 3000);
      return { ok: true, message: '已排程！3 秒後將彈出瀏覽器測試通知。' };
    }
    return {
      ok: false,
      message: '請在 iPhone 的 Expo Go 開啟本 App，即可體驗原生 iOS 推播橫幅與響鈴提醒！',
    };
  }

  if (perm !== 'granted') {
    return {
      ok: false,
      message:
        Platform.OS === 'android'
          ? '尚未取得通知權限，請至系統「設定 > 應用程式 > 通知」開啟允許通知。'
          : '尚未取得 iOS 通知權限，請至「設定 > 通知 > Expo Go」開啟允許通知。',
    };
  }

  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '倒數 5 分鐘搶優惠！（測試提醒）',
        subtitle: 'JCB 晶緻悠遊卡 (8816)',
        body: '自動加值 10% 回饋將於 09:00 準時開搶（今年還可登錄 1 次），點擊立即前往！',
        sound: 'default',
        interruptionLevel: 'timeSensitive',
        data: {
          isTest: true,
          registrationUrl: JCB_EASYCARD_REGISTRATION_URL,
        },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 3,
        repeats: false,
        channelId: Platform.OS === 'android' ? 'promo-rush' : undefined,
      },
    });

    return {
      ok: true,
      message: '測試通知已排程！3 秒後將跳出提醒橫幅與提示音（前景或背景皆會顯示）。',
    };
  } catch {
    return {
      ok: false,
      message: '排程測試通知時發生錯誤，請確認系統通知權限後再試。',
    };
  }
}
