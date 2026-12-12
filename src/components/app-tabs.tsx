import {
  Tabs,
  TabList,
  type TabListProps,
  TabSlot,
  TabTrigger,
  type TabTriggerSlotProps,
} from 'expo-router/ui';
import { BadgePercent, CreditCard, Search, Settings, Zap } from 'lucide-react-native';
import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useDesignSystem } from '@/constants/design-system';
import { usePromoStore } from '@/store/promo-store';
import {
  getPeriodKey,
  getQuotaStatus,
  isRegisteredForPeriod,
} from '@/utils/promo-engine';

export default function AppTabs() {
  const { promos } = usePromoStore();

  const pendingBadge = useMemo(() => {
    const now = new Date();
    const count = promos.filter((p) => {
      if (!p.enabled) return false;
      const quota = getQuotaStatus(p, now.getFullYear());
      if (quota.isExhausted) return false;
      return !isRegisteredForPeriod(p, getPeriodKey(p, now));
    }).length;
    return count > 0 ? (count > 9 ? '9+' : String(count)) : undefined;
  }, [promos]);

  return (
    <Tabs>
      <TabSlot style={styles.slot} />
      <TabList asChild>
        <UnifiedTabBar>
          <TabTrigger name="index" href="/" asChild>
            <TabItemButton
              label="搶優惠"
              iconName="rush"
              badge={pendingBadge}
            />
          </TabTrigger>
          <TabTrigger name="cards" href="/cards" asChild>
            <TabItemButton label="信用卡" iconName="cards" />
          </TabTrigger>
          <TabTrigger name="rewards" href="/rewards" asChild>
            <TabItemButton label="找回饋" iconName="rewards" />
          </TabTrigger>
          <TabTrigger name="discover" href="/discover" asChild>
            <TabItemButton label="找好卡" iconName="discover" />
          </TabTrigger>
          <TabTrigger name="settings" href="/settings" asChild>
            <TabItemButton label="設定" iconName="settings" />
          </TabTrigger>
        </UnifiedTabBar>
      </TabList>
    </Tabs>
  );
}

function UnifiedTabBar({ children, ...props }: TabListProps) {
  const insets = useSafeAreaInsets();
  const { colors, space } = useDesignSystem();

  return (
    <View {...props} style={styles.barOuter}>
      <View
        style={[
          styles.barSurface,
          {
            backgroundColor: colors.bg.surfaceElevated,
            borderTopColor: colors.border.subtle,
            paddingTop: space.sm,
            paddingBottom: Math.max(insets.bottom, space.sm),
            paddingHorizontal: space.md,
          },
        ]}>
        <View style={styles.barInner}>{children}</View>
      </View>
    </View>
  );
}

function TabItemButton({
  label,
  iconName,
  badge,
  isFocused,
  ref: _ref,
  ...props
}: TabTriggerSlotProps & {
  label: string;
  iconName: 'rush' | 'cards' | 'rewards' | 'discover' | 'settings';
  badge?: string;
}) {
  const { colors, radius, space, type, iconSize, strokeWidth } = useDesignSystem();

  const IconComp =
    iconName === 'rush'
      ? Zap
      : iconName === 'cards'
        ? CreditCard
        : iconName === 'rewards'
          ? BadgePercent
          : iconName === 'discover'
            ? Search
            : Settings;

  const iconColor = isFocused ? colors.brand.onSoft : colors.text.secondary;
  const labelColor = isFocused ? colors.text.primary : colors.text.secondary;

  return (
    <Pressable {...props} style={styles.tabPressable}>
      <View style={[styles.tabContent, { gap: space.xs }]}>
        <View
          style={[
            styles.iconPill,
            {
              borderRadius: radius.full,
              backgroundColor: isFocused ? colors.brand.soft : 'transparent',
            },
          ]}>
          <IconComp
            size={iconSize.md}
            color={iconColor}
            strokeWidth={strokeWidth}
          />
          {badge ? (
            <View
              style={[
                styles.badgeDot,
                {
                  backgroundColor: colors.status.error,
                  borderRadius: radius.full,
                },
              ]}>
              <Text
                style={[
                  type.micro,
                  styles.badgeText,
                  { color: colors.brand.onPrimary },
                ]}>
                {badge}
              </Text>
            </View>
          ) : null}
        </View>
        <Text
          style={[
            type.micro,
            {
              color: labelColor,
              fontWeight: isFocused ? '600' : '500',
            },
          ]}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  slot: {
    flex: 1,
  },
  barOuter: {
    width: '100%',
  },
  barSurface: {
    borderTopWidth: 1,
    alignItems: 'center',
  },
  barInner: {
    flexDirection: 'row',
    maxWidth: 560,
    width: '100%',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  tabPressable: {
    flex: 1,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPill: {
    width: 56,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badgeDot: {
    position: 'absolute',
    top: -2,
    right: 6,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 10,
    lineHeight: 12,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
