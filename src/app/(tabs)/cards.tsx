import { router, useFocusEffect } from 'expo-router';
import { ChevronRight, Crown, Minus, Plus, Search, Trash2, X } from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { AppButton } from '@/components/app-button';
import { AppCard } from '@/components/app-card';
import { AppEmptyState, AppSkeletonList } from '@/components/app-state-view';
import { CreditCardVisual } from '@/components/credit-card-visual';
import { PromoCard } from '@/components/promo-card';
import { useDesignSystem } from '@/constants/design-system';
import { usePromoStore } from '@/store/promo-store';
import { getActiveRushWindow, getQuotaStatus } from '@/utils/promo-engine';
import {
  canAddAnotherCard,
  canAddAnotherPromo,
  FREE_TIER_LIMITS,
} from '@/utils/subscription';

type CardsSegmentKey = 'wallet' | 'quota';

function QuotaRing({
  used,
  max,
  isExhausted,
  trackColor,
  progressColor,
  textColor,
}: {
  used: number;
  max: number;
  isExhausted: boolean;
  trackColor: string;
  progressColor: string;
  textColor: string;
}) {
  const size = 60;
  const strokeWidth = 6;
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const ratio = max > 0 ? Math.min(1, Math.max(0, used / max)) : 0;
  const dashOffset = circumference * (1 - ratio);

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={trackColor}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={progressColor}
          strokeWidth={strokeWidth}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          fill="none"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text
            style={{
              fontSize: 13,
              fontWeight: '700',
              fontVariant: ['tabular-nums'],
              color: isExhausted ? progressColor : textColor,
            }}>
            {used}/{max}
          </Text>
        </View>
      </View>
    </View>
  );
}

