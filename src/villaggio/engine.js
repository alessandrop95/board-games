/* ===== Villaggio: motore delle regole (gira sull'host; lo stato è JSON) =====
   Da 2 a 4 giocatori, 8 round (6 o 10 a scelta). Ognuno ha 3 abitanti. A ogni round, a turno, si manda un abitante
   alla volta in un posto libero del villaggio: se un posto è occupato, è occupato.
   - Bosco, Cava, Campi: 2 legno / 2 pietra / 2 grano (in tre o quattro c'è un secondo posto che ne dà 1);
   - Fiume: 1 legno e 1 grano; Mercato: 1 risorsa a scelta (in quattro due posti);
   - Cantiere (due posti): si costruisce subito un edificio della fila pagando il suo costo;
   - Municipio: 1 punto e il prossimo round si comincia per primi.
   Gli edifici danno punti; le botteghe ne danno meno ma a ogni inizio round regalano una risorsa.
   Alla fine: punti degli edifici + 1 punto ogni 3 risorse avanzate. A parità, chi ha più edifici. */
var VGEngine = (function () {
  var rand = Math.random;
  function setRandom(f) { rand = f || Math.random; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var RES = [['legno', 'Legno'], ['pietra', 'Pietra'], ['grano', 'Grano']], NR = 3, WORKERS = 3, ROW = 4;
  var OPT = { rounds: [6, 8, 10] };
  // i posti del villaggio: k = tipo, g = risorse date, min = da quanti giocatori c'è
  var SPOTS = [
    { k: 'bosco', n: 'Bosco', g: [2, 0, 0], min: 2 }, { k: 'cava', n: 'Cava', g: [0, 2, 0], min: 2 }, { k: 'campi', n: 'Campi', g: [0, 0, 2], min: 2 },
    { k: 'fiume', n: 'Fiume', g: [1, 0, 1], min: 2 }, { k: 'mercato', n: 'Mercato', g: null, min: 2 },
    { k: 'cantiere', n: 'Cantiere', g: null, min: 2 }, { k: 'cantiere', n: 'Cantiere', g: null, min: 2 }, { k: 'municipio', n: 'Municipio', g: null, min: 2 },
    { k: 'bosco', n: 'Bosco', g: [1, 0, 0], min: 3 }, { k: 'cava', n: 'Cava', g: [0, 1, 0], min: 3 }, { k: 'campi', n: 'Campi', g: [0, 0, 1], min: 3 },
    { k: 'mercato', n: 'Mercato', g: null, min: 4 }
  ];
  // gli edifici: c = costo [legno, pietra, grano], p = punti, inc = risorsa regalata a ogni round (botteghe)
  var B = [
    ['Segheria', [0, 2, 1], 1, 0], ['Segheria', [1, 1, 1], 1, 0], ['Scalpellino', [2, 0, 1], 1, 1], ['Scalpellino', [1, 1, 1], 1, 1], ['Mulino', [2, 1, 0], 1, 2], ['Mulino', [1, 2, 0], 1, 2],
    ['Casetta', [2, 1, 0], 3], ['Casetta', [1, 2, 0], 3], ['Casetta', [0, 1, 2], 3], ['Casetta', [2, 0, 1], 3], ['Pozzo', [0, 2, 0], 2], ['Orto', [1, 0, 1], 2],
    ['Casa', [2, 2, 0], 4], ['Casa', [0, 2, 2], 4], ['Casa', [2, 0, 2], 4], ['Granaio', [1, 0, 3], 4],
    ['Villa', [2, 2, 1], 6], ['Villa', [1, 2, 2], 6], ['Villa', [2, 1, 2], 6], ['Torre', [1, 4, 0], 6],
    ['Chiesa', [2, 3, 2], 9], ['Castello', [3, 3, 1], 9], ['Palazzo', [2, 2, 3], 9], ['Teatro', [3, 1, 3], 9]
  ].map(function (x, i) { return { id: i, n: x[0], c: x[1], p: x[2], inc: x[3] == null ? -1 : x[3] }; });
  function nick(g, p) { return g.players[p].nick; }
  function log(g, t, k, p) { g.log.push({ n: ++g.logN, t: t, k: k || '', p: p == null ? null : p }); if (g.log.length > 160) g.log.splice(0, g.log.length - 160); }
  function fx(g, e) { e.n = ++g.fxN; g.fx.push(e); if (g.fx.length > 40) g.fx.splice(0, g.fx.length - 40); }
  function pick(list, v, def) { v = +v; return list.indexOf(v) >= 0 ? v : def; }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function resTxt(c) { var out = []; c.forEach(function (n, k) { if (n) out.push(n + ' ' + RES[k][0]); }); return out.join(', ') || 'niente'; }
  function ptsTxt(n) { return n === 1 ? '1 punto' : n + ' punti'; }
  function canPay(r, c) { for (var k = 0; k < NR; k++) if (r[k] < c[k]) return false; return true; }
  function newGame(seats, opts, now) {
    opts = opts || {}; now = now || Date.now();
    var o = { rounds: pick(OPT.rounds, opts.rounds, 8) }, n = seats.length;
    var order = shuffle(seats.map(function (s, i) { return i; }));
    var deck = shuffle(B.map(function (b) { return b.id; }));
    var g = {
      v: 1, phase: 'play', seq: 0, turnN: 1, round: 0, turn: 0, first: 0, nextFirst: null, clock: now, until: 0, opts: o,
      spots: SPOTS.filter(function (S) { return n >= S.min; }).map(function (S) { return { k: S.k, n: S.n, g: S.g, o: -1 }; }),
      players: order.map(function (si, i) { var s = seats[si]; return { uid: s.uid, nick: s.nick, bot: !!s.bot, away: false, col: i, pts: 0, res: [1, 1, 1], left: 0, built: [] }; }),
      row: deck.slice(0, ROW), deck: deck.slice(ROW), last: null,
      log: [], logN: 0, fx: [], fxN: 0, winners: null, final: null
    };
    log(g, 'Il villaggio si sveglia: ' + o.rounds + ' round, 3 abitanti a testa e una risorsa di ogni tipo per cominciare.', 'sys');
    startRound(g, now);
    return g;
  }
  function startRound(g, now) {
    g.round++; g.spots.forEach(function (S) { S.o = -1; });
    if (g.nextFirst != null) { g.first = g.nextFirst; g.nextFirst = null; } else if (g.round > 1) g.first = (g.first + 1) % g.players.length;
    g.players.forEach(function (P, p) {
      P.left = WORKERS;
      var got = [0, 0, 0]; P.built.forEach(function (id) { var b = B[id]; if (b.inc >= 0) { P.res[b.inc]++; got[b.inc]++; } });
      if (sum(got)) log(g, 'Le botteghe di ' + nick(g, p) + ' producono ' + resTxt(got) + '.', 'inc', p);
    });
    g.turn = g.first; g.clock = now;
    log(g, 'Round ' + g.round + ' di ' + g.opts.rounds + ': comincia ' + nick(g, g.turn) + '.', 'round');
    fx(g, { k: 'round', r: g.round });
    skipStuck(g, now);
  }
  // posti dove p può mandare un abitante (il cantiere solo se può pagare qualcosa della fila)
  function legal(g, p) {
    var P = g.players[p];
    return g.spots.map(function (S, i) { return i; }).filter(function (i) {
      var S = g.spots[i]; if (S.o >= 0) return false;
      if (S.k === 'cantiere') return g.row.some(function (id) { return canPay(P.res, B[id].c); });
      return true;
    });
  }
  function nextTurn(g, now) {
    var n = g.players.length;
    for (var k = 1; k <= n; k++) { var q = (g.turn + k) % n; if (g.players[q].left > 0) { g.turn = q; g.turnN++; g.clock = now; return skipStuck(g, now); } }
    // tutti gli abitanti sono fuori: fine del round
    if (g.round >= g.opts.rounds) { finish(g, now); return; }
    g.turnN++; startRound(g, now);
  }
  // chi non ha più posti liberi perde l'abitante che gli resta (succede solo in quattro, alla fine del round)
  function skipStuck(g, now) {
    var P = g.players[g.turn];
    if (g.phase === 'play' && P.left > 0 && !legal(g, g.turn).length) {
      log(g, nick(g, g.turn) + ' non trova posti liberi: l’abitante resta a casa.', 'sys', g.turn);
      P.left = 0; nextTurn(g, now);
    }
  }
  function finish(g, now) {
    g.phase = 'over'; g.clock = now;
    g.players.forEach(function (P, p) { var b = Math.floor(sum(P.res) / 3); P.bonus = b; P.pts += b; });
    var S = g.players.map(function (P) { return { pts: P.pts, built: P.built.length, bonus: P.bonus }; });
    function better(j, i) { return S[j].pts > S[i].pts || (S[j].pts === S[i].pts && S[j].built > S[i].built); }
    var place = g.players.map(function (P, i) { return 1 + g.players.filter(function (Q, j) { return better(j, i); }).length; });
    var ord = g.players.map(function (P, i) { return i; }).sort(function (a, b) { return place[a] - place[b] || a - b; });
    g.winners = ord.filter(function (i) { return place[i] === 1; });
    g.final = { order: ord, place: place, score: S };
    log(g, 'Il villaggio è finito! ' + (g.winners.length > 1 ? 'Pari tra ' + g.winners.map(function (i) { return nick(g, i); }).join(' e ') : 'Vince ' + nick(g, g.winners[0])) + ' con ' + ptsTxt(S[g.winners[0]].pts) + '.', 'end', g.winners[0]);
    fx(g, { k: 'over', w: g.winners[0] });
  }
  function act(g, p, a, now) {
    now = now || Date.now();
    if (!a || a.a !== 'place') return 'Mossa non valida.';
    if (g.phase !== 'play') return 'La partita è finita.';
    if (p !== g.turn) return 'Non è il tuo turno.';
    var P = g.players[p], i = +a.l, S = g.spots[i];
    if (!S) return 'Quel posto non c’è.';
    if (S.o >= 0) return 'Il posto è già occupato.';
    if (P.left < 1) return 'Hai già mandato tutti gli abitanti.';
    var txt = '';
    if (S.k === 'mercato') {
      var r = +a.r; if (!(r >= 0 && r < NR)) return 'Scegli che risorsa prendere al mercato.';
      P.res[r]++; txt = 'al Mercato e prende 1 ' + RES[r][0];
    } else if (S.k === 'cantiere') {
      var id = +a.b, k = g.row.indexOf(id); if (k < 0) return 'Scegli un edificio della fila.';
      var b = B[id]; if (!canPay(P.res, b.c)) return 'Non hai le risorse per ' + b.n + '.';
      for (var x = 0; x < NR; x++) P.res[x] -= b.c[x];
      P.built.push(id); P.pts += b.p; g.row.splice(k, 1); if (g.deck.length) g.row.splice(k, 0, g.deck.shift());
      txt = 'al Cantiere e costruisce ' + b.n + ' (+' + ptsTxt(b.p) + (b.inc >= 0 ? ', ogni round 1 ' + RES[b.inc][0] : '') + ')';
      fx(g, { k: 'build', p: p, b: id });
    } else if (S.k === 'municipio') {
      P.pts += 1; g.nextFirst = p; txt = 'al Municipio: +1 punto e il prossimo round comincia per primo';
    } else {
      for (var y = 0; y < NR; y++) P.res[y] += S.g[y];
      txt = 'al ' + S.n + ' e prende ' + resTxt(S.g);
    }
    S.o = p; P.left--; g.last = i;
    log(g, nick(g, p) + ' manda un abitante ' + txt + '.', S.k === 'cantiere' ? 'build' : 'place', p);
    fx(g, { k: 'place', p: p, l: i, s: S.k });
    g.seq++;
    nextTurn(g, now);
    return null;
  }
  function decider(g) { return g.phase === 'play' ? g.turn : null; }
  function pending(g) { var d = decider(g); return d == null ? [] : [d]; }
  function tick() { return false; }
  function forceNext() { return false; }
  return { newGame: newGame, act: act, decider: decider, pending: pending, tick: tick, forceNext: forceNext, legal: legal, canPay: canPay, resTxt: resTxt, ptsTxt: ptsTxt, sum: sum,
    setRandom: setRandom, shuffle: shuffle, RES: RES, NR: NR, B: B, SPOTS: SPOTS, WORKERS: WORKERS, OPT: OPT };
})();
if (typeof module !== 'undefined') module.exports = VGEngine;
