import { SlidersHorizontal } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useDesignSystem } from '@/constants/design-system';
import type { CreditCard } from '@/types/models';
import { CARD_NETWORK_STYLES, CARD_THEMES } from '@/utils/seed-data';

interface CreditCardVisualProps {
  card: CreditCard;
  promoCount?: number;
  exhaustedCount?: number;
  compact?: boolean;
  selected?: boolean;
  onPress?: () => void;
  onEditPress?: () => void;
}

export function CreditCardVisual({
  card,
  promoCount = 0,
  exhaustedCount = 0,
  compact = false,
  selected = false,
  onPress,
  onEditPress,
}: CreditCardVisualProps) {
  const { colors, radius, space, type, iconSize, strokeWidth, heroShadow } =
    useDesignSystem();
  const palette = CARD_THEMES[card.theme] ?? CARD_THEMES.ocean;

  const content = (
    <View
      style={[
        styles.cardContainer,
        compact
          ? [styles.compactContainer, { padding: space.md, borderRadius: radius.lg }]
          : [styles.fullContainer, { padding: space.lg, borderRadius: radius.xl }],
        {
          backgroundColor: palette.primaryBg,
          borderColor: selected ? colors.brand.primary : palette.border,
          borderWidth: selected ? 2 : 1,
          boxShadow: compact ? undefined : heroShadow,
        },
      ]}>
      {/* Soft luminous satin orbs */}
      <View
        style={[
          styles.accentOrb,
          { backgroundColor: palette.secondaryBg },
        ]}
      />
      <View
        style={[
          styles.accentOrbSecondary,
          { backgroundColor: palette.secondaryBg },
        ]}
      />

      {/* Header row */}
      <View style={styles.topRow}>
        <View style={[styles.bankWrap, { gap: space.xs }]}>
          <Text
            style={[type.caption, { color: palette.subTextColor }]}
            numberOfLines={1}>
            {card.bankName}
          </Text>
          <Text
            style={[
              compact ? type.headline : type.title,
              { color: palette.textColor },
            ]}
            numberOfLines={1}>
            {card.cardName}
          </Text>
        </View>

        {onEditPress ? (
          <Pressable
            onPress={onEditPress}
            hitSlop={8}
            style={[
              styles.editBtn,
              {
                backgroundColor: palette.badgeBg,
                borderRadius: radius.full,
              },
            ]}>
            <SlidersHorizontal
              size={iconSize.sm}
              color={palette.textColor}
              strokeWidth={strokeWidth}
            />
          </Pressable>
        ) : (
          <View
            style={[
              styles.chipVisual,
              {
                borderColor: palette.border,
                backgroundColor: palette.badgeBg,
                borderRadius: radius.sm,
              },
            ]}
          />
        )}
      </View>

      {/* Bottom row */}
      <View style={[styles.bottomRow, { gap: space.sm }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
          <Text
            style={[
              type.body,
              styles.cardNumber,
              { color: palette.textColor },
            ]}
            selectable>
            {card.lastFour ? `••••  ${card.lastFour}` : '••••  卡片管理'}
          </Text>
          {card.network ? (
            <View
              style={[
                styles.countBadge,
                {
                  backgroundColor:
                    CARD_NETWORK_STYLES[card.network]?.bg ?? palette.badgeBg,
                  borderColor:
                    CARD_NETWORK_STYLES[card.network]?.border ?? palette.border,
                  borderWidth: 1,
                  borderRadius: radius.sm,
                },
              ]}>
              <Text
                style={[
                  type.micro,
                  {
                    color:
                      CARD_NETWORK_STYLES[card.network]?.text ?? palette.textColor,
                    fontWeight: '700',
                    letterSpacing: 0.5,
                  },
                ]}>
                {card.network}
              </Text>
            </View>
          ) : null}
        </View>

        {!compact && (
          <View style={[styles.badgesRow, { gap: space.sm }]}>
            <View
              style={[
                styles.countBadge,
                {
                  backgroundColor: palette.badgeBg,
                  borderRadius: radius.full,
                },
              ]}>
              <Text
                style={[
                  type.micro,
                  styles.tabular,
                  { color: palette.textColor },
                ]}>
                {promoCount} 個活動
              </Text>
            </View>
            {exhaustedCount > 0 && (
              <View
                style={[
                  styles.countBadge,
                  {
                    backgroundColor: colors.status.warningSoft,
                    borderRadius: radius.full,
                  },
                ]}>
                <Text
                  style={[
                    type.micro,
                    styles.tabular,
                    { color: colors.status.warning },
                  ]}>
                  {exhaustedCount} 項今年額滿
                </Text>
              </View>
            )}
          </View>
        )}
      </View>

      {!compact && card.note ? (
        <Text
          style={[type.caption, { color: palette.subTextColor }]}
          numberOfLines={1}>
          {card.note}
        </Text>
      ) : null}
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [pressed && { opacity: 0.92 }]}>
        {content}
      </Pressable>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  cardContainer: {
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'space-between',
  },
  fullContainer: {
    minHeight: 164,
    gap: 16,
  },
  compactContainer: {
    minHeight: 112,
    width: 212,
    gap: 12,
  },
  accentOrb: {
    position: 'absolute',
    width: 184,
    height: 184,
    borderRadius: 92,
    right: -46,
    top: -62,
    opacity: 0.45,
  },
  accentOrbSecondary: {
    position: 'absolute',
    width: 132,
    height: 132,
    borderRadius: 66,
    left: -38,
    bottom: -56,
    opacity: 0.28,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  bankWrap: {
    flex: 1,
  },
  chipVisual: {
    width: 32,
    height: 22,
    borderWidth: 1,
  },
  editBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  cardNumber: {
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    letterSpacing: 1,
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  countBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
