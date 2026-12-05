import type {
  CreditCard,
  PromoEvent,
  QuotaStatus,
  ScheduledReminderItem,
} from '@/types/models';

const WEEKDAY_NAMES_ZH = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'] as const;

export function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

export function formatTimeHHMM(hour: number, minute: number): string {
  return `${pad2(hour)}:${pad2(minute)}`;
}

export function getDaysInMonth(year: number, monthIndex0: number): number {
  return new Date(year, monthIndex0 + 1, 0).getDate();
}

/**
 * Returns sorted, unique days of the month (1..31) for a monthly promo,
 * supporting both multi-day (`daysOfMonth: [1, 11, 21]`) and legacy single-day (`dayOfMonth`).
 */
export function getMonthlyDays(promo: Pick<PromoEvent, 'dayOfMonth' | 'daysOfMonth'>): number[] {
  const raw =
    promo.daysOfMonth && promo.daysOfMonth.length > 0
      ? promo.daysOfMonth
      : [promo.dayOfMonth ?? 1];
  const valid = [...new Set(raw.map((d) => Math.min(31, Math.max(1, Math.floor(d)))))];
  valid.sort((a, b) => a - b);
  return valid.length > 0 ? valid : [1];
}

/**
 * Computes ISO week number & year for weekly period keys (e.g. '2026-W49').
 * Week starts on Monday per ISO-8601 so a weekly promo has one stable key per week.
 */
export function getIsoWeekYearAndNumber(date: Date): { weekYear: number; weekNumber: number } {
  const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const dayNr = (target.getDay() + 6) % 7; // Mon=0 .. Sun=6
  target.setDate(target.getDate() - dayNr + 3);
  const firstThursday = new Date(target.getFullYear(), 0, 4);
  const firstDayNr = (firstThursday.getDay() + 6) % 7;
  firstThursday.setDate(firstThursday.getDate() - firstDayNr + 3);
  const weekNumber = 1 + Math.round((target.getTime() - firstThursday.getTime()) / (7 * 86400_000));
  return { weekYear: target.getFullYear(), weekNumber };
}

/**
 * Generates the period key corresponding to a reference date for a promo.
 */
