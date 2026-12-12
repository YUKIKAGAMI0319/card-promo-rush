import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import type { CreditCard, PromoEvent } from '../src/types/models.ts';
import { validateBackupPayload } from '../src/utils/backup-validation.ts';
import {
  buildNotificationPlan,
  getActiveRushWindow,
  getNextOccurrence,
  getPeriodKey,
  getQuotaStatus,
  getUpcomingOccurrences,
} from '../src/utils/promo-engine.ts';
import {
  buildAutoImportedPromosForCards,
  buildLivePromoSearchUrl,
  buildPromoDedupKey,
  filterTemplatesForSingleCard,
  filterTemplatesForUserCards,
  getMondayWeekKey,
} from '../src/utils/promo-matcher.ts';
import {
  getFullScenarioCardPool,
  getRankedCardsBySegment,
  matchCardsByScenarios,
  parseRecommendedCardsCatalog,
  resolveCardApplyLinks,
} from '../src/utils/recommended-cards.ts';
import { parseRemoteTemplatesCatalog } from '../src/utils/remote-templates.ts';
import { computeMatchedScenarioRate } from '../src/utils/scenario-merchants.ts';
import type { PromoQuickTemplate } from '../src/utils/seed-data.ts';
import {
  attemptRestoreSubscription,
  canAddAnotherCard,
  canEnableQuotaTracking,
  computeStackedSubscription,
  createNewUserTrialSubscription,
  enforceFreeTierLimitsOnDowngrade,
  evaluateSubscriptionStatus,
  FREE_TIER_LIMITS,
  getRemainingTrialDays,
  handleStoreKitEmptyEntitlement,
  type SubscriptionState,
} from '../src/utils/subscription.ts';

console.log('🧪 開始測試「卡優惠搶登錄」排程與年度額度引擎...');

const sampleCard: CreditCard = {
  id: 'card-1',
  bankName: 'JCB',
  cardName: '晶緻悠遊卡',
  lastFour: '8816',
  theme: 'gold',
  createdAt: '2026-01-01T00:00:00.000Z',
};

// 1. 測試跨月提前提醒（每月 1 號 00:00，提前 30 分鐘應為上月底 23:30）
const midnightPromo: PromoEvent = {
  id: 'p-midnight',
  cardId: 'card-1',
  title: '每月1號午夜搶登錄',
  rewardSummary: '10% 回饋',
  scheduleType: 'monthly',
  dayOfMonth: 1,
  hour: 0,
  minute: 0,
  reminderOffsets: [30, 10, 0],
  quotaType: 'unlimited',
  registrations: [],
  enabled: true,
  createdAt: '2026-01-01T00:00:00.000Z',
};

const refFeb = new Date(2026, 1, 20, 12, 0, 0); // 2026-02-20 12:00
const planFeb = buildNotificationPlan([midnightPromo], [sampleCard], refFeb, 10);
assert.ok(planFeb.length >= 3, '應產生至少 3 筆提醒');
const firstTrigger = new Date(planFeb[0].triggerDateIso);
assert.equal(firstTrigger.getFullYear(), 2026);
assert.equal(firstTrigger.getMonth(), 1); // Feb (0-indexed = 1)
assert.equal(firstTrigger.getDate(), 28); // 2026-02-28!
assert.equal(firstTrigger.getHours(), 23);
assert.equal(firstTrigger.getMinutes(), 30);
console.log('✅ 測試 1 通過：每月 1 號 00:00 提前 30 分鐘精準落在 2/28 23:30');

// 2. 測試小月 31 號自動順延至當月最後一天
const day31Promo: PromoEvent = {
  ...midnightPromo,
  id: 'p-31',
  dayOfMonth: 31,
  hour: 10,
  minute: 0,
};
const occsFromJan = getUpcomingOccurrences(day31Promo, new Date(2026, 0, 31, 11, 0, 0), 3);
assert.equal(occsFromJan[0].getMonth(), 1);
assert.equal(occsFromJan[0].getDate(), 28); // Feb 28
assert.equal(occsFromJan[1].getMonth(), 2);
assert.equal(occsFromJan[1].getDate(), 31); // Mar 31
assert.equal(occsFromJan[2].getMonth(), 3);
assert.equal(occsFromJan[2].getDate(), 30); // Apr 30
console.log('✅ 測試 2 通過：每月 31 號在 2 月與 4 月自動調整為 28 號與 30 號');

// 3. 測試「單卡一年限登錄 3 次」：2026 滿 3 次後自動跳過 2026 剩餘月份，並自動排入 2027 年 1 月！
const quotaPromo: PromoEvent = {
  ...midnightPromo,
  id: 'p-quota',
  dayOfMonth: 15,
  hour: 9,
  minute: 0,
  quotaType: 'yearly',
  maxQuota: 3,
  registrations: [
    { id: 'r1', periodKey: '2026-01', year: 2026, registeredAt: '2026-01-15T01:00:00Z' },
    { id: 'r2', periodKey: '2026-05', year: 2026, registeredAt: '2026-05-15T01:00:00Z' },
  ],
};

