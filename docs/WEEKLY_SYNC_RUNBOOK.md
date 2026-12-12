# 每週全銀行信用卡搶登錄與推薦人（MGM）活動同步作業手冊

專案路徑：`e:\AI\card`

## 執行步驟

1. **讀取既有資料**：
   - `e:\AI\card\src\data\popular-promo-templates.json`
   - `e:\AI\card\src\data\recommended-cards.json`
   - `e:\AI\card\src\data\referral-opportunities.json`
   - 參考 `e:\AI\card\src\utils\bank-catalog.ts` 內收錄的台灣發卡銀行清單。

2. **免登入多軌全銀行搜尋（嚴禁登入網銀或繞過 CAPTCHA）**：
   - **軌道 A（搶登錄雙來源交叉比對）**：
     - 同時讀取 **符碼記憶「每月登錄活動總整理」**（`https://www.fuma.me/2023/02/register-event.html`）、符碼記憶首頁（`https://www.fuma.me/`），以及 **寶可孟省錢記事本**（`https://pokem.tw/`）的最新信用卡搶登錄活動文章。
     - 將兩邊活動進行交叉比對：重複活動合併去重並核對日期（`daysOfMonth` / `onceDate`）、時間（`hour`/`minute`）、名額與回饋；單方獨家活動經軌道 B 核對銀行官方網址有效後一併補入。
   - **軌道 B（官方網址核對）**：
     - 核對各銀行免登入公開信用卡優惠總覽／官方登錄入口頁與 CardU 卡優網，確認每一筆活動的 `registrationUrl` 為最新有效 HTTPS 連結。
   - **軌道 C（全銀行推薦人 MGM 活動偵測）**：
     - 參考 `https://pokem.tw/` 與台灣主要發卡銀行（國泰世華、玉山、富邦、中信、台新、永豐、聯邦、星展、滙豐、兆豐、一銀、華南、遠銀、凱基、樂天、美國運通等）現行「好友推薦／推薦人辦卡（MGM）」活動，整理推薦人回饋、被推薦人回饋、活動截止日與官方活動頁 HTTPS 網址。

3. **更新 `src/data/popular-promo-templates.json`**：
   - 每筆範本填寫精準 `bankName`；限定發卡組織填寫 `requiredNetwork`（如 `"JCB"`、`"VISA"`）；限定該銀行特定卡種（如 LINE Pay 卡、uniopen、CUBE、Costco、J 卡、吉鶴卡等）務必填寫 `cardKeywords`，避免同銀行不同卡種誤顯示。
   - `notes` 標註開搶前準備項目；修正 404 網址、移除已過期之單次活動，更新 `verifiedAt` 與外層 `updatedAt` 為今天（`YYYY-MM-DD`）。
   - 嚴格遵守：`tag` 與 `title` 不可包含任何 Emoji。

4. **更新 `src/data/referral-opportunities.json` 與過期清理 `src/data/recommended-cards.json`**：
   - 將軌道 C 核實有效的全銀行推薦人（MGM）活動寫入 `opportunities` 陣列，移除已過期活動，更新 `updatedAt` 為今天（`YYYY-MM-DD`）。
   - 若 `src/data/recommended-cards.json` 中任一卡片的 `referralExpiresAt` 已過期且無延續新檔期，清空該卡的 `referralUrl`、`referralCode`、`referralBenefitNote` 與 `referralExpiresAt`（自動恢復為 `officialApplyUrl`），並更新 `updatedAt`。

5. **執行完整驗證**：
   - `npm run templates:check-urls`
   - `npm run referral:check`
   - `npm run pages:build`
   - `npm run qa`

6. **提交與推送至 GitHub**：
   - 若上述任一 JSON 檔案有異動且驗證全數通過，執行：
     - `git add src/data/popular-promo-templates.json src/data/referral-opportunities.json src/data/recommended-cards.json`
     - `git commit -m "chore(data): weekly bank promo & referral opportunities sync"`
     - `git push origin main`
   - 推送後 GitHub Actions 會自動部署 GitHub Pages 並建立／更新 `[待補推薦連結]` Issue 通知開發者。

7. **自動整理舊執行紀錄**：
   - 執行 `npm run automation:archive-old` 封存較舊的歷史執行對話（側邊欄僅保留最近 2 筆）。

8. **輸出繁體中文簡要報告**：
   - 彙整搶登錄更新摘要、偵測到的全銀行推薦人活動與待補推薦連結清單，以及 GitHub 推送結果。
