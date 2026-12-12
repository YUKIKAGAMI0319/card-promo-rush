export interface CatalogCardRewardInfo {
  rateLabel: string;
  rateValue: number;
  summary: string;
}

/**
 * Comprehensive 2026 reward lookup for Taiwan bank catalog cards not already covered
 * by the featured scenario pool, eliminating generic "依發卡行公告" placeholders.
 */
const EXACT_CARD_REWARDS: Record<string, CatalogCardRewardInfo> = {
  // 004 臺灣銀行
  '臺銀一卡通鈦金商旅卡': { rateLabel: '最高 2%', rateValue: 2, summary: '國內一般 1%～1.2%、海外最高 2% 現金回饋，附一卡通功能' },
  '臺銀綠行卡': { rateLabel: '最高 5%', rateValue: 5, summary: '達 3 任務享綠色消費／高鐵台鐵／一卡通自動加值 5%（舊戶上限 $300、新戶 $500/月）' },
  '臺銀金采卡': { rateLabel: '最高 1.2%', rateValue: 1.2, summary: '國內一般消費 0.6%～1.2% 現金回饋，免年費門檻單純' },
  '臺銀導盲犬認同卡': { rateLabel: '最高 1%', rateValue: 1, summary: '一般消費享現金回饋或公益提撥 0.375% 捐助導盲犬協會' },
  '臺銀白金商旅卡': { rateLabel: '最高 1.5%', rateValue: 1.5, summary: '國內一般 0.6%～1%、海外最高 1.5% 現金回饋與旅平險' },
  '臺銀一卡通達人卡': { rateLabel: '最高 1.2%', rateValue: 1.2, summary: '國內外一般消費現金回饋，附一卡通大眾交通自動加值' },

  // 005 土地銀行
  '土銀 Do Do 運動卡': { rateLabel: '最高 2%', rateValue: 2, summary: '運動健身與指定通路紅利／現金回饋最高 2%' },
  '土銀 icash2.0 聯名鈦金卡': { rateLabel: '最高 1.5%', rateValue: 1.5, summary: '國內外消費累積 OPENPOINT 與 icash2.0 自動加值活動' },
  '土銀羽麟閃耀卡': { rateLabel: '最高 2%', rateValue: 2, summary: '國內一般 1%、海外 2% 現金回饋，支持台灣羽球運動' },
  '土銀麟洋羽球認同卡': { rateLabel: '最高 1.5%', rateValue: 1.5, summary: '一般消費現金回饋並提撥公益回饋金支持羽球發展' },
  '土銀白金商旅卡': { rateLabel: '最高 1.5%', rateValue: 1.5, summary: '國內 0.6%～1%、海外 1.5% 現金回饋與商務旅平險' },

  // 006 合庫商銀
  '合庫 i 享樂生活卡': { rateLabel: '最高 6%', rateValue: 6, summary: '國內 1%、海外 2%，當期滿 $2,999 享外送／行動支付／加油／藥妝等加碼 5%（上限 $300/月）' },
  '合庫 i 運動卡': { rateLabel: '最高 5.5%', rateValue: 5.5, summary: '健身／運動用品／綠色交通達門檻最高 5.5% 現金回饋（上限 $300/月）' },
  '合庫 VISA 御璽房貸卡': { rateLabel: '最高 1.2%', rateValue: 1.2, summary: '合庫房貸戶專屬卡，一般消費 1%～1.2% 現金回饋' },
  '合庫卡娜赫拉 icash 聯名卡（夢想鑽現）': { rateLabel: '最高 3%', rateValue: 3, summary: '國內 1%、海外 2%，行動支付／網購指定通路加碼最高 3%' },
  '合庫樂活卡': { rateLabel: '最高 6%', rateValue: 6, summary: '台鐵／高鐵／藥妝／有機商店加碼 5%（合計最高 6%，需達當期門檻）' },
  '合庫利 High 卡': { rateLabel: '最高 2%', rateValue: 2, summary: '國內 1%、海外 2% 現金回饋無上限' },
  '合庫世界卡': { rateLabel: '最高 2.2%', rateValue: 2.2, summary: '國內 1%、海外 2.2% 現金回饋，附機場貴賓室與接送禮遇' },
  '合庫無限卡': { rateLabel: '最高 2.2%', rateValue: 2.2, summary: '國內 1%、海外 2.2% 現金回饋，附機場貴賓室與免費停車' },

  // 007 第一銀行
  '一銀 icash 聯名卡': { rateLabel: '最高 5%', rateValue: 5, summary: '指定餐飲／網購／icash Pay 消費最高 5% OPENPOINT 回饋' },
  '一銀 JCB 信用卡': { rateLabel: '最高 10%', rateValue: 10, summary: '支援每月 1 日 JCB 晶緻悠遊自動加值 10% 搶登錄，一般消費 1%' },
  '一銀 Wonderful 星璨卡': { rateLabel: '最高 2%', rateValue: 2, summary: '指定行動支付／網購／量販最高 2% 現金回饋（每月上限 $500）' },
  '一銀一卡通聯名卡': { rateLabel: '最高 1.5%', rateValue: 1.5, summary: '日常消費現金回饋與一卡通交通自動加值優惠' },
  '一銀悠遊聯名卡': { rateLabel: '最高 1.5%', rateValue: 1.5, summary: '日常消費紅利／現金回饋，附悠遊卡自動加值功能' },
  '一銀桃園市市民卡聯名卡': { rateLabel: '最高 2%', rateValue: 2, summary: '桃園市民專屬交通／繳費與一般消費最高 2% 紅利回饋' },
  '一銀桃園市認同卡': { rateLabel: '最高 2%', rateValue: 2, summary: '桃園指定通路與一般消費最高 2% 紅利回饋' },
  '一銀綠活卡': { rateLabel: '最高 5%', rateValue: 5, summary: '台鐵／高鐵／綠色商店與自動加值達門檻最高 5% 現金回饋' },
  '一銀義享天地聯名卡': { rateLabel: '最高 4%', rateValue: 4, summary: '高雄義享時尚廣場館內消費最高 4% 回饋與免費停車' },
  '一銀鈦金商旅卡': { rateLabel: '最高 3.2%', rateValue: 3.2, summary: '海外外幣消費最高 3.2%、國內 0.6%～1% 現金回饋' },
  '一銀 GLORY+ 世界卡': { rateLabel: '最高 2.5%', rateValue: 2.5, summary: '海外消費最高 2.5%、附機場貴賓室與接送禮遇' },
  '一銀御璽商旅卡': { rateLabel: '最高 2.5%', rateValue: 2.5, summary: '海外消費最高 2.5%、國內一般消費現金回饋' },

  // 008 華南銀行
  '華南 JCB 信用卡': { rateLabel: '最高 10%', rateValue: 10, summary: '支援每月 JCB 悠遊自動加值 10% 搶登錄，一般消費紅利累積' },
  '華南 OPENPOINT 超級點數聯名卡': { rateLabel: '最高 3%', rateValue: 3, summary: '一般消費累積 OPENPOINT，統一指定通路享點數加倍' },
  '華南 Rich+ 富家卡': { rateLabel: '最高 4%', rateValue: 4, summary: '依華南資產等級享國內最高 2%～4% 儲蓄點數回饋' },
  '華南嘟嘟房聯名卡': { rateLabel: '最高 1.5%', rateValue: 1.5, summary: '嘟嘟房市區免費停車時數與日常加油／消費紅利回饋' },
  '華南美饌世界卡': { rateLabel: '最高 3%', rateValue: 3, summary: '指定餐飲與海外消費紅利加倍（約 2%～3%），附機場貴賓室' },
  '華南美饌紅利卡': { rateLabel: '最高 3%', rateValue: 3, summary: '餐廳與海外消費紅利最高 3 倍（約 1.5%～3% 等值回饋）' },
  '華南超鑽現金回饋卡': { rateLabel: '最高 4%', rateValue: 4, summary: '達條件享國內 2%、海外 4% 現金回饋（加碼上限 NT$2,000/月）' },
  '華南超鑽現金回饋無限卡': { rateLabel: '最高 4%', rateValue: 4, summary: '國內 2%、海外最高 4% 現金回饋，附頂級機場接送與貴賓室' },
  '華南 Love 晶緻悠遊聯名卡': { rateLabel: '最高 10%', rateValue: 10, summary: '支援每月 JCB 悠遊自動加值 10% 搶登錄，海外紅利加倍' },
  '華南領航極致尊榮卡': { rateLabel: '最高 2.5%', rateValue: 2.5, summary: '華南頂級財管卡，國內外紅利加倍與無限次機場貴賓室' },
  '華南 The ONE 尊榮卡': { rateLabel: '最高 3%', rateValue: 3, summary: '華南頂級受邀卡，海外與五星餐飲禮遇及紅利加倍' },
  '華南 icash 聯名卡': { rateLabel: '最高 2.5%', rateValue: 2.5, summary: '網購與指定通路最高 2.5%，附 icash2.0 自動加值' },

  // 009 彰化銀行
  '彰銀商旅御璽 Fun 心卡': { rateLabel: '最高 2.2%', rateValue: 2.2, summary: '國內 1%、海外 2.2% 現金回饋無上限' },
  '彰銀馬偕認同卡': { rateLabel: '最高 1.2%', rateValue: 1.2, summary: '馬偕醫院就醫優惠與一般消費現金／紅利回饋並提撥公益' },
  '彰銀悠遊聯名卡': { rateLabel: '最高 1.5%', rateValue: 1.5, summary: '一般消費現金回饋與悠遊卡自動加值功能' },
  '彰銀一卡通聯名卡': { rateLabel: '最高 1.5%', rateValue: 1.5, summary: '一般消費現金回饋與一卡通交通自動加值功能' },
  '彰銀世界卡': { rateLabel: '最高 2.2%', rateValue: 2.2, summary: '國內 1%、海外 2.2% 現金回饋與機場貴賓室禮遇' },
  '彰銀無限卡': { rateLabel: '最高 2.5%', rateValue: 2.5, summary: '國內 1%、海外 2.5% 現金回饋與機場接送／貴賓室禮遇' },

  // 011 上海銀行
  '上海小小兵回饋卡': { rateLabel: '最高 2.234%', rateValue: 2.234, summary: '國內 1.234%、海外 2.234% 現金回饋（每月上限 $1,500）' },
  '上海小小兵分期卡': { rateLabel: '最高 1.5%', rateValue: 1.5, summary: '單筆滿 $3,000 享 3/6 期 0 利率自動分期，並享基礎回饋' },
  '上海小小兵悠遊 Debit 卡': { rateLabel: '最高 1.5%', rateValue: 1.5, summary: '簽帳金融卡享國內外 0.5%～1.5% 現金回饋' },
  '上海簡單卡': { rateLabel: '最高 3%', rateValue: 3, summary: '國內 1%、海外 2%、日韓實體消費享 3% 現金回饋無上限' },
  '上海極緻卡': { rateLabel: '最高 10%', rateValue: 10, summary: 'JCB 極緻卡等級，享 JCB 悠遊 10% 搶登錄與五星餐飲買一送一' },
  '上海世界商務卡': { rateLabel: '最高 2.5%', rateValue: 2.5, summary: '海外商旅最高 2.5% 現金回饋與機場貴賓室禮遇' },

  // 012 台北富邦
  '富邦 Costco 聯名卡': { rateLabel: '最高 5%', rateValue: 5, summary: '賣場 2% 無上限、線上 3% 無上限、好市多加油站 3%（月上限 $200）；每月 1 日登錄海外 5%、雙鐵 8%' },
  '富邦 J POINTS 卡': { rateLabel: '最高 6%', rateValue: 6, summary: '日韓泰實體消費最高 6% LINE POINTS（含登錄加碼），國內 1% 無上限' },
  '富邦 JU 卡': { rateLabel: '最高 6%', rateValue: 6, summary: '日韓泰旅遊最高 6% 現金回饋（與 J 卡同權益）' },
  '富邦 Open Possible 聯名卡': { rateLabel: '最高 5%', rateValue: 5, summary: '台灣大哥大電信費最高 5%（月上限 $500）、加油／影音／行支最高 2%' },
  '富邦台灣大哥大悠遊聯名卡': { rateLabel: '最高 3%', rateValue: 3, summary: '台灣大哥大電信費與門市消費最高 3% 現金回饋' },
  '富邦悍將勇士聯名卡': { rateLabel: '最高 2%', rateValue: 2, summary: '主場購票與周邊商品折扣，一般消費最高 1%～2%' },
  '富邦台茂聯名卡': { rateLabel: '最高 3%', rateValue: 3, summary: '桃園台茂購物中心館內消費優惠、紅利加倍與免費停車' },
  '富邦廣三 SOGO 聯名卡': { rateLabel: '最高 3%', rateValue: 3, summary: '限「台中廣三 SOGO」體系（與全台遠東 SOGO 不同）：館內 9 折起、點數加倍與免費停車（基本 0.5%＋館內加碼；至 2026/12/31）' },
  '富邦采盟聯名卡': { rateLabel: '最高 3%', rateValue: 3, summary: '桃園機場采盟免稅店 9 折起與海外消費加碼回饋' },
  '富邦福華聯名卡': { rateLabel: '最高 3%', rateValue: 3, summary: '福華大飯店餐飲與住宿折扣優惠、館內消費紅利加倍' },
  '富邦富利生活卡': { rateLabel: '最高 1.5%', rateValue: 1.5, summary: '八大生活通路紅利 2 倍（百貨／量販／餐廳／加油／書店等）' },
  '富邦世界卡': { rateLabel: '最高 2.5%', rateValue: 2.5, summary: '海外消費最高 2.5%，附機場接送與貴賓室禮遇' },
  '富邦無限卡': { rateLabel: '最高 2.5%', rateValue: 2.5, summary: '海外消費最高 2.5%，附機場接送與免費市區停車' },
  '富邦尊御世界卡': { rateLabel: '最高 3%', rateValue: 3, summary: '富邦財管頂級卡，享無限次貴賓室、機場接送與高爾夫禮遇' },
  '富邦數位生活卡（停止申辦）': { rateLabel: '最高 2%', rateValue: 2, summary: '數位通路與網路消費最高 2%（每期上限 $300，已停發）' },

  // 013 國泰世華
  '國泰 CUBE icash 卡': { rateLabel: '最高 3.3%', rateValue: 3.3, summary: '同 CUBE 四大權益切換最高 3.3% 無上限（慶生月 10%），附 icash2.0 自動加值' },
  '國泰 CUBE 悠遊金融卡 / COMBO 卡': { rateLabel: '最高 3.3%', rateValue: 3.3, summary: '結合金融卡與 CUBE 信用卡四大權益最高 3.3% 無上限' },
  '國泰世華世界卡': { rateLabel: '最高 3%', rateValue: 3, summary: '指定飯店餐飲買一送一、機場接送與貴賓室，海外消費紅利加倍' },
  '國泰亞洲萬里通聯名世界卡': { rateLabel: '最優 $10/哩', rateValue: 6, summary: '哩程加速器指定通路最優 NT$10/哩、一般消費 NT$22/哩' },
  '國泰亞洲萬里通聯名白金卡': { rateLabel: '最優 $15/哩', rateValue: 4, summary: '哩程加速器指定通路最優 NT$15/哩、一般消費 NT$30/哩' },
  '國泰亞洲萬里通聯名里享卡': { rateLabel: '最優 $15/哩', rateValue: 4, summary: '免年費入門哩程卡，指定通路最優 NT$15/哩' },
  '國泰亞洲萬里通聯名鈦商卡': { rateLabel: '最優 $12/哩', rateValue: 5, summary: '哩程加速器指定通路最優 NT$12/哩、一般消費 NT$25/哩' },
  '國泰台塑聯名卡': { rateLabel: '最高約 6%', rateValue: 6, summary: '台亞／福懋／西歐自助天天降 $1.2/L、週三滿 25L 現折 $25＋加油金折抵（至 2026/12/31）' },
  '國泰現金回饋御璽卡': { rateLabel: '最高 2%', rateValue: 2, summary: '國內 0.5%、海外 2% 現金回饋無上限' },
  '國泰蝦皮購物聯名卡': { rateLabel: '最高 10%', rateValue: 10, summary: '蝦皮購物站內最高 4%～10% 蝦幣回饋與月領免運券' },
  '國泰世華雙幣卡': { rateLabel: '最高 2%', rateValue: 2, summary: '美元／日圓／歐元外幣帳戶直接扣款，海外消費最高 2% 回饋' },
  '國泰世華商務卡': { rateLabel: '最高 1.5%', rateValue: 1.5, summary: '企業商務差旅與日常消費紅利累積' },
  '國泰長榮航空御璽卡': { rateLabel: '最優 $15/哩', rateValue: 4, summary: '長榮官網購票與海外消費啟動倍數引擎最優 NT$15/哩' },
  '國泰長榮航空極致御璽卡': { rateLabel: '最優 $10/哩', rateValue: 5.5, summary: '長榮官網購票與海外消費啟動倍數引擎最優 NT$10/哩' },
  '國泰長榮航空極致無限卡': { rateLabel: '最優 $10/哩', rateValue: 6.5, summary: '長榮官網購票最優 NT$10/哩（年度加碼上限 15 萬哩），附長榮貴賓室與優先報到' },
  '國泰長榮航空無限卡': { rateLabel: '最優 $10/哩', rateValue: 6, summary: '長榮官網購票與海外消費啟動倍數引擎最優 NT$10/哩，附機場接送' },

  // 016 高雄銀行
  '高銀高雄 going 鈦金卡': { rateLabel: '最高 2%', rateValue: 2, summary: '高雄捷運／輕軌與國內外一般消費最高 1%～2% 現金回饋' },
  '高銀樂活悠遊卡': { rateLabel: '最高 10%', rateValue: 10, summary: '支援每月 1 日 JCB 晶緻悠遊自動加值 10% 搶登錄' },
  '高銀世界卡': { rateLabel: '最高 2%', rateValue: 2, summary: '海外消費最高 2% 現金回饋與機場貴賓室禮遇' },

  // 017 兆豐商銀
  '兆豐 e 秒 Happy 悠遊鈦金卡': { rateLabel: '最高 5%', rateValue: 5, summary: '網購最高 3%、指定旅遊／訂房／外送通路最高 5% 現金回饋' },
  '兆豐 Gogoro 聯名卡': { rateLabel: '最高 5%', rateValue: 5, summary: 'Gogoro 電池資費最高 5% 回饋（月上限依方案）、門市購車分期 0 利率' },
  '兆豐 Mega One 一卡通聯名卡': { rateLabel: '最高 2.88%', rateValue: 2.88, summary: '國內 1%、海外最高 2.88% 現金回饋，保費享分期 0 利率' },
  '兆豐世界卡': { rateLabel: '最高 2.5%', rateValue: 2.5, summary: '海外商旅最高 2.5%，附機場接送與貴賓室禮遇' },
  '兆豐利多御璽卡': { rateLabel: '最高 3%', rateValue: 3, summary: '海外消費最高 3%、國內 1% 現金回饋（需電子帳單）' },
  '兆豐海悅國際聯名卡': { rateLabel: '最高 2%', rateValue: 2, summary: '海悅代銷賞屋／購屋專屬優惠與一般消費 1%～2% 回饋' },
  '兆豐無限卡': { rateLabel: '最高 2.5%', rateValue: 2.5, summary: '國內 1%、海外 2.5% 現金回饋與機場貴賓室禮遇' },
  '兆豐生活工場聯名卡': { rateLabel: '最高 3%', rateValue: 3, summary: '生活工場館內購物 9 折起與點數加倍回饋' },
  '兆豐統一 7-ELEVEN 獅聯名卡': { rateLabel: '最高 3%', rateValue: 3, summary: '統一獅主場購票 5 折起與周邊優惠，一般消費紅利加倍' },
  '兆豐雙幣鈦金商旅卡': { rateLabel: '最高 2.5%', rateValue: 2.5, summary: '美元／日圓外幣直接扣款，國外消費最高 2.5% 現金回饋無上限' },
  '兆豐歐付寶聯名卡': { rateLabel: '最高 3%', rateValue: 3, summary: '綁定歐付寶行動支付消費最高 3% 紅利回饋' },
  '兆豐將來銀行聯名卡': { rateLabel: '最高 11%', rateValue: 11, summary: '國內 1%、海外 2%，指定網購／外送／影音最高 11%（含新戶加碼）' },

  // 048 王道銀行
  '王道簽帳金融卡': { rateLabel: '最高 10%', rateValue: 10, summary: '國內外 1% 無上限，新戶 LINE Pay 最高 10%、指定通路 5%' },

  // 050 臺灣企銀
  '臺企銀永續生活一卡通卡': { rateLabel: '最高 3.5%', rateValue: 3.5, summary: '搭配 Hokii 數位帳戶享國內最高 2.5%、海外最高 3.5% 現金回饋' },
  '臺企銀銀色之愛信用卡': { rateLabel: '最高 2%', rateValue: 2, summary: '長青樂齡醫療／藥局與公益提撥回饋最高 2%' },
  '臺企銀鈦金商旅卡': { rateLabel: '最高 2%', rateValue: 2, summary: '海外消費最高 2%、國內一般消費 0.6%～1% 現金回饋' },
  '臺企銀北港朝天宮認同卡': { rateLabel: '最高 1.5%', rateValue: 1.5, summary: '一般消費紅利／現金回饋並提撥公益香油金' },
  '臺企銀故宮之友認同卡': { rateLabel: '最高 1.5%', rateValue: 1.5, summary: '故宮展覽門票與商店折扣，一般消費現金／紅利回饋' },
  '臺企銀悠遊聯名卡': { rateLabel: '最高 10%', rateValue: 10, summary: 'JCB 卡支援每月 1 日悠遊自動加值 10% 搶登錄，一般消費 1%' },

  // 052 渣打銀行
  '渣打現金回饋御璽卡': { rateLabel: '最高 1.88%', rateValue: 1.88, summary: '國內外不限通路一般消費 1.88% 現金回饋無上限（需達門檻）' },
  '渣打優先理財無限卡': { rateLabel: '最高 2.2%', rateValue: 2.2, summary: '優先理財客戶專屬，享機場接送、貴賓室與高比例紅利回饋' },
  '渣打 TheShoppingCard': { rateLabel: '最高 2%', rateValue: 2, summary: '指定購物分期 0 利率與日常消費紅利回饋' },

  // 053 台中銀行
  '台中銀 JCB 現金回饋卡': { rateLabel: '最高 10%', rateValue: 10, summary: '支援每月 JCB 悠遊自動加值 10% 搶登錄，一般消費 1%' },
  '台中銀 MySense 悠遊御璽卡': { rateLabel: '最高 10%', rateValue: 10, summary: '當期滿額享 LINE Pay／街口／外送／星巴克／串流最高 10%（月上限 $300）' },
  '台中銀一卡通鈦金卡': { rateLabel: '最高 1.5%', rateValue: 1.5, summary: '日常消費現金回饋與一卡通交通自動加值' },
  '台中銀世界卡': { rateLabel: '最高 2.5%', rateValue: 2.5, summary: '海外消費最高 2.5% 現金回饋與機場貴賓室禮遇' },

  // 081 滙豐銀行
  '滙豐旅人御璽卡': { rateLabel: '最優 $15/哩', rateValue: 4.5, summary: '海外消費 NT$15/哩、國內 NT$18/哩，可兌換華航／長榮／亞萬等 15+ 航司' },
  '滙豐旅人無限卡': { rateLabel: '最優 $10/哩', rateValue: 6.5, summary: '海外消費 NT$10/哩、國內 NT$18/哩無上限，可轉華航／長榮／星宇外多數主流航司，附免費機場接送與貴賓室' },
  '滙豐旅人輕旅卡': { rateLabel: '最優 $20/哩', rateValue: 3, summary: '免年費入門哩程卡，國內外消費 NT$20/哩無上限' },
  '滙豐現金回饋御璽卡': { rateLabel: '最高 2.22%', rateValue: 2.22, summary: '國內 1.22%、海外 2.22% 現金積點無上限，免切權益無腦刷' },
  '滙豐卓越理財信用卡': { rateLabel: '最高 2.2%', rateValue: 2.2, summary: '卓越理財貴賓專屬，享機場貴賓室、接送與海外消費加碼' },

  // 103 新光銀行
  '新光 ESG 白金卡': { rateLabel: '最高 2%', rateValue: 2, summary: '綠色消費與日常一般消費最高 1%～2% 現金回饋' },
  '新光分期七卡': { rateLabel: '最高 1%', rateValue: 1, summary: '單筆消費滿額享自動 7 期 0 利率分期' },
  '新光悠遊聯名卡': { rateLabel: '最高 10%', rateValue: 10, summary: 'JCB 卡支援每月悠遊自動加值 10% 搶登錄，一般消費 1%' },
  '新光新光三越聯名卡': { rateLabel: '最高 3%', rateValue: 3, summary: '新光三越館內消費滿額折扣、點數加倍與免費停車' },
  '新光義大世界聯名卡': { rateLabel: '最高 3%', rateValue: 3, summary: '義大世界購物廣場與遊樂園專屬折扣、免費停車' },
  '新光日本航空聯名卡': { rateLabel: '最優 $20/哩', rateValue: 3.5, summary: '日本航空官網購票與日本消費累積 JAL 哩程（最優 NT$20/哩）' },
  '新光無限卡': { rateLabel: '最高 2.2%', rateValue: 2.2, summary: '海外消費最高 2.2% 與機場貴賓室、接送禮遇' },
  '新光鼎鑽財富無限卡': { rateLabel: '最高 2.5%', rateValue: 2.5, summary: '新光財管頂級卡，享機場貴賓室、免費停車與高回饋' },

  // 108 陽信銀行
  '陽信一卡通聯名鈦金卡': { rateLabel: '最高 1.5%', rateValue: 1.5, summary: '國內外一般消費紅利／現金回饋與一卡通自動加值' },
  '陽信彭大家族聯名卡': { rateLabel: '最高 2.5%', rateValue: 2.5, summary: '日韓旅遊與海外消費享最高 2.5% 現金回饋' },
  '陽信逢甲人一卡通鈦金認同卡': { rateLabel: '最高 1.5%', rateValue: 1.5, summary: '逢甲商圈與校友專屬回饋並提撥母校公益基金' },

  // 147 三信商銀
  '三信商銀 VISA 御璽卡': { rateLabel: '最高 1.5%', rateValue: 1.5, summary: '國內外不限通路一般消費現金回饋最高 1.5%' },
  '三信商銀白金卡': { rateLabel: '最高 1%', rateValue: 1, summary: '一般消費紅利／現金回饋，免年費條件單純' },
  '三信商銀商務卡': { rateLabel: '最高 1.5%', rateValue: 1.5, summary: '企業差旅與一般商務消費最高 1.5% 回饋' },

  // 803 聯邦銀行
  '聯邦 JCB 信用卡': { rateLabel: '最高 10%', rateValue: 10, summary: '支援每月 1 日 JCB 晶緻悠遊自動加值 10% 搶登錄' },
  '聯邦 M 世界卡': { rateLabel: '最高 6%', rateValue: 6, summary: '旅遊／航空／交通最高 6%（月上限 $300），海外 3% 無上限，附機場貴賓室' },
  '聯邦綠卡': { rateLabel: '最高 12%', rateValue: 12, summary: '指定綠色通路（電動車充電／共享運具／有機商店）最高 12%（月上限 $300），國內 1%、海外 2%' },
  '聯邦賴點卡': { rateLabel: '最高 5%', rateValue: 5, summary: '國內 1.3%～2%、海外 2.3%～3% 無上限，偶數日與指定通路最高 5% LINE POINTS' },
  '聯邦 LINE Bank 聯名卡': { rateLabel: '最高 4%', rateValue: 4, summary: '國內 1%、海外 2.5% 無上限，指定網購／影音／電玩最高 4%' },
  '聯邦微風聯名卡': { rateLabel: '最高 3%', rateValue: 3, summary: '微風廣場館內 9 折起、點數加倍與免費停車時數' },
  '聯邦全國加油聯名卡': { rateLabel: '最高約 6%', rateValue: 6, summary: '全國加油站自助天天降 $1.3/L、週二最高降 $1.8/L（至 2026/12/31）' },
  '聯邦大立聯名卡': { rateLabel: '最高 3%', rateValue: 3, summary: '高雄大立百貨館內優惠、紅利加倍與免費停車' },
  '聯邦理財型白金卡': { rateLabel: '最高 8%', rateValue: 8, summary: '年費 $5,000 換每月折抵 $450 刷卡金（年賺 $400 淨利），適合固定月刷 $450 以上' },
  '聯邦珍鑽悠遊無限卡': { rateLabel: '最高 2%', rateValue: 2, summary: '海外消費最高 2%、附機場接送與貴賓室禮遇' },
  '聯邦法拉利無限卡': { rateLabel: '最高 2%', rateValue: 2, summary: '頂級車主尊榮禮遇、市區免費停車與海外消費加碼' },
  '聯邦樂活鈦金卡': { rateLabel: '最高 2%', rateValue: 2, summary: '日常一般消費現金回饋與悠遊卡自動加值' },

  // 805 遠東商銀
  '遠銀 Bankee 信用卡': { rateLabel: '最高 3%', rateValue: 3, summary: '國內 1.2%、海外 3% 金讚點回饋無上限（需搭配 Bankee 帳戶）' },
  '遠銀 New Century 信用卡': { rateLabel: '最高 1.5%', rateValue: 1.5, summary: '遠東集團通路與一般消費紅利累積' },
  '遠銀快樂信用卡': { rateLabel: '最高 5%', rateValue: 5, summary: '遠東百貨／SOGO／愛買／網購／咖啡指定通路最高 5%（需每月登錄）' },
  '遠銀樂行卡': { rateLabel: '最高 3%', rateValue: 3, summary: '交通／旅遊／加油／航空當期滿 $3,000 享最高 3% 現金回饋（上限 $300/月）' },
  '遠銀遠東快樂世界商務卡': { rateLabel: '最高 3%', rateValue: 3, summary: '遠東百貨／SOGO 禮遇、海外消費與機場貴賓室服務' },
  "遠銀 C'est Moi 旅遊卡": { rateLabel: '最高 2.5%', rateValue: 2.5, summary: '海外與旅遊通路紅利加倍、旅平險與機場接送優惠' },
  '遠銀台塑聯名卡': { rateLabel: '最高約 4%', rateValue: 4, summary: '台亞／福懋指定加油站每公升降價與加油金折抵' },

  // 806 元大銀行
  '元大 Hello Kitty 鑽金聯名卡': { rateLabel: '最高 2.2%', rateValue: 2.2, summary: '國內 1.2%、海外 2.2% 現金回饋無上限' },
  '元大 iPASS 現賺御璽卡': { rateLabel: '最高 2.2%', rateValue: 2.2, summary: '國內 1.2%、海外 2.2% 現金回饋無上限，附一卡通自動加值' },
  '元大 Life 卡': { rateLabel: '最高 2%', rateValue: 2, summary: '生活消費與一般通路現金回饋最高 1%～2%' },
  '元大分享黑啤卡': { rateLabel: '最高 1%', rateValue: 1, summary: '指定特店最高 8～12 期分期 0 利率，一般消費 0.5%～1%' },
  '元大愛 PASS 晶緻/鈦金卡': { rateLabel: '最高 2%', rateValue: 2, summary: '大眾交通一卡通自動加值與一般消費現金回饋' },
  '元大鑽金 icash 聯名卡': { rateLabel: '最高 2.2%', rateValue: 2.2, summary: '國內 1.2%、海外 2.2% 現金回饋無上限，附 icash2.0' },
  '元大鑽金一卡通聯名卡': { rateLabel: '最高 2.2%', rateValue: 2.2, summary: '國內 1.2%、海外 2.2% 現金回饋無上限，附一卡通' },
  '元大鑽金智富卡': { rateLabel: '最高 2.2%', rateValue: 2.2, summary: '國內 1.2%、海外 2.2% 鑽金紅利無上限' },
  '元大鑽金悠遊聯名卡': { rateLabel: '最高 2.2%', rateValue: 2.2, summary: '國內 1.2%、海外 2.2% 現金回饋無上限，附悠遊卡' },

  // 807 永豐銀行
  '永豐 55688 聯名卡': { rateLabel: '最高 15%', rateValue: 15, summary: '台灣大車隊搭車最高 15% T Points、當月搭車日一般消費享加碼回饋' },
  '永豐 MITSUI OUTLET PARK 卡': { rateLabel: '最高 5%', rateValue: 5, summary: '林口／台中港／台南三井 Outlet 館內消費最高 5% 與免費停車' },
  '永豐 Prestige 美國運通卡': { rateLabel: '最高 2%', rateValue: 2, summary: '五星飯店餐飲優惠、海外消費紅利加倍' },
  '永豐 SPORT 卡': { rateLabel: '最高 5%', rateValue: 5, summary: '大咖 App 運動達標＋永豐自扣享 Apple/Google Pay 與屈臣氏／寶雅 $5,000 內 5%、$5,001–$10,000 4%' },
  '永豐保倍卡': { rateLabel: '最高 1.2%', rateValue: 1.2, summary: '刷保費享 1.2% 現金回饋無上限或 12 期 0 利率' },
  '永豐八通卡': { rateLabel: '最高 1.5%', rateValue: 1.5, summary: '紅利點數累積與日常消費回饋' },
  '永豐夢行卡': { rateLabel: '最高 2%', rateValue: 2, summary: '海外消費最高 2%、商務差旅與機場貴賓室優惠' },
  '永豐現金回饋 Green 卡': { rateLabel: '最高 5%', rateValue: 5, summary: '國內 1%、海外 2%，精選綠色通路（高鐵／台鐵／共享運具／充電）最高 5%（上限 $300/月）' },
  '永豐現金回饋 VISA 卡': { rateLabel: '最高 2%', rateValue: 2, summary: '國內 1%、海外 2% 現金回饋無上限' },
  '永豐幣倍卡': { rateLabel: '最高 6%', rateValue: 6, summary: '完成任務享國內外航空／旅遊／海外精選國內 5%、國外 6%（加碼上限 $800/月）' },
  '永豐漢神巨蛋聯名卡': { rateLabel: '最高 3%', rateValue: 3, summary: '高雄漢神巨蛋館內 9 折起、點數加倍與免費停車' },
  '永豐美安悠遊聯名卡': { rateLabel: '最高 2%', rateValue: 2, summary: '美安 SHOP.COM 消費享高現金回饋與悠遊卡自動加值' },
  '永豐永富世界卡': { rateLabel: '最高 2%', rateValue: 2, summary: '永豐財管頂級卡，享機場接送、貴賓室與免費停車' },
  '永豐永傳世界卡': { rateLabel: '最高 2.5%', rateValue: 2.5, summary: '永豐私人銀行頂級卡，享無限貴賓室與全方位頂級禮遇' },

  // 808 玉山銀行
  '玉山 icash 聯名卡': { rateLabel: '最高 5%', rateValue: 5, summary: '指定網購／餐飲與 icash2.0 自動加值享 OPENPOINT 加碼' },
  '玉山悠遊聯名卡': { rateLabel: '最高 10%', rateValue: 10, summary: 'JCB 版支援每月 JCB 悠遊自動加值 10% 搶登錄，一般消費紅利累積' },
  '玉山家樂福聯名卡': { rateLabel: '最高 1%', rateValue: 1, summary: '一般消費基礎回饋（家樂福已由統一併購並更名萬家福，聯名權益陸續轉換）' },
  '玉山南山人壽聯名卡': { rateLabel: '最高 1.2%', rateValue: 1.2, summary: '扣繳南山人壽保費享 1% 折扣＋最高 1.2% 回饋或 12 期 0 利率' },
  '玉山 NISSAN 悠遊聯名卡': { rateLabel: '最高 2%', rateValue: 2, summary: 'NISSAN 原廠保養維修折扣與加油紅利回饋' },
  '玉山 Only 卡（停止申辦）': { rateLabel: '最高 3.2%', rateValue: 3.2, summary: '紅利倍多芬等級制最高 3.2%（已停發，舊卡友依公告權益）' },
  '玉山 U Bear 信用卡': { rateLabel: '最高 10%', rateValue: 10, summary: '指定娛樂訂閱／電玩 10%（上限 $100/月）、網購／行動支付 3% 當期直接折抵' },
  '玉山 Pi 拍錢包信用卡': { rateLabel: '最高 4%', rateValue: 4, summary: '國內一般 1% 無上限、綁 Pi 拍錢包最高 4% P 幣（指定通路最高 5%）' },
  '玉山雙幣信用卡': { rateLabel: '最高 1.5%', rateValue: 1.5, summary: '美元／日圓／歐元外幣直接扣款，海外消費免 1.5% 國外交易手續費' },
  '玉山世界卡': { rateLabel: '最高 2%', rateValue: 2, summary: '玉山財管頂級卡，享機場接送、貴賓室與免費停車' },
  '玉山台灣黑熊認同卡': { rateLabel: '最高 1.5%', rateValue: 1.5, summary: '一般消費紅利累積並提撥 0.2% 支持台灣黑熊保育' },
  '玉山商務御璽卡': { rateLabel: '最高 5%', rateValue: 5, summary: '加油／交通／指定餐飲最高 5% 現金回饋（需達當期門檻）' },
  '玉山寶雅悠遊聯名卡': { rateLabel: '最高 3%', rateValue: 3, summary: '寶雅門市與線上買週末滿額高回饋，最高約 3%～10% 活動加碼' },
  '玉山漢神巨蛋聯名卡': { rateLabel: '最高 3%', rateValue: 3, summary: '高雄漢神巨蛋館內 9 折起、點數加倍與免費停車' },
  '玉山統一時代聯名卡': { rateLabel: '最高 3%', rateValue: 3, summary: '統一時代百貨館內折扣、點數加倍與免費停車' },
  '玉山中友百貨聯名卡': { rateLabel: '最高 3%', rateValue: 3, summary: '台中中友百貨館內 9 折起、點數加倍與免費停車' },
  '玉山蘭城新月聯名卡': { rateLabel: '最高 3%', rateValue: 3, summary: '宜蘭蘭城新月廣場館內優惠與免費停車' },
  '玉山 ATT 4 FUN 悠遊聯名卡': { rateLabel: '最高 3%', rateValue: 3, summary: '台北信義 ATT 4 FUN 館內餐飲購物折扣與停車優惠' },
  '玉山數位 e 卡（寵生活版）': { rateLabel: '最高 5%', rateValue: 5, summary: '寵物公園／魚中魚／毛孩市集／星巴克／路易莎指定通路最高 5%' },
  '玉山數位 e 卡（輕時尚版）': { rateLabel: '最高 3%', rateValue: 3, summary: '百貨／網購／美妝藥妝指定通路最高 3% 現金回饋' },
  '玉山數位保險卡': { rateLabel: '最高 1.5%', rateValue: 1.5, summary: '刷保費享基本 1%＋指定保險加碼 0.5%（合計 1.5% 無上限，或指定網路投保最高 3%／保費分期 0 利率；至 2026/12/31）' },
  '玉山易遊卡': { rateLabel: '最高 3%', rateValue: 3, summary: '易遊網購票訂房最高 3% e point 回饋與旅遊折扣' },
  '玉山國民旅遊卡': { rateLabel: '最高 1.5%', rateValue: 1.5, summary: '公務人員國旅卡特約商店核銷與一般消費回饋' },
  '玉山星宇航空世界之極卡': { rateLabel: '最優 $5/哩', rateValue: 6.5, summary: '星宇官網與海外消費最優 NT$10/哩、生日當月最優 NT$5/哩，附頂級貴賓室與免費 Wi-Fi' },
  '玉山星宇航空世界卡': { rateLabel: '最優 $5/哩', rateValue: 6.5, summary: '星宇官網與海外消費最優 NT$10/哩、生日當月最優 NT$5/哩（年費 $3,000）' },
  '玉山星宇航空商務鈦金卡': { rateLabel: '最優 $15/哩', rateValue: 4, summary: '星宇官網與海外消費最優 NT$15/哩、一般消費 NT$25/哩' },
  '玉山星宇航空鈦金卡': { rateLabel: '最優 $20/哩', rateValue: 3, summary: '免年費入門星宇聯名卡，一般消費累積星宇哩程' },
  '玉山醫師卡': { rateLabel: '最高 2%', rateValue: 2, summary: '醫師公會專屬頂級禮遇、免費停車與海外消費加碼' },

  // 809 凱基銀行
  '凱基現金回饋卡': { rateLabel: '最高 2%', rateValue: 2, summary: '國內 1%、海外 2% 現金點回饋無上限' },
  '凱基現金回饋鈦金卡': { rateLabel: '最高 2%', rateValue: 2, summary: '國內 1%、海外 2% 現金點回饋無上限' },
  '凱基誠品聯名卡': { rateLabel: '最高 7%', rateValue: 7, summary: '基本 0.3%＋凱基帳戶自扣 +2%（上限 400 點/期，可刷 $20,000）＋誠品店內加碼（黑卡合計 7% 上限 4,200 點/月、金卡合計 6% 上限 1,400 點/月、白卡 2.3%）' },
  '凱基雙幣哩程卡': { rateLabel: '最優 $18/哩', rateValue: 4, summary: '國內外消費 NT$18/哩無上限，可兌換華航／長榮／亞萬等航司' },
  '凱基魔 FUN 悠遊御璽卡': { rateLabel: '最高 50%', rateValue: 50, summary: '當期一般消費滿 $3,000，享連鎖影城與 Netflix／Spotify／Disney+ 最高 50% 現金點（指定加碼每期合計上限 500 點；至 2026/12/31）' },
  '凱基財富管理世界卡': { rateLabel: '最高 2.5%', rateValue: 2.5, summary: '凱基財管客戶專屬，附機場接送與貴賓室禮遇' },
  '凱基人壽聯名卡': { rateLabel: '最高 1.5%', rateValue: 1.5, summary: '凱基人壽保費分期 0 利率或最高 1.5% 現金回饋' },

  // 810 星展銀行
  '星展 eco 永續卡': { rateLabel: '最高 5%', rateValue: 5, summary: '國內外 1.2% 無上限，日韓泰星歐美實體消費最高 5%（現金積點滿 300 點兌換）' },
  '星展 eco 永續優選 PLUS 卡': { rateLabel: '最高 5%', rateValue: 5, summary: '同 eco 永續卡日韓歐美最高 5%，國內外 1.2% 無上限' },
  '星展 eco 永續優選卡': { rateLabel: '最高 5%', rateValue: 5, summary: '同 eco 永續卡日韓歐美最高 5%，國內外 1.2% 無上限' },
  '星展 eco 永續極簡卡': { rateLabel: '最高 5%', rateValue: 5, summary: '同 eco 永續卡日韓歐美最高 5%，國內外 1.2% 無上限' },
  '星展商務 eco 卡': { rateLabel: '最高 2%', rateValue: 2, summary: '商務消費與海外差旅最高 2% 現金積點回饋' },
  '星展傳說對決聯名卡': { rateLabel: '最高 10%', rateValue: 10, summary: '電玩／雙平台／串流／外送／麥當勞／蝦皮最高 10%（月上限 500 點），日韓歐美 5%' },
  '星展 everyday 威士御璽卡': { rateLabel: '最高 2%', rateValue: 2, summary: '日常消費累積活利積分，特定通路紅利加倍' },
  '星展 PChome Prime 聯名卡': { rateLabel: '最高 6%', rateValue: 6, summary: 'PChome 24h 購物站內最高 4%～6% P 幣回饋（週四加碼）' },
  '星展晶耀無限卡': { rateLabel: '最高 2.5%', rateValue: 2.5, summary: '星展頂級無限卡，享機場貴賓室、接送與五星餐飲禮遇' },
  '星展極耀無限卡': { rateLabel: '最高 3%', rateValue: 3, summary: '星展豐盛私人客戶專屬頂級卡，享無限貴賓室與頂級旅遊禮遇' },
  '星展炫晶商務御璽卡': { rateLabel: '最高 2.5%', rateValue: 2.5, summary: '國內 1.2%、海外 2.5% 現金積點回饋無上限' },
  '星展炫晶御璽卡': { rateLabel: '最高 2.5%', rateValue: 2.5, summary: '國內 1.2%、海外 2.5% 現金積點回饋無上限' },
  '星展飛行世界之極卡': { rateLabel: '最優 $15/哩', rateValue: 5, summary: '海外 NT$15/哩、國內 NT$18/哩無上限，附無限貴賓室與機場接送' },
  '星展飛行世界商務卡': { rateLabel: '最優 $15/哩', rateValue: 5, summary: '海外 NT$15/哩、國內 NT$18/哩無上限，可兌換華航／長榮／亞萬／新航' },
  '星展飛行鈦金卡': { rateLabel: '最優 $20/哩', rateValue: 3.5, summary: '海外 NT$20/哩、國內 NT$30/哩無上限，入門哩程卡' },
  '星展饗樂生活卡': { rateLabel: '威秀 6 折起', rateValue: 4, summary: '威秀影城平日 6 折起、王品集團平日 9 折／生日買一送一' },

  // 812 台新銀行
  '台新 Gogoro Rewards 聯名卡': { rateLabel: '最高 10%', rateValue: 10, summary: 'Gogoro 電池資費最高 10%（基本 4% 無上限＋加碼 6% 上限 200 點/月，需綁定 Gogoro Wallet 扣款）；門市購車與保養另享 2%–4% 點數回饋（至 2026/12/31）' },
  '台新新光三越聯名卡': { rateLabel: '最高 3%', rateValue: 3, summary: '新光三越館內週末加碼最高 1%～3%、館內折扣與免費停車' },
  '台新 SKM Park Outlets 聯名卡': { rateLabel: '最高 3%', rateValue: 3, summary: '高雄 SKM Park Outlets 館內消費優惠與免費停車' },
  '台新國泰航空世界卡': { rateLabel: '最優 $5/哩', rateValue: 6.5, summary: '越飛越有哩指定通路最優 NT$5/哩（含生日加碼）、一般消費 NT$22/哩' },
  '台新國泰航空翱翔鈦金卡': { rateLabel: '最優 $10/哩', rateValue: 5, summary: '越飛越有哩指定通路最優 NT$10/哩、一般消費 NT$25/哩' },
  '台新國泰航空鈦金卡': { rateLabel: '最優 $15/哩', rateValue: 3.5, summary: '入門亞洲萬里通聯名卡，指定通路最優 NT$15/哩' },
  '台新大全聯信用卡': { rateLabel: '最高 2%', rateValue: 2, summary: '全聯與大全聯指定消費回饋與會員日加碼' },
  '台新街口聯名卡': { rateLabel: '最高 6%', rateValue: 6, summary: '街口支付指定精選通路最高 3%～6% 街口幣回饋' },
  '台新遠傳 friDay 聯名卡': { rateLabel: '電信 3% / 會員日 8%', rateValue: 8, summary: '遠傳電信費代繳 3% 遠傳幣無上限；週二／週五會員日指定通路最高 8%（加碼上限 1,000 幣/月；至 2026/12/31）' },
  '台新昇恆昌聯名卡': { rateLabel: '最高 3%', rateValue: 3, summary: '昇恆昌免稅店 9 折起與機場貴賓室優惠' },
  '台新燦坤生活聯名卡': { rateLabel: '最高 2% 無上限', rateValue: 2, summary: '燦坤門市／線上週末 2%、平日 1% 燦坤 K 幣回饋無上限（店外 0.3%，K 幣效期至次年底；權益期間 2026/02/01–2027/07/31）' },
  '台新賓士聯名卡': { rateLabel: '最高 2%', rateValue: 2, summary: '賓士車主原廠保養折扣、免費市區停車與高爾夫禮遇' },
  '台新雙幣信用卡': { rateLabel: '最高 2.5%', rateValue: 2.5, summary: '外幣帳戶直接扣款，海外消費最高 2.5% 回饋' },
  '台新環球無限卡': { rateLabel: '最高 2.5%', rateValue: 2.5, summary: '台新頂級無限卡，享機場接送、貴賓室與飯店餐飲禮遇' },
  '台新財富無限卡': { rateLabel: '最高 2.5%', rateValue: 2.5, summary: '台新財管頂級卡，享無限貴賓室與免費市區停車' },
  '台新太陽卡 / 玫瑰卡（天天刷 / 大筆刷）': { rateLabel: '最高 3.3%', rateValue: 3.3, summary: '天天刷（超商／交通／藥妝）／大筆刷（百貨／網購）每日切換最高 3.3% 無上限' },
  '台新 @GoGo 卡': { rateLabel: '最高 3.8%', rateValue: 3.8, summary: '網購／行動支付／訂房網搭配台新帳戶自扣與領券最高 3.8%' },
  '台新 FlyGo 卡': { rateLabel: '最高 5%', rateValue: 5, summary: '航空／高鐵／旅行社最高 5%、海外消費 3% 無上限' },

  // 816 安泰銀行
  '安泰悠遊聯名卡': { rateLabel: '最高 10%', rateValue: 10, summary: 'JCB 卡支援每月 1 日悠遊自動加值 10% 搶登錄，一般消費 1%' },
  '安泰分期卡': { rateLabel: '最高 1%', rateValue: 1, summary: '單筆滿額享 3～12 期自動分期 0 利率' },
  '安泰鈦金卡': { rateLabel: '最高 1.5%', rateValue: 1.5, summary: '一般消費現金／紅利回饋最高 1%～1.5%' },

  // 822 中國信託
  '中信 Agoda 聯名卡': { rateLabel: '最高 10%', rateValue: 10, summary: 'Agoda 訂房最高現折 10%＋A 金回饋最高 4%，國外消費 2.5%' },
  '中信 ALL ME 卡': { rateLabel: '最高 8%', rateValue: 8, summary: 'PChome／中華電信／指定電商與生活通路最高 3%～8% 中信點' },
  '中信 ANA 晶緻卡/商務御璽卡': { rateLabel: '最優 $20/哩', rateValue: 4, summary: '海外消費 NT$20/哩、國內 NT$30/哩累積 ANA 哩程' },
  '中信 ANA 極緻卡/無限卡': { rateLabel: '最優 $10/哩', rateValue: 6, summary: '海外消費 NT$10/哩、國內 NT$20/哩累積 ANA 哩程，附機場接送與貴賓室' },
  '中信 ANA 白金卡/御璽卡': { rateLabel: '最優 $25/哩', rateValue: 3, summary: '入門 ANA 哩程聯名卡，一般消費累積全日空哩程' },
  '中信 foodpanda 聯名卡': { rateLabel: '最高 5%', rateValue: 5, summary: 'foodpanda 單筆滿 $288 享 5% 胖達幣（上限 200 幣/月，可刷 $5,000），未滿 $288 享 2%' },
  '中信中油聯名卡': { rateLabel: '最高 6.8%', rateValue: 6.8, summary: '中油 Pay 線上儲值＋週一滿 $3,000 最高 6.8%（直刷約 0.8%–1%；至 2026/12/31）' },
  '中信 LaLaport 聯名卡': { rateLabel: '最高 4%', rateValue: 4, summary: '三井 LaLaport 館內最高 4% 中信點、品牌折扣與免費停車' },
  '中信和泰聯名卡': { rateLabel: '最高 10%', rateValue: 10, summary: 'Toyota／Lexus 原廠保養、和泰 Pay 與 yoxi／iRent 最高 3%～10% 和泰 Points' },
  '中信台北 101 聯名卡': { rateLabel: '最高 3%', rateValue: 3, summary: '台北 101 館內購物最高 3% 點數、貴賓室與免費停車' },
  '中信秀泰聯名卡': { rateLabel: '電影 $200起', rateValue: 4, summary: '秀泰影城平日購票 $200 起、館內餐飲購物折扣與免費停車' },
  '中信 GLOBAL Mall 環球聯名卡': { rateLabel: '最高 3%', rateValue: 3, summary: '環球購物中心館內折扣、點數加倍與免費停車' },
  '中信南紡購物中心聯名卡': { rateLabel: '最高 3%', rateValue: 3, summary: '台南南紡購物中心館內折扣、點數加倍與免費停車' },
  '中信漢神百貨聯名卡': { rateLabel: '最高 3%', rateValue: 3, summary: '高雄漢神百貨館內 9 折起、點數加倍與免費停車' },
  '中信大葉高島屋聯名卡': { rateLabel: '最高 3%', rateValue: 3, summary: '台北大葉高島屋館內優惠、點數加倍與免費停車' },
  '中信英雄聯盟信用卡': { rateLabel: '最高 10%', rateValue: 10, summary: '電玩／雙平台／串流／外送指定通路最高 10%（需達當期低消）' },
  '中信酷玩卡': { rateLabel: '最高 3%', rateValue: 3, summary: '指定數位娛樂與網購紅利加倍回饋' },
  '中信鼎極無限卡 / 極緻卡 / 世界卡': { rateLabel: '最高 2%', rateValue: 2, summary: '中信頂級卡，享機場接送、貴賓室、市區免費停車與紅利加倍' },
  '中信中華航空聯名卡': { rateLabel: '86折起 / $9/哩', rateValue: 7.5, summary: '華航專區購票 86–95 折起＋2 倍哩程（鼎尊 $9/哩、璀璨 $10/哩、御璽 $15/哩；至 2026/12/31）' },
  '中信華航商務御璽卡': { rateLabel: '95折起 / $15/哩', rateValue: 5, summary: '華航官網專區 95 折起＋華航／海外 2 倍哩程 NT$15/哩（月上限 2 萬哩；首年免年費；至 2026/12/31）' },
  '中信華航璀璨無限卡': { rateLabel: '89折起 / $10/哩', rateValue: 6.5, summary: '華航官網專區 89 折起＋華航／海外 2 倍哩程 NT$10/哩（月上限 6 萬哩；首刷享 1 年華夏金卡；至 2026/12/31）' },
  '中信華航鼎尊無限卡': { rateLabel: '86折起 / $9/哩', rateValue: 7.5, summary: '華航官網專區 86 折起＋華航／海外 2 倍哩程 NT$9/哩（月上限 8 萬哩；首刷享 2 年華夏金卡；至 2026/12/31）' },
  '中信中華電信聯名卡': { rateLabel: '最高 3%', rateValue: 3, summary: '中華電信費代繳與門市消費最高 3% 電信點數（基本 1%＋指定加碼 2%，點數可折抵電信費，上限依卡等；至 2026/12/31）' },
  '中信商旅鈦金卡': { rateLabel: '最高 2.5%', rateValue: 2.5, summary: '國內 1%、海外 2.5% 現金回饋無上限，繳稅／保費常有加碼' },
  '中信寰遊美國運通卡': { rateLabel: '最高 1.5%', rateValue: 1.5, summary: '日常與餐飲消費紅利回饋，無需高額年費即可體驗 AMEX' },
  '中信統一企業認同卡（已停止申辦）': { rateLabel: '最高 1%', rateValue: 1, summary: '舊版統一企業認同卡（已停發，建議改申辦中信 uniopen 聯名卡）' },
  '中信遠東 SOGO 聯名卡': { rateLabel: '最高 3%', rateValue: 3, summary: '限「全台遠東 SOGO 百貨」體系（與台中廣三 SOGO 不同）：館內 9 折起、點數加倍與免費停車（至 2026/12/31）' },

  // 823 將來銀行
  '將來大將卡': { rateLabel: '最高 3%', rateValue: 3, summary: '簽帳金融卡國內外一般消費與指定通路最高 3% N 點回饋' },
  '將來將將卡': { rateLabel: '最高 5%', rateValue: 5, summary: '海外實體最高 5%、指定網購／外送最高 3.5% N 點回饋' },

  // 824 連線銀行
  'LINE Bank 快點卡': { rateLabel: '最高 4%', rateValue: 4, summary: '簽帳金融卡指定時段（快點吃午餐／週末）綁 LINE Pay 最高 4%' },
  'LINE Bank 聯名卡（聯邦）': { rateLabel: '最高 4%', rateValue: 4, summary: '國內 1%、海外 2.5% 無上限，網購／影音／電玩最高 4%' },
  'LINE Bank 聯名卡（渣打）': { rateLabel: '最高 3%', rateValue: 3, summary: '國內 2%、海外 3% 現金回饋無上限' },

  // 826 台灣樂天信用卡
  '樂天信用卡（一般卡）': { rateLabel: '最高 2%', rateValue: 2, summary: '日本旅遊商店優惠券與國內外一般消費回饋' },
  '樂天桃猿聯名卡': { rateLabel: '最高 3%', rateValue: 3, summary: '樂天桃猿主場購票與周邊折扣，指定通路最高 3%' },
  '樂天樂翔御璽卡': { rateLabel: '最高 3%', rateValue: 3, summary: '旅遊／航空與日本消費加碼回饋最高 3%' },
  '樂天樂翔無限卡': { rateLabel: '最高 3.5%', rateValue: 3.5, summary: '海外與旅遊高回饋，附機場貴賓室與接送禮遇' },
  '樂天虎航卡': { rateLabel: '最高 8折起', rateValue: 4.5, summary: '台灣虎航官網購票 8 折起與日本實體消費加碼回饋' },

  // 999 美國運通
  '美國運通簽帳白金卡': { rateLabel: '餐飲 5折起', rateValue: 4, summary: '全台五星飯店餐廳兩人同行一人免費、全球無限貴賓室與 FHR 禮遇（年費 $36,800）' },
  '美國運通信用白金卡': { rateLabel: '餐飲 5折起', rateValue: 3.5, summary: '五星飯店餐廳兩人同行一人免費與住宿優惠（年費 $8,500）' },
  '美國運通簽帳金卡': { rateLabel: '餐飲 85折起', rateValue: 2.5, summary: '精選餐廳折扣與旅遊保險、會員酬賓積分累積' },
  '美國運通長榮航空簽帳白金卡': { rateLabel: '最優 $25/哩', rateValue: 4, summary: '長榮官網購票加碼哩程、長榮貴賓室與優先報到（年費 $36,800）' },
  '美國運通長榮航空簽帳金卡': { rateLabel: '最優 $25/哩', rateValue: 3.5, summary: '一般消費 NT$25/哩累積長榮無限萬哩遊哩程' },
  '美國運通晶華珍饌信用白金卡': { rateLabel: '晶華 5折起', rateValue: 3.5, summary: '晶華酒店集團餐廳兩人同行一人免費與住房優惠' },

  // 精選主力卡補齊（確保 335 款全銀行卡庫 100% 精準對應）
  '合庫卡娜赫拉悠遊聯名卡（環保綠能）': { rateLabel: '最高 11%', rateValue: 11, summary: '行動支付／網購／遊戲最高 11%（加碼上限 $100/月，當期需一般消費滿 $2,999）' },
  '一銀 iLEO 信用卡': { rateLabel: '最高 3%', rateValue: 3, summary: '新戶最高 10%、指定行動支付／網購與海外消費最高 2%～3%' },
  '一銀 iLEO FUTURE 2.0 信用卡': { rateLabel: '最高 3%', rateValue: 3, summary: '指定數位／行動支付／海外消費最高 2%～3%' },
  '一銀宜蘭認同卡': { rateLabel: '最高 5%', rateValue: 5, summary: '宜蘭地區餐飲／旅宿／交通與指定通路最高 5% 現金回饋' },
  '華南 i 網購生活卡': { rateLabel: '最高 10%', rateValue: 10, summary: '網購 3.5%（上限 $350/月）、指定串流與外送最高 10%' },
  '華南 SnY 信用卡': { rateLabel: '最高 5%', rateValue: 5, summary: '綁定指定行動支付與網購最高 5%（需達低消與電子帳單門檻）' },
  '彰銀 My 樂現金回饋卡': { rateLabel: '最高 3.5%', rateValue: 3.5, summary: '台灣 Pay／街口／LINE Pay 等 6 大行動支付最高 3.5%（每月 1 日登錄）' },
  '彰銀 My 購卡': { rateLabel: '最高 10%', rateValue: 10, summary: '週末指定電商／遊戲／外送最高 6%～10%（加碼上限 $300/月）' },
  '富邦 J Cash 卡': { rateLabel: '最高 6%', rateValue: 6, summary: '日韓泰實體消費 3% 無上限，登錄再加碼最高 6% 現金回饋' },
  '富邦 momo 卡': { rateLabel: '最高 7%', rateValue: 7, summary: 'momo 購物網 3% mo 幣無上限，千大品牌最高 7%' },
  '國泰 CUBE 卡': { rateLabel: '最高 3.3%', rateValue: 3.3, summary: '每日切換 7 大權益最高 3.3% 小樹點無上限，壽星切慶生月指定通路最高 10%' },
  '兆豐 e 秒刷鈦金卡': { rateLabel: '最高 3%', rateValue: 3, summary: '不限通路網購最高 3% 現金回饋（上限 $200/月，可刷 $8,000）' },
  '兆豐宇宙明星 BT21 信用卡': { rateLabel: '最高 3%', rateValue: 3, summary: '綁定 Apple Pay／LINE Pay／街口等行動支付最高 3%（上限 $150/月）' },
  '渣打 LINE Bank 聯名卡': { rateLabel: '最高 3%', rateValue: 3, summary: '國內 2%、海外 3% 現金回饋無上限，免切權益免登錄' },
  '滙豐 Live+ 現金回饋卡': { rateLabel: '最高 4.88%', rateValue: 4.88, summary: '餐飲／購物／娛樂最高 4.88%（含自動扣繳加碼，月上限 888 點）' },
  '滙豐匯鑽卡': { rateLabel: '最高 6%', rateValue: 6, summary: '指定行動支付／外送／網購 3%，集滿 5,000 點可翻倍換 $10,000（最高 6%）' },
  '新光 OU 點點卡': { rateLabel: '最高 4%', rateValue: 4, summary: '綁定電子支付與指定網購最高 4%（需 OU 數位帳戶自扣與電子帳單）' },
  '新光寰宇現金回饋卡': { rateLabel: '最高 3%', rateValue: 3, summary: '指定行動支付與海外消費最高 3%，國內一般消費 1%' },
  '陽信曜晶卡': { rateLabel: '最高 2.5%', rateValue: 2.5, summary: '國內 0.6%、海外 2.5% 現金回饋無上限' },
  '聯邦 M 卡': { rateLabel: '最高 6%', rateValue: 6, summary: '交通／旅遊／航空／飯店最高 6%（上限 $300/月），保費最高 1.2%' },
  '聯邦 MaiCoin 聯名卡': { rateLabel: '最高 2%', rateValue: 2, summary: '國內 1%、海外 2% 回饋可自動兌換等值加密貨幣' },
  '遠銀樂家＋卡': { rateLabel: '最高 4%', rateValue: 4, summary: '寵物／藥妝／百貨／量販指定通路最高 4%（需遠銀帳戶自扣；不含全聯）' },
  '永豐 DAWAY 卡': { rateLabel: '最高 6%', rateValue: 6, summary: '新戶 LINE Pay 最高 6%、舊戶國內 0.5%／海外 2.5% LINE POINTS' },
  '永豐 DAWHO 現金回饋信用卡': { rateLabel: '最高 7%', rateValue: 7, summary: '國內一般消費基本 1%＋大戶指定任務加碼 2.5%＝3.5%（上限 $400/月；大戶 Plus 最高 5% 上限 $1,000/月），七大通路最高 7%' },
  '玉山 Unicard': { rateLabel: '最高 4.5%', rateValue: 4.5, summary: '百大特店切換任意選 3.5%／UP 選最高 4.5% e point（UP 選月上限 5,000 點）' },
  '凱基魔 BUY 悠遊鈦金卡': { rateLabel: '最高 4%', rateValue: 4, summary: '綁定指定行動支付最高 4%（當期需滿 $3,000 並每月登錄，加碼上限 $300/月）' },
  '凱基幣享卡': { rateLabel: '最高 7%', rateValue: 7, summary: '國內 1%、海外 2%、指定旅遊與數位通路最高 7% 現金點' },
  '台新 Richart 卡': { rateLabel: '最高 3.3%', rateValue: 3.3, summary: '每日切換 7 大權益最高 3.3% 台新 Point 無上限，Richart Life 領券最高 10%' },
  '台新玫瑰 Giving 卡': { rateLabel: '最高 2%', rateValue: 2, summary: '節假日國內消費與海外消費最高 2% 台新 Point（月上限 3,000 點）' },
  '中信 LINE Pay 信用卡': { rateLabel: '最高 16%', rateValue: 16, summary: '國內 1%、海外 2.8% 無上限，指定特店最高 16% LINE POINTS' },
  '樂天 Panda J 卡': { rateLabel: '最高 5%', rateValue: 5, summary: '日韓泰實體消費最高 5%、指定航空／旅行社最高 3% 現金回饋' },
};