const nowOct = new Date(2026, 9, 1, 9, 0, 0); // 2026-10-01
const status2of3 = getQuotaStatus(quotaPromo, 2026);
assert.equal(status2of3.used, 2);
assert.equal(status2of3.remaining, 1);
assert.equal(status2of3.isExhausted, false);
const nextWhen2of3 = getNextOccurrence(quotaPromo, nowOct);
assert.ok(nextWhen2of3);
assert.equal(nextWhen2of3.getFullYear(), 2026);
assert.equal(nextWhen2of3.getMonth(), 9); // Oct 15, 2026 still scheduled!

// Now add the 3rd registration in Oct 2026 -> 2026 is now EXHAUSTED (3/3)!
const exhausted2026Promo: PromoEvent = {
  ...quotaPromo,
  registrations: [
    ...quotaPromo.registrations,
    { id: 'r3', periodKey: getPeriodKey(quotaPromo, nowOct), year: 2026, registeredAt: '2026-10-15T01:00:00Z' },
  ],
};
const status3of3 = getQuotaStatus(exhausted2026Promo, 2026);
assert.equal(status3of3.used, 3);
assert.equal(status3of3.remaining, 0);
assert.equal(status3of3.isExhausted, true);

// Next occurrence from Oct 2026 MUST skip Nov 2026 and Dec 2026, jumping straight to Jan 15, 2027!
const nextAfterExhausted = getNextOccurrence(exhausted2026Promo, nowOct);
assert.ok(nextAfterExhausted);
assert.equal(nextAfterExhausted.getFullYear(), 2027);
assert.equal(nextAfterExhausted.getMonth(), 0); // Jan 2027!
assert.equal(nextAfterExhausted.getDate(), 15);
console.log('✅ 測試 3 通過：單卡年度滿 3/3 次後自動跳過 2026 年 11、12 月，並自動預約 2027/1/15 鬧鐘！');

// 4. 測試開搶後 60 分鐘黃金時段自動置頂偵測
const liveAt0905 = getActiveRushWindow(quotaPromo, new Date(2026, 9, 15, 9, 5, 10));
assert.equal(liveAt0905.isLiveNow, true);
assert.equal(liveAt0905.elapsedMinutes, 5);

const afterWindow1005 = getActiveRushWindow(quotaPromo, new Date(2026, 9, 15, 10, 5, 0));
assert.equal(afterWindow1005.isLiveNow, false);

const liveWhenExhausted = getActiveRushWindow(exhausted2026Promo, new Date(2026, 9, 15, 9, 5, 10));
assert.equal(liveWhenExhausted.isLiveNow, false);
console.log('✅ 測試 4 通過：開搶後 60 分鐘內自動維持「現正開搶中」置頂狀態，搶到或滿額後自動解除！');

// 5. 測試 Free vs Pro 訂閱限制邏輯（提醒段數上限 2 段 vs 無上限、卡片 3 張上限、年度追蹤 1 項體驗）
const fiveStagePromo: PromoEvent = {
  ...midnightPromo,
  id: 'p-5stage',
  reminderOffsets: [30, 15, 10, 5, 0],
};
const freePlan = buildNotificationPlan(
  [fiveStagePromo],
  [sampleCard],
  refFeb,
  60,
  FREE_TIER_LIMITS.maxReminderOffsetsPerPromo
);
const proPlan = buildNotificationPlan([fiveStagePromo], [sampleCard], refFeb, 60, undefined);
// For 4 occurrences: Free should schedule 4 * 3 = 12 alerts; Pro should schedule 4 * 5 = 20 alerts
assert.equal(freePlan.length, 12);
assert.equal(proPlan.length, 20);
assert.deepEqual(
  freePlan.slice(0, 3).map((x) => x.offsetMinutes),
  [10, 5, 0]
);
assert.equal(canAddAnotherCard([sampleCard, sampleCard, sampleCard], false), false);
assert.equal(canAddAnotherCard([sampleCard, sampleCard, sampleCard], true), true);
assert.equal(canEnableQuotaTracking([quotaPromo], false), false);
assert.equal(canEnableQuotaTracking([quotaPromo], false, quotaPromo.id), true); // Editing the 1 free tracked promo is allowed!
assert.equal(canEnableQuotaTracking([quotaPromo], true), true);
console.log('✅ 測試 5 通過：Free 版（3卡/5活動/2段提醒/1項年度追蹤）與 Pro 無限解鎖規則驗證正確！');

// 6. 測試每月複數日期（例如 JCB 1、11、21 日 09:00）與當月已搶到自動跳過後續梯次
const jcbMultiDayPromo: PromoEvent = {
  ...midnightPromo,
  id: 'p-jcb-multi',
  dayOfMonth: 1,
  daysOfMonth: [1, 11, 21],
  hour: 9,
  minute: 0,
  registrations: [],
};
const dec4 = new Date(2026, 11, 4, 10, 0, 0); // 2026-12-04 10:00
const jcbOccs = getUpcomingOccurrences(jcbMultiDayPromo, dec4, 3);
assert.equal(jcbOccs[0].getMonth(), 11);
assert.equal(jcbOccs[0].getDate(), 11); // 2026-12-11
assert.equal(jcbOccs[1].getMonth(), 11);
assert.equal(jcbOccs[1].getDate(), 21); // 2026-12-21
assert.equal(jcbOccs[2].getFullYear(), 2027);
assert.equal(jcbOccs[2].getMonth(), 0);
assert.equal(jcbOccs[2].getDate(), 1); // 2027-01-01

