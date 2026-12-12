import * as Clipboard from 'expo-clipboard';
import { router, useFocusEffect } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Info,
  Plus,
  Search,
  ShieldCheck,
  ThumbsUp,
  X,
} from 'lucide-react-native';
import React, {
  type ComponentRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/app-button';
import { AppCard } from '@/components/app-card';
import { CreditCardVisual } from '@/components/credit-card-visual';
import { DismissibleBottomSheet } from '@/components/dismissible-bottom-sheet';
import { useDesignSystem } from '@/constants/design-system';
import recommendedCardsJson from '@/data/recommended-cards.json';
import { usePromoStore } from '@/store/promo-store';
import { kvStorage } from '@/utils/kv-storage';
import {
  fetchRemoteRecommendedCardsAsync,
  getFullScenarioCardPool,
  getRankedCardsBySegment,
  isRecommendedCardOwned,
  matchCardsByScenarios,
  parseRecommendedCardsCatalog,
  type RankingSegment,
  type RecommendedCardItem,
  type RecommendedCardsCatalog,
  resolveCardApplyLinks,
  SPENDING_SCENARIOS,
} from '@/utils/recommended-cards';
import {
  computeMatchedScenarioRate,
  getMatchedMerchantsSummary,
} from '@/utils/scenario-merchants';
import { CARD_THEMES } from '@/utils/seed-data';
import { canAddAnotherCard, FREE_TIER_LIMITS } from '@/utils/subscription';

const BUNDLED_RECOMMENDED_CATALOG: RecommendedCardsCatalog =
  recommendedCardsJson as RecommendedCardsCatalog;

const RECOMMENDED_CACHE_KEY = 'cpr_v1_recommended_cards_catalog';

function loadCachedCatalog(): RecommendedCardsCatalog {
  try {
    const raw = kvStorage.getItem(RECOMMENDED_CACHE_KEY);
    if (!raw) return BUNDLED_RECOMMENDED_CATALOG;
    const parsed = parseRecommendedCardsCatalog(JSON.parse(raw));
    if (!parsed) return BUNDLED_RECOMMENDED_CATALOG;
    return parsed.updatedAt >= BUNDLED_RECOMMENDED_CATALOG.updatedAt
      ? parsed
      : BUNDLED_RECOMMENDED_CATALOG;
  } catch {
    return BUNDLED_RECOMMENDED_CATALOG;
  }
}

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const { colors, radius, space, type, iconSize, strokeWidth } =
    useDesignSystem();
  const { cards, isPro, addCard, showToast } = usePromoStore();

  const [catalog, setCatalog] = useState<RecommendedCardsCatalog>(loadCachedCatalog);
  const [rankingSegment, setRankingSegment] = useState<RankingSegment>('domestic');
  const [selectedCard, setSelectedCard] = useState<RecommendedCardItem | null>(null);
  const [matcherOpen, setMatcherOpen] = useState(false);
  const [returnToMatcher, setReturnToMatcher] = useState(false);
  const [selectedScenarios, setSelectedScenarios] = useState<string[]>([
    '一般消費',
    'LINE Pay',
  ]);

  const openCardFromMain = (card: RecommendedCardItem) => {
    setReturnToMatcher(false);
    setSelectedCard(card);
  };

  const openCardFromMatcher = (card: RecommendedCardItem) => {
    setReturnToMatcher(true);
    setMatcherOpen(false);
    setSelectedCard(card);
  };

  const closeCardDetail = () => {
    setSelectedCard(null);
    if (returnToMatcher) {
      setReturnToMatcher(false);
      setMatcherOpen(true);
    }
  };

  useFocusEffect(
    useCallback(() => {
      scrollRef.current?.scrollTo({ y: 0, animated: false });
    }, [])
  );

  useEffect(() => {
    let active = true;
    fetchRemoteRecommendedCardsAsync().then((remote) => {
      if (!active || !remote) return;
      if (remote.updatedAt >= BUNDLED_RECOMMENDED_CATALOG.updatedAt) {
        setCatalog(remote);
        kvStorage.setItem(RECOMMENDED_CACHE_KEY, JSON.stringify(remote));
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const toggleScenario = (scenario: string) => {
    setSelectedScenarios((prev) =>
      prev.includes(scenario)
        ? prev.filter((s) => s !== scenario)
        : [...prev, scenario]
    );
  };

  const fullScenarioPool = useMemo(
    () => getFullScenarioCardPool(catalog.cards),
    [catalog.cards]
  );

  const scenarioMatchResult = useMemo(
    () =>
      matchCardsByScenarios(
        fullScenarioPool,
        selectedScenarios,
        cards,
        computeMatchedScenarioRate
      ),
    [fullScenarioPool, selectedScenarios, cards]
  );

  const rankedCards = useMemo(
    () => getRankedCardsBySegment(catalog.cards, rankingSegment),
    [catalog.cards, rankingSegment]
  );

  const openUrlAsync = async (url: string) => {
    if (Platform.OS === 'web') {
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }
    await WebBrowser.openBrowserAsync(url);
  };

  const handleCopyCode = async (code: string) => {
    await Clipboard.setStringAsync(code);
    showToast(`已複製推薦碼：${code}`, 'success');
  };

  const handleAddToWallet = (rec: RecommendedCardItem) => {
    if (isRecommendedCardOwned(rec, cards)) {
      showToast(`「${rec.cardName}」已在你的信用卡列表中`, 'info');
      return;
    }
    if (!canAddAnotherCard(cards, isPro)) {
      setSelectedCard(null);
      router.push({
        pathname: '/paywall',
        params: {
          reason: `免費版最多可管理 ${FREE_TIER_LIMITS.maxCards} 張信用卡，升級 Pro 即可無限新增！`,
        },
      });
      return;
    }
    addCard({
      bankName: rec.bankName,
      cardName: rec.cardName,
      network: rec.network,
      theme: rec.theme,
      note: rec.highlights[0],
    });
    closeCardDetail();
  };

  const selectedApplyLinks = selectedCard
    ? resolveCardApplyLinks(selectedCard)
    : null;
  const selectedIsOwned = selectedCard
    ? isRecommendedCardOwned(selectedCard, cards)
    : false;

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg.canvas }]}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + space.md,
            paddingHorizontal: space.md,
            paddingBottom: insets.bottom + 104,
            gap: space.md,
          },
        ]}>

        <View style={styles.headerRow}>
          <View style={{ gap: 2 }}>
            <Text style={[type.display, { color: colors.text.primary }]}>
              找好卡
            </Text>
            <Text style={[type.caption, { color: colors.text.secondary }]}>
              精選高回饋與搶登錄主力卡 · 更新 {catalog.updatedAt.replace(/-/g, '/')}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={() => setMatcherOpen(true)}
          style={({ pressed }) => [
            styles.matcherBanner,
            {
              backgroundColor: colors.brand.soft,
              borderColor: colors.border.subtle,
              borderRadius: radius.xl,
              padding: space.md,
              gap: space.sm,
              opacity: pressed ? 0.9 : 1,
            },
          ]}>
          <View
            style={[
              styles.matcherIconWrap,
              {
                backgroundColor: colors.brand.primary,
                borderRadius: radius.full,
              },
            ]}>
            <Search
              size={iconSize.md}
              color={colors.brand.onPrimary}
              strokeWidth={strokeWidth}
            />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[type.headline, { color: colors.brand.onSoft }]}>
              消費場景快速配卡
            </Text>
            <Text style={[type.caption, { color: colors.text.secondary }]}>
              點選常刷通路，找出最高回饋的卡
            </Text>
          </View>
          <ChevronRight
            size={iconSize.sm}
            color={colors.brand.primary}
            strokeWidth={strokeWidth}
          />
        </Pressable>

        <View style={{ gap: space.sm }}>
          <View style={{ gap: 2 }}>
            <Text style={[type.title, { color: colors.text.primary }]}>
              熱門辦卡排行
            </Text>
            <Text style={[type.caption, { color: colors.text.secondary }]}>
              點選卡片可查看亮點、小編心得、加入錢包或前往辦卡
            </Text>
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
                { key: 'domestic', label: '國內消費' },
                { key: 'overseas', label: '國外消費' },
              ] as const
            ).map((seg) => {
              const active = rankingSegment === seg.key;
              return (
                <Pressable
                  key={seg.key}
                  onPress={() => setRankingSegment(seg.key)}
                  style={[
                    styles.segmentBtn,
                    {
                      backgroundColor: active
                        ? colors.bg.surfaceElevated
                        : 'transparent',
                      borderRadius: radius.full,
                      borderWidth: active ? 1 : 0,
                      borderColor: active ? colors.border.subtle : 'transparent',
                    },
                  ]}>
                  <Text
                    style={[
                      type.caption,
                      {
                        color: active
                          ? colors.brand.primary
                          : colors.text.secondary,
                        fontWeight: active ? '700' : '500',
                      },
                    ]}>
                    {seg.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.tileGrid}>
            {rankedCards.map((item, idx) => {
              const palette = CARD_THEMES[item.theme] ?? CARD_THEMES.ocean;
              const owned = isRecommendedCardOwned(item, cards);
              const displayRank = idx + 1;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => openCardFromMain(item)}
                  style={({ pressed }) => [
                    styles.cardTile,
                    {
                      backgroundColor: colors.bg.surfaceElevated,
                      borderColor: colors.border.subtle,
                      borderRadius: radius.lg,
                      opacity: pressed ? 0.92 : 1,
                    },
                  ]}>

                  <View
                    style={[
                      styles.tileHeader,
                      {
                        backgroundColor: palette.primaryBg,
                        borderBottomColor: palette.border,
                      },
                    ]}>
                    <View
                      style={[
                        styles.tileHeaderOrb,
                        { backgroundColor: palette.secondaryBg },
                      ]}
                    />
                    <View style={styles.tileHeaderTop}>
                      <View
                        style={[
                          styles.tileRankPill,
                          {
                            backgroundColor: palette.badgeBg,
                            borderRadius: radius.full,
                          },
                        ]}>
                        <Text
                          style={[
                            styles.tileRankText,
                            { color: palette.textColor },
                          ]}>
                          #{displayRank}
                        </Text>
                      </View>
                      <Text
                        style={[
                          styles.tileNetworkText,
                          { color: palette.textColor },
                        ]}>
                        {item.network}
                      </Text>
                    </View>
                    <Text
                      style={[
                        type.micro,
                        { color: palette.subTextColor, fontWeight: '600' },
                      ]}
                      numberOfLines={1}>
                      {item.bankName}
                    </Text>
                  </View>

                  <View style={styles.tileBody}>
                    <Text
                      style={[
                        type.headline,
                        {
                          color: colors.text.primary,
                          fontSize: 15,
                          lineHeight: 20,
                        },
                      ]}
                      numberOfLines={2}>
                      {item.cardName}
                    </Text>

                    <View style={styles.tileMetaRow}>
                      <View style={styles.rewardInlineWrap}>
                        <Text
                          style={[
                            type.headline,
                            styles.tabular,
                            {
                              color: colors.brand.primary,
                              fontSize: 15,
                              fontWeight: '700',
                            },
                          ]}>
                          {item.rewardHeadline}
                        </Text>
                        {item.rewardConditionNote ? (
                          <View
                            style={[
                              styles.conditionPill,
                              {
                                backgroundColor: colors.status.warningSoft,
                                borderRadius: radius.full,
                              },
                            ]}>
                            <Text
                              style={[
                                styles.conditionPillText,
                                { color: colors.status.warning },
                              ]}>
                              {item.rewardConditionNote}
                            </Text>
                          </View>
                        ) : null}
                      </View>
                      <View
                        style={[
                          styles.badgePill,
                          {
                            backgroundColor: colors.brand.soft,
                            borderRadius: radius.full,
                          },
                        ]}>
                        <Text
                          style={[
                            type.micro,
                            { color: colors.brand.onSoft, fontWeight: '600' },
                          ]}
                          numberOfLines={1}>
                          {item.badge}
                        </Text>
                      </View>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.tileFooter,
                      { borderTopColor: colors.border.subtle },
                    ]}>
                    {owned ? (
                      <View
                        style={[
                          styles.ownedPill,
                          {
                            backgroundColor: colors.status.successSoft,
                            borderRadius: radius.full,
                          },
                        ]}>
                        <Text
                          style={[
                            type.micro,
                            { color: colors.status.success, fontWeight: '600' },
                          ]}>
                          已持有
                        </Text>
                      </View>
                    ) : (
                      <Text
                        style={[
                          type.micro,
                          { color: colors.text.secondary, fontWeight: '500' },
                        ]}>
                        看小編心得
                      </Text>
                    )}
                    <ChevronRight
                      size={14}
                      color={colors.text.tertiary}
                      strokeWidth={strokeWidth}
                    />
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>

        <AppCard
          style={{
            backgroundColor: colors.bg.surfaceSubtle,
            gap: space.xs,
          }}>
          <View style={styles.disclosureHeader}>
            <Info
              size={iconSize.sm}
              color={colors.brand.primary}
              strokeWidth={strokeWidth}
            />
            <Text
              style={[
                type.caption,
                { color: colors.text.primary, fontWeight: '600' },
              ]}>
              辦卡連結與推薦碼透明聲明
            </Text>
          </View>
          <Text
            style={[
              type.caption,
              { color: colors.text.secondary, lineHeight: 20 },
            ]}>
            {catalog.disclosureNote}
          </Text>
        </AppCard>
      </ScrollView>

      <DismissibleBottomSheet
        visible={matcherOpen}
        onClose={() => setMatcherOpen(false)}
        header={
          <View style={styles.sheetHeader}>
            <Text style={[type.title, { color: colors.text.primary, flex: 1 }]}>
              消費場景快速配卡
            </Text>
            <Pressable
              onPress={() => setMatcherOpen(false)}
              hitSlop={10}
              style={styles.closeBtn}>
              <X
                size={iconSize.md}
                color={colors.text.secondary}
                strokeWidth={strokeWidth}
              />
            </Pressable>
          </View>
        }>

            <ScrollView
              style={styles.sheetScroll}
              contentContainerStyle={{ gap: space.md, paddingBottom: space.sm }}>
              {selectedScenarios.length === 0 ? (
                <Text
                  style={[
                    type.body,
                    {
                      color: colors.text.tertiary,
                      textAlign: 'center',
                      paddingVertical: space.lg,
                    },
                  ]}>
                  請於下方至少勾選 1 個消費場景
                </Text>
              ) : (
                <>
                  {scenarioMatchResult.ownedMatches.length > 0 ? (
                    <View style={{ gap: space.xs }}>
                      <Text
                        style={[
                          type.caption,
                          { color: colors.status.success, fontWeight: '600' },
                        ]}>
                        你已持有的適用卡（{scenarioMatchResult.ownedMatches.length}）
                      </Text>
                      {scenarioMatchResult.ownedMatches.map((m) => (
                        <Pressable
                          key={m.card.id}
                          onPress={() => openCardFromMatcher(m.card)}
                          style={[
                            styles.matchRow,
                            {
                              backgroundColor: colors.status.successSoft,
                              borderRadius: radius.md,
                              padding: space.sm,
                            },
                          ]}>
                          <View style={{ flex: 1, gap: 2 }}>
                            <Text
                              style={[
                                type.headline,
                                { color: colors.text.primary },
                              ]}>
                              {m.card.cardName}
                            </Text>
                            <Text
                              style={[
                                type.micro,
                                { color: colors.status.success, lineHeight: 17 },
                              ]}
                              numberOfLines={2}>
                              {getMatchedMerchantsSummary(m.card, m.matchedScenarios)}
                            </Text>
                          </View>
                          <View style={{ alignItems: 'flex-end', gap: 2 }}>
                            <Text
                              style={[
                                type.caption,
                                styles.tabular,
                                { color: colors.status.success, fontWeight: '700' },
                              ]}>
                              {m.effectiveRateLabel}
                            </Text>
                            {m.effectiveConditionNote ? (
                              <View
                                style={[
                                  styles.conditionPill,
                                  {
                                    backgroundColor: colors.status.warningSoft,
                                    borderRadius: radius.full,
                                  },
                                ]}>
                                <Text
                                  style={[
                                    styles.conditionPillText,
                                    { color: colors.status.warning },
                                  ]}>
                                  {m.effectiveConditionNote}
                                </Text>
                              </View>
                            ) : null}
                          </View>
                          <ChevronRight
                            size={iconSize.sm}
                            color={colors.status.success}
                            strokeWidth={strokeWidth}
                          />
                        </Pressable>
                      ))}
                    </View>
                  ) : null}

                  <View style={{ gap: space.xs }}>
                    <Text
                      style={[
                        type.caption,
                        { color: colors.brand.primary, fontWeight: '600' },
                      ]}>
                      全銀行前 10 高回饋建議卡（共{' '}
                      {scenarioMatchResult.suggestedMatches.length} 張符合）
                    </Text>
                    {scenarioMatchResult.suggestedMatches.length === 0 ? (
                      <Text
                        style={[
                          type.caption,
                          { color: colors.text.secondary, paddingVertical: space.sm },
                        ]}>
                        你已持有這些場景的所有高回饋推薦卡！
                      </Text>
                    ) : (
                      scenarioMatchResult.suggestedMatches.slice(0, 10).map((m) => (
                        <Pressable
                          key={m.card.id}
                          onPress={() => openCardFromMatcher(m.card)}
                          style={[
                            styles.matchRow,
                            {
                              backgroundColor: colors.bg.surfaceSubtle,
                              borderColor: colors.border.subtle,
                              borderWidth: 1,
                              borderRadius: radius.md,
                              padding: space.sm,
                            },
                          ]}>
                          <View style={{ flex: 1, gap: 2 }}>
                            <Text
                              style={[
                                type.headline,
                                { color: colors.text.primary },
                              ]}>
                              {m.card.cardName}
                            </Text>
                            <Text
                              style={[
                                type.micro,
                                { color: colors.text.secondary, lineHeight: 17 },
                              ]}
                              numberOfLines={2}>
                              {m.card.bankName} ·{' '}
                              {getMatchedMerchantsSummary(m.card, m.matchedScenarios)}
                            </Text>
                          </View>
                          <View style={{ alignItems: 'flex-end', gap: 2 }}>
                            <Text
                              style={[
                                type.caption,
                                styles.tabular,
                                { color: colors.brand.primary, fontWeight: '700' },
                              ]}>
                              {m.effectiveRateLabel}
                            </Text>
                            {m.effectiveConditionNote ? (
                              <View
                                style={[
                                  styles.conditionPill,
                                  {
                                    backgroundColor: colors.status.warningSoft,
                                    borderRadius: radius.full,
                                  },
                                ]}>
                                <Text
                                  style={[
                                    styles.conditionPillText,
                                    { color: colors.status.warning },
                                  ]}>
                                  {m.effectiveConditionNote}
                                </Text>
                              </View>
                            ) : null}
                          </View>
                          <ChevronRight
                            size={iconSize.sm}
                            color={colors.text.tertiary}
                            strokeWidth={strokeWidth}
                          />
                        </Pressable>
                      ))
                    )}
                  </View>
                </>
              )}
            </ScrollView>

            <View
              style={[
                styles.bottomChipsDock,
                {
                  borderTopColor: colors.border.subtle,
                  paddingTop: space.sm,
                  gap: space.xs,
                },
              ]}>
              <View style={styles.dockHeaderRow}>
                <Text
                  style={[
                    type.micro,
                    { color: colors.text.secondary, fontWeight: '600' },
                  ]}>
                  點選常刷通路（可複選）
                </Text>
                {selectedScenarios.length > 0 ? (
                  <Pressable
                    onPress={() => setSelectedScenarios([])}
                    hitSlop={8}
                    style={[
                      styles.resetScenariosBtn,
                      {
                        backgroundColor: colors.bg.surfaceSubtle,
                        borderRadius: radius.full,
                      },
                    ]}>
                    <Text
                      style={[
                        type.micro,
                        { color: colors.brand.primary, fontWeight: '600' },
                      ]}>
                      重置（{selectedScenarios.length}）
                    </Text>
                  </Pressable>
                ) : null}
              </View>
              <View style={[styles.chipWrap, { gap: space.xs }]}>
                {SPENDING_SCENARIOS.map((sc) => {
                  const active = selectedScenarios.includes(sc);
                  return (
                    <Pressable
                      key={sc}
                      onPress={() => toggleScenario(sc)}
                      style={[
                        styles.scenarioChip,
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
                      {active ? (
                        <Check
                          size={13}
                          color={colors.brand.onPrimary}
                          strokeWidth={2.2}
                        />
                      ) : null}
                      <Text
                        style={[
                          type.caption,
                          {
                            color: active
                              ? colors.brand.onPrimary
                              : colors.text.primary,
                            fontWeight: active ? '600' : '500',
                          },
                        ]}>
                        {sc}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
      </DismissibleBottomSheet>

      <DismissibleBottomSheet
        visible={Boolean(selectedCard)}
        onClose={closeCardDetail}
        sheetStyle={styles.detailSheetContainer}
        header={
          selectedCard ? (
            <View style={styles.sheetHeader}>
              {returnToMatcher ? (
                <Pressable
                  onPress={closeCardDetail}
                  hitSlop={10}
                  style={[
                    styles.backToMatcherBtn,
                    {
                      backgroundColor: colors.brand.soft,
                      borderRadius: radius.full,
                    },
                  ]}>
                  <ChevronLeft
                    size={16}
                    color={colors.brand.onSoft}
                    strokeWidth={2.2}
                  />
                  <Text
                    style={[
                      type.micro,
                      { color: colors.brand.onSoft, fontWeight: '700' },
                    ]}>
                    返回配卡
                  </Text>
                </Pressable>
              ) : null}
              <Text
                style={[type.title, { color: colors.text.primary, flex: 1 }]}
                numberOfLines={1}>
                {selectedCard.cardName}
              </Text>
              {!returnToMatcher ? (
                <Pressable
                  onPress={closeCardDetail}
                  hitSlop={10}
                  style={styles.closeBtn}>
                  <X
                    size={iconSize.md}
                    color={colors.text.secondary}
                    strokeWidth={strokeWidth}
                  />
                </Pressable>
              ) : null}
            </View>
          ) : null
        }>
        {selectedCard && selectedApplyLinks ? (

              <ScrollView
                style={styles.detailSheetScroll}
                contentContainerStyle={{ gap: space.md, paddingBottom: space.lg }}>
                <CreditCardVisual
                  card={{
                    id: selectedCard.id,
                    bankName: selectedCard.bankName,
                    cardName: selectedCard.cardName,
                    network: selectedCard.network,
                    theme: selectedCard.theme,
                    createdAt: '',
                  }}
                />

                <View style={{ gap: space.xs }}>
                  <Text
                    style={[
                      type.caption,
                      { color: colors.text.secondary, fontWeight: '600' },
                    ]}>
                    卡片亮點
                  </Text>
                  {selectedCard.highlights.map((hl, i) => (
                    <View key={i} style={styles.highlightRow}>
                      <CheckCircle2
                        size={16}
                        color={colors.brand.primary}
                        strokeWidth={strokeWidth}
                        style={{ marginTop: 2 }}
                      />
                      <Text
                        style={[
                          type.body,
                          { color: colors.text.primary, flex: 1 },
                        ]}>
                        {hl}
                      </Text>
                    </View>
                  ))}
                </View>

                <View style={[styles.chipWrap, { gap: space.xs }]}>
                  {selectedCard.scenarios.map((sc) => (
                    <View
                      key={sc}
                      style={[
                        styles.badgePill,
                        {
                          backgroundColor: colors.bg.surfaceSubtle,
                          borderRadius: radius.full,
                          paddingHorizontal: 10,
                          paddingVertical: 4,
                        },
                      ]}>
                      <Text
                        style={[type.micro, { color: colors.text.secondary }]}>
                        {sc}
                      </Text>
                    </View>
                  ))}
                </View>

                {selectedCard.editorReview ? (
                  <View
                    style={[
                      styles.editorReviewCard,
                      {
                        backgroundColor: colors.bg.surfaceElevated,
                        borderColor: colors.border.subtle,
                        borderRadius: radius.lg,
                        padding: space.md,
                        gap: space.sm,
                      },
                    ]}>
                    <View style={styles.disclosureHeader}>
                      <BookOpen
                        size={iconSize.sm}
                        color={colors.brand.primary}
                        strokeWidth={strokeWidth}
                      />
                      <Text
                        style={[
                          type.headline,
                          { color: colors.text.primary },
                        ]}>
                        小編心得 · 入坑／避坑指南
                      </Text>
                    </View>

                    {selectedCard.editorReview.verdict ? (
                      <Text
                        style={[
                          type.body,
                          {
                            color: colors.brand.onSoft,
                            backgroundColor: colors.brand.soft,
                            borderRadius: radius.md,
                            paddingHorizontal: 12,
                            paddingVertical: 8,
                            fontWeight: '600',
                          },
                        ]}>
                        {selectedCard.editorReview.verdict}
                      </Text>
                    ) : null}

                    {selectedCard.editorReview.prosTips.length > 0 ? (
                      <View
                        style={[
                          styles.pitfallBox,
                          {
                            backgroundColor: colors.status.successSoft,
                            borderColor: colors.status.success,
                            borderWidth: StyleSheet.hairlineWidth,
                            borderRadius: radius.md,
                            padding: space.sm,
                            gap: 6,
                          },
                        ]}>
                        <View style={styles.disclosureHeader}>
                          <ThumbsUp
                            size={14}
                            color={colors.status.success}
                            strokeWidth={strokeWidth}
                          />
                          <Text
                            style={[
                              type.caption,
                              {
                                color: colors.status.success,
                                fontWeight: '700',
                              },
                            ]}>
                            入坑攻略
                          </Text>
                        </View>
                        {selectedCard.editorReview.prosTips.map((tip, i) => (
                          <View key={i} style={styles.reviewBulletRow}>
                            <Text
                              style={[
                                type.caption,
                                {
                                  color: colors.status.success,
                                  fontWeight: '700',
                                  marginTop: 1,
                                },
                              ]}>
                              •
                            </Text>
                            <Text
                              style={[
                                type.caption,
                                {
                                  color: colors.text.primary,
                                  flex: 1,
                                  lineHeight: 20,
                                },
                              ]}>
                              {tip}
                            </Text>
                          </View>
                        ))}
                      </View>
                    ) : null}

                    {selectedCard.editorReview.pitfalls.length > 0 ? (
                      <View
                        style={[
                          styles.pitfallBox,
                          {
                            backgroundColor: colors.status.warningSoft,
                            borderColor: colors.status.warning,
                            borderWidth: StyleSheet.hairlineWidth,
                            borderRadius: radius.md,
                            padding: space.sm,
                            gap: 6,
                          },
                        ]}>
                        <View style={styles.disclosureHeader}>
                          <AlertTriangle
                            size={14}
                            color={colors.status.warning}
                            strokeWidth={strokeWidth}
                          />
                          <Text
                            style={[
                              type.caption,
                              {
                                color: colors.status.warning,
                                fontWeight: '700',
                              },
                            ]}>
                            避坑提醒
                          </Text>
                        </View>
                        {selectedCard.editorReview.pitfalls.map((pit, i) => (
                          <View key={i} style={styles.reviewBulletRow}>
                            <Text
                              style={[
                                type.caption,
                                {
                                  color: colors.status.warning,
                                  fontWeight: '700',
                                  marginTop: 1,
                                },
                              ]}>
                              •
                            </Text>
                            <Text
                              style={[
                                type.caption,
                                {
                                  color: colors.text.primary,
                                  flex: 1,
                                  lineHeight: 20,
                                },
                              ]}>
                              {pit}
                            </Text>
                          </View>
                        ))}
                      </View>
                    ) : null}
                  </View>
                ) : null}

                {selectedApplyLinks.hasReferral ? (
                  <View
                    style={[
                      styles.referralBox,
                      {
                        backgroundColor: colors.status.warningSoft,
                        borderRadius: radius.md,
                        padding: space.sm,
                        gap: space.xs,
                      },
                    ]}>
                    <View style={styles.disclosureHeader}>
                      <ShieldCheck
                        size={16}
                        color={colors.status.warning}
                        strokeWidth={strokeWidth}
                      />
                      <Text
                        style={[
                          type.caption,
                          { color: colors.status.warning, fontWeight: '700' },
                        ]}>
                        推薦連結提醒（含開發者推薦碼）
                      </Text>
                    </View>
                    <Text
                      style={[
                        type.caption,
                        { color: colors.text.primary, lineHeight: 19 },
                      ]}>
                      下方「前往辦卡」連結內含開發者推薦碼，不會影響你的核卡條件與官方權益，同時可支持本 App 免費更新維護。若不想使用推薦碼，下方亦提供銀行純官網連結。
                    </Text>
                    {selectedCard.referralBenefitNote ? (
                      <Text
                        style={[
                          type.micro,
                          { color: colors.text.secondary },
                        ]}>
                        推薦碼說明：{selectedCard.referralBenefitNote}
                      </Text>
                    ) : null}
                    {selectedApplyLinks.referralCode ? (
                      <Pressable
                        onPress={() =>
                          handleCopyCode(selectedApplyLinks.referralCode!)
                        }
                        style={[
                          styles.copyCodeRow,
                          {
                            backgroundColor: colors.bg.surfaceElevated,
                            borderRadius: radius.sm,
                            paddingHorizontal: 10,
                            paddingVertical: 8,
                          },
                        ]}>
                        <Text
                          style={[
                            type.caption,
                            styles.tabular,
                            { color: colors.text.primary, fontWeight: '600' },
                          ]}>
                          推薦碼：{selectedApplyLinks.referralCode}
                        </Text>
                        <View style={styles.copyBadge}>
                          <Copy
                            size={13}
                            color={colors.brand.primary}
                            strokeWidth={strokeWidth}
                          />
                          <Text
                            style={[
                              type.micro,
                              { color: colors.brand.primary, fontWeight: '600' },
                            ]}>
                            複製
                          </Text>
                        </View>
                      </Pressable>
                    ) : null}
                  </View>
                ) : null}

                <View style={{ gap: space.sm }}>
                  <AppButton
                    variant="primary"
                    label={
                      selectedApplyLinks.hasReferral
                        ? '前往辦卡（含開發者推薦碼）'
                        : '前往銀行官方申辦頁'
                    }
                    onPress={() => openUrlAsync(selectedApplyLinks.primaryUrl)}
                    icon={
                      <ExternalLink
                        size={iconSize.sm}
                        color={colors.brand.onPrimary}
                        strokeWidth={strokeWidth}
                      />
                    }
                  />

                  {selectedApplyLinks.hasReferral ? (
                    <Pressable
                      onPress={() =>
                        openUrlAsync(selectedApplyLinks.officialUrl)
                      }
                      style={styles.pureOfficialLink}>
                      <Text
                        style={[
                          type.caption,
                          {
                            color: colors.text.secondary,
                            textDecorationLine: 'underline',
                          },
                        ]}>
                        改開銀行純官網（不含推薦碼）
                      </Text>
                    </Pressable>
                  ) : null}

                  <AppButton
                    variant="secondary"
                    label={
                      selectedIsOwned
                        ? '已在我的信用卡中'
                        : '已有此卡？加入我的信用卡'
                    }
                    disabled={selectedIsOwned}
                    onPress={() => handleAddToWallet(selectedCard)}
                    icon={
                      selectedIsOwned ? (
                        <Check
                          size={iconSize.sm}
                          color={colors.text.secondary}
                          strokeWidth={strokeWidth}
                        />
                      ) : (
                        <Plus
                          size={iconSize.sm}
                          color={colors.brand.primary}
                          strokeWidth={strokeWidth}
                        />
                      )
                    }
                  />
                </View>
              </ScrollView>
        ) : null}
      </DismissibleBottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {},
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  matcherBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  matcherIconWrap: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentTrack: {
    flexDirection: 'row',
    padding: 4,
    borderWidth: 1,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
  },
  tileGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },
  cardTile: {
    width: '48.3%',
    borderWidth: 1,
    overflow: 'hidden',
    justifyContent: 'space-between',
  },
  tileHeader: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 62,
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    position: 'relative',
  },
  tileHeaderOrb: {
    position: 'absolute',
    width: 64,
    height: 64,
    borderRadius: 32,
    right: -14,
    top: -20,
    opacity: 0.45,
  },
  tileHeaderTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tileRankPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  tileRankText: {
    fontSize: 11,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  tileNetworkText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.4,
    opacity: 0.85,
  },
  tileBody: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
    flex: 1,
    justifyContent: 'space-between',
  },
  tileMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
    flexWrap: 'wrap',
  },
  rewardInlineWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexWrap: 'wrap',
  },
  conditionPill: {
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  conditionPillText: {
    fontSize: 10,
    fontWeight: '700',
  },
  tileFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  badgePill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  ownedPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
  disclosureHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sheetOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheetBackdrop: {
    flex: 1,
  },
  sheetContainer: {
    maxHeight: '86%',
  },
  detailSheetContainer: {
    height: '88%',
    maxHeight: '90%',
  },
  sheetHandle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 4,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  closeBtn: {
    padding: 4,
  },
  backToMatcherBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  scenarioChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
  },
  sheetScroll: {
    maxHeight: 360,
    flexGrow: 0,
  },
  detailSheetScroll: {
    flex: 1,
  },
  bottomChipsDock: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  dockHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  resetScenariosBtn: {
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  matchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  editorReviewCard: {
    borderWidth: 1,
  },
  reviewBulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  pitfallBox: {},
  referralBox: {},
  copyCodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  copyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pureOfficialLink: {
    alignItems: 'center',
    paddingVertical: 6,
  },
});
