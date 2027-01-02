/* ============================================================
   シュミネーター 趣味図鑑ジェネレータ
   hobbies.js / videos.js を読み、全趣味の個別ページと図鑑一覧を生成する。
   GitHub Actions から実行される想定(手動実行も可: node build_pages.js)。
   ------------------------------------------------------------
   出力: hobby/1.html 〜 hobby/N.html / zukan.html / sitemap.xml
   注意: ページ番号は hobbies.js の並び順に依存する。並びは「末尾に追記」
        のみとし、途中の削除・並べ替えをしないこと(URLが変わるため)。
   ============================================================ */
const fs = require('fs');
const path = require('path');

const SITE = 'https://doushimasho.github.io/shuminator';
const AMAZON_TAG = 'doushimasho44-22';

// ---------- ショッピング連携の設定 ----------
// もしもアフィリエイトの「かんたんリンク」などで作ったリンクを、そのまま1本ずつ貼ってください。
// 貼ったリンクから会員IDを読み取り、行き先だけを各趣味の検索結果に差しかえて使います。
// 空欄のままなら、そのお店のボタンは表示されません(アップロードしても壊れません)。
const SHOP_LINKS = {
  rakuten: '',   // 例: https://af.moshimo.com/af/c/click?a_id=…&p_id=54&pc_id=54&pl_id=…&url=…
  yahoo:   'https://ck.jp.ap.valuecommerce.com/servlet/referral?sid=3791434&pid=892772561&vc_url=https%3A%2F%2Fshopping.yahoo.co.jp%2F',   // バリューコマース Yahoo!ショッピング（2%・MyLink）
};

// ---------- データ読み込み ----------
function loadHobbies() {
  const src = fs.readFileSync('hobbies.js', 'utf8');
  const m = src.match(/const HOBBIES=\[\n([\s\S]*?)\n\];/);
  if (!m) throw new Error('hobbies.js の HOBBIES 配列が見つかりません');
  return eval('[' + m[1] + ']');
}
function loadVideos() {
  try {
    const t = fs.readFileSync('videos.js', 'utf8');
    const a = t.indexOf('{', t.indexOf('BAKED_VIDEOS'));
    const b = t.lastIndexOf('}');
    return eval('(' + t.slice(a, b + 1) + ')');
  } catch (e) {
    console.warn('videos.js を読めませんでした(動画なしで生成します):', e.message);
    return {};
  }
}

// 一覧ページの上に出す「趣味ガチャ」への入口（検索から来た人に、遊んで趣味を見つけてもらう）
// 年始の趣味ページ用の年。11月になると自動で翌年の表記に変わる（ページを作り直したとき）
const NY = (() => { const d = new Date(Date.now() + 9 * 3600e3); return d.getUTCFullYear() + (d.getUTCMonth() >= 10 ? 1 : 0); })();
const NY_NOW = (() => { const m = new Date(Date.now() + 9 * 3600e3).getUTCMonth() + 1; return m === 12 || m === 1; })();
const NY_CTA = NY_NOW ? `\n<a class="gcta" style="background:linear-gradient(135deg,#ffe9e4,#fff6d8);border-color:#e58a7a" href="https://doushimasho.github.io/shuminator/shinnen-hobbies.html?p=496"><span style="font-size:30px;line-height:1">🎍</span><span><b>${NY}年に始めたい趣味</b><small>「今年こそ」を続けるための選び方と、始めやすい趣味</small></span></a>` : '';
const GACHA_CTA = `\n<a class="gcta" href="https://doushimasho.github.io/shuminator/gacha.html?p=476"><img src="https://doushimasho.github.io/shuminator/gacha-cap0.webp" alt="" width="44" height="44"><span><b>🎰 趣味ガチャを回してみる</b><small>コインを作って回すと、カプセルから趣味が出てくる</small></span></a>`;
const HOBBIES = loadHobbies();
const VIDEOS = loadVideos();
// 英語の動画（bake_videos_en.js が作る videos_en.js、キー=番号）。無ければ英語ページは検索ボタンだけ
const VIDEOS_EN = (() => { try { const t = fs.readFileSync('videos_en.js', 'utf8'); return eval('(' + t.slice(t.indexOf('{', t.indexOf('BAKED_VIDEOS_EN')), t.lastIndexOf('}') + 1) + ')') || {}; } catch (e) { return {}; } })();
// 手で選んだ動画（videos_en_pick.js）を、自動で集めた動画より優先する
(() => { try {
  const t = fs.readFileSync('videos_en_pick.js', 'utf8'), seen = {};
  t.slice(t.indexOf('`') + 1, t.lastIndexOf('`')).split('\n').forEach(l => { const m = l.trim().match(/^(\d+)\|([\w-]*)\|(.*)$/); if (!m) return; if (!seen[m[1]]) { seen[m[1]] = 1; VIDEOS_EN[m[1]] = { u: 0, v: [] }; } if (m[2]) VIDEOS_EN[m[1]].v.push({ id: m[2], t: m[3] }); });
} catch (e) { console.warn('videos_en_pick.js がありません'); } })();
const enVids = id => (VIDEOS_EN[id] && VIDEOS_EN[id].v) || [];
// つなぎ先（教室・講座・体験予約）。links.js に ASP のリンクを貼ると「最初の一歩」に出る
function loadLinks() {
  try {
    const vm = require('vm'); const c = { URL }; vm.createContext(c);
    vm.runInContext(fs.readFileSync('links.js', 'utf8'), c);
    return c;
  } catch (e) { console.warn('links.js を読めませんでした（最初の一歩は検索ボタンだけになります）'); return { partnerSteps: () => [] }; }
}
const LINKS = loadLinks();
// 定年後の趣味・生きがい診断のもとデータ（teinengo_master.js）
function loadTeinengo() {
  try {
    const vm = require('vm'); const c = {}; vm.createContext(c);
    vm.runInContext(fs.readFileSync('teinengo_master.js', 'utf8'), c);
    return c;
  } catch (e) { console.warn('teinengo_master.js を読めませんでした'); return { ATTR: {}, START_SPECIFIC: {}, START_DAI: {} }; }
}
const TN = loadTeinengo();
const tnAttr = id => TN.ATTR[id] || [1, 2, 1];
const HID = new Map(HOBBIES.map((h, i) => [h, i + 1]));
const TA = h => tnAttr(HID.get(h));  // 趣味の行 → [負担, 仲間, 役割]
const cv = (h, k) => h[3][k] || 0;   // [体への負担, 仲間と場の見つけやすさ, 役割になりやすさ]
function tnStart(id) {                             // [いま, 定年の1年前, 最初の1か月]
  if (TN.START_SPECIFIC[id]) return TN.START_SPECIFIC[id];
  const h = HOBBIES[id - 1], tpl = TN.START_DAI[h[1]];
  if (!tpl) return null;
  const n = h[0].replace(/\(.*?\)|（.*?）/g, ''), t = (h[6] && h[6][0] && h[6][0][0]) || n + 'の道具';
  return tpl.map(x => x.replace(/\{n\}/g, n).replace(/\{t\}/g, t));
}
if (!SHOP_LINKS.rakuten && LINKS.SHOP_RAKUTEN) SHOP_LINKS.rakuten = LINKS.SHOP_RAKUTEN;  // A8経由の楽天リンク（links.js で管理）
console.log('趣味数:', HOBBIES.length, '/ 動画つき:', Object.keys(VIDEOS).length);

// ---------- ラベル定義 ----------
const CORES = ['上達','攻略','達成','競う','組む','表現','模倣','発見','深掘','繋がる',
               '披露','育てる','推す','収集','愛でる','記録','高揚','静穏','躍動','物語'];
const GAIN  = ['体験が残る','からだが変わる','技が身につく','記録が集まる','かたちに残る'];
const SPAN  = ['5分の隙間から','1〜2時間','半日〜1日','数日がかり','何年もかけて育てる'];
const CURVE = ['初日から楽しい','わりとすぐ楽しい','ほどよく練習','じっくり練習','極めるほど深い'];
const CULT  = ['和のもの','アジア・エスニック','洋のもの','国を問わない'];
const OUT   = ['完全に室内','ほぼ室内','室内でも外でも','外が主役','がっつり屋外'];
const COST  = ['ほぼ0円から','数千円から','1万円前後から','数万円から','しっかり投資'];
const RARE  = ['とても珍しい','珍しい','ほどよく知られている','よく知られている','定番中の定番'];

// ---------- 文章生成用の語彙 ----------
const CORE_TXT = {
  '上達':'できなかったことが少しずつできるようになる手応え',
  '攻略':'仕組みを読み解いて攻略していく面白さ',
  '達成':'やり遂げたときの充実感',
  '競う':'誰かと競り合う緊張感',
  '組む':'手を動かして組み上げていく時間',
  '表現':'自分の内側にあるものを外に出す感覚',
  '模倣':'お手本をなぞって型を身につける過程',
  '発見':'知らなかったものに出会う驚き',
  '深掘':'一つのことをどこまでも掘り下げる没入',
  '繋がる':'同じものを好きな人とつながる楽しさ',
  '披露':'誰かに見てもらう手ごたえ',
  '育てる':'手をかけたぶんだけ育っていく実感',
  '推す':'好きなものを応援する熱',
  '収集':'少しずつ集まっていく満足感',
  '愛でる':'ただ眺めているだけで満たされる時間',
  '記録':'続けた分だけ積み上がっていく記録',
  '高揚':'胸が高鳴る瞬間',
  '静穏':'静かに心が整っていく時間',
  '躍動':'体を動かす爽快感',
  '物語':'物語に浸り込む感覚'
};
const COST_TXT = [
  '道具をほとんど必要としないので、思い立った日に始められます。',
  '数千円あれば一通り揃うので、試しに始めてみるハードルは低めです。',
  '入門用の道具で1万円前後を見ておくと、無理なく始められます。',
  '数万円ほどの初期投資が必要になりますが、そのぶん長く使える道具が手に入ります。',
  'それなりの投資が必要な世界です。まずは体験やレンタルから入る方法もあります。'
];
const SPAN_TXT = [
  '5分10分のすきま時間でも成立するので、忙しい時期でも続けやすいのが特徴です。',
  '1〜2時間あればひと区切りつくので、平日の夜にも組み込みやすい趣味です。',
  '半日ほどまとまった時間を取ると、じっくり楽しめます。休日向きの趣味です。',
  '数日がかりで取り組むタイプなので、連休や旅程に組み込むと満喫できます。',
  '年単位で育てていくタイプです。すぐに結果は出ませんが、そのぶん長く付き合えます。'
];
const CURVE_TXT = [
  '特別な技術は要らず、始めたその日から楽しめます。',
  '簡単なコツを覚えれば、わりとすぐに面白さがわかってきます。',
  'ほどよく練習が要りますが、上達の実感を得やすい部類です。',
  '形になるまでにある程度の練習が必要です。そのぶん、できたときの喜びは大きいものになります。',
  '極めようとすると果てしない世界です。長く付き合う覚悟がある人ほど深く楽しめます。'
];
const OUT_TXT = [
  '完全に室内で完結するので、天気や季節に左右されません。',
  'ほぼ室内でできるので、気候を気にせず続けられます。',
  '室内でも屋外でも楽しめるので、その日の気分や天気で選べます。',
  '屋外が主役になる趣味です。外に出るきっかけとしても機能します。',
  'しっかり外に出る趣味です。自然や街の中で過ごす時間そのものが目的になります。'
];
const GAIN_TXT = [
  'あとに形は残りませんが、その時間の体験そのものが目的になる趣味です。',
  '続けるうちに体の状態が変わっていくのを実感できます。',
  '身につけた技術が自分のものとして残ります。',
  '続けた記録やコレクションが少しずつ積み上がっていきます。',
  '手を動かした結果が、形のあるものとして残ります。'
];
const CULT_TXT = ['日本の伝統や文化に根ざした趣味です。','アジアやエスニックの文化圏から生まれた趣味です。','欧米の文化圏から広まった趣味です。',''];

// ---------- 相性のいい趣味(エンジンと同じ考え方) ----------
function coreVec(h) { return CORES.map(c => (h[3][c] || 0) / 4); }
function coreDist(a, b) { let d = 0; for (let k = 0; k < 20; k++) { const x = a[k] - b[k]; d += x * x; } return Math.sqrt(d); }
function mates(ri) {
  const base = coreVec(HOBBIES[ri]);
  return HOBBIES.map((h, j) => {
    if (j === ri) return { j, s: -1 };
    const c = coreDist(base, coreVec(h));
    if (c < 0.35) return { j, s: -1 };            // 似すぎは除外
    let s = (1 - Math.min(1, c / 2.4)) * 2;
    if (h[2] === HOBBIES[ri][2]) s *= 0.25;        // 同じ細領域は控えめ
    else if (h[1] === HOBBIES[ri][1]) s *= 0.6;
    return { j, s };
  }).filter(x => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 3).map(x => x.j);
}

// ---------- HTML部品 ----------
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const amazon = kw => { const u = `https://www.amazon.co.jp/s?k=${encodeURIComponent(kw)}&tag=${AMAZON_TAG}`; return LINKS.amz ? LINKS.amz(u) : u; };
// アフィリエイトリンクの「行き先」パラメータだけを差しかえる(もしも=url / バリューコマース=vc_url / A8=a8ejpredirect)
function deeplink(template, target) {
  if (!template) return '';
  try {
    const u = new URL(template);
    const key = ['url', 'vc_url', 'a8ejpredirect'].find(k => u.searchParams.has(k));
    if (!key) return '';
    const inner = u.searchParams.get(key);
    if (inner.includes('hb.afl.rakuten.co.jp')) {   // A8経由の楽天リンク：中の pc= を差し替える
      const iu = new URL(inner); iu.searchParams.set('pc', target); iu.searchParams.set('m', target);
      u.searchParams.set(key, iu.toString()); return u.toString();
    }
    u.searchParams.set(key, target);
    return u.toString();
  } catch (e) { return ''; }
}
const SHOPS = [
  { id: 'amazon',  name: 'Amazon',   link: kw => amazon(kw) },
  { id: 'rakuten', name: '楽天',     link: kw => deeplink(SHOP_LINKS.rakuten, `https://search.rakuten.co.jp/search/mall/${encodeURIComponent(kw)}/`) },
  { id: 'yahoo',   name: 'Yahoo!',   link: kw => deeplink(SHOP_LINKS.yahoo, `https://shopping.yahoo.co.jp/search?p=${encodeURIComponent(kw)}`) },
].filter(x => x.link('test'));

const STYLE = `
html{background:#1c1638}
.card a:not([class]){color:#b9557d}
.fab{transition:transform .25s,opacity .25s}.fab.hide{transform:translateY(140%);opacity:0}
:root{--gold:#f7be46;--ink:#ece9f4;--sakura:#ffb7c5;--washi:#faf4e6;--sumi:#37302a;--dim:#b7a6d6}
*{box-sizing:border-box}
body{margin:0;font-family:"Zen Maru Gothic",system-ui,sans-serif;background:#241a45 linear-gradient(165deg,#1c1638,#2c1e52 55%,#46305f) no-repeat;min-height:100vh;color:var(--ink);line-height:1.85;-webkit-font-smoothing:antialiased}
a{color:var(--sakura)}
.wrap{max-width:780px;margin:0 auto;padding:18px 18px 70px}
.brand{display:block;text-align:center;font-family:"RocknRoll One",sans-serif;font-size:clamp(22px,6vw,32px);background:linear-gradient(180deg,#fff8dc,#ffe680 30%,#f7be46 52%,#ffdd76 74%,#e79a2b);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-stroke:1.2px #6a3a12;filter:drop-shadow(0 3px 2px rgba(0,0,0,.5));text-decoration:none;padding:14px 0 4px}
.crumb{font-size:12.5px;color:var(--dim);text-align:center;margin:6px 0 18px}
.crumb a{color:var(--dim)}
.card{background:var(--washi);color:var(--sumi);border-radius:20px;padding:24px 22px;box-shadow:0 12px 34px rgba(0,0,0,.42)}
h1{font-family:"RocknRoll One",sans-serif;font-size:clamp(27px,7vw,40px);line-height:1.3;margin:2px 0 4px;color:#453058;text-align:center}
.tagline{text-align:center;color:#b9557d;font-size:13px;font-weight:700;letter-spacing:.04em;margin:0 0 14px}
.rule{height:3px;background:linear-gradient(90deg,transparent,#f0b64e,transparent);margin:12px 0 18px;border-radius:2px}
.desc{font-size:15.5px;color:#4c443c;margin:0 0 20px}
h2{font-size:14px;color:#7a4a86;letter-spacing:.06em;margin:24px 0 10px;padding-left:9px;border-left:4px solid #f0b64e}
.chips{display:flex;flex-wrap:wrap;gap:8px}
.chip{background:#7a4a86;color:#fff;border-radius:999px;padding:6px 15px;font-size:13.5px;font-weight:700}
.spec{display:grid;grid-template-columns:auto 1fr;gap:9px 16px;font-size:14px}
.spec dt{color:#8a7d72;white-space:nowrap}
.qa dt{font-weight:700;color:#7a4a86;margin-top:14px;font-size:14.5px}
.qa dd{margin:4px 0 0;font-size:14px;color:#5c5148;line-height:1.85}
.spec dd{margin:0;font-weight:700;color:#453058}
.meter{display:inline-block;letter-spacing:2px;color:#f0b64e}
.meter i{color:#ded3bd;font-style:normal}
.tools{display:grid;gap:10px}
.tool{display:block;background:#f2ebda;border-radius:12px;padding:12px 14px;text-decoration:none;color:var(--sumi);border:1px solid #e5d9bd}
.tool b{color:#b9557d;font-size:14.5px}
.tool span{display:block;font-size:12.5px;color:#7d726a;margin-top:2px}
.tool .shops{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.shop{flex:1;text-align:center;display:inline-block;font-size:12.5px;font-weight:700;text-decoration:none;padding:6px 12px;border-radius:999px;background:#fff;border:1px solid #e5d9bd;color:#5b4a3d}
.shop-amazon{border-color:#f0b35a}.shop-rakuten{border-color:#d9534f}.shop-yahoo{border-color:#b04ad1}
.adnote{font-size:11.5px;color:#9a8f86;margin:6px 2px 0}
.exp{font-size:13.5px;color:#7d726a;margin:0 0 8px}
.expbtn small{display:block;font-size:12px;font-weight:400;color:#8a7a90;margin-top:3px}
.exps{display:grid;gap:8px}
.expbtn.step{background:#fbeef3}
.expbtn.sub{border-width:1px;font-size:13.5px;padding:10px}
.expbtn{display:block;text-align:center;background:#fff;border:2px solid #b9557d;color:#b9557d;font-weight:700;border-radius:12px;padding:12px;text-decoration:none;font-size:14.5px}
.vids{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px}
.vid{display:block;text-decoration:none;color:var(--sumi)}
.vid img{width:100%;border-radius:10px;display:block;background:#ded3bd}
.vid span{display:block;font-size:12px;margin-top:5px;line-height:1.5}
.deep{list-style:none;margin:0;padding:0;counter-reset:d}
.deep li{display:flex;gap:11px;align-items:flex-start;padding:11px 0;border-bottom:1px dashed #e5d9bd}
.deep li:last-child{border-bottom:none}
.dnum{flex:0 0 26px;height:26px;border-radius:50%;background:#7a4a86;color:#fff;font-size:13px;font-weight:700;display:flex;align-items:center;justify-content:center;margin-top:2px}
.dtxt{font-size:14px;line-height:1.85;color:#4c443c}
.mates{display:flex;flex-wrap:wrap;gap:9px}
.mate{background:#fff;border:1.5px solid #e0d3b4;border-radius:999px;padding:7px 15px;font-size:14px;text-decoration:none;color:#7a4a86;font-weight:700}
.cta{display:block;text-align:center;background:linear-gradient(180deg,#ff7db0,#e0568a);color:#fff;font-weight:700;font-size:17px;text-decoration:none;padding:15px;border-radius:14px;margin:24px 0 6px;box-shadow:0 6px 0 #b23a6e}
.cta small{display:block;font-weight:500;font-size:12.5px;opacity:.92;margin-top:3px}
.nav{display:flex;justify-content:space-between;gap:10px;margin-top:22px;font-size:13px}
.nav a{background:rgba(255,255,255,.09);border-radius:10px;padding:9px 13px;text-decoration:none;color:var(--ink);flex:1}
.nav a.next{text-align:right}
footer{text-align:center;color:var(--dim);font-size:12px;margin-top:26px;line-height:1.9}
/* 図鑑一覧 */
.tools-bar{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 16px}
#q{flex:1;min-width:180px;padding:11px 14px;border-radius:12px;border:1.5px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff;font-size:15px;font-family:inherit}
#q::placeholder{color:#a294c4}
.gsel{padding:11px 12px;border-radius:12px;border:1.5px solid rgba(255,255,255,.25);background:#2c1e52;color:#fff;font-size:14px;font-family:inherit}
.genre{margin:26px 0 8px;font-size:16px;color:var(--gold);font-weight:700;border-bottom:1px solid rgba(247,190,70,.35);padding-bottom:6px}
.list{display:grid;grid-template-columns:repeat(auto-fill,minmax(158px,1fr));gap:8px}
.item{display:block;background:rgba(255,255,255,.07);border-radius:10px;padding:10px 12px;text-decoration:none;color:var(--ink);font-size:14px;border:1px solid rgba(255,255,255,.09)}
.item:hover{background:rgba(255,255,255,.14)}
.count{color:var(--dim);font-size:13px;text-align:center;margin-bottom:4px}
/* ランダム生成 */
.gen{text-align:center}
.genh1{font-family:"RocknRoll One",sans-serif;font-size:clamp(23px,5.6vw,32px);color:#fff;margin:4px 0 14px}
.slot{background:rgba(255,255,255,.07);border:2px solid rgba(247,190,70,.45);border-radius:16px;min-height:96px;display:flex;align-items:center;justify-content:center;padding:12px;margin-bottom:14px}
.slot.spinning{border-color:rgba(255,125,176,.75)}
.slot-idle{color:#a294c4;font-size:15px}
.slot-run{font-family:"RocknRoll One",sans-serif;font-size:clamp(24px,6vw,34px);color:#cbbde6;opacity:.75}
.slot-hit{font-family:"RocknRoll One",sans-serif;font-size:clamp(28px,7.5vw,44px);color:var(--gold);text-shadow:0 3px 0 rgba(106,58,18,.85)}
.spin{width:100%;background:linear-gradient(180deg,#ff7db0,#e0568a);color:#fff;font-family:inherit;font-weight:700;font-size:19px;border:none;padding:17px;border-radius:15px;box-shadow:0 6px 0 #b23a6e;cursor:pointer}
.spin:active{transform:translateY(3px);box-shadow:0 3px 0 #b23a6e}
.spin:disabled{filter:grayscale(.6);opacity:.6;cursor:not-allowed}
.opt{display:flex;flex-wrap:wrap;gap:7px;justify-content:center;margin:14px 0 6px}
.gsel2{padding:9px 10px;border-radius:10px;border:1.5px solid rgba(255,255,255,.22);background:#2c1e52;color:#fff;font-size:13.5px;font-family:inherit}
.hit{color:var(--dim);font-size:12.5px;margin:2px 0 12px}
.out{display:grid;gap:12px}
.rcard{background:var(--washi);color:var(--sumi);border-radius:16px;padding:16px 16px 14px;text-align:left;box-shadow:0 6px 18px rgba(0,0,0,.28)}
.rcat{margin:0;font-size:11.5px;color:#b9557d;font-weight:700;letter-spacing:.04em}
.rname{font-family:"RocknRoll One",sans-serif;font-size:clamp(20px,5.4vw,25px);color:#453058;margin:3px 0 8px;line-height:1.35}
.rchips{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:9px}
.rchip{background:#7a4a86;color:#fff;border-radius:999px;padding:3px 11px;font-size:11.5px;font-weight:700;font-style:normal}
.rdesc{margin:0 0 11px;font-size:13.5px;line-height:1.8;color:#4c443c}
.rspecs{display:grid;grid-template-columns:1fr 1fr;gap:5px 10px;border-top:1px solid #e5d9bd;padding-top:10px}
.rspec{display:flex;gap:6px;align-items:baseline;min-width:0}
.rspec .rk{font-size:11px;color:#a2968a;white-space:nowrap}
.rspec .rv{font-size:12.5px;font-weight:700;color:#453058;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rspec:last-child{grid-column:1 / -1}
.rmore{display:block;margin-top:11px;text-align:center;background:#7a4a86;color:#fff;text-decoration:none;font-size:13px;font-weight:700;padding:10px;border-radius:10px}
@media(max-width:380px){
  .rspecs{grid-template-columns:1fr}
  .rspec:last-child{grid-column:auto}
  .rdesc{font-size:13px}
}
.zpicks{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:9px;margin:10px 0 6px}
.zpick{display:block;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);border-radius:11px;overflow:hidden;text-decoration:none;color:var(--ink)}
.zpick img{width:100%;aspect-ratio:16/9;object-fit:cover;display:block;background:#2c1e52}
.zpn{display:block;font-size:13.5px;font-weight:700;padding:7px 9px 2px;color:var(--gold)}
.zpd{display:block;font-size:11.5px;line-height:1.6;padding:0 9px 9px;color:#c2b5dc}
.picks{display:flex;flex-wrap:wrap;gap:7px}
.picks a{background:#f2ebda;border:1.5px solid #e0d3b4;border-radius:999px;padding:7px 15px;font-size:13.5px;text-decoration:none;color:#7a4a86;font-weight:700}
.llist{display:grid;gap:10px}
.litem{display:block;background:#f2ebda;border:1px solid #e5d9bd;border-radius:12px;padding:12px 13px;text-decoration:none;color:var(--sumi)}
.lrow{display:flex;gap:11px;align-items:flex-start}
.lthumb{width:112px;height:63px;flex:0 0 112px;border-radius:8px;object-fit:cover;background:#ded3bd;display:block}
.lnoimg{display:flex;align-items:center;justify-content:center;font-size:24px;color:#b9a3c4}
.lbody{min-width:0;flex:1}
.litem b{font-size:16px;color:#453058;display:block;line-height:1.4}
.lchips{display:block;margin:4px 0 5px}
.lchips i{display:inline-block;background:#7a4a86;color:#fff;font-style:normal;font-size:11px;font-weight:700;border-radius:999px;padding:2px 9px;margin-right:4px}
.ldesc{display:block;font-size:13px;line-height:1.75;color:#5c5148}
@media(max-width:420px){
  .lthumb{width:88px;height:50px;flex:0 0 88px}
  .litem b{font-size:15px}
  .ldesc{font-size:12.5px}
  .lchips i{font-size:10.5px;padding:2px 7px}
}
.ldeep{display:block;margin-top:7px;font-size:12.5px;color:#b9557d;border-top:1px dashed #ddd0b4;padding-top:7px}
.gensub{color:#c9bce0;font-size:13.5px;margin:-8px 0 14px}
.rdeep{margin-top:11px;border-top:1px solid #e5d9bd;padding-top:10px}
.rdt{margin:0 0 6px;font-size:11.5px;color:#b9557d;font-weight:700}
.rdeep ol{margin:0;padding:0;list-style:none;counter-reset:rd}
.rdeep li{position:relative;padding:5px 0 5px 26px;font-size:12.5px;line-height:1.75;color:#5c5148}
.rdeep li::before{counter-increment:rd;content:counter(rd);position:absolute;left:0;top:7px;width:18px;height:18px;border-radius:50%;background:#b9a3c4;color:#fff;font-size:10.5px;font-weight:700;display:flex;align-items:center;justify-content:center}
.acts{display:flex;gap:9px;justify-content:center;margin-top:14px}
.faq2 dt{font-weight:700;color:#7a4a86;margin-top:15px;font-size:14.5px}
.faq2 dd{margin:4px 0 0;font-size:14px;color:#5c5148}
.mini{background:rgba(255,255,255,.1);border:1.5px solid rgba(255,255,255,.24);color:var(--ink);font-family:inherit;font-size:13.5px;padding:9px 16px;border-radius:10px;text-decoration:none;cursor:pointer}
/* 上部CTA */
.gcta{display:flex;align-items:center;gap:10px;margin:8px 0 14px;padding:10px 14px;border-radius:14px;text-decoration:none;background:linear-gradient(135deg,#fff3d6,#ffe0f0);border:2px solid #f5c26b;color:#5a2a00}.gcta img{flex:none}.gcta b{display:block;font-size:15.5px}.gcta small{display:block;font-size:12px;color:#8a5a3a;font-weight:400}
.cta-top{display:block;text-align:center;background:linear-gradient(180deg,#ff7db0,#e0568a);color:#fff;font-weight:700;font-size:15.5px;text-decoration:none;padding:12px 16px;border-radius:13px;margin:0 0 16px;box-shadow:0 5px 0 #b23a6e}
.cta-top small{display:block;font-weight:500;font-size:12px;opacity:.92;margin-top:2px}
/* 常に押せる浮遊ボタン */
.fab{position:fixed;right:16px;bottom:16px;z-index:50;background:linear-gradient(180deg,#ff7db0,#e0568a);color:#fff;font-weight:700;font-size:14.5px;text-decoration:none;padding:13px 20px;border-radius:999px;box-shadow:0 6px 18px rgba(0,0,0,.45);border:2px solid rgba(255,255,255,.28)}
.fab:hover{filter:brightness(1.06)}
@media(max-width:480px){.fab{right:10px;bottom:10px;font-size:12.5px;padding:9px 14px}}
${LINKS.KIT_CSS || ''}${LINKS.RK_CSS || ''}
.lkit{display:inline-block;margin-top:4px;font-size:11.5px;font-weight:700;color:#e8641c}
.kitgrid{display:grid;grid-template-columns:1fr;gap:4px}@media(min-width:700px){.kitgrid{grid-template-columns:1fr 1fr;gap:10px}}
/* ===== 2026-12 明るいテーマ（トップ・ガチャと同じ、朝の空の色） ===== */
html{background:#dfe4ff}
:root{--gold:#a0407a;--ink:#3a2a55;--sakura:#b0407a;--dim:#6f6594}
body{background:linear-gradient(180deg,#c9dcff 0,#e6dcff 700px,#ffe3ee 1700px,#fff1dd 100%) no-repeat #fff1dd}
.brand{filter:drop-shadow(0 2px 1px rgba(120,60,20,.25))}
.card{box-shadow:0 10px 30px rgba(90,60,140,.18);background:#fffaf0}
.nav a,.item,.zpick,.mini{background:#fff;border:1px solid #e6d8f2;color:#4a3570;box-shadow:0 2px 0 #e9dcf5}
.item:hover{background:#fbf6ff}
#q,.gsel,.gsel2{background:#fff;border-color:#dccdf0;color:#3a2a55}#q::placeholder{color:#9a8fb8}
.genre{border-bottom-color:#e3cfe8}
.zpd,.gensub{color:#6f6594}.genh1{color:#453058}
.slot{background:#fff;border-color:#f2c469}.slot-idle{color:#9a8fb8}.slot-run{color:#a594cc}.slot-hit{text-shadow:none;color:#e8590c}
.rcard{box-shadow:0 6px 18px rgba(90,60,140,.16)}
.fab{box-shadow:0 5px 14px rgba(150,50,100,.35)}
`;

function head(title, desc, canonical, extraJsonLd) {
  return `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}/ogp.png?v=3">
<meta property="og:url" content="${canonical}">
<meta property="og:site_name" content="シュミネーター">
<link rel="icon" type="image/png" sizes="32x32" href="${SITE}/favicon-32.png">
<script data-goatcounter="https://shuminator.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=RocknRoll+One&family=Zen+Maru+Gothic:wght@400;500;700&display=swap" rel="stylesheet">
${extraJsonLd || ''}
<style>${STYLE}</style>
<script>addEventListener('DOMContentLoaded',function(){var f=document.querySelector('.fab');if(!f)return;var y=scrollY;addEventListener('scroll',function(){var n=scrollY;if(n>y+8)f.classList.add('hide');else if(n<y-8)f.classList.remove('hide');y=n;},{passive:true});});</script>
</head>
<body><div class="wrap">
<a class="brand" href="${SITE}/">シュミネーター</a>`;
}

// 図鑑の動画：1本目を大きく、ページの中で再生する（first-step.js）
const FS_JS = `<script src="${SITE}/first-step.js" defer></script>`;
const VID_CSS = '<style>.vids.big{grid-template-columns:1fr 1fr}.vids.big .vid:first-child{grid-column:1/-1}.vid{position:relative}.vid img{aspect-ratio:16/9;object-fit:cover}.vid:before{content:"▶";position:absolute;left:50%;top:calc(50% - 14px);transform:translate(-50%,-50%);width:46px;height:46px;border-radius:50%;background:rgba(230,40,30,.92);color:#fff;display:flex;align-items:center;justify-content:center;font-size:18px;padding-left:3px}.vids.big .vid:not(:first-child):before{width:34px;height:34px;font-size:13px}.buy{display:inline-block;margin-top:8px;background:linear-gradient(180deg,#ffc65c,#ffa41c);border:1px solid #f09a12;color:#3a2200;font-style:normal;font-weight:700;font-size:13.5px;border-radius:9px;padding:6px 14px}.stepn{display:inline-block;background:#ff8a3d;color:#fff;border-radius:999px;font-size:11.5px;padding:1px 10px;margin-right:7px;letter-spacing:0;vertical-align:1px}</style>';
const vidBox = (vs, id, name, ev) => `<div class="vids big">` + vs.map(v => `<a class="vid" data-fsv="${esc(v.id)}" data-fsid="${id}" data-fsn="${esc(name)}" href="https://www.youtube.com/watch?v=${esc(v.id)}" target="_blank" rel="noopener" data-goatcounter-click="${ev}"><img loading="lazy" src="https://i.ytimg.com/vi/${esc(v.id)}/mqdefault.jpg" alt="${esc(v.t)}"><span>${esc(v.t)}</span></a>`).join('') + `</div>`;
const fsBar = (id, name) => `\n<div class="fs" data-fsid="${id}" data-fsn="${esc(name)}"><div class="fsbar"><p class="fsmsg"></p><div class="fsbtn2"><button type="button" data-fsb="w"></button><button type="button" data-fsb="d"></button></div></div></div>`;

/* ===== 一覧ページの1件ずつを「見る・知る・そろえる」のカードに =====
   どの一覧も <a class="litem"> で作ってから、最後にここでまとめて変える。
   ・写真を押すと、その場で動画が再生される　・始め方　・最初の1つ（Amazon） */
const THEME_OF = { 'making-hobbies':'make', 'active-hobbies':'move', 'food-hobbies':'food', 'music-hobbies':'music', 'art-hobbies':'art', 'nature-hobbies':'nature', 'travel-hobbies':'trip',
  'cheap-list':'free', 'nomoney-hobbies':'free', 'home-hobbies':'home', 'indoor-list':'home', 'rainy-hobbies':'home', 'winter-hobbies':'home', 'remote-work-hobbies':'home', 'night-hobbies':'calm', 'quiet-list':'calm', 'stress-hobbies':'calm', 'mindfulness-hobbies':'calm',
  'brain-hobbies':'think', 'tabletop-hobbies':'think', 'friends-hobbies':'people', 'social-list':'people', 'community-hobbies':'people', 'grow-list':'grow', 'create-list':'make',
  'craft-hobbies':'make', 'cheap-hobbies':'free', 'hobbies-to-do-at-home':'home', 'rainy-day-hobbies':'home', 'relaxing-hobbies':'calm', 'mindful-hobbies':'calm', 'hobbies-to-do-at-night':'calm', 'hobbies-that-make-you-smarter':'think', 'hobbies-to-make-friends':'people', 'outdoor-hobbies':'nature', 'japanese-hobbies':'wa' };
const LIST_CSS = `<style>.litem{padding:11px 12px}.lvid{position:relative;flex:0 0 112px;display:block;line-height:0}.lvid .lthumb{width:112px;height:auto;aspect-ratio:16/9}.lvid:after{content:"▶";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:32px;height:32px;border-radius:50%;background:rgba(230,40,30,.92);color:#fff;font-size:12px;line-height:32px;text-align:center;padding-left:2px}
a.lbody{text-decoration:none;color:inherit}.lact{display:flex;gap:7px;margin-top:9px}.lact a{flex:1 1 0;min-width:0;text-align:center;border-radius:10px;padding:9px 8px;font-size:13px;font-weight:700;line-height:1.35;text-decoration:none;display:flex;align-items:center;justify-content:center}
.lgo{flex:0 0 34%!important;background:#fff;border:1.5px solid #cdb9e6;color:#6b3fa0}.lamz{background:linear-gradient(180deg,#ffd283,#ffb03a);border:1.5px solid #f0a02a;color:#3a2200}.litem .fsplay{margin-top:9px}.litem.off{display:none}
.lfil{margin:4px 0 12px;padding:11px 12px;background:#f6f0ff;border-radius:14px}.lfil p{margin:0 0 7px;font-size:13px;font-weight:700;color:#6b3fa0}.lfil button{font-family:inherit;font-size:13px;font-weight:700;border-radius:999px;border:1.5px solid #cdb9e6;background:#fff;color:#5a3a96;padding:7px 13px;margin:0 6px 6px 0;cursor:pointer}.lfil button.on{background:#7b45e0;border-color:#7b45e0;color:#fff}.lfil small{display:block;font-size:12px;color:#7d726a}
.lmid{background:linear-gradient(135deg,#fff3d6,#ffe0f0);border:2px solid #f5c26b;border-radius:16px;padding:14px;text-align:center}.lmid b{display:block;font-size:15.5px;color:#5a2a00;margin-bottom:8px}.lmid a{display:block;border-radius:12px;padding:11px;margin-top:8px;font-weight:700;font-size:14.5px;text-decoration:none}.lmid .m1{background:linear-gradient(180deg,#ff7db0,#e0568a);color:#fff}.lmid .m2{background:#fff;color:#a0502a;border:2px solid #ffc27a}
@media(max-width:420px){.lvid{flex-basis:96px}.lvid .lthumb{width:96px}}</style>`;
const LIST_FILTER_JS = `<script>(function(){var f=document.querySelector('.lfil');if(!f)return;var on={},it=[].slice.call(document.querySelectorAll('.llist>.litem')),n=f.querySelector('b');f.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var k=b.getAttribute('data-k');if(on[k])delete on[k];else on[k]=+b.getAttribute('data-m');b.classList.toggle('on');var c=0;it.forEach(function(x){var ok=Object.keys(on).every(function(k){return +x.getAttribute('data-'+k)<=on[k]});x.classList.toggle('off',!ok);if(ok)c++});n.textContent=c;var m=document.querySelector('.lmid');if(m)m.style.display=Object.keys(on).length?'none':'';try{goatcounter.count({path:'list-filter',event:true})}catch(z){}})})()</script>`;
function listTool(id, en) {
  if (en) { const t = enTools(id)[0]; return t && t[0] ? [t[0], amazonUS(t[0])] : null; }
  const k = LINKS.kitInfo && LINKS.kitInfo(id); if (k) return [k.t, k.view];
  const h = HOBBIES[id - 1], t = LINKS.kitMainTool ? LINKS.kitMainTool(h[6]) : (h[6] && h[6][0]); if (!t || !t[0]) return null;
  const base = h[0].split(/[・(（【]/)[0]; return [t[0], amazon(t[0].includes(base) ? t[0] : base + ' ' + t[0])];
}
function enrichList(html, opt) {
  opt = opt || {}; const en = !!opt.en; let n = 0;
  html = html.replace(/<a class="litem" href="([^"]*\/hobby\/(\d+)\.html[^"]*)">([\s\S]*?)<\/a>/g, (m, href, idS, inner) => {
    const id = +idS, h = HOBBIES[id - 1], name = en ? EN[id].n : h[0], fs2 = `data-fsid="${id}" data-fsn="${esc(name)}"`;
    const v = en ? enVids(id)[0] : (VIDEOS[h[0]] && VIDEOS[h[0]].v && VIDEOS[h[0]].v[0]), t = listTool(id, en);
    let x = inner.replace(/<div class="lbody">([\s\S]*?)<\/div><\/div>/, (q, b) => `<a class="lbody" href="${href}">${b}</a></div>`);
    if (v) x = x.replace(/<img class="lthumb"[^>]*>/, img => `<a class="lvid" data-fsv="${esc(v.id)}" ${fs2} href="https://www.youtube.com/watch?v=${esc(v.id)}" target="_blank" rel="noopener" aria-label="${esc(name)}">${img}</a>`);
    x += `<div class="lact"><a class="lgo" href="${href}#start">${en ? 'How to start' : '始め方'}</a>` + (t ? `<a class="lamz" data-fs="t" href="${esc(t[1])}" target="_blank" rel="noopener nofollow sponsored" data-goatcounter-click="list-amazon" data-goatcounter-title="${esc(name)}">🛒 ${esc(t[0])}</a>` : '') + `</div>`;
    n++;
    let out = `<div class="litem" ${fs2} data-c="${h[8]}" data-v="${h[13]}" data-o="${h[7]}" data-s="${h[12]}">${x}</div>`;
    if (opt.mid && n === 8) out += opt.mid;
    return out;
  });
  if (!n) return html;
  if (opt.filter && n >= 15) {
    const F = en ? [['c', 1, '💰 Cheap to start'], ['v', 1, '⚡ Fun right away'], ['o', 1, '🏠 At home'], ['s', 1, '⏱ An hour or two']] : [['c', 1, '💰 お金をかけず'], ['v', 1, '⚡ すぐ楽しい'], ['o', 1, '🏠 家でできる'], ['s', 1, '⏱ 1〜2時間で']];
    html = html.replace('<div class="llist">', `<div class="lfil"><p>${en ? `Narrow it down: <b>${n}</b> hobbies` : `しぼり込む：いま <b>${n}</b> 件`}</p>` + F.map(f => `<button type="button" data-k="${f[0]}" data-m="${f[1]}">${f[2]}</button>`).join('') + `<small>${en ? 'Tap a photo to watch a video right here. Amazon buttons are affiliate links.' : '写真を押すと、その場で動画が見られます。🛒は紹介リンク（広告）です。'}</small></div><div class="llist">`).replace('</body>', () => LIST_FILTER_JS + '</body>');
  } else html = html.replace('<div class="llist">', `<p class="adnote" style="margin:0 0 8px">${en ? 'Tap a photo to watch a video right here. Amazon buttons are affiliate links.' : '写真を押すと、その場で動画が見られます。🛒は紹介リンク（広告）です。'}</p><div class="llist">`);
  return html.replace('</head>', () => LIST_CSS + (html.includes('/first-step.js"') ? '' : FS_JS) + '</head>');
}
const listMid = slug => `<div class="lmid"><b>多くて迷ったら、選んでもらうのも手です</b><a class="m1" href="${SITE}/?p=498">🔮 3分で、自分に合う趣味を見抜いてもらう</a><a class="m2" href="${SITE}/gacha.html?p=499${THEME_OF[slug] ? '&t=' + THEME_OF[slug] : ''}">🎰 ${THEME_OF[slug] ? 'このテーマだけの' : ''}趣味ガチャを回す</a></div>`;

function meter(v, max) {
  let s = '';
  for (let i = 0; i < max; i++) s += (i <= v ? '●' : '<i>●</i>');
  return `<span class="meter">${s}</span>`;
}

// ---------- 個別ページ ----------
function hobbyPage(h, i) {
  const id = i + 1;
  const url = `${SITE}/hobby/${id}.html`;
  const cores = Object.entries(h[3]).sort((a, b) => b[1] - a[1]).slice(0, 5).map(x => x[0]);
  const mt = mates(i);
  const vids = (VIDEOS[h[0]] && VIDEOS[h[0]].v) ? VIDEOS[h[0]].v.slice(0, 3) : [];
  const g = h[11] !== undefined ? h[11] : 2;
  const sp = h[12] !== undefined ? h[12] : 1;
  const cv = h[13] !== undefined ? h[13] : 2;
  const cl = h[14] !== undefined ? h[14] : 3;
  const desc = `${h[0]}とは——${h[5]} 「${cores.slice(0,3).join('・')}」に惹かれる人に向いています。始め方・道具・相性のいい趣味も紹介。`;

  const faqJson = `<script type="application/ld+json">${JSON.stringify({
    "@context":"https://schema.org","@type":"FAQPage","mainEntity":[
      {"@type":"Question","name":`${h[0]}はお金がかかりますか?`,"acceptedAnswer":{"@type":"Answer","text":COST_TXT[h[8]]}},
      {"@type":"Question","name":`${h[0]}は一人でもできますか?`,"acceptedAnswer":{"@type":"Answer","text":(h[9][1]>=1&&h[9][0]<=0)?"ひとりで完結する趣味なので、一人でも問題なく楽しめます。":"一人でも、誰かと一緒でも楽しめます。"}},
      {"@type":"Question","name":`${h[0]}は初心者でも始められますか?`,"acceptedAnswer":{"@type":"Answer","text":CURVE_TXT[(h[13]!==undefined?h[13]:2)]}}
    ]})}</script>`;
  const jsonld = `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org", "@type": "Article",
    "headline": `${h[0]}｜趣味図鑑`,
    "about": h[0],
    "description": h[5],
    "author": { "@type": "Person", "name": "導師真ショウ", "jobTitle": "国家資格キャリアコンサルタント" },
    "publisher": { "@type": "Organization", "name": "シュミネーター" },
    "inLanguage": "ja", "mainEntityOfPage": url
  })}</script>`;

  let s = head(`${h[0]}とは｜趣味図鑑｜シュミネーター`, desc, url, jsonld + faqJson + FS_JS + VID_CSS);
  s += `\n<p class="crumb"><a href="${SITE}/zukan.html">趣味図鑑</a> › ${esc(h[1])} › ${esc(h[2])}</p>`;
  s += `\n<a class="cta-top" href="${SITE}/?p=303">▶ あなたに眠る趣味を診断してもらう<small>質問に答えるだけ・3分・無料・全${HOBBIES.length}種から</small></a>` + GACHA_CTA;
  s += `\n<div class="card">`;
  s += `\n<p class="tagline">No.${id} ／ ${esc(h[1])}</p>`;
  s += `\n<h1>${esc(h[0])}</h1>`;
  s += `\n<div class="rule"></div>`;
  s += `\n<p class="desc">${esc(h[5])}</p>`;

  if (vids.length) s += `\n<h2><span class="stepn">1歩目</span>まずは動画を見てみる</h2>` + vidBox(vids, id, h[0], 'hobby-video');
  s += fsBar(id, h[0]);

  s += `\n<h2>こんな人に、眠っています</h2>\n<div class="chips">${cores.map(c => `<span class="chip">${esc(c)}タイプ</span>`).join('')}</div>`;

  const deep = h[15];
  if (deep && deep.length === 3) {
    s += `\n<h2 id="start">この趣味は、こう深くなっていきます</h2>\n<ol class="deep">`;
    deep.forEach((d, k) => { s += `<li><span class="dnum">${k + 1}</span><span class="dtxt">${esc(d)}</span></li>`; });
    s += `</ol>`;
  }

  {
    const steps = LINKS.partnerSteps(id);
    s += `\n<h2><span class="stepn">${vids.length ? 2 : 1}歩目</span>一度さわってみる</h2>\n<p class="exp">道具をそろえる前に、教室や体験・講座でためしてみるのも手です。</p><div class="exps" data-fsid="${id}" data-fsn="${esc(h[0])}">`
      + steps.map(st => `<a class="expbtn step" data-fs="h" href="${esc(st.url)}" target="_blank" rel="noopener nofollow sponsored" data-goatcounter-click="step-${st.key}" data-goatcounter-title="${esc(h[0])}">${esc(st.what)}<small>${esc(st.name)}・${esc(st.area)}</small></a>`).join('')
      + `<a class="expbtn${steps.length ? ' sub' : ''}" data-fs="h" href="https://www.google.com/search?q=${encodeURIComponent(h[0] + ' 体験 教室 初心者')}" target="_blank" rel="noopener nofollow" data-goatcounter-click="exp-search" data-goatcounter-title="${esc(h[0])}">「${esc(h[0])}」の体験・教室をさがす</a></div>`
      + (steps.length ? `<p class="adnote">※紹介リンク（広告）を含みます。紹介の有無によって、診断の結果や趣味の並び順が変わることはありません。</p>` : '');
  }

  const kitHtml = LINKS.kitCardHtml ? LINKS.kitCardHtml(id, h[0], h[6]) : '';
  const hasKit = !!(LINKS.STARTER_KITS && LINKS.STARTER_KITS[id]);
  if (kitHtml || (h[6] && h[6].length)) {
    s += `\n<h2><span class="stepn">${vids.length ? 3 : 2}歩目</span>最初の1つをそろえる</h2><div data-fsid="${id}" data-fsn="${esc(h[0])}">`;
    if (kitHtml) s += (hasKit ? `\n<p class="exp">何を買えばいいか迷ったら、まずはこの一式から。届いた日に始められます。</p>` : `\n<p class="exp">何から買えばいいか迷ったら、まずはこの1つから。</p>`) + kitHtml;
    if (LINKS.rakutenReady && LINKS.rakutenReady() && h[6] && h[6].length) s += rkStripHtml(h);
    if (!(h[6] && h[6].length)) s += `<p class="adnote">Amazonのアソシエイトとして、シュミネーターは適格販売により収入を得ています。</p>`;
    s = s.replace(/<a class="(kit(?:cart|sub[^"]*|book))"/g, '<a class="$1" data-fs="t"') + `</div>`;
  }
  if (h[6] && h[6].length) {
    s += (kitHtml ? `\n<p class="exp" style="margin-top:14px">${hasKit ? 'ひとつずつ選ぶなら' : 'そのほかに使うもの'}</p>` : '') + `\n<div class="tools">`;
    h[6].forEach(t => {
      if (SHOPS.length <= 1) {
        s += `<a class="tool" href="${amazon(t[0])}" target="_blank" rel="noopener nofollow sponsored" data-goatcounter-click="shop-amazon" data-goatcounter-title="${esc(h[0])}"><b>${esc(t[0])}</b><span>${esc(t[1])}</span></a>`;
      } else {
        s += `<div class="tool"><b>${esc(t[0])}</b><span>${esc(t[1])}</span><span class="shops">`
          + SHOPS.map(x => `<a class="shop shop-${x.id}" href="${esc(x.link(t[0]))}" target="_blank" rel="noopener nofollow sponsored" data-goatcounter-click="shop-${x.id}" data-goatcounter-title="${esc(h[0])}">${x.name}</a>`).join('')
          + `</span></div>`;
      }
    });
    s += `</div><p class="adnote">※道具のリンクには広告(アフィリエイトリンク)を含みます。Amazonのアソシエイトとして、シュミネーターは適格販売により収入を得ています。</p>`;
  }

  s += `\n<h2>この趣味のかたち</h2>\n<dl class="spec">`;
  s += `<dt>のこるもの</dt><dd>${GAIN[g]}</dd>`;
  s += `<dt>時間の単位</dt><dd>${SPAN[sp]}</dd>`;
  s += `<dt>上達の道のり</dt><dd>${CURVE[cv]}</dd>`;
  s += `<dt>文化の色</dt><dd>${CULT[cl]}</dd>`;
  s += `<dt>外でやる度</dt><dd>${meter(h[7], 5)} ${OUT[h[7]]}</dd>`;
  s += `<dt>はじめる費用</dt><dd>${meter(h[8], 5)} ${COST[h[8]]}</dd>`;
  s += `<dt>めずらしさ</dt><dd>${meter(4 - (h[10] !== undefined ? h[10] : 2), 5)} ${RARE[h[10] !== undefined ? h[10] : 2]}</dd>`;
  s += `</dl>`;

  if (mt.length) {
    s += `\n<h2>相性のいい趣味</h2>\n<div class="mates">`;
    mt.forEach(j => { s += `<a class="mate" href="${SITE}/hobby/${j + 1}.html">${esc(HOBBIES[j][0])}</a>`; });
    s += `</div>`;
  }
  /* この趣味の「好きな人へのおすすめ」ページがあれば案内する */
  if (typeof REC_SET !== 'undefined' && REC_SET.has(i)) {
    s += `\n<p style="margin-top:14px"><a href="${SITE}/next/${i + 1}.html?p=356">▶ ${esc(h[0])}が好きな人におすすめの趣味を見る</a><br><span style="font-size:12.5px;color:#7d726a">${esc(h[0])}の「何が」好きかで分けて紹介しています</span></p>`;
  }
  if (typeof BORED_SET !== 'undefined' && BORED_SET.has(i)) {
    s += `\n<p style="margin-top:10px"><a href="${SITE}/bored/${i + 1}.html?p=357">▶ ${esc(h[0])}に飽きてきた人へ</a><br><span style="font-size:12.5px;color:#7d726a">やめる前に試せる、深める道と隣に移る道</span></p>`;
  }

  // ===== ページ固有の解説文(データから生成) =====
  const c1 = cores[0], c2 = cores[1] || cores[0];
  const solo = h[9][1];   // 単独志向
  const soc  = h[9][0];   // 対人
  let intro = `${h[0]}は、${CORE_TXT[c1] || 'その趣味ならではの手応え'}を求める人に向いている趣味です。`;
  if (c2 !== c1) intro += `あわせて${CORE_TXT[c2] || ''}も味わえるので、そのあたりに心が動く人ほど相性が良さそうです。`;
  const style = (solo >= 1 && soc <= 0) ? 'ひとりの時間に向いていて、自分のペースで進められます。'
              : (soc >= 1) ? '人と一緒に楽しむ場面が多く、仲間ができやすい趣味でもあります。'
              : 'ひとりでも、誰かと一緒でも成立します。';
  const body = [
    intro,
    style,
    CURVE_TXT[cv],
    COST_TXT[h[8]],
    SPAN_TXT[sp],
    OUT_TXT[h[7]],
    GAIN_TXT[g],
    CULT_TXT[cl]
  ].filter(Boolean).join('');

  s += `\n<h2>${esc(h[0])}はどんな趣味か</h2>\n<p class="desc" style="margin-bottom:6px">${esc(body)}</p>`;

  // ===== 似た趣味との違い =====
  if (mt.length) {
    const m0 = HOBBIES[mt[0]];
    const diff = (m0[8] !== h[8])
      ? `${esc(m0[0])}は${COST_TXT[m0[8]].replace('。','')}という点が違います。`
      : (m0[13] !== cv)
        ? `${esc(m0[0])}は${CURVE_TXT[m0[13]].replace('。','')}という違いがあります。`
        : `${esc(m0[0])}は${esc(m0[1])}の分野なので、雰囲気が少し変わります。`;
    s += `\n<p class="desc" style="font-size:14px">${esc(h[0])}に惹かれる人は、<a href="${SITE}/hobby/${mt[0]+1}.html">${esc(m0[0])}</a>も候補になりやすい趣味です。ただし${diff}</p>`;
  }

  // ===== よくある質問(ページ固有) =====
  const q1a = COST_TXT[h[8]] + (h[6] && h[6].length ? `まずは「${esc(h[6][0][0])}」から揃えるのが一般的です。` : '');
  const q2a = (solo >= 1 && soc <= 0) ? `ひとりで完結する趣味なので、一人でも問題なく楽しめます。むしろ一人の時間に向いています。`
            : (soc >= 1) ? `人と関わる場面が多い趣味ですが、一人で始めてから輪に入っていく人も少なくありません。`
            : `一人でも、誰かと一緒でも楽しめます。`;
  const q3a = CURVE_TXT[cv] + SPAN_TXT[sp];
  s += `\n<h2>よくある質問</h2>\n<dl class="qa">
<dt>${esc(h[0])}はお金がかかりますか?</dt><dd>${esc(q1a)}</dd>
<dt>${esc(h[0])}は一人でもできますか?</dt><dd>${esc(q2a)}</dd>
<dt>${esc(h[0])}は初心者でも始められますか?</dt><dd>${esc(q3a)}</dd>
</dl>`;

  s += `\n<a class="cta" href="${SITE}/">あなたに眠る趣味を診断する<small>質問に答えるだけ・3分・全${HOBBIES.length}種から神様が見抜きます</small></a>`;
  s += `\n</div>`;

  const prev = i > 0 ? HOBBIES[i - 1][0] : null;
  const next = i < HOBBIES.length - 1 ? HOBBIES[i + 1][0] : null;
  s += `\n<div class="nav">`;
  s += prev ? `<a href="${SITE}/hobby/${i}.html">← ${esc(prev)}</a>` : `<a href="${SITE}/zukan.html">← 図鑑へ</a>`;
  s += next ? `<a class="next" href="${SITE}/hobby/${i + 2}.html">${esc(next)} →</a>` : `<a class="next" href="${SITE}/zukan.html">図鑑へ →</a>`;
  s += `</div>`;
  s += `\n<footer><a href="${SITE}/zukan.html">趣味図鑑トップ</a> ・ <a href="${SITE}/about.html">シュミネーターとは</a> ・ <a href="${SITE}/hobby-finder.html">趣味の見つけ方</a><br>監修:導師真ショウ(国家資格キャリアコンサルタント)<br><a href="${SITE}/">シュミネーター</a>は、全${HOBBIES.length}種からあなたに眠る趣味を見抜く無料の診断ゲームです。</footer>`;
  s += `\n</div><a class="fab" href="${SITE}/?p=304">🔮 趣味を診断する</a></body></html>`;
  return s;
}

// ---------- 図鑑一覧 ----------
function zukanPage() {
  const url = `${SITE}/zukan.html`;
  const byGenre = {};
  HOBBIES.forEach((h, i) => { (byGenre[h[1]] = byGenre[h[1]] || []).push([h[0], i + 1]); });
  let s = head(`趣味図鑑 全${HOBBIES.length}種｜シュミネーター`,
    `世の中の趣味を${HOBBIES.length}種、20ジャンルに分類した図鑑。それぞれの始め方・道具・相性のいい趣味がわかります。`,
    url);
  s += `\n<p class="crumb">全${HOBBIES.length}種・20ジャンルの趣味図鑑</p>`;
  s += `\n<h1 style="text-align:center;color:#453058;font-size:20px;margin:6px 0 12px">趣味図鑑｜全${HOBBIES.length}種の一覧</h1>`;
  s += `\n<div class="card" style="margin-bottom:16px">`
    + `<h2 style="margin-top:4px">どんなふうに楽しみたいか</h2><div class="picks">`
    + [["indoor-list","室内でできる"],["outdoor-list","外でやる"],["solo-list","一人で"],["social-list","仲間と"],
       ["collect-list","集める"],["create-list","作る"],["grow-list","育てる"],["quiet-list","静かに"],
       ["short-time-list","すきま時間"],["cheap-list","お金をかけない"],["nomoney-hobbies","道具がいらない"],
       ["allyear-hobbies","一年中できる"]]
      .map(x=>`<a href="${SITE}/${x[0]}.html">${x[1]}</a>`).join("")
    + `</div>`
    + `<h2>いつやるか・誰とやるか</h2><div class="picks">`
    + [["night-hobbies","夜に"],["rainy-hobbies","雨の日に"],["weekend-hobbies","休日に"],
       ["couple-hobbies","夫婦・カップルで"],["family-hobbies","子どもと"],["friends-hobbies","友達をつくる"]]
      .map(x=>`<a href="${SITE}/${x[0]}.html">${x[1]}</a>`).join("")
    + `</div>`
    + `<h2>いま何を求めているか</h2><div class="picks">`
    + [["stress-hobbies","ストレス発散"],["brain-hobbies","頭を使いたい"],["achievement-hobbies","達成感がほしい"],
       ["expression-hobbies","表現したい"],["health-hobbies","健康になりたい"],["skill-hobbies","スキルにしたい"],
       ["contribute-hobbies","人の役に立ちたい"],["unique-hobbies","珍しいものを"]]
      .map(x=>`<a href="${SITE}/${x[0]}.html">${x[1]}</a>`).join("")
    + `</div>`
    + `<h2>いまの時代に</h2><div class="picks">`
    + [["digital-detox-hobbies","デジタルデトックス"],["ai-era-hobbies","AI時代に"],
       ["remote-work-hobbies","在宅ワークの人へ"],["mindfulness-hobbies","マインドフルネス"],
       ["analog-hobbies","アナログなもの"]]
      .map(x=>`<a href="${SITE}/${x[0]}.html">${x[1]}</a>`).join("")
    + `</div>`
    + `<h2>始めやすさから</h2><div class="picks">`
    + [["beginner-hobbies","初心者向け"],["easy-hobbies","すぐ始められる"],["midlife-hobbies","30代・40代から"],
       ["senior-hobbies","定年後に"],["lifelong-hobbies","一生続けられる"],["japanese-hobbies","和のもの"]]
      .map(x=>`<a href="${SITE}/${x[0]}.html">${x[1]}</a>`).join("")
    + `</div>`
    + `<h2>条件をならべて探す</h2><div class="picks">`
    + `<a href="${SITE}/sagasu.html?p=385">こんな趣味ない？</a>`
    + `<a href="${SITE}/random.html?p=386">ランダムに1つ引く</a>`
    + `</div>`
    + `<h2>季節・流行から</h2><div class="picks">`
    + [["spring-hobbies","春に始める"],["summer-hobbies","夏にやりたい"],
       ["autumn-hobbies","秋に始める"],["winter-hobbies","冬にやりたい"],["trend-hobbies","いま流行っている"],["shinnen-hobbies",NY+"年に始めたい"]]
      .map(x=>`<a href="${SITE}/${x[0]}.html">${x[1]}</a>`).join("")
    + `</div></div>`;
  s += `\n<a class="cta-top" href="${SITE}/?p=305">▶ あなたに眠る趣味を診断してもらう<small>どれが自分に合うか、神様に見抜いてもらえます(無料・3分)</small></a>` + GACHA_CTA;
  s += `\n<div class="tools-bar"><input id="q" type="search" placeholder="趣味名で検索（例：苔、ボード、和）" aria-label="趣味名で検索">
<select class="gsel" id="gsel"><option value="">すべてのジャンル</option>${Object.keys(byGenre).map(g => `<option>${esc(g)}</option>`).join('')}</select></div>`;
  s += `\n<p class="count" id="cnt"></p>`;
  Object.entries(byGenre).forEach(([g, arr]) => {
    const gp = LIST_PAGES.find(p => p.genre === g);
    s += `\n<section data-genre="${esc(g)}"><h3 class="genre">${esc(g)}<span style="color:#b7a6d6;font-size:13px;font-weight:400"> ${arr.length}種</span>`
      + (gp ? `<a href="${SITE}/${gp.slug}.html" style="float:right;font-size:12.5px;color:var(--sakura);font-weight:400">解説を読む →</a>` : "")
      + `</h3><div class="list">`;
    arr.forEach(([n, id]) => { s += `<a class="item" href="${SITE}/hobby/${id}.html">${esc(n)}</a>`; });
    s += `</div>`;
    // ジャンルの代表3件はサムネイル付きで見せる(眺めて楽しいページにするため)
    const picks = arr.slice(0, 3).map(([n, id]) => ({ n, id, h: HOBBIES[id - 1] }))
      .filter(x => VIDEOS[x.n] && VIDEOS[x.n].v && VIDEOS[x.n].v[0]);
    if (picks.length) {
      s += `<div class="zpicks">`;
      picks.forEach(x => {
        s += `<a class="zpick" href="${SITE}/hobby/${x.id}.html">`
          + `<img loading="lazy" src="https://i.ytimg.com/vi/${esc(VIDEOS[x.n].v[0].id)}/mqdefault.jpg" alt="${esc(x.n)}">`
          + `<span class="zpn">${esc(x.n)}</span>`
          + `<span class="zpd">${esc(x.h[5].slice(0, 34))}…</span>`
          + `</a>`;
      });
      s += `</div>`;
    }
    s += `</section>`;
  });
  s += `\n<a class="cta" href="${SITE}/">この中から、あなたの趣味を見抜いてもらう<small>質問に答えるだけ・3分・無料</small></a>`;
  s += `\n<footer><a href="${SITE}/about.html">シュミネーターとは</a> ・ <a href="${SITE}/hobby-finder.html">趣味の見つけ方</a> ・ <a href="${SITE}/solo-hobbies.html">一人でできる趣味</a> ・ <a href="${SITE}/indoor-hobbies.html">インドアの趣味</a><br>監修:導師真ショウ(国家資格キャリアコンサルタント)</footer>`;
  s += `
<script>
(function(){
  var q=document.getElementById('q'), gs=document.getElementById('gsel'), cnt=document.getElementById('cnt');
  var secs=[].slice.call(document.querySelectorAll('section[data-genre]'));
  function run(){
    var t=(q.value||'').trim(), g=gs.value, total=0;
    secs.forEach(function(sec){
      var hit=0;
      [].slice.call(sec.querySelectorAll('.item')).forEach(function(a){
        var ok=(!t||a.textContent.indexOf(t)>=0)&&(!g||sec.dataset.genre===g);
        a.style.display=ok?'':'none'; if(ok)hit++;
      });
      sec.style.display=hit?'':'none'; total+=hit;
    });
    cnt.textContent=(t||g)?total+'種が見つかりました':'';
  }
  q.addEventListener('input',run); gs.addEventListener('change',run);
})();
</script>`;
  s += `\n</div><a class="fab" href="${SITE}/?p=306">🔮 趣味を診断する</a></body></html>`;
  return s;
}

// ---------- ランダム趣味ジェネレーター ----------
function randomPage() {
  const url = `${SITE}/random.html`;
  // ページに埋め込む最小限のデータ（名前/ID/ジャンル/費用/屋外/時間/習得/文化）
  const data = HOBBIES.map((h, i) => [
    h[0], i + 1, h[1],
    h[8], h[7],
    (h[12] !== undefined ? h[12] : 1),
    (h[13] !== undefined ? h[13] : 2),
    (h[14] !== undefined ? h[14] : 3),
    h[5],                                                   // 説明文
    Object.entries(h[3]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]), // 魅力の核 上位3
    h[2],                                                   // 細領域
    (h[11] !== undefined ? h[11] : 2),                      // 成果のかたち
    (h[15] || null)                                         // 深まり3段階
  ]);
  const genres = [...new Set(HOBBIES.map(h => h[1]))];

  const jsonld = `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org", "@type": "WebApplication",
    "name": "ランダム趣味ジェネレーター",
    "applicationCategory": "EntertainmentApplication",
    "operatingSystem": "Web",
    "description": `全${HOBBIES.length}種の趣味からランダムに1つ選ぶ無料ツール。条件を絞って生成でき、暇つぶし・配信のネタ決め・創作のお題出しに使えます。`,
    "offers": { "@type": "Offer", "price": "0", "priceCurrency": "JPY" },
    "inLanguage": "ja", "url": url
  })}</script>`;

  const faqld = `<script type="application/ld+json">${JSON.stringify({
    "@context":"https://schema.org","@type":"FAQPage","mainEntity":[
      {"@type":"Question","name":"趣味をランダムに決めるメリットは?","acceptedAnswer":{"@type":"Answer","text":"選択肢が多すぎると人はかえって選べなくなります。ランダムに決めてしまうと、迷う時間がなくなり、自分では選ばなかったものに出会えます。合わなければやめていいので、気軽に試せます。"}},
      {"@type":"Question","name":"やることがなくて暇なとき、何をすればいいですか?","acceptedAnswer":{"@type":"Answer","text":"何をするか決められないときは、条件だけ決めて残りを運に任せるのが有効です。予算0円・室内・すきま時間といった条件で絞り、出てきたものをその日は試してみる、という決め方ができます。"}},
      {"@type":"Question","name":"お金をかけずにできる趣味はありますか?","acceptedAnswer":{"@type":"Answer","text":"あります。予算を「ほぼ0円から」に設定すると、道具をほとんど必要としない趣味だけが表示されます。散歩系・観察系・言葉遊び系などが該当します。"}},
      {"@type":"Question","name":"配信や動画で使ってもいいですか?","acceptedAnswer":{"@type":"Answer","text":"自由にお使いいただけます。許可や連絡は不要です。出た趣味について話す、実際にやってみる、といった企画にそのまま使えます。"}}
    ]})}</script>`;
  let s2 = head(
    `ランダム趣味ジェネレーター｜全${HOBBIES.length}種から新しい趣味を1つ選ぶ【趣味診断つき】`,
    `新しい趣味を探している人へ。全${HOBBIES.length}種の趣味からランダムに1つ提案します。予算・室内屋外・かかる時間・上達の道のりで絞り込み可能。それぞれの趣味の始め方と「どう深くなっていくか」も掲載。自分に合うものを知りたい方には趣味診断（無料・3分）もあります。`,
    url, jsonld + faqld);

  s2 += `\n<p class="crumb">新しい趣味を探すための、ランダム提案ツール・登録不要・無料</p>`;
  s2 += `
<div class="gen">
  <h1 class="genh1">ランダム趣味ジェネレーター</h1>
  <p class="gensub">全${HOBBIES.length}種から、新しい趣味をひとつ選びます</p>
  <div id="slot" class="slot"><span class="slot-idle">ボタンを押してください</span></div>
  <button id="spin" class="spin">🎲 趣味を引く</button>
  <div class="opt">
    <select id="g" class="gsel2"><option value="">ジャンル：すべて</option>${genres.map(g => `<option>${esc(g)}</option>`).join('')}</select>
    <select id="c" class="gsel2"><option value="">予算：こだわらない</option><option value="0">ほぼ0円から</option><option value="1">数千円まで</option><option value="2">1万円くらいまで</option></select>
    <select id="o" class="gsel2"><option value="">場所：こだわらない</option><option value="in">室内でできる</option><option value="out">外でやる</option></select>
    <select id="t" class="gsel2"><option value="">時間：こだわらない</option><option value="0">すきま時間</option><option value="1">1〜2時間</option><option value="2">半日つかう</option><option value="4">何年も育てる</option></select>
    <select id="v" class="gsel2"><option value="">難度：こだわらない</option><option value="easy">初日から楽しめる</option><option value="deep">じっくり極める</option></select>
    <select id="n" class="gsel2"><option value="1">1つ引く</option><option value="3">3つ引く</option><option value="5">5つ引く</option></select>
  </div>
  <p id="hit" class="hit"></p>
  <div id="out" class="out"></div>
  <div id="acts" class="acts" style="display:none">
    <button id="copy" class="mini">結果をコピー</button>
    <a id="xsh" class="mini" href="#" target="_blank" rel="noopener">Xでシェア</a>
  </div>
</div>

<div class="card" style="margin-top:22px">
<h2>新しい趣味は、自分では選べない</h2>
<p style="font-size:14.5px">
趣味を探そうとしたとき、頭に浮かぶ選択肢はせいぜい20〜30個ではないでしょうか。そのどれもピンとこないと、人は「自分に合う趣味はない」と結論してしまいます。<br><br>
でも世の中には、${HOBBIES.length}種を超える趣味があります。<b>知らないものは、そもそも検討されていない</b>だけなのかもしれません。<br><br>
このツールは、その<b>「知らない」を埋めるため</b>のものです。自分では絶対に選ばなかったものが出てくるので、選択肢が一気に広がります。<br><br>
出てきた趣味には、<b>始め方・必要な道具・費用</b>に加えて、<b>「その趣味がどう深くなっていくか」</b>も書いてあります。合わなければ、また引けばいい。試す回数を増やすための道具だと思ってください。
</p>
<h2>こんな使い方ができます</h2>
<p style="font-size:14.5px">
<b>新しい趣味を探しているとき。</b>条件を絞って引けば、自分の生活に無理なく入るものだけが出てきます。ピンときたものを、その場で調べはじめられます。<br><br>
<b>何をするか決まらない休日に。</b>選択肢が多すぎると人は選べなくなります。運に任せてしまうと、案外すんなり動き出せることがあります。<br><br>
<b>配信や動画のネタ決めに。</b>「出た趣味について語る」「出た趣味を実際にやってみる」がそのまま企画になります。配信・動画でのご利用は自由です（許可・連絡は不要）。<br><br>
<b>創作のお題出しに。</b>キャラクターの趣味を決める、物語の設定を転がす。実在する${HOBBIES.length}種から出るので、リアリティのある設定になります。
</p>
<h2>使い方</h2>
<p style="font-size:14.5px">ボタンを押すだけです。条件を絞りたいときは、ジャンル・予算・場所・時間・難度から選んでください。出てきた趣味の名前をタップすると、その趣味の図鑑ページ（道具・費用・始め方の動画・相性のいい趣味）が開きます。</p>
<h2>よくある質問</h2>
<dl class="faq2">
<dt>趣味をランダムに決めて、意味があるの?</dt>
<dd>自分で選ぶと、どうしても知っているものの中から選んでしまいます。ランダムなら、自分では絶対に選ばなかったものに当たります。合わなければやめていいので、試す回数を増やせるのが利点です。</dd>
<dt>お金をかけずにできる趣味を探したい</dt>
<dd>予算を「ほぼ0円から」にして引いてみてください。道具をほとんど必要としない趣味だけが出てきます。散歩系・観察系・言葉遊び系などが該当します。</dd>
<dt>家の中でできるものだけ出したい</dt>
<dd>場所を「室内でできる」にしてください。天気や季節に関係なく、家の中で完結する趣味だけに絞られます。</dd>
<dt>すぐ楽しめるものがいい／じっくり極めたい</dt>
<dd>難度から選べます。「初日から楽しめる」は始めたその日から面白いもの、「じっくり極める」は上達に時間がかかるぶん長く付き合えるものが出ます。</dd>
<dt>配信や動画で使ってもいい?</dt>
<dd>自由にお使いください。許可も連絡も不要です。出た趣味について話す、実際にやってみる、リスナーさんと一緒に引く——そのまま企画にしていただけます。</dd>
<dt>もっとちゃんと自分に合うものを知りたい</dt>
<dd>質問に答えていく<a href="${SITE}/?p=315">趣味診断</a>のほうが向いています。3分ほどで、${HOBBIES.length}種の中からあなたに合う一つを見抜きます。全部を眺めたい方は<a href="${SITE}/zukan.html">趣味図鑑</a>へどうぞ。</dd>
</dl>
</div>

<a class="cta" href="${SITE}/?p=311">▶ ランダムじゃなく、自分に合う趣味を知りたい方はこちら<small>質問に答えるだけ・3分・神様が${HOBBIES.length}種から見抜きます</small></a>
<p style="text-align:center;margin:8px 0 0"><a href="${SITE}/zukan.html" style="color:var(--sakura);font-size:14px">▶ ${HOBBIES.length}種すべてを眺める（趣味図鑑）</a></p>
<footer>このツールは趣味診断ゲーム「<a href="${SITE}/">シュミネーター</a>」が提供しています。<br>監修:導師真ショウ(国家資格キャリアコンサルタント)</footer>`;

  s2 += `
<script>
var DATA=${JSON.stringify(data)};
(function(){
  var slot=document.getElementById('slot'),out=document.getElementById('out'),hit=document.getElementById('hit'),
      acts=document.getElementById('acts'),btn=document.getElementById('spin'),
      g=document.getElementById('g'),c=document.getElementById('c'),o=document.getElementById('o'),
      t=document.getElementById('t'),v=document.getElementById('v'),n=document.getElementById('n');
  var last=[];
  function pool(){
    return DATA.filter(function(d){
      if(g.value && d[2]!==g.value) return false;
      if(c.value!=='' && d[3]>parseInt(c.value,10)) return false;
      if(o.value==='in' && d[4]>1) return false;
      if(o.value==='out' && d[4]<3) return false;
      if(t.value!=='' && d[5]!==parseInt(t.value,10)) return false;
      if(v.value==='easy' && d[6]>1) return false;
      if(v.value==='deep' && d[6]<3) return false;
      return true;
    });
  }
  function refresh(){
    var p=pool();
    hit.textContent = p.length ? ('この条件で '+p.length+' 種') : '条件が厳しすぎるようです。どれかを「こだわらない」に戻してみてください';
    btn.disabled=p.length===0;
  }
  [g,c,o,t,v].forEach(function(e){e.addEventListener('change',refresh);});
  refresh();

  var GAIN=['体験が残る','からだが変わる','技が身につく','記録が集まる','かたちに残る'];
  var SPAN=['すきま時間','1〜2時間','半日〜1日','数日がかり','何年もかけて'];
  var CURVE=['初日から楽しい','わりとすぐ楽しい','ほどよく練習','じっくり練習','極めるほど深い'];
  var COST=['ほぼ0円から','数千円から','1万円前後から','数万円から','しっかり投資'];
  var PLACE=['室内でできる','ほぼ室内','室内でも外でも','外が主役','がっつり屋外'];
  function card(d){
    var chips = d[9].map(function(c){return '<i class="rchip">'+c+'</i>';}).join('');
    var spec = [
      ['予算', COST[d[3]]],
      ['場所', PLACE[d[4]]],
      ['時間', SPAN[d[5]]],
      ['上達', CURVE[d[6]]],
      ['のこるもの', GAIN[d[11]]]
    ].map(function(x){return '<div class="rspec"><span class="rk">'+x[0]+'</span><span class="rv">'+x[1]+'</span></div>';}).join('');
    return '<div class="rcard">'
      + '<p class="rcat">'+d[2]+' ／ '+d[10]+'</p>'
      + '<h3 class="rname">'+d[0]+'</h3>'
      + '<div class="rchips">'+chips+'</div>'
      + '<p class="rdesc">'+d[8]+'</p>'
      + '<div class="rspecs">'+spec+'</div>'
      + (d[12] ? '<div class="rdeep"><p class="rdt">この趣味は、こう深くなっていきます</p><ol>'+d[12].map(function(t){return '<li>'+t+'</li>';}).join('')+'</ol></div>' : '')
      + '<a class="rmore" href="${SITE}/hobby/'+d[1]+'.html?p=312">道具・動画・始め方を見る →</a>'
      + '</div>';
  }
  btn.addEventListener('click',function(){
    var p=pool(); if(!p.length) return;
    var cnt=parseInt(n.value,10), i=0, spins=14;
    acts.style.display='none'; out.innerHTML='';
    slot.classList.add('spinning');
    var iv=setInterval(function(){
      slot.innerHTML='<span class="slot-run">'+p[Math.floor(Math.random()*p.length)][0]+'</span>';
      if(++i>=spins){
        clearInterval(iv);
        slot.classList.remove('spinning');
        var picked=[],copy=p.slice();
        for(var k=0;k<cnt&&copy.length;k++){ picked.push(copy.splice(Math.floor(Math.random()*copy.length),1)[0]); }
        last=picked;
        slot.innerHTML='<span class="slot-hit">'+picked[0][0]+'</span>';
        out.innerHTML=picked.map(card).join('');
        acts.style.display='flex';
        var txt=picked.length>1
          ? 'ランダムに引いた趣味は【'+picked.map(function(x){return x[0];}).join('】【')+'】でした。'
          : 'ランダムに引いた趣味は【'+picked[0][0]+'】でした。';
        document.getElementById('xsh').href='https://twitter.com/intent/tweet?text='+encodeURIComponent(txt+'\\n#シュミネーター #ランダム趣味\\n${SITE}/random.html?p=313');
        if(window.goatcounter&&window.goatcounter.count){try{window.goatcounter.count({path:'random-spin',event:true});}catch(e){}}
      }
    },55);
  });
  document.getElementById('copy').addEventListener('click',function(){
    var txt=last.map(function(x){return x[0];}).join('、');
    if(navigator.clipboard){navigator.clipboard.writeText(txt);}
    this.textContent='コピーしました'; var b=this;
    setTimeout(function(){b.textContent='結果をコピー';},1400);
  });
})();
</script>`;
  s2 += `\n</div><a class="fab" href="${SITE}/?p=314">🔮 趣味を診断する</a></body></html>`;
  return s2;
}

// ---------- 「シュミネーターとは」ページ(AI・検索から参照される想定) ----------
function aboutPage() {
  const url = `${SITE}/about.html`;
  const N = HOBBIES.length;
  const genres = [...new Set(HOBBIES.map(h => h[1]))];

  const faq = [
    ["シュミネーターとは何ですか?",
     `シュミネーターは、質問に答えるだけで自分に合う趣味が分かる無料の趣味診断ツールです。全${N}種類の趣味データベースから、回答内容にもとづいて最も適した趣味を1つ提案します。国家資格キャリアコンサルタントの導師真ショウが制作・監修しています。登録不要・完全無料で、ブラウザからすぐに利用できます。`],
    ["料金はかかりますか?",
     "完全無料です。会員登録もアカウント作成も不要で、ブラウザでページを開けばすぐに診断を始められます。アプリのインストールも必要ありません。"],
    ["診断にはどれくらい時間がかかりますか?",
     "およそ3分です。質問数は回答内容によって変わりますが、通常20〜30問程度で結果が出ます。「はい」「いいえ」「どちらでもない」から選ぶだけなので、記述式の入力は一切ありません。"],
    ["何種類の趣味から診断されますか?",
     `全${N}種類です。${genres.length}のジャンル（${genres.slice(0, 6).join("、")}など）に分類されており、一般的な趣味から、日本ではあまり知られていない珍しい趣味まで収録しています。`],
    ["診断結果では何が分かりますか?",
     "提案された趣味について、その魅力の核（どんな喜びが得られるか）、必要な道具と費用の目安、始め方を紹介する動画、相性のいい他の趣味、そして「その趣味がどう深くなっていくか」の3段階が分かります。実際に始めるための体験・教室の探し方も案内しています。"],
    ["趣味図鑑とは何ですか?",
     `全${N}種類の趣味をすべて掲載した一覧ページです。ジャンル別に整理されており、趣味名で検索することもできます。診断を受けなくても、ここから自分で探すことができます。それぞれの趣味に個別ページがあり、道具・費用・動画・相性のいい趣味・深まり方を掲載しています。`],
    ["ランダム趣味ジェネレーターとは何ですか?",
     `ボタンを押すと全${N}種類の中から1つをランダムに提案するツールです。予算・室内か屋外か・かかる時間・上達の道のりといった条件で絞り込むこともできます。自分では思いつかない趣味に出会うための機能です。`],
    ["どんな人が作っていますか?",
     "国家資格キャリアコンサルタントの導師真ショウが制作・監修しています。キャリア相談や不登校支援の現場で「趣味がない」という相談を数多く受けてきた経験から、選択肢を知らないことが最大の壁だと考え、このツールを作りました。"],
    ["配信や動画で使ってもいいですか?",
     "自由にご利用いただけます。ゲーム配信・動画投稿・切り抜き・SNSへの結果投稿など、許可や連絡は一切不要です。収益化も制限していません。"],
    ["スマートフォンでも使えますか?",
     "使えます。スマートフォン、タブレット、パソコンのいずれのブラウザでも動作します。アプリのインストールは不要です。"],
    ["個人情報は必要ですか?",
     "不要です。メールアドレスや氏名などの入力は一切求めません。診断結果はブラウザ内で処理されます。"],
    ["「趣味がない」と感じている人にも役立ちますか?",
     "そのために作られたツールです。趣味がないと感じる原因の多くは、選択肢を知らないことにあります。人が思いつく趣味はせいぜい20〜30個程度ですが、実際には1000種類以上が存在します。診断はその「知らない」を埋めることを目的としています。"]
  ];

  const faqld = `<script type="application/ld+json">${JSON.stringify({
    "@context":"https://schema.org","@type":"FAQPage",
    "mainEntity": faq.map(q => ({"@type":"Question","name":q[0],"acceptedAnswer":{"@type":"Answer","text":q[1]}}))
  })}</script>`;

  const appld = `<script type="application/ld+json">${JSON.stringify({
    "@context":"https://schema.org","@type":"WebApplication",
    "name":"シュミネーター",
    "alternateName":["趣味診断シュミネーター","shuminator"],
    "url": SITE + "/",
    "applicationCategory":"EntertainmentApplication",
    "operatingSystem":"Web browser",
    "browserRequirements":"JavaScript対応のブラウザ",
    "inLanguage":"ja",
    "isAccessibleForFree": true,
    "offers":{"@type":"Offer","price":"0","priceCurrency":"JPY"},
    "description":`質問に答えるだけで、全${N}種類の趣味から自分に合うものを1つ提案する無料の趣味診断ツール。登録不要・約3分。国家資格キャリアコンサルタント監修。`,
    "creator":{"@type":"Person","name":"導師真ショウ","jobTitle":"国家資格キャリアコンサルタント",
      "sameAs":["https://www.youtube.com/@doushimasho","https://x.com/doushima_sho"]},
    "featureList":[`全${N}種類の趣味データベース`,"約3分の診断","趣味図鑑（全種の詳細ページ）","ランダム趣味ジェネレーター","今日の趣味みくじ","登録不要・完全無料","配信・動画での利用自由"]
  })}</script>`;

  let s = head(
    `シュミネーターとは｜全${N}種から診断する無料の趣味診断ツール`,
    `シュミネーターは、質問に答えるだけで自分に合う趣味が分かる無料の趣味診断ツールです。全${N}種類から約3分で診断。登録不要。国家資格キャリアコンサルタント監修。趣味図鑑・ランダム提案機能もあります。`,
    url, appld + faqld);

  s += `\n<p class="crumb">シュミネーターについて</p>`;
  s += `\n<a class="cta-top" href="${SITE}/?p=340">▶ さっそく診断してみる<small>質問に答えるだけ・約3分・登録不要・無料</small></a>` + GACHA_CTA;
  s += `\n<div class="card">`;
  s += `\n<h1>シュミネーターとは</h1>`;
  s += `\n<div class="rule"></div>`;
  s += `\n<p class="desc"><b>シュミネーター</b>は、質問に答えるだけで自分に合う趣味が分かる<b>無料の趣味診断ツール</b>です。全<b>${N}種類</b>の趣味データベースから、あなたに最も合う一つを提案します。</p>`;

  s += `\n<h2>基本情報</h2>\n<dl class="spec">`;
  [["名称","シュミネーター（Shuminator）"],
   ["種別","趣味診断ツール／Webアプリケーション"],
   ["料金","完全無料（会員登録・アカウント作成不要）"],
   ["収録数",`全${N}種類（${genres.length}ジャンル）`],
   ["所要時間","約3分（通常20〜30問）"],
   ["対応環境","スマートフォン・タブレット・PCのブラウザ"],
   ["制作・監修","導師真ショウ（国家資格キャリアコンサルタント）"],
   ["配信・動画利用","自由（許可・連絡不要）"]
  ].forEach(x => { s += `<dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd>`; });
  s += `</dl>`;

  s += `\n<h2>3つの使い方</h2>`;
  s += `\n<div class="tools"><h3>1. 趣味診断</h3><p style="font-size:14.5px;margin:0">質問に「はい」「いいえ」「どちらでもない」で答えていくと、神様「どうしましょう」があなたに眠る趣味を1つ見抜きます。結果では、その趣味の魅力・道具・費用・始め方の動画・相性のいい趣味・どう深くなっていくかが分かります。<br><a href="${SITE}/?p=341">▶ 診断する</a></p></div>`;
  s += `\n<div class="tools"><h3>2. 趣味図鑑</h3><p style="font-size:14.5px;margin:0">全${N}種類をジャンル別に一覧できます。趣味名での検索も可能です。診断を受けずに、自分で眺めて探したい人向けです。<br><a href="${SITE}/zukan.html">▶ 趣味図鑑を見る</a></p></div>`;
  s += `\n<div class="tools"><h3>3. ランダム趣味ジェネレーター</h3><p style="font-size:14.5px;margin:0">ボタンひとつで1つ提案します。予算・場所・時間・難度で絞り込めます。自分では思いつかないものに出会うための機能です。<br><a href="${SITE}/random.html">▶ ランダムに引く</a></p></div>`;

  s += `\n<h2>なぜ作られたのか</h2>`;
  s += `\n<p style="font-size:14.5px">制作者はキャリアコンサルタントとして、相談の場で「趣味がないんです」という言葉を数多く聞いてきました。<br><br>そこで気づいたのは、<b>趣味がないのではなく、選択肢を知らないだけ</b>ではないかということです。人が趣味を探そうとするとき、頭に浮かぶ選択肢はせいぜい20〜30個。そのどれもピンとこないと「自分に合う趣味はない」と結論してしまいます。<br><br>実際には${N}種類以上の趣味が存在し、それぞれに愛好者がいて、始め方の情報もあります。<b>知らないものは、検討すらされていない</b>——この状態を変えるために、シュミネーターは作られました。</p>`;

  s += `\n<h2>収録している趣味の特徴</h2>`;
  s += `\n<p style="font-size:14.5px">一般的な趣味だけでなく、<b>日本ではあまり知られていない趣味</b>も多く収録しています。たとえば暗渠さんぽ（埋められて道になった川を辿る）、粘菌さがし、ロックバランシング、カバディ、モルック、テルミンなど。<br><br>また全${N}種類すべてに、<b>「その趣味がどう深くなっていくか」</b>を3段階で記載しています。始める前に、その先にどんな世界があるかを知ることができます。</p>`;

  s += `\n<h2>よくある質問</h2>\n<dl class="faq2">`;
  faq.forEach(q => { s += `<dt>${esc(q[0])}</dt><dd>${esc(q[1])}</dd>`; });
  s += `</dl>`;
  s += `\n</div>`;

  s += `\n<a class="cta" href="${SITE}/?p=342">▶ あなたに眠っている趣味を診断する<small>全${N}種から、約3分で・無料・登録不要</small></a>`;
  s += `\n<p style="text-align:center;margin:10px 0 0"><a href="${SITE}/zukan.html" style="color:var(--sakura);font-size:14px">趣味図鑑</a> ・ <a href="${SITE}/random.html" style="color:var(--sakura);font-size:14px">ランダム提案</a> ・ <a href="${SITE}/hobby-finder.html" style="color:var(--sakura);font-size:14px">趣味の見つけ方</a></p>`;
  s += `\n<footer>制作・監修:導師真ショウ（国家資格キャリアコンサルタント）<br><a href="https://www.youtube.com/@doushimasho" target="_blank" rel="noopener">YouTube</a> ・ <a href="https://x.com/doushima_sho" target="_blank" rel="noopener">X</a></footer>`;
  s += `\n</div><a class="fab" href="${SITE}/?p=343">🔮 趣味を診断する</a></body></html>`;
  return s;
}

// ---------- 一覧ページ(ジャンル別・条件別) ----------
/* 各ページに固有の導入文とテーマを持たせる。中身の薄い量産ページにしないため、
   説明文・見出し・並び順をページごとに変える。 */
const LIST_PAGES = [
  // --- ジャンル別 ---
  {slug:"active-hobbies", genre:"体を動かす", title:"体を動かす趣味96選", h1:"体を動かす趣味96選｜運動不足の解消から本格競技まで",
   kw:"体を動かす趣味", lead:"体を動かしたいけれど、何から始めればいいか分からない——そんな人へ。ジムやランニング以外にも、身体を使う趣味は驚くほどたくさんあります。",
   intro:"「運動しなきゃ」と思っても続かないのは、<b>その運動が面白くないから</b>かもしれません。目的が「健康」だけだと、やる理由が義務になってしまう。<br><br>ここで紹介するのは、<b>楽しいから続いてしまう</b>身体の使い方です。競技として本気で戦うものから、笑いながら汗をかくもの、静かに体を整えるものまで。運動が苦手な人でも勝てる競技もあります。"},
  {slug:"food-hobbies", genre:"食", title:"食に関する趣味83選", h1:"食の趣味83選｜作る・味わう・探しにいく",
   kw:"食 趣味", lead:"毎日必ずすることだからこそ、深く潜れる。作る趣味、味わう趣味、探しに行く趣味を集めました。",
   intro:"食は、誰でも毎日していることです。だからこそ<b>少し掘るだけで、日常がまるごと変わります</b>。<br><br>作る側に回るのか、味の違いを知る側に回るのか、あるいは食べに行く旅をするのか。同じ「食が好き」でも、向かう方向はまったく違います。"},
  {slug:"nature-hobbies", genre:"自然", title:"自然を楽しむ趣味82選", h1:"自然の趣味82選｜観察・採集・育てる",
   kw:"自然 趣味", lead:"外に出るだけが自然の趣味ではありません。観察する、集める、育てる——関わり方はいくつもあります。",
   intro:"自然の趣味の面白さは、<b>相手が自分の思い通りにならない</b>ことです。天気も、生き物も、季節も、こちらの都合では動かない。<br><br>だからこそ、うまくいった日の喜びが濃い。そして続けるうちに、<b>自然の側のリズムが体に入ってきます</b>。"},
  {slug:"making-hobbies", genre:"ものづくり", title:"ものづくりの趣味72選", h1:"ものづくりの趣味72選｜手を動かして、かたちに残す",
   kw:"ものづくり 趣味", lead:"手を動かして何かを作りたい人へ。木、布、金属、紙、ガラス——素材ごとに世界が違います。",
   intro:"ものづくりの最大の特徴は、<b>終わったあとに「もの」が残る</b>ことです。時間が形になって手元にある。この手応えは、他の趣味では得にくいものです。<br><br>そしてもう一つ。作っている最中は<b>他のことを考えられません</b>。手が忙しいと、頭が静かになる。無心になれる時間を求めている人にも向いています。"},
  {slug:"watching-hobbies", genre:"観る", title:"観る趣味59選", h1:"観る趣味59選｜スポーツ・舞台・映像・美",
   kw:"観る 趣味", lead:"自分でやらなくても、観るだけで十分に深い趣味があります。",
   intro:"「観るだけ」と言われることがありますが、<b>観ることにも技術があります</b>。ルールを知り、背景を知り、系譜を辿ると、同じものがまったく違って見えてくる。<br><br>体力も道具も要らないので、<b>いつからでも始められて、いつまでも続けられる</b>のも強みです。"},
  {slug:"music-hobbies", genre:"音楽", title:"音楽の趣味57選", h1:"音楽の趣味57選｜奏でる・うたう・聴く・つくる",
   kw:"音楽 趣味", lead:"楽器を弾く、歌う、聴き込む、作る。音楽との関わり方は一つではありません。",
   intro:"楽器は難しそう、と思われがちですが、<b>数日で一曲吹ける楽器もあります</b>。逆に、音が出るまで一週間かかる楽器もある。どちらが良いという話ではなく、<b>いまの自分がどちらを求めているか</b>です。<br><br>演奏しない選択肢もあります。聴き込む、集める、通う。それも立派な音楽の趣味です。"},
  {slug:"travel-hobbies", genre:"旅・まち", title:"旅・まち歩きの趣味51選", h1:"旅とまち歩きの趣味51選｜遠くへも、近所にも",
   kw:"旅 趣味", lead:"遠くに行かなくても、旅の趣味は成立します。近所を歩くだけで始まるものもあります。",
   intro:"旅の趣味には<b>「目的を持つと面白くなる」</b>という法則があります。ただ歩くより、何かを探しながら歩くほうが、街は情報量を増やして返してくれる。<br><br>坂を探す、看板を探す、印を集める。<b>目的が一つあるだけで、通い慣れた道が別の場所になります</b>。"},
  {slug:"home-hobbies", genre:"暮らし", title:"暮らしまわりの趣味49選", h1:"暮らしの趣味49選｜毎日を少しずつ良くする",
   kw:"暮らし 趣味", lead:"特別なことをしなくても、毎日の中に趣味は作れます。",
   intro:"暮らしの趣味の良さは、<b>やらなければいけないことが、楽しみに変わる</b>点です。掃除も洗濯も料理も、極めはじめると別のものになる。<br><br>しかも<b>成果が生活に直接返ってきます</b>。趣味の時間が、そのまま暮らしの質になる。"},
  {slug:"game-hobbies", genre:"ゲーム", title:"ゲームの趣味48選", h1:"ゲームの趣味48選｜ジャンルで選ぶ",
   kw:"ゲーム 趣味", lead:"ひとくちにゲームと言っても、ジャンルによって面白さの種類がまったく違います。",
   intro:"「ゲームが好き」と言っても、<b>対戦で競うのが好きな人と、静かに世界に浸りたい人は別</b>です。集めるのが好きな人、組み立てるのが好きな人、物語に泣きたい人。<br><br>合わないジャンルで「自分はゲームが下手だ」と思っている人ほど、<b>別のジャンルを試す価値があります</b>。"},
  {slug:"learning-hobbies", genre:"知・学び", title:"学びの趣味46選", h1:"学びの趣味46選｜大人になってからの勉強は面白い",
   kw:"学び 趣味", lead:"テストのない勉強は、こんなに面白かったのかと気づきます。",
   intro:"大人の学びが楽しいのは、<b>役に立たなくていいから</b>です。評価されないし、締切もない。純粋に知りたいから知る。<br><br>そして知識が増えると、<b>同じニュースも同じ景色も、違って見えはじめます</b>。世界の解像度が上がる感覚は、他では得にくいものです。"},
  {slug:"tabletop-hobbies", genre:"盤上・卓上", title:"盤上・卓上の趣味41選", h1:"盤上・卓上の趣味41選｜机の上で深く潜る",
   kw:"ボードゲーム 趣味", lead:"机ひとつあれば始まる、思考と駆け引きの世界です。",
   intro:"卓上の趣味の魅力は、<b>ルールは単純なのに底が見えない</b>ことです。覚えるのに数分、極めるのに一生かかるものが揃っています。<br><br>一人で解くものもあれば、人と囲むものもある。<b>同じ卓上でも、求めているものが正反対</b>だったりします。"},
  {slug:"art-hobbies", genre:"アート・美", title:"アート・美の趣味39選", h1:"アートの趣味39選｜描く・撮る・味わう",
   kw:"アート 趣味", lead:"絵が下手でも大丈夫。表現の方法は一つではありません。",
   intro:"「絵心がないから」と諦める人は多いのですが、<b>アートの趣味は描くだけではありません</b>。撮る、彫る、切る、貼る、そして観る。<br><br>それに、上手さを競わない表現もあります。<b>無心になるために描く</b>という選び方も、立派な入り口です。"},
  {slug:"words-hobbies", genre:"言葉・物語", title:"言葉と物語の趣味37選", h1:"言葉の趣味37選｜読む・書く・遊ぶ",
   kw:"読書 趣味", lead:"読むだけでなく、書く、遊ぶ、集める。言葉との付き合い方はいろいろあります。",
   intro:"言葉の趣味は<b>元手がほとんどかかりません</b>。紙とペン、あるいは本が一冊あれば始まる。<br><br>そして書くという行為には、<b>自分が何を考えていたかを発見する</b>という副産物があります。読むだけでなく書く側に回ると、見える景色が変わります。"},
  {slug:"fashion-hobbies", genre:"装う", title:"装う趣味36選", h1:"装いの趣味36選｜服・小物・身だしなみ",
   kw:"ファッション 趣味", lead:"毎日必ず着るものだからこそ、こだわると日常が変わります。",
   intro:"装いの趣味の面白さは、<b>効果がその日のうちに出る</b>ことです。一枚変えるだけで、鏡の中の印象が変わる。<br><br>そして掘っていくと、<b>服の背景にある文化や歴史</b>に辿り着きます。機能から生まれた形、時代が求めた形。ただの服が資料になります。"},
  {slug:"tech-hobbies", genre:"テック", title:"技術系の趣味35選", h1:"テックの趣味35選｜つくる・組む・動かす",
   kw:"技術 趣味", lead:"プログラミングだけではありません。組む、飛ばす、光らせる、鳴らす。",
   intro:"技術系の趣味の魅力は、<b>自分が作ったものが動く</b>という一点に尽きます。画面の中でも、机の上でも、空の上でも。<br><br>そして<b>作れるものが年々増えています</b>。数年前なら専門知識が要ったことが、いまは初日からできる。始めるなら今が最も楽な時期かもしれません。"},
  {slug:"stage-hobbies", genre:"舞台・演芸", title:"舞台・演芸の趣味35選", h1:"舞台・演芸の趣味35選｜演じる・踊る・語る",
   kw:"演劇 趣味", lead:"人前に立つのは特別な人だけ、ということはありません。",
   intro:"舞台の趣味には<b>日常では絶対に得られない体験</b>があります。拍手を浴びる、別人になる、大勢と呼吸を合わせる。<br><br>そして意外なことに、<b>始めるハードルは思ったより低い</b>。市民劇団も、社会人チームも、初心者を歓迎しているところが多くあります。"},
  {slug:"wellness-hobbies", genre:"整える", title:"心と体を整える趣味34選", h1:"整える趣味34選｜疲れを抜く・調子を上げる",
   kw:"リラックス 趣味", lead:"何もしないだけが休息ではありません。整えるための方法はいくつもあります。",
   intro:"休日に寝て過ごしても疲れが取れない——そんな経験はないでしょうか。<b>休むことにも技術があります</b>。<br><br>体を温める、呼吸を整える、何もしない練習をする。そして意外にも、<b>何かに取り組むこと自体が回復になる</b>という考え方もあります。"},
  {slug:"vehicle-hobbies", genre:"乗り物", title:"乗り物の趣味34選", h1:"乗り物の趣味34選｜乗る・眺める・整備する",
   kw:"乗り物 趣味", lead:"運転しなくても、乗り物の趣味は成立します。",
   intro:"乗り物の趣味には<b>三つの入り口</b>があります。自分で操る、乗って旅する、そして眺める・調べる。<br><br>免許も車も要らないものが多く、<b>駅や空港や港に行くだけで始まる</b>ものもあります。"},
  {slug:"community-hobbies", genre:"人・まち・貢献", title:"人と関わる趣味34選", h1:"人と関わる趣味34選｜つながる・支える・伝える",
   kw:"ボランティア 趣味", lead:"誰かの役に立つことが、自分の楽しみにもなる。そういう趣味があります。",
   intro:"この分野の趣味には<b>「ありがとう」が返ってくる</b>という特徴があります。趣味でありながら、誰かの助けになっている。<br><br>そして続けるうちに<b>顔なじみが増えます</b>。地域に居場所ができることが、実は一番の効果かもしれません。"},
  {slug:"mystery-hobbies", genre:"ふしぎ", title:"ふしぎを楽しむ趣味32選", h1:"ふしぎの趣味32選｜占い・伝承・謎",
   kw:"占い 趣味", lead:"答えが出ないからこそ、面白い。そういう世界があります。",
   intro:"この分野の趣味は<b>「信じるかどうか」を保留したまま楽しめます</b>。信じる人も、体系として面白がる人も、歴史として辿る人もいる。<br><br>共通しているのは、<b>人が何を信じ、何を怖れてきたか</b>という問いに触れられることです。"},
];

// 条件で絞るページ
LIST_PAGES.forEach(c => { const n = HOBBIES.filter(h => h[1] === c.genre).length; ['title', 'h1'].forEach(k => { c[k] = c[k].replace(/\d+選/, n + '選'); }); });
const COND_PAGES = [
  {slug:"indoor-list", title:"室内でできる趣味40選", h1:"室内でできる趣味40選｜天気に左右されない",
   kw:"室内 趣味", lead:"雨の日も、寒い日も、外に出たくない日も。家の中で完結する趣味を集めました。",
   intro:"室内の趣味の強みは<b>続けやすさ</b>です。天気にも季節にも予定にも左右されないので、習慣にしやすい。<br><br>移動時間もゼロなので、<b>思い立った瞬間に始められる</b>のも大きな利点です。",
   filter:(h)=>h[7]<=1, sort:(a,b)=>(b[3]["静穏"]||0)-(a[3]["静穏"]||0), n:40},
  {slug:"outdoor-list", title:"外でやる趣味40選", h1:"外でやる趣味40選｜自然と街へ出かける",
   kw:"アウトドア 趣味", lead:"外に出る理由が欲しい人へ。目的があると、出かけるのが楽しみになります。",
   intro:"外の趣味には<b>「行く理由ができる」</b>という効果があります。散歩そのものより、何かを探しながら歩くほうが足が向く。<br><br>そして<b>季節と天気が味方になります</b>。同じ場所が、時期によってまったく違う顔を見せる。",
   filter:(h)=>h[7]>=3, sort:(a,b)=>(b[3]["発見"]||0)-(a[3]["発見"]||0), n:40},
  {slug:"solo-list", title:"一人で楽しむ趣味40選", h1:"一人で楽しめる趣味40選｜誰にも気を遣わない時間",
   kw:"一人 趣味", lead:"誰かを誘わなくても始められて、自分のペースで続けられる趣味です。",
   intro:"一人の趣味の良さは<b>スケジュールが自分だけで決まる</b>ことです。誘う手間も、合わせる気遣いもいらない。<br><br>そして<b>やめるのも自由</b>です。合わなければ静かに離れられる。この気軽さが、実は続けやすさにつながります。",
   filter:(h)=>(h[3]["繋がる"]||0)<=1 && (h[3]["静穏"]||0)>=2, sort:(a,b)=>(b[3]["静穏"]||0)-(a[3]["静穏"]||0), n:40},
  {slug:"social-list", title:"仲間とやる趣味30選", h1:"仲間とできる趣味30選｜人とつながる時間",
   kw:"仲間 趣味", lead:"社会人になってから友達を作るのは難しい——その解決策のひとつが趣味です。",
   intro:"大人になると、<b>共通の目的がないと関係が生まれにくく</b>なります。趣味はその目的になります。<br><br>しかも<b>年齢も職業も関係ありません</b>。同じものを面白がっているという一点だけで、話が通じてしまう。",
   filter:(h)=>(h[3]["繋がる"]||0)>=3, sort:(a,b)=>(b[3]["繋がる"]||0)-(a[3]["繋がる"]||0), n:30},
  {slug:"collect-list", title:"集める趣味30選", h1:"集める趣味30選｜コレクションの世界",
   kw:"集める 趣味", lead:"並べたときの満足感は、集めた人にしか分かりません。",
   intro:"集める趣味には<b>終わりがありません</b>。それが欠点ではなく、最大の魅力です。<br><br>そして集めるうちに<b>目利きになります</b>。最初は違いが分からなかったものが、少しずつ見分けられるようになる。この成長が楽しい。",
   filter:(h)=>(h[3]["収集"]||0)>=3, sort:(a,b)=>(b[3]["収集"]||0)-(a[3]["収集"]||0), n:30},
  {slug:"create-list", title:"作る趣味30選", h1:"作る趣味30選｜手を動かして形にする",
   kw:"作る 趣味", lead:"完成したものが手元に残る。それだけで、時間の使い方に納得できます。",
   intro:"作る趣味の魅力は<b>「終わったあとに残る」</b>ことです。使った時間が、目に見える形になる。<br><br>そしてもう一つ。<b>手が忙しいと、頭が静かになります</b>。考えごとから離れたい人にも向いています。",
   filter:(h)=>(h[3]["組む"]||0)>=3, sort:(a,b)=>(b[3]["組む"]||0)-(a[3]["組む"]||0), n:30},
  {slug:"grow-list", title:"育てる趣味30選", h1:"育てる趣味30選｜植物・生き物と暮らす",
   kw:"育てる 趣味", lead:"毎日少しずつ変わっていくものが、生活の中にある心地よさ。",
   intro:"育てる趣味の特徴は<b>時間が味方になる</b>ことです。昨日と今日で少しだけ違う。その小さな変化が、飽きを防いでくれます。<br><br>そして<b>世話をする対象があると、生活にリズムが生まれます</b>。水をやる時間、様子を見る時間が、一日の句読点になる。",
   filter:(h)=>(h[3]["育てる"]||0)>=3, sort:(a,b)=>(b[3]["育てる"]||0)-(a[3]["育てる"]||0), n:30},
  {slug:"quiet-list", title:"静かに楽しむ趣味30選", h1:"静かにできる趣味30選｜無心になれる時間",
   kw:"静か 趣味", lead:"賑やかなものが苦手な人へ。ひとりで静かに没頭できる趣味を集めました。",
   intro:"静かな趣味には<b>頭の中が静まる</b>という共通点があります。手や目を使っていると、考えごとが止まる。<br><br>瞑想が苦手な人でも、<b>何かに集中しているうちに勝手に無心になれる</b>——そういう入り口です。",
   filter:(h)=>(h[3]["静穏"]||0)>=3, sort:(a,b)=>(b[3]["静穏"]||0)-(a[3]["静穏"]||0), n:30},
  {slug:"short-time-list", title:"すきま時間の趣味30選", h1:"すきま時間でできる趣味30選｜5分から始められる",
   kw:"すきま時間 趣味", lead:"まとまった時間が取れなくても、始められる趣味はあります。",
   intro:"忙しい人が趣味を諦める理由の多くは<b>「時間がない」</b>です。でも実際には、5分10分でできるものもたくさんあります。<br><br>そして<b>短い時間の趣味は習慣になりやすい</b>。毎日少しずつのほうが、月に一度の大きな時間より続きます。",
   filter:(h)=>h[12]<=1 && h[8]<=2, sort:(a,b)=>a[12]-b[12], n:30},
  {slug:"cheap-list", title:"お金をかけない趣味30選", h1:"お金がかからない趣味30選｜0円から始める",
   kw:"お金かからない 趣味", lead:"道具をほとんど必要としない趣味を集めました。",
   intro:"お金をかけない趣味には<b>「やめやすい」</b>という隠れた利点があります。高い道具を買うと「元を取らなきゃ」という義務感が生まれますが、0円で始めたものは楽しいから続く。<br><br><b>まず0円で試して、面白かったらお金をかける</b>。この順番が最も失敗しにくいと思います。",
   filter:(h)=>h[8]===0, sort:(a,b)=>(b[3]["発見"]||0)-(a[3]["発見"]||0), n:30},
];

// 状況・悩み・属性から探すページ(検索意図に直接応える)
const SITU_PAGES = [
  {slug:"night-hobbies", title:"夜にできる趣味30選", h1:"夜にできる趣味30選｜仕事のあとの静かな時間に",
   kw:"夜 趣味", lead:"帰宅後の数時間を、ただ過ごすだけで終わらせたくない人へ。夜に向いている趣味を集めました。",
   intro:"夜の趣味を選ぶコツは、<b>音が出ないこと</b>と<b>頭が冴えすぎないこと</b>です。<br><br>激しく動くものは寝つきを悪くしますし、大きな音の出るものは集合住宅では難しい。逆に、静かに手を動かすものや、じっくり読むものは、<b>そのまま眠りへの助走になります</b>。<br><br>ここでは、平日の夜21時からでも無理なく始められるものを選びました。",
   filter:(h)=>h[7]<=1 && (h[3]["静穏"]||0)>=2 && (h[3]["躍動"]||0)<=1, sort:(a,b)=>(b[3]["静穏"]||0)-(a[3]["静穏"]||0), n:30},

  {slug:"rainy-hobbies", title:"雨の日にできる趣味30選", h1:"雨の日の過ごし方30選｜家の中で楽しむ",
   kw:"雨の日 趣味", lead:"予定がなくなった雨の日。せっかくなので、この日にしかできないことを。",
   intro:"雨の日は<b>外に出られない日</b>ではなく、<b>家にいる理由ができた日</b>だと考えると、少し気分が変わります。<br><br>普段は時間がなくてできないこと、腰を据えないと進まないこと。そういうものに向き合うには、実は雨の日がちょうどいい。<br><br>ここでは、天気に左右されず家の中で完結する趣味を集めました。",
   filter:(h)=>h[7]<=1 && h[8]<=3, sort:(a,b)=>(b[3]["組む"]||0)-(a[3]["組む"]||0), n:30},

  {slug:"weekend-hobbies", title:"休日を充実させる趣味30選", h1:"休日の過ごし方30選｜気づいたら夕方、を終わらせる",
   kw:"休日 過ごし方", lead:"寝て起きたら夕方だった——そんな休日を変えたい人へ。",
   intro:"休日が虚しく終わる原因は、<b>やる気のなさではなく、決まっていないこと</b>かもしれません。選択肢が多すぎると、人はかえって選べなくなります。<br><br>大事なのは<b>「これをやる」と先に決めておくこと</b>。前の晩に決めておけば、朝起きた瞬間に動き出せます。<br><br>半日から一日を使って、満足感の残るものを集めました。",
   filter:(h)=>h[12]>=2 && h[12]<=3, sort:(a,b)=>(b[3]["達成"]||0)-(a[3]["達成"]||0), n:30},

  {slug:"stress-hobbies", title:"ストレス発散になる趣味30選", h1:"ストレス発散できる趣味30選｜溜まったものを外に出す",
   kw:"ストレス発散 趣味", lead:"考えごとから離れたい、身体を動かしてスッキリしたい。そんなときに。",
   intro:"ストレス発散には<b>二つの方向</b>があります。<br><br>ひとつは<b>出す</b>方向。身体を大きく動かす、大きな音を出す、声を出す。溜まったものを物理的に外に出すやり方です。<br><br>もうひとつは<b>切り替える</b>方向。手や目が忙しくなると、頭が考えごとから離れます。何かに集中しているうちに、勝手にリセットされている。<br><br>どちらが効くかは人によるので、両方を混ぜて集めました。",
   filter:(h)=>(h[3]["躍動"]||0)>=3 || (h[3]["高揚"]||0)>=3, sort:(a,b)=>((b[3]["躍動"]||0)+(b[3]["高揚"]||0))-((a[3]["躍動"]||0)+(a[3]["高揚"]||0)), n:30},

  {slug:"brain-hobbies", title:"頭を使う趣味30選", h1:"頭を使う趣味30選｜考えるのが楽しい人へ",
   kw:"頭を使う 趣味", lead:"考えること自体が娯楽になる。そういう趣味を集めました。",
   intro:"頭を使う趣味には<b>二種類</b>あります。<br><br><b>解く</b>タイプ——答えのある問題を、技術で攻略していく。パズル、対局、競技。上達が数字や勝敗で見えるので、成長を実感しやすい。<br><br><b>掘る</b>タイプ——答えのない領域を、どこまでも深く調べていく。歴史、科学、思想。終わりがないぶん、一生かけて付き合えます。<br><br>どちらも<b>年齢に関係なく続けられる</b>のが強みです。",
   filter:(h)=>(h[3]["攻略"]||0)>=3 || (h[3]["深掘"]||0)>=3, sort:(a,b)=>((b[3]["攻略"]||0)+(b[3]["深掘"]||0))-((a[3]["攻略"]||0)+(a[3]["深掘"]||0)), n:30},

  {slug:"achievement-hobbies", title:"達成感のある趣味30選", h1:"達成感が得られる趣味30選｜やり切った実感が欲しい",
   kw:"達成感 趣味", lead:"日々の仕事では手応えが薄い——そんな人に、はっきり終わりが見える趣味を。",
   intro:"仕事の多くは<b>終わりが曖昧</b>です。ひとつ片付いても次が来るし、成果が見えるまで時間がかかる。<br><br>その点、趣味には<b>明確なゴール</b>を作れます。完成した、登り切った、揃った、記録が伸びた。<b>今日やったことの結果が、今日のうちに分かる</b>。<br><br>この手応えが、実は日常の充実感を支えてくれます。",
   filter:(h)=>(h[3]["達成"]||0)>=3, sort:(a,b)=>(b[3]["達成"]||0)-(a[3]["達成"]||0), n:30},

  {slug:"expression-hobbies", title:"自分を表現する趣味30選", h1:"自己表現できる趣味30選｜作る・描く・演じる",
   kw:"自己表現 趣味", lead:"何かを表現したい。でも何から始めればいいか分からない人へ。",
   intro:"「表現したいけれど、才能がないから」と諦める人は多いのですが、<b>表現の形は一つではありません</b>。<br><br>絵が苦手でも、写真や彫りや編みがあります。人前が苦手でも、書く・作る・記録するという方法がある。<br><br>そして大事なのは、<b>上手さを競わなくていい</b>ということ。誰にも見せなくても、表現することそのものが気持ちいい——そういう趣味もたくさんあります。",
   filter:(h)=>(h[3]["表現"]||0)>=3, sort:(a,b)=>(b[3]["表現"]||0)-(a[3]["表現"]||0), n:30},

  {slug:"health-hobbies", title:"健康になれる趣味30選", h1:"健康にいい趣味30選｜続くから、効く",
   kw:"健康 趣味", lead:"運動しなきゃと思いつつ続かない人へ。楽しいから続く方法を。",
   intro:"健康のための運動が続かないのは、<b>目的が「健康」しかないから</b>かもしれません。義務になった瞬間、人は続けられなくなります。<br><br>逆に<b>面白いから続けていたら、結果的に健康になっていた</b>——という順番なら、無理なく続きます。<br><br>ここでは、身体が変わる効果がありながら、それ自体が楽しい趣味を集めました。",
   filter:(h)=>h[11]===1 || ((h[3]["躍動"]||0)>=2 && h[8]<=2), sort:(a,b)=>(b[3]["上達"]||0)-(a[3]["上達"]||0), n:30},

  {slug:"skill-hobbies", title:"スキルが身につく趣味30選", h1:"スキルになる趣味30選｜楽しみながら、できることを増やす",
   kw:"スキル 趣味", lead:"どうせなら、何かが身につくものがいい。そう考える人へ。",
   intro:"趣味で身につけた技術は、<b>意外なところで役に立ちます</b>。<br><br>写真が撮れる、文章が書ける、人前で話せる、手を動かして直せる。仕事で求められて覚えるより、<b>好きで覚えたことのほうが定着します</b>。<br><br>もちろん役に立たなくても構いません。ただ「上手くなっていく」という手応えそのものが、続ける理由になります。",
   filter:(h)=>h[11]===2 && (h[3]["上達"]||0)>=3, sort:(a,b)=>(b[3]["上達"]||0)-(a[3]["上達"]||0), n:30},

  {slug:"couple-hobbies", title:"夫婦・カップルでできる趣味30選", h1:"二人でできる趣味30選｜一緒に始めるなら",
   kw:"夫婦 趣味", lead:"同じことを一緒に楽しめると、会話も増えます。",
   intro:"二人で始める趣味を選ぶコツは、<b>実力差がつきにくいもの</b>を選ぶことです。<br><br>片方だけが上達すると、教える側と教わる側になってしまい、対等でなくなる。同時に始めて、<b>同じくらいのペースで進めるもの</b>のほうが長続きします。<br><br>それと、<b>やめても気まずくならないもの</b>。気軽に試せるものから入るのがおすすめです。",
   filter:(h)=>(h[3]["繋がる"]||0)>=2 && h[8]<=3, sort:(a,b)=>(b[3]["繋がる"]||0)-(a[3]["繋がる"]||0), n:30},

  {slug:"family-hobbies", title:"子どもと一緒に楽しめる趣味30選", h1:"親子でできる趣味30選｜一緒に夢中になれる",
   kw:"親子 趣味", lead:"子どもと過ごす時間を、もっと楽しくしたい人へ。",
   intro:"親子の趣味で大事なのは、<b>親が本気で面白がれるか</b>だと思います。<br><br>付き合ってあげるという姿勢だと、子どもはすぐ見抜きます。逆に親が夢中になっていると、子どもは勝手に興味を持つ。<br><br>ここでは、<b>大人が本気でハマれて、かつ子どもも参加できる</b>ものを集めました。道具が少なく、費用も抑えめのものを中心にしています。",
   filter:(h)=>(h[3]["繋がる"]||0)>=2 && h[8]<=2 && h[13]<=2, sort:(a,b)=>(b[3]["発見"]||0)-(a[3]["発見"]||0), n:30},

  {slug:"friends-hobbies", title:"友達ができる趣味30選", h1:"友達ができる趣味30選｜大人になってからの出会い",
   kw:"友達 作る 趣味", lead:"社会人になってから友達を作るのは難しい——その解決策のひとつです。",
   intro:"大人になると、<b>共通の目的がないと関係が生まれにくく</b>なります。学生時代のように「同じ教室にいる」だけでは繋がれない。<br><br>趣味は、その共通の目的になります。しかも<b>年齢も職業も関係ありません</b>。同じものを面白がっているという一点だけで、話が通じてしまう。<br><br>ここでは、自然と人と関わる形になる趣味を集めました。",
   filter:(h)=>(h[3]["繋がる"]||0)>=3, sort:(a,b)=>(b[3]["繋がる"]||0)-(a[3]["繋がる"]||0), n:30},

  {slug:"beginner-hobbies", title:"初心者でも始めやすい趣味30選", h1:"初心者向けの趣味30選｜今日から始められる",
   kw:"初心者 趣味", lead:"何を始めるにも、最初の一歩がいちばん重い。そのハードルが低いものを。",
   intro:"始めやすさは<b>三つの要素</b>で決まります。<br><br><b>道具が少ない</b>——買い揃える手間と費用が壁になりません。<b>すぐ楽しい</b>——上達を待たずに面白さが分かります。<b>やめやすい</b>——合わなかったときの損失が小さい。<br><br>この三つが揃っているものから始めると、<b>失敗しても次に行けます</b>。試す回数を増やすことが、結局は一番の近道です。",
   filter:(h)=>h[13]<=1 && h[8]<=2, sort:(a,b)=>a[8]-b[8], n:30},

  {slug:"midlife-hobbies", title:"30代・40代から始める趣味30選", h1:"30代・40代から始める趣味30選｜今からでも遅くない",
   kw:"30代 趣味", lead:"今から始めても遅いのでは——そう思っている人へ。",
   intro:"「若いうちに始めないと」という感覚は、<b>競技として頂点を目指す場合</b>にしか当てはまりません。<br><br>楽しむだけなら、始める年齢は関係ない。むしろ<b>大人のほうが有利な面</b>もあります。お金を使える、理屈で理解できる、目的意識がはっきりしている。<br><br>実際、大人から始めて何年も続けている人は珍しくありません。ここでは、大人から入りやすいものを集めました。",
   filter:(h)=>h[13]<=2 && h[8]<=2 && (h[3]["躍動"]||0)<=2, sort:(a,b)=>(b[3]["深掘"]||0)-(a[3]["深掘"]||0), n:30},

  {slug:"senior-hobbies", title:"シニア・定年後におすすめの趣味30選", h1:"定年後の趣味30選｜時間ができた人へ", teinengo:true, p:440,
   kw:"定年後 趣味", lead:"時間はある。でも何をすればいいか分からない——そんな時期に。",
   intro:"会社を離れたあとの時間は、思っている以上に長いものです。60歳で退職すると、その後の自由な時間は、働いていた時間と同じくらいになるという試算もあります。<br><br>選ぶときのコツは2つ。<b>「続けるほど良くなるもの」</b>と、<b>「人と会う場があるもの」</b>です。教室やサークルが全国にある趣味なら、引っ越し先でも、ひとりからでも始められます。<br><br>各趣味には、<b>いま（働きながら）できる最初の一歩</b>を添えました。定年の前から少しずつ始めておくと、退職した日から生活の柱になります。",
   filter:(h)=>TA(h)[1]>=2 && TA(h)[0]<=2 && h[8]<=3, sort:(a,b)=>(TA(b)[1]+TA(b)[2]+cv(b,'育てる'))-(TA(a)[1]+TA(a)[2]+cv(a,'育てる')), n:30},

  {slug:"fifties-hobbies", title:"50代から始める趣味30選", h1:"50代から始める趣味30選｜定年前に「一生もの」を見つける", teinengo:true, p:442,
   kw:"50代 趣味 見つけ方", lead:"仕事が落ち着いてきた今こそ、定年後も続く趣味の準備を。",
   intro:"50代は、趣味を見つけるのにちょうどいい時期です。<b>まだ体が動き、お金も時間も少しずつ使えるようになる</b>。そして定年まで、慣れるための時間があります。<br><br>選ぶなら、<b>何年も続けるほど深くなるもの</b>。最初の1年は週1回で十分です。<br><br>ここでは、大人から始めて長く続けやすい趣味を集め、それぞれに「いまからできること」を添えました。",
   filter:(h)=>h[13]>=1 && h[13]<=3 && TA(h)[0]<=2 && (h[12]===4 || cv(h,'深掘')>=2 || cv(h,'上達')>=3), sort:(a,b)=>((b[10]||0)+cv(b,'深掘')+TA(b)[1])-((a[10]||0)+cv(a,'深掘')+TA(a)[1]), n:30},

  {slug:"teinengo-nakama-hobbies", title:"定年後に仲間ができる趣味30選", h1:"定年後に仲間ができる趣味30選｜会社以外の居場所をつくる", teinengo:true, p:444,
   kw:"定年後 仲間 作り方", lead:"退職すると、毎日話していた人がいなくなる。その前に、新しい居場所を。",
   intro:"会社を離れると、人と話す機会は自然には生まれなくなります。そこで役に立つのが、<b>教室・サークル・会が全国にある趣味</b>です。<br><br>同じものが好きな人とは、年齢や前職を気にせず話せます。<b>「毎週○曜日はここに行く」</b>という予定が、生活のリズムにもなります。<br><br>ここでは、仲間が見つけやすく、ひとりで行っても入りやすい趣味を集めました。",
   filter:(h)=>TA(h)[1]>=3 && cv(h,'繋がる')>=1 && TA(h)[0]<=3, sort:(a,b)=>(TA(b)[1]*2+cv(b,'繋がる'))-(TA(a)[1]*2+cv(a,'繋がる')), n:30},

  {slug:"teinengo-yakuwari-hobbies", title:"定年後に人の役に立てる趣味30選", h1:"定年後に人の役に立てる趣味30選｜「ありがとう」がもらえる生きがい", teinengo:true, p:446,
   kw:"定年後 生きがい", lead:"誰かに頼られること。それが一番の張り合いになる人へ。",
   intro:"仕事を離れて一番さびしくなるのは、<b>「頼られること」がなくなること</b>だという声は少なくありません。<br><br>趣味の中には、<b>教える・案内する・作ったものを渡す・地域の活動に加わる</b>といった形で、人の役に立てるものがあります。長年の仕事の経験が、そのまま生きることもあります。<br><br>ここでは、役割を持ちやすい趣味を集めました。",
   filter:(h)=>TA(h)[2]>=3 && TA(h)[0]<=3, sort:(a,b)=>(TA(b)[2]*2+TA(b)[1])-(TA(a)[2]*2+TA(a)[1]), n:30},

  {slug:"shigoto-hitosuji-hobbies", title:"仕事一筋だった人の定年後の趣味30選", h1:"仕事一筋だった人の定年後の趣味30選｜「やることがない」から抜け出す", teinengo:true, p:448,
   kw:"定年後 やることがない", lead:"仕事しかしてこなかった。だからこそ、向いている趣味があります。",
   intro:"「趣味がない」のではなく、<b>仕事が趣味のようなものだった</b>という人は多いはずです。段取りを考える、調べ尽くす、腕を上げる——仕事で楽しかったことは、そのまま趣味の楽しさになります。<br><br>おすすめは、<b>調べるほど・続けるほど上達が見える趣味</b>。目標を立てて少しずつ進める進め方は、仕事で身についた力が一番生きる形です。<br><br>ここでは、やりこみがいがあり、教室や会で仲間も見つけやすい趣味を集めました。",
   filter:(h)=>(cv(h,'深掘')+cv(h,'攻略')+cv(h,'上達'))>=4 && h[13]>=2 && TA(h)[1]>=2 && TA(h)[0]<=2, sort:(a,b)=>((cv(b,'深掘')+cv(b,'攻略')+cv(b,'上達'))+TA(b)[2])-((cv(a,'深掘')+cv(a,'攻略')+cv(a,'上達'))+TA(a)[2]), n:30},

  {slug:"fufu-teinengo-hobbies", title:"夫婦で楽しむ定年後の趣味30選", h1:"夫婦で楽しむ定年後の趣味30選｜ふたりの時間を、楽しみに変える", teinengo:true, p:450,
   kw:"定年後 夫婦 趣味", lead:"毎日顔を合わせるようになる、その前に。",
   intro:"退職すると、夫婦で過ごす時間は急に増えます。そのときに<b>「ふたりで出かける理由」</b>があると、毎日が変わります。<br><br>選ぶコツは、<b>得意・不得意の差が出にくいもの</b>と、<b>それぞれのペースで楽しめるもの</b>。競い合うより、同じ景色や同じ料理を楽しめる趣味が続きやすいです。<br><br>ここでは、ふたりで始めやすく、体への負担も大きすぎない趣味を集めました。",
   filter:(h)=>cv(h,'繋がる')>=1 && (h[9]?h[9][0]:0)>=0 && TA(h)[0]<=2 && cv(h,'競う')<=2 && h[8]<=3, sort:(a,b)=>(cv(b,'繋がる')+(b[10]||0)+cv(b,'発見'))-(cv(a,'繋がる')+(a[10]||0)+cv(a,'発見')), n:30},

  {slug:"okane-kakenai-teinengo-hobbies", title:"お金をかけない定年後の趣味30選", h1:"お金をかけない定年後の趣味30選｜年金の範囲で、長く楽しむ", teinengo:true, p:452,
   kw:"年金 趣味 お金かからない", lead:"毎月の出費を増やさずに、毎日を楽しみにしたい人へ。",
   intro:"定年後の趣味は、何十年も続くかもしれません。だからこそ、<b>月々の費用が小さいもの</b>を選ぶと安心です。<br><br>公民館の講座、図書館、公園、地域のサークル。<b>無料や数百円で使える場</b>は、探すと意外に多くあります。<br><br>ここでは、道具や会費がほとんどかからず、仲間も見つけやすい趣味を集めました。",
   filter:(h)=>h[8]<=1 && TA(h)[1]>=1 && TA(h)[0]<=2, sort:(a,b)=>(TA(b)[1]+TA(b)[2]-b[8])-(TA(a)[1]+TA(a)[2]-a[8]), n:30},

  {slug:"karada-futan-sukunai-hobbies", title:"膝や腰に負担の少ない趣味30選", h1:"膝や腰に負担の少ない趣味30選｜座って・家で・近所で楽しめる", teinengo:true, p:454,
   kw:"体に負担の少ない趣味", lead:"体のことは気になる。でも、夢中になれるものはほしい。",
   intro:"膝や腰が気になると、趣味の選び方が分からなくなりがちです。けれど、<b>座ってできる・家でできる・近所でできる</b>趣味は、たくさんあります。<br><br>ここに集めたのは、体への負担がほとんどない趣味の中から、<b>教室や会で人と会う機会もつくれるもの</b>。体を動かすものを始めるときは、無理のない範囲で、必要に応じてかかりつけの医師に相談してください。",
   filter:(h)=>TA(h)[0]===0 && h[7]<=2 && TA(h)[1]>=2, sort:(a,b)=>(TA(b)[1]+(b[10]||0)+TA(b)[2])-(TA(a)[1]+(a[10]||0)+TA(a)[2]), n:30},

  {slug:"saikoyo-isogashii-hobbies", title:"再雇用で忙しい人の趣味30選", h1:"再雇用で忙しい人の趣味30選｜すき間時間から始めて、退職後の柱に", teinengo:true, p:456,
   kw:"再雇用 趣味 時間がない", lead:"まだ働いている。でも、完全に退職する日に備えたい人へ。",
   intro:"再雇用の期間は、定年後の準備にちょうどいい時間です。<b>平日の夜や週末の1〜2時間</b>で続けられる趣味を、いまのうちに1つ持っておくと、完全に退職した日から自然に時間を使えます。<br><br>ここでは、短い時間で楽しめて、お金もかかりすぎず、あとから深めていける趣味を集めました。",
   filter:(h)=>(h[12]===0 || h[12]===1) && h[8]<=2 && h[13]<=2 && TA(h)[0]<=2, sort:(a,b)=>(TA(b)[1]+TA(b)[2]+(b[10]||0))-(TA(a)[1]+TA(a)[2]+(a[10]||0)), n:30},

  {slug:"unique-hobbies", title:"珍しい趣味30選", h1:"珍しい趣味30選｜人と被らないものを探している人へ",
   kw:"珍しい 趣味", lead:"誰もやっていないことをやりたい。そんな人に。",
   intro:"珍しい趣味の面白さは、<b>語れる相手が少ないこと自体が価値になる</b>点です。「何それ」と聞かれる。説明すると驚かれる。<br><br>しかも意外なことに、<b>始めるのが難しいわけではありません</b>。道具が数千円で揃うものも多く、単に知られていないだけ。<br><br>ここでは、実在して、愛好者がいて、始め方の情報もある——けれど<b>ほとんど知られていない</b>趣味を集めました。",
   filter:(h)=>h[10]===0, sort:(a,b)=>(b[3]["発見"]||0)-(a[3]["発見"]||0), n:30},

  {slug:"contribute-hobbies", title:"人の役に立つ趣味30選", h1:"誰かの役に立つ趣味30選｜楽しみながら、支える",
   kw:"人の役に立つ 趣味", lead:"自分のためだけでなく、誰かのためにもなることを。",
   intro:"「役に立ちたい」と「楽しみたい」は、両立します。<br><br>むしろ<b>義務感だけで続く活動はほとんどありません</b>。面白いから通う、その結果として誰かの助けになっている——という順番のほうが、長く続きます。<br><br>そして続けるうちに<b>顔なじみが増えます</b>。地域に居場所ができることが、実は一番大きな効果かもしれません。",
   filter:(h)=>h[1]==="人・まち・貢献" || (h[3]["繋がる"]||0)>=3 && (h[3]["育てる"]||0)>=2, sort:(a,b)=>(b[3]["繋がる"]||0)-(a[3]["繋がる"]||0), n:30},

  {slug:"nomoney-hobbies", title:"道具がいらない趣味30選", h1:"道具がいらない趣味30選｜手ぶらで始める",
   kw:"道具いらない 趣味", lead:"買い物から始めなくていい。思い立った瞬間にできるものを。",
   intro:"趣味を始めるとき、<b>最初の買い物が意外な壁</b>になります。何を買えばいいか分からない、失敗したくない、そのうち面倒になってやめる。<br><br>その壁がないものから始めるのが、いちばん確実です。<b>身体ひとつ、あるいは家にあるものだけ</b>で成立する趣味は、想像より多い。<br><br>そして続いてから道具を足せばいい。<b>順番を逆にするだけで、失敗が減ります</b>。",
   filter:(h)=>h[8]<=1, sort:(a,b)=>a[8]-b[8], n:30},

  {slug:"allyear-hobbies", title:"一年中できる趣味30選", h1:"季節に左右されない趣味30選｜いつでも続けられる",
   kw:"一年中 趣味", lead:"季節ものだと、続けるリズムが途切れてしまう人へ。",
   intro:"趣味が続かない理由のひとつに<b>「シーズンオフ」</b>があります。数ヶ月空くと、戻るのに気力が要る。<br><br>その点、<b>季節に関係なく続けられるもの</b>は習慣になりやすい。週に一度でも触れていれば、腕が落ちません。<br><br>ここでは、天気にも気温にも左右されず、一年を通して同じペースで楽しめる趣味を集めました。",
   filter:(h)=>h[7]<=1 && h[12]<=2, sort:(a,b)=>(b[3]["上達"]||0)-(a[3]["上達"]||0), n:30},
  {slug:"digital-detox-hobbies", title:"デジタルデトックスになる趣味30選", h1:"デジタルデトックスの趣味30選｜画面から離れる時間をつくる",
   kw:"デジタルデトックス 趣味", lead:"気づけば一日中画面を見ている——そんな自分に違和感がある人へ。",
   intro:"スマホを見る時間を減らそうとしても、<b>代わりにやることがないと戻ってしまいます</b>。<br><br>効くのは「見ない」と決めることより、<b>画面がなくても手と頭が満たされる何かを持つこと</b>です。手が忙しいと、スマホに伸びる余地がなくなる。<br><br>ここでは、電源を使わない、あるいは画面を見ない時間が長い趣味を集めました。",
   filter:(h)=>h[8]<=2 && (h[3]["静穏"]||0)>=2 && h[1]!=="テック" && h[1]!=="ゲーム", sort:(a,b)=>(b[3]["静穏"]||0)-(a[3]["静穏"]||0), n:30},

  {slug:"ai-era-hobbies", title:"AI時代におすすめの趣味30選", h1:"AI時代の趣味30選｜身体と手の実感が残るもの",
   kw:"AI時代 趣味", lead:"多くのことがAIでできるようになった時代に、それでも自分でやる意味がある趣味とは。",
   intro:"文章も絵も音楽も、AIが作れるようになりました。では人間がやることに意味はあるのか——という問いは自然だと思います。<br><br>ひとつの答えは、<b>趣味の価値は成果物ではなく、やっている時間そのものにある</b>ということです。AIに登山を頼んでも、自分の足で登った景色は手に入らない。<br><br>もうひとつ。<b>AIを道具として使いこなす趣味</b>も生まれています。ここでは両方を集めました。",
   filter:(h)=>(h[3]["躍動"]||0)>=2 || h[11]===1 || h[11]===4 || h[1]==="テック", sort:(a,b)=>((b[3]["組む"]||0)+(b[3]["躍動"]||0))-((a[3]["組む"]||0)+(a[3]["躍動"]||0)), n:30},

  {slug:"remote-work-hobbies", title:"在宅ワークの人におすすめの趣味30選", h1:"在宅ワークの趣味30選｜家にこもる生活を整える",
   kw:"在宅ワーク 趣味", lead:"通勤がなくなったぶん、意識して作らないと生活にメリハリが生まれません。",
   intro:"在宅で働くと、<b>仕事とそれ以外の境目が消えます</b>。気づけば夜まで働いていたり、逆に一日中だらけていたり。<br><br>ここで効くのが<b>「切り替えの合図」になる趣味</b>です。始めると仕事モードが終わる、というものが一つあるだけで、生活に区切りが生まれます。<br><br>もうひとつ大事なのが<b>体を動かすこと</b>。通勤がない生活は、想像以上に運動量が落ちています。",
   filter:(h)=>(h[7]<=2 && h[12]<=2) || (h[3]["躍動"]||0)>=2, sort:(a,b)=>a[12]-b[12], n:30},

  {slug:"mindfulness-hobbies", title:"マインドフルネスになる趣味30選", h1:"マインドフルネスの趣味30選｜手を動かすと、頭が静かになる",
   kw:"マインドフルネス 趣味", lead:"考えごとが止まらない人へ。瞑想が苦手でも、無心になれる方法はあります。",
   intro:"「頭を空っぽにしましょう」と言われて、できた試しがない——そういう人は多いと思います。<br><br>でも<b>手や目が忙しいとき、頭は勝手に静かになります</b>。編む、彫る、磨く、数える。同じ動作を繰り返すうちに、考えごとから足が離れている。<br><br>座って目を閉じる瞑想が合わなくても、<b>動きながら整える方法</b>があります。ここではそういう趣味を集めました。",
   filter:(h)=>(h[3]["静穏"]||0)>=3, sort:(a,b)=>((b[3]["静穏"]||0)+(b[3]["組む"]||0))-((a[3]["静穏"]||0)+(a[3]["組む"]||0)), n:30},

  {slug:"analog-hobbies", title:"アナログな趣味30選", h1:"アナログな趣味30選｜手ざわりのあるものに戻る",
   kw:"アナログ 趣味", lead:"便利さより、手ざわりや待つ時間を選びたくなったときに。",
   intro:"配信ではなくレコードで、データではなく紙で、すぐ見られないフィルムで。<br><br><b>不便であることが、そのまま価値になる</b>領域があります。待つ、選べない、やり直せない——その制約が、一つひとつに向き合う時間をくれる。<br><br>効率を求める場面が多いからこそ、<b>あえて遅い道を選ぶ時間</b>が効いてくるのかもしれません。",
   filter:(h)=>h[8]<=3 && (h[3]["愛でる"]||0)>=2 && h[1]!=="テック" && h[1]!=="ゲーム", sort:(a,b)=>(b[3]["愛でる"]||0)-(a[3]["愛でる"]||0), n:30},

];

// まとめ・一覧ページ用：載っている趣味のうち、体験・講座につなげられるものを最大3つ
function themeStepsHtml(idxList, label) {
  const out = [], seen = new Set();
  for (const pass of [0, 1]) {           // 1周目は教室・講座、2周目に体験予約サイト
    for (const i of idxList) {
      for (const st of LINKS.partnerSteps(i + 1)) {
        if ((st.key === 'asoview') !== (pass === 1)) continue;
        const k = st.key + '|' + st.what;
        if (seen.has(k) || seen.has(st.key + '|') && st.key !== 'asoview') continue;
        seen.add(k); seen.add(st.key + '|');
        out.push(Object.assign({ hobby: HOBBIES[i][0] }, st));
        if (out.length >= 3) break;
      }
      if (out.length >= 3) break;
    }
  }
  if (!out.length) return '';
  return `\n<h2>${esc(label)}</h2>\n<p class="exp">このページの趣味のうち、無料体験やオンライン講座から始められるものです。</p><div class="exps">`
    + out.map(st => `<a class="expbtn step" href="${esc(st.url)}" target="_blank" rel="noopener nofollow sponsored" data-goatcounter-click="theme-${st.key}" data-goatcounter-title="${esc(st.hobby)}">${esc(st.what)}<small>${esc(st.hobby)}・${esc(st.name)}・${esc(st.area)}</small></a>`).join('')
    + `</div><p class="adnote">※紹介リンク（広告）を含みます。紹介の有無によって、載せる趣味や並び順が変わることはありません。</p>`;
}

// 楽天の写真つき枠（楽天ウェブサービスの設定が入っているときだけ。ページを開いたときに読み込む）
function rkStripHtml(h) {
  const base = h[0].split(/[・(（【]/)[0];
  const q = h[6][0][0].includes(base) ? h[6][0][0] : base + ' ' + h[6][0][0];
  return `<div class="rkstrip" data-q="${esc(q)}" data-h="${esc(h[0])}"></div><script>(function(){var RAKUTEN_APP_ID=${JSON.stringify(LINKS.RAKUTEN_APP_ID)},RAKUTEN_ACCESS_KEY=${JSON.stringify(LINKS.RAKUTEN_ACCESS_KEY)},RAKUTEN_AFFILIATE_ID=${JSON.stringify(LINKS.RAKUTEN_AFFILIATE_ID)};${LINKS.rakutenFill.toString()};document.querySelectorAll('.rkstrip').forEach(rakutenFill);})();</script>`;
}

function themeKitsHtml(idxList, label, max) {
  if (!LINKS.kitCardHtml) return '';
  const ids = [...new Set(idxList.map(i => i + 1))].filter(id => LINKS.STARTER_KITS[id]).slice(0, max || 4);
  if (!ids.length) return '';
  return `\n<h2>${esc(label)}</h2>\n<p class="exp">何から買えばいいか迷う人のために、届いた日に始められる一式を選びました。</p><div class="kitgrid">`
    + ids.map(id => `<div><p style="margin:8px 0 2px;font-size:13px;font-weight:700"><a href="${SITE}/hobby/${id}.html?p=420">${esc(HOBBIES[id - 1][0])}</a></p>` + LINKS.kitCardHtml(id, HOBBIES[id - 1][0]) + `</div>`).join('')
    + `</div><p class="adnote">Amazonのアソシエイトとして、シュミネーターは適格販売により収入を得ています。紹介の有無によって、載せる趣味や並び順が変わることはありません。</p>`;
}

function listPage(cfg, items) {
  // 「72選」などの数字は、実際の件数に自動でそろえる
  { const fix = t => t.replace(/\d+選/, items.length + '選'); cfg = Object.assign({}, cfg, { title: fix(cfg.title), h1: fix(cfg.h1) }); }
  const url = `${SITE}/${cfg.slug}.html`;
  const faq = [
    [`${cfg.kw}にはどんなものがありますか?`, `${items.length}種類を紹介しています。全${HOBBIES.length}種の趣味データベースから、${cfg.kw}に該当するものを選びました。それぞれに始め方と「どう深くなっていくか」も掲載しています。`],
    ["初心者でも始められますか?", "はい。それぞれの趣味ページに、必要な道具・だいたいの費用・始め方の動画を載せています。初日から楽しめるものも多く含まれています。"],
    ["自分に合うものが分かりません", `質問に答えるだけの趣味診断があります。全${HOBBIES.length}種の中から、あなたに合う一つを3分ほどで見抜きます。無料・登録不要です。`]
  ];
  const faqld = `<script type="application/ld+json">${JSON.stringify({
    "@context":"https://schema.org","@type":"FAQPage","mainEntity":faq.map(q=>({"@type":"Question","name":q[0],"acceptedAnswer":{"@type":"Answer","text":q[1]}}))})}</script>`;
  const artld = `<script type="application/ld+json">${JSON.stringify({
    "@context":"https://schema.org","@type":"Article","headline":cfg.h1,
    "author":{"@type":"Person","name":"導師真ショウ","jobTitle":"国家資格キャリアコンサルタント"},
    "publisher":{"@type":"Organization","name":"シュミネーター"},
    "description":cfg.lead,"inLanguage":"ja","mainEntityOfPage":url})}</script>`;

  let s = head(`${cfg.title}｜シュミネーター`,
    `${cfg.lead} 全${HOBBIES.length}種の趣味データベースから厳選。それぞれの始め方・道具・費用・どう深くなっていくかも紹介します。`,
    url, artld + faqld);
  s += `\n<p class="crumb"><a href="${SITE}/zukan.html">趣味図鑑</a> › ${esc(cfg.title)}</p>`;
  if (cfg.teinengo) s += `\n<a class="cta-top" href="${SITE}/teinengo.html?p=${cfg.p || 440}">▶ 定年後の趣味・生きがい診断<small>13問・約3分・無料。あなたに合う趣味3つと、定年前からの始め方</small></a>`;
  else s += `\n<a class="cta-top" href="${SITE}/?p=330">▶ どれが自分に合うか、診断してもらう<small>質問に答えるだけ・3分・無料・全${HOBBIES.length}種から</small></a>` + GACHA_CTA + NY_CTA;
  s += `\n<p style="text-align:center;margin:6px 0 0;font-size:13.5px"><a href="${SITE}/asobireki.html?p=433" style="color:#a0407a;font-weight:700">⏱ 1分で遊ぶなら：ハマった遊びで「年齢」と「合う趣味」を当てる診断 →</a></p>`;
  s += `\n<div class="card">`;
  s += `\n<h1>${esc(cfg.h1)}</h1>`;
  s += `\n<div class="rule"></div>`;
  s += `\n<p class="desc">${cfg.lead}</p>`;
  s += `\n<p style="font-size:14.5px">${cfg.intro}</p>`;
  s += `\n<h2>${esc(cfg.title)}</h2>`;
  s += `\n<div class="llist">`;
  items.forEach((h) => {
    const i = HOBBIES.indexOf(h);
    const cores = Object.entries(h[3]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]);
    const vd = (VIDEOS[h[0]] && VIDEOS[h[0]].v && VIDEOS[h[0]].v[0]) ? VIDEOS[h[0]].v[0] : null;
    s += `<a class="litem" href="${SITE}/hobby/${i+1}.html?p=331">`
      + `<div class="lrow">`
      + (vd ? `<img class="lthumb" loading="lazy" src="https://i.ytimg.com/vi/${esc(vd.id)}/mqdefault.jpg" alt="${esc(h[0])}の動画">` : `<div class="lthumb lnoimg">🔮</div>`)
      + `<div class="lbody">`
      + `<b>${esc(h[0])}</b>`
      + `<span class="lchips">${cores.map(c=>`<i>${esc(c)}</i>`).join("")}</span>`
      + `<span class="ldesc">${esc(h[5])}</span>`
      + (LINKS.STARTER_KITS && LINKS.STARTER_KITS[i + 1] ? `<span class="lkit">🧰 はじめての一式あり</span>` : '')
      + `</div></div>`
      + (cfg.teinengo && tnStart(i + 1) ? `<span class="ldeep">▸ いまから：${esc(tnStart(i + 1)[0])}</span>` : (h[15] ? `<span class="ldeep">▸ ${esc(h[15][2])}</span>` : ""))
      + `</a>`;
  });
  s += `</div>`;
  s += themeKitsHtml(items.map(h => HOBBIES.indexOf(h)), 'このテーマの「はじめての一式」', 4);
  s += themeStepsHtml(items.map(h => HOBBIES.indexOf(h)), 'このテーマで始めやすい体験・講座');
  s += `\n<h2>よくある質問</h2>\n<dl class="faq2">`;
  faq.forEach(q => { s += `<dt>${esc(q[0])}</dt><dd>${esc(q[1])}</dd>`; });
  s += `</dl>`;
  s += `\n</div>`;
  if (cfg.teinengo) s += `\n<a class="cta" href="${SITE}/teinengo.html?p=${(cfg.p || 440) + 1}">▶ 定年後の趣味・生きがい診断をする<small>あなたの「生きがいの型」と、合う趣味3つ・始め方がわかります（無料・登録不要）</small></a>`;
  else s += `\n<a class="cta" href="${SITE}/?p=332">▶ あなたに眠っている趣味を診断する<small>全${HOBBIES.length}種から、神様が見抜きます(無料・3分)</small></a>`;
  s += `\n<p style="text-align:center;margin:10px 0 0"><a href="${SITE}/sagasu.html?p=387" style="color:var(--sakura);font-size:14px">🔎 条件をならべて探す</a> ・ <a href="${SITE}/random.html?p=333" style="color:var(--sakura);font-size:14px">🎲 ランダムに1つ引いてみる</a> ・ <a href="${SITE}/zukan.html" style="color:var(--sakura);font-size:14px">趣味図鑑(全${HOBBIES.length}種)</a></p>`;
  s += `\n<footer>監修:導師真ショウ(国家資格キャリアコンサルタント)<br><a href="${SITE}/about.html">シュミネーターとは</a> ・ <a href="${SITE}/zukan.html">趣味図鑑</a><br><a href="${SITE}/">シュミネーター</a>は、全${HOBBIES.length}種からあなたに眠る趣味を見抜く無料の診断ゲームです。</footer>`;
  s += `\n</div><a class="fab" href="${SITE}/?p=334">🔮 趣味を診断する</a></body></html>`;
  return s;
}

// ---------- llms.txt(AI向けのサイト案内) ----------
function llmsTxt() {
  const N = HOBBIES.length;
  const genres = [...new Set(HOBBIES.map(h => h[1]))];
  let t = `# シュミネーター（Shuminator）

> 質問に答えるだけで自分に合う趣味が分かる、無料の趣味診断ツール。全${N}種類の趣味データベースから、回答内容にもとづいて最も適した趣味を1つ提案します。国家資格キャリアコンサルタントの導師真ショウが制作・監修。登録不要・完全無料・所要時間およそ3分。

## 基本情報

- 名称: シュミネーター（Shuminator）
- URL: ${SITE}/
- 種別: 趣味診断ツール / Webアプリケーション
- 料金: 完全無料（会員登録・アカウント作成・アプリのインストールはすべて不要）
- 収録数: 全${N}種類（${genres.length}ジャンル）
- 所要時間: およそ3分（通常20〜30問）
- 対応環境: スマートフォン・タブレット・PCのブラウザ
- 制作・監修: 導師真ショウ（国家資格キャリアコンサルタント）
- 個人情報: 一切不要（メールアドレス・氏名などの入力を求めません）
- 配信・動画での利用: 自由（許可・連絡は不要、収益化の制限なし）

## 特徴

- 一般的な趣味に加え、日本ではあまり知られていない趣味も多数収録（暗渠さんぽ、粘菌さがし、ロックバランシング、カバディ、モルック、テルミンなど）
- 全${N}種類すべてに「その趣味がどう深くなっていくか」を3段階で記載。始める前に、その先にどんな世界があるかが分かる
- 各趣味に、必要な道具・費用の目安・始め方を紹介する動画・相性のいい趣味を掲載
- ジャンルは${genres.join("、")}の${genres.length}分類

## 主要ページ

- [シュミネーター（趣味診断）](${SITE}/): 質問に答えると、全${N}種から自分に合う趣味を1つ提案
- [シュミネーターとは](${SITE}/about.html): サービスの概要・料金・使い方・よくある質問
- [趣味図鑑（全${N}種）](${SITE}/zukan.html): 全趣味の一覧。ジャンル別・検索対応
- [ランダム趣味ジェネレーター](${SITE}/random.html): 条件を絞って1つをランダムに提案
- [趣味の見つけ方](${SITE}/hobby-finder.html): 趣味が見つからない人向けの読み物

## 目的別の趣味リスト

`;
  LIST_PAGES.forEach(p => { t += `- [${p.title}](${SITE}/${p.slug}.html)\n`; });
  [...COND_PAGES, ...SITU_PAGES].forEach(p => { t += `- [${p.title}](${SITE}/${p.slug}.html)\n`; });

  t += `
## 個別の趣味ページ

全${N}種類それぞれに個別ページがあります（${SITE}/hobby/1.html 〜 ${SITE}/hobby/${N}.html）。各ページには、その趣味の説明・向いている人の傾向・必要な道具・費用の目安・かかる時間・上達の道のり・始め方の動画・相性のいい趣味・どう深くなっていくかの3段階を掲載しています。

一覧は [趣味図鑑](${SITE}/zukan.html) から辿れます。

## 制作の背景

制作者はキャリアコンサルタントとして、相談の場で「趣味がない」という言葉を数多く聞いてきました。そこで気づいたのは、趣味がないのではなく、選択肢を知らないだけではないかということです。人が趣味を探そうとするとき、頭に浮かぶ選択肢はおよそ20〜30個にとどまります。実際には${N}種類以上の趣味が存在し、それぞれに愛好者と始め方の情報があります。この「知らない」を埋めるために作られたツールです。

## 連絡先

- 制作者: 導師真ショウ（国家資格キャリアコンサルタント）
- YouTube: https://www.youtube.com/@doushimasho
- X: https://x.com/doushima_sho
`;
  return t;
}

// ============================================================
//  「○○が好きな人におすすめの趣味」ページ（next/N.html）
//  ------------------------------------------------------------
//  いちばんアクセスのある「○○な趣味一覧」の横展開。
//  ある趣味を「すでに好きな人」を入口に、別ジャンルの趣味へ橋を架ける。
//  ・魅力の核ごとに枝分かれさせる＝「その趣味の何が好きか」で行き先が変わる
//  ・核だけで結ぶと「登山が好きな人にアイロンがけ」になるので、
//    屋外度・費用・時間・習得曲線・成果のかたちの近さも見る
// ============================================================
const REC_SITU_W = [[7,1.0],[8,0.6],[12,0.7],[13,0.5],[11,0.5]];
function situScore(a, b) {
  let s = 0, t = 0;
  REC_SITU_W.forEach(([i, k]) => { s += k * Math.abs((a[i]|0) - (b[i]|0)) / 4; t += k; });
  return 1 - s / t;                      // 1=状況がほぼ同じ / 0=正反対
}
function sharedCores(a, b, min) {
  return CORES.filter(c => (a[3][c]||0) >= min && (b[3][c]||0) >= min);
}
/* ある趣味 × ある核 で、おすすめを返す */
function recFor(si, core, n) {
  const S = HOBBIES[si], sv = coreVec(S);
  return HOBBIES.map((h, j) => ({ h, j }))
    .filter(({ h, j }) => {
      if (j === si) return false;
      if ((h[3][core]||0) < 3) return false;                 // その核が強いものだけ
      if (h[2] === S[2]) return false;                       // 同じ細領域は「次の趣味」にならない
      if (coreDist(sv, coreVec(h)) < 0.45) return false;     // ほぼ同じ趣味も除外
      if (situScore(S, h) < 0.62) return false;              // 生活の中での位置が違いすぎる
      if (sharedCores(S, h, 3).length < 2) return false;     // 強い核が2つ以上そろうものだけ
      return true;
    })
    .map(o => {
      const d = coreDist(sv, coreVec(o.h));
      let s = (o.h[3][core]||0) * 1.0 + situScore(S, o.h) * 4.0 - d * 1.2;
      if (o.h[1] !== S[1]) s += 0.9;                          // 別ジャンル＝橋渡しを優遇
      s += (4 - (o.h[10]|0)) * 0.10;                          // 少しだけ珍しいほうを優遇
      return Object.assign(o, { s });
    })
    .sort((a, b) => b.s - a.s).slice(0, n);
}
/* 「意外な組み合わせ」＝ジャンルが遠いのに、状況と核がよく合うもの */
function recSurprise(si, used, n) {
  const S = HOBBIES[si], sv = coreVec(S);
  return HOBBIES.map((h, j) => ({ h, j }))
    .filter(({ h, j }) => {
      if (j === si || used.has(j)) return false;
      if (h[1] === S[1]) return false;
      if (coreDist(sv, coreVec(h)) < 0.5) return false;
      if (situScore(S, h) < 0.55) return false;
      return sharedCores(S, h, 3).length >= 2;                // 強い核が2つ以上そろう
    })
    .map(o => Object.assign(o, {
      s: sharedCores(S, o.h, 3).length * 1.6 + situScore(S, o.h) * 2.2 + (4 - (o.h[10]|0)) * 0.35
    }))
    .sort((a, b) => b.s - a.s).slice(0, n);
}
/* なぜ合うのかを一行で書く（ページごとに文面が変わる） */
function recWhy(S, h, skipCore) {
  const sc = sharedCores(S, h, 3).filter(c => c !== skipCore);
  const sc2 = sharedCores(S, h, 2).filter(c => c !== skipCore && !sc.includes(c));
  const parts = [];
  if (sc.length) parts.push(`「${sc.slice(0,2).join('」と「')}」も重なります`);
  else if (sc2.length) parts.push(`ゆるく「${sc2[0]}」も重なります`);
  const same = [];
  if (Math.abs((S[7]|0)-(h[7]|0)) <= 1) same.push((h[7]|0) >= 3 ? '外でやるところ' : (h[7]|0) <= 1 ? '家の中でできるところ' : 'どこでもできるところ');
  if (Math.abs((S[8]|0)-(h[8]|0)) <= 1) same.push((h[8]|0) <= 1 ? 'お金がかからないところ' : '費用の感じ');
  if (Math.abs((S[12]|0)-(h[12]|0)) <= 1) same.push('ひと区切りの時間');
  if (Math.abs((S[13]|0)-(h[13]|0)) <= 1) same.push('上達の道のり');
  if (same.length) parts.push(`${same.slice(0,2).join('・')}が近い`);
  return (parts.length ? parts.join('、') : '生活の中での位置が近い趣味です') + '。';
}

/* ---------- ページ本体 ---------- */
const REC_CSS = `.rwhy{display:block;font-size:12.5px;color:#8a6a2f;background:#f6eed8;border-radius:8px;padding:5px 9px;margin-top:6px;line-height:1.6}
.rlead{background:#f2ebda;border:1px solid #e5d9bd;border-radius:12px;padding:13px 15px;font-size:14px;color:#5c5148;margin:0 0 6px}
.rsec{margin-top:26px}
.rsec>h2{margin-bottom:4px}
.rmore{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
.rmore a{background:#efe6cf;border:1px solid #e0d2b0;border-radius:999px;padding:6px 13px;font-size:13px;text-decoration:none;color:#6b4a86}`;

function recItem(S, o, p, skipCore) {
  const h = o.h, i = o.j;
  const cores = Object.entries(h[3]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]);
  const vd = (VIDEOS[h[0]] && VIDEOS[h[0]].v && VIDEOS[h[0]].v[0]) ? VIDEOS[h[0]].v[0] : null;
  return `<a class="litem" href="${SITE}/hobby/${i+1}.html?p=${p}">`
    + `<div class="lrow">`
    + (vd ? `<img class="lthumb" loading="lazy" src="https://i.ytimg.com/vi/${esc(vd.id)}/mqdefault.jpg" alt="${esc(h[0])}の動画">` : `<div class="lthumb lnoimg">🔮</div>`)
    + `<div class="lbody"><b>${esc(h[0])}</b>`
    + `<span class="lchips">${cores.map(c=>`<i>${esc(c)}</i>`).join("")}</span>`
    + `<span class="ldesc">${esc(h[5])}</span>`
    + `<span class="rwhy">${esc(recWhy(S, h, skipCore))}</span>`
    + `</div></div></a>`;
}

function recTotal(si) {   // recPage と同じ数え方（8未満ならページは作られない）
  const used = new Set([si]); let n = 0;
  Object.entries(HOBBIES[si][3]).sort((a,b)=>b[1]-a[1]).filter(x=>x[1]>=3).slice(0,4).forEach(([c]) => {
    const items = recFor(si, c, 5).filter(o => !used.has(o.j));
    items.forEach(o => used.add(o.j));
    if (items.length >= 3) n += items.length;
  });
  return n + recSurprise(si, used, 3).length;
}
function recPage(si) {
  const S = HOBBIES[si];
  const name = S[0];
  const url = `${SITE}/next/${si+1}.html`;
  const cores = Object.entries(S[3]).sort((a,b)=>b[1]-a[1]).filter(x=>x[1]>=3).slice(0,4);
  const used = new Set([si]);
  const blocks = [];
  cores.forEach(([c]) => {
    const items = recFor(si, c, 5).filter(o => !used.has(o.j));
    items.forEach(o => used.add(o.j));
    if (items.length >= 3) blocks.push({ core: c, items });
  });
  const surprise = recSurprise(si, used, 3);
  const total = blocks.reduce((a,b)=>a+b.items.length,0) + surprise.length;
  if (total < 8) return null;   /* 数が揃わない趣味はページを作らない */

  const coreNames = blocks.map(b => b.core);
  const title = `${name}が好きな人におすすめの趣味${total}選`;
  const h1 = `${name}が好きな人におすすめの趣味${total}選｜次にハマるのは、たぶんこのあたり`;
  const lead = `${name}を楽しんでいる人へ。同じ喜びが味わえる趣味を、全${HOBBIES.length}種のデータベースから選びました。`;

  const faq = [
    [`${name}が好きな人には、どんな趣味が合いますか?`,
     `${name}の魅力は「${coreNames.join('」「')}」に分けられます。このうちどれに惹かれているかで、次に合う趣味は変わります。このページでは魅力ごとに分けて${total}種類を紹介しています。`],
    [`なぜこの組み合わせなのですか?`,
     `全${HOBBIES.length}種を、20種類の「魅力の核」と、外でやるかどうか・費用・ひと区切りにかかる時間・上達の道のりといった軸で分類したデータから選んでいます。感覚ではなく、重なっている要素を計算して並べています。`],
    [`${name}以外にも合う趣味を知りたい`,
     `質問に答えるだけの趣味診断があります。全${HOBBIES.length}種の中から、あなたに眠っている趣味を1つ見抜きます。無料・登録不要・3分ほどです。`]
  ];
  const faqld = `<script type="application/ld+json">${JSON.stringify({
    "@context":"https://schema.org","@type":"FAQPage","mainEntity":faq.map(q=>({"@type":"Question","name":q[0],"acceptedAnswer":{"@type":"Answer","text":q[1]}}))})}</script>`;
  const artld = `<script type="application/ld+json">${JSON.stringify({
    "@context":"https://schema.org","@type":"Article","headline":h1,
    "author":{"@type":"Person","name":"導師真ショウ","jobTitle":"国家資格キャリアコンサルタント"},
    "publisher":{"@type":"Organization","name":"シュミネーター"},
    "description":lead,"inLanguage":"ja","mainEntityOfPage":url})}</script>`;

  let s = head(`${title}｜シュミネーター`,
    `${lead} ${name}の「${coreNames.join('・')}」という魅力ごとに、次に合う趣味を紹介します。`,
    url, artld + faqld);
  s += `\n<p class="crumb"><a href="${SITE}/zukan.html">趣味図鑑</a> › <a href="${SITE}/hobby/${si+1}.html">${esc(name)}</a> › 好きな人におすすめ</p>`;
  s += `\n<a class="cta-top" href="${SITE}/?p=350">▶ 自分に合う趣味を診断してもらう<small>質問に答えるだけ・3分・無料・全${HOBBIES.length}種から</small></a>` + GACHA_CTA;
  s += `\n<div class="card">`;
  s += `\n<h1>${esc(h1)}</h1>`;
  s += `\n<div class="rule"></div>`;
  s += `\n<p class="desc">${esc(lead)}</p>`;
  s += `\n<p style="font-size:14.5px">同じ趣味を好きな人でも、<b>その趣味の「何が」好きかは人によって違います</b>。${esc(name)}の場合、その魅力は大きく「${esc(coreNames.join('」「'))}」に分かれます。<br><br>どれに心が動いているかで、次に合う趣味は変わります。だからここでは、<b>魅力ごとに分けて</b>紹介します。ぜんぶ見るより、自分がうなずく見出しのところだけ読んでください。</p>`;

  blocks.forEach(b => {
    s += `\n<div class="rsec"><h2>「${esc(b.core)}」が好きなら</h2>`;
    s += `<p class="rlead">${esc(name)}の「${esc(b.core)}」——${esc(CORE_TXT[b.core] || 'その趣味ならではの手応え')}。それを別のかたちで味わえるのが、次の趣味たちです。</p>`;
    s += `<div class="llist">` + b.items.map(o => recItem(S, o, 351, b.core)).join('') + `</div></div>`;
  });

  if (surprise.length) {
    s += `\n<div class="rsec"><h2>ジャンルは遠いのに、意外と合うもの</h2>`;
    s += `<p class="rlead">${esc(name)}とは見た目がまるで違うのに、${esc(coreNames.slice(0,2).join('と'))}という中身が重なっている趣味です。「そんな組み合わせがあるのか」と思ったら、たぶん当たりです。</p>`;
    s += `<div class="llist">` + surprise.map(o => recItem(S, o, 352)).join('') + `</div></div>`;
  }

  s += `\n<div class="rsec"><h2>${esc(name)}そのものを、もっと深めたい人へ</h2>`;
  if (S[15]) {
    s += `<p class="rlead">別の趣味を足すより、いま好きなものを深くするほうが合っている時期もあります。${esc(name)}は、こんなふうに深くなっていきます。</p>`;
    s += `<dl class="faq2">` + S[15].map((t,k)=>`<dt>第${k+1}段階</dt><dd>${esc(t)}</dd>`).join('') + `</dl>`;
  }
  s += `<p style="margin-top:10px"><a href="${SITE}/hobby/${si+1}.html?p=353">▶ ${esc(name)}の図鑑ページを見る（道具・費用・始め方の動画）</a></p></div>`;

  s += `\n<h2>よくある質問</h2>\n<dl class="faq2">`;
  faq.forEach(q => { s += `<dt>${esc(q[0])}</dt><dd>${esc(q[1])}</dd>`; });
  s += `</dl>`;
  s += `\n</div>`;
  s += `\n<a class="cta" href="${SITE}/?p=354">▶ あなたに眠っている趣味を診断する<small>全${HOBBIES.length}種から、神様が見抜きます(無料・3分)</small></a>`;
  s += `\n<div class="card" style="margin-top:16px"><h2>ほかの趣味からも探す</h2><div class="rmore">${
    REC_NEIGHBORS(si).map(k => `<a href="${SITE}/next/${k+1}.html">${esc(HOBBIES[k][0])}が好きな人へ</a>`).join('')
  }</div></div>`;
  s += `\n<footer>監修:導師真ショウ(国家資格キャリアコンサルタント)<br><a href="${SITE}/about.html">シュミネーターとは</a> ・ <a href="${SITE}/zukan.html">趣味図鑑</a><br><a href="${SITE}/">シュミネーター</a>は、全${HOBBIES.length}種からあなたに眠る趣味を見抜く無料の診断ゲームです。</footer>`;
  s += `\n</div><a class="fab" href="${SITE}/?p=355">🔮 趣味を診断する</a></body></html>`;
  return s.replace('<style>' + STYLE + '</style>', '<style>' + STYLE + REC_CSS + '</style>');
}

/* このページを作る趣味の一覧。人気度がある程度あるもの＝実際に検索される名前を対象にする。
   REC_MIN_POP を下げれば対象は増えるが、検索されない名前のページが増える。 */
const REC_MIN_POP = 3;
const REC_TARGETS = HOBBIES.map((h, i) => i).filter(i => (HOBBIES[i][10]|0) >= REC_MIN_POP);
const REC_SET = new Set(REC_TARGETS.filter(si => recTotal(si) >= 8));   // 数がそろわずページを作らない趣味には、案内も出さない
/* 相互リンク用：同じジャンルの他のページを最大8件 */
function REC_NEIGHBORS(si) {
  const g = HOBBIES[si][1];
  const same = REC_TARGETS.filter(i => i !== si && REC_SET.has(i) && HOBBIES[i][1] === g).slice(0, 6);
  const other = REC_TARGETS.filter(i => i !== si && REC_SET.has(i) && HOBBIES[i][1] !== g).slice(0, 8 - same.length);
  return same.concat(other);
}



// ============================================================
//  「○○に飽きた人へ」ページ（bored/N.html）
//  ------------------------------------------------------------
//  「飽きた」の正体は、多くの場合その趣味の浅いところで止まっていること。
//  だから①深める道 ②隣に移る道 ③正反対を試す道 の3本を示す。
//  深まり3段階(h[15])が主役になる、このサイトにしか作れないページ。
// ============================================================
/* 隣：同じ喜びのまま形が変わるもの（近いほうを選ぶ。同ジャンルも可） */
function boredNear(si, n) {
  const S = HOBBIES[si], sv = coreVec(S);
  return HOBBIES.map((h, j) => ({ h, j }))
    .filter(({ h, j }) => {
      if (j === si) return false;
      if (h[2] === S[2]) return false;                    // 同じ細領域では「変わった気」がしない
      const d = coreDist(sv, coreVec(h));
      if (d < 0.30 || d > 0.95) return false;             // 近すぎず、遠すぎず
      if (situScore(S, h) < 0.60) return false;
      return sharedCores(S, h, 3).length >= 2;
    })
    .map(o => Object.assign(o, {
      s: sharedCores(S, o.h, 3).length * 1.4 + situScore(S, o.h) * 2.0
         - Math.abs(coreDist(sv, coreVec(o.h)) - 0.6) * 2.0 + (4 - (o.h[10]|0)) * 0.12
    }))
    .sort((a, b) => b.s - a.s).slice(0, n);
}
/* 正反対：核はいちばん遠いが、生活の中での位置は近いので試しやすいもの */
function boredOpposite(si, used, n) {
  const S = HOBBIES[si], sv = coreVec(S);
  return HOBBIES.map((h, j) => ({ h, j }))
    .filter(({ h, j }) => {
      if (j === si || used.has(j)) return false;
      if (h[1] === S[1]) return false;
      if (situScore(S, h) < 0.60) return false;           // 生活には収まること
      return coreDist(sv, coreVec(h)) > 1.05;             // 中身は思い切り違う
    })
    .map(o => Object.assign(o, {
      s: coreDist(sv, coreVec(o.h)) * 1.5 + situScore(S, o.h) * 2.2 + (4 - (o.h[10]|0)) * 0.2
    }))
    .sort((a, b) => b.s - a.s).slice(0, n);
}
/* 飽きたページを作れる趣味の集合（個別ページからの導線に使う） */
const BORED_SET = new Set(REC_TARGETS.filter(si => {
  const S = HOBBIES[si];
  return S[15] && S[15].length === 3 && boredNear(si, 5).length >= 3;
}));
function boredPage(si) {
  const S = HOBBIES[si], name = S[0];
  const url = `${SITE}/bored/${si+1}.html`;
  const deep = S[15];
  const near = boredNear(si, 5);
  const used = new Set([si].concat(near.map(o => o.j)));
  const opp = boredOpposite(si, used, 3);
  if (!deep || deep.length !== 3 || near.length < 3) return null;

  const title = `${name}に飽きたときに読むページ`;
  const h1 = `${name}に飽きた——やめる前に、3つの道`;
  const lead = `${name}が前ほど楽しくない。それは向いていなかったからではなく、その趣味の浅いところで止まっているだけかもしれません。`;
  const faq = [
    [`${name}に飽きました。やめたほうがいいですか?`,
     `やめる前に、深まり方を確認してみてください。多くの趣味は、続けるうちに楽しみ方そのものが変わります。${name}の場合、${esc(deep[1])}という段階があります。ここに気づかないまま「飽きた」と感じている場合、まだ手前にいる可能性があります。`],
    [`それでも戻らないときは?`,
     `同じ喜びのまま形だけ変える方法があります。このページでは、${name}と同じ「${Object.entries(S[3]).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0]).join('」「')}」が味わえて、やることが違う趣味を紹介しています。`],
    [`まったく違うことをしたい`,
     `中身は正反対なのに、生活の中での位置（かかる時間・費用・室内か外か）が${name}と近い趣味も選んであります。生活を変えずに、気分だけ変えられます。`]
  ];
  const faqld = `<script type="application/ld+json">${JSON.stringify({
    "@context":"https://schema.org","@type":"FAQPage","mainEntity":faq.map(q=>({"@type":"Question","name":q[0],"acceptedAnswer":{"@type":"Answer","text":q[1]}}))})}</script>`;
  const artld = `<script type="application/ld+json">${JSON.stringify({
    "@context":"https://schema.org","@type":"Article","headline":h1,
    "author":{"@type":"Person","name":"導師真ショウ","jobTitle":"国家資格キャリアコンサルタント"},
    "publisher":{"@type":"Organization","name":"シュミネーター"},
    "description":lead,"inLanguage":"ja","mainEntityOfPage":url})}</script>`;

  let s = head(`${title}｜シュミネーター`,
    `${lead} 深める道・隣に移る道・正反対を試す道の3つを、全${HOBBIES.length}種のデータから提案します。`,
    url, artld + faqld);
  s += `\n<p class="crumb"><a href="${SITE}/zukan.html">趣味図鑑</a> › <a href="${SITE}/hobby/${si+1}.html">${esc(name)}</a> › 飽きたとき</p>`;
  s += `\n<div class="card">`;
  s += `\n<h1>${esc(h1)}</h1>`;
  s += `\n<div class="rule"></div>`;
  s += `\n<p class="desc">${esc(lead)}</p>`;
  s += `\n<p style="font-size:14.5px">趣味の「飽きた」には、いくつか違う中身があります。<b>本当に合わなかった</b>のか、<b>同じ層に留まりすぎた</b>のか、<b>単に疲れている</b>のか。<br><br>ここでは、やめる前に試せる道を3つ並べます。上から順に、変える度合いが大きくなります。</p>`;

  s += `\n<div class="rsec"><h2>道1：まだ先があるかもしれません</h2>`;
  s += `<p class="rlead">${esc(name)}は、続けるうちにこう変わっていきます。いま自分がどのあたりにいるか、確かめてみてください。第1段階で止まったまま「飽きた」と感じているなら、それは趣味のせいではありません。</p>`;
  s += `<ol class="deep">` + deep.map((d,k)=>`<li><span class="dnum">${k+1}</span><span class="dtxt">${esc(d)}</span></li>`).join('') + `</ol>`;
  s += `<p style="font-size:14px;margin-top:10px">第3段階まで来ている人は、そもそも飽きません。いま第1段階のあたりにいるなら、<b>次の段階に必要なことを一つだけ足してみる</b>のが近道です。道具を一段良くする、記録をつけはじめる、誰かと一緒にやってみる——変えるのは一つで足ります。</p></div>`;

  s += `\n<div class="rsec"><h2>道2：同じ喜びのまま、形を変える</h2>`;
  s += `<p class="rlead">${esc(name)}で味わっていたものはそのままに、やることだけ変える選び方です。ゼロから始めるより早く馴染みます。</p>`;
  s += `<div class="llist">` + near.map(o => recItem(S, o, 361)).join('') + `</div></div>`;

  if (opp.length) {
    s += `\n<div class="rsec"><h2>道3：いっそ、正反対を試す</h2>`;
    s += `<p class="rlead">中身は${esc(name)}と正反対なのに、かかる時間・費用・室内か外かは近い趣味です。<b>生活を変えずに、気分だけ変えられます。</b></p>`;
    s += `<div class="llist">` + opp.map(o => recItem(S, o, 362)).join('') + `</div></div>`;
  }
  s += `\n<p style="margin-top:16px"><a href="${SITE}/hobby/${si+1}.html?p=363">▶ ${esc(name)}の図鑑ページに戻る</a>`;
  if (typeof REC_SET !== 'undefined' && REC_SET.has(si)) s += `<br><a href="${SITE}/next/${si+1}.html?p=364">▶ ${esc(name)}が好きな人におすすめの趣味を見る</a>`;
  s += `</p>`;
  s += `\n<h2>よくある質問</h2>\n<dl class="faq2">`;
  faq.forEach(q => { s += `<dt>${esc(q[0])}</dt><dd>${esc(q[1])}</dd>`; });
  s += `</dl>\n</div>`;
  s += `\n<a class="cta" href="${SITE}/?p=365">▶ まったく新しい趣味を診断してもらう<small>全${HOBBIES.length}種から、神様が見抜きます(無料・3分)</small></a>`;
  s += `\n<footer>監修:導師真ショウ(国家資格キャリアコンサルタント)<br><a href="${SITE}/about.html">シュミネーターとは</a> ・ <a href="${SITE}/zukan.html">趣味図鑑</a><br><a href="${SITE}/">シュミネーター</a>は、全${HOBBIES.length}種からあなたに眠る趣味を見抜く無料の診断ゲームです。</footer>`;
  s += `\n</div><a class="fab" href="${SITE}/?p=366">🔮 趣味を診断する</a></body></html>`;
  return s.replace('<style>' + STYLE + '</style>', '<style>' + STYLE + REC_CSS + '</style>');
}

// ============================================================
//  季節ページ（season-spring/summer/autumn/winter.html）
//  ------------------------------------------------------------
//  「夏 趣味」「冬 趣味」は毎年必ず検索される定番語。
//  キーワードの自動判定は精度が出ない（靴磨きが秋、卓球が冬になった）ので、
//  データベースから手で選んで並べている。
// ============================================================
const SEASONS = [
  { slug:'spring-hobbies', name:'春', months:'3〜5月',
    title:'春に始める趣味{N}選', h1:'春に始める趣味{N}選｜外に出たくなる季節の、今しかできないこと',
    lead:'春だけの景色があり、春に始めると夏に効くものがあります。季節で選ぶという探し方です。',
    intro:'趣味を「自分に合うかどうか」で選ぶと迷いますが、<b>「いまの季節に合うかどうか」</b>で選ぶと決まります。春は一年でいちばん外に出やすく、しかも<b>植えたものが夏に育つ</b>季節です。<br><br>ここでは、春にしかできないこと、春だから気持ちいいこと、そして春に始めると先で効くことに分けて紹介します。',
    blocks:[
      { h:'春にしかできないこと', t:'この時期を逃すと、次は一年後です。',
        items:['花見めぐり','山菜採り','潮干狩り','磯遊び・潮干狩り','果物狩り','青春18きっぷ旅','野草・雑草観察','押し花づくり'] },
      { h:'外に出たくなる季節だから', t:'暑くも寒くもない数週間は、屋外の趣味を試すのにいちばん向いています。',
        items:['低山ハイキング','チェアリング','野鳥観察','水彩スケッチ','坂道・階段めぐり','ジオキャッシング','ロングライド','路上園芸観察'] },
      { h:'いま始めると、夏に効くもの', t:'春に仕込んだものが、夏に返ってきます。育てる系の趣味は始める時期で結果が変わります。',
        items:['ベランダ菜園','多肉植物','メダカ飼育','ビオトープづくり','カブトムシ・クワガタ飼育','ぬか床づくり','しいたけ栽培','苔テラリウム'] }
    ] },
  { slug:'summer-hobbies', name:'夏', months:'6〜8月',
    title:'夏にやりたい趣味{N}選', h1:'夏にやりたい趣味{N}選｜水と、夜と、避暑のあいだで',
    lead:'夏は水辺が最高に気持ちよく、そして夜が面白い季節です。暑さから逃げる趣味もあわせて紹介します。',
    intro:'夏の趣味は<b>「水に入るか、夜に出るか、涼しい場所にこもるか」</b>のどれかです。<br><br>どれを選んでも夏らしいのに、体験はまるで違います。暑さに強い人は水と夜へ、苦手な人は室内へ。両方載せてあります。',
    blocks:[
      { h:'夏にしかできないこと', t:'夏の風物詩は、その数週間にしか存在しません。',
        items:['花火大会めぐり','ホタル観賞','カブトムシ・クワガタ飼育','かき氷めぐり','昆虫標本づくり','盆踊り・祭り参加','海藻おしば','ビーチコーミング'] },
      { h:'水と遊ぶ', t:'一年でこの時期だけ、水が味方になります。泳ぐ、浮かぶ、探す——関わり方はいくつもあります。',
        items:['シュノーケリング','SUP','カヤック','サーフィン','大人の水泳','渓流釣り','ガサガサ(水辺採集)','沢登り'] },
      { h:'夜が面白い', t:'日が落ちてからが本番の趣味です。暑い昼を避けて、夜に動くという手があります。',
        items:['星空観察','天体写真','月面観察','フィールドレコーディング','工場夜景鑑賞','何もしない散歩'] },
      { h:'暑さから逃げて、室内で', t:'外に出ない夏の過ごし方です。エアコンの効いた部屋でしかできないことをやる、という選択。',
        items:['水草アクアリウム','海外ドラマ一気見','ジグソーパズル','深夜アニメ追い','ジオラマ制作','複雑系折り紙'] }
    ] },
  { slug:'autumn-hobbies', name:'秋', months:'9〜11月',
    title:'秋に始める趣味{N}選', h1:'秋に始める趣味{N}選｜夜が長くなる季節の、こもり方と出かけ方',
    lead:'秋は外が気持ちよく、しかも夜が長い。出かける趣味とこもる趣味の両方が成立する、いちばん贅沢な季節です。',
    intro:'秋の面白さは、<b>外も中も両方いい</b>ことです。日中は屋外がちょうどよく、日が落ちてからは室内の時間が長い。<br><br>そして秋は、<b>冬と春に向けて仕込む</b>季節でもあります。いま始めておくと、半年後に返ってくるものがあります。',
    blocks:[
      { h:'秋にしかできないこと', t:'色づく数週間と、実りの季節にだけあるものです。',
        items:['紅葉狩り','きのこ観察','木の実・ドングリ採集','果物狩り','月面観察','天然記念物めぐり','羽根ひろい','川原の石拾い'] },
      { h:'夜が長くなるから', t:'日が短くなるぶん、室内の時間が増えます。長い夜に向いている趣味です。',
        items:['スロー読書','ミステリー小説','SF小説','歴史・時代小説','ウイスキー飲み比べ','日本茶を淹れる','ノンフィクション読書','ジャーナリング手帳'] },
      { h:'冬と春に向けて仕込む', t:'秋に仕込んだものは、冬や春に形になります。時期を外すと一年待つことになる趣味です。',
        items:['味噌づくり','干物づくり','チューリップ球根栽培','草木染め','かぎ針編み','ドライフラワーづくり','ジャムづくり','ピクルスづくり'] }
    ] },
  { slug:'winter-hobbies', name:'冬', months:'12〜2月',
    title:'冬にやりたい趣味{N}選', h1:'冬にやりたい趣味{N}選｜雪と、あたたまるものと、こもって深めるもの',
    lead:'冬にしかない景色があり、冬にしか気持ちよくない温度があり、そして冬は何かを深めるのに向いています。',
    intro:'冬の趣味は<b>「寒さの中に出ていく」か「あたたまる」か「こもる」か</b>に分かれます。<br><br>雪と氷は冬にしか存在しません。一方で、家から出ない時間が長い季節でもあるので、<b>手を動かして深める趣味</b>がいちばん進むのも冬です。',
    blocks:[
      { h:'冬にしかできないこと', t:'雪と氷は、この数か月にしか存在しません。',
        items:['雪の結晶観察','ワカサギ釣り','スノーシュー','スノーボード','アイススケート','流氷ウォッチング','雪まつり・氷の祭典めぐり','イルミネーションめぐり','クリスマスマーケットめぐり'] },
      { h:'あたたまる', t:'寒いからこそ効く趣味です。冬にいちばん気持ちがいいものを集めました。',
        items:['サウナめぐり','銭湯めぐり','秘湯めぐり','温活','入浴剤コレクション','テントサウナ','スープ研究','チャイ研究'] },
      { h:'こもって、深める', t:'外に出ない時間が長いぶん、手を動かす趣味がいちばん進みます。春までに形になります。',
        items:['かぎ針編み','刺し子','ジグソーパズル','大人のピアノ','編みぐるみ','和綴じ製本','デジタルイラスト','ペン習字'] }
    ] }
];
// いま流行っている趣味（年1回見直す。出典は各ブロックの説明に記載）
const TREND = { slug:'trend-hobbies', name:'流行', months:'2026〜2027年',
  p:[374,375,376,377],
  title:'いま流行っている趣味{N}選【2026-2027年版】', h1:'いま流行っている趣味{N}選【2026-2027年版】｜日本と世界で伸びている「やること」',
  lead:'2026年に日本と世界で伸びた趣味と、2027年に伸びると予測されている趣味を、調査レポートと検索データから集めました。流行の理由と、どう深くなっていくかもあわせて紹介します。',
  meta:'いま流行っている趣味と2027年の予測を、日経トレンディのヒット商品、Pinterestのトレンドレポート、Eventbriteの調査などから集めました。シール交換、平成プリ、かぎ針編み、刺繍、麻雀、ランニングクラブなど。',
  intro:'2026年の趣味の流行には、はっきりした共通点があります。<b>画面から離れて、手を動かすこと</b>と、<b>人と同じ場所で過ごすこと</b>です。<br><br>日本ではシール交換やガチャ、平成のプリが「大人の遊び」として戻ってきました。海外では編み物や刺繍のような、いわゆる「おばあちゃんの趣味」が若い世代で伸びています(Pinterestの2026年趣味トレンドでは、刺し子の検索が前年比で約16倍)。<br><br>流行は入口にすぎません。ここでは、それぞれの趣味が<b>続けるとどう深くなっていくか</b>まで載せています。',
  related:[['shinnen-hobbies',NY+'年に始めたい趣味'],['spring-hobbies','春の趣味'],['summer-hobbies','夏の趣味'],['autumn-hobbies','秋の趣味'],['winter-hobbies','冬の趣味'],['sagasu.html?p=387','条件をならべて探す']],
  faq:total => [
    ['2027年に流行りそうな趣味は?', 'Pinterestの2027年予測では、友人と家に集まって手芸やパズル、ボードゲームをする夜、レコードやカセットなど形のあるものを集めること、鍛冶やチーズづくりを習いに行く旅などが挙がっています。予測なので、必ず流行るとは限りません。'],
    ['2026年に流行っている趣味は?', `日本ではシール交換、ガチャ、平成プリ、バッグチャームづくり、ピックルボールなど。海外ではかぎ針編みや刺繍などの手芸、麻雀、ランニングクラブが伸びています。このページでは${total}種を紹介しています。`],
    ['流行の趣味を始めても、すぐ飽きませんか?', '流行は始めるきっかけとしては優秀です。飽きるかどうかは、趣味そのものより「どこまで深まったか」で決まることが多いです。各趣味に、続けるとどう深まるかを3段階で載せています。'],
    ['自分に合う趣味が分かりません', `質問に答えるだけの趣味診断があります。全${HOBBIES.length}種の中から、あなたに眠っている趣味を見抜きます。無料・登録不要・3分ほどです。`]
  ],
  blocks:[
    { h:'2027年に伸びると予測されていること', t:'Pinterestが2026年12月に発表した2027年のトレンド予測では、友人と家に集まって手を動かす夜（ジャーナリングの会の保存数が前年比+250%、パズルの夜が+170%）、レコードなど「手に取れるもの」（レコードプレーヤーへのクリックが+165%）、技を習いに行く旅、行き先を決めない寄り道が挙がっています。伸び率は人数ではなく、Pinterest上の動きです。',
      items:['ジャーナリング手帳','ジグソーパズル','ボードゲーム会','レコード収集','カセットテープ収集','レトロゲーム収集','チーズづくり','道の駅スタンプラリー'] },
    { h:'日本でいま流行っていること', t:'日経トレンディの2026年ヒット商品や、Z世代のトレンド調査で上位に入ったものです。平成の遊びが大人の趣味として戻ってきています。',
      items:['シール交換','ガチャガチャ巡り','スクイーズ集め','プリ(プリクラ)を撮る','シル活(シルバニアファミリー)','バッグチャームづくり','ピックルボール','長距離ウォーク(山手線一周など)','オールドコンデジ','Vlogを撮る'] },
    { h:'世界で伸びている「手を動かす」趣味', t:'Pinterestの2026年趣味トレンドレポートでは、刺繍・刺し子・陶芸などの検索が大きく伸びました。海外では「おばあちゃんの趣味」と呼ばれ、若い世代に広がっています。',
      items:['かぎ針編み','フランス刺繍','刺し子','ポーセラーツ','手びねり陶芸','鍛冶(ブラックスミス)','スクラップブッキング','シーリングスタンプ(封蝋)','文通','タフティング'] },
    { h:'画面から離れて、人と会う', t:'イベント予約サービスEventbriteの2026年調査では、ランニングと交流を組み合わせたイベントや、自然の中で過ごす催しが伸びています。',
      items:['ランニングクラブ','麻雀','パデル','ラフティング','野鳥観察','森林浴'] },
    { h:'家で深める、ととのえる', t:'家の中で、手作りや記録の時間を楽しむ趣味も伸びています。',
      items:['おうちカフェ(ホームバリスタ)','キッチンハーブ栽培','コンブチャづくり','押し花づくり','タロットカード','西洋占星術を学ぶ','読書記録ノート','スケールモデル(車・飛行機)'] }
  ] };

// 年始の「今年こそ新しい趣味を」向け。年の数字は NY で自動
const NEWYEAR = { slug:'shinnen-hobbies', name:'新年', months:'1月', p:[492,493,494,495],
  title:`${NY}年に始めたい趣味{N}選`, h1:`${NY}年に始めたい趣味{N}選｜「今年こそ」を続けるための選び方`,
  lead:'「今年こそ趣味を見つけたい」という人へ。1月に始めやすく、1年後に何かが残る趣味を、続け方のコツと一緒に紹介します。',
  meta:`${NY}年こそ新しい趣味を始めたい人へ。お金をかけずに今日できるもの、冬に家で深めるもの、1年後に形に残るもの、人と会えるものに分けて紹介。国家資格キャリアコンサルタントが、三日坊主にしない始め方も解説します。`,
  intro:'新年に趣味を始めたい人の<b>47%は「始めたい趣味が分からず、いま探している」</b>状態だった、という調査があります。趣味を始めたいと思ってから<b>1年以上たっている人も約67%</b>いました（<a href="https://prtimes.jp/main/html/rd/p/000000073.000004355.html" target="_blank" rel="noopener">Funmee!!編集部、2017年、20〜50代の約400人</a>）。<br><br>つまり、見つからないのはあなただけではありません。足りないのはやる気より、<b>選択肢と、小さな始め方</b>です。',
  extra:`<h2>三日坊主にしない、3つの決め方</h2><ol style="padding-left:1.3em;font-size:14.5px;line-height:1.9">
<li><b>「いつ・どこで」を先に決める。</b>「ギターを頑張る」より「日曜の夜、寝る前に10分」のほうが、体が先に動きます。</li>
<li><b>最初の1か月は、道具を増やさない。</b>いちばん安い1つで試して、続いたらごほうびに買い足します。</li>
<li><b>合わなければ、替えていい。</b>やめるのは失敗ではなく、好みが1つ分かったということ。2月に別の趣味へ移っても「今年始めた」ことに変わりはありません。</li></ol>`,
  related:[['winter-hobbies','冬の趣味'],['trend-hobbies','いま流行っている趣味'],['beginner-hobbies','初心者向けの趣味'],['shumi-ga-nai','趣味がない人へ'],['cheap-list','お金をかけない趣味'],['sagasu.html?p=387','条件をならべて探す']],
  faq:total => [
    ['新年に始めるのにおすすめの趣味は?', `今日から0円でできるもの（朝ウォーキング、俳句など）、冬に家で深めるもの（かぎ針編み、ジグソーパズルなど）、1年後に形に残るもの（読書記録ノート、味噌づくりなど）、人と会えるもの（ランニングクラブ、ボードゲーム会など）に分けて、${total}種を紹介しています。`],
    ['いつも三日坊主で終わります', '目標より先に「いつ・どこでやるか」を決めること、最初の1か月は道具を増やさないこと、合わなければ替えていいと決めておくこと。この3つで、続くかどうかはかなり変わります。'],
    ['自分に合う趣味が分かりません', `質問に答えるだけの趣味診断があります。全${HOBBIES.length}種の中から、あなたに眠っている趣味を1つ見抜きます。無料・登録不要・3分ほどです。`]
  ],
  blocks:[
    { h:'今日から、ほぼ0円で始められる', t:'買い物も予約も要りません。休みのうちに1回やってみるのがいちばん早い始め方です。',
      items:['朝ウォーキング','俳句','空を見上げる習慣','ストレッチ・柔軟','ご近所の店を開拓する','マイクロ習慣づくり','何もしない散歩','スロー読書'] },
    { h:'冬のあいだに、家でじっくり深める', t:'寒くて外に出にくい1〜2月は、手を動かす趣味がいちばん進みます。春には1つ形になっています。',
      items:['かぎ針編み','ジグソーパズル','大人のピアノ','フランス刺繍','天然酵母パン','デジタルイラスト','書道','おうちカフェ(ホームバリスタ)'] },
    { h:'1年後に、形になって残る', t:'少しずつ積み重なるものは、年末に見返したときの満足がまるで違います。',
      items:['読書記録ノート','ジャーナリング手帳','味噌づくり','御朱印集め','ベランダ菜園','水彩スケッチ','観葉植物ライフ','フィルムカメラ'] },
    { h:'人と会う回数が増える', t:'集まる日が決まっている趣味は、意志の力がなくても続きます。',
      items:['ランニングクラブ','ボードゲーム会','麻雀','合唱','バドミントン','フットサル'] },
    { h:'体から変えていく', t:'教室やジムの体験は、予約した日が締め切りになります。迷ったら、体験を1つだけ予約してしまうのも手です。',
      items:['ヨガ','ピラティス','大人の水泳','低山ハイキング','ボルダリング','ストリートダンス'] }
  ] };

function seasonPage(cfg) {
  const url = `${SITE}/${cfg.slug}.html`;
  const byName = {}; HOBBIES.forEach((h, i) => { byName[h[0]] = i; });
  const blocks = cfg.blocks.map(b => ({
    h: b.h, t: b.t,
    items: b.items.map(n => byName[n]).filter(i => i !== undefined).map(i => ({ h: HOBBIES[i], j: i }))
  })).filter(b => b.items.length >= 3);
  const total = blocks.reduce((a, b) => a + b.items.length, 0);
  cfg = Object.assign({}, cfg, { title: cfg.title.replace('{N}', total), h1: cfg.h1.replace('{N}', total) });
  const missing = cfg.blocks.flatMap(b => b.items).filter(n => byName[n] === undefined);
  if (missing.length) console.warn(`  ${cfg.name}: データにない趣味名 ${missing.length}件 →`, missing.join('、'));

  const P = cfg.p || [370, 371, 372, 373];
  const faq = cfg.faq ? cfg.faq(total) : [
    [`${cfg.name}に始めるのにおすすめの趣味は?`, `${cfg.months}に向いている趣味を${total}種類、「${cfg.blocks.map(b=>b.h).join('」「')}」に分けて紹介しています。全${HOBBIES.length}種の趣味データベースから選びました。`],
    [`季節で趣味を選ぶ意味はありますか?`, `あります。同じ趣味でも、始める季節によって最初の体験がまったく変わります。屋外の趣味は気候がそのまま楽しさに直結しますし、育てる・仕込む系の趣味は始める時期を外すと一年待つことになります。`],
    [`自分に合うものが分かりません`, `質問に答えるだけの趣味診断があります。全${HOBBIES.length}種の中から、あなたに眠っている趣味を1つ見抜きます。無料・登録不要・3分ほどです。`]
  ];
  const faqld = `<script type="application/ld+json">${JSON.stringify({
    "@context":"https://schema.org","@type":"FAQPage","mainEntity":faq.map(q=>({"@type":"Question","name":q[0],"acceptedAnswer":{"@type":"Answer","text":q[1]}}))})}</script>`;
  const artld = `<script type="application/ld+json">${JSON.stringify({
    "@context":"https://schema.org","@type":"Article","headline":cfg.h1,
    "author":{"@type":"Person","name":"導師真ショウ","jobTitle":"国家資格キャリアコンサルタント"},
    "publisher":{"@type":"Organization","name":"シュミネーター"},
    "description":cfg.lead,"inLanguage":"ja","mainEntityOfPage":url})}</script>`;

  let s = head(`${cfg.title}｜シュミネーター`, cfg.meta || `${cfg.lead} 全${HOBBIES.length}種の趣味データベースから、${cfg.name}(${cfg.months})に向いているものを選びました。`, url, artld + faqld);
  s += `\n<p class="crumb"><a href="${SITE}/zukan.html">趣味図鑑</a> › ${esc(cfg.title)}</p>`;
  s += `\n<a class="cta-top" href="${SITE}/?p=${P[0]}">▶ 自分に合う趣味を診断してもらう<small>質問に答えるだけ・3分・無料・全${HOBBIES.length}種から</small></a>` + GACHA_CTA + (cfg.slug === 'shinnen-hobbies' ? '' : NY_CTA);
  s += `\n<div class="card"><h1>${esc(cfg.h1)}</h1><div class="rule"></div>`;
  s += `\n<p class="desc">${esc(cfg.lead)}</p>`;
  s += `\n<p style="font-size:14.5px">${cfg.intro}</p>` + (cfg.extra || '');
  blocks.forEach(b => {
    s += `\n<div class="rsec"><h2>${esc(b.h)}</h2><p class="rlead">${esc(b.t)}</p><div class="llist">`;
    b.items.forEach(o => {
      const h = o.h, cores = Object.entries(h[3]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]);
      const vd = (VIDEOS[h[0]] && VIDEOS[h[0]].v && VIDEOS[h[0]].v[0]) ? VIDEOS[h[0]].v[0] : null;
      s += `<a class="litem" href="${SITE}/hobby/${o.j+1}.html?p=${P[1]}"><div class="lrow">`
        + (vd ? `<img class="lthumb" loading="lazy" src="https://i.ytimg.com/vi/${esc(vd.id)}/mqdefault.jpg" alt="${esc(h[0])}の動画">` : `<div class="lthumb lnoimg">🔮</div>`)
        + `<div class="lbody"><b>${esc(h[0])}</b><span class="lchips">${cores.map(c=>`<i>${esc(c)}</i>`).join("")}</span>`
        + `<span class="ldesc">${esc(h[5])}</span></div></div>`
        + (h[15] ? `<span class="ldeep">▸ ${esc(h[15][2])}</span>` : '') + `</a>`;
    });
    s += `</div></div>`;
  });
  s += themeKitsHtml(blocks.flatMap(b => b.items.map(o => o.j)), '道具から始めるなら（はじめての一式）', 4);
  s += themeStepsHtml(blocks.flatMap(b => b.items.map(o => o.j)), '体験・講座から始めるなら');
  if (cfg.related) s += `\n<h2>ほかの切り口から探す</h2><div class="rmore">`
    + cfg.related.map(x => `<a href="${SITE}/${x[0].includes('.') ? x[0] : x[0] + '.html'}">${esc(x[1])}</a>`).join('') + `</div>`;
  else s += `\n<h2>ほかの季節から探す</h2><div class="rmore">`
    + SEASONS.filter(x => x.slug !== cfg.slug).map(x => `<a href="${SITE}/${x.slug}.html">${esc(x.name)}の趣味</a>`).join('')
    + `<a href="${SITE}/trend-hobbies.html">いま流行っている趣味</a><a href="${SITE}/shinnen-hobbies.html">${NY}年に始めたい趣味</a></div>`;
  s += `\n<h2>よくある質問</h2>\n<dl class="faq2">`;
  faq.forEach(q => { s += `<dt>${esc(q[0])}</dt><dd>${esc(q[1])}</dd>`; });
  s += `</dl>\n</div>`;
  s += `\n<a class="cta" href="${SITE}/?p=${P[2]}">▶ あなたに眠っている趣味を診断する<small>全${HOBBIES.length}種から、神様が見抜きます(無料・3分)</small></a>`;
  s += `\n<footer>監修:導師真ショウ(国家資格キャリアコンサルタント)<br><a href="${SITE}/about.html">シュミネーターとは</a> ・ <a href="${SITE}/zukan.html">趣味図鑑</a><br><a href="${SITE}/">シュミネーター</a>は、全${HOBBIES.length}種からあなたに眠る趣味を見抜く無料の診断ゲームです。</footer>`;
  s += `\n</div><a class="fab" href="${SITE}/?p=${P[3]}">🔮 趣味を診断する</a></body></html>`;
  return s.replace('<style>' + STYLE + '</style>', '<style>' + STYLE + REC_CSS + '</style>');
}



// ============================================================
//  「こんな趣味ない？」条件検索ページ（sagasu.html）
//  ------------------------------------------------------------
//  本人の実際の問い（「運動不足なんだけど、飽きずに1人でも続けられて、
//  お金のかからない趣味ってない？」）をそのまま入力できる検索。
//  ・サーバーを持たないので、解析はブラウザ内の辞書で照合する
//  ・**絞り込まない**。当てはまる条件の数でランク付けして段階で見せるので、
//    条件をいくつ足してもゼロ件にならず、
//    「どれを諦めれば選択肢が広がるか」も同時に分かる
//  ・気質6軸[9]はバッチごとに基準がブレていて使えないので、
//    「ひとりで」の判定は魅力の核「繋がる」で行う（検証済み）
// ============================================================
const COND_DEFS = [
  // [id, ラベル, 種別, 拾う語（文字列＝部分一致／配列＝両方そろったら成立）, 打ち消す語]
  // --- したいこと（入口） ---
  ['g1','運動不足',      'want', ['運動不足','体を動か','体にいい','体にもいい','運動し','運動が足り','体力','鈍っ','なまっ','痩せ','ダイエット','太っ','筋肉'],
                                 ['運動は無理','運動が無理','運動は苦手','運動したくな','体を動かすのは無理','体を動かしたくな']],
  ['g2','疲れをとりたい', 'want', ['疲れ','癒','リラックス','ストレス','落ち着','ゆっくり','安ら','気分転換','リフレッシュ','メンタル'], []],
  ['g3','頭を使いたい',   'want', ['頭を使','頭使','考える','退屈','刺激がほ','知的','学び','賢く','ボケ防止','脳'],
                                 ['頭は使いたくな','頭を使わ']],
  ['g4','何か作りたい',   'want', ['作りたい','つくりたい','ものづくり','手を動か','制作','自作','創作','DIY','手作り'], []],
  ['g5','人と知り合いたい','want',['人と関わ','人と会','人と話','仲間','友達','ともだち','出会','交流','つながり','寂し','さびし','孤独','ぼっち','コミュニティ'],
                                 ['人と関わりたくな','人と会いたくな','人と話すのは苦手']],
  ['g6','達成感がほしい', 'want', ['達成','やりきり','やり切','充実','手応え','成し遂','やり遂げ'], []],
  ['g7','自信をつけたい', 'want', ['自信','上達','うまくなり','上手くなり','成長','スキル','特技','身につけ','手に職','資格','人に言える'], []],
  ['g8','集めたい',       'want', ['集め','コレク','収集','揃え'], []],
  ['g9','推したい',       'want', ['推し','推せ','応援','夢中になれ','熱中でき'], []],
  ['ga','景色が見たい',   'want', ['景色','自然の','外の空気','旅に','旅行','出かけ','遠くへ','絶景'], []],
  // --- 条件（制約） ---
  ['c1','ひとりでできる', 'cond', ['一人で','1人で','ひとりで','独りで','ソロ','人見知り','人と関わらな','気を使わ'],
                                 ['一人は寂し','ひとりは寂し','一人だと寂し','寂しい','さびしい','孤独']],
  ['c2','人と一緒にやる', 'cond', ['みんなで','複数人','チーム','誰かと','夫婦','家族で','友人と','仲間と'], []],
  ['c3','お金がかからない','cond',['お金がかから','お金のかから','お金かから','金がかから','お金をかけず','お金がな','お金のな','安い','安く','無料','0円','ゼロ円','費用','予算','節約','タダ','出費','金欠','コスパ'],
                                 ['お金はかけ','お金をかけても','予算はある']],
  ['c4','道具がいらない', 'cond', [['道具','いら'],['道具','要ら'],['道具','なし'],['道具','不要'],'手ぶら','買わなくて','買う必要','身ひとつ','何も持た'], []],
  ['c5','家でできる',     'cond', ['家で','室内','部屋で','家から出','インドア','在宅','引きこも','おうち',['外','出たくな'],['外','出られ'],['外','出てな']], []],
  ['c6','外でやる',       'cond', ['外で','屋外','アウトドア','外に出たい','外の空気','外を歩','野外'],
                                 ['外は無理','外に出たくな','外に出られ','外に出てな','外に出る気']],
  ['c7','すきま時間でできる','cond',['すきま','スキマ','短時間','10分','15分','30分','忙し','時間がな','時間が取れ','ちょっとした','細切れ'], []],
  ['c8','休日にじっくり', 'cond', ['じっくり','休日','週末','半日','丸一日','どっぷり','腰を据え'], []],
  ['c9','すぐ始められる', 'cond', ['すぐ始','すぐでき','簡単','初心者','はじめて','初めて','ハードル','手軽','気軽','難しいのは'], []],
  ['ca','飽きずに続けられる','cond',['飽き','続けら','続か','継続','長く','一生','ずっと','長続き','やめちゃ','三日坊主'], []],
  ['cb','静かにできる',   'cond', ['静か','音が出','音を出','うるさ','近所','マンション','アパート'], []],
  ['cg','夜にできる',     'cond', ['夜','深夜','寝る前','仕事のあと','帰宅後'], ['夜景']],
  ['cc','珍しいものがいい','cond',['珍し','変わった','人と違','人と被ら','かぶらな','マイナー','ニッチ','誰も知ら','マニアック','個性的'], []],
  ['cd','定番のものがいい','cond',['定番','王道','メジャー','みんながやって','無難'], []],
  ['ce','形に残る',       'cond', ['形に残','残る','作品','成果物','記録に'], []],
  ['cf','和のものがいい', 'cond', ['和風','日本の伝統','日本文化','和の','伝統','古典'], []]
];

/* 判定の中身。h は [名前,大領域,細領域,核,…] の生データ */
const COND_TEST = {
  g1: h => h[1] === '体を動かす' || (h[3]['躍動']||0) >= 2,
  g2: h => (h[3]['静穏']||0) >= 3,
  g3: h => (h[3]['攻略']||0) >= 3 || (h[3]['深掘']||0) >= 3,
  g4: h => (h[3]['組む']||0) >= 3 || (h[3]['表現']||0) >= 3,
  g5: h => (h[3]['繋がる']||0) >= 3,
  g6: h => (h[3]['達成']||0) >= 3,
  g7: h => (h[3]['上達']||0) >= 3,
  g8: h => (h[3]['収集']||0) >= 3,
  g9: h => (h[3]['推す']||0) >= 3,
  ga: h => (h[7]|0) >= 3 && (h[3]['発見']||0) >= 2,
  c1: h => (h[3]['繋がる']||0) <= 1,
  c2: h => (h[3]['繋がる']||0) >= 3,
  c3: h => (h[8]|0) <= 1,
  c4: h => (h[8]|0) === 0,
  c5: h => (h[7]|0) <= 1,
  c6: h => (h[7]|0) >= 3,
  c7: h => (h[12]|0) <= 1,
  c8: h => (h[12]|0) >= 2,
  c9: h => (h[13]|0) <= 1,
  ca: h => (h[12]|0) >= 3 || (h[13]|0) >= 3,
  cb: h => (h[7]|0) <= 1 && (h[3]['静穏']||0) >= 2,
  cg: h => (h[7]|0) <= 1 && (h[12]|0) <= 2,
  cc: h => (h[10]|0) <= 1,
  cd: h => (h[10]|0) >= 3,
  ce: h => (h[11]|0) >= 3,
  cf: h => (h[14]|0) === 0
};
function sagasuPage() {
  const url = `${SITE}/sagasu.html`;
  /* 条件ごとに、当てはまる趣味の番号を先に計算して埋め込む（ブラウザ側は照合するだけ） */
  const bits = {};
  COND_DEFS.forEach(([id]) => { bits[id] = []; });
  HOBBIES.forEach((h, i) => {
    COND_DEFS.forEach(([id]) => { if (COND_TEST[id](h)) bits[id].push(i); });
  });
  const data = HOBBIES.map((h, i) => [
    h[0], h[1], h[5],
    Object.entries(h[3]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]),
    (h[15] ? h[15][2] : ''),
    ((VIDEOS[h[0]] && VIDEOS[h[0]].v && VIDEOS[h[0]].v[0]) ? VIDEOS[h[0]].v[0].id : ''),
    (h[10]|0)
  ]);
  const defs = COND_DEFS.map(([id,label,kind,kw,ng]) => [id,label,kind,kw,ng||[]]);

  const appld = `<script type="application/ld+json">${JSON.stringify({
    "@context":"https://schema.org","@type":"WebApplication",
    "name":"こんな趣味ない？ 条件から趣味をさがす",
    "applicationCategory":"LifestyleApplication","operatingSystem":"Web",
    "description":`「運動不足で、ひとりでできて、お金のかからない趣味」のように条件を並べて、全${HOBBIES.length}種から探せる無料ツール。`,
    "offers":{"@type":"Offer","price":"0","priceCurrency":"JPY"},
    "inLanguage":"ja","url":url})}</script>`;
  const faq = [
    ['条件をいくつも指定すると0件になりませんか?','なりません。このツールは条件で絞り込むのではなく、当てはまった条件の数で並べ替えています。「4つすべて当てはまる」「3つ当てはまる」と段階で表示されるので、どの条件を諦めれば選択肢が広がるかも同時に分かります。'],
    ['どんな書き方をすればいいですか?','普段の言葉で大丈夫です。「運動不足なんだけど、飽きずに1人でも続けられて、お金のかからない趣味ってない?」のように、そのまま書いてください。読み取った条件はチップとして表示されるので、違っていたら消せます。'],
    ['条件が読み取られませんでした','下に並んでいる条件チップから直接選べます。文章の解析はブラウザの中の辞書で行っているため、表現によっては拾えないことがあります。'],
    [`全部で何種類の趣味から探せますか?`,`全${HOBBIES.length}種類です。一般的な趣味から、日本ではあまり知られていないものまで収録しています。`]
  ];
  const faqld = `<script type="application/ld+json">${JSON.stringify({
    "@context":"https://schema.org","@type":"FAQPage","mainEntity":faq.map(q=>({"@type":"Question","name":q[0],"acceptedAnswer":{"@type":"Answer","text":q[1]}}))})}</script>`;

  const CSS = `
.sa-box{background:var(--washi);color:var(--sumi);border-radius:20px;padding:22px 20px;box-shadow:0 12px 34px rgba(0,0,0,.42)}
.sa-ta{width:100%;min-height:92px;font:500 16px/1.7 "Zen Maru Gothic",sans-serif;color:var(--sumi);background:#fffdf6;border:2px solid #e0d2b0;border-radius:14px;padding:13px 14px;resize:vertical}
.sa-ta:focus{outline:none;border-color:#c79a4a}
.sa-go{display:block;width:100%;margin-top:12px;background:linear-gradient(180deg,#f7be46,#e79a2b);color:#4a2f08;border:none;border-radius:999px;padding:15px;font:800 17px "RocknRoll One",sans-serif;cursor:pointer;box-shadow:0 5px 0 #b9761d}
.sa-go:active{transform:translateY(3px);box-shadow:0 2px 0 #b9761d}
.sa-read{margin:16px 0 0;font-size:13px;color:#7d726a}
.sa-note{margin:12px 0 0;font-size:13.5px;color:#8a6a2f;background:#f6eed8;border-radius:10px;padding:10px 13px;line-height:1.7}
.sa-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
.sa-chip{display:inline-flex;align-items:center;gap:6px;border-radius:999px;padding:7px 13px;font-size:13.5px;font-weight:700;border:1.5px solid transparent;cursor:pointer;background:#efe6cf;color:#6b4a86}
.sa-chip.on{background:#7a4a86;color:#fff}
.sa-chip.want.on{background:#b9557d}
.sa-chip b{font-weight:700}
.sa-chip i{font-style:normal;opacity:.7;font-size:12px}
.sa-palette h4{margin:16px 0 6px;font-size:12.5px;color:#8a7d72;letter-spacing:.06em}
.sa-res{margin-top:22px}
.sa-grp{margin-top:18px}
.sa-grp>h3{font-size:15px;color:#453058;margin:0 0 4px;display:flex;align-items:baseline;gap:8px}
.sa-grp>h3 span{font-size:12.5px;color:#8a7d72;font-weight:400}
.sa-miss{font-size:12.5px;color:#8a6a2f;background:#f6eed8;border-radius:8px;padding:5px 9px;margin:0 0 8px}
.sa-empty{font-size:14px;color:#7d726a;padding:10px 0}`;

  let s = head(`こんな趣味ない？｜条件から趣味をさがす（全${HOBBIES.length}種）｜シュミネーター`,
    `「運動不足で、ひとりでできて、お金のかからない趣味ってない?」——普段の言葉のまま書くと、全${HOBBIES.length}種の中から条件に合うものを探します。無料・登録不要。`,
    url, appld + faqld);
  s = s.replace('<style>' + STYLE + '</style>', '<style>' + STYLE + CSS + '</style>');
  s += `\n<p class="crumb"><a href="${SITE}/zukan.html">趣味図鑑</a> › こんな趣味ない？</p>`;
  s += `\n<div class="card" style="padding-bottom:18px">`;
  s += `\n<h1>こんな趣味ない？</h1>`;
  s += `\n<p class="tagline">条件をならべて、全${HOBBIES.length}種からさがす</p>`;
  s += `\n<div class="rule"></div>`;
  s += `\n<p class="desc" style="margin-bottom:14px">思っていることを、そのまま書いてください。<b>条件をいくつ足しても0件にはなりません。</b>当てはまった数の多い順に並びます。</p>`;
  s += `\n<textarea class="sa-ta" id="saq" placeholder="例）運動不足なんだけど、飽きずに1人でも続けられて、お金のかからない趣味ってない？"></textarea>`;
  s += `\n<button class="sa-go" id="sago">この条件でさがす</button>`;
  s += `\n<p id="sanote" class="sa-note" hidden></p>`;
  s += `\n<div id="saread" class="sa-read" hidden>こう受け取りました（押すと外せます）</div>`;
  s += `\n<div class="sa-chips" id="saon"></div>`;
  s += `\n<div class="sa-palette">`;
  s += `\n<h4>したいこと</h4><div class="sa-chips" id="sapw"></div>`;
  s += `\n<h4>条件</h4><div class="sa-chips" id="sapc"></div>`;
  s += `\n</div></div>`;
  s += `\n<div class="sa-res" id="sares"></div>`;
  s += `\n<a class="cta" href="${SITE}/?p=380">▶ 迷ったら、神様に見抜いてもらう<small>質問に答えるだけ・3分・無料・全${HOBBIES.length}種から</small></a>`;
  s += `\n<p style="text-align:center;margin:10px 0 0"><a href="${SITE}/random.html?p=381" style="color:var(--sakura);font-size:14px">🎲 ランダムに1つ引く</a> ・ <a href="${SITE}/zukan.html?p=382" style="color:var(--sakura);font-size:14px">趣味図鑑(全${HOBBIES.length}種)</a></p>`;
  s += `\n<div class="card" style="margin-top:18px"><h2>よくある質問</h2><dl class="faq2">`;
  faq.forEach(q => { s += `<dt>${esc(q[0])}</dt><dd>${esc(q[1])}</dd>`; });
  s += `</dl></div>`;
  s += `\n<footer>監修:導師真ショウ(国家資格キャリアコンサルタント)<br><a href="${SITE}/about.html">シュミネーターとは</a> ・ <a href="${SITE}/zukan.html">趣味図鑑</a><br><a href="${SITE}/">シュミネーター</a>は、全${HOBBIES.length}種からあなたに眠る趣味を見抜く無料の診断ゲームです。</footer>`;
  s += `\n</div>`;
  s += `\n<script>
var D=${JSON.stringify(data)};
var DEF=${JSON.stringify(defs)};
var BITS=${JSON.stringify(bits)};
var SITE=${JSON.stringify(SITE)};
var LAB={},KIND={};DEF.forEach(function(d){LAB[d[0]]=d[1];KIND[d[0]]=d[2];});
var on=[];
function parse(t){
  var hit=[];
  DEF.forEach(function(d){
    for(var j=0;j<(d[4]||[]).length;j++){ if(t.indexOf(d[4][j])>=0) return; }   /* 打ち消し語があれば採用しない */
    for(var i=0;i<d[3].length;i++){
      var k=d[3][i];
      if(typeof k==='string'){ if(t.indexOf(k)>=0){hit.push(d[0]);return;} }
      else { var all=true; for(var m=0;m<k.length;m++){ if(t.indexOf(k[m])<0){all=false;break;} } if(all){hit.push(d[0]);return;} }
    }
  });
  return hit;
}
function chip(id,active){
  return '<button class="sa-chip '+KIND[id]+(active?' on':'')+'" data-id="'+id+'">'+(active?'✓ ':'＋ ')+LAB[id]+'</button>';
}
function paint(){
  document.getElementById('saread').hidden = on.length===0;
  document.getElementById('saon').innerHTML = on.map(function(id){return chip(id,true);}).join('');
  ['want','cond'].forEach(function(k){
    var el=document.getElementById(k==='want'?'sapw':'sapc');
    el.innerHTML = DEF.filter(function(d){return d[2]===k && on.indexOf(d[0])<0;}).map(function(d){return chip(d[0],false);}).join('');
  });
  render();
  try{ history.replaceState(null,'', on.length? '?c='+on.join(',') : location.pathname); }catch(e){}
}
function render(){
  var box=document.getElementById('sares');
  if(!on.length){ box.innerHTML=''; return; }
  var score=new Array(D.length).fill(0), miss={};
  on.forEach(function(id){ var b=BITS[id]||[]; for(var i=0;i<b.length;i++) score[b[i]]++; });
  var groups={};
  for(var i=0;i<D.length;i++){ if(score[i]>0){ (groups[score[i]]=groups[score[i]]||[]).push(i); } }
  var out='';
  /* 条件が1〜2個だと数百件出て役に立たない。
     足すと「20〜80件くらい」に落ち着くチップを3つ選んで勧める。 */
  if(true){
    var base={}; for(var i=0;i<D.length;i++) if(score[i]===on.length) base[i]=1;
    var baseN=Object.keys(base).length;
    var cand=[];
    DEF.forEach(function(d){
      if(on.indexOf(d[0])>=0) return;
      var b2=BITS[d[0]]||[], k=0;
      for(var j=0;j<b2.length;j++) if(base[b2[j]]) k++;
      if(k>=8) cand.push([d[0],k]);
    });
    cand.sort(function(a,b){ return Math.abs(a[1]-40)-Math.abs(b[1]-40); });
    if(baseN>60 && cand.length){
      out += '<div class="card sa-grp"><h3>もう少し絞りませんか <span>いま'+baseN+'件</span></h3>'
        + '<p class="sa-miss">条件を1つ足すだけで、ぐっと選びやすくなります。</p><div class="sa-chips">'
        + cand.slice(0,4).map(function(c){ return '<button class="sa-chip '+KIND[c[0]]+'" data-id="'+c[0]+'">＋ '+LAB[c[0]]+' <i>'+c[1]+'件</i></button>'; }).join('')
        + '</div></div>';
    }
  }
  for(var n=on.length;n>=Math.max(1,on.length-2);n--){
    var g=groups[n]; if(!g||!g.length) continue;
    g.sort(function(a,b){ return (D[b][6]-D[a][6]) || (a-b); });
    var head2;
    if(n===on.length){
      head2 = (on.length===1)
        ? '<h3>「'+LAB[on[0]]+'」に当てはまる <span>'+g.length+'件</span></h3>'
        : '<h3>'+n+'つすべてに当てはまる <span>'+g.length+'件</span></h3>';
    } else {
      head2 = '<h3>'+n+'つ当てはまる <span>'+g.length+'件・条件を1つゆるめると増えます</span></h3>';
    }
    out += '<div class="card sa-grp">'+head2;
    if(n===on.length-1){
      var lacking={};
      g.slice(0,40).forEach(function(i){ on.forEach(function(id){ if((BITS[id]||[]).indexOf(i)<0) lacking[id]=(lacking[id]||0)+1; }); });
      var top=Object.keys(lacking).sort(function(a,b){return lacking[b]-lacking[a];})[0];
      if(top) out += '<p class="sa-miss">この中の多くは「'+LAB[top]+'」だけ外れています。</p>';
    }
    out += '<div class="llist">';
    g.slice(0,24).forEach(function(i){
      var d=D[i];
      out += '<a class="litem" href="'+SITE+'/hobby/'+(i+1)+'.html?p=383"><div class="lrow">'
        + (d[5] ? '<img class="lthumb" loading="lazy" src="https://i.ytimg.com/vi/'+d[5]+'/mqdefault.jpg" alt="">' : '<div class="lthumb lnoimg">🔮</div>')
        + '<div class="lbody"><b>'+d[0]+'</b><span class="lchips">'+d[3].map(function(c){return '<i>'+c+'</i>';}).join('')+'</span>'
        + '<span class="ldesc">'+d[2]+'</span></div></div>'
        + (d[4] ? '<span class="ldeep">▸ '+d[4]+'</span>' : '') + '</a>';
    });
    out += '</div>';
    if(g.length>24) out += '<p class="sa-empty">ほかに'+(g.length-24)+'件あります。条件を足すと絞れます。</p>';
    out += '</div>';
  }
  box.innerHTML = out || '<div class="card"><p class="sa-empty">当てはまるものが見つかりませんでした。条件を減らしてみてください。</p></div>';
}
document.addEventListener('click',function(e){
  var b=e.target.closest ? e.target.closest('.sa-chip') : null;
  if(!b) return;
  var id=b.getAttribute('data-id');
  var k=on.indexOf(id);
  if(k>=0) on.splice(k,1); else on.push(id);
  paint();
});
document.getElementById('sago').addEventListener('click',function(){
  var t=document.getElementById('saq').value||'';
  var hit=parse(t);
  var added=0;
  hit.forEach(function(id){ if(on.indexOf(id)<0){ on.push(id); added++; } });
  var note=document.getElementById('sanote');
  if(!t.trim()){
    note.hidden=false; note.innerHTML='まず、いま思っていることを書いてみてください。うまく書けないときは、下のチップから選んでも大丈夫です。';
  }else if(!hit.length){
    note.hidden=false; note.innerHTML='その言い方からは条件を読み取れませんでした。<b>下のチップから選んでください。</b>（言葉の辞書は少しずつ増やしています）';
  }else if(!added){
    note.hidden=false; note.innerHTML='読み取った条件は、すでに選ばれています。';
  }else{ note.hidden=true; }
  paint();
  if(window.goatcounter&&window.goatcounter.count) window.goatcounter.count({path:'sagasu-search',event:true});
  var r=document.getElementById('sares'); if(r&&on.length) r.scrollIntoView({behavior:'smooth',block:'start'});
});
document.getElementById('saq').addEventListener('keydown',function(e){ if((e.metaKey||e.ctrlKey)&&e.key==='Enter') document.getElementById('sago').click(); });
(function(){
  var m=(location.search.match(/[?&]c=([^&]+)/)||[])[1];
  if(m) on=decodeURIComponent(m).split(',').filter(function(x){return LAB[x];});
  paint();
})();
</script>`;
  s += `\n<a class="fab" href="${SITE}/?p=384">🔮 趣味を診断する</a></body></html>`;
  return s;
}


// ---------- 出力 ----------`;
// ============================================================
//  英語版 Hobbinator（en/ 以下）
//  ------------------------------------------------------------
//  hobbies_en.js に訳がある趣味だけ en/hobby/N.html を作る（N は日本語版と同じ番号）。
//  日本語版の個別ページとは hreflang で相互に結ぶ。
// ============================================================
const AMAZON_US_TAG = 'hobbinator-20';
// Viator（体験予約）のパートナーID。Viator Partner Program に登録して「P00」で始まるIDをもらったらここに入れる。
// 入れると、日本の趣味（茶道・書道・金継ぎなど）の英語ページに「Try it in Japan」の体験予約の枠が出る。空なら枠ごと出ない。
const VIATOR_PID = 'P00338757';
const VIATOR_MCID = '42383';   // Viatorのアフィリエイト共通の値（リンク作成画面で違う値が出たらそちらに合わせる）
const viatorTag = u => u + (u.includes('?') ? '&' : '?') + `pid=${VIATOR_PID}&mcid=${VIATOR_MCID}&medium=link`;
const viatorUrl = kw => viatorTag('https://www.viator.com/searchResults/all?text=' + encodeURIComponent(kw));
// 日本の趣味 → 体験の探し先。q＝旅行者が使う言葉で検索（2026-12-24にViatorで体験があるのを確かめたもの）、u＝Viatorの分類ページ。載っていない趣味には出さない
const VJ = 'https://www.viator.com/Japan-tours/', VC = {
  craft: ['Browse craft workshops in Japan', VJ + 'Craft-Classes/d16-g26051-c33939'], paint: ['Browse painting classes in Japan', VJ + 'Painting-Classes/d16-g26051-c32009'],
  cook: ['Browse cooking classes in Japan', VJ + 'Cooking-Classes/d16-g6-c19'], stage: ['Browse theater shows in Japan', VJ + 'Theater-Shows-and-Musicals/d16-g11-c44'],
  sword: ['Browse samurai sword classes in Japan', VJ + 'Swordsmanship-Classes/d16-tag21553'] };
const VIATOR_MAP = {
  47: ['Find kintsugi workshops in Japan', 'kintsugi workshop Japan'], 275: ['Find tea ceremony experiences in Japan', 'tea ceremony Japan'], 1000: ['Find tea ceremony experiences in Japan', 'tea ceremony Japan'], 89: ['Find tea ceremony experiences in Japan', 'tea ceremony Japan'],
  221: ['Find calligraphy classes in Japan', 'calligraphy Japan'], 1: ['Find bonsai lessons in Japan', 'bonsai Japan'], 345: ['Find Zen meditation in Japan', 'zen meditation Japan'], 355: ['Find temple experiences in Japan', 'zen meditation Japan'], 736: ['Find Zen temple visits in Japan', 'zen temple Japan'],
  737: ['Find taiko drumming experiences in Japan', 'taiko drumming Japan'], 68: ['Find soba making classes in Japan', 'soba making Japan'], 69: ['Find Japanese sweets classes in Japan', 'wagashi making Japan'], 944: ['Find Japanese sweets classes in Japan', 'nerikiri Japan'], 71: ['Find sake tastings in Japan', 'sake tasting Japan'],
  56: ['Find origami workshops in Japan', 'origami Japan'], 259: ['Find mizuhiki workshops in Japan', 'mizuhiki Japan'], 152: ['Watch sumo training in Japan', 'sumo morning practice Tokyo'], 223: ['Find ink painting classes in Japan', 'sumi-e Japan'], 324: ['Find seal carving workshops in Japan', 'seal carving Japan'],
  26: ['Find goshuin tours in Japan', 'goshuin Japan'], 286: ['Find Akihabara tours', 'Akihabara tour'], 277: ['Find kimono experiences in Japan', 'kimono experience Japan'], 39: VC.stage, 440: VC.sword, 997: VC.sword, 828: VC.paint,
  51: VC.craft, 258: VC.craft, 726: VC.craft, 600: VC.craft, 725: VC.craft, 951: VC.craft, 724: VC.craft, 730: VC.craft, 295: VC.craft, 62: VC.cook, 73: VC.cook, 546: VC.cook };
const viatorFor = id => { const v = VIATOR_PID && VIATOR_MAP[id]; return v ? [v[0], v[1].startsWith('http') ? viatorTag(v[1]) : viatorUrl(v[1])] : null; };
function loadHobbiesEn() {
  try {
    const t = fs.readFileSync('hobbies_en.js', 'utf8');
    return eval('(' + t.slice(t.indexOf('{', t.indexOf('HOBBIES_EN')), t.lastIndexOf('}') + 1) + ')');
  } catch (e) { console.warn('hobbies_en.js がないので英語版は作りません'); return {}; }
}
const EN = loadHobbiesEn();
// 全趣味の短い英訳（名前とひとこと）。詳しい訳（hobbies_en.js）がない趣味はこれでページを作る
function loadHobbiesEnLite() {
  try {
    const t = fs.readFileSync('hobbies_en_lite.js', 'utf8');
    return eval('(' + t.slice(t.indexOf('{', t.indexOf('HOBBIES_EN_LITE')), t.lastIndexOf('}') + 1) + ')');
  } catch (e) { console.warn('hobbies_en_lite.js がないので、英語版は詳しい訳のある趣味だけになります'); return {}; }
}
const EN_LITE = loadHobbiesEnLite();
Object.keys(EN_LITE).forEach(k => { if (!EN[k]) EN[k] = { n: EN_LITE[k][0], d: EN_LITE[k][1], lite: true }; });
const EN_IDS = Object.keys(EN).map(Number).filter(id => id >= 1 && id <= HOBBIES.length).sort((a, b) => a - b);
const EN_SITE = SITE + '/en';
const CORE_EN = {'上達':'Getting better','攻略':'Strategy','達成':'Achievement','競う':'Competition','組む':'Building','表現':'Self-expression',
  '模倣':'Recreating','発見':'Discovery','深掘':'Deep diving','繋がる':'Connection','披露':'Sharing','育てる':'Nurturing','推す':'Fandom',
  '収集':'Collecting','愛でる':'Adoring','記録':'Keeping records','高揚':'Thrill','静穏':'Calm','躍動':'Movement','物語':'Story'};
const GAIN_EN  = ['An experience','A changed body','A skill','A growing collection or record','Something you made'];
const SPAN_EN  = ['5-minute gaps','1–2 hours','Half a day or more','Several days','Years of slow growth'];
const CURVE_EN = ['Fun from day one','Fun quite soon','Some practice','Steady practice','Endlessly deep'];
const OUT_EN   = ['Fully indoors','Mostly indoors','Indoors or outdoors','Mostly outdoors','Fully outdoors'];
const COST_EN  = ['Almost free','Low cost','Moderate','Considerable','A real investment'];
const RARE_EN  = ['Very rare','Rare','Fairly known','Well known','A classic'];
const EN_GROUPS = [
  ['craft',   'Crafts and making',          'Repairing, stitching, folding and lacquering: Japanese handcraft you can do at a kitchen table.'],
  ['brush',   'Brush, ink and words',        'Calligraphy, ink painting, haiku and old scripts: slow, focused time with a brush or pen.'],
  ['kitchen', 'Kitchen and fermentation',    'Miso, pickles, soba and sweets: Japanese food you make with your own hands.'],
  ['plants',  'Tiny gardens',               'Bonsai, moss and kokedama: nature small enough for a windowsill.'],
  ['still',   'Tea, Zen and stillness',      'Tea ceremony, zazen and bathhouses: hobbies that are mostly about slowing down.'],
  ['games',   'Games and martial arts',      'Go, shogi, karuta, kendama and the way of the bow and sword.'],
  ['music',   'Japanese instruments',        'Bamboo flute, shamisen and taiko drums.'],
  ['stage',   'Watching: stage and sport',   'Sumo, kabuki and rakugo storytelling. Easier for beginners than you might think.'],
  ['collect', 'Collecting and wandering',    'Temple seals, kokeshi dolls, capsule toys and station bento: reasons to explore.'],
  ['pop',     'Japanese pop culture now',    'What young people in Japan are actually doing in 2026.']
];
const amazonUS = kw => `https://www.amazon.com/s?k=${encodeURIComponent(kw)}` + (AMAZON_US_TAG ? `&tag=${AMAZON_US_TAG}` : '');
const EN_CSS = `.janame{font-size:13px;color:#9a8f86;margin-top:-6px;text-align:center}
.jpbadge{display:inline-block;font-size:11.5px;background:#fbe3ec;color:#b9557d;border-radius:999px;padding:2px 10px;margin-left:6px;vertical-align:middle}
.engrid{display:grid;gap:8px}.encard{display:block;background:#f2ebda;border:1px solid #e5d9bd;border-radius:12px;padding:10px 14px;text-decoration:none;color:var(--sumi)}
.encard b{color:#b9557d}.encard span{display:block;font-size:13px;color:#7d726a;margin-top:2px}
.soon{background:#2a1f3d;color:#f3e9ff;border-radius:14px;padding:14px 16px;font-size:14px;line-height:1.7;margin:16px 0}
.soon b{color:#ffd77a}
.qcta{display:block;background:linear-gradient(180deg,#3a2a5e,#2a1f45);border-radius:14px;padding:14px 16px;margin:16px 0;text-decoration:none;text-align:center}
.qcta b{display:block;color:#ffd77a;font-size:15px}.qcta span{display:inline-block;margin-top:8px;background:linear-gradient(180deg,#ffb84d,#f08a1c);color:#fff;font-weight:700;border-radius:10px;padding:9px 16px;font-size:15px}
.lmeta{display:block;font-size:12px;color:#8a7d72;margin-top:4px}
.voice{border-left:4px solid #c8401c;padding:2px 0 2px 14px;margin:10px 0 18px}.voice .vh{display:block;font-size:16px;color:#2b2b33}.voice p{margin:2px 0 4px;font-size:15px;line-height:1.6}.voice a{font-size:13.5px;font-weight:700}
.lvin{display:block;background:#1f2a44;border-radius:12px;padding:14px 16px;margin:18px 0;text-decoration:none;color:#fff}.lvin b{display:block;font-size:13px;color:#f4c04e}.lvin span{font-size:16px;font-weight:700}
.rgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.rgrid a{display:block;background:#f2ebda;border:1px solid #e5d9bd;border-radius:10px;padding:10px 12px;color:#453058;font-weight:700;font-size:14px;text-decoration:none}
.bigcta{display:block;background:linear-gradient(180deg,#ffb84d,#f08a1c);color:#fff;font-weight:800;font-size:18px;text-align:center;border-radius:14px;padding:16px;text-decoration:none;margin:14px 0 6px}`;

const DAI_EN = {'自然':'Nature','体を動かす':'Active','暮らし':'Everyday life','旅・まち':'Travel and town walks','アート・美':'Art','食':'Food and drink',
  '言葉・物語':'Words and stories','観る':'Watching','ものづくり':'Making things','盤上・卓上':'Tabletop games','音楽':'Music','テック':'Tech','ゲーム':'Video games',
  '知・学び':'Learning','整える':'Wellbeing','乗り物':'Vehicles','装う':'Fashion','舞台・演芸':'Performing','人・まち・貢献':'Community and volunteering','ふしぎ':'Mysteries'};
// 日本にいないとできない趣味（英語のまとめ・診断では外す／下げる）
const JP_PLACE = /\bin Japan\b|Japan's|across Japan|around Japan|Japanese (post office|courts|train stations|dams|castles|roadside)|Koshien|Hakone|NHK|Tokyo|Hokkaido|Okinawa|Taisho|Showa/i;
const jpPlace = id => !!(EN[id] && (EN[id].jp || (EN[id].lite && JP_PLACE.test(EN[id].n + ' ' + EN[id].d))));
const JP_CULT = /Japan|Japanese|shrine|temple|Buddh|sake|kimono|bon danc|festival|samurai|kodan|rakugo|ninja|yokai|kagura|haiku|shogi|\bgo\b/i;
const jpFlag = id => jpPlace(id) ? 1 : (EN[id] && (EN[id].g || JP_CULT.test(EN[id].n + ' ' + EN[id].d))) ? 2 : 0;  // 1=日本でしかできない 2=日本文化
// 趣味ごとの具体的な商品名（en_products.tsv：番号<TAB>まず1つ|もう1つ）。Amazonの検索語とボタンの文字に使う
const EN_PROD = {};
try { fs.readFileSync('en_products.tsv', 'utf8').split('\n').forEach(l => { const c = l.trim().split('\t'); if (c.length === 2) EN_PROD[+c[0]] = c[1].split('|'); }); } catch (e) { console.warn('en_products.tsv がないので、英語の道具リンクは汎用の言葉になります'); }
const enProdName = t => { t = t.replace(/^(.*) beginner$/, 'beginner $1').replace(/\b(japan|japanese|korean|english|chinese|indian|taiwanese|vietnamese|thai|tokyo|andean|irish|tibetan|christmas|greek|formula|lego|minecraft|pokemon|buddhist|buddhism|broadway|nikoli|raspberry pi|criterion|godzilla|ghibli|gundam|tamiya|honda|warhammer|dungeons|scottish|french|latin|riichi mahjong)\b/g, m => m.charAt(0).toUpperCase() + m.slice(1)).replace(/\b(vr|diy|uv|led|dj|usb|rpg|mma|nas|pc|cd|dvd|bmx|3d|ai|bbq|rc|fpv|ctf|html css|asmr|mmo|rtl sdr|sdr|bjj|am fm|gps|f1)\b/g, m => m.toUpperCase()); return t.charAt(0).toUpperCase() + t.slice(1); };
const enProdNote = (t, k) => /\b(book|books|guide|cookbook|handbook|workbook|songbook|atlas|novels?|classics|bestsellers|manual)\b/.test(t) ? 'Read up before you start' : k === 0 ? 'A good first thing to get' : 'Nice to have';
function enTools(id) {
  const e = EN[id]; if (e.t) return e.t.map(x => [enProdName(x[0]), x[1]]);
  if (EN_PROD[id]) return EN_PROD[id].map((t, k) => [enProdName(t), enProdNote(t, k)]);
  const base = e.n.replace(/\s*\(.*?\)/g, '');
  const look = ['観る', '旅・まち', '人・まち・貢献', 'ふしぎ', '知・学び', '言葉・物語', '整える'].includes(HOBBIES[id - 1][1]);
  return look ? [[`${base} book`, 'A good first book to go deeper'], [`${base} beginner guide`, 'Guides and handy gear for getting started']]
              : [[`${base} starter kit`, 'Everything you need to try it'], [`${base} for beginners book`, 'A friendly first guide']];
}
const TH_EN = { home:'cozy at-home', food:'food', think:'brain game', calm:'calm', make:'making', free:'almost free', people:'people', nature:'nature', move:'active' };   // gacha.html の THEMES の鍵
const enQuizCta = (p, slug) => enQuizCta0(p).replace(/gacha\.html\?p=(\w+)"/, (m, q) => TH_EN[THEME_OF[slug]] ? `gacha.html?p=${q}&t=${THEME_OF[slug]}"` : m)
  .replace('<b>🎰 Spin the Hobby Gacha</b><small>Make a coin, spin the machine, and a capsule pops out with a hobby</small>', m => TH_EN[THEME_OF[slug]] ? `<b>Spin for one ${TH_EN[THEME_OF[slug]]} hobby</b><small>Your coin is ready. Turn the handle and see what drops out</small>` : m);
const enQuizCta0 = p => `<a class="qcta" href="${EN_SITE}/game.html?p=${p}" data-goatcounter-click="en-quiz-cta-${p}"><b>Not sure which hobby is yours?</b><span>Take the Hobby Quiz: yes/no questions, about 3 minutes, free →</span></a>` + `<a class="gcta" href="${EN_SITE}/gacha.html?p=${p}g" data-goatcounter-click="en-gacha-cta-${p}"><img src="${SITE}/gacha-cap0.webp" alt="" width="44" height="44"><span><b>🎰 Spin the Hobby Gacha</b><small>Make a coin, spin the machine, and a capsule pops out with a hobby</small></span></a>`;
// 英語のまとめページの絵（Blenderで作った自作の絵。Pinterestの画像と同じもの）
const EN_ART = { 'hobby-night-ideas': ['mahjong', 'Mahjong tiles piled in half of a red capsule'], 'new-year-hobbies': ['pile', 'A pile of toy capsules, one open with a slip that says 2027'], 'relaxing-hobbies': ['yarn', 'A ball of red yarn and a crochet hook in a white capsule'], 'craft-hobbies': ['spool', 'Spools of thread, a needle and buttons'], 'hobbies-for-introverts': ['moss', 'One small red chair in a moss garden inside a capsule'], 'hobbies-for-couples': ['two', 'Two small chairs and a tea table in a moss garden inside a capsule'], 'cheap-hobbies': ['crane', 'A paper crane folded from notebook paper'], 'japanese-hobbies': ['kintsugi', 'A blue bowl repaired with gold seams'] };
const enArt = slug => EN_ART[slug] ? `\n<img class="enart" src="${SITE}/art-${EN_ART[slug][0]}.webp" width="1000" height="640" alt="${EN_ART[slug][1]}" style="display:block;width:100%;height:auto;border-radius:14px;margin:0 0 16px">` : '';
const enArtHead = (html, slug) => EN_ART[slug] ? html.replace(`${SITE}/ogp.png?v=3`, `${SITE}/art-${EN_ART[slug][0]}-ogp.jpg`) : html;
// 英語のまとめページ（日本語版の一覧と同じ選び方。日本でしかできないものは外す）
const EN_ROUNDUPS = [
  {slug:'new-year-hobbies', ja:'shinnen-hobbies', short:`New hobbies to start in ${NY}`, title:`New Hobbies to Start in ${NY}: Easy Ideas and How to Stick With One`, h1:`new hobbies to start in ${NY}`,
   lead:`New year, new hobby. January is National Hobby Month in the US, and it's a good time to try one small thing.`,
   intro:`Most lists tell you what to do. The harder part is finding <b>a hobby that fits you</b>, and starting small enough to keep going.`,
   extra:`<h2>Three rules that make a new hobby stick</h2><ol style="padding-left:1.3em;font-size:14.5px;line-height:1.8"><li><b>Pick a time and place, not a goal.</b> "Sunday night, ten minutes" beats "get good at guitar".</li><li><b>Buy one thing in the first month.</b> Add gear later, as a reward for still being there.</li><li><b>Switching is allowed.</b> Dropping a hobby in February is not failing. You learned something about your taste.</li></ol>`,
   groups:[
    ['Start today for almost nothing', 'No shopping, no booking. Do it once before the holiday ends.', [199, 6, 1022, 200, 1010, 1025]],
    ['Winter projects for home', 'Cold months are when hands-on hobbies move fastest.', [52, 225, 1047, 102, 65, 631, 45, 1056]],
    ['Something to show for it next December', 'Small sessions that pile up into something you can look back on.', [1060, 271, 1057, 100, 444, 59, 1020]],
    ['Hobbies that put people in your week', `When a group expects you, you don't need willpower. In its 2027 forecast, Pinterest also sees craft, puzzle and board game nights at home growing.`, [57, 1054, 1046, 248, 192, 58]],
    ['Learn a craft from Japan', 'Hobbinator is made in Japan, so here are a few you may not see on other lists.', [47, 51, 56, 221, 546]]
   ]},
  {slug:'hobby-night-ideas', ja:'friends-hobbies', short:'Hobby night ideas', title:'Hobby Night Ideas: Things to Make, Play and Cook With Friends at Home', h1:'hobby night ideas to try with friends at home',
   lead:'Invite two or three people, pick one thing, and do it at the kitchen table.',
   intro:`A hobby night is a night in with something to do. Pinterest put it on its list of trends for 2027 under the name "Hobby Hangs". You need <b>a table, one activity and snacks</b>.`,
   extra:`<h2>How to run one</h2><ol style="padding-left:1.3em;font-size:14.5px;line-height:1.8"><li><b>Pick one thing, not three.</b> Two hours goes fast.</li><li><b>Choose something nobody is good at.</b> It's more fun when everyone is a beginner.</li><li><b>Split the cost.</b> One person buys the materials, everyone chips in.</li><li><b>Let someone else choose.</b> Can't agree? <a href="${EN_SITE}/gacha.html?p=hn">Spin the Hobby Gacha</a> and do what comes out next time.</li></ol><p style="font-size:14.5px">No materials? Try a <b>presentation night</b>: everyone gets five minutes to explain a hobby the others have never heard of.</p>`,
   groups:[
    ['Craft night', 'Everyone goes home with something they made.', [52, 1052, 55, 1049, 322, 473, 100, 45]],
    ['Puzzle and game night', 'The easiest one to host. The box has the instructions.', [225, 57, 716, 1046, 146, 212]],
    ['Cook it together', 'Dinner is the activity.', [74, 93, 578, 860, 929, 791]],
    ['Low-effort and cozy', 'For the nights when nobody wants to clean up.', [1027, 97, 219, 224, 412, 72]]
   ]},
  {slug:'hobbies-to-do-at-home', src:'indoor-list', short:'Hobbies to do at home', title:'Hobbies to do at home: ideas that need no going out', h1:'Hobbies to do at home',
   lead:'Rain, cold or just not in the mood to go out: these hobbies happen entirely inside your home.',
   intro:'Home hobbies are the easiest to keep up. No travel, no weather, no schedule to match. You can start the moment you feel like it, and a few minutes a day adds up quickly.',
   groups:[["Make something", "Start with one small project and finish it.", [52, 45, 51, 321, 1049, 319, 49, 1051]], ["In the kitchen", "You eat the results, even the bad ones.", [65, 74, 861, 325, 549, 1056, 88]], ["Learn it slowly", "Ten minutes a day adds up faster than you think.", [102, 96, 95, 209, 237, 100]], ["On a screen, but making things", "Screen time that leaves something behind.", [107, 98, 631, 485, 690]], ["For your body and your room", "Good for the days you can’t go out.", [180, 190, 444, 1057, 2, 225]]]},
  {slug:'craft-hobbies', src:'making-hobbies', short:'Craft hobbies', title:'Craft hobbies: things to make with your hands', h1:'Craft hobbies to make with your hands',
   lead:'Wood, cloth, metal, paper, glass: every material opens a different world.',
   intro:'The best thing about making things is that <b>something is left at the end</b>. Your time turns into an object you can hold. And while your hands are busy, your mind gets quiet.'},
  {slug:'creative-hobbies', src:'art-hobbies', short:'Creative and art hobbies', title:'Creative hobbies: art, drawing and more', h1:'Creative hobbies for people who want to express something',
   lead:'Drawing, painting, photography and beyond. You do not need talent to start.',
   intro:'Creative hobbies reward you twice: once while you are absorbed in making, and again when you look back at what you made months later.'},
  {slug:'cheap-hobbies', src:'cheap-list', short:'Cheap hobbies', title:'Cheap hobbies you can start for almost nothing', h1:'Cheap hobbies you can start for almost nothing',
   lead:'No big purchases needed. These hobbies cost little or nothing to begin.',
   intro:'Low cost is not just about money. When starting is cheap, <b>quitting is cheap too</b>, so you can try many things and keep the ones that fit.',
   groups:[["Free, outside", "You already own everything you need: shoes.", [199, 23, 6, 7, 425, 29, 629, 402]], ["Free, at home", "A pen, a floor or a library card.", [190, 200, 354, 216, 994, 1010, 476]], ["One small purchase", "Buy one thing once, then it costs almost nothing.", [52, 188, 314, 551, 224, 56, 44, 225]], ["Free, with other people", "Showing up is the whole price.", [1054, 219, 248, 400, 987]]]},
  {slug:'relaxing-hobbies', src:'stress-hobbies', short:'Relaxing hobbies', title:'Relaxing and Cozy Hobbies for Stress Relief', h1:'Relaxing, cozy hobbies that calm your mind',
   lead:'Hobbies that slow you down, empty your head and leave you lighter.',
   intro:'Stress relief works best when your hands or body are busy enough that your thoughts can rest. These hobbies are chosen for that quiet focus.',
   groups:[["Cozy things to do with your hands", "Small, repeated movements keep your hands busy and your head quiet.", [52, 827, 45, 321, 1047, 225, 224, 322, 558]], ["Slow pleasures at home", "A warm drink, a good book, nothing to finish.", [89, 1010, 704, 55, 273, 243, 1027, 65]], ["Something small and green", "A few minutes of care a day, and it grows.", [2, 12, 444, 295, 1057]], ["Loosen up your body", "Gentle movement, no sweat needed.", [351, 181, 283, 1013, 358]], ["Quiet time outside", "No gear, no goal, just air.", [199, 6, 353, 4, 308]]]},
  {slug:'hobbies-to-do-alone', src:'solo-list', short:'Hobbies to do alone', title:'Hobbies to do alone, at your own pace', h1:'Hobbies to enjoy alone',
   lead:'No one to invite, no one to wait for. Start and stop whenever you like.',
   intro:'Solo hobbies run on your schedule alone. That freedom, including the freedom to quit quietly, is exactly what makes them easy to keep.',
   groups:[["At home, at your own pace", "Start and stop whenever you like.", [52, 49, 102, 65, 100, 225, 354, 1010]], ["Outside, on your own", "Nobody to wait for at the trailhead.", [3, 4, 6, 199, 629, 5, 59]], ["Get good at something", "Progress you can feel, with no audience.", [188, 230, 95, 237, 176, 190, 207]], ["Play and collect", "Your taste, your rules.", [625, 124, 97, 272]]]},
  {slug:'hobbies-to-do-at-night', src:'night-hobbies', short:'Hobbies to do at night', title:'Hobbies to do at night after work', h1:'Hobbies to do at night',
   lead:'Quiet hobbies for the hours after work, when the house is still.',
   intro:'Evening hobbies need to be calm, close at hand and easy to pause. These fit into an hour before bed and help you switch off from the day.',
   groups:[["Quiet hands", "Easy to put down when you get sleepy.", [52, 321, 224, 225, 51, 271]], ["Wind down", "Things that make tomorrow a little easier.", [1013, 351, 1010, 704, 1024, 1017]], ["Under the night sky", "Open a window or step outside.", [6, 615, 15, 33]], ["After-dinner play", "An hour is enough.", [57, 124, 235, 209, 1027, 95]], ["Make something at your desk", "Small sessions that pile up.", [107, 98, 49, 218, 56]]]},
  {slug:'outdoor-hobbies', src:'outdoor-list', short:'Outdoor hobbies', title:'Outdoor hobbies that give you a reason to go out', h1:'Outdoor hobbies',
   lead:'Want a reason to get outside? Hobbies with a purpose make going out fun.',
   intro:'Walking is nicer when you are looking for something. Outdoor hobbies give every trip a goal, and the seasons change the scenery for free.'},
  {slug:'active-hobbies', src:'active-hobbies', short:'Active hobbies', title:'Active hobbies: fun ways to move your body', h1:'Active hobbies for people who like to move',
   lead:'Exercise that does not feel like a chore.',
   intro:'The secret to staying active is to move for the fun of it, not for the workout. These hobbies get you moving because you want to.'},
  {slug:'hobbies-for-couples', src:'couple-hobbies', short:'Hobbies for couples', title:'Hobbies for couples to start together', h1:'Hobbies for couples',
   lead:'Something new to share, whether you have been together a year or forty.',
   intro:'A shared hobby gives couples new things to talk about and new sides of each other to discover. The best ones let you both play different roles.',
   groups:[["Date nights at home", "Dinner and a game beats scrolling side by side.", [74, 93, 81, 716, 57, 1027, 319, 225]], ["Learn something new together", "Being beginners at the same time is half the fun.", [187, 659, 46, 237, 577, 103]], ["Get out of the house", "Easy to repeat, and a little different every time.", [3, 250, 304, 176, 37, 574, 58, 4]], ["A project you share", "Something in the house that belongs to both of you.", [11, 14, 263, 842, 1051]]]},
  {slug:'hobbies-for-retirees', src:'senior-hobbies', short:'Hobbies for retirement', title:'Hobbies for retirees and people planning retirement', h1:'Hobbies for retirement',
   lead:'Time, friends, purpose: hobbies that fill the years after work.',
   intro:'A good retirement hobby gives you three things work used to: <b>people</b>, <b>a role</b> and <b>something to get better at</b>. Starting a few years before you retire makes the switch much easier.'},
  {slug:'lifelong-hobbies', src:'lifelong-hobbies', short:'Lifelong hobbies', title:'Lifelong hobbies you can enjoy for decades', h1:'Lifelong hobbies',
   lead:'Hobbies that keep getting deeper, at twenty and at eighty.',
   intro:'Some hobbies are fun for a month. Others keep revealing new layers for a lifetime. These are the second kind.',
   groups:[["Gets better with age", "Nobody finishes these.", [4, 17, 1, 276, 59, 100, 46]], ["Games people play for sixty years", "Easy rules, no bottom.", [209, 208, 926, 1046]], ["Music for life", "Slow progress is still progress.", [102, 103, 248, 243]], ["Keeps you moving at any age", "Kind to your joints, good for your week.", [181, 191, 3, 177, 187, 816]], ["Keeps you curious", "There’s always one more book.", [592, 690, 237, 1010, 6]]]},
  {slug:'unique-hobbies', src:'unique-hobbies', short:'Unique hobbies', title:'Unique hobbies: unusual things to try', h1:'Unique and unusual hobbies',
   lead:'Bored of the usual list? These are the hobbies people ask you about at parties.',
   intro:'An unusual hobby comes with a bonus: <b>very few people do it</b>, so you get good fast, find a small friendly community and always have a story to tell. Several come from Japan.'},
  {slug:'easy-hobbies-for-beginners', src:'beginner-hobbies', short:'Easy hobbies for beginners', title:'Easy hobbies for beginners to start this week', h1:'Easy hobbies for beginners',
   lead:'No talent, no big budget, no experience. Hobbies that are fun from the first day.',
   intro:'The best first hobby is one where <b>day one already feels good</b>. These need little gear, forgive mistakes and show progress quickly.',
   groups:[["You can start today", "Nothing to buy, nothing to book.", [199, 23, 200, 354, 6, 1010]], ["Fun from the first hour", "Hard to do wrong, and you end up with something.", [86, 224, 473, 225, 55, 45, 44, 444]], ["One small kit", "A beginner set and a video will take you far.", [52, 321, 96, 188, 1057, 49, 2]], ["Easy with other people", "No skill needed to join in.", [57, 304, 303, 186, 219, 1054]]]},
  {slug:'hobbies-for-introverts', src:'quiet-list', short:'Hobbies for introverts', title:'Hobbies for introverts: quiet ideas to recharge', h1:'Hobbies for introverts',
   lead:'Quiet, absorbing hobbies that give your energy back instead of draining it.',
   intro:'Introverts recharge in calm, focused time. These hobbies can be done alone or quietly, and many have gentle online communities for when you do want company.',
   groups:[["Make things quietly", "Hours pass, and nobody needs an answer from you.", [52, 51, 53, 48, 100, 44, 2]], ["Read and write", "Company on your own terms.", [1010, 1060, 354, 217, 628, 235]], ["Brew and listen", "Small rituals for the end of a long social day.", [88, 75, 95, 243, 704]], ["Go out without small talk", "You can be outside and still be left alone.", [4, 6, 629, 7, 5, 342, 37]], ["Play alone", "Games that wait for you.", [625, 722, 124, 225]]]},
  {slug:'hobbies-that-make-you-smarter', src:'brain-hobbies', short:'Hobbies that make you smarter', title:'Hobbies that make you smarter and keep your brain sharp', h1:'Hobbies that exercise your brain',
   lead:'Puzzles, strategy, languages and more: hobbies that keep your mind working.',
   intro:'Thinking hard can be fun when it is a game. These hobbies give your brain a steady workout, and they tend to deepen for years.'},
  {slug:'hobbies-to-make-friends', src:'friends-hobbies', short:'Hobbies to make friends', title:'Hobbies to make friends as an adult', h1:'Hobbies to make friends',
   lead:'Making friends gets harder after school. A shared hobby makes it natural again.',
   intro:'Adult friendships grow from <b>seeing the same people regularly while doing something together</b>. These hobbies come with clubs, classes and teams built in.'},
  {slug:'skill-based-hobbies', src:'skill-hobbies', short:'Skill-based hobbies', title:'Skill-based hobbies you can get really good at', h1:'Hobbies you can get really good at',
   lead:'For people who love practice, progress and the moment something finally clicks.',
   intro:'Some hobbies have a clear ladder to climb. You can feel yourself <b>getting better week by week</b>, and there is always a next level. Games and karaoke count too.'},
  {slug:'screen-free-hobbies', src:'digital-detox-hobbies', short:'Screen-free hobbies', title:'Screen-free hobbies for a digital detox', h1:'Screen-free hobbies',
   lead:'Put the phone down. Hobbies that keep your hands and eyes busy with something real.',
   intro:'Cutting screen time works best when you replace it with something you want to do. These hobbies need both hands or your full attention, so scrolling is not an option.'},
  {slug:'rainy-day-hobbies', src:'rainy-hobbies', short:'Rainy day hobbies', title:'Rainy day hobbies and things to do inside', h1:'Rainy day hobbies',
   lead:'Turn a wet, gray day into the day you were waiting for.',
   intro:'A rainy day is a gift of time you could not use outside. Keep one of these hobbies ready and you will start looking forward to bad weather.'},
  {slug:'collecting-hobbies', src:'collect-list', short:'Collecting hobbies', title:'Collecting hobbies: things to collect', h1:'Collecting hobbies',
   lead:'Stamps, stones, records and stranger things. What will your collection be?',
   intro:'Collecting has three pleasures: <b>the hunt</b>, <b>the find</b> and <b>arranging what you have</b>. Each item also teaches you a little history.'},
  {slug:'mindful-hobbies', src:'mindfulness-hobbies', short:'Mindful hobbies', title:'Mindful hobbies that work like meditation', h1:'Mindful hobbies',
   lead:'For people who cannot sit still to meditate: hobbies that bring you into the present.',
   intro:'Repetitive, careful work with your hands or breath has the same calming effect as meditation, without having to sit still and empty your mind.'},
  {slug:'weekend-hobbies', src:'weekend-hobbies', short:'Weekend hobbies', title:'Weekend hobbies to make your days off count', h1:'Weekend hobbies',
   lead:'Stop losing weekends to the couch. Hobbies worth looking forward to all week.',
   intro:'A weekend hobby gives Monday to Friday something to look forward to. Many of these take half a day and leave you with a story or a photo.',
   groups:[["One afternoon, one result", "Start after lunch, finish before dinner.", [65, 74, 46, 55, 257, 86, 733]], ["Get outside", "Far enough to feel like a break.", [3, 250, 5, 7, 8, 183, 574]], ["Something to try once", "A single session is enough to know.", [176, 58, 469, 206, 373, 320]], ["Projects that need a free day", "Too big for a weeknight.", [263, 14, 11, 111, 50, 262]], ["See and hear something", "Leave the house with no plan to be productive.", [37, 875, 567, 835]]]},
  {slug:'hobbies-for-adults', src:'midlife-hobbies', short:'Hobbies for adults in their 30s and 40s', title:'Hobbies for adults in their 30s and 40s', h1:'Hobbies for adults in their 30s and 40s',
   lead:'Busy with work and family? Hobbies that fit grown-up life and give you something of your own.',
   intro:'Your thirties and forties are when time is shortest, which is exactly when a hobby of your own matters most. These fit short sessions and grow with you.',
   groups:[["After work, at home", "Use your hands after a day of using your head.", [52, 65, 43, 1056, 49, 319, 861]], ["The thing you always wanted to learn", "You choose the lesson now, and you can quit.", [102, 103, 237, 196, 46, 221]], ["Move, without the gym feeling", "Exercise that happens because it’s fun.", [304, 176, 3, 250, 191, 183]], ["Meet people who aren’t coworkers", "Same place, same faces, every week.", [57, 219, 248, 146, 987, 400]], ["Go deeper into something", "For the part of you that likes to know things.", [79, 690, 238, 6, 37]]]},
  {slug:'food-hobbies', src:'food-hobbies', short:'Food and cooking hobbies', title:'Food and cooking hobbies to try', h1:'Food and cooking hobbies',
   lead:'Make it, taste it, travel for it. Food is the easiest hobby to fall into.',
   intro:'Everyone eats every day, which is exactly why food hobbies change daily life so much. A little digging turns ordinary meals into experiments.'}
];
const EN_TL = [["Catching bugs",[0,0,0,0,0,0,0,3,0,0,0,0,0,2,0,0,0,0,0,0]],["Building secret hideouts",[0,0,0,0,2,0,0,1,0,0,0,0,0,0,0,0,0,0,0,2]],["Pressing flowers, collecting leaves and stones",[0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,0,0,1,0,0]],["Collecting stamps or coins",[0,0,0,0,0,0,0,0,1,0,0,0,0,3,0,0,0,0,0,0]],["Origami and paper folding",[1,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0]],["Drawing and doodling",[0,0,0,0,0,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],["Getting lost in encyclopedias",[0,0,0,0,0,0,0,2,3,0,0,0,0,0,0,0,0,0,0,0]],["Looking at the stars",[0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,2,0,0]],["Watching trains and big machines",[0,0,0,0,0,0,0,1,1,0,0,0,2,0,0,0,0,0,0,0]],["Helping cook or bake",[0,0,0,0,2,1,0,0,0,1,0,0,0,0,0,0,0,0,0,0]],["Biking to unknown places",[0,0,0,0,0,0,0,3,0,0,0,0,0,0,0,0,0,0,2,0]],["Pretend play (shop, house, heroes)",[0,0,0,0,0,0,2,0,0,1,0,0,0,0,0,0,0,0,0,2]],["Chess, checkers or Othello",[0,3,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],["Practicing an instrument",[3,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],["Reading stories late into the night",[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,3]],["Caring for pets or plants",[0,0,0,0,0,0,0,0,0,0,0,3,0,0,2,0,0,0,0,0]],["Making things from boxes and cardboard",[0,0,1,0,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],["Playing in rivers and fishing",[0,1,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,1,0,0]],["Keeping a diary",[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,0,1,0,0]],["Riddles, quizzes and puzzles",[0,2,1,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0]],["Learning dance moves",[0,0,0,0,0,0,2,0,0,0,1,0,0,0,0,0,0,0,2,0]],["Knitting or friendship bracelets",[0,0,0,0,2,0,0,0,0,0,0,0,0,0,1,0,0,1,0,0]],["Ball games and tag outside",[0,0,0,2,0,0,0,0,0,1,0,0,0,0,0,0,0,0,3,0]],["Ghost stories and mysteries",[0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,2]]];
function headEn(title, desc, canonical, jaUrl, extra) {
  return head(title, desc, canonical, extra)
    .replace('src="//gc.zgo.at/count.js"></script>', `src="//gc.zgo.at/count.js"></script>\n<script>(window.goatcounter=window.goatcounter||{}).path=function(){var m=location.search.match(/[?&]p=((?:pin|web)[\\w-]*)/);return location.pathname+(m?'?p='+m[1]:'')}</script>`)
    .replace('<html lang="ja">', '<html lang="en">')
    .replace('<meta property="og:site_name" content="シュミネーター">', '<meta property="og:site_name" content="Hobbinator">')
    .replace('<link rel="canonical"', (jaUrl ? `<link rel="alternate" hreflang="ja" href="${jaUrl}">\n<link rel="alternate" hreflang="en" href="${canonical}">\n` : '') + '<link rel="canonical"')
    .replace(`<a class="brand" href="${SITE}/">シュミネーター</a>`, `<a class="brand" href="${EN_SITE}/">Hobbinator</a>`)
    .replace('<style>' + STYLE + '</style>', '<style>' + STYLE + REC_CSS + EN_CSS + '</style>');
}
const enFooter = () => `\n<footer><a href="${EN_SITE}/">Hobbinator home</a> ・ <a href="${EN_SITE}/japanese-hobbies.html">Japanese hobbies</a> ・ <a href="${EN_SITE}/no-hobbies.html">I have no hobbies</a> ・ <a href="${EN_SITE}/streamers.html">For streamers</a> ・ <a href="${SITE}/">日本語版</a><br>Hobbinator is the English edition of <a href="${SITE}/">Shuminator</a>, a Japanese hobby finder with ${HOBBIES.length.toLocaleString('en-US')} hobbies, supervised by a nationally certified career consultant in Japan.</footer>`;
const enSoon = (p) => enQuizCta(p || 'e1');

// ============================================================
//  Level up（en/level-up.html）：続けている趣味を、もう一段深める道
//  hobby＝関係する趣味の番号（その英語ページに入口が出る）　home＝今週ひとりでやること　near＝近くの教室・愛好会　jp＝日本での体験　also＝意外と合う趣味の番号
//  体験は2026-12-31にViatorで掲載を確かめたもの。値段と口コミは変わるので書かない。無くなっていないか、ときどき見る
// ============================================================
const VT = 'https://www.viator.com/tours/';
const LEVELUP = [
  { k: 'cooking', n: 'Cooking', hobby: [684, 92, 251, 734, 577, 579], sign: 'You cook without a recipe, and friends ask you to host.', wall: 'New recipes no longer teach you much. Your tools might.',
    home: ['Use one knife for a week', 'Sharpen it on a whetstone before and after. Slice a tomato both times and compare.', 'Knife sharpening whetstone'],
    near: ['Forge a blade in Asheville, North Carolina', '3 hours at a historic Appalachian forge', VT + 'Asheville/Blacksmith-Your-Own-Blade-at-a-Historic-Appalachian-Forge/d22561-5649549P2'],
    jp: ['Forge your own kitchen knife in Kyoto', 'About 3 hours with a knife maker. You forge, sharpen and polish it yourself.', VT + 'Kyoto/Authentic-knife-making-experience-at-a-blacksmith-in-Kyoto/d332-440826P4'], also: 47 },
  { k: 'pottery', n: 'Pottery', hobby: [46, 47], sign: 'Your bowls stand up straight, and you own too many of them.', wall: 'You can make a bowl. You have not yet had to save one.',
    home: ['Make the same small cup ten times', 'Same clay, same size. Line them up and keep only the best one.', 'Pottery trimming tool set'],
    near: ['Work in a clay studio in Ojai, California', 'A 2-hour private workshop. Look at the kilns, then make three or four pieces.', VT + 'Santa-Barbara/Play-with-Clay-at-Firestick-Pottery/d4372-129276P1'],
    jp: ['Repair a broken piece with kintsugi in Kyoto', 'About 90 minutes in Gion. The crack becomes the part you show people.', VT + 'Kyoto/Kyoto-Traditional-Kintsugi-Workshop-in-Gion-Gold-Repair-Art/d332-478764P28'], also: 275 },
  { k: 'sewing', n: 'Sewing and embroidery', hobby: [51, 261, 824, 1047, 260], sign: 'You finish projects, and people ask if you sell them.', wall: 'You follow patterns well. The next step is stitching something that has to last.',
    home: ['Mend one thing you already own', 'Do it with stitches you want people to see.', 'Beginner sashiko kit'],
    near: ['Find an embroidery guild chapter near you', 'Embroiderers\' Guild of America. Chapters across the US, plus online classes.', 'https://egausa.org/join-us'],
    jp: ['Stitch sashiko in a small group in Osaka', 'About 2 hours on the technique and where it came from.', VT + 'Osaka/Sashiko-Workshop-A-Deep-Dive-into-Japanese-Craftsmanship/d333-33348P34'], also: 726 },
  { k: 'houseplants', n: 'Houseplants', hobby: [444, 1014, 1], sign: 'Your plants live. You have started giving away cuttings.', wall: 'Keeping a plant alive is solved. Deciding what it should look like is not.',
    home: ['Prune one plant for shape, not size', 'Look at it from one side for five minutes before the first cut.', 'Bonsai shears'],
    near: ['Find a bonsai club near you', 'Club list from the American Bonsai Society', 'https://www.absbonsai.org/clubs'],
    jp: ['Walk the bonsai village in Omiya', 'About 4 hours with a guide, near Tokyo.', VT + 'Tokyo/Private-Omiya-Bonsai-Village-Tour-with-Licensed-Guide-Tokyo-Dep/d334-92136P357'], also: 295 },
  { k: 'baking', n: 'Baking', hobby: [86, 929, 69, 944], sign: 'You bake for other people\'s birthdays.', wall: 'It tastes good every time. Now make it look like a season.',
    home: ['Bake one recipe five times', 'Change exactly one thing each time, and write down what it did.', 'Digital kitchen scale 0.1g'],
    near: ['Ask the bakery you like best', 'Many small bakeries teach a class now and then without advertising it. Ask at the counter on a quiet day.', ''],
    jp: ['Shape seasonal sweets in Osaka', 'About an hour making nerikiri. You choose the colors and the shape, and take the recipes home.', VT + 'Osaka/Amazing-Japanese-Sweets-Making-Class/d333-65096P7'], also: 73 },
  { k: 'journaling', n: 'Journaling and lettering', hobby: [354, 271, 322, 222, 221, 1060], sign: 'You have a favorite pen and opinions about paper.', wall: 'Your pages look nice. One single word could look better.',
    home: ['Write one word thirty times', 'Use a brush pen. Circle the best one, then ask yourself why it won.', 'Japanese calligraphy set'],
    near: ['Find a calligraphy guild near you', 'List of guilds in the US and Canada, from Friends of Calligraphy', 'https://friendsofcalligraphy.org/pages/resources.html'],
    jp: ['Learn shodo with a brush in Tokyo', 'About 90 minutes of ink, posture and one good line.', VT + 'Tokyo/Calligraphy-Culture-SHODO-Experience-in-Tokyo/d334-418001P1'], also: 324 },
  { k: 'tasting', n: 'Wine and beer tasting', hobby: [79, 80, 71, 572, 807], sign: 'You know what you like, and you can say why.', wall: 'You can describe the glass. Next, meet the people who made it.',
    home: ['Taste two bottles blind', 'Write three words for each before you look at the label.', 'Wine tasting journal'],
    near: ['Spend a day in Napa and Sonoma', 'Small-group tour from San Francisco', VT + 'San-Francisco/Napa-Valley-and-Sonoma-Wine-Tour-from-San-Francisco/d651-132218P707'],
    jp: ['Taste sake with a sommelier in Kyoto', 'About 3 hours. Brewery tour, ten sakes and food pairings.', VT + 'Kyoto/Deep-Dive-into-the-Sake-World-in-Kyoto/d332-68250P1'], also: 73, age: 1 },
  { k: 'photography', n: 'Photography', hobby: [59, 629, 340, 505, 906, 1006], sign: 'You notice the light before you notice the place.', wall: 'You have plenty of good single photos. You need a second pair of eyes.',
    home: ['One street, one lens, one hour', 'Go back every week for a month. Keep one photo from each visit.', 'Photography composition book'],
    near: ['Join a photo workshop in New York', '3 hours with a working photographer', VT + 'New-York-City/3-Hour-NYC-Photography-Workshop/d687-5537P18'],
    jp: ['Shoot Tokyo after dark with a teacher', 'A 3-hour street photo workshop among the neon.', VT + 'Tokyo/Tokyo-Night-Photography-Tour/d334-6869TYONIGHT'], also: 26 },
  { k: 'drawing', n: 'Drawing', hobby: [994, 829, 234, 223], sign: 'You fill sketchbooks, and some pages are for nobody.', wall: 'You can draw a thing. Can you make someone turn the page?',
    home: ['Tell a story in four panels', 'No words allowed. Show it to someone and ask what happened.', 'Manga pen nib set'],
    near: ['Sketch with other people', 'Urban Sketchers has volunteer-run chapters in many cities.', 'https://urbansketchers.org/chapters/'],
    jp: ['Take a lesson from a manga artist in Tokyo', 'About 2 hours in Nakano. The teacher adjusts the lesson to your level.', VT + 'Tokyo/Manga-Lesson-with-a-Professional-Japanese-Manga-Artist/d334-34460P1'], also: 927 },
  { k: 'jewelry', n: 'Jewelry making', hobby: [469, 899, 952], sign: 'You wear your own work and nobody guesses.', wall: 'You can make it neat. Now make it yours.',
    home: ['Remake a piece nobody wears', 'Take one apart and build something you would put on tomorrow.', 'Jewelry making tool kit'],
    near: ['Make silver stacking rings in Santa Fe', '3-hour workshop', VT + 'Santa-Fe/Jewelry-Making-Experience-Ring-Stack-Workshop/d22369-5593188P1'],
    jp: ['Make kintsugi jewelry in Tokyo', 'About 90 minutes in Shibuya. You make a piece you can wear home.', VT + 'Tokyo/Wearable-Kintsugi-Make-Your-Own-Jewelry-Piece-in-Shibuya-Tokyo/d334-5686880P1'], also: 724 },
];
const levelupFor = id => LEVELUP.find(x => x.hobby.includes(id));
const levelupLink = id => { const x = levelupFor(id); return x ? `\n<a class="lvin" href="${EN_SITE}/level-up.html#${x.k}" data-goatcounter-click="lvup-in"><b>Already into this?</b><span>Take ${esc(x.n.toLowerCase())} from level 10 to level 20 →</span></a>` : ''; };
const LV_CSS = `<style>
.lvhero{background:#1f2a44;border-radius:18px;padding:26px 20px 22px;color:#fff;margin:0 0 18px}.lvhero h1{color:#fff;margin:0 0 10px;font-size:27px;line-height:1.25;text-align:left}.lvhero p{margin:0;font-size:15.5px;line-height:1.6;color:#e3e8f4}
.lvbar{display:flex;gap:3px;margin:18px 0 6px}.lvbar i{flex:1;height:12px;border-radius:2px;background:#46536f}.lvbar i.a{background:#f4c04e}.lvbar i.b{background:#e8552f}.lvcap{display:flex;justify-content:space-between;font-size:12.5px;color:#cfd7e8}
.lvpick{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 18px}.lvpick button{font:inherit;font-size:15px;font-weight:700;text-align:left;padding:13px 14px;border-radius:10px;border:2px solid #d9cdb0;background:#fffdf6;color:#2b2b33;cursor:pointer}.lvpick button[aria-pressed=true]{background:#1f2a44;border-color:#1f2a44;color:#fff}.lvpick button:focus-visible{outline:3px solid #e8552f;outline-offset:2px}
.lvsec{margin:0 0 26px}.lvsec>h2{margin-top:0}.lvsign{font-size:16.5px;font-weight:700;margin:0 0 4px;color:#2b2b33}.lvwall{font-size:15px;margin:0 0 14px;color:#5b5348}
.lvstep{display:grid;grid-template-columns:62px 1fr;gap:12px;padding:15px 0;border-top:1px solid #e0d4b6}.lvn{font-weight:800;font-size:12px;color:#6b5f4c;line-height:1.1}.lvn b{display:block;font-size:29px;color:#1f2a44}.lvstep.top .lvn b{color:#c8401c}
.lvstep h3{margin:0 0 3px;font-size:17px;color:#2b2b33;line-height:1.35}.lvstep p{margin:0 0 9px;font-size:14.5px;line-height:1.55;color:#4d463c}.lvwhere{display:block;font-size:12.5px;font-weight:700;color:#6b5f4c;margin-bottom:2px}
.lvgo{display:inline-block;font-size:14.5px;font-weight:700;padding:10px 15px;border-radius:9px;text-decoration:none;border:2px solid #1f2a44;color:#1f2a44;background:#fff}.lvstep.top .lvgo{background:#c8401c;border-color:#c8401c;color:#fff}
.lvalso{font-size:14.5px;margin:4px 0 14px}.lvask{background:#f3ecd9;border-radius:12px;padding:14px}.lvask p{margin:0 0 10px;font-size:14.5px;font-weight:700;color:#2b2b33}.lvask button{font:inherit;font-size:14px;font-weight:700;border-radius:9px;border:2px solid #1f2a44;background:#fff;color:#1f2a44;padding:9px 14px;margin:0 8px 0 0;cursor:pointer}.lvask output{font-size:14px;color:#2b2b33}
.js .lvsec:not(.on){display:none}@media(min-width:620px){.lvpick{grid-template-columns:repeat(3,1fr)}.lvhero h1{font-size:33px}}</style>`;
const LV_JS = `<script>(function(){var S=[].slice.call(document.querySelectorAll('.lvsec')),B=[].slice.call(document.querySelectorAll('.lvpick button'));document.documentElement.classList.add('js');
function ev(p,t){try{goatcounter.count({path:p,title:t,event:true})}catch(e){}}
function show(k,go){if(!S.some(function(s){return s.id===k}))k=S[0].id;S.forEach(function(s){s.classList.toggle('on',s.id===k)});B.forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-k')===k)});if(go){var h=document.querySelector('#'+k+' h2');h.focus({preventScroll:true});h.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}}
B.forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-k');history.replaceState(null,'','#'+k);show(k,true);ev('lvup-pick',b.textContent)})});
addEventListener('hashchange',function(){show(location.hash.slice(1),true)});
document.addEventListener('click',function(e){var b=e.target.closest('.lvask button');if(!b)return;var w=b.closest('.lvask');ev('lvup-teach-'+b.getAttribute('data-a'),w.getAttribute('data-n'));w.querySelectorAll('button').forEach(function(x){x.remove()});w.querySelector('output').textContent='Thanks. That helps us decide what to build next.'});
show(location.hash.slice(1),false)})()</script>`;
function enLevelUpPage() {
  const url = `${EN_SITE}/level-up.html`;
  const ld = `<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"ItemList","name":"Next steps for a hobby you already have","itemListElement":LEVELUP.map((x, i) => ({"@type":"ListItem","position":i + 1,"name":x.n,"url":url + '#' + x.k}))})}</script>`;
  const go = (href, label, ev, n, ad) => `<a class="lvgo" href="${esc(href)}" target="_blank" rel="noopener${ad ? ' nofollow sponsored' : ''}" data-goatcounter-click="${ev}" data-goatcounter-title="${esc(n)}">${label}</a>`;
  let s = headEn('Stuck at Level 10 in Your Hobby? How to Reach Level 20｜Hobbinator', 'Not a beginner anymore, not sure what is next? Pick your hobby and get three next steps: one at home this week, one near you, and one in Japan.', url, null, ld).replace('</head>', () => LV_CSS + '</head>');
  s += `\n<p class="crumb"><a href="${EN_SITE}/">Hobbinator</a> › Level up your hobby</p>\n<div class="card">`;
  s += `\n<div class="lvhero"><h1>Your hobby is at level 10. What does level 20 look like?</h1><p>You are not a beginner anymore. Most guides stop before this part. Pick your hobby and see three next steps, from this week to a trip worth saving for.</p><div class="lvbar" aria-hidden="true">${Array.from({ length: 20 }, (_, i) => `<i class="${i < 10 ? 'a' : i === 19 ? 'b' : ''}"></i>`).join('')}</div><div class="lvcap" aria-hidden="true"><span>Level 1</span><span>You are here</span><span>Level 20</span></div></div>`;
  s += `\n<h2>What do you already do?</h2><div class="lvpick">` + LEVELUP.map(x => `<button type="button" data-k="${x.k}" aria-pressed="false">${esc(x.n)}</button>`).join('') + `</div>`;
  LEVELUP.forEach(x => {
    const v = x.near[2].startsWith(VT);
    s += `\n<section class="lvsec" id="${x.k}"><h2 tabindex="-1">${esc(x.n)}: from 10 to 20</h2><p class="lvsign">${esc(x.sign)}</p><p class="lvwall">${esc(x.wall)}</p>`
      + `<div class="lvstep"><div class="lvn">LEVEL<b>12</b></div><div><span class="lvwhere">At home, this week</span><h3>${esc(x.home[0])}</h3><p>${esc(x.home[1])}</p>${go(amazonUS(x.home[2]), esc(x.home[2]) + ' on Amazon', 'lvup-home', x.n, 1)}</div></div>`
      + `<div class="lvstep"><div class="lvn">LEVEL<b>15</b></div><div><span class="lvwhere">In the US, with other people</span><h3>${esc(x.near[0])}</h3><p>${esc(x.near[1])}</p>${x.near[2] ? go(v ? viatorTag(x.near[2]) : x.near[2], v ? 'See dates on Viator' : 'Open the site', 'lvup-near', x.n, v) : ''}</div></div>`
      + `<div class="lvstep top"><div class="lvn">LEVEL<b>20</b></div><div><span class="lvwhere">In Japan, with someone who does it for a living</span><h3>${esc(x.jp[0])}</h3><p>${esc(x.jp[1])}</p>${go(viatorTag(x.jp[2]), 'See dates on Viator', 'lvup-japan', x.n, 1)}</div></div>`
      + `<p class="lvalso">Many of these classes also welcome beginners. Tell the teacher what you already know when you book, and ask for the harder version.</p>`
      + (x.age ? `<p class="adnote">Tastings are for people of legal drinking age.</p>` : '')
      + (EN[x.also] ? `<p class="lvalso">A hobby that goes surprisingly well with it: <a href="${EN_SITE}/hobby/${x.also}.html">${esc(EN[x.also].n)}</a></p>` : '')
      + `<div class="lvask" data-n="${esc(x.n)}"><p>Would you learn this online from a teacher in Japan?</p><button type="button" data-a="yes">Yes, I would</button><button type="button" data-a="no">Not for me</button><output></output></div></section>`;
  });
  s += `\n<p class="adnote">Viator and Amazon buttons are affiliate links: Hobbinator may earn a commission, at no extra cost to you. As an Amazon Associate, Hobbinator earns from qualifying purchases. Guild and club links are not paid. Classes were checked in December 2026, so please confirm details on the booking page.</p>`;
  s += enQuizCta('lv');
  s += `\n</div>` + enFooter() + LV_JS + `\n</div></body></html>`;
  return s;
}

// 検索の入口：日本旅行を「家でしている趣味」から探す人向け（en/japan-by-hobby.html）。中身は LEVELUP の日本の分
function enJapanByHobbyPage() {
  const url = `${EN_SITE}/japan-by-hobby.html`;
  const ld = `<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"ItemList","name":"Things to do in Japan, by hobby","itemListElement":LEVELUP.map((x, i) => ({"@type":"ListItem","position":i + 1,"name":`${x.n}: ${x.jp[0]}`,"url":url + '#' + x.k}))})}</script>`;
  let s = headEn('Things to Do in Japan, Based on the Hobby You Already Have｜Hobbinator', 'Going to Japan and love cooking, pottery, sewing, plants, photography or drawing? One class to book for each hobby, and what to pick up again when you get home.', url, null, ld).replace('</head>', () => LV_CSS + '</head>');
  s += `\n<p class="crumb"><a href="${EN_SITE}/">Hobbinator</a> › Japan by hobby</p>\n<div class="card"><h1>Things to do in Japan, based on the hobby you already have</h1><div class="rule"></div>`;
  s += `\n<p class="desc">Most Japan guides ask which city you want to see. Start with what you do at home instead. Here is one class or tour for each of ${LEVELUP.length} hobbies, and a related Japanese hobby you can keep doing after the trip.</p>`;
  s += `\n<div class="chips">` + LEVELUP.map(x => `<a class="chip" href="#${x.k}" style="text-decoration:none">${esc(x.n)}</a>`).join('') + `</div>`;
  LEVELUP.forEach(x => {
    s += `\n<section id="${x.k}"><h2>If you love ${esc(x.n.toLowerCase())}</h2><div class="lvstep" style="display:block;border:0;padding:0"><h3>${esc(x.jp[0])}</h3><p>${esc(x.jp[1])}</p><a class="lvgo" href="${esc(viatorTag(x.jp[2]))}" target="_blank" rel="noopener nofollow sponsored" data-goatcounter-click="jbh-japan" data-goatcounter-title="${esc(x.n)}">See dates on Viator</a></div>`
      + `<p class="lvalso" style="margin-top:12px">Back home: try <a href="${EN_SITE}/hobby/${x.also}.html">${esc(EN[x.also].n)}</a>, or see <a href="${EN_SITE}/level-up.html#${x.k}">the next steps for ${esc(x.n.toLowerCase())}</a>.</p></section>`;
  });
  s += `\n<h2>Before you book</h2><p style="font-size:14.5px">Many classes are made for first-timers. If you already have the hobby, say so when you book and ask what they can do for you. Bring one photo of your own work. It explains your level faster than words.</p>`;
  s += `\n<p class="adnote">Viator buttons are affiliate links: Hobbinator may earn a commission, at no extra cost to you. Classes were checked in December 2026, so please confirm details on the booking page. Tastings are for people of legal drinking age.</p>`;
  s += `\n<p style="font-size:14.5px">No hobby yet? <a href="${EN_SITE}/japanese-hobbies.html">Browse Japanese hobbies</a>.</p>` + enQuizCta('jbh') + `\n</div>` + enFooter() + `\n</div></body></html>`;
  return s;
}

// 英語ガチャの説明の窓。検索から来た人と検索エンジンに、何をする物かを伝える（en/gacha.html）
const gaLink = (id, t) => `<a href="${EN_SITE}/hobby/${id}.html">${t}</a>`;
const GACHA_ABOUT = `<div class="panel" id="p-about"><div class="sheet">
<h2>What is this?</h2><p>A random hobby generator, built like the capsule toy machines (gacha) you find all over Japan. You turn the handle, a capsule drops, and inside is one hobby out of 1,060.</p>
<h2>How it works</h2><ul><li>Answer 3 quick questions. They make your coin and nudge the machine toward hobbies you might like.</li><li>Spin once, or spin 10 at a time.</li><li>Open the capsule. You get a short description, a video or a guide, and a first step.</li><li>Every hobby you find goes into your collection, which stays in your browser.</li></ul>
<h2>Is it really random?</h2><p>Your coin tilts the odds, and luck does the rest. Rarity shows how unusual a hobby is, not how good it is. Classic capsules hold familiar hobbies like baking. Mythic ones hold ${gaLink(27, 'manhole cover hunting')}, ${gaLink(335, 'slime mold hunting')} and ${gaLink(341, 'watching tardigrades')}.</p>
<h2>I got something I would never do</h2><p>Good. Ask what part puts you off, then spin again. Knowing why you said no is the fastest way to find what you would say yes to.</p>
<h2>Want a better match?</h2><p>The <a href="${EN_SITE}/game.html?p=gab">hobby quiz</a> asks yes/no questions and looks for the hobby that fits you. You can also browse <a href="${EN_SITE}/unique-hobbies.html">unusual hobbies</a>, <a href="${EN_SITE}/japanese-hobbies.html">Japanese hobbies</a> and <a href="${EN_SITE}/cheap-hobbies.html">cheap hobbies</a>.</p>
<h2>Who made it?</h2><p>Doushima Sho, a nationally certified career consultant in Japan, for people who say "I have no hobbies." It is free and needs no sign-up. Some links earn a commission.</p>
<button class="close" id="aboutclose">Back to the machine</button></div></div>`;
// 実際にやっている人の体験（番号→[書いた人, 要約, 元記事]）。文は写さず、要約して必ず元記事にリンクする。2027-01-01に元記事を読んで確認
const EN_VOICES = {
  KINTSUGI: ['Margie Yap, tea blogger', 'She taught herself. Her first kit, glue with fake gold powder, looked wrong to her, so she moved to real lacquer and built a humidity box to cure it. Mending a few cups took more than a year, and the lacquer gave her rashes.', 'https://issoantea.com/it-is-harder-than-it-looks/'],
  SASHIKO: ['Shaina Scott, Yumi Yarns', 'The stitching was fine. Drawing the grid was the hard part. She erased it several times, then stopped copying the book and spaced the pattern to fit her own cloth. About halfway through, her hands found a rhythm.', 'https://www.yumiyarns.com/single-post/a-finished-sampler-and-what-i-learned-along-the-way'],
  BONSAI: ['Chris, Japan Powered', 'About half of his trees die, and he says so openly. Too much water kills them and so does too little. His main lesson is to stop fussing and let the tree grow at its own speed.', 'https://www.japanpowered.com/philosophy/what-ive-learned-from-killing-bonsai-trees'],
  TEA: ['Don Maybin, more than 40 years of lessons', 'He started because he wanted to speak more polite Japanese, and stayed because the tea itself pulled him in. He also writes about the public ceremony that went so badly he never did another one.', 'https://donmaybin.substack.com/p/the-japanese-public-tea-ceremony'],
  SHOGI: ['A blogger from rural Ireland', 'New in Japan and teaching, this blogger told a class about wanting to learn shogi. A history teacher offered to help, and the two met for 40 minutes a week for almost five years. The verdict: better by far than chess, and still so much to learn.', 'https://thecraftyplayersdotcom.wordpress.com/2016/12/09/shogi-and-i/'],
  SHODO: ['J.D. Wisgo, five years in', 'Mostly self-taught, with a handful of lessons in Japan and the US. Five years and at least ten brushes later, several of them ruined, the gains are quicker cleaning, surer strokes and a better balanced page. There is still something to fix in every piece.', 'https://selftaughtjapanese.com/2025/09/15/five-years-into-japanese-calligraphy-photo-gallery/'],
  KYUDO: ['Zacky Chan, two months in', 'By month two he could shoot alone and was almost certain the arrow would not clear the dojo roof. The release was the painful part: the string kept slapping his forearm and left welts. What puzzled him most was the idea of practicing one single shot forever.', 'https://gaijinexplorer.wordpress.com/2012/08/28/my-current-kyudo/'],
  IKEBANA: ['Ilse Beunen, ikebana teacher', 'She took it up for pleasure and was sure she would never teach. After moving to Yokohama and finding a new teacher, she earned a certificate and started with friends in her living room. Teaching turned out to be what made her better.', 'https://www.ikebana.be/post/the-fear-of-teaching-and-why-i-did-it-anyway-4'],
  MANHOLE: ['Cooper Komatsu, 534 covers in one summer', 'The rules: shoot from straight above, and keep your own shadow out of the picture. When Osaka started to repeat itself, the answer was to travel to places where several towns meet, because the designs change at the border.', 'https://cegu.uchicago.edu/?p=15340'],
  GUNPLA: ['Will Peterman, new builder', 'A friend named Joey got him into it. The parts snap together without glue, a basic pair of nippers costs under $10, and whole afternoons vanish. The instructions for one kit were entirely in Japanese. He expects to spend too much money on this.', 'https://willsdumbbrain.substack.com/p/on-gunpla'],
  GOSHUIN: ['Kay, 15 years in Japan', 'Of all the things she has collected, this is one that lasted. Her tips: carry cash, never photograph the person writing, and if you forget your book, ask for a loose sheet and glue it in later.', 'https://tinytotintokyo.com/guide-to-goshuin-shrine-and-temple-stamps-in-japan'],
};
const VOICE_IDS = { 47: 'KINTSUGI', 51: 'SASHIKO', 1: 'BONSAI', 275: 'TEA', 213: 'SHOGI', 26: 'GOSHUIN', 221: 'SHODO', 178: 'KYUDO', 276: 'IKEBANA', 27: 'MANHOLE', 49: 'GUNPLA' };
const voiceBox = (id, head) => { const v = EN_VOICES[VOICE_IDS[id]]; return v ? `<div class="voice">${head ? `<b class="vh">${esc(head)}</b>` : ''}<p>${esc(v[1])}</p><a href="${esc(v[2])}" target="_blank" rel="noopener" data-goatcounter-click="en-voice" data-goatcounter-title="${esc(VOICE_IDS[id])}">${esc(v[0])}: read the full story →</a></div>` : ''; };

function enHobbyPage(id) {
  const i = id - 1, h = HOBBIES[i], e = EN[id];
  const url = `${EN_SITE}/hobby/${id}.html`, ja = `${SITE}/hobby/${id}.html`;
  const cores = Object.entries(h[3]).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => CORE_EN[x[0]]);
  const grp = EN_GROUPS.find(g => g[0] === e.g);
  const desc = `What is ${e.n}? ${e.d} How to start, what you need, and how the hobby deepens over time.`;
  const ld = `<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"Article","headline":`${e.n}: what it is and how to start`,"inLanguage":"en","description":e.d,"mainEntityOfPage":url,"publisher":{"@type":"Organization","name":"Hobbinator"}})}</script>`;
  let s = headEn(`${e.n}: what it is and how to start｜Hobbinator`, desc, url, ja, ld + FS_JS + VID_CSS);
  const ev3 = enVids(id);
  s += e.g ? `\n<p class="crumb"><a href="${EN_SITE}/">Hobbinator</a> › <a href="${EN_SITE}/japanese-hobbies.html#${e.g}">${esc(grp ? grp[1] : 'Japanese hobbies')}</a></p>`
    : `\n<p class="crumb"><a href="${EN_SITE}/">Hobbinator</a> › ${esc(DAI_EN[h[1]] || 'Hobbies')}</p>`;
  s += `\n<div class="card"><h1>${esc(e.n)}${e.jp ? '<span class="jpbadge">best in Japan</span>' : ''}</h1><p class="janame">${esc(h[0])}</p><div class="rule"></div>`;
  s += `\n<p class="desc">${esc(e.d)}</p>`;
  if (ev3.length) s += `\n<h2><span class="stepn">Step 1</span>Watch a video</h2>` + vidBox(ev3, id, e.n, 'en-video');
  s += fsBar(id, e.n);
  s += `\n<h2>Made for people who love</h2><div class="chips">${cores.map(c => `<span class="chip">${esc(c)}</span>`).join('')}</div>`;
  s += `\n<h2>At a glance</h2><dl class="spec">`
    + `<dt>What you get</dt><dd>${GAIN_EN[h[11]]}</dd><dt>Time per session</dt><dd>${SPAN_EN[h[12]]}</dd>`
    + `<dt>Learning curve</dt><dd>${CURVE_EN[h[13]]}</dd><dt>Indoors / outdoors</dt><dd>${meter(h[7], 5)} ${OUT_EN[h[7]]}</dd>`
    + `<dt>Cost to start</dt><dd>${meter(h[8], 5)} ${COST_EN[h[8]]}</dd><dt>Rarity</dt><dd>${meter(4 - h[10], 5)} ${RARE_EN[h[10]]}</dd></dl>`;
  if (e.k) s += `\n<h2>How it deepens</h2>\n<ol class="deep">` + e.k.map((d, k) => `<li><span class="dnum">${k + 1}</span><span class="dtxt">${esc(d)}</span></li>`).join('') + `</ol>`;
  if (VOICE_IDS[id]) s += `\n<h2>What it is really like</h2>` + voiceBox(id);
  s += `\n<h2 id="start"><span class="stepn">Step ${ev3.length ? 2 : 1}</span>Get your first thing</h2>\n<div class="tools" data-fsid="${id}" data-fsn="${esc(e.n)}">`
    + enTools(id).map(t => `<a class="tool" data-fs="t" href="${amazonUS(t[0])}" target="_blank" rel="noopener nofollow sponsored" data-goatcounter-click="en-shop-amazon" data-goatcounter-title="${esc(e.n)}"><b>${esc(t[0])}</b><span>${esc(t[1])}</span><em class="buy">See it on Amazon →</em></a>`).join('')
    + `</div>` + (AMAZON_US_TAG ? `<p class="adnote">As an Amazon Associate, Hobbinator earns from qualifying purchases.</p>` : '');
  const via = viatorFor(id);
  if (via) s += `\n<h2>Try it in Japan</h2><p style="font-size:14.5px">Planning a trip? Try it once with a local teacher or guide.</p>`
    + `<div class="tools"><a class="tool" href="${esc(via[1])}" target="_blank" rel="noopener nofollow sponsored" data-goatcounter-click="en-viator" data-goatcounter-title="${esc(e.n)}"><b>${esc(via[0])}</b><span>Opens Viator, a booking site for tours and classes</span></a></div>`
    + `<p class="adnote">Hobbinator may earn a commission from bookings.</p>`;
  s += levelupLink(id);
  s += `\n<h2>See more videos</h2>` + `<div class="exps" style="margin-top:10px"><a class="expbtn" href="https://www.youtube.com/results?search_query=${encodeURIComponent(e.n.replace(/\s*\(.*\)/, '') + ' for beginners')}" target="_blank" rel="noopener" data-goatcounter-click="en-youtube" data-goatcounter-title="${esc(e.n)}">Watch beginner videos on YouTube</a></div>`;
  // related: compatible hobbies that have English pages, then same group
  const rel = [];
  mates(i).forEach(j => { if (EN[j + 1] && rel.length < 4) rel.push(j + 1); });
  EN_IDS.forEach(k => { if (rel.length < 4 && k !== id && e.g && EN[k].g === e.g && !rel.includes(k)) rel.push(k); });
  if (rel.length) s += `\n<h2>You might also like</h2><div class="mates">` + rel.map(k => `<a class="mate" href="${EN_SITE}/hobby/${k}.html">${esc(EN[k].n)}</a>`).join('') + `</div>`;
  s += enSoon();
  s += `\n</div>`;
  const pos = EN_IDS.indexOf(id), pv = EN_IDS[pos - 1], nx = EN_IDS[pos + 1];
  s += `\n<div class="nav">` + (pv ? `<a href="${EN_SITE}/hobby/${pv}.html">← ${esc(EN[pv].n)}</a>` : `<a href="${EN_SITE}/">← Home</a>`)
    + (nx ? `<a class="next" href="${EN_SITE}/hobby/${nx}.html">${esc(EN[nx].n)} →</a>` : `<a class="next" href="${EN_SITE}/">Home →</a>`) + `</div>`;
  s += enFooter() + `\n</div></body></html>`;
  return s;
}

function enListBody(withDeep, opt) {
  let s = '';
  EN_GROUPS.forEach(([g, name, lead]) => {
    const ids = EN_IDS.filter(id => EN[id].g === g);
    if (!ids.length) return;
    s += `\n<div class="rsec" id="${g}"><h2>${esc(name)}</h2><p class="rlead">${esc(lead)}</p><div class="${withDeep ? 'llist' : 'engrid'}">`;
    ids.forEach(id => {
      const e = EN[id];
      s += withDeep
        ? `<a class="litem" href="${EN_SITE}/hobby/${id}.html"><div class="lrow">${enVids(id)[0] ? `<img class="lthumb" loading="lazy" src="https://i.ytimg.com/vi/${esc(enVids(id)[0].id)}/mqdefault.jpg" alt="">` : ''}<div class="lbody"><b>${esc(e.n)}</b>${e.jp ? '<span class="jpbadge">best in Japan</span>' : ''}<span class="ldesc">${esc(e.d)}</span></div></div><span class="ldeep">▸ ${esc(e.k[2])}</span></a>`
        : `<a class="encard" href="${EN_SITE}/hobby/${id}.html"><b>${esc(e.n)}</b><span>${esc(e.d.split('. ')[0].replace(/\.$/, ''))}.</span></a>`;
    });
    s += `</div>` + (opt && opt.after ? opt.after(g) : '') + `</div>`;
  });
  return s;
}

// 英語トップ：テーマごとの写真（実物を見て選んだ [動画, 場面]。場面なし＝表紙）
const EN_THEME_PIC = { 'new-year-hobbies': ['e9JjO06JMxs',''], 'hobby-night-ideas': ['e9JjO06JMxs','2'], 'hobbies-to-do-at-home': ['DC8tz_ED65s','1'], 'craft-hobbies': ['5E7DOT8mQ9o','2'], 'creative-hobbies': ['cuAqwgEaLD4','2'], 'cheap-hobbies': ['Gl9qtBbKhEk',''], 'relaxing-hobbies': ['fzQqZIjYz10','2'], 'hobbies-to-do-alone': ['o97e_mGejiw','1'], 'hobbies-to-do-at-night': ['MHAjyHtZQZQ',''], 'outdoor-hobbies': ['tDQzCsaYau4','2'], 'active-hobbies': ['PBmijBB57Go','2'], 'hobbies-for-couples': ['HgKodiI2MMc','2'], 'hobbies-for-retirees': ['ER-8hZHdcms','1'], 'lifelong-hobbies': ['NJrIlBvbO7I',''], 'unique-hobbies': ['hTE5550NU3k','1'], 'easy-hobbies-for-beginners': ['2dTYfNP7zC0','2'], 'hobbies-for-introverts': ['zSg_O46kHXc','2'], 'hobbies-that-make-you-smarter': ['oZTdT8MQexk','1'], 'hobbies-to-make-friends': ['w58ADeS1a-k','1'], 'skill-based-hobbies': ['nk7vu2RYxvI','1'], 'screen-free-hobbies': ['kUsxMXwCW8A','2'], 'rainy-day-hobbies': ['Y-_QmBrakfg',''], 'collecting-hobbies': ['TarqjBtjmhI',''], 'mindful-hobbies': ['_yeR8UAC-go','1'], 'weekend-hobbies': ['QFW2wnZwSyc',''], 'hobbies-for-adults': ['4SXQ_wlbWog','2'], 'food-hobbies': ['DMDFyykOQXM',''] };
const EN_JP_PIC = [[47, 'Y-_QmBrakfg', ''], [51, '5E7DOT8mQ9o', '2'], [1, '_yeR8UAC-go', '1'], [221, 'Er0_DUuXmms', ''], [26, 'TarqjBtjmhI', ''], [27, 'fHpPHl-6pno', '1'], [275, 'NJrIlBvbO7I', ''], [737, 'w58ADeS1a-k', '1'], [276, 'FJK-fzYLYzM', '2'], [178, '3iIP0JJB7v0', ''], [69, 'VPVI5_lC8Sw', ''], [213, '0ABrpbjoHCk', '']];
const EN_HOME_CSS = `<style>
.wrap{max-width:1040px;position:relative}.brand{font-size:clamp(28px,7vw,40px);position:relative;z-index:2;margin-bottom:6px}
#ewall{top:0;height:600px;z-index:0;left:calc(50% - 50vw)!important;right:calc(50% - 50vw)!important}
.eh{position:relative;z-index:1;text-align:center;padding:0 0 26px}
.eh:before{content:"";position:absolute;z-index:-1;left:50%;top:-70px;width:min(100vw,920px);height:330px;transform:translateX(-50%);background:radial-gradient(closest-side,rgba(232,226,255,.97) 30%,rgba(232,226,255,0))}
.eh h1{font-size:clamp(32px,8.4vw,62px);line-height:1.12;max-width:13em;margin:0 auto 8px;color:#3b2157;text-wrap:balance;text-shadow:0 0 10px #fff,0 0 10px #fff,0 0 20px #fff,0 0 30px #fff}
.eh>p{display:inline-block;margin:0 auto 18px;font-weight:700;font-size:clamp(14px,3.8vw,17px);line-height:1.5;color:#4a3a66;background:rgba(255,255,255,.88);border-radius:999px;padding:5px 18px}
.ehg{display:grid;grid-template-columns:1fr 1fr;gap:14px;max-width:780px;margin:0 auto}
.ehc{position:relative;display:flex;flex-direction:column;justify-content:flex-end;min-height:clamp(318px,84vw,400px);border-radius:26px;overflow:hidden;text-decoration:none;color:#fff;text-align:left;padding:16px;box-shadow:0 0 0 5px #fff,0 16px 34px rgba(70,30,110,.3);transition:transform .18s}
.ehc:hover{transform:translateY(-5px)}.ehc:active{transform:scale(.98)}
.ehc.a{background:radial-gradient(circle at 50% 36%,#ffe7a0,#ff9a4a 46%,#e4572e)}.ehc.b{background:radial-gradient(circle at 50% 36%,#fff,#ffb3d0 46%,#d8459a)}
.ehc:before{content:"";position:absolute;left:50%;top:38%;width:170%;aspect-ratio:1;transform:translate(-50%,-50%);background:repeating-conic-gradient(rgba(255,255,255,.22) 0 8deg,transparent 8deg 22deg);-webkit-mask:radial-gradient(circle,#000,transparent 66%);mask:radial-gradient(circle,#000,transparent 66%)}
.ehc img{position:absolute;left:50%;transform:translateX(-50%);filter:drop-shadow(0 10px 12px rgba(80,20,40,.35))}
.ehc.a img{top:3%;height:60%;width:auto;max-width:none}.ehc.b img{top:4%;height:55%;width:auto;max-width:none}
.ehc:after{content:"";position:absolute;inset:46% 0 0;background:linear-gradient(transparent,rgba(60,10,40,.86) 52%)}
.ehc b,.ehc span,.ehc i{position:relative;z-index:1}.ehc b{font-family:"RocknRoll One",sans-serif;font-weight:400;font-size:clamp(18px,4.9vw,28px);line-height:1.2;text-shadow:0 2px 6px rgba(60,10,30,.5)}
.ehc span{font-size:clamp(12px,3.2vw,14.5px);line-height:1.45;margin:5px 0 11px;opacity:.96}.ehc i{align-self:stretch;text-align:center;font-style:normal;font-weight:700;background:#fff;color:#b0306a;border-radius:999px;padding:9px 6px;font-size:clamp(14px,3.9vw,17px);line-height:1.3}.ehc.a i{color:#c8430f}
.ehq{display:inline-block;margin-top:16px;color:#5b2f7c!important;font-weight:700;font-size:15px;background:rgba(255,255,255,.85);border-radius:999px;padding:4px 16px}
.card{position:relative;z-index:1}.card h2{font-size:clamp(20px,5.2vw,27px);letter-spacing:0;border:0;padding:0;margin:34px 0 12px;color:#3b2157;font-family:"RocknRoll One",sans-serif;font-weight:400;line-height:1.3}
.card>h2:first-of-type{margin-top:6px}.esub{font-size:14.5px;margin:-6px 0 12px;color:#6a5c70}
.pgrid{display:grid;grid-template-columns:repeat(2,1fr);gap:11px}@media(min-width:760px){.pgrid{grid-template-columns:repeat(4,1fr);gap:14px}.pgrid.p3{grid-template-columns:repeat(3,1fr)}}
.pt{position:relative;display:block;aspect-ratio:4/3;border-radius:16px;overflow:hidden;background:linear-gradient(135deg,#7a4fc0,#2f1859);text-decoration:none;box-shadow:0 6px 16px rgba(70,40,110,.2);transition:transform .18s}.pt:hover{transform:translateY(-4px)}
.pt img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .5s}.pt:hover img{transform:scale(1.06)}
.pt:after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 32%,rgba(20,6,40,.9))}.pt b{position:absolute;left:12px;right:10px;bottom:10px;z-index:1;color:#fff;font-size:15px;line-height:1.28;text-shadow:0 1px 5px rgba(0,0,0,.6);text-wrap:balance}.pt b small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:12px;font-weight:500;line-height:1.4;opacity:.92;margin-top:3px}
.pstrip{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding:2px 2px 12px;margin:0 -4px}.pstrip .pt{flex:0 0 min(62vw,236px);scroll-snap-align:start}
.emore{display:inline-block;margin-top:12px;font-weight:700}.emini{display:flex;flex-wrap:wrap;gap:9px;margin-top:14px}.emini a{background:#fff;border-radius:999px;padding:8px 16px;font-size:14px;font-weight:700;color:#5b2f7c;text-decoration:none;box-shadow:0 2px 8px rgba(80,40,120,.14)}
.card .lvin{border-radius:18px}
</style>`;
function enHomePage() {
  const url = `${EN_SITE}/`, N = HOBBIES.length.toLocaleString('en-US');
  const ld = `<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"WebSite","name":"Hobbinator","url":url,"inLanguage":"en","description":"Find a hobby you didn't know existed: a 1-minute hobby quiz and an encyclopedia of over 1,000 hobbies from Japan."})}</script>`;
  let s = headEn(`Hobbinator｜Find a hobby you didn't know existed`, `What hobby should I try? Take a free 1-minute hobby quiz and explore ${N} hobbies, from crafts and cooking to Japanese traditions, with how to start each one.`, url, `${SITE}/`, ld);
  s = s.replace('</head>', `<script src="${SITE}/rich.js"></script>\n${EN_HOME_CSS}\n</head>`).replace('<a class="brand"', '<div id="ewall" data-wall></div>\n<a class="brand"');
  const pic = (id, f) => { const v = typeof id === 'string' ? { id } : enVids(id)[0]; return v ? `<img loading="lazy" src="https://i.ytimg.com/vi/${esc(v.id)}/${f ? 'mq' + f : 'mqdefault'}.jpg" alt="">` : ''; };
  const tile = (href, name, id, f, sub, ev) => `<a class="pt" href="${href}"${ev ? ` data-goatcounter-click="${ev}"` : ''}>${pic(id, f)}<b>${esc(name)}${sub ? `<small>${esc(sub)}</small>` : ''}</b></a>`;
  const hob = id => tile(`${EN_SITE}/hobby/${id}.html`, EN[id].n.replace(/\s*\(.*\)/, ''), id, 0, EN[id].d);
  s += `\n<section class="eh"><h1>Find a hobby you didn't know existed</h1><p>${N} hobbies from Japan's hobby finder. Free, no sign-up.</p>
<div class="ehg"><a class="ehc a" href="${EN_SITE}/game.html?p=e0" data-goatcounter-click="en-home-game"><img src="${SITE}/happy.webp" alt="The hobby god Doushimasho"><b>Ask the hobby god</b><span>He guesses yours from yes or no answers</span><i>Read my mind</i></a>
<a class="ehc b" href="${EN_SITE}/gacha.html?p=e0g" data-goatcounter-click="en-home-gacha"><img src="${SITE}/gacha-full_en.webp" alt="Hobby Gacha capsule machine"><b>Spin the Hobby Gacha</b><span>Open a capsule, meet a new hobby</span><i>Spin</i></a></div>
<a class="ehq" href="${EN_SITE}/quiz.html?p=e0" data-goatcounter-click="en-home-quiz">In a hurry? Take the 1-minute quiz</a></section>`;
  s += `\n<div class="card"><h2>Hobbies from Japan</h2><p class="esub">Broken bowls mended with gold, tiny trees, and the seals you collect at temples.</p><div class="pstrip">` + EN_JP_PIC.map(x => tile(`${EN_SITE}/hobby/${x[0]}.html`, EN[x[0]].n.replace(/\s*\(.*\)/, ''), x[1], x[2], EN[x[0]].d)).join('') + `</div><a class="emore" href="${EN_SITE}/japanese-hobbies.html">See all ${EN_IDS.filter(id => EN[id].g).length} Japanese hobbies →</a>`;
  s += `\n<a class="lvin" href="${EN_SITE}/level-up.html" data-goatcounter-click="lvup-home-in"><b>Already have a hobby?</b><span>Take it from level 10 to level 20 →</span></a>`;
  s += `\n<h2>What kind of hobby are you after?</h2><div class="pgrid p3">` + EN_ROUNDUPS.map(r => { const p = EN_THEME_PIC[r.slug] || [0]; return tile(`${EN_SITE}/${r.slug}.html`, r.short, p[0], p[1]); }).join('') + `</div><div class="emini"><a href="${EN_SITE}/gacha.html">Random hobby generator</a><a href="${EN_SITE}/japan-by-hobby.html">Japan trip by hobby</a><a href="${EN_SITE}/no-hobbies.html">I have no hobbies</a></div>`;
  // よく知られた趣味をジャンルごとに1つずつ
  const seen = {}, pop = [];
  HOBBIES.map((h, i) => [h, i + 1]).filter(([h, id]) => h[10] >= 3 && !jpPlace(id) && h[1] !== 'ゲーム' && enVids(id).length).forEach(([h, id]) => { if (pop.length < 12 && !seen[h[1]]) { seen[h[1]] = 1; pop.push(id); } });
  s += `\n<h2>Popular hobbies to start with</h2><div class="pgrid">` + pop.map(hob).join('') + `</div>`;
  s += enQuizCta('e0b');
  s += `\n</div>` + enFooter() + `\n</div></body></html>`;
  return s;
}

function enJapanesePage() {
  const url = `${EN_SITE}/japanese-hobbies.html`;
  const n = new Set(enListBody(true).match(/hobby\/\d+\.html/g) || []).size;
  const faq = [
    ['What are traditional Japanese hobbies?', `Popular ones include tea ceremony (chado), calligraphy (shodo), bonsai, ikebana, kintsugi pottery repair, sashiko stitching, origami, haiku and go. This guide covers ${n} hobbies, grouped by what you actually do.`],
    ['Can I try Japanese hobbies outside Japan?', 'Most of them, yes. Crafts, cooking, calligraphy, games and instruments only need tools you can buy online. A few, marked "best in Japan", such as temple seals, bathhouses or watching sumo live, are best enjoyed on a trip.'],
    ['Which Japanese hobby is easiest to start?', 'Moss terrariums, kokedama, sashiko and brewing Japanese tea are fun from day one and cost little. Go, shogi and kendama are cheap to start but reward years of practice.']
  ];
  const ld = `<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"FAQPage","mainEntity":faq.map(q=>({"@type":"Question","name":q[0],"acceptedAnswer":{"@type":"Answer","text":q[1]}}))})}</script>`;
  let s = headEn(`${n} Japanese hobbies to try: traditional crafts, tea, games and more｜Hobbinator`, `${n} Japanese hobbies, from kintsugi and sashiko to tea ceremony, shogi and sticker trading. What each one is, how to start, and how it deepens over time.`, url, `${SITE}/japanese-hobbies.html`, ld);
  s += `\n<p class="crumb"><a href="${EN_SITE}/">Hobbinator</a> › Japanese hobbies</p>`;
  s = enArtHead(s, 'japanese-hobbies');
  s += `\n<div class="card">` + enArt('japanese-hobbies') + `<h1>${n} Japanese hobbies to try, and how each one deepens</h1><div class="rule"></div>`;
  s += `\n<p class="desc">Japanese hobbies are having a moment. On Pinterest, searches for sashiko grew about sixteenfold in 2026, and quiet, hands-on crafts are spreading among younger people worldwide.</p>`;
  s += `\n<p style="font-size:14.5px">This guide comes from a Japanese database of over a thousand hobbies. For each one we show not just what it is, but <b>what it becomes if you keep going</b>, because whether a hobby sticks usually depends on how deep it gets, not on how it starts.</p>`;
  s += `\n<p style="font-size:14.5px">Along the way you will meet ${Object.keys(VOICE_IDS).length} people who really do these hobbies, in short summaries of what they wrote, with links to the full stories.</p>`;
  const spin = (ev, a, b) => `\n<a class="lvin" href="${EN_SITE}/gacha.html?t=wa" data-goatcounter-click="${ev}"><b>${a}</b><span>${b} →</span></a>`;
  s += spin('jh-gacha-top', 'Too many to choose from?', 'Let the capsule machine pick a Japanese hobby for you');
  s += `\n<a class="lvin" href="${EN_SITE}/japan-by-hobby.html" data-goatcounter-click="jbh-in"><b>Going to Japan?</b><span>Find a class for the hobby you already have →</span></a>`;
  s += enListBody(true, {
    after: g => Object.keys(VOICE_IDS).filter(id => EN[id].g === g).map(id => voiceBox(id, 'What it is really like: ' + EN[id].n)).join('')
      + (g === 'still' ? `\n<a class="lvin" href="${EN_SITE}/game.html?p=jh" data-goatcounter-click="jh-quiz"><b>Halfway. Nothing has grabbed you yet?</b><span>Answer yes or no, and the hobby god will guess yours →</span></a>` : '')
  });
  s += `\n<h2>Three more people, three more hobbies</h2><p style="font-size:14.5px">Not in the list above, but very Japanese all the same.</p>` + Object.keys(VOICE_IDS).filter(id => !EN[id].g).map(id => voiceBox(id, EN[id].n) + `<p style="margin:-10px 0 18px 18px;font-size:13.5px"><a href="${EN_SITE}/hobby/${id}.html">How to start ${esc(EN[id].n)}</a></p>`).join('');
  if (VIATOR_PID) s += `\n<h2>Visiting Japan? Try one in person</h2><p style="font-size:14.5px">Classes and visits you can book ahead.</p><div class="tools">`
    + [47, 275, 221, 1, 152, 69, 440, 737].map(id => { const v = viatorFor(id); return `<a class="tool" href="${esc(v[1])}" target="_blank" rel="noopener nofollow sponsored" data-goatcounter-click="en-viator-list" data-goatcounter-title="${esc(EN[id].n)}"><b>${esc(v[0])}</b><span>Opens Viator</span></a>`; }).join('')
    + `</div><p class="adnote">Hobbinator may earn a commission from bookings.</p>`;
  if (AMAZON_US_TAG) s += `\n<p class="adnote">As an Amazon Associate, Hobbinator earns from qualifying purchases.</p>`;
  s += `\n<h2>Frequently asked questions</h2>\n<dl class="faq2">` + faq.map(q => `<dt>${esc(q[0])}</dt><dd>${esc(q[1])}</dd>`).join('') + `</dl>`;
  s += enSoon();
  s += `\n</div>` + enFooter() + `\n</div></body></html>`;
  return s;
}

const enUrls = [];
if (EN_IDS.length) {
  fs.mkdirSync(path.join('en', 'hobby'), { recursive: true });
  EN_IDS.forEach(id => { fs.writeFileSync(path.join('en', 'hobby', id + '.html'), enHobbyPage(id)); enUrls.push(`${EN_SITE}/hobby/${id}.html`); });
  fs.writeFileSync(path.join('en', 'index.html'), enHomePage());
  // 英語の簡易診断（en/quiz.html）と、そのデータ
  fs.writeFileSync(path.join('en', 'en_data.js'), '/* build_pages.js が自動生成：英語版の趣味名とひとこと（番号順）、3つ目=日本でしかできない */\nvar EN_H=' + JSON.stringify(HOBBIES.map((h, i) => EN[i + 1] ? [EN[i + 1].n, EN[i + 1].d, jpFlag(i + 1)] : [h[0], '', 1])) + ';\nvar EN_P=' + JSON.stringify(HOBBIES.map((h, i) => EN[i + 1] ? enTools(i + 1)[0][0] : '')) + ';\nvar EN_VIA=' + JSON.stringify(Object.fromEntries(Object.keys(VIATOR_MAP).map(k => [k - 1, viatorFor(+k)]).filter(x => x[1]))) + ';\nvar EN_VID=' + JSON.stringify(Object.fromEntries(Object.keys(VIDEOS_EN).map(k => [k - 1, enVids(k).slice(0, 1).map(v => [v.id, v.t])]).filter(x => x[1].length))) + ';\n');
  try {
    const q = fs.readFileSync('en_quiz.html', 'utf8').replace(/<!--TPL-->[\s\S]*?<!--\/TPL-->\n?/, '').split('__EN_SITE__').join(EN_SITE).split('__SITE__').join(SITE)
      .replace('__TL__', JSON.stringify(EN_TL)).replace('__MORE__', JSON.stringify(EN_ROUNDUPS.slice(0, 8).map(r => [r.slug + '.html', r.short])));
    fs.writeFileSync(path.join('en', 'quiz.html'), q); enUrls.push(`${EN_SITE}/quiz.html`);
  } catch (e) { console.warn('en_quiz.html がないので英語の簡易診断は作りません'); }
  // 英語の趣味ガチャ（gacha.html の文言・データの部分を英語に差し替えて en/gacha.html を作る）
  try {
    let g = fs.readFileSync('gacha.html', 'utf8');
    const enL = fs.readFileSync('en_gacha_L.js', 'utf8');
    g = g.slice(0, g.indexOf('/*L_START*/')) + enL + g.slice(g.indexOf('/*L_END*/') + '/*L_END*/'.length);
    const head = `<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<title>Random Hobby Generator: Spin the Hobby Gacha (1,060 Hobbies)｜Hobbinator</title>
<meta name="description" content="A random hobby generator that works like a Japanese capsule machine. Answer 3 quick questions, turn the handle, and get one of 1,060 hobbies with a first step to try. Free, no sign-up.">
<link rel="canonical" href="${EN_SITE}/gacha.html">
<link rel="alternate" hreflang="en" href="${EN_SITE}/gacha.html">
<link rel="alternate" hreflang="ja" href="${SITE}/gacha.html">
<meta property="og:type" content="website">
<meta property="og:title" content="Random Hobby Generator: spin the Hobby Gacha">
<meta property="og:description" content="Make a coin, spin, and collect hobbies from over 1,000.">
<meta property="og:image" content="${SITE}/gacha-ogp-en.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" sizes="32x32" href="${SITE}/favicon-32.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Nunito:wght@700;800;900&display=swap" rel="stylesheet">
<style>:root{--ff:"Nunito"}</style>
`;
    g = g.slice(0, g.indexOf('<html lang="ja">')) + head + g.slice(g.indexOf('<script data-goatcounter'));
    g = g.replace('<script src="first-step.js"></script>', '<script src="../first-step.js"></script>');
    g = g.replace('<script src="asobi_data.js"></script>\n<script src="en/gacha_data.js"></script>\n<script src="links.js"></script>',
      '<script src="../asobi_data.js"></script>\n<script src="en_data.js"></script>\n<script>var EN_AMZ_TAG = ' + JSON.stringify(AMAZON_US_TAG) + '; var EN_DAI = ' + JSON.stringify(DAI_EN) + ';</script>');
    g = g.replace('id="brand">シュミネーター</a>', 'id="brand">Hobbinator</a>');
    // 読み込む前のページも英語にする（検索エンジンに中身が伝わるように）。見出しは表示し、説明の窓（?ボタン）を足す
    const gT = new Function('EN_DAI', 'EN_H', enL.replace('/*L_START*/', '').replace('/*L_END*/', '') + ';return L;')({}, {});
    g = g.replace(/<h1 data-t="title">[^<]*<\/h1>(<img class="logo" id="logo") alt="">/, '$1 alt="Hobby Gacha">\n  <h1 class="gh1">Random hobby generator</h1>');
    g = g.replace(/(<[a-z0-9]+[^>]*data-t="(\w+)"[^>]*>)([\s\S]*?)(<\/(?:p|span|button|h2)>)/g, (m, a, k, b, c) => gT.t[k] ? a + gT.t[k] + c : m);
    g = g.replace('id="mainbtn">コインを作る<', `id="mainbtn">${gT.make}<`).replace('id="hint">3つの質問に答えて、あなたのコインを作ろう<', `id="hint">${gT.makeHint}<`);
    g = g.replace('<div class="top2">', '<div class="top2" style="right:auto;left:12px"><button class="ibtn" id="aboutbtn" aria-label="How it works" style="font-weight:800;color:#7a3a72">?</button></div><div class="top2">');
    g = g.replace('</style>', `#mwrap{padding-top:182px!important}@media(min-width:700px){#mwrap{padding-top:200px!important}}.gh1{font-size:16px;line-height:1.3;color:#6b3f73;text-align:center;font-weight:800;margin:2px 0 0}#p-about .sheet{text-align:left;font-size:15px;line-height:1.6}#p-about h2{font-size:19px;margin:18px 0 4px}#p-about h2:first-child{margin-top:0}#p-about p{margin:0 0 8px}#p-about ul{margin:4px 0 8px;padding-left:1.2em}#p-about a{color:#6b3fb0;font-weight:700}#p-about .close{display:block;margin:14px auto 0}</style>`);
    g = g.replace('<div class="panel" id="p-coll">', () => GACHA_ABOUT + '\n<div class="panel" id="p-coll">');
    g = g.replace("$('collbtn').addEventListener('click', openColl);", "$('collbtn').addEventListener('click', openColl);\n$('aboutbtn').addEventListener('click', function(){ $('p-about').classList.add('on'); track('gacha-about'); });\n$('aboutclose').addEventListener('click', function(){ $('p-about').classList.remove('on'); });");
    fs.writeFileSync(path.join('en', 'gacha.html'), g); enUrls.push(`${EN_SITE}/gacha.html`);
  } catch (e) { console.warn('英語の趣味ガチャを作れませんでした:', e.message); }
  // ---- 英語の本格診断（en/game.html）：日本語の本家と同じ診断エンジンを、英語の文字とデータで動かす ----
  try {
    const QJ = new Function(fs.readFileSync('hobbies.js', 'utf8') + ';return {CORE_Q,DAI_Q,SAI_Q,PSY_Q,GAIN_Q,SPAN_Q,CURVE_Q,CULT_Q};')();
    const TR = {};
    fs.readFileSync('en_questions.tsv', 'utf8').split('\n').forEach(l => { const k = l.indexOf('\t'); if (k > 0) TR[l.slice(0, k)] = l.slice(k + 1).trim().replace(/⏎/g, '\n'); });
    let miss = 0; const tr = (id, ja) => { if (TR[id]) return TR[id]; miss++; return ja; };
    const out = {
      CORE_Q: QJ.CORE_Q.map(([c, t]) => [c, tr('c_' + c, t)]),
      DAI_Q: QJ.DAI_Q.map(([d, t]) => [d, tr('d_' + d, t)]),
      SAI_Q: QJ.SAI_Q.map(([x, t]) => [x, tr('s_' + x, t)]),
      PSY_Q: QJ.PSY_Q.map((q, i) => [q[0], tr('p' + i, q[1])]),
      GAIN_Q: QJ.GAIN_Q.map(q => Object.assign({}, q, { text: tr(q.id, q.text) })),
      SPAN_Q: QJ.SPAN_Q.map(q => Object.assign({}, q, { text: tr(q.id, q.text) })),
      CURVE_Q: QJ.CURVE_Q.map(q => Object.assign({}, q, { text: tr(q.id, q.text) })),
      CULT_Q: QJ.CULT_Q.map(q => Object.assign({}, q, { text: tr(q.id, q.text) })),
    };
    const NIN_EN = {}; Object.keys(TR).filter(k => k.startsWith('n_')).forEach(k => { NIN_EN[k.slice(2)] = TR[k]; });
    const HB = HOBBIES.map((h, i) => {
      const e = EN[i + 1], x = h.slice();
      if (e) { x[0] = e.n; x[5] = e.d; x[6] = enTools(i + 1).slice(0, 3); x[15] = (e.k && e.k.length === 3) ? e.k : null; }
      return x;
    });
    const BV = {}; HB.forEach((h, i) => { const v = enVids(i + 1); if (v.length) BV[h[0]] = { v: v.slice(0, 3) }; });
    fs.writeFileSync(path.join('en', 'game_data.js'), '/* build_pages.js が自動生成：英語の本格診断のデータ（趣味・質問・動画） */\n'
      + 'const HOBBIES=' + JSON.stringify(HB) + ';\n'
      + Object.keys(out).map(k => 'const ' + k + '=' + JSON.stringify(out[k]) + ';').join('\n') + '\n'
      + 'const EN_VIA=' + JSON.stringify(Object.fromEntries(Object.keys(VIATOR_MAP).map(k => [k, viatorFor(+k)]).filter(x => x[1]))) + ';\n' + 'const NIN_EN=' + JSON.stringify(NIN_EN) + ';\nconst CORE_EN=' + JSON.stringify(CORE_EN) + ';\nconst BAKED_VIDEOS=' + JSON.stringify(BV) + ';\n');
    const gt = fs.readFileSync('en_game.html', 'utf8').replace('__EN_AMZ_TAG__', AMAZON_US_TAG);
    fs.writeFileSync(path.join('en', 'game.html'), gt); enUrls.push(`${EN_SITE}/game.html`);
    if (miss) console.warn('英語の本格診断：英訳のない質問', miss, '問（日本語のまま出ます）');
  } catch (e) { console.warn('英語の本格診断を作れませんでした:', e.message); }
  fs.writeFileSync(path.join('en', 'japanese-hobbies.html'), enrichList(enJapanesePage(), { en: true }));
  enUrls.unshift(`${EN_SITE}/`, `${EN_SITE}/japanese-hobbies.html`);
  console.log('英語版:', EN_IDS.length, '種 + トップ・一覧');
}

fs.mkdirSync('hobby', { recursive: true });
HOBBIES.forEach((h, i) => {
  let html = hobbyPage(h, i);
  if (EN[i + 1]) html = html.replace('<link rel="canonical"',
    `<link rel="alternate" hreflang="ja" href="${SITE}/hobby/${i + 1}.html">\n<link rel="alternate" hreflang="en" href="${EN_SITE}/hobby/${i + 1}.html">\n<link rel="canonical"`);
  fs.writeFileSync(path.join('hobby', (i + 1) + '.html'), html);
});
fs.writeFileSync('zukan.html', zukanPage());
fs.writeFileSync('random.html', randomPage());
fs.writeFileSync('sagasu.html', sagasuPage());
// 遊び歴診断（asobireki.html）が読む、趣味の軽いデータ
{
  const AH = HOBBIES.map(h => [h[0], h[1], CORES.map(c => (h[3][c] || 0)).join(''), (h[9] || [0,0,0,0,0,0]),
    h[7] | 0, h[8] | 0, (h[10] !== undefined ? h[10] : 2), (h[11] !== undefined ? h[11] : 2), (h[12] !== undefined ? h[12] : 1),
    (h[13] !== undefined ? h[13] : 2), (h[14] !== undefined ? h[14] : 3), String(h[5] || '').slice(0, 60)]);
  fs.writeFileSync('asobi_data.js', '/* 遊び歴診断用（build_pages.js が自動生成） */\nvar AH_CORES=' + JSON.stringify(CORES) + ';\nvar AH=' + JSON.stringify(AH) + ';\n');
  // 定年後の趣味・生きがい診断（teinengo.html）用
  const TNA = HOBBIES.map((h, i) => tnAttr(i + 1).join('')).join('');
  const TNT = HOBBIES.map(h => { const t = LINKS.kitMainTool ? LINKS.kitMainTool(h[6]) : (h[6] && h[6][0]); return (t && t[0]) || ''; });
  const TNW = HOBBIES.map(h => { const t = LINKS.kitMainTool ? LINKS.kitMainTool(h[6]) : (h[6] && h[6][0]); return (t && t[1]) || ''; });
  const TND = HOBBIES.map(h => (h[15] && h[15].length === 3) ? h[15] : null);
  const TNV = HOBBIES.map(h => (VIDEOS[h[0]] && VIDEOS[h[0]].v) ? VIDEOS[h[0]].v.slice(0, 3).map(v => [v.id, v.t]) : null);
  // ガチャ用の軽いデータ（動画は1本目のIDだけ。teinengo_data.js の4分の1ほど）
  fs.mkdirSync('en', { recursive: true });
  fs.writeFileSync(path.join('en', 'gacha_data.js'), '/* 日本語の趣味ガチャ用（build_pages.js が自動生成。自動でコミットされる en/ に置いている） */\nvar TN_VID=' + JSON.stringify(TNV.map(v => v ? [[v[0][0]]] : 0)) + ';\nvar TN_TOOL=' + JSON.stringify(TNT) + ';\nvar TN_WHY=' + JSON.stringify(TNW) + ';\n');
  fs.writeFileSync('teinengo_data.js', '/* 定年後の趣味・生きがい診断用（build_pages.js が自動生成。直すときは teinengo_master.js を） */\nvar TN_ATTR=' + JSON.stringify(TNA) + ';\nvar TN_TOOL=' + JSON.stringify(TNT) + ';\nvar TN_WHY=' + JSON.stringify(TNW) + ';\nvar TN_DEEP=' + JSON.stringify(TND) + ';\nvar TN_VID=' + JSON.stringify(TNV) + ';\nvar TN_SPEC=' + JSON.stringify(TN.START_SPECIFIC) + ';\nvar TN_DAI=' + JSON.stringify(TN.START_DAI) + ';\n');
}
fs.writeFileSync('about.html', aboutPage());
fs.writeFileSync('llms.txt', llmsTxt());

// 一覧ページ(ジャンル別 + 条件別)
const listUrls = [];
LIST_PAGES.forEach(cfg => {
  const items = HOBBIES.filter(h => h[1] === cfg.genre)
    .sort((a,b) => (b[10]!==undefined?b[10]:2) - (a[10]!==undefined?a[10]:2));
  fs.writeFileSync(cfg.slug + '.html', enrichList(listPage(cfg, items), { filter: true, mid: listMid(cfg.slug) }));
  listUrls.push(cfg.slug + '.html');
});
// 定年後のページ：若い人向けの流行りもの・ゲームは一覧から外し、同じジャンルは4つまでにして幅を出す
const TEINENGO_EXCL = /推し|ゲーム|実況|Vlog|TikTok|マイクラ|タイプ沼|考察|K-POP|プリ\(|シール|ガチャ|コスプレ|配信|デッキ|ビルド|MOBA|eスポーツ|VTuber|アイドル|ライブハウス|フェス|ラーメン|ポーカー|柔術|格闘/;
function pickTeinengo(cfg) {
  const out = [], per = {};
  HOBBIES.filter(h => cfg.filter(h) && h[1] !== 'ゲーム' && !TEINENGO_EXCL.test(h[0])).sort(cfg.sort).forEach(h => {
    if (out.length >= cfg.n || (per[h[1]] || 0) >= 4) return;
    per[h[1]] = (per[h[1]] || 0) + 1; out.push(h);
  });
  return out;
}
// 定年後のまとめページ：50〜60代向けに、白く明るい・大きな文字・ボタンで迷わない作り（診断ページと同じ見た目）
const SENIOR_DAI_EM = {'自然':'🌿','体を動かす':'🚶','暮らし':'🏡','旅・まち':'🗺️','アート・美':'🎨','食':'🍳','言葉・物語':'📖','観る':'🎭','ものづくり':'🧶','盤上・卓上':'♟️','音楽':'🎵','テック':'💻','ゲーム':'🎲','知・学び':'📚','整える':'🍵','乗り物':'🚃','装う':'👘','舞台・演芸':'🎤','人・まち・貢献':'🤝','ふしぎ':'🔮'};
const SENIOR_LISTS = [['🌸','定年後におすすめの趣味','senior-hobbies'],['🌱','50代から始める趣味','fifties-hobbies'],['👥','仲間ができる趣味','teinengo-nakama-hobbies'],['🙌','人の役に立てる趣味','teinengo-yakuwari-hobbies'],['👫','夫婦で楽しむ趣味','fufu-teinengo-hobbies'],['🪙','お金をかけない趣味','okane-kakenai-teinengo-hobbies'],['🪑','膝や腰にやさしい趣味','karada-futan-sukunai-hobbies'],['💼','仕事一筋だった人の趣味','shigoto-hitosuji-hobbies'],['⏰','再雇用で忙しい人の趣味','saikoyo-isogashii-hobbies']];
let SENIOR_CSS = '';
try { const t = fs.readFileSync('teinengo.html', 'utf8'); SENIOR_CSS = t.slice(t.indexOf('<style>') + 7, t.indexOf('</style>')); } catch (e) {}
function seniorBtn(cls, em, href, label, sub, ev, aff) {
  return `<a class="abtn ${cls}" href="${esc(href)}" target="_blank" rel="noopener${aff ? ' nofollow sponsored' : ''}" data-goatcounter-click="${ev}"><span class="em">${em}</span><span>${label}${sub ? `<small>${esc(sub)}</small>` : ''}</span></a>`;
}
function seniorActs(id) {
  const h = HOBBIES[id - 1], name = h[0].replace(/\(.*?\)|（.*?）/g, '');
  let acts = '';
  const ps = LINKS.partnerSteps ? LINKS.partnerSteps(id) : [];
  ps.slice(0, 2).forEach(x => { acts += seniorBtn('a-try', '🏫', x.url, esc(x.what), x.name + '（' + x.area + '）', 'step-' + x.key, true); });
  const vol = h[1] === '人・まち・貢献';
  if (!ps.length || vol) acts += seniorBtn('a-try', '🔎', 'https://www.google.com/search?q=' + encodeURIComponent(vol ? name + ' ボランティア 募集 近く' : name + ' 教室 体験 初心者 近く'), vol ? '近くの募集を探す' : '近くの教室・体験を探す', 'Googleで検索します', 'sl-search', false);
  const kit = LINKS.kitInfo ? LINKS.kitInfo(id) : null;
  const noTool = ['人・まち・貢献', '観る', '旅・まち', '知・学び', 'ふしぎ'].includes(h[1]);
  if (kit) acts += seniorBtn('a-amz', '🛒', kit.view, 'はじめての道具セットをAmazonで見る', kit.t, 'sl-amz-kit', true);
  else if (!noTool && LINKS.kitMainTool) {
    const t0 = LINKS.kitMainTool(h[6]); if (t0 && t0[0]) {
      const q = t0[0].indexOf(name) >= 0 ? t0[0] : name + ' ' + t0[0];
      acts += seniorBtn('a-amz', '🛒', amazon(q), `「${esc(t0[0])}」をAmazonで見る`, '最初にそろえるもの', 'sl-amz', true);
    }
  }
  return acts;
}
const SN_COST = ['ほぼ0円','数千円ほど','1万円前後','数万円','それ以上'], SN_OUT = ['家の中で','ほぼ家の中で','家でも外でも','ほぼ外で','外で'],
  SN_SPAN = ['すきま時間で','1〜2時間ほど','半日ほど','数日がかり','何年もかけて育てる'], SN_CURVE = ['初日から楽しい','すぐに楽しくなる','少し練習がいる','コツコツ練習して上達','奥がとても深い'];
function seniorHead(title, desc, canonical) {
  return `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
<meta name="robots" content="noindex,follow">
<link rel="icon" type="image/png" sizes="32x32" href="${SITE}/favicon-32.png">
<script data-goatcounter="https://shuminator.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@500;700;900&display=swap" rel="stylesheet">
<style>${SENIOR_CSS}
.glance{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0}.gl{background:var(--cream);border-radius:16px;padding:10px 12px;font-size:17px;line-height:1.5}.gl b{display:block;font-size:14.5px;color:var(--sub)}
.tool{display:block;background:#fff;border:2px solid var(--line);border-radius:16px;padding:12px 14px;margin:10px 0;text-decoration:none;color:var(--ink)}.tool b{font-size:19px}.tool span{display:block;font-size:16px;color:var(--sub)}.tool i{font-style:normal;display:inline-block;margin-top:6px;background:#fff4e0;color:#7a4b12;border-radius:10px;padding:4px 12px;font-size:16px;font-weight:700}
ol.dp{padding-left:1.3em;font-size:18px;margin:8px 0}ol.dp li{margin:6px 0}</style>
</head>
<body><div class="wrap">`;
}
function seniorDetailPage(id) {
  const h = HOBBIES[id - 1], name = h[0].replace(/\(.*?\)|（.*?）/g, ''), st = tnStart(id);
  let s = seniorHead(`${h[0]}の始め方｜定年後の趣味｜シュミネーター`, String(h[5]).slice(0, 110), `${SITE}/hobby/${id}.html`);
  s += `\n<a class="brand" href="${SITE}/teinengo.html">← 定年後の趣味診断へ</a>`;
  s += `\n<div class="card"><div class="hhead" style="justify-content:center;flex-direction:column;text-align:center"><div class="hem" style="width:96px;height:96px;font-size:56px">${SENIOR_DAI_EM[h[1]] || '🌼'}</div><h1 style="margin:6px 0">${esc(h[0])}</h1></div>`;
  s += seniorVid(h, true) + `<p class="hdesc">${esc(h[5])}</p>`;
  s += `<div class="glance"><div class="gl"><b>💴 はじめる費用</b>${SN_COST[h[8]] || ''}</div><div class="gl"><b>🏠 場所</b>${SN_OUT[h[7]] || ''}</div><div class="gl"><b>⏱️ 1回の時間</b>${SN_SPAN[h[12]] || ''}</div><div class="gl"><b>📈 上達</b>${SN_CURVE[h[13]] || ''}</div></div></div>`;
  if (st) s += `\n<div class="card"><div class="steps" style="margin:0"><h3>🌱 はじめの一歩</h3>` + [['まずはここから', st[0]], ['慣れてきたら', st[1]], ['毎日の楽しみに', st[2]]].map((r, i) => `<div class="st"><b>${i + 1}</b><div><small>${r[0]}</small>${esc(r[1])}</div></div>`).join('') + `</div></div>`;
  s += `\n<div class="card"><div class="acts"><h3 style="margin-top:0">さっそく始めるなら</h3>${seniorActs(id)}`
    + `<a class="abtn a-book" href="https://www.youtube.com/results?search_query=${encodeURIComponent(name + ' 初心者 始め方')}" target="_blank" rel="noopener" data-goatcounter-click="sd-youtube"><span class="em">▶️</span><span>まずは動画で見てみる<small>YouTubeで検索します</small></span></a>`
    + `</div></div>`;
  if (h[6] && h[6].length) s += `\n<div class="card"><h2>そろえるもの</h2>` + h[6].map(t => `<a class="tool" href="${esc(amazon(t[0].indexOf(name) >= 0 ? t[0] : name + ' ' + t[0]))}" target="_blank" rel="noopener nofollow sponsored" data-goatcounter-click="sd-tool"><b>${esc(t[0])}</b><span>${esc(t[1])}</span><i>🛒 Amazonで見る</i></a>`).join('') + `</div>`;
  if (h[15] && h[15].length) s += `\n<div class="card"><h2>続けると、こう深まります</h2><ol class="dp">` + h[15].map(d => `<li>${esc(d)}</li>`).join('') + `</ol></div>`;
  s += `\n<div class="card" style="text-align:center"><p style="margin:0 0 8px;font-weight:700">ほかの趣味とも比べてみたいときは</p><a class="big go" href="${SITE}/teinengo.html?p=461">合う趣味を診断する<br><span style="font-size:17px;font-weight:700">質問に答えるだけ・約3分</span></a></div>`;
  s += `\n<div class="card"><h2>定年後の趣味を一覧で見る</h2><div class="tiles">` + SENIOR_LISTS.map(x => `<a class="tile" href="${SITE}/${x[2]}.html"><span>${x[0]}</span>${x[1]}</a>`).join('') + `</div></div>`;
  s += `\n<p class="adnote" style="text-align:center">※このページの買い物・申し込みのボタンには、紹介リンク（広告）を含みます。</p>`;
  s += `\n<footer>監修：導師真ショウ（国家資格キャリアコンサルタント）<br><a href="${SITE}/hobby/${id}.html">この趣味の詳しいページ（図鑑）</a> ・ <a href="${SITE}/">シュミネーター</a></footer>\n</div></body></html>`;
  return s;
}
function seniorVid(h, big) {
  const vs = (VIDEOS[h[0]] && VIDEOS[h[0]].v) ? VIDEOS[h[0]].v : [];
  if (!vs.length) return '';
  const v = vs[0];
  return `<a class="vthumb" href="https://www.youtube.com/watch?v=${esc(v.id)}" target="_blank" rel="noopener" data-goatcounter-click="sn-video"><img loading="lazy" src="https://i.ytimg.com/vi/${esc(v.id)}/${big ? 'hqdefault' : 'mqdefault'}.jpg" alt="${esc(h[0])}の動画"><span class="vplay">▶</span><span class="vcap">動画で見る：${esc(v.t.slice(0, 40))}</span></a>`;
}
function seniorListPage(cfg, items) {
  const url = `${SITE}/${cfg.slug}.html`, p = cfg.p || 440;
  const cta = (k) => `<a class="big go" href="${SITE}/teinengo.html?p=${p + k}" data-goatcounter-click="sl-cta-${k}" style="margin:6px 0">合う趣味を診断する<br><span style="font-size:17px;font-weight:700">質問に答えるだけ・約3分</span></a>`;
  let s = `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(cfg.title)}｜シュミネーター</title>
<meta name="description" content="${esc(cfg.lead)} 始め方と、道具・教室の探し方まで、大きな文字でやさしくご紹介します。">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article"><meta property="og:title" content="${esc(cfg.title)}"><meta property="og:image" content="${SITE}/teinengo-ogp.png"><meta property="og:url" content="${url}">
<link rel="icon" type="image/png" sizes="32x32" href="${SITE}/favicon-32.png">
<script data-goatcounter="https://shuminator.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@500;700;900&display=swap" rel="stylesheet">
<style>${SENIOR_CSS}
.intro{font-size:18px;line-height:1.9}.num{display:inline-block;background:var(--acc);color:#fff;border-radius:999px;font-size:15px;padding:0 12px;margin-bottom:6px}
.now{background:var(--cream);border-radius:14px;padding:10px 14px;font-size:17.5px;margin:12px 0 4px}.now b{color:#8a5a2c}</style>
</head>
<body><div class="wrap">
<a class="brand" href="${SITE}/">シュミネーター</a> ・ <a class="brand" href="${SITE}/teinengo.html?p=${p}">定年後の趣味診断</a>
<div class="card"><h1><small>定年後の趣味</small>${esc(cfg.title.replace(/｜.*$/, '').replace(/^シニア・/, ''))}</h1>
<p class="lead">${esc(cfg.lead)}</p>
<details class="deep" style="margin-bottom:14px"><summary>選び方のコツを読む</summary><div class="intro">${cfg.intro}</div></details>
${cta(0)}
<p class="note">気になる趣味は「さっそく始めるなら」のボタンから、道具や教室をすぐに探せます。</p></div>`;
  items.forEach((h, k) => {
    const id = HOBBIES.indexOf(h) + 1, name = h[0].replace(/\(.*?\)|（.*?）/g, '');
    const desc = String(h[5]).split('。')[0] + '。';
    const st = tnStart(id);
    const acts = seniorActs(id);
    s += `\n<div class="hcard"><div class="hbody"><span class="num">${k + 1}</span><div class="hhead"><div class="hem">${SENIOR_DAI_EM[h[1]] || '🌼'}</div><div class="hname">${esc(h[0])}</div></div>`
      + seniorVid(h) + `<p class="hdesc">${esc(desc)}</p>` + (st ? `<p class="now"><b>🌱 まずはここから：</b>${esc(st[0])}</p>` : '')
      + `<div class="acts"><h3>さっそく始めるなら</h3>${acts}<a class="abtn a-more" href="${SITE}/teinengo-hobby/${id}.html?p=${p}">この趣味について、くわしく見る →</a></div></div></div>`;
    if (k === 9) s += `\n<div class="card" style="text-align:center"><p style="margin:0 0 8px;font-weight:700">どれが自分に合うか迷ったら</p>${cta(1)}</div>`;
  });
  s += `\n<p class="adnote" style="text-align:center">※買い物・申し込みのボタンには紹介リンク（広告）を含みます。紹介の有無で掲載の順番は変えていません。</p>`;
  s += `\n<div class="card">${cta(1)}</div>\n<div class="card"><h2>ほかの定年後の趣味も見る</h2><div class="tiles">`
    + SENIOR_LISTS.filter(x => x[2] !== cfg.slug).map(x => `<a class="tile" href="${SITE}/${x[2]}.html"><span>${x[0]}</span>${x[1]}</a>`).join('') + `</div></div>`;
  s += `\n<footer>監修：導師真ショウ（国家資格キャリアコンサルタント）<br><a href="${SITE}/">シュミネーター</a> ・ <a href="${SITE}/zukan.html">趣味図鑑（全1060種）</a></footer>\n</div></body></html>`;
  return s;
}
if (SENIOR_CSS) {
  fs.mkdirSync('teinengo-hobby', { recursive: true });
  HOBBIES.forEach((h, i) => fs.writeFileSync(path.join('teinengo-hobby', (i + 1) + '.html'), seniorDetailPage(i + 1)));
  console.log('定年後向けの趣味ページ:', HOBBIES.length, '枚');
}
[...COND_PAGES, ...SITU_PAGES].forEach(cfg => {
  const items = cfg.teinengo ? pickTeinengo(cfg) : HOBBIES.filter(cfg.filter).sort(cfg.sort).slice(0, cfg.n);
  fs.writeFileSync(cfg.slug + '.html', cfg.teinengo && SENIOR_CSS ? seniorListPage(cfg, items) : enrichList(listPage(cfg, items), { filter: true, mid: listMid(cfg.slug) }));
  listUrls.push(cfg.slug + '.html');
});
console.log('一覧ページ:', listUrls.length, '枚');

// 英語のまとめページ（en/○○.html）

// ---- 英語の読み物「I have no hobbies」（en/no-hobbies.html） ----
function enNoHobbyPage() {
  const url = `${EN_SITE}/no-hobbies.html`;
  const lead = '"So, what are your hobbies?" If that question makes you freeze, you are not alone. You do not need to know what you love to find a hobby. Here is a five-step way to find one, written by a nationally certified career consultant in Japan.';
  const picks = [1025, 1060, 180, 6, 37, 271, 12, 224, 199, 1057, 225, 505].filter(id => EN[id]);
  const faq = [
    ['Is it weird to have no hobbies?', 'Not at all. As adults we simply get fewer chances to try new things. Most people with "no hobbies" just have not met theirs yet.'],
    ['What should I say when someone asks about my hobbies?', '"I just started trying X" is a perfectly good answer. You do not have to be good at it. Doing step 4 below once gives you something to talk about.'],
    ['I have no money and no time. Can I still have a hobby?', 'Yes. Walking, the library, or practicing along with free videos can start at zero cost in five minutes. The easy hobbies below were picked for exactly that.'],
    ['Nothing sticks. I always quit.', 'Quitting is information, not failure. Hobbies that stick usually match the kind of satisfaction you enjoy: getting better, collecting, growing something. Write down one reason it did not fit, then try the next one.'],
  ];
  const ld = `<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"FAQPage","mainEntity":faq.map(q=>({"@type":"Question","name":q[0],"acceptedAnswer":{"@type":"Answer","text":q[1]}}))})}</script>`
    + `<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"Article","headline":"I have no hobbies: how to find one when you don't know what you like","author":{"@type":"Person","name":"Doushima Sho","jobTitle":"Nationally certified career consultant (Japan)"},"publisher":{"@type":"Organization","name":"Hobbinator"},"description":lead,"inLanguage":"en","mainEntityOfPage":url})}</script>`;
  let s = headEn("I Have No Hobbies: How to Find One When You Don't Know What You Like (5 Steps)｜Hobbinator", lead, url, `${SITE}/shumi-ga-nai.html`, ld);
  const P = t => `\n<p style="font-size:15px;line-height:1.85">${t}</p>`;
  s += `\n<p class="crumb"><a href="${EN_SITE}/">Hobbinator</a> › I have no hobbies</p>`;
  s += `\n<div class="card"><h1>I have no hobbies<br><span style="font-size:.7em">How to find one when you don't know what you like</span></h1><div class="rule"></div>`;
  s += `\n<p class="desc">${esc(lead)}</p>`;
  s += `\n<h2>Having no hobbies is normal</h2>` + P('As kids, every day was full of firsts. As adults, work and chores fill the day, and the chances to try something new quietly disappear.') + P('So "no hobbies" rarely means "nothing I like". It usually means <b>you have not met it yet</b>.');
  s += `\n<h2>Three things that get in the way</h2><ol class="deep">`
    + `<li><span class="dnum">1</span><span class="dtxt"><b>Searching for what you "love"</b><br>You cannot know if you love something before you try it. A better clue: moments when you lost track of time.</span></li>`
    + `<li><span class="dnum">2</span><span class="dtxt"><b>Expecting it to last, to be good, or to be useful</b><br>A hobby can be short-lived, clumsy and useless. Life is one long, glorious way to pass the time. Relax, and it is easier to find.</span></li>`
    + `<li><span class="dnum">3</span><span class="dtxt"><b>Not knowing your options</b><br>If you only know ten hobbies, no wonder none fits. There are hundreds you have never heard of.</span></li></ol>`;
  s += `\n<h2>How to find a hobby: 5 steps</h2><ol class="deep">`
    + `<li><span class="dnum">1</span><span class="dtxt"><b>List what you were once into</b><br>Childhood games, school clubs, things you collected. The form changes, but the core of the fun stays.</span></li>`
    + `<li><span class="dnum">2</span><span class="dtxt"><b>Name what exactly was fun</b><br>Two people who love fishing may love different things: the waiting, the record keeping, or the friends. Getting better, collecting, growing, discovering, expressing: once you know your core, it leads to very different hobbies.</span></li>`
    + `<li><span class="dnum">3</span><span class="dtxt"><b>Set your conditions first</b><br>Five minutes on weekdays or whole weekends? How much to spend? Indoors or out? Conditions cut the list fast.</span></li>`
    + `<li><span class="dnum">4</span><span class="dtxt"><b>Try it just once</b><br>Do not decide whether to keep it up. Decide whether to try it once: one video, one trial class, one item under $10.</span></li>`
    + `<li><span class="dnum">5</span><span class="dtxt"><b>If it does not fit, pull the next one</b><br>Not a failure, just data about you. Note one reason, then move on, as lightly as spinning a gacha.</span></li></ol>`;
  s += `\n<h2>A shortcut: let the quiz pick for you</h2>` + P('Doing steps 1 to 3 alone is harder than it sounds. The Hobby Quiz asks yes/no questions, reads the core of what you enjoy and your conditions, and picks from over 1,000 hobbies.');
  s += enQuizCta('enh1');
  s += `\n<h2>Easy hobbies for people with no hobbies</h2>` + P('Almost free, fun from day one, and possible in short sessions.') + `\n<div class="llist">`;
  picks.forEach(id => { const v = enVids(id)[0];
    s += `<a class="litem" href="${EN_SITE}/hobby/${id}.html?p=enh"><div class="lrow">` + (v ? `<img class="lthumb" loading="lazy" src="https://i.ytimg.com/vi/${esc(v.id)}/mqdefault.jpg" alt="">` : '') + `<div class="lbody"><b>${esc(EN[id].n)}</b><span class="ldesc">${esc(EN[id].d)}</span></div></div></a>`; });
  s += `</div>`;
  s += `\n<h2>More hobby ideas</h2><div class="rgrid">` + EN_ROUNDUPS.map(r => `<a href="${EN_SITE}/${r.slug}.html">${esc(r.short)}</a>`).join('') + `</div>`;
  s += `\n<h2>FAQ</h2><dl class="faq2">` + faq.map(q => `<dt>${esc(q[0])}</dt><dd>${esc(q[1])}</dd>`).join('') + `</dl>`;
  s += `\n</div>` + enFooter() + `\n</div></body></html>`;
  return s;
}


// ---- 配信者・動画投稿者向けの英語ページ（en/streamers.html）：日本語の yattemita.html の英語版 ----
function enStreamerPage() {
  const url = `${EN_SITE}/streamers.html`;
  const desc = 'Out of video or stream ideas? Let a hobby quiz pick a hobby you have never tried, then try it on camera. Free to use, no permission needed, monetized videos OK.';
  const titles = ['A hobby quiz picked my new hobby. It was "___"', 'I let an AI-style genie choose my hobby for a week', 'Chat decides my next hobby (Hobbinator)', 'Spinning the hobby gacha until I get a rainbow capsule', 'Trying a Japanese hobby I had never heard of: ___'];
  const tpl = `In this video I tried "___", the hobby Hobbinator picked for me.\n\nTake the quiz yourself (free, no sign-up):\n${EN_SITE}/game.html?p=yt\n\nTell me in the comments what hobby you got!\n#Hobbinator #HobbyQuiz`;
  const css = `:root{--ink:#2a2438;--sub:#6e6478;--main:#7a3fa0;--acc:#f0521c}*{box-sizing:border-box}html{background:#fff4e2}body{margin:0;background:linear-gradient(180deg,#ffe9f3,#fff4e2 40%,#e9f6ff) fixed;color:var(--ink);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;line-height:1.75;font-size:16px}.wrap{max-width:680px;margin:0 auto;padding:16px}.brand{color:var(--main);font-weight:800;text-decoration:none}.card{background:#fff;border-radius:18px;padding:20px 18px;margin:14px 0;box-shadow:0 6px 22px rgba(122,63,160,.12)}h1{font-size:25px;color:var(--main);margin:4px 0 8px;line-height:1.35}h2{font-size:19px;color:var(--main);margin:0 0 10px;border-left:5px solid #ffb84d;padding-left:9px}.pills{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 0}.pills span{background:#f3e8fb;color:var(--main);border-radius:999px;padding:3px 11px;font-size:13px;font-weight:700}.fmt{background:#fffaf2;border:1px solid #f0e2c8;border-radius:14px;padding:12px 14px;margin:10px 0}.fmt b{color:var(--main)}.fmt p{margin:4px 0 0;font-size:15px}.btn{display:block;width:100%;border:none;border-radius:12px;padding:14px;font-size:16.5px;font-weight:800;cursor:pointer;text-align:center;text-decoration:none;margin:8px 0;font-family:inherit}.go{background:linear-gradient(180deg,#ffb84d,#f08a1c);color:#fff}.alt{background:#fff;border:2px solid #eadcf3;color:var(--main)}ol.flow{padding-left:1.3em;margin:6px 0}ol.flow li{margin:6px 0}.tpl{background:#fffaf2;border:1px dashed #e6cfa5;border-radius:12px;padding:10px 12px;margin:8px 0;font-size:15px;display:flex;gap:10px;align-items:flex-start;justify-content:space-between}.tpl button{flex:none;border:none;background:var(--main);color:#fff;border-radius:8px;padding:6px 10px;font-size:13px;cursor:pointer;font-family:inherit}textarea{width:100%;min-height:170px;border:1px solid #e6cfa5;border-radius:12px;padding:10px;font-size:14px;font-family:inherit;line-height:1.6}.gres{background:#f8f2ff;border-radius:14px;padding:14px;margin:10px 0;min-height:90px;text-align:center}.gres b{display:block;font-size:22px;color:var(--main)}.gres small{display:block;color:var(--sub);font-size:14px;margin-top:4px}.note{font-size:14px;color:var(--sub)}footer{text-align:center;font-size:13px;color:var(--sub);margin:20px 0 30px}footer a{color:var(--main)}`;
  let s = `<!DOCTYPE html>\n<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">`
    + `<title>Hobby Challenge Ideas for Streamers and YouTubers｜Hobbinator</title><meta name="description" content="${esc(desc)}">`
    + `<link rel="canonical" href="${url}"><link rel="alternate" hreflang="ja" href="${SITE}/yattemita.html"><link rel="alternate" hreflang="en" href="${url}">`
    + `<meta property="og:type" content="website"><meta property="og:title" content="Out of stream ideas? Let a hobby quiz pick your next challenge"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${SITE}/ogp-en-game.png"><meta name="twitter:card" content="summary_large_image">`
    + `<link rel="icon" type="image/png" sizes="32x32" href="../favicon-32.png"><script data-goatcounter="https://shuminator.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script><style>${css}</style></head><body><div class="wrap">`
    + `\n<a class="brand" href="${EN_SITE}/">Hobbinator</a>`
    + `\n<div class="card"><h1>Out of video ideas?<br>Let a hobby quiz pick your next challenge</h1>`
    + `<p>Take the Hobbinator quiz, get a hobby you have never tried, and <b>try it on camera</b>. Every run gives a different hobby, so the series never runs dry.</p><p>Watching someone try something completely new for the first time is content on its own.</p>`
    + `<div class="pills"><span>No permission needed</span><span>Monetized videos OK</span><span>Show the screen freely</span><span>1,060 hobbies</span></div></div>`
    + `\n<div class="card"><h2>Video formats</h2>`
    + `<div class="fmt"><b>1. Quiz, then try it (one video)</b><p>Film yourself taking the quiz, get the gear, and try the hobby for the first time.</p></div>`
    + `<div class="fmt"><b>2. Chat decides (live streams)</b><p>Open stream mode and let chat vote on every question. Whatever hobby comes out is next week's challenge.</p></div>`
    + `<div class="fmt"><b>3. A series: Level 1 to Level 3</b><p>Every hobby page shows three stages of how it deepens. Check in after a week, a month and three months.</p></div>`
    + `<div class="fmt"><b>4. Shorts</b><p>"Spinning the hobby gacha until I hit rainbow", or "a Japanese hobby I had never heard of". Many hobbies are from Japan, like kintsugi and shodo.</p></div></div>`
    + `\n<div class="card"><h2>Stream mode: let your chat answer</h2><p>Viewers type <b>1 to 5</b> in chat, and the most popular answer wins. Votes show up live on the big answer buttons.</p>`
    + `<ul style="padding-left:1.2em;margin:6px 0"><li><b>Twitch:</b> enter your channel name and votes are counted automatically. No login, no bot. It only reads your public chat.</li><li><b>YouTube and others:</b> press keys 1 to 5 to add votes as you read them out.</li><li>Pick 15 to 45 seconds per question. You can pause, or lock an answer in early.</li></ul>`
    + `<a class="btn go" href="${EN_SITE}/game.html?stream=1" data-goatcounter-click="en-stream-mode">Open stream mode</a></div>`
    + `\n<div class="card"><h2>Pick a game</h2>`
    + `<a class="btn go" href="${EN_SITE}/game.html?p=est" data-goatcounter-click="en-stream-game">Hobby Quiz (yes/no questions, about 3 min)</a>`
    + `<a class="btn alt" href="${EN_SITE}/gacha.html?p=esg" data-goatcounter-click="en-stream-gacha">Hobby Gacha (spin a capsule machine)</a>`
    + `<a class="btn alt" href="${EN_SITE}/quiz.html?p=esq">1-minute quiz (from what you loved as a kid)</a></div>`
    + `\n<div class="card"><h2>Idea roulette</h2><p class="note" style="margin:0">One random hobby out of 1,060 every time you tap.</p><div class="gres" id="gres"><small>Tap the button</small></div><button class="btn go" id="gbtn">Give me an idea</button></div>`
    + `\n<div class="card"><h2>How to make the video</h2><ol class="flow"><li>Take the quiz (film this too, it makes a great intro)</li><li>Open the hobby's page: what you need, how it deepens, beginner videos</li><li>Get the gear or book a class</li><li>First try, your honest reaction, and "would I keep doing this?"</li><li>Put the quiz link in your description (template below)</li></ol></div>`
    + `\n<div class="card"><h2>Title ideas</h2>` + titles.map(t => `<div class="tpl"><span>${esc(t)}</span><button data-copy="${esc(t)}">Copy</button></div>`).join('')
    + `<h2 style="margin-top:16px">Description template</h2><textarea id="desc" readonly>${esc(tpl)}</textarea><button class="btn go" id="copydesc">Copy the template</button>`
    + `<p class="note">Tag it #Hobbinator, or tell us on X (<a href="https://x.com/doushima_sho">@doushima_sho</a>). We would love to watch and share it.</p></div>`
    + `\n<div class="card"><h2>Terms</h2><p class="note" style="font-size:15px">Use it freely in videos, streams and articles. No permission or contact needed, and monetized videos are fine. You can show the quiz screen as is. A link back is appreciated. Images for thumbnails are in the <a href="${EN_SITE}/press.html">press kit</a>.</p></div>`
    + `\n<footer><a href="${EN_SITE}/">Hobbinator</a> ・ <a href="${EN_SITE}/no-hobbies.html">I have no hobbies</a> ・ <a href="${SITE}/yattemita.html">日本語</a></footer></div>`
    + `\n<script src="en_data.js"></script><script>
function track(ev){try{if(window.goatcounter&&window.goatcounter.count)window.goatcounter.count({path:ev,event:true});}catch(e){}}
function esc(t){return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;');}
function copy(t,b){try{navigator.clipboard.writeText(t).then(function(){var o=b.textContent;b.textContent='Copied';setTimeout(function(){b.textContent=o;},1500);});}catch(e){}track('en-stream-copy');}
[].forEach.call(document.querySelectorAll('[data-copy]'),function(b){b.addEventListener('click',function(){copy(b.getAttribute('data-copy'),b);});});
document.getElementById('copydesc').addEventListener('click',function(){copy(document.getElementById('desc').value,this);});
document.getElementById('gbtn').addEventListener('click',function(){if(typeof EN_H==='undefined')return;var j,k=0;do{j=Math.floor(Math.random()*EN_H.length);}while(EN_H[j][2]===1&&++k<20);var h=EN_H[j];
document.getElementById('gres').innerHTML='<b>'+esc(h[0])+'</b><small>'+esc(h[1])+'</small><a href="hobby/'+(j+1)+'.html?p=esr" style="display:inline-block;margin-top:8px;color:#7a3fa0;font-weight:800">See how to start →</a>';track('en-stream-roulette');});
</script></body></html>`;
  return s;
}

// ---- 取材・紹介用のページ（press.html / en/press.html） ----
function pressPage(en) {
  const B = SITE;
  const imgs = en ? [['gacha-ogp-en.png', 'Hobby Gacha'], ['ogp-en-game.png', 'Hobby Quiz (Hobbinator)'], ['gacha-machine.webp', 'Gacha machine (transparent)']]
                  : [['gacha-ogp.png', '趣味ガチャ'], ['ogp.png', 'シュミネーター（本格診断）'], ['gacha-machine.webp', 'ガチャのマシン（透過）']];
  const css = 'body{margin:0;font-family:system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif;background:#fff8f0;color:#2a2438;line-height:1.8}.w{max-width:760px;margin:0 auto;padding:24px 18px 60px}h1{font-size:26px;margin:0 0 6px}h2{font-size:18px;margin:28px 0 8px;border-left:5px solid #f0521c;padding-left:10px}table{border-collapse:collapse;width:100%;font-size:14.5px}td{border-bottom:1px solid #eadfc8;padding:8px 6px;vertical-align:top}td:first-child{width:34%;color:#7a6a58;font-weight:700}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}.g a{display:block;background:#fff;border:1px solid #eadfc8;border-radius:12px;padding:8px;text-decoration:none;color:#2a2438;font-size:13px}.g img{width:100%;border-radius:8px;display:block;margin-bottom:6px;background:#f3e9ff}a{color:#b0407a}';
  const rows = en ? [
    ['Name', 'Hobbinator (English) / Shuminator (Japanese, シュミネーター)'],
    ['What it is', 'A free hobby-discovery game. A "hobby god" asks yes/no questions and finds a hobby that fits you from 1,060 hobbies, like a 20-questions genie for hobbies. Plus a Hobby Gacha: make a coin, spin a capsule machine, collect hobbies.'],
    ['Price / sign-up', 'Free. No sign-up, no app. Works on phones.'],
    ['Languages', 'English and Japanese'],
    ['Content', '1,060 hobbies, each with a beginner guide, how it deepens, starter gear and videos. Includes many Japanese hobbies (kintsugi, shodo, bonsai…).'],
    ['Message', '"Life is one long, glorious way to pass the time. So make it a good hobby."'],
    ['Creator', 'Doushima Sho: nationally certified career consultant and VTuber in Japan. Built for people who say "I have no hobbies."'],
    ['Links', `<a href="${EN_SITE}/game.html">Hobby Quiz</a> · <a href="${EN_SITE}/gacha.html">Hobby Gacha</a> · <a href="${EN_SITE}/">Hobby guide</a> · <a href="${EN_SITE}/streamers.html">Ideas for streamers</a>`],
    ['Contact', 'DM on X: <a href="https://x.com/doushima_sho">@doushima_sho</a>'],
  ] : [
    ['名前', 'シュミネーター（英語版：Hobbinator）'],
    ['どんなもの', '無料の趣味診断ゲーム。神様「どうしましょう」が、はい・いいえの質問で1060種の中から「あなたに眠る趣味」を見抜く（趣味版のアキネーターのような遊び）。コインを作って回す「趣味ガチャ」で、趣味を集めることもできる。'],
    ['料金・登録', '無料・登録不要・アプリ不要。スマホで遊べる'],
    ['言語', '日本語・英語'],
    ['中身', '1060種の趣味それぞれに、始め方・深まり方・最初の道具・動画。定年後の趣味診断、1分の遊び歴診断も'],
    ['メッセージ', '「人生は、大いなる暇つぶし。だから、とびきりの趣味を。」'],
    ['作った人', '導師真ショウ（国家資格キャリアコンサルタント・VTuber）。「趣味ねぇな…」という人のために個人で開発'],
    ['リンク', `<a href="${B}/">本格診断</a> ・ <a href="${B}/gacha.html">趣味ガチャ</a> ・ <a href="${B}/zukan.html">趣味図鑑</a> ・ <a href="${EN_SITE}/">英語版</a>`],
    ['ご連絡', 'X（<a href="https://x.com/doushima_sho">@doushima_sho</a>）のDMへ。画像・文章は記事・配信で自由にお使いください'],
  ];
  return `<!DOCTYPE html><html lang="${en ? 'en' : 'ja'}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${en ? 'Press kit｜Hobbinator' : 'プレス向け資料｜シュミネーター'}</title><meta name="robots" content="noindex"><link rel="icon" href="${B}/favicon-32.png"><style>${css}</style></head><body><div class="w">`
    + `<h1>${en ? 'Hobbinator press kit' : 'シュミネーター プレス向け資料'}</h1><p>${en ? 'Everything you need to write about or stream Hobbinator. Feel free to use the text and images.' : '記事・番組・配信でご紹介いただくための資料です。文章・画像はご自由にお使いください。'}</p>`
    + `<h2>${en ? 'Fact sheet' : '概要'}</h2><table>` + rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('') + `</table>`
    + `<h2>${en ? 'Images' : '画像'}</h2><div class="g">` + imgs.map(i => `<a href="${B}/${i[0]}" target="_blank"><img src="${B}/${i[0]}" alt="">${i[1]}</a>`).join('') + `</div>`
    + `</div></body></html>`;
}

function enRoundupPage(cfg) {
  const all = [...LIST_PAGES, ...COND_PAGES, ...SITU_PAGES];
  const src = cfg.groups ? null : all.find(c => c.slug === cfg.src);
  let items = !src ? [] : src.genre ? HOBBIES.filter(h => h[1] === src.genre).sort((a, b) => (b[10] !== undefined ? b[10] : 2) - (a[10] !== undefined ? a[10] : 2))
    : src.teinengo ? pickTeinengo(src) : HOBBIES.filter(src.filter).sort(src.sort);
  const ids = cfg.groups ? cfg.groups.flatMap(g => g[2]).filter(id => EN[id]) : items.map(h => HOBBIES.indexOf(h) + 1).filter(id => EN[id] && !jpPlace(id)).slice(0, 40);
  const url = `${EN_SITE}/${cfg.slug}.html`, n = ids.length;
  const ld = `<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"ItemList","name":cfg.title,"numberOfItems":n,"itemListElement":ids.map((id, k) => ({"@type":"ListItem","position":k + 1,"url":`${EN_SITE}/hobby/${id}.html`,"name":EN[id].n}))})}</script>`;
  let s = headEn(`${n} ${cfg.title}｜Hobbinator`, `${cfg.lead} ${n} ideas with what each costs, where you do it, and how to start. Not sure? Take the free Hobby Quiz.`, url, `${SITE}/${cfg.ja || cfg.src}.html`, ld);
  s += `\n<p class="crumb"><a href="${EN_SITE}/">Hobbinator</a> › ${esc(cfg.short)}</p>`;
  s = enArtHead(s, cfg.slug);
  s += `\n<div class="card">` + enArt(cfg.slug) + `<h1>${n} ${esc(cfg.h1)}</h1><div class="rule"></div>`;
  s += `\n<p class="desc">${esc(cfg.lead)}</p>\n<p style="font-size:14.5px">${cfg.intro}</p>`;
  s += enQuizCta('er1') + (cfg.extra || '');
  const gHead = {}; if (cfg.groups) cfg.groups.forEach(g => { const f = g[2].find(id => EN[id]); if (f) gHead[f] = g; });
  s += `\n<div class="llist">`;
  ids.forEach((id, k) => {
    if (gHead[id]) s += `</div><h2>${esc(gHead[id][0])}</h2><p style="font-size:14.5px;margin:0 0 8px">${esc(gHead[id][1])}</p><div class="llist">`;
    const h = HOBBIES[id - 1];
    const ev = enVids(id)[0];
    s += `<a class="litem" href="${EN_SITE}/hobby/${id}.html?p=er"><div class="lrow">` + (ev ? `<img class="lthumb" loading="lazy" src="https://i.ytimg.com/vi/${esc(ev.id)}/mqdefault.jpg" alt="">` : '') + `<div class="lbody"><b>${k + 1}. ${esc(EN[id].n)}</b><span class="ldesc">${esc(EN[id].d)}</span><span class="lmeta">Cost: ${COST_EN[h[8]]} · ${OUT_EN[h[7]]} · ${CURVE_EN[h[13]]}</span></div></div></a>`;
    if (k === (cfg.groups ? 13 : 9)) s += `</div>` + enQuizCta('er2', cfg.slug) + `<div class="llist">`;
  });
  s += `</div>`;
  s += enQuizCta('er3');
  s += `\n<h2>More hobby ideas</h2><div class="rgrid">` + EN_ROUNDUPS.filter(r => r.slug !== cfg.slug).map(r => `<a href="${EN_SITE}/${r.slug}.html">${esc(r.short)}</a>`).join('') + `<a href="${EN_SITE}/japanese-hobbies.html">Japanese hobbies</a><a href="${EN_SITE}/no-hobbies.html">I have no hobbies</a></div>`;
  s += `\n</div>` + enFooter() + `\n</div></body></html>`;
  return s;
}
if (EN_IDS.length) {
  EN_ROUNDUPS.forEach(cfg => { fs.writeFileSync(path.join('en', cfg.slug + '.html'), enrichList(enRoundupPage(cfg), { en: true, filter: !cfg.groups })); enUrls.push(`${EN_SITE}/${cfg.slug}.html`); });
  console.log('英語のまとめページ:', EN_ROUNDUPS.length, '枚');
  fs.writeFileSync(path.join('en', 'level-up.html'), enLevelUpPage()); enUrls.push(`${EN_SITE}/level-up.html`);
  fs.writeFileSync(path.join('en', 'japan-by-hobby.html'), enJapanByHobbyPage()); enUrls.push(`${EN_SITE}/japan-by-hobby.html`);
  fs.writeFileSync(path.join('en', 'no-hobbies.html'), enrichList(enNoHobbyPage(), { en: true })); enUrls.push(`${EN_SITE}/no-hobbies.html`);
  fs.writeFileSync(path.join('en', 'press.html'), pressPage(true));
  fs.writeFileSync(path.join('en', 'streamers.html'), enStreamerPage()); enUrls.push(`${EN_SITE}/streamers.html`);
}

// 「○○が好きな人におすすめの趣味」ページ
fs.mkdirSync('next', { recursive: true });
const recUrls = [];
REC_TARGETS.forEach(si => {
  let html = recPage(si); if (html) html = enrichList(html);
  if (!html) return;
  fs.writeFileSync(path.join('next', (si + 1) + '.html'), html);
  recUrls.push('next/' + (si + 1) + '.html');
});
console.log('おすすめページ:', recUrls.length, '枚 /', REC_TARGETS.length, '種が対象');

// 「○○に飽きた人へ」ページ
fs.mkdirSync('bored', { recursive: true });
const boredUrls = [];
REC_TARGETS.forEach(si => {
  const html = boredPage(si);
  if (!html) return;
  fs.writeFileSync(path.join('bored', (si + 1) + '.html'), html);
  boredUrls.push('bored/' + (si + 1) + '.html');
});
console.log('飽きたページ:', boredUrls.length, '枚');


// ============================================================
//  読み物「趣味がない人へ」（shumi-ga-nai.html）
//  検索「趣味がない」「趣味 見つけ方」から来た人に、考え方→始めやすい趣味→診断・ガチャへ
// ============================================================
function noHobbyPage() {
  const url = `${SITE}/shumi-ga-nai.html`;
  const title = '趣味がない人へ｜「好きなこと」が分からなくても趣味は見つかる。5つのステップと始めやすい趣味';
  const lead = '「趣味は何ですか？」と聞かれて、言葉に詰まる。それは珍しいことではありません。好きなことが分からなくても、趣味は見つけられます。国家資格キャリアコンサルタントの視点で、見つけ方を5つのステップにまとめました。';
  // 始めやすい趣味：お金がほとんどかからず、初日から楽しく、短い時間でできるもの（手で選んだ12種）
  const picks = [1025, 1060, 180, 6, 37, 271, 12, 224, 199, 1057, 225, 505].filter(id => HOBBIES[id - 1]).map(id => ({ h: HOBBIES[id - 1], j: id - 1 }));
  const faq = [
    ['趣味がないのは、おかしいことですか？', 'おかしくありません。大人になると、新しいことを試す機会そのものが減ります。趣味がないのではなく、まだ出会っていないだけ、ということがほとんどです。'],
    ['面接や自己紹介で趣味を聞かれたら、どう答えればいいですか？', '「最近〇〇を始めてみました」で十分です。上手である必要はありません。この記事のステップ4（1回だけ試す）を一度やっておくと、話せることがひとつ増えます。'],
    ['お金も時間もありません。それでも趣味は持てますか？', '持てます。散歩、図書館、動画を見ながらの練習など、ほぼ無料で5分から始められる趣味はたくさんあります。下の「始めやすい趣味」も、お金がかからず初日から楽しいものから選んでいます。'],
    ['何をやっても続きません。', '続かないのは、合っていなかったという情報です。失敗ではありません。続く趣味は「上手くなる」「集まる」「育つ」など、自分が手応えを感じる形と合っていることが多いので、合わなかった理由を一つ書き留めて、次を試してみてください。'],
    ['何歳からでも始められますか？', '始められます。年齢で選びにくい場合は、定年後の趣味・生きがい診断も参考にしてください。'],
  ];
  const faqld = `<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"FAQPage","mainEntity":faq.map(q=>({"@type":"Question","name":q[0],"acceptedAnswer":{"@type":"Answer","text":q[1]}}))})}</script>`;
  const artld = `<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"Article","headline":'趣味がない人へ：「好きなこと」が分からなくても趣味は見つかる',"author":{"@type":"Person","name":"導師真ショウ","jobTitle":"国家資格キャリアコンサルタント"},"publisher":{"@type":"Organization","name":"シュミネーター"},"description":lead,"inLanguage":"ja","mainEntityOfPage":url})}</script>`;
  let s = head(title, lead, url, artld + faqld);
  s += `\n<p class="crumb"><a href="${SITE}/zukan.html">趣味図鑑</a> › 趣味がない人へ</p>`;
  s += `\n<div class="card"><h1>趣味がない人へ<br><span style="font-size:.72em">「好きなこと」が分からなくても、趣味は見つかる</span></h1><div class="rule"></div>`;
  s += `\n<p class="desc">${esc(lead)}</p>`;
  const P = (t) => `\n<p style="font-size:15px;line-height:1.95">${t}</p>`;
  s += `\n<h2>趣味がないのは、おかしくない</h2>`;
  s += P('子どものころは、毎日が「初めて」でした。大人になると、仕事や家のことで一日が埋まり、新しいことを試す機会そのものが減っていきます。');
  s += P('つまり、趣味がないのは「好きなことがない人」だからではなく、<b>まだ出会っていない</b>だけ、ということがほとんどです。');
  s += `\n<h2>趣味が見つからない、3つのつまずき</h2>`;
  s += `\n<ol class="deep"><li><span class="dnum">1</span><span class="dtxt"><b>「好きなこと」から探そうとする</b><br>好きかどうかは、やってみる前には分かりません。探す手がかりは「好き」より「気づいたら時間を忘れていた」瞬間です。</span></li>`
    + `<li><span class="dnum">2</span><span class="dtxt"><b>最初から「続く」「上手い」「役に立つ」を求める</b><br>趣味は、続かなくても、下手でも、役に立たなくてもいいものです。人生は、大いなる暇つぶし。肩の力を抜いたほうが見つかります。</span></li>`
    + `<li><span class="dnum">3</span><span class="dtxt"><b>選択肢を知らない</b><br>知っている趣味が10個なら、合うものが見つからないのは当然です。世の中には、名前も知らない趣味がたくさんあります。</span></li></ol>`;
  s += `\n<h2>趣味の見つけ方：5つのステップ</h2>`;
  s += `\n<ol class="deep">`
    + `<li><span class="dnum">1</span><span class="dtxt"><b>昔ハマったことを書き出す</b><br>子どものころの遊び、学生時代の部活、夢中で集めたもの。今は形が変わっていても、そこに「楽しさの芯」が残っています。</span></li>`
    + `<li><span class="dnum">2</span><span class="dtxt"><b>「何が」楽しかったのかを言葉にする</b><br>同じ「釣り」でも、待つ時間が好きな人、釣果を記録するのが好きな人、仲間と行くのが好きな人がいます。上達・収集・育てる・発見・表現……楽しさの芯が分かると、まったく別の趣味にも広げられます。</span></li>`
    + `<li><span class="dnum">3</span><span class="dtxt"><b>条件を先に決める</b><br>使える時間（平日の5分か、休日まるごとか）、最初にかけられるお金、家の中か外か。条件が決まると、候補が一気に絞れます。</span></li>`
    + `<li><span class="dnum">4</span><span class="dtxt"><b>「1回だけ」試す</b><br>始める前に決めるのは「続けるか」ではなく「1回やってみるか」。動画を1本見る、体験教室に1回行く、1,000円以内の道具を1つ買う。それで十分です。</span></li>`
    + `<li><span class="dnum">5</span><span class="dtxt"><b>合わなかったら、次を引く</b><br>合わなかったのは失敗ではなく、自分を知る材料です。合わなかった理由をひとつ書き留めて、次の候補へ。ガチャを回すくらいの気軽さで大丈夫です。</span></li></ol>`;
  s += `\n<h2>近道：診断で候補を出してもらう</h2>`;
  s += P('ステップ1〜3を一人でやるのは、意外と大変です。シュミネーターの診断は、はい・いいえで答えるだけで、楽しさの芯と条件を読み取り、1060種の中から候補を出します。');
  s += `\n<a class="cta-top" href="${SITE}/?p=480">▶ 本格診断：あなたに眠る趣味を見抜いてもらう<small>質問に答えるだけ・約3分・無料</small></a>` + GACHA_CTA.replace('?p=476', '?p=481');
  s += `\n<div class="rmore"><a href="${SITE}/asobireki.html?p=482">⏱ 1分で遊ぶ（遊び歴診断）</a><a href="${SITE}/teinengo.html?p=483">🌸 定年後の趣味・生きがい診断</a><a href="${SITE}/sagasu.html?p=484">🔎 条件で探す</a></div>`;
  s += `\n<h2>趣味がない人でも始めやすい趣味</h2>`;
  s += P('お金がほとんどかからず、初日から楽しく、短い時間でできるものを、ジャンルが重ならないように選びました。');
  s += `\n<div class="llist">`;
  picks.forEach(o => {
    const h = o.h, vd = (VIDEOS[h[0]] && VIDEOS[h[0]].v && VIDEOS[h[0]].v[0]) || null;
    s += `<a class="litem" href="${SITE}/hobby/${o.j + 1}.html?p=485"><div class="lrow">` + (vd ? `<img class="lthumb" loading="lazy" src="https://i.ytimg.com/vi/${esc(vd.id)}/mqdefault.jpg" alt="${esc(h[0])}の動画">` : `<div class="lthumb lnoimg">🔮</div>`)
      + `<div class="lbody"><b>${esc(h[0])}</b><span class="ldesc">${esc(h[5])}</span></div></div>` + (h[15] ? `<span class="ldeep">▸ ${esc(h[15][0])}</span>` : '') + `</a>`;
  });
  s += `</div>`;
  s += `\n<h2>ほかの切り口から探す</h2><div class="rmore">`
    + [['making-hobbies','ものづくりの趣味'],['night-hobbies','夜にできる趣味'],['solo-list','ひとりでできる趣味'],['cheap-list','お金のかからない趣味'],['indoor-list','家でできる趣味'],['trend-hobbies','いま流行っている趣味']].map(x => `<a href="${SITE}/${x[0]}.html">${x[1]}</a>`).join('') + `</div>`;
  s += `\n<h2>よくある質問</h2>\n<dl class="faq2">`;
  faq.forEach(q => { s += `<dt>${esc(q[0])}</dt><dd>${esc(q[1])}</dd>`; });
  s += `</dl>\n</div>`;
  s += `\n<a class="cta" href="${SITE}/?p=486">▶ あなたに眠っている趣味を診断する<small>全${HOBBIES.length}種から、神様が見抜きます(無料・3分)</small></a>`;
  s += `\n<footer>監修:導師真ショウ(国家資格キャリアコンサルタント)<br><a href="${SITE}/about.html">シュミネーターとは</a> ・ <a href="${SITE}/zukan.html">趣味図鑑</a></footer>`;
  s += `\n</div><a class="fab" href="${SITE}/?p=487">🔮 趣味を診断する</a></body></html>`;
  return s.replace('<style>' + STYLE + '</style>', '<style>' + STYLE + REC_CSS + '</style>');
}

fs.writeFileSync('shumi-ga-nai.html', enrichList(noHobbyPage()));
fs.writeFileSync('press.html', pressPage(false));

// 季節ページ
const seasonUrls = [];
SEASONS.forEach(cfg => {
  fs.writeFileSync(cfg.slug + '.html', enrichList(seasonPage(cfg), { mid: listMid(cfg.slug) }));
  seasonUrls.push(cfg.slug + '.html');
});
[TREND, NEWYEAR].forEach(cfg => { fs.writeFileSync(cfg.slug + '.html', enrichList(seasonPage(cfg), { mid: listMid(cfg.slug) })); seasonUrls.push(cfg.slug + '.html'); });
console.log('季節・流行ページ:', seasonUrls.length, '枚');

// 手書きの古いページ（自動生成ではないもの）にも、明るいテーマを一度だけ足す
const BRIGHT_CSS = `/* ===== 2026-12 明るいテーマ ===== */
html{background:#dfe4ff}
:root{--gold:#a0407a;--ink:#3a2a55;--sakura:#b0407a}
body{background:linear-gradient(180deg,#c9dcff 0,#e6dcff 700px,#ffe3ee 1700px,#fff1dd 100%) no-repeat #fff1dd}
.brand{filter:drop-shadow(0 2px 1px rgba(120,60,20,.25))}
h1,h2{color:#453058;text-shadow:none}h2{border-bottom-color:#e3cfe8}
.lead{color:#4a3f66}.byline,.rel,footer{color:#6f6594}footer{border-top-color:#e3cfe8}
.hobby{background:#fffaf0;box-shadow:0 3px 12px rgba(90,60,140,.12)}
`;
['japanese-hobbies', 'lifelong-hobbies', 'solo-hobbies', 'indoor-hobbies', 'money-free-hobbies', 'easy-hobbies', 'hobby-finder'].forEach(n => {
  try {
    const f = n + '.html', t = fs.readFileSync(f, 'utf8');
    if (t.includes('明るいテーマ') || !t.includes('</style>')) return;
    fs.writeFileSync(f, t.replace('</style>', () => BRIGHT_CSS + '</style>')); console.log('明るいテーマを追加:', f);
  } catch (e) { /* 手元にないページは飛ばす */ }
});

const urls = [
  [`${SITE}/`, '1.0'],
  [`${SITE}/zukan.html`, '0.9'],
  [`${SITE}/about.html`, '0.9'],
  [`${SITE}/random.html`, '0.9'],
  [`${SITE}/sagasu.html`, '0.9'],
  [`${SITE}/asobireki.html`, '0.9'],
  [`${SITE}/yattemita.html`, '0.6'],
  [`${SITE}/gacha.html`, '0.9'],
  [`${SITE}/shumi-ga-nai.html`, '0.9'],
  [`${SITE}/teinengo.html`, '0.9'],
  ...listUrls.map(u => [`${SITE}/${u}`, '0.8']),
  ...recUrls.map(u => [`${SITE}/${u}`, '0.7']),
  ...boredUrls.map(u => [`${SITE}/${u}`, '0.7']),
  ...seasonUrls.map(u => [`${SITE}/${u}`, '0.8']),
  [`${SITE}/hobby-finder.html`, '0.8'],
  [`${SITE}/solo-hobbies.html`, '0.7'],
  [`${SITE}/indoor-hobbies.html`, '0.7'],
  [`${SITE}/money-free-hobbies.html`, '0.7'],
  [`${SITE}/easy-hobbies.html`, '0.7'],
  [`${SITE}/lifelong-hobbies.html`, '0.7'],
  [`${SITE}/japanese-hobbies.html`, '0.7'],
  ...HOBBIES.map((h, i) => [`${SITE}/hobby/${i + 1}.html`, '0.6'])
];
enUrls.forEach(u => urls.push([u, '0.6']));
fs.writeFileSync('sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map(([u, p]) => `  <url><loc>${u}</loc><priority>${p}</priority></url>`).join('\n') +
  `\n</urlset>\n`);

console.log('生成完了: hobby/1.html〜' + HOBBIES.length + '.html / zukan.html / sitemap.xml');
