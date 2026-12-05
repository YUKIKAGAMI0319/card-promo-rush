import * as Linking from 'expo-linking';
import { router, useFocusEffect } from 'expo-router';
import {
  Check,
  ChevronRight,
  Copy,
  CreditCard,
  ExternalLink,
  FileText,
  Info,
  Lightbulb,
  Mail,
  Moon,
  Palette,
  PlusCircle,
  Smartphone,
  Sun,
} from 'lucide-react-native';
import React, { useCallback, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/app-button';
import { AppCard } from '@/components/app-card';
import {
  APP_COLOR_PRESET_LIST,
  useDesignSystem,
} from '@/constants/design-system';
import { usePromoStore } from '@/store/promo-store';
import type { AppearanceMode } from '@/types/models';
import { LEGAL_URLS } from '@/utils/bank-catalog';
import { FREE_TIER_LIMITS } from '@/utils/subscription';

const APPEARANCE_OPTIONS: { key: AppearanceMode; label: string }[] = [
  { key: 'system', label: '跟隨系統' },
  { key: 'light', label: '淺色' },
  { key: 'dark', label: '深色' },
];

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const {
    colors,
    radius,
    space,
    type,
    iconSize,
    strokeWidth,
    colorPresetId,
    appearanceMode,
    setColorPresetId,
    setAppearanceMode,
  } = useDesignSystem();

  const {
    cards,
    wishes,
    isPro,
    openRegistrationUrl,
    copyQuickText,
    showToast,
  } = usePromoStore();

  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [contactExpanded, setContactExpanded] = useState(false);

  useFocusEffect(
    useCallback(() => {
      scrollViewRef.current?.scrollTo({ y: 0, animated: false });
    }, [])
  );

  const handleEmailContact = async () => {
    const subject = encodeURIComponent('[卡優惠搶登錄] 問題回報與聯絡我們');
    const body = encodeURIComponent(
      `您好，我想回報或詢問以下問題：\n\n（請在此輸入您的問題）\n\n---\nApp 版本：1.0.0\n裝置平台：${Platform.OS}`
    );
    const mailUrl = `mailto:${LEGAL_URLS.supportEmail}?subject=${subject}&body=${body}`;
    try {
      await Linking.openURL(mailUrl);
    } catch {
      await copyQuickText(LEGAL_URLS.supportEmail, '客服信箱');
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg.canvas }]}>
      <ScrollView
        ref={scrollViewRef}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + space.md,
            paddingBottom: insets.bottom + 112,
            paddingHorizontal: space.md,
            gap: space.md,
          },
        ]}>
        {/* Header */}
        <View style={{ gap: 2 }}>
          <Text style={[type.title, { color: colors.text.primary }]}>設定</Text>
          <Text style={[type.caption, { color: colors.text.secondary }]}>
            外觀主題、信用卡目錄管理與支援資訊
          </Text>
        </View>

        {/* 1. APP 顏色主題與深淺外觀 */}
        <AppCard style={{ gap: space.md }}>
          <View style={[styles.rowInline, { gap: space.sm }]}>
            <Palette
              size={iconSize.md}
              color={colors.brand.primary}
              strokeWidth={strokeWidth}
            />
            <Text style={[type.headline, { color: colors.text.primary }]}>
              APP 顏色主題
            </Text>
          </View>

          {/* 5 Color Presets */}
          <View style={[styles.presetGrid, { gap: space.sm }]}>
            {APP_COLOR_PRESET_LIST.map((preset) => {
              const selected = colorPresetId === preset.id;
              return (
                <Pressable
                  key={preset.id}
                  onPress={() => {
                    setColorPresetId(preset.id);
                    showToast(`已切換主題色：${preset.name}`, 'info');
                  }}
                  style={[
                    styles.presetChip,
                    {
                      backgroundColor: selected
                        ? colors.brand.soft
                        : colors.bg.surfaceSubtle,
                      borderColor: selected
                        ? colors.brand.primary
                        : colors.border.subtle,
                      borderWidth: selected ? 1.5 : 1,
                      borderRadius: radius.md,
                      gap: space.sm,
                    },
                  ]}>
                  <View
                    style={[
                      styles.swatchDot,
                      {
                        backgroundColor: preset.previewPrimary,
                        borderRadius: radius.full,
                      },
                    ]}>
                    {selected ? (
                      <Check
                        size={12}
                        color={colors.brand.onPrimary}
                        strokeWidth={2.5}
                      />
                    ) : null}
                  </View>
                  <Text
                    style={[
                      type.caption,
                      {
                        color: selected
                          ? colors.brand.onSoft
                          : colors.text.primary,
                        fontWeight: selected ? '600' : '500',
                      },
                    ]}>
                    {preset.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Appearance Mode: System / Light / Dark */}
          <View style={{ gap: space.xs }}>
            <Text style={[type.caption, { color: colors.text.secondary }]}>
              深淺外觀模式
            </Text>
            <View
              style={[
                styles.segmentedBar,
                { backgroundColor: colors.bg.surfaceSubtle, borderRadius: radius.md },
              ]}>
              {APPEARANCE_OPTIONS.map((opt) => {
                const active = appearanceMode === opt.key;
                return (
                  <Pressable
                    key={opt.key}
                    onPress={() => setAppearanceMode(opt.key)}
                    style={[
                      styles.segmentBtn,
                      {
                        backgroundColor: active
                          ? colors.brand.primary
                          : 'transparent',
                        borderRadius: radius.sm,
                        gap: space.xs,
                      },
                    ]}>
                    {opt.key === 'light' ? (
                      <Sun
                        size={14}
                        color={active ? colors.brand.onPrimary : colors.text.secondary}
                        strokeWidth={strokeWidth}
                      />
                    ) : opt.key === 'dark' ? (
                      <Moon
                        size={14}
                        color={active ? colors.brand.onPrimary : colors.text.secondary}
                        strokeWidth={strokeWidth}
                      />
                    ) : (
                      <Smartphone
                        size={14}
                        color={active ? colors.brand.onPrimary : colors.text.secondary}
                        strokeWidth={strokeWidth}
                      />
                    )}
                    <Text
                      style={[
                        type.caption,
                        {
                          color: active
                            ? colors.brand.onPrimary
                            : colors.text.secondary,
                          fontWeight: active ? '600' : '500',
                        },
                      ]}>
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </AppCard>

        {/* 2. 信用卡管理（銀行目錄選卡 / 手動自訂） */}
        <AppCard padding="none">
          <Pressable
            onPress={() => router.push('/bank-catalog')}
            style={[styles.menuRow, { padding: space.md }]}>
            <View
              style={[
                styles.menuIconWell,
                { backgroundColor: colors.brand.soft, borderRadius: radius.full },
              ]}>
              <CreditCard
                size={iconSize.md}
                color={colors.brand.onSoft}
                strokeWidth={strokeWidth}
              />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[type.headline, { color: colors.text.primary }]}>
                信用卡管理（銀行列表挑選）
              </Text>
              <Text style={[type.caption, { color: colors.text.secondary }]}>
                目前 {cards.length} 張卡
                {!isPro ? `（免費額度 ${FREE_TIER_LIMITS.maxCards} 張）` : '（無限）'}
                · 支援 VISA / JCB / Mastercard
              </Text>
            </View>
            <ChevronRight
              size={iconSize.md}
              color={colors.text.tertiary}
              strokeWidth={strokeWidth}
            />
          </Pressable>

          <View
            style={[
              styles.divider,
              { backgroundColor: colors.border.subtle, marginLeft: 72 },
            ]}
          />

          <Pressable
            onPress={() => router.push('/card-editor')}
            style={[styles.menuRow, { padding: space.md }]}>
            <View
              style={[
                styles.menuIconWell,
                { backgroundColor: colors.bg.surfaceSubtle, borderRadius: radius.full },
              ]}>
              <PlusCircle
                size={iconSize.md}
                color={colors.brand.primary}
                strokeWidth={strokeWidth}
              />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[type.headline, { color: colors.text.primary }]}>
                手動自訂新增信用卡
              </Text>
              <Text style={[type.caption, { color: colors.text.secondary }]}>
                自由輸入發卡銀行、卡名、卡號末四碼與備註
              </Text>
            </View>
            <ChevronRight
              size={iconSize.md}
              color={colors.text.tertiary}
              strokeWidth={strokeWidth}
            />
          </Pressable>
        </AppCard>

        {/* 3, 4, 5. 關於 APP / 聯絡我們 / 功能許願 */}
        <AppCard padding="none">
          <Pressable
            onPress={() => router.push('/about-app')}
            style={[styles.menuRow, { padding: space.md }]}>
            <View
              style={[
                styles.menuIconWell,
                { backgroundColor: colors.bg.surfaceSubtle, borderRadius: radius.full },
              ]}>
              <Info
                size={iconSize.md}
                color={colors.brand.primary}
                strokeWidth={strokeWidth}
              />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[type.headline, { color: colors.text.primary }]}>
                關於 APP（系統備註說明）
              </Text>
              <Text style={[type.caption, { color: colors.text.secondary }]}>
                提醒運作說明、隱私原則與使用小技巧
              </Text>
            </View>
            <ChevronRight
              size={iconSize.md}
              color={colors.text.tertiary}
              strokeWidth={strokeWidth}
            />
          </Pressable>

          <View
            style={[
              styles.divider,
              { backgroundColor: colors.border.subtle, marginLeft: 72 },
            ]}
          />

          <Pressable
            onPress={() => setContactExpanded((v) => !v)}
            style={[styles.menuRow, { padding: space.md }]}>
            <View
              style={[
                styles.menuIconWell,
                { backgroundColor: colors.bg.surfaceSubtle, borderRadius: radius.full },
              ]}>
              <Mail
                size={iconSize.md}
                color={colors.brand.primary}
                strokeWidth={strokeWidth}
              />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[type.headline, { color: colors.text.primary }]}>
                聯絡我們
              </Text>
              <Text style={[type.caption, { color: colors.text.secondary }]}>
                {LEGAL_URLS.supportEmail}
              </Text>
            </View>
            <ChevronRight
              size={iconSize.md}
              color={colors.text.tertiary}
              strokeWidth={strokeWidth}
            />
          </Pressable>

          {contactExpanded ? (
            <View
              style={[
                styles.contactPanel,
                {
                  backgroundColor: colors.bg.surfaceSubtle,
                  padding: space.md,
                  gap: space.sm,
                },
              ]}>
              <Text style={[type.caption, { color: colors.text.secondary }]}>
                若您遇到提醒異常、銀行網址失效，或有商務與合作建議，歡迎隨時來信與我們聯繫！
              </Text>
              <View style={[styles.rowInline, { gap: space.sm, flexWrap: 'wrap' }]}>
                <AppButton
                  variant="primary"
                  label="寄送 Email"
                  onPress={() => void handleEmailContact()}
                  icon={
                    <Mail
                      size={iconSize.sm}
                      color={colors.brand.onPrimary}
                      strokeWidth={strokeWidth}
                    />
                  }
                />
                <AppButton
                  variant="outline"
                  label="複製客服信箱"
                  onPress={() =>
                    void copyQuickText(LEGAL_URLS.supportEmail, '客服信箱')
                  }
                  icon={
                    <Copy
                      size={iconSize.sm}
                      color={colors.text.primary}
                      strokeWidth={strokeWidth}
                    />
                  }
                />
              </View>
            </View>
          ) : null}

          <View
            style={[
              styles.divider,
              { backgroundColor: colors.border.subtle, marginLeft: 72 },
            ]}
          />

          <Pressable
            onPress={() => router.push('/feature-wish')}
            style={[styles.menuRow, { padding: space.md }]}>
            <View
              style={[
                styles.menuIconWell,
                { backgroundColor: colors.bg.surfaceSubtle, borderRadius: radius.full },
              ]}>
              <Lightbulb
                size={iconSize.md}
                color={colors.brand.primary}
                strokeWidth={strokeWidth}
              />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[type.headline, { color: colors.text.primary }]}>
                功能許願
              </Text>
              <Text style={[type.caption, { color: colors.text.secondary }]}>
                想增加哪些銀行卡別或搶優惠功能？
                {wishes.length > 0 ? `（已送出 ${wishes.length} 筆）` : ''}
              </Text>
            </View>
            <ChevronRight
              size={iconSize.md}
              color={colors.text.tertiary}
              strokeWidth={strokeWidth}
            />
          </Pressable>
        </AppCard>

        {/* 6. 使用條款（依作業系統顯示各自專屬條款） */}
        <AppCard padding="none">
          <Pressable
            onPress={() =>
              void openRegistrationUrl(
                Platform.OS === 'android'
                  ? LEGAL_URLS.androidTerms
                  : LEGAL_URLS.iosTerms
              )
            }
            style={[styles.menuRow, { padding: space.md }]}>
            <View
              style={[
                styles.menuIconWell,
                { backgroundColor: colors.bg.surfaceSubtle, borderRadius: radius.full },
              ]}>
              <FileText
                size={iconSize.md}
                color={colors.brand.primary}
                strokeWidth={strokeWidth}
              />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[type.headline, { color: colors.text.primary }]}>
                使用條款
              </Text>
              <Text style={[type.micro, { color: colors.text.secondary }]} numberOfLines={1}>
                {Platform.OS === 'android'
                  ? 'Google Play 服務條款'
                  : 'Apple 標準使用者授權合約（Standard EULA）'}
              </Text>
            </View>
            <ExternalLink
              size={iconSize.sm}
              color={colors.text.tertiary}
              strokeWidth={strokeWidth}
            />
          </Pressable>
        </AppCard>

        <Text
          style={[
            type.micro,
            { color: colors.text.tertiary, textAlign: 'center', marginTop: space.sm },
          ]}>
          卡優惠搶登錄 v1.0.0 · 資料 100% 儲存於本機裝置
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scrollContent: {
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },
  rowInline: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  presetChip: {
    minHeight: 42,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  swatchDot: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentedBar: {
    flexDirection: 'row',
    padding: 4,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 64,
  },
  menuIconWell: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    height: 1,
  },
  contactPanel: {},
});