// 當 12 月標記已搶到後，12/11 與 12/21 自動跳過，直接排 2027-01-01！
const jcbDecDone: PromoEvent = {
  ...jcbMultiDayPromo,
  registrations: [
    { id: 'r-dec', periodKey: '2026-12', year: 2026, registeredAt: '2026-12-01T01:00:10Z' },
  ],
};
const nextAfterDecDone = getNextOccurrence(jcbDecDone, dec4);
assert.ok(nextAfterDecDone);
assert.equal(nextAfterDecDone.getFullYear(), 2027);
assert.equal(nextAfterDecDone.getMonth(), 0);
assert.equal(nextAfterDecDone.getDate(), 1);
console.log('✅ 測試 6 通過：每月 1、11、21 日複數排程與當月已搶到自動跳過後續梯次驗證正確！');

// 7. 測試跨午夜黃金搶登錄視窗（1/31 23:30 開搶，於 2/1 00:15 檢查）應鎖定 2026-01 期別
const lateNightPromo: PromoEvent = {
  ...midnightPromo,
  id: 'p-late-night',
  dayOfMonth: 31,
  daysOfMonth: [31],
  hour: 23,
  minute: 30,
  registrations: [],
};
const feb1At0015 = new Date(2026, 1, 1, 0, 15, 0); // 2026-02-01 00:15
const midnightWindow = getActiveRushWindow(lateNightPromo, feb1At0015);
assert.equal(midnightWindow.isLiveNow, true);
assert.ok(midnightWindow.startedAt, '應回傳開搶起始時間');
assert.equal(getPeriodKey(lateNightPromo, midnightWindow.startedAt), '2026-01');
console.log('✅ 測試 7 通過：跨午夜開搶黃金視窗精準對應正確期別（2026-01），不會誤標下月！');

// 8. 測試備份 JSON 匯入防呆驗證（合法資料通過、損毀/缺欄位資料安全攔截）
const validBackup = validateBackupPayload(
  JSON.stringify({
    cards: [sampleCard],
    promos: [jcbMultiDayPromo],
  })
);
assert.equal(validBackup.ok, true);
const badJsonBackup = validateBackupPayload('{invalid json');
assert.equal(badJsonBackup.ok, false);
const malformedPromoBackup = validateBackupPayload(
  JSON.stringify({
    cards: [sampleCard],
    promos: [{ id: 'bad', title: 123 }],
  })
);
assert.equal(malformedPromoBackup.ok, false);
console.log('✅ 測試 8 通過：備份 JSON 結構驗證可安全攔截損毀或不合法資料！');

// 9. 測試 quotaType === 'total' 通知文案顯示活動總額而非今年度
const totalQuotaPromo: PromoEvent = {
  ...quotaPromo,
  id: 'p-total-quota',
  quotaType: 'total',
  maxQuota: 5,
  registrations: [
    { id: 'rt1', periodKey: '2025-11', year: 2025, registeredAt: '2025-11-15T01:00:00Z' },
  ],
};
const totalPlan = buildNotificationPlan([totalQuotaPromo], [sampleCard], nowOct, 10);
assert.ok(totalPlan.length > 0);
assert.ok(
  totalPlan[0].body.includes('活動總額還可登錄 4 次'),
  `預期包含活動總額文案，實際為：${totalPlan[0].body}`
);
console.log('✅ 測試 9 通過：活動總額上限（total）通知文案與剩餘次數計算正確！');

