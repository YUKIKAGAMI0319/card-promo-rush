import type { CardNetwork, CardThemeId, CreditCard } from '@/types/models';

export const SPENDING_SCENARIOS = [
  '一般消費',
  'LINE Pay',
  '超商量販',
  '網購',
  '餐飲外送',
  '寵物',
  '訂閱',
  '電玩',
  '旅日韓',
  'JCB 搶登錄',
] as const;

export type SpendingScenario = (typeof SPENDING_SCENARIOS)[number];

export type RankingSegment = 'domestic' | 'overseas';

export interface EditorCardReview {
  verdict: string;
  prosTips: string[];
  pitfalls: string[];
}

export interface RecommendedCardItem {
  id: string;
  rank: number;

  domesticRank?: number;

  overseasRank?: number;
  bankCode: string;
  bankName: string;
  cardName: string;
  network: CardNetwork;
  theme: CardThemeId;
  badge: string;
  rewardHeadline: string;

  rewardConditionNote?: string;
  scenarios: string[];

  scenarioMerchants?: Record<string, string>;
  highlights: string[];

  editorReview?: EditorCardReview;
  officialApplyUrl: string;

  referralUrl?: string;

  referralCode?: string;

  referralBenefitNote?: string;

  referralExpiresAt?: string;
}

export interface RecommendedCardsCatalog {
  schemaVersion: number;
  updatedAt: string;
  disclosureNote: string;
  cards: RecommendedCardItem[];
}

export const DEFAULT_REMOTE_RECOMMENDED_URL =
  'https://yukikagami0319.github.io/card-promo-rush/recommended-cards.json';

export const FALLBACK_REMOTE_RECOMMENDED_URL =
  'https://raw.githubusercontent.com/YUKIKAGAMI0319/card-promo-rush/main/src/data/recommended-cards.json';

export const DEFAULT_DISCLOSURE_NOTE =
  '透明聲明：本頁部分辦卡連結可能包含開發者推薦碼（合作推廣連結），透過推薦連結申辦不會影響你的核卡條件與官方權益，同時能支持本 App 免費維護與每週更新搶登錄資訊。你亦可隨時改用純官網連結申辦。';

const VALID_NETWORKS: CardNetwork[] = ['VISA', 'JCB', 'Mastercard', 'AMEX'];
const VALID_THEMES: CardThemeId[] = [
  'ocean',
  'midnight',
  'emerald',
  'crimson',
  'gold',
  'violet',
  'titanium',
];

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function isSafeHttpsUrl(v: unknown): v is string {
  return typeof v === 'string' && /^https:\/\/\S+/i.test(v.trim());
}

export function parseRecommendedCardsCatalog(
  raw: unknown
): RecommendedCardsCatalog | null {
  if (!isPlainObject(raw)) return null;
  if (raw.schemaVersion !== 1) return null;
  if (
    typeof raw.updatedAt !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(raw.updatedAt)
  ) {
    return null;
  }
  if (!Array.isArray(raw.cards) || raw.cards.length === 0) return null;

  const validCards: RecommendedCardItem[] = [];
  for (const item of raw.cards) {
    if (!isPlainObject(item)) return null;
    if (
      typeof item.id !== 'string' ||
      !item.id.trim() ||
      typeof item.rank !== 'number' ||
      typeof item.bankCode !== 'string' ||
      typeof item.bankName !== 'string' ||
      !item.bankName.trim() ||
      typeof item.cardName !== 'string' ||
      !item.cardName.trim() ||
      !VALID_NETWORKS.includes(item.network as CardNetwork) ||
      !VALID_THEMES.includes(item.theme as CardThemeId) ||
      typeof item.badge !== 'string' ||
      typeof item.rewardHeadline !== 'string' ||
      !Array.isArray(item.scenarios) ||
      !Array.isArray(item.highlights) ||
      !isSafeHttpsUrl(item.officialApplyUrl)
    ) {
      return null;
    }

    const rawReferralUrl =
      typeof item.referralUrl === 'string' ? item.referralUrl.trim() : '';
    if (rawReferralUrl && !isSafeHttpsUrl(rawReferralUrl)) {
      return null;
    }

    let editorReview: EditorCardReview | undefined;
    if (isPlainObject(item.editorReview)) {
      const verdict =
        typeof item.editorReview.verdict === 'string'
          ? item.editorReview.verdict.trim()
          : '';
      const prosTips = Array.isArray(item.editorReview.prosTips)
        ? item.editorReview.prosTips
            .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
            .map((s) => s.trim())
        : [];
      const pitfalls = Array.isArray(item.editorReview.pitfalls)
        ? item.editorReview.pitfalls
            .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
            .map((s) => s.trim())
        : [];
      if (verdict || prosTips.length > 0 || pitfalls.length > 0) {
        editorReview = { verdict, prosTips, pitfalls };
      }
    }

    let scenarioMerchants: Record<string, string> | undefined;
    if (isPlainObject(item.scenarioMerchants)) {
      const cleaned: Record<string, string> = {};
      for (const [k, v] of Object.entries(item.scenarioMerchants)) {
        if (typeof v === 'string' && v.trim()) {
          cleaned[k.trim()] = v.trim();
        }
      }
      if (Object.keys(cleaned).length > 0) {
        scenarioMerchants = cleaned;
      }
    }

    validCards.push({
      id: item.id.trim(),
      rank: item.rank,
      domesticRank:
        typeof item.domesticRank === 'number' ? item.domesticRank : undefined,
      overseasRank:
        typeof item.overseasRank === 'number' ? item.overseasRank : undefined,
      bankCode: item.bankCode.trim(),
      bankName: item.bankName.trim(),
      cardName: item.cardName.trim(),
      network: item.network as CardNetwork,
      theme: item.theme as CardThemeId,
      badge: item.badge.trim(),
      rewardHeadline: item.rewardHeadline.trim(),
      rewardConditionNote:
        typeof item.rewardConditionNote === 'string' &&
        item.rewardConditionNote.trim()
          ? item.rewardConditionNote.trim()
          : undefined,
      scenarios: item.scenarios.filter(
        (s): s is string => typeof s === 'string' && s.trim().length > 0
      ),
      scenarioMerchants,
      highlights: item.highlights.filter(
        (h): h is string => typeof h === 'string' && h.trim().length > 0
      ),
      editorReview,
      officialApplyUrl: item.officialApplyUrl.trim(),
      referralUrl: rawReferralUrl || undefined,
      referralCode:
        typeof item.referralCode === 'string' && item.referralCode.trim()
          ? item.referralCode.trim()
          : undefined,
      referralBenefitNote:
        typeof item.referralBenefitNote === 'string' &&
        item.referralBenefitNote.trim()
          ? item.referralBenefitNote.trim()
          : undefined,
      referralExpiresAt:
        typeof item.referralExpiresAt === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(item.referralExpiresAt.trim())
          ? item.referralExpiresAt.trim()
          : undefined,
    });
  }

  validCards.sort((a, b) => a.rank - b.rank);

  return {
    schemaVersion: 1,
    updatedAt: raw.updatedAt,
    disclosureNote:
      typeof raw.disclosureNote === 'string' && raw.disclosureNote.trim()
        ? raw.disclosureNote.trim()
        : DEFAULT_DISCLOSURE_NOTE,
    cards: validCards,
  };
}

export function getRankedCardsBySegment(
  catalogCards: RecommendedCardItem[],
  segment: RankingSegment
): RecommendedCardItem[] {
  if (segment === 'domestic') {
    const explicit = catalogCards.filter(
      (c) => typeof c.domesticRank === 'number'
    );
    if (explicit.length > 0) {
      return [...explicit].sort(
        (a, b) => (a.domesticRank ?? 999) - (b.domesticRank ?? 999)
      );
    }
    return [...catalogCards]
      .filter((c) => c.scenarios.some((s) => s !== '旅日韓'))
      .sort((a, b) => a.rank - b.rank);
  }

  const explicit = catalogCards.filter(
    (c) => typeof c.overseasRank === 'number'
  );
  if (explicit.length > 0) {
    return [...explicit].sort(
      (a, b) => (a.overseasRank ?? 999) - (b.overseasRank ?? 999)
    );
  }
  return [...catalogCards]
    .filter((c) => c.scenarios.includes('旅日韓'))
    .sort((a, b) => a.rank - b.rank);
}

function formatLocalDateYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function resolveCardApplyLinks(
  item: RecommendedCardItem,
  now: Date = new Date()
): {
  hasReferral: boolean;
  primaryUrl: string;
  officialUrl: string;
  referralCode?: string;
} {
  const refUrl = item.referralUrl?.trim() ?? '';
  const refCode = item.referralCode?.trim() ?? '';
  const isExpired = Boolean(
    item.referralExpiresAt && formatLocalDateYmd(now) > item.referralExpiresAt
  );
  const hasReferral = !isExpired && Boolean(refUrl || refCode);

  return {
    hasReferral,
    primaryUrl: hasReferral && refUrl ? refUrl : item.officialApplyUrl,
    officialUrl: item.officialApplyUrl,
    referralCode: hasReferral && refCode ? refCode : undefined,
  };
}

function normalizeName(s: string): string {
  return s.trim().toLowerCase().replace(/[\s\-_／/+＋()（）信用卡聯名卡]+/g, '');
}

export function isRecommendedCardOwned(
  rec: RecommendedCardItem,
  ownedCards: CreditCard[]
): boolean {
  const recName = normalizeName(rec.cardName);
  const recBank = normalizeName(rec.bankName);
  return ownedCards.some((owned) => {
    const ownedBank = normalizeName(owned.bankName);
    const ownedName = normalizeName(owned.cardName);
    const bankMatch =
      ownedBank.includes(recBank) ||
      recBank.includes(ownedBank) ||
      (recBank.includes('中國信託') && ownedBank.includes('中信')) ||
      (recBank.includes('台北富邦') && ownedBank.includes('富邦')) ||
      (recBank.includes('國泰世華') && ownedBank.includes('國泰'));
    if (!bankMatch) return false;
    return ownedName.includes(recName) || recName.includes(ownedName);
  });
}

export interface ScenarioMatchItem {
  card: RecommendedCardItem;
  matchedScenarios: string[];
  owned: boolean;

  effectiveRateValue: number;

  effectiveRateLabel: string;

  effectiveConditionNote?: string;
}

export type ScenarioRateResolver = (
  card: RecommendedCardItem,
  matchedScenarios: string[],
  fallbackPercent: number
) => {
  avgRateValue: number;
  maxRateValue: number;
  rateLabel: string;
  conditionNote?: string;
};

