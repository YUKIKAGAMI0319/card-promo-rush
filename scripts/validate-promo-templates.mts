import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

interface PromoTemplateItem {
  id: string;
  bankName?: string;
  tag: string;
  title: string;
  rewardSummary: string;
  registrationUrl: string;
  scheduleType: 'monthly' | 'weekly' | 'once';
  dayOfMonth?: number;
  daysOfMonth?: number[];
  dayOfWeek?: number;
  onceDate?: string;
  hour: number;
  minute: number;
  reminderOffsets: number[];
  quotaType: 'unlimited' | 'yearly' | 'total';
  maxQuota?: number;
  notes: string;
  verifiedAt?: string;
}

interface PromoTemplatesCatalog {
  schemaVersion: number;
  updatedAt: string;
  sourceNote: string;
  templates: PromoTemplateItem[];
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CATALOG_PATH = path.resolve(
  __dirname,
  '../src/data/popular-promo-templates.json'
);

const EMOJI_REGEX = /\p{Extended_Pictographic}/u;
const DATE_YYYY_MM_DD_REGEX = /^\d{4}-\d{2}-\d{2}$/;

async function checkUrlReachable(url: string): Promise<{
  ok: boolean;
  status: number | null;
  note: string;
}> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    let res = await fetch(url, {
      method: 'HEAD',
      redirect: 'manual',
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
      },
    });
    if (res.status === 405 || res.status === 403 || res.status === 400) {
      res = await fetch(url, {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
        },
      });
    }
    if (res.status >= 200 && res.status < 400) {
      return { ok: true, status: res.status, note: 'OK' };
    }
    if (res.status === 403) {
      return {
        ok: true,
        status: res.status,
        note: 'WAF/Bot protection (403) — verify manually in browser if needed',
      };
    }
    return { ok: false, status: res.status, note: `HTTP ${res.status}` };
  } catch (err) {
    return {
      ok: false,
      status: null,
      note: err instanceof Error ? err.message : String(err),
    };
  } finally {
    clearTimeout(timeout);
  }
}

async function main() {
  const checkUrls = process.argv.includes('--check-urls');

  const rawText = fs.readFileSync(CATALOG_PATH, 'utf8');
  const catalog = JSON.parse(rawText) as PromoTemplatesCatalog;

  assert.equal(catalog.schemaVersion, 1, 'schemaVersion 必須為 1');
  assert.match(
    catalog.updatedAt,
    DATE_YYYY_MM_DD_REGEX,
    'updatedAt 必須為 YYYY-MM-DD 格式'
  );
  assert.ok(
    Array.isArray(catalog.templates) && catalog.templates.length > 0,
    'templates 必須為非空陣列'
  );

  const seenIds = new Set<string>();

  for (const [index, tpl] of catalog.templates.entries()) {
    const label = `[#${index + 1} ${tpl.id || 'unknown'}]`;

    assert.ok(tpl.id && tpl.id.trim().length > 0, `${label} 缺少 id`);
    assert.ok(!seenIds.has(tpl.id), `${label} id 重複: ${tpl.id}`);
    seenIds.add(tpl.id);

    assert.ok(tpl.tag && tpl.tag.trim().length > 0, `${label} 缺少 tag`);
    assert.ok(
      !EMOJI_REGEX.test(tpl.tag),
      `${label} tag 不可包含 Emoji: ${tpl.tag}`
    );
    assert.ok(tpl.title && tpl.title.trim().length > 0, `${label} 缺少 title`);
    assert.ok(
      !EMOJI_REGEX.test(tpl.title),
      `${label} title 不可包含 Emoji: ${tpl.title}`
    );
    assert.ok(
      tpl.rewardSummary && tpl.rewardSummary.trim().length > 0,
      `${label} 缺少 rewardSummary`
    );

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(tpl.registrationUrl);
    } catch {
      throw new Error(`${label} registrationUrl 格式無效: ${tpl.registrationUrl}`);
    }
    assert.equal(
      parsedUrl.protocol,
      'https:',
      `${label} registrationUrl 必須使用 https://`
    );

    assert.ok(
      ['monthly', 'weekly', 'once'].includes(tpl.scheduleType),
      `${label} scheduleType 無效: ${tpl.scheduleType}`
    );

    if (tpl.scheduleType === 'monthly') {
      const days =
        tpl.daysOfMonth && tpl.daysOfMonth.length > 0
          ? tpl.daysOfMonth
          : tpl.dayOfMonth
            ? [tpl.dayOfMonth]
            : [];
      assert.ok(days.length > 0, `${label} monthly 範本必須提供 daysOfMonth 或 dayOfMonth`);
      for (const d of days) {
        assert.ok(
          Number.isInteger(d) && d >= 1 && d <= 31,
          `${label} 每月日期必須介於 1–31: ${d}`
        );
      }
    } else if (tpl.scheduleType === 'weekly') {
      assert.ok(
        Number.isInteger(tpl.dayOfWeek) &&
          (tpl.dayOfWeek as number) >= 0 &&
          (tpl.dayOfWeek as number) <= 6,
        `${label} weekly 範本 dayOfWeek 必須介於 0–6`
      );
    } else if (tpl.scheduleType === 'once') {
      assert.ok(
        tpl.onceDate && DATE_YYYY_MM_DD_REGEX.test(tpl.onceDate),
        `${label} once 範本必須提供 YYYY-MM-DD 格式的 onceDate`
      );
    }

    assert.ok(
      Number.isInteger(tpl.hour) && tpl.hour >= 0 && tpl.hour <= 23,
      `${label} hour 必須介於 0–23`
    );
    assert.ok(
      Number.isInteger(tpl.minute) && tpl.minute >= 0 && tpl.minute <= 59,
      `${label} minute 必須介於 0–59`
    );
    assert.ok(
      Array.isArray(tpl.reminderOffsets) && tpl.reminderOffsets.length > 0,
      `${label} reminderOffsets 不可為空`
    );
    assert.ok(
      ['unlimited', 'yearly', 'total'].includes(tpl.quotaType),
      `${label} quotaType 無效`
    );
    if (tpl.quotaType !== 'unlimited') {
      assert.ok(
        Number.isInteger(tpl.maxQuota) && (tpl.maxQuota as number) >= 1,
        `${label} 限額活動必須設定正整數 maxQuota`
      );
    }
    if (tpl.verifiedAt) {
      assert.match(
        tpl.verifiedAt,
        DATE_YYYY_MM_DD_REGEX,
        `${label} verifiedAt 必須為 YYYY-MM-DD`
      );
    }
  }

  console.log(
    `PASS: Schema 驗證通過（共 ${catalog.templates.length} 筆熱門搶登錄範本，更新日期：${catalog.updatedAt}）`
  );

  if (checkUrls) {
    let failedCount = 0;
    for (const tpl of catalog.templates) {
      const result = await checkUrlReachable(tpl.registrationUrl);
      const statusText = result.status ?? 'ERR';
      if (result.ok) {
        console.log(`  [OK ${statusText}] ${tpl.tag} -> ${tpl.registrationUrl} (${result.note})`);
      } else {
        failedCount += 1;
        console.error(
          `  [FAIL ${statusText}] ${tpl.tag} -> ${tpl.registrationUrl} (${result.note})`
        );
      }
    }
    if (failedCount > 0) {
      throw new Error(`共有 ${failedCount} 筆範本網址無法連通，請更新後再重試。`);
    }
    console.log('PASS: 所有範本登錄網址均已驗證可連通。');
  }
}

main().catch((err) => {
  console.error('FAIL:', err instanceof Error ? err.message : err);
  process.exit(1);
});