// 10. 測試從 Pro 退訂／到期時自動降級回免費版規則（保留最早 3 張卡、5 個活動、2 段提醒、1 項額度追蹤、還原尊爵卡面）
const proCards: CreditCard[] = [
  { ...sampleCard, id: 'c1', cardName: '第1張卡', theme: 'gold', createdAt: '2026-01-01T00:00:00Z' },
  { ...sampleCard, id: 'c2', cardName: '第2張卡', theme: 'violet', createdAt: '2026-01-02T00:00:00Z' },
  { ...sampleCard, id: 'c3', cardName: '第3張卡', theme: 'ocean', createdAt: '2026-01-03T00:00:00Z' },
  { ...sampleCard, id: 'c4', cardName: '第4張卡', theme: 'titanium', createdAt: '2026-01-04T00:00:00Z' },
  { ...sampleCard, id: 'c5', cardName: '第5張卡', theme: 'emerald', createdAt: '2026-01-05T00:00:00Z' },
];
const proPromos: PromoEvent[] = [
  { ...quotaPromo, id: 'pr1', cardId: 'c1', reminderOffsets: [30, 15, 10, 5, 0], quotaType: 'yearly', maxQuota: 3, createdAt: '2026-01-01T01:00:00Z' },
  { ...quotaPromo, id: 'pr2', cardId: 'c2', reminderOffsets: [30, 10, 1, 0], quotaType: 'yearly', maxQuota: 4, createdAt: '2026-01-02T01:00:00Z' },
  { ...midnightPromo, id: 'pr3', cardId: 'c3', createdAt: '2026-01-03T01:00:00Z' },
  { ...midnightPromo, id: 'pr4', cardId: 'c1', createdAt: '2026-01-04T01:00:00Z' },
  { ...midnightPromo, id: 'pr5', cardId: 'c2', createdAt: '2026-01-05T01:00:00Z' },
  { ...midnightPromo, id: 'pr6', cardId: 'c3', createdAt: '2026-01-06T01:00:00Z' }, // 超出 5 個活動上限
  { ...midnightPromo, id: 'pr7', cardId: 'c4', createdAt: '2026-01-01T00:30:00Z' }, // 綁定被移除的第 4 張卡
];
const downgraded = enforceFreeTierLimitsOnDowngrade(proCards, proPromos);
assert.deepEqual(
  downgraded.cards.map((c) => c.id),
  ['c1', 'c2', 'c3'],
  '應只保留最開始登錄的 3 張信用卡'
);
assert.equal(downgraded.removedCardCount, 2);
assert.equal(downgraded.resetThemeCount, 2);
assert.equal(downgraded.cards[0].theme, 'ocean');
assert.equal(downgraded.cards[1].theme, 'ocean');
assert.deepEqual(
  downgraded.promos.map((p) => p.id),
  ['pr1', 'pr2', 'pr3', 'pr4', 'pr5'],
  '應移除綁定淘汰卡片的活動並僅保留最早 5 個活動'
);
assert.equal(downgraded.removedPromoCount, 2);
assert.deepEqual(downgraded.promos[0].reminderOffsets, [10, 5, 0], '提醒段數應縮減為最接近開搶的 3 段');
assert.deepEqual(downgraded.promos[1].reminderOffsets, [10, 1, 0]);
assert.equal(downgraded.promos[0].quotaType, 'yearly', '最早的 1 項額度追蹤應保留');
assert.equal(downgraded.promos[1].quotaType, 'unlimited', '第 2 項起的額度追蹤應取消');
assert.equal(downgraded.promos[1].maxQuota, undefined);
console.log('✅ 測試 10 通過：Pro 退訂自動保留最早 3 張卡、5 個活動、2 段提醒、1 項額度追蹤並還原基礎卡面！');

// 11. 測試跨區切換 Apple ID 保護（台灣帳號訂閱、常駐日本商店帳號）
const twSub: SubscriptionState = {
  planId: 'pro_yearly',
  isPro: true,
  activatedAt: '2026-01-01T00:00:00Z',
  expiresAt: '2027-01-01T00:00:00Z',
  originalTransactionId: 'orig_tw_001',
  storefront: 'TWN',
  entitlementVerifiedAt: '2026-01-01T00:00:00Z',
};
// (a) 有效期內切換至日本 Apple ID（StoreKit 回傳空清單）-> 維持 Pro、不觸發降級刪卡
const afterSwitchToJpMidYear = handleStoreKitEmptyEntitlement(
  twSub,
  new Date('2026-06-15T00:00:00Z')
);
assert.equal(afterSwitchToJpMidYear.isPro, true);
assert.equal(afterSwitchToJpMidYear.storeAccountMismatch, true);
const evalMidYear = evaluateSubscriptionStatus(
  afterSwitchToJpMidYear,
  new Date('2026-06-15T00:00:00Z')
);
assert.equal(evalMidYear.isProEffective, true);
assert.equal(evalMidYear.shouldEnforceDowngrade, false);

// (b) 剛過到期日第 3 天仍停留在日本帳號 -> 進入 7 天跨區寬限期，仍保留 Pro 與所有卡片
const evalGraceDay3 = evaluateSubscriptionStatus(
  afterSwitchToJpMidYear,
  new Date('2027-01-04T00:00:00Z')
);
assert.equal(evalGraceDay3.status, 'grace_mismatch');
assert.equal(evalGraceDay3.isProEffective, true);
assert.equal(evalGraceDay3.shouldEnforceDowngrade, false);
assert.ok(evalGraceDay3.graceDaysLeft >= 4);

// (c) 超過 7 天寬限期仍未恢復訂閱 -> 才判定到期並執行降級
const evalAfterGrace = evaluateSubscriptionStatus(
  afterSwitchToJpMidYear,
  new Date('2027-01-10T00:00:00Z')
);
assert.equal(evalAfterGrace.status, 'expired');
assert.equal(evalAfterGrace.isProEffective, false);
assert.equal(evalAfterGrace.shouldEnforceDowngrade, true);
console.log('✅ 測試 11 通過：跨區切換 Apple ID（台帳訂閱／常駐日帳）於有效期與 7 天寬限期內均不會誤失效或誤刪卡！');

// 12. 測試新戶 14 天免費 Pro 試用 + 試用期間訂閱自動疊加「剩餘試用天數 + 訂閱天數」
const signupDate = new Date('2026-12-01T00:00:00Z');
const newUserTrial = createNewUserTrialSubscription(signupDate);
assert.equal(newUserTrial.planId, 'new_user_trial');
assert.equal(newUserTrial.isPro, true);
assert.equal(getRemainingTrialDays(newUserTrial, signupDate), 14);

