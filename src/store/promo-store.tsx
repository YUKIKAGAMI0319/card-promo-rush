import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Alert, Platform } from 'react-native';

import type { ToastMessage } from '@/components/toast-banner';
import { useDesignSystem } from '@/constants/design-system';
import type {
  CardNetwork,
  CreditCard,
  FeatureWishItem,
  PromoEvent,
  RegistrationRecord,
  ScheduledReminderItem,
} from '@/types/models';
import { validateBackupPayload } from '@/utils/backup-validation';
import { exportPromosToCalendarIcsAsync } from '@/utils/ics-export';
import { kvStorage } from '@/utils/kv-storage';
import {
  configureForegroundNotifications,
  getNotificationPermissionState,
  type NotificationPermState,
  requestNotificationPermissionAsync,
  sendTestNotificationIn3SecondsAsync,
  syncLocalNotificationsAsync,
} from '@/utils/notifications';
import { getPeriodKey, getQuotaStatus } from '@/utils/promo-engine';
import {
  buildAutoImportedPromosForCards,
  buildPromoDedupKey,
} from '@/utils/promo-matcher';
import {
  DEFAULT_REMOTE_TEMPLATES_URL,
  fetchRemotePromoTemplatesAsync,
  parseRemoteTemplatesCatalog,
} from '@/utils/remote-templates';
import {
  createDemoData,
  JCB_EASYCARD_REGISTRATION_URL,
  PROMO_QUICK_TEMPLATES,
  PROMO_TEMPLATES_UPDATED_AT,
  type PromoQuickTemplate,
} from '@/utils/seed-data';
import {
  attemptRestoreSubscription,
  computeStackedSubscription,
  createNewUserTrialSubscription,
  enforceFreeTierLimitsOnDowngrade,
  evaluateSubscriptionStatus,
  FREE_TIER_LIMITS,
  type RestorePurchaseResult,
  type SubscriptionState,
} from '@/utils/subscription';

const STORAGE_KEY_CARDS = 'cpr_v1_cards';
const STORAGE_KEY_PROMOS = 'cpr_v1_promos';
const STORAGE_KEY_INIT = 'cpr_v1_initialized';
const STORAGE_KEY_SUB = 'cpr_v1_subscription';
const STORAGE_KEY_PURCHASE_RECEIPT = 'cpr_v1_purchase_receipt';
const STORAGE_KEY_WISHES = 'cpr_v1_wishes';
const STORAGE_KEY_REMOTE_TEMPLATES_URL = 'cpr_v1_remote_templates_url';
const STORAGE_KEY_CACHED_TEMPLATES = 'cpr_v1_cached_templates';
const STORAGE_KEY_DISMISSED_AUTO_PROMOS = 'cpr_v1_dismissed_auto_promos';
const MAX_WALLET_CARDS_FOR_SILENT_AUTO_SYNC = 50;

export interface NewCardInput {
  bankName: string;
  cardName: string;
  network?: CardNetwork;
  lastFour?: string;
  theme: CreditCard['theme'];
  note?: string;
}

export interface NewPromoInput {
  cardId: string;
  title: string;
  rewardSummary: string;
  registrationUrl?: string;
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
  enabled: boolean;
  quickCopyText?: string;
  notes?: string;
}

interface PromoStoreContextValue {
  cards: CreditCard[];
  promos: PromoEvent[];
  wishes: FeatureWishItem[];
  promoTemplates: PromoQuickTemplate[];
  promoTemplatesUpdatedAt: string;
  remoteTemplatesUrl: string;
  setRemoteTemplatesUrl: (url: string) => void;
  syncRemotePromoTemplates: (
    overrideUrl?: string,
    options?: { silent?: boolean }
  ) => Promise<{ ok: boolean; fromRemote: boolean; count: number; message: string }>;
  scheduledPlan: ScheduledReminderItem[];
  scheduledNativeCount: number;
  permissionStatus: NotificationPermState;
  isHydrated: boolean;
  subscription: SubscriptionState;
  isPro: boolean;
  toast: ToastMessage | null;
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: () => void;
  subscribeToPlan: (planId: 'pro_yearly' | 'pro_monthly') => void;
  restorePurchases: () => RestorePurchaseResult;
  downgradeToFreePreview: () => void;
  addCard: (input: NewCardInput) => CreditCard;
  addCardsBatch: (inputs: NewCardInput[]) => number;
  updateCard: (id: string, input: Partial<NewCardInput>) => void;
  deleteCard: (id: string) => void;
  clearAllCards: () => void;
  clearAllPromos: () => void;
  reorderCards: (fromIndex: number, toIndex: number) => void;
  addFeatureWish: (category: string, content: string) => void;
  deleteFeatureWish: (id: string) => void;
  addPromo: (input: NewPromoInput, initialUsedThisYear?: number) => PromoEvent;
  updatePromo: (id: string, input: Partial<NewPromoInput>) => void;
  deletePromo: (id: string) => void;
  togglePromoEnabled: (id: string) => void;
  toggleCurrentPeriodRegistration: (
    promoId: string,
    referenceDate?: Date
  ) => { registered: boolean; quotaExhausted: boolean };
  adjustManualYearlyQuota: (promoId: string, year: number, delta: 1 | -1) => void;
  deleteRegistrationRecord: (promoId: string, recordId: string) => void;
  openRegistrationUrl: (url?: string) => Promise<void>;
  copyQuickText: (text: string, label?: string) => Promise<void>;
  exportCalendarIcs: (singlePromoId?: string) => Promise<void>;
  copyBackupJson: () => Promise<void>;
  importBackupJson: (rawJson: string) => { ok: boolean; message: string };
  requestPermission: () => Promise<NotificationPermState>;
  triggerTestNotification: () => Promise<{ ok: boolean; message: string }>;
  resyncNotifications: () => Promise<void>;
  resetToDemoData: () => void;
}

