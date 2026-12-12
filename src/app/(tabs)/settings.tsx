import { router, useFocusEffect } from 'expo-router';
import {
  Bell,
  CalendarPlus,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Copy,
  CreditCard,
  Crown,
  Download,
  ExternalLink,
  FileText,
  Info,
  Lightbulb,
  MessageCircle,
  Moon,
  Palette,
  PlusCircle,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Smartphone,
  Sun,
  Trash2,
  Wrench,
} from 'lucide-react-native';
import React, { useCallback, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/app-button';
import { AppCard } from '@/components/app-card';
import {
  APP_COLOR_PRESET_LIST,
  useDesignSystem,
} from '@/constants/design-system';
import recommendedCardsJson from '@/data/recommended-cards.json';
import { usePromoStore } from '@/store/promo-store';
import type { AppearanceMode } from '@/types/models';
import { LEGAL_URLS, TAIWAN_BANK_CATALOG } from '@/utils/bank-catalog';
import { formatDateTimeZh, formatOffsetLabel } from '@/utils/promo-engine';
import {
  getFullScenarioCardPool,
  type RecommendedCardsCatalog,
} from '@/utils/recommended-cards';
import {
  countQuotaTrackedPromos,
  FREE_TIER_LIMITS,
} from '@/utils/subscription';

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
    promos,
    wishes,
    isPro,
    subscription,
    permissionStatus,
    scheduledPlan,
    scheduledNativeCount,
    requestPermission,
    triggerTestNotification,
    exportCalendarIcs,
    copyBackupJson,
    importBackupJson,
    resyncNotifications,
    syncRemotePromoTemplates,
    subscribeToPlan,
    resetToDemoData,
    downgradeToFreePreview,
    addCardsBatch,
    clearAllCards,
    clearAllPromos,
    openRegistrationUrl,
    copyQuickText,
    showToast,
  } = usePromoStore();

  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [alarmsExpanded, setAlarmsExpanded] = useState(false);
  const [toolsExpanded, setToolsExpanded] = useState(false);
  const [managerExpanded, setManagerExpanded] = useState(false);
  const [showRestoreBox, setShowRestoreBox] = useState(false);
  const [restoreText, setRestoreText] = useState('');
  const [restoreError, setRestoreError] = useState<string | null>(null);
  const [contactExpanded, setContactExpanded] = useState(false);

  useFocusEffect(
    useCallback(() => {
      scrollViewRef.current?.scrollTo({ y: 0, animated: false });
    }, [])
  );

  const openPaywall = (reason?: string) => {
    router.push({
      pathname: '/paywall',
      params: reason ? { reason } : undefined,
    });
  };

  const handleConfirmReset = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('確定要恢復為預設範例信用卡與活動資料嗎？')) {
        resetToDemoData();
      }
      return;
    }
    Alert.alert(
      '恢復預設範例資料',
      '這會將目前的卡片與優惠重置為內建台灣信用卡範例，確定執行嗎？',
      [
        { text: '取消', style: 'cancel' },
        { text: '確定重置', style: 'destructive', onPress: resetToDemoData },
      ]
    );
  };

  const handleAddAllCatalogCards = () => {
    const allInputs = TAIWAN_BANK_CATALOG.flatMap((bank) =>
      bank.cards.flatMap((item) =>
        item.networks.map((network) => ({
          bankName: bank.bankName,
          cardName: item.cardName,
          network,
          theme: item.defaultTheme,
          note: item.highlight,
        }))
      )
    );
    addCardsBatch(allInputs);
  };

  const handleAddAllFeaturedCards = () => {
    const catalog = recommendedCardsJson as RecommendedCardsCatalog;
    const pool = getFullScenarioCardPool(catalog.cards).filter(
      (c) => c.bankCode !== 'EPAY'
    );
    addCardsBatch(
      pool.map((c) => ({
        bankName: c.bankName,
        cardName: c.cardName,
        network: c.network,
        theme: c.theme,
        note: c.highlights[0],
      }))
    );
  };

  const handleConfirmClearAllCards = () => {
    if (cards.length === 0 && promos.length === 0) {
      showToast('目前卡夾已經是空的', 'info');
      return;
    }
    const message = `確定要移除全部 ${cards.length} 張信用卡及綁定的 ${promos.length} 筆搶登錄活動嗎？此操作無法復原。`;
    if (Platform.OS === 'web') {
      if (window.confirm(message)) {
        clearAllCards();
      }
      return;
    }
    Alert.alert('移除所有卡片', message, [
      { text: '取消', style: 'cancel' },
      { text: '確定全部移除', style: 'destructive', onPress: clearAllCards },
    ]);
  };

  const handleConfirmClearAllPromos = () => {
    if (promos.length === 0) {
      showToast('目前沒有任何搶登錄活動', 'info');
      return;
    }
    const message = `確定要清空全部 ${promos.length} 筆搶登錄活動嗎？（信用卡會保留）`;
    if (Platform.OS === 'web') {
      if (window.confirm(message)) {
        clearAllPromos();
      }
      return;
    }
    Alert.alert('清空所有活動', message, [
      { text: '取消', style: 'cancel' },
      { text: '確定清空', style: 'destructive', onPress: clearAllPromos },
    ]);
  };

  const handleImportSubmit = () => {
    const res = importBackupJson(restoreText);
    if (res.ok) {
      setRestoreText('');
      setRestoreError(null);
      setShowRestoreBox(false);
    } else {
      setRestoreError(res.message);
    }
  };

  const handleOpenLineOfficial = async () => {
    await openRegistrationUrl(LEGAL_URLS.lineOfficialUrl);
  };

  const permBadge =
    permissionStatus === 'granted'
      ? {
          label: `已開啟 · ${scheduledPlan.length} 筆`,
          color: colors.status.success,
          bg: colors.status.successSoft,
        }
      : permissionStatus === 'web'
        ? {
            label: `${scheduledPlan.length} 筆排程`,
            color: colors.brand.onSoft,
            bg: colors.brand.soft,
          }
        : {
            label: '尚未開啟推播',
            color: colors.status.warning,
            bg: colors.status.warningSoft,
          };

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: colors.bg.canvas }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        ref={scrollViewRef}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + space.md,
            paddingBottom: insets.bottom + 112,
            paddingHorizontal: space.md,
            gap: space.md,
          },
        ]}>

        <View>
          <Text style={[type.title, { color: colors.text.primary }]}>設定</Text>
        </View>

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
              <MessageCircle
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
                LINE 官方帳號：{LEGAL_URLS.lineOfficialId}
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
                若您遇到提醒異常、銀行網址失效，或有功能許願與合作建議，歡迎直接透過 LINE 官方帳號（{LEGAL_URLS.lineOfficialId}）與我們聯繫！
              </Text>
              <View style={[styles.rowInline, { gap: space.sm, flexWrap: 'wrap' }]}>
                <AppButton
                  variant="primary"
                  label="開啟 LINE 官方帳號"
                  onPress={() => void handleOpenLineOfficial()}
                  icon={
                    <MessageCircle
                      size={iconSize.sm}
                      color={colors.brand.onPrimary}
                      strokeWidth={strokeWidth}
                    />
                  }
                />
                <AppButton
                  variant="outline"
                  label={`複製 ID (${LEGAL_URLS.lineOfficialId})`}
                  onPress={() =>
                    void copyQuickText(LEGAL_URLS.lineOfficialId, 'LINE 官方帳號 ID')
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

        <AppCard padding="none">
          <Pressable
            onPress={() => setAlarmsExpanded((prev) => !prev)}
            style={[styles.menuRow, { padding: space.md }]}>
            <View
              style={[
                styles.menuIconWell,
                { backgroundColor: colors.brand.soft, borderRadius: radius.full },
              ]}>
              <Bell
                size={iconSize.md}
                color={colors.brand.onSoft}
                strokeWidth={strokeWidth}
              />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[type.headline, { color: colors.text.primary }]}>
                鬧鐘排程與提醒工具
              </Text>
              <Text style={[type.caption, { color: colors.text.secondary }]}>
                開搶前自動響鈴、3 秒測試與行事曆匯出
              </Text>
            </View>
            <View
              style={[
                styles.statusPill,
                { backgroundColor: permBadge.bg, borderRadius: radius.full },
              ]}>
              <Text
                style={[
                  type.micro,
                  styles.tabular,
                  { color: permBadge.color, fontWeight: '700' },
                ]}>
                {permBadge.label}
              </Text>
            </View>
            {alarmsExpanded ? (
              <ChevronUp
                size={iconSize.sm}
                color={colors.text.tertiary}
                strokeWidth={strokeWidth}
              />
            ) : (
              <ChevronDown
                size={iconSize.sm}
                color={colors.text.tertiary}
                strokeWidth={strokeWidth}
              />
            )}
          </Pressable>

          {alarmsExpanded ? (
            <View
              style={[
                styles.drawerBody,
                {
                  borderTopColor: colors.border.subtle,
                  padding: space.md,
                  gap: space.sm,
                },
              ]}>
              {permissionStatus !== 'granted' && permissionStatus !== 'web' ? (
                <AppButton
                  variant="primary"
                  label="開啟推播權限"
                  onPress={() => void requestPermission()}
                />
              ) : null}

              <View style={[styles.btnRow, { gap: space.sm }]}>
                <AppButton
                  variant="secondary"
                  label="3 秒測試"
                  onPress={() => void triggerTestNotification()}
                  icon={
                    <Bell
                      size={iconSize.sm}
                      color={colors.text.primary}
                      strokeWidth={strokeWidth}
                    />
                  }
                  style={{ flex: 1 }}
                />
                <AppButton
                  variant="outline"
                  label="重新同步"
                  onPress={() => void resyncNotifications()}
                  icon={
                    <RefreshCw
                      size={iconSize.sm}
                      color={colors.text.primary}
                      strokeWidth={strokeWidth}
                    />
                  }
                  style={{ flex: 1 }}
                />
              </View>

              <AppButton
                variant="outline"
                label="匯出至行事曆"
                onPress={() => {
                  if (!isPro) {
                    openPaywall(
                      '「匯出至系統行事曆」為 Pro 專業版功能，升級 Pro 即可一鍵匯入！'
                    );
                    return;
                  }
                  void exportCalendarIcs();
                }}
                icon={
                  isPro ? (
                    <CalendarPlus
                      size={iconSize.sm}
                      color={colors.brand.primary}
                      strokeWidth={strokeWidth}
                    />
                  ) : (
                    <Crown
                      size={iconSize.sm}
                      color={colors.status.warning}
                      strokeWidth={strokeWidth}
                    />
                  )
                }
              />

              <AppButton
                variant="secondary"
                label="手動瀏覽／補搜銀行登錄活動"
                onPress={() => router.push('/card-promo-sync')}
                icon={
                  <Search
                    size={iconSize.sm}
                    color={colors.brand.onSoft}
                    strokeWidth={strokeWidth}
                  />
                }
              />

              {Platform.OS !== 'web' ? (
                <Text
                  style={[
                    type.micro,
                    styles.tabular,
                    { color: colors.text.secondary },
                  ]}>
                  已預約未來提醒 {scheduledPlan.length} 筆（系統佇列{' '}
                  {scheduledNativeCount} 筆）
                </Text>
              ) : null}

              {scheduledPlan.length === 0 ? (
                <Text
                  style={[
                    type.caption,
                    { color: colors.text.tertiary, textAlign: 'center', paddingVertical: space.sm },
                  ]}>
                  目前沒有即將觸發的鬧鐘排程
                </Text>
              ) : (
                <View
                  style={{
                    backgroundColor: colors.bg.surfaceSubtle,
                    borderRadius: radius.md,
                    overflow: 'hidden',
                  }}>
                  {scheduledPlan.slice(0, 20).map((item, idx) => {
                    const isLast = idx === Math.min(scheduledPlan.length, 20) - 1;
                    return (
                      <View
                        key={item.id}
                        style={[
                          styles.alarmRow,
                          {
                            paddingHorizontal: space.sm,
                            paddingVertical: 10,
                            borderBottomWidth: isLast ? 0 : StyleSheet.hairlineWidth,
                            borderBottomColor: colors.border.subtle,
                            gap: space.sm,
                          },
                        ]}>
                        <Clock
                          size={15}
                          color={colors.brand.primary}
                          strokeWidth={strokeWidth}
                        />
                        <View style={{ flex: 1, gap: 2 }}>
                          <Text
                            style={[
                              type.caption,
                              { color: colors.text.primary, fontWeight: '600' },
                            ]}
                            numberOfLines={1}>
                            {item.title}
                          </Text>
                          <Text
                            style={[
                              type.micro,
                              styles.tabular,
                              { color: colors.text.secondary },
                            ]}>
                            {formatDateTimeZh(new Date(item.triggerDateIso))}
                          </Text>
                        </View>
                        <View
                          style={[
                            styles.offsetPill,
                            {
                              backgroundColor:
                                item.offsetMinutes === 0
                                  ? colors.status.errorSoft
                                  : colors.brand.soft,
                              borderRadius: radius.full,
                            },
                          ]}>
                          <Text
                            style={[
                              type.micro,
                              {
                                color:
                                  item.offsetMinutes === 0
                                    ? colors.status.error
                                    : colors.brand.onSoft,
                                fontWeight: '700',
                              },
                            ]}>
                            {formatOffsetLabel(item.offsetMinutes)}
                          </Text>
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}
            </View>
          ) : null}

          <View
            style={[
              styles.divider,
              { backgroundColor: colors.border.subtle, marginHorizontal: space.md },
            ]}
          />

          <Pressable
            onPress={() => setToolsExpanded((prev) => !prev)}
            style={[styles.menuRow, { padding: space.md }]}>
            <View
              style={[
                styles.menuIconWell,
                { backgroundColor: colors.bg.surfaceSubtle, borderRadius: radius.full },
              ]}>
              <Wrench
                size={iconSize.md}
                color={colors.brand.primary}
                strokeWidth={strokeWidth}
              />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[type.headline, { color: colors.text.primary }]}>
                資料備份、還原與會員方案
              </Text>
              <Text style={[type.caption, { color: colors.text.secondary }]}>
                {isPro
                  ? subscription.planId === 'new_user_trial'
                    ? '新戶 14 天免費 Pro 試用中'
                    : 'Pro 專業版會員'
                  : `免費版 · 卡片 ${cards.length}/${FREE_TIER_LIMITS.maxCards} 張`}
              </Text>
            </View>
            {toolsExpanded ? (
              <ChevronUp
                size={iconSize.sm}
                color={colors.text.tertiary}
                strokeWidth={strokeWidth}
              />
            ) : (
              <ChevronDown
                size={iconSize.sm}
                color={colors.text.tertiary}
                strokeWidth={strokeWidth}
              />
            )}
          </Pressable>

          {toolsExpanded ? (
            <View
              style={[
                styles.drawerBody,
                {
                  borderTopColor: colors.border.subtle,
                  padding: space.md,
                  gap: space.sm,
                },
              ]}>
              <Text style={[type.caption, { color: colors.text.secondary }]}>
                {isPro
                  ? subscription.planId === 'new_user_trial'
                    ? '目前方案：新戶 14 天免費 Pro 試用中（全功能解鎖）'
                    : '目前方案：Pro 專業版會員（全功能解鎖）'
                  : `目前方案：免費版（卡片 ${cards.length}/${FREE_TIER_LIMITS.maxCards} · 活動 ${promos.length}/${FREE_TIER_LIMITS.maxPromos} · 額度追蹤 ${countQuotaTrackedPromos(promos)}/${FREE_TIER_LIMITS.maxQuotaTrackedPromos}）`}
              </Text>

              <View style={[styles.btnRow, { gap: space.sm }]}>
                <AppButton
                  variant="primary"
                  label={isPro ? '查看訂閱狀態' : '升級 Pro 專業版'}
                  onPress={() => openPaywall()}
                  icon={
                    <Crown
                      size={iconSize.sm}
                      color={colors.brand.onPrimary}
                      strokeWidth={strokeWidth}
                    />
                  }
                  style={{ flex: 1 }}
                />
                {isPro ? (
                  <AppButton
                    variant="secondary"
                    label="切回免費預覽"
                    onPress={downgradeToFreePreview}
                  />
                ) : null}
              </View>

              <View style={[styles.btnRow, { gap: space.sm }]}>
                <AppButton
                  variant="secondary"
                  label="複製備份資料"
                  onPress={() => {
                    if (!isPro) {
                      openPaywall('「資料備份與還原」為 Pro 專業版功能，升級 Pro 即可安心備份！');
                      return;
                    }
                    void copyBackupJson();
                  }}
                  icon={
                    <Copy
                      size={iconSize.sm}
                      color={colors.text.primary}
                      strokeWidth={strokeWidth}
                    />
                  }
                  style={{ flex: 1 }}
                />
                <AppButton
                  variant="outline"
                  label={showRestoreBox ? '收起還原框' : '貼上還原'}
                  onPress={() => {
                    if (!isPro) {
                      openPaywall('「資料備份與還原」為 Pro 專業版功能，升級 Pro 即可安心還原！');
                      return;
                    }
                    setShowRestoreBox((v) => !v);
                  }}
                  icon={
                    <Download
                      size={iconSize.sm}
                      color={colors.text.primary}
                      strokeWidth={strokeWidth}
                    />
                  }
                  style={{ flex: 1 }}
                />
              </View>

              {showRestoreBox ? (
                <View style={{ gap: space.xs }}>
                  <TextInput
                    value={restoreText}
                    onChangeText={(t) => {
                      setRestoreText(t);
                      setRestoreError(null);
                    }}
                    placeholder="貼上先前複製的備份文字..."
                    placeholderTextColor={colors.text.tertiary}
                    multiline
                    style={[
                      type.caption,
                      styles.restoreInput,
                      {
                        backgroundColor: colors.bg.surfaceSubtle,
                        color: colors.text.primary,
                        borderColor: restoreError
                          ? colors.status.error
                          : colors.border.subtle,
                        borderRadius: radius.sm,
                      },
                    ]}
                  />
                  {restoreError ? (
                    <Text style={[type.micro, { color: colors.status.error }]}>
                      {restoreError}
                    </Text>
                  ) : null}
                  <AppButton
                    variant="primary"
                    label="確認匯入還原"
                    onPress={handleImportSubmit}
                  />
                </View>
              ) : null}

              <AppButton
                variant="danger"
                label="重置為預設範例資料"
                onPress={handleConfirmReset}
                icon={
                  <RotateCcw
                    size={iconSize.sm}
                    color={colors.status.error}
                    strokeWidth={strokeWidth}
                  />
                }
              />
            </View>
          ) : null}

          <View
            style={[
              styles.divider,
              { backgroundColor: colors.border.subtle, marginHorizontal: space.md },
            ]}
          />

          <Pressable
            onPress={() => setManagerExpanded((prev) => !prev)}
            style={[styles.menuRow, { padding: space.md }]}>
            <View
              style={[
                styles.menuIconWell,
                { backgroundColor: colors.bg.surfaceSubtle, borderRadius: radius.full },
              ]}>
              <SlidersHorizontal
                size={iconSize.md}
                color={colors.brand.primary}
                strokeWidth={strokeWidth}
              />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[type.headline, { color: colors.text.primary }]}>
                工作管理員
              </Text>
              <Text style={[type.caption, { color: colors.text.secondary }]}>
                批次新增全部卡片、移除所有卡片與狀態管理
              </Text>
            </View>
            {managerExpanded ? (
              <ChevronUp
                size={iconSize.sm}
                color={colors.text.tertiary}
                strokeWidth={strokeWidth}
              />
            ) : (
              <ChevronDown
                size={iconSize.sm}
                color={colors.text.tertiary}
                strokeWidth={strokeWidth}
              />
            )}
          </Pressable>

          {managerExpanded ? (
            <View
              style={[
                styles.drawerBody,
                {
                  borderTopColor: colors.border.subtle,
                  padding: space.md,
                  gap: space.sm,
                },
              ]}>
              <View
                style={{
                  backgroundColor: colors.bg.surfaceSubtle,
                  borderRadius: radius.md,
                  paddingHorizontal: space.sm,
                  paddingVertical: space.xs,
                }}>
                <Text
                  style={[
                    type.micro,
                    styles.tabular,
                    { color: colors.text.secondary, fontWeight: '600' },
                  ]}>
                  目前狀態：卡片 {cards.length} 張 · 活動 {promos.length} 筆 · 排程{' '}
                  {scheduledPlan.length} 筆 · {isPro ? 'Pro 權限' : '免費版'}
                </Text>
              </View>

              <View style={[styles.btnRow, { gap: space.sm }]}>
                <AppButton
                  variant="primary"
                  label="新增全部卡片"
                  onPress={handleAddAllCatalogCards}
                  icon={
                    <PlusCircle
                      size={iconSize.sm}
                      color={colors.brand.onPrimary}
                      strokeWidth={strokeWidth}
                    />
                  }
                  style={{ flex: 1 }}
                />
                <AppButton
                  variant="secondary"
                  label="新增精選回饋卡"
                  onPress={handleAddAllFeaturedCards}
                  icon={
                    <CreditCard
                      size={iconSize.sm}
                      color={colors.text.primary}
                      strokeWidth={strokeWidth}
                    />
                  }
                  style={{ flex: 1 }}
                />
              </View>

              <View style={[styles.btnRow, { gap: space.sm }]}>
                <AppButton
                  variant="outline"
                  label="強制同步雲端範本"
                  onPress={() => void syncRemotePromoTemplates()}
                  icon={
                    <RefreshCw
                      size={iconSize.sm}
                      color={colors.text.primary}
                      strokeWidth={strokeWidth}
                    />
                  }
                  style={{ flex: 1 }}
                />
                <AppButton
                  variant="outline"
                  label={isPro ? '切回免費版測試' : '一鍵解鎖 Pro 測試'}
                  onPress={() => {
                    if (isPro) {
                      downgradeToFreePreview();
                    } else {
                      subscribeToPlan('pro_yearly');
                    }
                  }}
                  icon={
                    <Crown
                      size={iconSize.sm}
                      color={colors.status.warning}
                      strokeWidth={strokeWidth}
                    />
                  }
                  style={{ flex: 1 }}
                />
              </View>

              <View style={[styles.btnRow, { gap: space.sm }]}>
                <AppButton
                  variant="danger"
                  label="移除所有卡片"
                  onPress={handleConfirmClearAllCards}
                  icon={
                    <Trash2
                      size={iconSize.sm}
                      color={colors.status.error}
                      strokeWidth={strokeWidth}
                    />
                  }
                  style={{ flex: 1 }}
                />
                <AppButton
                  variant="danger"
                  label="清空所有活動"
                  onPress={handleConfirmClearAllPromos}
                  icon={
                    <Trash2
                      size={iconSize.sm}
                      color={colors.status.error}
                      strokeWidth={strokeWidth}
                    />
                  }
                  style={{ flex: 1 }}
                />
              </View>
            </View>
          ) : null}
        </AppCard>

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
    </KeyboardAvoidingView>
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
  statusPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  drawerBody: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  btnRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  alarmRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  offsetPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  restoreInput: {
    minHeight: 84,
    padding: 10,
    borderWidth: 1,
    textAlignVertical: 'top',
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
