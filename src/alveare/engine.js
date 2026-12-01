/* ===== Alveare: motore delle regole (gira sull'host; lo stato è JSON) =====
   Da 2 a 4 giocatori, a turni. L'alveare è una griglia di celle esagonali (37 celle in due, 61 in tre o quattro);
   su alcune celle ci sono fiori che valgono da 1 a 3. A turno ognuno posa un'ape del proprio colore su una cella
   libera (non sui fiori). Quando tutte le celle intorno a un fiore sono occupate il fiore si chiude: chi ha più
   api intorno prende il doppio del suo valore; se sono pari in testa, ognuno dei pari prende il valore.
   Quando l'alveare è pieno: +1 punto ogni 2 api del proprio favo più grande (api attaccate tra loro).
   Vince chi ha più punti; a parità chi ha chiuso più fiori. */
var AVEngine = (function () {
  var rand = Math.random;
  function setRandom(f) { rand = f || Math.random; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
  function nick(g, p) { return g.players[p].nick; }
  function log(g, t, k, p) { g.log.push({ n: ++g.logN, t: t, k: k || '', p: p == null ? null : p }); if (g.log.length > 160) g.log.splice(0, g.log.length - 160); }
  function fx(g, e) { e.n = ++g.fxN; g.fx.push(e); if (g.fx.length > 40) g.fx.splice(0, g.fx.length - 40); }
  function ptsTxt(n) { return n === 1 ? '1 punto' : n + ' punti'; }
  function key(q, r) { return q + ',' + r; }
  // le celle e i loro vicini (li si ricalcola dalla griglia: lo stato tiene solo q, r, fiore e ape)
  function board(R) {
    var cells = [];
    for (var q = -R; q <= R; q++) for (var r = -R; r <= R; r++) if (Math.abs(q + r) <= R) cells.push({ q: q, r: r, f: 0, o: -1 });
    return cells;
  }
  var NB = {};
  function neighbors(g, i) {
    var k = g.R + ':' + i; if (NB[k]) return NB[k];
    var idx = {}; g.cells.forEach(function (c, j) { idx[key(c.q, c.r)] = j; });
    var c = g.cells[i], out = [];
    DIRS.forEach(function (d) { var j = idx[key(c.q + d[0], c.r + d[1])]; if (j != null) out.push(j); });
    return (NB[k] = out);
  }
  function newGame(seats, opts, now) {
    now = now || Date.now();
    var n = seats.length, R = n === 2 ? 3 : 4;
    var order = shuffle(seats.map(function (s, i) { return i; }));
    var g = {
      v: 1, phase: 'play', seq: 0, turnN: 1, turn: 0, clock: now, until: 0, R: R, opts: {},
      players: order.map(function (si, i) { var s = seats[si]; return { uid: s.uid, nick: s.nick, bot: !!s.bot, away: false, col: i, pts: 0, flowers: 0, bees: 0, group: 0 }; }),
      cells: board(R), last: -1, log: [], logN: 0, fx: [], fxN: 0, winners: null, final: null
    };
    // fiori: mai uno accanto all'altro, mai al centro
    var want = R === 3 ? 9 : 15, cand = shuffle(g.cells.map(function (c, i) { return i; }).filter(function (i) { var c = g.cells[i]; return c.q || c.r; }));
    var vals = [], placed = 0;
    for (var v = 0; v < want; v++) vals.push(v < want * .45 ? 1 : v < want * .8 ? 2 : 3);
    cand.forEach(function (i) {
      if (placed >= want) return;
      if (neighbors(g, i).some(function (j) { return g.cells[j].f; })) return;
      g.cells[i].f = vals[placed++];
    });
    log(g, 'L’alveare è pronto: ' + placed + ' fiori da conquistare. Comincia ' + nick(g, 0) + '.', 'sys');
    return g;
  }
  function free(g) { return g.cells.map(function (c, i) { return i; }).filter(function (i) { var c = g.cells[i]; return !c.f && c.o < 0; }); }
  // un fiore è chiuso quando tutte le celle intorno (non fiori) sono occupate
  function closed(g, i) { return neighbors(g, i).every(function (j) { var c = g.cells[j]; return c.f || c.o >= 0; }); }
  function around(g, i) { var cnt = g.players.map(function () { return 0; }); neighbors(g, i).forEach(function (j) { var o = g.cells[j].o; if (o >= 0) cnt[o]++; }); return cnt; }
  // il risultato di un fiore chiuso: chi prende quanto
  function award(g, i) {
    var cnt = around(g, i), top = Math.max.apply(null, cnt), at = [];
    cnt.forEach(function (v, p) { if (v === top && v > 0) at.push(p); });
    var v = g.cells[i].f, gain = g.players.map(function () { return 0; });
    if (at.length === 1) gain[at[0]] = v * 2; else at.forEach(function (p) { gain[p] = v; });
    return { at: at, gain: gain };
  }
  function largest(g, p) {
    var seen = {}, best = 0;
    g.cells.forEach(function (c, i) {
      if (c.o !== p || seen[i]) return;
      var stack = [i], size = 0; seen[i] = 1;
      while (stack.length) { var x = stack.pop(); size++; neighbors(g, x).forEach(function (j) { if (!seen[j] && g.cells[j].o === p) { seen[j] = 1; stack.push(j); } }); }
      if (size > best) best = size;
    });
    return best;
  }
  function finish(g, now) {
    g.phase = 'over'; g.clock = now;
    g.players.forEach(function (P, p) { P.group = largest(g, p); var b = Math.floor(P.group / 2); P.pts += b; if (b) log(g, nick(g, p) + ': favo più grande di ' + P.group + ' api, +' + ptsTxt(b) + '.', 'sys', p); });
    var S = g.players.map(function (P) { return { pts: P.pts, flowers: P.flowers, group: P.group }; });
    function better(j, i) { return S[j].pts > S[i].pts || (S[j].pts === S[i].pts && S[j].flowers > S[i].flowers); }
    var place = g.players.map(function (P, i) { return 1 + g.players.filter(function (Q, j) { return better(j, i); }).length; });
    var ord = g.players.map(function (P, i) { return i; }).sort(function (a, b) { return place[a] - place[b] || a - b; });
    g.winners = ord.filter(function (i) { return place[i] === 1; });
    g.final = { order: ord, place: place, score: S };
    log(g, 'L’alveare è pieno! ' + (g.winners.length > 1 ? 'Pari tra ' + g.winners.map(function (i) { return nick(g, i); }).join(' e ') : 'Vince ' + nick(g, g.winners[0])) + ' con ' + ptsTxt(S[g.winners[0]].pts) + '.', 'end', g.winners[0]);
    fx(g, { k: 'over', w: g.winners[0] });
  }
  function act(g, p, a, now) {
    now = now || Date.now();
    if (!a || a.a !== 'bee') return 'Mossa non valida.';
    if (g.phase !== 'play') return 'La partita è finita.';
    if (p !== g.turn) return 'Non è il tuo turno.';
    var i = +a.i, c = g.cells[i];
    if (!c) return 'Quella cella non c’è.';
    if (c.f) return 'Sui fiori non si posano api.';
    if (c.o >= 0) return 'La cella è già occupata.';
    c.o = p; g.players[p].bees++; g.last = i;
    var won = [];
    neighbors(g, i).forEach(function (j) {
      var F = g.cells[j]; if (!F.f || F.won || !closed(g, j)) return;
      var A = award(g, j); F.won = A.at;
      A.gain.forEach(function (v, q) { if (v) { g.players[q].pts += v; g.players[q].flowers++; } });
      won.push({ i: j, at: A.at, gain: A.gain });
      log(g, 'Il fiore da ' + F.f + ' si chiude: ' + (A.at.length === 1 ? nick(g, A.at[0]) + ' prende ' + ptsTxt(F.f * 2) : A.at.length ? 'pari tra ' + A.at.map(function (q) { return nick(g, q); }).join(' e ') + ', ' + ptsTxt(F.f) + ' a testa' : 'nessuna ape intorno') + '.', 'flower', A.at.length === 1 ? A.at[0] : null);
    });
    fx(g, { k: 'bee', p: p, i: i, won: won });
    g.seq++; g.clock = now;
    if (!free(g).length) { finish(g, now); return null; }
    g.turn = (g.turn + 1) % g.players.length; g.turnN++;
    return null;
  }
  function decider(g) { return g.phase === 'play' ? g.turn : null; }
  function pending(g) { var d = decider(g); return d == null ? [] : [d]; }
  function tick() { return false; }
  function forceNext() { return false; }
  return { newGame: newGame, act: act, decider: decider, pending: pending, tick: tick, forceNext: forceNext, neighbors: neighbors, free: free, closed: closed, around: around, award: award, largest: largest, ptsTxt: ptsTxt,
    setRandom: setRandom, shuffle: shuffle, DIRS: DIRS };
})();
if (typeof module !== 'undefined') module.exports = AVEngine;
