/* =====================================================
   シュミネーター つなぎ先（教室・講座・体験予約）の設定
   ・PARTNER_LINKS に、ASPの管理画面で作ったリンクを貼るだけで、
     図鑑の各ページと診断の結果画面に「最初の一歩」として表示されます。
   ・空欄（''）のものは表示されません。
   ・asoview（アソビュー）は、バリューコマースのリンク（vc_url= を含むもの）を1本貼れば、
     趣味ごとに違う体験ページへ自動で行き先を差し替えます。
   ・リンクの貼り付けは Claude に頼めばやります。
===================================================== */
var PARTNER_LINKS = {
  rizapgolf: 'https://px.a8.net/svt/ejp?a8mat=4BIJFW+CGWUWI+CW6+BETB4I',  // A8 RIZAPゴルフ（50分の無料レッスン体験）
  winecourse: 'https://px.a8.net/svt/ejp?a8mat=4BIJFW+C506SY+4EDY+5YRHE',  // A8 アカデミー・デュ・ヴァン（テキスト）
  eigox: 'https://px.a8.net/svt/ejp?a8mat=4BIJFW+CS83EA+2TKO+60H7M',  // A8 エイゴックス（テキスト：無料体験）
  guitar: 'https://px.a8.net/svt/ejp?a8mat=4BIJFW+C4ER76+2Z0I+NTJWY',  // A8 マナビーノ ギター講座（テキスト）
  sax: 'https://px.a8.net/svt/ejp?a8mat=4BIJFW+CRMNSI+2Z0I+ZQ80I',  // A8 マナビーノ サックス（テキスト）
  ukulele: 'https://px.a8.net/svt/ejp?a8mat=4BIJFW+CL2W4Y+2Z0I+1BMW42',  // A8 マナビーノ ウクレレ（テキスト）
  asoview: 'https://ck.jp.ap.valuecommerce.com/servlet/referral?sid=3791434&pid=892771907&vc_url=https%3A%2F%2Fwww.asoview.com%2F',  // バリューコマース アソビュー（MyLink。行き先は趣味ごとに差し替え）
  audible: 'https://ck.jp.ap.valuecommerce.com/servlet/referral?sid=3791434&pid=892771908',  // バリューコマース Audible（無料体験の登録で成果）
  soelu: 'https://px.a8.net/svt/ejp?a8mat=4BIJFW+BWO4C2+4EPM+61JSI',  // A8 SOELU（テキスト）
  rarejob: '',
  nativecamp: '',
  qqenglish: '',
  bestteacher: '',
  kimini: '',
  tokyodance: '',
  amazones: '',
  sustina: '',
  ichigan: 'https://px.a8.net/svt/ejp?a8mat=4BIJFW+BZ1UR6+2Z0I+I4V36',  // A8 マナビーノ 一眼レフ（テキスト）
  creatorsjapan: '',
  daytra: '',
  ninjacode: '',
  ucan: '',
  jalangolf: '',
  shear: 'https://px.a8.net/svt/ejp?a8mat=4BIND5+1HL182+2UVW+6XHHE',      // A8 シアーミュージック（全国の音楽教室・無料体験）
  eys: 'https://px.a8.net/svt/ejp?a8mat=4BIND5+1KK78Y+3H64+5YJRM',        // A8 EYS音楽教室
  sanctuary: 'https://px.a8.net/svt/ejp?a8mat=4BIND5+201GZ6+3BTW+5YJRM',  // A8 サンクチュアリゴルフ（東京）
  rizapcook: 'https://px.a8.net/svt/ejp?a8mat=4BIND5+1U34XE+CW6+CKIAMA',  // A8 RIZAP COOK
  sharebatake: 'https://px.a8.net/svt/ejp?a8mat=4BIND5+1OQ8HE+3U16+60H7M',  // A8 シェア畑（サポート付き貸し農園・見学で成果）
  cotta: 'https://ck.jp.ap.valuecommerce.com/servlet/referral?sid=3791434&pid=892772558&vc_url=https%3A%2F%2Fwww.cotta.jp%2F',  // バリューコマース cotta（お菓子・パン作り）
  tomiz: 'https://ck.jp.ap.valuecommerce.com/servlet/referral?sid=3791434&pid=892772560&vc_url=https%3A%2F%2Ftomiz.com%2F',  // バリューコマース 富澤商店（製菓材料）
  nova: 'https://ck.jp.ap.valuecommerce.com/servlet/referral?sid=3791434&pid=892772566',  // バリューコマース 駅前留学NOVA 無料体験
  klook: 'https://ck.jp.ap.valuecommerce.com/servlet/referral?sid=3791434&pid=892772569&vc_url=https%3A%2F%2Fwww.klook.com%2Fen-US%2F',  // バリューコマース Klook（英語版で使う予定）
  naturum: 'https://px.a8.net/svt/ejp?a8mat=4BIND5+20MWKY+374G+5Z6WY',    // A8 ナチュラム（釣り・アウトドア用品）
  asahi: 'https://px.a8.net/svt/ejp?a8mat=4BIND5+1X2AYA+5VRW+5YRHE',      // A8 アサヒ音楽教室（1都3県・無料体験の受講完了で成果）
  teerex: 'https://px.a8.net/svt/ejp?a8mat=4BIND7+AS6N76+5YD8+5YRHE',     // A8 TEEREX友の会（1人予約のゴルフ優待・新規入会で成果）
  pbresin: 'https://px.a8.net/svt/ejp?a8mat=4BIJFW+CAD38Y+3OVW+6IHCY',    // A8 PBアカデミー LEDレジン講座（資料請求で成果）
  pbacce: 'https://px.a8.net/svt/ejp?a8mat=4BIJFW+CAD38Y+3OVW+6R202',     // A8 PBアカデミー ハンドメイドアクセサリーホビー講座（資料請求で成果）
};

