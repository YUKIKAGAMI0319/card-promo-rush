import { AlertTriangle, CheckCircle2, Info } from 'lucide-react-native';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Elevation, useDesignSystem } from '@/constants/design-system';

export interface ToastMessage {
  id: number;
  text: string;
  tone?: 'success' | 'info' | 'warning';
}

export function ToastBanner({
  toast,
  onDismiss,
}: {
  toast: ToastMessage | null;
  onDismiss: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { colors, radius, space, type, iconSize, strokeWidth } = useDesignSystem();

  if (!toast) return null;

  const bg =
    toast.tone === 'warning'
      ? colors.status.warning
      : toast.tone === 'info'
        ? colors.brand.primary
        : colors.status.success;

  const IconComp =
    toast.tone === 'warning'
      ? AlertTriangle
      : toast.tone === 'info'
        ? Info
        : CheckCircle2;

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.wrapper,
        {
          bottom: Platform.OS === 'web' ? 84 : Math.max(insets.bottom + 76, 88),
        },
      ]}>
      <Pressable
        onPress={onDismiss}
        style={[
          styles.pill,
          {
            backgroundColor: bg,
            borderRadius: radius.full,
            paddingHorizontal: space.md,
            paddingVertical: 12,
            gap: space.sm,
            boxShadow: Elevation.toast,
          },
        ]}>
        <IconComp
          size={iconSize.sm}
          color={colors.brand.onPrimary}
          strokeWidth={strokeWidth}
        />
        <Text style={[type.caption, { color: colors.brand.onPrimary, flexShrink: 1 }]}>
          {toast.text}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 9999,
    alignItems: 'center',
  },
  pill: {
    maxWidth: 520,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
