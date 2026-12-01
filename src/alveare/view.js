/* ===== Alveare: schermata di gioco =====
   In alto i giocatori; al centro l'alveare (si tocca una cella libera per sceglierla, poi «Posa l'ape» o un secondo
   tocco sulla stessa cella); in basso i miei punti e il pulsante per posare. */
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
    var left = E.free(g).length;
    setHTML('gv-info', '<b>Alveare</b> <span class="muted">· ' + connInfo((g.phase === 'over' ? 'Alveare pieno' : left + (left === 1 ? ' cella libera' : ' celle libere')) + ' · tavolo ' + esc(App.code)) + '</span>');
    setHTML('gv-pl', players(g, me));
    setHTML('gv-mid', mid(g, me));
    setHTML('gv-me', mePanel(g, me));
    setHTML('gv-prompt', prompt(g, me));
    var chat = el('gv-chat'); if (chat) { var ch = Chat.badgeHTML(); if (chat._h !== ch) { chat.innerHTML = ch; chat._h = ch; } }
  }
  function players(g, me) {
    var d = E.decider(g);
    return g.players.map(function (P, i) {
      return '<button class="pl' + (i === me ? ' mine' : '') + (d === i ? ' turn' : '') + '" style="--pc:' + pcol(g, i) + '" data-act="players" data-p="' + i + '">' +
        '<span class="pl-h"><span class="pl-av">' + esc(P.nick.charAt(0).toUpperCase()) + '</span><b class="pl-n">' + esc(P.nick) + '</b><span class="pts">' + IC('honey') + '<b>' + P.pts + '</b></span></span>' +
        '<span class="pl-x">' + IC('flower') + ' ' + P.flowers + ' · ' + IC('bee') + ' ' + P.bees + '</span>' + (d === i ? '<small class="th">posa…</small>' : '') + '</button>';
    }).join('');
  }
  function mid(g, me) {
    var mine = E.decider(g) === me && me >= 0;
    var hive = ART.board(g, { sel: sel, last: g.last, can: mine, col: function (p) { return pcol(g, p); } });
    if (g.phase === 'over') return '<div class="mid-h"><b>L’alveare è pieno!</b></div><div class="hive-w">' + hive + '</div>' + scoreTable(g) + '<button class="btn small" data-act="showover">Classifica</button>';
    return '<div class="hive-w' + (mine ? ' mine' : '') + '">' + hive + '</div>';
  }
  // cosa succederebbe posando nella cella scelta: fiori che si chiuderebbero
  function preview(g, me, i) {
    var c = g.cells[i]; c.o = me; var out = [];
    E.neighbors(g, i).forEach(function (j) { var F = g.cells[j]; if (F.f && !F.won && E.closed(g, j)) out.push(E.award(g, j)); });
    c.o = -1; return out;
  }
  function mePanel(g, me) {
    if (me < 0) return '<div class="card"><p class="muted tc">Stai guardando la partita.</p></div>';
    var P = g.players[me], mine = E.decider(g) === me;
    var head = '<div class="me-h"><span class="pts big">' + IC('honey') + '<b>' + P.pts + '</b></span><span class="muted">' + P.flowers + (P.flowers === 1 ? ' fiore' : ' fiori') + ' · favo più grande: ' + E.largest(g, me) + '</span></div>';
    if (!mine || g.phase !== 'play') return '<div class="card me">' + head + '</div>';
    var txt = 'Tocca una <b>cella libera</b> dell’alveare.';
    if (sel != null) {
      var pv = preview(g, me, sel);
      txt = pv.length ? 'Qui chiudi ' + (pv.length === 1 ? 'un fiore' : pv.length + ' fiori') + ': ' + pv.map(function (A) { return A.gain[me] ? '<b>+' + A.gain[me] + '</b> per te' : A.at.length ? 'va a ' + A.at.map(function (q) { return pname(g, q); }).join(' e ') : 'nessuno'; }).join(', ') + '.' : 'Cella scelta: tocca <b>Posa l’ape</b> o di nuovo la cella.';
    }
    return '<div class="card me myturn">' + head + '<p class="hint">' + txt + '</p><button class="btn block bigbtn" data-act="place"' + (sel == null ? ' disabled' : '') + '>' + IC('bee') + ' Posa l’ape</button></div>';
  }
  function prompt(g, me) {
    var h = '', btn = '', help = 'goal', d = E.decider(g), P = me >= 0 ? g.players[me] : null;
    if (g.phase === 'over') { h = '<b>Alveare pieno.</b> ' + (g.winners.length > 1 ? 'Pari tra ' + g.winners.map(function (i) { return pname(g, i); }).join(' e ') : 'Vince ' + pname(g, g.winners[0])) + '.'; btn = '<button class="btn small" data-act="showover">Classifica</button>'; help = 'end'; }
    else if (d === me) { h = '<b>Tocca a te!</b> Posa un’ape su una cella libera.'; help = 'turn'; if (P && P.bot) btn = '<button class="btn small" data-act="resume">Riprendo io</button>'; }
    else { h = 'Tocca a ' + pname(g, d) + '.'; help = 'flower'; }
    return '<div class="pr-txt">' + h + '</div><span class="pr-b">' + btn + '<button class="iconbtn help" data-act="help" data-r="' + help + '" aria-label="Spiegazione">' + IC('help') + '</button></span>';
  }
  function clock() {}
  function pick(i) { if (sel === i) return true; sel = i; Sound.play('click'); render(); return false; }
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
      case 'bee': enqueue(function () {
        Sound.play('buzz');
        if (e.won && e.won.length) {
          var mine = e.won.reduce(function (a, w) { return a + (me >= 0 ? w.gain[me] : 0); }, 0);
          setTimeout(function () { Sound.play(mine ? 'got' : 'close'); }, 250);
          banner(mine ? '+' + E.ptsTxt(mine) : 'Fiore chiuso!', e.won.map(function (w) { return w.at.length === 1 ? esc(G().players[w.at[0]].nick) : 'pari'; }).join(' · '));
          return sleep(500);
        }
        return sleep(150);
      }); break;
      case 'over': enqueue(function () { App.sheet = { kind: 'over', fresh: true }; renderSheet(); var w = G().winners || []; Sound.play(w.indexOf(me) >= 0 ? 'win' : 'lose'); if (w.indexOf(me) >= 0) confetti(); return sleep(100); }); break;
    }
  }
  function banner(t, sub) { var b = document.createElement('div'); b.className = 'banner'; b.innerHTML = '<span>' + t + (sub ? '<small>' + sub + '</small>' : '') + '</span>'; document.body.appendChild(b); setTimeout(function () { b.remove(); }, 2000); }
  function confetti() {
    if (reduce) return;
    var c = document.createElement('div'); c.className = 'confetti'; var o = '', cols = ['#ffc83d', '#ff8fb8', '#b48cff', '#ff9a52', '#fff3c0'];
    for (var i = 0; i < 50; i++) o += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;background:' + cols[i % cols.length] + ';animation-delay:' + (Math.random() * 1.2).toFixed(2) + 's;animation-duration:' + (2.2 + Math.random() * 1.6).toFixed(2) + 's;--r:' + Math.round(Math.random() * 720 - 360) + 'deg"></i>';
    c.innerHTML = o; document.body.appendChild(c); setTimeout(function () { c.remove(); }, 4500);
  }
  return { render: render, unmount: unmount, fx: fx, idle: idle, banner: banner, clock: clock, pick: pick, chosen: chosen };
})();
