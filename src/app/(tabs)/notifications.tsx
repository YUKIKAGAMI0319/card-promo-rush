import { router, useFocusEffect } from 'expo-router';
import {
  Bell,
  CalendarPlus,
  Clock,
  Copy,
  Crown,
  Download,
  Minus,
  PieChart,
  Plus,
  RefreshCw,
  RotateCcw,
} from 'lucide-react-native';
import React, { useCallback, useMemo, useRef, useState } from 'react';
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
import { useDesignSystem } from '@/constants/design-system';
import { usePromoStore } from '@/store/promo-store';
import {
  formatDateTimeZh,
  formatOffsetLabel,
  getQuotaStatus,
} from '@/utils/promo-engine';
import {
  countQuotaTrackedPromos,
  FREE_TIER_LIMITS,
} from '@/utils/subscription';

export default function NotificationsAndQuotaScreen() {
  const insets = useSafeAreaInsets();
  const { colors, radius, space, type, iconSize, strokeWidth } = useDesignSystem();

  const {
    cards,
    promos,
    isPro,
    subscription,
    scheduledPlan,
    scheduledNativeCount,
    permissionStatus,
    requestPermission,
    triggerTestNotification,
    exportCalendarIcs,
    copyBackupJson,
    importBackupJson,
    adjustManualYearlyQuota,
    resyncNotifications,
    resetToDemoData,
    downgradeToFreePreview,
  } = usePromoStore();

  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [showRestoreBox, setShowRestoreBox] = useState(false);

  useFocusEffect(
    useCallback(() => {
      scrollViewRef.current?.scrollTo({ y: 0, animated: false });
    }, [])
  );
  const [restoreText, setRestoreText] = useState('');
  const [restoreError, setRestoreError] = useState<string | null>(null);

  const currentYear = new Date().getFullYear();
  const cardMap = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards]);

  const limitedPromos = useMemo(
    () => promos.filter((p) => p.quotaType !== 'unlimited' && (p.maxQuota ?? 0) > 0),
    [promos]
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

  const permBadge =
    permissionStatus === 'granted'
      ? { label: '已授權開啟', color: colors.status.success, bg: colors.status.successSoft }
      : permissionStatus === 'web'
        ? { label: '網頁預覽模式', color: colors.brand.onSoft, bg: colors.brand.soft }
        : { label: '尚未開啟權限', color: colors.status.warning, bg: colors.status.warningSoft };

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
        {/* Header */}
        <View style={{ gap: 2 }}>
          <Text style={[type.title, { color: colors.text.primary }]}>排程與額度</Text>
          <Text style={[type.caption, { color: colors.text.secondary }]}>
            本地推播鬧鐘 · 行事曆雙保險 · 年度上限追蹤
          </Text>
        </View>

        {/* Section 0: Membership Card */}
        <AppCard style={{ gap: space.sm }}>
          <View style={styles.sectionHeaderRow}>
            <View style={[styles.titleWithIcon, { gap: space.sm }]}>
              <Crown
                size={iconSize.md}
                color={colors.brand.primary}
                strokeWidth={strokeWidth}
              />
              <Text style={[type.headline, { color: colors.text.primary }]}>
                {isPro
                  ? subscription.planId === 'new_user_trial'
                    ? '新戶 14 天免費 Pro 試用中'
                    : subscription.planId === 'pro_yearly'
                      ? 'Pro 年訂會員（NT$300/年）'
                      : 'Pro 月訂會員（NT$40/月）'
                  : '目前方案：免費版（Free）'}
              </Text>
            </View>
            <View
              style={[
                styles.statusPill,
                {
                  backgroundColor: isPro ? colors.status.successSoft : colors.brand.soft,
                  borderRadius: radius.full,
                },
              ]}>
              <Text
                style={[
                  type.micro,
                  {
                    color: isPro ? colors.status.success : colors.brand.onSoft,
                    fontWeight: '600',
                  },
                ]}>
                {isPro
                  ? subscription.planId === 'new_user_trial'
                    ? '新戶試用中'
                    : 'Pro 已啟用'
                  : '基礎額度'}
              </Text>
            </View>
          </View>

          <Text style={[type.caption, { color: colors.text.secondary }]}>
            {isPro
              ? '已解鎖無限信用卡與活動數、最多 8 段連環倒數提醒、全卡片年度上限追蹤、行事曆匯出與備份還原。'
              : `免費額度：卡片 ${cards.length}/${FREE_TIER_LIMITS.maxCards} 張 · 活動 ${promos.length}/${FREE_TIER_LIMITS.maxPromos} 個 · 年度限額體驗 ${countQuotaTrackedPromos(promos)}/${FREE_TIER_LIMITS.maxQuotaTrackedPromos} 項`}
          </Text>

          <View style={[styles.btnRow, { gap: space.sm, marginTop: space.xs }]}>
            <AppButton
              variant="primary"
              label={
                subscription.planId === 'new_user_trial'
                  ? '立即訂閱並疊加剩餘試用天數'
                  : isPro
                    ? '查看訂閱狀態'
                    : '升級 Pro 專業版'
              }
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
        </AppCard>

        {/* Section 1: Notifications & .ics Export */}
        <AppCard style={{ gap: space.sm }}>
          <View style={styles.sectionHeaderRow}>
            <View style={[styles.titleWithIcon, { gap: space.sm }]}>
              <Bell
                size={iconSize.md}
                color={colors.brand.primary}
                strokeWidth={strokeWidth}
              />
              <Text style={[type.headline, { color: colors.text.primary }]}>
                推播提醒與行事曆雙保險
              </Text>
            </View>
            <View
              style={[
                styles.statusPill,
                { backgroundColor: permBadge.bg, borderRadius: radius.full },
              ]}>
              <Text style={[type.micro, { color: permBadge.color, fontWeight: '600' }]}>
                {permBadge.label}
              </Text>
            </View>
          </View>

          <Text style={[type.caption, { color: colors.text.secondary }]}>
            已排程 {scheduledPlan.length} 筆即將到來的提醒
            {Platform.OS !== 'web' ? `（已寫入系統佇列 ${scheduledNativeCount} 筆）` : ''}
            。亦可匯出「.ics 行事曆檔」加入系統行事曆作為雙重鬧鐘保險。
          </Text>

          <View style={[styles.btnRow, { gap: space.sm, marginTop: space.xs }]}>
            {permissionStatus !== 'granted' && permissionStatus !== 'web' ? (
              <AppButton
                variant="secondary"
                label="開啟通知權限"
                onPress={() => void requestPermission()}
              />
            ) : null}

            <AppButton
              variant="secondary"
              label="3 秒測試提醒"
              onPress={() => void triggerTestNotification()}
              icon={
                <Bell
                  size={iconSize.sm}
                  color={colors.text.primary}
                  strokeWidth={strokeWidth}
                />
              }
            />

            <AppButton
              variant="secondary"
              label="匯出行事曆 (.ics)"
              onPress={() => {
                if (!isPro) {
                  openPaywall(
                    '「匯出系統行事曆 (.ics 雙重鬧鐘保險)」為 Pro 專業版功能，升級 Pro 即可一鍵匯入！'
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
            />
          </View>
        </AppCard>

        {/* Section 2: Annual / Campaign Quota Quick Manager */}
        <AppCard style={{ gap: space.sm }}>
          <View style={[styles.titleWithIcon, { gap: space.sm }]}>
            <PieChart
              size={iconSize.md}
              color={colors.status.success}
              strokeWidth={strokeWidth}
            />
            <Text style={[type.headline, { color: colors.text.primary }]}>
              {currentYear} 單卡登錄次數上限追蹤
            </Text>
          </View>

          <Text style={[type.caption, { color: colors.text.secondary }]}>
            可直接用「－ / ＋」補登今年已使用的次數，額滿後自動暫停今年剩餘鬧鐘。
          </Text>

          {limitedPromos.length === 0 ? (
            <Text style={[type.caption, { color: colors.text.tertiary }]}>
              目前沒有設定次數上限的活動，可於編輯活動時開啟年度次數追蹤。
            </Text>
          ) : (
            <View style={{ gap: space.sm, marginTop: space.xs }}>
              {limitedPromos.map((promo) => {
                const card = cardMap.get(promo.cardId);
                const quota = getQuotaStatus(promo, currentYear);
                return (
                  <View
                    key={promo.id}
                    style={[
                      styles.quotaItemRow,
                      {
                        backgroundColor: colors.bg.surfaceSubtle,
                        borderRadius: radius.md,
                        padding: space.md,
                        gap: space.sm,
                      },
                    ]}>
                    <Pressable
                      style={{ flex: 1, gap: 2 }}
                      onPress={() =>
                        router.push({ pathname: '/promo-editor', params: { id: promo.id } })
                      }>
                      <Text style={[type.micro, { color: colors.text.secondary }]}>
                        {card ? `${card.bankName} · ${card.cardName}` : '信用卡'}
                      </Text>
                      <Text style={[type.headline, { color: colors.text.primary }]}>
                        {promo.title}
                      </Text>
                      <Text
                        style={[
                          type.caption,
                          styles.tabular,
                          {
                            color: quota.isExhausted
                              ? colors.status.warning
                              : colors.status.success,
                          },
                        ]}>
                        {quota.badgeText}
                      </Text>
                    </Pressable>

                    <View style={[styles.stepperWrap, { gap: space.sm }]}>
                      <Pressable
                        onPress={() => adjustManualYearlyQuota(promo.id, currentYear, -1)}
                        disabled={quota.used <= 0}
                        style={[
                          styles.stepBtn,
                          {
                            opacity: quota.used <= 0 ? 0.35 : 1,
                            backgroundColor: colors.bg.surfaceElevated,
                            borderColor: colors.border.subtle,
                            borderWidth: 1,
                            borderRadius: radius.sm,
                          },
                        ]}>
                        <Minus
                          size={iconSize.sm}
                          color={colors.text.primary}
                          strokeWidth={strokeWidth}
                        />
                      </Pressable>

                      <Text
                        style={[
                          type.headline,
                          styles.tabular,
                          { color: colors.text.primary, minWidth: 36, textAlign: 'center' },
                        ]}>
                        {quota.used}/{quota.max}
                      </Text>

                      <Pressable
                        onPress={() => adjustManualYearlyQuota(promo.id, currentYear, 1)}
                        style={[
                          styles.stepBtn,
                          {
                            backgroundColor: colors.brand.primary,
                            borderRadius: radius.sm,
                          },
                        ]}>
                        <Plus
                          size={iconSize.sm}
                          color={colors.brand.onPrimary}
                          strokeWidth={strokeWidth}
                        />
                      </Pressable>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </AppCard>

        {/* Section 3: Upcoming Scheduled Alarms Queue */}
        <AppCard style={{ gap: space.sm }}>
          <View style={[styles.titleWithIcon, { gap: space.sm }]}>
            <Clock
              size={iconSize.md}
              color={colors.brand.primary}
              strokeWidth={strokeWidth}
            />
            <Text style={[type.headline, { color: colors.text.primary }]}>
              即將響鈴提醒佇列（前 15 筆）
            </Text>
          </View>

          {scheduledPlan.length === 0 ? (
            <Text style={[type.caption, { color: colors.text.tertiary }]}>
              目前沒有排程中的未來提醒。
            </Text>
          ) : (
            <View style={{ gap: space.sm, marginTop: space.xs }}>
              {scheduledPlan.slice(0, 15).map((item) => {
                const triggerDt = new Date(item.triggerDateIso);
                return (
                  <View
                    key={item.id}
                    style={[
                      styles.queueRow,
                      {
                        backgroundColor: colors.bg.surfaceSubtle,
                        borderRadius: radius.md,
                        padding: 12,
                        gap: space.xs,
                      },
                    ]}>
                    <View style={styles.sectionHeaderRow}>
                      <Text
                        style={[
                          type.caption,
                          styles.tabular,
                          { color: colors.text.primary, fontWeight: '600' },
                        ]}>
                        {formatDateTimeZh(triggerDt)}
                      </Text>
                      <View
                        style={[
                          styles.offsetTag,
                          {
                            borderRadius: radius.sm,
                            backgroundColor:
                              item.offsetMinutes === 0
                                ? colors.status.errorSoft
                                : colors.brand.soft,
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
                              fontWeight: '600',
                            },
                          ]}>
                          {formatOffsetLabel(item.offsetMinutes)}
                        </Text>
                      </View>
                    </View>
                    <Text
                      style={[type.body, { color: colors.text.primary }]}
                      numberOfLines={1}>
                      {item.promoTitle}
                    </Text>
                    <Text
                      style={[type.micro, { color: colors.text.secondary }]}
                      numberOfLines={1}>
                      {item.cardLabel}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}
        </AppCard>

        {/* Section 4: Backup & Data Management */}
        <AppCard style={{ gap: space.sm }}>
          <Text style={[type.headline, { color: colors.text.primary }]}>
            本機資料備份與還原
          </Text>
          <Text style={[type.caption, { color: colors.text.secondary }]}>
            所有卡片與年度登錄紀錄皆儲存於手機本機，換機前可透過備份碼完整移轉。
          </Text>

          <View style={[styles.btnRow, { gap: space.sm, marginTop: space.xs }]}>
            <AppButton
              variant="secondary"
              label="複製備份碼"
              onPress={() => {
                if (!isPro) {
                  openPaywall('「JSON 完整備份與換機還原」為 Pro 會員專屬保障功能！');
                  return;
                }
                void copyBackupJson();
              }}
              icon={
                isPro ? (
                  <Copy size={iconSize.sm} color={colors.text.primary} strokeWidth={strokeWidth} />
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
              label="貼上還原"
              onPress={() => {
                if (!isPro) {
                  openPaywall('「JSON 完整備份與換機還原」為 Pro 會員專屬保障功能！');
                  return;
                }
                setShowRestoreBox((v) => !v);
              }}
              icon={
                isPro ? (
                  <Download
                    size={iconSize.sm}
                    color={colors.text.primary}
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
              variant="danger"
              label="重置範例"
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

          {showRestoreBox ? (
            <View style={{ gap: space.sm, marginTop: space.sm }}>
              <TextInput
                value={restoreText}
                onChangeText={setRestoreText}
                placeholder="在此貼上先前複製的 JSON 備份內容..."
                placeholderTextColor={colors.text.tertiary}
                multiline
                style={[
                  type.caption,
                  styles.restoreInput,
                  {
                    backgroundColor: colors.bg.surfaceSubtle,
                    color: colors.text.primary,
                    borderRadius: radius.sm,
                    borderColor: colors.border.subtle,
                    borderWidth: 1,
                    padding: 12,
                  },
                ]}
              />
              {restoreError ? (
                <Text style={[type.caption, { color: colors.status.error }]}>
                  {restoreError}
                </Text>
              ) : null}
              <AppButton
                variant="secondary"
                label="確認匯入並還原資料"
                onPress={handleImportSubmit}
              />
            </View>
          ) : null}
        </AppCard>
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
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  titleWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  btnRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  quotaItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepperWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  queueRow: {},
  offsetTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  restoreInput: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
