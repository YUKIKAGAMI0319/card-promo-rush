import * as Clipboard from 'expo-clipboard';
import { router, useFocusEffect } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import {
  AlertTriangle,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Copy,
  CreditCard as CreditCardIcon,
  ExternalLink,
  Gamepad2,
  PawPrint,
  Plane,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Store,
  ThumbsUp,
  Utensils,
  Wallet,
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
  TextInput,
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
import { lookupCatalogCardReward } from '@/utils/catalog-card-rewards';
import { kvStorage } from '@/utils/kv-storage';
import {
  fetchRemoteRecommendedCardsAsync,
  getFullScenarioCardPool,
  isRecommendedCardOwned,
  parseRecommendedCardsCatalog,
  type RecommendedCardItem,
  type RecommendedCardsCatalog,
  resolveCardApplyLinks,
} from '@/utils/recommended-cards';
import { searchRewardCards } from '@/utils/scenario-merchants';
import { CARD_THEMES } from '@/utils/seed-data';
import { canAddAnotherCard, FREE_TIER_LIMITS } from '@/utils/subscription';

const BUNDLED_RECOMMENDED_CATALOG: RecommendedCardsCatalog =
  recommendedCardsJson as RecommendedCardsCatalog;
const RECOMMENDED_CACHE_KEY = 'cpr_v1_recommended_cards_catalog';

interface CategoryTileDef {
  id: string;
  label: string;
  scenarios: string[];
  icon:
    | 'store'
    | 'shopping'
    | 'pay'
    | 'food'
    | 'general'
    | 'gaming'
    | 'pet'
    | 'travel';
}

const REWARD_CATEGORY_TILES: CategoryTileDef[] = [
  { id: 'convenience', label: '超商量販', scenarios: ['超商量販'], icon: 'store' },
  { id: 'online', label: '網購', scenarios: ['網購'], icon: 'shopping' },
  { id: 'epay', label: '電子支付', scenarios: ['電子支付', 'LINE Pay'], icon: 'pay' },
  { id: 'dining', label: '餐飲外送', scenarios: ['餐飲外送'], icon: 'food' },
  { id: 'general', label: '一般消費', scenarios: ['一般消費'], icon: 'general' },
  { id: 'gaming', label: '電玩訂閱', scenarios: ['電玩', '訂閱'], icon: 'gaming' },
  { id: 'pet', label: '寵物', scenarios: ['寵物'], icon: 'pet' },
  { id: 'travel', label: '交通旅遊', scenarios: ['旅日韓', '交通'], icon: 'travel' },
];

function extractValidUntil(text: string): string {
  const rangeMatch = text.match(/(202\d\/\d{1,2}\/\d{1,2}\s*[–-]\s*202\d\/\d{1,2}\/\d{1,2})/);
  if (rangeMatch) return rangeMatch[1];
  const untilMatch = text.match(/至\s*(202\d\/\d{1,2}\/\d{1,2})/);
  if (untilMatch) return `至 ${untilMatch[1]}`;
  return '至 2026/12/31（依發卡行公告為準）';
}

function loadCachedCatalog(): RecommendedCardsCatalog {
  try {
    const raw = kvStorage.getItem(RECOMMENDED_CACHE_KEY);
    if (!raw) return BUNDLED_RECOMMENDED_CATALOG;
    const parsed = parseRecommendedCardsCatalog(JSON.parse(raw));
    if (parsed && parsed.updatedAt > BUNDLED_RECOMMENDED_CATALOG.updatedAt) {
      return parsed;
    }
  } catch {
    return BUNDLED_RECOMMENDED_CATALOG;
  }
  return BUNDLED_RECOMMENDED_CATALOG;
}

function renderTileIcon(
  icon: CategoryTileDef['icon'],
  size: number,
  color: string,
  strokeWidth: number
) {
  switch (icon) {
    case 'store':
      return <Store size={size} color={color} strokeWidth={strokeWidth} />;
    case 'shopping':
      return <ShoppingBag size={size} color={color} strokeWidth={strokeWidth} />;
    case 'pay':
      return <Smartphone size={size} color={color} strokeWidth={strokeWidth} />;
    case 'food':
      return <Utensils size={size} color={color} strokeWidth={strokeWidth} />;
    case 'general':
      return <Wallet size={size} color={color} strokeWidth={strokeWidth} />;
    case 'gaming':
      return <Gamepad2 size={size} color={color} strokeWidth={strokeWidth} />;
    case 'pet':
      return <PawPrint size={size} color={color} strokeWidth={strokeWidth} />;
    case 'travel':
      return <Plane size={size} color={color} strokeWidth={strokeWidth} />;
  }
}

export default function FindRewardsScreen() {
  const insets = useSafeAreaInsets();
  const { colors, radius, space, type, iconSize, strokeWidth } =
    useDesignSystem();
  const { cards, isPro, addCard, showToast } = usePromoStore();

  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [catalog, setCatalog] = useState<RecommendedCardsCatalog>(loadCachedCatalog);
  const [query, setQuery] = useState('');
  const [activeTileId, setActiveTileId] = useState<string>('online');
  const [showUnowned, setShowUnowned] = useState(false);
  const [selectedCard, setSelectedCard] = useState<RecommendedCardItem | null>(
    null
  );

  useFocusEffect(
    useCallback(() => {
      scrollRef.current?.scrollTo({ y: 0, animated: false });
    }, [])
  );

  useEffect(() => {
    let active = true;
    void fetchRemoteRecommendedCardsAsync().then((remote) => {
      if (!active || !remote) return;
      if (remote.updatedAt > BUNDLED_RECOMMENDED_CATALOG.updatedAt) {
        setCatalog(remote);
        kvStorage.setItem(RECOMMENDED_CACHE_KEY, JSON.stringify(remote));
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const fullPool = useMemo(
    () => getFullScenarioCardPool(catalog.cards),
    [catalog.cards]
  );

  const activeTile = useMemo(
    () =>
      REWARD_CATEGORY_TILES.find((t) => t.id === activeTileId) ??
      REWARD_CATEGORY_TILES[1],
    [activeTileId]
  );

  const todayDate = useMemo(() => new Date(), []);
  const todayBadgeText = useMemo(() => {
    const weekdays = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
    return `${todayDate.getMonth() + 1}/${todayDate.getDate()}（${weekdays[todayDate.getDay()]}）`;
  }, [todayDate]);

  const lookupResult = useMemo(
    () =>
      searchRewardCards(
        fullPool,
        query,
        activeTile.scenarios,
        (rec) => isRecommendedCardOwned(rec, cards),
        cards,
        lookupCatalogCardReward,
        todayDate
      ),
    [fullPool, query, activeTile.scenarios, cards, todayDate]
  );

  const isEpayItem = (card: RecommendedCardItem) =>
    card.bankCode === 'EPAY' || card.id.startsWith('epay-');

  const heroWinner = lookupResult.ownedMatches[0] ?? null;
  const otherOwned = lookupResult.ownedMatches.slice(1);
  const epayMatches = lookupResult.unownedMatches.filter((m) =>
    isEpayItem(m.card)
  );
  const unownedList = lookupResult.unownedMatches
    .filter((m) => !isEpayItem(m.card))
    .slice(0, 8);
  const isUnownedExpanded = showUnowned || (!heroWinner && epayMatches.length === 0);

  const generalFallbackList = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed || !/[\p{L}\p{N}]/u.test(trimmed)) return [];
    if (heroWinner || epayMatches.length > 0 || unownedList.length > 0) return [];
    const fallback = searchRewardCards(
      fullPool,
      '',
      ['一般消費'],
      (rec) => isRecommendedCardOwned(rec, cards),
      cards,
      lookupCatalogCardReward,
      todayDate
    );
    return (fallback.ownedMatches.length > 0
      ? fallback.ownedMatches
      : fallback.unownedMatches
    ).slice(0, 3);
  }, [query, heroWinner, epayMatches.length, unownedList.length, fullPool, cards, todayDate]);

  const selectedMatch = useMemo(() => {
    if (!selectedCard) return null;
    return (
      lookupResult.ownedMatches.find((m) => m.card.id === selectedCard.id) ??
      lookupResult.unownedMatches.find((m) => m.card.id === selectedCard.id) ??
      null
    );
  }, [selectedCard, lookupResult]);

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
    setSelectedCard(null);
  };

  const selectedApplyLinks = selectedCard
    ? resolveCardApplyLinks(selectedCard)
    : null;
  const selectedIsOwned = selectedCard
    ? isRecommendedCardOwned(selectedCard, cards)
    : false;

  const winnerPalette = heroWinner
    ? CARD_THEMES[heroWinner.card.theme] ?? CARD_THEMES.ocean
    : CARD_THEMES.ocean;

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg.canvas }]}>
      <ScrollView
        ref={scrollRef}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + space.md,
            paddingHorizontal: space.md,
            paddingBottom: insets.bottom + 104,
            gap: space.md,
          },
        ]}>
        <View style={[styles.headerRow, { justifyContent: 'space-between', alignItems: 'center' }]}>
          <Text style={[type.display, { color: colors.text.primary }]}>
            找回饋
          </Text>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              backgroundColor: colors.brand.soft,
              borderRadius: radius.full,
              paddingHorizontal: 10,
              paddingVertical: 4,
            }}>
            <Calendar size={12} color={colors.brand.onSoft} strokeWidth={strokeWidth} />
            <Text style={[type.micro, { color: colors.brand.onSoft, fontWeight: '600' }]}>
              {todayBadgeText}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.searchBox,
            {
              backgroundColor: colors.bg.surfaceElevated,
              borderColor: colors.border.subtle,
              borderRadius: radius.lg,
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
            value={query}
            onChangeText={(txt) => {
              setQuery(txt);
              setShowUnowned(false);
            }}
            placeholder="輸入餐廳、店家或電子支付（如屋馬、壽司郎、全支付）..."
            placeholderTextColor={colors.text.tertiary}
            returnKeyType="search"
            style={[
              styles.searchInput,
              {
                color: colors.text.primary,
                fontSize: type.body.fontSize,
                fontWeight: type.body.fontWeight,
              },
            ]}
          />
          {query.length > 0 ? (
            <Pressable
              onPress={() => setQuery('')}
              hitSlop={10}
              accessibilityLabel="清除搜尋">
              <X
                size={iconSize.sm}
                color={colors.text.secondary}
                strokeWidth={strokeWidth}
              />
            </Pressable>
          ) : null}
        </View>

        <View style={[styles.tileGrid, { gap: space.xs }]}>
          {REWARD_CATEGORY_TILES.map((tile) => {
            const active = !query.trim() && activeTileId === tile.id;
            return (
              <Pressable
                key={tile.id}
                onPress={() => {
                  setQuery('');
                  setActiveTileId(tile.id);
                  setShowUnowned(false);
                }}
                style={({ pressed }) => [
                  styles.categoryTile,
                  {
                    backgroundColor: active
                      ? colors.brand.soft
                      : colors.bg.surfaceElevated,
                    borderColor: active
                      ? colors.brand.primary
                      : colors.border.subtle,
                    borderWidth: active ? 1.5 : 1,
                    borderRadius: radius.md,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}>
                <View
                  style={[
                    styles.tileIconWrap,
                    {
                      backgroundColor: active
                        ? colors.brand.primary
                        : colors.bg.surfaceSubtle,
                      borderRadius: radius.full,
                    },
                  ]}>
                  {renderTileIcon(
                    tile.icon,
                    18,
                    active ? colors.brand.onPrimary : colors.brand.primary,
                    strokeWidth
                  )}
                </View>
                <Text
                  style={[
                    type.micro,
                    {
                      color: active ? colors.brand.onSoft : colors.text.primary,
                      fontWeight: active ? '700' : '600',
                    },
                  ]}
                  numberOfLines={1}>
                  {tile.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {heroWinner ? (
          <Pressable
            onPress={() => setSelectedCard(heroWinner.card)}
            style={({ pressed }) => [
              styles.heroWinnerCard,
              {
                backgroundColor: winnerPalette.primaryBg,
                borderColor: winnerPalette.border,
                borderRadius: radius.xl,
                padding: space.md,
                gap: space.sm,
                opacity: pressed ? 0.94 : 1,
              },
            ]}>
            <View style={styles.heroTopRow}>
              <View
                style={[
                  styles.winnerBadge,
                  {
                    backgroundColor: colors.status.successSoft,
                    borderRadius: radius.full,
                    gap: 4,
                  },
                ]}>
                <Sparkles
                  size={12}
                  color={colors.status.success}
                  strokeWidth={2.2}
                />
                <Text
                  style={[
                    type.micro,
                    { color: colors.status.success, fontWeight: '700' },
                  ]}>
                  你已持有 · 最推薦刷這張
                </Text>
              </View>
              {heroWinner.conditionNote ? (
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
                      type.micro,
                      { color: colors.status.warning, fontWeight: '700' },
                    ]}>
                    {heroWinner.conditionNote}
                  </Text>
                </View>
              ) : null}
            </View>

            <View style={styles.heroMainRow}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text
                  style={[
                    type.title,
                    { color: winnerPalette.textColor, fontSize: 20 },
                  ]}
                  numberOfLines={2}>
                  {heroWinner.card.cardName}
                </Text>
                <Text
                  style={[
                    type.caption,
                    { color: winnerPalette.subTextColor },
                  ]}>
                  {heroWinner.card.bankName} · {heroWinner.matchedScenario}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text
                  style={[
                    styles.heroRateText,
                    styles.tabular,
                    { color: winnerPalette.accent },
                  ]}>
                  {heroWinner.rateLabel}
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.heroReminderBox,
                {
                  backgroundColor: colors.bg.surfaceElevated,
                  borderColor: colors.border.subtle,
                  borderRadius: radius.md,
                  padding: space.sm,
                  gap: 4,
                },
              ]}>
              <Text
                style={[
                  type.micro,
                  { color: colors.text.primary, fontWeight: '600', lineHeight: 18 },
                ]}
                numberOfLines={2}>
                適用通路：{heroWinner.merchants}
              </Text>
              <Text
                style={[
                  type.micro,
                  { color: colors.text.secondary, lineHeight: 17 },
                ]}
                numberOfLines={2}>
                刷法提醒：{heroWinner.tip}
              </Text>
              <Text
                style={[
                  type.micro,
                  { color: colors.text.tertiary, lineHeight: 16 },
                ]}
                numberOfLines={1}>
                優惠期限：{extractValidUntil(`${heroWinner.merchants} ${heroWinner.card.highlights.join(' ')}`)}
              </Text>
            </View>
          </Pressable>
        ) : epayMatches.length === 0 ? (
          <AppCard
            style={{
              backgroundColor: colors.bg.surfaceSubtle,
              gap: space.xs,
              alignItems: 'center',
              paddingVertical: space.md,
            }}>
            <CreditCardIcon
              size={iconSize.md}
              color={colors.text.tertiary}
              strokeWidth={strokeWidth}
            />
            <Text style={[type.headline, { color: colors.text.primary }]}>
              {query.trim()
                ? `你的卡夾尚無「${query.trim()}」專屬高回饋卡`
                : `你的卡夾尚無「${activeTile.label}」高回饋卡`}
            </Text>
            <Text
              style={[
                type.caption,
                { color: colors.text.secondary, textAlign: 'center' },
              ]}>
              {unownedList.length > 0
                ? '下方已為你列出全銀行最高回饋參考卡，也可至信用卡頁新增你已持有的卡片。'
                : generalFallbackList.length > 0
                  ? '查無此店家專屬加碼資料，下方已為你整理「一般消費／行動支付」最高回饋備援卡。'
                  : '試試看換個店家關鍵字，或點選上方其他消費類別。'}
            </Text>
          </AppCard>
        ) : null}

        {generalFallbackList.length > 0 ? (
          <View style={{ gap: space.xs }}>
            <Text
              style={[
                type.caption,
                { color: colors.text.secondary, fontWeight: '600' },
              ]}>
              一般消費／行動支付備援建議（{generalFallbackList.length}）
            </Text>
            {generalFallbackList.map((item) => (
              <Pressable
                key={`fallback-${item.card.id}`}
                onPress={() => setSelectedCard(item.card)}
                style={({ pressed }) => [
                  styles.optionRow,
                  {
                    backgroundColor: colors.bg.surfaceElevated,
                    borderColor: colors.border.subtle,
                    borderRadius: radius.md,
                    padding: space.sm,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text
                    style={[type.headline, { color: colors.text.primary }]}
                    numberOfLines={1}>
                    {item.card.cardName}
                  </Text>
                  <Text
                    style={[
                      type.micro,
                      { color: colors.text.secondary, lineHeight: 17 },
                    ]}
                    numberOfLines={2}>
                    {item.merchants}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 2 }}>
                  <Text
                    style={[
                      type.caption,
                      styles.tabular,
                      { color: colors.status.success, fontWeight: '700' },
                    ]}>
                    {item.rateLabel}
                  </Text>
                </View>
                <ChevronRight
                  size={iconSize.sm}
                  color={colors.text.tertiary}
                  strokeWidth={strokeWidth}
                />
              </Pressable>
            ))}
          </View>
        ) : null}

        {epayMatches.length > 0 ? (
          <View style={{ gap: space.xs }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Smartphone
                size={14}
                color={colors.brand.primary}
                strokeWidth={strokeWidth}
              />
              <Text
                style={[
                  type.caption,
                  { color: colors.brand.primary, fontWeight: '700' },
                ]}>
                推薦電子支付方式（{epayMatches.length}）
              </Text>
            </View>
            {epayMatches.map((item) => (
              <Pressable
                key={item.card.id}
                onPress={() => setSelectedCard(item.card)}
                style={({ pressed }) => [
                  styles.optionRow,
                  {
                    backgroundColor: colors.bg.surfaceElevated,
                    borderColor: colors.border.subtle,
                    borderRadius: radius.md,
                    padding: space.sm,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text
                    style={[type.headline, { color: colors.text.primary }]}
                    numberOfLines={1}>
                    {item.card.cardName}
                  </Text>
                  <Text
                    style={[
                      type.micro,
                      { color: colors.text.secondary, lineHeight: 17 },
                    ]}
                    numberOfLines={2}>
                    {item.merchants}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 2 }}>
                  <Text
                    style={[
                      type.caption,
                      styles.tabular,
                      { color: colors.brand.primary, fontWeight: '700' },
                    ]}>
                    {item.rateLabel}
                  </Text>
                  {item.conditionNote ? (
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
                          type.micro,
                          { color: colors.status.warning, fontWeight: '700' },
                        ]}>
                        {item.conditionNote}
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
            ))}
          </View>
        ) : null}

        {otherOwned.length > 0 ? (
          <View style={{ gap: space.xs }}>
            <Text
              style={[
                type.caption,
                { color: colors.text.secondary, fontWeight: '600' },
              ]}>
              我錢包裡的其他選擇（{otherOwned.length}）
            </Text>
            {otherOwned.map((item) => (
              <Pressable
                key={item.card.id}
                onPress={() => setSelectedCard(item.card)}
                style={({ pressed }) => [
                  styles.optionRow,
                  {
                    backgroundColor: colors.bg.surfaceElevated,
                    borderColor: colors.border.subtle,
                    borderRadius: radius.md,
                    padding: space.sm,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text
                    style={[type.headline, { color: colors.text.primary }]}
                    numberOfLines={1}>
                    {item.card.cardName}
                  </Text>
                  <Text
                    style={[
                      type.micro,
                      { color: colors.text.secondary, lineHeight: 17 },
                    ]}
                    numberOfLines={2}>
                    {item.merchants}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 2 }}>
                  <Text
                    style={[
                      type.caption,
                      styles.tabular,
                      { color: colors.status.success, fontWeight: '700' },
                    ]}>
                    {item.rateLabel}
                  </Text>
                  {item.conditionNote ? (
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
                          type.micro,
                          { color: colors.status.warning, fontWeight: '700' },
                        ]}>
                        {item.conditionNote}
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
            ))}
          </View>
        ) : null}

        {unownedList.length > 0 ? (
          <View style={{ gap: space.xs }}>
            <Pressable
              onPress={() => setShowUnowned((prev) => !prev)}
              style={({ pressed }) => [
                styles.collapseTrigger,
                {
                  backgroundColor: colors.bg.surfaceElevated,
                  borderColor: colors.border.subtle,
                  borderRadius: radius.md,
                  paddingHorizontal: space.md,
                  paddingVertical: space.sm,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}>
              <Text
                style={[
                  type.caption,
                  { color: colors.brand.primary, fontWeight: '600', flex: 1 },
                ]}>
                想賺更高？查看未持有神卡比較（{unownedList.length} 張）
              </Text>
              {isUnownedExpanded ? (
                <ChevronUp
                  size={iconSize.sm}
                  color={colors.brand.primary}
                  strokeWidth={strokeWidth}
                />
              ) : (
                <ChevronDown
                  size={iconSize.sm}
                  color={colors.brand.primary}
                  strokeWidth={strokeWidth}
                />
              )}
            </Pressable>

            {isUnownedExpanded ? (
              <View style={{ gap: space.xs }}>
                {unownedList.map((item) => (
                  <Pressable
                    key={item.card.id}
                    onPress={() => setSelectedCard(item.card)}
                    style={({ pressed }) => [
                      styles.optionRow,
                      {
                        backgroundColor: colors.bg.surfaceSubtle,
                        borderColor: colors.border.subtle,
                        borderRadius: radius.md,
                        padding: space.sm,
                        opacity: pressed ? 0.85 : 1,
                      },
                    ]}>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text
                        style={[type.headline, { color: colors.text.primary }]}
                        numberOfLines={1}>
                        {item.card.cardName}
                      </Text>
                      <Text
                        style={[
                          type.micro,
                          { color: colors.text.secondary, lineHeight: 17 },
                        ]}
                        numberOfLines={2}>
                        {item.card.bankName} · {item.merchants}
                      </Text>
                    </View>
                    <View style={{ alignItems: 'flex-end', gap: 2 }}>
                      <Text
                        style={[
                          type.caption,
                          styles.tabular,
                          { color: colors.brand.primary, fontWeight: '700' },
                        ]}>
                        {item.rateLabel}
                      </Text>
                      {item.conditionNote ? (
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
                              type.micro,
                              { color: colors.status.warning, fontWeight: '700' },
                            ]}>
                            {item.conditionNote}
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
                ))}
              </View>
            ) : null}
          </View>
        ) : heroWinner ? (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              paddingVertical: space.xs,
            }}>
            <CheckCircle2
              size={14}
              color={colors.status.success}
              strokeWidth={strokeWidth}
            />
            <Text style={[type.micro, { color: colors.text.tertiary }]}>
              你已持有此通路全部推薦信用卡
            </Text>
          </View>
        ) : null}
      </ScrollView>

      <DismissibleBottomSheet
        visible={Boolean(selectedCard)}
        onClose={() => setSelectedCard(null)}
        sheetStyle={styles.detailSheetContainer}
        header={
          selectedCard ? (
            <View style={styles.sheetHeader}>
              <Text
                style={[type.title, { color: colors.text.primary, flex: 1 }]}
                numberOfLines={1}>
                {selectedCard.cardName}
              </Text>
              <Pressable
                onPress={() => setSelectedCard(null)}
                hitSlop={10}
                style={styles.closeBtn}>
                <X
                  size={iconSize.md}
                  color={colors.text.secondary}
                  strokeWidth={strokeWidth}
                />
              </Pressable>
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

            {selectedMatch ? (
              <View
                style={[
                  styles.heroReminderBox,
                  {
                    backgroundColor: colors.brand.soft,
                    borderColor: colors.border.subtle,
                    borderRadius: radius.md,
                    padding: space.sm,
                    gap: 4,
                  },
                ]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <Text
                    style={[
                      type.caption,
                      { color: colors.brand.onSoft, fontWeight: '700' },
                    ]}>
                    本次查詢情境：{selectedMatch.matchedScenario}
                  </Text>
                  <Text
                    style={[
                      type.headline,
                      styles.tabular,
                      { color: colors.brand.primary, fontWeight: '800' },
                    ]}>
                    {selectedMatch.rateLabel}
                  </Text>
                </View>
                <Text
                  style={[
                    type.micro,
                    { color: colors.brand.onSoft, lineHeight: 18 },
                  ]}>
                  {selectedMatch.merchants}
                </Text>
              </View>
            ) : null}

            <View
              style={[
                styles.heroReminderBox,
                {
                  flexDirection: 'row',
                  alignItems: 'center',
                  backgroundColor: colors.bg.surfaceSubtle,
                  borderColor: colors.border.subtle,
                  borderRadius: radius.md,
                  paddingHorizontal: space.sm,
                  paddingVertical: space.xs,
                  gap: 6,
                },
              ]}>
              <Calendar
                size={14}
                color={colors.brand.primary}
                strokeWidth={strokeWidth}
              />
              <Text
                style={[
                  type.micro,
                  { color: colors.text.secondary, fontWeight: '600', flex: 1 },
                ]}>
                優惠有效期限：{extractValidUntil(
                  `${selectedMatch?.merchants ?? ''} ${selectedCard.highlights.join(' ')}`
                )}
              </Text>
            </View>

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
                    size={16}
                    color={colors.brand.primary}
                    strokeWidth={strokeWidth}
                  />
                  <Text
                    style={[
                      type.headline,
                      { color: colors.text.primary, fontSize: 15 },
                    ]}>
                    小編心得 · 入坑／避坑指南
                  </Text>
                </View>

                {selectedCard.editorReview.verdict ? (
                  <View
                    style={{
                      backgroundColor: colors.brand.soft,
                      borderRadius: radius.md,
                      paddingHorizontal: space.sm,
                      paddingVertical: space.xs,
                    }}>
                    <Text
                      style={[
                        type.caption,
                        {
                          color: colors.brand.onSoft,
                          fontWeight: '600',
                          lineHeight: 20,
                        },
                      ]}>
                      {selectedCard.editorReview.verdict}
                    </Text>
                  </View>
                ) : null}

                {selectedCard.editorReview.prosTips.length > 0 ? (
                  <View
                    style={{
                      backgroundColor: colors.status.successSoft,
                      borderColor: colors.status.success,
                      borderWidth: 1,
                      borderRadius: radius.md,
                      padding: space.sm,
                      gap: 6,
                    }}>
                    <View style={styles.disclosureHeader}>
                      <ThumbsUp
                        size={14}
                        color={colors.status.success}
                        strokeWidth={strokeWidth}
                      />
                      <Text
                        style={[
                          type.caption,
                          { color: colors.status.success, fontWeight: '700' },
                        ]}>
                        入坑攻略
                      </Text>
                    </View>
                    {selectedCard.editorReview.prosTips.map((tip, idx) => (
                      <View key={idx} style={styles.reviewBulletRow}>
                        <Text
                          style={[
                            type.caption,
                            { color: colors.status.success, fontWeight: '700' },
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
                    style={{
                      backgroundColor: colors.status.warningSoft,
                      borderColor: colors.status.warning,
                      borderWidth: 1,
                      borderRadius: radius.md,
                      padding: space.sm,
                      gap: 6,
                    }}>
                    <View style={styles.disclosureHeader}>
                      <AlertTriangle
                        size={14}
                        color={colors.status.warning}
                        strokeWidth={strokeWidth}
                      />
                      <Text
                        style={[
                          type.caption,
                          { color: colors.status.warning, fontWeight: '700' },
                        ]}>
                        避坑提醒
                      </Text>
                    </View>
                    {selectedCard.editorReview.pitfalls.map((pit, idx) => (
                      <View key={idx} style={styles.reviewBulletRow}>
                        <Text
                          style={[
                            type.caption,
                            { color: colors.status.warning, fontWeight: '700' },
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
                style={{
                  backgroundColor: colors.status.warningSoft,
                  borderColor: colors.status.warning,
                  borderWidth: 1,
                  borderRadius: radius.md,
                  padding: space.sm,
                  gap: 6,
                }}>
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
                    type.micro,
                    { color: colors.text.primary, lineHeight: 18 },
                  ]}>
                  下方「前往辦卡」連結內含開發者推薦碼，不會影響你的核卡條件與官方權益，同時可支持本 App 免費更新維護。若不想使用推薦碼，下方亦提供銀行純官網連結。
                </Text>
                {selectedApplyLinks.referralCode ? (
                  <Pressable
                    onPress={() =>
                      void handleCopyCode(selectedApplyLinks.referralCode!)
                    }
                    style={[
                      styles.copyCodeRow,
                      {
                        backgroundColor: colors.bg.surfaceElevated,
                        borderRadius: radius.sm,
                        paddingHorizontal: space.sm,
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
                        size={14}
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

            <View style={{ gap: space.xs }}>
              <AppButton
                variant="primary"
                label={
                  selectedCard.bankCode === 'EPAY'
                    ? '前往電子支付官方網站'
                    : selectedApplyLinks.hasReferral
                      ? '前往辦卡（含推薦碼支持我們）'
                      : '前往銀行官方申辦頁'
                }
                onPress={() => void openUrlAsync(selectedApplyLinks.primaryUrl)}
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
                    void openUrlAsync(selectedApplyLinks.officialUrl)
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

              {selectedCard.bankCode !== 'EPAY' ? (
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
              ) : null}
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
  content: {
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  searchBox: {
    minHeight: 48,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
  },
  tileGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  categoryTile: {
    width: '23.5%',
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 4,
    gap: 6,
  },
  tileIconWrap: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroWinnerCard: {
    borderWidth: 1,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  winnerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  heroMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  heroRateText: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  heroReminderBox: {
    borderWidth: 1,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
  },
  collapseTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    minHeight: 46,
  },
  conditionPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
  detailSheetContainer: {
    height: '88%',
    maxHeight: '90%',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  closeBtn: {
    padding: 4,
  },
  detailSheetScroll: {
    flex: 1,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  editorReviewCard: {
    borderWidth: 1,
  },
  disclosureHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  reviewBulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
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
