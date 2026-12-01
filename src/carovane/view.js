/* ===== Carovane: schermata di gioco =====
   In alto i giocatori con punti e scommesse. Al centro la pista (una corsia per cammello, l'oasi a destra) e le
   tessere delle scommesse. In basso la mia mano: si tocca una carta o una tessera e si conferma. */
var Game = (function () {
  var mountedFor = null, reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, sel = null, selKey = null;
  function el(id) { return document.getElementById(id); }
  function setHTML(id, h) { var e = el(id); if (e && e._h !== h) { e.innerHTML = h; e._h = h; return true; } return false; }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, reduce ? 0 : ms); }); }
  function mount() {
    $('#app').innerHTML = '<div class="gv" id="gv"><div class="felt" aria-hidden="true"></div>' +
      '<header class="gv-top"><button class="iconbtn brandbtn" data-act="menu" aria-label="Menu">☰</button><span class="gv-info" id="gv-info"></span>' + Sound.buttonHTML() + '<span id="gv-chat">' + Chat.badgeHTML() + '</span><button class="iconbtn" data-act="rules" aria-label="Regole">' + IC('help') + '<span class="hide-s"> Regole</span></button></header>' +
      '<div class="gv-pl" id="gv-pl"></div>' + Chat.dockHTML() +
      '<div class="gv-mid" id="gv-mid"></div><div class="gv-me" id="gv-me"></div>' +
      '<div class="gv-prompt" id="gv-prompt" aria-live="polite"></div></div>';
    mountedFor = App.code;
  }
  function unmount() { mountedFor = null; }
  function render() {
    if (mountedFor !== App.code || !el('gv')) mount();
    var g = G(), me = myIdx();
    if (selKey !== g.turnN) { selKey = g.turnN; sel = null; }
    setHTML('gv-info', '<b>Carovane</b> <span class="muted">· ' + connInfo((g.phase === 'over' ? 'Corse finite' : 'Corsa ' + g.race + ' di ' + g.opts.races) + ' · tavolo ' + esc(App.code)) + '</span>');
    setHTML('gv-pl', players(g, me));
    setHTML('gv-mid', mid(g, me));
    setHTML('gv-me', mePanel(g, me));
    setHTML('gv-prompt', prompt(g, me));
    var chat = el('gv-chat'); if (chat) { var ch = Chat.badgeHTML(); if (chat._h !== ch) { chat.innerHTML = ch; chat._h = ch; } }
  }
  function tile(c, v, cls) { return '<span class="tile' + (cls ? ' ' + cls : '') + '" style="--cc:' + ART.COL[c][0] + ';--cs:' + ART.COL[c][1] + '">' + v + '</span>'; }
  function players(g, me) {
    var d = E.decider(g), R = g.phase === 'show' ? g.res : null;
    return g.players.map(function (P, i) {
      var bets = (R ? R.bets[i] : P.bets).map(function (b) { return tile(b.c, b.v, 'sm'); }).join('') || '<small class="muted">nessuna scommessa</small>';
      var st = R ? '<small class="' + (R.gain[i] > 0 ? 'ok' : '') + '">' + (R.gain[i] > 0 ? '+' : '') + R.gain[i] + '</small>' : d === i ? '<small class="th">' + (i === me ? 'tocca a te' : 'sta giocando') + '</small>' : '';
      return '<button class="pl' + (i === me ? ' mine' : '') + (d === i ? ' turn' : '') + '" style="--pc:' + pcol(g, i) + '" data-act="players" data-p="' + i + '">' +
        '<span class="pl-h"><span class="pl-av">' + esc(P.nick.charAt(0).toUpperCase()) + '</span><b class="pl-n">' + esc(P.nick) + '</b><span class="pts">' + IC('coin') + '<b>' + P.pts + '</b></span></span>' +
        '<span class="pl-x bets">' + bets + '</span>' + st + '</button>';
    }).join('');
  }
  function track(g) {
    var lm = g.lastMove, rank = E.ranking(g), place = []; rank.forEach(function (c, k) { place[c] = k + 1; });
    var h = '<div class="track">';
    for (var c = 0; c < E.NC; c++) {
      var x = g.pos[c] / E.GOAL * 100, moved = lm && lm.c === c;
      h += '<div class="lane" style="--cc:' + ART.COL[c][0] + '"><span class="lp">' + place[c] + 'º</span><div class="road">' +
        '<span class="cm' + (moved ? ' moved' : '') + '" style="left:calc(' + x.toFixed(2) + '% - ' + (x / 100 * 30).toFixed(1) + 'px)">' + ART.camel(c) + '<b>' + g.pos[c] + '</b></span></div></div>';
    }
    return h + '<span class="oasis" aria-hidden="true">' + IC('palm') + '</span></div>';
  }
  function betBoard(g, me) {
    var mine = E.decider(g) === me && me >= 0;
    return '<div class="betb">' + [0, 1, 2, 3, 4].map(function (c) {
      var st = g.bets[c], top = st[0], can = mine && st.length;
      return '<button class="bt' + (can ? ' can' : '') + (sel && sel.k === 'bet' && sel.c === c ? ' on' : '') + '"' + (can ? ' data-act="selbet" data-c="' + c + '"' : ' disabled') + ' aria-label="Scommessa sul ' + E.CAMELS[c] + (top ? ' da ' + top : ': finite') + '">' +
        ART.camel(c, 'sm') + (top ? tile(c, top) : '<span class="tile none">—</span>') + '<small>' + (st.length > 1 ? 'poi ' + st.slice(1).join(' ') : st.length ? 'ultima' : 'finite') + '</small></button>';
    }).join('') + '</div>';
  }
  function results(g, me) {
    var R = g.res;
    return '<div class="res"><div class="podium-c">' + R.rank.slice(0, 2).map(function (c, k) { return '<span class="pc' + (k ? '' : ' first') + '">' + ART.camel(c) + '<b>' + (k ? '2º' : '1º') + ' ' + E.CAMELS[c] + '</b></span>'; }).join('') + '</div>' +
      '<p class="hint">Le scommesse sul primo valgono il loro numero, sul secondo +1, sulle altre −1.</p></div>';
  }
  function mid(g, me) {
    if (g.phase === 'over') return '<div class="mid-h"><b>Fine delle corse!</b></div>' + scoreTable(g) + '<button class="btn small" data-act="showover">Classifica</button>';
    var head = '<div class="mid-h"><span class="kicker">Corsa ' + g.race + ' di ' + g.opts.races + ' · oasi a ' + E.GOAL + ' caselle</span>' + (g.phase === 'show' ? '<b>' + IC('palm') + ' Il ' + E.CAMELS[g.res.rank[0]] + ' arriva all’oasi!</b>' : '') + '</div>';
    return head + track(g) + (g.phase === 'show' ? results(g, me) : '<div class="mid-h"><span class="kicker">' + IC('ticket') + ' Scommesse</span></div>' + betBoard(g, me));
  }
  function mePanel(g, me) {
    if (me < 0) return '<div class="card"><p class="muted tc">Stai guardando la corsa.</p></div>';
    var P = g.players[me], mine = E.decider(g) === me;
    var head = '<div class="me-h"><span class="pts big">' + IC('coin') + '<b>' + P.pts + '</b></span><span class="muted">Le tue carte (le vedi solo tu)</span></div>';
    var hand = '<div class="hand">' + P.hand.map(function (id) {
      var on = sel && sel.k === 'card' && sel.id === id;
      return '<button class="hc' + (on ? ' on' : '') + '"' + (mine && g.phase === 'play' ? ' data-act="selcard" data-id="' + id + '"' : ' disabled') + '>' + ART.card(id) + '</button>';
    }).join('') + '</div>';
    var btn = '';
    if (mine && g.phase === 'play') {
      var txt = !sel ? 'Scegli una carta o una tessera' : sel.k === 'card' ? (function () { var C = E.DECK[sel.id]; return C.s < 0 ? 'Tempesta: il ' + E.CAMELS[C.c] + ' indietro di 1' : 'Spingi il ' + E.CAMELS[C.c] + ' di ' + C.s; })() : 'Scommetti sul ' + E.CAMELS[sel.c] + ' (' + g.bets[sel.c][0] + ')';
      btn = '<button class="btn block bigbtn" data-act="confirm"' + (sel ? '' : ' disabled') + '>' + txt + '</button>';
    }
    return '<div class="card me' + (mine && g.phase === 'play' ? ' myturn' : '') + '">' + head + hand + btn + '</div>';
  }
  function prompt(g, me) {
    var h = '', btn = '', help = 'goal', d = E.decider(g), P = me >= 0 ? g.players[me] : null, isHost = App.doc.host === Net.uid;
    if (g.phase === 'over') { h = '<b>Corse finite.</b> ' + (g.winners.length > 1 ? 'Pari tra ' + g.winners.map(function (i) { return pname(g, i); }).join(' e ') : 'Vince ' + pname(g, g.winners[0])) + '.'; btn = '<button class="btn small" data-act="showover">Classifica</button>'; help = 'bets'; }
    else if (g.phase === 'show') { h = g.race >= g.opts.races ? 'Ultima corsa finita: tra poco la classifica…' : 'Tra poco la prossima corsa…'; help = 'bets'; if (isHost) btn = '<button class="btn small ghost" data-act="nextround">Avanti</button>'; }
    else if (d === me) { h = '<b>Tocca a te!</b> Gioca una carta o scommetti.'; help = 'turn'; if (P && P.bot) btn = '<button class="btn small" data-act="resume">Riprendo io</button>'; }
    else { h = 'Tocca a ' + pname(g, d) + '.'; help = 'race'; }
    return '<div class="pr-txt">' + h + '</div><span class="pr-b">' + btn + '<button class="iconbtn help" data-act="help" data-r="' + help + '" aria-label="Spiegazione">' + IC('help') + '</button></span>';
  }
  function clock() {}
  function select(s) { sel = sel && s && sel.k === s.k && sel.id === s.id && sel.c === s.c ? null : s; Sound.play('click'); render(); }
  function chosen() { return sel; }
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
    if (E.decider(g) === me && me >= 0) Sound.play('turn');
  }
  function plan(g, me, e) {
    switch (e.k) {
      case 'race': enqueue(function () { Sound.play('race'); banner('Corsa ' + e.r, 'Si parte!'); return sleep(300); }); break;
      case 'move': enqueue(function () { Sound.play(e.s < 0 ? 'storm' : 'step'); return sleep(120); }); break;
      case 'bet': enqueue(function () { Sound.play('bet'); return sleep(80); }); break;
      case 'finish': enqueue(function () { var mine = me >= 0 ? e.gain[me] : 0; Sound.play(mine > 0 ? 'got' : 'arrive'); banner(E.CAMELS[e.c] + ' all’oasi!', me >= 0 ? 'Le tue scommesse: ' + (mine > 0 ? '+' : '') + mine : ''); return sleep(600); }); break;
      case 'over': enqueue(function () { App.sheet = { kind: 'over', fresh: true }; renderSheet(); var w = G().winners || []; Sound.play(w.indexOf(me) >= 0 ? 'win' : 'lose'); if (w.indexOf(me) >= 0) confetti(); return sleep(100); }); break;
    }
  }
  function banner(t, sub) { var b = document.createElement('div'); b.className = 'banner'; b.innerHTML = '<span>' + t + (sub ? '<small>' + sub + '</small>' : '') + '</span>'; document.body.appendChild(b); setTimeout(function () { b.remove(); }, 2000); }
  function confetti() {
    if (reduce) return;
    var c = document.createElement('div'); c.className = 'confetti'; var o = '', cols = ART.COL.map(function (x) { return x[0]; });
    for (var i = 0; i < 50; i++) o += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;background:' + cols[i % cols.length] + ';animation-delay:' + (Math.random() * 1.2).toFixed(2) + 's;animation-duration:' + (2.2 + Math.random() * 1.6).toFixed(2) + 's;--r:' + Math.round(Math.random() * 720 - 360) + 'deg"></i>';
    c.innerHTML = o; document.body.appendChild(c); setTimeout(function () { c.remove(); }, 4500);
  }
  return { render: render, unmount: unmount, fx: fx, idle: idle, banner: banner, clock: clock, select: select, chosen: chosen };
})();
