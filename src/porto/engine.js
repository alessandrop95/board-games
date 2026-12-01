/* ===== Il Porto: motore delle regole (gira sull'host; lo stato è JSON) =====
   Da 2 a 4 giocatori, a turni. Al molo ci sono 3 navi cariche di merci (pesce, sale, spezie, stoffa) e sul banco
   4 ordini dei mercanti. Nel proprio turno:
   1. si sceglie una nave e si scaricano TUTTE le sue merci nel proprio magazzino (al molo arriva una nave nuova);
      il magazzino tiene al massimo 10 merci: quelle in più tornano al mare, dalle più numerose;
      oppure, al posto della nave, si va al mercato: 2 merci uguali in cambio di 1 merce a scelta;
   2. poi si può consegnare UN ordine che si riesce a pagare con le merci del magazzino, e se ne prendono i punti.
   Quando qualcuno arriva al traguardo si finisce il giro (tutti giocano lo stesso numero di turni) e vince chi ha
   più punti; a parità chi ha consegnato più ordini. Se finiscono gli ordini la partita finisce subito. */
var POEngine = (function () {
  var rand = Math.random;
  function setRandom(f) { rand = f || Math.random; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var GOODS = [['pesce', 'Pesce'], ['sale', 'Sale'], ['spezie', 'Spezie'], ['stoffa', 'Stoffa']], NG = 4;
  var DOCKS = 3, CAP = 10, ROW = 4, EACH = 15, MAXROUND = 30;
  var OPT = { target: [15, 20, 30] };
  function nick(g, p) { return g.players[p].nick; }
  function log(g, t, k, p) { g.log.push({ n: ++g.logN, t: t, k: k || '', p: p == null ? null : p }); if (g.log.length > 160) g.log.splice(0, g.log.length - 160); }
  function fx(g, e) { e.n = ++g.fxN; g.fx.push(e); if (g.fx.length > 40) g.fx.splice(0, g.fx.length - 40); }
  function pick(list, v, def) { v = +v; return list.indexOf(v) >= 0 ? v : def; }
  function zeros() { return [0, 0, 0, 0]; }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function goodsTxt(c) { var out = []; c.forEach(function (n, k) { if (n) out.push(n + ' ' + GOODS[k][1].toLowerCase()); }); return out.join(', ') || 'niente'; }
  function ptsTxt(n) { return n === 1 ? '1 punto' : n + ' punti'; }

  // gli ordini dei mercanti: da 3 a 5 merci; più merci e più tipi diversi = più punti
  function makeOrders() {
    var out = [], sizes = [3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5];
    sizes.forEach(function (size) {
      var kinds = 1 + Math.floor(rand() * Math.min(size, 4)), ks = shuffle([0, 1, 2, 3]).slice(0, kinds), need = zeros();
      ks.forEach(function (k) { need[k]++; });
      for (var i = kinds; i < size; i++) need[ks[Math.floor(rand() * kinds)]]++;
      var distinct = need.filter(function (x) { return x; }).length;
      var pts = { 3: 3, 4: 5, 5: 7 }[size] + (distinct >= 3 ? 1 : 0) + (distinct === 4 ? 1 : 0) + (distinct === 1 ? 1 : 0);
      out.push({ id: out.length, need: need, pts: pts });
    });
    return shuffle(out);
  }
  function draw(g) {
    if (!g.bag.length) { g.bag = shuffle(g.sea.slice()); g.sea = []; }
    return g.bag.length ? g.bag.pop() : Math.floor(rand() * NG);   // a mare vuoto arriva comunque qualcosa
  }
  function newShip(g) {
    var size = 2 + Math.floor(rand() * 3), cargo = zeros();
    for (var i = 0; i < size; i++) cargo[draw(g)]++;
    return { cargo: cargo, id: ++g.shipN };
  }
  function newGame(seats, opts, now) {
    opts = opts || {}; now = now || Date.now();
    var o = { target: pick(OPT.target, opts.target, 20) };
    var order = shuffle(seats.map(function (s, i) { return i; }));
    var bag = []; for (var k = 0; k < NG; k++) for (var i = 0; i < EACH; i++) bag.push(k);
    var g = {
      v: 1, phase: 'take', seq: 0, turnN: 1, round: 1, turn: 0, first: 0, clock: now, until: 0, opts: o, shipN: 0,
      players: order.map(function (si, i) { var s = seats[si]; return { uid: s.uid, nick: s.nick, bot: !!s.bot, away: false, col: i, pts: 0, store: zeros(), done: [], lost: 0 }; }),
      bag: shuffle(bag), sea: [], docks: [], row: [], deck: [], last: false,
      log: [], logN: 0, fx: [], fxN: 0, winners: null, final: null
    };
    var all = makeOrders(); g.row = all.slice(0, ROW); g.deck = all.slice(ROW);
    for (var d = 0; d < DOCKS; d++) g.docks.push(newShip(g));
    log(g, 'Si apre il porto! Si gioca fino a ' + o.target + ' punti. Comincia ' + nick(g, 0) + '.', 'sys');
    return g;
  }
  function canPay(store, need) { for (var k = 0; k < NG; k++) if (store[k] < need[k]) return false; return true; }
  function deliverable(g, p) { var P = g.players[p]; return g.row.map(function (O, i) { return canPay(P.store, O.need) ? i : -1; }).filter(function (i) { return i >= 0; }); }
  function endTurn(g, now) {
    var n = g.players.length;
    if (!g.last && g.players.some(function (P) { return P.pts >= g.opts.target; })) { g.last = true; log(g, 'Qualcuno è arrivato a ' + g.opts.target + ' punti: si finisce il giro.', 'sys'); }
    var nx = (g.turn + 1) % n;
    if ((g.last && nx === g.first) || !g.row.length || (nx === g.first && g.round >= MAXROUND)) { finish(g, now); return; }
    if (nx === g.first) g.round++;
    g.turn = nx; g.phase = 'take'; g.turnN++; g.clock = now;
  }
  function finish(g, now) {
    g.phase = 'over'; g.clock = now;
    var S = g.players.map(function (P) { return { pts: P.pts, orders: P.done.length, goods: sum(P.store) }; });
    function better(j, i) { return S[j].pts > S[i].pts || (S[j].pts === S[i].pts && S[j].orders > S[i].orders); }
    var place = g.players.map(function (P, i) { return 1 + g.players.filter(function (Q, j) { return better(j, i); }).length; });
    var ord = g.players.map(function (P, i) { return i; }).sort(function (a, b) { return place[a] - place[b] || a - b; });
    g.winners = ord.filter(function (i) { return place[i] === 1; });
    g.final = { order: ord, place: place, score: S };
    log(g, 'Il porto chiude! ' + (g.winners.length > 1 ? 'Pari tra ' + g.winners.map(function (i) { return nick(g, i); }).join(' e ') : 'Vince ' + nick(g, g.winners[0])) + ' con ' + ptsTxt(S[g.winners[0]].pts) + '.', 'end', g.winners[0]);
    fx(g, { k: 'over', w: g.winners[0] });
  }
  function act(g, p, a, now) {
    now = now || Date.now();
    if (!a || typeof a.a !== 'string') return 'Mossa non valida.';
    if (g.phase === 'over') return 'La partita è finita.';
    if (p !== g.turn) return 'Non è il tuo turno.';
    var P = g.players[p];
    if (g.phase === 'take') {
      if (a.a === 'trade') {
        var gv = +a.give, gt = +a.get;
        if (!(gv >= 0 && gv < NG && gt >= 0 && gt < NG) || gv === gt) return 'Scambio non valido.';
        if (P.store[gv] < 2) return 'Servono 2 merci uguali da dare.';
        P.store[gv] -= 2; P.store[gt]++; g.sea.push(gv, gv);
        log(g, nick(g, p) + ' va al mercato: 2 ' + GOODS[gv][1].toLowerCase() + ' per 1 ' + GOODS[gt][1].toLowerCase() + '.', 'trade', p);
        fx(g, { k: 'trade', p: p });
        g.phase = 'deliver'; g.seq++; g.clock = now;
        if (!deliverable(g, p).length) endTurn(g, now);
        return null;
      }
      if (a.a !== 'ship') return 'Prima scegli una nave da scaricare o vai al mercato.';
      var i = +a.i, S = g.docks[i]; if (!S) return 'Quella nave non c’è.';
      for (var k = 0; k < NG; k++) P.store[k] += S.cargo[k];
      var got = S.cargo.slice(), lost = zeros();
      while (sum(P.store) > CAP) { var mx = 0; for (var k2 = 1; k2 < NG; k2++) if (P.store[k2] > P.store[mx]) mx = k2; P.store[mx]--; lost[mx]++; g.sea.push(mx); }
      P.lost += sum(lost);
      g.docks[i] = newShip(g);
      log(g, nick(g, p) + ' scarica ' + goodsTxt(got) + (sum(lost) ? ' (ne butta ' + goodsTxt(lost) + ': il magazzino è pieno)' : '') + '.', 'ship', p);
      fx(g, { k: 'ship', p: p, i: i, got: got, lost: sum(lost) });
      g.phase = 'deliver'; g.seq++; g.clock = now;
      if (!deliverable(g, p).length) endTurn(g, now);
      return null;
    }
    if (g.phase === 'deliver') {
      if (a.a === 'pass') { endTurn(g, now); g.seq++; return null; }
      if (a.a !== 'order') return 'Consegna un ordine o passa.';
      var j = +a.i, O = g.row[j]; if (!O) return 'Quell’ordine non c’è.';
      if (!canPay(P.store, O.need)) return 'Non hai le merci per quell’ordine.';
      for (var k3 = 0; k3 < NG; k3++) { P.store[k3] -= O.need[k3]; for (var x = 0; x < O.need[k3]; x++) g.sea.push(k3); }
      P.pts += O.pts; P.done.push(O.id);
      g.row.splice(j, 1); if (g.deck.length) g.row.splice(j, 0, g.deck.shift());
      log(g, nick(g, p) + ' consegna un ordine (' + goodsTxt(O.need) + ') e prende ' + ptsTxt(O.pts) + '.', 'order', p);
      fx(g, { k: 'order', p: p, pts: O.pts });
      endTurn(g, now); g.seq++;
      return null;
    }
    return 'Mossa non valida.';
  }
  function decider(g) { return g.phase === 'take' || g.phase === 'deliver' ? g.turn : null; }
  function pending(g) { var d = decider(g); return d == null ? [] : [d]; }
  function tick() { return false; }
  function forceNext() { return false; }
  return { newGame: newGame, act: act, decider: decider, pending: pending, tick: tick, forceNext: forceNext, canPay: canPay, deliverable: deliverable, goodsTxt: goodsTxt, ptsTxt: ptsTxt, sum: sum,
    setRandom: setRandom, shuffle: shuffle, GOODS: GOODS, NG: NG, CAP: CAP, DOCKS: DOCKS, OPT: OPT };
})();
if (typeof module !== 'undefined') module.exports = POEngine;