var PARTNERS = {
  sharebatake: { name: 'シェア畑', what: 'サポート付きの貸し農園を見学する', area: '全国の農園', kind: 'trial' },
  cotta: { name: 'cotta', what: 'お菓子・パン作りの道具と材料をそろえる', area: '通販', kind: 'goods' },
  tomiz: { name: '富澤商店', what: '製菓・製パンの材料をそろえる', area: '通販', kind: 'goods' },
  nova: { name: '駅前留学NOVA', what: '英会話の無料体験レッスンを受けてみる', area: '全国の教室・オンライン', kind: 'trial' },
  audible: { name: 'Audible', what: 'プロの朗読で、本を「聴いて」みる（無料体験あり）', area: 'アプリ', kind: 'course' },
  shear: { name: 'シアーミュージック', what: '音楽教室の無料体験レッスンを受けてみる', area: '全国の教室', kind: 'trial' },
  eys: { name: 'EYS音楽教室', what: '入会で楽器がもらえる音楽教室を体験する', area: '教室', kind: 'trial' },
  sanctuary: { name: 'サンクチュアリゴルフ', what: '初心者向けのゴルフレッスンを体験する', area: '東京', kind: 'trial' },
  rizapcook: { name: 'RIZAP COOK', what: 'マンツーマンの料理レッスンを体験する', area: '店舗', kind: 'trial' },
  naturum: { name: 'ナチュラム', what: '釣り・アウトドア用品をそろえる', area: '通販', kind: 'goods' },
  rizapgolf: { name: 'RIZAPゴルフ', what: '50分の無料体験レッスンを受けてみる', area: '全国の店舗', kind: 'trial' },
  asahi: { name: 'アサヒ音楽教室', what: 'プロの無料体験レッスンを受けてみる（スタジオ代は別）', area: '東京・神奈川・千葉・埼玉', kind: 'trial' },
  teerex: { name: 'TEEREX友の会', what: 'コースに出たくなったら、1人で予約できる会員サービスを見る（有料会員制）', area: '関東近郊のゴルフ場', kind: 'course' },
  pbresin: { name: 'PBアカデミー', what: 'レジンアクセサリーの通信講座の資料を無料で取り寄せる', area: '通信', kind: 'course' },
  pbacce: { name: 'PBアカデミー', what: 'ハンドメイドアクセサリーの通信講座の資料を無料で取り寄せる', area: '通信', kind: 'course' },
  winecourse: { name: 'アカデミー・デュ・ヴァン', what: 'ワイン講座の無料体験に参加する', area: '教室', kind: 'trial' },
  eigox: { name: 'エイゴックス', what: 'オンライン英会話の無料体験を受ける', area: 'オンライン', kind: 'course' },
  guitar: { name: 'マナビーノ ギター講座', what: 'ギターを教本とDVDで30日練習する', area: '通販（教材）', kind: 'course' },
  sax: { name: 'マナビーノ サックス講座', what: 'サックスを教本とDVDで始める', area: '通販（教材）', kind: 'course' },
  ukulele: { name: 'マナビーノ ウクレレ講座', what: '楽器つきの講座セットで始める', area: '通販（教材）', kind: 'course' },
  asoview: { name: 'アソビュー', what: '近くの体験・教室を予約する', area: '全国', kind: 'trial' },
  soelu: { name: 'SOELU', what: 'オンラインのヨガ・ピラティスを試す', area: 'オンライン', kind: 'course' },
  rarejob: { name: 'レアジョブ英会話', what: 'オンライン英会話を無料で1回受けてみる', area: 'オンライン', kind: 'course' },
  nativecamp: { name: 'ネイティブキャンプ', what: 'オンライン英会話を無料で試す', area: 'オンライン', kind: 'course' },
  qqenglish: { name: 'QQEnglish', what: 'オンライン英会話の無料体験を受ける', area: 'オンライン', kind: 'course' },
  bestteacher: { name: 'ベストティーチャー', what: '書いて話すオンライン英会話を試す', area: 'オンライン', kind: 'course' },
  kimini: { name: 'Kimini英会話（学研）', what: 'オンライン英会話に無料登録する', area: 'オンライン', kind: 'course' },
  tokyodance: { name: '東京ダンスヴィレッジ', what: 'ダンスの無料体験レッスンに行く', area: '東京', kind: 'trial' },
  amazones: { name: '女性用24時間ジム Amazones', what: 'ジムを無料で体験・見学する', area: '店舗', kind: 'trial' },
  sustina: { name: 'パーソナルジム サスティナ', what: 'パーソナルトレーニングを相談する', area: '店舗', kind: 'trial' },
  ichigan: { name: 'マナビーノ 一眼レフカメラ上達講座', what: '一眼レフの撮り方を教本とDVDで学ぶ', area: '通販（教材）', kind: 'course' },
  creatorsjapan: { name: 'クリエイターズジャパン', what: '動画編集を講座で身につける', area: 'オンライン', kind: 'course' },
  daytra: { name: 'デイトラ', what: 'Web制作・デザインをオンラインで学ぶ', area: 'オンライン', kind: 'course' },
  ninjacode: { name: '忍者CODE', what: 'プログラミングの無料体験を受ける', area: 'オンライン', kind: 'course' },
  ucan: { name: 'ユーキャン', what: '通信講座で基礎から習う', area: '通信', kind: 'course' },
  jalangolf: { name: 'じゃらんゴルフ', what: 'ゴルフ場を予約してコースに出る', area: '全国', kind: 'trial' },
};

