/* はじめの一歩（ガチャ・本格診断・図鑑で共通。日本語と英語）
   ・動画をページの中で再生する（終わったら次の一歩へ）
   ・見た／調べた／道具を見た を、このブラウザの中だけに記録して、次の一歩を示す
   ・「やってみたい」「やってみた！」の印。トップとコレクションに出る
   記録は localStorage だけで、どこにも送らない */
(function () {
  var EN = /^en/.test(document.documentElement.lang || ''), KEY = EN ? 'hobby-steps-en' : 'hobby-steps';
  var BASE = 'https://doushimasho.github.io/shuminator' + (EN ? '/en' : '') + '/hobby/';
  var T = EN ? {
    want: '🔖 I want to try this', wantOn: '🔖 On my list', did: '🎉 I tried it!', didOn: '🎉 Tried it',
    m0: 'Watching one video counts as a first step.', mv: 'First step done. Next: find out how to start.', mh: 'Good. When you are ready, one tool is enough.', mt: 'You are nearly there. Try it once, even badly.',
    mw: 'Saved. You will find it here next time.', md: 'You did it. That is one more hobby in your life.', next: 'Next', yt: 'Open on YouTube',
    homeT: '🔖 On your list', homeQ: function (n) { return n + ': have you tried it yet?'; }, homeV: 'Pick up where you left off', did2: '🎉 I tried it!', later: 'Remove', cW: 'Want to try', cD: 'Tried'
  } : {
    want: '🔖 やってみたい', wantOn: '🔖 やってみたいに入れました', did: '🎉 やってみた！', didOn: '🎉 やってみた！',
    m0: '動画を1本見るだけでも、りっぱな一歩です。', mv: '一歩目、クリアです。次は、始め方をのぞいてみませんか。', mh: 'いい調子です。道具は、まず1つだけで十分です。', mt: 'あと少し。うまくやろうとせず、まず1回だけ。',
    mw: '入れておきました。次に来たとき、続きから始められます。', md: 'おめでとうございます。人生に、趣味がひとつ増えました。', next: 'つぎはこれ', yt: 'YouTubeで開く',
    homeT: '🔖 やってみたい趣味', homeQ: function (n) { return '「' + n + '」、もうやってみましたか？'; }, homeV: '続きを見る', did2: '🎉 やってみた！', later: '外す', cW: 'やってみたい', cD: 'やってみた'
  };
  /* 投稿者の設定で、ほかのサイトの中では再生できない動画（2026-12-25に2,087本を確認して31本）。これはYouTubeで開く */
  var NOEMB = ' yiglmgek7wE EwhsjebISqg 6g0HKHUMsZo 6BhT-cBGhEg 1c0BrvJNrx4 G4ryNp_R72k t7fMlsdeDpc olWw6xoB1-Q ILxZ5dW3-XQ srFE2sxaOJ4 jJqjfNE9nbs 8v22KoslwbI SNZjMi-eD1Q nqTL1Hec6pw 25iMrJDyIDk pO_pjW_qmcg VVxkIlzh_KE Ium46T4QpSE D0gjAcPKkmg r0wvdhOfFIY A39PcJvP2vE NzNx_q9IpvI XI60nUEIkLo jAouo8mALPA bId35hOCOwA AM0tfQ1fUXs yVy6IRO3rUI 9tx40k42RO0 u8lnnMSmCAY VKhhgZy9CXg B-cjqizLDjU ';
  function esc(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  function track(ev, name) { try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: ev, title: name || ev, event: true }); } catch (e) {} }
  function get(id) { return load()[id] || {}; }
  function set(id, k, v, name) {
    var d = load(), o = d[id] || {}, was = o[k];
    if (v) o[k] = Date.now(); else delete o[k];
    if (name) o.n = name;
    if (o.v || o.h || o.t || o.w || o.d) d[id] = o; else delete d[id];
    save(d); if (v && !was) track('fs-' + { v: 'video', h: 'how', t: 'tool', w: 'want', d: 'done' }[k], name); refresh();
  }
  /* 結果画面の2歩目・3歩目：o = {id, name, rows:[{k:'h'|'t', em, title, sub, btns:[{label, url, main, ad, ev, blank}]}], from:何歩目から} */
  function rows(o) {
    var n = o.from || 1;
    return '<div class="fs" data-fsid="' + o.id + '" data-fsn="' + esc(o.name) + '">' + o.rows.map(function (r, i) {
      return '<div class="fsr" data-fsrow="' + r.k + '"><i class="fsno">' + (n + i) + '</i><div class="fsb"><b>' + esc(r.title) + '</b>' + (r.sub ? '<small>' + esc(r.sub) + '</small>' : '')
        + '<span class="fsbtns">' + r.btns.map(function (b) { return '<a class="fsbtn' + (b.main ? ' main' : '') + (b.amz ? ' amz' : '') + '" data-fs="' + r.k + '" href="' + esc(b.url) + '"' + (b.blank === false ? '' : ' target="_blank"') + ' rel="noopener' + (b.ad ? ' nofollow sponsored' : '') + '"' + (b.ev ? ' data-goatcounter-click="' + b.ev + '" data-fsev="' + b.ev + '"' : '') + '>' + esc(b.label) + '</a>'; }).join('') + '</span></div></div>';
    }).join('') + bar() + '</div>';
  }
  function bar() { return '<div class="fsbar"><p class="fsmsg"></p><div class="fsbtn2"><button type="button" data-fsb="w"></button><button type="button" data-fsb="d"></button></div></div>'; }
  function refresh() {
    [].forEach.call(document.querySelectorAll('[data-fsid]'), function (box) {
      if (box.tagName === 'A') return;
      var o = get(box.getAttribute('data-fsid')), next = false, r = box.querySelectorAll('[data-fsrow]');
      [].forEach.call(r, function (x) { var k = x.getAttribute('data-fsrow'), on = !!o[k]; x.classList.toggle('ok', on); var nx = !on && !next && (o.v || o.h || o.t); x.classList.toggle('nx', !!nx); if (!on) next = true; x.setAttribute('data-nx', T.next); });
      var w = box.querySelector('[data-fsb="w"]'), d = box.querySelector('[data-fsb="d"]'), m = box.querySelector('.fsmsg');
      if (w) { w.textContent = o.w ? T.wantOn : T.want; w.classList.toggle('on', !!o.w); w.style.display = o.d ? 'none' : ''; }
      if (d) { d.textContent = o.d ? T.didOn : T.did; d.classList.toggle('on', !!o.d); }
      if (m) m.textContent = o.d ? T.md : (box.getAttribute('data-just') === 'w' && o.w) ? T.mw : o.t ? T.mt : o.h ? T.mh : o.v ? T.mv : T.m0;
    });
    home();
  }
  function play(a) {
    var id = a.getAttribute('data-fsv'), w = document.createElement('div'); w.className = 'fsplay' + (a.classList.contains('hc-art') ? ' inart' : '');
    w.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&playsinline=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" title="YouTube"></iframe><a href="https://www.youtube.com/watch?v=' + encodeURIComponent(id) + '" target="_blank" rel="noopener">' + T.yt + ' ↗</a>';
    var it = a.classList.contains('lvid') && a.closest('.litem');
    if (it) { [].forEach.call(document.querySelectorAll('.litem .fsplay'), function (x) { x.remove(); }); a.closest('.lrow').insertAdjacentElement('afterend', w); return; }   // 一覧：カードの幅いっぱいで再生
    a.replaceWith(w);
  }
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var v = t.closest('a[data-fsv]');
    if (v) {
      set(v.getAttribute('data-fsid'), 'v', 1, v.getAttribute('data-fsn'));
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button || NOEMB.indexOf(' ' + v.getAttribute('data-fsv') + ' ') >= 0) return;
      e.preventDefault(); play(v); return;
    }
    var box = t.closest('[data-fsid]'); if (!box) return;
    var id = box.getAttribute('data-fsid'), n = box.getAttribute('data-fsn'), a = t.closest('a[data-fs]'), b = t.closest('button[data-fsb]');
    if (a) { var ev = a.getAttribute('data-fsev'); if (ev) track(ev, n); set(id, a.getAttribute('data-fs'), 1, n); }
    if (b) { var k = b.getAttribute('data-fsb'), on = !get(id)[k]; box.setAttribute('data-just', on ? k : ''); set(id, k, on, n); if (k === 'd' && on) { cheer(b); } }
  });
  function cheer(el) {
    var q = el.getBoundingClientRect(), E = ['🎉', '✨', '🎊', '⭐', '💮'];
    for (var i = 0; i < 16; i++) { var s = document.createElement('span'); s.className = 'fscheer'; s.textContent = E[i % 5]; s.style.left = (q.left + q.width / 2) + 'px'; s.style.top = (q.top) + 'px'; document.body.appendChild(s);
      var a = Math.random() * Math.PI * 2, r = 60 + Math.random() * 110; try { s.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 }, { transform: 'translate(' + (Math.cos(a) * r) + 'px,' + (Math.sin(a) * r - 70) + 'px) scale(1.2)', opacity: 0 }], { duration: 1000 + Math.random() * 500, easing: 'ease-out' }).onfinish = (function (x) { return function () { x.remove(); }; })(s); } catch (e) { s.remove(); } }
  }
  function list(k) { var d = load(); return Object.keys(d).filter(function (id) { return d[id][k] && (k !== 'w' || !d[id].d); }).sort(function (a, b) { return d[b][k] - d[a][k]; }).map(function (id) { return { id: +id, n: d[id].n || '', o: d[id] }; }); }
  /* トップ画面：やってみたい趣味の続き */
  function home() {
    var el = document.getElementById('fs-home'); if (!el) return; var L = list('w'); if (!L.length) { el.innerHTML = ''; return; }
    var x = L[0];
    el.innerHTML = '<div class="fshome" data-fsid="' + x.id + '" data-fsn="' + esc(x.n) + '"><p class="fsht">' + T.homeT + '</p><b>' + esc(T.homeQ(x.n)) + '</b><span class="fsdots">' + ['v', 'h', 't'].map(function (k) { return x.o[k] ? '●' : '○'; }).join('') + '</span>'
      + '<div class="fsbtns"><a class="fsbtn main" href="' + BASE + x.id + '.html?p=fs">' + T.homeV + '</a><button type="button" class="fsbtn" data-fsb="d">' + T.did2 + '</button><button type="button" class="fsbtn lite" data-fsb="w">' + T.later + '</button></div>'
      + (L.length > 1 ? '<p class="fsmore">' + L.slice(1, 6).map(function (y) { return '<a href="' + BASE + y.id + '.html?p=fs">' + esc(y.n) + '</a>'; }).join('') + '</p>' : '') + '</div>';
    [].forEach.call(el.querySelectorAll('button[data-fsb]'), function (b) { b.className = b.className; });
  }
  var css = '.fs{margin:10px 0 4px;text-align:left}.fsr{position:relative;display:flex;gap:10px;align-items:flex-start;background:#fff;border:2px solid #eadfc8;border-radius:16px;padding:11px 12px;margin:8px 0;color:#3a2a20}'
    + '.fsno{flex:none;width:28px;height:28px;border-radius:50%;background:#f0b64e;color:#fff;font-style:normal;font-weight:900;font-size:15px;display:flex;align-items:center;justify-content:center}.fsr.ok .fsno{background:#4aa860;font-size:0}.fsr.ok .fsno:after{content:"✓";font-size:16px}'
    + '.fsb{flex:1;min-width:0}.fsb>b{display:block;font-size:15.5px;line-height:1.45}.fsb>small{display:block;font-size:12.5px;color:#7a6a58;line-height:1.55;margin-top:1px}.fsbtns{display:flex;flex-wrap:wrap;gap:7px;margin-top:8px}'
    + '.fsbtn{flex:1 1 auto;text-align:center;border-radius:12px;padding:10px 12px;font:800 14px/1.35 inherit;font-family:inherit;font-weight:800;font-size:14px;line-height:1.35;text-decoration:none;background:#fff;border:2px solid #d9cdf3;color:#5a3a96;cursor:pointer}.fsbtn.main{background:#7b45e0;border-color:#7b45e0;color:#fff}.fsbtn.amz{background:linear-gradient(180deg,#ffc65c,#ffa41c);border-color:#f09a12;color:#3a2200}.fsbtn.lite{flex:0 0 auto;border-color:transparent;color:#8a7a9a;font-weight:700;background:none}'
    + '.fsr.nx{border-color:#ff8a3d;box-shadow:0 0 0 4px rgba(255,138,61,.18)}.fsr.nx:before{content:attr(data-nx);position:absolute;top:-11px;right:12px;background:#ff6a2b;color:#fff;font-size:11px;font-weight:900;border-radius:999px;padding:2px 10px}'
    + '.fsbar{background:linear-gradient(135deg,#fff3d6,#ffe6f1);border-radius:16px;padding:11px 12px 12px;margin:10px 0 4px;text-align:center}.fsmsg{margin:0 0 8px;font-size:13.5px;font-weight:700;color:#7a3a5a;line-height:1.55}.fsbtn2{display:flex;gap:8px}.fsbtn2 button{flex:1;border-radius:12px;border:2px solid #f0a6c4;background:#fff;color:#b0407a;font-family:inherit;font-weight:900;font-size:14px;line-height:1.35;padding:11px 6px;cursor:pointer}.fsbtn2 button.on{background:#ff6aa8;border-color:#ff6aa8;color:#fff}'
    + '.fsplay{position:relative;grid-column:1/-1}.fsplay iframe{display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:12px;background:#000}.fsplay a{display:block;text-align:right;font-size:12px;color:#8a6a9a;padding:4px 2px 0;font-weight:700}'
    + '.fscheer{position:fixed;z-index:99;font-size:24px;pointer-events:none}'
    + '.fshome{max-width:440px;margin:12px auto 4px;background:#fff;border:2px solid #ffc27a;border-radius:18px;padding:12px 14px;text-align:center;color:#3a2a55;box-shadow:0 4px 14px rgba(120,70,40,.12)}.fsht{margin:0;font-size:12px;font-weight:800;color:#e0702a}.fshome>b{display:block;font-size:16px;line-height:1.5}.fsdots{color:#f0a03a;letter-spacing:3px;font-size:13px}.fsmore{margin:8px 0 0;font-size:12.5px}.fsmore a{display:inline-block;margin:0 4px 4px;padding:3px 11px;border-radius:999px;background:#f6f0ff;color:#5a3a96;text-decoration:none;font-weight:700}';
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);
  window.FS = { rows: rows, bar: bar, get: get, set: set, list: list, refresh: refresh, T: T, esc: esc };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', refresh); else refresh();
})();
