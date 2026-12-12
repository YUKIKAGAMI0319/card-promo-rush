import popularPromoTemplatesJson from '@/data/popular-promo-templates.json';
import type {
  CardNetwork,
  CardThemeId,
  CardThemePalette,
  CreditCard,
  PromoEvent,
} from '@/types/models';

export const CARD_NETWORK_STYLES: Record<
  CardNetwork,
  { bg: string; text: string; border: string }
> = {
  VISA: {
    bg: '#1A1F71',
    text: '#FFFFFF',
    border: 'rgba(255, 255, 255, 0.32)',
  },
  JCB: {
    bg: '#0E7A3E',
    text: '#FFFFFF',
    border: 'rgba(255, 255, 255, 0.32)',
  },
  Mastercard: {
    bg: '#EB001B',
    text: '#FFFFFF',
    border: 'rgba(255, 255, 255, 0.32)',
  },
  AMEX: {
    bg: '#006FCF',
    text: '#FFFFFF',
    border: 'rgba(255, 255, 255, 0.32)',
  },
};

export const CARD_THEMES: Record<CardThemeId, CardThemePalette> = {
  ocean: {
    id: 'ocean',
    name: '晴空霧藍',
    primaryBg: '#DCEBFF',
    secondaryBg: '#93C5FD',
    accent: '#2563EB',
    border: 'rgba(59, 130, 246, 0.24)',
    textColor: '#1E3A5F',
    subTextColor: 'rgba(30, 58, 95, 0.72)',
    badgeBg: 'rgba(37, 99, 235, 0.12)',
  },
  midnight: {
    id: 'midnight',
    name: '晨霧石墨',
    primaryBg: '#E5E9F2',
    secondaryBg: '#CBD5E1',
    accent: '#475569',
    border: 'rgba(100, 116, 139, 0.26)',
    textColor: '#1E293B',
    subTextColor: 'rgba(30, 41, 59, 0.70)',
    badgeBg: 'rgba(71, 85, 105, 0.12)',
  },
  emerald: {
    id: 'emerald',
    name: '薄荷森綠',
    primaryBg: '#D8F3E6',
    secondaryBg: '#86EFAC',
    accent: '#059669',
    border: 'rgba(16, 185, 129, 0.24)',
    textColor: '#0F4C3A',
    subTextColor: 'rgba(15, 76, 58, 0.72)',
    badgeBg: 'rgba(5, 150, 105, 0.12)',
  },
  crimson: {
    id: 'crimson',
    name: '珊瑚蜜桃粉',
    primaryBg: '#FFE3E8',
    secondaryBg: '#FDA4AF',
    accent: '#E11D48',
    border: 'rgba(244, 63, 94, 0.22)',
    textColor: '#6D1D33',
    subTextColor: 'rgba(109, 29, 51, 0.72)',
    badgeBg: 'rgba(225, 29, 72, 0.11)',
  },
  gold: {
    id: 'gold',
    name: '暖陽奶油金',
    primaryBg: '#FEF0D4',
    secondaryBg: '#FCD34D',
    accent: '#D97706',
    border: 'rgba(217, 119, 6, 0.24)',
    textColor: '#5C3409',
    subTextColor: 'rgba(92, 52, 9, 0.72)',
    badgeBg: 'rgba(217, 119, 6, 0.13)',
  },
  violet: {
    id: 'violet',
    name: '柔霧薰衣草',
    primaryBg: '#EBE2FF',
    secondaryBg: '#C4B5FD',
    accent: '#7C3AED',
    border: 'rgba(124, 58, 237, 0.22)',
    textColor: '#3B2366',
    subTextColor: 'rgba(59, 35, 102, 0.72)',
    badgeBg: 'rgba(124, 58, 237, 0.12)',
  },
  titanium: {
    id: 'titanium',
    name: '珍珠冰川白',
    primaryBg: '#F1F5F9',
    secondaryBg: '#BAE6FD',
    accent: '#0284C7',
    border: 'rgba(148, 163, 184, 0.32)',
    textColor: '#1E293B',
    subTextColor: 'rgba(51, 65, 85, 0.72)',
    badgeBg: 'rgba(2, 132, 199, 0.10)',
  },
};

export const CARD_THEME_LIST: CardThemePalette[] = Object.values(CARD_THEMES);

export const TAIWAN_BANKS = [
  'JCB 國際組織',
  '國泰世華',
  '玉山銀行',
  '台新銀行',
  '中國信託',
  '台北富邦',
  '聯邦銀行',
  '永豐銀行',
  '星展銀行',
  '滙豐銀行',
  '第一銀行',
  '華南銀行',
] as const;

export const DEFAULT_REMINDER_OFFSETS: number[] = [30, 5, 1];

export const REMINDER_OFFSET_OPTIONS: { value: number; label: string }[] = [
  { value: 60, label: '前 60 分鐘' },
  { value: 30, label: '前 30 分鐘' },
  { value: 15, label: '前 15 分鐘' },
  { value: 10, label: '前 10 分鐘' },
  { value: 5, label: '前 5 分鐘' },
  { value: 3, label: '前 3 分鐘' },
  { value: 1, label: '前 1 分鐘' },
  { value: 0, label: '準點開搶' },
];

export const WEEKDAY_OPTIONS: { value: number; label: string }[] = [
  { value: 1, label: '週一' },
  { value: 2, label: '週二' },
  { value: 3, label: '週三' },
  { value: 4, label: '週四' },
  { value: 5, label: '週五' },
  { value: 6, label: '週六' },
  { value: 0, label: '週日' },
];