export const EXTENDED_BANK_SCENARIO_CARDS: RecommendedCardItem[] = [
  {
    id: 'ext-dbs-aov',
    rank: 100,
    bankCode: '810',
    bankName: '星展銀行',
    cardName: '星展傳說對決聯名卡',
    network: 'Mastercard',
    theme: 'violet',
    badge: '泛娛樂 10%',
    rewardHeadline: '最高 10%',
    scenarios: ['電玩', '訂閱', '餐飲外送', '網購', '旅日韓'],
    highlights: [
      'Steam、PlayStation、Nintendo、Garena、App Store、Google Play、Netflix、Disney+、YouTube、兩大外送最高 10%',
      '加碼每月上限 500 點（可刷至 NT$5,555），日韓泰星美歐海外實體消費另享最高 5%'
    ],
    editorReview: {
      verdict: '被遊戲卡面耽誤的 2026 泛娛樂神卡，電玩、雙平台課金、串流、外送、蝦皮全包 10%！',
      prosTips: [
        '精選通路加碼 9% 每月上限 500 點（可刷 NT$5,555），額度比玉山 U Bear 高出 5 倍以上，連 Apple App Store / Google Play 手遊課金都直接認列 10%。',
        '同時涵蓋 Uber Eats、foodpanda、麥當勞、蝦皮、淘寶，且出國去日韓泰星美歐實體消費另享最高 5%（可刷 NT$12,500）。'
      ],
      pitfalls: [
        '最大前提：必須設定「星展銀行帳戶自動轉帳扣繳卡費（Autopay）」，若未設定自扣只剩基本 1% 回饋！',
        '精選通路加碼 500 點為正附卡合併計算且多通路共用上限，若同時刷外送、蝦皮與遊戲，記得留意當月總額度是否達 NT$5,555。',
        '回饋為「現金積點」而非當月自動折抵帳單，須累積滿 300 點（並以 300 點為倍數）才能於星展 Card+ App 兌換 NT$300 刷卡金，小額散點無法即時折抵。'
      ]
    },
    officialApplyUrl: 'https://www.dbs.com.tw/personal-zh/cards/dbs-aov/index.html',
  },
  {
    id: 'ext-ctbc-lol',
    rank: 101,
    bankCode: '822',
    bankName: '中國信託',
    cardName: '中信英雄聯盟信用卡',
    network: 'Mastercard',
    theme: 'midnight',
    badge: '電玩影音',
    rewardHeadline: '最高 10%',
    scenarios: ['電玩', '訂閱', '餐飲外送'],
    highlights: [
      'App Store、Google Play、Steam、PlayStation、Nintendo 與指定影音平台最高 10% 回饋',
      '同步涵蓋外送與數位娛樂指定通路'
    ],
    editorReview: {
      verdict: '少數同時認列 App Store / Google Play 手遊課金與主機平台的遊戲專卡。',
      prosTips: [
        '不只 Steam、PSN、Switch，連手機雙平台課金與影音訂閱都有指定加碼，手遊重課族很適合。'
      ],
      pitfalls: [
        '指定 10% 通路通常設有當期一般消費門檻與每月回饋上限，大額課金前先確認當期門檻是否達標。'
      ]
    },
    officialApplyUrl: 'https://www.ctbcbank.com/twrbo/zh_tw/cc_index/cc_product/cc_introduction_index.html',
  },
  {
    id: 'ext-kgi-mofun',
    rank: 102,
    bankCode: '809',
    bankName: '凱基銀行',
    cardName: '凱基魔 FUN 悠遊御璽卡',
    network: 'VISA',
    theme: 'crimson',
    badge: '影音影城',
    rewardHeadline: '最高 50%',
    scenarios: ['訂閱', '餐飲外送'],
    highlights: [
      '連鎖影城購票最高 50% 現金點，並涵蓋 Netflix、Disney+、Spotify、KKBOX 等線上影音訂閱',
      '適合常看電影與訂閱多套串流平台的娛樂族'
    ],
    editorReview: {
      verdict: '影城＋串流影音雙殺的娛樂專卡，常進電影院的人非常回本。',
      prosTips: [
        '只要達成當期一般消費門檻，威秀、秀泰、國賓等連鎖影城與主流線上影音平台皆享高額現金點。'
      ],
      pitfalls: [
        '須注意當期帳單一般消費低消門檻（未達標僅享基本回饋），且現金點折抵規則須於網銀操作。'
      ]
    },
    officialApplyUrl: 'https://www.kgibank.com.tw/zh-tw/personal/credit-card',
  },
  {
    id: 'ext-kgi-mobuy',
    rank: 103,
    bankCode: '809',
    bankName: '凱基銀行',
    cardName: '凱基魔 BUY 悠遊鈦金卡',
    network: 'Mastercard',
    theme: 'ocean',
    badge: '行動支付',
    rewardHeadline: '最高 4%',
    scenarios: ['LINE Pay', '一般消費', '超商量販'],
    highlights: [
      '綁定 Apple Pay、Google Pay、LINE Pay、街口、悠遊付、全盈+PAY、全支付等指定行動支付最高 4%（基本 0.7% 無上限＋加碼 3.3% 每戶每月上限 300 點，可刷約 NT$9,090；至 2026/12/31）',
      '須每月於凱基官網完成活動登錄且當月行動支付一般消費累積滿 NT$3,000'
    ],
    editorReview: {
      verdict: '涵蓋行動支付種類極全的日常支付卡，Apple Pay 與 LINE Pay 都能吃。',
      prosTips: [
        '不限單一支付，Apple Pay、LINE Pay、街口、全盈+PAY、全支付皆涵蓋；加碼 3.3% 每月上限 300 點（月刷 NT$3,000～NT$9,090 最剛好）。'
      ],
      pitfalls: [
        '須每月完成活動登錄且當月行動支付一般消費滿 NT$3,000（加碼月上限 300 點，至 2026/12/31）；行動支付排除超商消費與停車費，且現金點單次最低兌換門檻為 500 點。'
      ]
    },
    officialApplyUrl: 'https://www.kgibank.com.tw/zh-tw/personal/credit-card',
  },
  {
    id: 'ext-chb-mygo',
    rank: 104,
    bankCode: '009',
    bankName: '彰化銀行',
    cardName: '彰銀 My 購卡',
    network: 'VISA',
    theme: 'ocean',
    badge: '網購 / 訂閱',
    rewardHeadline: '最高 6%',
    scenarios: ['網購', '訂閱', '電玩'],
    highlights: [
      '週末網購與指定影音串流（Netflix、Disney+、YouTube）、遊戲平台最高 5%–6%',
      '國內外電商平台皆有不錯回饋率'
    ],
    editorReview: {
      verdict: '公股銀行中少見針對網購、串流與數位娛樂給高回饋的隱藏好卡。',
      prosTips: [
        '週末刷指定電商與串流影音回饋有感，適合當作 U Bear 滿額後的接力卡。'
      ],
      pitfalls: [
        '加碼多集中於週末或指定通路並設有月上限，平日一般消費回饋較普通。'
      ]
    },
    officialApplyUrl: 'https://www.bankchb.com/',
  },
  {
    id: 'ext-chb-myle',
    rank: 105,
    bankCode: '009',
    bankName: '彰化銀行',
    cardName: '彰銀 My 樂現金回饋卡',
    network: 'Mastercard',
    theme: 'crimson',
    badge: '6 大 Pay',
    rewardHeadline: '最高 6%',
    scenarios: ['LINE Pay', '超商量販', '一般消費'],
    highlights: [
      '每月 1 日 08:00 登錄享台灣 Pay、Google Pay、LINE Pay、街口、悠遊付等 6 大行動支付加碼',
      '搭配彰銀數位帳戶與指定任務回饋率高'
    ],
    editorReview: {
      verdict: '台灣 Pay 與 6 大行動支付搶登錄名卡，記得設好每月 1 日 08:00 鬧鐘！',
      prosTips: [
        '涵蓋台灣 Pay、LINE Pay、街口等主流錢包，繳費與超商掃碼都實用。'
      ],
      pitfalls: [
        '每月 1 日 08:00 須準時登錄活動，忘了登錄就沒有 6 Pay 加碼。'
      ]
    },
    officialApplyUrl: 'https://www.bankchb.com/',
  },
  {
    id: 'ext-fubon-momo',
    rank: 106,
    bankCode: '012',
    bankName: '台北富邦',
    cardName: '富邦 momo 卡',
    network: 'Mastercard',
    theme: 'crimson',
    badge: 'momo 網購',
    rewardHeadline: '最高 7%',
    scenarios: ['網購', '超商量販'],
    highlights: [
      'momo 購物網站內筆筆 3% momo 幣起，千大精選品牌最高 7% 無上限',
      '雙11、雙12 等大檔期滿額搶登錄常額外加碼數千元 momo 幣'
    ],
    editorReview: {
      verdict: 'momo 購物網重度買家必備，千大品牌最高 7% 直接折抵下筆訂單。',
      prosTips: [
        '買家電、日用品、貓砂飼料等 momo 精選品牌最划算，回饋 momo 幣 1:1 折抵無門檻。'
      ],
      pitfalls: [
        'momo 站外一般消費僅 1%，專卡專用刷 momo 站內效益最高。'
      ]
    },
    officialApplyUrl: 'https://www.fubon.com/banking/personal/credit_card/all_card/momo/momo.htm',
  },
  {
    id: 'ext-fubon-costco',
    rank: 107,
    bankCode: '012',
    bankName: '台北富邦',
    cardName: '富邦 Costco 聯名卡',
    network: 'Mastercard',
    theme: 'midnight',
    badge: '好市多專用',
    rewardHeadline: '最高 5%',
    scenarios: ['超商量販', '旅日韓'],
    highlights: [
      '台灣 Costco 賣場獨家指定刷卡：賣場 2% 無上限、線上購物 3% 無上限',
      '好市多自有加油站享 3% 好多金（每月上限 NT$200，可刷約 NT$6,666；僅限好市多加油站，不適用中油／台亞／全國；活動至 2026/12/31）',
      '每月 1 日登錄享海外實體最高 5% 與雙鐵最高 8% 回饋'
    ],
    editorReview: {
      verdict: '會去好市多採買與加好市多油的家庭唯一指定必辦卡，連海外旅遊與高鐵登錄也很補。',
      prosTips: [
        '好市多自有加油站（中壢、北投、新莊等據點）刷這張享 3% 好多金（月上限 NT$200，約可加 NT$6,666），每月 1 日 00:00 記得登錄海外實體 5% 與雙鐵加碼。'
      ],
      pitfalls: [
        '3% 加油回饋僅限好市多自有加油站（非中油／台亞／全國），且每月上限 NT$200（至 2026/12/31）；好多金須於指定折抵期間折抵消費或會費。'
      ]
    },
    officialApplyUrl: 'https://www.fubon.com/banking/personal/credit_card/all_card/costco/costco.htm',
  },
  {
    id: 'ext-cathay-shopee',
    rank: 108,
    bankCode: '013',
    bankName: '國泰世華',
    cardName: '國泰蝦皮購物聯名卡',
    network: 'Mastercard',
    theme: 'crimson',
    badge: '蝦皮神卡',
    rewardHeadline: '最高 5.5%',
    scenarios: ['網購'],
    highlights: [
      '蝦皮購物站內消費享高額蝦幣回饋＋每月免運券，促銷檔期再加碼',
      '適合習慣在蝦皮補貨日用品與 3C 的網購族'
    ],
    editorReview: {
      verdict: '蝦皮重度買家專屬卡，搭配免運券與檔期疊加非常有感。',
      prosTips: [
        '促銷日（如 18 號、雙11、雙12）搭配站內滿額券與蝦幣回饋，比一般卡省下不少。'
      ],
      pitfalls: [
        '回饋為蝦幣且有使用期限，蝦皮站外一般消費回饋偏低。'
      ]
    },
    officialApplyUrl: 'https://www.cathay-cube.com.tw/cathaybk/personal/product/credit-card/cards/shopee',
  },
  {
    id: 'ext-mega-eswipe',
    rank: 109,
    bankCode: '017',
    bankName: '兆豐商銀',
    cardName: '兆豐 e 秒刷鈦金卡',
    network: 'Mastercard',
    theme: 'ocean',
    badge: '網購長青',
    rewardHeadline: '最高 3%',
    scenarios: ['網購', '一般消費'],
    highlights: [
      '國內外網購不限指定平台皆享 3% 現金回饋，適合跨多平台網購族',
      '單筆滿額享 3 期 0 利率分期優惠'
    ],
    editorReview: {
      verdict: '不挑電商平台的全網購通吃卡，刷冷門官網或海外電商不怕漏認列。',
      prosTips: [
        '只要屬網路消費皆認列 3%，免去背誦指定電商名單的麻煩。'
      ],
      pitfalls: [
        '須申請電子帳單且設定自動扣繳才享完整 3%，加碼部分設有每期回饋上限。'
      ]
    },
    officialApplyUrl: 'https://www.megabank.com.tw/personal/credit-card/card/e-credit',
  },
  {
    id: 'ext-sinopac-sport',
    rank: 110,
    bankCode: '807',
    bankName: '永豐銀行',
    cardName: '永豐 SPORT 卡',
    network: 'Mastercard',
    theme: 'emerald',
    badge: 'Apple Pay 5%',
    rewardHeadline: '最高 5%',
    scenarios: ['一般消費', '餐飲外送', '超商量販'],
    highlights: [
      '達成永豐帳戶自扣＋大咖 App 每月 10,000 大卡（或 Apple Watch 畫圈 10 次），Apple Pay／Google Pay 與屈臣氏／康是美／寶雅／健身通路最高 5% 豐點（至 2026/12/31）',
      '回饋結構：基本 1% 無上限＋運動獎勵 1%（月上限 50 豐點，刷 $5,000 封頂）＋指定加碼 3%（月上限 300 豐點，刷 $10,000 封頂），即 $5,000 內享 5%、$5,001–$10,000 享 4%'
    ],
    editorReview: {
      verdict: 'Apple Pay／Google Pay 感應族與寶雅藥妝神卡，達運動門檻 $5,000 內穩拿 5% 豐點（$5,001–$10,000 仍有 4%）！',
      prosTips: [
        '每月透過「大咖 DACARD App」同步達 10,000 大卡或 Apple Watch 畫圈 10 次，並設永豐帳戶自動扣繳，Apple Pay／Google Pay、屈臣氏、康是美、寶雅與電玩商店皆享最高 5%（每月前 $5,000 享 5%、$5,001–$10,000 享 4%）。'
      ],
      pitfalls: [
        '1% 運動獎勵每月上限 50 豐點（刷 NT$5,000 封頂）、3% 指定通路加碼每月上限 300 豐點（刷 NT$10,000 封頂），未達運動門檻或未設永豐自扣當月將無加碼；豐點須透過大咖 App 設定折抵帳單。'
      ]
    },
    officialApplyUrl: 'https://bank.sinopac.com/sinopacBT/personal/credit-card/introduction/bankcard/sport.html',
  },
  {
    id: 'ext-sinopac-jcb',
    rank: 111,
    bankCode: '807',
    bankName: '永豐銀行',
    cardName: '永豐現金回饋 JCB 卡',
    network: 'JCB',
    theme: 'crimson',
    badge: '特選 / 旅日',
    rewardHeadline: '最高 5%',
    scenarios: ['旅日韓', 'JCB 搶登錄', '網購', '餐飲外送'],
    highlights: [
      '日本消費、指定百貨、網購與餐飲通路享高現金回饋',
      'JCB 晶緻悠遊卡版本可直接參加每月 1、11、21 日 JCB 悠遊自動加值 10%'
    ],
    editorReview: {
      verdict: '兼具特選通路與 JCB 悠遊 10% 搶登錄資格的實用日系卡。',
      prosTips: [
        'JCB 悠遊自動加值 10% 與日本旅遊消費雙兼顧，還可參加永豐每月 15 日超級 Pay 登錄。'
      ],
      pitfalls: [
        '特選通路高回饋常設有當期一般消費門檻（如 NT$3,000），刷之前記得確認達標。'
      ]
    },
    officialApplyUrl: 'https://bank.sinopac.com/sinopacBT/personal/credit-card/introduction/bankcard/cash-card.html',
  },
  {
    id: 'ext-first-ileo',
    rank: 112,
    bankCode: '007',
    bankName: '第一銀行',
    cardName: '一銀 iLEO 信用卡',
    network: 'VISA',
    theme: 'crimson',
    badge: '行動支付',
    rewardHeadline: '最高 4%',
    rewardConditionNote: '含新戶',
    scenarios: ['LINE Pay', '網購', '一般消費'],
    highlights: [
      'LINE Pay、街口、台灣 Pay 等行動支付與指定通路享高現金回饋',
      '每月 15 日刷 3 筆滿千可搶限量多選一禮券'
    ],
    editorReview: {
      verdict: '小資族友善的公股數位神卡，搭配 iLEO 數位帳戶高利活儲很順手。',
      prosTips: [
        '搭配 iLEO 數位帳戶自動扣繳可解鎖完整加碼，每月 15 日記得搶限量領券。'
      ],
      pitfalls: [
        '單筆消費常有低消限制（例如單筆滿 NT$1,000）才觸發部分行動支付加碼。'
      ]
    },
    officialApplyUrl: 'https://card.firstbank.com.tw/',
  },
  {
    id: 'ext-hncb-sny',
    rank: 113,
    bankCode: '008',
    bankName: '華南銀行',
    cardName: '華南 SnY 信用卡',
    network: 'VISA',
    theme: 'crimson',
    badge: '網購 / 支付',
    rewardHeadline: '最高 5%',
    scenarios: ['網購', 'LINE Pay'],
    highlights: [
      '指定網購與行動支付高比例現金回饋，適合小資網購族',
      '搭配華南 SnY 數位帳戶扣繳享額外權益'
    ],
    editorReview: {
      verdict: '網購與行動支付專精卡，核卡門檻親民。',
      prosTips: [
        '搭配 SnY 數位帳戶自動扣繳與電子帳單即可啟用加碼回饋。'
      ],
      pitfalls: [
        '須留意每期一般消費低消門檻與單筆消費限制，未達標將無法享有加碼。'
      ]
    },
    officialApplyUrl: 'https://www.hncb.com.tw/',
  },
  {
    id: 'ext-dbs-eco',
    rank: 114,
    bankCode: '810',
    bankName: '星展銀行',
    cardName: '星展 eco 永續卡',
    network: 'Mastercard',
    theme: 'emerald',
    badge: '海外 / 無腦',
    rewardHeadline: '最高 5%',
    scenarios: ['一般消費', '旅日韓'],
    highlights: [
      '國內一般消費無腦現金積點，日韓泰新歐美指定國家實體消費最高 5%',
      '免切權益，出國旅遊與日常消費都省心'
    ],
    editorReview: {
      verdict: '懶得切權益的國內外無腦刷代表，日韓新歐美實體最高 5% 很夠用。',
      prosTips: [
        '涵蓋日、韓、泰、新加坡與歐美多國實體加碼，不限日本，飛歐洲或美國也適用。'
      ],
      pitfalls: [
        '海外加碼 5% 設有每期帳單上限，出國買精品前建議先算好上限額度。',
        '回饋為「現金積點」而非當月自動折抵帳單，須累積滿 300 點（並以 300 點為倍數）才能於星展 Card+ App 兌換 NT$300 刷卡金，小額散點無法即時折抵。'
      ]
    },
    officialApplyUrl: 'https://www.dbs.com.tw/personal-zh/cards/credit-cards/eco-card',
  },
  {
    id: 'ext-rakuten-panda',
    rank: 115,
    bankCode: '826',
    bankName: '台灣樂天信用卡',
    cardName: '樂天 Panda J 卡',
    network: 'JCB',
    theme: 'crimson',
    badge: '日韓泰 / JCB',
    rewardHeadline: '最高 4%',
    scenarios: ['旅日韓', 'JCB 搶登錄', 'LINE Pay'],
    highlights: [
      '日、韓、泰當地實體消費最高 4% 刷卡金，國內指定行動支付與加油最高 3%',
      'JCB 卡別可參與 JCB 國際組織每月餐飲半價與日本百貨登錄活動'
    ],
    editorReview: {
      verdict: '樂天 2026 主打旅日韓新卡，同時兼顧國內行動支付與 JCB 組織優惠。',
      prosTips: [
        '免切權益即可享日韓泰實體加碼與國內行動支付回饋，門檻清楚。'
      ],
      pitfalls: [
        '需留意新制有條件免年費規範（如電子帳單或年度消費次數），務必記得開卡並留意免年費條件。'
      ]
    },
    officialApplyUrl: 'https://www.card.rakuten.com.tw/',
  },
  {
    id: 'ext-scsb-teresa',
    rank: 116,
    bankCode: '011',
    bankName: '上海銀行',
    cardName: '上海 Teresa 卡',
    network: 'JCB',
    theme: 'crimson',
    badge: '餐廳 / JCB',
    rewardHeadline: '最高 10%',
    scenarios: ['餐飲外送', 'JCB 搶登錄'],
    highlights: [
      '指定餐廳與悠遊自動加值高回饋，每月另有餐廳滿額贈 $200 限量登錄',
      '極熱門的 JCB 晶緻悠遊 10% 搶登錄常客卡'
    ],
    editorReview: {
      verdict: 'JCB 搶登錄玩家口袋名單＋週末吃餐廳神卡。',
      prosTips: [
        '同時可搶每月 JCB 悠遊 10% 與上海銀行餐廳滿額登錄，回饋率極佳。'
      ],
      pitfalls: [
        '餐廳加碼與滿額禮多有限量名額或指定日期登錄，記得提前開啟本 App 倒數提醒。'
      ]
    },
    officialApplyUrl: 'https://www.scsb.com.tw/',
  },
  {
    id: 'ext-ctbc-foodpanda',
    rank: 117,
    bankCode: '822',
    bankName: '中國信託',
    cardName: '中信 foodpanda 聯名卡',
    network: 'Mastercard',
    theme: 'crimson',
    badge: '熊貓外送專卡',
    rewardHeadline: '最高 5%',
    scenarios: ['餐飲外送'],
    highlights: [
      '台灣 foodpanda 平台單筆滿 NT$288 享最高 5% 胖達幣（基本 1% 無上限＋加碼 4% 每戶每月上限 200 胖達幣，月刷 NT$5,000 即封頂；至 2026/12/31）',
      '單筆未滿 NT$288 享 2% 胖達幣（基本 1%＋加碼 1%，上限同為 200 胖達幣/月）；國內外一般消費 1%、海外實體 2% 無上限'
    ],
    editorReview: {
      verdict: '常態無腦刷為「滿 $288 享 5% 胖達幣（月刷 $5,000 封頂）」，適合每月熊貓消費在 $5,000 內且會領站內優惠碼的用戶。',
      prosTips: [
        '結帳務必湊滿單筆 NT$288（含）以上才能拿到完整 5%（基本 1%＋加碼 4%）；每月刷至 NT$5,000 剛好拿滿 200 胖達幣加碼上限。',
        '胖達幣 1:1 折抵 foodpanda 消費無低消門檻，搭配聯名卡專屬滿額優惠碼（外送／生鮮雜貨／外帶自取）疊加折扣更有感。',
        '核卡後先在 foodpanda App 完成聯名卡綁定並確認 pandapay 錢包啟用，且結帳須在 App 內直接刷聯名卡才認列加碼。'
      ],
      pitfalls: [
        '網路上常見的「最高 30%／8%」多是疊加平台優惠碼或新戶限時活動的宣傳算法，常態刷卡實際為「單筆滿 $288 享 5%、未滿 $288 僅 2%」，且加碼月上限僅 200 胖達幣（超過 NT$5,000 驟降回 1%）。',
        '全行設有每月總回饋上限 250 萬胖達幣，若當月活動熱絡可能提前額滿；大額外送（月刷逾 $5,000）或單筆小額（< $288）建議改刷星展傳說對決（兩大外送最高 10%）或永豐 DAWHO（最高 7%）。',
        '胖達幣僅限台灣 foodpanda 平台折抵、無法換現金或折抵信用卡帳單，且自入帳日起 2 年效期逾期歸零；若透過非官方第三方支付結帳或 pandapay 錢包失效將無法領取加碼。'
      ]
    },
    officialApplyUrl: 'https://www.ctbcbank.com/twrbo/zh_tw/cc_index/cc_product/cc_introduction_index.html',
  },
  {
    id: 'ext-sinopac-dawho',
    rank: 118,
    bankCode: '807',
    bankName: '永豐銀行',
    cardName: '永豐 DAWHO 現金回饋信用卡',
    network: 'VISA',
    theme: 'midnight',
    badge: '大戶七大通路',
    rewardHeadline: '最高 7%',
    scenarios: ['餐飲外送', '訂閱', '電玩', '旅日韓', '一般消費'],
    highlights: [
      '搭配大戶數位帳戶「大戶等級」享七大指定通路（含影音、遊戲、外送、旅遊、影城）最高 7% 現金回饋',
      '國內一般 2%、海外 3% 穩定無腦刷'
    ],
    editorReview: {
      verdict: '永豐大戶數位帳戶存戶必辦的全能現金回饋卡，影音、遊戲、旅遊通吃 7%！',
      prosTips: [
        '將大戶帳戶月均餘額維持達大戶等級（NT$10 萬以上）即可解鎖七大指定通路 7% 現金回饋，直接入帳現金最實在。'
      ],
      pitfalls: [
        '若大戶帳戶餘額不足掉回大大等級，回饋率會明顯下降；且七大通路加碼 5% 每期上限 NT$300（約刷 NT$6,000）。'
      ]
    },
    officialApplyUrl: 'https://bank.sinopac.com/sinopacBT/personal/credit-card/introduction/bankcard/dawho.html',
  },
  {
    id: 'ext-ubot-linepoint',
    rank: 119,
    bankCode: '803',
    bankName: '聯邦銀行',
    cardName: '聯邦賴點卡',
    network: 'VISA',
    theme: 'emerald',
    badge: 'LINE Points',
    rewardHeadline: '最高 3%',
    scenarios: ['LINE Pay', '一般消費', '旅日韓'],
    highlights: [
      '國內外一般消費與 LINE Pay 消費直積 LINE POINTS，搭配聯邦帳戶自扣再加碼',
      '偶爾搭配週末或指定通路滿額活動登錄更划算'
    ],
    editorReview: {
      verdict: '累積 LINE POINTS 的經典無腦卡，不用切換權益。',
      prosTips: [
        '設定聯邦帳戶自動扣繳可解鎖加碼回饋，LINE POINTS 即時入帳且折抵通路廣。'
      ],
      pitfalls: [
        '國內基本回饋略低於專攻 LINE Pay 的新神卡（如 DAWAY），較適合當作無腦海外／備用卡。'
      ]
    },
    officialApplyUrl: 'https://card.ubot.com.tw/',
  },
  {
    id: 'ext-mega-bt21',
    rank: 120,
    bankCode: '017',
    bankName: '兆豐商銀',
    cardName: '兆豐宇宙明星 BT21 信用卡',
    network: 'Mastercard',
    theme: 'violet',
    badge: '行動支付',
    rewardHeadline: '最高 5.5%',
    scenarios: ['LINE Pay', '網購', '訂閱', '旅日韓'],
    highlights: [
      'LINE Pay、街口、Apple Pay 等行動支付高回饋，2026 搭配兆豐「優惠自由選」登錄最高 5.5%',
      '涵蓋指定影音、日韓實體、台灣 Pay 與旅遊平台自選加碼'
    ],
    editorReview: {
      verdict: '兆豐行動支付主力卡，2026 結合「優惠自由選」彈性更高。',
      prosTips: [
        '前月刷滿門檻並完成電子帳單與自扣，即可於優惠自由選平台自選 5 大熱門通路再疊加 1%。'
      ],
      pitfalls: [
        '行動支付加碼設有每期回饋上限，且優惠自由選須記得於平台登錄通路。'
      ]
    },
    officialApplyUrl: 'https://www.megabank.com.tw/personal/credit-card/card/bt21',
  },
  {
    id: 'ext-hncb-inet',
    rank: 121,
    bankCode: '008',
    bankName: '華南銀行',
    cardName: '華南 i 網購生活卡',
    network: 'JCB',
    theme: 'ocean',
    badge: '網購 / JCB',
    rewardHeadline: '最高 10%',
    scenarios: ['網購', '訂閱', 'JCB 搶登錄'],
    highlights: [
      '指定網購與數位通路現金回饋，JCB 晶緻悠遊版同享每月 JCB 悠遊自動加值 10%',
      '小資族入門網購＋搶登錄雙用卡'
    ],
    editorReview: {
      verdict: '同時兼顧網購與 JCB 悠遊 10% 搶登錄的實用公股卡。',
      prosTips: [
        '優先選擇 JCB 晶緻悠遊版，每月 1、11、21 日可搶 JCB 悠遊自動加值 10%。'
      ],
      pitfalls: [
        '網購加碼通常需搭配電子帳單或華南帳戶自扣並留意每期上限。'
      ]
    },
    officialApplyUrl: 'https://www.hncb.com.tw/',
  },
  {
    id: 'ext-scb-linebank',
    rank: 122,
    bankCode: '052',
    bankName: '渣打銀行',
    cardName: '渣打 LINE Bank 聯名卡',
    network: 'Mastercard',
    theme: 'emerald',
    badge: '無腦現金',
    rewardHeadline: '最高 3%',
    scenarios: ['一般消費', '旅日韓', '網購'],
    highlights: [
      '國內一般消費 2%、海外消費 3% 現金回饋無上限，免切權益免登錄',
      '大額消費、保費與海外購物無腦刷代表卡'
    ],
    editorReview: {
      verdict: '討厭記規則與切權益的人必備，國內 2%／海外 3% 無上限超純粹！',
      prosTips: [
        '完全沒有回饋上限，繳學費、裝潢、大額網購或海外消費刷起來最安心。'
      ],
      pitfalls: [
        '回饋現金點數須達指定門檻方可折抵帳單，且不含超商與部分代繳項目。'
      ]
    },
    officialApplyUrl: 'https://www.sc.com/tw/credit-cards/line-bank-credit-card/',
  },
  {
    id: 'ext-tcbbank-mysense',
    rank: 123,
    bankCode: '053',
    bankName: '台中銀行',
    cardName: '台中銀 MySense 悠遊御璽卡',
    network: 'VISA',
    theme: 'ocean',
    badge: '支付 / 影音',
    rewardHeadline: '最高 10%',
    scenarios: ['LINE Pay', '餐飲外送', '訂閱'],
    highlights: [
      'LINE Pay、街口支付、兩大外送及指定串流影音（Netflix / Spotify / KKBOX）最高 10% 現金回饋',
      '搭配台中銀 12 月行動支付與餐飲滿額登錄更補'
    ],
    editorReview: {
      verdict: '低調但回饋率驚人的隱藏版行動支付＋外送＋串流 10% 好卡！',
      prosTips: [
        '日常綁 LINE Pay、街口支付、點外送與付 Netflix 月費都能吃到最高 10%。'
      ],
      pitfalls: [
        '當期須達成一般消費低消門檻（如 NT$2,000 以上）才啟動 10% 加碼，且設有每月回饋上限 NT$300。'
      ]
    },
    officialApplyUrl: 'https://www.tcbbank.com.tw/',
  },
  {
    id: 'ext-next-jiangjiang',
    rank: 124,
    bankCode: '823',
    bankName: '將來銀行',
    cardName: '將來將將卡',
    network: 'VISA',
    theme: 'gold',
    badge: '簽帳神卡',
    rewardHeadline: '最高 5%',
    scenarios: ['一般消費', '網購', '餐飲外送', '旅日韓'],
    highlights: [
      '純網銀簽帳金融卡，每月 1 日 App 登錄「理想生活指定通路」（外送、網購、海外等）最高 5% N 點',
      '無須信用審核，學生與新鮮人也能輕鬆入手'
    ],
    editorReview: {
      verdict: '學生族與不想辦信用卡族群的 5% 高回饋簽帳金融卡首選。',
      prosTips: [
        '1 N 點 = NT$1 可直接折抵消費，涵蓋海外、網購與餐飲外送通路。'
      ],
      pitfalls: [
        '屬於簽帳金融卡須確保帳戶餘額充足，且部分月份指定加碼需於將來銀行 App 完成登錄。'
      ]
    },
    officialApplyUrl: 'https://www.nextbank.com.tw/',
  },
  {
    id: 'ext-obank-debit',
    rank: 125,
    bankCode: '048',
    bankName: '王道銀行',
    cardName: '王道簽帳金融卡',
    network: 'Mastercard',
    theme: 'gold',
    badge: '每月搶加碼',
    rewardHeadline: '最高 5%',
    scenarios: ['LINE Pay', '網購', '餐飲外送'],
    highlights: [
      '每月 1 日開放指定支付（LINE Pay / 街口）、網購與百貨餐飲加碼 +4% 限量登錄',
      '現金回饋直接入帳活存帳戶'
    ],
    editorReview: {
      verdict: '簽帳金融卡中搶登錄活動最豐富的銀行之一，現金直接入帳超直覺。',
      prosTips: [
        '記得於本 App 設定每月 1 日與 10 日（保費加碼）鬧鐘，搶到登錄後回饋率直逼主力信用卡。'
      ],
      pitfalls: [
        '加碼活動多為每月限量登錄，未搶到登錄時僅享基本 1% 現金回饋。'
      ]
    },
    officialApplyUrl: 'https://www.o-bank.com/',
  },
  {
    id: 'ext-linebank-fastpoint',
    rank: 126,
    bankCode: '824',
    bankName: '連線銀行（LINE Bank）',
    cardName: 'LINE Bank 快點卡',
    network: 'VISA',
    theme: 'emerald',
    badge: '即時入點',
    rewardHeadline: '最高 4%',
    scenarios: ['LINE Pay', '超商量販', '餐飲外送'],
    highlights: [
      '刷卡消費 LINE POINTS 即時入帳，搭配週末／午餐指定通路切換享加碼回饋',
      '開立 LINE Bank 數位帳戶即可免費申請'
    ],
    editorReview: {
      verdict: '刷完秒入 LINE POINTS 的純網銀簽帳卡，適合日常小額超商與餐飲。',
      prosTips: [
        '於 App 內選擇「快點吃午餐」或「快點過週末」等權益，指定時段刷超商與外送更賺。'
      ],
      pitfalls: [
        '指定時段加碼常有限量名額，且屬簽帳金融卡消費當下直接圈存帳戶餘額。'
      ]
    },
    officialApplyUrl: 'https://www.linebank.com.tw/',
  },
  {
    id: 'ext-skbank-huanyu',
    rank: 127,
    bankCode: '103',
    bankName: '新光銀行',
    cardName: '新光寰宇現金回饋卡',
    network: 'VISA',
    theme: 'ocean',
    badge: '支付 / 海外',
    rewardHeadline: '最高 3%',
    scenarios: ['LINE Pay', '網購', '旅日韓'],
    highlights: [
      '指定行動支付與海外消費最高 3% 現金點數回饋',
      '既存卡友日常支付與海外消費仍具實用性'
    ],
    editorReview: {
      verdict: '行動支付與海外消費長青卡，但須留意台新與新光整併停發時程。',
      prosTips: [
        '已持有舊卡友仍可搭配新光每月 1 日滿額活動登錄持續累積點數。'
      ],
      pitfalls: [
        '因應「新新併」整併，新光信用卡已停止對外新申辦，舊卡將陸續轉換為台新 Richart 卡系列。'
      ]
    },
    officialApplyUrl: 'https://www.skbank.com.tw/',
  },
  {
    id: 'ext-yuanta-diamond',
    rank: 128,
    bankCode: '806',
    bankName: '元大銀行',
    cardName: '元大鑽金智富卡',
    network: 'Mastercard',
    theme: 'gold',
    badge: '海外 / 支付',
    rewardHeadline: '最高 3%',
    scenarios: ['一般消費', '旅日韓', '超商量販'],
    highlights: [
      '海外消費最高 2.2%–3% 無上限，不定期搭配 Apple Pay 20% 與全聯／悠遊加值登錄活動',
      '元大長青無腦現金回饋系列'
    ],
    editorReview: {
      verdict: '穩定耐用的海外無腦現金回饋卡，搭配節慶 Apple Pay 登錄很補。',
      prosTips: [
        '留意元大銀行每月初與檔期的 Apple Pay / 行動支付限量登錄活動，疊加回饋率高。'
      ],
      pitfalls: [
        '平時國內基本回饋為 1.2%，日常國內消費建議優先改刷其他高回饋主力卡。'
      ]
    },
    officialApplyUrl: 'https://www.yuantabank.com.tw/',
  },
  {
    id: 'ext-sunny-yaojing',
    rank: 129,
    bankCode: '108',
    bankName: '陽信銀行',
    cardName: '陽信曜晶卡',
    network: 'JCB',
    theme: 'gold',
    badge: '旅日 / JCB',
    rewardHeadline: '最高 10%',
    scenarios: ['旅日韓', 'JCB 搶登錄'],
    highlights: [
      '日本消費最高 3.1% 現金回饋無上限，同時支援 JCB 悠遊自動加值 10% 搶登錄',
      '搭配陽信每月 5 日台灣 Pay 與 20 日集食送 $100 活動'
    ],
    editorReview: {
      verdict: '小眾但好用的旅日無上限＋JCB 10% 搶登錄雙用卡。',
      prosTips: [
        '日本刷卡回饋無上限，國內也能用來搶每月 JCB 悠遊自動加值 10% 與陽信台灣 Pay 活動。'
      ],
      pitfalls: [
        '須注意電子帳單或年度消費免年費條件，且國內一般消費基本回饋較普通。'
      ]
    },
    officialApplyUrl: 'https://www.sunnybank.com.tw/',
  },
  {
    id: 'ext-tcb-kanahei',
    rank: 130,
    bankCode: '006',
    bankName: '合庫商銀',
    cardName: '合庫卡娜赫拉悠遊聯名卡（環保綠能）',
    network: 'JCB',
    theme: 'emerald',
    badge: '行動支付 / JCB',
    rewardHeadline: '最高 10%',
    scenarios: ['LINE Pay', '網購', 'JCB 搶登錄'],
    highlights: [
      '行動支付與網購最高 3% 現金回饋，JCB 晶緻悠遊版可參加每月 JCB 悠遊自動加值 10%',
      '可愛卡面搭配公股銀行穩定優惠'
    ],
    editorReview: {
      verdict: '公股銀行中顏值高又實用的行動支付＋JCB 10% 搶登錄卡。',
      prosTips: [
        '選 JCB 悠遊卡版本即可同時參加每月 1、11、21 日 JCB 10% 自動加值活動。'
      ],
      pitfalls: [
        '行動支付與網購加碼設有當期消費門檻與每月回饋上限。'
      ]
    },
    officialApplyUrl: 'https://www.tcb-bank.com.tw/',
  },
  {
    id: 'ext-land-jcb-easy',
    rank: 131,
    bankCode: '005',
    bankName: '土地銀行',
    cardName: '土銀 JCB 晶緻悠遊卡',
    network: 'JCB',
    theme: 'ocean',
    badge: 'JCB 搶登錄',
    rewardHeadline: '最高 10%',
    scenarios: ['JCB 搶登錄', '旅日韓'],
    highlights: [
      'JCB 晶緻悠遊自動加值 10% 熱門搶登錄工具卡，搭配土銀台灣 Pay 每月送 $188 活動',
      '公股銀行免年費門檻親民'
    ],
    editorReview: {
      verdict: '專門用來多養一張 JCB 晶緻悠遊卡搶每月 10% 的高 CP 值工具卡。',
      prosTips: [
        '每張 JCB 悠遊卡每年限登錄 3 次，多持一張土銀 JCB 卡就能把全年額度擴充到 6 次以上！'
      ],
      pitfalls: [
        '日常一般消費回饋偏低，定位為 JCB 搶登錄＋台灣 Pay 專用卡最合適。'
      ]
    },
    officialApplyUrl: 'https://oi.landbank.com.tw/card',
  },
  {
    id: 'ext-bot-green',
    rank: 132,
    bankCode: '004',
    bankName: '臺灣銀行',
    cardName: '臺銀綠行卡',
    network: 'Mastercard',
    theme: 'emerald',
    badge: '綠色 / 交通',
    rewardHeadline: '最高 5%',
    scenarios: ['一般消費', '超商量販'],
    highlights: [
      '達成 3 任務（電子帳單＋臺銀帳戶自扣＋綁定台灣 Pay）享綠色消費與低碳出行／一卡通自動加值 5% 加碼（舊戶每月合併上限 NT$300 可刷 $6,000；新戶每月上限 NT$500 可刷 $10,000；至 2026/12/31）',
      '全聯門市消費須透過「一卡通自動加值（每次 $1,000）」觸發 5%，綠色通路另含里仁、聖德科斯、棉花田、高鐵台鐵'
    ],
    editorReview: {
      verdict: '公股銀行中主打通勤、一卡通自動加值與綠色消費的 5% 現金回饋卡。',
      prosTips: [
        '同時設定電子帳單、臺銀帳戶自動扣繳並綁定台灣 Pay 後，全聯結帳觸發一卡通自動加值（每次 $1,000）即可拿 5%（舊戶月上限 NT$300／可加值 $6,000；新戶月上限 NT$500／可加值 $10,000）。'
      ],
      pitfalls: [
        '5% 綠色加碼（含綠色通路、行動支付與一卡通自動加值）合併計算每期上限：舊戶 NT$300／月、新戶 NT$500／月（至 2026/12/31）；全聯實體直接刷卡不在綠色通路名單內，務必走一卡通自動加值。'
      ]
    },
    officialApplyUrl: 'https://www.bot.com.tw/',
  },
  {
    id: 'ext-tbb-sustain',
    rank: 133,
    bankCode: '050',
    bankName: '臺灣企銀',
    cardName: '臺企銀永續生活一卡通卡',
    network: 'Mastercard',
    theme: 'emerald',
    badge: '數位 / 海外',
    rewardHeadline: '最高 3.5%',
    scenarios: ['一般消費', '旅日韓'],
    highlights: [
      '搭配 Hokii 數位帳戶享國內最高 2.5%、海外最高 3.5% 現金回饋',
      '公股銀行中難得的高比例無腦海外刷卡選擇'
    ],
    editorReview: {
      verdict: '搭配 Hokii 數位帳戶就能解鎖海外 3.5% 的公股黑馬卡。',
      prosTips: [
        '同時開立臺企銀 Hokii 數位帳戶即可升級國內 2.5% / 海外 3.5% 現金回饋。'
      ],
      pitfalls: [
        '未開立 Hokii 數位帳戶僅享基礎回饋，且加碼部分設有每期上限。'
      ]
    },
    officialApplyUrl: 'https://www.tbb.com.tw/',
  },
  {
    id: 'ext-bok-lohas',
    rank: 134,
    bankCode: '016',
    bankName: '高雄銀行',
    cardName: '高銀樂活悠遊卡',
    network: 'JCB',
    theme: 'emerald',
    badge: 'JCB 搶登錄',
    rewardHeadline: '最高 10%',
    scenarios: ['JCB 搶登錄'],
    highlights: [
      '支援每月 1、11、21 日 JCB 晶緻悠遊自動加值 10% 限量登錄活動',
      '南部卡友養卡搶 JCB 額度的便利選擇'
    ],
    editorReview: {
      verdict: '專攻 JCB 悠遊自動加值 10% 搶登錄的擴充卡槽好選擇。',
      prosTips: [
        '搭配本 App 每月 1、11、21 日鬧鐘與年度 3 次追蹤器使用最省心。'
      ],
      pitfalls: [
        '一般消費基本回饋較低，建議專卡用於 JCB 悠遊加值與指定活動。'
      ]
    },
    officialApplyUrl: 'https://www.bok.com.tw/',
  },
  {
    id: 'ext-entie-easycard',
    rank: 135,
    bankCode: '816',
    bankName: '安泰銀行',
    cardName: '安泰悠遊聯名卡',
    network: 'JCB',
    theme: 'ocean',
    badge: 'JCB 搶登錄',
    rewardHeadline: '最高 10%',
    scenarios: ['JCB 搶登錄'],
    highlights: [
      'JCB 晶緻悠遊版可參與每月 JCB 悠遊自動加值 10% 與餐飲半價登錄',
      '適合想擴充每年 JCB 搶登錄張數的卡友'
    ],
    editorReview: {
      verdict: '實用的 JCB 悠遊 10% 搶登錄擴充卡。',
      prosTips: [
        '申請時務必選擇 JCB 晶緻悠遊卡版本，才能參與每月 10% 自動加值搶登錄。'
      ],
      pitfalls: [
        '平時一般消費回饋率不高，建議專注於 JCB 國際組織活動。'
      ]
    },
    officialApplyUrl: 'https://www.entiebank.com.tw/',
  },
  {
    id: 'ext-cota-visa-sig',
    rank: 136,
    bankCode: '147',
    bankName: '三信商銀',
    cardName: '三信商銀 VISA 御璽卡',
    network: 'VISA',
    theme: 'ocean',
    badge: '基礎回饋',
    rewardHeadline: '最高 1.5%',
    scenarios: ['一般消費'],
    highlights: [
      '三信商銀主力御璽卡，提供穩健一般消費現金回饋與基本旅平險',
      '適合已有三信商銀往來帳戶的存戶搭配使用'
    ],
    editorReview: {
      verdict: '三信商銀存戶的穩健基礎卡，規則簡單無複雜切換。',
      prosTips: [
        '適合搭配三信帳戶扣繳作為日常備用卡使用。'
      ],
      pitfalls: [
        '高回饋特定通路活動較少，追求高比例回饋建議搭配其他民營主力卡。'
      ]
    },
    officialApplyUrl: 'https://www.cotabank.com.tw/',
  },
  {
    id: 'ext-ctbc-cpc',
    rank: 137,
    bankCode: '822',
    bankName: '中國信託',
    cardName: '中信中油聯名卡',
    network: 'VISA',
    theme: 'ocean',
    badge: '中油加油神卡',
    rewardHeadline: '最高 6.8%',
    scenarios: ['一般消費'],
    highlights: [
      '中油 Pay 綁定中信中油聯名卡「先儲值再加油」最高享 6.8% 回饋（含中油 VIP 點數＋中信紅利 3 倍＋週一儲值滿 $3,000 加碼 2%；活動至 2026/12/31）',
      '單純刷實體卡於中油直營站消費享紅利加倍（約 0.8%–1%），務必透過中油 Pay 線上儲值才能吃滿最高 6.8%'
    ],
    editorReview: {
      verdict: '固定加台灣中油必備神卡，關鍵玩法是「中油 Pay 線上儲值＋週一滿額」才能拿到最高 6.8%！',
      prosTips: [
        '週一透過中油 Pay 使用中油聯名卡線上儲值單筆滿 NT$3,000（行動捷利卡），疊加加油 VIP 點數與紅利加倍最高達 6.8%（效期至 2026/12/31）。'
      ],
      pitfalls: [
        '若直接拿實體卡去中油刷卡（未用中油 Pay 儲值），基本回饋僅約 0.8%–1%；且限台灣中油直營站與指定加盟站使用。'
      ]
    },
    officialApplyUrl: 'https://www.ctbcbank.com/twrbo/zh_tw/cc_index/cc_product/cc_introduction_index.html',
  },
  {
    id: 'ext-cathay-formosa',
    rank: 138,
    bankCode: '013',
    bankName: '國泰世華',
    cardName: '國泰台塑聯名卡',
    network: 'Mastercard',
    theme: 'emerald',
    badge: '台塑／台亞加油',
    rewardHeadline: '最高約 6%',
    scenarios: ['一般消費'],
    highlights: [
      '台亞／福懋／西歐／速邁樂（台塑油品）自助加油天天降 NT$1.2/公升、每週三滿 25 公升現折 NT$25，疊加加油金每公升折 NT$1（綜合約 5%–6%；活動至 2026/12/31）',
      '站內加油每公升累積加油金，於指定加油站下次加油直接折抵油資'
    ],
    editorReview: {
      verdict: '常加台亞、福懋、西歐等台塑油品車主的首選，週三自助加滿 25 公升回饋最有感。',
      prosTips: [
        '週三加油日於台亞／福懋自助加油單筆加滿 25 公升以上，可疊加每公升降價、現折 $25 與加油金折抵（活動至 2026/12/31）。'
      ],
      pitfalls: [
        '加油優惠僅限台塑油品合作站（台亞、福懋、西歐等），不適用台灣中油或全國加油站；加油金有折抵上限與效期。'
      ]
    },
    officialApplyUrl: 'https://www.cathay-cube.com.tw/cathaybk/personal/product/credit-card/cards/formosa',
  },
  {
    id: 'ext-ubot-npc',
    rank: 139,
    bankCode: '803',
    bankName: '聯邦銀行',
    cardName: '聯邦全國加油聯名卡',
    network: 'VISA',
    theme: 'crimson',
    badge: '全國加油專用',
    rewardHeadline: '最高約 6%',
    scenarios: ['一般消費'],
    highlights: [
      '全國加油站自助加油天天降 NT$1.3/公升、週二加油日最高降 NT$1.8/公升（約 5%–6%），可疊加全國加油站 App 降價券（活動至 2026/12/31）',
      '新戶首刷另贈首 3 次加油每公升降 NT$2–$3 優惠券'
    ],
    editorReview: {
      verdict: '住家或通勤路線旁有全國加油站的車主必辦，週二自助加油降幅穩居市場前段班。',
      prosTips: [
        '綁定全國加油站 App 領取週二降價券並走自助加油，單筆滿額還能額外累積大利點折抵油資（活動至 2026/12/31）。'
      ],
      pitfalls: [
        '高降幅僅限全國加油站站內消費，不適用台灣中油或台亞；單筆加油降價通常設有公升數上限（如 100 公升內）。'
      ]
    },
    officialApplyUrl: 'https://card.ubot.com.tw/',
  },
  {
    id: 'ext-ubot-mcard',
    rank: 140,
    bankCode: '803',
    bankName: '聯邦銀行',
    cardName: '聯邦幸福 M 卡',
    network: 'Mastercard',
    theme: 'crimson',
    badge: '航空／旅遊 6%',
    rewardHeadline: '最高 6%',
    scenarios: ['旅日韓'],
    highlights: [
      '華航、長榮、星宇等航空官網、指定旅行社與訂房網最高 6% 現金回饋（加碼月上限 NT$300，約可刷 NT$5,000；至 2026/12/31）',
      '海外一般消費享 3% 無上限（須申請電子帳單）'
    ],
    editorReview: {
      verdict: '買亞太線機票、廉航、訂房與旅行社行程的超強 6% 現金回饋旅遊卡！',
      prosTips: [
        '購買金額在 NT$5,000～$10,000 左右的中低價機票、飯店或交通票券時，用幸福 M 卡吃滿 6% 加碼最划算。'
      ],
      pitfalls: [
        '指定旅遊／航空 6% 加碼每月上限 NT$300（約刷 NT$5,000 封頂），購買 NT$30,000 以上長程機票建議改刷玉山 Unicard（4.5% 可刷 $14.2 萬）或國泰 CUBE（3.3% 無上限）。'
      ]
    },
    officialApplyUrl: 'https://card.ubot.com.tw/',
  },
  {
    id: 'ext-sinopac-dual',
    rank: 141,
    bankCode: '807',
    bankName: '永豐銀行',
    cardName: '永豐幣倍卡',
    network: 'Mastercard',
    theme: 'midnight',
    badge: '外幣／航空 6%',
    rewardHeadline: '最高 6%',
    scenarios: ['旅日韓'],
    highlights: [
      '完成永豐帳戶自扣與任務，國內外航空官網、旅行社與海外精選通路享國內最高 5%、國外最高 6%（精選加碼上限 NT$800/月，約可刷 NT$20,000；至 2026/12/31）',
      '支援美元／日圓／歐元雙幣結算，適合外幣帳戶直接扣款省換匯差'
    ],
    editorReview: {
      verdict: '同時適合買 NT$20,000 內機票與外幣扣款的雙幣旅遊主力卡。',
      prosTips: [
        '精選通路加碼上限達 NT$800/月（可刷約 NT$20,000），買一張日韓來回機票或飯店住宿非常夠用。'
      ],
      pitfalls: [
        '須符合永豐外幣帳戶任務等級（如懂匯／超匯）並設定自動扣繳才享完整高回饋，超過上限則回歸基本回饋。'
      ]
    },
    officialApplyUrl: 'https://bank.sinopac.com/',
  },
  {
    id: 'ext-ctbc-chinaair',
    rank: 142,
    bankCode: '822',
    bankName: '中國信託',
    cardName: '中信中華航空聯名卡',
    network: 'VISA',
    theme: 'violet',
    badge: '華航官網 86折起',
    rewardHeadline: '最優 $9/哩',
    scenarios: ['旅日韓'],
    highlights: [
      '華航／華信官網專區購票享專屬折扣：鼎尊無限 86 折起、璀璨無限 89 折起、商務御璽 95 折起（限台灣出發自營航班；至 2026/12/31）',
      '華航官網購票與國外實體 2 倍哩程：鼎尊 NT$9/哩（上限 8 萬哩/月）、璀璨 NT$10/哩（上限 6 萬哩/月）、商務御璽 NT$15/哩（上限 2 萬哩/月）；生日月國外實體 3 倍最優 NT$6/哩'
    ],
    editorReview: {
      verdict: '華航常客必備聯名卡，同時享有官網購票折扣、2 倍哩程加速與首刷華夏金卡會籍。',
      prosTips: [
        '商務御璽卡首年免年費（次年刷滿 6 萬免年費），即可享華航官網 95 折起與 $15/哩；重度飛友直上璀璨（年費 $8,000）或鼎尊（年費 $22,000）可拿華夏金卡與貴賓室。'
      ],
      pitfalls: [
        '官網購票折扣須透過「中信華航聯名卡專區」下單且不適用特惠 L 艙與聯營航班；若沒有集哩程習慣，單純買機票刷玉山 Unicard（4.5%）或國泰 CUBE（3.3% 無上限）折現更直覺。'
      ]
    },
    officialApplyUrl: 'https://www.ctbcbank.com/twrbo/zh_tw/cc_index/cc_product/cc_introduction_index.html',
  },
  {
    id: 'ext-cathay-eva',
    rank: 143,
    bankCode: '013',
    bankName: '國泰世華',
    cardName: '國泰長榮航空聯名卡',
    network: 'VISA',
    theme: 'emerald',
    badge: '長榮最優 $10/哩',
    rewardHeadline: '最優 $10/哩',
    scenarios: ['旅日韓'],
    highlights: [
      '長榮航空官網購票與海外消費啟動倍數引擎最優 NT$10/哩（極致無限卡，年度加碼上限 15 萬哩；至 2026/12/31）',
      '極致無限卡另享長榮專屬優先報到、機場貴賓室與免費機場接送禮遇'
    ],
    editorReview: {
      verdict: '長榮航空常客主力集哩卡，搭配倍數引擎官網購票 $10/哩累積速度極快。',
      prosTips: [
        '刷長榮官網機票或出國前務必於 App 確認「倍數引擎」已開啟，以吃滿 $10/哩加速回饋。'
      ],
      pitfalls: [
        '極致無限卡年費較高（NT$20,000），適合每年固定搭長榮並規劃換商務艙機票的常客；輕度旅客建議用現金／點數回饋卡。'
      ]
    },
    officialApplyUrl: 'https://www.cathay-cube.com.tw/',
  },
  {
    id: 'ext-esun-starlux',
    rank: 144,
    bankCode: '808',
    bankName: '玉山銀行',
    cardName: '玉山星宇航空聯名卡',
    network: 'Mastercard',
    theme: 'gold',
    badge: '星宇最優 $5/哩',
    rewardHeadline: '最優 $5/哩',
    scenarios: ['旅日韓'],
    highlights: [
      '星宇航空官網購票與海外消費最優 NT$10/哩，生日當月海外與指定消費更享最優 NT$5/哩（世界卡／世界之極卡；至 2026/12/31）',
      '享星宇航空優先報到、免費機上 Wi-Fi 與宇宙會員哩程加速禮遇'
    ],
    editorReview: {
      verdict: '星宇航空愛好者首選聯名卡，生日當月海外 $5/哩累積速度稱霸市場。',
      prosTips: [
        '規劃購買星宇機票或出國大額消費盡量安排在生日當月，能以 $5/哩極速衝高哩程。'
      ],
      pitfalls: [
        '世界卡以上須繳交剛性年費（如世界卡 NT$3,000），且星宇哩程僅限兌換星宇航線與合作夥伴。'
      ]
    },
    officialApplyUrl: 'https://www.esunbank.com/zh-tw/personal/credit-card',
  },
  {
    id: 'epay-pxpayplus',
    rank: 140,
    bankCode: 'EPAY',
    bankName: '電子支付 · 全支付',
    cardName: '全支付（PX Pay Plus）',
    network: 'VISA',
    theme: 'ocean',
    badge: '需配合作銀行',
    rewardHeadline: '最高 4.5%',
    scenarios: ['電子支付', '超商量販', '旅日韓'],
    highlights: [
      '須連結「國泰世華／元大／第一／將來／華泰」指定銀行帳戶扣款，全聯與特約通路最高 3%–4.5% 全點',
      '日本 PayPay 跨境掃碼搭配指定合作銀行帳戶免 1.5% 海外手續費再享加碼回饋'
    ],
    editorReview: {
      verdict: '全聯與日本 PayPay 掃碼神隊友，重點在於一定要連結指定合作銀行帳戶扣款才有高回饋！',
      prosTips: [
        '帳戶扣款優先綁定國泰世華、元大、第一或將來銀行帳戶；若用信用卡綁定，建議改綁玉山 Unicard 或彰銀 My 樂卡（全聯內多數信用卡不回饋，請改用帳戶扣款）。'
      ],
      pitfalls: [
        '若未綁定活動指定的合作銀行帳戶，一般消費基本回饋較低；且全聯店內消費多數信用卡排除回饋，務必切為銀行帳戶扣款。'
      ]
    },
    officialApplyUrl: 'https://www.pxpayplus.com/',
  },
  {
    id: 'epay-jkopay',
    rank: 141,
    bankCode: 'EPAY',
    bankName: '電子支付 · 街口支付',
    cardName: '街口支付（JKOPAY）',
    network: 'Mastercard',
    theme: 'crimson',
    badge: '需配台新／合作銀行',
    rewardHeadline: '最高 6%',
    scenarios: ['電子支付', '超商量販', '餐飲外送', '旅日韓'],
    highlights: [
      '須搭配「台新街口聯名卡」於指定精選通路享最高 3%–6% 街口幣，或連結台新 Richart／王道／合庫銀行帳戶扣款享指定加碼',
      '支援全台超商、餐飲、夜市與日本 PayPay 跨境掃碼付款'
    ],
    editorReview: {
      verdict: '全台普及率極高的電子支付，搭配台新街口聯名卡或合作銀行帳戶（台新／王道／合庫）回饋最有感。',
      prosTips: [
        '日常綁定台新街口聯名卡、玉山 Unicard、玉山 U Bear 或華南 SnY 卡，繳費與超商消費前先看當月合作品牌加碼券。'
      ],
      pitfalls: [
        '街口幣折抵上限為單筆消費金額 30%，且非台新街口卡／指定合作銀行帳戶時，一般通路基本回饋僅約 1%。'
      ]
    },
    officialApplyUrl: 'https://www.jkopay.com/',
  },
  {
    id: 'epay-easywallet',
    rank: 142,
    bankCode: 'EPAY',
    bankName: '電子支付 · 悠遊付',
    cardName: '悠遊付（Easy Wallet）',
    network: 'VISA',
    theme: 'emerald',
    badge: '需配合作銀行／指定卡',
    rewardHeadline: '最高 5%',
    scenarios: ['電子支付', '超商量販', '餐飲外送'],
    highlights: [
      '連結「遠銀 Bankee／凱基／玉山／彰銀」等指定銀行帳戶或綁定玉山 Unicard／凱基魔 BUY／彰銀 My 樂，筆筆回饋最高 3%–5%',
      '週五會員日與指定餐飲、百貨、繳稅費常有疊加回饋活動'
    ],
    editorReview: {
      verdict: '通勤族與繳費神工具，搭配月級距任務＋指定合作銀行帳戶或高回饋卡能疊出 3%–5%。',
      prosTips: [
        '建議連結合作銀行帳戶（如遠銀、凱基、玉山）或綁定玉山 Unicard／凱基魔 BUY 卡，並留意每月 1 號與週五會員日加碼。'
      ],
      pitfalls: [
        '多數加碼活動設有每月名額與回饋上限（常在月中額滿），大額消費前建議先看悠遊付 App 內剩餘額度公告。'
      ]
    },
    officialApplyUrl: 'https://easywallet.easycard.com.tw/',
  },
  {
    id: 'epay-icashpay',
    rank: 143,
    bankCode: 'EPAY',
    bankName: '電子支付 · icash Pay',
    cardName: 'icash Pay（愛金卡）',
    network: 'Mastercard',
    theme: 'gold',
    badge: '需配中信／指定銀行',
    rewardHeadline: '最高 11%',
    scenarios: ['電子支付', '超商量販', '餐飲外送'],
    highlights: [
      '須配合「中信 uniopen 聯名卡」於 7-ELEVEN、萬家福、樂家康、康是美、星巴克跨品牌最高 11% OPENPOINT',
      '另配合「元大／第一／華南／兆豐」指定銀行帳戶或信用卡，享週五至週日指定通路最高 7%–10% 加碼'
    ],
    editorReview: {
      verdict: '統一集團通路必備電子支付，配合中信 uniopen 聯名卡或元大／第一／華南／兆豐指定活動回饋最強。',
      prosTips: [
        '在 7-ELEVEN、萬家福、樂家康、康是美、星巴克結帳優先用 icash Pay 綁中信 uniopen 卡；週末再搭配指定銀行滿額加碼活動。'
      ],
      pitfalls: [
        '若未配合中信 uniopen 卡或當期指定合作銀行（元大／第一／華南／兆豐等）活動，一般消費回饋不高，使用前務必確認配合銀行。'
      ]
    },
    officialApplyUrl: 'https://www.icashpay.com.tw/',
  },
  {
    id: 'epay-taiwanpay',
    rank: 144,
    bankCode: 'EPAY',
    bankName: '電子支付 · 台灣 Pay',
    cardName: '台灣 Pay（TWQR）',
    network: 'VISA',
    theme: 'ocean',
    badge: '需配公股／合作銀行',
    rewardHeadline: '最高 5%',
    scenarios: ['電子支付', '超商量販', '餐飲外送'],
    highlights: [
      '須配合「第一／華南／彰銀／合庫／兆豐／臺銀／土銀／臺企銀」銀行帳戶、金融卡或信用卡掃碼（TWQR），享常態 2% 至活動最高 5%',
      '支援全台 TWQR 共通碼、公用事業繳費、夜市與商圈滿額現折'
    ],
    editorReview: {
      verdict: '公股銀行存戶必用！配合八大公股銀行帳戶或信用卡（如彰銀 My 樂、華南 SnY、合庫卡娜赫拉）常態就有 2% 起跳。',
      prosTips: [
        '使用第一、華南、彰銀、合庫、兆豐、臺銀、土銀、臺企銀的行動網銀綁定台灣 Pay 金融卡／帳戶，消費免掏卡即可拿紅利點數與商圈 10%–20% 活動。'
      ],
      pitfalls: [
        '2% 等值紅利回饋限綁定參與活動之合作銀行金融卡／帳戶，且設有每月回饋上限；綁定信用卡則依各發卡銀行規則計算。'
      ]
    },
    officialApplyUrl: 'https://www.taiwanpay.com.tw/',
  },
  {
    id: 'epay-pluspay',
    rank: 145,
    bankCode: 'EPAY',
    bankName: '電子支付 · 全盈+PAY',
    cardName: '全盈+PAY（全家）',
    network: 'VISA',
    theme: 'ocean',
    badge: '需配玉山／合作銀行',
    rewardHeadline: '最高 4.5%',
    scenarios: ['電子支付', '超商量販'],
    highlights: [
      '須配合「玉山銀行（Unicard／數位帳戶）」或「台新／元大」合作銀行於全家便利商店與特約通路消費，享最高 3.5%–4.5%',
      '內建於全家 App 與智生活 App，消費同時累積全家 Fa 點'
    ],
    editorReview: {
      verdict: '常逛全家便利商店首選電子支付，搭配玉山 Unicard 或玉山／元大銀行帳戶扣款最划算。',
      prosTips: [
        '直接綁定玉山 Unicard 享百大特店最高 4.5% e point，或搭配玉山／元大指定帳戶扣款活動在全家賺點。'
      ],
      pitfalls: [
        '非合作銀行卡片在全家常被列為超商排除通路無回饋，務必確認所綁定的銀行卡（如玉山 Unicard）有認列全盈+PAY。'
      ]
    },
    officialApplyUrl: 'https://www.pluspay.com.tw/',
  },
  {
    id: 'epay-ipassmoney',
    rank: 146,
    bankCode: 'EPAY',
    bankName: '電子支付 · iPASS MONEY',
    cardName: 'iPASS MONEY（一卡通）',
    network: 'JCB',
    theme: 'emerald',
    badge: '需配聯邦／合作銀行',
    rewardHeadline: '最高 10%',
    scenarios: ['電子支付', '超商量販', '旅日韓'],
    highlights: [
      '萊爾富結帳使用 iPASS MONEY 綁定聯邦信用卡享天天不限金額 10% 現折無上限，單筆滿 $200 另享一卡通綠點 10%（上限 50 點/月，不含菸品代收）',
      '須連結「聯邦銀行／LINE Bank／玉山／王道」等指定合作銀行帳戶或綁玉山 Unicard，享 TWQR 掃碼與日本 PayPay 跨境付款'
    ],
    editorReview: {
      verdict: '萊爾富神級支付！綁定聯邦信用卡享 10% 現折無上限，亦支援日本 PayPay 與各項帳單繳費。',
      prosTips: [
        '在萊爾富結帳直接用 iPASS MONEY 綁聯邦信用卡享 10% 現折無上限，單筆滿 $200 再疊加一卡通綠點 10%（月上限 50 點）。'
      ],
      pitfalls: [
        '10% 現折排除菸品、代收代售與部分折扣商品；提領至非指定合作銀行帳戶可能產生 NT$15 轉帳手續費。'
      ]
    },
    officialApplyUrl: 'https://www.i-pass.com.tw/',
  },
  {
    id: 'ext-kgi-eslite',
    rank: 147,
    bankCode: '809',
    bankName: '凱基銀行',
    cardName: '凱基誠品聯名卡',
    network: 'VISA',
    theme: 'emerald',
    badge: '誠品最高 7%',
    rewardHeadline: '最高 7%',
    rewardConditionNote: '需凱基帳戶自扣＋誠品黑／金卡',
    scenarios: ['一般消費'],
    highlights: [
      '誠品店內最高 7%：基本 0.3% 無上限＋凱基帳戶自扣 +2%（每期上限 400 點，可刷 $20,000）＋誠品會員加碼（黑卡 +4.7% 上限 4,200 點/月；金卡 +3.7% 上限 1,400 點/月；白卡僅 2.3%）',
      '指定誠品生活門市（松菸、新店、台中 480、台南等）享免費停車 1 小時；電子帳單或年刷 6 次免年費'
    ],
    editorReview: {
      verdict: '誠品黑卡與金卡會員必備！搭配凱基帳戶自扣於誠品店內可拿 6%～7% 高回饋。',
      prosTips: [
        '務必設定凱基銀行帳戶自動扣繳才拿得到 +2% 加碼（每期可刷 $20,000），誠品黑卡會員店內合計最高 7%、金卡最高 6%。'
      ],
      pitfalls: [
        '誠品白卡或非會員無店內會員加碼，即使設凱基自扣也僅享 2.3%；帳戶自扣 +2% 每期上限 400 點（刷滿 $20,000 即達上限）。'
      ]
    },
    officialApplyUrl: 'https://www.kgibank.com.tw/zh-tw/personal/credit-card/list/eslite-card',
  },
  {
    id: 'ext-taishin-tk3c',
    rank: 148,
    bankCode: '812',
    bankName: '台新銀行',
    cardName: '台新燦坤生活聯名卡',
    network: 'VISA',
    theme: 'gold',
    badge: '燦坤週末 2% 無上限',
    rewardHeadline: '最高 2% 無上限',
    scenarios: ['一般消費'],
    highlights: [
      '燦坤實體門市與燦坤線上購物：週末（週六、日）享 2% 燦坤 K 幣無上限、平日（週一至五）享 1% 燦坤 K 幣無上限，店外一般消費 0.3%（權益期間 2026/02/01–2027/07/31）',
      'K 幣於帳單結帳日次日起 2 個工作天內匯入會員帳號，有效期限至次年 12/31，大額家電 3C 採買免煩惱上限'
    ],
    editorReview: {
      verdict: '燦坤高單價家電與 3C 大額採買無上限回饋卡，記得挑週末結帳才享 2% K 幣。',
      prosTips: [
        '購買冷氣、冰箱、筆電等高單價 3C 家電時挑週末刷卡享 2% 燦坤 K 幣無上限，且搭配分期 0 利率。'
      ],
      pitfalls: [
        '平日僅 1% K 幣、店外一般消費僅 0.3%，且當年累積之 K 幣於次年 12/31 到期歸零，務必記得折抵使用。'
      ]
    },
    officialApplyUrl: 'https://www.taishinbank.com.tw/TSB/personal/credit/intro/overview/cg007/card001/',
  },
];