/* 趣味の番号（hobby/N.html の N）→ つなぎ先。アソビューは [キー, 行き先, ジャンル名] */
var HOBBY_PARTNERS = {
  79: ['winecourse'],
  1: [["asoview", "https://www.asoview.com/leisure/175/", "花・ガーデニング"]],
  2: [["asoview", "https://www.asoview.com/leisure/175/", "花・ガーデニング"]],
  3: [["asoview", "https://www.asoview.com/leisure/34/", "登山・トレッキング"]],
  4: [["asoview", "https://www.asoview.com/leisure/142/", "バードウォッチング"]],
  5: [["asoview", "https://www.asoview.com/leisure/30/", "キャンプ場"]],
  6: [["asoview", "https://www.asoview.com/leisure/33/", "天体観測"]],
  8: [["asoview", "https://www.asoview.com/leisure/28/", "釣り"]],
  15: ['ichigan', ["asoview", "https://www.asoview.com/leisure/33/", "天体観測"]],
  32: [["asoview", "https://www.asoview.com/leisure/225/", "サウナ"]],
  37: [["asoview", "https://www.asoview.com/leisure/194/", "美術館"]],
  42: [["asoview", "https://www.asoview.com/leisure/89/", "アクセサリーづくり"]],
  43: [["asoview", "https://www.asoview.com/leisure/250/", "レザークラフト"]],
  45: [["asoview", "https://www.asoview.com/leisure/act0135/", "フェルト"]],
  46: [["asoview", "https://www.asoview.com/leisure/act1109/", "陶芸"]],
  47: [["asoview", "https://www.asoview.com/leisure/94/", "伝統工芸・和雑貨"]],
  51: [["asoview", "https://www.asoview.com/leisure/act0081/", "刺繍"]],
  52: ['ucan', ["asoview", "https://www.asoview.com/leisure/act0222/", "洋裁・編み物"]],
  53: [["asoview", "https://www.asoview.com/leisure/act0143/", "木工"]],
  54: [["asoview", "https://www.asoview.com/leisure/262/", "ハーバリウム"]],
  55: [["asoview", "https://www.asoview.com/leisure/91/", "キャンドルづくり"]],
  58: [["asoview", "https://www.asoview.com/leisure/44/", "脱出ゲーム"]],
  59: ['ichigan'],
  64: [["asoview", "https://www.asoview.com/leisure/176/", "料理教室"]],
  65: [["asoview", "https://www.asoview.com/leisure/176/", "料理教室"]],
  66: [["asoview", "https://www.asoview.com/leisure/176/", "料理教室"]],
  68: [["asoview", "https://www.asoview.com/leisure/176/", "料理教室"]],
  69: [["asoview", "https://www.asoview.com/leisure/176/", "料理教室"]],
  90: [["asoview", "https://www.asoview.com/leisure/176/", "料理教室"]],
  96: ['ukulele', ["asoview", "https://www.asoview.com/leisure/173/", "音楽教室"]],
  100: ['ucan', ["asoview", "https://www.asoview.com/leisure/177/", "絵画教室"]],
  102: [["asoview", "https://www.asoview.com/leisure/173/", "音楽教室"]],
  103: ['guitar', ["asoview", "https://www.asoview.com/leisure/173/", "音楽教室"]],
  116: ['creatorsjapan'],
  121: ['daytra', 'ninjacode'],
  176: [["asoview", "https://www.asoview.com/leisure/62/", "ボルダリング"]],
  177: [["asoview", "https://www.asoview.com/leisure/221/", "卓球レッスン"]],
  178: [["asoview", "https://www.asoview.com/leisure/85/", "射撃・アーチェリー"]],
  180: ['soelu', ["asoview", "https://www.asoview.com/leisure/81/", "ヨガ教室"]],
  183: [["asoview", "https://www.asoview.com/leisure/77/", "サイクリング"]],
  187: [["asoview", "https://www.asoview.com/leisure/67/", "ダンススクール"]],
  190: ['amazones', 'sustina'],
  191: [["asoview", "https://www.asoview.com/leisure/65/", "スイミング"]],
  193: ['rizapgolf', 'jalangolf', ["asoview", "https://www.asoview.com/leisure/63/", "ゴルフ"]],
  194: [["asoview", "https://www.asoview.com/leisure/11/", "SUP"]],
  195: [["asoview", "https://www.asoview.com/leisure/15/", "シュノーケリング"]],
  196: [["asoview", "https://www.asoview.com/leisure/41/", "スキー・スノーボード"]],
  197: ['tokyodance', ["asoview", "https://www.asoview.com/leisure/67/", "ダンススクール"]],
  198: ['soelu', ["asoview", "https://www.asoview.com/leisure/249/", "ピラティス"]],
  201: [["asoview", "https://www.asoview.com/leisure/67/", "ダンススクール"]],
  203: [["asoview", "https://www.asoview.com/leisure/12/", "サーフィン"]],
  205: [["asoview", "https://www.asoview.com/leisure/76/", "トレイルランニング"]],
  206: [["asoview", "https://www.asoview.com/leisure/29/", "乗馬"]],
  220: ['ucan'],
  221: ['ucan', ["asoview", "https://www.asoview.com/leisure/act0255/", "書道"]],
  223: [["asoview", "https://www.asoview.com/leisure/177/", "絵画教室"]],
  237: ['rarejob', 'nativecamp', 'qqenglish', 'eigox'],
  245: ['guitar', ["asoview", "https://www.asoview.com/leisure/173/", "音楽教室"]],
  246: [["asoview", "https://www.asoview.com/leisure/173/", "音楽教室"]],
  250: [["asoview", "https://www.asoview.com/leisure/7/", "カヌー・カヤック"]],
  251: [["asoview", "https://www.asoview.com/leisure/176/", "料理教室"]],
  255: [["asoview", "https://www.asoview.com/leisure/28/", "釣り"]],
  258: [["asoview", "https://www.asoview.com/leisure/94/", "伝統工芸・和雑貨"]],
  259: [["asoview", "https://www.asoview.com/leisure/94/", "伝統工芸・和雑貨"]],
  260: [["asoview", "https://www.asoview.com/leisure/act0081/", "刺繍"]],
  261: [["asoview", "https://www.asoview.com/leisure/act0222/", "洋裁・編み物"]],
  273: ['ucan'],
  275: [["asoview", "https://www.asoview.com/leisure/act0265/", "茶道"]],
  277: [["asoview", "https://www.asoview.com/leisure/act0178/", "着物"]],
  283: [["asoview", "https://www.asoview.com/leisure/111/", "瞑想"]],
  289: ['ichigan'],
  295: [["asoview", "https://www.asoview.com/leisure/175/", "花・ガーデニング"]],
  299: [["asoview", "https://www.asoview.com/leisure/61/", "プラネタリウム"]],
  300: [["asoview", "https://www.asoview.com/leisure/192/", "水族館"]],
  311: [["asoview", "https://www.asoview.com/leisure/85/", "射撃・アーチェリー"]],
  316: [["asoview", "https://www.asoview.com/leisure/67/", "ダンススクール"]],
  321: [["asoview", "https://www.asoview.com/leisure/act0081/", "刺繍"]],
  327: [["asoview", "https://www.asoview.com/leisure/162/", "動物カフェ"]],
  345: [["asoview", "https://www.asoview.com/leisure/171/", "修行体験"]],
  347: [["asoview", "https://www.asoview.com/leisure/225/", "サウナ"]],
  348: [["asoview", "https://www.asoview.com/leisure/224/", "銭湯"]],
  351: ['soelu', ["asoview", "https://www.asoview.com/leisure/81/", "ヨガ教室"]],
  355: [["asoview", "https://www.asoview.com/leisure/act0255/", "書道"]],
  364: ['ichigan'],
  372: [["asoview", "https://www.asoview.com/leisure/1/", "パラグライダー"]],
  376: [["asoview", "https://www.asoview.com/leisure/act0178/", "着物"]],
  380: ['ucan'],
  381: [["asoview", "https://www.asoview.com/leisure/251/", "調香・香水づくり"]],
  395: [["asoview", "https://www.asoview.com/leisure/173/", "音楽教室"]],
  396: ['tokyodance', ["asoview", "https://www.asoview.com/leisure/67/", "ダンススクール"]],
  432: [["asoview", "https://www.asoview.com/leisure/176/", "料理教室"]],
  438: [["asoview", "https://www.asoview.com/leisure/69/", "トランポリン"]],
  439: [["asoview", "https://www.asoview.com/leisure/200/", "スケート"]],
  442: [["asoview", "https://www.asoview.com/leisure/act0061/", "忍者"]],
  463: [["asoview", "https://www.asoview.com/leisure/112/", "日帰り温泉"]],
  469: [["asoview", "https://www.asoview.com/leisure/act0128/", "シルバーアクセサリー"]],
  470: [["asoview", "https://www.asoview.com/leisure/act1111/", "ステンドグラス"]],
  471: [["asoview", "https://www.asoview.com/leisure/87/", "ガラス細工"]],
  474: [["asoview", "https://www.asoview.com/leisure/173/", "音楽教室"]],
  489: [["asoview", "https://www.asoview.com/leisure/act0266/", "日本舞踊"]],
  490: [["asoview", "https://www.asoview.com/leisure/67/", "ダンススクール"]],
  505: ['ichigan'],
  516: [["asoview", "https://www.asoview.com/leisure/67/", "ダンススクール"]],
  528: [["asoview", "https://www.asoview.com/leisure/20/", "セーリング"]],
  533: ['ninjacode'],
  537: ['rarejob', 'nativecamp', 'qqenglish', 'kimini', 'eigox'],
  541: [["asoview", "https://www.asoview.com/leisure/28/", "釣り"]],
  542: [["asoview", "https://www.asoview.com/leisure/28/", "釣り"]],
  543: [["asoview", "https://www.asoview.com/leisure/142/", "バードウォッチング"]],
  544: [["asoview", "https://www.asoview.com/leisure/37/", "ホタル観賞"]],
  556: [["asoview", "https://www.asoview.com/leisure/act0313/", "チョークアート"]],
  562: [["asoview", "https://www.asoview.com/leisure/173/", "音楽教室"]],
  573: [["asoview", "https://www.asoview.com/leisure/146/", "工場見学"]],
  575: [["asoview", "https://www.asoview.com/leisure/242/", "洞窟探検"]],
  577: [["asoview", "https://www.asoview.com/leisure/176/", "料理教室"]],
  579: [["asoview", "https://www.asoview.com/leisure/176/", "料理教室"]],
  581: [["asoview", "https://www.asoview.com/leisure/176/", "料理教室"]],
  594: [["asoview", "https://www.asoview.com/leisure/173/", "音楽教室"]],
  595: ['sax', ["asoview", "https://www.asoview.com/leisure/173/", "音楽教室"]],
  596: [["asoview", "https://www.asoview.com/leisure/173/", "音楽教室"]],
  598: [["asoview", "https://www.asoview.com/leisure/act1139/", "草木染め"]],
  599: [["asoview", "https://www.asoview.com/leisure/act0143/", "木工"]],
  600: [["asoview", "https://www.asoview.com/leisure/act0086/", "竹細工"]],
  601: [["asoview", "https://www.asoview.com/leisure/act0222/", "洋裁・編み物"]],
  607: [["asoview", "https://www.asoview.com/leisure/62/", "ボルダリング"]],
  627: ['rarejob', 'nativecamp', 'qqenglish', 'bestteacher', 'kimini', 'eigox'],
  631: ['daytra', 'ucan'],
  659: [["asoview", "https://www.asoview.com/leisure/67/", "ダンススクール"]],
  661: [["asoview", "https://www.asoview.com/leisure/67/", "ダンススクール"]],
  662: [["asoview", "https://www.asoview.com/leisure/67/", "ダンススクール"]],
  705: ['creatorsjapan'],
  724: [["asoview", "https://www.asoview.com/leisure/act0370/", "七宝焼き"]],
  725: [["asoview", "https://www.asoview.com/leisure/94/", "伝統工芸・和雑貨"]],
  726: [["asoview", "https://www.asoview.com/leisure/94/", "伝統工芸・和雑貨"]],
  727: [["asoview", "https://www.asoview.com/leisure/94/", "伝統工芸・和雑貨"]],
  728: [["asoview", "https://www.asoview.com/leisure/175/", "花・ガーデニング"]],
  730: [["asoview", "https://www.asoview.com/leisure/94/", "伝統工芸・和雑貨"]],
  733: [["asoview", "https://www.asoview.com/leisure/176/", "料理教室"]],
  735: [["asoview", "https://www.asoview.com/leisure/176/", "料理教室"]],
  736: [["asoview", "https://www.asoview.com/leisure/176/", "料理教室"]],
  737: [["asoview", "https://www.asoview.com/leisure/act0071/", "太鼓"]],
  745: [["asoview", "https://www.asoview.com/leisure/111/", "瞑想"]],
  746: ['soelu', ["asoview", "https://www.asoview.com/leisure/81/", "ヨガ教室"]],
  775: ['rarejob', 'nativecamp', 'qqenglish', 'bestteacher', 'kimini', 'eigox'],
  788: [["asoview", "https://www.asoview.com/leisure/85/", "射撃・アーチェリー"]],
  798: ['ichigan'],
  800: [["asoview", "https://www.asoview.com/leisure/6/", "キャニオニング"]],
  801: [["asoview", "https://www.asoview.com/leisure/41/", "スキー・スノーボード"]],
  809: [["asoview", "https://www.asoview.com/leisure/176/", "料理教室"]],
  811: [["asoview", "https://www.asoview.com/leisure/144/", "果物狩り"]],
  812: [["asoview", "https://www.asoview.com/leisure/14/", "ダイビング"]],
  822: [["asoview", "https://www.asoview.com/leisure/104/", "食品サンプルづくり"]],
  823: [["asoview", "https://www.asoview.com/leisure/act0209/", "彫刻"]],
  824: [["asoview", "https://www.asoview.com/leisure/act0222/", "洋裁・編み物"]],
  827: ['ucan', ["asoview", "https://www.asoview.com/leisure/act0222/", "洋裁・編み物"]],
  828: [["asoview", "https://www.asoview.com/leisure/177/", "絵画教室"]],
  829: [["asoview", "https://www.asoview.com/leisure/177/", "絵画教室"]],
  833: [["asoview", "https://www.asoview.com/leisure/193/", "博物館"]],
  860: [["asoview", "https://www.asoview.com/leisure/176/", "料理教室"]],
  866: [["asoview", "https://www.asoview.com/leisure/act0222/", "洋裁・編み物"]],
  868: [["asoview", "https://www.asoview.com/leisure/act0228/", "トールペイント"]],
  869: [["asoview", "https://www.asoview.com/leisure/act0333/", "デコパージュ"]],
  872: [["asoview", "https://www.asoview.com/leisure/87/", "ガラス細工"]],
  893: [["asoview", "https://www.asoview.com/leisure/251/", "調香・香水づくり"]],
  906: ['ichigan'],
  941: [["asoview", "https://www.asoview.com/leisure/176/", "料理教室"]],
  942: [["asoview", "https://www.asoview.com/leisure/176/", "料理教室"]],
  944: [["asoview", "https://www.asoview.com/leisure/176/", "料理教室"]],
  945: [["asoview", "https://www.asoview.com/leisure/176/", "料理教室"]],
  947: ['ichigan'],
  951: [["asoview", "https://www.asoview.com/leisure/94/", "伝統工芸・和雑貨"]],
  961: [["asoview", "https://www.asoview.com/leisure/44/", "脱出ゲーム"]],
  976: [["asoview", "https://www.asoview.com/leisure/112/", "日帰り温泉"]],
  991: [["asoview", "https://www.asoview.com/leisure/81/", "ヨガ教室"]],
  1000: [["asoview", "https://www.asoview.com/leisure/act0265/", "茶道"]],
  1006: ['ichigan'],
  1044: ['creatorsjapan'],
  1047: ['ucan', ["asoview", "https://www.asoview.com/leisure/act0081/", "刺繍"]],
  1048: [["asoview", "https://www.asoview.com/leisure/act0148/", "ポーセラーツ"]],
  1052: [["asoview", "https://www.asoview.com/leisure/89/", "アクセサリーづくり"]],
  1059: [["asoview", "https://www.asoview.com/leisure/5/", "ラフティング"]],
};

