export interface ScenarioDetailEntry {
  merchants: string;

  rateLabel: string;

  rateValue: number;

  conditionNote?: string;
}

export const CARD_SCENARIO_DETAILS: Record<
  string,
  Record<string, ScenarioDetailEntry>
> = {
  'rec-taishin-richart': {
    一般消費: {
      merchants: '國內一般消費基本回饋 0.3% 無上限（未命中切換權益方案時）',
      rateLabel: '0.3% 無上限',
      rateValue: 0.3,
    },
    'LINE Pay': {
      merchants: 'LINE Pay 綁定消費（搭配 Richart Life 領券）',
      rateLabel: '最高 3.8%',
      rateValue: 3.8,
    },
    網購: {
      merchants: '蝦皮、momo、PChome、酷澎、Yahoo',
      rateLabel: '最高 3.8%',
      rateValue: 3.8,
    },
    餐飲外送: {
      merchants: 'Uber Eats、foodpanda、全台餐廳',
      rateLabel: '最高 3.8%',
      rateValue: 3.8,
    },
    訂閱: {
      merchants: 'Netflix、Spotify、YouTube、Disney+',
      rateLabel: '最高 3.8%',
      rateValue: 3.8,
    },
  },
  'rec-ctbc-uniopen': {
    一般消費: {
      merchants: '國內不限通路一般消費基本回饋 1% OPENPOINT 無上限',
      rateLabel: '1% 無上限',
      rateValue: 1,
    },
    超商量販: {
      merchants: '7-ELEVEN、萬家福、樂家康、康是美（集團+2%上限500點、踩點+4%上限500點、icash Pay+4%上限150點/月）',
      rateLabel: '最高 11%',
      rateValue: 11,
    },
    網購: {
      merchants: '博客來、萬家福線上、康是美網購（集團+2%上限500點、踩點+4%上限500點、icash Pay+4%上限150點/月）',
      rateLabel: '最高 11%',
      rateValue: 11,
    },
    餐飲外送: {
      merchants: '星巴克、Mister Donut、21Plus（集團+2%上限500點、踩點+4%上限500點、icash Pay+4%上限150點/月）',
      rateLabel: '最高 11%',
      rateValue: 11,
    },
  },
  'rec-cathay-cube': {
    一般消費: {
      merchants: '國內一般消費基本回饋 0.3% 小樹點無上限（未命中切換權益方案時）',
      rateLabel: '0.3% 無上限',
      rateValue: 0.3,
    },
    網購: {
      merchants: '蝦皮、momo、PChome、小樹購、酷澎',
      rateLabel: '最高 3.3%',
      rateValue: 3.3,
    },
    超商量販: {
      merchants: '7-ELEVEN、全家、全聯、萬家福、樂家康、康是美',
      rateLabel: '最高 3.3%',
      rateValue: 3.3,
    },
    餐飲外送: {
      merchants: 'Uber Eats、foodpanda、全台餐飲',
      rateLabel: '最高 3.3%',
      rateValue: 3.3,
    },
    寵物: {
      merchants: '寵物公園、魚中魚、東森寵物',
      rateLabel: '最高 3.3%',
      rateValue: 3.3,
    },
    訂閱: {
      merchants: 'Netflix、Spotify、Disney+、YouTube',
      rateLabel: '最高 3.3%',
      rateValue: 3.3,
    },
    電玩: {
      merchants: 'Apple App Store、Google Play、Steam',
      rateLabel: '最高 3.3%',
      rateValue: 3.3,
    },
    旅日韓: {
      merchants: '日本／韓國實體消費、航空、訂房網',
      rateLabel: '最高 3.3%',
      rateValue: 3.3,
    },
  },
  'rec-esun-unicard': {
    一般消費: {
      merchants: '國內不限通路一般消費基本回饋 1% e point 無上限（非百大特店時）',
      rateLabel: '1% 無上限',
      rateValue: 1,
    },
    'LINE Pay': {
      merchants: 'LINE Pay、街口、全支付、玉山 Wallet',
      rateLabel: '最高 4.5%',
      rateValue: 4.5,
    },
    網購: {
      merchants: '蝦皮、momo、PChome、酷澎、Yahoo',
      rateLabel: '最高 4.5%',
      rateValue: 4.5,
    },
    旅日韓: {
      merchants: '日韓泰歐美等 18 國實體消費、航空訂房',
      rateLabel: '最高 4.5%',
      rateValue: 4.5,
    },
  },
  'rec-ctbc-linepay': {
    'LINE Pay': {
      merchants: 'LINE Pay 綁定消費、指定加碼特店',
      rateLabel: '最高 5%',
      rateValue: 5,
    },
    一般消費: {
      merchants: '國內不限通路一般消費基本回饋 1% LINE POINTS 無上限',
      rateLabel: '1% 無上限',
      rateValue: 1,
    },
    寵物: {
      merchants: '魚中魚、寵物公園等指定寵物特店',
      rateLabel: '最高 5%',
      rateValue: 5,
    },
    'JCB 搶登錄': {
      merchants: '每月 JCB 悠遊自動加值 10% 搶登錄',
      rateLabel: '10%',
      rateValue: 10,
    },
  },
  'rec-ubot-jihe': {
    旅日韓: {
      merchants: '日本實體消費、QUICPay、日圓網購',
      rateLabel: '最高 4%',
      rateValue: 4,
    },
    'JCB 搶登錄': {
      merchants: '每月 1 日 JCB 悠遊自動加值 10% 搶登錄',
      rateLabel: '10%',
      rateValue: 10,
    },
    一般消費: {
      merchants: '國內一般消費基本 1% 無上限；當月國內滿 $20,000 登錄加碼 2%（合計最高 3%，加碼上限 $600/月；新戶自扣前 3 月另 +0.5% 上限 $300）',
      rateLabel: '最高 3%',
      rateValue: 3,
      conditionNote: '基本 1%／滿額登錄 3%',
    },
  },
  'rec-sinopac-daway': {
    'LINE Pay': {
      merchants: 'LINE Pay 綁定消費（新戶加碼最高 6%）',
      rateLabel: '最高 6%',
      rateValue: 6,
      conditionNote: '含新戶',
    },
    一般消費: {
      merchants: '國內不限通路一般消費基本回饋 0.5% LINE POINTS 無上限（舊戶基本回饋）',
      rateLabel: '0.5% 無上限',
      rateValue: 0.5,
    },
  },
  'rec-fubon-j': {
    旅日韓: {
      merchants: '日本／韓國／泰國實體消費、當地藥妝超商',
      rateLabel: '最高 6%',
      rateValue: 6,
    },
    'JCB 搶登錄': {
      merchants: '每月 JCB 悠遊自動加值 10% 搶登錄',
      rateLabel: '10%',
      rateValue: 10,
    },
  },
  'rec-hsbc-liveplus': {
    餐飲外送: {
      merchants: '全台餐廳、王品、饗賓、麥當勞、星巴克',
      rateLabel: '最高 4.88%',
      rateValue: 4.88,
    },
    網購: {
      merchants: 'momo、蝦皮、PChome、淘寶、酷澎',
      rateLabel: '最高 4.88%',
      rateValue: 4.88,
    },
    旅日韓: {
      merchants: '日韓星馬泰澳歐指定海外餐飲與購物',
      rateLabel: '最高 5.88%',
      rateValue: 5.88,
    },
  },
  'rec-esun-kumamon': {
    旅日韓: {
      merchants: '日本實體、BIC CAMERA、松本清、唐吉訶德、Suica',
      rateLabel: '最高 8.5%',
      rateValue: 8.5,
    },
    'JCB 搶登錄': {
      merchants: '每月 JCB 悠遊自動加值 10% 搶登錄',
      rateLabel: '10%',
      rateValue: 10,
    },
  },
  'rec-feib-happyplus': {
    寵物: {
      merchants: '寵物公園、魚中魚、東森寵物、動物醫院',
      rateLabel: '最高 10%',
      rateValue: 10,
    },
    超商量販: {
      merchants: '萬家福、樂家康、大全聯、愛買、美廉社、小北百貨',
      rateLabel: '最高 4%',
      rateValue: 4,
    },
    一般消費: {
      merchants: '國內不限通路一般消費基本回饋 0.5% 現金回饋無上限',
      rateLabel: '0.5% 無上限',
      rateValue: 0.5,
    },
  },
  'rec-esun-ecard-pet': {
    寵物: {
      merchants: '寵物公園、魚中魚、毛孩市集、動物醫院',
      rateLabel: '最高 5%',
      rateValue: 5,
    },
    餐飲外送: {
      merchants: '星巴克、路易莎、全台咖啡廳與餐廳',
      rateLabel: '最高 5%',
      rateValue: 5,
    },
    一般消費: {
      merchants: '國內不限通路一般消費基本回饋 0.5% 現金回饋無上限',
      rateLabel: '0.5% 無上限',
      rateValue: 0.5,
    },
  },
  'rec-esun-ubear': {
    訂閱: {
      merchants: 'Netflix、Disney+、Spotify',
      rateLabel: '10%',
      rateValue: 10,
    },
    電玩: {
      merchants: 'Steam、PlayStation、Nintendo',
      rateLabel: '10%',
      rateValue: 10,
    },
    網購: {
      merchants: '蝦皮、momo、PChome、Yahoo、淘寶等網購',
      rateLabel: '3%',
      rateValue: 3,
    },
    'LINE Pay': {
      merchants: 'LINE Pay、街口支付等行動支付',
      rateLabel: '3%',
      rateValue: 3,
    },
  },
  'rec-ubot-linebank': {
    電玩: {
      merchants: 'Steam、PlayStation、Nintendo、MyCard',
      rateLabel: '最高 4%',
      rateValue: 4,
    },
    訂閱: {
      merchants: 'Netflix、Disney+、Spotify、YouTube',
      rateLabel: '最高 4%',
      rateValue: 4,
    },
    網購: {
      merchants: '蝦皮、momo、PChome、淘寶、酷澎',
      rateLabel: '最高 4%',
      rateValue: 4,
    },
    一般消費: {
      merchants: '國內不限通路一般消費基本回饋 1% 現金回饋無上限',
      rateLabel: '1% 無上限',
      rateValue: 1,
    },
  },
  'ext-dbs-aov': {
    電玩: {
      merchants: 'Steam、PSN、Switch、Garena、App Store、Google Play',
      rateLabel: '最高 10%',
      rateValue: 10,
    },
    訂閱: {
      merchants: 'Netflix、Disney+、YouTube、Spotify',
      rateLabel: '最高 10%',
      rateValue: 10,
    },
    餐飲外送: {
      merchants: 'Uber Eats、foodpanda、麥當勞',
      rateLabel: '最高 10%',
      rateValue: 10,
    },
    網購: {
      merchants: '蝦皮、淘寶、LINE 禮物',
      rateLabel: '最高 10%',
      rateValue: 10,
    },
    旅日韓: {
      merchants: '日韓泰星美歐海外實體消費',
      rateLabel: '最高 5%',
      rateValue: 5,
    },
  },
  'ext-ctbc-lol': {
    電玩: {
      merchants: 'Steam、PSN、Switch、App Store、Google Play、Garena',
      rateLabel: '最高 10%',
      rateValue: 10,
    },
    訂閱: {
      merchants: 'Netflix、Spotify、YouTube、Disney+',
      rateLabel: '最高 10%',
      rateValue: 10,
    },
    餐飲外送: {
      merchants: 'Uber Eats、foodpanda',
      rateLabel: '最高 10%',
      rateValue: 10,
    },
  },
  'ext-kgi-mofun': {
    訂閱: {
      merchants: 'Netflix、Disney+、Spotify、YouTube、威秀／國賓影城（基本 0.5%＋指定加碼 49.5% 合計 50%，加碼上限 500 點/月＝可刷 $1,000，當期須一般消費滿 $3,000；至 2026/12/31）',
      rateLabel: '最高 50%',
      rateValue: 50,
      conditionNote: '需滿 $3,000 低消／上限 500 點',
    },
    餐飲外送: {
      merchants: 'Uber Eats、foodpanda、指定餐飲',
      rateLabel: '最高 3%',
      rateValue: 3,
    },
  },
  'ext-kgi-mobuy': {
    'LINE Pay': {
      merchants: 'LINE Pay、街口、Apple Pay、Google Pay、悠遊付（每月登錄＋滿 $3,000；加碼上限 300 點/月，可刷 $9,090）',
      rateLabel: '最高 4%',
      rateValue: 4,
    },
    一般消費: {
      merchants: 'Apple Pay／Google Pay 等行動支付最高 4%（基本 0.7%＋加碼 3.3%，每月登錄＋滿 $3,000，加碼上限 300 點/月；一般直刷 0.7%）',
      rateLabel: '最高 4%',
      rateValue: 4,
      conditionNote: '限 Apple/Google Pay 等行動支付',
    },
    超商量販: {
      merchants: '全聯／量販行動支付（排除超商；每月登錄＋滿 $3,000，加碼上限 300 點/月）',
      rateLabel: '最高 4%',
      rateValue: 4,
    },
  },
  'ext-chb-mygo': {
    網購: {
      merchants: '蝦皮、momo、PChome、Yahoo、東森、博客來（基本 1%＋週末指定電商加碼合計最高 6%，加碼上限 NT$300/月；至 2026/12/31）',
      rateLabel: '最高 6%',
      rateValue: 6,
      conditionNote: '週末加碼／上限 $300/月',
    },
    訂閱: {
      merchants: 'Netflix、Disney+、Spotify、YouTube',
      rateLabel: '最高 6%',
      rateValue: 6,
    },
    電玩: {
      merchants: 'Steam、PlayStation、Nintendo、App Store、Google Play',
      rateLabel: '最高 10%',
      rateValue: 10,
    },
  },
  'ext-chb-myle': {
    'LINE Pay': {
      merchants: 'LINE Pay、台灣 Pay、街口、悠遊付、全支付',
      rateLabel: '最高 3.5%',
      rateValue: 3.5,
    },
    超商量販: {
      merchants: '7-ELEVEN、全家、全聯、萬家福、樂家康（行動支付）',
      rateLabel: '最高 3.5%',
      rateValue: 3.5,
    },
    一般消費: {
      merchants: '國內不限通路一般消費基本回饋 0.5% 現金回饋無上限',
      rateLabel: '0.5% 無上限',
      rateValue: 0.5,
    },
  },
  'ext-fubon-momo': {
    網購: {
      merchants: 'momo 購物網（館內基本 3%、指定品牌最高 7%）',
      rateLabel: '最高 7%',
      rateValue: 7,
    },
    超商量販: {
      merchants: 'momo 網購量販、生活用品補貨',
      rateLabel: '3% 無上限',
      rateValue: 3,
    },
  },
  'ext-fubon-costco': {
    超商量販: {
      merchants: '好市多賣場（2% 無上限）、好市多線上（3% 無上限）、好市多自有加油站（3%，月上限 $200，至 2026/12/31）',
      rateLabel: '最高 3%',
      rateValue: 3,
    },
    旅日韓: {
      merchants: '海外實體與外幣消費（含日韓）',
      rateLabel: '最高 5%',
      rateValue: 5,
    },
  },
  'ext-cathay-shopee': {
    網購: {
      merchants: '蝦皮購物（蝦幣回饋與免運券）',
      rateLabel: '最高 10%',
      rateValue: 10,
    },
  },
  'ext-mega-eswipe': {
    網購: {
      merchants: '國內外各大網購平台（蝦皮、momo、PChome、淘寶）',
      rateLabel: '最高 4%',
      rateValue: 4,
      conditionNote: '含新戶',
    },
    一般消費: {
      merchants: '國內不限通路一般消費基本回饋 0.5% 現金回饋無上限',
      rateLabel: '0.5% 無上限',
      rateValue: 0.5,
    },
  },
  'ext-sinopac-sport': {
    一般消費: {
      merchants: 'Apple Pay／Google Pay 感應支付最高 5%（$5,000 內 5%、$5,001–$10,000 4%，上限 350 豐點/月；實體直刷 1%）',
      rateLabel: '最高 5%',
      rateValue: 5,
      conditionNote: '需達運動門檻／限 Apple/Google Pay',
    },
    餐飲外送: {
      merchants: '支援 Apple Pay／Google Pay 之餐廳與外送（$5,000 內 5%、上限 350 豐點/月）',
      rateLabel: '最高 5%',
      rateValue: 5,
      conditionNote: '需達運動門檻',
    },
    超商量販: {
      merchants: '支援 Apple Pay／Google Pay 之超商量販、寶雅、藥妝（$5,000 內 5%、上限 350 豐點/月）',
      rateLabel: '最高 5%',
      rateValue: 5,
      conditionNote: '需達運動門檻',
    },
  },
  'ext-sinopac-jcb': {
    旅日韓: {
      merchants: '日本／韓國實體消費（特選通路最高 5%）',
      rateLabel: '最高 5%',
      rateValue: 5,
    },
    'JCB 搶登錄': {
      merchants: '每月 JCB 悠遊自動加值 10% 搶登錄',
      rateLabel: '10%',
      rateValue: 10,
    },
    網購: {
      merchants: '蝦皮、momo、PChome、淘寶、東森',
      rateLabel: '最高 4%',
      rateValue: 4,
    },
    餐飲外送: {
      merchants: 'Uber Eats、foodpanda、指定餐廳',
      rateLabel: '最高 4%',
      rateValue: 4,
    },
  },
  'ext-first-ileo': {
    'LINE Pay': {
      merchants: 'LINE Pay、街口支付（新戶最高 10%）',
      rateLabel: '最高 10%',
      rateValue: 10,
      conditionNote: '含新戶',
    },
    網購: {
      merchants: '蝦皮、momo、PChome、Yahoo、博客來',
      rateLabel: '最高 3%',
      rateValue: 3,
    },
    一般消費: {
      merchants: '國內不限通路一般消費基本回饋 0.5% 現金回饋無上限',
      rateLabel: '0.5% 無上限',
      rateValue: 0.5,
    },
  },
  'ext-hncb-sny': {
    網購: {
      merchants: '蝦皮、momo、PChome、Yahoo、酷澎、淘寶',
      rateLabel: '最高 5%',
      rateValue: 5,
    },
    'LINE Pay': {
      merchants: 'LINE Pay、街口支付、悠遊付、台灣 Pay',
      rateLabel: '最高 5%',
      rateValue: 5,
    },
  },
  'ext-dbs-eco': {
    一般消費: {
      merchants: '國內外不限通路一般消費（免切權益無腦刷）',
      rateLabel: '1.2% 無上限',
      rateValue: 1.2,
    },
    旅日韓: {
      merchants: '日本／韓國／新加坡／歐洲／美洲實體消費最高 5%',
      rateLabel: '最高 5%',
      rateValue: 5,
    },
  },
  'ext-rakuten-panda': {
    旅日韓: {
      merchants: '日本／韓國／泰國實體消費（最高 5%）',
      rateLabel: '最高 5%',
      rateValue: 5,
    },
    'JCB 搶登錄': {
      merchants: '每月 JCB 悠遊自動加值 10% 搶登錄',
      rateLabel: '10%',
      rateValue: 10,
    },
    'LINE Pay': {
      merchants: 'LINE Pay、街口支付指定加碼',
      rateLabel: '最高 3%',
      rateValue: 3,
    },
  },
  'ext-scsb-teresa': {
    餐飲外送: {
      merchants: '全台餐廳、飯店餐飲、外送平台（3.8% 現金回饋）',
      rateLabel: '3.8%',
      rateValue: 3.8,
    },
    'JCB 搶登錄': {
      merchants: '每月 1 日 JCB 悠遊自動加值 10% 搶登錄',
      rateLabel: '10%',
      rateValue: 10,
    },
  },
  'ext-ctbc-foodpanda': {
    餐飲外送: {
      merchants: 'foodpanda 單筆滿 $288 享 5%（未滿 2%；加碼上限 200 胖達幣/月，可刷 $5,000；至 2026/12/31）',
      rateLabel: '最高 5%',
      rateValue: 5,
      conditionNote: '滿 $288 · 上限 200 幣/月',
    },
  },
  'ext-sinopac-dawho': {
    餐飲外送: {
      merchants: 'Uber Eats、foodpanda、全台餐廳',
      rateLabel: '最高 7%',
      rateValue: 7,
    },
    訂閱: {
      merchants: 'Netflix、Spotify、Disney+、影城購票',
      rateLabel: '最高 7%',
      rateValue: 7,
    },
    電玩: {
      merchants: 'Steam、PlayStation、Nintendo、Xbox',
      rateLabel: '最高 7%',
      rateValue: 7,
    },
    旅日韓: {
      merchants: '海外實體消費、航空公司、訂房網、旅行社',
      rateLabel: '最高 8%',
      rateValue: 8,
    },
    一般消費: {
      merchants: '國內一般消費基本 1% 無上限＋大戶指定任務加碼 2.5%＝3.5%（加碼上限 $400/月，可刷 $16,000；大戶 Plus 加碼 4% 合計 5%，上限 $1,000/月；需 DAWHO 帳戶自扣＋電子帳單）',
      rateLabel: '最高 3.5%',
      rateValue: 3.5,
      conditionNote: '大戶 3.5%／Plus 5%',
    },
  },
  'ext-ubot-linepoint': {
    'LINE Pay': {
      merchants: 'LINE Pay 綁定消費、偶數日加碼',
      rateLabel: '最高 5%',
      rateValue: 5,
    },
    一般消費: {
      merchants: '國內一般消費基本 1% 無上限（需電子帳單＋綁 LINE Pay）；綁 LINE Pay 單筆滿 $100 加碼 1%（合計最高 2%，加碼上限 200 點/月）',
      rateLabel: '最高 2%',
      rateValue: 2,
      conditionNote: '基本 1%／LINE Pay 2%',
    },
    旅日韓: {
      merchants: '海外消費 2.3%–3% 無上限（含日韓）',
      rateLabel: '最高 3%',
      rateValue: 3,
    },
  },
  'ext-mega-bt21': {
    'LINE Pay': {
      merchants: 'LINE Pay、街口支付、台灣 Pay、Apple Pay',
      rateLabel: '最高 5%',
      rateValue: 5,
      conditionNote: '含新戶',
    },
    網購: {
      merchants: '蝦皮、momo、PChome、博客來等網購',
      rateLabel: '最高 3%',
      rateValue: 3,
    },
    訂閱: {
      merchants: 'Netflix、Spotify、Disney+、YouTube',
      rateLabel: '最高 3%',
      rateValue: 3,
    },
    旅日韓: {
      merchants: '海外消費、日韓實體消費',
      rateLabel: '最高 3%',
      rateValue: 3,
    },
  },
  'ext-hncb-inet': {
    網購: {
      merchants: '蝦皮、momo、PChome、Yahoo、淘寶、博客來',
      rateLabel: '最高 5%',
      rateValue: 5,
    },
    訂閱: {
      merchants: 'Netflix、Spotify、Disney+、YouTube',
      rateLabel: '最高 3.5%',
      rateValue: 3.5,
    },
    'JCB 搶登錄': {
      merchants: '每月 JCB 悠遊自動加值 10% 搶登錄',
      rateLabel: '10%',
      rateValue: 10,
    },
  },
  'ext-scb-linebank': {
    一般消費: {
      merchants: '國內 2% 無上限（不限通路無腦刷）',
      rateLabel: '2% 無上限',
      rateValue: 2,
    },
    旅日韓: {
      merchants: '海外 3% 無上限（含日韓實體與外幣）',
      rateLabel: '3% 無上限',
      rateValue: 3,
    },
    網購: {
      merchants: '不限網購平台皆享國內 2%／海外 3% 無上限',
      rateLabel: '2%–3% 無上限',
      rateValue: 3,
    },
  },
  'ext-tcbbank-mysense': {
    'LINE Pay': {
      merchants: 'LINE Pay、街口支付（最高 10%）',
      rateLabel: '最高 10%',
      rateValue: 10,
    },
    餐飲外送: {
      merchants: 'Uber Eats、foodpanda、星巴克',
      rateLabel: '最高 10%',
      rateValue: 10,
    },
    訂閱: {
      merchants: 'Netflix、Spotify、Disney+、YouTube',
      rateLabel: '最高 10%',
      rateValue: 10,
    },
  },
  'ext-next-jiangjiang': {
    一般消費: {
      merchants: '國內不限通路一般消費基本回饋 0.5%–1% N 點（無腦直刷基本回饋）',
      rateLabel: '最高 1%',
      rateValue: 1,
    },
    網購: {
      merchants: '蝦皮、momo、PChome、淘寶、酷澎',
      rateLabel: '最高 3.5%',
      rateValue: 3.5,
    },
    餐飲外送: {
      merchants: 'Uber Eats、foodpanda、餐廳外送',
      rateLabel: '最高 3.5%',
      rateValue: 3.5,
    },
    旅日韓: {
      merchants: '日本／韓國／海外實體消費最高 5%',
      rateLabel: '最高 5%',
      rateValue: 5,
    },
  },
  'ext-obank-debit': {
    'LINE Pay': {
      merchants: 'LINE Pay 綁定消費（新戶最高 10%）',
      rateLabel: '最高 10%',
      rateValue: 10,
      conditionNote: '含新戶',
    },
    網購: {
      merchants: '蝦皮、momo、PChome、淘寶等網購',
      rateLabel: '最高 5%',
      rateValue: 5,
      conditionNote: '含新戶',
    },
    餐飲外送: {
      merchants: 'Uber Eats、foodpanda、日常餐飲',
      rateLabel: '最高 5%',
      rateValue: 5,
      conditionNote: '含新戶',
    },
  },
  'ext-linebank-fastpoint': {
    'LINE Pay': {
      merchants: 'LINE Pay 綁定消費、快點吃午餐／週末加碼',
      rateLabel: '最高 4%',
      rateValue: 4,
    },
    超商量販: {
      merchants: '7-ELEVEN、全家指定時段加碼',
      rateLabel: '最高 4%',
      rateValue: 4,
    },
    餐飲外送: {
      merchants: 'Uber Eats、foodpanda、指定餐飲時段加碼',
      rateLabel: '最高 4%',
      rateValue: 4,
    },
  },
  'ext-skbank-huanyu': {
    'LINE Pay': {
      merchants: 'LINE Pay、街口支付、台灣 Pay、Apple Pay',
      rateLabel: '最高 3%',
      rateValue: 3,
    },
    網購: {
      merchants: '蝦皮、momo、PChome、Yahoo、淘寶、博客來',
      rateLabel: '最高 3%',
      rateValue: 3,
    },
    旅日韓: {
      merchants: '日本／韓國實體與海外消費（3%–3.5%）',
      rateLabel: '最高 3.5%',
      rateValue: 3.5,
    },
  },
  'ext-yuanta-diamond': {
    一般消費: {
      merchants: '國內不限通路一般消費 1.2% 現金回饋無上限',
      rateLabel: '1.2% 無上限',
      rateValue: 1.2,
    },
    旅日韓: {
      merchants: '日本／韓國及全球海外消費 2.2% 無上限',
      rateLabel: '2.2% 無上限',
      rateValue: 2.2,
    },
    超商量販: {
      merchants: '全聯、大全聯、萬家福、樂家康等日常消費',
      rateLabel: '1.2% 無上限',
      rateValue: 1.2,
    },
  },
  'ext-sunny-yaojing': {
    旅日韓: {
      merchants: '日本／韓國實體消費（JCB 專屬高回饋）',
      rateLabel: '最高 3.1%',
      rateValue: 3.1,
    },
    'JCB 搶登錄': {
      merchants: '每月 JCB 悠遊自動加值 10% 搶登錄',
      rateLabel: '10%',
      rateValue: 10,
    },
  },
  'ext-tcb-kanahei': {
    'LINE Pay': {
      merchants: 'LINE Pay、街口支付、台灣 Pay、悠遊付',
      rateLabel: '最高 11%',
      rateValue: 11,
    },
    網購: {
      merchants: '蝦皮、momo、PChome、博客來、Yahoo',
      rateLabel: '最高 3%',
      rateValue: 3,
    },
    'JCB 搶登錄': {
      merchants: '每月 JCB 悠遊自動加值 10% 搶登錄',
      rateLabel: '10%',
      rateValue: 10,
    },
  },
  'ext-land-jcb-easy': {
    'JCB 搶登錄': {
      merchants: '每月 1 日 JCB 悠遊自動加值 10% 搶登錄',
      rateLabel: '10%',
      rateValue: 10,
    },
    旅日韓: {
      merchants: '日本／韓國海外消費與 JCB 專屬優惠',
      rateLabel: '最高 2%',
      rateValue: 2,
    },
  },
  'ext-bot-green': {
    一般消費: {
      merchants: '國內不限通路一般消費基本回饋 1% 現金回饋無上限',
      rateLabel: '1% 無上限',
      rateValue: 1,
    },
    超商量販: {
      merchants: '全聯（限一卡通自動加值 $1,000）、里仁、聖德科斯、棉花田（舊戶上限 $300/月、新戶 $500/月）',
      rateLabel: '最高 5%',
      rateValue: 5,
      conditionNote: '需 3 任務／限自動加值',
    },
  },
  'ext-tbb-sustain': {
    一般消費: {
      merchants: '國內一般消費基本 0.5% 無上限；綁台灣 Pay 掃碼加碼 1.5% 合計最高 2%（加碼上限 $100/月；新戶 6 大行動支付最高 3.5% 上限 $300/月）',
      rateLabel: '最高 2%',
      rateValue: 2,
      conditionNote: '基本 0.5%／台灣 Pay 2%',
    },
    旅日韓: {
      merchants: '海外消費最高 3.5%（含日韓）',
      rateLabel: '最高 3.5%',
      rateValue: 3.5,
    },
  },
  'ext-bok-lohas': {
    'JCB 搶登錄': {
      merchants: '每月 1 日 JCB 悠遊自動加值 10% 搶登錄',
      rateLabel: '10%',
      rateValue: 10,
    },
  },
  'ext-entie-easycard': {
    'JCB 搶登錄': {
      merchants: '每月 1 日 JCB 悠遊自動加值 10% 搶登錄',
      rateLabel: '10%',
      rateValue: 10,
    },
  },
  'ext-cota-visa-sig': {
    一般消費: {
      merchants: '國內不限通路一般消費基本現金回饋 1.2% 無上限',
      rateLabel: '1.2% 無上限',
      rateValue: 1.2,
    },
  },
  'ext-ctbc-cpc': {
    一般消費: {
      merchants: '非中油一般消費基本回饋約 0.8%–1%（中油 Pay 6.8% 僅限中油加油站）',
      rateLabel: '最高 1%',
      rateValue: 1,
    },
  },
  'ext-cathay-formosa': {
    一般消費: {
      merchants: '非台塑加油站一般消費基本回饋 0.5%（降價優惠僅限台塑油品站）',
      rateLabel: '0.5%',
      rateValue: 0.5,
    },
  },
  'ext-ubot-npc': {
    一般消費: {
      merchants: '非全國加油站一般消費基本回饋 0.5%（降價優惠僅限全國加油站）',
      rateLabel: '0.5%',
      rateValue: 0.5,
    },
  },
  'ext-kgi-eslite': {
    一般消費: {
      merchants: '國內一般消費基本 0.3%＋凱基帳戶自扣 +2%＝最高 2.3%（自扣加碼每期上限 400 點，可刷 $20,000）',
      rateLabel: '最高 2.3%',
      rateValue: 2.3,
      conditionNote: '需凱基帳戶自扣',
    },
  },
  'ext-taishin-tk3c': {
    一般消費: {
      merchants: '燦坤店外國內一般消費基本回饋 0.3%（燦坤店內週末 2%／平日 1% 無上限）',
      rateLabel: '0.3%',
      rateValue: 0.3,
    },
  },
  'ext-ubot-mcard': {
    旅日韓: {
      merchants: '華航／長榮／星宇等航空官網、旅行社、訂房網（加碼上限 $300/月，可刷 $5,000）',
      rateLabel: '最高 6%',
      rateValue: 6,
    },
  },
  'ext-sinopac-dual': {
    旅日韓: {
      merchants: '國內外航空官網、旅行社、訂房網（精選加碼上限 $800/月，可刷約 $20,000）',
      rateLabel: '最高 6%',
      rateValue: 6,
    },
  },
  'ext-ctbc-chinaair': {
    旅日韓: {
      merchants: '華航官網專區 86–95折起＋2倍哩程（鼎尊 $9/哩、璀璨 $10/哩、商務御璽 $15/哩）',
      rateLabel: '最優 $9/哩',
      rateValue: 6.5,
      conditionNote: '哩程卡／官網折扣',
    },
  },
  'ext-cathay-eva': {
    旅日韓: {
      merchants: '長榮官網購票與海外消費最優 $10/哩（極致無限卡，年度加碼上限 15 萬哩）',
      rateLabel: '最優 $10/哩',
      rateValue: 6,
      conditionNote: '哩程卡',
    },
  },
  'ext-esun-starlux': {
    旅日韓: {
      merchants: '星宇官網購票最優 $10/哩、生日當月最優 $5/哩（世界卡以上）',
      rateLabel: '最優 $5/哩',
      rateValue: 6.5,
      conditionNote: '哩程卡／生日加倍',
    },
  },
  'epay-pxpayplus': {
    電子支付: {
      merchants: '全支付（需配國泰世華／元大／第一／將來／華泰銀行帳戶扣款）',
      rateLabel: '最高 4.5%',
      rateValue: 4.5,
      conditionNote: '需配合作銀行',
    },
    超商量販: {
      merchants: '全聯、特約通路（需配國泰世華／元大／第一／將來銀行帳戶扣款）',
      rateLabel: '最高 4.5%',
      rateValue: 4.5,
      conditionNote: '需配合作銀行',
    },
    旅日韓: {
      merchants: '日本 PayPay 掃碼（需配指定合作銀行帳戶扣款，免 1.5% 手續費）',
      rateLabel: '最高 4.5%',
      rateValue: 4.5,
      conditionNote: '需配合作銀行',
    },
  },
  'epay-jkopay': {
    電子支付: {
      merchants: '街口支付（需配台新街口聯名卡或台新／王道／合庫銀行帳戶）',
      rateLabel: '最高 6%',
      rateValue: 6,
      conditionNote: '需配台新／合作銀行',
    },
    超商量販: {
      merchants: '7-ELEVEN、全家、全聯（需配台新街口聯名卡或合作銀行帳戶）',
      rateLabel: '最高 3%',
      rateValue: 3,
      conditionNote: '需配合作銀行',
    },
    餐飲外送: {
      merchants: '指定餐飲、手搖飲、夜市（需配台新街口聯名卡或合作帳戶）',
      rateLabel: '最高 6%',
      rateValue: 6,
      conditionNote: '需配台新／合作銀行',
    },
    旅日韓: {
      merchants: '日本 PayPay 掃碼（需配街口帳戶／合作銀行扣款）',
      rateLabel: '最高 5%',
      rateValue: 5,
      conditionNote: '需配合作銀行',
    },
  },
  'epay-easywallet': {
    電子支付: {
      merchants: '悠遊付（需配遠銀／凱基／玉山／彰銀帳戶或綁 Unicard／魔 BUY）',
      rateLabel: '最高 5%',
      rateValue: 5,
      conditionNote: '需配合作銀行',
    },
    超商量販: {
      merchants: '超商、超市、百貨（需配悠遊付帳戶或指定合作銀行卡）',
      rateLabel: '最高 5%',
      rateValue: 5,
      conditionNote: '需配合作銀行',
    },
    餐飲外送: {
      merchants: '指定餐飲、手搖飲、商圈（週五會員日疊加合作銀行回饋）',
      rateLabel: '最高 5%',
      rateValue: 5,
      conditionNote: '需配合作銀行',
    },
  },
  'epay-icashpay': {
    電子支付: {
      merchants: 'icash Pay（需配中信 uniopen 卡 11%，或元大／第一／華南／兆豐指定活動）',
      rateLabel: '最高 11%',
      rateValue: 11,
      conditionNote: '需配中信／指定銀行',
    },
    超商量販: {
      merchants: '7-ELEVEN、萬家福、樂家康、康是美（需配中信 uniopen 或指定銀行）',
      rateLabel: '最高 11%',
      rateValue: 11,
      conditionNote: '需配中信／指定銀行',
    },
    餐飲外送: {
      merchants: '星巴克、Mister Donut、21Plus（需配中信 uniopen 或指定銀行）',
      rateLabel: '最高 11%',
      rateValue: 11,
      conditionNote: '需配中信／指定銀行',
    },
  },
  'epay-taiwanpay': {
    電子支付: {
      merchants: '台灣 Pay／TWQR（需配第一／華南／彰銀／合庫／兆豐／臺銀／土銀／臺企銀帳戶或卡）',
      rateLabel: '最高 5%',
      rateValue: 5,
      conditionNote: '需配公股／合作銀行',
    },
    超商量販: {
      merchants: '四大超商、全聯、量販（需配公股銀行台灣 Pay 金融卡／帳戶）',
      rateLabel: '最高 2%',
      rateValue: 2,
      conditionNote: '需配公股銀行',
    },
    餐飲外送: {
      merchants: 'TWQR 餐飲、夜市、商圈（需配合作銀行帳戶或金融卡）',
      rateLabel: '最高 5%',
      rateValue: 5,
      conditionNote: '需配公股／合作銀行',
    },
  },
  'epay-pluspay': {
    電子支付: {
      merchants: '全盈+PAY（需配玉山 Unicard／玉山數位帳戶或台新／元大合作銀行）',
      rateLabel: '最高 4.5%',
      rateValue: 4.5,
      conditionNote: '需配玉山／合作銀行',
    },
    超商量販: {
      merchants: '全家便利商店、指定量販（需配玉山 Unicard 或玉山／元大帳戶）',
      rateLabel: '最高 4.5%',
      rateValue: 4.5,
      conditionNote: '需配玉山／合作銀行',
    },
  },
  'epay-ipassmoney': {
    電子支付: {
      merchants: 'iPASS MONEY（需配聯邦 New New Bank／LINE Bank／玉山／王道銀行帳戶）',
      rateLabel: '最高 4.5%',
      rateValue: 4.5,
      conditionNote: '需配聯邦／合作銀行',
    },
    超商量販: {
      merchants: 'TWQR 超商、商圈與繳費（需配聯邦／LINE Bank／玉山合作帳戶）',
      rateLabel: '最高 3.5%',
      rateValue: 3.5,
      conditionNote: '需配合作銀行',
    },
    旅日韓: {
      merchants: '日本 PayPay 跨境掃碼（需配聯邦／LINE Bank 等合作銀行帳戶）',
      rateLabel: '最高 4.5%',
      rateValue: 4.5,
      conditionNote: '需配合作銀行',
    },
  },
};

