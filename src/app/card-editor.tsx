import { router, Stack, useLocalSearchParams } from 'expo-router';
import {
  Building2,
  Check,
  ChevronDown,
  Crown,
  Search,
  Trash2,
  X,
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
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
import { CreditCardVisual } from '@/components/credit-card-visual';
import { useDesignSystem } from '@/constants/design-system';
import { usePromoStore } from '@/store/promo-store';
import type { CardNetwork, CardThemeId } from '@/types/models';
import { TAIWAN_BANK_CATALOG } from '@/utils/bank-catalog';
import { CARD_THEME_LIST } from '@/utils/seed-data';
import {
  canAddAnotherCard,
  FREE_TIER_LIMITS,
  isProCardTheme,
} from '@/utils/subscription';

export default function CardEditorModal() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const insets = useSafeAreaInsets();
  const { colors, radius, space, type, iconSize, strokeWidth, overlayColor } = useDesignSystem();

  const { cards, isPro, addCard, updateCard, deleteCard, showToast } = usePromoStore();
  const existing = cards.find((c) => c.id === id);

  const [bankName, setBankName] = useState(existing?.bankName ?? '國泰世華');
  const [bankSheetOpen, setBankSheetOpen] = useState(false);
  const [bankSearch, setBankSearch] = useState('');
  const [cardName, setCardName] = useState(existing?.cardName ?? '');
  const [network, setNetwork] = useState<CardNetwork | undefined>(existing?.network);
  const [lastFour, setLastFour] = useState(existing?.lastFour ?? '');
  const [theme, setTheme] = useState<CardThemeId>(existing?.theme ?? 'ocean');
  const [note, setNote] = useState(existing?.note ?? '');
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const issuerOptions = useMemo(
    () => [
      { code: 'JCB', name: 'JCB 國際組織' },
      ...TAIWAN_BANK_CATALOG.map((b) => ({ code: b.bankCode, name: b.bankName })),
    ],
    []
  );

  const filteredIssuers = useMemo(() => {
    const q = bankSearch.trim().toLowerCase();
    if (!q) return issuerOptions;
    return issuerOptions.filter(
      (b) => b.code.toLowerCase().includes(q) || b.name.toLowerCase().includes(q)
    );
  }, [issuerOptions, bankSearch]);

  const handleSave = () => {
    if (!existing && !canAddAnotherCard(cards, isPro)) {
      router.push({
        pathname: '/paywall',
        params: {
          reason: `免費版最多可管理 ${FREE_TIER_LIMITS.maxCards} 張信用卡，升級 Pro 即可無限新增！`,
        },
      });
      return;
    }
    if (!cardName.trim()) {
      if (Platform.OS === 'web') {
        showToast('請輸入卡片名稱（例如：CUBE 卡、Unicard、吉鶴晶緻卡）', 'warning');
      } else {
        Alert.alert('請輸入卡片名稱', '例如：CUBE 卡、Unicard、吉鶴晶緻卡');
      }
      return;
    }

    if (existing) {
      updateCard(existing.id, { bankName, cardName, network, lastFour, theme, note });
    } else {
      addCard({ bankName, cardName, network, lastFour, theme, note });
    }
    router.back();
  };

  const handleDelete = () => {
    if (!existing) return;
    if (Platform.OS === 'web') {
      if (window.confirm(`確定要刪除「${existing.cardName}」及其綁定的優惠活動嗎？`)) {
        deleteCard(existing.id);
        router.back();
      }
      return;
    }
    Alert.alert(
      '刪除信用卡',
      `確定要刪除「${existing.cardName}」嗎？綁定在此卡下的優惠提醒也會一併移除。`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '確定刪除',
          style: 'destructive',
          onPress: () => {
            deleteCard(existing.id);
            router.back();
          },
        },
      ]
    );
  };

  const inputStyleFor = (field: string, isMultiline: boolean = false) => [
    isMultiline
      ? type.body
      : { fontSize: type.body.fontSize, fontWeight: type.body.fontWeight },
    isMultiline ? styles.multilineInput : styles.input,
    {
      backgroundColor: colors.bg.surfaceSubtle,
      color: colors.text.primary,
      borderRadius: radius.sm,
      borderWidth: focusedField === field ? 1.5 : 1,
      borderColor:
        focusedField === field ? colors.brand.primary : colors.border.subtle,
    },
  ];

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: colors.bg.canvas }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen
        options={{
          title: existing ? '編輯信用卡' : '新增信用卡',
          headerLeft: () => (
            <Pressable
              onPress={() => router.back()}
              hitSlop={8}
              style={styles.headerAction}>
              <Text style={[type.body, { color: colors.text.secondary, fontWeight: '500' }]}>
                取消
              </Text>
            </Pressable>
          ),
          headerRight: () => (
            <Pressable
              onPress={handleSave}
              hitSlop={8}
              style={styles.headerAction}>
              <Text style={[type.headline, { color: colors.brand.primary }]}>儲存</Text>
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
        {/* Live Preview */}
        <CreditCardVisual
          card={{
            id: existing?.id ?? 'preview',
            bankName: bankName || '發卡銀行',
            cardName: cardName || '請輸入卡片名稱',
            network,
            lastFour: lastFour || undefined,
            theme,
            note: note || undefined,
            createdAt: '',
          }}
        />

        {/* Form Fields */}
        <AppCard style={{ gap: space.sm }}>
          <Text style={[type.caption, { color: colors.text.secondary }]}>
            發卡銀行 / 國際組織
          </Text>
          <Pressable
            onPress={() => {
              setBankSearch('');
              setBankSheetOpen(true);
            }}
            style={[
              styles.bankPickerTrigger,
              {
                backgroundColor: colors.bg.surfaceSubtle,
                borderColor: colors.border.subtle,
                borderRadius: radius.sm,
                paddingHorizontal: 14,
                gap: space.sm,
              },
            ]}>
            <Building2 size={iconSize.sm} color={colors.brand.primary} strokeWidth={strokeWidth} />
            <Text
              numberOfLines={1}
              style={[
                type.body,
                {
                  flex: 1,
                  color: bankName ? colors.text.primary : colors.text.tertiary,
                },
              ]}>
              {bankName || '點此從銀行列表快速挑選'}
            </Text>
            <Text style={[type.micro, { color: colors.brand.primary, fontWeight: '600' }]}>
              挑選銀行
            </Text>
            <ChevronDown
              size={iconSize.sm}
              color={colors.text.secondary}
              strokeWidth={strokeWidth}
            />
          </Pressable>

          <TextInput
            value={bankName}
            onChangeText={setBankName}
            onFocus={() => setFocusedField('bank')}
            onBlur={() => setFocusedField(null)}
            placeholder="或自行輸入發卡銀行名稱"
            placeholderTextColor={colors.text.tertiary}
            style={inputStyleFor('bank')}
          />

          <Text style={[type.caption, { color: colors.text.secondary, marginTop: space.xs }]}>
            卡片名稱 *
          </Text>
          <TextInput
            value={cardName}
            onChangeText={setCardName}
            onFocus={() => setFocusedField('name')}
            onBlur={() => setFocusedField(null)}
            placeholder="例如：CUBE 卡、吉鶴晶緻悠遊卡"
            placeholderTextColor={colors.text.tertiary}
            style={inputStyleFor('name')}
          />

          <Text style={[type.caption, { color: colors.text.secondary, marginTop: space.xs }]}>
            發卡組織（同卡種可分別管理 VISA / JCB / Mastercard）
          </Text>
          <View style={[styles.themeGrid, { gap: space.sm }]}>
            {(['VISA', 'JCB', 'Mastercard', 'AMEX'] as CardNetwork[]).map((net) => {
              const active = network === net;
              return (
                <Pressable
                  key={net}
                  onPress={() => setNetwork((prev) => (prev === net ? undefined : net))}
                  style={[
                    styles.bankChip,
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
                        fontWeight: active ? '600' : '500',
                      },
                    ]}>
                    {net}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[type.caption, { color: colors.text.secondary, marginTop: space.xs }]}>
            卡號末四碼（選填，方便辨識）
          </Text>
          <TextInput
            value={lastFour}
            onChangeText={(t) => setLastFour(t.replace(/[^0-9]/g, '').slice(0, 4))}
            onFocus={() => setFocusedField('lastFour')}
            onBlur={() => setFocusedField(null)}
            placeholder="例如：8816"
            placeholderTextColor={colors.text.tertiary}
            keyboardType="number-pad"
            maxLength={4}
            style={inputStyleFor('lastFour')}
          />

          <Text style={[type.caption, { color: colors.text.secondary, marginTop: space.xs }]}>
            卡面配色
          </Text>
          <View style={[styles.themeGrid, { gap: space.sm }]}>
            {CARD_THEME_LIST.map((item) => {
              const selected = theme === item.id;
              const lockedTheme =
                !isPro && isProCardTheme(item.id) && existing?.theme !== item.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => {
                    if (lockedTheme) {
                      router.push({
                        pathname: '/paywall',
                        params: {
                          reason: `「${item.name}」為 Pro 專屬卡面配色，升級 Pro 即可解鎖全 7 色！`,
                        },
                      });
                      return;
                    }
                    setTheme(item.id);
                  }}
                  style={[
                    styles.themeOption,
                    {
                      backgroundColor: item.primaryBg,
                      borderColor: selected ? colors.brand.primary : item.border,
                      borderWidth: selected ? 2 : 1,
                      borderRadius: radius.md,
                      gap: space.xs,
                    },
                  ]}>
                  {lockedTheme ? (
                    <Crown size={14} color={item.accent} strokeWidth={strokeWidth} />
                  ) : (
                    <View
                      style={[
                        styles.themeDot,
                        { backgroundColor: item.accent, borderRadius: radius.full },
                      ]}
                    />
                  )}
                  <Text style={[type.caption, { color: item.textColor }]}>
                    {item.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[type.caption, { color: colors.text.secondary, marginTop: space.xs }]}>
            卡片備註（選填）
          </Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            onFocus={() => setFocusedField('note')}
            onBlur={() => setFocusedField(null)}
            placeholder="例如：結帳日每月 15 號、悠遊自動加值主力卡"
            placeholderTextColor={colors.text.tertiary}
            multiline
            style={inputStyleFor('note', true)}
          />
        </AppCard>

        <AppButton
          variant="primary"
          label={existing ? '儲存卡片變更' : '完成新增信用卡'}
          onPress={handleSave}
        />

        {existing ? (
          <AppButton
            variant="danger"
            label="刪除此張信用卡"
            onPress={handleDelete}
            icon={
              <Trash2
                size={iconSize.sm}
                color={colors.status.error}
                strokeWidth={strokeWidth}
              />
            }
          />
        ) : null}
      </ScrollView>

      {/* Searchable Bank / Issuer Picker Bottom Sheet */}
      <Modal
        visible={bankSheetOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setBankSheetOpen(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={[styles.sheetOverlay, { backgroundColor: overlayColor }]}>
          <Pressable
            style={styles.sheetBackdrop}
            onPress={() => setBankSheetOpen(false)}
          />
          <View
            style={[
              styles.sheetContainer,
              {
                backgroundColor: colors.bg.surfaceElevated,
                borderTopLeftRadius: radius.xl,
                borderTopRightRadius: radius.xl,
                paddingHorizontal: space.md,
                paddingTop: space.sm,
                paddingBottom: Math.max(insets.bottom, space.md),
                gap: space.sm,
              },
            ]}>
            <View
              style={[
                styles.sheetHandle,
                { backgroundColor: colors.border.subtle, borderRadius: radius.full },
              ]}
            />
            <View style={styles.sheetHeader}>
              <Text style={[type.title, { color: colors.text.primary }]}>
                選擇發卡銀行 / 國際組織
              </Text>
              <Pressable
                onPress={() => setBankSheetOpen(false)}
                hitSlop={8}
                style={styles.sheetCloseBtn}>
                <X size={iconSize.md} color={colors.text.secondary} strokeWidth={strokeWidth} />
              </Pressable>
            </View>

            <View
              style={[
                styles.sheetSearchBox,
                {
                  backgroundColor: colors.bg.surfaceSubtle,
                  borderColor: colors.border.subtle,
                  borderRadius: radius.sm,
                  paddingHorizontal: space.md,
                  gap: space.sm,
                },
              ]}>
              <Search size={iconSize.sm} color={colors.text.secondary} strokeWidth={strokeWidth} />
              <TextInput
                value={bankSearch}
                onChangeText={setBankSearch}
                placeholder="輸入銀行代碼（如 808、013）或銀行名稱..."
                placeholderTextColor={colors.text.tertiary}
                style={[
                  { fontSize: type.body.fontSize, fontWeight: type.body.fontWeight },
                  styles.sheetSearchInput,
                  { color: colors.text.primary },
                ]}
              />
              {bankSearch ? (
                <Pressable onPress={() => setBankSearch('')} hitSlop={8}>
                  <X size={iconSize.sm} color={colors.text.secondary} strokeWidth={strokeWidth} />
                </Pressable>
              ) : null}
            </View>

            <ScrollView
              style={styles.sheetList}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              contentContainerStyle={{ gap: space.xs, paddingVertical: space.xs }}>
              {filteredIssuers.map((item) => {
                const active = bankName === item.name;
                return (
                  <Pressable
                    key={`${item.code}-${item.name}`}
                    onPress={() => {
                      setBankName(item.name);
                      setBankSheetOpen(false);
                    }}
                    style={[
                      styles.sheetOptionRow,
                      {
                        backgroundColor: active ? colors.brand.soft : colors.bg.surface,
                        borderColor: active ? colors.brand.primary : colors.border.subtle,
                        borderRadius: radius.md,
                        paddingHorizontal: 14,
                        paddingVertical: 12,
                        gap: space.sm,
                      },
                    ]}>
                    <View
                      style={[
                        styles.codeBadge,
                        {
                          backgroundColor: active
                            ? colors.brand.primary
                            : colors.bg.surfaceSubtle,
                          borderRadius: radius.sm,
                        },
                      ]}>
                      <Text
                        style={[
                          type.micro,
                          styles.tabular,
                          {
                            color: active ? colors.brand.onPrimary : colors.text.secondary,
                            fontWeight: '700',
                          },
                        ]}>
                        {item.code}
                      </Text>
                    </View>
                    <Text
                      style={[
                        type.headline,
                        {
                          flex: 1,
                          color: active ? colors.brand.onSoft : colors.text.primary,
                        },
                      ]}>
                      {item.name}
                    </Text>
                    {active ? (
                      <Check
                        size={iconSize.md}
                        color={colors.brand.primary}
                        strokeWidth={strokeWidth}
                      />
                    ) : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
  bankPickerTrigger: {
    minHeight: 48,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  bankChip: {
    minHeight: 44,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  input: {
    height: 48,
    paddingHorizontal: 14,
    paddingVertical: 0,
  },
  multilineInput: {
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 12,
    textAlignVertical: 'top',
  },
  themeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  themeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    minHeight: 44,
  },
  themeDot: {
    width: 10,
    height: 10,
  },
  sheetOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheetBackdrop: {
    flex: 1,
  },
  sheetContainer: {
    maxHeight: '78%',
  },
  sheetHandle: {
    width: 36,
    height: 4,
    alignSelf: 'center',
    marginBottom: 4,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetCloseBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetSearchBox: {
    height: 44,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  sheetSearchInput: {
    flex: 1,
    height: 44,
    paddingVertical: 0,
  },
  sheetList: {
    flexGrow: 0,
  },
  sheetOptionRow: {
    minHeight: 48,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  codeBadge: {
    minWidth: 42,
    height: 24,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
