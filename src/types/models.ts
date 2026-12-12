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

  periodKey: string;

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

  dayOfMonth?: number;

  daysOfMonth?: number[];

  dayOfWeek?: number;

  onceDate?: string;

  hour: number;

  minute: number;

  reminderOffsets: number[];

  quotaType: QuotaLimitType;

  maxQuota?: number;

  registrations: RegistrationRecord[];

  enabled: boolean;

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
