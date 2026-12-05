# Cross-Platform App Design System (iOS & Android)

本規範旨在建立一套不依賴特定作業系統專屬視覺元素、可同時在 iOS 與 Android 維持一致高質感的介面標準。視覺色彩採用**柔霧薰衣草紫（Soft Lavender & Iris）極簡金融風格**，以溫潤紫白底色搭配沉穩鳶尾紫主視覺卡片與柔和粉紫膠囊強調重點。所有 UI 開發必須嚴格遵守以下 Token 與規則。

---

## 1. 色彩系統（Semantic Color Tokens）
所有元件必須使用「語意化名稱」呼叫顏色，禁止在 View 檔案中直接寫死 Hex 色碼。

| Token 名稱 | Light Mode | Dark Mode | 用途說明 |
| :--- | :--- | :--- | :--- |
| `bg.canvas` | `#FDFCFE` | `#13111A` | 頁面底層背景色（柔霧紫白 / 深邃暮紫黑，避免刺眼純白與純黑） |
| `bg.surface` | `#F6F4FA` | `#1E1B29` | 卡片、列表項目、彈窗底色（微帶薰衣草灰紫調的柔和卡片面） |
| `bg.surfaceElevated` | `#FFFFFF` | `#262235` | 浮動彈窗、底部導覽列底色、高層級對話容器 |
| `bg.surfaceSubtle` | `#EFEBF7` | `#2A2538` | 輸入框底色、次要標籤背景、圖示圓底（Icon Well） |
| `text.primary` | `#1F1D2B` | `#F4F2FA` | 主標題、主要內文 |
| `text.secondary` | `#6F6B7E` | `#A7A2B8` | 副標題、說明文字、時間戳記 |
| `text.tertiary` | `#9E99AD` | `#6E6980` | 輸入框提示字（Placeholder）、停用狀態文字 |
| `brand.primary` | `#6E5F93` | `#8C7BB8` | 主視覺摘要卡底色、主要行動按鈕（Primary CTA）、選中邊框 |
| `brand.onPrimary` | `#FFFFFF` | `#FFFFFF` | 位於 `brand.primary` 上的文字與圖示 |
| `brand.soft` | `#E4DCFA` | `#352D4D` | 懸浮新增按鈕（FAB）、底部導覽列選中膠囊、頭像與徽章柔紫底色 |
| `brand.onSoft` | `#382D54` | `#E9E2FF` | 位於 `brand.soft` 上的深紫文字與圖示 |
| `brand.heroPill` | `rgba(255, 255, 255, 0.22)` | `rgba(255, 255, 255, 0.18)` | 位於主視覺深紫卡片上的半透明次要膠囊按鈕底色 |
| `border.subtle` | `#EAE6F3` | `#2F2A3E` | 卡片外框、分隔線（1px） |
| `status.success` | `#2E8B57` | `#4ADE80` | 成功提示、正向回饋數據、已搶到狀態 |
| `status.successSoft` | `#E7F5ED` | `#143325` | 成功狀態柔和底色 |
| `status.warning` | `#D97706` | `#FBBF24` | 警告提示、額度將滿/Pro 皇冠強調 |
| `status.warningSoft` | `#FEF3C7` | `#3A2B12` | 警告狀態柔和底色 |
| `status.error` | `#C93B2B` | `#F87171` | 錯誤訊息、未讀徽章紅點、開搶緊急倒數、刪除/危險操作 |
| `status.errorSoft` | `#FDECEC` | `#3B1A1A` | 錯誤與緊急狀態柔和底色 |

---

## 2. 字體階層（Typography）
採用各平台預設無襯線字體（iOS 使用系統預設 San Francisco，Android 使用 Roboto / Noto Sans TC），確保最佳渲染效能與中文字體清晰度；所有金額、倒數時間與額度比例數字皆須加上 `tabular-nums` 等寬對齊。

| 層級 Token | 大小 (pt/sp) | 字重 (Weight) | 行高 (Line Height) | 使用情境 |
| :--- | :--- | :--- | :--- | :--- |
| `type.display` | 28 | Bold (700) | 36 | 頁面大標題、關鍵數據金額、主卡片倒數 |
| `type.title` | 20 | SemiBold (600) | 28 | 區塊標題、彈窗標題 |
| `type.headline` | 16 | SemiBold (600) | 24 | 卡片標題、列表主項目、按鈕文字 |
| `type.body` | 15 | Regular (400) | 22 | 一般內文、長段說明 |
| `type.caption` | 13 | Medium (500) | 18 | 次要資訊、標籤、表單欄位名稱 |
| `type.micro` | 11 | Medium (500) | 14 | 底部導覽列文字、徽章數字 |

