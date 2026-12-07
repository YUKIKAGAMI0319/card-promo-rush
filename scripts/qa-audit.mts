import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { TAIWAN_BANK_CATALOG } from '../src/utils/bank-catalog.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function walkFiles(dir: string, exts: string[]): string[] {
  const results: string[] = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

function main() {
  const issues: string[] = [];

  // 1. Design System: No hardcoded hex colors or BlurView in src/app/
  const appFiles = walkFiles(path.join(ROOT, 'src/app'), ['.ts', '.tsx']);
  const hexRegex = /['"]#[0-9A-Fa-f]{3,8}['"]/g;
  for (const file of appFiles) {
    const rel = path.relative(ROOT, file);
    const content = fs.readFileSync(file, 'utf8');
    const lines = content.split(/\r?\n/);
    lines.forEach((line, i) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('//') || trimmed.startsWith('*')) return;
      const matches = line.match(hexRegex);
      if (matches) {
        issues.push(`[Hardcoded Color] ${rel}:${i + 1} -> ${matches.join(', ')}`);
      }
      if (line.includes('BlurView')) {
        issues.push(`[Forbidden BlurView] ${rel}:${i + 1}`);
      }
    });
  }

  // 2. Design System: No emoji in promo-store.tsx toast calls
  const storePath = path.join(ROOT, 'src/store/promo-store.tsx');
  const storeLines = fs.readFileSync(storePath, 'utf8').split(/\r?\n/);
  const emojiRegex = /\p{Extended_Pictographic}/u;
  storeLines.forEach((line, i) => {
    if (line.includes('showToast(') && emojiRegex.test(line)) {
      issues.push(`[Toast Emoji] src/store/promo-store.tsx:${i + 1} -> ${line.trim()}`);
    }
  });

  // 3. Bank Catalog integrity check (ascending numeric bankCode, unique codes, non-empty cards/networks)
  assert.ok(TAIWAN_BANK_CATALOG.length >= 25, '銀行目錄數量異常偏少');
  let prevCode = -1;
  const seenBankCodes = new Set<string>();
  for (const bank of TAIWAN_BANK_CATALOG) {
    const num = Number.parseInt(bank.bankCode, 10);
    assert.ok(Number.isFinite(num), `無效的銀行代碼: ${bank.bankCode}`);
    assert.ok(
      num > prevCode,
      `銀行代碼未依遞增排序: ${bank.bankCode} (${bank.bankName}) 排在 ${prevCode} 之後`
    );
    assert.ok(!seenBankCodes.has(bank.bankCode), `重複的銀行代碼: ${bank.bankCode}`);
    seenBankCodes.add(bank.bankCode);
    prevCode = num;

    assert.ok(bank.cards.length > 0, `${bank.bankName} 缺少信用卡清單`);
    const seenCardIds = new Set<string>();
    for (const card of bank.cards) {
      assert.ok(!seenCardIds.has(card.id), `${bank.bankName} 重複的卡片 ID: ${card.id}`);
      seenCardIds.add(card.id);
      assert.ok(card.networks.length > 0, `${bank.bankName} ${card.cardName} 缺少發卡組織`);
      if (/世界卡|世界商務|世界之極|鈦金|鈦商/.test(card.cardName)) {
        assert.ok(
          card.networks.includes('Mastercard'),
          `${bank.bankName} ${card.cardName} 為 Mastercard 等級但未包含 Mastercard`
        );
      }
      if (/無限卡|御璽/.test(card.cardName)) {
        assert.ok(
          card.networks.includes('VISA'),
          `${bank.bankName} ${card.cardName} 為 VISA 等級但未包含 VISA`
        );
      }
      if (/極緻|晶緻/.test(card.cardName)) {
        assert.ok(
          card.networks.includes('JCB'),
          `${bank.bankName} ${card.cardName} 為 JCB 等級但未包含 JCB`
        );
      }
    }
  }

  if (issues.length > 0) {
    console.error('FAIL: QA 設計規範自動掃描發現以下問題：');
    for (const issue of issues) {
      console.error(`  - ${issue}`);
    }
    process.exit(1);
  }

  console.log(
    `PASS: QA 設計規範與資料庫健檢通過（掃描 ${appFiles.length} 個畫面檔案、${TAIWAN_BANK_CATALOG.length} 家銀行代碼排序與卡別完整性）`
  );
}

main();
