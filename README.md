# 卡優惠搶登錄 (Card Promo Rush) — iOS 信用卡優惠鬧鐘與年度額度管家

專為 **iOS 27.0.1+** 設計的信用卡每月 / 每週搶優惠提前提醒 App，基於 **Expo SDK 58 + React Native** 打造，支援透過 **Expo Go** 在 Windows 電腦免 Mac 直接掃碼裝機使用！

## 核心功能
1. **多張信用卡管理（Apple Wallet 琉璃風格卡夾）**
   - 集中管理多張銀行信用卡、卡號末四碼（方便辨識與一鍵複製）、專屬琉璃配色與備註。
2. **彈性週期排程（跨大小月自動校正）**
   - **每月固定幾號**（如每月 1 號 09:00 搶 JCB 悠遊 10%；若設定 29~31 號遇到小月會自動在當月最後一天提醒）。
   - **每週固定星期幾**（如每週三 10:00 搶電商 / 外送神券）。
   - **單次指定日期**（如雙 12 檔期 00:00 限量登錄）。
3. **多重階梯式提前提醒（iOS Time-Sensitive 本地推播）**
   - 支援自由複選 **前 60 / 30 / 15 / 10 / 5 / 3 / 1 分鐘與準點開搶** 多重提醒。
   - 採用滾動式精確時間計算（例如每月 1 號 `00:00` 提前 30 分鐘，會精準排定於上個月最後一天 `23:30` 響鈴！）。
4. **一鍵跳轉銀行登錄網頁 ＋ 本期已搶到打勾追蹤**
   - 點擊通知橫幅或卡片上的「前往搶登錄」，直接以內嵌 Safari 開啟銀行登錄頁，並可一鍵複製末四碼 / 備註。
5. **單卡年度 / 活動總登錄次數上限追蹤器**
   - 針對「單卡一年限登錄 N 次」的活動，提供視覺化額度格、手動 `－ / ＋` 補登先前已用次數與歷史紀錄清單。
   - **智慧防呆**：當該年度額度搶滿（如 `3 / 3 次`），系統會**自動暫停今年剩餘月份的鬧鐘提醒**，並自動預約明年 1 月恢復排程！

---

## 如何在 iPhone（iOS 27.0.1+）開啟使用

1. 在 iPhone 開啟 **App Store**，搜尋並免費下載 **Expo Go**。
2. 確認 **iPhone 與這台 Windows 電腦連線至同一個 Wi-Fi**（若不同網路，請改用下方的 `--tunnel` 指令）。
3. 在專案目錄 `e:\AI\card` 執行：
   ```bash
   npx expo start
   ```
   *(若手機與電腦不在同一個 Wi-Fi 或被防火牆阻擋，請執行：`npx expo start --tunnel`)*
4. 打開 iPhone 內建的 **「相機」App**，掃描終端機顯示的 QR Code，點擊上方彈出的「在 Expo Go 中開啟」即可立即使用！
5. 進入 App 後，可切換至底部 **「排程與額度」** 分頁，點擊 **「🔔 發送 3 秒測試提醒」** 立即測試 iPhone 推播橫幅與響鈴。

---

## Gemini CLI 與 LobeHub Skills 市集使用方式

本專案已安裝並配置好 **Gemini CLI (`@google/gemini-cli`)**、**LobeHub Skills Marketplace CLI (`@lobehub/market-cli`)** 與專案專屬規則 `GEMINI.md`：

- **啟動 Gemini CLI 進行 AI 協作修改**：
  ```bash
  gemini
  ```
  *(首次在終端機執行時，選擇 `Login with Google` 完成登入即可免費使用，並會自動載入 `.agents/skills/` 內的 Expo 與 iOS Liquid Glass Skills)*

- **搜尋與安裝更多 LobeHub Skills**：
  ```bash
  lhm skills search --q "expo" --sort installCount --order desc
  lhm skills install <skill-identifier>
  ```