export function getScenarioDetail(
  card: {
    id: string;
    scenarioMerchants?: Record<string, string>;
    scenarioDetails?: Record<string, ScenarioDetailEntry>;
  },
  scenario: string
): ScenarioDetailEntry | undefined {
  const base = CARD_SCENARIO_DETAILS[card.id]?.[scenario];
  const override = card.scenarioDetails?.[scenario];
  const merchantOverride = card.scenarioMerchants?.[scenario];

  if (!base && !override && !merchantOverride) return undefined;
  return {
    merchants: override?.merchants ?? merchantOverride ?? base?.merchants ?? '',
    rateLabel: override?.rateLabel ?? base?.rateLabel ?? '',
    rateValue: override?.rateValue ?? base?.rateValue ?? 0,
    conditionNote: override?.conditionNote ?? base?.conditionNote,
  };
}

export function getMatchedMerchantsSummary(
  card: {
    id: string;
    scenarioMerchants?: Record<string, string>;
    scenarioDetails?: Record<string, ScenarioDetailEntry>;
  },
  matchedScenarios: string[]
): string {
  const entries = matchedScenarios
    .map((sc) => ({
      sc,
      merchants: getScenarioDetail(card, sc)?.merchants?.trim(),
    }))
    .filter((e): e is { sc: string; merchants: string } => Boolean(e.merchants));

  if (entries.length === 0) {
    return `符合：${matchedScenarios.join('、')}`;
  }
  if (entries.length === 1) {
    return entries[0].merchants;
  }
  return entries.map((e) => `${e.sc}：${e.merchants}`).join(' ｜ ');
}

