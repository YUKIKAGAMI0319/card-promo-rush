import React from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { useDesignSystem } from '@/constants/design-system';

interface AppCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  variant?: 'surface' | 'elevated' | 'subtle' | 'hero';
  padding?: 'none' | 'md' | 'lg';
}

/**
 * Platform-neutral card surface strictly following DESIGN_SYSTEM.md:
 * Uses background contrast + 1px subtle border + soft light-mode elevation (zero BlurView).
 */
export function AppCard({
  children,
  style,
  variant = 'surface',
  padding = 'md',
}: AppCardProps) {
  const { colors, radius, space, cardShadow, heroShadow } = useDesignSystem();

  const backgroundColor =
    variant === 'hero'
      ? colors.brand.primary
      : variant === 'elevated'
        ? colors.bg.surfaceElevated
        : variant === 'subtle'
          ? colors.bg.surfaceSubtle
          : colors.bg.surface;

  const borderRadius = variant === 'hero' ? radius.xl : radius.lg;
  const paddingValue =
    padding === 'none' ? 0 : padding === 'lg' ? space.lg : space.md;

  return (
    <View
      style={[
        styles.base,
        {
          backgroundColor,
          borderRadius,
          padding: paddingValue,
          borderColor: variant === 'hero' ? colors.brand.primary : colors.border.subtle,
          borderWidth: variant === 'hero' ? 0 : 1,
          boxShadow: variant === 'hero' ? heroShadow : cardShadow,
        },
        style,
      ]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    overflow: 'hidden',
  },
});