export const JCB_EASYCARD_REGISTRATION_URL =
  'https://ezweb.easycard.com.tw/Event01/JCBMainServlet';

export interface PromoQuickTemplate {
  id: string;
  bankName?: string;
  requiredNetwork?: CardNetwork;

  cardKeywords?: string[];
  tag: string;
  title: string;
  rewardSummary: string;
  registrationUrl: string;
  scheduleType: PromoEvent['scheduleType'];
  dayOfMonth?: number;
  daysOfMonth?: number[];
  dayOfWeek?: number;
  onceDate?: string;
  hour: number;
  minute: number;
  reminderOffsets: number[];
  quotaType: PromoEvent['quotaType'];
  maxQuota?: number;
  notes: string;
  verifiedAt?: string;
}

export interface PromoTemplatesCatalog {
  schemaVersion: number;
  updatedAt: string;
  sourceNote: string;
  templates: PromoQuickTemplate[];
}

const rawPromoTemplatesCatalog =
  popularPromoTemplatesJson as PromoTemplatesCatalog;

export const PROMO_TEMPLATES_UPDATED_AT: string =
  rawPromoTemplatesCatalog.updatedAt;

export const PROMO_QUICK_TEMPLATES: PromoQuickTemplate[] =
  rawPromoTemplatesCatalog.templates;

export function createDemoData(now: Date = new Date()): {
  cards: CreditCard[];
  promos: PromoEvent[];
} {
  const currentYear = now.getFullYear();

  const cards: CreditCard[] = [
    {
      id: 'card-jcb-1',
      bankName: 'JCB 國際組織 / 聯邦銀行',
      cardName: '吉鶴晶緻悠遊卡',
      lastFour: '8816',
      theme: 'ocean',
      note: 'JCB 悠遊自動加值 10% 主力卡，需輸入卡號前6後4與悠遊卡號',
      createdAt: '2026-01-05T08:00:00.000Z',
    },
    {
      id: 'card-esun-1',
      bankName: '玉山銀行',
      cardName: 'Unicard 鈦金卡',
      lastFour: '5209',
      theme: 'midnight',
      note: '玉山 Wallet App 內一鍵登錄百大特店加碼',
      createdAt: '2026-02-10T08:00:00.000Z',
    },
    {
      id: 'card-cathay-1',
      bankName: '國泰世華',
      cardName: 'CUBE 卡',
      lastFour: '3901',
      theme: 'emerald',
      note: 'CUBE App 領券中心每週限量搶優惠券',
      createdAt: '2026-03-01T08:00:00.000Z',
    },
  ];

  const upcomingMonthlyDay = ((now.getDate() + 1) % 28) + 1;

  const promos: PromoEvent[] = [
    {
      id: 'promo-jcb-10pct',
      cardId: 'card-jcb-1',
      title: 'JCB 晶緻卡悠遊自動加值 10% 回饋',
      rewardSummary: '自動加值享 10% 現金回饋（月上限 $50，每月 1、11、21 日分三波開放，每卡每年限 3 次）',
      registrationUrl: JCB_EASYCARD_REGISTRATION_URL,
      scheduleType: 'monthly',
      dayOfMonth: 1,
      daysOfMonth: [1, 11, 21],
      hour: 9,
      minute: 0,
      reminderOffsets: [30, 5, 1],
      quotaType: 'yearly',
      maxQuota: 3,
      registrations: [
        {
          id: 'reg-jcb-1',
          periodKey: `${currentYear}-03`,
          year: currentYear,
          registeredAt: `${currentYear}-03-01T01:00:18.000Z`,
          note: '3月搶登錄成功',
        },
        {
          id: 'reg-jcb-2',
          periodKey: `${currentYear}-07`,
          year: currentYear,
          registeredAt: `${currentYear}-07-01T01:00:25.000Z`,
          note: '7月搶登錄成功',
        },
      ],
      enabled: true,
      quickCopyText: '8816',
      notes: '每月 1、11、21 日早上 09:00 分三波開放登錄（每波 12,500 名），建議提前開好網頁並準備卡號與悠遊卡 PID！',
      createdAt: '2026-01-05T08:10:00.000Z',
    },
    {
      id: 'promo-esun-monthly',
      cardId: 'card-esun-1',
      title: '玉山百大通路滿額加碼 5% 登錄',
      rewardSummary: '當月累積滿 $5,000 加贈 250 點 e point',
      registrationUrl: 'https://card.esunbank.com.tw/',
      scheduleType: 'monthly',
      dayOfMonth: upcomingMonthlyDay,
      hour: 10,
      minute: 0,
      reminderOffsets: [30, 5, 1],
      quotaType: 'unlimited',
      registrations: [],
      enabled: true,
      quickCopyText: '5209',
      notes: '登入玉山銀行活動登錄專區即可一鍵送出。',
      createdAt: '2026-02-12T09:00:00.000Z',
    },
    {
      id: 'promo-cathay-wed',
      cardId: 'card-cathay-1',
      title: '週三電商 / 外送限量滿千折百神券',
      rewardSummary: '每週三 10:00 限量領取蝦皮 & Uber Eats 加碼回饋券',
      registrationUrl: 'https://www.cathaybk.com.tw/cathaybk/personal/product/credit-card/cards/cube/',
      scheduleType: 'weekly',
      dayOfWeek: 3,
      hour: 10,
      minute: 0,
      reminderOffsets: [30, 5, 1],
      quotaType: 'unlimited',
      registrations: [],
      enabled: true,
      notes: '開啟 CUBE App -> 優惠點選領取即可生效。',
      createdAt: '2026-03-02T09:00:00.000Z',
    },
  ];

  return { cards, promos };
}
