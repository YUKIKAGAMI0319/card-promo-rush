import * as Haptics from 'expo-haptics';
import { router, Stack } from 'expo-router';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  CreditCard as CreditCardIcon,
  GripVertical,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/app-button';
import { AppCard } from '@/components/app-card';
import { useDesignSystem } from '@/constants/design-system';
import { usePromoStore } from '@/store/promo-store';
import type { CardNetwork, CreditCard } from '@/types/models';
import {
  type BankCardCatalogItem,
  type BankCatalogEntry,
  TAIWAN_BANK_CATALOG,
} from '@/utils/bank-catalog';
import { safeGoBack } from '@/utils/navigation';
import { canAddAnotherCard, FREE_TIER_LIMITS, isProCardTheme } from '@/utils/subscription';

const OWNED_ROW_HEIGHT = 48;
const OWNED_ROW_GAP = 6;
const OWNED_ROW_STEP = OWNED_ROW_HEIGHT + OWNED_ROW_GAP;
const NEIGHBOR_SPRING = { damping: 24, stiffness: 320, mass: 0.55 };

function fireSelectionHaptic() {
  if (Platform.OS !== 'web') {
    void Haptics.selectionAsync();
  }
}

interface DraggableOwnedCardRowProps {
  card: CreditCard;
  index: number;
  totalCount: number;
  activeDragIndex: SharedValue<number>;
  hoverDragIndex: SharedValue<number>;
  dragTranslationY: SharedValue<number>;
  onDragActiveChange: (dragging: boolean) => void;
  onCommitReorder: (fromIndex: number, toIndex: number) => void;
  onDelete: () => void;
}

