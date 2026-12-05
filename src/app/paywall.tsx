import { router, Stack, useLocalSearchParams } from 'expo-router';
import { AlertCircle, CheckCircle2, Crown, Lock } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/app-button';
import { AppCard } from '@/components/app-card';
import { useDesignSystem } from '@/constants/design-system';
import { usePromoStore } from '@/store/promo-store';
import {
  FREE_TIER_LIMITS,
  getRemainingTrialDays,
  NEW_USER_FREE_TRIAL_DAYS,
  PRO_FEATURE_COMPARISON,
  SUBSCRIPTION_PLANS,
} from '@/utils/subscription';

export default function PaywallModal() {
  const { reason } = useLocalSearchParams<{ reason?: string }>();
  const insets = useSafeAreaInsets();
  const { colors, radius, space, type, iconSize, strokeWidth } = useDesignSystem();

  const {
    isPro,
    subscription,
    subscribeToPlan,
    restorePurchases,
    downgradeToFreePreview,
  } = usePromoStore();

  const [selectedPlan, setSelectedPlan] = useState<'pro_yearly' | 'pro_monthly'>(
    'pro_yearly'
  );
  const [restoreFeedback, setRestoreFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const handleRestorePress = () => {
    const res = restorePurchases();
    setRestoreFeedback({ ok: res.restored, message: res.message });
  };

  const activePlanOption =
    SUBSCRIPTION_PLANS.find((p) => p.id === selectedPlan) ?? SUBSCRIPTION_PLANS[0];
  const isNewUserTrial = subscription.planId === 'new_user_trial' && isPro;
  const isPaidPro =
    isPro && (subscription.planId === 'pro_yearly' || subscription.planId === 'pro_monthly');
  const remainingTrialDays = getRemainingTrialDays(subscription);
  const expiryDateStr = subscription.expiresAt
    ? subscription.expiresAt.slice(0, 10).replace(/-/g, '/')
    : '';

  const handleSubscribe = () => {
    subscribeToPlan(selectedPlan);
    router.back();
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg.canvas }]}>
      <Stack.Screen
        options={{
          title: '升級卡優惠 Pro',
          headerLeft: () => (
            <Pressable
              onPress={() => router.back()}
              hitSlop={8}
              style={styles.headerAction}>
              <Text style={[type.body, { color: colors.text.secondary, fontWeight: '500' }]}>
                關閉
              </Text>
            </Pressable>
          ),
        }}
      />

      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[
          styles.content,
          {
            padding: space.md,
            paddingBottom: insets.bottom + space.xl,
            gap: space.md,
          },
        ]}>
        {/* Context Trigger Reason Banner */}
        {reason ? (
          <View
            style={[
              styles.reasonBanner,
              {
                backgroundColor: colors.status.warningSoft,
                borderColor: colors.status.warning,
                borderRadius: radius.md,
                padding: 12,
                gap: space.sm,
              },
            ]}>
            <Lock
              size={iconSize.sm}
              color={colors.status.warning}
              strokeWidth={strokeWidth}
            />
            <Text style={[type.caption, { color: colors.status.warning, flex: 1 }]}>
              {reason}
            </Text>
          </View>
        ) : null}

        {/* Signature Soft Iris Hero Card */}
        <AppCard variant="hero" padding="lg" style={{ gap: space.sm }}>
          <View
            style={[
              styles.crownPill,
              {
                backgroundColor: colors.brand.heroPill,
                borderRadius: radius.full,
                gap: space.xs,
              },
            ]}>
            <Crown
              size={14}
              color={colors.brand.onPrimary}
              strokeWidth={strokeWidth}
            />
            <Text style={[type.micro, { color: colors.brand.onPrimary, fontWeight: '700' }]}>
              CARD PROMO RUSH PRO
            </Text>
          </View>

          <Text style={[type.display, { color: colors.brand.onPrimary }]}>
            少漏搶一次回饋，{'\n'}就賺回整年訂閱費
          </Text>
          <Text
            style={[
              type.body,
              { color: colors.brand.onPrimary, opacity: 0.88 },
            ]}>
            解放無限張信用卡與活動排程、最多 8 段連環倒數提醒、全卡片年度上限追蹤與系統行事曆雙重保險。
          </Text>

          {isPro ? (
            <View
              style={[
                styles.activeProBadge,
                {
                  backgroundColor: colors.brand.heroPill,
                  borderRadius: radius.md,
                  gap: space.sm,
                },
              ]}>
              <CheckCircle2
                size={iconSize.md}
                color={colors.brand.onPrimary}
                strokeWidth={strokeWidth}
              />
              <Text
                style={[
                  type.caption,
                  styles.tabular,
                  { color: colors.brand.onPrimary, fontWeight: '600', flex: 1 },
                ]}>
                {isNewUserTrial
                  ? `新戶 ${NEW_USER_FREE_TRIAL_DAYS} 天免費 Pro 試用中（剩餘 ${remainingTrialDays} 天，現在訂閱自動疊加天數）`
                  : `已啟用 ${
                      subscription.planId === 'pro_yearly' ? 'Pro 年訂方案' : 'Pro 月訂方案'
                    }${expiryDateStr ? `（有效期至 ${expiryDateStr}）` : ''}`}
              </Text>
            </View>
          ) : null}
        </AppCard>

        {/* Plan Selector (Monthly NT$40 / Yearly NT$300) */}
        <View style={{ gap: space.sm }}>
          {SUBSCRIPTION_PLANS.map((plan) => {
            const selected = selectedPlan === plan.id;
            return (
              <Pressable
                key={plan.id}
                onPress={() => setSelectedPlan(plan.id)}
                style={[
                  styles.planCard,
                  {
                    backgroundColor: selected ? colors.brand.soft : colors.bg.surface,
                    borderColor: selected ? colors.brand.primary : colors.border.subtle,
                    borderWidth: selected ? 2 : 1,
                    borderRadius: radius.lg,
                    padding: space.md,
                  },
                ]}>
                {plan.badge ? (
                  <View
                    style={[
                      styles.saveRibbon,
                      {
                        backgroundColor: colors.brand.primary,
                        borderRadius: radius.full,
                      },
                    ]}>
                    <Text
                      style={[
                        type.micro,
                        { color: colors.brand.onPrimary, fontWeight: '600' },
                      ]}>
                      {plan.badge}
                    </Text>
                  </View>
                ) : null}

                <View style={[styles.planTopRow, { gap: space.sm }]}>
                  <View
                    style={[
                      styles.radioOuter,
                      { borderColor: colors.brand.primary, borderRadius: radius.full },
                    ]}>
                    {selected ? (
                      <View
                        style={[
                          styles.radioInner,
                          {
                            backgroundColor: colors.brand.primary,
                            borderRadius: radius.full,
                          },
                        ]}
                      />
                    ) : null}
                  </View>

                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[type.headline, { color: colors.text.primary }]}>
                      {plan.title}
                    </Text>
                    <Text style={[type.caption, { color: colors.text.secondary }]}>
                      {plan.equivalentMonthlyLabel}
                    </Text>
                  </View>

                  <View style={{ alignItems: 'flex-end' }}>
                    <Text
                      style={[
                        type.title,
                        styles.tabular,
                        { color: colors.text.primary },
                      ]}>
                      {plan.priceLabel}
                    </Text>
                    <Text style={[type.micro, { color: colors.text.secondary }]}>
                      {plan.periodLabel}
                    </Text>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* Primary CTA */}
        {!isPaidPro ? (
          <View style={{ gap: space.xs }}>
            <AppButton
              variant="primary"
              label={
                isNewUserTrial && remainingTrialDays > 0
                  ? `${activePlanOption.ctaText}（再加贈剩餘 ${remainingTrialDays} 天）`
                  : activePlanOption.ctaText
              }
              onPress={handleSubscribe}
            />
            {isNewUserTrial && remainingTrialDays > 0 ? (
              <Text
                style={[
                  type.micro,
                  styles.tabular,
                  { color: colors.status.success, textAlign: 'center', fontWeight: '600' },
                ]}>
                現在訂閱將自動保留並疊加新戶剩餘 {remainingTrialDays} 天免費 Pro，完全不浪費試用天數
              </Text>
            ) : activePlanOption.trialLabel ? (
              <Text
                style={[
                  type.micro,
                  { color: colors.text.secondary, textAlign: 'center' },
                ]}>
                {activePlanOption.trialLabel}
              </Text>
            ) : null}
          </View>
        ) : null}

        {isPro ? (
          <AppButton
            variant="outline"
            label="開發預覽：切換回免費版（Free）體驗額度門檻"
            onPress={() => {
              downgradeToFreePreview();
              router.back();
            }}
          />
        ) : null}

        {/* Free vs Pro Comparison Table */}
        <AppCard style={{ gap: space.sm }}>
          <Text style={[type.headline, { color: colors.text.primary }]}>
            免費版 vs. Pro 專業版完整比較
          </Text>

          <View
            style={[
              styles.tableHeader,
              { borderBottomColor: colors.border.subtle },
            ]}>
            <Text style={[type.micro, styles.colFeature, { color: colors.text.secondary }]}>
              功能項目
            </Text>
            <Text style={[type.micro, styles.colTier, { color: colors.text.secondary }]}>
              免費版
            </Text>
            <Text style={[type.micro, styles.colPro, { color: colors.brand.primary }]}>
              Pro 會員
            </Text>
          </View>

          {PRO_FEATURE_COMPARISON.map((row, index) => (
            <View
              key={row.feature}
              style={[
                styles.tableRow,
                index < PRO_FEATURE_COMPARISON.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: colors.border.subtle,
                },
              ]}>
              <Text
                style={[type.caption, styles.colFeature, { color: colors.text.primary }]}>
                {row.feature}
              </Text>
              <Text
                style={[type.micro, styles.colTier, { color: colors.text.secondary }]}>
                {row.freeValue}
              </Text>
              <Text
                style={[
                  type.micro,
                  styles.colPro,
                  { color: colors.status.success, fontWeight: '600' },
                ]}>
                {row.proValue}
              </Text>
            </View>
          ))}
        </AppCard>

        {/* Cancellation & Downgrade Notice */}
        <AppCard
          style={{
            gap: space.xs,
            backgroundColor: colors.status.warningSoft,
            borderColor: colors.status.warning,
          }}>
          <View style={[styles.planTopRow, { gap: space.xs }]}>
            <AlertCircle
              size={iconSize.sm}
              color={colors.status.warning}
              strokeWidth={strokeWidth}
            />
            <Text style={[type.headline, { color: colors.text.primary }]}>
              Pro 訂閱退訂／到期重要提醒
            </Text>
          </View>
          <Text style={[type.caption, { color: colors.text.secondary, lineHeight: 20 }]}>
            • 退訂或訂閱到期後，系統將自動移除超出免費版上限的信用卡，僅保留「最開始登錄的 {FREE_TIER_LIMITS.maxCards} 張信用卡」（其餘卡片與綁定活動將一併移除）。{'\n'}
            • 優惠活動排程最多保留最初建立的 {FREE_TIER_LIMITS.maxPromos} 個，每項活動提醒縮減為最接近開搶的 {FREE_TIER_LIMITS.maxReminderOffsetsPerPromo} 段。{'\n'}
            • 單卡年度／總次數上限追蹤僅保留最初設定的 {FREE_TIER_LIMITS.maxQuotaTrackedPromos} 項，尊爵卡面將恢復為基礎配色，且一鍵複製、.ics 行事曆匯出與 JSON 備份還原等 Pro 功能將一併取消。{'\n'}
            • 跨區切換 Apple ID 保護：若您平常會切換日本／美國等跨區商店帳號，訂閱有效期內不會因切換商店帳號而失效或誤刪卡片；若續訂期間遇到帳號不同，系統將保留 7 天跨區緩衝期，期間內切回原購買帳號點擊「恢復購買」即可無縫延續。
          </Text>
        </AppCard>

        {/* Restore Purchases & Apple Disclosure */}
        <View style={{ alignItems: 'center', gap: space.sm, paddingHorizontal: space.xs }}>
          <Pressable
            onPress={handleRestorePress}
            hitSlop={8}
            style={{ minHeight: 44, justifyContent: 'center' }}>
            <Text style={[type.caption, { color: colors.brand.primary, fontWeight: '600' }]}>
              恢復購買紀錄（Restore Purchases）
            </Text>
          </Pressable>

          {restoreFeedback ? (
            <View
              style={[
                styles.reasonBanner,
                {
                  width: '100%',
                  backgroundColor: restoreFeedback.ok
                    ? colors.status.successSoft
                    : colors.bg.surfaceSubtle,
                  borderColor: restoreFeedback.ok
                    ? colors.status.success
                    : colors.border.subtle,
                  borderRadius: radius.md,
                  padding: 12,
                  gap: space.sm,
                },
              ]}>
              {restoreFeedback.ok ? (
                <CheckCircle2
                  size={iconSize.sm}
                  color={colors.status.success}
                  strokeWidth={strokeWidth}
                />
              ) : (
                <AlertCircle
                  size={iconSize.sm}
                  color={colors.text.secondary}
                  strokeWidth={strokeWidth}
                />
              )}
              <Text
                style={[
                  type.caption,
                  {
                    color: restoreFeedback.ok
                      ? colors.status.success
                      : colors.text.secondary,
                    flex: 1,
                  },
                ]}>
                {restoreFeedback.message}
              </Text>
            </View>
          ) : null}

          <Text style={[type.micro, { color: colors.text.tertiary, lineHeight: 16 }]}>
            • 新戶首次開啟即免費享有 {NEW_USER_FREE_TRIAL_DAYS} 天完整 Pro 試用；若於試用期間訂閱，系統將自動以「新戶免費試用剩餘天數＋訂閱天數」疊加計算到期日。{'\n'}
            • 確認購買後，費用將透過您的 Apple ID 帳戶扣款，並於當期結束前至少 24 小時前未關閉自動續訂時自動續訂。{'\n'}
            • 開發預覽環境點擊訂閱將立即模擬解鎖 Pro 權限，正式上架可對接 StoreKit 2 / RevenueCat（產品 ID：{activePlanOption.storeKitProductId}）。
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  headerAction: {
    minHeight: 44,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  content: {
    maxWidth: 640,
    width: '100%',
    alignSelf: 'center',
  },
  reasonBanner: {
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  crownPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  activeProBadge: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  planCard: {},
  saveRibbon: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginBottom: 8,
  },
  planTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 12,
    height: 12,
  },
  tableHeader: {
    flexDirection: 'row',
    paddingBottom: 8,
    borderBottomWidth: 1,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 6,
  },
  colFeature: {
    flex: 1.5,
  },
  colTier: {
    flex: 0.9,
    textAlign: 'center',
  },
  colPro: {
    flex: 1.1,
    textAlign: 'right',
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