export function getPeriodKey(promo: PromoEvent, date: Date): string {
  if (promo.scheduleType === 'monthly') {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}`;
  }
  if (promo.scheduleType === 'weekly') {
    const { weekYear, weekNumber } = getIsoWeekYearAndNumber(date);
    return `${weekYear}-W${pad2(weekNumber)}`;
  }
  return `once:${promo.onceDate ?? 'single'}`;
}

export function getPeriodDisplayLabel(promo: PromoEvent, date: Date = new Date()): string {
  if (promo.scheduleType === 'monthly') {
    return `${date.getFullYear()}年${date.getMonth() + 1}月`;
  }
  if (promo.scheduleType === 'weekly') {
    const { weekNumber } = getIsoWeekYearAndNumber(date);
    return `本週 (第${weekNumber}週)`;
  }
  return '本次活動';
}

export function isRegisteredForPeriod(promo: PromoEvent, periodKey: string): boolean {
  return promo.registrations.some((r) => r.periodKey === periodKey);
}

/**
 * Calculates single-card annual ('yearly') or campaign-wide ('total') quota usage.
 */
export function getQuotaStatus(
  promo: PromoEvent,
  targetYear: number = new Date().getFullYear()
): QuotaStatus {
  if (promo.quotaType === 'unlimited' || !promo.maxQuota || promo.maxQuota <= 0) {
    const usedThisYear = promo.registrations.filter((r) => r.year === targetYear).length;
    return {
      isLimited: false,
      quotaType: 'unlimited',
      targetYear,
      used: usedThisYear,
      max: null,
      remaining: null,
      isExhausted: false,
      progressRatio: 0,
      badgeText: usedThisYear > 0 ? `今年已登錄 ${usedThisYear} 次` : '次數無上限',
      detailText: '不限年度登錄次數',
    };
  }

  const max = Math.max(1, Math.floor(promo.maxQuota));
  const used =
    promo.quotaType === 'yearly'
      ? promo.registrations.filter((r) => r.year === targetYear).length
      : promo.registrations.length;

  const remaining = Math.max(0, max - used);
  const isExhausted = used >= max;
  const progressRatio = Math.min(1, used / max);
  const scopePrefix = promo.quotaType === 'yearly' ? `${targetYear}年度` : '活動總額度';

  return {
    isLimited: true,
    quotaType: promo.quotaType,
    targetYear,
    used,
    max,
    remaining,
    isExhausted,
    progressRatio,
    badgeText: isExhausted
      ? `${scopePrefix}已滿 (${used}/${max})`
      : `${scopePrefix} ${used}/${max} 次 (剩 ${remaining} 次)`,
    detailText: isExhausted
      ? promo.quotaType === 'yearly'
        ? `已達單卡每年 ${max} 次上限，今年剩餘月份自動暫停鬧鐘，明年 1 月自動恢復`
        : `已達活動總上限 ${max} 次，自動暫停後續提醒`
      : `單卡${promo.quotaType === 'yearly' ? '每年' : '總共'}限登錄 ${max} 次，還可搶 ${remaining} 次`,
  };
}

function parseOnceDate(onceDate: string | undefined, hour: number, minute: number): Date | null {
  if (!onceDate) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(onceDate.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const dt = new Date(year, month, day, hour, minute, 0, 0);
  if (
    dt.getFullYear() !== year ||
    dt.getMonth() !== month ||
    dt.getDate() !== day
  ) {
    return null;
  }
  return dt;
}

/**
 * Computes the next `count` upcoming event occurrences after `fromDate`,
 * respecting short months, already-registered periods, and exhausted annual/total quotas.
 */
export function getUpcomingOccurrences(
  promo: PromoEvent,
  fromDate: Date = new Date(),
  count: number = 6
): Date[] {
  const results: Date[] = [];
  if (count <= 0) return results;

  if (promo.scheduleType === 'once') {
    const dt = parseOnceDate(promo.onceDate, promo.hour, promo.minute);
    if (!dt) return results;
    if (dt.getTime() <= fromDate.getTime()) return results;
    const periodKey = getPeriodKey(promo, dt);
    if (isRegisteredForPeriod(promo, periodKey)) return results;
    if (getQuotaStatus(promo, dt.getFullYear()).isExhausted) return results;
    return [dt];
  }

  if (promo.scheduleType === 'monthly') {
    const desiredDays = getMonthlyDays(promo);
    let cursorYear = fromDate.getFullYear();
    let cursorMonth = fromDate.getMonth();

    // Search up to 26 months ahead so even if current year's quota is full, next Jan is found!
    for (let i = 0; i < 26 && results.length < count; i++) {
      const daysInThisMonth = getDaysInMonth(cursorYear, cursorMonth);
      const clampedUniqueDays = [
        ...new Set(desiredDays.map((d) => Math.min(d, daysInThisMonth))),
      ].sort((a, b) => a - b);

      for (const clampedDay of clampedUniqueDays) {
        if (results.length >= count) break;
        const candidate = new Date(
          cursorYear,
          cursorMonth,
          clampedDay,
          promo.hour,
          promo.minute,
          0,
          0
        );

        if (candidate.getTime() > fromDate.getTime()) {
          const periodKey = getPeriodKey(promo, candidate);
          const quota = getQuotaStatus(promo, candidate.getFullYear());
          if (!isRegisteredForPeriod(promo, periodKey) && !quota.isExhausted) {
            results.push(candidate);
          }
        }
      }

      cursorMonth += 1;
      if (cursorMonth > 11) {
        cursorMonth = 0;
        cursorYear += 1;
      }
    }
    return results;
  }

  // Weekly schedule
  const targetDow = Math.min(6, Math.max(0, promo.dayOfWeek ?? 1));
  const startDay = new Date(
    fromDate.getFullYear(),
    fromDate.getMonth(),
    fromDate.getDate(),
    promo.hour,
    promo.minute,
    0,
    0
  );
  const diffDays = (targetDow - startDay.getDay() + 7) % 7;
  const firstCandidate = new Date(startDay);
  firstCandidate.setDate(firstCandidate.getDate() + diffDays);

  for (let weekOffset = 0; weekOffset < 60 && results.length < count; weekOffset++) {
    const candidate = new Date(firstCandidate);
    candidate.setDate(firstCandidate.getDate() + weekOffset * 7);

    if (candidate.getTime() > fromDate.getTime()) {
      const periodKey = getPeriodKey(promo, candidate);
      const quota = getQuotaStatus(promo, candidate.getFullYear());
      if (!isRegisteredForPeriod(promo, periodKey) && !quota.isExhausted) {
        results.push(candidate);
      }
    }
  }

  return results;
}

export function getNextOccurrence(promo: PromoEvent, fromDate: Date = new Date()): Date | null {
  const next = getUpcomingOccurrences(promo, fromDate, 1);
  return next[0] ?? null;
}

export interface ActiveRushState {
  isLiveNow: boolean;
  startedAt: Date | null;
  elapsedMinutes: number;
}

/**
 * Checks if `now` is within the 60-minute "Golden Rush Window" right after a scheduled start time,
 * AND the promo has not yet been marked as registered for that period or exhausted its quota.
 * Prevents a 09:00 promo from disappearing to "Next month" at 09:00:02 while the user is rushing!
 */
export function getActiveRushWindow(
  promo: PromoEvent,
  now: Date = new Date(),
  windowMinutes: number = 60
): ActiveRushState {
  if (!promo.enabled) {
    return { isLiveNow: false, startedAt: null, elapsedMinutes: 0 };
  }

  let candidateStart: Date | null = null;

  if (promo.scheduleType === 'once') {
    candidateStart = parseOnceDate(promo.onceDate, promo.hour, promo.minute);
  } else if (promo.scheduleType === 'monthly') {
    const desiredDays = getMonthlyDays(promo);
    // Check today's month and previous day's month (in case 23:30 promo crosses midnight into 00:15)
    for (const dayShift of [0, -1]) {
      const probe = new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayShift);
      const maxDay = getDaysInMonth(probe.getFullYear(), probe.getMonth());
      for (const desiredDay of desiredDays) {
        const clamped = Math.min(desiredDay, maxDay);
        const dt = new Date(
          probe.getFullYear(),
          probe.getMonth(),
          clamped,
          promo.hour,
          promo.minute,
          0,
          0
        );
        const diff = now.getTime() - dt.getTime();
        if (diff >= 0 && diff < windowMinutes * 60_000) {
          candidateStart = dt;
          break;
        }
      }
      if (candidateStart) break;
    }
  } else {
    // Weekly: check today and yesterday
    const targetDow = Math.min(6, Math.max(0, promo.dayOfWeek ?? 1));
    for (const dayShift of [0, -1]) {
      const probe = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + dayShift,
        promo.hour,
        promo.minute,
        0,
        0
      );
      if (probe.getDay() === targetDow) {
        const diff = now.getTime() - probe.getTime();
        if (diff >= 0 && diff < windowMinutes * 60_000) {
          candidateStart = probe;
          break;
        }
      }
    }
  }

  if (!candidateStart) {
    return { isLiveNow: false, startedAt: null, elapsedMinutes: 0 };
  }

  const elapsedMs = now.getTime() - candidateStart.getTime();
  if (elapsedMs < 0 || elapsedMs >= windowMinutes * 60_000) {
    return { isLiveNow: false, startedAt: null, elapsedMinutes: 0 };
  }

  const periodKey = getPeriodKey(promo, candidateStart);
  if (isRegisteredForPeriod(promo, periodKey)) {
    return { isLiveNow: false, startedAt: null, elapsedMinutes: 0 };
  }
  if (getQuotaStatus(promo, candidateStart.getFullYear()).isExhausted) {
    return { isLiveNow: false, startedAt: null, elapsedMinutes: 0 };
  }

  return {
    isLiveNow: true,
    startedAt: candidateStart,
    elapsedMinutes: Math.floor(elapsedMs / 60_000),
  };
}

export function formatScheduleLabel(promo: PromoEvent): string {
  const timeStr = formatTimeHHMM(promo.hour, promo.minute);
  if (promo.scheduleType === 'monthly') {
    const days = getMonthlyDays(promo);
    return `每月 ${days.join('、')} 號 ${timeStr}`;
  }
  if (promo.scheduleType === 'weekly') {
    const dow = WEEKDAY_NAMES_ZH[promo.dayOfWeek ?? 1] ?? '週一';
    return `每${dow} ${timeStr}`;
  }
  return `${promo.onceDate ?? '指定日期'} ${timeStr}`;
}

export function formatOffsetLabel(offsetMinutes: number): string {
  if (offsetMinutes <= 0) return '準點開搶';
  if (offsetMinutes === 60) return '前 1 小時';
  if (offsetMinutes % 60 === 0) return `前 ${offsetMinutes / 60} 小時`;
  return `前 ${offsetMinutes} 分鐘`;
}

export function formatDateTimeZh(date: Date): string {
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const dow = WEEKDAY_NAMES_ZH[date.getDay()];
  const time = formatTimeHHMM(date.getHours(), date.getMinutes());
  return `${m}/${d} (${dow}) ${time}`;
}

export interface CountdownParts {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isUrgent: boolean;
  shortLabel: string;
}

export function getCountdownParts(targetDate: Date, now: Date = new Date()): CountdownParts {
  const diff = Math.max(0, targetDate.getTime() - now.getTime());
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const isUrgent = diff <= 24 * 3600 * 1000;

  let shortLabel = '';
  if (days > 0) {
    shortLabel = `${days}天 ${hours}小時後`;
  } else if (hours > 0) {
    shortLabel = `${hours}小時 ${minutes}分後`;
  } else if (minutes > 0) {
    shortLabel = `${minutes}分 ${pad2(seconds)}秒後`;
  } else {
    shortLabel = `${seconds}秒後開搶！`;
  }

  return {
    totalMs: diff,
    days,
    hours,
    minutes,
    seconds,
    isUrgent,
    shortLabel,
  };
}

/**
 * Builds the exact rolling schedule of local push notifications across all enabled promos,
 * prioritizing the soonest triggers within iOS's 64-notification system limit.
 */
export function buildNotificationPlan(
  promos: PromoEvent[],
  cards: CreditCard[],
  now: Date = new Date(),
  maxNotifications: number = 60,
  maxOffsetsPerPromo?: number
): ScheduledReminderItem[] {
  const cardMap = new Map(cards.map((c) => [c.id, c]));
  const items: ScheduledReminderItem[] = [];
  const minFutureTime = now.getTime() + 2000;

  for (const promo of promos) {
    if (!promo.enabled) continue;
    const card = cardMap.get(promo.cardId);
    const cardLabel = card
      ? `${card.bankName} · ${card.cardName}${card.lastFour ? ` (${card.lastFour})` : ''}`
      : '信用卡優惠';

    const rawOffsets =
      promo.reminderOffsets.length > 0
        ? [...new Set(promo.reminderOffsets)].sort((a, b) => b - a)
        : [10, 0];

    // If Free tier caps offsets per promo (e.g. 2), keep the 2 closest-to-start alerts (e.g. [10, 0] or [5, 0])
    const offsets =
      maxOffsetsPerPromo && rawOffsets.length > maxOffsetsPerPromo
        ? rawOffsets.slice(rawOffsets.length - maxOffsetsPerPromo)
        : rawOffsets;

    const occurrences = getUpcomingOccurrences(promo, now, 4);
    for (const occ of occurrences) {
      const eventTimeStr = formatTimeHHMM(occ.getHours(), occ.getMinutes());
      const quota = getQuotaStatus(promo, occ.getFullYear());

      for (const offset of offsets) {
        const triggerDate = new Date(occ.getTime() - offset * 60_000);
        if (triggerDate.getTime() <= minFutureTime) continue;

        const title =
          offset === 0
            ? `🔥 現在開搶！${promo.title}`
            : `⏰ 倒數 ${offset} 分鐘搶優惠！${promo.title}`;

        const quotaHint =
          quota.isLimited && quota.remaining !== null
            ? promo.quotaType === 'total'
              ? `（活動總額還可登錄 ${quota.remaining} 次）`
              : `（今年還可登錄 ${quota.remaining} 次）`
            : '';

        const body =
          offset === 0
            ? `${cardLabel}｜${promo.rewardSummary} 現正開放登錄${quotaHint}，點擊立即前往搶登錄！`
            : `${cardLabel} 將於 ${eventTimeStr} 開放搶登錄（${promo.rewardSummary}）${quotaHint}，請先準備好網路與卡號！`;

        items.push({
          id: `${promo.id}_${occ.getTime()}_${offset}`,
          promoId: promo.id,
          cardId: promo.cardId,
          promoTitle: promo.title,
          cardLabel,
          eventDateIso: occ.toISOString(),
          triggerDateIso: triggerDate.toISOString(),
          offsetMinutes: offset,
          title,
          subtitle: cardLabel,
          body,
          registrationUrl: promo.registrationUrl,
        });
      }
    }
  }

  items.sort(
    (a, b) => new Date(a.triggerDateIso).getTime() - new Date(b.triggerDateIso).getTime()
  );

  return items.slice(0, maxNotifications);
}