const PromoStoreContext = createContext<PromoStoreContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function triggerHaptic(kind: 'light' | 'success' | 'warning' = 'light'): void {
  if (Platform.OS === 'web') return;
  try {
    if (kind === 'success') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else if (kind === 'warning') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } else {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  } catch {
    // Ignore haptic errors
  }
}

export function PromoStoreProvider({ children }: { children: React.ReactNode }) {
  const [cards, setCards] = useState<CreditCard[]>([]);
  const [promos, setPromos] = useState<PromoEvent[]>([]);
  const [wishes, setWishes] = useState<FeatureWishItem[]>([]);
  const [promoTemplates, setPromoTemplates] = useState<PromoQuickTemplate[]>(
    PROMO_QUICK_TEMPLATES
  );
  const [promoTemplatesUpdatedAt, setPromoTemplatesUpdatedAt] = useState<string>(
    PROMO_TEMPLATES_UPDATED_AT
  );
  const [remoteTemplatesUrl, setRemoteTemplatesUrlState] = useState<string>(
    DEFAULT_REMOTE_TEMPLATES_URL
  );
  const [scheduledPlan, setScheduledPlan] = useState<ScheduledReminderItem[]>([]);
  const [scheduledNativeCount, setScheduledNativeCount] = useState(0);
  const [permissionStatus, setPermissionStatus] =
    useState<NotificationPermState>('undetermined');
  const [isHydrated, setIsHydrated] = useState(false);
  const { colors } = useDesignSystem();
  const [subscription, setSubscription] = useState<SubscriptionState>({
    planId: 'free',
    isPro: false,
  });
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cardsRef = useRef<CreditCard[]>([]);
  const promosRef = useRef<PromoEvent[]>([]);
  const promoTemplatesRef = useRef<PromoQuickTemplate[]>(PROMO_QUICK_TEMPLATES);
  const subscriptionRef = useRef<SubscriptionState>({ planId: 'free', isPro: false });
  const dismissedAutoKeysRef = useRef<Set<string>>(new Set());
  const syncGenerationRef = useRef(0);

  useEffect(() => {
    cardsRef.current = cards;
  }, [cards]);

  useEffect(() => {
    promosRef.current = promos;
  }, [promos]);

  useEffect(() => {
    promoTemplatesRef.current = promoTemplates;
  }, [promoTemplates]);

  useEffect(() => {
    subscriptionRef.current = subscription;
  }, [subscription]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const isPro = subscription.isPro;

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), text, tone });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3000);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(null);
  }, []);

  useEffect(() => {
    configureForegroundNotifications();

    void (async () => {
      const initialized = kvStorage.getItem(STORAGE_KEY_INIT);
      if (!initialized) {
        const now = new Date();
        const demo = createDemoData(now);
        const trialSub = createNewUserTrialSubscription(now);
        setCards(demo.cards);
        setPromos(demo.promos);
        setSubscription(trialSub);
        kvStorage.setItem(STORAGE_KEY_CARDS, JSON.stringify(demo.cards));
        kvStorage.setItem(STORAGE_KEY_PROMOS, JSON.stringify(demo.promos));
        kvStorage.setItem(STORAGE_KEY_SUB, JSON.stringify(trialSub));
        kvStorage.setItem(STORAGE_KEY_INIT, '1');
      } else {
        try {
          const savedCards = JSON.parse(kvStorage.getItem(STORAGE_KEY_CARDS) ?? '[]') as CreditCard[];
          const savedPromos = JSON.parse(kvStorage.getItem(STORAGE_KEY_PROMOS) ?? '[]') as PromoEvent[];
          const savedWishes = JSON.parse(kvStorage.getItem(STORAGE_KEY_WISHES) ?? '[]') as FeatureWishItem[];
          const savedSub = kvStorage.getItem(STORAGE_KEY_SUB);
          let subExpiredOnLoad = false;
          if (savedSub) {
            const parsedSub = JSON.parse(savedSub) as SubscriptionState;
            if (parsedSub && typeof parsedSub.isPro === 'boolean') {
              const evalResult = evaluateSubscriptionStatus(parsedSub, new Date());
              subExpiredOnLoad = evalResult.shouldEnforceDowngrade;
              setSubscription(
                evalResult.shouldEnforceDowngrade
                  ? { planId: 'free', isPro: false }
                  : parsedSub
              );
            }
          }
          const migratedPromos = (Array.isArray(savedPromos) ? savedPromos : []).map((p) => {
            if (p.registrationUrl?.includes('tw.jcb/zh-tw/consumers/promotions/autoload')) {
              return {
                ...p,
                registrationUrl: JCB_EASYCARD_REGISTRATION_URL,
                daysOfMonth:
                  p.daysOfMonth && p.daysOfMonth.length > 0 ? p.daysOfMonth : [1, 11, 21],
              };
            }
            return p;
          });
          const loadedCards = Array.isArray(savedCards) ? savedCards : [];
          if (subExpiredOnLoad) {
            const enforced = enforceFreeTierLimitsOnDowngrade(loadedCards, migratedPromos);
            setCards(enforced.cards);
            setPromos(enforced.promos);
          } else {
            setCards(loadedCards);
            setPromos(migratedPromos);
          }
          setWishes(Array.isArray(savedWishes) ? savedWishes : []);
        } catch {
          const demo = createDemoData(new Date());
          setCards(demo.cards);
          setPromos(demo.promos);
        }
      }

      const savedRemoteUrl = kvStorage.getItem(STORAGE_KEY_REMOTE_TEMPLATES_URL);
      if (savedRemoteUrl !== null) {
        setRemoteTemplatesUrlState(savedRemoteUrl);
      }
      const savedCachedTemplates = kvStorage.getItem(STORAGE_KEY_CACHED_TEMPLATES);
      if (savedCachedTemplates) {
        try {
          const parsedCatalog = parseRemoteTemplatesCatalog(JSON.parse(savedCachedTemplates));
          if (parsedCatalog && parsedCatalog.updatedAt >= PROMO_TEMPLATES_UPDATED_AT) {
            setPromoTemplates(parsedCatalog.templates);
            setPromoTemplatesUpdatedAt(parsedCatalog.updatedAt);
          }
        } catch {
          // Ignore corrupted cached templates and keep bundled fallback
        }
      }

      const savedDismissed = kvStorage.getItem(STORAGE_KEY_DISMISSED_AUTO_PROMOS);
      if (savedDismissed) {
        try {
          const parsedKeys = JSON.parse(savedDismissed) as unknown;
          if (Array.isArray(parsedKeys)) {
            dismissedAutoKeysRef.current = new Set(
              parsedKeys.filter((k): k is string => typeof k === 'string')
            );
          }
        } catch {
          // Ignore malformed dismissed keys
        }
      }

      const perm = await getNotificationPermissionState();
      setPermissionStatus(perm);
      setIsHydrated(true);
    })();
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    kvStorage.setItem(STORAGE_KEY_WISHES, JSON.stringify(wishes));
  }, [wishes, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    kvStorage.setItem(STORAGE_KEY_CARDS, JSON.stringify(cards));
    kvStorage.setItem(STORAGE_KEY_PROMOS, JSON.stringify(promos));
    kvStorage.setItem(STORAGE_KEY_SUB, JSON.stringify(subscription));

    const offsetCap = subscription.isPro
      ? undefined
      : FREE_TIER_LIMITS.maxReminderOffsetsPerPromo;

    const generation = ++syncGenerationRef.current;
    void (async () => {
      const res = await syncLocalNotificationsAsync(promos, cards, offsetCap);
      if (res.stale || generation !== syncGenerationRef.current) return;
      setScheduledPlan(res.plan);
      setScheduledNativeCount(res.scheduledCount);
    })();
  }, [cards, promos, subscription, isHydrated]);

  const subscribeToPlan = useCallback(
    (planId: 'pro_monthly' | 'pro_yearly') => {
      triggerHaptic('success');
      const now = new Date();
      const { subscription: nextSub, stackedTrialDays } = computeStackedSubscription(
        subscription,
        planId,
        now
      );
      setSubscription(nextSub);

      kvStorage.setItem(STORAGE_KEY_PURCHASE_RECEIPT, JSON.stringify(nextSub));

      const planLabel = planId === 'pro_yearly' ? 'Pro 年訂方案' : 'Pro 月訂方案';
      const expiryLabel = nextSub.expiresAt
        ? nextSub.expiresAt.slice(0, 10).replace(/-/g, '/')
        : '';

      if (stackedTrialDays > 0) {
        showToast(
          `已升級 ${planLabel}！已自動疊加新戶試用剩餘 ${stackedTrialDays} 天，到期日延至 ${expiryLabel}`,
          'success'
        );
      } else {
        showToast(`已升級 ${planLabel}！全功能已解鎖`, 'success');
      }
    },
    [subscription, showToast]
  );

  const restorePurchases = useCallback((): RestorePurchaseResult => {
    triggerHaptic('light');
    let archivedReceipt: SubscriptionState | null = null;
    try {
      const raw = kvStorage.getItem(STORAGE_KEY_PURCHASE_RECEIPT);
      if (raw) {
        archivedReceipt = JSON.parse(raw) as SubscriptionState;
      }
    } catch {
      archivedReceipt = null;
    }

    const result = attemptRestoreSubscription(subscription, archivedReceipt, new Date());
    if (result.restored) {
      triggerHaptic('success');
      setSubscription(result.subscription);
      kvStorage.setItem(STORAGE_KEY_PURCHASE_RECEIPT, JSON.stringify(result.subscription));
      showToast(result.message, 'success');
    } else {
      showToast(result.message, 'info');
    }
    return result;
  }, [subscription, showToast]);

  const downgradeToFreePreview = useCallback(() => {
    triggerHaptic('warning');
    const enforced = enforceFreeTierLimitsOnDowngrade(cardsRef.current, promosRef.current);
    setSubscription({ planId: 'free', isPro: false });
    setCards(enforced.cards);
    setPromos(enforced.promos);

    const summaryParts: string[] = [];
    if (enforced.removedCardCount > 0) {
      summaryParts.push(`已移除 ${enforced.removedCardCount} 張超額卡片（保留最初 3 張）`);
    }
    if (enforced.removedPromoCount > 0) {
      summaryParts.push(`移除 ${enforced.removedPromoCount} 個超額活動`);
    }
    if (enforced.trimmedReminderCount > 0 || enforced.resetQuotaCount > 0 || enforced.resetThemeCount > 0) {
      summaryParts.push('已還原 Pro 專屬功能為免費版額度');
    }

    showToast(
      summaryParts.length > 0
        ? `已退訂並切換回免費版：${summaryParts.join('、')}`
        : '已退訂並切換回免費版（Free）',
      'warning'
    );
  }, [showToast]);

  const addCard = useCallback(
    (input: NewCardInput): CreditCard => {
      triggerHaptic('success');
      const created: CreditCard = {
        id: makeId('card'),
        bankName: input.bankName.trim() || '發卡銀行',
        cardName: input.cardName.trim() || '我的信用卡',
        network: input.network,
        lastFour: input.lastFour?.trim() || undefined,
        theme: input.theme,
        note: input.note?.trim() || undefined,
        createdAt: new Date().toISOString(),
      };
      setCards((prev) => [created, ...prev]);

      const autoPromos = buildAutoImportedPromosForCards(
        [created],
        promoTemplatesRef.current,
        promosRef.current,
        {
          isPro: subscriptionRef.current.isPro,
          maxFreePromos: FREE_TIER_LIMITS.maxPromos,
          maxFreeReminderOffsets: FREE_TIER_LIMITS.maxReminderOffsetsPerPromo,
          maxFreeQuotaTracked: FREE_TIER_LIMITS.maxQuotaTrackedPromos,
          dismissedKeys: dismissedAutoKeysRef.current,
        }
      );

      if (autoPromos.length > 0) {
        setPromos((prev) => [...autoPromos, ...prev]);
        showToast(
          `已新增「${created.cardName}${created.network ? ` (${created.network})` : ''}」，並自動帶入 ${autoPromos.length} 筆搶登錄活動`
        );
      } else {
        showToast(
          `已新增信用卡「${created.cardName}${created.network ? ` (${created.network})` : ''}」`
        );
      }
      return created;
    },
    [showToast]
  );

  const addCardsBatch = useCallback(
    (inputs: NewCardInput[]): number => {
      let addedCount = 0;
      const nowIso = new Date().toISOString();
      setCards((prev) => {
        const existingKeys = new Set(
          prev.map(
            (c) => `${c.bankName.trim()}::${c.cardName.trim()}::${c.network ?? ''}`
          )
        );
        const toAdd: CreditCard[] = [];
        for (const input of inputs) {
          const bankName = input.bankName.trim() || '發卡銀行';
          const cardName = input.cardName.trim() || '我的信用卡';
          const key = `${bankName}::${cardName}::${input.network ?? ''}`;
          if (existingKeys.has(key)) continue;
          existingKeys.add(key);
          toAdd.push({
            id: makeId('card'),
            bankName,
            cardName,
            network: input.network,
            lastFour: input.lastFour?.trim() || undefined,
            theme: input.theme,
            note: input.note?.trim() || undefined,
            createdAt: nowIso,
          });
        }
        addedCount = toAdd.length;
        if (toAdd.length === 0) return prev;
        return [...prev, ...toAdd];
      });
      if (addedCount > 0) {
        triggerHaptic('success');
        showToast(`已一次加入 ${addedCount} 張信用卡`);
      } else {
        showToast('所有卡片皆已在您的卡夾中', 'info');
      }
      return addedCount;
    },
    [showToast]
  );

  const clearAllCards = useCallback(() => {
    triggerHaptic('warning');
    setCards([]);
    setPromos([]);
    showToast('已移除所有信用卡與綁定活動', 'warning');
  }, [showToast]);

  const clearAllPromos = useCallback(() => {
    triggerHaptic('warning');
    setPromos([]);
    showToast('已清空所有搶登錄活動', 'warning');
  }, [showToast]);

  const updateCard = useCallback(
    (id: string, input: Partial<NewCardInput>) => {
      triggerHaptic('light');
      setCards((prev) =>
        prev.map((c) =>
          c.id === id
            ? {
                ...c,
                ...input,
                bankName: input.bankName !== undefined ? input.bankName.trim() : c.bankName,
                cardName: input.cardName !== undefined ? input.cardName.trim() : c.cardName,
                lastFour:
                  input.lastFour !== undefined ? input.lastFour.trim() || undefined : c.lastFour,
                note: input.note !== undefined ? input.note.trim() || undefined : c.note,
              }
            : c
        )
      );
      showToast('已更新信用卡設定');
    },
    [showToast]
  );

  const deleteCard = useCallback(
    (id: string) => {
      triggerHaptic('warning');
      setCards((prev) => prev.filter((c) => c.id !== id));
      setPromos((prev) => prev.filter((p) => p.cardId !== id));
      showToast('已刪除信用卡及其綁定活動', 'warning');
    },
    [showToast]
  );

  const reorderCards = useCallback((fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;
    triggerHaptic('light');
    setCards((prev) => {
      if (
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= prev.length ||
        toIndex >= prev.length
      ) {
        return prev;
      }
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  }, []);

  const addFeatureWish = useCallback(
    (category: string, content: string) => {
      const trimmed = content.trim();
      if (!trimmed) return;
      triggerHaptic('success');
      const item: FeatureWishItem = {
        id: makeId('wish'),
        category,
        content: trimmed,
        createdAt: new Date().toISOString(),
      };
      setWishes((prev) => [item, ...prev]);
      showToast('已記錄您的功能許願，感謝回饋！', 'success');
    },
    [showToast]
  );

  const deleteFeatureWish = useCallback(
    (id: string) => {
      triggerHaptic('light');
      setWishes((prev) => prev.filter((w) => w.id !== id));
      showToast('已移除該筆許願紀錄', 'info');
    },
    [showToast]
  );

  const addPromo = useCallback(
    (input: NewPromoInput, initialUsedThisYear: number = 0): PromoEvent => {
      triggerHaptic('success');
      const currentYear = new Date().getFullYear();
      const backfillRecords: RegistrationRecord[] = [];
      const count = Math.max(0, Math.min(24, Math.floor(initialUsedThisYear)));

      for (let i = 0; i < count; i++) {
        backfillRecords.push({
          id: makeId('reg-backfill'),
          periodKey: `manual-${currentYear}-${i + 1}-${Date.now()}`,
          year: currentYear,
          registeredAt: new Date().toISOString(),
          note: `補登今年先前已使用額度 #${i + 1}`,
          isManualBackfill: true,
        });
      }

      const created: PromoEvent = {
        id: makeId('promo'),
        cardId: input.cardId,
        title: input.title.trim() || '信用卡搶優惠登錄',
        rewardSummary: input.rewardSummary.trim() || '限時限量登錄優惠',
        registrationUrl: input.registrationUrl?.trim() || undefined,
        scheduleType: input.scheduleType,
        dayOfMonth:
          input.daysOfMonth && input.daysOfMonth.length > 0
            ? input.daysOfMonth[0]
            : (input.dayOfMonth ?? 1),
        daysOfMonth:
          input.daysOfMonth && input.daysOfMonth.length > 0
            ? [...new Set(input.daysOfMonth)].sort((a, b) => a - b)
            : input.dayOfMonth
              ? [input.dayOfMonth]
              : [1],
        dayOfWeek: input.dayOfWeek ?? 3,
        onceDate: input.onceDate,
        hour: input.hour,
        minute: input.minute,
        reminderOffsets:
          input.reminderOffsets.length > 0
            ? [...new Set(input.reminderOffsets)].sort((a, b) => b - a)
            : [30, 5, 1],
        quotaType: input.quotaType,
        maxQuota: input.quotaType === 'unlimited' ? undefined : (input.maxQuota ?? 3),
        registrations: backfillRecords,
        enabled: input.enabled,
        quickCopyText: input.quickCopyText?.trim() || undefined,
        notes: input.notes?.trim() || undefined,
        createdAt: new Date().toISOString(),
      };

      setPromos((prev) => [created, ...prev]);
      showToast(`已建立「${created.title}」提醒鬧鐘`);
      return created;
    },
    [showToast]
  );

  const updatePromo = useCallback(
    (id: string, input: Partial<NewPromoInput>) => {
      triggerHaptic('light');
      setPromos((prev) =>
        prev.map((p) => {
          if (p.id !== id) return p;
          const nextQuotaType = input.quotaType ?? p.quotaType;
          let nextDaysOfMonth = p.daysOfMonth;
          let nextDayOfMonth = p.dayOfMonth;
          if (input.daysOfMonth !== undefined && input.daysOfMonth.length > 0) {
            nextDaysOfMonth = [...new Set(input.daysOfMonth)].sort((a, b) => a - b);
            nextDayOfMonth = nextDaysOfMonth[0];
          } else if (input.dayOfMonth !== undefined) {
            nextDayOfMonth = input.dayOfMonth;
            nextDaysOfMonth = [input.dayOfMonth];
          }
          return {
            ...p,
            ...input,
            dayOfMonth: nextDayOfMonth,
            daysOfMonth: nextDaysOfMonth,
            title: input.title !== undefined ? input.title.trim() : p.title,
            rewardSummary:
              input.rewardSummary !== undefined ? input.rewardSummary.trim() : p.rewardSummary,
            registrationUrl:
              input.registrationUrl !== undefined
                ? input.registrationUrl.trim() || undefined
                : p.registrationUrl,
            quickCopyText:
              input.quickCopyText !== undefined
                ? input.quickCopyText.trim() || undefined
                : p.quickCopyText,
            notes: input.notes !== undefined ? input.notes.trim() || undefined : p.notes,
            reminderOffsets:
              input.reminderOffsets !== undefined
                ? [...new Set(input.reminderOffsets)].sort((a, b) => b - a)
                : p.reminderOffsets,
            quotaType: nextQuotaType,
            maxQuota:
              nextQuotaType === 'unlimited'
                ? undefined
                : (input.maxQuota ?? p.maxQuota ?? 3),
          };
        })
      );
      showToast('已儲存活動並重新排程提醒');
    },
    [showToast]
  );

  const deletePromo = useCallback(
    (id: string) => {
      triggerHaptic('warning');
      const target = promosRef.current.find((p) => p.id === id);
      if (target) {
        dismissedAutoKeysRef.current.add(
          buildPromoDedupKey(target.cardId, target.title)
        );
        kvStorage.setItem(
          STORAGE_KEY_DISMISSED_AUTO_PROMOS,
          JSON.stringify([...dismissedAutoKeysRef.current])
        );
      }
      setPromos((prev) => prev.filter((p) => p.id !== id));
      showToast('已刪除優惠活動與鬧鐘', 'warning');
    },
    [showToast]
  );

  const togglePromoEnabled = useCallback((id: string) => {
    triggerHaptic('light');
    setPromos((prev) =>
      prev.map((p) => (p.id === id ? { ...p, enabled: !p.enabled } : p))
    );
  }, []);

  const toggleCurrentPeriodRegistration = useCallback(
    (promoId: string, referenceDate: Date = new Date()) => {
      const target = promosRef.current.find((p) => p.id === promoId);
      if (!target) {
        return { registered: false, quotaExhausted: false };
      }

      const periodKey = getPeriodKey(target, referenceDate);
      const existing = target.registrations.find((r) => r.periodKey === periodKey);

      let nextRegs: RegistrationRecord[];
      let nowRegistered: boolean;
      if (existing) {
        nextRegs = target.registrations.filter((r) => r.periodKey !== periodKey);
        nowRegistered = false;
      } else {
        const newRec: RegistrationRecord = {
          id: makeId('reg'),
          periodKey,
          year: referenceDate.getFullYear(),
          registeredAt: new Date().toISOString(),
          note: `${periodKey} 期別搶登錄成功`,
        };
        nextRegs = [newRec, ...target.registrations];
        nowRegistered = true;
      }

      const updatedPromo: PromoEvent = { ...target, registrations: nextRegs };
      const nowExhausted = getQuotaStatus(updatedPromo, referenceDate.getFullYear()).isExhausted;

      setPromos((prev) => prev.map((p) => (p.id === promoId ? updatedPromo : p)));

      triggerHaptic(nowRegistered ? 'success' : 'light');
      if (nowRegistered && nowExhausted) {
        showToast(
          target.quotaType === 'total'
            ? `「${target.title}」活動總額度已滿，已自動暫停後續鬧鐘`
            : `「${target.title}」本年度額度已滿，已自動暫停今年剩餘鬧鐘`,
          'warning'
        );
      } else if (nowRegistered) {
        showToast(`已記錄「${target.title}」本期搶登錄成功`);
      } else {
        showToast('已取消本期登錄標記', 'info');
      }
      return { registered: nowRegistered, quotaExhausted: nowExhausted };
    },
    [showToast]
  );

  const adjustManualYearlyQuota = useCallback(
    (promoId: string, year: number, delta: 1 | -1) => {
      const target = promosRef.current.find((p) => p.id === promoId);
      if (!target) return;

      if (delta === -1) {
        const candidates =
          target.quotaType === 'total'
            ? target.registrations
            : target.registrations.filter((r) => r.year === year);
        if (candidates.length === 0) return;

        const manualTarget = candidates.find((r) => r.isManualBackfill);
        const targetId = (manualTarget ?? candidates[0]).id;
        triggerHaptic('light');
        setPromos((prev) =>
          prev.map((p) =>
            p.id === promoId
              ? { ...p, registrations: p.registrations.filter((r) => r.id !== targetId) }
              : p
          )
        );
        showToast('已扣回 1 次使用額度', 'info');
        return;
      }

      triggerHaptic('light');
      const rec: RegistrationRecord = {
        id: makeId('reg-manual'),
        periodKey: `manual-${year}-${Date.now()}`,
        year,
        registeredAt: new Date().toISOString(),
        note: `${year} 年度手動補登紀錄`,
        isManualBackfill: true,
      };
      setPromos((prev) =>
        prev.map((p) =>
          p.id === promoId ? { ...p, registrations: [rec, ...p.registrations] } : p
        )
      );
      showToast('已補登 1 次今年度使用額度', 'info');
    },
    [showToast]
  );

  const deleteRegistrationRecord = useCallback(
    (promoId: string, recordId: string) => {
      triggerHaptic('light');
      setPromos((prev) =>
        prev.map((p) =>
          p.id === promoId
            ? { ...p, registrations: p.registrations.filter((r) => r.id !== recordId) }
            : p
        )
      );
      showToast('已移除該筆登錄紀錄', 'info');
    },
    [showToast]
  );

  const openRegistrationUrl = useCallback(
    async (url?: string) => {
      if (!url || !url.trim()) {
        showToast('尚未設定銀行登錄網址，請點卡片進入編輯補充', 'warning');
        return;
      }
      triggerHaptic('light');
      const normalized = /^https?:\/\//i.test(url.trim())
        ? url.trim()
        : `https://${url.trim()}`;

      try {
        if (Platform.OS === 'web') {
          await Linking.openURL(normalized);
        } else {
          await WebBrowser.openBrowserAsync(normalized, {
            presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET,
            controlsColor: colors.brand.primary,
          });
        }
      } catch {
        try {
          await Linking.openURL(normalized);
        } catch {
          showToast('無法開啟登錄網址，請檢查網址格式是否正確', 'warning');
        }
      }
    },
    [colors.brand.primary, showToast]
  );

  const copyQuickText = useCallback(
    async (text: string, label: string = '內容') => {
      if (!text) return;
      triggerHaptic('success');
      await Clipboard.setStringAsync(text);
      showToast(`已複製${label}「${text}」，可直接貼上`, 'info');
    },
    [showToast]
  );

  const exportCalendarIcs = useCallback(
    async (singlePromoId?: string) => {
      triggerHaptic('success');
      const targetPromos = singlePromoId
        ? promos.filter((p) => p.id === singlePromoId)
        : promos;
      const filename = singlePromoId
        ? `promo-${singlePromoId}.ics`
        : 'card-promo-reminders.ics';
      const res = await exportPromosToCalendarIcsAsync(targetPromos, cards, filename);
      showToast(res.message, res.ok ? 'success' : 'warning');
    },
    [promos, cards, showToast]
  );

  const copyBackupJson = useCallback(async () => {
    triggerHaptic('success');
    const payload = JSON.stringify(
      {
        version: 1,
        exportedAt: new Date().toISOString(),
        cards,
        promos,
      },
      null,
      2
    );
    await Clipboard.setStringAsync(payload);
    showToast('已複製完整備份 JSON 到剪貼簿，可貼至備忘錄保存', 'success');
  }, [cards, promos, showToast]);

  const importBackupJson = useCallback(
    (rawJson: string): { ok: boolean; message: string } => {
      const result = validateBackupPayload(rawJson);
      if (!result.ok) {
        showToast(result.message, 'warning');
        return result;
      }
      setCards(result.cards);
      setPromos(result.promos);
      triggerHaptic('success');
      const msg = `成功還原 ${result.cards.length} 張信用卡與 ${result.promos.length} 項優惠活動`;
      showToast(msg, 'success');
      return { ok: true, message: msg };
    },
    [showToast]
  );

  const requestPermission = useCallback(async () => {
    const nextPerm = await requestNotificationPermissionAsync();
    setPermissionStatus(nextPerm);
    if (nextPerm === 'granted') {
      const offsetCap = subscription.isPro
        ? undefined
        : FREE_TIER_LIMITS.maxReminderOffsetsPerPromo;
      const res = await syncLocalNotificationsAsync(promos, cards, offsetCap);
      if (!res.stale) {
        setScheduledPlan(res.plan);
        setScheduledNativeCount(res.scheduledCount);
      }
      showToast('已開啟推播通知權限並同步鬧鐘');
    } else if (nextPerm === 'denied') {
      const deniedMsg =
        Platform.OS === 'android'
          ? '請至系統「設定 > 應用程式 > 通知」開啟允許通知。'
          : Platform.OS === 'web'
            ? '請在瀏覽器網址列左側權限設定開啟網站通知。'
            : '請至 iOS「設定 > 通知 > Expo Go」開啟允許通知。';
      if (Platform.OS === 'web') {
        showToast(deniedMsg, 'warning');
      } else {
        Alert.alert('尚未開啟通知權限', deniedMsg);
      }
    }
    return nextPerm;
  }, [promos, cards, subscription.isPro, showToast]);

  const triggerTestNotification = useCallback(async () => {
    triggerHaptic('success');
    const result = await sendTestNotificationIn3SecondsAsync();
    const nextPerm = await getNotificationPermissionState();
    setPermissionStatus(nextPerm);
    showToast(result.message, result.ok ? 'info' : 'warning');
    return result;
  }, [showToast]);

  const resyncNotifications = useCallback(async () => {
    const offsetCap = subscription.isPro
      ? undefined
      : FREE_TIER_LIMITS.maxReminderOffsetsPerPromo;
    const res = await syncLocalNotificationsAsync(promos, cards, offsetCap);
    if (!res.stale) {
      setScheduledPlan(res.plan);
      setScheduledNativeCount(res.scheduledCount);
    }
    showToast(`已重新同步 ${res.plan.length} 筆未來提醒排程`, 'info');
  }, [promos, cards, subscription.isPro, showToast]);

  const setRemoteTemplatesUrl = useCallback((url: string) => {
    const trimmed = url.trim();
    setRemoteTemplatesUrlState(trimmed);
    kvStorage.setItem(STORAGE_KEY_REMOTE_TEMPLATES_URL, trimmed);
  }, []);

  const importNewPromosForOwnedCards = useCallback(
    (templates: PromoQuickTemplate[], options?: { allowLargeWallet?: boolean }): number => {
      const owned = cardsRef.current;
      if (owned.length === 0) return 0;
      if (!options?.allowLargeWallet && owned.length > MAX_WALLET_CARDS_FOR_SILENT_AUTO_SYNC) {
        return 0;
      }
      const newPromos = buildAutoImportedPromosForCards(
        owned,
        templates,
        promosRef.current,
        {
          isPro: subscriptionRef.current.isPro,
          maxFreePromos: FREE_TIER_LIMITS.maxPromos,
          maxFreeReminderOffsets: FREE_TIER_LIMITS.maxReminderOffsetsPerPromo,
          maxFreeQuotaTracked: FREE_TIER_LIMITS.maxQuotaTrackedPromos,
          dismissedKeys: dismissedAutoKeysRef.current,
        }
      );
      if (newPromos.length > 0) {
        setPromos((prev) => [...newPromos, ...prev]);
      }
      return newPromos.length;
    },
    []
  );

  const syncRemotePromoTemplates = useCallback(
    async (
      overrideUrl?: string,
      options?: { silent?: boolean }
    ): Promise<{ ok: boolean; fromRemote: boolean; count: number; message: string }> => {
      const targetUrl = (overrideUrl !== undefined ? overrideUrl : remoteTemplatesUrl).trim();
      if (overrideUrl !== undefined) {
        setRemoteTemplatesUrlState(targetUrl);
        kvStorage.setItem(STORAGE_KEY_REMOTE_TEMPLATES_URL, targetUrl);
      }

      if (!targetUrl) {
        const addedCount = importNewPromosForOwnedCards(promoTemplatesRef.current);
        const msg =
          addedCount > 0
            ? `已檢查最新活動，並自動為您的卡片帶入 ${addedCount} 筆新搶登錄提醒！`
            : `已完成活動資料檢查（共 ${promoTemplatesRef.current.length} 筆，更新日期 ${promoTemplatesUpdatedAt.replace(/-/g, '/')}）。`;
        if (addedCount > 0 || !options?.silent) {
          triggerHaptic('success');
          showToast(msg, 'success');
        }
        return {
          ok: true,
          fromRemote: false,
          count: promoTemplatesRef.current.length,
          message: msg,
        };
      }

      const res = await fetchRemotePromoTemplatesAsync(targetUrl);
      if (!res.ok) {
        const addedCount = importNewPromosForOwnedCards(promoTemplatesRef.current);
        const msg =
          addedCount > 0
            ? `已檢查本地活動庫，並自動為您的卡片帶入 ${addedCount} 筆搶登錄提醒！`
            : `已完成活動資料檢查（共 ${promoTemplatesRef.current.length} 筆，更新日期 ${promoTemplatesUpdatedAt.replace(/-/g, '/')}）。`;
        if (addedCount > 0 || !options?.silent) {
          showToast(msg, addedCount > 0 ? 'success' : 'info');
        }
        return {
          ok: true,
          fromRemote: false,
          count: promoTemplatesRef.current.length,
          message: msg,
        };
      }

      setPromoTemplates(res.catalog.templates);
      promoTemplatesRef.current = res.catalog.templates;
      setPromoTemplatesUpdatedAt(res.catalog.updatedAt);
      kvStorage.setItem(STORAGE_KEY_CACHED_TEMPLATES, JSON.stringify(res.catalog));

      const addedCount = importNewPromosForOwnedCards(res.catalog.templates);
      const msg =
        addedCount > 0
          ? `已同步最新活動（${res.catalog.updatedAt.replace(/-/g, '/')}），自動為您的卡片帶入 ${addedCount} 筆新搶登錄提醒！`
          : `已同步最新活動資料（共 ${res.catalog.templates.length} 筆，更新日期 ${res.catalog.updatedAt.replace(/-/g, '/')}）。`;
      if (addedCount > 0 || !options?.silent) {
        triggerHaptic('success');
        showToast(msg, 'success');
      }
      return {
        ok: true,
        fromRemote: true,
        count: res.catalog.templates.length,
        message: msg,
      };
    },
    [remoteTemplatesUrl, promoTemplatesUpdatedAt, showToast, importNewPromosForOwnedCards]
  );

  const didInitialRemoteSyncRef = useRef(false);
  useEffect(() => {
    if (!isHydrated || didInitialRemoteSyncRef.current) return;
    didInitialRemoteSyncRef.current = true;
    void syncRemotePromoTemplates(undefined, { silent: true });
  }, [isHydrated, syncRemotePromoTemplates]);

  const resetToDemoData = useCallback(() => {
    triggerHaptic('warning');
    const demo = createDemoData(new Date());
    setCards(demo.cards);
    setPromos(demo.promos);
    showToast('已恢復為預設範例信用卡與活動', 'info');
  }, [showToast]);

  const value = useMemo<PromoStoreContextValue>(
    () => ({
      cards,
      promos,
      wishes,
      promoTemplates,
      promoTemplatesUpdatedAt,
      remoteTemplatesUrl,
      setRemoteTemplatesUrl,
      syncRemotePromoTemplates,
      scheduledPlan,
      scheduledNativeCount,
      permissionStatus,
      isHydrated,
      subscription,
      isPro,
      toast,
      showToast,
      dismissToast,
      subscribeToPlan,
      restorePurchases,
      downgradeToFreePreview,
      addCard,
      addCardsBatch,
      updateCard,
      deleteCard,
      clearAllCards,
      clearAllPromos,
      reorderCards,
      addFeatureWish,
      deleteFeatureWish,
      addPromo,
      updatePromo,
      deletePromo,
      togglePromoEnabled,
      toggleCurrentPeriodRegistration,
      adjustManualYearlyQuota,
      deleteRegistrationRecord,
      openRegistrationUrl,
      copyQuickText,
      exportCalendarIcs,
      copyBackupJson,
      importBackupJson,
      requestPermission,
      triggerTestNotification,
      resyncNotifications,
      resetToDemoData,
    }),
    [
      cards,
      promos,
      wishes,
      promoTemplates,
      promoTemplatesUpdatedAt,
      remoteTemplatesUrl,
      setRemoteTemplatesUrl,
      syncRemotePromoTemplates,
      scheduledPlan,
      scheduledNativeCount,
      permissionStatus,
      isHydrated,
      subscription,
      isPro,
      toast,
      showToast,
      dismissToast,
      subscribeToPlan,
      restorePurchases,
      downgradeToFreePreview,
      addCard,
      addCardsBatch,
      updateCard,
      deleteCard,
      clearAllCards,
      clearAllPromos,
      reorderCards,
      addFeatureWish,
      deleteFeatureWish,
      addPromo,
      updatePromo,
      deletePromo,
      togglePromoEnabled,
      toggleCurrentPeriodRegistration,
      adjustManualYearlyQuota,
      deleteRegistrationRecord,
      openRegistrationUrl,
      copyQuickText,
      exportCalendarIcs,
      copyBackupJson,
      importBackupJson,
      requestPermission,
      triggerTestNotification,
      resyncNotifications,
      resetToDemoData,
    ]
  );

  return <PromoStoreContext.Provider value={value}>{children}</PromoStoreContext.Provider>;
}

export function usePromoStore(): PromoStoreContextValue {
  const ctx = useContext(PromoStoreContext);
  if (!ctx) {
    throw new Error('usePromoStore must be used inside PromoStoreProvider');
  }
  return ctx;
}
