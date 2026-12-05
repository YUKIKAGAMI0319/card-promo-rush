import {
  Award,
  Bell,
  CalendarClock,
  CheckCircle2,
  Circle,
  Copy,
  CreditCard as CreditCardIcon,
  Crown,
  ExternalLink,
  Flame,
} from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { AppCard } from '@/components/app-card';
import { useDesignSystem } from '@/constants/design-system';
import type { CreditCard, PromoEvent } from '@/types/models';
import {
  formatDateTimeZh,
  formatOffsetLabel,
  formatScheduleLabel,
  getActiveRushWindow,
  getCountdownParts,
  getNextOccurrence,
  getPeriodDisplayLabel,
  getPeriodKey,
  getQuotaStatus,
  isRegisteredForPeriod,
} from '@/utils/promo-engine';

interface PromoCardProps {
  promo: PromoEvent;
  card?: CreditCard;
  now: Date;
  isPro?: boolean;
  onPressEdit: () => void;
  onToggleEnabled: () => void;
  onToggleRegistered: () => void;
  onOpenUrl: () => void;
  onCopyQuickText?: () => void;
}

export function PromoCard({
  promo,
  card,
  now,
  isPro = true,
  onPressEdit,
  onToggleEnabled,
  onToggleRegistered,
  onOpenUrl,
  onCopyQuickText,
}: PromoCardProps) {
  const { colors, radius, space, type, iconSize, strokeWidth } = useDesignSystem();

  const currentPeriodKey = getPeriodKey(promo, now);
  const periodLabel = getPeriodDisplayLabel(promo, now);
  const isDoneThisPeriod = isRegisteredForPeriod(promo, currentPeriodKey);
  const quota = getQuotaStatus(promo, now.getFullYear());
  const rushWindow = getActiveRushWindow(promo, now);
  const nextOccurrence = getNextOccurrence(promo, now);
  const countdown = nextOccurrence ? getCountdownParts(nextOccurrence, now) : null;

  return (
    <AppCard padding="none" style={styles.card}>
      <Pressable onPress={onPressEdit} style={{ padding: space.md, gap: space.md }}>
        {/* Level 1: Left Circular Icon Well + Title & Card Info + Right Switch */}
        <View style={[styles.topRow, { gap: space.md }]}>
          <View
            style={[
              styles.iconWell,
              {
                backgroundColor: rushWindow.isLiveNow
                  ? colors.status.errorSoft
                  : isDoneThisPeriod
                    ? colors.status.successSoft
                    : colors.bg.surfaceSubtle,
                borderRadius: radius.full,
              },
            ]}>
            {rushWindow.isLiveNow ? (
              <Flame
                size={iconSize.md}
                color={colors.status.error}
                strokeWidth={strokeWidth}
              />
            ) : (
              <CreditCardIcon
                size={iconSize.md}
                color={isDoneThisPeriod ? colors.status.success : colors.brand.primary}
                strokeWidth={strokeWidth}
              />
            )}
          </View>

          <View style={{ flex: 1, gap: space.xs }}>
            <Text style={[type.headline, { color: colors.text.primary }]} numberOfLines={2}>
              {promo.title}
            </Text>
            <Text style={[type.caption, { color: colors.text.secondary }]} numberOfLines={1}>
              {card
                ? `${card.bankName} · ${card.cardName}${card.lastFour ? ` (${card.lastFour})` : ''}`
                : '未指定卡片'}
            </Text>
          </View>

          <Switch
            value={promo.enabled}
            onValueChange={onToggleEnabled}
            trackColor={{
              false: colors.border.subtle,
              true: colors.brand.primary,
            }}
          />
        </View>

        {/* Level 2: Schedule & Countdown Status Row */}
        <View style={[styles.metaRow, { gap: space.sm }]}>
          <View
            style={[
              styles.metaChip,
              {
                backgroundColor: colors.bg.surfaceSubtle,
                borderRadius: radius.sm,
                gap: space.xs,
              },
            ]}>
            <CalendarClock
              size={14}
              color={colors.brand.primary}
              strokeWidth={strokeWidth}
            />
            <Text style={[type.caption, styles.tabular, { color: colors.text.primary }]}>
              {formatScheduleLabel(promo)}
            </Text>
          </View>

          {rushWindow.isLiveNow ? (
            <View
              style={[
                styles.metaChip,
                {
                  backgroundColor: colors.status.errorSoft,
                  borderRadius: radius.sm,
                  gap: space.xs,
                },
              ]}>
              <Text style={[type.caption, styles.tabular, { color: colors.status.error }]}>
                現正開搶中（已開始 {rushWindow.elapsedMinutes} 分）
              </Text>
            </View>
          ) : quota.isExhausted ? (
            <View
              style={[
                styles.metaChip,
                {
                  backgroundColor: colors.status.warningSoft,
                  borderRadius: radius.sm,
                  gap: space.xs,
                },
              ]}>
              <Award
                size={14}
                color={colors.status.warning}
                strokeWidth={strokeWidth}
              />
              <Text style={[type.caption, styles.tabular, { color: colors.status.warning }]}>
                {quota.quotaType === 'yearly' && nextOccurrence
                  ? `今年額滿 · 下次 ${nextOccurrence.getFullYear()}/${nextOccurrence.getMonth() + 1}/${nextOccurrence.getDate()}`
                  : '額度已搶滿'}
              </Text>
            </View>
          ) : nextOccurrence && countdown ? (
            <View
              style={[
                styles.metaChip,
                {
                  backgroundColor: countdown.isUrgent
                    ? colors.status.errorSoft
                    : colors.brand.soft,
                  borderRadius: radius.sm,
                },
              ]}>
              <Text
                style={[
                  type.caption,
                  styles.tabular,
                  {
                    color: countdown.isUrgent
                      ? colors.status.error
                      : colors.brand.onSoft,
                  },
                ]}>
                {formatDateTimeZh(nextOccurrence)} · {countdown.shortLabel}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Level 3: Reminder offsets + Optional Annual Quota Bar */}
        <View style={[styles.offsetsRow, { gap: space.xs }]}>
          <Bell size={14} color={colors.text.tertiary} strokeWidth={strokeWidth} />
          <Text style={[type.micro, { color: colors.text.secondary }]}>
            {(promo.reminderOffsets.length > 0 ? promo.reminderOffsets : [10, 0])
              .map(formatOffsetLabel)
              .join(' · ')}
          </Text>
        </View>

        {quota.isLimited && quota.max !== null ? (
          <View
            style={[
              styles.quotaBox,
              {
                backgroundColor: quota.isExhausted
                  ? colors.status.warningSoft
                  : colors.bg.surfaceSubtle,
                borderRadius: radius.md,
                padding: 12,
                gap: space.sm,
              },
            ]}>
            <View style={styles.quotaHeader}>
              <Text
                style={[
                  type.caption,
                  styles.tabular,
                  {
                    color: quota.isExhausted
                      ? colors.status.warning
                      : colors.text.primary,
                  },
                ]}>
                {quota.badgeText}
              </Text>
              <Text style={[type.micro, { color: colors.text.secondary }]}>
                點卡片調整
              </Text>
            </View>

            {quota.max <= 12 ? (
              <View style={[styles.quotaSlotsRow, { gap: space.xs }]}>
                {Array.from({ length: quota.max }).map((_, idx) => {
                  const filled = idx < quota.used;
                  return (
                    <View
                      key={idx}
                      style={[
                        styles.quotaSlot,
                        {
                          backgroundColor: filled
                            ? quota.isExhausted
                              ? colors.status.warning
                              : colors.brand.primary
                            : colors.border.subtle,
                        },
                      ]}
                    />
                  );
                })}
              </View>
            ) : (
              <View
                style={[
                  styles.progressTrack,
                  { backgroundColor: colors.border.subtle },
                ]}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${Math.round(quota.progressRatio * 100)}%`,
                      backgroundColor: quota.isExhausted
                        ? colors.status.warning
                        : colors.brand.primary,
                    },
                  ]}
                />
              </View>
            )}
          </View>
        ) : null}
      </Pressable>

      {/* Action Footer */}
      <View
        style={[
          styles.actionBar,
          {
            borderTopColor: colors.border.subtle,
            paddingHorizontal: space.md,
            paddingVertical: space.sm,
            gap: space.sm,
          },
        ]}>
        {promo.quickCopyText && onCopyQuickText ? (
          <Pressable
            onPress={onCopyQuickText}
            style={({ pressed }) => [
              styles.actionBtn,
              {
                backgroundColor: colors.bg.surfaceSubtle,
                borderRadius: radius.md,
                gap: space.xs,
                opacity: pressed ? 0.8 : 1,
              },
            ]}>
            {isPro ? (
              <Copy size={15} color={colors.text.primary} strokeWidth={strokeWidth} />
            ) : (
              <Crown size={15} color={colors.status.warning} strokeWidth={strokeWidth} />
            )}
            <Text style={[type.caption, styles.tabular, { color: colors.text.primary }]}>
              {promo.quickCopyText}
            </Text>
          </Pressable>
        ) : null}

        {promo.registrationUrl ? (
          <Pressable
            onPress={onOpenUrl}
            style={({ pressed }) => [
              styles.actionBtn,
              {
                backgroundColor: colors.brand.soft,
                borderRadius: radius.md,
                gap: space.xs,
                opacity: pressed ? 0.85 : 1,
              },
            ]}>
            <ExternalLink
              size={15}
              color={colors.brand.onSoft}
              strokeWidth={strokeWidth}
            />
            <Text style={[type.caption, { color: colors.brand.onSoft, fontWeight: '600' }]}>
              前往登錄
            </Text>
          </Pressable>
        ) : null}

        <Pressable
          onPress={onToggleRegistered}
          style={({ pressed }) => [
            styles.actionBtn,
            styles.checkBtn,
            {
              backgroundColor: isDoneThisPeriod
                ? colors.status.success
                : colors.status.successSoft,
              borderRadius: radius.md,
              gap: space.xs,
              opacity: pressed ? 0.85 : 1,
            },
          ]}>
          {isDoneThisPeriod ? (
            <CheckCircle2
              size={15}
              color={colors.brand.onPrimary}
              strokeWidth={strokeWidth}
            />
          ) : (
            <Circle size={15} color={colors.status.success} strokeWidth={strokeWidth} />
          )}
          <Text
            style={[
              type.caption,
              {
                color: isDoneThisPeriod
                  ? colors.brand.onPrimary
                  : colors.status.success,
                fontWeight: '600',
              },
            ]}>
            {isDoneThisPeriod ? `${periodLabel}已搶到` : `標記已搶到`}
          </Text>
        </Pressable>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconWell: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  offsetsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quotaBox: {},
  quotaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quotaSlotsRow: {
    flexDirection: 'row',
  },
  quotaSlot: {
    flex: 1,
    height: 6,
    borderRadius: 3,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  actionBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    borderTopWidth: 1,
  },
  actionBtn: {
    minHeight: 40,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBtn: {
    marginLeft: 'auto',
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