function DraggableOwnedCardRow({
  card,
  index,
  totalCount,
  activeDragIndex,
  hoverDragIndex,
  dragTranslationY,
  onDragActiveChange,
  onCommitReorder,
  onDelete,
}: DraggableOwnedCardRowProps) {
  const { colors, radius, type, strokeWidth } = useDesignSystem();

  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetY([-3, 3])
        .shouldCancelWhenOutside(false)
        .onStart(() => {
          activeDragIndex.set(index);
          hoverDragIndex.set(index);
          dragTranslationY.set(0);
          runOnJS(fireSelectionHaptic)();
          runOnJS(onDragActiveChange)(true);
        })
        .onUpdate((e) => {
          dragTranslationY.set(e.translationY);
          const rawTarget = index + Math.round(e.translationY / OWNED_ROW_STEP);
          const clampedTarget = Math.max(0, Math.min(totalCount - 1, rawTarget));
          if (clampedTarget !== hoverDragIndex.get()) {
            hoverDragIndex.set(clampedTarget);
            runOnJS(fireSelectionHaptic)();
          }
        })
        .onEnd((e) => {
          const rawTarget = index + Math.round(e.translationY / OWNED_ROW_STEP);
          const finalTarget = Math.max(0, Math.min(totalCount - 1, rawTarget));
          const snapOffset = (finalTarget - index) * OWNED_ROW_STEP;
          dragTranslationY.set(
            withTiming(snapOffset, { duration: 140 }, () => {
              activeDragIndex.set(-1);
              hoverDragIndex.set(-1);
              dragTranslationY.set(0);
              runOnJS(onCommitReorder)(index, finalTarget);
            })
          );
        })
        .onFinalize((_e, success) => {
          if (!success && activeDragIndex.get() === index) {
            dragTranslationY.set(
              withTiming(0, { duration: 140 }, () => {
                activeDragIndex.set(-1);
                hoverDragIndex.set(-1);
                dragTranslationY.set(0);
                runOnJS(onDragActiveChange)(false);
              })
            );
          }
        }),
    [
      index,
      totalCount,
      activeDragIndex,
      hoverDragIndex,
      dragTranslationY,
      onDragActiveChange,
      onCommitReorder,
    ]
  );

  const animatedRowStyle = useAnimatedStyle(() => {
    const activeIdx = activeDragIndex.value;
    const hoverIdx = hoverDragIndex.value;
    const isThisDragging = activeIdx === index;

    if (isThisDragging) {
      return {
        zIndex: 20,
        backgroundColor: colors.brand.soft,
        borderColor: colors.brand.primary,
        transform: [
          { translateY: dragTranslationY.value },
          { scale: withSpring(1.025, NEIGHBOR_SPRING) },
        ],
      };
    }

    let targetOffset = 0;
    if (activeIdx !== -1) {
      if (activeIdx < hoverIdx && index > activeIdx && index <= hoverIdx) {
        targetOffset = -OWNED_ROW_STEP;
      } else if (activeIdx > hoverIdx && index >= hoverIdx && index < activeIdx) {
        targetOffset = OWNED_ROW_STEP;
      }
    }

    return {
      zIndex: 1,
      backgroundColor: colors.bg.surfaceElevated,
      borderColor: colors.border.subtle,
      transform: [
        {
          translateY:
            activeIdx === -1 ? 0 : withSpring(targetOffset, NEIGHBOR_SPRING),
        },
        { scale: withSpring(1, NEIGHBOR_SPRING) },
      ],
    };
  }, [index, colors.brand.soft, colors.brand.primary, colors.bg.surfaceElevated, colors.border.subtle]);

  return (
    <Animated.View
      style={[
        styles.ownedRow,
        {
          borderRadius: radius.sm,
          paddingHorizontal: 8,
          height: OWNED_ROW_HEIGHT,
        },
        animatedRowStyle,
      ]}>
      {totalCount > 1 ? (
        <GestureDetector gesture={panGesture}>
          <View
            collapsable={false}
            style={[
              styles.dragHandle,
              Platform.OS === 'web'
                ? ({ cursor: 'grab', touchAction: 'none' } as object)
                : null,
            ]}
            accessibilityLabel="拖曳調整順序">
            <GripVertical
              size={18}
              color={colors.text.tertiary}
              strokeWidth={strokeWidth}
            />
          </View>
        </GestureDetector>
      ) : null}

      <View style={{ flex: 1, paddingLeft: totalCount > 1 ? 2 : 6 }}>
        <Text
          numberOfLines={1}
          selectable={false}
          style={[
            type.caption,
            {
              color: colors.text.primary,
              fontWeight: '600',
            },
          ]}>
          {card.bankName} · {card.cardName}
          {card.network ? ` (${card.network})` : ''}
        </Text>
      </View>

      <Pressable onPress={onDelete} hitSlop={8} style={styles.smallIconBtn}>
        <Trash2 size={15} color={colors.status.error} strokeWidth={strokeWidth} />
      </Pressable>
    </Animated.View>
  );
}