export function computeMatchedScenarioRate(
  card: {
    id: string;
    rewardHeadline: string;
    rewardConditionNote?: string;
    scenarioMerchants?: Record<string, string>;
    scenarioDetails?: Record<string, ScenarioDetailEntry>;
  },
  matchedScenarios: string[],
  fallbackPercent: number
): {
  avgRateValue: number;
  maxRateValue: number;
  rateLabel: string;
  conditionNote?: string;
} {
  const details = matchedScenarios
    .map((sc) => getScenarioDetail(card, sc))
    .filter((d): d is ScenarioDetailEntry => Boolean(d && d.rateLabel));

  if (details.length === 0) {
    return {
      avgRateValue: fallbackPercent,
      maxRateValue: fallbackPercent,
      rateLabel: card.rewardHeadline,
      conditionNote: card.rewardConditionNote,
    };
  }

  const total = details.reduce((sum, d) => sum + d.rateValue, 0);
  const avgRateValue = total / details.length;
  const best = details.reduce((top, cur) =>
    cur.rateValue > top.rateValue ? cur : top
  );

  const conditionNote =
    details.length === 1
      ? details[0].conditionNote
      : best.conditionNote ?? details.find((d) => d.conditionNote)?.conditionNote;

  return {
    avgRateValue,
    maxRateValue: best.rateValue,
    rateLabel: details.length === 1 ? details[0].rateLabel : best.rateLabel,
    conditionNote,
  };
}

export interface RewardLookupResultItem {
  card: {
    id: string;
    rank: number;
    bankName: string;
    cardName: string;
    network: 'VISA' | 'JCB' | 'Mastercard' | 'AMEX';
    theme: 'ocean' | 'midnight' | 'emerald' | 'crimson' | 'gold' | 'violet' | 'titanium';
    rewardHeadline: string;
    rewardConditionNote?: string;
    scenarios: string[];
    highlights: string[];
    editorReview?: {
      verdict: string;
      prosTips: string[];
      pitfalls: string[];
    };
    officialApplyUrl: string;
    referralUrl?: string;
    referralCode?: string;
    referralBenefitNote?: string;
    referralExpiresAt?: string;
  };
  matchedScenario: string;
  merchants: string;
  rateLabel: string;
  rateValue: number;
  conditionNote?: string;
  tip: string;
  owned: boolean;
}

const MERCHANT_QUERY_ALIASES: Record<string, string[]> = {
  '7-11': ['7-eleven', '7-11', '統一超商'],
  '711': ['7-eleven', '7-11'],
  小七: ['7-eleven'],
  全家: ['全家'],
  全聯: ['全聯', '大全聯'],
  大全聯: ['大全聯', '全聯'],
  大潤發: ['大全聯', '全聯'],
  萬家福: ['萬家福', '樂家康'],
  樂家康: ['樂家康', '萬家福'],
  家樂福: ['萬家福', '樂家康'],
  好市多: ['好市多', 'costco'],
  costco: ['好市多', 'costco'],
  蝦皮: ['蝦皮'],
  momo: ['momo'],
  pchome: ['pchome'],
  酷澎: ['酷澎'],
  博客來: ['博客來'],
  淘寶: ['淘寶'],
  星巴克: ['星巴克'],
  ubereats: ['uber eats'],
  'uber eats': ['uber eats'],
  熊貓: ['foodpanda'],
  foodpanda: ['foodpanda'],
  linepay: ['line pay', '電子支付'],
  'line pay': ['line pay', '電子支付'],
  電子支付: ['電子支付', 'line pay', '全支付', '街口', '悠遊付', 'icash pay', '台灣 pay', '全盈', 'ipass'],
  行動支付: ['電子支付', 'line pay', '全支付', '街口', '悠遊付', 'icash pay', '台灣 pay', 'apple pay'],
  街口: ['街口', 'jkopay'],
  街口支付: ['街口', 'jkopay'],
  全支付: ['全支付', 'px pay'],
  悠遊付: ['悠遊付'],
  icashpay: ['icash pay'],
  'icash pay': ['icash pay'],
  台灣pay: ['台灣 pay', 'twqr'],
  '台灣 pay': ['台灣 pay', 'twqr'],
  twqr: ['台灣 pay', 'twqr', 'ipass'],
  全盈: ['全盈+pay', '全盈'],
  '全盈+pay': ['全盈+pay', '全盈'],
  ipass: ['ipass money', '一卡通'],
  'ipass money': ['ipass money', '一卡通'],
  'apple pay': ['apple pay'],
  'google pay': ['google pay'],
  玉山wallet: ['玉山 wallet'],
  steam: ['steam'],
  ps5: ['playstation', 'psn'],
  psn: ['playstation', 'psn'],
  switch: ['nintendo', 'switch'],
  任天堂: ['nintendo', 'switch'],
  netflix: ['netflix'],
  disney: ['disney+'],
  spotify: ['spotify'],
  nintendo: ['nintendo', 'switch', '電玩'],
  eshop: ['nintendo', '電玩'],
  playstation: ['playstation', 'psn', '電玩'],
  xbox: ['xbox', '電玩'],
  'app store': ['app store', '電玩'],
  'google play': ['google play', '電玩'],
  youtube: ['youtube'],
  寵物: ['寵物', '魚中魚', '毛孩', '動物醫院'],
  日本: ['日本', '日韓', '旅日韓'],
  韓國: ['韓國', '日韓', '旅日韓'],
  海外: ['海外', '日韓', '旅日韓'],
  出國: ['海外', '日韓', '旅日韓'],
};

interface FamousRestaurantDef {
  name: string;
  keywords: string[];
  categoryLabel: string;
  /** 是否列入國泰 CUBE 卡 2026 Q4 慶生月 10% 指定名單 */
  cubeBirthday10?: boolean;
  /** 是否為統一集團餐飲（適用中信 uniopen / icash Pay 最高 11%） */
  uniGroup?: boolean;
  /** 額外特定高回饋卡片覆寫 */
  specialCardOverrides?: Record<
    string,
    {
      rateLabel: string;
      rateValue: number;
      merchants: string;
      conditionNote?: string;
    }
  >;
}

const FAMOUS_RESTAURANTS: FamousRestaurantDef[] = [
  // CUBE 慶生月 10% 口碑燒肉／火鍋／中式／人氣餐廳／甜點咖啡／KTV
  { name: '屋馬燒肉', keywords: ['屋馬', '屋馬燒肉'], categoryLabel: '燒肉名店', cubeBirthday10: true },
  { name: '茶六燒肉堂', keywords: ['茶六', '茶六燒肉'], categoryLabel: '燒肉名店', cubeBirthday10: true },
  { name: '老井極上燒肉', keywords: ['老井', '老井燒肉'], categoryLabel: '燒肉名店', cubeBirthday10: true },
  { name: '大腕燒肉', keywords: ['大腕', '大腕燒肉'], categoryLabel: '燒肉名店', cubeBirthday10: true },
  { name: '鼎王麻辣鍋', keywords: ['鼎王', '鼎王麻辣鍋'], categoryLabel: '火鍋名店', cubeBirthday10: true },
  { name: '無老鍋', keywords: ['無老鍋'], categoryLabel: '火鍋名店', cubeBirthday10: true },
  { name: '老四川巴蜀麻辣燙', keywords: ['老四川'], categoryLabel: '火鍋名店', cubeBirthday10: true },
  { name: '詹記麻辣火鍋', keywords: ['詹記', '詹記麻辣'], categoryLabel: '火鍋名店', cubeBirthday10: true },
  { name: '輕井澤鍋物', keywords: ['輕井澤'], categoryLabel: '火鍋名店', cubeBirthday10: true },
  { name: '湯棧', keywords: ['湯棧'], categoryLabel: '火鍋名店', cubeBirthday10: true },
  { name: '台灣壽司郎', keywords: ['壽司郎', '台灣壽司郎', 'sushiro'], categoryLabel: '日式壽司', cubeBirthday10: true },
  { name: '新東南海鮮餐廳', keywords: ['新東南', '新東南海鮮'], categoryLabel: '中式海鮮', cubeBirthday10: true },
  { name: '龍都酒樓', keywords: ['龍都', '龍都酒樓'], categoryLabel: '粵菜烤鴨', cubeBirthday10: true },
  { name: '吉品海鮮餐廳', keywords: ['吉品', '吉品海鮮'], categoryLabel: '粵菜海鮮', cubeBirthday10: true },
  { name: '老新台菜', keywords: ['老新台菜'], categoryLabel: '台菜名店', cubeBirthday10: true },
  { name: '興波咖啡', keywords: ['興波', '興波咖啡', 'simple kaffa'], categoryLabel: '精品咖啡', cubeBirthday10: true },
  { name: '法朋烘焙甜點坊', keywords: ['法朋'], categoryLabel: '人氣甜點', cubeBirthday10: true },
  { name: '法國的秘密甜點', keywords: ['法國的秘密甜點'], categoryLabel: '人氣甜點', cubeBirthday10: true },
  { name: 'Miss V Bakery', keywords: ['miss v'], categoryLabel: '人氣甜點', cubeBirthday10: true },
  { name: 'Pastaio', keywords: ['pastaio'], categoryLabel: '義式餐廳', cubeBirthday10: true },
  { name: 'JAI 宅', keywords: ['jai宅', 'jai 宅'], categoryLabel: '人氣餐廳', cubeBirthday10: true },
  { name: '錢櫃 KTV', keywords: ['錢櫃'], categoryLabel: 'KTV 歡唱', cubeBirthday10: true },
  { name: '好樂迪 KTV', keywords: ['好樂迪'], categoryLabel: 'KTV 歡唱', cubeBirthday10: true },
  { name: '星聚點 KTV', keywords: ['星聚點'], categoryLabel: 'KTV 歡唱', cubeBirthday10: true },
  { name: '享溫馨 KTV', keywords: ['享溫馨'], categoryLabel: 'KTV 歡唱', cubeBirthday10: true },

  // 王品集團
  { name: '王品集團（王品牛排／西堤／陶板屋／夏慕尼）', keywords: ['王品', '西堤', '陶板屋', '夏慕尼', '原燒', '青花驕', '和牛涮', '石二鍋', '肉次方', '聚日式鍋物', '享鴨', '尬鍋'], categoryLabel: '王品集團餐廳' },
  // 饗賓集團
  { name: '饗賓集團（饗食天堂／饗饗／旭集／開飯／饗泰多）', keywords: ['饗賓', '饗食天堂', '饗饗', '旭集', '開飯', '開飯川食堂', '饗泰多', '果然匯', '真珠'], categoryLabel: '饗賓集團餐廳' },
  // 瓦城集團
  { name: '瓦城集團（瓦城／非常泰／時時香／1010湘）', keywords: ['瓦城', '非常泰', '時時香', '1010湘', '大心'], categoryLabel: '瓦城集團餐廳' },
  // 知名連鎖餐廳／火鍋／燒肉／日式／Buffet
  { name: '鼎泰豐', keywords: ['鼎泰豐'], categoryLabel: '人氣名店' },
  { name: '海底撈火鍋', keywords: ['海底撈'], categoryLabel: '火鍋名店' },
  { name: '乾杯／老乾杯', keywords: ['乾杯', '老乾杯'], categoryLabel: '燒肉名店' },
  { name: '碳佐麻里', keywords: ['碳佐麻里'], categoryLabel: '燒肉名店' },
  { name: '築間幸福鍋物', keywords: ['築間'], categoryLabel: '火鍋連鎖' },
  { name: '馬辣／新馬辣麻辣鍋', keywords: ['馬辣', '新馬辣'], categoryLabel: '吃到飽火鍋' },
  { name: '藏壽司', keywords: ['藏壽司', 'kura'], categoryLabel: '日式壽司' },
  { name: '爭鮮迴轉壽司', keywords: ['爭鮮'], categoryLabel: '日式壽司' },
  { name: '漢來海港自助餐廳', keywords: ['漢來海港', '島語'], categoryLabel: '吃到飽 Buffet' },
  { name: '欣葉日本料理／欣葉台菜', keywords: ['欣葉'], categoryLabel: '台菜／Buffet' },
  { name: '一蘭拉麵', keywords: ['一蘭'], categoryLabel: '人氣拉麵' },
  { name: '大戶屋', keywords: ['大戶屋'], categoryLabel: '日式定食' },
  { name: '勝博殿', keywords: ['勝博殿'], categoryLabel: '日式豬排' },
  { name: '涓豆腐', keywords: ['涓豆腐'], categoryLabel: '韓式料理' },
  { name: '金色三麥', keywords: ['金色三麥'], categoryLabel: '美式餐酒' },
  { name: '古拉爵', keywords: ['古拉爵'], categoryLabel: '義式餐廳' },
  { name: '莫凡彼餐廳', keywords: ['莫凡彼'], categoryLabel: '義式餐廳' },
  { name: '茹絲葵牛排', keywords: ['茹絲葵'], categoryLabel: '頂級牛排' },
  { name: '薩莉亞', keywords: ['薩莉亞'], categoryLabel: '平價義式' },
  { name: '八方雲集', keywords: ['八方雲集', '八方'], categoryLabel: '連鎖餐飲' },

  // 速食／咖啡／統一集團餐飲
  {
    name: '麥當勞',
    keywords: ['麥當勞', 'mcdonald'],
    categoryLabel: '連鎖速食',
    specialCardOverrides: {
      'ext-dbs-aov': {
        rateLabel: '最高 10%',
        rateValue: 10,
        merchants: '麥當勞門市／歡樂送直刷最高 10%（月上限 500 點）',
      },
    },
  },
  { name: '肯德基', keywords: ['肯德基', 'kfc'], categoryLabel: '連鎖速食' },
  { name: '摩斯漢堡', keywords: ['摩斯', '摩斯漢堡', 'mos'], categoryLabel: '連鎖速食' },
  { name: '必勝客', keywords: ['必勝客', 'pizza hut'], categoryLabel: '連鎖速食' },
  { name: '漢堡王', keywords: ['漢堡王', 'burger king'], categoryLabel: '連鎖速食' },
  {
    name: '星巴克',
    keywords: ['星巴克', 'starbucks'],
    categoryLabel: '連鎖咖啡',
    uniGroup: true,
    specialCardOverrides: {
      'ext-tcbbank-mysense': {
        rateLabel: '最高 10%',
        rateValue: 10,
        merchants: '星巴克指定消費最高 10%（需當期一般消費滿額）',
      },
      'rec-esun-ecard-pet': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: '星巴克、咖啡廳指定消費最高 5%',
      },
    },
  },
  {
    name: '路易莎咖啡',
    keywords: ['路易莎', 'louisa'],
    categoryLabel: '連鎖咖啡',
    specialCardOverrides: {
      'rec-esun-ecard-pet': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: '路易莎、全台咖啡廳指定消費最高 5%',
      },
    },
  },
  { name: '85度C', keywords: ['85度c', '85度'], categoryLabel: '連鎖咖啡' },
  { name: 'cama café', keywords: ['cama'], categoryLabel: '連鎖咖啡' },
  { name: 'Mister Donut', keywords: ['mister donut', '甜甜圈'], categoryLabel: '統一集團甜點', uniGroup: true },
  { name: 'COLD STONE 酷聖石', keywords: ['cold stone', '酷聖石'], categoryLabel: '統一集團冰品', uniGroup: true },
  { name: '21Plus／21風味館', keywords: ['21plus', '21風味館'], categoryLabel: '統一集團餐飲', uniGroup: true },
  { name: '錢都日式涮涮鍋', keywords: ['錢都', '錢都涮涮鍋'], categoryLabel: '連鎖火鍋' },
  { name: '輕井澤鍋物', keywords: ['輕井澤'], categoryLabel: '連鎖火鍋' },
  { name: '肉多多火鍋', keywords: ['肉多多'], categoryLabel: '連鎖火鍋' },
  { name: '聚日式鍋物', keywords: ['聚日式鍋物', '聚火鍋'], categoryLabel: '連鎖火鍋' },
  { name: '青花驕麻辣鍋', keywords: ['青花驕'], categoryLabel: '連鎖火鍋' },
  { name: '小蒙牛頂級麻辣養生鍋', keywords: ['小蒙牛'], categoryLabel: '連鎖火鍋' },
  { name: '馬辣／新馬辣麻辣鍋', keywords: ['馬辣', '新馬辣', '問鼎'], categoryLabel: '連鎖火鍋' },
  { name: '辛殿麻辣鍋', keywords: ['辛殿'], categoryLabel: '連鎖火鍋' },
  { name: '這一鍋／這一小鍋', keywords: ['這一鍋', '這一小鍋'], categoryLabel: '連鎖火鍋' },
  { name: '老四川／鼎王／無老鍋', keywords: ['老四川', '鼎王', '無老鍋', '詹記'], categoryLabel: '連鎖火鍋' },
  { name: '連鎖火鍋／涮涮鍋', keywords: ['火鍋', '涮涮鍋', '鍋物', '麻辣鍋', '壽喜燒'], categoryLabel: '連鎖火鍋' },
  { name: '頂呱呱', keywords: ['頂呱呱', 'tkk'], categoryLabel: '連鎖炸雞速食' },
  { name: '拿坡里披薩／炸雞', keywords: ['拿坡里'], categoryLabel: '連鎖炸雞速食' },
  { name: '胖老爹美式炸雞', keywords: ['胖老爹'], categoryLabel: '連鎖炸雞速食' },
  { name: '丹丹漢堡', keywords: ['丹丹漢堡', '丹丹'], categoryLabel: '連鎖速食' },
  { name: '繼光香香雞', keywords: ['繼光香香雞', '香香雞'], categoryLabel: '連鎖炸雞' },
  { name: '達美樂披薩', keywords: ['達美樂', 'domino'], categoryLabel: '連鎖披薩速食' },
  { name: 'Subway 潛艇堡', keywords: ['subway', '潛艇堡'], categoryLabel: '連鎖輕食' },
  { name: '八方雲集', keywords: ['八方雲集'], categoryLabel: '連鎖餐飲' },
  { name: '三商巧福', keywords: ['三商巧福'], categoryLabel: '連鎖餐飲' },
  { name: '吉野家', keywords: ['吉野家'], categoryLabel: '日式連鎖餐飲' },
  { name: 'すき家 Sukiya', keywords: ['sukiya', 'すき家', '食其家'], categoryLabel: '日式連鎖餐飲' },
  { name: '松屋', keywords: ['松屋'], categoryLabel: '日式連鎖餐飲' },
  { name: '丸龜製麵', keywords: ['丸龜', '丸龜製麵'], categoryLabel: '日式連鎖餐飲' },
  { name: '爭鮮迴轉壽司', keywords: ['爭鮮', '點爭鮮', '爭鮮plus'], categoryLabel: '連鎖壽司' },
  { name: '春水堂', keywords: ['春水堂'], categoryLabel: '連鎖茶館餐飲' },
  { name: '添好運', keywords: ['添好運'], categoryLabel: '港式飲茶' },
  { name: '瓦城泰國料理', keywords: ['瓦城', '非常泰', '大心', '1010湘'], categoryLabel: '瓦城集團餐飲' },
  { name: '連鎖炸雞／速食', keywords: ['炸雞', '速食', '披薩', '漢堡', '早午餐'], categoryLabel: '連鎖炸雞速食' },
];

