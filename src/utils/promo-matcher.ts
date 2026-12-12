import type { CardNetwork, CreditCard, PromoEvent } from '@/types/models';
import type { PromoQuickTemplate } from '@/utils/seed-data';

export interface MatchedPromoTemplate {
  template: PromoQuickTemplate;
  matchedCards: CreditCard[];
  matchReason: string;
}

export interface TemplateMatchResult {
  matched: MatchedPromoTemplate[];
  others: PromoQuickTemplate[];
  ownedBanks: string[];
  ownedNetworks: CardNetwork[];
}

function normalizeText(s?: string): string {
  return (s ?? '').trim().toLowerCase().replace(/[\s\-_／/+＋()（）]+/g, '');
}

function bankNamesMatch(cardBank: string, templateBank?: string): boolean {
  const a = normalizeText(cardBank);
  const b = normalizeText(templateBank);
  if (!a || !b) return false;
  if (a.includes(b) || b.includes(a)) return true;

  const aliases: string[][] = [
    ['富邦', '台北富邦'],
    ['國泰', '國泰世華'],
    ['中信', '中國信託'],
    ['台新', '台新銀行'],
    ['玉山', '玉山銀行'],
    ['聯邦', '聯邦銀行'],
    ['永豐', '永豐銀行'],
    ['星展', '星展銀行'],
    ['滙豐', '匯豐', 'hsbc'],
    ['兆豐', '兆豐商銀', '兆豐銀行'],
    ['一銀', '第一銀行'],
    ['華南', '華南銀行'],
    ['彰銀', '彰化銀行'],
    ['合庫', '合作金庫', '合庫商銀'],
    ['遠銀', '遠東商銀', '遠東銀行'],
    ['土銀', '土地銀行'],
    ['臺銀', '台銀', '臺灣銀行', '台灣銀行'],
    ['臺企銀', '台企銀', '臺灣企銀', '台灣企銀'],
    ['上海', '上海銀行', '上海商銀'],
    ['凱基', '凱基銀行'],
    ['元大', '元大銀行'],
    ['樂天', '台灣樂天', '樂天信用卡'],
    ['陽信', '陽信銀行'],
    ['王道', '王道銀行'],
    ['台中銀', '台中銀行'],
    ['新光', '新光銀行'],
    ['將來', '將來銀行'],
    ['渣打', '渣打銀行'],
    ['安泰', '安泰銀行'],
    ['連線', 'linebank'],
  ];

  for (const group of aliases) {
    const aHit = group.some((kw) => a.includes(kw));
    const bHit = group.some((kw) => b.includes(kw));
    if (aHit && bHit) return true;
  }
  return false;
}

function isJcbCard(card: CreditCard): boolean {
  if (card.network === 'JCB') return true;
  if (card.network) return false;
  const combined = `${card.bankName} ${card.cardName}`.toLowerCase();
  return combined.includes('jcb') || combined.includes('晶緻');
}

function isNetworkWideTemplate(tpl: PromoQuickTemplate): boolean {
  const bank = normalizeText(tpl.bankName);
  if (!bank) return Boolean(tpl.requiredNetwork);
  return (
    bank.includes('國際組織') ||
    bank === 'jcb' ||
    bank === 'visa' ||
    bank === 'mastercard' ||
    bank === 'amex'
  );
}

function getTemplateRequiredNetworks(tpl: PromoQuickTemplate): CardNetwork[] {
  if (tpl.requiredNetwork) {
    return [tpl.requiredNetwork];
  }
  const text = `${tpl.tag} ${tpl.title}`;
  const found: CardNetwork[] = [];
  if (/\bVISA\b/i.test(text)) found.push('VISA');
  if (/\bMastercard\b/i.test(text)) found.push('Mastercard');
  if (/\bJCB\b/i.test(text)) found.push('JCB');
  if (/\bAMEX\b|美國運通/i.test(text)) found.push('AMEX');
  return found;
}

