import type { CardNetwork, CardThemeId } from '@/types/models';

export interface BankCardCatalogItem {
  id: string;
  cardName: string;
  networks: CardNetwork[];
  defaultTheme: CardThemeId;
  highlight?: string;
}

export interface BankCatalogEntry {
  bankCode: string;
  bankName: string;
  cards: BankCardCatalogItem[];
}

export const LEGAL_URLS = {
  iosTerms: 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/',
  androidTerms: 'https://play.google.com/about/play-terms/',
  supportEmail: 'support@cardpromorush.app',
} as const;

const RAW_TAIWAN_BANK_CATALOG: BankCatalogEntry[] = [
  {
    bankCode: '004',
    bankName: '臺灣銀行',
    cards: [
      { id: 'bot-ipass-business', cardName: '臺銀一卡通鈦金商旅卡', networks: ['Mastercard'], defaultTheme: 'ocean' },
      { id: 'bot-green', cardName: '臺銀綠行卡', networks: ['Mastercard'], defaultTheme: 'emerald' },
    ],
  },
  {
    bankCode: '005',
    bankName: '土地銀行',
    cards: [
      { id: 'land-dodo', cardName: '土銀 Do Do 運動卡', networks: ['JCB'], defaultTheme: 'emerald' },
      { id: 'land-icash', cardName: '土銀 icash2.0 聯名鈦金卡', networks: ['Mastercard'], defaultTheme: 'midnight' },
      { id: 'land-jcb-precious', cardName: '土銀極緻卡', networks: ['JCB'], defaultTheme: 'emerald', highlight: 'JCB 悠遊自動加值 10% 熱門卡' },
      { id: 'land-yulin', cardName: '土銀羽麟閃耀卡', networks: ['JCB'], defaultTheme: 'gold' },
      { id: 'land-linyang', cardName: '土銀麟洋羽球認同卡', networks: ['JCB'], defaultTheme: 'ocean' },
    ],
  },
  {
    bankCode: '006',
    bankName: '合庫商銀',
    cards: [
      { id: 'tcb-ienjoy', cardName: '合庫 i 享樂生活卡', networks: ['Mastercard'], defaultTheme: 'ocean' },
      { id: 'tcb-isports', cardName: '合庫 i 運動卡', networks: ['Mastercard'], defaultTheme: 'emerald' },
      { id: 'tcb-visa-mortgage', cardName: '合庫 VISA 御璽房貸卡', networks: ['VISA'], defaultTheme: 'midnight' },
      { id: 'tcb-kanahei-icash', cardName: '合庫卡娜赫拉 icash 聯名卡（夢想鑽現）', networks: ['JCB', 'VISA'], defaultTheme: 'crimson' },
      { id: 'tcb-kanahei-easy', cardName: '合庫卡娜赫拉悠遊聯名卡（環保綠能）', networks: ['JCB', 'VISA'], defaultTheme: 'emerald', highlight: 'JCB 版支援悠遊自動加值搶登錄' },
      { id: 'tcb-lohas', cardName: '合庫樂活卡', networks: ['JCB', 'Mastercard'], defaultTheme: 'emerald' },
    ],
  },
  {
    bankCode: '007',
    bankName: '第一銀行',
    cards: [
      { id: 'first-icash', cardName: '一銀 icash 聯名卡', networks: ['Mastercard', 'JCB'], defaultTheme: 'ocean' },
      { id: 'first-ileo', cardName: '一銀 iLEO 信用卡', networks: ['VISA'], defaultTheme: 'crimson', highlight: '行動支付與指定通路加碼' },
      { id: 'first-jcb', cardName: '一銀 JCB 信用卡', networks: ['JCB'], defaultTheme: 'gold' },
      { id: 'first-wonderful', cardName: '一銀 Wonderful 星璨卡', networks: ['Mastercard'], defaultTheme: 'violet' },
      { id: 'first-ipass', cardName: '一銀一卡通聯名卡', networks: ['JCB', 'Mastercard'], defaultTheme: 'emerald' },
      { id: 'first-yilan', cardName: '一銀宜蘭認同卡', networks: ['JCB'], defaultTheme: 'emerald', highlight: 'JCB 悠遊聯名熱門卡' },
      { id: 'first-easycard', cardName: '一銀悠遊聯名卡', networks: ['JCB', 'VISA', 'Mastercard'], defaultTheme: 'ocean' },
      { id: 'first-taoyuan-citizen', cardName: '一銀桃園市市民卡聯名卡', networks: ['JCB', 'Mastercard'], defaultTheme: 'ocean' },
      { id: 'first-taoyuan-id', cardName: '一銀桃園市認同卡', networks: ['JCB', 'Mastercard'], defaultTheme: 'ocean' },
      { id: 'first-greenlife', cardName: '一銀綠活卡', networks: ['JCB'], defaultTheme: 'emerald' },
      { id: 'first-esky', cardName: '一銀義享天地聯名卡', networks: ['VISA', 'Mastercard'], defaultTheme: 'crimson' },
      { id: 'first-titanium', cardName: '一銀鈦金商旅卡', networks: ['Mastercard'], defaultTheme: 'midnight' },
    ],
  },
  {
    bankCode: '008',
    bankName: '華南銀行',
    cards: [
      { id: 'hncb-inet', cardName: '華南 i 網購生活卡', networks: ['VISA', 'JCB'], defaultTheme: 'ocean', highlight: '網購與 JCB 悠遊聯名' },
      { id: 'hncb-jcb', cardName: '華南 JCB 信用卡', networks: ['JCB'], defaultTheme: 'gold' },
      { id: 'hncb-openpoint', cardName: '華南 OPENPOINT 超級點數聯名卡', networks: ['VISA', 'JCB', 'Mastercard'], defaultTheme: 'crimson' },
      { id: 'hncb-richplus', cardName: '華南 Rich+ 富家卡', networks: ['VISA'], defaultTheme: 'gold' },
      { id: 'hncb-sny', cardName: '華南 SnY 信用卡', networks: ['VISA'], defaultTheme: 'crimson', highlight: '網購與行動支付高回饋' },
      { id: 'hncb-dodo', cardName: '華南嘟嘟房聯名卡', networks: ['Mastercard'], defaultTheme: 'titanium' },
      { id: 'hncb-gourmet-world', cardName: '華南美饌世界卡', networks: ['Mastercard'], defaultTheme: 'midnight' },
      { id: 'hncb-gourmet-bonus', cardName: '華南美饌紅利卡', networks: ['JCB', 'VISA'], defaultTheme: 'gold' },
      { id: 'hncb-super', cardName: '華南超鑽現金回饋卡', networks: ['VISA', 'Mastercard'], defaultTheme: 'midnight' },
      { id: 'hncb-super-infinite', cardName: '華南超鑽現金回饋無限卡', networks: ['VISA'], defaultTheme: 'midnight' },
    ],
  },
  {
    bankCode: '009',
    bankName: '彰化銀行',
    cards: [
      { id: 'chb-myle', cardName: '彰銀 My 樂現金回饋卡', networks: ['Mastercard'], defaultTheme: 'crimson', highlight: '每月 1 號 08:00 登錄 6 大行動支付加碼' },
      { id: 'chb-mygo', cardName: '彰銀 My 購卡', networks: ['VISA'], defaultTheme: 'ocean', highlight: '週末網購與數位通路加碼' },
      { id: 'chb-fun', cardName: '彰銀商旅御璽 Fun 心卡', networks: ['VISA'], defaultTheme: 'midnight' },
      { id: 'chb-mackay', cardName: '彰銀馬偕認同卡', networks: ['VISA'], defaultTheme: 'ocean' },
    ],
  },
  {
    bankCode: '011',
    bankName: '上海銀行',
    cards: [
      { id: 'scsb-teresa', cardName: '上海 Teresa 卡', networks: ['JCB'], defaultTheme: 'crimson', highlight: '每月 1 號 09:00 JCB 10% ＋ 悠遊加碼' },
      { id: 'scsb-minion', cardName: '上海小小兵回饋卡', networks: ['Mastercard'], defaultTheme: 'gold' },
      { id: 'scsb-minion-debit', cardName: '上海小小兵悠遊 Debit 卡', networks: ['Mastercard'], defaultTheme: 'gold' },
      { id: 'scsb-simple', cardName: '上海簡單卡', networks: ['VISA'], defaultTheme: 'ocean' },
    ],
  },
  {
    bankCode: '012',
    bankName: '台北富邦',
    cards: [
      { id: 'fubon-costco', cardName: '富邦 Costco 聯名卡', networks: ['Mastercard'], defaultTheme: 'midnight' },
      { id: 'fubon-j-cash', cardName: '富邦 J Cash 卡', networks: ['JCB', 'VISA'], defaultTheme: 'ocean', highlight: '日韓旅遊與 JCB 悠遊自動加值活動' },
      { id: 'fubon-j-points', cardName: '富邦 J POINTS 卡', networks: ['JCB', 'VISA'], defaultTheme: 'ocean' },
      { id: 'fubon-ju', cardName: '富邦 JU 卡', networks: ['JCB', 'VISA'], defaultTheme: 'violet' },
      { id: 'fubon-momo', cardName: '富邦 momo 卡', networks: ['VISA', 'Mastercard'], defaultTheme: 'crimson', highlight: 'momo 檔期與週六加碼搶登錄' },
      { id: 'fubon-openpossible', cardName: '富邦 Open Possible 聯名卡', networks: ['VISA'], defaultTheme: 'gold' },
      { id: 'fubon-twm', cardName: '富邦台灣大哥大悠遊聯名卡', networks: ['VISA', 'Mastercard'], defaultTheme: 'ocean' },
      { id: 'fubon-braves', cardName: '富邦悍將勇士聯名卡', networks: ['VISA'], defaultTheme: 'ocean' },
      { id: 'fubon-digital', cardName: '富邦數位生活卡（停止申辦）', networks: ['VISA', 'Mastercard'], defaultTheme: 'titanium' },
    ],
  },
  {
    bankCode: '013',
    bankName: '國泰世華',
    cards: [
      { id: 'cathay-cube', cardName: '國泰 CUBE 卡', networks: ['VISA', 'Mastercard', 'JCB'], defaultTheme: 'emerald', highlight: 'CUBE App 每週領券與多權益切換' },
      { id: 'cathay-cube-icash', cardName: '國泰 CUBE icash 卡', networks: ['VISA', 'Mastercard', 'JCB'], defaultTheme: 'emerald' },
      { id: 'cathay-am-world', cardName: '國泰亞洲萬里通聯名世界卡', networks: ['Mastercard'], defaultTheme: 'midnight' },
      { id: 'cathay-am-platinum', cardName: '國泰亞洲萬里通聯名白金卡', networks: ['Mastercard'], defaultTheme: 'titanium' },
      { id: 'cathay-am-lixiang', cardName: '國泰亞洲萬里通聯名里享卡', networks: ['Mastercard'], defaultTheme: 'ocean' },
      { id: 'cathay-am-titanium', cardName: '國泰亞洲萬里通聯名鈦商卡', networks: ['Mastercard'], defaultTheme: 'ocean' },
      { id: 'cathay-fpc', cardName: '國泰台塑聯名卡', networks: ['VISA', 'Mastercard', 'JCB'], defaultTheme: 'ocean' },
      { id: 'cathay-cashback', cardName: '國泰現金回饋御璽卡', networks: ['VISA'], defaultTheme: 'midnight' },
      { id: 'cathay-shopee', cardName: '國泰蝦皮購物聯名卡', networks: ['Mastercard'], defaultTheme: 'crimson' },
      { id: 'cathay-eva-sig', cardName: '國泰長榮航空御璽卡', networks: ['VISA'], defaultTheme: 'emerald' },
      { id: 'cathay-eva-extsig', cardName: '國泰長榮航空極致御璽卡', networks: ['VISA'], defaultTheme: 'emerald' },
      { id: 'cathay-eva-extinf', cardName: '國泰長榮航空極致無限卡', networks: ['VISA'], defaultTheme: 'midnight' },
      { id: 'cathay-eva-inf', cardName: '國泰長榮航空無限卡', networks: ['VISA'], defaultTheme: 'emerald' },
    ],
  },
  {
    bankCode: '016',
    bankName: '高雄銀行',
    cards: [
      { id: 'bok-going', cardName: '高銀高雄 going 鈦金卡', networks: ['Mastercard'], defaultTheme: 'ocean' },
    ],
  },
  {
    bankCode: '017',
    bankName: '兆豐商銀',
    cards: [
      { id: 'mega-ehappy', cardName: '兆豐 e 秒 Happy 悠遊鈦金卡', networks: ['Mastercard'], defaultTheme: 'ocean' },
      { id: 'mega-eswipe', cardName: '兆豐 e 秒刷鈦金卡', networks: ['Mastercard'], defaultTheme: 'ocean', highlight: '網購與海外消費主力' },
      { id: 'mega-gogoro', cardName: '兆豐 Gogoro 聯名卡', networks: ['Mastercard'], defaultTheme: 'emerald' },
      { id: 'mega-megaone', cardName: '兆豐 Mega One 一卡通聯名卡', networks: ['Mastercard'], defaultTheme: 'crimson' },
      { id: 'mega-world', cardName: '兆豐世界卡', networks: ['Mastercard'], defaultTheme: 'midnight' },
      { id: 'mega-lido', cardName: '兆豐利多御璽卡', networks: ['VISA'], defaultTheme: 'midnight' },
      { id: 'mega-bt21', cardName: '兆豐宇宙明星 BT21 信用卡', networks: ['Mastercard'], defaultTheme: 'violet', highlight: '行動支付高回饋' },
      { id: 'mega-haiyue', cardName: '兆豐海悅國際聯名卡', networks: ['Mastercard'], defaultTheme: 'gold' },
      { id: 'mega-infinite', cardName: '兆豐無限卡', networks: ['VISA'], defaultTheme: 'midnight' },
      { id: 'mega-workinghouse', cardName: '兆豐生活工場聯名卡', networks: ['Mastercard'], defaultTheme: 'emerald' },
      { id: 'mega-lions', cardName: '兆豐統一 7-ELEVEN 獅聯名卡', networks: ['Mastercard'], defaultTheme: 'crimson' },
    ],
  },
  {
    bankCode: '048',
    bankName: '王道銀行',
    cards: [
      { id: 'obank-debit', cardName: '王道簽帳金融卡', networks: ['VISA', 'Mastercard'], defaultTheme: 'gold' },
    ],
  },
  {
    bankCode: '053',
    bankName: '台中銀行',
    cards: [
      { id: 'tcbbank-jcb', cardName: '台中銀 JCB 現金回饋卡', networks: ['JCB'], defaultTheme: 'gold' },
      { id: 'tcbbank-mysense', cardName: '台中銀 MySense 悠遊御璽卡', networks: ['VISA'], defaultTheme: 'ocean' },
    ],
  },
  {
    bankCode: '081',
    bankName: '滙豐銀行',
    cards: [
      { id: 'hsbc-liveplus', cardName: '滙豐 Live+ 現金回饋卡', networks: ['VISA'], defaultTheme: 'crimson', highlight: '餐飲、購物、娛樂高回饋' },
      { id: 'hsbc-diamond', cardName: '滙豐匯鑽卡', networks: ['VISA'], defaultTheme: 'midnight', highlight: '指定行動支付與網購翻倍回饋' },
      { id: 'hsbc-travel-sig', cardName: '滙豐旅人御璽卡', networks: ['VISA'], defaultTheme: 'gold' },
      { id: 'hsbc-travel-inf', cardName: '滙豐旅人無限卡', networks: ['VISA'], defaultTheme: 'midnight' },
      { id: 'hsbc-travel-light', cardName: '滙豐旅人輕旅卡', networks: ['VISA'], defaultTheme: 'ocean' },
      { id: 'hsbc-cashback', cardName: '滙豐現金回饋御璽卡', networks: ['VISA'], defaultTheme: 'ocean' },
    ],
  },
  {
    bankCode: '103',
    bankName: '新光銀行',
    cards: [
      { id: 'skbank-esg', cardName: '新光 ESG 白金卡', networks: ['VISA'], defaultTheme: 'emerald' },
      { id: 'skbank-ou', cardName: '新光 OU 點點卡', networks: ['Mastercard'], defaultTheme: 'crimson', highlight: '網購與外送通路高回饋' },
      { id: 'skbank-installment7', cardName: '新光分期七卡', networks: ['VISA', 'Mastercard'], defaultTheme: 'ocean' },
      { id: 'skbank-huanyu', cardName: '新光寰宇現金回饋卡', networks: ['VISA', 'Mastercard'], defaultTheme: 'ocean', highlight: '行動支付與海外消費' },
      { id: 'skbank-easycard', cardName: '新光悠遊聯名卡', networks: ['JCB', 'VISA'], defaultTheme: 'gold' },
      { id: 'skbank-skm', cardName: '新光新光三越聯名卡', networks: ['VISA', 'Mastercard', 'JCB'], defaultTheme: 'crimson' },
      { id: 'skbank-eda', cardName: '新光義大世界聯名卡', networks: ['VISA'], defaultTheme: 'violet' },
    ],
  },
  {
    bankCode: '108',
    bankName: '陽信銀行',
    cards: [
      { id: 'sunny-jcb', cardName: '陽信 JCB 晶緻卡', networks: ['JCB'], defaultTheme: 'gold', highlight: 'JCB 悠遊 10% 活動' },
      { id: 'sunny-ipass', cardName: '陽信一卡通聯名鈦金卡', networks: ['Mastercard'], defaultTheme: 'ocean' },
      { id: 'sunny-pengda', cardName: '陽信彭大家族聯名卡', networks: ['JCB'], defaultTheme: 'crimson' },
      { id: 'sunny-yaojing', cardName: '陽信曜晶卡', networks: ['JCB'], defaultTheme: 'gold', highlight: '日本消費與 JCB 加碼' },
      { id: 'sunny-fcu', cardName: '陽信逢甲人一卡通鈦金認同卡', networks: ['Mastercard'], defaultTheme: 'emerald' },
    ],
  },
  {
    bankCode: '803',
    bankName: '聯邦銀行',
    cards: [
      { id: 'ubot-jcb', cardName: '聯邦 JCB 信用卡', networks: ['JCB'], defaultTheme: 'gold' },
      { id: 'ubot-jihe', cardName: '聯邦吉鶴卡', networks: ['JCB'], defaultTheme: 'gold', highlight: 'JCB 悠遊 10% ＋ 日本國內高回饋主力卡' },
      { id: 'ubot-mworld', cardName: '聯邦 M 世界卡', networks: ['Mastercard'], defaultTheme: 'midnight' },
      { id: 'ubot-mcard', cardName: '聯邦 M 卡', networks: ['VISA'], defaultTheme: 'crimson', highlight: '交通旅遊與保費高回饋' },
      { id: 'ubot-green', cardName: '聯邦綠卡', networks: ['VISA'], defaultTheme: 'emerald' },
      { id: 'ubot-linepoint', cardName: '聯邦賴點卡', networks: ['VISA'], defaultTheme: 'emerald' },
      { id: 'ubot-linebank', cardName: '聯邦 LINE Bank 聯名卡', networks: ['VISA'], defaultTheme: 'emerald' },
    ],
  },
  {
    bankCode: '805',
    bankName: '遠東商銀',
    cards: [
      { id: 'feib-bankee', cardName: '遠銀 Bankee 信用卡', networks: ['Mastercard'], defaultTheme: 'midnight' },
      { id: 'feib-newcentury', cardName: '遠銀 New Century 信用卡', networks: ['VISA'], defaultTheme: 'ocean' },
      { id: 'feib-happygo', cardName: '遠銀快樂信用卡', networks: ['JCB', 'Mastercard'], defaultTheme: 'ocean' },
      { id: 'feib-happyplus', cardName: '遠銀樂家＋卡', networks: ['Mastercard'], defaultTheme: 'crimson', highlight: '親子、寵物、量販與海外回饋' },
      { id: 'feib-happygo-travel', cardName: '遠銀樂行卡', networks: ['Mastercard'], defaultTheme: 'emerald' },
    ],
  },
  {
    bankCode: '806',
    bankName: '元大銀行',
    cards: [
      { id: 'yuanta-hellokitty', cardName: '元大 Hello Kitty 鑽金聯名卡', networks: ['Mastercard', 'JCB'], defaultTheme: 'crimson' },
      { id: 'yuanta-ipass-earn', cardName: '元大 iPASS 現賺御璽卡', networks: ['VISA'], defaultTheme: 'ocean' },
      { id: 'yuanta-life', cardName: '元大 Life 卡', networks: ['Mastercard'], defaultTheme: 'emerald' },
      { id: 'yuanta-share', cardName: '元大分享黑啤卡', networks: ['Mastercard'], defaultTheme: 'midnight' },
      { id: 'yuanta-ipass-precious', cardName: '元大愛 PASS 晶緻/鈦金卡', networks: ['JCB', 'Mastercard'], defaultTheme: 'gold' },
      { id: 'yuanta-icash', cardName: '元大鑽金 icash 聯名卡', networks: ['Mastercard'], defaultTheme: 'ocean' },
      { id: 'yuanta-ipass', cardName: '元大鑽金一卡通聯名卡', networks: ['Mastercard'], defaultTheme: 'ocean' },
      { id: 'yuanta-diamond', cardName: '元大鑽金智富卡', networks: ['VISA', 'Mastercard', 'JCB'], defaultTheme: 'gold' },
    ],
  },
  {
    bankCode: '807',
    bankName: '永豐銀行',
    cards: [
      { id: 'sinopac-55688', cardName: '永豐 55688 聯名卡', networks: ['Mastercard'], defaultTheme: 'gold' },
      { id: 'sinopac-daway', cardName: '永豐 DAWAY 卡', networks: ['VISA'], defaultTheme: 'emerald', highlight: 'LINE Pay 高回饋主力' },
      { id: 'sinopac-dawho', cardName: '永豐 DAWHO 現金回饋信用卡', networks: ['VISA'], defaultTheme: 'midnight', highlight: '大戶七大指定通路加碼' },
      { id: 'sinopac-mitsui', cardName: '永豐 MITSUI OUTLET PARK 卡', networks: ['JCB', 'Mastercard'], defaultTheme: 'ocean' },
      { id: 'sinopac-prestige-amex', cardName: '永豐 Prestige 美國運通卡', networks: ['AMEX'], defaultTheme: 'titanium' },
      { id: 'sinopac-sport', cardName: '永豐 SPORT 卡', networks: ['Mastercard'], defaultTheme: 'emerald' },
      { id: 'sinopac-insurance', cardName: '永豐保倍卡', networks: ['VISA', 'Mastercard'], defaultTheme: 'ocean' },
      { id: 'sinopac-batong', cardName: '永豐八通卡', networks: ['VISA'], defaultTheme: 'gold' },
      { id: 'sinopac-dream', cardName: '永豐夢行卡', networks: ['VISA', 'Mastercard'], defaultTheme: 'ocean' },
      { id: 'sinopac-green', cardName: '永豐現金回饋 Green 卡', networks: ['Mastercard'], defaultTheme: 'emerald' },
      { id: 'sinopac-cashback-visa', cardName: '永豐現金回饋 VISA 卡', networks: ['VISA'], defaultTheme: 'ocean' },
      { id: 'sinopac-bibi', cardName: '永豐幣倍卡', networks: ['Mastercard', 'JCB'], defaultTheme: 'ocean' },
    ],
  },
  {
    bankCode: '808',
    bankName: '玉山銀行',
    cards: [
      { id: 'esun-icash', cardName: '玉山 icash 聯名卡', networks: ['Mastercard', 'JCB'], defaultTheme: 'ocean' },
      { id: 'esun-nissan', cardName: '玉山 NISSAN 悠遊聯名卡', networks: ['JCB', 'Mastercard'], defaultTheme: 'midnight' },
      { id: 'esun-only', cardName: '玉山 Only 卡（停止申辦）', networks: ['VISA', 'Mastercard'], defaultTheme: 'titanium' },
      { id: 'esun-unicard', cardName: '玉山 Unicard', networks: ['VISA', 'Mastercard'], defaultTheme: 'violet', highlight: '百大特店回饋與玉山 Wallet 活動登錄' },
      { id: 'esun-ubear', cardName: '玉山 U Bear 信用卡', networks: ['Mastercard'], defaultTheme: 'midnight' },
      { id: 'esun-kumamon', cardName: '玉山熊本熊卡', networks: ['JCB'], defaultTheme: 'crimson', highlight: '日本消費與 JCB 10% 活動' },
      { id: 'esun-pi', cardName: '玉山 Pi 拍錢包信用卡', networks: ['Mastercard'], defaultTheme: 'ocean' },
      { id: 'esun-world', cardName: '玉山世界卡', networks: ['Mastercard'], defaultTheme: 'midnight' },
      { id: 'esun-blackbear', cardName: '玉山台灣黑熊認同卡', networks: ['Mastercard'], defaultTheme: 'emerald' },
      { id: 'esun-business', cardName: '玉山商務御璽卡', networks: ['VISA'], defaultTheme: 'midnight' },
      { id: 'esun-poya', cardName: '玉山寶雅悠遊聯名卡', networks: ['JCB'], defaultTheme: 'crimson' },
      { id: 'esun-ecard-pet', cardName: '玉山數位 e 卡（寵生活版）', networks: ['Mastercard'], defaultTheme: 'emerald' },
      { id: 'esun-ecard-fashion', cardName: '玉山數位 e 卡（輕時尚版）', networks: ['Mastercard'], defaultTheme: 'violet' },
      { id: 'esun-insurance', cardName: '玉山數位保險卡', networks: ['Mastercard'], defaultTheme: 'ocean' },
      { id: 'esun-eztravel', cardName: '玉山易遊卡', networks: ['Mastercard'], defaultTheme: 'ocean' },
      { id: 'esun-starlux-elite', cardName: '玉山星宇航空世界之極卡', networks: ['Mastercard'], defaultTheme: 'gold' },
      { id: 'esun-starlux-world', cardName: '玉山星宇航空世界卡', networks: ['Mastercard'], defaultTheme: 'midnight' },
      { id: 'esun-starlux-biz', cardName: '玉山星宇航空商務鈦金卡', networks: ['Mastercard'], defaultTheme: 'titanium' },
      { id: 'esun-starlux-ti', cardName: '玉山星宇航空鈦金卡', networks: ['Mastercard'], defaultTheme: 'ocean' },
      { id: 'esun-doctor', cardName: '玉山醫師卡', networks: ['VISA'], defaultTheme: 'emerald' },
    ],
  },
  {
    bankCode: '809',
    bankName: '凱基銀行',
    cards: [
      { id: 'kgib-cashback', cardName: '凱基現金回饋卡', networks: ['VISA'], defaultTheme: 'emerald' },
      { id: 'kgib-karat', cardName: '凱基誠品聯名卡', networks: ['Mastercard'], defaultTheme: 'gold' },
      { id: 'kgib-dual', cardName: '凱基雙幣哩程卡', networks: ['Mastercard'], defaultTheme: 'midnight' },
      { id: 'kgib-mofun', cardName: '凱基魔 FUN 悠遊御璽卡', networks: ['VISA'], defaultTheme: 'crimson' },
      { id: 'kgib-magic', cardName: '凱基魔 BUY 悠遊鈦金卡', networks: ['Mastercard'], defaultTheme: 'ocean', highlight: '行動支付登錄加碼' },
    ],
  },
  {
    bankCode: '810',
    bankName: '星展銀行',
    cards: [
      { id: 'dbs-eco-plus', cardName: '星展 eco 永續優選 PLUS 卡', networks: ['Mastercard'], defaultTheme: 'emerald' },
      { id: 'dbs-eco-select', cardName: '星展 eco 永續優選卡', networks: ['Mastercard'], defaultTheme: 'emerald' },
      { id: 'dbs-eco-simple', cardName: '星展 eco 永續極簡卡', networks: ['Mastercard'], defaultTheme: 'emerald' },
      { id: 'dbs-everyday', cardName: '星展 everyday 威士御璽卡', networks: ['VISA'], defaultTheme: 'ocean' },
      { id: 'dbs-pchome', cardName: '星展 PChome Prime 聯名卡', networks: ['VISA'], defaultTheme: 'crimson' },
      { id: 'dbs-jingyao', cardName: '星展晶耀無限卡', networks: ['VISA'], defaultTheme: 'midnight' },
      { id: 'dbs-jiyao', cardName: '星展極耀無限卡', networks: ['VISA'], defaultTheme: 'gold' },
      { id: 'dbs-xuanjing', cardName: '星展炫晶商務御璽卡', networks: ['VISA'], defaultTheme: 'titanium' },
      { id: 'dbs-fly-elite', cardName: '星展飛行世界之極卡', networks: ['Mastercard'], defaultTheme: 'midnight' },
      { id: 'dbs-fly-world', cardName: '星展飛行世界商務卡', networks: ['Mastercard'], defaultTheme: 'ocean' },
      { id: 'dbs-fly-ti', cardName: '星展飛行鈦金卡', networks: ['Mastercard'], defaultTheme: 'ocean' },
      { id: 'dbs-livefresh', cardName: '星展饗樂生活卡', networks: ['VISA'], defaultTheme: 'crimson' },
    ],
  },
  {
    bankCode: '812',
    bankName: '台新銀行',
    cards: [
      { id: 'taishin-gogoro', cardName: '台新 Gogoro Rewards 聯名卡', networks: ['Mastercard'], defaultTheme: 'emerald' },
      { id: 'taishin-skmpark', cardName: '台新 SKM Park Outlets 聯名卡', networks: ['VISA', 'Mastercard'], defaultTheme: 'crimson' },
      { id: 'taishin-cx-world', cardName: '台新國泰航空世界卡', networks: ['VISA'], defaultTheme: 'emerald' },
      { id: 'taishin-cx-fly', cardName: '台新國泰航空翱翔鈦金卡', networks: ['Mastercard'], defaultTheme: 'emerald' },
      { id: 'taishin-cx-ti', cardName: '台新國泰航空鈦金卡', networks: ['Mastercard'], defaultTheme: 'ocean' },
      { id: 'taishin-pxmart', cardName: '台新大全聯信用卡', networks: ['Mastercard'], defaultTheme: 'ocean' },
      { id: 'taishin-jko', cardName: '台新街口聯名卡', networks: ['Mastercard'], defaultTheme: 'crimson' },
      { id: 'taishin-far', cardName: '台新遠傳 friDay 聯名卡', networks: ['Mastercard'], defaultTheme: 'violet' },
      { id: 'taishin-sunrose', cardName: '台新太陽卡 / 玫瑰卡（天天刷 / 大筆刷）', networks: ['VISA', 'Mastercard', 'JCB'], defaultTheme: 'crimson' },
      { id: 'taishin-rosegiving', cardName: '台新玫瑰 Giving 卡', networks: ['VISA', 'Mastercard'], defaultTheme: 'crimson', highlight: '節假日與大檔期滿額搶登錄' },
      { id: 'taishin-gogo', cardName: '台新 @GoGo 卡', networks: ['VISA', 'Mastercard'], defaultTheme: 'midnight' },
      { id: 'taishin-flygo', cardName: '台新 FlyGo 卡', networks: ['Mastercard'], defaultTheme: 'ocean' },
    ],
  },
  {
    bankCode: '816',
    bankName: '安泰銀行',
    cards: [
      { id: 'entie-easycard', cardName: '安泰悠遊聯名卡', networks: ['JCB', 'VISA'], defaultTheme: 'ocean' },
    ],
  },
  {
    bankCode: '822',
    bankName: '中國信託',
    cards: [
      { id: 'ctbc-agoda', cardName: '中信 Agoda 聯名卡', networks: ['VISA'], defaultTheme: 'ocean' },
      { id: 'ctbc-allme', cardName: '中信 ALL ME 卡', networks: ['VISA'], defaultTheme: 'ocean' },
      { id: 'ctbc-ana-precious', cardName: '中信 ANA 晶緻卡/商務御璽卡', networks: ['JCB', 'VISA'], defaultTheme: 'ocean' },
      { id: 'ctbc-ana-elite', cardName: '中信 ANA 極緻卡/無限卡', networks: ['JCB', 'VISA'], defaultTheme: 'midnight' },
      { id: 'ctbc-ana-platinum', cardName: '中信 ANA 白金卡/御璽卡', networks: ['JCB', 'VISA'], defaultTheme: 'ocean' },
      { id: 'ctbc-foodpanda', cardName: '中信 foodpanda 聯名卡', networks: ['Mastercard'], defaultTheme: 'crimson' },
      { id: 'ctbc-linepay', cardName: '中信 LINE Pay 信用卡', networks: ['VISA', 'JCB', 'Mastercard'], defaultTheme: 'emerald', highlight: '同時具備 VISA / JCB / Mastercard 三組織版本' },
      { id: 'ctbc-ci', cardName: '中信中華航空聯名卡', networks: ['VISA'], defaultTheme: 'violet' },
      { id: 'ctbc-cht', cardName: '中信中華電信聯名卡', networks: ['VISA', 'Mastercard'], defaultTheme: 'ocean' },
      { id: 'ctbc-bizti', cardName: '中信商旅鈦金卡', networks: ['Mastercard'], defaultTheme: 'midnight' },
      { id: 'ctbc-amex', cardName: '中信寰遊美國運通卡', networks: ['AMEX'], defaultTheme: 'gold' },
      { id: 'ctbc-uniopen', cardName: '中信統一企業認同卡（已停止申辦）', networks: ['VISA', 'Mastercard'], defaultTheme: 'titanium' },
      { id: 'ctbc-ci-biz', cardName: '中信華航商務御璽卡', networks: ['VISA'], defaultTheme: 'violet' },
      { id: 'ctbc-ci-brilliant', cardName: '中信華航璀璨無限卡', networks: ['VISA'], defaultTheme: 'violet' },
      { id: 'ctbc-ci-prestige', cardName: '中信華航鼎尊無限卡', networks: ['VISA'], defaultTheme: 'midnight' },
      { id: 'ctbc-sogo', cardName: '中信遠東 SOGO 聯名卡', networks: ['VISA', 'Mastercard'], defaultTheme: 'gold' },
    ],
  },
  {
    bankCode: '823',
    bankName: '將來銀行',
    cards: [
      { id: 'next-mega-cobrand', cardName: '兆豐將來銀行聯名卡', networks: ['Mastercard'], defaultTheme: 'violet' },
      { id: 'next-dajiang', cardName: '將來大將卡', networks: ['VISA'], defaultTheme: 'midnight' },
      { id: 'next-jiangjiang', cardName: '將來將將卡', networks: ['VISA'], defaultTheme: 'gold' },
    ],
  },
  {
    bankCode: '824',
    bankName: '連線銀行（LINE Bank）',
    cards: [
      { id: 'linebank-fastpoint', cardName: 'LINE Bank 快點卡', networks: ['VISA'], defaultTheme: 'emerald' },
      { id: 'linebank-ubot', cardName: 'LINE Bank 聯名卡（聯邦）', networks: ['VISA'], defaultTheme: 'emerald' },
    ],
  },
  {
    bankCode: '826',
    bankName: '台灣樂天信用卡',
    cards: [
      { id: 'rakuten-panda', cardName: '樂天 Panda J 卡', networks: ['JCB'], defaultTheme: 'crimson', highlight: '日本消費與 JCB 悠遊活動' },
      { id: 'rakuten-lexiang-sig', cardName: '樂天樂翔御璽卡', networks: ['VISA'], defaultTheme: 'ocean' },
      { id: 'rakuten-lexiang-inf', cardName: '樂天樂翔無限卡', networks: ['VISA'], defaultTheme: 'midnight' },
      { id: 'rakuten-tiger', cardName: '樂天虎航卡', networks: ['Mastercard'], defaultTheme: 'gold' },
    ],
  },
  {
    bankCode: '999',
    bankName: '美國運通（AMEX）',
    cards: [
      { id: 'amex-platinum', cardName: '美國運通簽帳白金卡', networks: ['AMEX'], defaultTheme: 'titanium' },
      { id: 'amex-credit-gold', cardName: '美國運通信用白金卡', networks: ['AMEX'], defaultTheme: 'gold' },
    ],
  },
];

/** Strictly sorted ascending by Taiwan numeric bank code (004 -> 005 -> ... -> 822 -> 952) */
export const TAIWAN_BANK_CATALOG: BankCatalogEntry[] = [...RAW_TAIWAN_BANK_CATALOG].sort(
  (a, b) => Number(a.bankCode) - Number(b.bankCode)
);