// Cards & e-payments that broadly earn dining rewards at Taiwan restaurants (excluding platform-locked cards like foodpanda-only)
const UNIVERSAL_RESTAURANT_CARD_IDS = new Set([
  'ext-sinopac-dawho',
  'ext-sinopac-sport',
  'rec-hsbc-liveplus',
  'rec-esun-unicard',
  'rec-taishin-richart',
  'ext-scsb-teresa',
  'rec-cathay-cube',
  'ext-sinopac-jcb',
  'ext-next-jiangjiang',
  'epay-jkopay',
  'epay-easywallet',
  'epay-taiwanpay',
]);

interface GasStationBrandDef {
  id: 'cpc' | 'formosa' | 'npc' | 'smile' | 'costco_gas' | 'all_gas';
  label: string;
  keywords: string[];
  cards: Record<
    string,
    {
      rateLabel: string;
      rateValue: number;
      merchants: string;
      conditionNote?: string;
    }
  >;
}

const GAS_STATION_BRANDS: GasStationBrandDef[] = [
  {
    id: 'costco_gas',
    label: '好市多加油站',
    keywords: ['好市多加油', 'costco加油', 'costco 加油'],
    cards: {
      'ext-fubon-costco': {
        rateLabel: '3% 好多金',
        rateValue: 3,
        merchants: '僅限好市多自有加油站 3%（每月上限 NT$200，約可刷 $6,666；至 2026/12/31）',
        conditionNote: '限好市多加油站',
      },
    },
  },
  {
    id: 'cpc',
    label: '台灣中油',
    keywords: ['中油', '中油pay', '中油 pay', 'cpc'],
    cards: {
      'ext-ctbc-cpc': {
        rateLabel: '最高 6.8%',
        rateValue: 6.8,
        merchants: '中油 Pay 綁定線上儲值＋週一滿 $3,000 最高 6.8%（直刷約 0.8%–1%；至 2026/12/31）',
        conditionNote: '需中油 Pay 儲值',
      },
      'ext-sinopac-sport': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: '中油直營站 Apple Pay／Google Pay 最高 5%（$5,000 內 5%、上限 350 豐點/月；至 2026/12/31）',
        conditionNote: '需達運動門檻',
      },
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: '中油直營站（百大特店 UP 選最高 4.5%，月上限 5,000 點；至 2026/12/31）',
      },
      'rec-taishin-richart': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '中油直營站切「天天刷」最高 3.3%（至 2026/12/31）',
      },
      'rec-cathay-cube': {
        rateLabel: '2% 無上限',
        rateValue: 2,
        merchants: '中油直營站切「集精選」2% 小樹點無上限（至 2026/12/31）',
      },
      'epay-taiwanpay': {
        rateLabel: '2%',
        rateValue: 2,
        merchants: '中油直營站支援台灣 Pay 金融卡／帳戶掃碼常態 2%（需配公股銀行）',
        conditionNote: '需配公股銀行',
      },
    },
  },
  {
    id: 'formosa',
    label: '台塑／台亞／福懋加油',
    keywords: ['台塑', '台亞', '福懋', '西歐'],
    cards: {
      'ext-cathay-formosa': {
        rateLabel: '最高約 6%',
        rateValue: 6,
        merchants: '台亞／福懋／西歐自助天天降 $1.2/L、週三滿 25L 現折 $25＋加油金（以 95 無鉛油價約 $30/L 換算約 4%–6%；至 2026/12/31）',
        conditionNote: '限台塑油品站',
      },
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: '台亞／指定加油站（百大特店 UP 選最高 4.5%，月上限 5,000 點；至 2026/12/31）',
      },
      'rec-taishin-richart': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '台亞／指定加油站切「天天刷」最高 3.3%（至 2026/12/31）',
      },
      'rec-cathay-cube': {
        rateLabel: '2% 無上限',
        rateValue: 2,
        merchants: '指定加油站切「集精選」2% 小樹點無上限（至 2026/12/31）',
      },
    },
  },
  {
    id: 'npc',
    label: '全國加油站',
    keywords: ['全國加油', '全國', 'npc'],
    cards: {
      'ext-ubot-npc': {
        rateLabel: '最高約 6%',
        rateValue: 6,
        merchants: '全國加油站自助天天降 $1.3/L、週二最高降 $1.8/L（單筆限 100L 內；至 2026/12/31）',
        conditionNote: '限全國加油站',
      },
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: '全國／指定加油站（百大特店 UP 選最高 4.5%，月上限 5,000 點；至 2026/12/31）',
      },
      'rec-taishin-richart': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '全國／指定加油站切「天天刷」最高 3.3%（至 2026/12/31）',
      },
    },
  },
  {
    id: 'smile',
    label: '統一速邁樂加油站',
    keywords: ['速邁樂', '統一加油', 'smile'],
    cards: {
      'rec-ctbc-uniopen': {
        rateLabel: '最高 11%',
        rateValue: 11,
        merchants: '速邁樂加油站綁 icash Pay 跨品牌最高 11% OPENPOINT（至 2026/12/31）',
      },
      'epay-icashpay': {
        rateLabel: '最高 11%',
        rateValue: 11,
        merchants: '速邁樂週二／週六會員日配中信 uniopen 或指定銀行最高 11%（至 2026/12/31）',
        conditionNote: '需配中信／指定銀行',
      },
      'ext-cathay-formosa': {
        rateLabel: '最高約 5%',
        rateValue: 5,
        merchants: '速邁樂（台塑油品）享國泰台塑聯名卡降價與加油金折抵（至 2026/12/31）',
      },
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: '速邁樂指定加油（百大特店 UP 選最高 4.5%；至 2026/12/31）',
      },
    },
  },
  {
    id: 'all_gas',
    label: '各大加油站',
    keywords: ['加油站', '加油'],
    cards: {
      'rec-ctbc-uniopen': {
        rateLabel: '最高 11%',
        rateValue: 11,
        merchants: '限統一速邁樂加油站（綁 icash Pay 最高 11%；至 2026/12/31）',
        conditionNote: '限速邁樂',
      },
      'epay-icashpay': {
        rateLabel: '最高 11%',
        rateValue: 11,
        merchants: '限統一速邁樂（需配中信 uniopen 或指定銀行；至 2026/12/31）',
        conditionNote: '限速邁樂／指定銀行',
      },
      'ext-ctbc-cpc': {
        rateLabel: '最高 6.8%',
        rateValue: 6.8,
        merchants: '限台灣中油（中油 Pay 儲值＋週一滿 $3,000 最高 6.8%；至 2026/12/31）',
        conditionNote: '限中油 Pay',
      },
      'ext-cathay-formosa': {
        rateLabel: '最高約 6%',
        rateValue: 6,
        merchants: '限台塑／台亞／福懋／西歐（週三自助滿 25L 最高約 6%；至 2026/12/31）',
        conditionNote: '限台塑油品站',
      },
      'ext-ubot-npc': {
        rateLabel: '最高約 6%',
        rateValue: 6,
        merchants: '限全國加油站（自助天天降 $1.3/L、週二最高降 $1.8/L；至 2026/12/31）',
        conditionNote: '限全國加油站',
      },
      'ext-sinopac-sport': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: '中油直營 Apple Pay／Google Pay 最高 5%（$5,000 內 5%、上限 350 豐點/月；至 2026/12/31）',
        conditionNote: '限中油直營',
      },
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: '中油直營／台亞／全國等百大特店加油最高 4.5%（月上限 5,000 點；至 2026/12/31）',
      },
      'rec-taishin-richart': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '中油直營／台亞／全國切「天天刷」最高 3.3%（至 2026/12/31）',
      },
      'ext-fubon-costco': {
        rateLabel: '3% 好多金',
        rateValue: 3,
        merchants: '僅限好市多自有加油站 3%（每月上限 NT$200，不適用中油／全國；至 2026/12/31）',
        conditionNote: '僅限好市多加油站',
      },
      'rec-cathay-cube': {
        rateLabel: '2% 無上限',
        rateValue: 2,
        merchants: '中油直營／指定加油切「集精選」2% 小樹點無上限（至 2026/12/31）',
      },
    },
  },
];

function findMatchedGasStation(rawQuery: string): GasStationBrandDef | null {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return null;
  const compact = q.replace(/\s+/g, '');
  const isNonGasElectronics =
    compact.includes('全國電子') || compact.includes('家電') || compact.includes('3c');
  for (const g of GAS_STATION_BRANDS) {
    if (g.id === 'npc' && isNonGasElectronics) {
      continue;
    }
    if (
      g.keywords.some(
        (kw) =>
          q.includes(kw.toLowerCase()) ||
          compact.includes(kw.toLowerCase().replace(/\s+/g, ''))
      )
    ) {
      return g;
    }
  }
  return null;
}

interface LifestyleCategoryDef {
  id:
    | 'amazon_jp'
    | 'amazon_us'
    | 'japan_shopping'
    | 'airline_ci'
    | 'airline_br'
    | 'airline_jx'
    | 'airline_all'
    | 'ridehail'
    | 'bus'
    | 'transit'
    | 'decathlon'
    | 'ikea'
    | 'eslite'
    | 'hilife'
    | 'okmart'
    | 'home_furnishing'
    | 'car_rental'
    | 'ai_saas'
    | 'tax'
    | 'fitness'
    | 'aimart'
    | 'tk3c'
    | 'electronics_3c'
    | 'apparel'
    | 'telecom'
    | 'daily_goods'
    | 'parking'
    | 'utilities'
    | 'easycard_topup'
    | 'medical'
    | 'department_store'
    | 'insurance'
    | 'overseas_online'
    | 'general_ec'
    | 'travel_tickets'
    | 'watsons'
    | 'cosmed'
    | 'drugstore'
    | 'cinema'
    | 'boba';
  label: string;
  keywords: string[];
  cards: Record<
    string,
    {
      rateLabel: string;
      rateValue: number;
      merchants: string;
      conditionNote?: string;
    }
  >;
}

const UNIVERSAL_AIRLINE_CARDS: LifestyleCategoryDef['cards'] = {
  'ext-sinopac-dawho': {
    rateLabel: '最高 7%',
    rateValue: 7,
    merchants: '航空公司官網／旅行社購票最高 7%（大戶等級，加碼上限 NT$300/月；至 2026/12/31）',
    conditionNote: '需大戶等級',
  },
  'ext-ubot-mcard': {
    rateLabel: '最高 6%',
    rateValue: 6,
    merchants: '華航／長榮／星宇等航空與旅行社最高 6%（加碼上限 NT$300/月，可刷約 $5,000；至 2026/12/31）',
  },
  'ext-sinopac-dual': {
    rateLabel: '最高 6%',
    rateValue: 6,
    merchants: '國內外航空官網／旅行社國內 5%、國外 6%（精選加碼上限 NT$800/月，可刷約 $20,000；至 2026/12/31）',
  },
  'rec-esun-unicard': {
    rateLabel: '最高 4.5%',
    rateValue: 4.5,
    merchants: '華航／長榮／日航／虎航／樂桃／酷航（UP 選月上限 5,000 點，可刷 $14.2 萬大額機票首選；至 2026/12/31）',
  },
  'rec-taishin-richart': {
    rateLabel: '最高 3.3%',
    rateValue: 3.3,
    merchants: '華航／長榮／星宇／虎航／國泰／日航等 15 大航空切「玩旅刷」最高 3.3%（至 2026/12/31）',
  },
  'rec-cathay-cube': {
    rateLabel: '最高 3.3%',
    rateValue: 3.3,
    merchants: '華航／長榮／星宇等航空切「趣旅行」最高 3.3% 小樹點無上限（大額機票首選；至 2026/12/31）',
  },
};

