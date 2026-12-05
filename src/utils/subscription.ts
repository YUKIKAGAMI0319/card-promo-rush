import type { CardThemeId, CreditCard, PromoEvent } from '@/types/models';

export type SubscriptionPlanId = 'free' | 'new_user_trial' | 'pro_monthly' | 'pro_yearly';

export const NEW_USER_FREE_TRIAL_DAYS = 14;

export interface SubscriptionState {
  planId: SubscriptionPlanId;
  isPro: boolean;
  isTrialActive?: boolean;
  activatedAt?: string;
  expiresAt?: string;
  /** Remaining new-user trial days stacked onto a paid subscription */
  stackedTrialDays?: number;
  /** Original StoreKit transaction ID for server-side renewal tracking (App Store Server Notifications V2 / RevenueCat) */
  originalTransactionId?: string;
  /** Storefront country code where subscription was purchased (e.g. 'TWN') */
  storefront?: string;
  /** Last timestamp when entitlement was verified against the purchasing Apple ID */
  entitlementVerifiedAt?: string;
  /** True when current App Store account differs from purchasing Apple ID (e.g. switched from TW to JP store) */
  storeAccountMismatch?: boolean;
  /** Grace period end ISO timestamp to prevent accidental downgrade while on another region's Apple ID */
  graceUntil?: string;
}

export const CROSS_REGION_GRACE_DAYS = 7;

/**
 * Freemium Tier Boundaries ("Balanced Sweet Spot")
 * - Enough for a casual 2-3 card user to genuinely rely on the app
 * - Clear upgrade value for multi-card hunters (4+ cards, 3+ multi-stage alarms, multi-card annual quotas, .ics & quick-copy)
 */
export const FREE_TIER_LIMITS = {
  maxCards: 3,
  maxPromos: 5,
  maxReminderOffsetsPerPromo: 2,
  maxQuotaTrackedPromos: 1,
  proOnlyCardThemes: ['gold', 'violet', 'titanium'] as CardThemeId[],
} as const;

export interface PricingPlanOption {
  id: 'pro_yearly' | 'pro_monthly';
  storeKitProductId: string;
  badge?: string;
  title: string;
  priceLabel: string;
  periodLabel: string;
  equivalentMonthlyLabel: string;
  trialLabel?: string;
  ctaText: string;
}

export const SUBSCRIPTION_PLANS: PricingPlanOption[] = [
  {
    id: 'pro_yearly',
    storeKitProductId: 'com.cardpromorush.pro.yearly',
    badge: '最划算 · 現省 NT$180',
    title: 'Pro 年訂方案',
    priceLabel: 'NT$ 300',
    periodLabel: '/ 年',
    equivalentMonthlyLabel: '平均每月只要 NT$ 25（新戶試用內訂閱直接疊加剩餘天數）',
    trialLabel: '新戶 14 天免費試用內訂閱，系統自動將剩餘試用天數疊加至訂閱期滿日',
    ctaText: '立即訂閱 Pro 年方案（NT$ 300/年）',
  },
  {
    id: 'pro_monthly',
    storeKitProductId: 'com.cardpromorush.pro.monthly',
    title: 'Pro 月訂方案',
    priceLabel: 'NT$ 40',
    periodLabel: '/ 月',
    equivalentMonthlyLabel: '少漏搶一次回饋即回本（試用內訂閱同樣疊加剩餘天數）',
    ctaText: '立即訂閱 Pro 月方案（NT$ 40/月）',
  },
];