// 第 4 天（2026-12-05，剩餘 10 天免費試用）訂閱 Pro 月方案 -> 應從 2026-12-15 往後加 1 個月 = 2027-01-15！
const day4 = new Date('2026-12-05T00:00:00Z');
assert.equal(getRemainingTrialDays(newUserTrial, day4), 10);
const stackedMonthly = computeStackedSubscription(newUserTrial, 'pro_monthly', day4);
assert.equal(stackedMonthly.stackedTrialDays, 10);
assert.equal(stackedMonthly.subscription.planId, 'pro_monthly');
assert.equal(stackedMonthly.subscription.expiresAt?.slice(0, 10), '2027-01-15');

// 同樣在第 4 天訂閱 Pro 年方案 -> 應從 2026-12-15 往後加 1 年 = 2027-12-15！
const stackedYearly = computeStackedSubscription(newUserTrial, 'pro_yearly', day4);
assert.equal(stackedYearly.stackedTrialDays, 10);
assert.equal(stackedYearly.subscription.expiresAt?.slice(0, 10), '2027-12-15');

// 若 14 天屆滿未訂閱（2026-12-15 00:01）-> 立即到期並觸發降級回免費版
const trialExpiredEval = evaluateSubscriptionStatus(
  newUserTrial,
  new Date('2026-12-15T00:01:00Z')
);
assert.equal(trialExpiredEval.status, 'expired');
assert.equal(trialExpiredEval.isProEffective, false);
assert.equal(trialExpiredEval.shouldEnforceDowngrade, true);
console.log('✅ 測試 12 通過：新戶 14 天免費 Pro 試用與試用期內訂閱自動疊加剩餘天數邏輯正確！');

// 13. 測試「恢復購買紀錄（Restore Purchases）」三種情境
const freeState: SubscriptionState = { planId: 'free', isPro: false };
// (a) 曾訂閱且未過期的憑證，即使已切回免費版仍可成功恢復
const restoreFromArchive = attemptRestoreSubscription(
  freeState,
  twSub,
  new Date('2026-08-01T00:00:00Z')
);
assert.equal(restoreFromArchive.restored, true);
assert.equal(restoreFromArchive.subscription.isPro, true);
assert.equal(restoreFromArchive.subscription.planId, 'pro_yearly');

// (b) 歷史憑證已過期 -> 不可恢復，維持免費版並給明確提示
const restoreExpired = attemptRestoreSubscription(
  freeState,
  twSub,
  new Date('2027-06-01T00:00:00Z')
);
assert.equal(restoreExpired.restored, false);
assert.equal(restoreExpired.subscription.isPro, false);

// (c) 跨區切換帳號出現 storeAccountMismatch 時點恢復 -> 清除異常標記並維持 Pro
const restoreMismatch = attemptRestoreSubscription(
  afterSwitchToJpMidYear,
  twSub,
  new Date('2026-06-20T00:00:00Z')
);
assert.equal(restoreMismatch.restored, true);
assert.equal(restoreMismatch.subscription.storeAccountMismatch, false);
assert.equal(restoreMismatch.subscription.graceUntil, undefined);
console.log('✅ 測試 13 通過：恢復購買紀錄（從歷史有效憑證還原、過期攔截、跨區異常同步清除）全數驗證正確！');

// 14. 測試「依已登錄卡片精準篩選搶登錄範本」與「逐卡即時搜尋網址產生」
const userOwnedCards: CreditCard[] = [
  {
    ...sampleCard,
    id: 'uc-1',
    bankName: '聯邦銀行',
    cardName: '吉鶴卡',
    network: 'JCB',
  },
  {
    ...sampleCard,
    id: 'uc-2',
    bankName: '玉山銀行',
    cardName: 'Unicard',
    network: 'Mastercard',
  },
];
const mockTemplates: PromoQuickTemplate[] = [
  {
    id: 't-jcb',
    bankName: 'JCB 國際組織',
    requiredNetwork: 'JCB',
    tag: 'JCB 悠遊自動加值 10%',
    title: 'JCB 晶緻卡悠遊自動加值 10% 回饋',
    rewardSummary: '10% 回饋',
    registrationUrl: 'https://ezweb.easycard.com.tw/Event01/JCBMainServlet',
    scheduleType: 'monthly',
    daysOfMonth: [1, 11, 21],
    hour: 9,
    minute: 0,
    reminderOffsets: [10, 0],
    quotaType: 'yearly',
    maxQuota: 3,
    notes: '',
  },
  {
    id: 't-esun',
    bankName: '玉山銀行',
    tag: '玉山週五加碼',
    title: '玉山 Wallet 加碼',
    rewardSummary: '週五領券',
    registrationUrl: 'https://card.esunbank.com.tw/',
    scheduleType: 'weekly',
    dayOfWeek: 5,
    hour: 10,
    minute: 0,
    reminderOffsets: [10, 0],
    quotaType: 'unlimited',
    notes: '',
  },
  {
    id: 't-taishin',
    bankName: '台新銀行',
    tag: '台新限量活動',
    title: '台新滿額登錄',
    rewardSummary: '滿額加碼',
    registrationUrl: 'https://richart.tw/',
    scheduleType: 'monthly',
    daysOfMonth: [1],
    hour: 10,
    minute: 0,
    reminderOffsets: [10, 0],
    quotaType: 'unlimited',
    notes: '',
  },
];
const matchRes = filterTemplatesForUserCards(mockTemplates, userOwnedCards);
assert.deepEqual(
  matchRes.matched.map((m) => m.template.id),
  ['t-jcb', 't-esun'],
  '應只配對已登錄的 JCB 與玉山銀行活動，過濾掉未持有的台新銀行'
);
assert.deepEqual(
  matchRes.others.map((t) => t.id),
  ['t-taishin']
);
const liveSearchUrl = buildLivePromoSearchUrl(userOwnedCards[1], 2026);
assert.ok(liveSearchUrl.startsWith('https://www.google.com/search?q='));
assert.ok(decodeURIComponent(liveSearchUrl).includes('2026 玉山銀行 Unicard Mastercard'));
console.log('✅ 測試 14 通過：依已登錄卡片精準過濾無關銀行活動與逐卡即時搜尋網址產生正確！');