const LIFESTYLE_CATEGORIES: LifestyleCategoryDef[] = [
  {
    id: 'amazon_jp',
    label: '日本 Amazon（日亞 amazon.co.jp）',
    keywords: ['日本amazon', '日本 amazon', '日亞', 'amazon.co.jp', 'amazon jp', 'amazonjp', '日本亞馬遜', '亞馬遜日本'],
    cards: {
      'ext-chb-mygo': {
        rateLabel: '最高 6%',
        rateValue: 6,
        merchants: '日本 Amazon（日亞）週末指定海外電商最高 6%（加碼上限 NT$300/月，約可刷 $6,000；結帳務必選日幣 JPY 避開 DCC；至 2026/12/31）',
        conditionNote: '週末加碼／選日幣結帳',
      },
      'ext-sinopac-dual': {
        rateLabel: '最高 6%',
        rateValue: 6,
        merchants: '日本 Amazon（日亞）指定海外網購最高 6%（精選加碼上限 NT$800/月，可刷約 $20,000；務必選日幣 JPY 結帳；至 2026/12/31）',
        conditionNote: '需達幣倍任務／選日幣',
      },
      'ext-sinopac-jcb': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: '日本 Amazon（日亞）外幣基本 2% 無上限＋特選網購加碼 3%＝最高 5%（加碼上限 NT$300/期＝可刷 $10,000，須電子帳單＋永豐/京城帳戶自扣，務必選日幣 JPY；至 2027/03/31）',
        conditionNote: '需電子帳單＋永豐自扣',
      },
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: '日本 Amazon（日亞）百大特店 UP 選最高 4.5%（月上限 5,000 點，扣 1.5% 手續費淨賺 3%；務必選日幣 JPY；至 2026/12/31）',
      },
      'rec-cathay-cube': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '日本 Amazon（日亞）切「玩數位」或「趣旅行」最高 3.3% 小樹點無上限（大額採買首選，淨賺 1.8%；至 2026/12/31）',
      },
      'rec-taishin-richart': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '日本 Amazon（日亞）切「數趣刷」最高 3.3% 台新 Point 無上限（大額採買首選；至 2026/12/31）',
      },
      'ext-scb-linebank': {
        rateLabel: '3% 無上限',
        rateValue: 3,
        merchants: '日本 Amazon（日亞）海外線上消費 3% 現金回饋無上限（扣 1.5% 手續費淨賺 1.5%，免切權益）',
      },
      'rec-ubot-jihe': {
        rateLabel: '2.5% 無上限',
        rateValue: 2.5,
        merchants: '日本 Amazon（日亞）選日幣結帳享 2.5% 無上限（注意：日亞屬網購，不適用日本實體 Apple Pay 加碼；至 2026/12/31）',
        conditionNote: '限日幣／不含實體加碼',
      },
      'rec-esun-kumamon': {
        rateLabel: '2.5% 無上限',
        rateValue: 2.5,
        merchants: '日本 Amazon（日亞）選日幣結帳享 2.5% 無上限（注意：日亞不在 6% 實體特店清單內；至 2026/12/31）',
        conditionNote: '不含實體特店 6% 加碼',
      },
    },
  },
  {
    id: 'amazon_us',
    label: '美國 Amazon（美亞 amazon.com）',
    keywords: ['美國amazon', '美國 amazon', '美亞', 'amazon.com', 'amazon us', 'amazonus', '美國亞馬遜', '亞馬遜美國'],
    cards: {
      'ext-chb-mygo': {
        rateLabel: '最高 6%',
        rateValue: 6,
        merchants: '美國 Amazon（美亞）週末指定海外電商最高 6%（加碼上限 NT$300/月，約可刷 $6,000；結帳務必選美元 USD 避開 DCC；至 2026/12/31）',
        conditionNote: '週末加碼／選美元結帳',
      },
      'ext-sinopac-dual': {
        rateLabel: '最高 6%',
        rateValue: 6,
        merchants: '美國 Amazon（美亞）指定海外網購最高 6%（精選加碼上限 NT$800/月，可刷約 $20,000；務必選美元 USD 結帳；至 2026/12/31）',
        conditionNote: '需達幣倍任務／選美元',
      },
      'ext-sinopac-jcb': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: '美國 Amazon（美亞）外幣基本 2% 無上限＋特選網購加碼 3%＝最高 5%（加碼上限 NT$300/期＝可刷 $10,000，美亞以美元 USD 請款亦適用，須電子帳單＋永豐/京城帳戶自扣；至 2027/03/31）',
        conditionNote: '需電子帳單＋永豐自扣',
      },
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: '美國 Amazon（美亞）百大特店 UP 選最高 4.5%（月上限 5,000 點，扣 1.5% 手續費淨賺 3%；務必選美元 USD；至 2026/12/31）',
      },
      'rec-cathay-cube': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '美國 Amazon（美亞）切「玩數位」最高 3.3% 小樹點無上限（大額採買首選，淨賺 1.8%；至 2026/12/31）',
      },
      'rec-taishin-richart': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '美國 Amazon（美亞）切「數趣刷」最高 3.3% 台新 Point 無上限（大額採買首選；至 2026/12/31）',
      },
      'rec-esun-ubear': {
        rateLabel: '最高 3%',
        rateValue: 3,
        merchants: '美國 Amazon（美亞）海外網購 3% 當期折抵（加碼上限 NT$200/月，可刷 $10,000；至 2026/12/31）',
      },
      'ext-scb-linebank': {
        rateLabel: '3% 無上限',
        rateValue: 3,
        merchants: '美國 Amazon（美亞）海外線上消費 3% 現金回饋無上限（扣 1.5% 手續費淨賺 1.5%，免切權益）',
      },
    },
  },
  {
    id: 'japan_shopping',
    label: '日本實體購物／旅日消費',
    keywords: ['日本', '東京', '大阪', '京都', '沖繩', '北海道', '旅日', 'bic camera', 'yodobashi', 'suica', '日本唐吉訶德', '日本藥妝'],
    cards: {
      'rec-esun-kumamon': {
        rateLabel: '最高 8.5%',
        rateValue: 8.5,
        merchants: '日本一般消費 2.5% 無上限＋指定日本特店（唐吉訶德／Bic Camera／松本清／SUICA／三大超商）加碼 6%（上限 $500/期），合計最高 8.5% 且免 1.5% 海外手續費（至 2026/12/31）',
        conditionNote: '免 1.5% 海外手續費',
      },
      'rec-fubon-j': {
        rateLabel: '最高 6%',
        rateValue: 6,
        merchants: '日本／韓國／泰國實體消費 3% 無上限＋登錄加碼 3% 合計最高 6%（加碼有每季上限；至 2026/12/31）',
        conditionNote: '加碼需登錄',
      },
      'rec-rakuten-pandaj': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: '日本／韓國／泰國實體商店刷卡最高 5% 現金回饋（至 2026/12/31）',
      },
      'ext-dbs-eco': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: '日本／韓國／新加坡／歐美實體消費最高 5% 現金積點（現金積點滿 300 點兌換；至 2026/12/31）',
      },
      'rec-ubot-jihe': {
        rateLabel: '最高 4%',
        rateValue: 4,
        merchants: '日本實體消費 2.5% 無上限＋QUICPay 感應加碼 1.5% 合計最高 4%（至 2026/12/31）',
      },
    },
  },
  {
    id: 'airline_ci',
    label: '中華航空購票',
    keywords: ['華航', '中華航空', '華信', 'china airlines'],
    cards: {
      'ext-ctbc-chinaair': {
        rateLabel: '86折起 / $9/哩',
        rateValue: 7.5,
        merchants: '華航專區購票鼎尊 86折起／璀璨 89折起／商務御璽 95折起，且享 2 倍哩程（$9–$15/哩，月上限 2–8 萬哩，哩程約當 4%–6% 等效回饋；至 2026/12/31）',
        conditionNote: '哩程卡／專區折扣',
      },
      ...UNIVERSAL_AIRLINE_CARDS,
    },
  },
  {
    id: 'airline_br',
    label: '長榮航空購票',
    keywords: ['長榮', '長榮航空', 'eva air'],
    cards: {
      'ext-cathay-eva': {
        rateLabel: '最優 $10/哩',
        rateValue: 7.2,
        merchants: '長榮官網購票啟動倍數引擎最優 NT$10/哩（極致無限卡，年度加碼上限 15 萬哩，哩程約當 4%–5.5% 等效回饋；至 2026/12/31）',
        conditionNote: '哩程卡',
      },
      ...UNIVERSAL_AIRLINE_CARDS,
    },
  },
  {
    id: 'airline_jx',
    label: '星宇航空購票',
    keywords: ['星宇', '星宇航空', 'starlux'],
    cards: {
      'ext-esun-starlux': {
        rateLabel: '最優 $5/哩',
        rateValue: 7.5,
        merchants: '星宇官網購票最優 NT$10/哩、生日當月最優 NT$5/哩（世界卡以上，哩程約當 4%–8% 等效回饋；至 2026/12/31）',
        conditionNote: '哩程卡／生日加倍',
      },
      ...UNIVERSAL_AIRLINE_CARDS,
    },
  },
  {
    id: 'airline_all',
    label: '航空公司／買機票',
    keywords: ['機票', '買機票', '航空', '虎航', '台灣虎航', '國泰航空', '日航', 'jal', '全日空', 'ana', '樂桃', '酷航'],
    cards: {
      ...UNIVERSAL_AIRLINE_CARDS,
    },
  },
  {
    id: 'ridehail',
    label: 'Uber／計程車叫車',
    keywords: ['uber', '優步', '台灣大車隊', '55688', 'yoxi', 'line go', '計程車', '叫車'],
    cards: {
      'ext-sinopac-sport': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: 'Uber／台灣大車隊（55688 App）綁定 Apple Pay／Google Pay 叫車最高 5%（$5,000 內 5%、$5,001–$10,000 4%，月上限 350 豐點；至 2026/12/31）',
        conditionNote: '需達運動門檻',
      },
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: 'Uber／台灣大車隊／yoxi 百大特店 UP 選最高 4.5%（月上限 5,000 點，任意選 3.5%；至 2026/12/31）',
      },
      'rec-taishin-richart': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: 'Uber／台灣大車隊／yoxi／LINE GO 切「天天刷」最高 3.3% 台新 Point 無上限（至 2026/12/31）',
      },
      'rec-cathay-cube': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: 'Uber／台灣大車隊／yoxi 切「趣旅行」最高 3.3% 小樹點無上限（至 2026/12/31）',
      },
      'ext-scb-linebank': {
        rateLabel: '最高 2%',
        rateValue: 2,
        merchants: 'Uber／各式叫車 App 國內一般消費 2% 現金回饋無上限，免切權益免登錄',
      },
    },
  },
  {
    id: 'bus',
    label: '國道客運／公車',
    keywords: ['客運', '國道客運', '國光', '統聯', '和欣', '葛瑪蘭', '首都客運', '公車'],
    cards: {
      'ext-ubot-mcard': {
        rateLabel: '最高 6%',
        rateValue: 6,
        merchants: '指定國道客運（國光／統聯／和欣／葛瑪蘭）購票最高 6%（加碼上限 NT$300/月；至 2026/12/31）',
      },
      'ext-sinopac-sport': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: '國道客運 App／櫃檯支援 Apple Pay／Google Pay 最高 5%（$5,000 內 5%、月上限 350 豐點；至 2026/12/31）',
        conditionNote: '需達運動門檻',
      },
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: '國道客運／大眾交通指定通路 UP 選最高 4.5%（月上限 5,000 點；至 2026/12/31）',
      },
      'rec-taishin-richart': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '國道客運／指定交通切「天天刷」享 3.3% 台新 Point 無上限（至 2026/12/31）',
      },
      'rec-cathay-cube': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '國道客運／指定交通切「趣旅行」最高 3.3% 小樹點無上限（至 2026/12/31）',
      },
    },
  },
  {
    id: 'transit',
    label: '高鐵／台鐵與大眾交通',
    keywords: ['高鐵', '台灣高鐵', '台鐵', '臺鐵', '雙鐵', '捷運', '交通'],
    cards: {
      'ext-fubon-costco': {
        rateLabel: '最高 8%',
        rateValue: 8,
        merchants: '高鐵／台鐵購票最高 8% 好多金（限雙鐵，須每月 1 日搶登錄；活動至 2026/12/31）',
        conditionNote: '需每月登錄／限雙鐵',
      },
      'ext-sinopac-dawho': {
        rateLabel: '最高 7%',
        rateValue: 7,
        merchants: '高鐵／台鐵／旅行社最高 7%（大戶等級，加碼上限 NT$300/月；至 2026/12/31）',
        conditionNote: '需大戶等級',
      },
      'ext-ubot-mcard': {
        rateLabel: '最高 6%',
        rateValue: 6,
        merchants: '高鐵／台鐵／指定國道客運（國光／統聯／和欣／葛瑪蘭）最高 6%（加碼上限 NT$300/月；至 2026/12/31）',
      },
      'ext-sinopac-sport': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: '高鐵／台鐵支援 Apple Pay／Google Pay 最高 5%（$5,000 內 5%；至 2026/12/31）',
        conditionNote: '需達運動門檻',
      },
      'ext-bot-green': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: '高鐵／台鐵／一卡通自動加值享綠色交通 5%（舊戶上限 $300/月、新戶 $500/月；至 2026/12/31）',
        conditionNote: '需 3 任務',
      },
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: '高鐵／台鐵（百大特店 UP 選最高 4.5%，月上限 5,000 點；至 2026/12/31）',
      },
      'rec-taishin-richart': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '高鐵／台鐵切「天天刷」最高 3.3% 無上限（至 2026/12/31）',
      },
      'rec-cathay-cube': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '高鐵／台鐵切「趣旅行」最高 3.3% 小樹點無上限（至 2026/12/31）',
      },
    },
  },
  {
    id: 'decathlon',
    label: '迪卡儂 Decathlon',
    keywords: ['迪卡儂', 'decathlon'],
    cards: {
      'rec-sinopac-daway': {
        rateLabel: '最高 6%',
        rateValue: 6,
        merchants: '迪卡儂門市支援 LINE Pay 結帳新戶最高 6%（舊戶 0.5%；至 2026/12/31）',
        conditionNote: '含新戶',
      },
      'ext-sinopac-sport': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: '迪卡儂門市支援 Apple Pay／Google Pay 感應最高 5%（$5,000 內 5%、$5,001–$10,000 4%，月上限 350 豐點；至 2026/12/31）',
        conditionNote: '需達運動門檻',
      },
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: '迪卡儂為玉山百大特店，UP 選最高 4.5%（月上限 5,000 點）、任意選 3.5%（至 2026/12/31）',
      },
      'rec-taishin-richart': {
        rateLabel: '最高 2.3%',
        rateValue: 2.3,
        merchants: '迪卡儂綁定 LINE Pay 切「Pay著刷」最高 2.3% 台新 Point（至 2026/12/31）',
      },
      'ext-scb-linebank': {
        rateLabel: '最高 2%',
        rateValue: 2,
        merchants: '迪卡儂實體／線上一般消費 2% 現金回饋無上限，大額採買免切權益',
      },
    },
  },
  {
    id: 'ikea',
    label: 'IKEA 宜家家居',
    keywords: ['ikea', '宜家', '宜家家居'],
    cards: {
      'ext-sinopac-sport': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: 'IKEA 實體門市 Apple Pay／Google Pay 感應最高 5%（$5,000 內 5%、$5,001–$10,000 4%，月上限 350 豐點；至 2026/12/31）',
        conditionNote: '需達運動門檻',
      },
      'rec-feib-happyplus': {
        rateLabel: '最高 4%',
        rateValue: 4,
        merchants: 'IKEA 居家量販指定通路最高 4%（需設定遠銀帳戶自動扣繳；至 2026/12/31）',
        conditionNote: '需遠銀自扣',
      },
      'rec-taishin-richart': {
        rateLabel: '最高 3.8%',
        rateValue: 3.8,
        merchants: 'IKEA 實體門市使用台新 Pay 切「Pay著刷」享 3.8% 台新 Point（或刷卡切「大筆刷」3.3% 無上限；至 2026/12/31）',
      },
      'rec-cathay-cube': {
        rateLabel: '最高 2%',
        rateValue: 2,
        merchants: 'IKEA 實體門市／線上購物切「集精選」享 2% 小樹點無上限，大額買家具首選（至 2026/12/31）',
      },
      'ext-scb-linebank': {
        rateLabel: '最高 2%',
        rateValue: 2,
        merchants: 'IKEA 實體／線上 2% 現金回饋無上限，免切權益免登錄',
      },
    },
  },
  {
    id: 'eslite',
    label: '誠品書店／誠品生活',
    keywords: ['誠品', '誠品書店', '誠品生活', 'eslite'],
    cards: {
      'ext-kgi-eslite': {
        rateLabel: '最高 7%',
        rateValue: 7,
        merchants: '基本 0.3%＋凱基帳戶自扣 +2%（每期上限 400 點，可刷 $20,000）＋誠品店內加碼（黑卡合計 7% 上限 4,200 點/月、金卡合計 6% 上限 1,400 點/月、白卡 2.3%；至 2026/12/31）',
        conditionNote: '需凱基自扣＋黑／金卡',
      },
      'ext-sinopac-sport': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: '誠品門市 Apple Pay／Google Pay 最高 5%（$5,000 內 5%、月上限 350 豐點；至 2026/12/31）',
        conditionNote: '需達運動門檻',
      },
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: '誠品生活百貨／指定特店 UP 選最高 4.5%（月上限 5,000 點；至 2026/12/31）',
      },
      'rec-taishin-richart': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '誠品生活百貨切「大筆刷」享 3.3% 台新 Point 無上限（至 2026/12/31）',
      },
      'rec-cathay-cube': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '誠品生活／誠品書店切「樂饗購」最高 3.3% 小樹點無上限（至 2026/12/31）',
      },
      'ext-scb-linebank': {
        rateLabel: '最高 2%',
        rateValue: 2,
        merchants: '誠品實體／線上一般消費 2% 現金回饋無上限',
      },
    },
  },
  {
    id: 'hilife',
    label: '萊爾富 Hi-Life',
    keywords: ['萊爾富', 'hi-life', 'hilife'],
    cards: {
      'epay-ipassmoney': {
        rateLabel: '10% 現折無上限',
        rateValue: 10,
        merchants: '搭配聯邦信用卡：萊爾富天天不限金額 10% 現折無上限，單筆滿 $200 另享一卡通綠點 10%（上限 50 點/月，總上限 25 萬點；排除菸品代收；至 2026/12/31）',
        conditionNote: '需綁聯邦信用卡',
      },
      'rec-ubot-jihe': {
        rateLabel: '10% 現折無上限',
        rateValue: 10,
        merchants: '綁定 iPASS MONEY 於萊爾富結帳享天天 10% 現折無上限＋滿 $200 綠點 10%（上限 50 點/月，不含菸品代收；至 2026/12/31）',
        conditionNote: '需綁 iPASS MONEY',
      },
      'ext-ubot-mcard': {
        rateLabel: '10% 現折無上限',
        rateValue: 10,
        merchants: '綁定 iPASS MONEY 於萊爾富結帳享天天 10% 現折無上限＋滿 $200 綠點 10%（上限 50 點/月，不含菸品代收；至 2026/12/31）',
        conditionNote: '需綁 iPASS MONEY',
      },
      'rec-ubot-linebank': {
        rateLabel: '10% 現折無上限',
        rateValue: 10,
        merchants: '綁定 iPASS MONEY 於萊爾富結帳享天天 10% 現折無上限＋滿 $200 綠點 10%（上限 50 點/月，不含菸品代收；至 2026/12/31）',
        conditionNote: '需綁 iPASS MONEY',
      },
      'ext-ubot-linepoint': {
        rateLabel: '10% 現折無上限',
        rateValue: 10,
        merchants: '綁定 iPASS MONEY 於萊爾富結帳享天天 10% 現折無上限＋滿 $200 綠點 10%（上限 50 點/月，不含菸品代收；至 2026/12/31）',
        conditionNote: '需綁 iPASS MONEY',
      },
      'rec-taishin-richart': {
        rateLabel: '最高 3.8%',
        rateValue: 3.8,
        merchants: '萊爾富門市使用台新 Pay 切「Pay著刷」享 3.8% 台新 Point（至 2026/12/31）',
        conditionNote: '需用台新 Pay',
      },
      'epay-jkopay': {
        rateLabel: '最高 3%',
        rateValue: 3,
        merchants: '萊爾富支援街口支付掃碼（搭配台新街口卡或合作銀行帳戶享街口幣回饋）',
        conditionNote: '需配台新／合作銀行',
      },
      'epay-pxpayplus': {
        rateLabel: '最高 3%',
        rateValue: 3,
        merchants: '萊爾富支援全支付掃碼（搭配指定銀行帳戶扣款最高 3% 全點）',
        conditionNote: '需配指定銀行帳戶',
      },
    },
  },
  {
    id: 'okmart',
    label: 'OKmart／OK 超商',
    keywords: ['okmart', 'ok超商', 'ok便利商店', 'ok'],
    cards: {
      'rec-ubot-jihe': {
        rateLabel: '最高 10%',
        rateValue: 10,
        merchants: 'OK 超商以 JCB 悠遊卡感應扣款，搭配每月 1 日搶登錄自動加值 10%（上限 NT$50/月，每年限 3 次；一般直刷超商多無回饋；至 2026/12/31）',
        conditionNote: '限 JCB 悠遊自動加值',
      },
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: 'OK 超商綁定全支付／街口／悠遊付等指定行動支付（百大特店 UP 選最高 4.5%，月上限 5,000 點；至 2026/12/31）',
        conditionNote: '需綁行動支付',
      },
      'rec-taishin-richart': {
        rateLabel: '最高 3.8%',
        rateValue: 3.8,
        merchants: 'OK 超商門市使用台新 Pay 切「Pay著刷」最高 3.8% 台新 Point（實體直刷超商排除回饋；至 2026/12/31）',
        conditionNote: '需用台新 Pay',
      },
      'epay-pxpayplus': {
        rateLabel: '最高 3%',
        rateValue: 3,
        merchants: 'OK 超商支援全支付掃碼（搭配指定銀行帳戶扣款最高 3% 全點；至 2026/12/31）',
        conditionNote: '需配指定銀行帳戶',
      },
      'epay-jkopay': {
        rateLabel: '最高 3%',
        rateValue: 3,
        merchants: 'OK 超商支援街口支付掃碼（需配台新街口卡或合作銀行帳戶；至 2026/12/31）',
        conditionNote: '需配台新／合作銀行',
      },
      'epay-easywallet': {
        rateLabel: '最高 3%',
        rateValue: 3,
        merchants: 'OK 超商支援悠遊付掃碼與悠遊卡感應（搭配指定銀行帳戶活動享回饋；至 2026/12/31）',
        conditionNote: '需配合作銀行帳戶',
      },
      'epay-taiwanpay': {
        rateLabel: '最高 2%',
        rateValue: 2,
        merchants: 'OK 超商支援台灣 Pay 金融卡／帳戶掃碼常態 2%（需配公股銀行；至 2026/12/31）',
        conditionNote: '需配公股銀行',
      },
    },
  },
  {
    id: 'home_furnishing',
    label: '居家裝潢／生活家居（特力屋／宜得利／HOLA）',
    keywords: ['特力屋', '宜得利', 'nitori', 'hola', '和樂', '生活工場', '詩肯', '居家', '家具', '裝潢', '五金'],
    cards: {
      'ext-sinopac-sport': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: '特力屋／宜得利／HOLA 實體門市支援 Apple Pay／Google Pay 最高 5%（$5,000 內 5%、月上限 350 豐點；至 2026/12/31）',
        conditionNote: '需達運動門檻',
      },
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: '特力屋／宜得利／HOLA 百大特店 UP 選最高 4.5%（月上限 5,000 點，大額居家採買首選；至 2026/12/31）',
      },
      'rec-feib-happyplus': {
        rateLabel: '最高 4%',
        rateValue: 4,
        merchants: '特力屋／居家量販指定通路最高 4%（需設定遠銀帳戶自動扣繳；至 2026/12/31）',
        conditionNote: '需遠銀自扣',
      },
      'rec-taishin-richart': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '特力屋／宜得利／HOLA 切「大筆刷」享 3.3% 台新 Point 無上限（至 2026/12/31）',
      },
      'rec-cathay-cube': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '特力屋／宜得利／HOLA 百貨店切「樂饗購」最高 3.3% 小樹點無上限（至 2026/12/31）',
      },
      'ext-scb-linebank': {
        rateLabel: '2% 無上限',
        rateValue: 2,
        merchants: '大額裝潢／家具採買不限通路 2% 現金回饋無上限，免切權益',
      },
    },
  },
  {
    id: 'car_rental',
    label: '租車／共享汽機車（iRent／和運／格上／GoShare）',
    keywords: ['irent', '和運', '格上', 'goshare', 'wemo', '中租租車', '租車', '共享機車', '共享汽車'],
    cards: {
      'ext-ubot-mcard': {
        rateLabel: '最高 6%',
        rateValue: 6,
        merchants: '和運／格上／中租等指定交通租車通路最高 6%（加碼上限 NT$300/月，可刷約 $5,000；至 2026/12/31）',
      },
      'rec-esun-ecard-pet': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: 'iRent／GoShare／WeMo 等共享運具綠色消費指定通路最高 5%（至 2026/12/31）',
      },
      'ext-sinopac-sport': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: '支援 Apple Pay／Google Pay 扣款之共享運具與租車最高 5%（$5,000 內 5%、月上限 350 豐點；至 2026/12/31）',
        conditionNote: '需達運動門檻',
      },
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: 'iRent／和運／格上／GoShare 百大特店 UP 選最高 4.5%（月上限 5,000 點；至 2026/12/31）',
      },
      'rec-taishin-richart': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: 'iRent／和運／格上租車切「天天刷」或「玩旅刷」最高 3.3% 無上限（至 2026/12/31）',
      },
      'rec-cathay-cube': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: 'iRent／和運／格上租車切「趣旅行」最高 3.3% 小樹點無上限（至 2026/12/31）',
      },
    },
  },
  {
    id: 'ai_saas',
    label: 'AI 訂閱／雲端軟體（ChatGPT／Claude／iCloud）',
    keywords: ['chatgpt', 'openai', 'claude', 'anthropic', 'gemini', 'google one', 'icloud', 'microsoft 365', 'office 365', 'adobe', 'canva', 'notion', 'midjourney', 'ai訂閱', '雲端'],
    cards: {
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: 'ChatGPT／Claude／iCloud／Google One 等指定數位訂閱 UP 選最高 4.5%（月上限 5,000 點，扣 1.5% 手續費淨賺 3%；至 2026/12/31）',
      },
      'rec-cathay-cube': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: 'ChatGPT／OpenAI／Claude／Adobe／Google One 切「玩數位」最高 3.3% 小樹點無上限（淨賺 1.8%；至 2026/12/31）',
      },
      'rec-taishin-richart': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: 'ChatGPT／Claude／AI 與雲端訂閱切「數趣刷」最高 3.3% 台新 Point 無上限（至 2026/12/31）',
      },
      'rec-esun-ubear': {
        rateLabel: '最高 3%',
        rateValue: 3,
        merchants: 'ChatGPT／OpenAI／Adobe／Canva 官網直刷享 3% 當期折抵（月上限 NT$200，淨賺 1.5%，切勿透過 App Store 代扣；至 2026/12/31）',
      },
      'ext-scb-linebank': {
        rateLabel: '3% 無上限',
        rateValue: 3,
        merchants: '海外 AI 與雲端軟體訂閱 3% 現金回饋無上限（扣 1.5% 手續費淨賺 1.5%，免切權益）',
      },
    },
  },
  {
    id: 'tax',
    label: '繳稅（綜所稅／牌照稅／房屋稅／地價稅）',
    keywords: ['綜所稅', '綜合所得稅', '牌照稅', '使用牌照稅', '房屋稅', '地價稅', '燃料費', '汽燃費', '繳稅', '報稅'],
    cards: {
      'epay-taiwanpay': {
        rateLabel: '最高 2% / 筆筆回饋',
        rateValue: 2,
        merchants: '台灣 Pay 掃碼繳牌照稅／房屋稅／地價稅／綜所稅，享公股銀行繳稅季加碼（一般信用卡直刷多排除回饋；至 2026/12/31）',
        conditionNote: '需配公股銀行／繳稅季',
      },
      'epay-easywallet': {
        rateLabel: '最高 2%',
        rateValue: 2,
        merchants: '悠遊付 App 繳牌照稅／房屋稅／地價稅／汽燃費，搭配繳稅季合作銀行加碼活動（至 2026/12/31）',
        conditionNote: '需配繳稅季活動',
      },
      'epay-ipassmoney': {
        rateLabel: '最高 1%',
        rateValue: 1,
        merchants: 'iPASS MONEY 生活繳費專區繳納牌照稅／房屋稅／地價稅／汽燃費，搭配銀行活動享綠點（至 2026/12/31）',
        conditionNote: '一般信用卡直刷多無回饋',
      },
      'rec-esun-unicard': {
        rateLabel: '分期 0 利率 / 0.2%',
        rateValue: 0.2,
        merchants: '繳稅季登錄享綜所稅／房屋稅／牌照稅分期 0 利率或指定比例回饋（一般消費權益排除稅款；至 2026/12/31）',
        conditionNote: '稅款排除一般回饋',
      },
      'rec-taishin-richart': {
        rateLabel: '分期 0 利率',
        rateValue: 0.2,
        merchants: '綜所稅／牌照稅／房屋稅享指定期數分期 0 利率，或留意拆單搭配超商行動支付檔期活動（至 2026/12/31）',
        conditionNote: '稅款排除一般回饋',
      },
    },
  },
  {
    id: 'fitness',
    label: '健身房／運動中心',
    keywords: ['world gym', 'worldgym', '世界健身', '健身工廠', 'fitness factory', '成吉思汗', 'curves', '健身', '健身房', '運動中心', '國民運動中心'],
    cards: {
      'ext-sinopac-sport': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: 'World Gym／健身工廠／運動中心以 Apple Pay／Google Pay 扣款最高 5%（$5,000 內 5%、月上限 350 豐點；至 2026/12/31）',
        conditionNote: '需達運動門檻',
      },
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: '健身房／運動健身指定通路 UP 選最高 4.5%（月上限 5,000 點，任意選 3.5%；至 2026/12/31）',
      },
      'rec-feib-happyplus': {
        rateLabel: '最高 4%',
        rateValue: 4,
        merchants: 'World Gym／健身工廠／連鎖健身房指定家庭運動通路最高 4%（需設定遠銀帳戶自動扣繳；至 2026/12/31）',
        conditionNote: '需遠銀自扣',
      },
      'rec-taishin-richart': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: 'World Gym／健身工廠／國民運動中心切對應權益方案享最高 3.3% 台新 Point（至 2026/12/31）',
      },
      'ext-scb-linebank': {
        rateLabel: '最高 2%',
        rateValue: 2,
        merchants: 'World Gym／健身工廠月費定期扣款 2% 現金回饋無上限，免切權益免登錄',
      },
    },
  },
  {
    id: 'aimart',
    label: '量販超市（愛買／美廉社）',
    keywords: ['愛買', 'a.mart', 'amart', '美廉社', 'simple mart'],
    cards: {
      'ext-sinopac-sport': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: '愛買／美廉社實體門市支援 Apple Pay／Google Pay 最高 5%（$5,000 內 5%、月上限 350 豐點；至 2026/12/31）',
        conditionNote: '需達運動門檻',
      },
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: '愛買／美廉社指定量販百大特店 UP 選最高 4.5%（月上限 5,000 點，任意選 3.5%；至 2026/12/31）',
      },
      'rec-feib-happyplus': {
        rateLabel: '最高 4%',
        rateValue: 4,
        merchants: '愛買／美廉社／萬家福／樂家康／大全聯指定量販通路最高 4%（需設定遠銀帳戶自動扣繳，不含全聯；至 2026/12/31）',
        conditionNote: '需遠銀自扣',
      },
      'rec-taishin-richart': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '愛買／美廉社切「天天刷」享 3.3% 台新 Point 無上限（至 2026/12/31）',
      },
      'epay-pxpayplus': {
        rateLabel: '最高 3%',
        rateValue: 3,
        merchants: '愛買／美廉社門市支援全支付掃碼（搭配指定銀行帳戶扣款最高 3% 全點；至 2026/12/31）',
        conditionNote: '需配指定銀行帳戶',
      },
      'epay-jkopay': {
        rateLabel: '最高 3%',
        rateValue: 3,
        merchants: '愛買／美廉社門市支援街口支付掃碼（需配台新街口卡或合作銀行帳戶；至 2026/12/31）',
        conditionNote: '需配台新／合作銀行',
      },
      'ext-scb-linebank': {
        rateLabel: '最高 2%',
        rateValue: 2,
        merchants: '愛買／美廉社量販超市一般消費 2% 現金回饋無上限，免切權益',
      },
    },
  },
  {
    id: 'tk3c',
    label: '燦坤 3C',
    keywords: ['燦坤', 'tk3c', '燦坤3c'],
    cards: {
      'ext-sinopac-sport': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: '燦坤實體門市支援 Apple Pay／Google Pay 最高 5%（$5,000 內 5%、月上限 350 豐點；至 2026/12/31）',
        conditionNote: '需達運動門檻',
      },
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: '燦坤 3C 門市／線上百大特店 UP 選最高 4.5%（月上限 5,000 點，大額可刷 $14.2 萬；至 2026/12/31）',
      },
      'rec-taishin-richart': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '燦坤 3C 門市／線上切「大筆刷」或「玩旅／數位」指定方案最高 3.3%（至 2026/12/31）',
      },
      'ext-taishin-tk3c': {
        rateLabel: '最高 2% 無上限',
        rateValue: 2,
        merchants: '燦坤門市／線上週末 2%、平日 1% 燦坤 K 幣無上限（店外 0.3%，K 幣效期至次年底；2026/02/01–2027/07/31）',
        conditionNote: '週末 2% 無上限',
      },
      'ext-scb-linebank': {
        rateLabel: '最高 2%',
        rateValue: 2,
        merchants: '燦坤 3C 採買 2% 現金回饋無上限，大額家電免算上限',
      },
    },
  },
  {
    id: 'electronics_3c',
    label: '3C 家電量販（順發／全國電子）',
    keywords: ['順發', '順發3c', '全國電子', '神腦', '良興', '三井3c', '3c', '家電', '買家電', '電腦'],
    cards: {
      'ext-sinopac-sport': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: '順發 3C／全國電子門市支援 Apple Pay／Google Pay 最高 5%（$5,000 內 5%、月上限 350 豐點；至 2026/12/31）',
        conditionNote: '需達運動門檻',
      },
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: '全國電子／指定 3C 百大特店 UP 選最高 4.5%（月上限 5,000 點，大額家電首選；至 2026/12/31）',
      },
      'rec-taishin-richart': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '順發／全國電子／3C 通路切「大筆刷」或指定網購方案最高 3.3%（至 2026/12/31）',
      },
      'rec-cathay-cube': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '百貨專櫃 3C 家電切「樂饗購」或網購切「玩數位」最高 3.3% 小樹點無上限（至 2026/12/31）',
      },
      'ext-scb-linebank': {
        rateLabel: '最高 2%',
        rateValue: 2,
        merchants: '順發 3C／全國電子／各大 3C 門市一般消費 2% 現金回饋無上限，免切權益',
      },
    },
  },
  {
    id: 'apparel',
    label: '服飾／運動品牌（UNIQLO／Nike／Adidas／ZARA）',
    keywords: ['uniqlo', '優衣庫', 'gu', 'zara', 'h&m', 'net', 'muji', '無印良品', 'gap', 'lativ', 'nike', 'adidas', 'new balance', 'puma', 'under armour', 'abc-mart', 'abcmart', '摩曼頓', '服飾', '買衣服', '衣服', '運動鞋', '球鞋'],
    cards: {
      'ext-sinopac-sport': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: 'UNIQLO／GU／ZARA／NET／Nike／Adidas／無印良品門市支援 Apple Pay／Google Pay 最高 5%（$5,000 內 5%、月上限 350 豐點；至 2026/12/31）',
        conditionNote: '需達運動門檻',
      },
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: 'UNIQLO／GU／NET／Nike／Adidas／無印良品等百大特店 UP 選最高 4.5%（月上限 5,000 點，任意選 3.5%；至 2026/12/31）',
      },
      'rec-taishin-richart': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: 'UNIQLO／GU／ZARA／H&M／NET／運動品牌切「大筆刷」享 3.3% 台新 Point 無上限（至 2026/12/31）',
      },
      'rec-cathay-cube': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '百貨專櫃門市（UNIQLO／Nike／Adidas／無印良品等）切「樂饗購」最高 3.3% 小樹點無上限（至 2026/12/31）',
      },
      'ext-scb-linebank': {
        rateLabel: '2% 無上限',
        rateValue: 2,
        merchants: '各服飾與運動品牌實體門市／官網一般消費 2% 現金回饋無上限',
      },
    },
  },
  {
    id: 'telecom',
    label: '電信費／寬頻網路費',
    keywords: ['中華電信', '台灣大哥大', '台哥大', '遠傳', '遠傳電信', '電信費', '手機費', '電話費', '寬頻', '網路費', '固網', 'hinet', '凱擘', '中嘉', '第四台', '有線電視'],
    cards: {
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: '中華電信／HiNet 寬頻／台灣大哥大／遠傳電信費透過玉山 Wallet 或指定百大通路最高 4.5%（UP 選月上限 5,000 點；至 2026/12/31）',
      },
      'ext-ctbc-allme': {
        rateLabel: '最高 3%',
        rateValue: 3,
        merchants: '中華電信／HiNet 寬頻帳單代繳與門市消費享最高 3% 中信點（基本 1%＋指定加碼 2%；至 2026/12/31）',
      },
      'epay-jkopay': {
        rateLabel: '最高 3%',
        rateValue: 3,
        merchants: '街口支付 App 繳電信費／凱擘／中嘉寬頻與有線電視帳單（需配台新街口卡或合作銀行帳戶；至 2026/12/31）',
        conditionNote: '需配台新／合作銀行',
      },
      'epay-ipassmoney': {
        rateLabel: '最高 2%',
        rateValue: 2,
        merchants: 'iPASS MONEY 生活繳費專區繳納電信費與寬頻／第四台帳單，搭配聯邦／LINE Bank 合作活動享回饋（至 2026/12/31）',
        conditionNote: '需配合作銀行帳戶',
      },
      'ext-scb-linebank': {
        rateLabel: '最高 2%',
        rateValue: 2,
        merchants: '電信／寬頻網路帳單信用卡自動扣繳一般消費最高 2% 現金回饋無上限',
      },
    },
  },
  {
    id: 'daily_goods',
    label: '日用品／生活百貨（大創／小北／唐吉訶德）',
    keywords: ['大創', 'daiso', '唐吉訶德', 'donki', '小北', '小北百貨', '光南', '九乘九', '日用品', '生活百貨', '雜貨'],
    cards: {
      'ext-sinopac-sport': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: '大創／小北百貨／唐吉訶德門市支援 Apple Pay／Google Pay 最高 5%（$5,000 內 5%、月上限 350 豐點；至 2026/12/31）',
        conditionNote: '需達運動門檻',
      },
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: '小北百貨／生活百貨百大特店 UP 選最高 4.5%（月上限 5,000 點，任意選 3.5%；至 2026/12/31）',
      },
      'rec-feib-happyplus': {
        rateLabel: '最高 4%',
        rateValue: 4,
        merchants: '小北百貨／生活日用指定量販通路最高 4%（需設定遠銀帳戶自動扣繳；至 2026/12/31）',
        conditionNote: '需遠銀自扣',
      },
      'epay-jkopay': {
        rateLabel: '最高 3%',
        rateValue: 3,
        merchants: '大創／小北百貨／光南支援街口支付掃碼（需配台新街口卡或合作銀行帳戶；至 2026/12/31）',
        conditionNote: '需配台新／合作銀行',
      },
      'epay-pxpayplus': {
        rateLabel: '最高 3%',
        rateValue: 3,
        merchants: '合作生活百貨支援全支付掃碼（需配指定銀行帳戶扣款最高 3% 全點；至 2026/12/31）',
        conditionNote: '需配指定銀行帳戶',
      },
      'ext-scb-linebank': {
        rateLabel: '最高 2%',
        rateValue: 2,
        merchants: '大創／唐吉訶德／生活百貨一般消費 2% 現金回饋無上限',
      },
    },
  },
  {
    id: 'parking',
    label: '停車費／路邊停車',
    keywords: ['停車', '停車費', '路邊停車', 'utaggo', '車麻吉', 'autopass', '嘟嘟房', '台灣聯通', '停車場'],
    cards: {
      'ext-sinopac-sport': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: '合作停車場繳費機／App 支援 Apple Pay／Google Pay 最高 5%（$5,000 內 5%、月上限 350 豐點；至 2026/12/31）',
        conditionNote: '需達運動門檻',
      },
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: '車麻吉／uTagGo／指定交通停車百大特店 UP 選最高 4.5%（月上限 5,000 點；至 2026/12/31）',
      },
      'epay-easywallet': {
        rateLabel: '最高 3%',
        rateValue: 3,
        merchants: '悠遊付 App 繳納全台各縣市路邊停車費與合作停車場，搭配指定銀行帳戶／活動享回饋（至 2026/12/31）',
        conditionNote: '需配合作銀行帳戶',
      },
      'epay-jkopay': {
        rateLabel: '最高 3%',
        rateValue: 3,
        merchants: '街口支付 App 繳納全台路邊停車費與 uTagGo 扣款（需配台新街口卡或合作銀行帳戶；至 2026/12/31）',
        conditionNote: '需配台新／合作銀行',
      },
      'epay-ipassmoney': {
        rateLabel: '最高 2%',
        rateValue: 2,
        merchants: 'iPASS MONEY 生活繳費專區繳納全台路邊停車費，搭配聯邦／LINE Bank 活動享回饋（至 2026/12/31）',
        conditionNote: '需配合作銀行帳戶',
      },
    },
  },
  {
    id: 'utilities',
    label: '水電瓦斯／台電電費',
    keywords: ['電費', '台電', '台灣電力', '水費', '台水', '瓦斯費', '天然氣', '水電', '公用事業', '繳電費', '繳水費'],
    cards: {
      'epay-jkopay': {
        rateLabel: '最高 3%',
        rateValue: 3,
        merchants: '街口支付 App 繳台電電費／水費／瓦斯費（一般信用卡直繳多排除無回饋，建議配台新街口卡或合作銀行帳戶活動；至 2026/12/31）',
        conditionNote: '需配台新／合作銀行',
      },
      'epay-easywallet': {
        rateLabel: '最高 3%',
        rateValue: 3,
        merchants: '悠遊付生活繳費專區繳台電電費／水費／瓦斯費，搭配指定銀行帳戶或當期生活繳費加碼活動（至 2026/12/31）',
        conditionNote: '需配合作銀行帳戶',
      },
      'epay-ipassmoney': {
        rateLabel: '最高 2%',
        rateValue: 2,
        merchants: 'iPASS MONEY 生活繳費專區繳納台電電費／水費／瓦斯費，搭配聯邦／LINE Bank 合作活動享綠點回饋（至 2026/12/31）',
        conditionNote: '需配合作銀行帳戶',
      },
      'epay-taiwanpay': {
        rateLabel: '最高 2%',
        rateValue: 2,
        merchants: '台灣 Pay 掃描電費／水費／瓦斯費帳單 QR Code，享各公股銀行當期繳費加碼回饋（至 2026/12/31）',
        conditionNote: '需配公股銀行',
      },
    },
  },
  {
    id: 'easycard_topup',
    label: '悠遊卡自動加值',
    keywords: ['悠遊卡', '悠遊卡加值', '自動加值', 'easycard'],
    cards: {
      'rec-ubot-jihe': {
        rateLabel: '最高 10%',
        rateValue: 10,
        merchants: 'JCB 晶緻悠遊聯名卡每月 1 日 09:00 搶登錄（名額 37,000 名），自動加值 $500 享 10% 回饋（每卡每月上限 NT$50，每年限登錄 3 次；至 2026/12/31）',
        conditionNote: '每月 1 日搶登錄',
      },
      'rec-fubon-j': {
        rateLabel: '最高 10%',
        rateValue: 10,
        merchants: 'JCB 晶緻悠遊聯名卡每月 1 日 09:00 搶登錄，自動加值 $500 享 10%（每卡每月上限 NT$50，每年限登錄 3 次；至 2026/12/31）',
        conditionNote: '每月 1 日搶登錄',
      },
      'rec-esun-icash': {
        rateLabel: '最高 10%',
        rateValue: 10,
        merchants: 'JCB 卡別適用每月 1 日 09:00 搶登錄 10% 自動加值活動（每卡每月上限 NT$50，每年限登錄 3 次；至 2026/12/31）',
        conditionNote: '每月 1 日搶登錄',
      },
      'epay-easywallet': {
        rateLabel: '最高 3%',
        rateValue: 3,
        merchants: '悠遊付 App 連結 SuperCard 超級悠遊卡加值與自動加值，搭配指定銀行帳戶享加碼回饋（至 2026/12/31）',
        conditionNote: '需配合作銀行帳戶',
      },
    },
  },
  {
    id: 'medical',
    label: '醫院看診／醫療繳費',
    keywords: ['醫院', '看診', '醫療', '掛號費', '診所', '牙醫', '健檢', '醫指付'],
    cards: {
      'ext-sinopac-sport': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: '自費診所／牙醫／健檢中心（非公務醫療平台）支援 Apple Pay／Google Pay 最高 5%（$5,000 內 5%、月上限 350 豐點；公立／大型醫院多排除一般回饋；至 2026/12/31）',
        conditionNote: '限非公務醫療平台',
      },
      'epay-taiwanpay': {
        rateLabel: '最高 2%',
        rateValue: 2,
        merchants: '大型醫院臨櫃／繳費機掃描台灣 Pay 金融卡／帳戶，參與公股銀行不定期醫療繳費回饋（一般信用卡直刷醫院多排除無回饋；至 2026/12/31）',
        conditionNote: '需配公股銀行',
      },
      'epay-jkopay': {
        rateLabel: '最高 2%',
        rateValue: 2,
        merchants: '合作醫院／診所支援街口支付掃碼繳費，搭配合作銀行帳戶活動享回饋（至 2026/12/31）',
        conditionNote: '需配合作銀行帳戶',
      },
      'rec-esun-unicard': {
        rateLabel: '依院所認定',
        rateValue: 1,
        merchants: '一般大型醫院走 NCCC 公務醫療平台多無刷卡回饋；自費醫美／健檢／非公務平台診所可刷卡累積 e point 或分期（至 2026/12/31）',
        conditionNote: '多數醫院排除回饋',
      },
    },
  },
  {
    id: 'department_store',
    label: '百貨公司（遠東 SOGO／新光三越／遠百）',
    keywords: ['sogo', '遠東sogo', '廣三sogo', '新光三越', '遠百', '遠東百貨', '大遠百', '微風', '漢神', '京站', '101', '統一時代', '百貨', '百貨公司'],
    cards: {
      'ext-sinopac-sport': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: '遠東 SOGO／新光三越／微風／遠百等館內支援 Apple Pay／Google Pay 最高 5%（$5,000 內 5%、月上限 350 豐點；至 2026/12/31）',
        conditionNote: '需達運動門檻',
      },
      'rec-hsbc-liveplus': {
        rateLabel: '最高 4.88%',
        rateValue: 4.88,
        merchants: '全台指定百貨公司與購物中心直刷最高 4.88%（含自扣加碼，月上限 888 點；至 2026/12/31）',
      },
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: '新光三越／遠東 SOGO／遠百／微風／漢神百大特店 UP 選最高 4.5%（月上限 5,000 點，大額可刷 $14.2 萬；至 2026/12/31）',
      },
      'rec-taishin-richart': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '新光三越／遠東 SOGO／廣三 SOGO／遠百／微風／漢神切「大筆刷」享 3.3% 台新 Point 無上限（至 2026/12/31）',
      },
      'rec-cathay-cube': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '全台主要百貨公司（遠東 SOGO／新光三越／遠百／微風／漢神）切「樂饗購」最高 3.3% 小樹點無上限（至 2026/12/31）',
      },
    },
  },
  {
    id: 'insurance',
    label: '保險費／保費繳納',
    keywords: ['保險', '保費', '繳保費', '繳保險', '壽險', '產險', '車險', '旅平險'],
    cards: {
      'ext-ubot-mcard': {
        rateLabel: '最高 1.2%',
        rateValue: 1.2,
        merchants: '刷國內保險費享最高 1.2% 現金回饋（或單筆滿額登錄享分期 0 利率，上限依當期公告；至 2026/12/31）',
        conditionNote: '保費專用回饋',
      },
      'ext-scb-linebank': {
        rateLabel: '最高 1%',
        rateValue: 1,
        merchants: '保費扣款留意各保險公司排除規則，亦可搭配玉山數位保險卡 1.5% 無上限或聯邦幸福 M 卡 1.2%（至 2026/12/31）',
      },
      'rec-taishin-richart': {
        rateLabel: '分期 / 登錄加碼',
        rateValue: 1,
        merchants: '刷保費不定期享登錄滿額加碼或分期 0 利率（一般權益方案多排除保費；至 2026/12/31）',
        conditionNote: '須留意保費排除',
      },
    },
  },
  {
    id: 'overseas_online',
    label: '海外網購（日亞／美亞／iHerb）',
    keywords: ['amazon', '亞馬遜', 'iherb', 'asos', 'farfetch', '海外網購', '國外網購', '跨境網購'],
    cards: {
      'ext-chb-mygo': {
        rateLabel: '最高 6%',
        rateValue: 6,
        merchants: '日本／美國 Amazon、iHerb 等週末海外電商最高 6%（加碼上限 NT$300/月；可改搜「日本 Amazon」或「美國 Amazon」看幣別攻略，務必選原幣結帳；至 2026/12/31）',
        conditionNote: '週末加碼／選原幣結帳',
      },
      'ext-sinopac-dual': {
        rateLabel: '最高 6%',
        rateValue: 6,
        merchants: '日本／美國 Amazon、海外網購最高 6%（加碼上限 NT$800/月，務必選原幣別請款；至 2026/12/31）',
        conditionNote: '需達幣倍任務',
      },
      'ext-sinopac-jcb': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: '日本 Amazon（日亞）與美國 Amazon（美亞）外幣結帳皆享 5%（基本 2%＋特選網購 3% 上限 NT$300/期＝可刷 $10,000，須電子帳單＋永豐帳戶自扣；至 2027/03/31）',
        conditionNote: '需電子帳單＋永豐自扣',
      },
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: '日亞／美亞／淘寶／酷澎等海外電商百大特店 UP 選最高 4.5%（月上限 5,000 點，扣 1.5% 手續費淨賺 3%；至 2026/12/31）',
      },
      'rec-cathay-cube': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '日亞／美亞／iHerb 等海外網購切「玩數位」或「趣旅行」最高 3.3% 小樹點無上限（淨賺 1.8%；至 2026/12/31）',
      },
      'rec-taishin-richart': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '日亞／美亞／iHerb 海外線上電商切「數趣刷」或「玩旅刷」最高 3.3% 台新 Point 無上限（至 2026/12/31）',
      },
      'rec-esun-ubear': {
        rateLabel: '最高 3%',
        rateValue: 3,
        merchants: '美亞／iHerb 等海外網購享 3% 現金回饋當期直接折抵（加碼月上限 NT$200，可刷 $10,000；至 2026/12/31）',
      },
      'ext-scb-linebank': {
        rateLabel: '3% 無上限',
        rateValue: 3,
        merchants: '日亞／美亞／全球海外線上消費 3% 現金回饋無上限（扣 1.5% 手續費淨賺 1.5%，免切權益免登錄；至 2026/12/31）',
      },
    },
  },
  {
    id: 'general_ec',
    label: '國內網購平台（Yahoo／東森／樂天市場／Pinkoi／露天）',
    keywords: ['yahoo', 'yahoo購物', '東森購物', 'etmall', '樂天市場', 'pinkoi', '露天', '露天拍賣', '生活市集', '松果購物'],
    cards: {
      'ext-chb-mygo': {
        rateLabel: '最高 6%',
        rateValue: 6,
        merchants: 'Yahoo／東森／國內指定電商週末最高 6%（加碼上限 NT$300/月，平日基本 1%；至 2026/12/31）',
        conditionNote: '限週末加碼',
      },
      'ext-hncb-sny': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: 'Yahoo／東森／樂天市場／Pinkoi／露天等國內一般網購最高 5%（需設華南帳戶自扣與當期門檻；至 2026/12/31）',
      },
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: 'Yahoo／東森／指定網購平台或綁行動支付 UP 選最高 4.5%（月上限 5,000 點；至 2026/12/31）',
      },
      'rec-taishin-richart': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '國內各大網購平台切「數趣刷」最高 3.3% 台新 Point 無上限（至 2026/12/31）',
      },
      'rec-cathay-cube': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '指定網購平台切「玩數位」最高 3.3% 小樹點無上限（至 2026/12/31）',
      },
      'rec-esun-ubear': {
        rateLabel: '3%',
        rateValue: 3,
        merchants: 'Yahoo／東森／樂天市場／Pinkoi／露天不限特定平台網購一律 3% 當期折抵（月上限 NT$200，可刷 $10,000；至 2026/12/31）',
      },
      'ext-scb-linebank': {
        rateLabel: '2% 無上限',
        rateValue: 2,
        merchants: '不限網購平台國內線上消費一律 2% 現金回饋無上限，免切權益免登錄',
      },
    },
  },
  {
    id: 'travel_tickets',
    label: '旅遊票券／訂房平台（Klook／KKday／Agoda）',
    keywords: ['klook', 'kkday', 'agoda', 'booking', 'trip.com', '易遊網', '雄獅', '可樂旅遊', '旅遊票券', '訂房', '旅遊'],
    cards: {
      'ext-sinopac-dawho': {
        rateLabel: '最高 7%',
        rateValue: 7,
        merchants: 'Klook／KKday／Agoda／Booking／旅行社最高 7%（大戶等級月均餘額 $10 萬，加碼上限 NT$300/月；至 2026/12/31）',
        conditionNote: '需大戶等級',
      },
      'ext-ubot-mcard': {
        rateLabel: '最高 6%',
        rateValue: 6,
        merchants: 'Klook／KKday／Agoda／旅行社指定旅遊通路最高 6%（加碼上限 NT$300/月，可刷約 $5,000；至 2026/12/31）',
      },
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: 'Klook／KKday／Agoda／Trip.com／雄獅／易遊網百大特店 UP 選最高 4.5%（月上限 5,000 點；至 2026/12/31）',
      },
      'rec-taishin-richart': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: 'Klook／KKday／Agoda／Booking／Trip.com 切「玩旅刷」最高 3.3% 台新 Point 無上限（至 2026/12/31）',
      },
      'rec-cathay-cube': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: 'Klook／KKday／Agoda／Booking／Trip.com 切「趣旅行」最高 3.3% 小樹點無上限（至 2026/12/31）',
      },
    },
  },
  {
    id: 'watsons',
    label: '屈臣氏',
    keywords: ['屈臣氏', 'watsons'],
    cards: {
      'ext-sinopac-sport': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: '屈臣氏門市 Apple Pay／Google Pay 最高 5%（$5,000 內 5%、上限 350 豐點/月；至 2026/12/31）',
        conditionNote: '需達運動門檻',
      },
      'rec-sinopac-daway': {
        rateLabel: '最高 6%',
        rateValue: 6,
        merchants: '屈臣氏支援 LINE Pay 結帳最高 6%（至 2026/12/31）',
        conditionNote: '含新戶',
      },
      'epay-jkopay': {
        rateLabel: '最高 6%',
        rateValue: 6,
        merchants: '屈臣氏支援街口支付掃碼（需配台新街口卡或台新／王道／合庫帳戶）',
        conditionNote: '需配台新／合作銀行',
      },
      'ext-hncb-sny': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: '屈臣氏綁定 LINE Pay／街口／悠遊付最高 5%（需設華南帳戶自扣；至 2026/12/31）',
      },
      'rec-hsbc-liveplus': {
        rateLabel: '最高 4.88%',
        rateValue: 4.88,
        merchants: '屈臣氏／藥妝購物通路直刷最高 4.88%（至 2026/12/31）',
      },
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: '屈臣氏直刷或綁 LINE Pay／街口（百大特店 UP 選最高 4.5%，月上限 5,000 點；至 2026/12/31）',
      },
      'ext-kgi-mobuy': {
        rateLabel: '最高 4%',
        rateValue: 4,
        merchants: '屈臣氏綁 Apple Pay／LINE Pay／街口最高 4%（每月登錄＋滿 $3,000，加碼上限 300 點/月）',
      },
      'rec-cathay-cube': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '屈臣氏切「樂饗購」直刷最高 3.3% 小樹點無上限（至 2026/12/31）',
      },
      'rec-taishin-richart': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '屈臣氏切「天天刷」最高 3.3% 無上限（至 2026/12/31）',
      },
    },
  },
  {
    id: 'cosmed',
    label: '康是美',
    keywords: ['康是美', 'cosmed'],
    cards: {
      'rec-ctbc-uniopen': {
        rateLabel: '最高 11%',
        rateValue: 11,
        merchants: '康是美跨品牌最高 11%（集團+2%上限500點、踩點+4%上限500點、icash Pay+4%上限150點/月）',
      },
      'epay-icashpay': {
        rateLabel: '最高 11%',
        rateValue: 11,
        merchants: '康是美綁 icash Pay（需配中信 uniopen 或元大／第一／華南／兆豐指定活動）',
        conditionNote: '需配中信／指定銀行',
      },
      'rec-hsbc-liveplus': {
        rateLabel: '最高 4.88%',
        rateValue: 4.88,
        merchants: '康是美直刷最高 4.88%（至 2026/12/31）',
      },
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: '康是美（百大特店 UP 選最高 4.5%，月上限 5,000 點；至 2026/12/31）',
      },
      'rec-cathay-cube': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '康是美切「樂饗購」最高 3.3% 小樹點無上限（至 2026/12/31）',
      },
    },
  },
  {
    id: 'drugstore',
    label: '藥妝美妝生活百貨',
    keywords: ['寶雅', 'poya', '日藥本舖', '松本清', '藥妝', 'tomod', '小三美日', '美妝', 'sephora'],
    cards: {
      'ext-sinopac-sport': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: '寶雅／日藥本舖／松本清／Tomod\'s 等藥妝門市 Apple Pay／Google Pay 最高 5%（$5,000 內 5%、上限 350 豐點/月；至 2026/12/31）',
        conditionNote: '需達運動門檻',
      },
      'rec-hsbc-liveplus': {
        rateLabel: '最高 4.88%',
        rateValue: 4.88,
        merchants: '寶雅／屈臣氏／康是美／日藥本舖／松本清等指定購物最高 4.88%（月上限 888 點；至 2026/12/31）',
      },
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: '寶雅／屈臣氏／康是美／日藥本舖／松本清（百大特店 UP 選最高 4.5%，月上限 5,000 點；至 2026/12/31）',
      },
      'rec-cathay-cube': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '寶雅／藥妝切「樂饗購」最高 3.3% 無上限（至 2026/12/31）',
      },
      'rec-taishin-richart': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '寶雅／藥妝切「天天刷」最高 3.3% 無上限（至 2026/12/31）',
      },
    },
  },
  {
    id: 'cinema',
    label: '各大連鎖影城',
    keywords: ['影城', '電影', '威秀', '國賓', '秀泰', '新光影城', '美麗華', 'in89', '喜樂時代', '喜滿客', '真善美'],
    cards: {
      'ext-kgi-mofun': {
        rateLabel: '最高 50%',
        rateValue: 50,
        merchants: '威秀、國賓、秀泰、新光影城、美麗華、in89、喜樂時代等連鎖影城最高 50% 現金點（當期需消費滿 $3,000；至 2026/12/31）',
        conditionNote: '需滿低消 $3,000',
      },
      'ext-sinopac-dawho': {
        rateLabel: '最高 7%',
        rateValue: 7,
        merchants: '全台影城（威秀／國賓／秀泰／新光／美麗華／喜樂時代）最高 7%（大戶等級，加碼上限 NT$300/月；至 2026/12/31）',
        conditionNote: '需大戶等級',
      },
      'ext-sinopac-sport': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: '各大影城現場支援 Apple Pay／Google Pay 最高 5%（$5,000 內 5%、上限 350 豐點/月；至 2026/12/31）',
        conditionNote: '需達運動門檻',
      },
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: '威秀／國賓／秀泰／新光／美麗華等指定影城（百大特店 UP 選最高 4.5%，月上限 5,000 點；至 2026/12/31）',
      },
      'rec-taishin-richart': {
        rateLabel: '最高 3.8%',
        rateValue: 3.8,
        merchants: '各大影城購票切「玩樂刷／好饗刷」最高 3.8%（至 2026/12/31）',
      },
      'rec-cathay-cube': {
        rateLabel: '最高 3.3%',
        rateValue: 3.3,
        merchants: '威秀／國賓／秀泰／新光／美麗華等影城切「樂饗購」最高 3.3% 無上限（至 2026/12/31）',
      },
    },
  },
  {
    id: 'boba',
    label: '手搖飲品',
    keywords: [
      '50嵐',
      '五十嵐',
      '手搖',
      '飲料',
      '麻古',
      '迷客夏',
      '可不可',
      '得正',
      '清心',
      '清心福全',
      '龜記',
      '五桐號',
      '鶴茶樓',
      '茶湯會',
      '一沐日',
      'coco',
      '都可',
      '大苑子',
      '萬波',
      '烏弄',
      '八曜',
      '八曜和茶',
      '再睡5分鐘',
    ],
    cards: {
      'ext-tcb-kanahei': {
        rateLabel: '最高 11%',
        rateValue: 11,
        merchants: '50嵐／手搖店支援 LINE Pay／街口／台灣 Pay／悠遊付最高 11%（當期一般消費須滿 NT$2,999，行動支付加碼上限 NT$100/月；至 2026/12/31）',
        conditionNote: '需滿 $2,999／上限 $100',
      },
      'ext-first-ileo': {
        rateLabel: '最高 10%',
        rateValue: 10,
        merchants: '50嵐／各大手搖店支援 LINE Pay／街口最高 10%（至 2026/12/31）',
        conditionNote: '含新戶',
      },
      'ext-tcbbank-mysense': {
        rateLabel: '最高 10%',
        rateValue: 10,
        merchants: '手搖飲支援 LINE Pay／街口最高 10%（需當期一般消費滿額）',
      },
      'rec-sinopac-daway': {
        rateLabel: '最高 6%',
        rateValue: 6,
        merchants: '50嵐／各大手搖店支援 LINE Pay 最高 6%（至 2026/12/31）',
        conditionNote: '含新戶',
      },
      'epay-jkopay': {
        rateLabel: '最高 6%',
        rateValue: 6,
        merchants: '50嵐／手搖店支援街口支付掃碼（需配台新街口卡或台新／王道／合庫帳戶）',
        conditionNote: '需配台新／合作銀行',
      },
      'epay-easywallet': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: '手搖飲支援悠遊付掃碼最高 5%（週五會員日疊加合作銀行回饋）',
        conditionNote: '需配合作銀行',
      },
      'epay-taiwanpay': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: '手搖飲支援 TWQR／台灣 Pay 掃碼最高 5%（需配公股／合作銀行帳戶或卡）',
        conditionNote: '需配公股／合作銀行',
      },
      'ext-hncb-sny': {
        rateLabel: '最高 5%',
        rateValue: 5,
        merchants: '50嵐／手搖飲支援 LINE Pay／街口／悠遊付／台灣 Pay 最高 5%（至 2026/12/31）',
      },
      'rec-esun-unicard': {
        rateLabel: '最高 4.5%',
        rateValue: 4.5,
        merchants: '50嵐／手搖飲綁 LINE Pay／街口／全支付／悠遊付（百大特店 UP 選最高 4.5%，月上限 5,000 點）',
      },
      'ext-kgi-mobuy': {
        rateLabel: '最高 4%',
        rateValue: 4,
        merchants: '手搖飲綁 LINE Pay／街口／悠遊付最高 4%（每月登錄＋滿 $3,000，加碼上限 300 點/月）',
      },
      'rec-esun-ubear': {
        rateLabel: '3%',
        rateValue: 3,
        merchants: '50嵐／手搖飲支援 LINE Pay／街口支付 3%（當期帳單直接折抵）',
      },
    },
  },
];