const CARD_PRODUCT_PATTERNS: { pattern: RegExp; keywords: string[] }[] = [
  { pattern: /uniopen/i, keywords: ['uniopen'] },
  { pattern: /中信\s*line\s*pay|line\s*pay\s*(?:visa|jcb|mastercard|信用)?卡/i, keywords: ['linepay'] },
  { pattern: /\bcube\b/i, keywords: ['cube'] },
  { pattern: /costco/i, keywords: ['costco'] },
  { pattern: /富邦\s*j\s*卡|\bj\s*卡\b/i, keywords: ['j卡', 'jcash', 'jpoints', 'ju卡'] },
  { pattern: /momo\s*卡|momo\s*聯名/i, keywords: ['momo'] },
  { pattern: /吉鶴/i, keywords: ['吉鶴'] },
  { pattern: /賴點/i, keywords: ['賴點'] },
  { pattern: /richart\s*卡/i, keywords: ['richart'] },
  { pattern: /玫瑰\s*giving/i, keywords: ['玫瑰giving', 'rosegiving'] },
  { pattern: /太陽卡|玫瑰卡/i, keywords: ['太陽', '玫瑰'] },
  { pattern: /@?gogo\s*卡/i, keywords: ['gogo'] },
  { pattern: /flygo\s*卡/i, keywords: ['flygo'] },
  { pattern: /mitsui|三井/i, keywords: ['mitsui', '三井'] },
  { pattern: /daway/i, keywords: ['daway'] },
  { pattern: /dawho|大戶/i, keywords: ['dawho', '大戶'] },
  { pattern: /熊本熊/i, keywords: ['熊本熊'] },
  { pattern: /u\s*bear/i, keywords: ['ubear'] },
  { pattern: /ileo/i, keywords: ['ileo'] },
  { pattern: /icash\s*聯名卡/i, keywords: ['icash'] },
  { pattern: /利多御璽|兆豐利多/i, keywords: ['利多'] },
  { pattern: /my\s*樂/i, keywords: ['my樂', 'myle'] },
  { pattern: /樂家/i, keywords: ['樂家'] },
  { pattern: /魔\s*buy/i, keywords: ['魔buy', 'mobuy'] },
  { pattern: /teresa/i, keywords: ['teresa'] },
  { pattern: /將將卡/i, keywords: ['將將'] },
];

function getEffectiveCardKeywords(tpl: PromoQuickTemplate): string[] {
  if (tpl.cardKeywords && tpl.cardKeywords.length > 0) {
    return tpl.cardKeywords.map(normalizeText).filter(Boolean);
  }
  const text = `${tpl.tag} ${tpl.title}`;
  const inferred = new Set<string>();
  for (const rule of CARD_PRODUCT_PATTERNS) {
    if (rule.pattern.test(text)) {
      for (const kw of rule.keywords) {
        inferred.add(normalizeText(kw));
      }
    }
  }
  return [...inferred];
}

function cardMatchesNetworks(card: CreditCard, requiredNetworks: CardNetwork[]): boolean {
  if (requiredNetworks.length === 0) return true;
  if (card.network) {
    return requiredNetworks.includes(card.network);
  }

  if (requiredNetworks.length === 1 && requiredNetworks[0] === 'JCB') {
    return isJcbCard(card);
  }
  const normalizedCard = normalizeText(`${card.bankName} ${card.cardName}`);
  const networkTokens: Record<CardNetwork, string[]> = {
    VISA: ['visa', '御璽', '無限'],
    Mastercard: ['mastercard', '鈦金', '世界卡'],
    JCB: ['jcb', '晶緻', '極緻'],
    AMEX: ['amex', '美國運通'],
  };
  const mentionedNetworks = (Object.keys(networkTokens) as CardNetwork[]).filter((net) =>
    networkTokens[net].some((kw) => normalizedCard.includes(kw))
  );
  if (mentionedNetworks.length === 0) return true;
  return mentionedNetworks.some((net) => requiredNetworks.includes(net));
}

export function doesCardMatchTemplate(
  card: CreditCard,
  tpl: PromoQuickTemplate
): boolean {
  const requiredNetworks = getTemplateRequiredNetworks(tpl);

  if (isNetworkWideTemplate(tpl)) {
    if (requiredNetworks.length > 0) {
      return cardMatchesNetworks(card, requiredNetworks);
    }
    return isJcbCard(card);
  }

  if (!tpl.bankName || !bankNamesMatch(card.bankName, tpl.bankName)) {
    return false;
  }

  if (requiredNetworks.length > 0 && !cardMatchesNetworks(card, requiredNetworks)) {
    return false;
  }

  const cardKeywords = getEffectiveCardKeywords(tpl);
  if (cardKeywords.length > 0) {
    const normalizedCardName = normalizeText(card.cardName);
    const hitsKeyword = cardKeywords.some((kw) => normalizedCardName.includes(kw));
    if (!hitsKeyword) {
      return false;
    }
  }

  return true;
}

export function filterTemplatesForUserCards(
  templates: PromoQuickTemplate[],
  cards: CreditCard[]
): TemplateMatchResult {
  const ownedBanks = [...new Set(cards.map((c) => c.bankName.trim()).filter(Boolean))];
  const ownedNetworks = [
    ...new Set(cards.map((c) => c.network).filter((n): n is CardNetwork => Boolean(n))),
  ];

  if (cards.length === 0) {
    return {
      matched: [],
      others: templates,
      ownedBanks,
      ownedNetworks,
    };
  }

  const matched: MatchedPromoTemplate[] = [];
  const others: PromoQuickTemplate[] = [];

  for (const tpl of templates) {
    const hitCards = cards.filter((card) => doesCardMatchTemplate(card, tpl));

    if (hitCards.length > 0) {
      const cardNames = hitCards.map((c) => c.cardName).slice(0, 2).join('、');
      const extra = hitCards.length > 2 ? ` 等 ${hitCards.length} 張` : '';
      matched.push({
        template: tpl,
        matchedCards: hitCards,
        matchReason: `適用：${cardNames}${extra}`,
      });
    } else {
      others.push(tpl);
    }
  }

  return {
    matched,
    others,
    ownedBanks,
    ownedNetworks,
  };
}