// 15. 測試 GitHub Pages 遠端範本 JSON 解析與安全防呆
const validRemote = parseRemoteTemplatesCatalog({
  schemaVersion: 1,
  updatedAt: '2026-12-05',
  sourceNote: 'GitHub Pages Feed',
  templates: mockTemplates,
});
assert.ok(validRemote, '合法的 GitHub Pages 範本 JSON 應通過驗證');
assert.equal(validRemote.templates.length, 3);

const invalidRemoteHttp = parseRemoteTemplatesCatalog({
  schemaVersion: 1,
  updatedAt: '2026-12-05',
  templates: [{ ...mockTemplates[0], registrationUrl: 'http://insecure.example.com' }],
});
assert.equal(invalidRemoteHttp, null, '非 HTTPS 網址的遠端範本應被安全拒絕');
console.log('✅ 測試 15 通過：GitHub Pages 遠端範本 JSON 格式驗證與非 HTTPS 防呆正確！');

// 16. 測試單一信用卡點開「新增活動」時，只篩選出該張卡／銀行適用的活動
const esunOnlyTemplates = filterTemplatesForSingleCard(mockTemplates, userOwnedCards[1]);
assert.deepEqual(
  esunOnlyTemplates.map((t) => t.id),
  ['t-esun'],
  '玉山 Mastercard 應只顯示玉山銀行適用活動，不顯示 JCB 或台新活動'
);
const jcbUbotTemplates = filterTemplatesForSingleCard(mockTemplates, userOwnedCards[0]);
assert.deepEqual(
  jcbUbotTemplates.map((t) => t.id),
  ['t-jcb'],
  '聯邦 JCB 卡片應精準配對 JCB 活動'
);
console.log('✅ 測試 16 通過：從單張信用卡點開新增活動時，精準篩選該銀行／發卡組織專屬活動！');

// 17. 測試「同銀行不同卡種」與「跨銀行同發卡組織」嚴格隔離（如 uniopen 不得顯示 LINE Pay 卡活動，聯邦 JCB 不得顯示中信 JCB 活動）
const ctbcUniopenCard: CreditCard = {
  ...sampleCard,
  id: 'uc-ctbc-uniopen',
  bankName: '中國信託',
  cardName: '中信 uniopen 聯名卡（鈦金卡）',
  network: 'Mastercard',
};
const ctbcLinePayVisaCard: CreditCard = {
  ...sampleCard,
  id: 'uc-ctbc-lp-visa',
  bankName: '中國信託',
  cardName: '中信 LINE Pay 信用卡',
  network: 'VISA',
};
const ctbcLinePayJcbCard: CreditCard = {
  ...sampleCard,
  id: 'uc-ctbc-lp-jcb',
  bankName: '中國信託',
  cardName: '中信 LINE Pay 信用卡',
  network: 'JCB',
};
const cardSpecificTemplates: PromoQuickTemplate[] = [
  {
    ...mockTemplates[0],
    id: 't-ctbc-lp-visa',
    bankName: '中國信託',
    requiredNetwork: 'VISA',
    cardKeywords: ['LINE Pay'],
    tag: '中信 LINE Pay VISA 6 日',
    title: '中信 LINE Pay VISA 卡每月 6 日指定通路 5% 限量登錄',
  },
  {
    ...mockTemplates[0],
    id: 't-ctbc-lp-jcb',
    bankName: '中國信託',
    requiredNetwork: 'JCB',
    cardKeywords: ['LINE Pay'],
    tag: '中信 LINE Pay JCB 6 日',
    title: '中信 LINE Pay JCB 卡每月 6 日指定通路 10% 限量登錄',
  },
  {
    ...mockTemplates[0],
    id: 't-ctbc-uniopen',
    bankName: '中國信託',
    requiredNetwork: undefined,
    cardKeywords: ['uniopen'],
    tag: '中信 uniopen 12/20 Yahoo',
    title: '中信 uniopen 聯名卡 Yahoo 購物滿萬贈 600 點 OPENPOINT 登錄',
  },
  {
    ...mockTemplates[0],
    id: 't-ctbc-all-cards',
    bankName: '中國信託',
    requiredNetwork: undefined,
    cardKeywords: undefined,
    tag: '中信全卡滿額登錄',
    title: '中國信託信用卡 12 月滿額限量登錄',
  },
];

