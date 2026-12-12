import { router, useFocusEffect } from 'expo-router';
import {
  BellRing,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  CreditCard as CreditCardIcon,
  Crown,
  ExternalLink,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppCard } from '@/components/app-card';
import { AppEmptyState, AppSkeletonList } from '@/components/app-state-view';
import { DismissibleBottomSheet } from '@/components/dismissible-bottom-sheet';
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
import { CARD_THEMES } from '@/utils/seed-data';
import { canAddAnotherPromo, FREE_TIER_LIMITS } from '@/utils/subscription';

const FILTER_TABS: { key: PromoFilterTab; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'upcoming', label: '即將開搶' },
  { key: 'pending', label: '本期未搶' },
  { key: 'quota', label: '年度限額' },
];

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const { colors, radius, space, type, iconSize, strokeWidth } =
    useDesignSystem();

  const {
    cards,
    promos,
    isPro,
    isHydrated,
    permissionStatus,
    requestPermission,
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
      openPaywall(
        '「一鍵複製末四碼 / 悠遊卡號」為 Pro 搶登錄加速工具，升級 Pro 即可秒複製！'
      );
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
    selectedCardFilter !== 'all' && cardMap.has(selectedCardFilter)
      ? selectedCardFilter
      : 'all';

  const selectedCardObj = useMemo(
    () =>
      effectiveCardFilter === 'all'
        ? null
        : (cardMap.get(effectiveCardFilter) ?? null),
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
        if (a.nextOcc && b.nextOcc) {
          return a.nextOcc.getTime() - b.nextOcc.getTime();
        }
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
      if (
        effectiveCardFilter !== 'all' &&
        item.promo.cardId !== effectiveCardFilter
      ) {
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
            (item.rushWindow.isLiveNow || item.nextOcc !== null) &&
            !item.quota.isExhausted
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
  const heroCard = nextHeroItem
    ? cardMap.get(nextHeroItem.promo.cardId)
    : undefined;

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg.canvas }]}>
      <ScrollView
        ref={scrollViewRef}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + space.md,
            paddingBottom: insets.bottom + 104,
            paddingHorizontal: space.md,
            gap: space.md,
          },
        ]}>

        <View style={styles.topHeader}>
          <View style={{ gap: 2 }}>
            <Text style={[type.display, { color: colors.text.primary }]}>
              搶優惠
            </Text>
            <Text style={[type.caption, { color: colors.text.secondary }]}>
              本期尚有 {pendingCount} 項待搶活動
            </Text>
          </View>

          <View style={[styles.headerRightActions, { gap: space.xs }]}>
            <Pressable
              onPress={() => {
                setSearchOpen((prev) => {
                  if (prev) setSearchQuery('');
                  return !prev;
                });
              }}
              style={({ pressed }) => [
                styles.iconActionBtn,
                {
                  backgroundColor: searchOpen
                    ? colors.brand.soft
                    : colors.bg.surfaceSubtle,
                  borderRadius: radius.full,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}>
              {searchOpen ? (
                <X
                  size={iconSize.sm}
                  color={colors.brand.onSoft}
                  strokeWidth={strokeWidth}
                />
              ) : (
                <Search
                  size={iconSize.sm}
                  color={colors.text.primary}
                  strokeWidth={strokeWidth}
                />
              )}
            </Pressable>

            <Pressable
              onPress={handlePressAddPromo}
              style={({ pressed }) => [
                styles.addHeaderPill,
                {
                  backgroundColor: colors.brand.primary,
                  borderRadius: radius.full,
                  opacity: pressed ? 0.88 : 1,
                },
              ]}>
              <Plus
                size={15}
                color={colors.brand.onPrimary}
                strokeWidth={2.4}
              />
              <Text
                style={[
                  type.caption,
                  { color: colors.brand.onPrimary, fontWeight: '700' },
                ]}>
                新增
              </Text>
            </Pressable>
          </View>
        </View>

        {permissionStatus !== 'granted' && permissionStatus !== 'web' ? (
          <Pressable onPress={() => void requestPermission()}>
            <AppCard variant="subtle" style={[styles.stripRow, { gap: space.sm }]}>
              <BellRing
                size={iconSize.md}
                color={colors.brand.primary}
                strokeWidth={strokeWidth}
              />
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    type.caption,
                    { color: colors.text.primary, fontWeight: '600' },
                  ]}>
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

        {nextHeroItem &&
        (heroIsLive || (nextHeroItem.nextOcc && heroCountdown)) ? (
          <View
            style={[
              styles.heroCard,
              {
                backgroundColor: heroIsLive
                  ? colors.status.errorSoft
                  : colors.brand.soft,
                borderColor: heroIsLive
                  ? colors.status.error
                  : colors.brand.primary,
                borderRadius: radius.xl,
                padding: space.md,
                gap: space.sm,
              },
            ]}>
            <View style={styles.heroTopRow}>
              <View
                style={[
                  styles.heroStatusPill,
                  {
                    backgroundColor: heroIsLive
                      ? colors.status.error
                      : colors.brand.primary,
                    borderRadius: radius.full,
                  },
                ]}>
                <Text
                  style={[
                    type.micro,
                    { color: colors.brand.onPrimary, fontWeight: '700' },
                  ]}>
                  {heroIsLive ? '現正開搶中' : '下一場開搶'}
                </Text>
              </View>
              <Text
                style={[
                  type.micro,
                  styles.tabular,
                  {
                    color: heroIsLive
                      ? colors.status.error
                      : colors.brand.onSoft,
                    fontWeight: '600',
                  },
                ]}>
                {heroIsLive
                  ? `已開搶 ${nextHeroItem.rushWindow.elapsedMinutes} 分鐘`
                  : nextHeroItem.nextOcc
                    ? formatDateTimeZh(nextHeroItem.nextOcc)
                    : ''}
              </Text>
            </View>

            <View style={{ gap: 2 }}>
              <Text
                style={[
                  type.headline,
                  {
                    color: heroIsLive
                      ? colors.status.error
                      : colors.brand.onSoft,
                  },
                ]}
                numberOfLines={1}>
                {nextHeroItem.promo.title}
              </Text>
              <Text
                style={[type.caption, { color: colors.text.secondary }]}
                numberOfLines={1}>
                {heroCard
                  ? `${heroCard.bankName} · ${heroCard.cardName}`
                  : '信用卡活動'}
              </Text>
            </View>

            {!heroIsLive && heroCountdown ? (
              <Text
                style={[
                  type.display,
                  styles.tabular,
                  {
                    color: colors.text.primary,
                    fontSize: 30,
                    lineHeight: 36,
                    letterSpacing: 0.5,
                  },
                ]}>
                {heroCountdown.days > 0 ? `${pad2(heroCountdown.days)}天 ` : ''}
                {pad2(heroCountdown.hours)}:{pad2(heroCountdown.minutes)}:
                {pad2(heroCountdown.seconds)}
              </Text>
            ) : (
              <Text
                style={[
                  type.display,
                  { color: colors.status.error, fontSize: 26, lineHeight: 32 },
                ]}>
                立即前往搶登錄
              </Text>
            )}

            <View style={[styles.heroActionsRow, { gap: space.sm }]}>
              {nextHeroItem.promo.registrationUrl ? (
                <Pressable
                  onPress={() =>
                    void openRegistrationUrl(nextHeroItem.promo.registrationUrl)
                  }
                  style={({ pressed }) => [
                    styles.heroActionPrimary,
                    {
                      backgroundColor: heroIsLive
                        ? colors.status.error
                        : colors.brand.primary,
                      borderRadius: radius.full,
                      opacity: pressed ? 0.88 : 1,
                    },
                  ]}>
                  <ExternalLink
                    size={14}
                    color={colors.brand.onPrimary}
                    strokeWidth={strokeWidth}
                  />
                  <Text
                    style={[
                      type.caption,
                      { color: colors.brand.onPrimary, fontWeight: '700' },
                    ]}>
                    立即搶登錄
                  </Text>
                </Pressable>
              ) : null}

              {nextHeroItem.promo.quickCopyText ? (
                <Pressable
                  onPress={() =>
                    handleGuardedQuickCopy(nextHeroItem.promo.quickCopyText!)
                  }
                  style={({ pressed }) => [
                    styles.heroActionSecondary,
                    {
                      backgroundColor: colors.bg.surfaceElevated,
                      borderColor: colors.border.subtle,
                      borderRadius: radius.full,
                      opacity: pressed ? 0.85 : 1,
                    },
                  ]}>
                  {isPro ? (
                    <Copy
                      size={14}
                      color={colors.text.primary}
                      strokeWidth={strokeWidth}
                    />
                  ) : (
                    <Crown
                      size={14}
                      color={colors.brand.primary}
                      strokeWidth={strokeWidth}
                    />
                  )}
                  <Text
                    style={[
                      type.caption,
                      styles.tabular,
                      { color: colors.text.primary, fontWeight: '600' },
                    ]}>
                    複製卡號
                  </Text>
                </Pressable>
              ) : (
                <Pressable
                  onPress={() =>
                    router.push({
                      pathname: '/promo-editor',
                      params: { id: nextHeroItem.promo.id },
                    })
                  }
                  style={({ pressed }) => [
                    styles.heroActionSecondary,
                    {
                      backgroundColor: colors.bg.surfaceElevated,
                      borderColor: colors.border.subtle,
                      borderRadius: radius.full,
                      opacity: pressed ? 0.85 : 1,
                    },
                  ]}>
                  <Text
                    style={[
                      type.caption,
                      { color: colors.text.primary, fontWeight: '600' },
                    ]}>
                    查看詳情
                  </Text>
                </Pressable>
              )}
            </View>
          </View>
        ) : null}

        {!isPro ? (
          <Pressable onPress={() => openPaywall()}>
            <AppCard style={styles.stripRow}>
              <View style={[styles.stripLeft, { gap: space.sm }]}>
                <Sparkles
                  size={iconSize.sm}
                  color={colors.brand.primary}
                  strokeWidth={strokeWidth}
                />
                <Text style={[type.caption, { color: colors.text.primary, fontWeight: '700' }]}>
                  升級卡優惠 Pro
                </Text>
              </View>
              <View style={[styles.stripRight, { gap: space.xs }]}>
                <Text
                  style={[
                    type.micro,
                    styles.tabular,
                    { color: colors.text.secondary },
                  ]}>
                  {cards.length}/{FREE_TIER_LIMITS.maxCards} 卡 · {promos.length}/
                  {FREE_TIER_LIMITS.maxPromos} 活動
                </Text>
                <ChevronRight
                  size={14}
                  color={colors.text.secondary}
                  strokeWidth={strokeWidth}
                />
              </View>
            </AppCard>
          </Pressable>
        ) : null}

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
            <Search
              size={iconSize.sm}
              color={colors.text.secondary}
              strokeWidth={strokeWidth}
            />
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
                <X
                  size={iconSize.sm}
                  color={colors.text.secondary}
                  strokeWidth={strokeWidth}
                />
              </Pressable>
            ) : null}
          </View>
        ) : null}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterScroll}
          contentContainerStyle={{ gap: space.xs, alignItems: 'center' }}>
          {FILTER_TABS.map((tab) => {
            const active = activeFilter === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setActiveFilter(tab.key)}
                style={[
                  styles.filterPill,
                  {
                    backgroundColor: active
                      ? colors.brand.primary
                      : colors.bg.surfaceSubtle,
                    borderColor: active
                      ? colors.brand.primary
                      : colors.border.subtle,
                    borderRadius: radius.full,
                  },
                ]}>
                <Text
                  style={[
                    type.caption,
                    {
                      color: active
                        ? colors.brand.onPrimary
                        : colors.text.secondary,
                      fontWeight: active ? '700' : '500',
                    },
                  ]}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}

          {cards.length > 1 ? (
            <Pressable
              onPress={() => {
                setCardPickerQuery('');
                setCardPickerOpen(true);
              }}
              style={[
                styles.filterPill,
                {
                  backgroundColor: selectedCardObj
                    ? colors.brand.soft
                    : colors.bg.surfaceElevated,
                  borderColor: selectedCardObj
                    ? colors.brand.primary
                    : colors.border.subtle,
                  borderRadius: radius.full,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4,
                },
              ]}>
              <CreditCardIcon
                size={13}
                color={
                  selectedCardObj ? colors.brand.onSoft : colors.brand.primary
                }
                strokeWidth={strokeWidth}
              />
              <Text
                style={[
                  type.caption,
                  {
                    color: selectedCardObj
                      ? colors.brand.onSoft
                      : colors.text.primary,
                    fontWeight: '600',
                  },
                ]}
                numberOfLines={1}>
                {selectedCardObj ? selectedCardObj.cardName : '篩選卡片'}
              </Text>
              <ChevronDown
                size={13}
                color={
                  selectedCardObj ? colors.brand.onSoft : colors.text.secondary
                }
                strokeWidth={strokeWidth}
              />
            </Pressable>
          ) : null}
        </ScrollView>

        {!isHydrated ? (
          <AppSkeletonList count={3} />
        ) : filteredPromos.length === 0 ? (
          <AppEmptyState
            title="目前沒有符合條件的優惠活動"
            description="切換上方篩選條件，或點擊右上角「+ 新增」快速套用熱門信用卡範本。"
            actionLabel="新增搶優惠活動"
            onAction={handlePressAddPromo}
          />
        ) : (
          <View style={styles.timelineWrap}>
            {filteredPromos.map((item, idx) => {
              const { promo, rushWindow, nextOcc, quota, isDone } = item;
              const card = cardMap.get(promo.cardId);
              const cardPalette = card
                ? (CARD_THEMES[card.theme] ?? CARD_THEMES.ocean)
                : CARD_THEMES.ocean;
              const isLast = idx === filteredPromos.length - 1;

              const dateLabel = rushWindow.isLiveNow
                ? '進行中'
                : nextOcc
                  ? `${pad2(nextOcc.getMonth() + 1)}/${pad2(nextOcc.getDate())}`
                  : quota.isExhausted
                    ? '已額滿'
                    : '已暫停';
              const timeLabel = rushWindow.isLiveNow
                ? 'LIVE'
                : nextOcc
                  ? `${pad2(nextOcc.getHours())}:${pad2(nextOcc.getMinutes())}`
                  : '--:--';

              const dotColor = rushWindow.isLiveNow
                ? colors.status.error
                : isDone
                  ? colors.status.success
                  : quota.isExhausted || !promo.enabled
                    ? colors.text.tertiary
                    : colors.brand.primary;

              return (
                <View key={promo.id} style={styles.timelineRow}>

                  <View style={styles.timelineRail}>
                    <Text
                      style={[
                        type.caption,
                        styles.tabular,
                        {
                          color: rushWindow.isLiveNow
                            ? colors.status.error
                            : colors.text.primary,
                          fontWeight: '700',
                        },
                      ]}>
                      {dateLabel}
                    </Text>
                    <Text
                      style={[
                        type.micro,
                        styles.tabular,
                        { color: colors.text.secondary },
                      ]}>
                      {timeLabel}
                    </Text>
                    <View
                      style={[
                        styles.timelineDot,
                        {
                          backgroundColor: dotColor,
                          borderColor: colors.bg.canvas,
                        },
                      ]}
                    />
                    {!isLast ? (
                      <View
                        style={[
                          styles.timelineLine,
                          { backgroundColor: colors.border.subtle },
                        ]}
                      />
                    ) : null}
                  </View>

                  <Pressable
                    onPress={() =>
                      router.push({
                        pathname: '/promo-editor',
                        params: { id: promo.id },
                      })
                    }
                    style={({ pressed }) => [
                      styles.timelineCard,
                      {
                        backgroundColor: colors.bg.surfaceElevated,
                        borderColor: rushWindow.isLiveNow
                          ? colors.status.error
                          : colors.border.subtle,
                        borderRadius: radius.lg,
                        opacity: pressed ? 0.92 : !promo.enabled ? 0.65 : 1,
                      },
                    ]}>

                    <View style={styles.timelineCardTop}>
                      <View
                        style={[
                          styles.cardChip,
                          {
                            backgroundColor: cardPalette.primaryBg,
                            borderColor: cardPalette.border,
                            borderRadius: radius.full,
                          },
                        ]}>
                        <Text
                          style={[
                            type.micro,
                            { color: cardPalette.textColor, fontWeight: '700' },
                          ]}
                          numberOfLines={1}>
                          {card ? card.cardName : '未指定卡片'}
                        </Text>
                      </View>

                      {quota.isLimited ? (
                        <View
                          style={[
                            styles.quotaBadge,
                            {
                              backgroundColor: quota.isExhausted
                                ? colors.status.warningSoft
                                : colors.bg.surfaceSubtle,
                              borderRadius: radius.full,
                            },
                          ]}>
                          <Text
                            style={[
                              type.micro,
                              styles.tabular,
                              {
                                color: quota.isExhausted
                                  ? colors.status.warning
                                  : colors.text.secondary,
                                fontWeight: '600',
                              },
                            ]}>
                            {quota.used}/{quota.max} 次
                          </Text>
                        </View>
                      ) : null}
                    </View>

                    <View style={{ gap: 2 }}>
                      <Text
                        style={[
                          type.headline,
                          { color: colors.text.primary, fontSize: 15 },
                        ]}
                        numberOfLines={1}>
                        {promo.title}
                      </Text>
                      {promo.rewardSummary ? (
                        <Text
                          style={[type.caption, { color: colors.text.secondary }]}
                          numberOfLines={1}>
                          {promo.rewardSummary}
                        </Text>
                      ) : null}
                    </View>

                    <View style={styles.timelineCardFooter}>
                      <View style={styles.timelineFooterLeft}>
                        {promo.registrationUrl ? (
                          <Pressable
                            onPress={() =>
                              void openRegistrationUrl(promo.registrationUrl)
                            }
                            style={[
                              styles.miniActionBtn,
                              {
                                backgroundColor: colors.brand.soft,
                                borderRadius: radius.full,
                              },
                            ]}>
                            <ExternalLink
                              size={12}
                              color={colors.brand.onSoft}
                              strokeWidth={strokeWidth}
                            />
                            <Text
                              style={[
                                type.micro,
                                {
                                  color: colors.brand.onSoft,
                                  fontWeight: '700',
                                },
                              ]}>
                              搶登錄
                            </Text>
                          </Pressable>
                        ) : null}

                        {promo.quickCopyText ? (
                          <Pressable
                            onPress={() =>
                              handleGuardedQuickCopy(promo.quickCopyText!)
                            }
                            style={[
                              styles.miniActionBtn,
                              {
                                backgroundColor: colors.bg.surfaceSubtle,
                                borderRadius: radius.full,
                              },
                            ]}>
                            <Copy
                              size={12}
                              color={colors.text.secondary}
                              strokeWidth={strokeWidth}
                            />
                            <Text
                              style={[
                                type.micro,
                                { color: colors.text.secondary, fontWeight: '600' },
                              ]}>
                              複製
                            </Text>
                          </Pressable>
                        ) : null}
                      </View>

                      <Pressable
                        onPress={() => {
                          const activeWindow = getActiveRushWindow(promo, now);
                          toggleCurrentPeriodRegistration(
                            promo.id,
                            activeWindow?.startedAt ?? now
                          );
                        }}
                        style={[
                          styles.doneToggleBtn,
                          {
                            backgroundColor: isDone
                              ? colors.status.successSoft
                              : colors.bg.surfaceSubtle,
                            borderColor: isDone
                              ? colors.status.success
                              : colors.border.subtle,
                            borderRadius: radius.full,
                          },
                        ]}>
                        <Check
                          size={12}
                          color={
                            isDone ? colors.status.success : colors.text.secondary
                          }
                          strokeWidth={2.4}
                        />
                        <Text
                          style={[
                            type.micro,
                            {
                              color: isDone
                                ? colors.status.success
                                : colors.text.secondary,
                              fontWeight: '700',
                            },
                          ]}>
                          {isDone ? '已搶到' : '標記已搶'}
                        </Text>
                      </Pressable>
                    </View>
                  </Pressable>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      <DismissibleBottomSheet
        visible={cardPickerOpen}
        onClose={() => setCardPickerOpen(false)}
        avoidKeyboard
        header={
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
        }>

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
                placeholder="搜尋銀行、卡名或末四碼..."
                placeholderTextColor={colors.text.tertiary}
                style={[
                  {
                    fontSize: type.body.fontSize,
                    fontWeight: type.body.fontWeight,
                  },
                  styles.searchInput,
                  { color: colors.text.primary },
                ]}
              />
            </View>

            <ScrollView
              style={styles.sheetList}
              contentContainerStyle={{ gap: space.xs, paddingBottom: space.sm }}>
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
                      <Text
                        style={[type.micro, { color: colors.text.secondary }]}>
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
                    {
                      color: colors.text.tertiary,
                      textAlign: 'center',
                      paddingVertical: space.lg,
                    },
                  ]}>
                  找不到符合「{cardPickerQuery}」的信用卡
                </Text>
              ) : null}
            </ScrollView>
      </DismissibleBottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scrollContent: {},
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconActionBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addHeaderPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  heroCard: {
    borderWidth: 1,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  heroStatusPill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  heroActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  heroActionPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  heroActionSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
  },
  stripRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  stripLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stripRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    height: 44,
  },
  searchInput: {
    flex: 1,
    height: 44,
  },
  filterScroll: {
    flexGrow: 0,
    flexShrink: 0,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  timelineWrap: {
    gap: 0,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 10,
  },
  timelineRail: {
    width: 56,
    alignItems: 'center',
    paddingTop: 4,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    marginTop: 6,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    marginTop: 4,
    marginBottom: 4,
  },
  timelineCard: {
    flex: 1,
    borderWidth: 1,
    padding: 12,
    gap: 8,
    marginBottom: 12,
  },
  timelineCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardChip: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderWidth: 1,
    maxWidth: '72%',
  },
  quotaBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  timelineCardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 2,
  },
  timelineFooterLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  miniActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  doneToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheetBackdrop: {
    flex: 1,
  },
  sheetContainer: {
    maxHeight: '78%',
  },
  sheetHandle: {
    width: 38,
    height: 4,
    alignSelf: 'center',
    marginBottom: 4,
  },
  sheetList: {
    maxHeight: 360,
    flexGrow: 0,
  },
  sheetCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
});
