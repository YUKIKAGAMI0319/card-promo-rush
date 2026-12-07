import type { CardNetwork, CardThemeId, CreditCard } from '@/types/models';

export const SPENDING_SCENARIOS = [
  '一般消費',
  'LINE Pay',
  '超商量販',
  '網購',
  '餐飲外送',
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
  /** 國內消費排行名次（未填時代表該卡主打國外，不列入國內榜） */
  domesticRank?: number;
  /** 國外消費排行名次（未填時代表該卡主打國內，不列入國外榜） */
  overseasRank?: number;
  bankCode: string;
  bankName: string;
  cardName: string;
  network: CardNetwork;
  theme: CardThemeId;
  badge: string;
  rewardHeadline: string;
  scenarios: string[];
  highlights: string[];
  /** 小編心得：入坑攻略與避坑提醒 */
  editorReview?: EditorCardReview;
  officialApplyUrl: string;
  /** 開發者專屬推薦連結（留空時自動安全降級為純官網連結，且不顯示含推薦碼字樣） */
  referralUrl?: string;
  /** 若銀行辦卡頁需手動貼上推薦碼，可填在此欄位提供一鍵複製 */
  referralCode?: string;
  /** 選填：透過推薦碼申辦可額外獲得的新戶禮說明 */
  referralBenefitNote?: string;
  /** 選填：推薦連結活動截止日（YYYY-MM-DD）；逾期後自動改回純官方連結並隱藏推薦碼提醒 */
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
      scenarios: item.scenarios.filter(
        (s): s is string => typeof s === 'string' && s.trim().length > 0
      ),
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

/**
 * Resolves the apply link mode for a recommended card.
 * Automatically downgrades to pure official mode when referralUrl & referralCode are empty
 * OR when referralExpiresAt has passed, so expired referral campaigns automatically revert
 * to officialApplyUrl without manual intervention.
 */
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

/**
 * Checks whether the user already owns a recommended card in their wallet.
 */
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
}

/**
 * Matches recommended cards against selected spending scenarios (1-3+ scenarios),
 * separating cards the user already holds from new cards that fill wallet gaps.
 */
export function matchCardsByScenarios(
  catalogCards: RecommendedCardItem[],
  selectedScenarios: string[],
  ownedCards: CreditCard[]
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
    scored.push({
      card,
      matchedScenarios,
      owned: isRecommendedCardOwned(card, ownedCards),
    });
  }

  scored.sort(
    (a, b) =>
      b.matchedScenarios.length - a.matchedScenarios.length ||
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