assert.deepEqual(
  filterTemplatesForSingleCard(cardSpecificTemplates, ctbcUniopenCard).map((t) => t.id),
  ['t-ctbc-uniopen', 't-ctbc-all-cards'],
  'uniopen 聯名卡只應顯示 uniopen 專屬與中信全卡活動，不得顯示 LINE Pay VISA/JCB 活動'
);
assert.deepEqual(
  filterTemplatesForSingleCard(cardSpecificTemplates, ctbcLinePayVisaCard).map((t) => t.id),
  ['t-ctbc-lp-visa', 't-ctbc-all-cards'],
  'LINE Pay VISA 卡只應顯示 LINE Pay VISA 與全卡活動，不得顯示 JCB 或 uniopen 活動'
);
assert.deepEqual(
  filterTemplatesForSingleCard(cardSpecificTemplates, ctbcLinePayJcbCard).map((t) => t.id),
  ['t-ctbc-lp-jcb', 't-ctbc-all-cards'],
  'LINE Pay JCB 卡只應顯示 LINE Pay JCB 與全卡活動'
);
assert.deepEqual(
  filterTemplatesForSingleCard(cardSpecificTemplates, userOwnedCards[0]).map((t) => t.id),
  [],
  '聯邦吉鶴卡（JCB）不得誤中中國信託的 JCB 專屬活動'
);
console.log('✅ 測試 17 通過：同銀行不同卡種與跨銀行同組織活動嚴格隔離驗證正確！');

// 18. 測試「找好卡」推薦卡資料解析、未填推薦碼自動降級與「消費場景快速配卡」邏輯
const __testDir = path.dirname(fileURLToPath(import.meta.url));
const recRaw = JSON.parse(
  fs.readFileSync(path.resolve(__testDir, '../src/data/recommended-cards.json'), 'utf8')
);
const recCatalog = parseRecommendedCardsCatalog(recRaw);
assert.ok(recCatalog && recCatalog.cards.length >= 8, 'recommended-cards.json 應通過 Schema 驗證');
for (const recCard of recCatalog.cards) {
  assert.ok(
    recCard.editorReview &&
      recCard.editorReview.verdict.length > 0 &&
      recCard.editorReview.prosTips.length > 0 &&
      recCard.editorReview.pitfalls.length > 0,
    `${recCard.cardName} 應包含完整的小編心得（總評、入坑攻略、避坑提醒）`
  );
}

// 未填推薦碼時必須自動降級為純官網模式（hasReferral = false）
const firstCardLinks = resolveCardApplyLinks(recCatalog.cards[0], new Date('2026-12-07T00:00:00Z'));
assert.equal(firstCardLinks.hasReferral, true, '台新 Richart 卡在推薦活動期內應啟用推薦連結');
assert.ok(firstCardLinks.primaryUrl.includes('taishinbank.com.tw/eService'));

// 若推薦活動過期（例如 2027-01-01），必須自動改回原本的官方網址且不再顯示含推薦碼字樣
const expiredCardLinks = resolveCardApplyLinks(recCatalog.cards[0], new Date('2027-01-01T00:00:00Z'));
assert.equal(expiredCardLinks.hasReferral, false, '推薦活動過期後應自動關閉推薦碼模式');
assert.equal(expiredCardLinks.primaryUrl, recCatalog.cards[0].officialApplyUrl, '過期後應自動改回原本的官方申辦網址');

// 未填推薦碼的卡片應維持純官網模式
const noRefCard = recCatalog.cards.find((c) => !c.referralUrl && !c.referralCode);
assert.ok(noRefCard);
const noRefLinks = resolveCardApplyLinks(noRefCard);
assert.equal(noRefLinks.hasReferral, false, '未填推薦碼時不應顯示含推薦碼狀態');
assert.equal(noRefLinks.primaryUrl, noRefCard.officialApplyUrl);

// 填入推薦碼與推薦連結後，應啟用雙軌模式（主連結走推薦連結、次連結保留純官網）
const withRefLinks = resolveCardApplyLinks({
  ...recCatalog.cards[0],
  referralUrl: 'https://example.com/ref?code=DEV2026',
  referralCode: 'DEV2026',
});
assert.equal(withRefLinks.hasReferral, true);
assert.equal(withRefLinks.primaryUrl, 'https://example.com/ref?code=DEV2026');
assert.equal(withRefLinks.officialUrl, recCatalog.cards[0].officialApplyUrl);
assert.equal(withRefLinks.referralCode, 'DEV2026');

// 場景配對：已持有吉鶴卡與 Unicard 時，選「旅日韓 + 網購」應正確分離已持有與建議補強卡
const scenarioRes = matchCardsByScenarios(
  recCatalog.cards,
  ['旅日韓', '網購'],
  userOwnedCards
);
assert.ok(
  scenarioRes.ownedMatches.some((m) => m.card.cardName.includes('吉鶴')),
  '已持有的吉鶴卡應歸類在「你已持有的適用卡」'
);
assert.ok(
  scenarioRes.suggestedMatches.every((m) => !m.card.cardName.includes('Unicard')),
  '已持有的 Unicard 不應重複出現在「建議補強的新卡」'
);

