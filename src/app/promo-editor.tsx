import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import {
  CalendarPlus,
  Check,
  ChevronDown,
  CreditCard as CreditCardIcon,
  Crown,
  ExternalLink,
  Minus,
  Plus,
  Search,
  Sparkles,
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
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/app-button';
import { AppCard } from '@/components/app-card';
import { useDesignSystem } from '@/constants/design-system';
import { usePromoStore } from '@/store/promo-store';
import type { QuotaLimitType, ScheduleType } from '@/types/models';
import {
  formatTimeHHMM,
  getMonthlyDays,
  getQuotaStatus,
  pad2,
} from '@/utils/promo-engine';
import {
  filterTemplatesForSingleCard,
  filterTemplatesForUserCards,
} from '@/utils/promo-matcher';
import {
  type PromoQuickTemplate,
  REMINDER_OFFSET_OPTIONS,
  WEEKDAY_OPTIONS,
} from '@/utils/seed-data';
import {
  canAddAnotherCard,
  canAddAnotherPromo,
  canEnableQuotaTracking,
  FREE_TIER_LIMITS,
} from '@/utils/subscription';

const COMMON_TIME_PRESETS: { label: string; hour: number; minute: number }[] = [
  { label: '00:00 午夜', hour: 0, minute: 0 },
  { label: '09:00 早鳥', hour: 9, minute: 0 },
  { label: '10:00 熱門', hour: 10, minute: 0 },
  { label: '12:00 午間', hour: 12, minute: 0 },
  { label: '15:00 下午', hour: 15, minute: 0 },
  { label: '20:00 晚間', hour: 20, minute: 0 },
];

const MONTHLY_DAY_PRESETS: { label: string; days: number[] }[] = [
  { label: '每月 1 號', days: [1] },
  { label: '1、11、21 號 (JCB)', days: [1, 11, 21] },
  { label: '1、15 號', days: [1, 15] },
];

const QUOTA_PRESETS = [1, 2, 3, 4, 6, 12];

export default function PromoEditorModal() {
  const { id, cardId: paramCardId, templateId: paramTemplateId } = useLocalSearchParams<{
    id?: string;
    cardId?: string;
    templateId?: string;
  }>();
  const insets = useSafeAreaInsets();
  const { colors, radius, space, type, iconSize, strokeWidth, overlayColor } = useDesignSystem();

  const {
    cards,
    promos,
    promoTemplates,
    promoTemplatesUpdatedAt,
    isPro,
    addPromo,
    updatePromo,
    deletePromo,
    adjustManualYearlyQuota,
    deleteRegistrationRecord,
    openRegistrationUrl,
    exportCalendarIcs,
    showToast,
  } = usePromoStore();

  const existing = promos.find((p) => p.id === id);
  const initialTemplate = !existing && paramTemplateId
    ? promoTemplates.find((t) => t.id === paramTemplateId)
    : undefined;
  const currentYear = new Date().getFullYear();

  const defaultOnceDate = useMemo(() => {
    const dt = new Date();
    dt.setDate(dt.getDate() + 3);
    return `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
  }, []);

  const [cardId, setCardId] = useState<string>(
    existing?.cardId ?? paramCardId ?? cards[0]?.id ?? ''
  );
  const effectiveCardId = cardId || cards[0]?.id || '';
  const [title, setTitle] = useState(existing?.title ?? initialTemplate?.title ?? '');
  const [rewardSummary, setRewardSummary] = useState(
    existing?.rewardSummary ?? initialTemplate?.rewardSummary ?? ''
  );
  const [registrationUrl, setRegistrationUrl] = useState(
    existing?.registrationUrl ?? initialTemplate?.registrationUrl ?? ''
  );
  const [scheduleType, setScheduleType] = useState<ScheduleType>(
    existing?.scheduleType ?? initialTemplate?.scheduleType ?? 'monthly'
  );
  const [daysOfMonth, setDaysOfMonth] = useState<number[]>(() => {
    if (existing) return getMonthlyDays(existing);
    if (initialTemplate?.daysOfMonth && initialTemplate.daysOfMonth.length > 0) {
      return [...initialTemplate.daysOfMonth].sort((a, b) => a - b);
    }
    if (initialTemplate?.dayOfMonth !== undefined) {
      return [initialTemplate.dayOfMonth];
    }
    return [1];
  });
  const [dayOfWeek, setDayOfWeek] = useState<number>(
    existing?.dayOfWeek ?? initialTemplate?.dayOfWeek ?? 3
  );
  const [onceDate, setOnceDate] = useState<string>(
    existing?.onceDate ?? initialTemplate?.onceDate ?? defaultOnceDate
  );
  const [hour, setHour] = useState<number>(existing?.hour ?? initialTemplate?.hour ?? 9);
  const [minute, setMinute] = useState<number>(
    existing?.minute ?? initialTemplate?.minute ?? 0
  );
  const [reminderOffsets, setReminderOffsets] = useState<number[]>(() => {
    if (existing?.reminderOffsets) return existing.reminderOffsets;
    if (initialTemplate) {
      return isPro
        ? initialTemplate.reminderOffsets
        : initialTemplate.reminderOffsets.slice(
            -FREE_TIER_LIMITS.maxReminderOffsetsPerPromo
          );
    }
    return isPro ? [30, 10, 5, 1, 0] : [10, 0];
  });
  const [quotaType, setQuotaType] = useState<QuotaLimitType>(() => {
    if (existing?.quotaType) return existing.quotaType;
    if (
      initialTemplate &&
      initialTemplate.quotaType !== 'unlimited' &&
      canEnableQuotaTracking(promos, isPro)
    ) {
      return initialTemplate.quotaType;
    }
    return 'unlimited';
  });
  const [maxQuota, setMaxQuota] = useState<number>(
    existing?.maxQuota ?? initialTemplate?.maxQuota ?? 3
  );
  const [initialUsedThisYear, setInitialUsedThisYear] = useState<number>(0);
  const [quickCopyText, setQuickCopyText] = useState(existing?.quickCopyText ?? '');
  const [notes, setNotes] = useState(existing?.notes ?? initialTemplate?.notes ?? '');
  const [enabled, setEnabled] = useState<boolean>(existing?.enabled ?? true);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  // Bottom Sheet states for Template Picker & Card Picker
  const [templateSheetOpen, setTemplateSheetOpen] = useState(false);
  const [templateSearch, setTemplateSearch] = useState('');
  const [templateScope, setTemplateScope] = useState<'current_card' | 'my_cards' | 'all'>(
    paramCardId ? 'current_card' : 'my_cards'
  );
  const [selectedTemplateTag, setSelectedTemplateTag] = useState<string | null>(
    initialTemplate?.tag ?? null
  );
  const [cardSheetOpen, setCardSheetOpen] = useState(false);
  const [cardSearch, setCardSearch] = useState('');

  const selectedCard = useMemo(
    () => cards.find((c) => c.id === effectiveCardId) ?? null,
    [cards, effectiveCardId]
  );

  const singleCardTemplates = useMemo(
    () => filterTemplatesForSingleCard(promoTemplates, selectedCard),
    [promoTemplates, selectedCard]
  );

  const templateMatchResult = useMemo(
    () => filterTemplatesForUserCards(promoTemplates, cards),
    [promoTemplates, cards]
  );

  const matchedTemplatesOnly = useMemo(
    () => templateMatchResult.matched.map((m) => m.template),
    [templateMatchResult]
  );

  const matchReasonByTemplateId = useMemo(
    () => new Map(templateMatchResult.matched.map((m) => [m.template.id, m.matchReason])),
    [templateMatchResult]
  );

  const effectiveTemplateScope =
    templateScope === 'current_card' && !selectedCard ? 'my_cards' : templateScope;

  const filteredTemplates = useMemo(() => {
    const baseList =
      effectiveTemplateScope === 'current_card'
        ? singleCardTemplates
        : effectiveTemplateScope === 'my_cards' && cards.length > 0
          ? matchedTemplatesOnly
          : promoTemplates;
    const q = templateSearch.trim().toLowerCase();
    if (!q) return baseList;
    return baseList.filter(
      (t) =>
        (t.bankName ?? '').toLowerCase().includes(q) ||
        t.tag.toLowerCase().includes(q) ||
        t.title.toLowerCase().includes(q) ||
        t.rewardSummary.toLowerCase().includes(q)
    );
  }, [
    templateSearch,
    effectiveTemplateScope,
    cards.length,
    singleCardTemplates,
    promoTemplates,
    matchedTemplatesOnly,
  ]);

  const filteredCards = useMemo(() => {
    const q = cardSearch.trim().toLowerCase();
    if (!q) return cards;
    return cards.filter(
      (c) =>
        c.bankName.toLowerCase().includes(q) ||
        c.cardName.toLowerCase().includes(q) ||
        (c.lastFour ?? '').includes(q) ||
        (c.network ?? '').toLowerCase().includes(q)
    );
  }, [cards, cardSearch]);

  const openPaywall = (reason: string) => {
    router.push({ pathname: '/paywall', params: { reason } });
  };

  const toggleMonthlyDay = (day: number) => {
    setDaysOfMonth((prev) => {
      if (prev.includes(day)) {
        if (prev.length <= 1) return prev; // Keep at least 1 day selected
        return prev.filter((d) => d !== day);
      }
      return [...prev, day].sort((a, b) => a - b);
    });
  };

  const toggleOffset = (val: number) => {
    if (reminderOffsets.includes(val)) {
      setReminderOffsets((prev) => prev.filter((x) => x !== val));
      return;
    }
    if (!isPro && reminderOffsets.length >= FREE_TIER_LIMITS.maxReminderOffsetsPerPromo) {
      openPaywall(
        `免費版每項活動最多可設 ${FREE_TIER_LIMITS.maxReminderOffsetsPerPromo} 段提前提醒，升級 Pro 即可解鎖最多 8 段連環倒數提醒！`
      );
      return;
    }
    setReminderOffsets((prev) => [...prev, val].sort((a, b) => b - a));
  };

  const handleSelectQuotaType = (nextType: QuotaLimitType) => {
    if (nextType !== 'unlimited' && !canEnableQuotaTracking(promos, isPro, existing?.id)) {
      openPaywall(
        `免費版可免費體驗 ${FREE_TIER_LIMITS.maxQuotaTrackedPromos} 項「單卡年度上限追蹤」，升級 Pro 即可為所有卡片開啟年度上限防呆與滿額停鬧鐘！`
      );
      return;
    }
    setQuotaType(nextType);
  };

  const applyTemplate = (tpl: PromoQuickTemplate) => {
    setSelectedTemplateTag(tpl.tag);
    setTitle(tpl.title);
    setRewardSummary(tpl.rewardSummary);
    setRegistrationUrl(tpl.registrationUrl);
    setScheduleType(tpl.scheduleType);
    if (tpl.daysOfMonth && tpl.daysOfMonth.length > 0) {
      setDaysOfMonth([...tpl.daysOfMonth].sort((a, b) => a - b));
    } else if (tpl.dayOfMonth !== undefined) {
      setDaysOfMonth([tpl.dayOfMonth]);
    }
    if (tpl.dayOfWeek !== undefined) setDayOfWeek(tpl.dayOfWeek);
    if (tpl.onceDate) setOnceDate(tpl.onceDate);
    setHour(tpl.hour);
    setMinute(tpl.minute);
    const nextOffsets = isPro
      ? tpl.reminderOffsets
      : tpl.reminderOffsets.slice(-FREE_TIER_LIMITS.maxReminderOffsetsPerPromo);
    setReminderOffsets(nextOffsets);

    if (
      tpl.quotaType !== 'unlimited' &&
      !canEnableQuotaTracking(promos, isPro, existing?.id)
    ) {
      setQuotaType('unlimited');
      showToast(
        `已套用「${tpl.tag}」範本（免費版年度限額體驗額度已滿 1/1，升級 Pro 可無限追蹤）`,
        'info'
      );
    } else {
      setQuotaType(tpl.quotaType);
      if (tpl.maxQuota !== undefined) setMaxQuota(tpl.maxQuota);
      showToast(`已套用「${tpl.tag}」範本，選擇綁定卡片即可儲存`, 'info');
    }
    setNotes(tpl.notes);
    setTemplateSheetOpen(false);
  };

  const pickerDateValue = useMemo(() => {
    const d = new Date();
    d.setHours(hour, minute, 0, 0);
    return d;
  }, [hour, minute]);

  const onNativeTimeChange = (_event: DateTimePickerEvent, selectedDate?: Date) => {
    if (selectedDate) {
      setHour(selectedDate.getHours());
      setMinute(selectedDate.getMinutes());
    }
  };

  const notifyValidationError = (heading: string, detail: string) => {
    if (Platform.OS === 'web') {
      showToast(`${heading}：${detail}`, 'warning');
    } else {
      Alert.alert(heading, detail);
    }
  };

  const isValidCalendarDate = (isoDate: string): boolean => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return false;
    const [y, m, d] = isoDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
  };

  const handleSave = () => {
    if (!existing && !canAddAnotherPromo(promos, isPro)) {
      openPaywall(
        `免費版最多可建立 ${FREE_TIER_LIMITS.maxPromos} 個搶優惠排程，升級 Pro 即可無限新增！`
      );
      return;
    }
    if (!effectiveCardId) {
      notifyValidationError('請先選擇或新增信用卡', '請先建立一張信用卡後再綁定優惠活動。');
      return;
    }
    if (!title.trim()) {
      notifyValidationError('請輸入優惠活動名稱', '例如：JCB 悠遊自動加值 10% 回饋登錄');
      return;
    }
    if (scheduleType === 'once' && !isValidCalendarDate(onceDate.trim())) {
      notifyValidationError('日期格式錯誤', '請輸入有效的 YYYY-MM-DD 日期（例如 2026-12-12）。');
      return;
    }

    const sortedMonthlyDays =
      daysOfMonth.length > 0 ? [...new Set(daysOfMonth)].sort((a, b) => a - b) : [1];

    const payload = {
      cardId: effectiveCardId,
      title,
      rewardSummary: rewardSummary.trim() || '限時限量搶登錄回饋',
      registrationUrl,
      scheduleType,
      dayOfMonth: sortedMonthlyDays[0],
      daysOfMonth: sortedMonthlyDays,
      dayOfWeek,
      onceDate: onceDate.trim(),
      hour,
      minute,
      reminderOffsets: reminderOffsets.length > 0 ? reminderOffsets : [10, 0],
      quotaType,
      maxQuota: quotaType === 'unlimited' ? undefined : Math.max(1, maxQuota),
      enabled,
      quickCopyText,
      notes,
    };

    if (existing) {
      updatePromo(existing.id, payload);
    } else {
      addPromo(payload, quotaType === 'unlimited' ? 0 : initialUsedThisYear);
    }
    router.back();
  };

  const handleDelete = () => {
    if (!existing) return;
    if (Platform.OS === 'web') {
      if (window.confirm(`確定要刪除「${existing.title}」嗎？`)) {
        deletePromo(existing.id);
        router.back();
      }
      return;
    }
    Alert.alert('刪除優惠活動', `確定要刪除「${existing.title}」及所有提醒排程嗎？`, [
      { text: '取消', style: 'cancel' },
      {
        text: '確定刪除',
        style: 'destructive',
        onPress: () => {
          deletePromo(existing.id);
          router.back();
        },
      },
    ]);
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

  const existingQuota = existing ? getQuotaStatus(existing, currentYear) : null;
  const hasHighDay = daysOfMonth.some((d) => d >= 29);

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: colors.bg.canvas }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen
        options={{
          title: existing ? '編輯搶優惠活動' : '新增搶優惠活動',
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
        {/* Popular Promo Templates Trigger -> Bottom Sheet (No Emoji, No Horizontal Scroll) */}
        {!existing ? (
          <AppCard style={{ gap: space.sm }}>
            <View style={[styles.rowInline, { gap: space.xs }]}>
              <Sparkles
                size={iconSize.sm}
                color={colors.brand.primary}
                strokeWidth={strokeWidth}
              />
              <Text style={[type.headline, { color: colors.text.primary }]}>
                套用熱門搶登錄範本
              </Text>
            </View>
            <Pressable
              onPress={() => {
                setTemplateSearch('');
                setTemplateSheetOpen(true);
              }}
              style={({ pressed }) => [
                styles.pickerTrigger,
                {
                  backgroundColor: selectedTemplateTag
                    ? colors.brand.soft
                    : colors.bg.surfaceSubtle,
                  borderColor: selectedTemplateTag
                    ? colors.brand.primary
                    : colors.border.subtle,
                  borderRadius: radius.md,
                  paddingHorizontal: space.md,
                  gap: space.sm,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}>
              <Text
                style={[
                  type.body,
                  {
                    color: selectedTemplateTag
                      ? colors.brand.onSoft
                      : colors.text.secondary,
                    fontWeight: selectedTemplateTag ? '600' : '400',
                    flex: 1,
                  },
                ]}
                numberOfLines={1}>
                {selectedTemplateTag
                  ? `已套用：${selectedTemplateTag}（點此更換）`
                  : selectedCard && singleCardTemplates.length > 0
                    ? `點此挑選「${selectedCard.cardName}」適用活動（${singleCardTemplates.length} 款）`
                    : `點此挑選已登錄卡片活動（適用 ${matchedTemplatesOnly.length} 款）`}
              </Text>
              <ChevronDown
                size={iconSize.sm}
                color={selectedTemplateTag ? colors.brand.onSoft : colors.text.secondary}
                strokeWidth={strokeWidth}
              />
            </Pressable>
          </AppCard>
        ) : null}

        {/* Step 1: Select Card via Searchable Bottom Sheet (No Horizontal Scroll) */}
        <AppCard style={{ gap: space.sm }}>
          <View style={styles.rowBetween}>
            <Text style={[type.headline, { color: colors.text.primary }]}>
              1. 選擇綁定信用卡
            </Text>
            <Pressable
              onPress={() => {
                if (!canAddAnotherCard(cards, isPro)) {
                  openPaywall(
                    `免費版最多可管理 ${FREE_TIER_LIMITS.maxCards} 張信用卡，升級 Pro 即可無限新增！`
                  );
                  return;
                }
                router.push('/bank-catalog');
              }}
              hitSlop={8}>
              <Text style={[type.caption, { color: colors.brand.primary, fontWeight: '600' }]}>
                ＋ 新增卡片
              </Text>
            </Pressable>
          </View>

          {cards.length === 0 ? (
            <AppButton
              variant="secondary"
              label="尚未建立信用卡，點此前往銀行列表新增"
              onPress={() => router.push('/bank-catalog')}
            />
          ) : (
            <Pressable
              onPress={() => {
                setCardSearch('');
                setCardSheetOpen(true);
              }}
              style={({ pressed }) => [
                styles.pickerTrigger,
                {
                  backgroundColor: selectedCard
                    ? colors.brand.soft
                    : colors.bg.surfaceSubtle,
                  borderColor: selectedCard
                    ? colors.brand.primary
                    : colors.border.subtle,
                  borderRadius: radius.md,
                  paddingHorizontal: space.md,
                  gap: space.sm,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}>
              <CreditCardIcon
                size={iconSize.sm}
                color={selectedCard ? colors.brand.onSoft : colors.text.secondary}
                strokeWidth={strokeWidth}
              />
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    type.body,
                    {
                      color: selectedCard ? colors.brand.onSoft : colors.text.secondary,
                      fontWeight: '600',
                    },
                  ]}
                  numberOfLines={1}>
                  {selectedCard
                    ? `${selectedCard.cardName}${selectedCard.lastFour ? ` (${selectedCard.lastFour})` : ''}`
                    : '請選擇要綁定的信用卡'}
                </Text>
                {selectedCard ? (
                  <Text
                    style={[type.micro, { color: colors.brand.onSoft, opacity: 0.8 }]}
                    numberOfLines={1}>
                    {selectedCard.bankName}
                    {selectedCard.network ? ` · ${selectedCard.network}` : ''}
                  </Text>
                ) : null}
              </View>
              <ChevronDown
                size={iconSize.sm}
                color={selectedCard ? colors.brand.onSoft : colors.text.secondary}
                strokeWidth={strokeWidth}
              />
            </Pressable>
          )}
        </AppCard>

        {/* Step 2: Promo Info & URL */}
        <AppCard style={{ gap: space.sm }}>
          <Text style={[type.headline, { color: colors.text.primary }]}>
            2. 優惠內容與登錄網址
          </Text>

          <Text style={[type.caption, { color: colors.text.secondary }]}>活動名稱 *</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            onFocus={() => setFocusedField('title')}
            onBlur={() => setFocusedField(null)}
            placeholder="例如：JCB 晶緻悠遊卡自動加值 10% 登錄"
            placeholderTextColor={colors.text.tertiary}
            style={inputStyleFor('title')}
          />

          <Text style={[type.caption, { color: colors.text.secondary }]}>回饋摘要說明</Text>
          <TextInput
            value={rewardSummary}
            onChangeText={setRewardSummary}
            onFocus={() => setFocusedField('reward')}
            onBlur={() => setFocusedField(null)}
            placeholder="例如：每月上限 $50、滿 $3,000 送 $300 刷卡金"
            placeholderTextColor={colors.text.tertiary}
            multiline
            style={inputStyleFor('reward', true)}
          />

          <View style={styles.rowBetween}>
            <Text style={[type.caption, { color: colors.text.secondary }]}>
              銀行搶登錄網址（一鍵開啟）
            </Text>
            {registrationUrl.trim() ? (
              <Pressable
                onPress={() => void openRegistrationUrl(registrationUrl)}
                style={[styles.rowInline, { gap: space.xs }]}>
                <ExternalLink
                  size={13}
                  color={colors.brand.primary}
                  strokeWidth={strokeWidth}
                />
                <Text style={[type.caption, { color: colors.brand.primary, fontWeight: '600' }]}>
                  測試開啟
                </Text>
              </Pressable>
            ) : null}
          </View>
          <TextInput
            value={registrationUrl}
            onChangeText={setRegistrationUrl}
            onFocus={() => setFocusedField('url')}
            onBlur={() => setFocusedField(null)}
            placeholder="https://..."
            placeholderTextColor={colors.text.tertiary}
            autoCapitalize="none"
            keyboardType="url"
            style={inputStyleFor('url')}
          />

          <Text style={[type.caption, { color: colors.text.secondary }]}>
            一鍵複製小幫手（選填，如末四碼 / 優惠代碼）
          </Text>
          <TextInput
            value={quickCopyText}
            onChangeText={setQuickCopyText}
            onFocus={() => setFocusedField('copy')}
            onBlur={() => setFocusedField(null)}
            placeholder="搶登錄前可一鍵複製到剪貼簿，例如：8816"
            placeholderTextColor={colors.text.tertiary}
            style={inputStyleFor('copy')}
          />
        </AppCard>

        {/* Step 3: Schedule & Time (Multi-Day Monthly Support) */}
        <AppCard style={{ gap: space.sm }}>
          <Text style={[type.headline, { color: colors.text.primary }]}>
            3. 搶優惠日期與開搶時間
          </Text>

          <View
            style={[
              styles.segmentedBar,
              { backgroundColor: colors.bg.surfaceSubtle, borderRadius: radius.md },
            ]}>
            {(
              [
                { key: 'monthly', label: '每月固定日期' },
                { key: 'weekly', label: '每週固定星期' },
                { key: 'once', label: '單次指定日期' },
              ] as const
            ).map((opt) => {
              const active = scheduleType === opt.key;
              return (
                <Pressable
                  key={opt.key}
                  onPress={() => setScheduleType(opt.key)}
                  style={[
                    styles.segmentBtn,
                    {
                      borderRadius: radius.sm,
                      backgroundColor: active ? colors.brand.primary : 'transparent',
                    },
                  ]}>
                  <Text
                    style={[
                      type.caption,
                      {
                        color: active ? colors.brand.onPrimary : colors.text.secondary,
                        fontWeight: active ? '600' : '500',
                      },
                    ]}>
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {scheduleType === 'monthly' && (
            <View style={{ gap: space.sm }}>
              <Text style={[type.caption, { color: colors.text.secondary }]}>
                選擇每月開搶日期（可複選多天，目前：每月 {daysOfMonth.join('、')} 號）
              </Text>

              {/* Quick Multi-Day Presets */}
              <View style={[styles.chipsWrap, { gap: space.sm }]}>
                {MONTHLY_DAY_PRESETS.map((preset) => {
                  const isExact =
                    preset.days.length === daysOfMonth.length &&
                    preset.days.every((d, i) => daysOfMonth[i] === d);
                  return (
                    <Pressable
                      key={preset.label}
                      onPress={() => setDaysOfMonth([...preset.days])}
                      style={[
                        styles.choicePill,
                        {
                          backgroundColor: isExact
                            ? colors.brand.soft
                            : colors.bg.surfaceSubtle,
                          borderColor: isExact ? colors.brand.primary : 'transparent',
                          borderWidth: isExact ? 1 : 0,
                          borderRadius: radius.full,
                        },
                      ]}>
                      <Text
                        style={[
                          type.micro,
                          {
                            color: isExact ? colors.brand.onSoft : colors.text.secondary,
                            fontWeight: '600',
                          },
                        ]}>
                        {preset.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={[styles.daysGrid, { gap: space.xs }]}>
                {Array.from({ length: 31 }).map((_, idx) => {
                  const d = idx + 1;
                  const active = daysOfMonth.includes(d);
                  return (
                    <Pressable
                      key={d}
                      onPress={() => toggleMonthlyDay(d)}
                      style={[
                        styles.dayCell,
                        {
                          backgroundColor: active
                            ? colors.brand.primary
                            : colors.bg.surfaceSubtle,
                          borderRadius: radius.sm,
                        },
                      ]}>
                      <Text
                        style={[
                          type.caption,
                          styles.tabular,
                          {
                            color: active
                              ? colors.brand.onPrimary
                              : colors.text.primary,
                            fontWeight: active ? '700' : '500',
                          },
                        ]}>
                        {d}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {daysOfMonth.length > 1 ? (
                <Text style={[type.micro, { color: colors.text.secondary }]}>
                  若當月已在前面梯次標記「已搶到」，系統將自動跳過該月後續梯次提醒。
                </Text>
              ) : null}

              {hasHighDay && (
                <Text style={[type.micro, { color: colors.status.warning }]}>
                  遇到小月無該日期（如 2 月），系統會自動在當月最後一天提醒您。
                </Text>
              )}
            </View>
          )}

          {scheduleType === 'weekly' && (
            <View style={{ gap: space.sm }}>
              <Text style={[type.caption, { color: colors.text.secondary }]}>
                選擇每週固定星期幾
              </Text>
              <View style={[styles.chipsWrap, { gap: space.sm }]}>
                {WEEKDAY_OPTIONS.map((w) => {
                  const active = dayOfWeek === w.value;
                  return (
                    <Pressable
                      key={w.value}
                      onPress={() => setDayOfWeek(w.value)}
                      style={[
                        styles.choicePill,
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
                            color: active
                              ? colors.brand.onPrimary
                              : colors.text.primary,
                          },
                        ]}>
                        每{w.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}

          {scheduleType === 'once' && (
            <View style={{ gap: space.xs }}>
              <Text style={[type.caption, { color: colors.text.secondary }]}>
                指定活動日期（YYYY-MM-DD）
              </Text>
              <TextInput
                value={onceDate}
                onChangeText={setOnceDate}
                onFocus={() => setFocusedField('onceDate')}
                onBlur={() => setFocusedField(null)}
                placeholder="2026-12-12"
                placeholderTextColor={colors.text.tertiary}
                style={inputStyleFor('onceDate')}
              />
            </View>
          )}

          <Text style={[type.caption, { color: colors.text.secondary, marginTop: space.xs }]}>
            開搶時間（24 小時制：{formatTimeHHMM(hour, minute)}）
          </Text>

          <View style={[styles.chipsWrap, { gap: space.sm }]}>
            {COMMON_TIME_PRESETS.map((preset) => {
              const active = hour === preset.hour && minute === preset.minute;
              return (
                <Pressable
                  key={preset.label}
                  onPress={() => {
                    setHour(preset.hour);
                    setMinute(preset.minute);
                  }}
                  style={[
                    styles.choicePill,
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
                      styles.tabular,
                      {
                        color: active ? colors.brand.onPrimary : colors.text.primary,
                      },
                    ]}>
                    {preset.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View
            style={[
              styles.timeControlRow,
              {
                backgroundColor: colors.bg.surfaceSubtle,
                borderRadius: radius.md,
                padding: 12,
              },
            ]}>
            {Platform.OS === 'ios' ? (
              <View style={styles.rowBetween}>
                <Text style={[type.caption, { color: colors.text.primary }]}>
                  精確時間微調
                </Text>
                <DateTimePicker
                  value={pickerDateValue}
                  mode="time"
                  locale="zh-TW"
                  display="compact"
                  onChange={onNativeTimeChange}
                />
              </View>
            ) : (
              <View style={styles.manualTimeRow}>
                <View style={[styles.rowInline, { gap: space.sm }]}>
                  <Pressable
                    onPress={() => setHour((h) => (h + 23) % 24)}
                    style={[
                      styles.miniStepBtn,
                      { backgroundColor: colors.brand.soft, borderRadius: radius.sm },
                    ]}>
                    <Minus size={14} color={colors.brand.onSoft} strokeWidth={strokeWidth} />
                  </Pressable>
                  <Text style={[type.headline, styles.tabular, { color: colors.text.primary }]}>
                    {pad2(hour)} 時
                  </Text>
                  <Pressable
                    onPress={() => setHour((h) => (h + 1) % 24)}
                    style={[
                      styles.miniStepBtn,
                      { backgroundColor: colors.brand.soft, borderRadius: radius.sm },
                    ]}>
                    <Plus size={14} color={colors.brand.onSoft} strokeWidth={strokeWidth} />
                  </Pressable>
                </View>

                <Text style={[type.headline, { color: colors.text.secondary }]}>:</Text>

                <View style={[styles.rowInline, { gap: space.sm }]}>
                  <Pressable
                    onPress={() => setMinute((m) => (m + 55) % 60)}
                    style={[
                      styles.miniStepBtn,
                      { backgroundColor: colors.brand.soft, borderRadius: radius.sm },
                    ]}>
                    <Text style={[type.caption, { color: colors.brand.onSoft, fontWeight: '600' }]}>
                      -5
                    </Text>
                  </Pressable>
                  <Text style={[type.headline, styles.tabular, { color: colors.text.primary }]}>
                    {pad2(minute)} 分
                  </Text>
                  <Pressable
                    onPress={() => setMinute((m) => (m + 5) % 60)}
                    style={[
                      styles.miniStepBtn,
                      { backgroundColor: colors.brand.soft, borderRadius: radius.sm },
                    ]}>
                    <Text style={[type.caption, { color: colors.brand.onSoft, fontWeight: '600' }]}>
                      +5
                    </Text>
                  </Pressable>
                </View>
              </View>
            )}
          </View>
        </AppCard>

        {/* Step 4: Multi-stage Pre-event Reminders */}
        <AppCard style={{ gap: space.sm }}>
          <View style={styles.rowBetween}>
            <Text style={[type.headline, { color: colors.text.primary }]}>
              4. 活動前階梯式提醒時間
            </Text>
            <Switch
              value={enabled}
              onValueChange={setEnabled}
              trackColor={{
                false: colors.border.subtle,
                true: colors.brand.primary,
              }}
            />
          </View>

          <Text style={[type.caption, { color: colors.text.secondary }]}>
            {isPro
              ? 'Pro 專業版已解鎖最多 8 段連環倒數提醒。'
              : `免費版每活動最多可選 ${FREE_TIER_LIMITS.maxReminderOffsetsPerPromo} 段提醒（已選 ${reminderOffsets.length}/${FREE_TIER_LIMITS.maxReminderOffsetsPerPromo}），升級 Pro 解鎖全 8 段連環倒數。`}
          </Text>

          <View style={[styles.chipsWrap, { gap: space.sm }]}>
            {REMINDER_OFFSET_OPTIONS.map((opt) => {
              const selected = reminderOffsets.includes(opt.value);
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => toggleOffset(opt.value)}
                  style={[
                    styles.choicePill,
                    {
                      backgroundColor: selected
                        ? colors.brand.primary
                        : colors.bg.surfaceSubtle,
                      borderRadius: radius.full,
                      gap: space.xs,
                    },
                  ]}>
                  {selected ? (
                    <Check
                      size={14}
                      color={colors.brand.onPrimary}
                      strokeWidth={strokeWidth}
                    />
                  ) : null}
                  <Text
                    style={[
                      type.caption,
                      styles.tabular,
                      {
                        color: selected
                          ? colors.brand.onPrimary
                          : colors.text.primary,
                      },
                    ]}>
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </AppCard>

        {/* Step 5: Per-Card Annual / Total Quota Tracker */}
        <AppCard style={{ gap: space.sm }}>
          <Text style={[type.headline, { color: colors.text.primary }]}>
            5. 單卡登錄次數上限追蹤
          </Text>
          <Text style={[type.caption, { color: colors.text.secondary }]}>
            開啟後系統自動統計今年已搶到次數，額滿後自動暫停今年剩餘月份鬧鐘。
          </Text>

          <View
            style={[
              styles.segmentedBar,
              { backgroundColor: colors.bg.surfaceSubtle, borderRadius: radius.md },
            ]}>
            {(
              [
                { key: 'unlimited', label: '無次數限制' },
                { key: 'yearly', label: '單卡每年上限' },
                { key: 'total', label: '活動總上限' },
              ] as const
            ).map((opt) => {
              const active = quotaType === opt.key;
              const lockedQuotaOpt =
                opt.key !== 'unlimited' &&
                !canEnableQuotaTracking(promos, isPro, existing?.id);
              return (
                <Pressable
                  key={opt.key}
                  onPress={() => handleSelectQuotaType(opt.key)}
                  style={[
                    styles.segmentBtn,
                    styles.rowInline,
                    {
                      borderRadius: radius.sm,
                      backgroundColor: active ? colors.status.success : 'transparent',
                      justifyContent: 'center',
                      gap: space.xs,
                    },
                  ]}>
                  {lockedQuotaOpt ? (
                    <Crown
                      size={13}
                      color={colors.status.warning}
                      strokeWidth={strokeWidth}
                    />
                  ) : null}
                  <Text
                    style={[
                      type.caption,
                      {
                        color: active ? colors.brand.onPrimary : colors.text.secondary,
                        fontWeight: active ? '600' : '500',
                      },
                    ]}>
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {quotaType !== 'unlimited' && (
            <View style={{ gap: space.sm, marginTop: space.xs }}>
              <Text style={[type.caption, { color: colors.text.secondary }]}>
                設定{quotaType === 'yearly' ? '單卡每年' : '活動期間'}最多可登錄幾次：
              </Text>

              <View style={[styles.chipsWrap, { gap: space.sm }]}>
                {QUOTA_PRESETS.map((n) => {
                  const active = maxQuota === n;
                  return (
                    <Pressable
                      key={n}
                      onPress={() => setMaxQuota(n)}
                      style={[
                        styles.choicePill,
                        {
                          backgroundColor: active
                            ? colors.status.success
                            : colors.bg.surfaceSubtle,
                          borderRadius: radius.full,
                        },
                      ]}>
                      <Text
                        style={[
                          type.caption,
                          styles.tabular,
                          {
                            color: active
                              ? colors.brand.onPrimary
                              : colors.text.primary,
                          },
                        ]}>
                        限 {n} 次
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View
                style={[
                  styles.stepperCard,
                  {
                    backgroundColor: colors.bg.surfaceSubtle,
                    borderRadius: radius.md,
                    padding: 12,
                  },
                ]}>
                <Text style={[type.caption, { color: colors.text.primary, fontWeight: '600' }]}>
                  自訂上限次數
                </Text>
                <View style={[styles.rowInline, { gap: space.sm }]}>
                  <Pressable
                    onPress={() => {
                      const nextMax = Math.max(1, maxQuota - 1);
                      setMaxQuota(nextMax);
                      setInitialUsedThisYear((u) => Math.min(u, nextMax));
                    }}
                    style={[
                      styles.roundStepBtn,
                      {
                        backgroundColor: colors.bg.surfaceElevated,
                        borderColor: colors.border.subtle,
                        borderWidth: 1,
                        borderRadius: radius.sm,
                      },
                    ]}>
                    <Minus size={16} color={colors.text.primary} strokeWidth={strokeWidth} />
                  </Pressable>
                  <Text
                    style={[
                      type.headline,
                      styles.tabular,
                      { color: colors.text.primary, minWidth: 44, textAlign: 'center' },
                    ]}>
                    {maxQuota} 次
                  </Text>
                  <Pressable
                    onPress={() => setMaxQuota((q) => Math.min(36, q + 1))}
                    style={[
                      styles.roundStepBtn,
                      { backgroundColor: colors.status.success, borderRadius: radius.sm },
                    ]}>
                    <Plus size={16} color={colors.brand.onPrimary} strokeWidth={strokeWidth} />
                  </Pressable>
                </View>
              </View>

              {!existing ? (
                <View
                  style={[
                    styles.stepperCard,
                    {
                      backgroundColor: colors.bg.surfaceSubtle,
                      borderRadius: radius.md,
                      padding: 12,
                    },
                  ]}>
                  <View style={{ flex: 1 }}>
                    <Text style={[type.caption, { color: colors.text.primary, fontWeight: '600' }]}>
                      {currentYear} 年先前已登錄過幾次？
                    </Text>
                    <Text style={[type.micro, { color: colors.text.secondary }]}>
                      可直接補登今年已用掉的額度
                    </Text>
                  </View>
                  <View style={[styles.rowInline, { gap: space.sm }]}>
                    <Pressable
                      onPress={() => setInitialUsedThisYear((u) => Math.max(0, u - 1))}
                      style={[
                        styles.roundStepBtn,
                        {
                          backgroundColor: colors.bg.surfaceElevated,
                          borderColor: colors.border.subtle,
                          borderWidth: 1,
                          borderRadius: radius.sm,
                        },
                      ]}>
                      <Minus size={16} color={colors.text.primary} strokeWidth={strokeWidth} />
                    </Pressable>
                    <Text
                      style={[
                        type.headline,
                        styles.tabular,
                        { color: colors.text.primary, minWidth: 44, textAlign: 'center' },
                      ]}>
                      {initialUsedThisYear} 次
                    </Text>
                    <Pressable
                      onPress={() => setInitialUsedThisYear((u) => Math.min(maxQuota, u + 1))}
                      style={[
                        styles.roundStepBtn,
                        { backgroundColor: colors.brand.primary, borderRadius: radius.sm },
                      ]}>
                      <Plus size={16} color={colors.brand.onPrimary} strokeWidth={strokeWidth} />
                    </Pressable>
                  </View>
                </View>
              ) : (
                <View style={{ gap: space.sm }}>
                  <View
                    style={[
                      styles.stepperCard,
                      {
                        backgroundColor: colors.bg.surfaceSubtle,
                        borderRadius: radius.md,
                        padding: 12,
                      },
                    ]}>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          type.caption,
                          styles.tabular,
                          { color: colors.text.primary, fontWeight: '600' },
                        ]}>
                        目前累計已登錄：{existingQuota?.used ?? 0} / {maxQuota} 次
                      </Text>
                      <Text style={[type.micro, { color: colors.text.secondary }]}>
                        可手動補登或扣回今年度使用次數
                      </Text>
                    </View>
                    <View style={[styles.rowInline, { gap: space.sm }]}>
                      <Pressable
                        onPress={() => adjustManualYearlyQuota(existing.id, currentYear, -1)}
                        disabled={(existingQuota?.used ?? 0) <= 0}
                        style={[
                          styles.roundStepBtn,
                          {
                            backgroundColor: colors.bg.surfaceElevated,
                            borderColor: colors.border.subtle,
                            borderWidth: 1,
                            borderRadius: radius.sm,
                            opacity: (existingQuota?.used ?? 0) <= 0 ? 0.4 : 1,
                          },
                        ]}>
                        <Minus size={16} color={colors.text.primary} strokeWidth={strokeWidth} />
                      </Pressable>
                      <Pressable
                        onPress={() => adjustManualYearlyQuota(existing.id, currentYear, 1)}
                        style={[
                          styles.roundStepBtn,
                          { backgroundColor: colors.brand.primary, borderRadius: radius.sm },
                        ]}>
                        <Plus size={16} color={colors.brand.onPrimary} strokeWidth={strokeWidth} />
                      </Pressable>
                    </View>
                  </View>

                  {existing.registrations.length > 0 && (
                    <View style={{ gap: space.xs }}>
                      <Text style={[type.micro, { color: colors.text.secondary }]}>
                        歷史已登錄紀錄（共 {existing.registrations.length} 筆）
                      </Text>
                      {existing.registrations.map((rec) => (
                        <View
                          key={rec.id}
                          style={[
                            styles.historyRow,
                            {
                              backgroundColor: colors.bg.surfaceSubtle,
                              borderRadius: radius.sm,
                              paddingHorizontal: 12,
                              paddingVertical: 10,
                            },
                          ]}>
                          <View style={{ flex: 1 }}>
                            <Text style={[type.caption, { color: colors.text.primary }]}>
                              {rec.note ?? rec.periodKey}
                            </Text>
                            <Text style={[type.micro, { color: colors.text.secondary }]}>
                              計入年度：{rec.year} 年 · {rec.registeredAt.slice(0, 10)}
                            </Text>
                          </View>
                          <Pressable
                            onPress={() => deleteRegistrationRecord(existing.id, rec.id)}
                            hitSlop={8}>
                            <Text style={[type.caption, { color: colors.status.error }]}>
                              移除
                            </Text>
                          </Pressable>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              )}
            </View>
          )}
        </AppCard>

        {/* Step 6: Notes */}
        <AppCard style={{ gap: space.sm }}>
          <Text style={[type.headline, { color: colors.text.primary }]}>
            6. 搶登錄攻略備註（選填）
          </Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            onFocus={() => setFocusedField('notes')}
            onBlur={() => setFocusedField(null)}
            placeholder="例如：需準備身分證字號＋圖形驗證碼，建議 08:58 先開網頁"
            placeholderTextColor={colors.text.tertiary}
            multiline
            style={[inputStyleFor('notes', true), { minHeight: 88 }]}
          />
        </AppCard>

        <AppButton
          variant="primary"
          label={existing ? '儲存優惠活動與更新提醒鬧鐘' : '建立活動並啟動提醒鬧鐘'}
          onPress={handleSave}
        />

        {existing ? (
          <View style={{ gap: space.sm }}>
            <AppButton
              variant="secondary"
              label="將此活動匯出至系統行事曆 (.ics)"
              onPress={() => {
                if (!isPro) {
                  openPaywall(
                    '「匯出系統行事曆 (.ics 雙重鬧鐘保險)」為 Pro 專業版功能，升級 Pro 即可一鍵匯入！'
                  );
                  return;
                }
                void exportCalendarIcs(existing.id);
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
              variant="danger"
              label="刪除此優惠活動"
              onPress={handleDelete}
              icon={
                <Trash2
                  size={iconSize.sm}
                  color={colors.status.error}
                  strokeWidth={strokeWidth}
                />
              }
            />
          </View>
        ) : null}
      </ScrollView>

      {/* Bottom Sheet 1: Popular Promo Templates Picker */}
      <Modal
        visible={templateSheetOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setTemplateSheetOpen(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={[styles.sheetOverlay, { backgroundColor: overlayColor }]}>
          <Pressable
            style={styles.sheetBackdrop}
            onPress={() => setTemplateSheetOpen(false)}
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
            <View style={styles.rowBetween}>
              <View style={{ gap: 2 }}>
                <Text style={[type.title, { color: colors.text.primary }]}>
                  套用熱門搶登錄範本
                </Text>
                <Text style={[type.micro, styles.tabular, { color: colors.text.secondary }]}>
                  已登錄卡片適用 {matchedTemplatesOnly.length} 筆 · 更新{' '}
                  {promoTemplatesUpdatedAt.replace(/-/g, '/')}
                </Text>
              </View>
              <Pressable
                onPress={() => setTemplateSheetOpen(false)}
                hitSlop={8}
                style={styles.sheetCloseBtn}>
                <X size={iconSize.md} color={colors.text.secondary} strokeWidth={strokeWidth} />
              </Pressable>
            </View>

            {/* Filter toggle: Current Card vs All My Cards vs All Banks + Manual Live Search */}
            <View style={[styles.rowBetween, { gap: space.xs, flexWrap: 'wrap' }]}>
              <View style={[styles.rowInline, { gap: space.xs, flexWrap: 'wrap' }]}>
                {selectedCard ? (
                  <Pressable
                    onPress={() => setTemplateScope('current_card')}
                    style={[
                      styles.choicePill,
                      {
                        backgroundColor:
                          effectiveTemplateScope === 'current_card'
                            ? colors.brand.primary
                            : colors.bg.surfaceSubtle,
                        borderRadius: radius.full,
                      },
                    ]}>
                    <Text
                      style={[
                        type.micro,
                        styles.tabular,
                        {
                          color:
                            effectiveTemplateScope === 'current_card'
                              ? colors.brand.onPrimary
                              : colors.text.secondary,
                          fontWeight: '600',
                        },
                      ]}>
                      此卡適用 ({singleCardTemplates.length})
                    </Text>
                  </Pressable>
                ) : null}
                <Pressable
                  onPress={() => setTemplateScope('my_cards')}
                  style={[
                    styles.choicePill,
                    {
                      backgroundColor:
                        effectiveTemplateScope === 'my_cards'
                          ? colors.brand.primary
                          : colors.bg.surfaceSubtle,
                      borderRadius: radius.full,
                    },
                  ]}>
                  <Text
                    style={[
                      type.micro,
                      styles.tabular,
                      {
                        color:
                          effectiveTemplateScope === 'my_cards'
                            ? colors.brand.onPrimary
                            : colors.text.secondary,
                        fontWeight: '600',
                      },
                    ]}>
                    我的卡片 ({matchedTemplatesOnly.length})
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setTemplateScope('all')}
                  style={[
                    styles.choicePill,
                    {
                      backgroundColor:
                        effectiveTemplateScope === 'all'
                          ? colors.brand.primary
                          : colors.bg.surfaceSubtle,
                      borderRadius: radius.full,
                    },
                  ]}>
                  <Text
                    style={[
                      type.micro,
                      styles.tabular,
                      {
                        color:
                          effectiveTemplateScope === 'all'
                            ? colors.brand.onPrimary
                            : colors.text.secondary,
                        fontWeight: '600',
                      },
                    ]}>
                    全部 ({promoTemplates.length})
                  </Text>
                </Pressable>
              </View>
              <Pressable
                onPress={() => {
                  setTemplateSheetOpen(false);
                  router.push('/card-promo-sync');
                }}
                hitSlop={6}>
                <Text style={[type.micro, { color: colors.brand.primary, fontWeight: '600' }]}>
                  手動搜尋最新活動
                </Text>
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
                value={templateSearch}
                onChangeText={setTemplateSearch}
                placeholder="搜尋熱門範本（如 JCB、國泰、富邦）..."
                placeholderTextColor={colors.text.tertiary}
                style={[
                  { fontSize: type.body.fontSize, fontWeight: type.body.fontWeight },
                  styles.sheetSearchInput,
                  { color: colors.text.primary },
                ]}
              />
              {templateSearch ? (
                <Pressable onPress={() => setTemplateSearch('')} hitSlop={8}>
                  <X size={iconSize.sm} color={colors.text.secondary} strokeWidth={strokeWidth} />
                </Pressable>
              ) : null}
            </View>

            <ScrollView
              style={styles.sheetList}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              contentContainerStyle={{ gap: space.sm, paddingVertical: space.xs }}>
              {filteredTemplates.map((tpl) => {
                const active = selectedTemplateTag === tpl.tag;
                return (
                  <Pressable
                    key={tpl.id}
                    onPress={() => applyTemplate(tpl)}
                    style={[
                      styles.sheetOptionRow,
                      {
                        backgroundColor: active ? colors.brand.soft : colors.bg.surface,
                        borderColor: active ? colors.brand.primary : colors.border.subtle,
                        borderRadius: radius.md,
                        padding: 12,
                      },
                    ]}>
                    <View style={{ flex: 1, gap: 3 }}>
                      <View style={[styles.rowInline, { gap: space.xs }]}>
                        {tpl.bankName ? (
                          <Text
                            style={[
                              type.micro,
                              {
                                color: active ? colors.brand.onSoft : colors.brand.primary,
                                fontWeight: '600',
                              },
                            ]}>
                            {tpl.bankName}
                          </Text>
                        ) : null}
                        <Text
                          style={[
                            type.headline,
                            { color: active ? colors.brand.onSoft : colors.text.primary },
                          ]}>
                          {tpl.tag}
                        </Text>
                      </View>
                      <Text style={[type.caption, { color: colors.text.secondary }]}>
                        {tpl.rewardSummary}
                      </Text>
                      {matchReasonByTemplateId.get(tpl.id) ? (
                        <Text style={[type.micro, { color: colors.status.success, fontWeight: '600' }]}>
                          {matchReasonByTemplateId.get(tpl.id)}
                        </Text>
                      ) : null}
                    </View>
                    {active ? (
                      <Check
                        size={iconSize.md}
                        color={colors.brand.primary}
                        strokeWidth={strokeWidth}
                      />
                    ) : (
                      <Plus
                        size={iconSize.md}
                        color={colors.brand.primary}
                        strokeWidth={strokeWidth}
                      />
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Bottom Sheet 2: Bind Credit Card Picker */}
      <Modal
        visible={cardSheetOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setCardSheetOpen(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={[styles.sheetOverlay, { backgroundColor: overlayColor }]}>
          <Pressable
            style={styles.sheetBackdrop}
            onPress={() => setCardSheetOpen(false)}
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
            <View style={styles.rowBetween}>
              <Text style={[type.title, { color: colors.text.primary }]}>
                選擇綁定信用卡
              </Text>
              <Pressable
                onPress={() => setCardSheetOpen(false)}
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
                value={cardSearch}
                onChangeText={setCardSearch}
                placeholder="輸入銀行、卡名、組織或末四碼快速尋找..."
                placeholderTextColor={colors.text.tertiary}
                style={[
                  { fontSize: type.body.fontSize, fontWeight: type.body.fontWeight },
                  styles.sheetSearchInput,
                  { color: colors.text.primary },
                ]}
              />
              {cardSearch ? (
                <Pressable onPress={() => setCardSearch('')} hitSlop={8}>
                  <X size={iconSize.sm} color={colors.text.secondary} strokeWidth={strokeWidth} />
                </Pressable>
              ) : null}
            </View>

            <ScrollView
              style={styles.sheetList}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              contentContainerStyle={{ gap: space.sm, paddingVertical: space.xs }}>
              {filteredCards.map((c) => {
                const active = cardId === c.id;
                return (
                  <Pressable
                    key={c.id}
                    onPress={() => {
                      setCardId(c.id);
                      setCardSheetOpen(false);
                    }}
                    style={[
                      styles.sheetOptionRow,
                      {
                        backgroundColor: active ? colors.brand.soft : colors.bg.surface,
                        borderColor: active ? colors.brand.primary : colors.border.subtle,
                        borderRadius: radius.md,
                        padding: 12,
                      },
                    ]}>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text
                        style={[
                          type.headline,
                          { color: active ? colors.brand.onSoft : colors.text.primary },
                        ]}>
                        {c.cardName}
                        {c.lastFour ? ` (${c.lastFour})` : ''}
                      </Text>
                      <Text style={[type.micro, { color: colors.text.secondary }]}>
                        {c.bankName}
                        {c.network ? ` · ${c.network}` : ''}
                      </Text>
                    </View>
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
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  rowInline: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pickerTrigger: {
    minHeight: 52,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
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
  segmentedBar: {
    flexDirection: 'row',
    padding: 4,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  choicePill: {
    minHeight: 38,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeControlRow: {},
  manualTimeRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  miniStepBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  roundStepBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sheetOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheetBackdrop: {
    flex: 1,
  },
  sheetContainer: {
    maxHeight: '72%',
  },
  sheetHandle: {
    width: 40,
    height: 4,
    alignSelf: 'center',
    marginBottom: 4,
  },
  sheetCloseBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetSearchBox: {
    height: 48,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  sheetSearchInput: {
    flex: 1,
    paddingVertical: 0,
  },
  sheetList: {
    maxHeight: 380,
  },
  sheetOptionRow: {
    minHeight: 56,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