export default function BankCatalogModal() {
  const insets = useSafeAreaInsets();
  const { colors, radius, space, type, iconSize, strokeWidth } = useDesignSystem();
  const { cards, promos, isPro, addCard, deleteCard, reorderCards, showToast } = usePromoStore();

  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [selectedBank, setSelectedBank] = useState<BankCatalogEntry | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [cardSearchQuery, setCardSearchQuery] = useState('');
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);
  const [isDraggingCard, setIsDraggingCard] = useState(false);

  const activeDragIndex = useSharedValue(-1);
  const hoverDragIndex = useSharedValue(-1);
  const dragTranslationY = useSharedValue(0);

  const handleDragActiveChange = useCallback((dragging: boolean) => {
    setIsDraggingCard(dragging);
  }, []);

  const handleCommitReorder = useCallback(
    (fromIndex: number, toIndex: number) => {
      setIsDraggingCard(false);
      if (fromIndex !== toIndex) {
        reorderCards(fromIndex, toIndex);
      }
    },
    [reorderCards]
  );

  useEffect(() => {
    scrollViewRef.current?.scrollTo({ y: 0, animated: false });
  }, [selectedBank]);

  const filteredBanks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return TAIWAN_BANK_CATALOG;
    return TAIWAN_BANK_CATALOG.filter(
      (b) =>
        b.bankName.toLowerCase().includes(q) ||
        b.bankCode.includes(q) ||
        b.cards.some((c) => c.cardName.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const filteredBankCards = useMemo(() => {
    if (!selectedBank) return [];
    const q = cardSearchQuery.trim().toLowerCase();
    if (!q) return selectedBank.cards;
    return selectedBank.cards.filter(
      (c) =>
        c.cardName.toLowerCase().includes(q) ||
        (c.highlight ?? '').toLowerCase().includes(q) ||
        c.networks.some((n) => n.toLowerCase().includes(q))
    );
  }, [selectedBank, cardSearchQuery]);

  const findOwnedCard = (bankName: string, cardName: string, network: CardNetwork) => {
    return cards.find(
      (c) =>
        c.bankName.includes(bankName) &&
        c.cardName === cardName &&
        c.network === network
    );
  };

  const isOwned = (bankName: string, cardName: string, network: CardNetwork) => {
    return Boolean(findOwnedCard(bankName, cardName, network));
  };

  const handleToggleNetworkCard = (
    bank: BankCatalogEntry,
    item: BankCardCatalogItem,
    network: CardNetwork
  ) => {
    const ownedCard = findOwnedCard(bank.bankName, item.cardName, network);
    if (ownedCard) {
      const boundPromoCount = promos.filter((p) => p.cardId === ownedCard.id).length;
      const displayName = `${item.cardName} (${network})`;
      if (boundPromoCount > 0) {
        const message = `「${displayName}」已綁定 ${boundPromoCount} 筆搶登錄活動，取消加入會一併移除這些活動，確定要取消嗎？`;
        if (Platform.OS === 'web') {
          if (window.confirm(message)) {
            deleteCard(ownedCard.id);
            showToast(`已取消加入「${displayName}」`, 'info');
          }
          return;
        }
        Alert.alert('取消加入信用卡', message, [
          { text: '保留', style: 'cancel' },
          {
            text: '確定取消',
            style: 'destructive',
            onPress: () => {
              deleteCard(ownedCard.id);
              showToast(`已取消加入「${displayName}」`, 'info');
            },
          },
        ]);
        return;
      }

      deleteCard(ownedCard.id);
      showToast(`已取消加入「${displayName}」`, 'info');
      return;
    }

    if (!canAddAnotherCard(cards, isPro)) {
      router.push({
        pathname: '/paywall',
        params: {
          reason: `免費版最多可管理 ${FREE_TIER_LIMITS.maxCards} 張信用卡，升級 Pro 即可從銀行目錄無限新增所有卡片與發卡組織！`,
        },
      });
      return;
    }

    const safeTheme =
      !isPro && isProCardTheme(item.defaultTheme) ? 'ocean' : item.defaultTheme;

    addCard({
      bankName: bank.bankName,
      cardName: item.cardName,
      network,
      theme: safeTheme,
      note: item.highlight,
    });
  };

  const handleDeleteCard = (id: string, name: string) => {
    if (Platform.OS === 'web') {
      if (window.confirm(`確定要移除「${name}」嗎？`)) {
        deleteCard(id);
      }
      return;
    }
    Alert.alert('移除信用卡', `確定要從卡片夾移除「${name}」嗎？`, [
      { text: '取消', style: 'cancel' },
      { text: '確定移除', style: 'destructive', onPress: () => deleteCard(id) },
    ]);
  };

  const handleCustomCard = () => {
    if (!canAddAnotherCard(cards, isPro)) {
      router.push({
        pathname: '/paywall',
        params: {
          reason: `免費版最多可管理 ${FREE_TIER_LIMITS.maxCards} 張信用卡，升級 Pro 即可無限新增！`,
        },
      });
      return;
    }
    router.push('/card-editor');
  };

  return (
    <GestureHandlerRootView style={[styles.screen, { backgroundColor: colors.bg.canvas }]}>
      <Stack.Screen
        options={{
          title: selectedBank ? `${selectedBank.bankName} · 信用卡列表` : '銀行列表',
          headerLeft: () =>
            selectedBank ? (
              <Pressable
                onPress={() => {
                  setSelectedBank(null);
                  setSearchQuery('');
                  setCardSearchQuery('');
                  setExpandedCardId(null);
                }}
                hitSlop={8}
                style={[styles.headerAction, { flexDirection: 'row', alignItems: 'center', gap: 2 }]}>
                <ChevronLeft
                  size={iconSize.md}
                  color={colors.text.primary}
                  strokeWidth={strokeWidth}
                />
                <Text style={[type.body, { color: colors.text.primary }]}>銀行列表</Text>
              </Pressable>
            ) : (
              <Pressable
                onPress={() => safeGoBack('/cards')}
                hitSlop={8}
                style={styles.headerAction}>
                <Text style={[type.body, { color: colors.text.secondary, fontWeight: '500' }]}>
                  關閉
                </Text>
              </Pressable>
            ),
        }}
      />

      <ScrollView
        ref={scrollViewRef}
        key={selectedBank ? selectedBank.bankCode : 'bank-list'}
        scrollEnabled={!isDraggingCard}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[
          styles.content,
          {
            padding: space.md,
            paddingBottom: insets.bottom + space.xl,
            gap: space.md,
          },
        ]}>

        {!selectedBank ? (
          <>
            <View
              style={[
                styles.searchBox,
                {
                  backgroundColor: colors.bg.surfaceSubtle,
                  borderColor: colors.border.subtle,
                  borderRadius: radius.sm,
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
                placeholder="搜尋銀行名稱、代碼或信用卡名稱..."
                placeholderTextColor={colors.text.tertiary}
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

            {cards.length > 0 ? (
              <AppCard variant="subtle" style={{ gap: space.sm, overflow: 'visible' }}>
                <View style={styles.rowBetween}>
                  <Text style={[type.caption, { color: colors.text.secondary }]}>
                    目前已登錄 {cards.length} 張卡片
                    {!isPro ? `（免費上限 ${FREE_TIER_LIMITS.maxCards} 張）` : ''}
                  </Text>
                  {cards.length > 1 ? (
                    <Text style={[type.micro, { color: colors.text.tertiary }]}>
                      拖曳左側調整順序
                    </Text>
                  ) : null}
                </View>
                <View style={{ gap: OWNED_ROW_GAP }}>
                  {cards.map((c, idx) => (
                    <DraggableOwnedCardRow
                      key={c.id}
                      card={c}
                      index={idx}
                      totalCount={cards.length}
                      activeDragIndex={activeDragIndex}
                      hoverDragIndex={hoverDragIndex}
                      dragTranslationY={dragTranslationY}
                      onDragActiveChange={handleDragActiveChange}
                      onCommitReorder={handleCommitReorder}
                      onDelete={() => handleDeleteCard(c.id, c.cardName)}
                    />
                  ))}
                </View>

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
              </AppCard>
            ) : null}

            <View style={{ gap: space.sm }}>
              {filteredBanks.map((bank) => (
                <Pressable
                  key={bank.bankCode}
                  onPress={() => {
                    setSelectedBank(bank);
                    setCardSearchQuery('');
                    setExpandedCardId(null);
                  }}>
                  <AppCard style={styles.bankRow}>
                    <View
                      style={[
                        styles.bankCodePill,
                        {
                          backgroundColor: colors.brand.soft,
                          borderRadius: radius.sm,
                        },
                      ]}>
                      <Text
                        style={[
                          type.caption,
                          {
                            color: colors.brand.onSoft,
                            fontWeight: '700',
                            fontVariant: ['tabular-nums'],
                          },
                        ]}>
                        {bank.bankCode}
                      </Text>
                    </View>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={[type.headline, { color: colors.text.primary }]}>
                        {bank.bankName}
                      </Text>
                      <Text style={[type.micro, { color: colors.text.secondary }]}>
                        收錄 {bank.cards.length} 款卡別
                      </Text>
                    </View>
                    <ChevronRight
                      size={iconSize.md}
                      color={colors.text.tertiary}
                      strokeWidth={strokeWidth}
                    />
                  </AppCard>
                </Pressable>
              ))}
            </View>

            <AppButton
              variant="outline"
              label="找不到想加的銀行？手動自訂新增卡片"
              onPress={handleCustomCard}
              icon={
                <Plus
                  size={iconSize.sm}
                  color={colors.text.primary}
                  strokeWidth={strokeWidth}
                />
              }
            />
          </>
        ) : (

          <>
            <View
              style={[
                styles.searchBox,
                {
                  backgroundColor: colors.bg.surfaceSubtle,
                  borderColor: colors.border.subtle,
                  borderRadius: radius.sm,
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
                value={cardSearchQuery}
                onChangeText={setCardSearchQuery}
                placeholder={`搜尋 ${selectedBank.bankName} 卡別或組織 (如 JCB / VISA)...`}
                placeholderTextColor={colors.text.tertiary}
                style={[
                  { fontSize: type.body.fontSize, fontWeight: type.body.fontWeight },
                  styles.searchInput,
                  { color: colors.text.primary },
                ]}
              />
              {cardSearchQuery ? (
                <Pressable onPress={() => setCardSearchQuery('')} hitSlop={8}>
                  <X
                    size={iconSize.sm}
                    color={colors.text.secondary}
                    strokeWidth={strokeWidth}
                  />
                </Pressable>
              ) : null}
            </View>

            <Text style={[type.caption, { color: colors.text.secondary }]}>
              點擊加入卡片，再點一次即可取消
            </Text>

            <View style={{ gap: space.sm }}>
              {filteredBankCards.map((item) => {
                const isMulti = item.networks.length > 1;
                const isExpanded = expandedCardId === item.id;
                const singleNet = item.networks[0];
                const singleOwned = !isMulti && isOwned(selectedBank.bankName, item.cardName, singleNet);
                const ownedNetCount = item.networks.filter((net) =>
                  isOwned(selectedBank.bankName, item.cardName, net)
                ).length;
                const hasAnyOwned = singleOwned || (isMulti && ownedNetCount > 0);

                return (
                  <AppCard key={item.id} style={{ gap: space.sm }}>
                    <Pressable
                      onPress={() => {
                        if (isMulti) {
                          setExpandedCardId((prev) => (prev === item.id ? null : item.id));
                        } else {
                          handleToggleNetworkCard(selectedBank, item, singleNet);
                        }
                      }}
                      style={styles.bankRow}>
                      <View
                        style={[
                          styles.cardIconWell,
                          {
                            backgroundColor: colors.bg.surfaceSubtle,
                            borderRadius: radius.full,
                          },
                        ]}>
                        <CreditCardIcon
                          size={iconSize.md}
                          color={colors.brand.primary}
                          strokeWidth={strokeWidth}
                        />
                      </View>

                      <View style={{ flex: 1, gap: 4 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xs, flexWrap: 'wrap' }}>
                          <Text style={[type.headline, { color: colors.text.primary }]}>
                            {item.cardName}
                          </Text>
                          {isMulti && ownedNetCount > 0 ? (
                            <View
                              style={[
                                styles.netPill,
                                {
                                  backgroundColor: colors.status.successSoft,
                                  borderRadius: radius.full,
                                },
                              ]}>
                              <Text
                                style={[
                                  type.micro,
                                  {
                                    color: colors.status.success,
                                    fontWeight: '700',
                                    fontVariant: ['tabular-nums'],
                                  },
                                ]}>
                                已加入 {ownedNetCount}/{item.networks.length}
                              </Text>
                            </View>
                          ) : null}
                        </View>
                        {item.highlight ? (
                          <Text style={[type.micro, { color: colors.text.secondary }]}>
                            {item.highlight}
                          </Text>
                        ) : null}
                        <View style={[styles.networkBadgesRow, { gap: space.xs }]}>
                          {item.networks.map((net) => {
                            const owned = isOwned(selectedBank.bankName, item.cardName, net);
                            return (
                              <View
                                key={net}
                                style={[
                                  styles.netPill,
                                  {
                                    backgroundColor: owned
                                      ? colors.status.successSoft
                                      : colors.bg.surfaceSubtle,
                                    borderRadius: radius.sm,
                                  },
                                ]}>
                                <Text
                                  style={[
                                    type.micro,
                                    {
                                      color: owned
                                        ? colors.status.success
                                        : colors.text.secondary,
                                      fontWeight: '600',
                                    },
                                  ]}>
                                  {owned ? `${net} 已加入` : net}
                                </Text>
                              </View>
                            );
                          })}
                        </View>
                      </View>

                      <Pressable
                        onPress={() => {
                          if (isMulti) {
                            setExpandedCardId((prev) => (prev === item.id ? null : item.id));
                          } else {
                            handleToggleNetworkCard(selectedBank, item, singleNet);
                          }
                        }}
                        hitSlop={8}
                        style={[
                          styles.addPlusBtn,
                          {
                            backgroundColor: hasAnyOwned
                              ? colors.status.successSoft
                              : colors.brand.soft,
                            borderRadius: radius.full,
                          },
                        ]}>
                        {hasAnyOwned ? (
                          <Check
                            size={iconSize.md}
                            color={colors.status.success}
                            strokeWidth={strokeWidth}
                          />
                        ) : (
                          <Plus
                            size={iconSize.md}
                            color={colors.brand.onSoft}
                            strokeWidth={strokeWidth}
                          />
                        )}
                      </Pressable>
                    </Pressable>

                    {isMulti && isExpanded ? (
                      <View
                        style={[
                          styles.networkChooser,
                          {
                            borderTopColor: colors.border.subtle,
                            paddingTop: space.sm,
                            gap: space.sm,
                          },
                        ]}>
                        <Text style={[type.caption, { color: colors.text.secondary }]}>
                          選擇發卡組織版本（再點一次已加入項目即可取消）：
                        </Text>
                        <View style={[styles.networkBadgesRow, { gap: space.sm }]}>
                          {item.networks.map((net) => {
                            const owned = isOwned(selectedBank.bankName, item.cardName, net);
                            return (
                              <Pressable
                                key={net}
                                onPress={() => handleToggleNetworkCard(selectedBank, item, net)}
                                style={[
                                  styles.networkActionBtn,
                                  {
                                    backgroundColor: owned
                                      ? colors.status.successSoft
                                      : colors.brand.primary,
                                    borderRadius: radius.md,
                                    gap: space.xs,
                                  },
                                ]}>
                                {owned ? (
                                  <Check
                                    size={14}
                                    color={colors.status.success}
                                    strokeWidth={strokeWidth}
                                  />
                                ) : (
                                  <Plus
                                    size={14}
                                    color={colors.brand.onPrimary}
                                    strokeWidth={strokeWidth}
                                  />
                                )}
                                <Text
                                  style={[
                                    type.caption,
                                    {
                                      color: owned
                                        ? colors.status.success
                                        : colors.brand.onPrimary,
                                      fontWeight: '600',
                                    },
                                  ]}>
                                  {net}
                                </Text>
                              </Pressable>
                            );
                          })}
                        </View>
                      </View>
                    ) : null}
                  </AppCard>
                );
              })}
            </View>

            <AppButton
              variant="outline"
              label={`沒有看到想找的${selectedBank.bankName}卡？自訂新增`}
              onPress={handleCustomCard}
              icon={
                <Plus
                  size={iconSize.sm}
                  color={colors.text.primary}
                  strokeWidth={strokeWidth}
                />
              }
            />
          </>
        )}
      </ScrollView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  headerAction: {
    minHeight: 44,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  content: {
    maxWidth: 680,
    width: '100%',
    alignSelf: 'center',
  },
  searchBox: {
    height: 48,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    paddingVertical: 0,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ownedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  dragHandle: {
    width: 44,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallIconBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 48,
  },
  bankCodePill: {
    minWidth: 44,
    height: 32,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardIconWell: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  networkBadgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  netPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  addPlusBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  networkChooser: {
    borderTopWidth: 1,
  },
  networkActionBtn: {
    minHeight: 40,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
