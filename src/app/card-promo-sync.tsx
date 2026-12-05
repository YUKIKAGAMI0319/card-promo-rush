import { router, Stack } from 'expo-router';
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  ExternalLink,
  Globe,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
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
import { AppEmptyState } from '@/components/app-state-view';
import { useDesignSystem } from '@/constants/design-system';
import { usePromoStore } from '@/store/promo-store';
import {
  buildLivePromoSearchUrl,
  filterTemplatesForUserCards,
} from '@/utils/promo-matcher';
import { canAddAnotherPromo, FREE_TIER_LIMITS } from '@/utils/subscription';

export default function CardPromoSyncModal() {
  const insets = useSafeAreaInsets();
  const { colors, radius, space, type, iconSize, strokeWidth } = useDesignSystem();
  const {
    cards,
    promos,
    promoTemplates,
    promoTemplatesUpdatedAt,
    remoteTemplatesUrl,
    syncRemotePromoTemplates,
    isPro,
    openRegistrationUrl,
    copyQuickText,
  } = usePromoStore();

  const [lastScannedAt, setLastScannedAt] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [showRemoteConfig, setShowRemoteConfig] = useState(false);
  const [urlDraft, setUrlDraft] = useState(remoteTemplatesUrl);

  const matchResult = useMemo(
    () => filterTemplatesForUserCards(promoTemplates, cards),
    [promoTemplates, cards]
  );

  const currentYear = new Date().getFullYear();

  const handleManualScan = async (overrideUrl?: string) => {
    setIsSyncing(true);
    try {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const ss = String(now.getSeconds()).padStart(2, '0');
      setLastScannedAt(`${hh}:${mm}:${ss}`);

      const res = await syncRemotePromoTemplates(overrideUrl);
      if (!res.ok) {
        setScanResult({ ok: false, message: res.message });
        return;
      }

      if (cards.length === 0) {
        setScanResult({
          ok: true,
          message: '尚未登錄任何信用卡，請先新增卡片後再搜尋專屬活動。',
        });
        return;
      }

      setScanResult({
        ok: true,
        message: res.fromRemote
          ? res.message
          : `已依您目前登錄的 ${cards.length} 張卡片（${matchResult.ownedBanks.length} 家發卡機構），配對出 ${matchResult.matched.length} 筆專屬搶登錄範本（0 Token）。`,
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleCopyTrackedCardsJson = () => {
    const payload = JSON.stringify(
      {
        schemaVersion: 1,
        updatedAt: new Date().toISOString().slice(0, 10),
        note: '此清單供每週定期自動工具讀取，僅針對下列已登錄的銀行、卡片與發卡組織搜尋當年度最新搶登錄活動。',
        trackedCards: cards.map((c) => ({
          bankName: c.bankName,
          cardName: c.cardName,
          network: c.network ?? undefined,
        })),
      },
      null,
      2
    );
    void copyQuickText(payload, '自動工具追蹤卡片清單');
  };

  const handleApplyMatchedTemplate = (templateId: string, matchedCardId: string) => {
    if (!canAddAnotherPromo(promos, isPro)) {
      router.push({
        pathname: '/paywall',
        params: {
          reason: `免費版最多可建立 ${FREE_TIER_LIMITS.maxPromos} 個搶優惠排程，升級 Pro 即可無限新增！`,
        },
      });
      return;
    }
    router.replace({
      pathname: '/promo-editor',
      params: { cardId: matchedCardId, templateId },
    });
  };

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: colors.bg.canvas }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen
        options={{
          title: '搜尋已登錄卡片活動',
          headerLeft: () => (
            <Pressable
              onPress={() => router.back()}
              hitSlop={8}
              style={styles.headerAction}>
              <Text style={[type.body, { color: colors.text.secondary }]}>關閉</Text>
            </Pressable>
          ),
        }}
      />

      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={[
          styles.content,
          {
            padding: space.md,
            paddingBottom: insets.bottom + space.xl,
            gap: space.md,
          },
        ]}>
        {/* Manual Sync Control Card */}
        <AppCard style={{ gap: space.sm }}>
          <View style={[styles.rowInline, { gap: space.sm }]}>
            <Sparkles
              size={iconSize.md}
              color={colors.brand.primary}
              strokeWidth={strokeWidth}
            />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[type.headline, { color: colors.text.primary }]}>
                依已登錄卡片精準搜尋活動
              </Text>
              <Text style={[type.micro, styles.tabular, { color: colors.text.secondary }]}>
                範本庫更新：{promoTemplatesUpdatedAt.replace(/-/g, '/')}
                {lastScannedAt ? ` · 本次檢查 ${lastScannedAt}` : ''}
              </Text>
            </View>
          </View>

          {matchResult.ownedBanks.length > 0 ? (
            <View style={[styles.chipWrap, { gap: space.xs }]}>
              {matchResult.ownedBanks.map((bank) => (
                <View
                  key={bank}
                  style={[
                    styles.bankTag,
                    {
                      backgroundColor: colors.brand.soft,
                      borderRadius: radius.full,
                    },
                  ]}>
                  <Text
                    style={[
                      type.micro,
                      { color: colors.brand.onSoft, fontWeight: '600' },
                    ]}>
                    {bank}
                  </Text>
                </View>
              ))}
              {matchResult.ownedNetworks.map((net) => (
                <View
                  key={net}
                  style={[
                    styles.bankTag,
                    {
                      backgroundColor: colors.bg.surfaceSubtle,
                      borderColor: colors.border.subtle,
                      borderWidth: 1,
                      borderRadius: radius.full,
                    },
                  ]}>
                  <Text
                    style={[
                      type.micro,
                      { color: colors.text.secondary, fontWeight: '600' },
                    ]}>
                    {net}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}

          <AppButton
            variant="primary"
            label={isSyncing ? '同步中...' : '立即重新搜尋已登錄卡片活動'}
            disabled={isSyncing}
            onPress={() => void handleManualScan()}
            icon={
              <RefreshCw
                size={iconSize.sm}
                color={colors.brand.onPrimary}
                strokeWidth={strokeWidth}
              />
            }
          />

          {scanResult ? (
            <View
              style={[
                styles.feedbackBanner,
                {
                  backgroundColor: scanResult.ok
                    ? colors.status.successSoft
                    : colors.status.warningSoft,
                  borderColor: scanResult.ok
                    ? colors.status.success
                    : colors.status.warning,
                  borderRadius: radius.md,
                  padding: 12,
                  gap: space.sm,
                },
              ]}>
              {scanResult.ok ? (
                <CheckCircle2
                  size={iconSize.sm}
                  color={colors.status.success}
                  strokeWidth={strokeWidth}
                />
              ) : (
                <AlertCircle
                  size={iconSize.sm}
                  color={colors.status.warning}
                  strokeWidth={strokeWidth}
                />
              )}
              <Text
                style={[
                  type.caption,
                  {
                    color: scanResult.ok ? colors.status.success : colors.status.warning,
                    flex: 1,
                  },
                ]}>
                {scanResult.message}
              </Text>
            </View>
          ) : null}

          <Pressable
            onPress={() => setShowRemoteConfig((prev) => !prev)}
            style={[styles.rowInline, { gap: space.xs, paddingVertical: 4 }]}>
            <Globe size={15} color={colors.brand.primary} strokeWidth={strokeWidth} />
            <Text style={[type.caption, { color: colors.brand.primary, fontWeight: '600' }]}>
              {showRemoteConfig
                ? '收起 GitHub Pages 遠端網址設定'
                : remoteTemplatesUrl
                  ? 'GitHub Pages 雲端來源（已設定）'
                  : '設定 GitHub Pages 雲端範本網址（選填）'}
            </Text>
          </Pressable>

          {showRemoteConfig ? (
            <View style={{ gap: space.xs }}>
              <TextInput
                value={urlDraft}
                onChangeText={setUrlDraft}
                placeholder="https://<帳號>.github.io/<repo>/popular-promo-templates.json"
                placeholderTextColor={colors.text.tertiary}
                autoCapitalize="none"
                keyboardType="url"
                style={[
                  { fontSize: type.body.fontSize, fontWeight: type.body.fontWeight },
                  styles.urlInput,
                  {
                    backgroundColor: colors.bg.surfaceSubtle,
                    borderColor: colors.border.subtle,
                    borderRadius: radius.sm,
                    color: colors.text.primary,
                  },
                ]}
              />
              <AppButton
                variant="secondary"
                label="儲存網址並立即從 GitHub Pages 同步"
                disabled={isSyncing}
                onPress={() => void handleManualScan(urlDraft)}
              />
            </View>
          ) : null}

          {cards.length > 0 ? (
            <AppButton
              variant="outline"
              label="複製卡片清單 JSON（同步給每週自動工具）"
              onPress={handleCopyTrackedCardsJson}
              icon={
                <Copy
                  size={iconSize.sm}
                  color={colors.brand.primary}
                  strokeWidth={strokeWidth}
                />
              }
            />
          ) : null}
        </AppCard>

        {cards.length === 0 ? (
          <AppEmptyState
            title="尚未登錄任何信用卡"
            description="請先新增您持有的信用卡，系統就會自動篩選出專屬的搶登錄活動。"
            actionLabel="前往新增信用卡"
            onAction={() => router.replace('/bank-catalog')}
          />
        ) : (
          <>
            {/* Section 1: Matched Official Promo Templates */}
            <View style={{ gap: space.sm }}>
              <Text style={[type.headline, { color: colors.text.primary }]}>
                專屬配對範本（{matchResult.matched.length} 筆）
              </Text>

              {matchResult.matched.length === 0 ? (
                <AppCard variant="subtle" style={{ gap: space.xs }}>
                  <Text style={[type.body, { color: colors.text.primary, fontWeight: '600' }]}>
                    目前範本庫尚無對應您卡片的常態活動
                  </Text>
                  <Text style={[type.caption, { color: colors.text.secondary }]}>
                    您可直接點擊下方「逐卡即時上網搜尋」，一鍵開啟各銀行 {currentYear} 年度最新官方登錄活動頁。
                  </Text>
                </AppCard>
              ) : (
                matchResult.matched.map(({ template, matchedCards, matchReason }) => (
                  <AppCard key={template.id} style={{ gap: space.sm }}>
                    <View style={{ gap: 4 }}>
                      <View style={[styles.rowInline, { gap: space.xs, flexWrap: 'wrap' }]}>
                        {template.bankName ? (
                          <View
                            style={[
                              styles.bankTag,
                              {
                                backgroundColor: colors.brand.soft,
                                borderRadius: radius.full,
                              },
                            ]}>
                            <Text
                              style={[
                                type.micro,
                                { color: colors.brand.onSoft, fontWeight: '600' },
                              ]}>
                              {template.bankName}
                            </Text>
                          </View>
                        ) : null}
                        <Text style={[type.micro, { color: colors.status.success, fontWeight: '600' }]}>
                          {matchReason}
                        </Text>
                      </View>
                      <Text style={[type.headline, { color: colors.text.primary }]}>
                        {template.tag}
                      </Text>
                      <Text style={[type.caption, { color: colors.text.secondary }]}>
                        {template.rewardSummary}
                      </Text>
                    </View>

                    <View style={[styles.rowInline, { gap: space.sm }]}>
                      <View style={{ flex: 1 }}>
                        <AppButton
                          variant="outline"
                          label="開啟官網"
                          onPress={() => void openRegistrationUrl(template.registrationUrl)}
                          icon={
                            <ExternalLink
                              size={15}
                              color={colors.brand.primary}
                              strokeWidth={strokeWidth}
                            />
                          }
                        />
                      </View>
                      <View style={{ flex: 1.3 }}>
                        <AppButton
                          variant="secondary"
                          label="套用建立提醒"
                          onPress={() =>
                            handleApplyMatchedTemplate(template.id, matchedCards[0].id)
                          }
                          icon={
                            <Plus
                              size={15}
                              color={colors.brand.onSoft}
                              strokeWidth={strokeWidth}
                            />
                          }
                        />
                      </View>
                    </View>
                  </AppCard>
                ))
              )}
            </View>

            {/* Section 2: Per-Card Live Web Search */}
            <View style={{ gap: space.sm }}>
              <View style={{ gap: 2 }}>
                <Text style={[type.headline, { color: colors.text.primary }]}>
                  逐卡即時上網查 {currentYear} 最新登錄活動
                </Text>
                <Text style={[type.caption, { color: colors.text.secondary }]}>
                  新增銀行卡片後，可直接點選查找該卡片當年度最新官方登錄活動頁。
                </Text>
              </View>

              <View style={{ gap: space.xs }}>
                {cards.map((card) => (
                  <AppCard key={card.id} style={styles.liveCardRow}>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text
                        numberOfLines={1}
                        style={[type.headline, { color: colors.text.primary }]}>
                        {card.cardName}
                        {card.network ? ` (${card.network})` : ''}
                      </Text>
                      <Text style={[type.micro, { color: colors.text.secondary }]}>
                        {card.bankName}
                        {card.lastFour ? ` · 末四碼 ${card.lastFour}` : ''}
                      </Text>
                    </View>
                    <Pressable
                      onPress={() =>
                        void openRegistrationUrl(buildLivePromoSearchUrl(card, currentYear))
                      }
                      style={[
                        styles.liveSearchBtn,
                        {
                          backgroundColor: colors.brand.soft,
                          borderRadius: radius.full,
                          paddingHorizontal: 14,
                          gap: 6,
                        },
                      ]}>
                      <Search
                        size={14}
                        color={colors.brand.onSoft}
                        strokeWidth={strokeWidth}
                      />
                      <Text
                        style={[
                          type.caption,
                          { color: colors.brand.onSoft, fontWeight: '600' },
                        ]}>
                        搜尋活動
                      </Text>
                    </Pressable>
                  </AppCard>
                ))}
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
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
    maxWidth: 680,
    width: '100%',
    alignSelf: 'center',
  },
  rowInline: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  bankTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  feedbackBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  liveCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 60,
  },
  liveSearchBtn: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  urlInput: {
    height: 48,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 0,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
