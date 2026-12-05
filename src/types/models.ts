export type CardThemeId =
  | 'ocean'
  | 'midnight'
  | 'emerald'
  | 'crimson'
  | 'gold'
  | 'violet'
  | 'titanium';

export interface CardThemePalette {
  id: CardThemeId;
  name: string;
  primaryBg: string;
  secondaryBg: string;
  accent: string;
  border: string;
  textColor: string;
  subTextColor: string;
  badgeBg: string;
}

export type CardNetwork = 'VISA' | 'JCB' | 'Mastercard' | 'AMEX';

export type AppColorPresetId = 'lavender' | 'ocean' | 'sage' | 'sand' | 'rose';

export type AppearanceMode = 'system' | 'light' | 'dark';

export interface FeatureWishItem {
  id: string;
  category: string;
  content: string;
  createdAt: string;
}

export interface CreditCard {
  id: string;
  bankName: string;
  cardName: string;
  network?: CardNetwork;
  lastFour?: string;
  theme: CardThemeId;
  note?: string;
  createdAt: string;
}

export type ScheduleType = 'monthly' | 'weekly' | 'once';

export type QuotaLimitType = 'unlimited' | 'yearly' | 'total';

export interface RegistrationRecord {
  id: string;
  /** Period identifier, e.g. '2026-12', '2026-W49', 'once:2026-12-12', or 'manual-2026-...' */
  periodKey: string;
  /** Calendar year used for per-card annual quota tracking (e.g. 2026) */
  year: number;
  registeredAt: string;
  note?: string;
  isManualBackfill?: boolean;
}

export interface PromoEvent {
  id: string;
  cardId: string;
  title: string;
  rewardSummary: string;
  registrationUrl?: string;
  scheduleType: ScheduleType;
  /** Primary day 1..31 when scheduleType === 'monthly' (kept for backward compatibility) */
  dayOfMonth?: number;
  /** Multiple days 1..31 in a month, e.g. [1, 11, 21] for JCB 3-wave monthly registration */
  daysOfMonth?: number[];
  /** 0 (Sun) .. 6 (Sat) when scheduleType === 'weekly' */
  dayOfWeek?: number;
  /** 'YYYY-MM-DD' when scheduleType === 'once' */
  onceDate?: string;
  /** 0..23 */
  hour: number;
  /** 0..59 */
  minute: number;
  /** Minutes before event to send notification, e.g. [30, 10, 5, 1, 0] */
  reminderOffsets: number[];
  /** Per-card registration quota rule */
  quotaType: QuotaLimitType;
  /** Maximum allowed registrations per year ('yearly') or across campaign ('total') */
  maxQuota?: number;
  /** Historical registration records */
  registrations: RegistrationRecord[];
  /** Whether push reminders are active */
  enabled: boolean;
  /** Optional text (e.g. ID note / promo code / card memo) for 1-tap copy before registration */
  quickCopyText?: string;
  notes?: string;
  createdAt: string;
}

export interface QuotaStatus {
  isLimited: boolean;
  quotaType: QuotaLimitType;
  targetYear: number;
  used: number;
  max: number | null;
  remaining: number | null;
  isExhausted: boolean;
  progressRatio: number;
  badgeText: string;
  detailText: string;
}

export interface ScheduledReminderItem {
  id: string;
  promoId: string;
  cardId: string;
  promoTitle: string;
  cardLabel: string;
  eventDateIso: string;
  triggerDateIso: string;
  offsetMinutes: number;
  title: string;
  subtitle: string;
  body: string;
  registrationUrl?: string;
}

export type PromoFilterTab = 'all' | 'upcoming' | 'pending' | 'quota';
