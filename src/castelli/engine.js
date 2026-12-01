/* ===== Castelli di sabbia: motore delle regole (gira sull'host; lo stato è JSON) =====
   Da 2 a 6 giocatori, 5 spiagge, round a turni simultanei. A ogni round:
   - ogni spiaggia mostra quante conchiglie vale (i valori da 1 a 5, rimescolati ogni round) e un'onda annuncia
     quale spiaggia porterà via alla fine del round;
   - tutti dividono in segreto, nello stesso momento, 10 secchielli di sabbia tra le spiagge (chi non finisce in
     tempo ne mette 2 per spiaggia);
   - si scopre tutto e la sabbia si somma a quella rimasta dai round prima. Su ogni spiaggia chi ha più sabbia, da
     solo, costruisce il castello e prende le conchiglie: la sua sabbia lì si usa tutta. Se due o più sono pari in
     testa nessuno costruisce. La sabbia di chi non ha costruito resta lì per il round dopo;
   - poi l'onda spazza via tutta la sabbia della sua spiaggia.
   Dopo l'ultimo round vince chi ha più conchiglie; a parità chi ha costruito più castelli.
   Le funzioni che dipendono dall'ora ricevono «now» (millisecondi dell'host). */
var CSEngine = (function () {
  var rand = Math.random;
  function setRandom(f) { rand = f || Math.random; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var BEACHES = ['Faro', 'Scogli', 'Pineta', 'Molo', 'Dune'], NB = BEACHES.length, BUCKETS = 10;
  var OPT = { rounds: [4, 6, 8], time: [30, 45, 60] }, SHOW_MS = 9000;
  function nick(g, p) { return g.players[p].nick; }
  function log(g, t, k, p) { g.log.push({ n: ++g.logN, t: t, k: k || '', p: p == null ? null : p }); if (g.log.length > 160) g.log.splice(0, g.log.length - 160); }
  function fx(g, e) { e.n = ++g.fxN; g.fx.push(e); if (g.fx.length > 40) g.fx.splice(0, g.fx.length - 40); }
  function pick(list, v, def) { v = +v; return list.indexOf(v) >= 0 ? v : def; }
  function shells(n) { return n === 1 ? '1 conchiglia' : n + ' conchiglie'; }
  function buckets(n) { return n === 1 ? '1 secchiello' : n + ' secchielli'; }
  function zeros(n) { var a = []; for (var i = 0; i < n; i++) a.push(0); return a; }
  function spread() { var s = zeros(NB), k = 0; for (var i = 0; i < BUCKETS; i++) { s[k]++; k = (k + 1) % NB; } return s; }

  function newGame(seats, opts, now) {
    opts = opts || {}; now = now || Date.now();
    var o = { rounds: pick(OPT.rounds, opts.rounds, 6), time: pick(OPT.time, opts.time, 45) };
    var g = {
      v: 1, phase: 'build', seq: 0, turnN: 0, round: 0, clock: now, opts: o,
      players: seats.map(function (s, i) { return { uid: s.uid, nick: s.nick, bot: !!s.bot, away: false, col: i, pts: 0, castles: 0, put: null }; }),
      sand: BEACHES.map(function () { return zeros(seats.length); }), val: zeros(NB), wave: 0, until: 0, res: null, hist: [],
      log: [], logN: 0, fx: [], fxN: 0, winners: null, final: null
    };
    log(g, 'Si gioca per ' + o.rounds + ' round. Ogni round ognuno ha ' + buckets(BUCKETS) + ' di sabbia da dividere tra le spiagge.', 'sys');
    startRound(g, now);
    return g;
  }
  function startRound(g, now) {
    g.round++; g.phase = 'build'; g.res = null; g.clock = now; g.turnN++;
    g.until = now + g.opts.time * 1000;
    g.val = shuffle([1, 2, 3, 4, 5]);
    g.wave = Math.floor(rand() * NB);
    g.players.forEach(function (P) { P.put = null; });
    log(g, 'Round ' + g.round + ' di ' + g.opts.rounds + ': ' + BEACHES.map(function (b, i) { return b + ' ' + g.val[i]; }).join(', ') + '. L’onda arriverà su ' + BEACHES[g.wave] + '.', 'round');
    fx(g, { k: 'round', r: g.round });
  }
  // la sabbia di ognuno è pubblica; quella messa in questo round resta segreta finché non hanno finito tutti
  function valid(s) {
    if (!Array.isArray(s) || s.length !== NB) return false;
    var tot = 0;
    for (var i = 0; i < NB; i++) { var v = s[i]; if (typeof v !== 'number' || v < 0 || Math.floor(v) !== v) return false; tot += v; }
    return tot <= BUCKETS;
  }
  function resolve(g, now) {
    var n = g.players.length, res = { round: g.round, val: g.val.slice(), wave: g.wave, put: [], piles: [], who: [], tied: [], gain: zeros(n), washed: [] };
    g.players.forEach(function (P) { res.put.push(P.put.slice()); });
    for (var b = 0; b < NB; b++) {
      var S = g.sand[b];
      for (var p = 0; p < n; p++) S[p] += g.players[p].put[b];
      res.piles.push(S.slice());
      var top = Math.max.apply(null, S), at = [];
      S.forEach(function (v, i) { if (v === top) at.push(i); });
      if (top > 0 && at.length === 1) {
        var w = at[0], v = g.val[b];
        g.players[w].pts += v; g.players[w].castles++; res.gain[w] += v; S[w] = 0;
        res.who.push(w); res.tied.push([]);
        log(g, nick(g, w) + ' costruisce il castello su ' + BEACHES[b] + ' con ' + buckets(top) + ' e prende ' + shells(v) + '.', 'win', w);
      } else {
        res.who.push(null); res.tied.push(top > 0 ? at : []);
        if (top > 0) log(g, 'Su ' + BEACHES[b] + ' sono pari ' + at.map(function (i) { return nick(g, i); }).join(' e ') + ' (' + top + '): nessun castello, la sabbia resta.', 'tie');
      }
    }
    // l'onda: via tutta la sabbia rimasta sulla sua spiaggia
    res.washed = g.sand[g.wave].slice();
    var lost = res.washed.reduce(function (a, x) { return a + x; }, 0);
    g.sand[g.wave] = zeros(n);
    log(g, 'L’onda arriva su ' + BEACHES[g.wave] + (lost ? ' e porta via ' + buckets(lost) + ' di sabbia.' : ': non c’era più sabbia da portare via.'), 'wave');
    fx(g, { k: 'reveal', r: g.round, gain: res.gain.slice() });
    g.res = res; g.hist.push(res);
    g.phase = 'show'; g.until = now + SHOW_MS; g.clock = now; g.turnN++;
  }
  function score(g, p) { var P = g.players[p]; return { pts: P.pts, castles: P.castles, sand: g.sand.reduce(function (a, S) { return a + S[p]; }, 0) }; }
  function finish(g, now) {
    g.phase = 'over'; g.until = 0; g.clock = now;
    var S = g.players.map(function (P, i) { return score(g, i); });
    function better(j, i) { return S[j].pts > S[i].pts || (S[j].pts === S[i].pts && S[j].castles > S[i].castles); }
    var place = g.players.map(function (P, i) { return 1 + g.players.filter(function (Q, j) { return better(j, i); }).length; });
    var order = g.players.map(function (P, i) { return i; }).sort(function (a, b) { return place[a] - place[b] || a - b; });
    g.winners = order.filter(function (i) { return place[i] === 1; });
    g.final = { order: order, place: place, score: S };
    log(g, 'Fine della giornata al mare! ' + (g.winners.length > 1 ? 'Pari tra ' + g.winners.map(function (i) { return nick(g, i); }).join(' e ') : 'Vince ' + nick(g, g.winners[0])) + ' con ' + shells(S[g.winners[0]].pts) + '.', 'end', g.winners[0]);
    fx(g, { k: 'over', w: g.winners[0] });
  }
  function next(g, now) { if (g.round >= g.opts.rounds) finish(g, now); else startRound(g, now); }
  // l'host la chiama ogni mezzo secondo: fa scadere il tempo per costruire e quello dei risultati
  function tick(g, now) {
    if (g.phase === 'build' && now >= g.until) {
      g.players.forEach(function (P, i) { if (P.put == null) { P.put = spread(); log(g, nick(g, i) + ' non ha finito in tempo: 2 secchielli per spiaggia.', 'sys', i); } });
      resolve(g, now); g.seq++; return true;
    }
    if (g.phase === 'show' && now >= g.until) { next(g, now); g.seq++; return true; }
    return false;
  }
  function pending(g) { return g.phase === 'build' ? g.players.map(function (P, i) { return i; }).filter(function (i) { return g.players[i].put == null; }) : []; }
  function decider() { return null; }   // si gioca tutti insieme, con il tempo del round
  function act(g, p, a, now) {
    now = now || Date.now();
    if (!a || typeof a.a !== 'string') return 'Mossa non valida.';
    if (g.phase === 'over') return 'La partita è finita.';
    var P = g.players[p]; if (!P) return 'Non sei al tavolo.';
    if (g.phase !== 'build') return 'Aspetta il prossimo round.';
    if (a.a !== 'build') return 'Dividi la tua sabbia tra le spiagge.';
    if (!valid(a.s)) return 'Puoi mettere al massimo ' + buckets(BUCKETS) + ' in tutto.';
    var first = P.put == null; P.put = a.s.slice();
    if (first) fx(g, { k: 'ready', p: p });
    if (!pending(g).length) resolve(g, now);
    g.seq++; g.clock = now;
    return null;
  }
  function forceNext(g, now) {
    now = now || Date.now();
    if (g.phase === 'show') { next(g, now); g.seq++; return true; }
    return false;
  }
  // chi prenderebbe la spiaggia b se la sabbia fosse questa (null se nessuno o pari)
  function leader(S) { var top = Math.max.apply(null, S), at = []; S.forEach(function (v, i) { if (v === top) at.push(i); }); return top > 0 && at.length === 1 ? at[0] : null; }
  return { newGame: newGame, act: act, tick: tick, decider: decider, pending: pending, forceNext: forceNext, score: score, leader: leader, valid: valid, spread: spread,
    shells: shells, buckets: buckets, setRandom: setRandom, shuffle: shuffle, BEACHES: BEACHES, NB: NB, BUCKETS: BUCKETS, OPT: OPT, SHOW_MS: SHOW_MS };
})();
if (typeof module !== 'undefined') module.exports = CSEngine;