function findMatchedLifestyleCategory(rawQuery: string): LifestyleCategoryDef | null {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return null;
  const compact = q.replace(/\s+/g, '');
  const isUberEats = compact.includes('ubereat');
  const isPetHospital = compact.includes('動物') || compact.includes('寵物') || compact.includes('獸醫');
  for (const cat of LIFESTYLE_CATEGORIES) {
    if (cat.id === 'medical' && isPetHospital) {
      continue;
    }
    if (
      cat.keywords.some((kw) => {
        const kwLower = kw.toLowerCase();
        if ((cat.id === 'transit' || cat.id === 'ridehail') && kwLower === 'uber' && isUberEats) {
          return false;
        }
        if (cat.id === 'okmart' && kwLower === 'ok') {
          return compact === 'ok';
        }
        return (
          q.includes(kwLower) ||
          compact.includes(kwLower.replace(/\s+/g, ''))
        );
      })
    ) {
      return cat;
    }
  }
  return null;
}

function findMatchedRestaurant(rawQuery: string): FamousRestaurantDef | null {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return null;
  const compact = q.replace(/\s+/g, '');
  for (const r of FAMOUS_RESTAURANTS) {
    if (
      r.keywords.some(
        (kw) =>
          q.includes(kw.toLowerCase()) ||
          compact.includes(kw.toLowerCase().replace(/\s+/g, ''))
      )
    ) {
      return r;
    }
  }
  return null;
}