/* リンクの行き先だけ差し替える（もしも=url / バリューコマース=vc_url / A8=a8ejpredirect） */
/* 2026-12-10 追加の提携（定年後の趣味向け）：既存の割り当てに足す */
(function () {
  var ADD = {
    shear: [99, 102, 103, 245, 246, 248, 475, 958, 596, 597, 98, 595, 96, 881],
    eys: [102, 103, 245, 246, 596, 597, 881, 595],
    naturum: [5, 8, 255, 541, 542, 251],
    asahi: [880, 882, 881, 597, 98, 594, 980],  // 2026-12-24 追加。教える楽器があり、枠に空きのある趣味だけ
    sanctuary: [193],
    teerex: [193],
    pbresin: [42],
    pbacce: [1052],
    rizapcook: [65, 577, 579, 581, 736, 809, 941, 942],
    sharebatake: [11, 1021, 1057, 987],
    cotta: [65, 86, 929, 864],
    tomiz: [65, 86, 929],
    nova: [537, 236, 775, 627, 237],
    audible: [105, 219, 228, 232, 266, 267, 268, 269, 270, 449, 492, 537, 589, 774, 775, 834, 949, 950, 1010, 1036, 1060]
  };
  Object.keys(ADD).forEach(function (key) {
    ADD[key].forEach(function (id) { var cur = HOBBY_PARTNERS[id] || []; if (cur.indexOf(key) < 0) cur.push(key); HOBBY_PARTNERS[id] = cur; });
  });
})();
function partnerDeeplink(template, target) {
  try {
    var u = new URL(template);
    var keys = ['url', 'vc_url', 'a8ejpredirect'];
    for (var k = 0; k < keys.length; k++) {
      if (!u.searchParams.has(keys[k])) continue;
      var inner = u.searchParams.get(keys[k]);
      // A8経由の楽天リンク：中の hb.afl.rakuten.co.jp の pc= を差し替える
      if (inner.indexOf('hb.afl.rakuten.co.jp') >= 0) {
        var iu = new URL(inner); iu.searchParams.set('pc', target); iu.searchParams.set('m', target);
        u.searchParams.set(keys[k], iu.toString()); return u.toString();
      }
      u.searchParams.set(keys[k], target); return u.toString();
    }
  } catch (e) {}
  return '';
}
/* その趣味で表示できる「最初の一歩」を返す（リンクが設定されているものだけ） */
function partnerSteps(id) {
  var list = HOBBY_PARTNERS[id] || [], out = [];
  for (var k = 0; k < list.length; k++) {
    var x = list[k], key = Array.isArray(x) ? x[0] : x, p = PARTNERS[key], link = PARTNER_LINKS[key];
    if (!p || !link) continue;
    if (Array.isArray(x)) {
      var url = partnerDeeplink(link, x[1]);
      if (url) out.push({ key: key, name: p.name, what: x[2] + (/体験$/.test(x[2]) ? 'を、' : 'の体験を、') + p.name + 'で探す', area: p.area, url: url });
    } else {
      out.push({ key: key, name: p.name, what: p.what, area: p.area, url: link });
    }
  }
  return out.slice(0, id === 193 ? 4 : 3);  // ゴルフだけは提携先が4つ
}

