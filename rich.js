/* サイト共通の「見た目」の部品：本物の写真、流れる写真の壁、3Dのアイコン。診断（index.html・en/game.html）と英語トップで使う。
   <head> で読み込む。アイコン：Fluent Emoji (c) Microsoft Corporation, MIT License */
(function () {
  var EN = document.documentElement.lang === 'en', src = (document.currentScript || {}).src || '', B = src.slice(0, src.lastIndexOf('/') + 1);
  // 日本語は動画の途中の場面（表紙は文字だらけ）、英語は表紙を使う
  var PF = EN ? ['', '2', '3'] : ['2', '3', '1'];
  var css = '.ph{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:opacity .7s}.ph.off{opacity:0}'
    + '.e3{display:inline-block;width:1.25em;height:1.25em;vertical-align:-.25em;background-repeat:no-repeat;background-size:800% 800%}'
    + '.ln{width:1.15em;height:1.15em;vertical-align:-.2em;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'
    + '.rwall{position:absolute;left:0;right:0;overflow:hidden;pointer-events:none;-webkit-mask:linear-gradient(transparent,#000 22%,#000 76%,transparent);mask:linear-gradient(transparent,#000 22%,#000 76%,transparent)}'
    + '.rwall>div{position:absolute;left:-12%;right:-12%;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;gap:14px;transform:rotate(-5deg)}'
    + '.rwr{display:flex;width:max-content;animation:rwgo 96s linear infinite}.rwr:nth-child(2){animation-duration:124s;animation-direction:reverse}.rwr:nth-child(3){animation-duration:108s}@keyframes rwgo{to{transform:translateX(-50%)}}'
    + '.rwr i{flex:none;display:block;width:clamp(132px,17vw,216px);aspect-ratio:16/10;margin-right:14px;border-radius:14px;border:4px solid #fff;background:#e6dcf4 center/cover no-repeat;box-shadow:0 8px 18px rgba(80,50,120,.22)}'
    + '@media (prefers-reduced-motion:reduce){.rwr{animation:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function yt(id, f, big) { return 'https://i.ytimg.com/vi/' + id + '/' + (f ? (big ? 'hq720_' : 'mq') + f : (big ? 'hq720' : 'mqdefault')) + '.jpg'; }
  // 大きい画像がない動画は、灰色の小さな画像（幅120）が返るので、小さい方に替える
  function ok(im) { if (im.naturalWidth > 121) return; var n = im.getAttribute('data-n'); if (n) { im.removeAttribute('data-n'); im.src = n; } else im.style.display = 'none'; }
  function img(id, big) { return id ? '<img class="ph" src="' + yt(id, PF[0], big) + '" data-n="' + yt(id, PF[0]) + '" onload="RICH.ok(this)" onerror="RICH.ok(this)" alt="">' : ''; }
  // 大きい1枚は、場面を切り替えて動いて見せる
  var T = 0;
  function flip(box, id) {
    clearInterval(T); if (!box || !id || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    var ims = [box.querySelector('.ph')], n = 0;
    PF.slice(1).forEach(function (f) { var im = new Image(); im.className = 'ph off'; im.alt = ''; im.onload = function () { if (im.naturalWidth > 121 && ims[0]) { ims[0].insertAdjacentElement('afterend', im); ims.push(im); } }; im.src = yt(id, f, true); });
    T = setInterval(function () { if (!box.isConnected || !ims[0]) { clearInterval(T); return; } if (ims.length < 2) return; ims[n].classList.add('off'); n = (n + 1) % ims.length; ims[n].classList.remove('off'); }, 1900);
  }
  // 流れる写真の壁（実物を見て選んだ。[動画, 場面]、場面なし＝表紙）
  var W = EN ? [["fzQqZIjYz10","2"],["Gl9qtBbKhEk",""],["Y-_QmBrakfg",""],["EFNM-Gsl8W8",""],["QgSnWy_a23s",""],["TA2PrnAZnrU","2"],["cuAqwgEaLD4","2"],["-T-ZpByNvGs","1"],["QFW2wnZwSyc",""],["MHAjyHtZQZQ",""],["hTE5550NU3k",""],["J19kTbIHGBM","2"],["FnH8U8E95vs","2"],["7v4twfXG2uY",""],["XlLqJwJHjp0",""],["HgKodiI2MMc","2"],["5UnC591-5uE","2"],["w58ADeS1a-k","1"],["drNY6DhqLbA",""],["ABbWmZOtmig","2"],["DC8tz_ED65s",""]] : [["hv3wqeuDe6I","2"],["eW-8ZhBqmN8","2"],["B8cfg3zqazY","2"],["VmNc5I1ozj0","3"],["Au8KQXqnJ7w","3"],["ZsRXCxoDlpQ","2"],["pX3IugxpAus","2"],["GjxjsyPzGD4","2"],["Z_XUjQbWkJc","2"],["ug6RDbXpgEQ","2"],["HzVC0o2vIgE","2"],["uTKquzOxHOA","3"],["TYyFulOsfOM","3"],["y4n2-g6YfFM","2"],["Bo7_6PPDx-k","3"],["TqMMDNlb6D8","2"],["BwI7NSNpdEg","2"],["K85mJAGy0Fk","2"],["m2RovIerWD8","2"],["jDUzjAy25fA","2"],["HLi-lHgHDjU","3"]];
  function wall(el) {
    if (!el) return; var rows = [[], [], []]; W.forEach(function (x, i) { rows[i % 3].push(x); });
    el.className += ' rwall'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div>' + rows.map(function (r) { var h = r.map(function (x) { return '<i style="background-image:url(' + yt(x[0], x[1]) + ')"></i>'; }).join(''); return '<span class="rwr">' + h + h + '</span>'; }).join('') + '</div>';
  }
  // 絵文字を3Dの絵（gacha-em.webp、8×8）と線の絵に置きかえる
  var EMS = Array.from('🎁🎍🪙🏃🎖🌱😌🤩🏠🌳🙂🙌✋🧠⚡🏔🌅💎🎎🗼🗃👀🔍📈🌿🗺🎨🍳🧶♟🎵🍵🤝🔮🌙🎐🍃🏕⭐🎪⛰☀🔖🎉🏡🎭💻🎮📚🚃👘🎤🧣🥉🥈🥇👑🏫🗾🎰📖🌸⏱🎬'), EMI = {}; EMS.forEach(function (c, k) { EMI[c] = k; }); EMI['🔎'] = EMI['🔍'];
  var LN = { '📸': '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.6"/>', '🛒': '<path d="M3 4h2.5l2 11h10l2-8H6.5"/><circle cx="9" cy="19.5" r="1.3"/><circle cx="16.5" cy="19.5" r="1.3"/>', '🌐': '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>' };
  var RE = new RegExp('(' + Object.keys(EMI).concat(Object.keys(LN)).join('|') + ')\\uFE0F?', 'u');
  function emo(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), l = [], n; while (n = w.nextNode()) if (RE.test(n.data) && n.parentNode && !n.parentNode.closest('svg,script,style,textarea')) l.push(n);
    l.forEach(function (n) {
      var p = n.data.split(RE), f = document.createDocumentFragment();
      p.forEach(function (s, i) {
        if (!(i % 2)) { if (s) f.appendChild(document.createTextNode(s)); return; }
        if (LN[s]) { var x = document.createElement('span'); x.innerHTML = '<svg class="ln" viewBox="0 0 24 24" aria-hidden="true">' + LN[s] + '</svg>'; f.appendChild(x.firstChild); return; }
        var e = document.createElement('span'), k = EMI[s]; e.className = 'e3'; e.setAttribute('aria-hidden', 'true'); e.style.backgroundImage = 'url(' + B + 'gacha-em.webp)'; e.style.backgroundPosition = (k % 8) * 100 / 7 + '% ' + Math.floor(k / 8) * 100 / 7 + '%'; f.appendChild(e);
      });
      n.replaceWith(f);
    });
  }
  window.RICH = { yt: yt, ok: ok, img: img, flip: flip, wall: wall, emo: emo };
  document.addEventListener('DOMContentLoaded', function () {
    [].forEach.call(document.querySelectorAll('[data-wall]'), wall); emo(document.body);
    new MutationObserver(function (ms) { ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) { if (n.nodeType === 3) { if (n.parentNode) emo(n.parentNode); } else if (n.nodeType === 1 && n.isConnected) emo(n); }); }); }).observe(document.body, { childList: true, subtree: true });
  });
})();
