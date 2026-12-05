import { AlertCircle, Inbox, RefreshCw } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppCard } from '@/components/app-card';
import { useDesignSystem } from '@/constants/design-system';

export function AppSkeletonList({ count = 3 }: { count?: number }) {
  const { colors, radius, space } = useDesignSystem();

  return (
    <View style={{ gap: space.sm }}>
      {Array.from({ length: count }).map((_, idx) => (
        <AppCard key={idx} style={{ gap: space.sm }}>
          <View style={styles.skeletonRow}>
            <View
              style={[
                styles.skeletonCircle,
                { backgroundColor: colors.bg.surfaceSubtle, borderRadius: radius.full },
              ]}
            />
            <View style={{ flex: 1, gap: space.sm }}>
              <View
                style={[
                  styles.skeletonLineLg,
                  { backgroundColor: colors.bg.surfaceSubtle, borderRadius: radius.sm },
                ]}
              />
              <View
                style={[
                  styles.skeletonLineSm,
                  { backgroundColor: colors.bg.surfaceSubtle, borderRadius: radius.sm },
                ]}
              />
            </View>
          </View>
        </AppCard>
      ))}
    </View>
  );
}

export function AppEmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { colors, radius, space, type, iconSize, strokeWidth } = useDesignSystem();

  return (
    <AppCard style={[styles.centerBox, { paddingVertical: space.xl, gap: space.sm }]}>
      <View
        style={[
          styles.iconWell,
          { backgroundColor: colors.brand.soft, borderRadius: radius.full },
        ]}>
        <Inbox
          size={iconSize.lg}
          color={colors.brand.onSoft}
          strokeWidth={strokeWidth}
        />
      </View>
      <Text style={[type.headline, { color: colors.text.primary, textAlign: 'center' }]}>
        {title}
      </Text>
      <Text style={[type.body, { color: colors.text.secondary, textAlign: 'center' }]}>
        {description}
      </Text>
      {actionLabel && onAction ? (
        <AppButton
          label={actionLabel}
          onPress={onAction}
          variant="secondary"
          style={{ marginTop: space.sm }}
        />
      ) : null}
    </AppCard>
  );
}

export function AppErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  const { colors, radius, space, type, iconSize, strokeWidth } = useDesignSystem();

  return (
    <AppCard style={[styles.centerBox, { paddingVertical: space.xl, gap: space.sm }]}>
      <View
        style={[
          styles.iconWell,
          { backgroundColor: colors.status.errorSoft, borderRadius: radius.full },
        ]}>
        <AlertCircle
          size={iconSize.lg}
          color={colors.status.error}
          strokeWidth={strokeWidth}
        />
      </View>
      <Text style={[type.headline, { color: colors.text.primary, textAlign: 'center' }]}>
        讀取資料時發生異常
      </Text>
      <Text style={[type.body, { color: colors.text.secondary, textAlign: 'center' }]}>
        {message}
      </Text>
      {onRetry ? (
        <AppButton
          label="重新整理"
          onPress={onRetry}
          variant="outline"
          icon={
            <RefreshCw
              size={iconSize.sm}
              color={colors.text.primary}
              strokeWidth={strokeWidth}
            />
          }
          style={{ marginTop: space.sm }}
        />
      ) : null}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  skeletonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  skeletonCircle: {
    width: 44,
    height: 44,
  },
  skeletonLineLg: {
    height: 16,
    width: '68%',
  },
  skeletonLineSm: {
    height: 12,
    width: '44%',
  },
  centerBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWell: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