/* ===== はじめての一式（Amazonの具体的な商品。カートに入れると最大89日まで紹介料の対象） =====
   t=表示名 why=ひとこと q=楽天で探すときの言葉 items=[[ASIN, 商品名]] */
var AMAZON_TAG_JS = 'doushimasho44-22';
/* Amazonの紹介リンクをバリューコマース経由に切り替えるとき：承認後にMyLinkで作ったリンクの pid= の数字を下に入れるだけ。
   空のままなら、これまでどおりAmazonアソシエイト（doushimasho44-22）のリンクになります。 */
var AMAZON_VC_PID = '';
var VC_SID = '3791434';
function amz(url) {
  if (!AMAZON_VC_PID) return url;
  var clean = url.replace(/([?&])(tag|AssociateTag)=[^&]*(&|$)/, function (m, a, k, b) { return b ? a : ''; });
  return 'https://ck.jp.ap.valuecommerce.com/servlet/referral?sid=' + VC_SID + '&pid=' + AMAZON_VC_PID + '&vc_url=' + encodeURIComponent(clean);
}
var SHOP_RAKUTEN_MOSHIMO_STOPPED = '';  // 2026-12 もしもアフィリエイトは承認取り消しで使えなくなったので、A8経由の楽天に戻した
var SHOP_RAKUTEN_A8 = 'https://rpx.a8.net/svt/ejp?a8mat=4BIINX+9U8XPU+2HOM+BWGDT&rakuten=y&a8ejpredirect=https%3A%2F%2Fhb.afl.rakuten.co.jp%2Fhgc%2Fg00pl2o4.2bo1157c.g00pl2o4.2bo12b41%2Fa26120492965_4BIINX_9U8XPU_2HOM_BWGDT%3Fpc%3Dhttps%253A%252F%252Fitem.rakuten.co.jp%252Faxe%252Fmm-10%252F%26m%3Dhttp%253A%252F%252Fm.rakuten.co.jp%252Faxe%252Fi%252F10000449%252F';  // 以前のA8経由の楽天（予備）
var SHOP_RAKUTEN = SHOP_RAKUTEN_A8;  // 楽天のボタンはすべてこれ（行き先は趣味ごとの検索結果に自動で差し替え）
var STARTER_KITS = {
  1: { t: "ミニ盆栽と道具のはじめてセット", why: "長寿梅の鉢と、最初に要る道具がひと箱に", q: "ミニ盆栽 初心者 セット", items: [["B00W6VFVBY", "盆栽妙 長寿梅 はじめての道具セット"]] },
  2: { t: "苔テラリウム スターターキット", why: "苔・容器・ライトまで入っていて、届いた日に作れる", q: "苔テラリウム キット", items: [["B0F449HVZN", "LEDライト付 苔テラリウム作成キット"]] },
  12: { t: "多肉植物 スターターセット", why: "15種類の苗と小さな道具。寄せ植えがすぐ始められる", q: "多肉植物 寄せ植え セット", items: [["B06XBHP8J1", "fiveAstar 多肉植物スターターセット"]] },
  13: { t: "メダカ かんたん飼育セット", why: "水槽・フィルター・照明がそろう定番セット", q: "メダカ 飼育セット", items: [["B00J58RJLQ", "GEX メダカ元気 かんたん飼育セットL"]] },
  20: { t: "しいたけ栽培キット", why: "水をやるだけで、1〜2週間で収穫できる", q: "しいたけ 栽培キット", items: [["B0031Y3V58", "森のきのこ倶楽部 もりのしいたけ農園"]] },
  42: { t: "UVレジン スターターキット", why: "レジン液・ライト・型・パーツが一式で入っている", q: "UVレジン スターターキット", items: [["B08KH5ZVCK", "Ailes UVレジン スターターキット"]] },
  43: { t: "レザークラフト 手縫いスターターキット", why: "日本製の工具10点と入門書、練習用の革つき", q: "レザークラフト スターターキット", items: [["B00VR6V442", "レザークラフト工具10点セット＋入門書＋牛革"]] },
  44: { t: "消しゴムはんこ スターターセット", why: "専用の消しゴムと彫刻刀、図案の写し方まで", q: "消しゴムはんこ セット", items: [["B07N1X6GHV", "シード 消しゴムはんこ 彫るナビ デラックスセット"]] },
  45: { t: "羊毛フェルト スターターセット", why: "24色の羊毛・ニードル・マットがそろう", q: "羊毛フェルト キット 初心者", items: [["B07ZLSZRGY", "Dennty 羊毛フェルト 24色スターターセット"]] },
  46: { t: "オーブン陶土セット", why: "家のオーブンで焼ける土と道具。窯がなくても器が作れる", q: "オーブン陶土 セット", items: [["B06W2LMSZT", "ヤコ オーブン陶土セット Basic"]] },
  47: { t: "簡易金継ぎ フルセット", why: "かぶれにくい新うるし。説明書を見ながら1つ直せる", q: "金継ぎ キット 初心者", items: [["B09YRWQ9LZ", "KIJIMATSU 簡易金継ぎ フルセット"]] },
  49: { t: "エントリーグレード ガンダム", why: "ニッパーなしでも組める、いちばん最初の1体", q: "ガンプラ エントリーグレード", items: [["B08VF8GV61", "ENTRY GRADE RX-78-2 ガンダム"]] },
  51: { t: "刺し子 花ふきんキット", why: "図案が印刷済みの布。なぞって刺すだけで1枚できる", q: "刺し子 キット 初心者", items: [["B002LRGFG8", "オリムパス 花ふきんキット"]] },
  52: { t: "かぎ針編み 初心者キット", why: "針・糸・動画の解説つき。コースターから始められる", q: "かぎ針編み キット 初心者", items: [["B0CCV8JW9J", "かぎ針編み 初心者キット（コースター6枚）"]] },
  62: { t: "冷蔵庫で育てる ぬか床セット", why: "容器つき。毎日混ぜなくていい現代式", q: "ぬか床 セット 冷蔵庫", items: [["B074Z4VH2K", "コーセーフーズ 熟成ぬか床 容器付セット"]] },
  68: { t: "家庭用 麺打ちセット", why: "こね鉢・麺棒・包丁に入門DVDつき", q: "蕎麦打ち セット 初心者", items: [["B000S5J3K0", "豊稔 家庭用麺打セットA（DVD付）"]] },
  69: { t: "練り切り道具セット", why: "三角棒や型がそろう。白あんを買えばすぐ作れる", q: "練り切り 道具 セット", items: [["B0974CBBWG", "練り切り 道具 11点セット"]] },
  75: { t: "ガラスの中国茶器セット", why: "蓋碗・茶海・茶杯がそろう。茶葉が開くのが見えて楽しい", q: "中国茶器 セット", items: [["B0FVM9VKY6", "Raineed ガラス茶器セット（蓋碗・茶海・茶杯）"]] },
  89: { t: "常滑焼の平急須", why: "茶葉が広がる平たい形。湯の温度で甘みが変わるのを確かめられる", q: "急須 常滑焼", items: [["B06XDG3FL9", "常滑焼 黒泥平急須 250ml（陶器の茶こし）"]] },
  95: { t: "カリンバ 初心者セット", why: "調律ハンマーと日本語の説明つき。初日から曲が弾ける", q: "カリンバ 初心者セット", items: [["B08HXZYCBS", "カリンバ 17キー 初心者セット"]] },
  180: { t: "厚さ10mmのヨガマット", why: "膝が痛くなりにくく、収納ケースつき", q: "ヨガマット 10mm", items: [["B08CHGNRN6", "プリマソーレ ヨガマット 10mm"]] },
  221: { t: "大人の書道セット", why: "筆・墨・硯・半紙がひと箱に。今日から書ける", q: "書道セット 大人", items: [["B0DQ9N3Y49", "宝林堂 大人の書道セット（書道入門セット）"]] },
  261: { t: "初心者向けのコンパクトミシン", why: "操作がかんたんな、子育てにちょうどいいミシン", q: "ミシン 初心者", items: [["B0H6M48NBW", "アックスヤマザキ 子育てにちょうどいいミシン"]] },
  1020: { t: "ダーニングの道具一式", why: "マッシュルーム型の台と、専用の糸のセット", q: "ダーニング セット", items: [["B07BXPZWWQ", "クロバー ダーニングマッシュルーム"], ["B09D7HH4XJ", "クロバー ダーニング糸セット"]] },
  1047: { t: "刺繍 はじめてキット", why: "日本語の説明書とステッチの解説つき。図案どおりに刺せば1枚できる", q: "刺繍 キット 初心者", items: [["B0CHPH9Q7Y", "ママゆるり 刺繍キット（日本語説明書・ステッチ解説付）"]] },
  14: { t: "30cmキューブ水槽セット", why: "フィルターつきのガラス水槽。水草を植えて、小さな景色づくりから", q: "水草水槽 30cm セット", items: [["B0FMPR3PZC", "GEX グラステリア300キューブ スリムフィルターセット"]] },
  22: { t: "金魚 飼育セット", why: "水槽・フィルターがそろう定番。金魚を迎える準備がこれで整う", q: "金魚 飼育セット", items: [["B01CTJLA4Y", "GEX 金魚元気 水きれいセット L"]] },
  54: { t: "ハーバリウム はじめてキット", why: "瓶・オイル・花材・ピンセットつき。作り方ガイドを見ながら2本作れる", q: "ハーバリウム キット", items: [["B07WYG2KPK", "ハーバリウムキット 2本セット（ピンセット・作り方ガイド付き）"]] },
  55: { t: "ソイキャンドル 手作りキット", why: "ワックスを溶かす道具ごとそろう。香りつきのキャンドルが作れる", q: "キャンドル 手作りキット", items: [["B0BPBCRK3J", "BCWW キャンドルメイキングキット 初心者用"]] },
  56: { t: "超絶のおりがみ", why: "1枚の紙から立体的な作品へ。折り図を追うだけで世界が変わる", q: "複雑系 折り紙 本", items: [["4791631307", "超絶のおりがみ（山口真）"]] },
  60: { t: "Nゲージ スターターセット", why: "車両・線路・パワーユニットが一式。箱を開けたその日に走らせられる", q: "Nゲージ スターターセット", items: [["B008AQFCZ4", "KATO Nゲージ スターターセットスペシャル E5系はやぶさ"]] },
  61: { t: "ドールハウス 組み立てキット", why: "小さなカフェのカウンター。パーツと説明書が全部入っている", q: "ドールハウス キット", items: [["B005436F66", "ビリー 手作りドールハウスキット ミニカウンター カフェ"]] },
  67: { t: "果実酒びん 4L", why: "梅酒・梅シロップの定番。取っ手つきで、毎年使える", q: "果実酒瓶 4L", items: [["B0026ZP2RS", "星硝 セラーメイト 取手付密封びん 4L"]] },
  71: { t: "蛇の目の利き猪口", why: "酒の色と透明感を見るための器。飲み比べが一段楽しくなる", q: "利き猪口 蛇の目", items: [["B00FMH96EC", "蛇の目 利き猪口 1合 白磁（2個組）"]] },
  73: { t: "乾燥米こうじ", why: "塩麹・醤油麹・甘酒がこれひとつから。常温で置いておける", q: "米麹 乾燥", items: [["B0DHZXNYC1", "ヤマト醤油味噌 乾燥こうじ 200g"]] },
  178: { t: "ゴム弓と入門書", why: "家で引き方の形を練習できるゴム弓と、動画つきの入門書", q: "弓道 ゴム弓", items: [["B08H4FMWQL", "翠山弓具店 練習用ゴム弓"], ["4583114192", "写真と動画でよくわかる はじめよう弓道"]] },
  188: { t: "競技用けん玉「大空」", why: "日本けん玉協会の認定品。技の練習にはまずこれ", q: "けん玉 大空", items: [["B008HLQ9D6", "山形工房 競技用けん玉 大空 木地"]] },
  216: { t: "合本 俳句歳時記", why: "季語を引ける一冊。言葉を探す時間そのものが楽しくなる", q: "俳句 歳時記", items: [["4044004331", "合本俳句歳時記 第五版（角川書店）"]] },
  224: { t: "60色の色鉛筆", why: "缶ケースとカラーチャートつき。好きな塗り絵本と合わせて", q: "大人の塗り絵 色鉛筆", items: [["B0C85PKXYV", "Shuttle Art 色鉛筆 60色セット"]] },
  256: { t: "靴磨き はじめてセット", why: "ブラシ・クリーム・クロスがそろう。手持ちの革靴がすぐ光る", q: "靴磨き セット", items: [["B01H1FP5HY", "M.MOWBRAY エドワードセット"]] },
  257: { t: "手作り石けん かんたんセット", why: "レンジで溶かして固めるだけ。色チップで宝石みたいな石けんに", q: "手作り石鹸 キット", items: [["B0D4Y6PJ64", "自然化粧品研究所 グリセリンクリアソープ 簡単手作りセット"]] },
  275: { t: "お点前セット", why: "茶碗・茶筅・茶杓・くせ直し。家で一服点てるところから", q: "抹茶 セット 茶筅", items: [["B0DCBZ1HHD", "JIKANNOYA 抹茶セット 4点（お点前セット）"]] },
  321: { t: "クロスステッチキット", why: "刺しゅう枠つき。図案どおりに×を重ねれば完成する", q: "クロスステッチ キット", items: [["B00GMA6CKE", "オリムパス おしゃれフープ付きクロスステッチキット"]] },
  470: { t: "ステンドグラス フォトフレームキット", why: "ガラスはカット済み。切る工程なしで、組み立てから始められる", q: "ステンドグラス キット", items: [["B01LW5AXAC", "ガンマー ステンドグラス フォトフレームキット カット済み"]] },
};
function rakutenSearch(q) {
  return SHOP_RAKUTEN ? partnerDeeplink(SHOP_RAKUTEN, 'https://search.rakuten.co.jp/search/mall/' + encodeURIComponent(q) + '/') : '';
}
function kitInfo(id) {
  var k = STARTER_KITS[id]; if (!k) return null;
  var cart = 'https://www.amazon.co.jp/gp/aws/cart/add.html?AssociateTag=' + AMAZON_TAG_JS;
  for (var n = 0; n < k.items.length; n++) cart += '&ASIN.' + (n + 1) + '=' + k.items[n][0] + '&Quantity.' + (n + 1) + '=1';
  return { t: k.t, why: k.why, names: k.items.map(function (x) { return x[1]; }),
           cart: amz(cart), view: amz('https://www.amazon.co.jp/dp/' + k.items[0][0] + '?tag=' + AMAZON_TAG_JS), rakuten: rakutenSearch(k.q) };
}
/* 一式のカード（図鑑・結果画面用）
   商品を選んである趣味 → 「Amazonのカートに入れる」
   まだの趣味 → 道具リストの1つ目を「最初にそろえる1つ」として出す（Amazon・楽天の検索） */