// 國內消費｜國外消費分段排行驗證
const domesticList = getRankedCardsBySegment(recCatalog.cards, 'domestic');
const overseasList = getRankedCardsBySegment(recCatalog.cards, 'overseas');
assert.ok(domesticList.length >= 6, '國內消費排行應有足夠推薦卡');
assert.ok(overseasList.length >= 6, '國外消費排行應有足夠推薦卡');
assert.equal(domesticList[0].id, 'rec-taishin-richart', '國內消費排行第 1 名應為台新 Richart 卡');
assert.equal(overseasList[0].id, 'rec-ubot-jihe', '國外消費排行第 1 名應為聯邦吉鶴卡');

// 全銀行場景配卡池驗證（不侷限在熱門辦卡排行，例如電玩＋訂閱應能搜出中信英雄聯盟卡／凱基魔 FUN 卡）
const fullPool = getFullScenarioCardPool(recCatalog.cards);
assert.ok(fullPool.length >= 28, '全銀行場景配卡池應遠大於熱門排行榜卡數');
const gamingRes = matchCardsByScenarios(fullPool, ['電玩', '訂閱'], userOwnedCards);
assert.ok(
  gamingRes.suggestedMatches.some((m) => m.card.id === 'ext-ctbc-lol'),
  '選「電玩＋訂閱」應能從全銀行卡庫推薦非排行榜的中信英雄聯盟卡'
);
assert.equal(
  gamingRes.suggestedMatches[0].card.rewardHeadline,
  '最高 10%',
  '符合相同場景數時應依最高回饋率由高至低排序'
);
const dawayRec = recCatalog.cards.find((c) => c.id === 'rec-sinopac-daway');
assert.equal(dawayRec?.rewardConditionNote, '含新戶', '永豐 DAWAY 卡應標註「含新戶」提醒');

// 單一通路實際回饋率排序驗證：玉山 U Bear 在「電玩」為 10%，在「網購」實際為 3%，不得用 10% 誤排網購前段
const onlineRes = matchCardsByScenarios(
  fullPool,
  ['網購'],
  [],
  computeMatchedScenarioRate
);
const ubearOnline = onlineRes.suggestedMatches.find((m) => m.card.id === 'rec-esun-ubear');
const momoOnline = onlineRes.suggestedMatches.find((m) => m.card.id === 'ext-fubon-momo');
assert.ok(ubearOnline && momoOnline, '網購清單應包含玉山 U Bear 與富邦 momo 卡');
assert.equal(ubearOnline.effectiveRateValue, 3, '玉山 U Bear 網購實際回饋率應為 3%');
assert.equal(ubearOnline.effectiveRateLabel, '3%', '玉山 U Bear 網購顯示回饋應為 3%');
assert.ok(
  onlineRes.suggestedMatches.indexOf(momoOnline) <
    onlineRes.suggestedMatches.indexOf(ubearOnline),
  '依單一通路實際回饋率排序時，富邦 momo（7%）應排在玉山 U Bear 網購（3%）之前'
);
const gamingRateRes = matchCardsByScenarios(
  fullPool,
  ['電玩'],
  [],
  computeMatchedScenarioRate
);
const ubearGaming = gamingRateRes.suggestedMatches.find((m) => m.card.id === 'rec-esun-ubear');
assert.equal(ubearGaming?.effectiveRateValue, 10, '玉山 U Bear 電玩實際回饋率應為 10%');

console.log('✅ 測試 18 通過：「找好卡」Schema 驗證、推薦碼未填自動降級、全銀行單一通路實際回饋率排序與國內外分段排行邏輯正確！');

// 19. 測試新增卡片自動帶入搶登錄活動、去重、刪除後不重複帶入與每週一週期鍵
const autoImportedFirst = buildAutoImportedPromosForCards(
  [ctbcUniopenCard],
  cardSpecificTemplates,
  [],
  { isPro: true }
);
assert.equal(
  autoImportedFirst.length,
  2,
  '新增中信 uniopen 卡時應自動帶入 2 筆相符的搶登錄活動'
);

const autoImportedDup = buildAutoImportedPromosForCards(
  [ctbcUniopenCard],
  cardSpecificTemplates,
  autoImportedFirst,
  { isPro: true }
);
assert.equal(
  autoImportedDup.length,
  0,
  '重複同步時不得重複帶入已存在的活動'
);

const dismissedKey = buildPromoDedupKey(
  ctbcUniopenCard.id,
  autoImportedFirst[0].title
);
const autoImportedAfterDelete = buildAutoImportedPromosForCards(
  [ctbcUniopenCard],
  cardSpecificTemplates,
  [autoImportedFirst[1]],
  { isPro: true, dismissedKeys: new Set([dismissedKey]) }
);
assert.equal(
  autoImportedAfterDelete.length,
  0,
  '使用者手動刪除過的活動於後續自動同步時不得再重複帶入'
);

assert.equal(
  getMondayWeekKey(new Date(2026, 11, 13)),
  '2026-12-07',
  '2026/12/13（週日）應對應當週週一 2026-12-07'
);
assert.equal(
  getMondayWeekKey(new Date(2026, 11, 14)),
  '2026-12-14',
  '2026/12/14（週一）應進入新週期 2026-12-14'
);
console.log('✅ 測試 19 通過：新增卡片自動帶入活動、去重保護、手動刪除防重入與每週一同步週期鍵正確！');

console.log('🎉 所有排程、備份、退訂、跨區保護、14天試用、恢復購買、單卡配對、雲端同步、找好卡與自動帶入測試（19/19）100% 通過！');