function expandQueryTokens(rawQuery: string): string[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];
  const tokens = new Set<string>([q]);
  const compact = q.replace(/\s+/g, '');
  tokens.add(compact);
  for (const [alias, targets] of Object.entries(MERCHANT_QUERY_ALIASES)) {
    if (q.includes(alias) || compact.includes(alias)) {
      for (const t of targets) tokens.add(t);
    }
  }
  return [...tokens];
}

export interface OwnedWalletFallbackCard {
  id: string;
  bankName: string;
  cardName: string;
  network?: 'VISA' | 'JCB' | 'Mastercard' | 'AMEX';
  theme: 'ocean' | 'midnight' | 'emerald' | 'crimson' | 'gold' | 'violet' | 'titanium';
  note?: string;
}

export interface WalletCardRewardInfo {
  rateLabel: string;
  rateValue: number;
  summary: string;
}

const WEEKDAY_ZH = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'] as const;

function applyDayOfWeekRules(
  cardId: string,
  scenario: string,
  entry: ScenarioDetailEntry,
  referenceDate: Date
): ScenarioDetailEntry {
  const day = referenceDate.getDay();
  const dayOfMonth = referenceDate.getDate();
  const isWeekend = day === 0 || day === 6;
  const isEvenDay = dayOfMonth % 2 === 0;
  const todayLabel = WEEKDAY_ZH[day];

  if (cardId === 'ext-chb-mygo' && /網購|amazon|日亞|美亞|海外/i.test(`${scenario} ${entry.merchants}`)) {
    if (isWeekend) {
      return {
        ...entry,
        rateLabel: '今日週末 6%',
        rateValue: 6,
        conditionNote: `今日${todayLabel}享週末 6%`,
      };
    }
    return {
      ...entry,
      rateLabel: '平日 1%',
      rateValue: 1,
      conditionNote: `6% 限週末（今日${todayLabel}）`,
      merchants: `平日僅基本 1%（週六／日刷指定電商才享最高 6%，上限 NT$300/月）· ${entry.merchants}`,
    };
  }

  if (cardId === 'ext-taishin-tk3c' && scenario !== '一般消費' && /燦坤/.test(`${scenario} ${entry.merchants}`)) {
    if (isWeekend) {
      return {
        ...entry,
        rateLabel: '今日週末 2% 無上限',
        rateValue: 2,
        conditionNote: `今日${todayLabel}享週末 2%`,
      };
    }
    return {
      ...entry,
      rateLabel: '平日 1% 無上限',
      rateValue: 1,
      conditionNote: `2% 限週末（今日${todayLabel}）`,
    };
  }

  if (cardId === 'ext-ctbc-cpc' && scenario !== '一般消費' && /中油/.test(`${scenario} ${entry.merchants}`)) {
    if (day === 1) {
      return {
        ...entry,
        rateLabel: '今日週一 6.8%',
        rateValue: 6.8,
        conditionNote: '今日週一中油 Pay 加碼日',
      };
    }
    return {
      ...entry,
      rateLabel: '最高 4.8%',
      rateValue: 4.8,
      conditionNote: `6.8% 限週一儲值（今日${todayLabel}）`,
    };
  }

  if (cardId === 'ext-cathay-formosa' && scenario !== '一般消費' && /台塑|台亞|福懋|西歐/.test(`${scenario} ${entry.merchants}`)) {
    if (day === 3) {
      return {
        ...entry,
        rateLabel: '今日週三約 6%',
        rateValue: 6,
        conditionNote: '今日週三滿 25L 加碼日',
      };
    }
    return {
      ...entry,
      rateLabel: '約 4%（降$1.2/L）',
      rateValue: 4,
      conditionNote: `6% 限週三滿 25L（今日${todayLabel}）`,
    };
  }

  if (cardId === 'ext-ubot-npc' && scenario !== '一般消費' && /全國/.test(`${scenario} ${entry.merchants}`)) {
    if (day === 2) {
      return {
        ...entry,
        rateLabel: '今日週二約 6%',
        rateValue: 6,
        conditionNote: '今日週二最高降 $1.8/L',
      };
    }
    return {
      ...entry,
      rateLabel: '約 4.3%（降$1.3/L）',
      rateValue: 4.3,
      conditionNote: `6% 限週二（今日${todayLabel}）`,
    };
  }

  if (cardId === 'ext-dbs-pchome' && /pchome|網購/i.test(`${scenario} ${entry.merchants}`)) {
    if (day === 4) {
      return {
        ...entry,
        rateLabel: '今日週四 6%',
        rateValue: 6,
        conditionNote: '今日週四 PChome 加碼日',
      };
    }
    return {
      ...entry,
      rateLabel: '最高 4%',
      rateValue: 4,
      conditionNote: `6% 限週四（今日${todayLabel}）`,
    };
  }

  if (cardId === 'ext-ubot-linepoint' && /line pay/i.test(`${scenario} ${entry.merchants}`)) {
    if (isEvenDay) {
      return {
        ...entry,
        rateLabel: '今日偶數日 6%',
        rateValue: 6,
        conditionNote: `今日 ${dayOfMonth} 號（偶數日加碼）`,
      };
    }
    return {
      ...entry,
      rateLabel: '最高 2%',
      rateValue: 2,
      conditionNote: `偶數日才享加碼（今日 ${dayOfMonth} 號）`,
    };
  }

  if (cardId === 'ext-linebank-fastpoint') {
    if (isWeekend) {
      return {
        ...entry,
        rateLabel: '今日週末 4%',
        rateValue: 4,
        conditionNote: `今日${todayLabel}享週末 4%`,
      };
    }
    return {
      ...entry,
      rateLabel: '最高 3%',
      rateValue: 3,
      conditionNote: `4% 限週末／午餐時段（今日${todayLabel}）`,
    };
  }

  return entry;
}