export function filterTemplatesForSingleCard(
  templates: PromoQuickTemplate[],
  card: CreditCard | null | undefined
): PromoQuickTemplate[] {
  if (!card) return [];
  return filterTemplatesForUserCards(templates, [card]).matched.map(
    (m) => m.template
  );
}

export function buildLivePromoSearchUrl(
  card: CreditCard,
  year: number = new Date().getFullYear()
): string {
  const networkPart = card.network ? ` ${card.network}` : '';
  const query = `${year} ${card.bankName} ${card.cardName}${networkPart} 信用卡 活動登錄 官網`;
  return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
}

export function buildPromoDedupKey(cardId: string, title: string): string {
  return `${cardId}::${normalizeText(title)}`;
}

export function getMondayWeekKey(date: Date = new Date()): string {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diffToMonday);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}

export interface AutoImportPromoOptions {
  isPro: boolean;
  maxFreePromos?: number;
  maxFreeReminderOffsets?: number;
  maxFreeQuotaTracked?: number;
  dismissedKeys?: Set<string>;
  idFactory?: (index: number) => string;
  nowIso?: string;
}

export function buildAutoImportedPromosForCards(
  targetCards: CreditCard[],
  templates: PromoQuickTemplate[],
  existingPromos: PromoEvent[],
  options: AutoImportPromoOptions
): PromoEvent[] {
  if (targetCards.length === 0 || templates.length === 0) return [];

  const maxFreePromos = options.maxFreePromos ?? 5;
  const maxFreeReminderOffsets = options.maxFreeReminderOffsets ?? 3;
  const maxFreeQuotaTracked = options.maxFreeQuotaTracked ?? 1;
  const dismissedKeys = options.dismissedKeys ?? new Set<string>();
  const nowIso = options.nowIso ?? new Date().toISOString();

  const existingKeys = new Set<string>(
    existingPromos.map((p) => buildPromoDedupKey(p.cardId, p.title))
  );
  let totalPromos = existingPromos.length;
  let quotaTrackedCount = existingPromos.filter(
    (p) => p.quotaType !== 'unlimited'
  ).length;

  const created: PromoEvent[] = [];
  let seq = 0;

  for (const card of targetCards) {
    const matchedTemplates = filterTemplatesForSingleCard(templates, card);
    for (const tpl of matchedTemplates) {
      if (!options.isPro && totalPromos >= maxFreePromos) {
        return created;
      }

      const dedupKey = buildPromoDedupKey(card.id, tpl.title);
      if (existingKeys.has(dedupKey) || dismissedKeys.has(dedupKey)) {
        continue;
      }
      existingKeys.add(dedupKey);

      const rawOffsets =
        tpl.reminderOffsets && tpl.reminderOffsets.length > 0
          ? [...new Set(tpl.reminderOffsets)].sort((a, b) => b - a)
          : [30, 5, 1];
      const reminderOffsets = options.isPro
        ? rawOffsets
        : rawOffsets.slice(-maxFreeReminderOffsets);

      const wantsQuota = tpl.quotaType !== 'unlimited';
      const allowQuota =
        options.isPro || (wantsQuota && quotaTrackedCount < maxFreeQuotaTracked);
      const quotaType = allowQuota ? tpl.quotaType : 'unlimited';
      const maxQuota =
        quotaType === 'unlimited' ? undefined : (tpl.maxQuota ?? 3);

      const daysOfMonth =
        tpl.daysOfMonth && tpl.daysOfMonth.length > 0
          ? [...new Set(tpl.daysOfMonth)].sort((a, b) => a - b)
          : tpl.dayOfMonth
            ? [tpl.dayOfMonth]
            : [1];

      const id = options.idFactory
        ? options.idFactory(seq)
        : `promo-auto-${Date.now()}-${seq}-${Math.random().toString(36).slice(2, 6)}`;
      seq += 1;

      created.push({
        id,
        cardId: card.id,
        title: tpl.title.trim(),
        rewardSummary: tpl.rewardSummary.trim(),
        registrationUrl: tpl.registrationUrl?.trim() || undefined,
        scheduleType: tpl.scheduleType,
        dayOfMonth: daysOfMonth[0],
        daysOfMonth,
        dayOfWeek: tpl.dayOfWeek ?? 3,
        onceDate: tpl.onceDate,
        hour: tpl.hour,
        minute: tpl.minute,
        reminderOffsets,
        quotaType,
        maxQuota,
        registrations: [],
        enabled: true,
        quickCopyText: card.lastFour?.trim() || undefined,
        notes: tpl.notes?.trim() || undefined,
        createdAt: nowIso,
      });

      totalPromos += 1;
      if (quotaType !== 'unlimited') {
        quotaTrackedCount += 1;
      }
    }
  }

  return created;
}
