import { router, useFocusEffect } from 'expo-router';
import {
  BellRing,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  CreditCard as CreditCardIcon,
  Crown,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/app-button';
import { AppCard } from '@/components/app-card';
import { AppEmptyState, AppSkeletonList } from '@/components/app-state-view';
import { PromoCard } from '@/components/promo-card';
import { useDesignSystem } from '@/constants/design-system';
import { usePromoStore } from '@/store/promo-store';
import type { PromoFilterTab } from '@/types/models';
import {
  formatDateTimeZh,
  getActiveRushWindow,
  getCountdownParts,
  getNextOccurrence,
  getPeriodKey,
  getQuotaStatus,
  isRegisteredForPeriod,
  pad2,
} from '@/utils/promo-engine';
import { canAddAnotherPromo, FREE_TIER_LIMITS } from '@/utils/subscription';

const FILTER_TABS: { key: PromoFilterTab; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'upcoming', label: '即將開搶' },
  { key: 'pending', label: '本期未搶' },
  { key: 'quota', label: '年度限額' },
];

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const { colors, radius, space, type, iconSize, strokeWidth, overlayColor } = useDesignSystem();

  const {
    cards,
    promos,
    isPro,
    isHydrated,
    permissionStatus,
    requestPermission,
    togglePromoEnabled,
    toggleCurrentPeriodRegistration,
    openRegistrationUrl,
    copyQuickText,
  } = usePromoStore();

  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [now, setNow] = useState(() => new Date());

  useFocusEffect(
    useCallback(() => {
      scrollViewRef.current?.scrollTo({ y: 0, animated: false });
    }, [])
  );
  const [activeFilter, setActiveFilter] = useState<PromoFilterTab>('all');
  const [selectedCardFilter, setSelectedCardFilter] = useState<string>('all');
  const [cardPickerOpen, setCardPickerOpen] = useState(false);
  const [cardPickerQuery, setCardPickerQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const openPaywall = (reason?: string) => {
    router.push({
      pathname: '/paywall',
      params: reason ? { reason } : undefined,
    });
  };

  const handlePressAddPromo = () => {
    if (!canAddAnotherPromo(promos, isPro)) {
      openPaywall(
        `免費版最多可建立 ${FREE_TIER_LIMITS.maxPromos} 個搶優惠排程，升級 Pro 即可解鎖無限活動與 8 段連環提醒！`
      );
      return;
    }
    router.push('/promo-editor');
  };

  const handleGuardedQuickCopy = (text: string) => {
    if (!isPro) {
      openPaywall('「一鍵複製末四碼 / 悠遊卡號」為 Pro 搶登錄加速工具，升級 Pro 即可秒複製！');
      return;
    }
    void copyQuickText(text, '快速備註/末四碼');
  };

  const cardMap = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards]);

  const promoCountByCard = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of promos) {
      counts.set(p.cardId, (counts.get(p.cardId) ?? 0) + 1);
    }
    return counts;
  }, [promos]);

  const effectiveCardFilter =
    selectedCardFilter !== 'all' && cardMap.has(selectedCardFilter) ? selectedCardFilter : 'all';

  const selectedCardObj = useMemo(
    () => (effectiveCardFilter === 'all' ? null : (cardMap.get(effectiveCardFilter) ?? null)),
    [effectiveCardFilter, cardMap]
  );

  const pickerFilteredCards = useMemo(() => {
    const q = cardPickerQuery.trim().toLowerCase();
    if (!q) return cards;
    return cards.filter(
      (c) =>
        c.bankName.toLowerCase().includes(q) ||
        c.cardName.toLowerCase().includes(q) ||
        (c.lastFour ?? '').includes(q) ||
        (c.network ?? '').toLowerCase().includes(q)
    );
  }, [cards, cardPickerQuery]);

  const enrichedPromos = useMemo(() => {
    return promos
      .map((promo) => {
        const rushWindow = getActiveRushWindow(promo, now);
        const nextOcc = promo.enabled ? getNextOccurrence(promo, now) : null;
        const quota = getQuotaStatus(promo, now.getFullYear());
        const periodKey = getPeriodKey(promo, now);
        const isDone = isRegisteredForPeriod(promo, periodKey);
        return { promo, rushWindow, nextOcc, quota, isDone };
      })
      .sort((a, b) => {
        if (a.rushWindow.isLiveNow !== b.rushWindow.isLiveNow) {
          return a.rushWindow.isLiveNow ? -1 : 1;
        }
        if (a.nextOcc && b.nextOcc) return a.nextOcc.getTime() - b.nextOcc.getTime();
        if (a.nextOcc) return -1;
        if (b.nextOcc) return 1;
        return 0;
      });
  }, [promos, now]);

  const nextHeroItem = useMemo(() => {
    return (
      enrichedPromos.find((item) => item.rushWindow.isLiveNow) ??
      enrichedPromos.find((item) => item.nextOcc !== null) ??
      null
    );
  }, [enrichedPromos]);

  const filteredPromos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedPromos.filter((item) => {
      if (effectiveCardFilter !== 'all' && item.promo.cardId !== effectiveCardFilter) {
        return false;
      }
      if (q) {
        const c = cardMap.get(item.promo.cardId);
        const haystack = [
          item.promo.title,
          item.promo.rewardSummary,
          item.promo.notes ?? '',
          c?.bankName ?? '',
          c?.cardName ?? '',
          c?.lastFour ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      switch (activeFilter) {
        case 'upcoming':
          return (
            (item.rushWindow.isLiveNow || item.nextOcc !== null) && !item.quota.isExhausted
          );
        case 'pending':
          return !item.isDone && !item.quota.isExhausted;
        case 'quota':
          return item.quota.isLimited;
        default:
          return true;
      }
    });
  }, [enrichedPromos, activeFilter, effectiveCardFilter, searchQuery, cardMap]);

  const pendingCount = useMemo(
    () => enrichedPromos.filter((i) => !i.isDone && !i.quota.isExhausted).length,
    [enrichedPromos]
  );

  const heroIsLive = Boolean(nextHeroItem?.rushWindow.isLiveNow);
  const heroCountdown =
    nextHeroItem && !heroIsLive && nextHeroItem.nextOcc
      ? getCountdownParts(nextHeroItem.nextOcc, now)
      : null;
  const heroCard = nextHeroItem ? cardMap.get(nextHeroItem.promo.cardId) : undefined;

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg.canvas }]}>
      <ScrollView
        ref={scrollViewRef}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + space.md,
            paddingBottom: insets.bottom + 112,
            paddingHorizontal: space.md,
            gap: space.md,
          },
        ]}>
        {/* Top Minimal Header (matching reference screenshot top bar) */}
        <View style={styles.topHeader}>
          <View style={{ gap: 2 }}>
            <Text style={[type.title, { color: colors.text.primary }]}>
              卡優惠搶登錄
            </Text>
            <Text style={[type.caption, { color: colors.text.secondary }]}>
              本期尚有 {pendingCount} 項待搶活動
            </Text>
          </View>

          <Pressable
            onPress={() => openPaywall()}
            style={({ pressed }) => [
              styles.avatarCircle,
              {
                backgroundColor: colors.brand.soft,
                borderRadius: radius.full,
                opacity: pressed ? 0.85 : 1,
              },
            ]}>
            <Crown
              size={iconSize.md}
              color={colors.brand.onSoft}
              strokeWidth={strokeWidth}
            />
          </Pressable>
        </View>

        {/* Permission Prompt Strip (only on native when not granted) */}
        {permissionStatus !== 'granted' && permissionStatus !== 'web' ? (
          <Pressable onPress={() => void requestPermission()}>
            <AppCard
              variant="subtle"
              style={[styles.stripRow, { gap: space.sm }]}>
              <BellRing
                size={iconSize.md}
                color={colors.brand.primary}
                strokeWidth={strokeWidth}
              />
              <View style={{ flex: 1 }}>
                <Text style={[type.caption, { color: colors.text.primary, fontWeight: '600' }]}>
                  開啟推播提醒權限
                </Text>
                <Text style={[type.micro, { color: colors.text.secondary }]}>
                  活動前自動響鈴，避免錯過搶登錄時間
                </Text>
              </View>
              <ChevronRight
                size={iconSize.sm}
                color={colors.text.secondary}
                strokeWidth={strokeWidth}
              />
            </AppCard>
          </Pressable>
        ) : null}

        {/* Signature Soft Iris Hero Summary Card (inspired by reference screenshot) */}
        {nextHeroItem && (heroIsLive || (nextHeroItem.nextOcc && heroCountdown)) ? (
          <AppCard
            variant="hero"
            padding="lg"
            style={[
              heroIsLive && { backgroundColor: colors.status.error },
              { gap: space.md },
            ]}>
            <View style={styles.heroTopRow}>
              <Text style={[type.caption, { color: colors.brand.onPrimary, opacity: 0.88 }]}>
                {heroIsLive
                  ? `現正開搶黃金時段（已開始 ${nextHeroItem.rushWindow.elapsedMinutes} 分鐘）`
                  : `下一場即將開搶 · ${nextHeroItem.nextOcc ? formatDateTimeZh(nextHeroItem.nextOcc) : ''}`}
              </Text>
            </View>

            {/* Primary Display Metric: Live Tabular Countdown */}
            {!heroIsLive && heroCountdown ? (
              <Text
                style={[
                  type.display,
                  styles.tabular,
                  { color: colors.brand.onPrimary, fontSize: 32, lineHeight: 40 },
                ]}>
                {heroCountdown.days > 0 ? `${heroCountdown.days} 天 ` : ''}
                {pad2(heroCountdown.hours)}:{pad2(heroCountdown.minutes)}:
                {pad2(heroCountdown.seconds)}
              </Text>
            ) : (
              <Text
                style={[
                  type.display,
                  { color: colors.brand.onPrimary },
                ]}>
                立即搶登錄
              </Text>
            )}

            {/* Hero Bottom Row: Promo info left + Frosted Pill CTA right */}
            <View style={[styles.heroBottomRow, { gap: space.sm }]}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text
                  style={[type.headline, { color: colors.brand.onPrimary }]}
                  numberOfLines={1}>
                  {nextHeroItem.promo.title}
                </Text>
                <Text
                  style={[type.caption, { color: colors.brand.onPrimary, opacity: 0.8 }]}
                  numberOfLines={1}>
                  {heroCard
                    ? `${heroCard.bankName} · ${heroCard.cardName}`
                    : '信用卡活動'}
                </Text>
              </View>

              <View style={[styles.heroPillActions, { gap: space.sm }]}>
                {nextHeroItem.promo.quickCopyText ? (
                  <Pressable
                    onPress={() =>
                      handleGuardedQuickCopy(nextHeroItem.promo.quickCopyText!)
                    }
                    style={({ pressed }) => [
                      styles.heroPillBtn,
                      {
                        backgroundColor: colors.brand.heroPill,
                        borderRadius: radius.full,
                        opacity: pressed ? 0.8 : 1,
                        gap: space.xs,
                      },
                    ]}>
                    {isPro ? (
                      <Copy
                        size={14}
                        color={colors.brand.onPrimary}
                        strokeWidth={strokeWidth}
                      />
                    ) : (
                      <Crown
                        size={14}
                        color={colors.brand.onPrimary}
                        strokeWidth={strokeWidth}
                      />
                    )}
                    <Text
                      style={[
                        type.caption,
                        styles.tabular,
                        { color: colors.brand.onPrimary, fontWeight: '600' },
                      ]}>
                      {nextHeroItem.promo.quickCopyText}
                    </Text>
                  </Pressable>
                ) : null}

                {nextHeroItem.promo.registrationUrl ? (
                  <Pressable
                    onPress={() =>
                      void openRegistrationUrl(nextHeroItem.promo.registrationUrl)
                    }
                    style={({ pressed }) => [
                      styles.heroPillBtn,
                      {
                        backgroundColor: colors.brand.heroPill,
                        borderRadius: radius.full,
                        opacity: pressed ? 0.8 : 1,
                      },
                    ]}>
                    <Text
                      style={[
                        type.caption,
                        { color: colors.brand.onPrimary, fontWeight: '600' },
                      ]}>
                      前往登錄
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            </View>
          </AppCard>
        ) : null}

        {/* Utility Strip 1: VIP / Pro Membership Banner (only shown for Free users; Pro users keep top-right Crown) */}
        {!isPro ? (
          <Pressable onPress={() => openPaywall()}>
            <AppCard style={styles.stripRow}>
              <View style={[styles.stripLeft, { gap: space.sm }]}>
                <View style={styles.stripIconWrap}>
                  <Sparkles
                    size={iconSize.md}
                    color={colors.brand.primary}
                    strokeWidth={strokeWidth}
                  />
                  <View
                    style={[
                      styles.redDot,
                      { backgroundColor: colors.status.error, borderRadius: radius.full },
                    ]}
                  />
                </View>
                <Text style={[type.headline, { color: colors.text.primary }]}>
                  升級卡優惠 Pro
                </Text>
              </View>

              <View style={[styles.stripRight, { gap: space.xs }]}>
                <Text style={[type.caption, styles.tabular, { color: colors.text.secondary }]}>
                  免費額度 {cards.length}/{FREE_TIER_LIMITS.maxCards} 卡 · {promos.length}/
                  {FREE_TIER_LIMITS.maxPromos} 活動
                </Text>
                <ChevronRight
                  size={iconSize.sm}
                  color={colors.text.secondary}
                  strokeWidth={strokeWidth}
                />
              </View>
            </AppCard>
          </Pressable>
        ) : null}

        {/* Utility Strip 2: Schedule & Annual Quota Shortcut (echoing reference "儲蓄" strip) */}
        <Pressable onPress={() => router.push('/notifications')}>
          <AppCard style={styles.stripRow}>
            <View style={[styles.stripLeft, { gap: space.sm }]}>
              <CalendarClock
                size={iconSize.md}
                color={colors.brand.primary}
                strokeWidth={strokeWidth}
              />
              <Text style={[type.headline, { color: colors.text.primary }]}>
                年度額度與鬧鐘排程
              </Text>
            </View>

            <View style={[styles.stripRight, { gap: space.xs }]}>
              <Text style={[type.caption, { color: colors.brand.primary, fontWeight: '600' }]}>
                查看排程
              </Text>
              <ChevronRight
                size={iconSize.sm}
                color={colors.brand.primary}
                strokeWidth={strokeWidth}
              />
            </View>
          </AppCard>
        </Pressable>

        {/* Section Header + Search Toggle (echoing reference "未結清明細" header) */}
        <View style={[styles.sectionHeader, { marginTop: space.sm }]}>
          <Text style={[type.title, { color: colors.text.primary }]}>搶優惠明細</Text>

          <Pressable
            onPress={() => {
              setSearchOpen((prev) => {
                if (prev) setSearchQuery('');
                return !prev;
              });
            }}
            style={[
              styles.iconActionBtn,
              {
                backgroundColor: searchOpen ? colors.brand.soft : 'transparent',
                borderRadius: radius.full,
              },
            ]}>
            {searchOpen ? (
              <X size={iconSize.md} color={colors.brand.onSoft} strokeWidth={strokeWidth} />
            ) : (
              <Search size={iconSize.md} color={colors.text.primary} strokeWidth={strokeWidth} />
            )}
          </Pressable>
        </View>

        {/* Collapsible Search Input */}
        {searchOpen ? (
          <View
            style={[
              styles.searchBox,
              {
                backgroundColor: colors.bg.surfaceSubtle,
                borderRadius: radius.sm,
                borderColor: colors.brand.primary,
                paddingHorizontal: space.md,
                gap: space.sm,
              },
            ]}>
            <Search size={iconSize.sm} color={colors.text.secondary} strokeWidth={strokeWidth} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="搜尋銀行、卡名、末四碼或活動..."
              placeholderTextColor={colors.text.tertiary}
              autoFocus
              style={[
                { fontSize: type.body.fontSize, fontWeight: type.body.fontWeight },
                styles.searchInput,
                { color: colors.text.primary },
              ]}
            />
            {searchQuery ? (
              <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
                <X size={iconSize.sm} color={colors.text.secondary} strokeWidth={strokeWidth} />
              </Pressable>
            ) : null}
          </View>
        ) : null}

        {/* Status Filter Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: space.sm }}>
          {FILTER_TABS.map((tab) => {
            const active = activeFilter === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setActiveFilter(tab.key)}
                style={[
                  styles.filterPill,
                  {
                    backgroundColor: active ? colors.brand.soft : colors.bg.surface,
                    borderColor: active ? colors.brand.primary : colors.border.subtle,
                    borderRadius: radius.full,
                  },
                ]}>
                <Text
                  style={[
                    type.caption,
                    {
                      color: active ? colors.brand.onSoft : colors.text.secondary,
                      fontWeight: active ? '600' : '500',
                    },
                  ]}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Compact Card Filter Trigger (replaces long horizontal chip scroll for multi-card users) */}
        {cards.length > 1 ? (
          <View style={[styles.cardFilterTriggerRow, { gap: space.sm }]}>
            <Pressable
              onPress={() => {
                setCardPickerQuery('');
                setCardPickerOpen(true);
              }}
              style={({ pressed }) => [
                styles.cardFilterTrigger,
                {
                  backgroundColor: selectedCardObj
                    ? colors.brand.soft
                    : colors.bg.surface,
                  borderColor: selectedCardObj
                    ? colors.brand.primary
                    : colors.border.subtle,
                  borderRadius: radius.md,
                  paddingHorizontal: space.md,
                  gap: space.sm,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}>
              <CreditCardIcon
                size={iconSize.sm}
                color={selectedCardObj ? colors.brand.onSoft : colors.brand.primary}
                strokeWidth={strokeWidth}
              />
              <Text
                style={[
                  type.caption,
                  {
                    color: selectedCardObj ? colors.brand.onSoft : colors.text.primary,
                    fontWeight: '600',
                    flex: 1,
                  },
                ]}
                numberOfLines={1}>
                {selectedCardObj
                  ? `已篩選：${selectedCardObj.bankName} · ${selectedCardObj.cardName}${selectedCardObj.lastFour ? ` (${selectedCardObj.lastFour})` : ''}`
                  : `篩選信用卡：全部卡片（共 ${cards.length} 張）`}
              </Text>
              <ChevronDown
                size={iconSize.sm}
                color={selectedCardObj ? colors.brand.onSoft : colors.text.secondary}
                strokeWidth={strokeWidth}
              />
            </Pressable>

            {selectedCardObj ? (
              <Pressable
                onPress={() => setSelectedCardFilter('all')}
                hitSlop={8}
                style={[
                  styles.clearFilterBtn,
                  {
                    backgroundColor: colors.bg.surfaceSubtle,
                    borderRadius: radius.md,
                  },
                ]}>
                <X
                  size={iconSize.sm}
                  color={colors.text.secondary}
                  strokeWidth={strokeWidth}
                />
              </Pressable>
            ) : null}
          </View>
        ) : null}

        {/* List Content: Skeleton -> Empty -> Promo Cards */}
        {!isHydrated ? (
          <AppSkeletonList count={3} />
        ) : filteredPromos.length === 0 ? (
          <AppEmptyState
            title="目前沒有符合條件的優惠活動"
            description="切換上方篩選條件，或點擊右下角「新增活動」快速套用熱門信用卡範本。"
            actionLabel="新增搶優惠活動"
            onAction={handlePressAddPromo}
          />
        ) : (
          <View>
            {filteredPromos.map(({ promo }) => (
              <PromoCard
                key={promo.id}
                promo={promo}
                card={cardMap.get(promo.cardId)}
                now={now}
                isPro={isPro}
                onPressEdit={() =>
                  router.push({ pathname: '/promo-editor', params: { id: promo.id } })
                }
                onToggleEnabled={() => togglePromoEnabled(promo.id)}
                onToggleRegistered={() => {
                  const activeWindow = getActiveRushWindow(promo, now);
                  toggleCurrentPeriodRegistration(promo.id, activeWindow?.startedAt ?? now);
                }}
                onOpenUrl={() => void openRegistrationUrl(promo.registrationUrl)}
                onCopyQuickText={
                  promo.quickCopyText
                    ? () => handleGuardedQuickCopy(promo.quickCopyText!)
                    : undefined
                }
              />
            ))}
          </View>
        )}
      </ScrollView>

      {/* Searchable Bottom Sheet Card Picker Modal (scales smoothly to 20+ cards) */}
      <Modal
        visible={cardPickerOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setCardPickerOpen(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={[styles.sheetOverlay, { backgroundColor: overlayColor }]}>
          <Pressable
            style={styles.sheetBackdrop}
            onPress={() => setCardPickerOpen(false)}
          />
          <View
            style={[
              styles.sheetContainer,
              {
                backgroundColor: colors.bg.surfaceElevated,
                borderTopLeftRadius: radius.xl,
                borderTopRightRadius: radius.xl,
                paddingHorizontal: space.md,
                paddingTop: space.sm,
                paddingBottom: Math.max(insets.bottom, space.md),
                gap: space.sm,
              },
            ]}>
            <View
              style={[
                styles.sheetHandle,
                { backgroundColor: colors.border.subtle, borderRadius: radius.full },
              ]}
            />

            <View style={styles.sectionHeader}>
              <Text style={[type.title, { color: colors.text.primary }]}>
                選擇篩選信用卡
              </Text>
              <Pressable
                onPress={() => setCardPickerOpen(false)}
                hitSlop={8}
                style={styles.iconActionBtn}>
                <X
                  size={iconSize.md}
                  color={colors.text.secondary}
                  strokeWidth={strokeWidth}
                />
              </Pressable>
            </View>

            {/* Quick search inside card picker */}
            <View
              style={[
                styles.searchBox,
                {
                  backgroundColor: colors.bg.surfaceSubtle,
                  borderRadius: radius.sm,
                  borderColor: colors.border.subtle,
                  paddingHorizontal: space.md,
                  gap: space.sm,
                },
              ]}>
              <Search
                size={iconSize.sm}
                color={colors.text.secondary}
                strokeWidth={strokeWidth}
              />
              <TextInput
                value={cardPickerQuery}
                onChangeText={setCardPickerQuery}
                placeholder="輸入銀行、卡名、組織或末四碼快速尋找..."
                placeholderTextColor={colors.text.tertiary}
                style={[
                { fontSize: type.body.fontSize, fontWeight: type.body.fontWeight },
                styles.searchInput,
                { color: colors.text.primary },
              ]}
              />
              {cardPickerQuery ? (
                <Pressable onPress={() => setCardPickerQuery('')} hitSlop={8}>
                  <X
                    size={iconSize.sm}
                    color={colors.text.secondary}
                    strokeWidth={strokeWidth}
                  />
                </Pressable>
              ) : null}
            </View>

            <ScrollView
              style={styles.sheetList}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              contentContainerStyle={{ gap: space.sm, paddingVertical: space.xs }}>
              {/* All Cards option */}
              {!cardPickerQuery.trim() ? (
                <Pressable
                  onPress={() => {
                    setSelectedCardFilter('all');
                    setCardPickerOpen(false);
                  }}
                  style={[
                    styles.sheetCardRow,
                    {
                      backgroundColor:
                        selectedCardFilter === 'all'
                          ? colors.brand.soft
                          : colors.bg.surface,
                      borderColor:
                        selectedCardFilter === 'all'
                          ? colors.brand.primary
                          : colors.border.subtle,
                      borderRadius: radius.md,
                      paddingHorizontal: space.md,
                      paddingVertical: 12,
                    },
                  ]}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text
                      style={[
                        type.headline,
                        {
                          color:
                            selectedCardFilter === 'all'
                              ? colors.brand.onSoft
                              : colors.text.primary,
                        },
                      ]}>
                      全部信用卡（{cards.length} 張）
                    </Text>
                    <Text style={[type.micro, { color: colors.text.secondary }]}>
                      顯示所有卡片的搶優惠排程
                    </Text>
                  </View>
                  {selectedCardFilter === 'all' ? (
                    <Check
                      size={iconSize.md}
                      color={colors.brand.primary}
                      strokeWidth={strokeWidth}
                    />
                  ) : null}
                </Pressable>
              ) : null}

              {pickerFilteredCards.map((c) => {
                const active = selectedCardFilter === c.id;
                const count = promoCountByCard.get(c.id) ?? 0;
                return (
                  <Pressable
                    key={c.id}
                    onPress={() => {
                      setSelectedCardFilter(c.id);
                      setCardPickerOpen(false);
                    }}
                    style={[
                      styles.sheetCardRow,
                      {
                        backgroundColor: active
                          ? colors.brand.soft
                          : colors.bg.surface,
                        borderColor: active
                          ? colors.brand.primary
                          : colors.border.subtle,
                        borderRadius: radius.md,
                        paddingHorizontal: space.md,
                        paddingVertical: 12,
                      },
                    ]}>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text
                        style={[
                          type.headline,
                          {
                            color: active
                              ? colors.brand.onSoft
                              : colors.text.primary,
                          },
                        ]}>
                        {c.cardName}
                        {c.lastFour ? ` (${c.lastFour})` : ''}
                      </Text>
                      <Text style={[type.micro, { color: colors.text.secondary }]}>
                        {c.bankName}
                        {c.network ? ` · ${c.network}` : ''} · {count} 個活動
                      </Text>
                    </View>
                    {active ? (
                      <Check
                        size={iconSize.md}
                        color={colors.brand.primary}
                        strokeWidth={strokeWidth}
                      />
                    ) : null}
                  </Pressable>
                );
              })}

              {pickerFilteredCards.length === 0 ? (
                <Text
                  style={[
                    type.caption,
                    { color: colors.text.tertiary, textAlign: 'center', paddingVertical: space.lg },
                  ]}>
                  找不到符合「{cardPickerQuery}」的信用卡
                </Text>
              ) : null}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Signature Pastel Lavender Floating Action Button (echoing reference "+ 記一筆" FAB) */}
      <View
        pointerEvents="box-none"
        style={[
          styles.fabWrap,
          {
            bottom: Math.max(space.md, 16),
            right: space.md,
          },
        ]}>
        <AppButton
          variant="fab"
          label="新增活動"
          onPress={handlePressAddPromo}
          icon={
            <Plus
              size={iconSize.md}
              color={colors.brand.onSoft}
              strokeWidth={strokeWidth}
            />
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    position: 'relative',
  },
  scrollContent: {
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  avatarCircle: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  heroPillActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroPillBtn: {
    minHeight: 38,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stripRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 56,
  },
  stripLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
  },
  stripIconWrap: {
    position: 'relative',
  },
  redDot: {
    position: 'absolute',
    width: 8,
    height: 8,
    top: -2,
    right: -2,
  },
  stripRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iconActionBtn: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBox: {
    height: 48,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    paddingVertical: 0,
  },
  filterPill: {
    minHeight: 38,
    paddingHorizontal: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardFilterTriggerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardFilterTrigger: {
    flex: 1,
    minHeight: 48,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  clearFilterBtn: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheetBackdrop: {
    flex: 1,
  },
  sheetContainer: {
    maxHeight: '72%',
  },
  sheetHandle: {
    width: 40,
    height: 4,
    alignSelf: 'center',
    marginBottom: 4,
  },
  sheetList: {
    maxHeight: 380,
  },
  sheetCardRow: {
    minHeight: 56,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  fabWrap: {
    position: 'absolute',
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
