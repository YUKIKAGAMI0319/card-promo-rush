import React, { useCallback, useEffect, useMemo } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useDesignSystem } from '@/constants/design-system';

export interface DismissibleBottomSheetProps {
  visible: boolean;
  onClose: () => void;

  header?: React.ReactNode;
  children: React.ReactNode;

  avoidKeyboard?: boolean;

  sheetStyle?: StyleProp<ViewStyle>;
}

const DISMISS_DRAG_Y_THRESHOLD = 85;
const DISMISS_VELOCITY_Y_THRESHOLD = 650;
const DISMISS_SWIPE_X_THRESHOLD = 90;
const DISMISS_VELOCITY_X_THRESHOLD = 600;
const LEFT_EDGE_SWIPE_WIDTH = 36;
const SNAP_BACK_SPRING = { damping: 24, stiffness: 320, mass: 0.6 };

export function DismissibleBottomSheet({
  visible,
  onClose,
  header,
  children,
  avoidKeyboard = false,
  sheetStyle,
}: DismissibleBottomSheetProps) {
  const insets = useSafeAreaInsets();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const { colors, radius, space, overlayColor } = useDesignSystem();

  const translateY = useSharedValue(0);
  const translateX = useSharedValue(0);

  const handleClose = useCallback(() => {
    onClose();
  }, [onClose]);

  const handlePullGesture = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetY(8)
        .failOffsetX([-18, 18])
        .onUpdate((e) => {
          translateY.set(Math.max(0, e.translationY));
        })
        .onEnd((e) => {
          if (
            e.translationY > DISMISS_DRAG_Y_THRESHOLD ||
            e.velocityY > DISMISS_VELOCITY_Y_THRESHOLD
          ) {
            translateY.set(
              withTiming(
                Math.max(360, windowHeight * 0.6),
                { duration: 170 },
                (finished) => {
                  if (finished) {
                    runOnJS(handleClose)();
                  }
                }
              )
            );
          } else {
            translateY.set(withSpring(0, SNAP_BACK_SPRING));
          }
        }),
    [handleClose, translateY, windowHeight]
  );

  const leftEdgeSwipeGesture = useMemo(
    () =>
      Gesture.Pan()
        .hitSlop({ left: 0, width: LEFT_EDGE_SWIPE_WIDTH })
        .activeOffsetX(14)
        .failOffsetY([-12, 12])
        .onUpdate((e) => {
          translateX.set(Math.max(0, e.translationX));
        })
        .onEnd((e) => {
          if (
            e.translationX > DISMISS_SWIPE_X_THRESHOLD ||
            e.velocityX > DISMISS_VELOCITY_X_THRESHOLD
          ) {
            translateX.set(
              withTiming(
                Math.max(360, windowWidth),
                { duration: 180 },
                (finished) => {
                  if (finished) {
                    runOnJS(handleClose)();
                  }
                }
              )
            );
          } else {
            translateX.set(withSpring(0, SNAP_BACK_SPRING));
          }
        }),
    [handleClose, translateX, windowWidth]
  );

  useEffect(() => {
    if (visible) {
      translateY.set(0);
      translateX.set(0);
    }
  }, [visible, translateY, translateX]);

  const animatedSheetStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.get() },
      { translateX: translateX.get() },
    ],
  }));

  const sheetContent = (
    <>
      <Pressable style={styles.backdrop} onPress={handleClose} />
      <GestureDetector gesture={leftEdgeSwipeGesture}>
        <Animated.View
          style={[
            styles.sheetContainer,
            {
              backgroundColor: colors.bg.surfaceElevated,
              borderTopLeftRadius: radius.xl,
              borderTopRightRadius: radius.xl,
              paddingHorizontal: space.md,
              paddingBottom: Math.max(insets.bottom, space.md),
              gap: space.sm,
            },
            sheetStyle,
            animatedSheetStyle,
          ]}>

          <GestureDetector gesture={handlePullGesture}>
            <View style={[styles.dragRegion, { gap: space.xs }]}>
              <View style={styles.handleHitArea}>
                <View
                  style={[
                    styles.handleBar,
                    {
                      backgroundColor: colors.border.subtle,
                      borderRadius: radius.full,
                    },
                  ]}
                />
              </View>
              {header}
            </View>
          </GestureDetector>

          {children}
        </Animated.View>
      </GestureDetector>
    </>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}>
      <GestureHandlerRootView style={styles.root}>
        {avoidKeyboard ? (
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={[styles.overlay, { backgroundColor: overlayColor }]}>
            {sheetContent}
          </KeyboardAvoidingView>
        ) : (
          <View style={[styles.overlay, { backgroundColor: overlayColor }]}>
            {sheetContent}
          </View>
        )}
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    flex: 1,
  },
  sheetContainer: {
    maxHeight: '86%',
    overflow: 'hidden',
  },
  dragRegion: {
    paddingTop: 2,
  },
  handleHitArea: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 12,
    paddingBottom: 8,
  },
  handleBar: {
    width: 42,
    height: 4.5,
  },
});