export function getFullScenarioCardPool(
  catalogCards: RecommendedCardItem[]
): RecommendedCardItem[] {
  const seen = new Set(
    catalogCards.map((c) => `${normalizeName(c.bankName)}::${normalizeName(c.cardName)}`)
  );
  const merged = [...catalogCards];
  for (const ext of EXTENDED_BANK_SCENARIO_CARDS) {
    const key = `${normalizeName(ext.bankName)}::${normalizeName(ext.cardName)}`;
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(ext);
    }
  }
  return merged;
}

export function extractMaxRewardPercent(headline: string): number {
  const matches = headline.match(/\d+(?:\.\d+)?/g);
  if (!matches || matches.length === 0) return 0;
  return Math.max(...matches.map((m) => Number.parseFloat(m) || 0));
}

export function matchCardsByScenarios(
  catalogCards: RecommendedCardItem[],
  selectedScenarios: string[],
  ownedCards: CreditCard[],
  rateResolver?: ScenarioRateResolver
): {
  ownedMatches: ScenarioMatchItem[];
  suggestedMatches: ScenarioMatchItem[];
} {
  if (selectedScenarios.length === 0) {
    return { ownedMatches: [], suggestedMatches: [] };
  }

  const scored: ScenarioMatchItem[] = [];
  for (const card of catalogCards) {
    const matchedScenarios = selectedScenarios.filter((sc) =>
      card.scenarios.includes(sc)
    );
    if (matchedScenarios.length === 0) continue;
    const fallbackPercent = extractMaxRewardPercent(card.rewardHeadline);
    const resolved = rateResolver
      ? rateResolver(card, matchedScenarios, fallbackPercent)
      : {
          avgRateValue: fallbackPercent,
          maxRateValue: fallbackPercent,
          rateLabel: card.rewardHeadline,
          conditionNote: card.rewardConditionNote,
        };
    scored.push({
      card,
      matchedScenarios,
      owned: isRecommendedCardOwned(card, ownedCards),
      effectiveRateValue: resolved.avgRateValue,
      effectiveRateLabel: resolved.rateLabel,
      effectiveConditionNote: resolved.conditionNote,
    });
  }

  scored.sort(
    (a, b) =>
      b.matchedScenarios.length - a.matchedScenarios.length ||
      b.effectiveRateValue - a.effectiveRateValue ||
      a.card.rank - b.card.rank
  );

  return {
    ownedMatches: scored.filter((s) => s.owned),
    suggestedMatches: scored.filter((s) => !s.owned),
  };
}

async function fetchSingleJsonAsync(
  url: string
): Promise<RecommendedCardsCatalog | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const busted = `${url}${url.includes('?') ? '&' : '?'}t=${Date.now()}`;
    const res = await fetch(busted, {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as unknown;
    return parseRecommendedCardsCatalog(json);
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchRemoteRecommendedCardsAsync(): Promise<RecommendedCardsCatalog | null> {
  const primary = await fetchSingleJsonAsync(DEFAULT_REMOTE_RECOMMENDED_URL);
  if (primary) return primary;
  return fetchSingleJsonAsync(FALLBACK_REMOTE_RECOMMENDED_URL);
}
