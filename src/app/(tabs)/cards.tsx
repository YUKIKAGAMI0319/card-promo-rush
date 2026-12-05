import { router, useFocusEffect } from 'expo-router';
import { Crown, Plus, Search } from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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

export default function CardsWalletScreen() {
  const insets = useSafeAreaInsets();
  const { colors, radius, space, type, iconSize, strokeWidth } = useDesignSystem();

  const {
    cards,
    promos,
    isPro,
    isHydrated,
    togglePromoEnabled,
    toggleCurrentPeriodRegistration,
    openRegistrationUrl,
    copyQuickText,
  } = usePromoStore();

  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());
  const currentYear = now.getFullYear();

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
        {/* Header */}
        <View style={styles.topHeader}>
          <View style={{ gap: 2 }}>
            <Text style={[type.title, { color: colors.text.primary }]}>
              我的信用卡夾
            </Text>
            <Text style={[type.caption, { color: colors.text.secondary }]}>
              {isPro
                ? 'Pro 專業版 · 無限張數管理'
                : `免費額度 ${cards.length}/${FREE_TIER_LIMITS.maxCards} 張 · 點擊卡片展開專屬活動`}
            </Text>
          </View>
        </View>

        {cards.length > 0 ? (
          <AppButton
            variant="secondary"
            label="手動搜尋目前已登錄卡片的登錄活動"
            onPress={() => router.push('/card-promo-sync')}
            icon={
              <Search
                size={iconSize.sm}
                color={colors.brand.onSoft}
                strokeWidth={strokeWidth}
              />
            }
          />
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
        ) : (
          <View style={{ gap: space.md }}>
            {cards.map((card) => {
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
                        <Text style={[type.headline, { color: colors.text.primary }]}>
                          「{card.cardName}」的活動 ({visiblePromos.length})
                        </Text>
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
      </ScrollView>

      {/* Floating Lavender Add Card FAB */}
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
});
