/* =====================================================
   Hobbinator（英語版）動画焼き込みスクリプト
   使い方(手動):  node bake_videos_en.js --max 150
   使い方(自動):  GitHub Actions(bake-videos-en.yml)が毎日実行
   仕組み:
   ・英語の趣味名で「<name> for beginners」を検索し、英語タイトルの
     動画を上位3本まで videos_en.js に書き込む（キーは hobbies.js の番号）
   ・環境変数 YT_API_KEY があれば公式API方式、なければ検索ページを読む方式
   ・更新が古い（またはまだ無い）趣味から順に処理。失敗した趣味は
     英語ページで「YouTubeで探す」ボタンだけになるので実害なし
===================================================== */
const fs = require("fs");

const argIdx = process.argv.indexOf("--max");
const MAX = argIdx > -1 ? Number(process.argv[argIdx + 1]) : 150;
const KEY = process.env.YT_API_KEY || "";

function loadObj(file, name) {
  try {
    const t = fs.readFileSync(file, "utf8");
    return eval("(" + t.slice(t.indexOf("{", t.indexOf(name)), t.lastIndexOf("}") + 1) + ")") || {};
  } catch (e) { return {}; }
}
// 英語名：詳しい訳（hobbies_en.js）を優先、なければ短い訳（hobbies_en_lite.js）
const FULL = loadObj("hobbies_en.js", "HOBBIES_EN");
const LITE = loadObj("hobbies_en_lite.js", "HOBBIES_EN_LITE");
const NAMES = {};
Object.keys(LITE).forEach(id => { NAMES[id] = LITE[id][0]; });
Object.keys(FULL).forEach(id => { if (FULL[id].n) NAMES[id] = FULL[id].n; });

const BAKED = loadObj("videos_en.js", "BAKED_VIDEOS_EN");
const PREV_COUNT = Object.keys(BAKED).length;
console.log("英語名 " + Object.keys(NAMES).length + "件 / 既存の動画データ " + PREV_COUNT + "件");

// --merge <別のvideos_en.js>：取り直しはせず、2つのデータを新しい方優先で合わせて書き出すだけ（同時実行でぶつかったとき用）
const mi = process.argv.indexOf("--merge");
if (mi > -1) {
  const other = loadObj(process.argv[mi + 1], "BAKED_VIDEOS_EN");
  let n = 0;
  Object.keys(other).forEach(k => { if (!BAKED[k] || (other[k].u || 0) > (BAKED[k].u || 0)) { BAKED[k] = other[k]; n++; } });
  save(); console.log("合わせた件数 " + n + " / 収録合計 " + Object.keys(BAKED).length);
  process.exit(0);
}
function save() {
  const sorted = {};
  Object.keys(BAKED).sort((a, b) => a - b).forEach(k => { sorted[k] = BAKED[k]; });
  fs.writeFileSync("videos_en.js",
    "/* Hobbinator 英語の動画データ（bake_videos_en.js が自動生成）キー=hobbies.js の番号 */\nconst BAKED_VIDEOS_EN = " +
    JSON.stringify(sorted, null, 1) + ";\n");
}

const targets = Object.keys(NAMES)
  .sort((a, b) => ((BAKED[a] && BAKED[a].u) || 0) - ((BAKED[b] && BAKED[b].u) || 0) || a - b)
  .slice(0, MAX);

const query = id => NAMES[id].replace(/\s*\(.*?\)/g, "").trim() + " for beginners";
// 日本語（かな・漢字）や韓国語・中国語のタイトルは英語ページに合わないので除く
const isEnglish = t => !/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(t);

function parseResults(html) {
  const out = [], seen = new Set();
  const re = /"videoRenderer":\{"videoId":"([\w-]{11})".*?"title":\{"runs":\[\{"text":"((?:[^"\\]|\\.)*)"/g;
  let m;
  while ((m = re.exec(html)) && out.length < 3) {
    if (seen.has(m[1])) continue;
    seen.add(m[1]);
    let t = m[2];
    try { t = JSON.parse('"' + m[2] + '"'); } catch (e) {}
    if (isEnglish(t)) out.push({ id: m[1], t });
  }
  return out;
}

async function fetchScrape(q) {
  const r = await fetch("https://www.youtube.com/results?search_query=" + encodeURIComponent(q) + "&hl=en&gl=US", {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36",
      "Accept-Language": "en-US,en;q=0.9",
      "Cookie": "CONSENT=YES+1; SOCS=CAI"
    }
  });
  if (!r.ok) throw new Error("HTTP " + r.status);
  return parseResults(await r.text());
}

const sleep = ms => new Promise(res => setTimeout(res, ms));
async function fetchWithRetry(q) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try { return await fetchScrape(q); }
    catch (e) {
      if (attempt === 2) throw e;
      const s = String(e);
      await sleep(s.includes("429") || s.includes("403") ? 20000 + attempt * 20000 : 4000);
    }
  }
  return [];
}

async function fetchApi(q) {
  const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=6&relevanceLanguage=en&regionCode=US&videoEmbeddable=true&q=${encodeURIComponent(q)}&key=${KEY}`;
  const r = await fetch(url);
  if (!r.ok) throw new Error("API " + r.status);
  const j = await r.json();
  const dec = t => t.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  return (j.items || []).filter(it => it.id && it.id.videoId)
    .map(it => ({ id: it.id.videoId, t: dec(it.snippet.title) })).filter(v => isEnglish(v.t)).slice(0, 3);
}

(async () => {
  let done = 0, failed = 0, streak = 0;
  for (const id of targets) {
    try {
      const q = query(id);
      const v = KEY ? await fetchApi(q) : await fetchWithRetry(q);
      if (v.length) { BAKED[id] = { u: Math.floor(Date.now() / 1000), v }; done++; streak = 0; }
      else { failed++; streak++; }
    } catch (e) {
      failed++; streak++;
      if (String(e).includes("API 403")) { console.error("APIの1日の上限に達しました。本日はここまで。"); break; }
    }
    if (streak >= 10) { console.error("失敗が続くため今回はここで終了（次回、続きから）"); break; }
    await sleep(KEY ? 300 : 2500 + Math.random() * 2000);
  }
  if (Object.keys(BAKED).length < PREV_COUNT) {
    console.error(`安全装置：収録数が減るため書き込みを中止（${PREV_COUNT}件→${Object.keys(BAKED).length}件）`);
    process.exit(0);
  }
  save();
  console.log(`更新 ${done}件 / 失敗 ${failed}件 / 収録合計 ${Object.keys(BAKED).length}件`);
})();
