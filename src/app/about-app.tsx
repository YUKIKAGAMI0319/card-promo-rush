import { router, Stack } from 'expo-router';
import { ShieldCheck } from 'lucide-react-native';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppCard } from '@/components/app-card';
import { useDesignSystem } from '@/constants/design-system';

const ABOUT_NOTES: string[] = [
  '本系統內建之銀行優惠活動範本、卡別清單與登錄網址僅供參考，實際回饋規則、活動時間與名額上限請以各發卡銀行及國際發卡組織（VISA / JCB / Mastercard）官方公告為準；若因規則異動造成損失，本系統不負相關責任。',
  '本系統所有資料（包含信用卡名稱、卡號末四碼、自訂備註與年度已登錄次數）皆 100% 儲存於您的手機本機裝置，不會上傳任何個人財務資訊至雲端伺服器；為保護您的資訊安全，請勿於備註欄位輸入完整 16 碼卡號、有效期限或安全碼（CVV）。',
  '搶優惠提醒採用裝置本地推播排程，請務必於手機系統設定中允許通知並開啟「時效性通知」，以確保在勿擾或專注模式下仍能準時響鈴。您隨時可於「排程與額度」分頁使用「3 秒測試提醒」確認通知功能正常。',
  '面對名額秒殺型活動（如每月 1 號 09:00 或午夜 00:00 搶登錄），建議設定至少 2～3 段階梯式提前提醒（例如前 10 分鐘、前 3 分鐘與準點），提前開啟銀行網頁並完成登入待命。',
  '每月 29、30、31 號的固定週期活動，若遇小月（例如 2 月僅有 28/29 天或 4 月 30 天），系統將自動調整於當月最後一天觸發提醒；跨午夜提前提醒（如 1 號 00:00 提前 30 分鐘）亦會精準排定於上個月底 23:30。',
  '針對「單卡一年限登錄 N 次」的活動（例如 JCB 悠遊自動加值年度上限），開啟年度次數上限追蹤後，當該年度已搶滿次數，系統將自動暫停今年剩餘月份的鬧鐘，並於隔年 1 月自動恢復排程。',
  '同一張信用卡若同時存在不同發卡組織版本（例如 VISA、JCB 與 Mastercard），建議透過「銀行列表」依您實際持有的組織分別加入，即可獨立管理 JCB 專屬每月登錄活動與各卡年度額度。',
  '內建「台灣銀行與信用卡列表」持續收錄常見高回饋與熱門搶登錄卡別；若清單中尚未收錄您的卡片，請於銀行目錄底部點選「手動自訂新增卡片」，或透過「功能許願」告訴我們！',
  '若需更換新手機或重新安裝 App，建議先於「排程與額度」分頁使用備份碼保存資料，以免遺失已建立的卡片與當年度累積登錄次數紀錄。',
];

export default function AboutAppModal() {
  const insets = useSafeAreaInsets();
  const { colors, radius, space, type, iconSize, strokeWidth } = useDesignSystem();

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg.canvas }]}>
      <Stack.Screen
        options={{
          title: '系統備註說明',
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
        {/* App Summary Banner */}
        <AppCard variant="hero" style={{ gap: space.xs }}>
          <View style={[styles.rowInline, { gap: space.sm }]}>
            <ShieldCheck
              size={iconSize.md}
              color={colors.brand.onPrimary}
              strokeWidth={strokeWidth}
            />
            <Text style={[type.headline, { color: colors.brand.onPrimary }]}>
              卡優惠搶登錄管家 · v1.0.0
            </Text>
          </View>
          <Text style={[type.caption, { color: colors.brand.onPrimary, opacity: 0.88 }]}>
            專為台灣多卡族打造的分秒必爭搶登錄鬧鐘與單卡年度額度追蹤工具。
          </Text>
        </AppCard>

        {/* Numbered System Notes (styled cleanly after Reference Image 1) */}
        <AppCard style={{ gap: space.md }}>
          {ABOUT_NOTES.map((note, idx) => (
            <View
              key={idx}
              style={[
                styles.noteRow,
                { gap: space.sm },
                idx < ABOUT_NOTES.length - 1 && {
                  paddingBottom: space.md,
                  borderBottomWidth: 1,
                  borderBottomColor: colors.border.subtle,
                },
              ]}>
              <View
                style={[
                  styles.numBadge,
                  {
                    backgroundColor: colors.brand.soft,
                    borderRadius: radius.full,
                  },
                ]}>
                <Text
                  style={[
                    type.micro,
                    styles.tabular,
                    { color: colors.brand.onSoft, fontWeight: '700' },
                  ]}>
                  {idx + 1}
                </Text>
              </View>
              <Text style={[type.body, { color: colors.text.primary, flex: 1 }]}>
                {note}
              </Text>
            </View>
          ))}
        </AppCard>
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
    maxWidth: 680,
    width: '100%',
    alignSelf: 'center',
  },
  rowInline: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  noteRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  numBadge: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
