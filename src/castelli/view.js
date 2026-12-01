/* ===== Castelli di sabbia: schermata di gioco =====
   In alto i giocatori con conchiglie e castelli. Al centro le 5 spiagge in colonna: quanto valgono, l'onda, la sabbia
   di ognuno (pubblica) e, durante il round, i miei secchielli con + e −. Dopo il round: chi ha costruito dove, e
   l'onda che porta via la sua spiaggia. In basso i secchielli che restano e «Costruisco». */
var Game = (function () {
  var mountedFor = null, reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, draft = [0, 0, 0, 0, 0], draftKey = null, lastTick = null, animKey = null, animAt = 0;
  function el(id) { return document.getElementById(id); }
  function setHTML(id, h) { var e = el(id); if (e && e._h !== h) { e.innerHTML = h; e._h = h; return true; } return false; }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, reduce ? 0 : ms); }); }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function mount() {
    $('#app').innerHTML = '<div class="gv" id="gv"><div class="felt" aria-hidden="true"></div>' +
      '<header class="gv-top"><button class="iconbtn brandbtn" data-act="menu" aria-label="Menu">☰</button><span class="gv-info" id="gv-info"></span>' + Sound.buttonHTML() + '<span id="gv-chat">' + Chat.badgeHTML() + '</span><button class="iconbtn" data-act="rules" aria-label="Regole">' + IC('help') + '<span class="hide-s"> Regole</span></button></header>' +
      '<div class="gv-pl" id="gv-pl"></div>' + Chat.dockHTML() +
      '<div class="gv-mid" id="gv-mid"></div><div class="gv-me" id="gv-me"></div>' +
      '<div class="gv-prompt" id="gv-prompt" aria-live="polite"></div></div>';
    mountedFor = App.code; draftKey = null;
  }
  function unmount() { mountedFor = null; }
  function render() {
    if (mountedFor !== App.code || !el('gv')) mount();
    var g = G(), me = myIdx();
    var key = App.code + ':' + g.round;
    if (draftKey !== key) { draftKey = key; draft = me >= 0 && g.players[me].put ? g.players[me].put.slice() : [0, 0, 0, 0, 0]; }
    setHTML('gv-info', '<b>Castelli di sabbia</b> <span class="muted">· ' + connInfo((g.phase === 'over' ? 'Fine della giornata' : 'Round ' + g.round + ' di ' + g.opts.rounds) + ' · tavolo ' + esc(App.code)) + '</span>');
    setHTML('gv-pl', players(g, me));
    setHTML('gv-mid', mid(g, me));
    setHTML('gv-me', mePanel(g, me));
    setHTML('gv-prompt', prompt(g, me));
    var chat = el('gv-chat'); if (chat) { var ch = Chat.badgeHTML(); if (chat._h !== ch) { chat.innerHTML = ch; chat._h = ch; } }
    clock();
  }
  function players(g, me) {
    var R = g.phase === 'show' ? g.res : null;
    return g.players.map(function (P, i) {
      var st = '';
      if (g.phase === 'build') st = P.put != null ? '<small class="ok">' + IC('check') + ' pronto</small>' : '<small class="th">costruisce…</small>';
      else if (R) st = R.gain[i] ? '<small class="bv w">+' + E.shells(R.gain[i]) + '</small>' : '<small class="bv">niente questo round</small>';
      return '<button class="pl' + (i === me ? ' mine' : '') + (R && R.gain[i] ? ' won' : '') + '" style="--pc:' + pcol(g, i) + '" data-act="players" data-p="' + i + '">' +
        '<span class="pl-h"><span class="pl-av">' + esc(P.nick.charAt(0).toUpperCase()) + '</span><b class="pl-n">' + esc(P.nick) + '</b><span class="shl">' + IC('shell') + '<b>' + P.pts + '</b></span></span>' +
        '<span class="pl-c">' + IC('castle') + ' ' + P.castles + '</span>' + st + '</button>';
    }).join('');
  }
  // la sabbia su una spiaggia: un mucchietto per giocatore, dal più alto
  function pile(g, b, me, S, add, who, tied) {
    var ids = S.map(function (v, i) { return i; }).filter(function (i) { return S[i] > 0 || add[i] > 0; }).sort(function (x, y) { return S[y] - S[x] || x - y; });
    if (!ids.length) return '<span class="empty">niente sabbia</span>';
    return ids.map(function (i) {
      var cls = i === who ? ' who' : tied.indexOf(i) >= 0 ? ' tied' : '', a = add[i] ? '<em>+' + add[i] + '</em>' : '';
      return '<span class="sd' + (i === me ? ' me' : '') + cls + '" style="--pc:' + pcol(g, i) + '" title="' + esc(g.players[i].nick) + '"><i>' + esc(g.players[i].nick.charAt(0).toUpperCase()) + '</i><b>' + S[i] + '</b>' + a + '</span>';
    }).join('');
  }
  function board(g, me) {
    var R = g.phase === 'show' ? g.res : null, build = g.phase === 'build', mine = build && me >= 0, n = g.players.length, left = E.BUCKETS - sum(draft);
    // le animazioni (spiagge che arrivano, castelli, onda) partono solo al primo disegno di ogni fase: i tocchi su + e − non le rifanno
    var ak = App.code + ':' + g.round + ':' + g.phase; if (ak !== animKey) { animKey = ak; animAt = Date.now(); }
    var anim = Date.now() - animAt < (g.phase === 'show' ? 4000 : 1200);
    return '<div class="board' + (anim ? ' anim' : '') + '">' + E.BEACHES.map(function (name, b) {
      var S, add, who = null, tied = [];
      if (R) { S = R.piles[b]; add = R.put.map(function (pu) { return pu[b]; }); who = R.who[b]; tied = R.tied[b]; }
      else { S = g.sand[b].slice(); add = []; for (var i = 0; i < n; i++) add.push(0); if (mine) add[me] = draft[b]; S = S.map(function (v, i) { return v + add[i]; }); }
      var wave = (R ? R.wave : g.wave) === b, val = R ? R.val[b] : g.val[b];
      var top = R && who != null ? '<span class="built">' + ART.castle(pcol(g, who)) + '<small>' + esc(g.players[who].nick) + '</small></span>' :
        R && tied.length ? '<span class="built none"><b>Pari!</b><small>nessuno</small></span>' : R ? '<span class="built none"><small>nessuno</small></span>' : '';
      var ctl = mine ? '<div class="ctl"><button class="pb" data-act="add" data-b="' + b + '"' + (left < 1 ? ' disabled' : '') + ' aria-label="Un secchiello in più su ' + name + '">' + IC('plus') + '</button>' +
        '<span class="mv"><b>' + draft[b] + '</b>' + IC('bucket') + '</span><button class="pb mn" data-act="sub" data-b="' + b + '"' + (draft[b] < 1 ? ' disabled' : '') + ' aria-label="Un secchiello in meno su ' + name + '">' + IC('minus') + '</button></div>' : '';
      return '<div class="bch' + (wave ? ' wave' : '') + (R && wave ? ' washing' : '') + '" style="--k:' + b + '"><div class="bh"><span class="val">' + IC('shell') + '<b>' + val + '</b></span><span class="bn">' + name + '</span>' +
        (wave ? '<span class="wv" title="L’onda arriva qui alla fine del round">' + IC('wave') + 'onda</span>' : '') + '</div>' + top +
        '<div class="pile">' + pile(g, b, me, S, R ? add : add.map(function () { return 0; }), who, tied) + '</div>' + ctl + '</div>';
    }).join('') + '</div>';
  }
  function mid(g, me) {
    if (g.phase === 'over') return '<div class="mid-h"><b>Fine della giornata al mare!</b></div>' + scoreTable(g) + '<button class="btn small" data-act="showover">Classifica</button>';
    var R = g.phase === 'show' ? g.res : null;
    var head = '<div class="mid-h"><span class="kicker">Round ' + g.round + ' di ' + g.opts.rounds + '</span><b>' + (R ? 'Si scopre la sabbia!' : 'Dividi i tuoi secchielli') + '</b></div>';
    if (!R) return head + '<div class="tm"><span class="tbar2"><i id="tbar"></i></span><span class="tmv" id="tmv"></span></div>' + board(g, me) + '<div class="waiting">' + waitTxt(g, me) + '</div>';
    var lost = sum(R.washed);
    return head + board(g, me) + '<p class="wave-n">' + IC('wave') + ' L’onda porta via ' + (lost ? E.buckets(lost) + ' di sabbia da ' : 'quel che resta su ') + '<b>' + E.BEACHES[R.wave] + '</b>.</p>';
  }
  function waitTxt(g, me) {
    var w = E.pending(g).filter(function (i) { return i !== me; });
    return w.length ? 'Devono ancora finire: ' + w.map(function (i) { return pname(g, i); }).join(', ') : me >= 0 && g.players[me].put == null ? 'Mancano solo i tuoi secchielli!' : 'Si scopre la sabbia…';
  }
  function mePanel(g, me) {
    if (me < 0) return '<div class="card"><p class="muted tc">Stai guardando la partita.</p></div>';
    var P = g.players[me], s = E.score(g, me);
    var head = '<div class="me-h"><span class="shl big">' + IC('shell') + '<b>' + P.pts + '</b></span><span class="muted">' + P.castles + (P.castles === 1 ? ' castello' : ' castelli') + ' · ' + E.buckets(s.sand) + ' di sabbia sulle spiagge</span></div>';
    if (g.phase !== 'build') {
      var R = g.res, txt = R && g.phase === 'show' ? (R.gain[me] ? 'Questo round: <b>+' + E.shells(R.gain[me]) + '</b>.' : 'Questo round niente castelli: la tua sabbia (fuori dall’onda) resta per il prossimo.') : '';
      return '<div class="card me">' + head + (txt ? '<p class="hint">' + txt + '</p>' : '') + '</div>';
    }
    var left = E.BUCKETS - sum(draft), done = P.put != null, same = done && P.put.join() === draft.join();
    var bk = ''; for (var i = 0; i < E.BUCKETS; i++) bk += '<span class="bk' + (i < left ? '' : ' used') + '">' + IC('bucket') + '</span>';
    return '<div class="card me' + (done ? '' : ' myturn') + '">' + head +
      '<div class="bks" aria-label="' + E.buckets(left) + ' da mettere">' + bk + '</div>' +
      '<p class="hint">' + (left ? 'Ancora <b>' + E.buckets(left) + '</b> da mettere sulle spiagge.' : 'Tutta la sabbia è sulle spiagge.') + '</p>' +
      '<div class="row" style="justify-content:center"><button class="chip" data-act="clear"' + (sum(draft) ? '' : ' disabled') + '>Riprendi tutto</button><button class="chip" data-act="even">2 per spiaggia</button></div>' +
      '<button class="btn block bidbtn" data-act="build"' + (same ? ' disabled' : '') + '>' + IC('castle') + (done ? (same ? ' Hai costruito' : ' Cambia: costruisco così') : left ? ' Costruisco (ne tengo ' + left + ')' : ' Costruisco') + '</button></div>';
  }
  function prompt(g, me) {
    var h = '', btn = '', help = 'goal', P = me >= 0 ? g.players[me] : null, isHost = App.doc.host === Net.uid;
    if (g.phase === 'over') { h = '<b>Fine della giornata.</b> ' + (g.winners.length > 1 ? 'Pari tra ' + g.winners.map(function (i) { return pname(g, i); }).join(' e ') : 'Vince ' + pname(g, g.winners[0])) + '.'; btn = '<button class="btn small" data-act="showover">Classifica</button>'; help = 'points'; }
    else if (g.phase === 'show') { h = 'Castelli costruiti, poi l’onda. Tra poco il prossimo round…'; help = 'beach'; if (isHost) btn = '<button class="btn small ghost" data-act="nextround">Avanti</button>'; }
    else if (P && P.put == null) { h = '<b>Dividi la tua sabbia!</b> Su ogni spiaggia vince chi ne ha di più, da solo.'; help = 'build'; if (P.bot) btn = '<button class="btn small" data-act="resume">Riprendo io</button>'; }
    else if (P) { h = 'Hai costruito. Aspetto gli altri…'; help = 'wave'; }
    else h = 'Si divide la sabbia…';
    return '<div class="pr-txt">' + h + '</div><span class="pr-b">' + btn + '<button class="iconbtn help" data-act="help" data-r="' + help + '" aria-label="Spiegazione">' + IC('help') + '</button></span>';
  }
  function clock() {
    var g = G(); if (!g || !el('tmv')) return;
    var live = g.phase === 'build', ms = live ? left(g) : 0, s = Math.ceil(ms / 1000), total = g.opts.time * 1000;
    var tv = el('tmv'), tb = el('tbar'), txt = live ? s + '″' : '';
    if (tv.textContent !== txt) tv.textContent = txt;
    if (tb) tb.style.width = live ? Math.max(0, Math.min(100, ms / total * 100)).toFixed(1) + '%' : '0%';
    var mid = el('gv-mid'); if (mid) mid.classList.toggle('low', live && s <= 5);
    var me = myIdx();
    if (live && me >= 0 && g.players[me].put == null && s <= 5 && s > 0) { var k = g.round + ':' + s; if (lastTick !== k) { lastTick = k; Sound.play('tick'); } }
  }
  function nudge(b, d) {
    var g = G(), me = myIdx(); if (!g || me < 0 || g.phase !== 'build') return;
    if (d > 0 && sum(draft) >= E.BUCKETS) { Sound.play('no'); return; }
    if (d < 0 && draft[b] < 1) return;
    draft[b] += d; Sound.play(d > 0 ? 'sand' : 'click'); render();
  }
  function setDraft(a) { draft = a.slice(); Sound.play('click'); render(); }
  function value() { return draft.slice(); }
  var Q = [], qBusy = false;
  function enqueue(fn) { Q.push(fn); if (!qBusy) nextQ(); }
  function nextQ() { var f = Q.shift(); if (!f) { qBusy = false; return; } qBusy = true; var done = false, go = function () { if (done) return; done = true; nextQ(); }; Promise.resolve().then(f).then(go, go); setTimeout(go, 4000); }
  function idle() { return !qBusy && !Q.length; }
  function fx(g, me) {
    if (App.lastFxN && g.fxN < App.lastFxN) App.lastFxN = 0;
    if (App.lastFxN == null || !App.seenFirstDoc) { App.lastFxN = g.fxN; if (g.phase === 'over' && !App.sheet) { App.sheet = { kind: 'over' }; renderSheet(); } return; }
    if (g.fxN <= App.lastFxN) return;
    var news = (g.fx || []).filter(function (e) { return e.n > App.lastFxN; }); App.lastFxN = g.fxN;
    news.forEach(function (e) { plan(g, me, e); });
  }
  function plan(g, me, e) {
    switch (e.k) {
      case 'round': enqueue(function () { Sound.play('round'); banner('Round ' + e.r, 'Le conchiglie cambiano: guarda dove arriva l’onda'); return sleep(200); }); break;
      case 'ready': if (e.p !== me) enqueue(function () { Sound.play('ready'); return sleep(30); }); break;
      case 'reveal': enqueue(function () {
        Sound.play('reveal');
        var mine = me >= 0 ? e.gain[me] : 0;
        setTimeout(function () { Sound.play(mine ? 'got' : 'built'); }, 450);
        setTimeout(function () { Sound.play('wave'); }, 1500);
        banner(mine ? '+' + E.shells(mine) : 'Si scopre la sabbia!', mine ? 'Castelli costruiti!' : '');
        return sleep(500);
      }); break;
      case 'over': enqueue(function () { App.sheet = { kind: 'over', fresh: true }; renderSheet(); var w = G().winners || []; Sound.play(w.indexOf(me) >= 0 ? 'win' : 'lose'); if (w.indexOf(me) >= 0) confetti(); return sleep(100); }); break;
    }
  }
  function banner(t, sub) { var b = document.createElement('div'); b.className = 'banner'; b.innerHTML = '<span>' + t + (sub ? '<small>' + sub + '</small>' : '') + '</span>'; document.body.appendChild(b); setTimeout(function () { b.remove(); }, 2000); }
  function confetti() {
    if (reduce) return;
    var c = document.createElement('div'); c.className = 'confetti'; var o = '', cols = ['#ff6b5a', '#3fc1c9', '#ffd84a', '#f0cf8a', '#ff9ec0'];
    for (var i = 0; i < 50; i++) o += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;background:' + cols[i % cols.length] + ';animation-delay:' + (Math.random() * 1.2).toFixed(2) + 's;animation-duration:' + (2.2 + Math.random() * 1.6).toFixed(2) + 's;--r:' + Math.round(Math.random() * 720 - 360) + 'deg"></i>';
    c.innerHTML = o; document.body.appendChild(c); setTimeout(function () { c.remove(); }, 4500);
  }
  return { render: render, unmount: unmount, fx: fx, idle: idle, banner: banner, clock: clock, nudge: nudge, setDraft: setDraft, value: value };
})();
