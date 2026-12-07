import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

interface ReferralOpportunity {
  id: string;
  bankName: string;
  cardName: string;
  referrerReward: string;
  refereeReward?: string;
  validUntil: string;
  sourceUrl: string;
  notes?: string;
}

interface ReferralOpportunitiesFile {
  schemaVersion: number;
  updatedAt: string;
  opportunities: ReferralOpportunity[];
}

interface RecommendedCard {
  id: string;
  bankName: string;
  cardName: string;
  referralUrl?: string;
  referralCode?: string;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const OPP_PATH = path.join(ROOT, 'src/data/referral-opportunities.json');
const REC_PATH = path.join(ROOT, 'src/data/recommended-cards.json');

function norm(s: string): string {
  return s.trim().toLowerCase().replace(/[\s\-_／/+＋()（）信用卡聯名卡]+/g, '');
}

function main() {
  const oppData = JSON.parse(
    fs.readFileSync(OPP_PATH, 'utf8')
  ) as ReferralOpportunitiesFile;
  const recData = JSON.parse(fs.readFileSync(REC_PATH, 'utf8')) as {
    cards: RecommendedCard[];
  };

  assert.equal(oppData.schemaVersion, 1, 'referral-opportunities.json schemaVersion 必須為 1');
  assert.match(oppData.updatedAt, /^\d{4}-\d{2}-\d{2}$/, 'updatedAt 必須為 YYYY-MM-DD');
  assert.ok(Array.isArray(oppData.opportunities), 'opportunities 必須為陣列');

  const seen = new Set<string>();
  const pending: ReferralOpportunity[] = [];

  for (const item of oppData.opportunities) {
    assert.ok(item.id && !seen.has(item.id), `重複或空白的推薦人活動 ID: ${item.id}`);
    seen.add(item.id);
    assert.ok(item.bankName?.trim(), `${item.id} 缺少 bankName`);
    assert.ok(item.cardName?.trim(), `${item.id} 缺少 cardName`);
    assert.ok(item.referrerReward?.trim(), `${item.id} 缺少 referrerReward`);
    assert.ok(
      typeof item.sourceUrl === 'string' && item.sourceUrl.startsWith('https://'),
      `${item.id} sourceUrl 必須為 https:// 開頭`
    );

    const matchedRec = recData.cards.find(
      (c) =>
        (norm(c.bankName).includes(norm(item.bankName)) ||
          norm(item.bankName).includes(norm(c.bankName))) &&
        (norm(c.cardName).includes(norm(item.cardName)) ||
          norm(item.cardName).includes(norm(c.cardName)))
    );
    const hasLink = Boolean(
      matchedRec &&
        (matchedRec.referralUrl?.trim() || matchedRec.referralCode?.trim())
    );
    if (!hasLink) {
      pending.push(item);
    }
  }

  console.log(
    `PASS: 推薦人活動清單驗證通過（共 ${oppData.opportunities.length} 筆，待補推薦連結 ${pending.length} 筆，更新日期：${oppData.updatedAt}）`
  );
}

main();
