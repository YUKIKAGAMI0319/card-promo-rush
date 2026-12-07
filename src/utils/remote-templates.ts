import type { PromoQuickTemplate, PromoTemplatesCatalog } from '@/utils/seed-data';

/**
 * Default GitHub Pages static JSON feed URL.
 * Once you push this repository to GitHub and enable Pages, set your URL here
 * (e.g. 'https://<username>.github.io/<repo>/popular-promo-templates.json')
 * or configure it directly inside the App's「搜尋已登錄卡片活動」screen.
 */
export const DEFAULT_REMOTE_TEMPLATES_URL =
  'https://yukikagami0319.github.io/card-promo-rush/popular-promo-templates.json';

export const FALLBACK_REMOTE_TEMPLATES_URL =
  'https://raw.githubusercontent.com/YUKIKAGAMI0319/card-promo-rush/main/src/data/popular-promo-templates.json';

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

export function parseRemoteTemplatesCatalog(raw: unknown): PromoTemplatesCatalog | null {
  if (!isPlainObject(raw)) return null;
  if (raw.schemaVersion !== 1) return null;
  if (typeof raw.updatedAt !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(raw.updatedAt)) {
    return null;
  }
  if (!Array.isArray(raw.templates) || raw.templates.length === 0) return null;

  const validTemplates: PromoQuickTemplate[] = [];
  for (const item of raw.templates) {
    if (!isPlainObject(item)) return null;
    if (
      typeof item.id !== 'string' ||
      !item.id.trim() ||
      typeof item.tag !== 'string' ||
      !item.tag.trim() ||
      typeof item.title !== 'string' ||
      !item.title.trim() ||
      typeof item.rewardSummary !== 'string' ||
      typeof item.registrationUrl !== 'string' ||
      !item.registrationUrl.startsWith('https://') ||
      !['monthly', 'weekly', 'once'].includes(String(item.scheduleType)) ||
      typeof item.hour !== 'number' ||
      typeof item.minute !== 'number' ||
      !Array.isArray(item.reminderOffsets) ||
      !['unlimited', 'yearly', 'total'].includes(String(item.quotaType))
    ) {
      return null;
    }

    validTemplates.push({
      id: item.id.trim(),
      bankName: typeof item.bankName === 'string' ? item.bankName.trim() : undefined,
      requiredNetwork:
        item.requiredNetwork === 'VISA' ||
        item.requiredNetwork === 'JCB' ||
        item.requiredNetwork === 'Mastercard' ||
        item.requiredNetwork === 'AMEX'
          ? item.requiredNetwork
          : undefined,
      cardKeywords: Array.isArray(item.cardKeywords)
        ? item.cardKeywords
            .filter((k): k is string => typeof k === 'string' && k.trim().length > 0)
            .map((k) => k.trim())
        : undefined,
      tag: item.tag.trim(),
      title: item.title.trim(),
      rewardSummary: item.rewardSummary.trim(),
      registrationUrl: item.registrationUrl.trim(),
      scheduleType: item.scheduleType as PromoQuickTemplate['scheduleType'],
      dayOfMonth: typeof item.dayOfMonth === 'number' ? item.dayOfMonth : undefined,
      daysOfMonth: Array.isArray(item.daysOfMonth)
        ? item.daysOfMonth.filter((d): d is number => typeof d === 'number')
        : undefined,
      dayOfWeek: typeof item.dayOfWeek === 'number' ? item.dayOfWeek : undefined,
      onceDate: typeof item.onceDate === 'string' ? item.onceDate : undefined,
      hour: item.hour,
      minute: item.minute,
      reminderOffsets: item.reminderOffsets.filter(
        (n): n is number => typeof n === 'number'
      ),
      quotaType: item.quotaType as PromoQuickTemplate['quotaType'],
      maxQuota: typeof item.maxQuota === 'number' ? item.maxQuota : undefined,
      notes: typeof item.notes === 'string' ? item.notes : '',
      verifiedAt: typeof item.verifiedAt === 'string' ? item.verifiedAt : undefined,
    });
  }

  return {
    schemaVersion: 1,
    updatedAt: raw.updatedAt,
    sourceNote: typeof raw.sourceNote === 'string' ? raw.sourceNote : '',
    templates: validTemplates,
  };
}

async function fetchSingleFeedUrlAsync(
  trimmed: string
): Promise<
  | { ok: true; catalog: PromoTemplatesCatalog }
  | { ok: false; message: string }
> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const cacheBustedUrl = `${trimmed}${trimmed.includes('?') ? '&' : '?'}t=${Date.now()}`;
    const res = await fetch(cacheBustedUrl, {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      return {
        ok: false,
        message: `遠端伺服器回應 HTTP ${res.status}。`,
      };
    }
    const json = (await res.json()) as unknown;
    const catalog = parseRemoteTemplatesCatalog(json);
    if (!catalog) {
      return {
        ok: false,
        message: '遠端範本 JSON 格式驗證未通過，已保留原本的本機範本。',
      };
    }
    return { ok: true, catalog };
  } catch {
    return {
      ok: false,
      message: '目前無法連線至雲端範本來源。',
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchRemotePromoTemplatesAsync(
  feedUrl: string
): Promise<
  | { ok: true; catalog: PromoTemplatesCatalog }
  | { ok: false; message: string }
> {
  const trimmed = feedUrl.trim();
  if (!trimmed) {
    return {
      ok: false,
      message: '尚未設定遠端網址，目前使用 App 內建範本庫。',
    };
  }
  if (!/^https:\/\//i.test(trimmed)) {
    return {
      ok: false,
      message: '遠端範本網址必須使用 https:// 開頭。',
    };
  }

  const primary = await fetchSingleFeedUrlAsync(trimmed);
  if (primary.ok) return primary;

  // Seamless fallback to GitHub Raw feed if GitHub Pages is rebuilding or temporarily 404
  if (trimmed === DEFAULT_REMOTE_TEMPLATES_URL && FALLBACK_REMOTE_TEMPLATES_URL) {
    const fallback = await fetchSingleFeedUrlAsync(FALLBACK_REMOTE_TEMPLATES_URL);
    if (fallback.ok) return fallback;
  }

  return primary;
}
