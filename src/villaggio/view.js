/* ===== Villaggio: schermata di gioco =====
   In alto i giocatori (punti, risorse, abitanti ancora a casa). Al centro i posti del villaggio con chi li occupa e
   la fila degli edifici da costruire. In basso le mie risorse e la conferma: al mercato si sceglie la risorsa, al
   cantiere l'edificio. */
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
    setHTML('gv-info', '<b>Villaggio</b> <span class="muted">· ' + connInfo((g.phase === 'over' ? 'Villaggio finito' : 'Round ' + g.round + ' di ' + g.opts.rounds) + ' · tavolo ' + esc(App.code)) + '</span>');
    setHTML('gv-pl', players(g, me));
    setHTML('gv-mid', mid(g, me));
    setHTML('gv-me', mePanel(g, me));
    setHTML('gv-prompt', prompt(g, me));
    var chat = el('gv-chat'); if (chat) { var ch = Chat.badgeHTML(); if (chat._h !== ch) { chat.innerHTML = ch; chat._h = ch; } }
  }
  function mini(r) { return '<span class="mini">' + r.map(function (n, k) { return '<span class="mg' + (n ? '' : ' none') + '">' + ART.res(k) + '<b>' + n + '</b></span>'; }).join('') + '</span>'; }
  function players(g, me) {
    var d = E.decider(g);
    return g.players.map(function (P, i) {
      var w = ''; for (var k = 0; k < E.WORKERS; k++) w += ART.worker(k < P.left ? pcol(g, i) : 'rgba(255,255,255,.18)', 'xs');
      return '<button class="pl' + (i === me ? ' mine' : '') + (d === i ? ' turn' : '') + (g.first === i && g.phase === 'play' ? ' first' : '') + '" style="--pc:' + pcol(g, i) + '" data-act="players" data-p="' + i + '">' +
        '<span class="pl-h"><span class="pl-av">' + esc(P.nick.charAt(0).toUpperCase()) + '</span><b class="pl-n">' + esc(P.nick) + '</b><span class="pts">' + IC('star') + '<b>' + P.pts + '</b></span></span>' +
        mini(P.res) + '<span class="wks">' + w + '</span></button>';
    }).join('');
  }
  function effect(S) {
    if (S.g) return ART.cost(S.g, 'sm');
    return { mercato: '1 a scelta', cantiere: 'costruisci', municipio: '+1 ' + IC('star') + ' e primo' }[S.k];
  }
  function spots(g, me) {
    var mine = E.decider(g) === me && me >= 0, L = mine ? E.legal(g, me) : [];
    return '<div class="spots">' + g.spots.map(function (S, i) {
      var can = L.indexOf(i) >= 0, on = sel && sel.l === i;
      return '<button class="sp k-' + S.k + (S.o >= 0 ? ' taken' : '') + (can ? ' can' : '') + (on ? ' on' : '') + (g.last === i ? ' last' : '') + '"' + (can ? ' data-act="spot" data-i="' + i + '"' : ' disabled') + '>' +
        '<span class="sp-i">' + IC(S.k) + '</span><span class="sp-t"><b>' + S.n + '</b><small>' + effect(S) + '</small></span>' +
        '<span class="sp-o">' + (S.o >= 0 ? ART.worker(pcol(g, S.o)) : '') + '</span></button>';
    }).join('') + '</div>';
  }
  function bcard(g, id, me, pickable) {
    var b = E.B[id], P = me >= 0 ? g.players[me] : null, can = pickable && P && E.canPay(P.res, b.c), on = sel && sel.b === id;
    return '<button class="bc' + (b.inc >= 0 ? ' shop' : '') + (can ? ' can' : '') + (on ? ' on' : '') + '"' + (can ? ' data-act="bld" data-id="' + id + '"' : ' disabled') + '>' +
      '<span class="bc-h">' + IC(b.inc >= 0 ? 'shop' : 'house') + '<b>' + b.n + '</b></span><span class="bc-p">' + IC('star') + b.p + (b.inc >= 0 ? '<small>+1 ' + ART.res(b.inc) + '/round</small>' : '') + '</span>' +
      '<span class="bc-c">' + ART.cost(b.c, 'sm') + '</span></button>';
  }
  function mid(g, me) {
    if (g.phase === 'over') return '<div class="mid-h"><b>Il villaggio è finito!</b></div>' + scoreTable(g) + '<button class="btn small" data-act="showover">Classifica</button>';
    var pick = sel && g.spots[sel.l] && g.spots[sel.l].k === 'cantiere';
    return '<div class="mid-h"><span class="kicker">Il villaggio · round ' + g.round + ' di ' + g.opts.rounds + '</span></div>' + spots(g, me) +
      '<div class="mid-h"><span class="kicker">Edifici da costruire · ne restano ' + (g.deck.length + g.row.length) + '</span></div><div class="brow' + (pick ? ' picking' : '') + '">' + g.row.map(function (id) { return bcard(g, id, me, pick); }).join('') + '</div>';
  }
  function mePanel(g, me) {
    if (me < 0) return '<div class="card"><p class="muted tc">Stai guardando la partita.</p></div>';
    var P = g.players[me], mine = E.decider(g) === me && g.phase === 'play';
    var res = '<div class="store">' + E.RES.map(function (x, k) { return '<span class="sg">' + ART.res(k) + '<b>' + P.res[k] + '</b><small>' + x[1] + '</small></span>'; }).join('') + '</div>';
    var built = P.built.length ? '<div class="mybld">' + P.built.map(function (id) { var b = E.B[id]; return '<span class="mb' + (b.inc >= 0 ? ' shop' : '') + '">' + IC(b.inc >= 0 ? 'shop' : 'house') + b.n + (b.inc >= 0 ? ' ' + ART.res(b.inc, 'xs') : ' ' + b.p) + '</span>'; }).join('') + '</div>' : '';
    var head = '<div class="me-h"><span class="pts big">' + IC('star') + '<b>' + P.pts + '</b></span><span class="muted">' + P.left + (P.left === 1 ? ' abitante' : ' abitanti') + ' a casa · ' + P.built.length + (P.built.length === 1 ? ' edificio' : ' edifici') + '</span></div>';
    var act = '';
    if (mine) {
      var S = sel ? g.spots[sel.l] : null, ok = false, txt = 'Tocca un posto libero';
      if (S && S.k === 'mercato') {
        act += '<div class="mkr">' + E.RES.map(function (x, k) { return '<button class="mkb' + (sel.r === k ? ' on' : '') + '" data-act="res" data-k="' + k + '">' + ART.res(k) + '<small>' + x[1] + '</small></button>'; }).join('') + '</div>';
        ok = sel.r != null; txt = ok ? 'Mercato: prendo 1 ' + E.RES[sel.r][0] : 'Scegli la risorsa';
      } else if (S && S.k === 'cantiere') { ok = sel.b != null; txt = ok ? 'Costruisco ' + E.B[sel.b].n : 'Tocca un edificio illuminato'; }
      else if (S) { ok = true; txt = S.k === 'municipio' ? 'Vado al Municipio' : 'Vado al ' + S.n; }
      act += '<button class="btn block bigbtn" data-act="go"' + (ok ? '' : ' disabled') + '>' + ART.worker(pcol(g, me), 'btn') + ' ' + txt + '</button>';
    }
    return '<div class="card me' + (mine ? ' myturn' : '') + '">' + head + res + act + built + '</div>';
  }
  function prompt(g, me) {
    var h = '', btn = '', help = 'goal', d = E.decider(g), P = me >= 0 ? g.players[me] : null;
    if (g.phase === 'over') { h = '<b>Il villaggio è finito.</b> ' + (g.winners.length > 1 ? 'Pari tra ' + g.winners.map(function (i) { return pname(g, i); }).join(' e ') : 'Vince ' + pname(g, g.winners[0])) + '.'; btn = '<button class="btn small" data-act="showover">Classifica</button>'; help = 'end'; }
    else if (d === me) { h = '<b>Tocca a te!</b> Manda un abitante in un posto libero.'; help = 'spots'; if (P && P.bot) btn = '<button class="btn small" data-act="resume">Riprendo io</button>'; }
    else { h = 'Tocca a ' + pname(g, d) + '.'; help = 'turn'; }
    return '<div class="pr-txt">' + h + '</div><span class="pr-b">' + btn + '<button class="iconbtn help" data-act="help" data-r="' + help + '" aria-label="Spiegazione">' + IC('help') + '</button></span>';
  }
  function clock() {}
  function choose(k, v) {
    if (k === 'spot') sel = sel && sel.l === v ? null : { l: v, r: null, b: null };
    else if (sel && k === 'res') sel.r = v; else if (sel && k === 'bld') sel.b = v;
    Sound.play('click'); render();
  }
  function move() {
    if (!sel) return null;
    var g = G(), S = g.spots[sel.l], m = { a: 'place', l: sel.l };
    if (S.k === 'mercato') { if (sel.r == null) return null; m.r = sel.r; }
    if (S.k === 'cantiere') { if (sel.b == null) return null; m.b = sel.b; }
    return m;
  }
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
      case 'round': enqueue(function () { Sound.play('round'); if (e.r > 1) banner('Round ' + e.r, 'Gli abitanti tornano a casa'); return sleep(200); }); break;
      case 'place': enqueue(function () { Sound.play(e.s === 'bosco' ? 'wood' : e.s === 'cava' ? 'stone' : 'place'); return sleep(120); }); break;
      case 'build': enqueue(function () { Sound.play(e.p === me ? 'got' : 'build'); banner(e.p === me ? 'Costruito!' : esc(G().players[e.p].nick) + ' costruisce', E.B[e.b].n + ' · ' + E.ptsTxt(E.B[e.b].p)); return sleep(500); }); break;
      case 'over': enqueue(function () { App.sheet = { kind: 'over', fresh: true }; renderSheet(); var w = G().winners || []; Sound.play(w.indexOf(me) >= 0 ? 'win' : 'lose'); if (w.indexOf(me) >= 0) confetti(); return sleep(100); }); break;
    }
  }
  function banner(t, sub) { var b = document.createElement('div'); b.className = 'banner'; b.innerHTML = '<span>' + t + (sub ? '<small>' + sub + '</small>' : '') + '</span>'; document.body.appendChild(b); setTimeout(function () { b.remove(); }, 2000); }
  function confetti() {
    if (reduce) return;
    var c = document.createElement('div'); c.className = 'confetti'; var o = '', cols = ['#b5773e', '#a6aeb8', '#f0c040', '#7bc043', '#e2524a'];
    for (var i = 0; i < 50; i++) o += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;background:' + cols[i % cols.length] + ';animation-delay:' + (Math.random() * 1.2).toFixed(2) + 's;animation-duration:' + (2.2 + Math.random() * 1.6).toFixed(2) + 's;--r:' + Math.round(Math.random() * 720 - 360) + 'deg"></i>';
    c.innerHTML = o; document.body.appendChild(c); setTimeout(function () { c.remove(); }, 4500);
  }
  return { render: render, unmount: unmount, fx: fx, idle: idle, banner: banner, clock: clock, choose: choose, move: move };
})();
