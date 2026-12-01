/* ===== Rotte di vento: motore delle regole (gira sull'host; lo stato è JSON) =====
   Regata da 2 a 6 giocatori su una mappa a esagoni (raggio 5), a round simultanei. Si parte dalla linea in basso,
   si gira la boa 1, poi la boa 2, e si torna alla linea: vince chi la taglia per primo.
   A ogni round tutti scelgono in segreto, nello stesso momento, una direzione (una delle 6) e la barca va dritta:
   - vento al traverso (60° dalla direzione in cui soffia): 3 passi; in poppa (col vento): 2; di bolina (120°): 1;
     controvento: ferma. Isole e bordo della mappa fermano la barca prima.
   - si può giocare una carta: Raffica (+1 passo), Spinnaker (3 passi in qualunque direzione tranne controvento),
     Virata (dopo, 1 passo in un'altra direzione). Si pesca una carta nuova.
   Una boa è girata quando la barca le passa accanto (a una casella o meno), il traguardo quando la barca ci passa.
   Dopo ogni round il vento può girare di un passo. La regata finisce alla fine del round in cui qualcuno arriva:
   classifica per arrivo, poi per boe girate e distanza dal prossimo obiettivo. */
var RVEngine = (function () {
  var rand = Math.random;
  function setRandom(f) { rand = f || Math.random; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // direzioni (assi esagonali): 0 E, 1 NE, 2 NO, 3 O, 4 SO, 5 SE
  var DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]], DNAME = ['est', 'nord-est', 'nord-ovest', 'ovest', 'sud-ovest', 'sud-est'];
  var R = 5, SPEED = [2, 3, 1, 0], HAND = 3, SHOW_MS = 4500, MAXROUND = 40;
  var CARDS = [['raffica', 'Raffica', '+1 passo'], ['spi', 'Spinnaker', '3 passi in qualunque direzione (non controvento)'], ['virata', 'Virata', 'dopo, 1 passo in un’altra direzione']];
  var ISLANDS = ['0,0', '1,-1', '0,-1', '-3,1', '-3,2', '-2,1', '3,0', '3,1', '2,2', '-1,-2'];
  var BUOYS = [[4, -4], [-1, -4]];
  var OPT = { time: [20, 30, 45] };
  function key(q, r) { return q + ',' + r; }
  function onMap(q, r) { return Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)) <= R; }
  function blocked(q, r) { return !onMap(q, r) || ISLANDS.indexOf(key(q, r)) >= 0; }
  function dist(a, b) { return (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[0] + a[1] - b[0] - b[1])) / 2; }
  function isLine(q, r) { return r === R; }
  function nick(g, p) { return g.players[p].nick; }
  function log(g, t, k, p) { g.log.push({ n: ++g.logN, t: t, k: k || '', p: p == null ? null : p }); if (g.log.length > 160) g.log.splice(0, g.log.length - 160); }
  function fx(g, e) { e.n = ++g.fxN; g.fx.push(e); if (g.fx.length > 40) g.fx.splice(0, g.fx.length - 40); }
  function pick(list, v, def) { v = +v; return list.indexOf(v) >= 0 ? v : def; }
  // angolo tra la rotta e la direzione in cui va il vento: 0 in poppa … 3 controvento
  function angle(d, w) { var k = Math.abs(d - w) % 6; return Math.min(k, 6 - k); }
  function speed(d, w, card) {
    var a = angle(d, w); if (a === 3) return 0;
    var s = card === 'spi' ? 3 : SPEED[a];
    return s + (card === 'raffica' ? 1 : 0);
  }
  function deck() { var d = []; for (var i = 0; i < 8; i++) d.push('raffica'); for (var j = 0; j < 6; j++) d.push('spi'); for (var k = 0; k < 6; k++) d.push('virata'); return d; }
  function draw(g) { if (!g.deck.length) g.deck = shuffle(deck()); return g.deck.pop(); }
  function newGame(seats, opts, now) {
    opts = opts || {}; now = now || Date.now();
    var o = { time: pick(OPT.time, opts.time, 30) };
    var order = shuffle(seats.map(function (s, i) { return i; }));
    var start = [[-5, 5], [-4, 5], [-3, 5], [-2, 5], [-1, 5], [0, 5]];
    var g = {
      v: 1, phase: 'plan', seq: 0, turnN: 1, round: 0, clock: now, until: 0, opts: o, wind: 0,
      players: order.map(function (si, i) { var s = seats[si]; return { uid: s.uid, nick: s.nick, bot: !!s.bot, away: false, col: i, pos: start[i].slice(), next: 0, done: 0, hand: [], plan: null, trail: [], cards: 0 }; }),
      deck: [], res: null, hist: [], log: [], logN: 0, fx: [], fxN: 0, winners: null, final: null
    };
    g.deck = shuffle(deck());
    g.players.forEach(function (P) { for (var i = 0; i < HAND; i++) P.hand.push(draw(g)); });
    // il vento all'inizio non soffia mai dritto verso la prima boa né dritto contro
    g.wind = [0, 3, 4, 5][Math.floor(rand() * 4)];
    log(g, 'Si parte dalla linea in basso: boa 1, boa 2 e ritorno. Il vento va verso ' + DNAME[g.wind] + '.', 'sys');
    startRound(g, now);
    return g;
  }
  function startRound(g, now) {
    g.round++; g.phase = 'plan'; g.res = null; g.clock = now; g.turnN++;
    g.until = now + g.opts.time * 1000;
    g.players.forEach(function (P) { P.plan = null; });
    fx(g, { k: 'round', r: g.round });
  }
  function target(P) { return P.next < 2 ? BUOYS[P.next] : null; }
  // muove la barca di P lungo d per n passi, girando boe e linea lungo la strada
  function sail(g, P, d, n, path) {
    for (var i = 0; i < n; i++) {
      var q = P.pos[0] + DIRS[d][0], r = P.pos[1] + DIRS[d][1];
      if (blocked(q, r)) break;
      P.pos = [q, r]; path.push([q, r]);
      if (P.next < 2 && dist(P.pos, BUOYS[P.next]) <= 1) { P.next++; path.push({ buoy: P.next }); }
      if (P.next === 2 && isLine(q, r) && !P.done) { P.done = g.round; path.push({ finish: true }); break; }
    }
  }
  // controlli di una mossa
  function check(g, p, m) {
    if (!m || !(m.d >= 0 && m.d < 6)) return 'Scegli una direzione.';
    var P = g.players[p];
    if (m.c != null && P.hand.indexOf(m.c) < 0) return 'Non hai quella carta.';
    if (m.c === 'virata' && !(m.d2 >= 0 && m.d2 < 6)) return 'Con la virata scegli anche la seconda direzione.';
    if (m.c === 'virata' && (m.d2 === m.d || angle(m.d2, g.wind) === 3)) return 'La virata va in un’altra direzione, non controvento.';
    return null;
  }
  // la scelta automatica (chi non sceglie in tempo, e gli automatici la usano come base): la direzione che avvicina di più
  function auto(g, p) {
    var P = g.players[p], best = null;
    for (var d = 0; d < 6; d++) {
      var s = speed(d, g.wind); if (!s) continue;
      var Q = { pos: P.pos.slice(), next: P.next, done: 0 }, path = []; sail(g, Q, d, s, path);
      var v = progress(Q);
      if (!best || v > best.v) best = { d: d, v: v };
    }
    return { d: best ? best.d : 0 };
  }
  // quanto è avanti una barca (più alto = meglio): boe girate, poi distanza dal prossimo obiettivo
  var DIST = {};
  function field(t) {
    var k = t ? key(t[0], t[1]) : 'line'; if (DIST[k]) return DIST[k];
    var d = {}, qu = [];
    for (var q = -R; q <= R; q++) for (var r = -R; r <= R; r++) if (!blocked(q, r) && (t ? dist([q, r], t) <= 1 : isLine(q, r))) { d[key(q, r)] = 0; qu.push([q, r]); }
    while (qu.length) { var c = qu.shift(), v = d[key(c[0], c[1])]; DIRS.forEach(function (D) { var q2 = c[0] + D[0], r2 = c[1] + D[1], k2 = key(q2, r2); if (!blocked(q2, r2) && d[k2] == null) { d[k2] = v + 1; qu.push([q2, r2]); } }); }
    return (DIST[k] = d);
  }
  function togo(P) { if (P.done) return 0; var f = field(target(P)), v = f[key(P.pos[0], P.pos[1])]; return v == null ? 99 : v; }
  function progress(P) { return (P.done ? 1000 : 0) + P.next * 100 - togo(P); }
  function resolve(g, now) {
    var res = { round: g.round, wind: g.wind, moves: [] };
    g.players.forEach(function (P, p) {
      var m = P.plan || auto(g, p), path = [], from = P.pos.slice();
      if (!P.plan) log(g, nick(g, p) + ' non ha scelto in tempo: il timoniere va dove conviene.', 'sys', p);
      if (m.c) { P.hand.splice(P.hand.indexOf(m.c), 1); P.hand.push(draw(g)); P.cards++; }
      sail(g, P, m.d, speed(m.d, g.wind, m.c), path);
      if (m.c === 'virata' && !P.done) sail(g, P, m.d2, 1, path);
      P.trail.push(from); if (P.trail.length > 6) P.trail.shift();
      res.moves.push({ p: p, d: m.d, c: m.c || null, d2: m.d2, from: from, to: P.pos.slice(), path: path });
      path.forEach(function (x) { if (x.buoy) log(g, nick(g, p) + ' gira la boa ' + x.buoy + '!', 'buoy', p); if (x.finish) log(g, nick(g, p) + ' taglia il traguardo!', 'finish', p); });
    });
    g.res = res; g.hist.push({ round: g.round, wind: g.wind });
    fx(g, { k: 'reveal', r: g.round });
    // il vento può girare
    var old = g.wind, sh = rand(); if (sh < .3) g.wind = (g.wind + 1) % 6; else if (sh < .6) g.wind = (g.wind + 5) % 6;
    res.newWind = g.wind;
    if (g.wind !== old) log(g, 'Il vento gira: ora va verso ' + DNAME[g.wind] + '.', 'wind');
    g.phase = 'show'; g.until = now + SHOW_MS; g.clock = now; g.turnN++;
  }
  function finish(g, now) {
    g.phase = 'over'; g.until = 0; g.clock = now;
    var S = g.players.map(function (P) { return { done: P.done, next: P.next, togo: togo(P), prog: progress(P) - (P.done ? P.done : 0) }; });
    function better(j, i) { var a = S[j], b = S[i]; if (a.done && b.done) return a.done < b.done; if (a.done || b.done) return !!a.done; return a.prog > b.prog; }
    var place = g.players.map(function (P, i) { return 1 + g.players.filter(function (Q, j) { return better(j, i); }).length; });
    var ord = g.players.map(function (P, i) { return i; }).sort(function (a, b) { return place[a] - place[b] || a - b; });
    g.winners = ord.filter(function (i) { return place[i] === 1; });
    g.final = { order: ord, place: place, score: S };
    log(g, 'Regata finita! ' + (g.winners.length > 1 ? 'Arrivano insieme ' + g.winners.map(function (i) { return nick(g, i); }).join(' e ') : 'Vince ' + nick(g, g.winners[0])) + '.', 'end', g.winners[0]);
    fx(g, { k: 'over', w: g.winners[0] });
  }
  function next(g, now) {
    if (g.players.some(function (P) { return P.done; }) || g.round >= MAXROUND) finish(g, now); else startRound(g, now);
  }
  function tick(g, now) {
    if (g.phase === 'plan' && now >= g.until) { resolve(g, now); g.seq++; return true; }
    if (g.phase === 'show' && now >= g.until) { next(g, now); g.seq++; return true; }
    return false;
  }
  function pending(g) { return g.phase === 'plan' ? g.players.map(function (P, i) { return i; }).filter(function (i) { return !g.players[i].plan; }) : []; }
  function decider() { return null; }
  function act(g, p, a, now) {
    now = now || Date.now();
    if (!a || a.a !== 'sail') return 'Mossa non valida.';
    if (g.phase === 'over') return 'La regata è finita.';
    if (g.phase !== 'plan') return 'Aspetta il prossimo round.';
    var P = g.players[p]; if (!P) return 'Non sei in gara.';
    var m = { d: +a.d, c: a.c || null, d2: a.d2 == null ? null : +a.d2 }, err = check(g, p, m); if (err) return err;
    var first = !P.plan; P.plan = m;
    if (first) fx(g, { k: 'ready', p: p });
    if (!pending(g).length) resolve(g, now);
    g.seq++; g.clock = now;
    return null;
  }
  function forceNext(g, now) { now = now || Date.now(); if (g.phase === 'show') { next(g, now); g.seq++; return true; } return false; }
  return { newGame: newGame, act: act, tick: tick, pending: pending, decider: decider, forceNext: forceNext, speed: speed, angle: angle, sail: sail, auto: auto, check: check, progress: progress, togo: togo, field: field, blocked: blocked, onMap: onMap, isLine: isLine, dist: dist, key: key,
    setRandom: setRandom, shuffle: shuffle, DIRS: DIRS, DNAME: DNAME, R: R, ISLANDS: ISLANDS, BUOYS: BUOYS, CARDS: CARDS, OPT: OPT, SHOW_MS: SHOW_MS };
})();
if (typeof module !== 'undefined') module.exports = RVEngine;