export const PRO_FEATURE_COMPARISON: {
  feature: string;
  freeValue: string;
  proValue: string;
}[] = [
  {
    feature: '管理信用卡張數',
    freeValue: `最多 ${FREE_TIER_LIMITS.maxCards} 張`,
    proValue: '無限張數',
  },
  {
    feature: '搶優惠活動排程數',
    freeValue: `最多 ${FREE_TIER_LIMITS.maxPromos} 個`,
    proValue: '無限活動',
  },
  {
    feature: '活動前階梯式連環提醒',
    freeValue: `每活動 ${FREE_TIER_LIMITS.maxReminderOffsetsPerPromo} 段`,
    proValue: '最多 8 段連環倒數',
  },
  {
    feature: '單卡年度/總次數上限追蹤',
    freeValue: `免費體驗 ${FREE_TIER_LIMITS.maxQuotaTrackedPromos} 項`,
    proValue: '全卡片無限追蹤＋滿額停鬧鐘',
  },
  {
    feature: '一鍵複製末四碼 & .ics 行事曆雙保險',
    freeValue: '—',
    proValue: '完整解鎖',
  },
  {
    feature: '尊爵黑金卡面 & JSON 換機備份',
    freeValue: '基礎 4 色',
    proValue: '全 7 款琉璃卡面＋備份還原',
  },
];

export function isProCardTheme(theme: CardThemeId): boolean {
  return (FREE_TIER_LIMITS.proOnlyCardThemes as readonly string[]).includes(theme);
}

export function canAddAnotherCard(cards: CreditCard[], isPro: boolean): boolean {
  if (isPro) return true;
  return cards.length < FREE_TIER_LIMITS.maxCards;
}

export function canAddAnotherPromo(promos: PromoEvent[], isPro: boolean): boolean {
  if (isPro) return true;
  return promos.length < FREE_TIER_LIMITS.maxPromos;
}

export function countQuotaTrackedPromos(
  promos: PromoEvent[],
  excludePromoId?: string
): number {
  return promos.filter(
    (p) =>
      p.id !== excludePromoId &&
      p.quotaType !== 'unlimited' &&
      (p.maxQuota ?? 0) > 0
  ).length;
}

export function canEnableQuotaTracking(
  promos: PromoEvent[],
  isPro: boolean,
  editingPromoId?: string
): boolean {
  if (isPro) return true;
  return (
    countQuotaTrackedPromos(promos, editingPromoId) <
    FREE_TIER_LIMITS.maxQuotaTrackedPromos
  );
}

export interface DowngradeEnforcementResult {
  cards: CreditCard[];
  promos: PromoEvent[];
  removedCardCount: number;
  removedPromoCount: number;
  trimmedReminderCount: number;
  resetQuotaCount: number;
  resetThemeCount: number;
}

function getCreatedTimeMs(iso?: string): number {
  if (!iso) return 0;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : 0;
}

/**
 * Enforces all Free-tier limits when unsubscribing or when a Pro subscription expires:
 * 1. Keeps only the earliest `maxCards` (3) registered credit cards; removes the rest.
 * 2. Resets Pro-only card themes (`gold`, `violet`, `titanium`) back to `'ocean'`.
 * 3. Removes promos bound to removed cards and keeps only the earliest `maxPromos` (5) promos.
 * 4. Caps each promo's reminder offsets to the closest `maxReminderOffsetsPerPromo` (2) alerts.
 * 5. Keeps quota tracking on at most the earliest `maxQuotaTrackedPromos` (1) promo; resets others to `'unlimited'`.
 */
