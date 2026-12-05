import { DarkTheme, DefaultTheme, router, Stack, ThemeProvider } from 'expo-router';
import * as Notifications from 'expo-notifications';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { ToastBanner } from '@/components/toast-banner';
import { DesignSystemProvider, useDesignSystem } from '@/constants/design-system';
import { PromoStoreProvider, usePromoStore } from '@/store/promo-store';

void SplashScreen.preventAutoHideAsync();

function AppRuntimeBridge() {
  const { isHydrated, openRegistrationUrl, toast, dismissToast } = usePromoStore();
  const handledNotificationIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (isHydrated) {
      void SplashScreen.hideAsync();
    }
  }, [isHydrated]);

  useEffect(() => {
    if (Platform.OS === 'web') return;

    const handleNotificationResponse = (response: Notifications.NotificationResponse | null) => {
      if (!response) return;
      const notifId = response.notification.request.identifier;
      if (handledNotificationIdsRef.current.has(notifId)) return;
      handledNotificationIdsRef.current.add(notifId);

      const data = response.notification.request.content.data as
        | { promoId?: string; registrationUrl?: string }
        | undefined;

      if (data?.registrationUrl) {
        void openRegistrationUrl(data.registrationUrl);
      } else if (data?.promoId) {
        router.push({ pathname: '/promo-editor', params: { id: data.promoId } });
      }
    };

    void Notifications.getLastNotificationResponseAsync().then(handleNotificationResponse);

    const subscription =
      Notifications.addNotificationResponseReceivedListener(handleNotificationResponse);

    return () => subscription.remove();
  }, [openRegistrationUrl]);

  return <ToastBanner toast={toast} onDismiss={dismissToast} />;
}

function ThemedRootNavigator() {
  const { isDark, colors } = useDesignSystem();

  const navTheme = isDark
    ? {
        ...DarkTheme,
        colors: {
          ...DarkTheme.colors,
          background: colors.bg.canvas,
          card: colors.bg.surfaceElevated,
          text: colors.text.primary,
          border: colors.border.subtle,
          primary: colors.brand.primary,
        },
      }
    : {
        ...DefaultTheme,
        colors: {
          ...DefaultTheme.colors,
          background: colors.bg.canvas,
          card: colors.bg.surfaceElevated,
          text: colors.text.primary,
          border: colors.border.subtle,
          primary: colors.brand.primary,
        },
      };

  return (
    <ThemeProvider value={navTheme}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <PromoStoreProvider>
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.bg.surfaceElevated },
            headerTintColor: colors.text.primary,
            headerShadowVisible: false,
          }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="promo-editor"
            options={{ presentation: 'modal', title: '搶優惠活動設定' }}
          />
          <Stack.Screen
            name="card-editor"
            options={{ presentation: 'modal', title: '信用卡設定' }}
          />
          <Stack.Screen
            name="bank-catalog"
            options={{ presentation: 'modal', title: '銀行列表' }}
          />
          <Stack.Screen
            name="card-promo-sync"
            options={{ presentation: 'modal', title: '搜尋已登錄卡片活動' }}
          />
          <Stack.Screen
            name="paywall"
            options={{ presentation: 'modal', title: '升級卡優惠 Pro' }}
          />
          <Stack.Screen
            name="about-app"
            options={{ presentation: 'modal', title: '系統備註說明' }}
          />
          <Stack.Screen
            name="feature-wish"
            options={{ presentation: 'modal', title: '功能許願' }}
          />
        </Stack>
        <AppRuntimeBridge />
      </PromoStoreProvider>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <DesignSystemProvider>
        <ThemedRootNavigator />
      </DesignSystemProvider>
    </GestureHandlerRootView>
  );
}
