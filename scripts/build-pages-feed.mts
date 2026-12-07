import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SOURCE_JSON = path.join(ROOT, 'src/data/popular-promo-templates.json');
const RECOMMENDED_JSON = path.join(ROOT, 'src/data/recommended-cards.json');
const OUT_DIR = path.join(ROOT, 'pages-dist');

function main() {
  const raw = fs.readFileSync(SOURCE_JSON, 'utf8');
  const parsed = JSON.parse(raw) as {
    schemaVersion: number;
    updatedAt: string;
    sourceNote?: string;
    templates: { id: string; bankName?: string; tag: string; rewardSummary: string }[];
  };

  const rawRec = fs.readFileSync(RECOMMENDED_JSON, 'utf8');
  const parsedRec = JSON.parse(rawRec) as {
    schemaVersion: number;
    updatedAt: string;
    cards: { id: string; bankName: string; cardName: string }[];
  };

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(
    path.join(OUT_DIR, 'popular-promo-templates.json'),
    JSON.stringify(parsed, null, 2) + '\n',
    'utf8'
  );
  fs.writeFileSync(
    path.join(OUT_DIR, 'recommended-cards.json'),
    JSON.stringify(parsedRec, null, 2) + '\n',
    'utf8'
  );
  fs.writeFileSync(path.join(OUT_DIR, '.nojekyll'), '', 'utf8');

  const rowsHtml = parsed.templates
    .map(
      (t) =>
        `<li><strong>${t.bankName ?? '銀行'} · ${t.tag}</strong><br><small>${t.rewardSummary}</small></li>`
    )
    .join('\n');

  const indexHtml = `<!doctype html>
<html lang="zh-Hant">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>卡優惠搶登錄 — 熱門搶登錄範本 Feed</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; max-width: 720px; margin: 40px auto; padding: 0 20px; color: #1F1D2B; background: #FDFCFE; line-height: 1.6; }
    h1 { color: #6E5F93; font-size: 24px; }
    .meta { background: #F6F4FA; border: 1px solid #EAE6F3; border-radius: 12px; padding: 14px 16px; margin: 16px 0; }
    code { background: #EFEBF7; padding: 2px 6px; border-radius: 6px; }
    ul { padding-left: 20px; }
    li { margin-bottom: 12px; }
    a { color: #6E5F93; font-weight: 600; }
  </style>
</head>
<body>
  <h1>卡優惠搶登錄 — 遠端範本資料來源</h1>
  <div class="meta">
    <div><strong>最後更新日期：</strong>${parsed.updatedAt}</div>
    <div><strong>收錄活動筆數：</strong>${parsed.templates.length} 筆</div>
    <div><strong>JSON Feed 連結：</strong><a href="./popular-promo-templates.json">./popular-promo-templates.json</a></div>
    <div><strong>找好卡推薦 Feed（${parsedRec.cards.length} 張）：</strong><a href="./recommended-cards.json">./recommended-cards.json</a></div>
  </div>
  <h2>目前上架範本</h2>
  <ul>
    ${rowsHtml}
  </ul>
</body>
</html>
`;

  fs.writeFileSync(path.join(OUT_DIR, 'index.html'), indexHtml, 'utf8');
  console.log(
    `PASS: 已建置 GitHub Pages 靜態輸出至 ${OUT_DIR}（含 popular-promo-templates.json ${parsed.templates.length} 筆、recommended-cards.json ${parsedRec.cards.length} 張）`
  );
}

main();
