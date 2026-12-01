/* ===== Rotte di vento: schermata di gioco =====
   In alto le barche (prossimo obiettivo, chi ha già scelto). Al centro la mappa con boe, isole, linea, vento e la
   mia rotta prevista. In basso la rosa delle 6 direzioni con i passi che si fanno, le carte e «Salpa». */
var Game = (function () {
  var mountedFor = null, reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, lastTick = null, plan = { d: null, c: null, d2: null }, planKey = null;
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
    var g = G(), me = myIdx(), k = App.code + ':' + g.round;
    if (planKey !== k) { planKey = k; var P0 = me >= 0 ? g.players[me] : null; plan = P0 && P0.plan ? { d: P0.plan.d, c: P0.plan.c, d2: P0.plan.d2 } : { d: null, c: null, d2: null }; }
    setHTML('gv-info', '<b>Rotte di vento</b> <span class="muted">· ' + connInfo((g.phase === 'over' ? 'Regata finita' : 'Round ' + g.round) + ' · tavolo ' + esc(App.code)) + '</span>');
    setHTML('gv-pl', players(g, me));
    setHTML('gv-mid', mid(g, me));
    setHTML('gv-me', mePanel(g, me));
    setHTML('gv-prompt', prompt(g, me));
    var chat = el('gv-chat'); if (chat) { var ch = Chat.badgeHTML(); if (chat._h !== ch) { chat.innerHTML = ch; chat._h = ch; } }
    clock();
  }
  function goal(P) { return P.done ? IC('flag') + ' arrivato' : P.next < 2 ? 'boa ' + (P.next + 1) : IC('flag') + ' traguardo'; }
  function players(g, me) {
    return g.players.map(function (P, i) {
      var st = g.phase === 'plan' ? (P.plan ? '<small class="ok">' + IC('check') + ' pronto</small>' : '<small class="th">sceglie…</small>') : '';
      return '<button class="pl' + (i === me ? ' mine' : '') + (P.done ? ' won' : '') + '" style="--pc:' + pcol(g, i) + '" data-act="players" data-p="' + i + '">' +
        '<span class="pl-h"><span class="pl-av">' + esc(P.nick.charAt(0).toUpperCase()) + '</span><b class="pl-n">' + esc(P.nick) + '</b></span>' +
        '<span class="pl-x">' + goal(P) + (P.done ? '' : ' · ' + E.togo(P)) + '</span>' + st + '</button>';
    }).join('');
  }
  // dove arriverei con la rotta scelta
  function preview(g, me) {
    if (me < 0 || g.phase !== 'plan' || plan.d == null) return null;
    var P = g.players[me], Q = { pos: P.pos.slice(), next: P.next, done: 0 }, path = [];
    E.sail(g, Q, plan.d, E.speed(plan.d, g.wind, plan.c), path);
    if (plan.c === 'virata' && plan.d2 != null && !Q.done) E.sail(g, Q, plan.d2, 1, path);
    return { pts: [P.pos.slice()].concat(path.filter(function (x) { return Array.isArray(x); })), Q: Q, path: path };
  }
  function mid(g, me) {
    var pv = preview(g, me), show = g.phase === 'show' && g.res;
    var map = ART.map(g, { col: function (p) { return pcol(g, p); }, me: me, plan: pv ? pv.pts : null, moves: show ? g.res.moves : null });
    var head = '<div class="mid-h"><span class="kicker">' + IC('wind') + ' Il vento va verso ' + E.DNAME[g.wind] + '</span></div>';
    if (g.phase === 'over') return '<div class="mid-h"><b>Regata finita!</b></div><div class="sea-w">' + map + '</div>' + scoreTable(g) + '<button class="btn small" data-act="showover">Classifica</button>';
    var tm = g.phase === 'plan' ? '<div class="tm"><span class="tbar2"><i id="tbar"></i></span><span class="tmv" id="tmv"></span></div>' : '';
    var foot = show ? '<p class="waiting">' + (g.res.newWind !== g.res.wind ? IC('wind') + ' Il vento gira: ora va verso <b>' + E.DNAME[g.res.newWind] + '</b>.' : 'Il vento non cambia.') + '</p>' : '<div class="waiting">' + waitTxt(g, me) + '</div>';
    return head + tm + '<div class="sea-w">' + map + '</div>' + foot;
  }
  function waitTxt(g, me) {
    var w = E.pending(g).filter(function (i) { return i !== me; });
    return w.length ? 'Devono ancora scegliere: ' + w.map(function (i) { return pname(g, i); }).join(', ') : me >= 0 && !g.players[me].plan ? 'Manca solo la tua rotta!' : 'Si salpa…';
  }
  function rose(g, sel, card, cls, exclude) {
    var pos = [[2, 1], [1.5, 0], [.5, 0], [0, 1], [.5, 2], [1.5, 2]];   // E, NE, NO, O, SO, SE su una griglia 3×3 a nido d'ape
    return '<div class="rose ' + (cls || '') + '">' + [0, 1, 2, 3, 4, 5].map(function (d) {
      var s = cls === 'r2' ? (E.angle(d, g.wind) === 3 || d === exclude ? 0 : 1) : E.speed(d, g.wind, card), a = E.angle(d, g.wind);
      var lab = a === 3 ? 'contro' : cls === 'r2' ? '1' : s;
      return '<button class="rd a' + a + (sel === d ? ' on' : '') + '" style="--x:' + pos[d][0] + ';--y:' + pos[d][1] + '" data-act="' + (cls === 'r2' ? 'dir2' : 'dir') + '" data-d="' + d + '"' + (s ? '' : ' disabled') + ' aria-label="' + E.DNAME[d] + ', ' + (s ? s + ' passi' : 'non si può') + '">' + ART.arrow(d) + '<b>' + lab + '</b></button>';
    }).join('') + '<span class="rose-c">' + ART.arrow(g.wind, 'wd') + '<small>vento</small></span></div>';
  }
  function mePanel(g, me) {
    if (me < 0) return '<div class="card"><p class="muted tc">Stai guardando la regata.</p></div>';
    var P = g.players[me];
    var head = '<div class="me-h"><span class="pts big">' + goal(P) + '</span><span class="muted">' + (P.done ? 'Sei arrivato al round ' + P.done + '!' : E.togo(P) + ' caselle al prossimo obiettivo') + '</span></div>';
    if (g.phase !== 'plan' || P.done) return '<div class="card me">' + head + '</div>';
    var cards = '<div class="rcs">' + P.hand.map(function (c, i) { return '<button class="rcb' + (plan.c === c && P.hand.indexOf(c) === i ? ' on' : '') + '" data-act="card" data-c="' + c + '">' + ART.card(c) + '</button>'; }).join('') + '</div>';
    var pv = preview(g, me), done = !!P.plan, same = done && P.plan.d === plan.d && (P.plan.c || null) === (plan.c || null) && (P.plan.d2 == null ? null : P.plan.d2) === plan.d2;
    var ok = plan.d != null && (plan.c !== 'virata' || plan.d2 != null);
    var txt = plan.d == null ? 'Scegli una direzione' : pv && pv.Q.done ? 'Salpa verso il traguardo!' : pv && pv.path.some(function (x) { return x.buoy; }) ? 'Salpa: giri la boa!' : 'Salpa (' + (pv ? pv.pts.length - 1 : 0) + (pv && pv.pts.length === 2 ? ' passo' : ' passi') + ')';
    return '<div class="card me' + (done ? '' : ' myturn') + '">' + head + '<div class="ctlw">' + rose(g, plan.d, plan.c) +
      (plan.c === 'virata' ? '<div class="r2w"><small>Poi 1 passo verso:</small>' + rose(g, plan.d2, null, 'r2', plan.d) + '</div>' : '') + '</div>' + cards +
      '<button class="btn block bigbtn" data-act="sail"' + (ok && !same ? '' : ' disabled') + '>' + (same ? IC('check') + ' Rotta scelta' : txt) + '</button></div>';
  }
  function prompt(g, me) {
    var h = '', btn = '', help = 'goal', P = me >= 0 ? g.players[me] : null, isHost = App.doc.host === Net.uid;
    if (g.phase === 'over') { h = '<b>Regata finita.</b> ' + (g.winners.length > 1 ? 'Arrivano insieme ' + g.winners.map(function (i) { return pname(g, i); }).join(' e ') : 'Vince ' + pname(g, g.winners[0])) + '.'; btn = '<button class="btn small" data-act="showover">Classifica</button>'; help = 'buoys'; }
    else if (g.phase === 'show') { h = 'Le barche navigano…'; help = 'wind'; if (isHost) btn = '<button class="btn small ghost" data-act="nextround">Avanti</button>'; }
    else if (P && !P.plan && !P.done) { h = '<b>Scegli la rotta!</b> Il numero sulle frecce sono i passi.'; help = 'wind'; if (P.bot) btn = '<button class="btn small" data-act="resume">Riprendo io</button>'; }
    else if (P) { h = P.done ? 'Sei arrivato! Si finisce il round…' : 'Rotta scelta. Aspetto gli altri…'; help = 'round'; }
    else h = 'Le barche scelgono la rotta…';
    return '<div class="pr-txt">' + h + '</div><span class="pr-b">' + btn + '<button class="iconbtn help" data-act="help" data-r="' + help + '" aria-label="Spiegazione">' + IC('help') + '</button></span>';
  }
  function clock() {
    var g = G(); if (!g || !el('tmv')) return;
    var live = g.phase === 'plan', ms = live ? left(g) : 0, s = Math.ceil(ms / 1000), total = g.opts.time * 1000;
    var tv = el('tmv'), tb = el('tbar'), txt = live ? s + '″' : '';
    if (tv.textContent !== txt) tv.textContent = txt;
    if (tb) tb.style.width = live ? Math.max(0, Math.min(100, ms / total * 100)).toFixed(1) + '%' : '0%';
    var mid = el('gv-mid'); if (mid) mid.classList.toggle('low', live && s <= 5);
    var me = myIdx();
    if (live && me >= 0 && !g.players[me].plan && s <= 5 && s > 0) { var k = g.round + ':' + s; if (lastTick !== k) { lastTick = k; Sound.play('tick'); } }
  }
  function choose(k, v) {
    var g = G();
    if (k === 'dir') { plan.d = v; if (plan.d2 === v) plan.d2 = null; }
    else if (k === 'dir2') plan.d2 = v;
    else if (k === 'card') { plan.c = plan.c === v ? null : v; plan.d2 = null; if (plan.d != null && !E.speed(plan.d, g.wind, plan.c)) plan.d = null; }
    Sound.play('click'); render();
  }
  function move() { return plan.d == null ? null : { a: 'sail', d: plan.d, c: plan.c, d2: plan.c === 'virata' ? plan.d2 : null }; }
  var Q = [], qBusy = false;
  function enqueue(fn) { Q.push(fn); if (!qBusy) nextQ(); }
  function nextQ() { var f = Q.shift(); if (!f) { qBusy = false; return; } qBusy = true; var done = false, go = function () { if (done) return; done = true; nextQ(); }; Promise.resolve().then(f).then(go, go); setTimeout(go, 4000); }
  function idle() { return !qBusy && !Q.length; }
  function fx(g, me) {
    if (App.lastFxN && g.fxN < App.lastFxN) App.lastFxN = 0;
    if (App.lastFxN == null || !App.seenFirstDoc) { App.lastFxN = g.fxN; if (g.phase === 'over' && !App.sheet) { App.sheet = { kind: 'over' }; renderSheet(); } return; }
    if (g.fxN <= App.lastFxN) return;
    var news = (g.fx || []).filter(function (e) { return e.n > App.lastFxN; }); App.lastFxN = g.fxN;
    news.forEach(function (e) { plan2(g, me, e); });
  }
  function plan2(g, me, e) {
    switch (e.k) {
      case 'round': enqueue(function () { Sound.play('round'); return sleep(100); }); break;
      case 'ready': if (e.p !== me) enqueue(function () { Sound.play('ready'); return sleep(30); }); break;
      case 'reveal': enqueue(function () {
        Sound.play('sail'); var R = G().res, mine = R && me >= 0 ? R.moves[me] : null;
        if (mine && mine.path.some(function (x) { return x.finish; })) { Sound.play('got'); banner('Traguardo!', 'Hai tagliato la linea'); }
        else if (mine && mine.path.some(function (x) { return x.buoy; })) { Sound.play('buoy'); banner('Boa girata!', ''); }
        if (R && R.newWind !== R.wind) setTimeout(function () { Sound.play('wind'); }, 700);
        return sleep(400);
      }); break;
      case 'over': enqueue(function () { App.sheet = { kind: 'over', fresh: true }; renderSheet(); var w = G().winners || []; Sound.play(w.indexOf(me) >= 0 ? 'win' : 'lose'); if (w.indexOf(me) >= 0) confetti(); return sleep(100); }); break;
    }
  }
  function banner(t, sub) { var b = document.createElement('div'); b.className = 'banner'; b.innerHTML = '<span>' + t + (sub ? '<small>' + sub + '</small>' : '') + '</span>'; document.body.appendChild(b); setTimeout(function () { b.remove(); }, 2000); }
  function confetti() {
    if (reduce) return;
    var c = document.createElement('div'); c.className = 'confetti'; var o = '', cols = ['#ff7a2a', '#ffffff', '#3d8bfd', '#8fd3f4', '#ffd23d'];
    for (var i = 0; i < 50; i++) o += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;background:' + cols[i % cols.length] + ';animation-delay:' + (Math.random() * 1.2).toFixed(2) + 's;animation-duration:' + (2.2 + Math.random() * 1.6).toFixed(2) + 's;--r:' + Math.round(Math.random() * 720 - 360) + 'deg"></i>';
    c.innerHTML = o; document.body.appendChild(c); setTimeout(function () { c.remove(); }, 4500);
  }
  return { render: render, unmount: unmount, fx: fx, idle: idle, banner: banner, clock: clock, choose: choose, move: move };
})();