---

## 3. 間距與版面網格（Spacing & Layout）
全面採用 **8pt (8dp) 基準網格**，所有間距必須為 4 的倍數。

* `space.xs` (`4`): 圖示與緊鄰文字的微距、相關聯標籤之間。
* `space.sm` (`8`): 同群組元件的垂直間距（如標題與副標題）。
* `space.md` (`16`): **預設標準間距**。用於頁面左右邊距（Screen Padding）、卡片內部留白（Card Padding）。
* `space.lg` (`24`): 不同功能區塊（Section）之間的垂直分隔。
* `space.xl` (`32`): 頁面頂部/底部大留白、空狀態（Empty State）緩衝。
* **最小觸控區域**：所有可點擊元素（按鈕、圖示按鈕、列表項）的點擊熱區至少為 **`48 x 48`**（同時滿足 iOS 44pt 與 Android 48dp 的無障礙標準）。

---

## 4. 圓角與層次（Shape & Elevation）
為確保跨平台（iOS 與 Android 中低階裝置）的流暢度，**全面以「底色對比 + 1px 細邊框 + 柔和陰影」取代即時毛玻璃模糊（Blur/Material）**。

* **圓角規範（Border Radius）**：
  * `radius.sm` (`8`): 標籤（Badge）、小型按鈕、輸入框。
  * `radius.md` (`12`): 標準按鈕（Primary/Secondary Button）。
  * `radius.lg` (`16`): 內容卡片（Card）、列表群組容器、懸浮按鈕（FAB）。
  * `radius.xl` (`24`): 主視覺摘要卡片（Hero Card）、底部彈窗（Bottom Sheet）頂部圓角、對話框。
  * `radius.full` (`9999`): 膠囊狀標籤、圓形頭像、圓形圖示底槽。
* **陰影與邊框**：
  * 一般卡片（Light Mode）：使用 `bg.surface` 底色 + `1px` `border.subtle` 邊框 + 極淡陰影（`y: 2, blur: 8, opacity: 0.04`）。
  * 一般卡片（Dark Mode）：移除陰影，改用 `bg.surface` 底色 + `1px` `border.subtle` 邊框建立層次。
  * 主視覺摘要卡（Hero Card）：使用 `brand.primary` 底色搭配 `radius.xl` (`24`) 與柔和紫調陰影（Light Mode: `y: 8, blur: 20, opacity: 0.16`）。

---

## 5. 圖示系統（Iconography）
* **指定圖示庫**：全面採用開源向量圖示庫 **Lucide Icons**（`lucide-react-native`），格式統一為 SVG。
* **禁止事項**：禁止使用 Apple 專屬的 SF Symbols 或混用系統 Emoji 作為功能圖示。
* **統一規格**：
  * 預設線條粗細（Stroke Width）：`1.75px` 或 `2px`（全專案保持一致）。
  * 標準尺寸：導覽列與按鈕圖示 `20px` 或 `24px`，內文輔助圖示 `16px`。

---

## 6. 核心元件設計規則（Component Rules）
1. **按鈕（Buttons）**：
   * 單一畫面僅允許出現 **一個** 實心 `brand.primary` 主要按鈕（Primary CTA）或 `brand.soft` 懸浮行動按鈕（FAB），高度固定為 `48`（或 `52`）。
   * 次要按鈕採用 `bg.surfaceSubtle` 底色或 `1px` `border.subtle` 邊框樣式。
2. **卡片與列表（Cards & Lists）**：
   * 單張卡片內最多呈現 3 個層級的資訊（例如：標題 + 1 行副標題 + 1 個右側狀態/數值）。
   * 列表項目之間保留 `8` 或 `12` 的間距，或使用縮排 `16` 的 `1px` `border.subtle` 分隔線。
3. **輸入框（Inputs）**：
   * 高度固定為 `48`，採用 `bg.surfaceSubtle` 底色搭配 `radius.sm` (`8`) 圓角，聚焦（Focus）時加上 `1.5px` 的 `brand.primary` 邊框。

---

## 7. AI Agent 開發執行守則
1. **視覺減法優先**：每個畫面保留至少 30% 的留白空間，將非核心操作收進右上角選單或底部彈窗。
2. **狀態完整性**：實作任何資料畫面時，必須同步提供「載入中（Skeleton 骨架屏）」、「空狀態（Empty State）」與「錯誤狀態（Error State）」三種介面。
3. **跨平台中立性**：所有元件命名與結構保持平台無關（例如命名為 `AppCard`、`AppPrimaryButton`），將業務邏輯與 UI View 嚴格分離。