export default function CardsWalletScreen() {
  const insets = useSafeAreaInsets();
  const { colors, radius, space, type, iconSize, strokeWidth } = useDesignSystem();

  const {
    cards,
    promos,
    isPro,
    isHydrated,
    deleteCard,
    adjustManualYearlyQuota,
    togglePromoEnabled,
    toggleCurrentPeriodRegistration,
    openRegistrationUrl,
    copyQuickText,
  } = usePromoStore();

  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [activeSegment, setActiveSegment] = useState<CardsSegmentKey>('wallet');
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [cardQuery, setCardQuery] = useState('');
  const [now, setNow] = useState(() => new Date());
  const currentYear = now.getFullYear();

  const filteredCards = useMemo(() => {
    const q = cardQuery.trim().toLowerCase();
    if (!q) return cards;
    return cards.filter((c) => {
      const haystack = `${c.bankName} ${c.cardName} ${c.lastFour ?? ''} ${c.network ?? ''} ${c.note ?? ''}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [cards, cardQuery]);

  useFocusEffect(
    useCallback(() => {
      scrollViewRef.current?.scrollTo({ y: 0, animated: false });
    }, [])
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 15_000);
    return () => clearInterval(timer);
  }, []);

  const handlePressAddCard = () => {
    if (!canAddAnotherCard(cards, isPro)) {
      router.push({
        pathname: '/paywall',
        params: {
          reason: `免費版最多可登錄 ${FREE_TIER_LIMITS.maxCards} 張信用卡，升級 Pro 即可無限新增所有卡片與發卡組織！`,
        },
      });
      return;
    }
    router.push('/bank-catalog');
  };

  const handlePressAddPromoForCard = (targetCardId: string) => {
    if (!canAddAnotherPromo(promos, isPro)) {
      router.push({
        pathname: '/paywall',
        params: {
          reason: `免費版最多可建立 ${FREE_TIER_LIMITS.maxPromos} 個搶優惠排程，升級 Pro 即可解鎖無限活動！`,
        },
      });
      return;
    }
    router.push({
      pathname: '/promo-editor',
      params: { cardId: targetCardId },
    });
  };

  const handleDeleteCard = (targetCardId: string, cardName: string, promoCount: number) => {
    const message =
      promoCount > 0
        ? `確定要刪除「${cardName}」嗎？綁定在此卡下的 ${promoCount} 筆搶登錄活動也會一併移除。`
        : `確定要從卡片夾刪除「${cardName}」嗎？`;
    if (Platform.OS === 'web') {
      if (window.confirm(message)) {
        deleteCard(targetCardId);
        setSelectedCardId((prev) => (prev === targetCardId ? null : prev));
      }
      return;
    }
    Alert.alert('刪除信用卡', message, [
      { text: '取消', style: 'cancel' },
      {
        text: '確定刪除',
        style: 'destructive',
        onPress: () => {
          deleteCard(targetCardId);
          setSelectedCardId((prev) => (prev === targetCardId ? null : prev));
        },
      },
    ]);
  };

  const cardStats = useMemo(() => {
    const map = new Map<string, { promoCount: number; exhaustedCount: number }>();
    for (const c of cards) {
      const cardPromos = promos.filter((p) => p.cardId === c.id);
      const exhaustedCount = cardPromos.filter(
        (p) => getQuotaStatus(p, currentYear).isExhausted
      ).length;
      map.set(c.id, { promoCount: cardPromos.length, exhaustedCount });
    }
    return map;
  }, [cards, promos, currentYear]);

  const effectiveSelectedCardId =
    selectedCardId && cards.some((c) => c.id === selectedCardId) ? selectedCardId : null;

  const activeCard = useMemo(
    () => cards.find((c) => c.id === effectiveSelectedCardId) ?? null,
    [cards, effectiveSelectedCardId]
  );

  const visiblePromos = useMemo(() => {
    if (!effectiveSelectedCardId) return [];
    return promos.filter((p) => p.cardId === effectiveSelectedCardId);
  }, [promos, effectiveSelectedCardId]);

  const cardMap = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards]);

  const limitedPromos = useMemo(
    () =>
      promos.filter(
        (p) => p.quotaType !== 'unlimited' && (p.maxQuota ?? 0) > 0
      ),
    [promos]
  );

  const atFreeCardCap = !canAddAnotherCard(cards, isPro);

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

        <View style={styles.topHeader}>
          <View style={{ gap: 2 }}>
            <Text style={[type.title, { color: colors.text.primary }]}>
              我的信用卡夾
            </Text>
            <Text style={[type.caption, { color: colors.text.secondary }]}>
              {activeSegment === 'quota'
                ? `${currentYear} 年度單卡上限與額度追蹤`
                : isPro
                  ? 'Pro 專業版 · 無限張數管理'
                  : `免費額度 ${cards.length}/${FREE_TIER_LIMITS.maxCards} 張 · 點擊卡片展開專屬活動`}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.segmentTrack,
            {
              backgroundColor: colors.bg.surfaceSubtle,
              borderColor: colors.border.subtle,
              borderRadius: radius.full,
            },
          ]}>
          {(
            [
              { key: 'wallet', label: `我的卡片 (${cards.length})` },
              { key: 'quota', label: `年度額度 (${limitedPromos.length})` },
            ] as const
          ).map((seg) => {
            const active = activeSegment === seg.key;
            return (
              <Pressable
                key={seg.key}
                onPress={() => setActiveSegment(seg.key)}
                style={[
                  styles.segmentBtn,
                  {
                    backgroundColor: active
                      ? colors.bg.surfaceElevated
                      : 'transparent',
                    borderRadius: radius.full,
                  },
                ]}>
                <Text
                  style={[
                    type.caption,
                    {
                      color: active ? colors.text.primary : colors.text.secondary,
                      fontWeight: active ? '700' : '500',
                    },
                  ]}>
                  {seg.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {activeSegment === 'quota' ? (
          <View style={{ gap: space.sm }}>
            {limitedPromos.length === 0 ? (
              <AppCard style={{ gap: space.xs, alignItems: 'center', paddingVertical: space.lg }}>
                <Text style={[type.headline, { color: colors.text.primary }]}>
                  尚無設定年度或活動上限
                </Text>
                <Text
                  style={[
                    type.caption,
                    { color: colors.text.secondary, textAlign: 'center' },
                  ]}>
                  在編輯活動時開啟「單卡每年／活動總次數上限」，額滿後系統會自動靜音該年度剩餘鬧鐘。
                </Text>
              </AppCard>
            ) : (
              limitedPromos.map((promo) => {
                const quota = getQuotaStatus(promo, currentYear);
                const card = cardMap.get(promo.cardId);
                return (
                  <AppCard
                    key={promo.id}
                    style={[
                      styles.quotaRingCard,
                      {
                        borderColor: quota.isExhausted
                          ? colors.status.warning
                          : colors.border.subtle,
                        gap: space.md,
                      },
                    ]}>
                    <Pressable
                      onPress={() =>
                        router.push({
                          pathname: '/promo-editor',
                          params: { id: promo.id },
                        })
                      }
                      style={({ pressed }) => [
                        {
                          flex: 1,
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: space.md,
                          opacity: pressed ? 0.78 : 1,
                        },
                      ]}>
                      <QuotaRing
                        used={quota.used}
                        max={quota.max ?? 0}
                        isExhausted={quota.isExhausted}
                        trackColor={colors.bg.surfaceSubtle}
                        progressColor={
                          quota.isExhausted
                            ? colors.status.warning
                            : colors.brand.primary
                        }
                        textColor={colors.text.primary}
                      />
                      <View style={{ flex: 1, gap: 4 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                          <Text
                            style={[
                              type.headline,
                              { color: colors.text.primary, fontSize: 15, flex: 1 },
                            ]}
                            numberOfLines={1}>
                            {promo.title}
                          </Text>
                          <ChevronRight
                            size={14}
                            color={colors.text.tertiary}
                            strokeWidth={strokeWidth}
                          />
                        </View>
                        <Text
                          style={[type.caption, { color: colors.text.secondary }]}
                          numberOfLines={1}>
                          {card ? `${card.bankName} · ${card.cardName}` : '未指定卡片'}
                        </Text>
                        {quota.isExhausted ? (
                          <View
                            style={[
                              styles.exhaustedPill,
                              {
                                backgroundColor: colors.status.warningSoft,
                                borderRadius: radius.full,
                                alignSelf: 'flex-start',
                              },
                            ]}>
                            <Text
                              style={[
                                type.micro,
                                { color: colors.status.warning, fontWeight: '700' },
                              ]}>
                              {promo.quotaType === 'yearly'
                                ? '本年度額度已滿（自動靜音）'
                                : '活動總額度已滿'}
                            </Text>
                          </View>
                        ) : (
                          <Text
                            style={[
                              type.micro,
                              styles.tabular,
                              { color: colors.status.success, fontWeight: '600' },
                            ]}>
                            剩餘 {quota.remaining} 次 ·{' '}
                            {promo.quotaType === 'yearly'
                              ? `${currentYear} 年度`
                              : '活動總額'}
                          </Text>
                        )}
                      </View>
                    </Pressable>

                    <View style={{ alignItems: 'center', gap: 6 }}>
                      <Pressable
                        onPress={() => adjustManualYearlyQuota(promo.id, currentYear, 1)}
                        hitSlop={6}
                        style={({ pressed }) => [
                          styles.stepperBtn,
                          {
                            backgroundColor: colors.brand.soft,
                            borderRadius: radius.full,
                            opacity: pressed ? 0.75 : 1,
                          },
                        ]}>
                        <Plus
                          size={15}
                          color={colors.brand.onSoft}
                          strokeWidth={2.2}
                        />
                      </Pressable>
                      <Pressable
                        onPress={() => adjustManualYearlyQuota(promo.id, currentYear, -1)}
                        hitSlop={6}
                        disabled={quota.used <= 0}
                        style={({ pressed }) => [
                          styles.stepperBtn,
                          {
                            backgroundColor: colors.bg.surfaceSubtle,
                            borderRadius: radius.full,
                            opacity: quota.used <= 0 ? 0.35 : pressed ? 0.75 : 1,
                          },
                        ]}>
                        <Minus
                          size={15}
                          color={colors.text.secondary}
                          strokeWidth={2.2}
                        />
                      </Pressable>
                    </View>
                  </AppCard>
                );
              })
            )}
          </View>
        ) : (
          <>
            {cards.length > 0 ? (
              <View
                style={[
                  styles.cardSearchBar,
                  {
                    backgroundColor: colors.bg.surfaceSubtle,
                    borderColor: colors.border.subtle,
                    borderRadius: radius.full,
                  },
                ]}>
                <Search
                  size={iconSize.sm}
                  color={colors.text.tertiary}
                  strokeWidth={strokeWidth}
                />
                <TextInput
                  value={cardQuery}
                  onChangeText={setCardQuery}
                  placeholder="搜尋銀行、卡名或末四碼（如 CUBE、Unicard）"
                  placeholderTextColor={colors.text.tertiary}
                  style={[
                    type.body,
                    { color: colors.text.primary, flex: 1, paddingVertical: 0 },
                  ]}
                  returnKeyType="search"
                />
                {cardQuery.length > 0 ? (
                  <Pressable onPress={() => setCardQuery('')} hitSlop={8}>
                    <X
                      size={16}
                      color={colors.text.tertiary}
                      strokeWidth={strokeWidth}
                    />
                  </Pressable>
                ) : null}
              </View>
            ) : null}

        {!isHydrated ? (
          <AppSkeletonList count={3} />
        ) : cards.length === 0 ? (
          <AppEmptyState
            title="尚未新增任何信用卡"
            description="點擊右下角「新增卡片」，即可開始為每張卡綁定專屬搶優惠鬧鐘與年度登錄上限。"
            actionLabel="新增第一張信用卡"
            onAction={handlePressAddCard}
          />
        ) : filteredCards.length === 0 ? (
          <AppCard style={{ gap: space.xs, alignItems: 'center', paddingVertical: space.lg }}>
            <Text style={[type.headline, { color: colors.text.primary }]}>
              找不到符合「{cardQuery.trim()}」的信用卡
            </Text>
            <Text style={[type.caption, { color: colors.text.secondary }]}>
              試試其他銀行名稱、卡名關鍵字或末四碼
            </Text>
          </AppCard>
        ) : (
          <View style={{ gap: space.md }}>
            {cardQuery.trim().length > 0 ? (
              <Text style={[type.caption, { color: colors.text.secondary }]}>
                符合「{cardQuery.trim()}」共 {filteredCards.length} 張卡片
              </Text>
            ) : null}
            {filteredCards.map((card) => {
              const stat = cardStats.get(card.id) ?? { promoCount: 0, exhaustedCount: 0 };
              const isSelected = selectedCardId === card.id;
              return (
                <View key={card.id} style={{ gap: space.sm }}>
                  <CreditCardVisual
                    card={card}
                    promoCount={stat.promoCount}
                    exhaustedCount={stat.exhaustedCount}
                    selected={isSelected}
                    onPress={() =>
                      setSelectedCardId((prev) => (prev === card.id ? null : card.id))
                    }
                    onEditPress={() =>
                      router.push({ pathname: '/card-editor', params: { id: card.id } })
                    }
                  />

                  {isSelected && (
                    <View style={{ gap: space.sm, paddingTop: space.xs }}>
                      <View style={styles.selectedPanelHeader}>
                        <Text
                          style={[type.headline, { color: colors.text.primary, flex: 1 }]}
                          numberOfLines={1}>
                          「{card.cardName}」的活動 ({visiblePromos.length})
                        </Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xs }}>
                          <Pressable
                            onPress={() => handlePressAddPromoForCard(card.id)}
                            style={[
                              styles.inlineAddBtn,
                              {
                                backgroundColor: colors.brand.soft,
                                borderRadius: radius.full,
                                gap: space.xs,
                              },
                            ]}>
                            <Plus
                              size={14}
                              color={colors.brand.onSoft}
                              strokeWidth={strokeWidth}
                            />
                            <Text
                              style={[
                                type.caption,
                                { color: colors.brand.onSoft, fontWeight: '600' },
                              ]}>
                              新增優惠
                            </Text>
                          </Pressable>
                          <Pressable
                            onPress={() =>
                              handleDeleteCard(card.id, card.cardName, stat.promoCount)
                            }
                            hitSlop={6}
                            accessibilityLabel={`刪除 ${card.cardName}`}
                            style={[
                              styles.inlineAddBtn,
                              {
                                backgroundColor: colors.status.errorSoft,
                                borderRadius: radius.full,
                                gap: 4,
                              },
                            ]}>
                            <Trash2
                              size={14}
                              color={colors.status.error}
                              strokeWidth={strokeWidth}
                            />
                            <Text
                              style={[
                                type.caption,
                                { color: colors.status.error, fontWeight: '600' },
                              ]}>
                              刪卡
                            </Text>
                          </Pressable>
                        </View>
                      </View>

                      {visiblePromos.length === 0 ? (
                        <AppCard variant="subtle" style={{ alignItems: 'center' }}>
                          <Text style={[type.caption, { color: colors.text.secondary }]}>
                            這張卡還沒有設定搶優惠活動，點右上角即可新增。
                          </Text>
                        </AppCard>
                      ) : (
                        visiblePromos.map((promo) => (
                          <PromoCard
                            key={promo.id}
                            promo={promo}
                            card={activeCard ?? card}
                            now={now}
                            isPro={isPro}
                            onPressEdit={() =>
                              router.push({
                                pathname: '/promo-editor',
                                params: { id: promo.id },
                              })
                            }
                            onToggleEnabled={() => togglePromoEnabled(promo.id)}
                            onToggleRegistered={() => {
                              const activeWindow = getActiveRushWindow(promo, now);
                              toggleCurrentPeriodRegistration(
                                promo.id,
                                activeWindow?.startedAt ?? now
                              );
                            }}
                            onOpenUrl={() => void openRegistrationUrl(promo.registrationUrl)}
                            onCopyQuickText={
                              promo.quickCopyText
                                ? () => {
                                    if (!isPro) {
                                      router.push({
                                        pathname: '/paywall',
                                        params: {
                                          reason:
                                            '「一鍵複製末四碼 / 悠遊卡號」為 Pro 搶登錄加速工具，升級 Pro 即可秒複製！',
                                        },
                                      });
                                      return;
                                    }
                                    void copyQuickText(
                                      promo.quickCopyText!,
                                      '快速備註/末四碼'
                                    );
                                  }
                                : undefined
                            }
                          />
                        ))
                      )}
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )}
          </>
        )}
      </ScrollView>

      {activeSegment === 'wallet' ? (
        <View
          pointerEvents="box-none"
          style={[
            styles.fabWrap,
            {
              bottom: space.md,
              right: space.md,
            },
          ]}>
          <AppButton
            variant="fab"
            label={atFreeCardCap ? '解鎖更多卡' : '新增卡片'}
            onPress={handlePressAddCard}
            icon={
              atFreeCardCap ? (
                <Crown
                  size={iconSize.md}
                  color={colors.brand.onSoft}
                  strokeWidth={strokeWidth}
                />
              ) : (
                <Plus
                  size={iconSize.md}
                  color={colors.brand.onSoft}
                  strokeWidth={strokeWidth}
                />
              )
            }
          />
        </View>
      ) : null}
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
  cardSearchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  selectedPanelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  inlineAddBtn: {
    minHeight: 36,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabWrap: {
    position: 'absolute',
  },
  segmentTrack: {
    flexDirection: 'row',
    padding: 4,
    borderWidth: 1,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    minHeight: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quotaRingCard: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  exhaustedPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  stepperBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
