import * as Linking from 'expo-linking';
import { Stack } from 'expo-router';
import { Lightbulb, Mail, Send, Trash2 } from 'lucide-react-native';
import React, { useState } from 'react';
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
import { useDesignSystem } from '@/constants/design-system';
import { usePromoStore } from '@/store/promo-store';
import { LEGAL_URLS } from '@/utils/bank-catalog';
import { safeGoBack } from '@/utils/navigation';

const WISH_CATEGORIES = [
  '新增銀行 / 卡別',
  '提醒與鬧鐘強化',
  '年度額度追蹤',
  '介面與主題色',
  '其他許願',
] as const;

export default function FeatureWishModal() {
  const insets = useSafeAreaInsets();
  const { colors, radius, space, type, iconSize, strokeWidth } = useDesignSystem();
  const { wishes, addFeatureWish, deleteFeatureWish, showToast } = usePromoStore();

  const [category, setCategory] = useState<string>(WISH_CATEGORIES[0]);
  const [content, setContent] = useState('');
  const [focused, setFocused] = useState(false);

  const handleSubmit = () => {
    if (!content.trim()) {
      showToast('請輸入您想許願的功能或銀行卡別內容', 'warning');
      return;
    }
    addFeatureWish(category, content);
    setContent('');
  };

  const handleEmailWish = async (cat: string, text: string) => {
    const subject = encodeURIComponent(`[卡優惠功能許願] ${cat}`);
    const body = encodeURIComponent(
      `許願分類：${cat}\n許願內容：\n${text}\n\n---\nApp 版本：1.0.0 (${Platform.OS})`
    );
    try {
      await Linking.openURL(
        `mailto:${LEGAL_URLS.supportEmail}?subject=${subject}&body=${body}`
      );
    } catch {
      showToast('無法開啟郵件 App，許願內容已保存於本機清單', 'info');
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: colors.bg.canvas }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen
        options={{
          title: '功能許願',
          headerLeft: () => (
            <Pressable
              onPress={() => safeGoBack('/settings')}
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
        <AppCard style={{ gap: space.md }}>
          <View style={[styles.rowInline, { gap: space.sm }]}>
            <Lightbulb
              size={iconSize.md}
              color={colors.brand.primary}
              strokeWidth={strokeWidth}
            />
            <Text style={[type.headline, { color: colors.text.primary }]}>
              告訴我們您想要的新功能
            </Text>
          </View>

          <Text style={[type.caption, { color: colors.text.secondary }]}>
            無論是想補充特定銀行的聯名卡、新的搶登錄週期規則，或是 Android / 小工具支援，都歡迎寫下來許願！
          </Text>

          <View style={[styles.chipsWrap, { gap: space.sm }]}>
            {WISH_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <Pressable
                  key={cat}
                  onPress={() => setCategory(cat)}
                  style={[
                    styles.catChip,
                    {
                      backgroundColor: active
                        ? colors.brand.primary
                        : colors.bg.surfaceSubtle,
                      borderRadius: radius.full,
                    },
                  ]}>
                  <Text
                    style={[
                      type.caption,
                      {
                        color: active ? colors.brand.onPrimary : colors.text.primary,
                      },
                    ]}>
                    {cat}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <TextInput
            value={content}
            onChangeText={setContent}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder="例如：希望新增「遠東樂家+卡」以及支援 iOS 鎖定畫面倒數小工具..."
            placeholderTextColor={colors.text.tertiary}
            multiline
            style={[
              type.body,
              styles.textarea,
              {
                backgroundColor: colors.bg.surfaceSubtle,
                color: colors.text.primary,
                borderRadius: radius.sm,
                borderWidth: focused ? 1.5 : 1,
                borderColor: focused ? colors.brand.primary : colors.border.subtle,
              },
            ]}
          />

          <AppButton
            variant="primary"
            label="送出功能許願"
            onPress={handleSubmit}
            icon={
              <Send
                size={iconSize.sm}
                color={colors.brand.onPrimary}
                strokeWidth={strokeWidth}
              />
            }
          />
        </AppCard>

        {wishes.length > 0 ? (
          <AppCard style={{ gap: space.sm }}>
            <Text style={[type.headline, { color: colors.text.primary }]}>
              我的許願紀錄（{wishes.length}）
            </Text>

            <View style={{ gap: space.sm }}>
              {wishes.map((w) => (
                <View
                  key={w.id}
                  style={[
                    styles.wishRow,
                    {
                      backgroundColor: colors.bg.surfaceSubtle,
                      borderRadius: radius.md,
                      padding: 12,
                      gap: space.xs,
                    },
                  ]}>
                  <View style={styles.rowBetween}>
                    <View
                      style={[
                        styles.catBadge,
                        { backgroundColor: colors.brand.soft, borderRadius: radius.sm },
                      ]}>
                      <Text style={[type.micro, { color: colors.brand.onSoft, fontWeight: '600' }]}>
                        {w.category}
                      </Text>
                    </View>
                    <View style={[styles.rowInline, { gap: space.sm }]}>
                      <Pressable
                        onPress={() => void handleEmailWish(w.category, w.content)}
                        hitSlop={8}>
                        <Mail
                          size={15}
                          color={colors.brand.primary}
                          strokeWidth={strokeWidth}
                        />
                      </Pressable>
                      <Pressable onPress={() => deleteFeatureWish(w.id)} hitSlop={8}>
                        <Trash2
                          size={15}
                          color={colors.status.error}
                          strokeWidth={strokeWidth}
                        />
                      </Pressable>
                    </View>
                  </View>
                  <Text style={[type.body, { color: colors.text.primary }]}>
                    {w.content}
                  </Text>
                  <Text style={[type.micro, { color: colors.text.tertiary }]}>
                    {w.createdAt.slice(0, 10)}
                  </Text>
                </View>
              ))}
            </View>
          </AppCard>
        ) : null}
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
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  catChip: {
    minHeight: 38,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  textarea: {
    minHeight: 112,
    padding: 12,
    textAlignVertical: 'top',
  },
  wishRow: {},
  catBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
});