/* 道具のうち「本・教材」でないものを最初の1つに。本は「はじめの1冊」リンクで別に出す */
var BOOK_RE = /本|教本|テキスト|DVD|辞典|図鑑|問題集|ガイド|ドリル|楽譜/;
function kitMainTool(tools) {
  if (!tools || !tools.length) return null;
  for (var i = 0; i < tools.length; i++) if (tools[i] && tools[i][0] && !BOOK_RE.test(tools[i][0])) return tools[i];
  return tools[0];
}
function bookLinkHtml(hobbyName) {
  var base = String(hobbyName || '').split(/[・(（【]/)[0];
  if (!base) return '';
  var e = function (x) { return String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
  var u = amz('https://www.amazon.co.jp/s?k=' + encodeURIComponent(base + ' 入門') + '&i=stripbooks&tag=' + AMAZON_TAG_JS);
  return '<a class="kitbook" href="' + e(u) + '" target="_blank" rel="noopener nofollow sponsored" data-goatcounter-click="kit-book" data-goatcounter-title="' + e(hobbyName) + '">📖 はじめの1冊を探す（' + e(base) + 'の入門書）</a>';
}
function kitCardHtml(id, hobbyName, tools) {
  var e = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
  var hn = e(hobbyName || '');
  var k = kitInfo(id);
  if (k) {
    return '<div class="kitcard"><div class="kitlabel">はじめての一式</div><b class="kittitle">' + e(k.t) + '</b>'
      + '<span class="kitwhy">' + e(k.why) + '</span><span class="kitnames">' + k.names.map(e).join(' ＋ ') + '</span>'
      + '<span class="kitbtns"><a class="kitcart" href="' + e(k.cart) + '" target="_blank" rel="noopener nofollow sponsored" data-goatcounter-click="kit-cart" data-goatcounter-title="' + hn + '">Amazonのカートに入れる</a>'
      + '<a class="kitsub" href="' + e(k.view) + '" target="_blank" rel="noopener nofollow sponsored" data-goatcounter-click="kit-view" data-goatcounter-title="' + hn + '">Amazonで見る</a>'
      + (k.rakuten ? '<a class="kitsub" href="' + e(k.rakuten) + '" target="_blank" rel="noopener nofollow sponsored" data-goatcounter-click="kit-rakuten" data-goatcounter-title="' + hn + '">楽天で探す</a>' : '')
      + '</span>' + bookLinkHtml(hobbyName) + '<span class="kitnote">カートに入れておけば、あとで買っても大丈夫です。※Amazon・楽天の紹介リンクです</span></div>';
  }
  var t0 = kitMainTool(tools);
  if (!t0 || !t0[0]) return '';
  var base = String(hobbyName || '').split(/[・(（【]/)[0];
  var q = t0[0].indexOf(base) >= 0 ? t0[0] : (base + ' ' + t0[0]);
  var az = amz('https://www.amazon.co.jp/s?k=' + encodeURIComponent(q) + '&tag=' + AMAZON_TAG_JS);
  var rk = rakutenSearch(q);
  return '<div class="kitcard kitlite"><div class="kitlabel">最初にそろえる1つ</div><b class="kittitle">' + e(t0[0]) + '</b>'
    + (t0[1] ? '<span class="kitwhy">' + e(t0[1]) + '</span>' : '')
    + '<span class="kitbtns"><a class="kitsub kitmain" href="' + e(az) + '" target="_blank" rel="noopener nofollow sponsored" data-goatcounter-click="kit-search-amazon" data-goatcounter-title="' + hn + '">Amazonで選ぶ</a>'
    + (rk ? '<a class="kitsub" href="' + e(rk) + '" target="_blank" rel="noopener nofollow sponsored" data-goatcounter-click="kit-search-rakuten" data-goatcounter-title="' + hn + '">楽天で選ぶ</a>' : '')
    + '</span>' + bookLinkHtml(hobbyName) + '<span class="kitnote">まずはこれ1つあれば始められます。※Amazon・楽天の紹介リンクです</span></div>';
}

/* ===== 楽天の商品写真（楽天ウェブサービスの商品検索API） =====
   楽天ウェブサービスでアプリを登録し、下の3つを入れると、各趣味の「楽天で人気の入門アイテム」が写真つきで3つ出ます。
   ※規約により、この枠のリンクは楽天アフィリエイト（楽天のアフィリエイトID）で作り、楽天以外へのリンクは置きません。 */
var RAKUTEN_APP_ID = '';        // アプリID（applicationId）
var RAKUTEN_ACCESS_KEY = '';    // アクセスキー（pk_ で始まる）
var RAKUTEN_AFFILIATE_ID = '';  // 楽天アフィリエイトID（例：xxxxxxxx.xxxxxxxx.xxxxxxxx.xxxxxxxx）
function rakutenReady() { return !!(RAKUTEN_APP_ID && RAKUTEN_ACCESS_KEY && RAKUTEN_AFFILIATE_ID); }
function rakutenFill(el) {
  try {
    var q = el.getAttribute('data-q'), hn = el.getAttribute('data-h') || '';
    if (!q || !RAKUTEN_APP_ID) return;
    var u = 'https://openapi.rakuten.co.jp/ichibams/api/IchibaItem/Search/20260701?format=json&formatVersion=2'
      + '&applicationId=' + encodeURIComponent(RAKUTEN_APP_ID) + '&accessKey=' + encodeURIComponent(RAKUTEN_ACCESS_KEY)
      + '&affiliateId=' + encodeURIComponent(RAKUTEN_AFFILIATE_ID)
      + '&keyword=' + encodeURIComponent(q) + '&NGKeyword=' + encodeURIComponent('中古 訳あり ジャンク')
      + '&hits=10&sort=' + encodeURIComponent('-reviewCount') + '&imageFlag=1&availability=1'
      + '&elements=itemName,affiliateUrl,itemUrl,mediumImageUrls,reviewCount,reviewAverage';
    fetch(u).then(function (r) { return r.json(); }).then(function (d) {
      var items = (d.Items || d.items || []).map(function (x) { return x.Item || x; })
        .filter(function (x) { return x.reviewCount >= 3; }).slice(0, 3);
      if (!items.length) return;
      var e = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
      var img = function (x) { var m = (x.mediumImageUrls || [])[0]; m = m && (m.imageUrl || m); return m ? String(m).replace(/\?_ex=\d+x\d+/, '?_ex=240x240') : ''; };
      el.innerHTML = '<p class="rkhead">楽天で人気の入門アイテム</p><div class="rkgrid">'
        + items.map(function (x) {
            return '<a class="rkitem" href="' + e(x.affiliateUrl || x.itemUrl) + '" target="_blank" rel="noopener nofollow sponsored" data-goatcounter-click="rk-item" data-goatcounter-title="' + e(hn) + '">'
              + '<img loading="lazy" src="' + e(img(x)) + '" alt=""><span class="rkname">' + e(String(x.itemName).slice(0, 40)) + '</span>'
              + '<span class="rkrev">★' + e(x.reviewAverage) + '（' + e(x.reviewCount) + '件）</span></a>';
          }).join('') + '</div><p class="rkcredit">※楽天アフィリエイトの紹介リンクです。<a href="https://webservice.rakuten.co.jp/" target="_blank" rel="noopener">Supported by Rakuten Developers</a></p>';
      el.style.display = 'block';
    }).catch(function () {});
  } catch (e) {}
}
var RK_CSS = '.rkstrip{display:none;margin:10px 0 6px}.rkhead{font-size:13px;font-weight:700;color:#9b2c2c;margin:0 0 6px}'
  + '.rkgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}'
  + '.rkitem{display:block;background:#fff;border:1px solid #ecd9d9;border-radius:10px;padding:6px;text-decoration:none;color:#37302a}'
  + '.rkitem img{display:block;width:100%;aspect-ratio:1/1;object-fit:contain;border-radius:6px;background:#fff}'
  + '.rkname{display:block;font-size:11px;line-height:1.4;margin-top:4px;max-height:4.2em;overflow:hidden}'
  + '.rkrev{display:block;font-size:10.5px;color:#b7791f;margin-top:2px}.rkcredit{font-size:10.5px;color:#9a8f86;margin:6px 0 0}.rkcredit a{color:#9a8f86}';
var KIT_CSS = '.kitbook{display:block;margin-top:10px;font-size:13.5px;font-weight:700;color:#7a4a86;text-decoration:underline}'
  + '.kitcard{background:#fff8ec;border:2px solid #f0b64e;border-radius:14px;padding:14px 16px;margin:6px 0 10px;color:#37302a}'
  + '.kitlabel{display:inline-block;font-size:11.5px;font-weight:700;color:#fff;background:#e8641c;border-radius:999px;padding:2px 10px;margin-bottom:6px}'
  + '.kittitle{display:block;font-size:16px;color:#7a4a86}.kitwhy{display:block;font-size:13.5px;margin-top:4px;color:#4c443c}'
  + '.kitnames{display:block;font-size:12px;color:#8a7d72;margin-top:4px}.kitbtns{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}'
  + '.kitcart{flex:1 1 100%;display:block;line-height:1.4;text-align:center;background:linear-gradient(180deg,#ffb84d,#f08a1c);color:#fff;font-weight:700;text-decoration:none;border-radius:10px;padding:11px;font-size:15px}'
  + '.kitsub{flex:1;display:flex;align-items:center;justify-content:center;line-height:1.4;min-height:0;text-align:center;background:#fff;border:1px solid #e5d9bd;color:#5b4a3d;font-weight:700;text-decoration:none;border-radius:10px;padding:8px;font-size:13px}'
  + '.kitnote{display:block;font-size:11px;color:#9a8f86;margin-top:8px}'
  + '.kitlite{background:#fffdf6;border-color:#ead9b0}.kitmain{background:linear-gradient(180deg,#ffb84d,#f08a1c);border:none;color:#fff;padding:10px;font-size:14px}'
  + '.kitline{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 0 2px;font-size:12.5px;color:#7a4a86}'
  + '.kitline a{font-weight:700;text-decoration:none;border-radius:999px;padding:4px 12px;font-size:12px}'
  + '.kitline .kc{background:#f08a1c;color:#fff}.kitline .kv{background:#fff;border:1px solid #e5d9bd;color:#5b4a3d}';
/* 一覧・記事ページ用：各趣味の下に小さく「一式」の行を足す（記事ページから呼ぶ） */
function decorateKitItems() {
  try {
    if (!document.getElementById('kitcss')) { var st = document.createElement('style'); st.id = 'kitcss'; st.textContent = KIT_CSS; document.head.appendChild(st); }
    var as = document.querySelectorAll('a[href*="/hobby/"]');
    for (var n = 0; n < as.length; n++) {
      var a = as[n], m = a.getAttribute('href').match(/hobby\/(\d+)\.html/); if (!m) continue;
      var box = a.closest('.hbody'); if (!box || box.querySelector('.kitline')) continue;
      var k = kitInfo(+m[1]); if (!k) continue;
      var d = document.createElement('div'); d.className = 'kitline';
      d.innerHTML = '🧰 はじめての一式：' + k.t + ' <a class="kc" target="_blank" rel="noopener nofollow sponsored" data-goatcounter-click="kit-cart-list" href="' + k.cart + '">カートに入れる</a><a class="kv" target="_blank" rel="noopener nofollow sponsored" data-goatcounter-click="kit-view-list" href="' + k.view + '">見る</a>';
      box.appendChild(d);
    }
    document.addEventListener('click', function (ev) {
      var t = ev.target.closest && ev.target.closest('.kitline a');
      if (t && window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: t.getAttribute('data-goatcounter-click'), event: true });
    });
  } catch (e) {}
}
STARTER_KITS[944] = STARTER_KITS[69];
