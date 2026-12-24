/* 配信モード：視聴者の投票で診断を進める（en/game.html?stream=1 のときだけ読み込まれる）
   - Twitch：チャンネル名を入れると、公開チャットを匿名で読み取り、1〜5 や yes / no を自動で数える（ログイン不要・書き込みはしない）
   - それ以外（YouTubeなど）：1〜5キーで票を足す。クリックでそのまま答えることもできる */
(function(){
  var JA = document.documentElement.lang === 'ja';
  var T = JA ? {
    title:'配信モード', ch:'Twitchのチャンネル名（なくても使えます）', sec:'1問の投票時間', s:'秒', go:'配信モードを始める', wait:'最初の票を待っています', none:'票が同じです。もう少し待ちます',
    on:'チャットにつながりました', off:'チャットに接続中…', err:'チャットにつながりません。チャンネル名を確かめてください', keys:'チャットで 1〜5 を送ってください', manual:'1〜5キーで票を足せます', pause:'一時停止', resume:'再開', votes:'票', now:'今すぐ決める', exit:'終了' } : {
    title:'Stream mode', ch:'Twitch channel name (optional)', sec:'Voting time per question', s:'sec', go:'Start stream mode', wait:'Waiting for the first vote', none:'It\'s a tie. A few more seconds…',
    on:'Chat connected', off:'Connecting to chat…', err:'Could not connect. Check the channel name', keys:'Type 1-5 in chat to vote', manual:'Press keys 1-5 to add votes', pause:'Pause', resume:'Resume', votes:'votes', now:'Lock it in', exit:'Exit' };
  var VAL = [1, 0, 0.75, 0.25, 0.5];              // 画面のボタンの並び：はい／いいえ／たぶん／たぶん違う／わからない
  var SEL = ['.a-yes','.a-no','.a-pyes','.a-pno','.a-idk'];
  var votes = {}, manual = [0,0,0,0,0], secs = 20, left = 0, tick = null, paused = false, running = false, started = false, extended = false, ws = null, chan = '', retry = 0, joined = false;

  var css = document.createElement('style');
  css.textContent =
    'html.sm .wrap{max-width:860px;padding-bottom:16px}html.sm .toplinks,html.sm footer{display:none}html.sm .qtext{font-size:34px!important;line-height:1.4!important}html.sm .answers{gap:12px}'
  + 'html.sm #scr-q .ans{position:relative;overflow:hidden;min-height:84px!important;font-size:26px!important;padding-left:58px;padding-right:86px}html.sm #scr-q .ans small{font-size:15px}'
  + 'html.sm .hobby-name{font-size:52px!important}html.sm #guess-name{font-size:52px!important}'
  + '.sm-n{position:absolute;left:12px;top:50%;transform:translateY(-50%);width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,.92);color:#2a2438;font:800 21px/36px system-ui,sans-serif;text-align:center;z-index:2}'
  + '.sm-p{position:absolute;right:14px;top:50%;transform:translateY(-50%);font:800 24px/1 system-ui,sans-serif;z-index:2}'
  + '.sm-b{position:absolute;left:0;bottom:0;height:9px;width:0;background:#ffd23f;transition:width .25s;z-index:1}'
  + '.sm-bar{position:sticky;bottom:0;z-index:50;margin:12px auto 0;max-width:860px;width:100%;box-sizing:border-box;background:#2a2438;color:#fff;border-radius:16px;padding:12px 16px;font:600 17px/1.4 system-ui,sans-serif;display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center}'
  + '.sm-bar b{font-size:21px;color:#ffd23f}.sm-t{font:800 30px/1 system-ui,sans-serif;min-width:52px;text-align:center}.sm-bar button{border:0;border-radius:10px;padding:9px 13px;font:700 15px system-ui,sans-serif;background:#4d4470;color:#fff;cursor:pointer}.sm-sp{flex:1}'
  + '.sm-set{position:fixed;inset:0;z-index:200;background:rgba(28,22,56,.72);display:flex;align-items:center;justify-content:center;padding:16px}.sm-set form{background:#fff;color:#2a2438;border-radius:20px;padding:22px;width:100%;max-width:420px;box-sizing:border-box;font:500 16px/1.6 system-ui,sans-serif}'
  + '.sm-set h2{margin:0 0 10px;font-size:24px;color:#7a3fa0}.sm-set label{display:block;margin:12px 0 4px;font-weight:700}.sm-set input,.sm-set select{width:100%;box-sizing:border-box;font:600 18px system-ui,sans-serif;padding:11px;border:2px solid #dccbe8;border-radius:10px;background:#fff;color:#2a2438}.sm-set button{margin-top:18px;width:100%;border:0;border-radius:12px;padding:14px;font:800 18px system-ui,sans-serif;background:#e8590c;color:#fff;cursor:pointer}'
  + '@media(min-width:900px){html.sm .wrap{max-width:1240px}html.sm #scr-q:not(.hidden),html.sm #scr-guess:not(.hidden){flex-direction:row;flex-wrap:wrap;align-items:center;justify-content:center;gap:0 24px}'
  + 'html.sm #scr-q .god,html.sm #scr-guess .god{flex:0 0 330px;width:330px;margin:0!important}html.sm #scr-q .qcard,html.sm #scr-guess .qcard{flex:1 1 0;width:auto;margin:0!important}html.sm #scr-q .qcard::before,html.sm #scr-guess .qcard::before{display:none}html.sm .sm-bar{max-width:none}}'
  + '@media(max-width:600px){.sm-bar{padding:9px 12px;gap:6px 10px;font-size:14px}.sm-bar b{font-size:16px}.sm-t{font-size:24px;min-width:36px}.sm-bar button{padding:7px 10px;font-size:13px}.sm-sp{display:none}html.sm .qtext{font-size:23px!important}html.sm #scr-q .ans{font-size:18px!important;min-height:66px!important;padding-left:44px;padding-right:52px}.sm-n{left:7px;width:29px;height:29px;line-height:29px;font-size:17px}.sm-p{right:8px;font-size:17px}}';
  document.head.appendChild(css);

  function el(h){ var d = document.createElement('div'); d.innerHTML = h; return d.firstChild; }
  function inQ(){ var q = document.getElementById('scr-q'); return started && q && !q.classList.contains('hidden'); }
  function counts(){ var c = manual.slice(); for(var u in votes) c[votes[u]]++; return c; }
  function sum(c){ return c.reduce(function(a, b){ return a + b; }, 0); }

  // ---- 設定 ----
  var set = el('<div class="sm-set"><form><h2>' + T.title + '</h2><label for="smc">' + T.ch + '</label><input id="smc" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="60"><label for="sms">' + T.sec + '</label><select id="sms"><option>15</option><option selected>20</option><option>30</option><option>45</option></select><button>' + T.go + '</button></form></div>');
  document.body.appendChild(set);
  try { set.querySelector('#smc').value = localStorage.getItem('sm_ch') || ''; } catch(e){}
  set.querySelector('form').addEventListener('submit', function(e){
    e.preventDefault();
    chan = set.querySelector('#smc').value.trim().toLowerCase().replace(/^.*twitch\.tv\//, '').replace(/^@/, '').replace(/[^a-z0-9_].*$/, '');
    secs = +set.querySelector('#sms').value; try { localStorage.setItem('sm_ch', chan); } catch(e2){}
    set.remove(); started = true; document.documentElement.classList.add('sm'); build(); if(chan) connect();
    if(typeof track === 'function') track(chan ? 'stream-twitch' : 'stream-manual');
    if(inQ()) begin();
  });

  // ---- 投票の表示 ----
  var bar;
  function build(){
    SEL.forEach(function(s, i){ var b = document.querySelector('#scr-q ' + s); b.appendChild(el('<span class="sm-n">' + (i + 1) + '</span>')); b.appendChild(el('<span class="sm-p"></span>')); b.appendChild(el('<span class="sm-b"></span>')); });
    bar = el('<div class="sm-bar"><span class="sm-t"></span><span><b>' + (chan ? T.keys : T.manual) + '</b><br><span class="sm-s"></span></span><span class="sm-sp"></span><button type="button" class="sm-now">' + T.now + '</button><button type="button" class="sm-pause">' + T.pause + '</button><button type="button" class="sm-exit">' + T.exit + '</button></div>');
    document.getElementById('scr-q').appendChild(bar);
    bar.querySelector('.sm-now').onclick = function(){ if(sum(counts())) decide(true); };
    bar.querySelector('.sm-pause').onclick = function(){ paused = !paused; this.textContent = paused ? T.resume : T.pause; };
    bar.querySelector('.sm-exit').onclick = function(){ location.href = location.pathname; };
    status(chan ? T.off : '');
  }
  function status(t){ if(bar) bar.querySelector('.sm-s').textContent = t; }
  function draw(){
    var c = counts(), n = sum(c), m = Math.max.apply(null, c);
    SEL.forEach(function(s, i){ var b = document.querySelector('#scr-q ' + s), p = n ? Math.round(c[i] / n * 100) : 0;
      b.querySelector('.sm-p').textContent = n ? p + '%' : ''; b.querySelector('.sm-b').style.width = p + '%'; b.style.outline = (n && c[i] === m) ? '5px solid #ffd23f' : ''; });
    bar.querySelector('.sm-t').textContent = left;
    if(!chan || joined) status(extended ? T.none : n ? n + ' ' + (n === 1 && !JA ? 'vote' : T.votes) : T.wait);
  }
  function begin(){
    votes = {}; manual = [0,0,0,0,0]; left = secs; running = true; extended = false; clearInterval(tick); draw();
    tick = setInterval(function(){
      if(!inQ()){ stop(); return; }
      if(paused || !sum(counts())) return;           // 票が入るまでは時計を進めない
      left--; draw(); if(left <= 0) decide(false);
    }, 1000);
  }
  function stop(){ running = false; clearInterval(tick); tick = null; }
  function decide(force){
    var c = counts(), m = Math.max.apply(null, c), top = []; c.forEach(function(v, i){ if(v === m) top.push(i); });
    if(top.length > 1 && !force && !extended){ extended = true; left = 5; draw(); return; }   // 同点なら1回だけ5秒のばす
    stop(); window.answer(VAL[top[Math.floor(Math.random() * top.length)]]);
  }

  function cast(user, text){
    if(!running || !inQ()) return;
    var t = String(text).trim().toLowerCase().replace(/[.!。！\s]+$/, '').replace(/[１-５]/g, function(d){ return String.fromCharCode(d.charCodeAt(0) - 0xFEE0); });
    var k = { '1':0, 'yes':0, 'y':0, 'はい':0, '2':1, 'no':1, 'n':1, 'いいえ':1, '3':2, 'probably':2, 'たぶん':2, '4':3, 'probably not':3, 'たぶん違う':3, '5':4, 'idk':4, 'not sure':4, 'わからない':4 }[t];
    if(k === undefined) return;
    votes['u_' + user] = k; draw();                    // 1人1票。打ち直すと上書き
  }

  // ---- Twitchの公開チャットを匿名で読む ----
  function connect(){
    joined = false;
    try { ws = new WebSocket('wss://irc-ws.chat.twitch.tv:443'); } catch(e){ status(T.err); return; }
    ws.onopen = function(){ ws.send('NICK justinfan' + Math.floor(10000 + Math.random() * 80000)); ws.send('JOIN #' + chan); setTimeout(function(){ if(!joined) status(T.err); }, 9000); };
    ws.onmessage = function(ev){
      String(ev.data).split('\r\n').forEach(function(l){
        if(!l) return;
        if(l.indexOf('PING') === 0){ ws.send(l.replace('PING', 'PONG')); return; }
        if(/^:\S+ 366 /.test(l)){ joined = true; retry = 0; status(T.on); return; }
        var m = l.match(/^(?:@\S+ )?:([^!]+)!\S+ PRIVMSG #\S+ :(.*)$/); if(m) cast(m[1], m[2]);
      });
    };
    ws.onclose = function(){ joined = false; if(started && chan && retry < 6){ retry++; status(T.off); setTimeout(connect, 1500 * retry); } else status(T.err); };
  }

  // ---- 本体の診断につなぐ ----
  var _render = window.renderQuestion, _answer = window.answer;
  window.renderQuestion = function(q){ _render(q); if(started) begin(); };
  window.answer = function(a){ if(started) stop(); _answer(a); };
  document.addEventListener('keydown', function(e){
    if(!running || !inQ() || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    var i = '12345'.indexOf(e.key); if(i < 0) return; manual[i]++; draw(); e.preventDefault();
  });
})();
