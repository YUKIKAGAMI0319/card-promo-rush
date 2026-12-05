import React from 'react';
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  type ViewStyle,
} from 'react-native';

import { useDesignSystem } from '@/constants/design-system';

interface AppButtonProps {
  label: string;
  onPress: () => void;
  icon?: React.ReactNode;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'fab';
}

/**
 * Platform-neutral button enforcing DESIGN_SYSTEM.md min 48px touch target,
 * semantic tokens, and 8pt spacing.
 */
export function AppButton({
  label,
  onPress,
  icon,
  disabled = false,
  style,
  variant = 'primary',
}: AppButtonProps) {
  const { colors, radius, space, type, fabShadow } = useDesignSystem();

  const bg =
    variant === 'primary'
      ? colors.brand.primary
      : variant === 'fab'
        ? colors.brand.soft
        : variant === 'secondary'
          ? colors.bg.surfaceSubtle
          : variant === 'danger'
            ? colors.status.errorSoft
            : colors.bg.surfaceElevated;

  const textColor =
    variant === 'primary'
      ? colors.brand.onPrimary
      : variant === 'fab'
        ? colors.brand.onSoft
        : variant === 'danger'
          ? colors.status.error
          : colors.text.primary;

  const borderColor =
    variant === 'outline'
      ? colors.border.subtle
      : variant === 'danger'
        ? colors.status.error
        : 'transparent';

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: bg,
          borderRadius: variant === 'fab' ? radius.lg : radius.md,
          borderColor,
          borderWidth: variant === 'outline' || variant === 'danger' ? 1 : 0,
          paddingHorizontal: variant === 'fab' ? space.lg : space.md,
          gap: space.sm,
          opacity: disabled ? 0.45 : pressed ? 0.86 : 1,
          boxShadow: variant === 'fab' ? fabShadow : undefined,
        },
        style,
      ]}>
      {icon}
      <Text
        style={[
          type.headline,
          { color: textColor },
        ]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    minWidth: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