export function enforceFreeTierLimitsOnDowngrade(
  cards: CreditCard[],
  promos: PromoEvent[]
): DowngradeEnforcementResult {
  // 1. Sort cards by earliest createdAt ascending and keep the earliest 3
  const cardsOldestFirst = [...cards].sort(
    (a, b) => getCreatedTimeMs(a.createdAt) - getCreatedTimeMs(b.createdAt)
  );
  const keptCardIds = new Set(
    cardsOldestFirst.slice(0, FREE_TIER_LIMITS.maxCards).map((c) => c.id)
  );

  let resetThemeCount = 0;
  const nextCards: CreditCard[] = cards
    .filter((c) => keptCardIds.has(c.id))
    .map((c) => {
      if (isProCardTheme(c.theme)) {
        resetThemeCount += 1;
        return { ...c, theme: 'ocean' as CardThemeId };
      }
      return c;
    });
  const removedCardCount = cards.length - nextCards.length;

  // 2. Keep only promos bound to kept cards, then keep earliest 5 by createdAt
  const validCardPromos = promos.filter((p) => keptCardIds.has(p.cardId));
  const promosOldestFirst = [...validCardPromos].sort(
    (a, b) => getCreatedTimeMs(a.createdAt) - getCreatedTimeMs(b.createdAt)
  );
  const keptPromoIds = new Set(
    promosOldestFirst.slice(0, FREE_TIER_LIMITS.maxPromos).map((p) => p.id)
  );

  // Determine which single earliest quota-tracked promo is allowed to retain quota tracking
  const allowedQuotaPromoIds = new Set(
    promosOldestFirst
      .filter(
        (p) =>
          keptPromoIds.has(p.id) &&
          p.quotaType !== 'unlimited' &&
          (p.maxQuota ?? 0) > 0
      )
      .slice(0, FREE_TIER_LIMITS.maxQuotaTrackedPromos)
      .map((p) => p.id)
  );

  let trimmedReminderCount = 0;
  let resetQuotaCount = 0;

  const nextPromos: PromoEvent[] = validCardPromos
    .filter((p) => keptPromoIds.has(p.id))
    .map((p) => {
      let nextOffsets = [...new Set(p.reminderOffsets)].sort((a, b) => b - a);
      if (nextOffsets.length > FREE_TIER_LIMITS.maxReminderOffsetsPerPromo) {
        nextOffsets = nextOffsets.slice(
          nextOffsets.length - FREE_TIER_LIMITS.maxReminderOffsetsPerPromo
        );
        trimmedReminderCount += 1;
      }

      let nextQuotaType = p.quotaType;
      let nextMaxQuota = p.maxQuota;
      if (
        p.quotaType !== 'unlimited' &&
        !allowedQuotaPromoIds.has(p.id)
      ) {
        nextQuotaType = 'unlimited';
        nextMaxQuota = undefined;
        resetQuotaCount += 1;
      }

      return {
        ...p,
        reminderOffsets: nextOffsets.length > 0 ? nextOffsets : [10, 0],
        quotaType: nextQuotaType,
        maxQuota: nextMaxQuota,
      };
    });

  const removedPromoCount = promos.length - nextPromos.length;

  return {
    cards: nextCards,
    promos: nextPromos,
    removedCardCount,
    removedPromoCount,
    trimmedReminderCount,
    resetQuotaCount,
    resetThemeCount,
  };
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Grants new users an automatic 14-day free Pro trial on first app launch.
 */
export function createNewUserTrialSubscription(
  now: Date = new Date()
): SubscriptionState {
  const expiresAt = new Date(now.getTime() + NEW_USER_FREE_TRIAL_DAYS * MS_PER_DAY);
  return {
    planId: 'new_user_trial',
    isPro: true,
    isTrialActive: true,
    activatedAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    entitlementVerifiedAt: now.toISOString(),
    storeAccountMismatch: false,
  };
}

/**
 * Returns remaining whole days of an active new-user 14-day free Pro trial (0 if not in trial or expired).
 */
export function getRemainingTrialDays(
  sub: SubscriptionState,
  now: Date = new Date()
): number {
  if (sub.planId !== 'new_user_trial' || !sub.isPro || !sub.expiresAt) return 0;
  const remainingMs = Date.parse(sub.expiresAt) - now.getTime();
  if (!Number.isFinite(remainingMs) || remainingMs <= 0) return 0;
  return Math.ceil(remainingMs / MS_PER_DAY);
}

/**
 * Computes the next paid subscription state when subscribing to Pro Monthly / Yearly.
 * If the user is within their 14-day new-user free Pro trial, the remaining trial duration
 * is automatically preserved and stacked on top of the paid subscription period!
 */
export function computeStackedSubscription(
  currentSub: SubscriptionState,
  planId: 'pro_monthly' | 'pro_yearly',
  now: Date = new Date()
): { subscription: SubscriptionState; stackedTrialDays: number } {
  const nowMs = now.getTime();
  const currentExpiresMs = currentSub.expiresAt ? Date.parse(currentSub.expiresAt) : Number.NaN;
  const hasActiveTrialTime =
    currentSub.planId === 'new_user_trial' &&
    currentSub.isPro &&
    Number.isFinite(currentExpiresMs) &&
    currentExpiresMs > nowMs;

  const stackedTrialDays = hasActiveTrialTime
    ? Math.ceil((currentExpiresMs - nowMs) / MS_PER_DAY)
    : 0;

  // Start paid duration AFTER remaining trial time so zero free days are lost
  const baseDate = hasActiveTrialTime ? new Date(currentExpiresMs) : new Date(nowMs);
  const nextExpires = new Date(baseDate.getTime());
  if (planId === 'pro_yearly') {
    nextExpires.setFullYear(nextExpires.getFullYear() + 1);
  } else {
    nextExpires.setMonth(nextExpires.getMonth() + 1);
  }

  return {
    stackedTrialDays,
    subscription: {
      planId,
      isPro: true,
      isTrialActive: false,
      activatedAt: now.toISOString(),
      expiresAt: nextExpires.toISOString(),
      stackedTrialDays: stackedTrialDays > 0 ? stackedTrialDays : undefined,
      originalTransactionId: currentSub.originalTransactionId ?? `orig_${nowMs}`,
      storefront: currentSub.storefront ?? 'TWN',
      entitlementVerifiedAt: now.toISOString(),
      storeAccountMismatch: false,
      graceUntil: undefined,
    },
  };
}

export interface SubscriptionEvaluation {
  status: 'free' | 'active' | 'grace_mismatch' | 'expired';
  isProEffective: boolean;
  shouldEnforceDowngrade: boolean;
  graceDaysLeft: number;
}

/**
 * Evaluates subscription validity with cross-region Apple ID protection:
 * - While `now < expiresAt`, Pro stays active even if the user switched App Store to another region (e.g. JP).
 * - For local `new_user_trial`, once `now >= expiresAt`, it expires immediately and enforces Free limits.
 * - For paid plans (`pro_monthly` / `pro_yearly`), if `now >= expiresAt`, a 7-day cross-region grace window
 *   protects users signed into another region's Apple ID from accidental card deletion.
 */
export function evaluateSubscriptionStatus(
  sub: SubscriptionState,
  now: Date = new Date()
): SubscriptionEvaluation {
  if (!sub.isPro) {
    return {
      status: 'free',
      isProEffective: false,
      shouldEnforceDowngrade: false,
      graceDaysLeft: 0,
    };
  }

  const nowMs = now.getTime();
  const expiresMs = sub.expiresAt ? Date.parse(sub.expiresAt) : Number.NaN;
  if (!Number.isFinite(expiresMs) || nowMs < expiresMs) {
    return {
      status: 'active',
      isProEffective: true,
      shouldEnforceDowngrade: false,
      graceDaysLeft: 0,
    };
  }

  // Local 14-day new-user free trial expires cleanly without StoreKit cross-region grace
  if (sub.planId === 'new_user_trial') {
    return {
      status: 'expired',
      isProEffective: false,
      shouldEnforceDowngrade: true,
      graceDaysLeft: 0,
    };
  }

  const graceMs = sub.graceUntil
    ? Date.parse(sub.graceUntil)
    : expiresMs + CROSS_REGION_GRACE_DAYS * MS_PER_DAY;

  if (Number.isFinite(graceMs) && nowMs < graceMs) {
    const graceDaysLeft = Math.max(1, Math.ceil((graceMs - nowMs) / MS_PER_DAY));
    return {
      status: 'grace_mismatch',
      isProEffective: true,
      shouldEnforceDowngrade: false,
      graceDaysLeft,
    };
  }

  return {
    status: 'expired',
    isProEffective: false,
    shouldEnforceDowngrade: true,
    graceDaysLeft: 0,
  };
}

/**
 * Safe handler for when StoreKit / RevenueCat returns empty entitlements on launch
 * (a classic false-negative when a TW subscriber is currently signed into a JP App Store ID).
 * Preserves Pro & sets a 7-day cross-region grace period instead of immediately downgrading.
 */
export function handleStoreKitEmptyEntitlement(
  currentSub: SubscriptionState,
  now: Date = new Date()
): SubscriptionState {
  if (!currentSub.isPro) return currentSub;

  const evalResult = evaluateSubscriptionStatus(currentSub, now);
  if (evalResult.isProEffective) {
    const baseMs = currentSub.expiresAt
      ? Math.max(now.getTime(), Date.parse(currentSub.expiresAt))
      : now.getTime();
    const graceUntil =
      currentSub.graceUntil ??
      new Date(baseMs + CROSS_REGION_GRACE_DAYS * 24 * 60 * 60 * 1000).toISOString();

    return {
      ...currentSub,
      storeAccountMismatch: true,
      graceUntil,
    };
  }

  return {
    planId: 'free',
    isPro: false,
  };
}

export interface RestorePurchaseResult {
  restored: boolean;
  subscription: SubscriptionState;
  message: string;
}

/**
 * Attempts to restore a paid Pro subscription from either the active state
 * (clearing cross-region mismatch flags) or an archived valid purchase receipt.
 */
export function attemptRestoreSubscription(
  currentSub: SubscriptionState,
  archivedReceipt: SubscriptionState | null,
  now: Date = new Date()
): RestorePurchaseResult {
  const nowIso = now.toISOString();
  const isPaidPlan = (sub: SubscriptionState | null): sub is SubscriptionState =>
    Boolean(
      sub &&
        sub.isPro &&
        (sub.planId === 'pro_monthly' || sub.planId === 'pro_yearly')
    );

  // Case 1: Already on a valid paid Pro plan -> refresh verification & clear cross-region mismatch
  if (isPaidPlan(currentSub)) {
    const evalCurrent = evaluateSubscriptionStatus(currentSub, now);
    if (evalCurrent.isProEffective) {
      const refreshed: SubscriptionState = {
        ...currentSub,
        entitlementVerifiedAt: nowIso,
        storeAccountMismatch: false,
        graceUntil: undefined,
      };
      const expiry = refreshed.expiresAt
        ? refreshed.expiresAt.slice(0, 10).replace(/-/g, '/')
        : '';
      return {
        restored: true,
        subscription: refreshed,
        message: `已同步原購買帳號的 Pro 訂閱資格${expiry ? `（有效期至 ${expiry}）` : ''}，跨區切換不影響使用。`,
      };
    }
  }

  // Case 2: Currently Free or Trial, but a valid unexpired paid receipt exists -> restore it!
  if (isPaidPlan(archivedReceipt)) {
    const expiresMs = archivedReceipt.expiresAt
      ? Date.parse(archivedReceipt.expiresAt)
      : Number.NaN;
    if (!Number.isFinite(expiresMs) || now.getTime() < expiresMs) {
      const restoredSub: SubscriptionState = {
        ...archivedReceipt,
        isPro: true,
        entitlementVerifiedAt: nowIso,
        storeAccountMismatch: false,
        graceUntil: undefined,
      };
      const planLabel =
        restoredSub.planId === 'pro_yearly' ? 'Pro 年訂方案' : 'Pro 月訂方案';
      const expiry = restoredSub.expiresAt
        ? restoredSub.expiresAt.slice(0, 10).replace(/-/g, '/')
        : '';
      return {
        restored: true,
        subscription: restoredSub,
        message: `已成功恢復您的 ${planLabel}${expiry ? `（有效期至 ${expiry}）` : ''}！全功能已重新解鎖。`,
      };
    }
  }

  // Case 3: No valid paid receipt found
  return {
    restored: false,
    subscription: currentSub,
    message:
      '查無有效的付費訂閱紀錄。若您是以其他地區 Apple ID 訂閱，請先於 App Store 切回原購買帳號再點此恢復。',
  };
}