export function searchRewardCards<
  TCard extends RewardLookupResultItem['card'],
>(
  pool: TCard[],
  query: string,
  activeScenarios: string[],
  isOwnedCheck: (card: TCard) => boolean,
  ownedWalletCards: OwnedWalletFallbackCard[] = [],
  walletRewardLookup?: (cardName: string, note?: string) => WalletCardRewardInfo,
  referenceDate: Date = new Date()
): {
  ownedMatches: (RewardLookupResultItem & { card: TCard })[];
  unownedMatches: (RewardLookupResultItem & { card: TCard })[];
} {
  const trimmedQuery = query.trim();
  if (trimmedQuery.length > 0 && !/[\p{L}\p{N}]/u.test(trimmedQuery)) {
    return { ownedMatches: [], unownedMatches: [] };
  }
  const tokens = expandQueryTokens(query);
  const matchedGas = findMatchedGasStation(query);
  const matchedLifestyle = matchedGas ? null : findMatchedLifestyleCategory(query);
  const matchedRestaurant =
    matchedGas || matchedLifestyle ? null : findMatchedRestaurant(query);
  const results: (RewardLookupResultItem & { card: TCard })[] = [];

  for (const card of pool) {
    let bestDetail: {
      scenario: string;
      entry: ScenarioDetailEntry;
    } | null = null;

    if (matchedGas) {
      const gasEntry = matchedGas.cards[card.id];
      if (gasEntry) {
        bestDetail = {
          scenario: matchedGas.label,
          entry: gasEntry,
        };
      }
    } else if (matchedLifestyle) {
      const lifeEntry = matchedLifestyle.cards[card.id];
      if (lifeEntry) {
        const cleanQ = query.trim();
        const shouldEchoBrand =
          cleanQ.length >= 2 &&
          !lifeEntry.merchants.startsWith('限') &&
          !lifeEntry.merchants.toLowerCase().includes(cleanQ.toLowerCase());
        bestDetail = {
          scenario: matchedLifestyle.label,
          entry: shouldEchoBrand
            ? { ...lifeEntry, merchants: `${cleanQ}適用 · ${lifeEntry.merchants}` }
            : lifeEntry,
        };
      }
    } else if (matchedRestaurant) {
      const special = matchedRestaurant.specialCardOverrides?.[card.id];
      if (special) {
        bestDetail = {
          scenario: matchedRestaurant.name,
          entry: special,
        };
      } else if (matchedRestaurant.cubeBirthday10 && card.id === 'rec-cathay-cube') {
        bestDetail = {
          scenario: '慶生月 10% / 平常 3.3%',
          entry: {
            merchants: `${matchedRestaurant.name}（限當月壽星切「慶生月」享 10% 小樹點無上限；非壽星平日切「樂饗購」僅 3.3%，不含百貨店與 inline；至 2026/12/31）`,
            rateLabel: '壽星 10% / 平常 3.3%',
            rateValue: 6.8,
            conditionNote: '限當月壽星切慶生月',
          },
        };
      } else if (
        matchedRestaurant.uniGroup &&
        (card.id === 'rec-ctbc-uniopen' || card.id === 'epay-icashpay')
      ) {
        const base = getScenarioDetail(card, '餐飲外送');
        if (base) {
          bestDetail = {
            scenario: matchedRestaurant.categoryLabel,
            entry: {
              ...base,
              merchants: `${matchedRestaurant.name} · ${base.merchants}`,
            },
          };
        }
      } else if (UNIVERSAL_RESTAURANT_CARD_IDS.has(card.id)) {
        const diningEntry =
          getScenarioDetail(card, '餐飲外送') ??
          getScenarioDetail(card, '一般消費');
        if (diningEntry) {
          bestDetail = {
            scenario: matchedRestaurant.categoryLabel,
            entry: {
              ...diningEntry,
              merchants: `${matchedRestaurant.name}適用 · ${diningEntry.merchants}`,
            },
          };
        }
      }
    } else if (tokens.length > 0) {
      const cardMeta = `${card.bankName} ${card.cardName}`.toLowerCase();
      const cardMatchesName = tokens.some((t) => cardMeta.includes(t));
      let bestDirectDetail: { scenario: string; entry: ScenarioDetailEntry } | null = null;
      let bestNameFallbackDetail: { scenario: string; entry: ScenarioDetailEntry } | null = null;

      for (const sc of card.scenarios) {
        const entry = getScenarioDetail(card, sc);
        if (!entry) continue;
        const haystack = `${sc} ${entry.merchants}`.toLowerCase();
        const matchesScenarioOrMerchant = tokens.some((t) =>
          haystack.includes(t)
        );
        if (matchesScenarioOrMerchant) {
          if (!bestDirectDetail || entry.rateValue > bestDirectDetail.entry.rateValue) {
            bestDirectDetail = { scenario: sc, entry };
          }
        } else if (cardMatchesName) {
          if (!bestNameFallbackDetail || entry.rateValue > bestNameFallbackDetail.entry.rateValue) {
            bestNameFallbackDetail = { scenario: sc, entry };
          }
        }
      }
      bestDetail = bestDirectDetail ?? bestNameFallbackDetail;
    } else {
      for (const sc of activeScenarios) {
        if (sc === '交通') {
          const transitCat = LIFESTYLE_CATEGORIES.find((c) => c.id === 'transit');
          const transitEntry = transitCat?.cards[card.id];
          if (transitEntry && (!bestDetail || transitEntry.rateValue > bestDetail.entry.rateValue)) {
            bestDetail = { scenario: '高鐵／交通', entry: transitEntry };
          }
          continue;
        }
        if (!card.scenarios.includes(sc)) continue;
        const entry = getScenarioDetail(card, sc);
        if (!entry) continue;
        if (!bestDetail || entry.rateValue > bestDetail.entry.rateValue) {
          bestDetail = { scenario: sc, entry };
        }
      }
    }

    if (!bestDetail) continue;

    const adjustedEntry = applyDayOfWeekRules(
      card.id,
      bestDetail.scenario,
      bestDetail.entry,
      referenceDate
    );

    const tip =
      tokens.length > 0 || matchedGas || matchedLifestyle || matchedRestaurant
        ? adjustedEntry.merchants
        : (card.editorReview?.prosTips?.[0] ??
          card.highlights[0] ??
          adjustedEntry.merchants);

    results.push({
      card,
      matchedScenario: bestDetail.scenario,
      merchants: adjustedEntry.merchants,
      rateLabel: adjustedEntry.rateLabel,
      rateValue: adjustedEntry.rateValue,
      conditionNote: adjustedEntry.conditionNote,
      tip,
      owned: isOwnedCheck(card),
    });
  }

  // Wallet fallback: ensure any card in the user's personal wallet that isn't in the featured pool
  // still shows up when its name/bank/note matches the search query (e.g. legacy or custom cards).
  if (tokens.length > 0 && ownedWalletCards.length > 0) {
    const matchedOwnedNames = new Set(
      results
        .filter((r) => r.owned)
        .map((r) => `${r.card.bankName}::${r.card.cardName}`.toLowerCase())
    );
    const seenFallback = new Set<string>();

    for (const wc of ownedWalletCards) {
      const key = `${wc.bankName}::${wc.cardName}`.toLowerCase();
      if (matchedOwnedNames.has(key) || seenFallback.has(key)) continue;
      const haystack = `${wc.bankName} ${wc.cardName} ${wc.note ?? ''}`.toLowerCase();
      const matched =
        tokens.some((t) => haystack.includes(t)) ||
        (matchedGas &&
          (haystack.includes('加油') ||
            (matchedGas.id === 'cpc' && haystack.includes('中油'))));
      if (!matched) continue;
      seenFallback.add(key);

      const resolved: WalletCardRewardInfo = walletRewardLookup
        ? walletRewardLookup(wc.cardName, wc.note)
        : (() => {
            const fallbackRateMatch = (wc.note ?? '').match(/(\d+(?:\.\d+)?)%/);
            const rv = fallbackRateMatch
              ? Number.parseFloat(fallbackRateMatch[1]) || 1
              : 1;
            const rl = fallbackRateMatch
              ? `最高 ${fallbackRateMatch[1]}%`
              : '國內約 1%';
            const summary =
              wc.note?.trim() ||
              '一般消費約 0.5%～1% 基礎回饋，特定加碼活動請以發卡銀行當期公告為準';
            return { rateLabel: rl, rateValue: rv, summary };
          })();

      const { rateValue, rateLabel, summary: noteText } = resolved;

      results.push({
        card: {
          id: `wallet-${wc.id}`,
          rank: 999,
          bankName: wc.bankName,
          cardName: wc.cardName,
          network: wc.network ?? 'VISA',
          theme: wc.theme,
          rewardHeadline: rateLabel,
          scenarios: ['一般消費'],
          highlights: [noteText],
          officialApplyUrl: 'https://www.google.com/search?q=' + encodeURIComponent(`${wc.bankName} ${wc.cardName}`),
        } as TCard,
        matchedScenario:
          matchedGas?.label ??
          matchedLifestyle?.label ??
          matchedRestaurant?.name ??
          '我的卡夾',
        merchants: noteText,
        rateLabel,
        rateValue,
        tip: noteText,
        owned: true,
      });
    }
  }

  results.sort(
    (a, b) => b.rateValue - a.rateValue || a.card.rank - b.card.rank
  );

  return {
    ownedMatches: results.filter((r) => r.owned),
    unownedMatches: results.filter((r) => !r.owned),
  };
}