export function lookupCatalogCardReward(
  cardName: string,
  note?: string
): CatalogCardRewardInfo {
  const trimmed = cardName.trim();
  const exact = EXACT_CARD_REWARDS[trimmed];
  if (exact) return exact;

  // Fallback fuzzy match by cardName inclusion
  for (const [key, info] of Object.entries(EXACT_CARD_REWARDS)) {
    if (trimmed.includes(key) || key.includes(trimmed)) {
      return info;
    }
  }

  // Parse rate from custom card note if user wrote one (e.g. "最高 3%", "$10/哩", "85折")
  const trimmedNote = note?.trim() ?? '';
  if (trimmedNote) {
    const pctMatch = trimmedNote.match(/(\d+(?:\.\d+)?)%/);
    if (pctMatch) {
      return {
        rateLabel: `最高 ${pctMatch[1]}%`,
        rateValue: Number.parseFloat(pctMatch[1]) || 1,
        summary: trimmedNote,
      };
    }
    const mileMatch = trimmedNote.match(/(?:NT\$|\$)?(\d+)\s*[/／]\s*哩/);
    if (mileMatch) {
      return {
        rateLabel: `最優 $${mileMatch[1]}/哩`,
        rateValue: 4,
        summary: trimmedNote,
      };
    }
    return {
      rateLabel: '自訂備註',
      rateValue: 0.5,
      summary: trimmedNote,
    };
  }

  return {
    rateLabel: '國內約 1%',
    rateValue: 1,
    summary: '一般消費約 0.5%～1% 基礎回饋，特定加碼活動請以發卡銀行當期公告為準',
  };
}
