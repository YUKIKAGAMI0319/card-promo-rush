import type { CardNetwork, CreditCard } from '@/types/models';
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
  return (s ?? '').trim().toLowerCase().replace(/\s+/g, '');
}

function bankNamesMatch(cardBank: string, templateBank?: string): boolean {
  const a = normalizeText(cardBank);
  const b = normalizeText(templateBank);
  if (!a || !b) return false;
  if (a.includes(b) || b.includes(a)) return true;

  // Handle common short bank names (e.g. 富邦 vs 台北富邦, 國泰 vs 國泰世華, 中信 vs 中國信託)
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
  const combined = `${card.bankName} ${card.cardName}`.toLowerCase();
  return combined.includes('jcb') || combined.includes('晶緻');
}

/**
 * Matches promo templates strictly against the user's currently registered cards
 * (by issuing bank or card network such as JCB) so irrelevant bank promos are hidden by default.
 */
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
    const isJcbTemplate =
      tpl.requiredNetwork === 'JCB' ||
      normalizeText(tpl.bankName).includes('jcb') ||
      normalizeText(tpl.tag).includes('jcb');

    const hitCards: CreditCard[] = [];
    for (const card of cards) {
      if (isJcbTemplate && isJcbCard(card)) {
        hitCards.push(card);
        continue;
      }
      if (tpl.requiredNetwork && card.network === tpl.requiredNetwork) {
        hitCards.push(card);
        continue;
      }
      if (tpl.bankName && bankNamesMatch(card.bankName, tpl.bankName)) {
        hitCards.push(card);
      }
    }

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

/**
 * Builds a live current-year Google search URL for a specific registered card / bank
 * so users can manually look up newly announced promos right after adding any card.
 */
export function buildLivePromoSearchUrl(card: CreditCard, year: number = new Date().getFullYear()): string {
  const networkPart = card.network ? ` ${card.network}` : '';
  const query = `${year} ${card.bankName} ${card.cardName}${networkPart} 信用卡 活動登錄 官網`;
  return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
}
