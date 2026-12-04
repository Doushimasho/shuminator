// =====================================================
//  IndexNow 通知（build-pages.yml から自動で呼ばれます）
//  変更されたページを Bing などの検索エンジンにすぐ知らせる。
//  Bing の検索結果は ChatGPT の検索や Copilot にも使われます。
//  Google は IndexNow に対応していないので、Google にはサイトマップで伝わります。
// =====================================================
const { execSync } = require('child_process');
const SITE = 'https://doushimasho.github.io/shuminator';
const KEY = '7e31caec3d7afa9d0d73d3564d96d178';   // 鍵（リポジトリ直下の 7e31caec3d7afa9d0d73d3564d96d178.txt と同じ文字列）

let files = [];
try {
  files = execSync('git diff --name-only HEAD~1 HEAD', { encoding: 'utf8' })
    .split('\n').map(s => s.trim()).filter(f => f.endsWith('.html'));
} catch (e) { /* 初回など差分が取れないときは何もしない */ }
if (!files.length) { console.log('IndexNow: 知らせるページはありません'); process.exit(0); }

const urls = files.map(f => SITE + '/' + f.replace(/(^|\/)index\.html$/, '$1')).slice(0, 10000);
fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: 'doushimasho.github.io', key: KEY, keyLocation: SITE + '/' + KEY + '.txt', urlList: urls })
}).then(r => console.log('IndexNow:', r.status, urls.length + '件を通知'))
  .catch(e => console.log('IndexNow: 通知に失敗（サイトには影響なし）', e.message));
