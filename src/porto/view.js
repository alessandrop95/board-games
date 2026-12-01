/* ===== Il Porto: schermata di gioco =====
   In alto i giocatori con punti e magazzino. Al centro il molo con le 3 navi e il banco con gli ordini dei mercanti.
   In basso il mio magazzino, il mercato e «Passo». */
var Game = (function () {
  var mountedFor = null, reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, mk = { give: null, get: null, open: false }, mkKey = null;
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
    if (mkKey !== g.turnN) { mkKey = g.turnN; mk = { give: null, get: null, open: false }; }
    setHTML('gv-info', '<b>Il Porto</b> <span class="muted">· ' + connInfo((g.phase === 'over' ? 'Porto chiuso' : 'Giro ' + g.round + (g.last ? ' (ultimo)' : '')) + ' · tavolo ' + esc(App.code)) + '</span>');
    setHTML('gv-pl', players(g, me));
    setHTML('gv-mid', mid(g, me));
    setHTML('gv-me', mePanel(g, me));
    setHTML('gv-prompt', prompt(g, me));
    var chat = el('gv-chat'); if (chat) { var ch = Chat.badgeHTML(); if (chat._h !== ch) { chat.innerHTML = ch; chat._h = ch; } }
  }
  function mini(c) { return '<span class="mini">' + c.map(function (n, k) { return '<span class="mg' + (n ? '' : ' none') + '">' + ART.good(k) + '<b>' + n + '</b></span>'; }).join('') + '</span>'; }
  function players(g, me) {
    var d = E.decider(g);
    return g.players.map(function (P, i) {
      var st = d === i ? '<small class="th">' + (g.phase === 'take' ? 'sceglie la nave' : 'consegna?') + '</small>' : '';
      return '<button class="pl' + (i === me ? ' mine' : '') + (d === i ? ' turn' : '') + '" style="--pc:' + pcol(g, i) + '" data-act="players" data-p="' + i + '">' +
        '<span class="pl-h"><span class="pl-av">' + esc(P.nick.charAt(0).toUpperCase()) + '</span><b class="pl-n">' + esc(P.nick) + '</b><span class="pts">' + IC('coin') + '<b>' + P.pts + '</b></span></span>' +
        mini(P.store) + st + '</button>';
    }).join('');
  }
  function orderCard(g, O, i, can, mine) {
    var tap = mine && can;
    return '<button class="ord' + (tap ? ' can' : '') + '"' + (tap ? ' data-act="order" data-i="' + i + '"' : ' disabled') + ' aria-label="Ordine da ' + E.ptsTxt(O.pts) + ': ' + E.goodsTxt(O.need) + '">' +
      '<span class="ord-p">' + IC('coin') + '<b>' + O.pts + '</b></span><span class="ord-g">' + ART.goods(O.need, 'sm') + '</span></button>';
  }
  function mid(g, me) {
    if (g.phase === 'over') return '<div class="mid-h"><b>Il porto chiude!</b></div>' + scoreTable(g) + '<button class="btn small" data-act="showover">Classifica</button>';
    var myTake = g.phase === 'take' && g.turn === me, myDel = g.phase === 'deliver' && g.turn === me, P = me >= 0 ? g.players[me] : null;
    var docks = '<div class="docks">' + g.docks.map(function (S, i) {
      var n = E.sum(S.cargo);
      return '<button class="dock' + (myTake ? ' can' : '') + '"' + (myTake ? ' data-act="ship" data-i="' + i + '"' : ' disabled') + ' aria-label="Nave con ' + E.goodsTxt(S.cargo) + '">' +
        '<span class="cargo">' + ART.goods(S.cargo, 'sm') + '</span>' + ART.ship(n) + '<span class="dn">' + n + (n === 1 ? ' merce' : ' merci') + '</span></button>';
    }).join('') + '</div>';
    var orders = '<div class="orders">' + g.row.map(function (O, i) { return orderCard(g, O, i, P ? E.canPay(P.store, O.need) : false, myDel); }).join('') + '</div>';
    return '<div class="mid-h"><span class="kicker">' + IC('anchor') + ' Il molo</span></div>' + docks +
      '<div class="mid-h"><span class="kicker">' + IC('scroll') + ' Ordini dei mercanti · ne restano ' + (g.deck.length + g.row.length) + '</span></div>' + orders;
  }
  function market(g, me) {
    var P = g.players[me];
    if (!mk.open) return '<button class="chip" data-act="mkopen">' + IC('swap') + ' Mercato: 2 merci uguali per 1 a scelta</button>';
    var give = E.GOODS.map(function (x, k) { return '<button class="mkb' + (mk.give === k ? ' on' : '') + '" data-act="mkgive" data-k="' + k + '"' + (P.store[k] < 2 ? ' disabled' : '') + '>' + ART.good(k) + '<small>2×</small></button>'; }).join('');
    var get = E.GOODS.map(function (x, k) { return '<button class="mkb' + (mk.get === k ? ' on' : '') + '" data-act="mkget" data-k="' + k + '"' + (mk.give === k ? ' disabled' : '') + '>' + ART.good(k) + '<small>1×</small></button>'; }).join('');
    var ok = mk.give != null && mk.get != null && mk.give !== mk.get;
    return '<div class="mk"><div class="mk-r"><span>Dai</span>' + give + '</div><div class="mk-r"><span>Prendi</span>' + get + '</div>' +
      '<div class="row" style="justify-content:center"><button class="btn small ghost" data-act="mkclose">Annulla</button><button class="btn small" data-act="mkgo"' + (ok ? '' : ' disabled') + '>' + IC('swap') + ' Scambia</button></div></div>';
  }
  function mePanel(g, me) {
    if (me < 0) return '<div class="card"><p class="muted tc">Stai guardando la partita.</p></div>';
    var P = g.players[me], n = E.sum(P.store), mine = E.decider(g) === me;
    var store = '<div class="store">' + E.GOODS.map(function (x, k) { return '<span class="sg' + (P.store[k] ? '' : ' none') + '">' + ART.good(k) + '<b>' + P.store[k] + '</b><small>' + x[1] + '</small></span>'; }).join('') + '</div>';
    var head = '<div class="me-h"><span class="pts big">' + IC('coin') + '<b>' + P.pts + '</b></span><span class="muted">' + IC('store') + ' Magazzino ' + n + '/' + E.CAP + ' · ' + P.done.length + (P.done.length === 1 ? ' ordine' : ' ordini') + '</span></div>';
    var act = '';
    if (mine && g.phase === 'take') act = '<p class="hint">Tocca una <b>nave</b> per scaricarla' + (n >= E.CAP - 1 ? ' (attento: il magazzino è quasi pieno)' : '') + '.</p>' + market(g, me);
    if (mine && g.phase === 'deliver') act = '<p class="hint">Tocca un <b>ordine</b> illuminato per consegnarlo, oppure passa.</p><button class="btn block ghost" data-act="pass">Passo, niente consegna</button>';
    return '<div class="card me' + (mine ? ' myturn' : '') + '">' + head + store + act + '</div>';
  }
  function prompt(g, me) {
    var h = '', btn = '', help = 'goal', d = E.decider(g), P = me >= 0 ? g.players[me] : null;
    if (g.phase === 'over') { h = '<b>Il porto chiude.</b> ' + (g.winners.length > 1 ? 'Pari tra ' + g.winners.map(function (i) { return pname(g, i); }).join(' e ') : 'Vince ' + pname(g, g.winners[0])) + '.'; btn = '<button class="btn small" data-act="showover">Classifica</button>'; help = 'end'; }
    else if (d === me) { h = g.phase === 'take' ? '<b>Tocca a te!</b> Scegli una nave o vai al mercato.' : '<b>Consegni un ordine?</b>'; help = g.phase === 'take' ? 'turn' : 'orders'; if (P && P.bot) btn = '<button class="btn small" data-act="resume">Riprendo io</button>'; }
    else h = 'Tocca a ' + pname(g, d) + (g.phase === 'take' ? ': sceglie una nave.' : ': consegna un ordine?');
    return '<div class="pr-txt">' + h + '</div><span class="pr-b">' + btn + '<button class="iconbtn help" data-act="help" data-r="' + help + '" aria-label="Spiegazione">' + IC('help') + '</button></span>';
  }
  function clock() {}
  function market$(a, k) {
    if (a === 'mkopen') mk.open = true; else if (a === 'mkclose') mk = { give: null, get: null, open: false };
    else if (a === 'mkgive') { mk.give = k; if (mk.get === k) mk.get = null; } else if (a === 'mkget') mk.get = k;
    Sound.play('click'); render();
  }
  function trade() { return mk.give != null && mk.get != null ? { a: 'trade', give: mk.give, get: mk.get } : null; }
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
      case 'ship': enqueue(function () { Sound.play('ship'); if (e.lost) setTimeout(function () { Sound.play('splash'); }, 350); return sleep(250); }); break;
      case 'trade': enqueue(function () { Sound.play('coins'); return sleep(150); }); break;
      case 'order': enqueue(function () { Sound.play(e.p === me ? 'got' : 'coins'); banner(e.p === me ? '+' + E.ptsTxt(e.pts) : 'Ordine consegnato', esc(G().players[e.p].nick)); return sleep(500); }); break;
      case 'over': enqueue(function () { App.sheet = { kind: 'over', fresh: true }; renderSheet(); var w = G().winners || []; Sound.play(w.indexOf(me) >= 0 ? 'win' : 'lose'); if (w.indexOf(me) >= 0) confetti(); return sleep(100); }); break;
    }
  }
  function banner(t, sub) { var b = document.createElement('div'); b.className = 'banner'; b.innerHTML = '<span>' + t + (sub ? '<small>' + sub + '</small>' : '') + '</span>'; document.body.appendChild(b); setTimeout(function () { b.remove(); }, 2000); }
  function confetti() {
    if (reduce) return;
    var c = document.createElement('div'); c.className = 'confetti'; var o = '', cols = ['#7fc4e8', '#f4f1ea', '#e8742e', '#9b5fe0', '#ffd36b'];
    for (var i = 0; i < 50; i++) o += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;background:' + cols[i % cols.length] + ';animation-delay:' + (Math.random() * 1.2).toFixed(2) + 's;animation-duration:' + (2.2 + Math.random() * 1.6).toFixed(2) + 's;--r:' + Math.round(Math.random() * 720 - 360) + 'deg"></i>';
    c.innerHTML = o; document.body.appendChild(c); setTimeout(function () { c.remove(); }, 4500);
  }
  return { render: render, unmount: unmount, fx: fx, idle: idle, banner: banner, clock: clock, market: market$, trade: trade };
})();
