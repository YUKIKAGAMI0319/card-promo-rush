import { Paths, File } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import type { CreditCard, PromoEvent } from '@/types/models';
import { getMonthlyDays, getNextOccurrence, getQuotaStatus, pad2 } from '@/utils/promo-engine';

const ICS_WEEKDAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'] as const;

function formatIcsLocalDateTime(dt: Date): string {
  const y = dt.getFullYear();
  const m = pad2(dt.getMonth() + 1);
  const d = pad2(dt.getDate());
  const hh = pad2(dt.getHours());
  const mm = pad2(dt.getMinutes());
  return `${y}${m}${d}T${hh}${mm}00`;
}

function formatIcsUtcDateTime(dt: Date): string {
  const y = dt.getUTCFullYear();
  const m = pad2(dt.getUTCMonth() + 1);
  const d = pad2(dt.getUTCDate());
  const hh = pad2(dt.getUTCHours());
  const mm = pad2(dt.getUTCMinutes());
  const ss = pad2(dt.getUTCSeconds());
  return `${y}${m}${d}T${hh}${mm}${ss}Z`;
}

function escapeIcsText(raw: string): string {
  return raw
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

export function generateIcsContent(promos: PromoEvent[], cards: CreditCard[]): string {
  const cardMap = new Map(cards.map((c) => [c.id, c]));
  const now = new Date();
  const stamp = formatIcsUtcDateTime(now);

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CardPromoRush//iOS TW//ZH',
    'CALSCALE:GREGORIAN',
    'X-WR-CALNAME:卡優惠搶登錄鬧鐘',
  ];

  for (const promo of promos) {
    if (!promo.enabled) continue;
    const startDt = getNextOccurrence(promo, now);
    if (!startDt) continue;

    const endDt = new Date(startDt.getTime() + 15 * 60_000);
    const card = cardMap.get(promo.cardId);
    const cardTitle = card
      ? `${card.bankName} ${card.cardName}${card.lastFour ? ` (${card.lastFour})` : ''}`
      : '信用卡';
    const quota = getQuotaStatus(promo, startDt.getFullYear());

    const descParts = [
      `卡片：${cardTitle}`,
      `回饋：${promo.rewardSummary}`,
      quota.isLimited ? `額度：${quota.badgeText}` : '',
      promo.quickCopyText ? `快速備註/末四碼：${promo.quickCopyText}` : '',
      promo.registrationUrl ? `搶登錄網址：${promo.registrationUrl}` : '',
      promo.notes ? `攻略：${promo.notes}` : '',
    ].filter(Boolean);

    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${promo.id}@cardpromorush.local`);
    lines.push(`DTSTAMP:${stamp}`);
    lines.push(`DTSTART:${formatIcsLocalDateTime(startDt)}`);
    lines.push(`DTEND:${formatIcsLocalDateTime(endDt)}`);
    lines.push(`SUMMARY:${escapeIcsText(`🔥 搶優惠：${promo.title} (${cardTitle})`)}`);
    lines.push(`DESCRIPTION:${escapeIcsText(descParts.join('\n'))}`);
    if (promo.registrationUrl) {
      lines.push(`URL:${promo.registrationUrl}`);
    }

    if (promo.scheduleType === 'monthly') {
      lines.push(`RRULE:FREQ=MONTHLY;BYMONTHDAY=${getMonthlyDays(promo).join(',')}`);
    } else if (promo.scheduleType === 'weekly') {
      const byDay = ICS_WEEKDAYS[promo.dayOfWeek ?? 1] ?? 'MO';
      lines.push(`RRULE:FREQ=WEEKLY;BYDAY=${byDay}`);
    }

    const offsets = promo.reminderOffsets.length > 0 ? promo.reminderOffsets : [30, 5, 1];
    for (const offset of offsets) {
      lines.push('BEGIN:VALARM');
      lines.push('ACTION:DISPLAY');
      lines.push(
        `DESCRIPTION:${escapeIcsText(
          offset === 0
            ? `現在開搶！${promo.title}`
            : `距離「${promo.title}」開搶還有 ${offset} 分鐘！`
        )}`
      );
      lines.push(offset <= 0 ? 'TRIGGER:PT0S' : `TRIGGER:-PT${offset}M`);
      lines.push('END:VALARM');
    }

    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export async function exportPromosToCalendarIcsAsync(
  promos: PromoEvent[],
  cards: CreditCard[],
  filename: string = 'card-promo-reminders.ics'
): Promise<{ ok: boolean; message: string }> {
  const activePromos = promos.filter((p) => p.enabled && getNextOccurrence(p) !== null);
  if (activePromos.length === 0) {
    return { ok: false, message: '目前沒有開啟中的未來活動可匯出。' };
  }

  const icsContent = generateIcsContent(activePromos, cards);

  if (Platform.OS === 'web') {
    if (typeof document !== 'undefined') {
      const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return {
        ok: true,
        message: `已下載行事曆檔案（共 ${activePromos.length} 項活動），傳至 iPhone 點開即可匯入 iOS 行事曆！`,
      };
    }
    return { ok: false, message: '目前環境無法下載檔案。' };
  }

  try {
    const file = new File(Paths.cache, filename);
    await file.write(icsContent);
    const canShare = await Sharing.isAvailableAsync();
    if (!canShare) {
      return { ok: false, message: '此裝置目前不支援系統分享選單。' };
    }
    await Sharing.shareAsync(file.uri, {
      mimeType: 'text/calendar',
      UTI: 'com.apple.ical.ics',
      dialogTitle: '匯入 iOS 行事曆鬧鐘',
    });
    return {
      ok: true,
      message: '已開啟 iOS 分享選單，選擇「行事曆」即可一鍵加入系統級雙重鬧鐘！',
    };
  } catch {
    return { ok: false, message: '匯出行事曆時發生錯誤，請稍後再試。' };
  }
}
