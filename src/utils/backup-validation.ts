import type { CardThemeId, CreditCard, PromoEvent, RegistrationRecord } from '@/types/models';

const VALID_CARD_THEMES: Set<string> = new Set<CardThemeId>([
  'ocean',
  'midnight',
  'emerald',
  'crimson',
  'gold',
  'violet',
  'titanium',
]);

const VALID_NETWORKS = new Set(['VISA', 'JCB', 'Mastercard', 'AMEX']);
const VALID_SCHEDULES = new Set(['monthly', 'weekly', 'once']);
const VALID_QUOTAS = new Set(['unlimited', 'yearly', 'total']);

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function sanitizeCard(raw: unknown): CreditCard | null {
  if (!isPlainObject(raw)) return null;
  if (typeof raw.id !== 'string' || !raw.id.trim()) return null;
  if (typeof raw.bankName !== 'string' || !raw.bankName.trim()) return null;
  if (typeof raw.cardName !== 'string' || !raw.cardName.trim()) return null;

  const theme =
    typeof raw.theme === 'string' && VALID_CARD_THEMES.has(raw.theme)
      ? (raw.theme as CardThemeId)
      : 'ocean';

  const network =
    typeof raw.network === 'string' && VALID_NETWORKS.has(raw.network)
      ? (raw.network as CreditCard['network'])
      : undefined;

  return {
    id: raw.id.trim(),
    bankName: raw.bankName.trim(),
    cardName: raw.cardName.trim(),
    network,
    lastFour: typeof raw.lastFour === 'string' ? raw.lastFour.trim() || undefined : undefined,
    theme,
    note: typeof raw.note === 'string' ? raw.note.trim() || undefined : undefined,
    createdAt:
      typeof raw.createdAt === 'string' && raw.createdAt
        ? raw.createdAt
        : new Date().toISOString(),
  };
}

function sanitizeRegistration(raw: unknown): RegistrationRecord | null {
  if (!isPlainObject(raw)) return null;
  if (typeof raw.id !== 'string' || !raw.id.trim()) return null;
  if (typeof raw.periodKey !== 'string' || !raw.periodKey.trim()) return null;
  if (typeof raw.year !== 'number' || !Number.isInteger(raw.year)) return null;

  return {
    id: raw.id.trim(),
    periodKey: raw.periodKey.trim(),
    year: raw.year,
    registeredAt:
      typeof raw.registeredAt === 'string' && raw.registeredAt
        ? raw.registeredAt
        : new Date().toISOString(),
    note: typeof raw.note === 'string' ? raw.note : undefined,
    isManualBackfill: typeof raw.isManualBackfill === 'boolean' ? raw.isManualBackfill : undefined,
  };
}

function sanitizePromo(raw: unknown): PromoEvent | null {
  if (!isPlainObject(raw)) return null;
  if (typeof raw.id !== 'string' || !raw.id.trim()) return null;
  if (typeof raw.cardId !== 'string' || !raw.cardId.trim()) return null;
  if (typeof raw.title !== 'string' || !raw.title.trim()) return null;
  if (typeof raw.scheduleType !== 'string' || !VALID_SCHEDULES.has(raw.scheduleType)) return null;
  if (typeof raw.hour !== 'number' || raw.hour < 0 || raw.hour > 23) return null;
  if (typeof raw.minute !== 'number' || raw.minute < 0 || raw.minute > 59) return null;

  const quotaType =
    typeof raw.quotaType === 'string' && VALID_QUOTAS.has(raw.quotaType)
      ? (raw.quotaType as PromoEvent['quotaType'])
      : 'unlimited';

  const rawDays = Array.isArray(raw.daysOfMonth)
    ? raw.daysOfMonth.filter(
        (d): d is number => typeof d === 'number' && Number.isInteger(d) && d >= 1 && d <= 31
      )
    : [];
  const dayOfMonth =
    typeof raw.dayOfMonth === 'number' &&
    Number.isInteger(raw.dayOfMonth) &&
    raw.dayOfMonth >= 1 &&
    raw.dayOfMonth <= 31
      ? raw.dayOfMonth
      : rawDays[0] ?? 1;
  const normalizedDays =
    rawDays.length > 0 ? [...new Set(rawDays)].sort((a, b) => a - b) : [dayOfMonth];

  const reminderOffsets = Array.isArray(raw.reminderOffsets)
    ? [
        ...new Set(
          raw.reminderOffsets.filter(
            (n): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 1440
          )
        ),
      ].sort((a, b) => b - a)
    : [10, 0];

  const registrations = Array.isArray(raw.registrations)
    ? raw.registrations
        .map(sanitizeRegistration)
        .filter((r): r is RegistrationRecord => r !== null)
    : [];

  return {
    id: raw.id.trim(),
    cardId: raw.cardId.trim(),
    title: raw.title.trim(),
    rewardSummary:
      typeof raw.rewardSummary === 'string' && raw.rewardSummary.trim()
        ? raw.rewardSummary.trim()
        : '限時限量登錄優惠',
    registrationUrl:
      typeof raw.registrationUrl === 'string' ? raw.registrationUrl.trim() || undefined : undefined,
    scheduleType: raw.scheduleType as PromoEvent['scheduleType'],
    dayOfMonth: normalizedDays[0],
    daysOfMonth: normalizedDays,
    dayOfWeek:
      typeof raw.dayOfWeek === 'number' && raw.dayOfWeek >= 0 && raw.dayOfWeek <= 6
        ? raw.dayOfWeek
        : 3,
    onceDate: typeof raw.onceDate === 'string' ? raw.onceDate : undefined,
    hour: Math.floor(raw.hour),
    minute: Math.floor(raw.minute),
    reminderOffsets: reminderOffsets.length > 0 ? reminderOffsets : [30, 5, 1],
    quotaType,
    maxQuota:
      quotaType === 'unlimited'
        ? undefined
        : typeof raw.maxQuota === 'number' && raw.maxQuota >= 1
          ? Math.floor(raw.maxQuota)
          : 3,
    registrations,
    enabled: typeof raw.enabled === 'boolean' ? raw.enabled : true,
    quickCopyText:
      typeof raw.quickCopyText === 'string' ? raw.quickCopyText.trim() || undefined : undefined,
    notes: typeof raw.notes === 'string' ? raw.notes.trim() || undefined : undefined,
    createdAt:
      typeof raw.createdAt === 'string' && raw.createdAt
        ? raw.createdAt
        : new Date().toISOString(),
  };
}

export function validateBackupPayload(rawJson: string):
  | { ok: true; cards: CreditCard[]; promos: PromoEvent[] }
  | { ok: false; message: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson.trim());
  } catch {
    return { ok: false, message: 'JSON 解析失敗，請確認貼上的備份碼完整無誤。' };
  }

  if (!isPlainObject(parsed) || !Array.isArray(parsed.cards) || !Array.isArray(parsed.promos)) {
    return { ok: false, message: '備份格式不正確，需包含 cards 與 promos 陣列資料。' };
  }

  const validCards: CreditCard[] = [];
  for (const item of parsed.cards) {
    const clean = sanitizeCard(item);
    if (!clean) {
      return { ok: false, message: '備份內的信用卡資料格式不完整，已取消匯入以保護現有資料。' };
    }
    validCards.push(clean);
  }

  const validPromos: PromoEvent[] = [];
  for (const item of parsed.promos) {
    const clean = sanitizePromo(item);
    if (!clean) {
      return { ok: false, message: '備份內的優惠活動資料格式不完整，已取消匯入以保護現有資料。' };
    }
    validPromos.push(clean);
  }

  return { ok: true, cards: validCards, promos: validPromos };
}
