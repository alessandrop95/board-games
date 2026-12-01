/* ===== Carovane: motore delle regole (gira sull'host; lo stato è JSON) =====
   Da 2 a 6 giocatori, a turni. Cinque cammelli (che non sono di nessuno) corrono verso l'oasi, 12 caselle più in là.
   Ognuno ha 3 carte in mano: ogni carta fa avanzare un cammello di 1, 2 o 3 caselle (le carte «tempesta» lo fanno
   tornare indietro di 1). Nel proprio turno si fa una cosa sola:
   - si gioca una carta (e se ne pesca un'altra), oppure
   - si scommette su un cammello prendendo la sua tessera più alta (5, poi 3, 2, 1).
   Appena un cammello arriva all'oasi la corsa finisce: in classifica conta la casella e, a parità, chi ci è arrivato
   per ultimo sta davanti. Ogni scommessa sul primo vale il suo numero, sul secondo +1, sugli altri −1.
   Si fanno 1, 2 o 3 corse; vince chi ha più punti alla fine, a parità chi ha indovinato più vincitori. */
var CVEngine = (function () {
  var rand = Math.random;
  function setRandom(f) { rand = f || Math.random; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var CAMELS = ['Rosso', 'Blu', 'Verde', 'Giallo', 'Viola'], NC = 5, GOAL = 12, HAND = 3, BETS = [5, 3, 2, 1], SHOW_MS = 10000;
  var OPT = { races: [1, 2, 3] };
  function nick(g, p) { return g.players[p].nick; }
  function log(g, t, k, p) { g.log.push({ n: ++g.logN, t: t, k: k || '', p: p == null ? null : p }); if (g.log.length > 160) g.log.splice(0, g.log.length - 160); }
  function fx(g, e) { e.n = ++g.fxN; g.fx.push(e); if (g.fx.length > 40) g.fx.splice(0, g.fx.length - 40); }
  function pick(list, v, def) { v = +v; return list.indexOf(v) >= 0 ? v : def; }
  function ptsTxt(n) { return n === 1 || n === -1 ? n + ' punto' : n + ' punti'; }
  function cardTxt(c) { return c.s < 0 ? 'Tempesta sul ' + CAMELS[c.c] : CAMELS[c.c] + ' +' + c.s; }
  // il mazzo: per ogni cammello due carte da 1, tre da 2, tre da 3 e una tempesta (−1)
  function deck() { var d = []; for (var c = 0; c < NC; c++) [1, 1, 2, 2, 2, 3, 3, 3, -1].forEach(function (s) { d.push({ id: d.length, c: c, s: s }); }); return d; }
  var DECK = deck();
  function draw(g) { if (!g.deck.length) { g.deck = shuffle(g.disc.slice()); g.disc = []; } return g.deck.pop(); }
  function startRace(g, now) {
    g.race++; g.pos = [0, 0, 0, 0, 0]; g.stamp = [0, 0, 0, 0, 0]; g.stampN = 0; g.bets = [0, 1, 2, 3, 4].map(function () { return BETS.slice(); });
    g.deck = shuffle(DECK.map(function (c) { return c.id; })); g.disc = [];
    g.players.forEach(function (P) { P.hand = []; P.bets = []; for (var i = 0; i < HAND; i++) P.hand.push(draw(g)); });
    g.phase = 'play'; g.res = null; g.clock = now; g.until = 0; g.lastMove = null;
    log(g, 'Corsa ' + g.race + ' di ' + g.opts.races + ': i cammelli sono in partenza. Comincia ' + nick(g, g.turn) + '.', 'race');
    fx(g, { k: 'race', r: g.race });
  }
  function newGame(seats, opts, now) {
    opts = opts || {}; now = now || Date.now();
    var o = { races: pick(OPT.races, opts.races, 2) };
    var order = shuffle(seats.map(function (s, i) { return i; }));
    var g = {
      v: 1, phase: 'play', seq: 0, turnN: 1, turn: 0, race: 0, clock: now, until: 0, opts: o,
      players: order.map(function (si, i) { var s = seats[si]; return { uid: s.uid, nick: s.nick, bot: !!s.bot, away: false, col: i, pts: 0, hand: [], bets: [], right: 0, hist: [] }; }),
      pos: null, stamp: null, stampN: 0, bets: null, deck: [], disc: [], res: null, lastMove: null,
      log: [], logN: 0, fx: [], fxN: 0, winners: null, final: null
    };
    startRace(g, now);
    return g;
  }
  // classifica dei cammelli: casella più avanti, a parità chi è arrivato per ultimo
  function ranking(g) { return [0, 1, 2, 3, 4].sort(function (a, b) { return g.pos[b] - g.pos[a] || g.stamp[b] - g.stamp[a]; }); }
  function betValue(rank, c, v) { return rank[0] === c ? v : rank[1] === c ? 1 : -1; }
  function endRace(g, now) {
    var rank = ranking(g), res = { race: g.race, rank: rank, gain: [], bets: [] };
    g.players.forEach(function (P, p) {
      var tot = 0; P.bets.forEach(function (b) { tot += betValue(rank, b.c, b.v); if (rank[0] === b.c) P.right++; });
      P.pts += tot; P.hist.push(tot); res.gain.push(tot); res.bets.push(P.bets.slice());
    });
    log(g, 'Il ' + CAMELS[rank[0]] + ' arriva all’oasi! Secondo il ' + CAMELS[rank[1]] + '. ' + g.players.map(function (P, p) { return nick(g, p) + ' ' + (res.gain[p] > 0 ? '+' : '') + res.gain[p]; }).join(', ') + '.', 'end');
    fx(g, { k: 'finish', c: rank[0], gain: res.gain.slice() });
    g.res = res; g.phase = 'show'; g.clock = now; g.until = now + SHOW_MS; g.turnN++;
  }
  function finish(g, now) {
    g.phase = 'over'; g.clock = now; g.until = 0;
    var S = g.players.map(function (P) { return { pts: P.pts, right: P.right }; });
    function better(j, i) { return S[j].pts > S[i].pts || (S[j].pts === S[i].pts && S[j].right > S[i].right); }
    var place = g.players.map(function (P, i) { return 1 + g.players.filter(function (Q, j) { return better(j, i); }).length; });
    var ord = g.players.map(function (P, i) { return i; }).sort(function (a, b) { return place[a] - place[b] || a - b; });
    g.winners = ord.filter(function (i) { return place[i] === 1; });
    g.final = { order: ord, place: place, score: S };
    log(g, 'Fine delle corse! ' + (g.winners.length > 1 ? 'Pari tra ' + g.winners.map(function (i) { return nick(g, i); }).join(' e ') : 'Vince ' + nick(g, g.winners[0])) + ' con ' + ptsTxt(S[g.winners[0]].pts) + '.', 'end', g.winners[0]);
    fx(g, { k: 'over', w: g.winners[0] });
  }
  function nextTurn(g, now) { g.turn = (g.turn + 1) % g.players.length; g.turnN++; g.clock = now; }
  function act(g, p, a, now) {
    now = now || Date.now();
    if (!a || typeof a.a !== 'string') return 'Mossa non valida.';
    if (g.phase === 'over') return 'La partita è finita.';
    if (g.phase === 'show') return 'Aspetta la prossima corsa.';
    if (p !== g.turn) return 'Non è il tuo turno.';
    var P = g.players[p];
    if (a.a === 'play') {
      var k = P.hand.indexOf(+a.id); if (k < 0) return 'Non hai quella carta.';
      var C = DECK[+a.id], from = g.pos[C.c];
      g.pos[C.c] = Math.max(0, Math.min(GOAL, from + C.s)); g.stamp[C.c] = ++g.stampN;
      P.hand.splice(k, 1); g.disc.push(C.id); P.hand.push(draw(g));
      g.lastMove = { c: C.c, from: from, to: g.pos[C.c], p: p };
      log(g, nick(g, p) + ' gioca ' + cardTxt(C) + ': il ' + CAMELS[C.c] + ' ' + (C.s < 0 ? (from ? 'torna indietro' : 'resta fermo') : 'avanza') + ' (casella ' + g.pos[C.c] + ').', 'move', p);
      fx(g, { k: 'move', p: p, c: C.c, s: C.s, from: from, to: g.pos[C.c] });
      g.seq++;
      if (g.pos[C.c] >= GOAL) { endRace(g, now); return null; }
      nextTurn(g, now); return null;
    }
    if (a.a === 'bet') {
      var c = +a.c, st = g.bets[c]; if (!st) return 'Quel cammello non c’è.';
      if (!st.length) return 'Sul ' + CAMELS[c] + ' non ci sono più scommesse.';
      var v = st.shift(); P.bets.push({ c: c, v: v });
      log(g, nick(g, p) + ' scommette sul ' + CAMELS[c] + ' (tessera da ' + v + ').', 'bet', p);
      fx(g, { k: 'bet', p: p, c: c, v: v });
      g.seq++; nextTurn(g, now); return null;
    }
    return 'Gioca una carta o scommetti.';
  }
  // dopo la classifica della corsa: la prossima o la fine (la chiama l'host, anche col tempo)
  function forceNext(g, now) {
    now = now || Date.now();
    if (g.phase !== 'show') return false;
    if (g.race >= g.opts.races) finish(g, now); else { nextTurn(g, now); startRace(g, now); }
    g.seq++; return true;
  }
  function decider(g) { return g.phase === 'play' ? g.turn : null; }
  function pending(g) { var d = decider(g); return d == null ? [] : [d]; }
  function tick(g, now) { if (g.phase === 'show' && g.until && now >= g.until) return forceNext(g, now); return false; }
  return { newGame: newGame, act: act, decider: decider, pending: pending, tick: tick, forceNext: forceNext, ranking: ranking, betValue: betValue, cardTxt: cardTxt, ptsTxt: ptsTxt,
    setRandom: setRandom, shuffle: shuffle, CAMELS: CAMELS, NC: NC, GOAL: GOAL, DECK: DECK, BETS: BETS, OPT: OPT, SHOW_MS: SHOW_MS };
})();
if (typeof module !== 'undefined') module.exports = CVEngine;
