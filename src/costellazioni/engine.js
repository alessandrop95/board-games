/* ===== Costellazioni: motore delle regole (gira sull'host; lo stato è JSON) =====
   25 parole in cielo. Con un indizio (una parola e un numero) si collegano più stelle insieme.
   mode 'teams': due squadre; l'Astronomo di ognuna vede la mappa (9 e 8 stelle, 7 vuote, 1 buco nero) e i compagni cercano
     le proprie stelle. Vince chi le trova tutte per primo; chi tocca il buco nero perde.
   mode 'coop': «Telescopi». Le 12 stelle sono divise tra tutti: ognuno vede solo le sue (e i suoi buchi neri) e a turno dà
     un indizio agli altri. Si vince trovandole tutte con un numero limitato di indizi. */
var CSEngine = (function () {
  var P = (typeof PAROLE !== 'undefined') ? PAROLE : require('../shared/parole.js');
  var rand = Math.random;
  function setRandom(f) { rand = f || Math.random; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var OPT = { timer: [0, 60, 90, 120], clues: [12, 10, 8] }, MODES = ['teams', 'coop'], MAXW = 11, MAXL = 18, HOLE = 9, EMPTY = 8;
  function log(g, t, k, p) { g.log.push({ n: ++g.logN, t: t, k: k || '', p: p == null ? null : p }); if (g.log.length > 200) g.log.splice(0, g.log.length - 200); }
  function fx(g, e) { e.n = ++g.fxN; g.fx.push(e); if (g.fx.length > 40) g.fx.splice(0, g.fx.length - 40); }
  function nick(g, p) { return g.players[p].nick; }
  function pick(list, v, def) { return list.indexOf(v) >= 0 ? v : def; }
  // 25 parole corte e ben diverse tra loro
  function choose(seen) {
    var all = shuffle(P.L.filter(function (e) { return e.w.length <= MAXW; }).map(function (e) { return e.w; })), out = [];
    all.filter(function (w) { return seen.indexOf(w) < 0; }).concat(all.filter(function (w) { return seen.indexOf(w) >= 0; })).some(function (w) { if (!out.some(function (x) { return P.near(w, x) || P.near(x, w); })) out.push(w); return out.length === 25; });
    return shuffle(out);
  }
  function newGame(seats, opts, now) {
    opts = opts || {}; now = now || Date.now();
    var o = { mode: pick(MODES, opts.mode, 'teams'), timer: pick(OPT.timer, +opts.timer, 0), clues: pick(OPT.clues, +opts.clues, 10) }, coop = o.mode === 'coop', n = seats.length;
    var g = {
      v: 1, phase: 'clue', seq: 0, turnN: 0, clock: now, until: 0, span: 0, opts: o,
      players: seats.map(function (s, i) { return { uid: s.uid, nick: s.nick, bot: !!s.bot, away: false, col: i, team: coop ? 0 : s.team || 0, found: 0, clues: 0, linked: 0 }; }),
      words: choose(opts.seen || []), key: [], own: [], open: [], by: [], cap: [0, 0], t: 0, clue: null, left: 0, marks: {}, sky: [], cluesLeft: o.clues, used: [], log: [], logN: 0, fx: [], fxN: 0, winners: null, final: null, why: null
    };
    g.used = g.words.slice(); for (var i = 0; i < 25; i++) { g.open.push(false); g.by.push(null); g.own.push(null); }
    if (coop) {
      var stars = n === 5 ? 10 : 12, holes = Math.max(3, n), k = [];
      for (i = 0; i < 25; i++) k.push(i < stars ? 0 : i < stars + holes ? HOLE : EMPTY);
      g.key = shuffle(k); var a = 0, b = 0, ord = shuffle(g.players.map(function (x, j) { return j; }));
      // ogni stella e ogni buco nero si vedono da un solo telescopio
      shuffle(g.key.map(function (x, j) { return j; })).forEach(function (j) { if (g.key[j] === 0) g.own[j] = ord[a++ % n]; else if (g.key[j] === HOLE) g.own[j] = ord[b++ % n]; });
      g.stars = stars; g.cap = [Math.floor(rand() * n), 0]; log(g, 'Ci sono ' + stars + ' stelle da trovare con ' + o.clues + ' indizi.', 'sys');
    } else {
      g.t = Math.floor(rand() * 2); k = []; for (i = 0; i < 25; i++) k.push(i < 9 ? g.t : i < 17 ? 1 - g.t : i < 24 ? EMPTY : HOLE); g.key = shuffle(k);
      [0, 1].forEach(function (t) { var L = seats.map(function (s, j) { return j; }).filter(function (j) { return g.players[j].team === t; }), c = L.filter(function (j) { return seats[j].lead; })[0]; if (c == null) c = L.filter(function (j) { return !seats[j].bot; })[0]; if (c == null) c = L[0]; g.cap[t] = c; });
      log(g, 'Comincia la squadra con 9 stelle.', 'sys');
    }
    arm(g, now); return g;
  }
  function arm(g, now) { var s = g.opts.timer * 1000 * (g.phase === 'clue' ? 1.5 : 1); g.span = s; g.until = s ? now + s : 0; g.clock = now; }
  function captain(g) { return g.cap[g.t]; }
  // chi può toccare le parole adesso
  function guessers(g) { var c = captain(g); return g.players.map(function (x, i) { return i; }).filter(function (i) { return i !== c && (g.opts.mode === 'coop' || g.players[i].team === g.t); }); }
  // quello che un giocatore vede della mappa: 0/1 squadra, EMPTY, HOLE o null
  function sees(g, p, i) { if (g.open[i]) return g.key[i]; if (g.phase === 'over') return g.key[i]; if (p < 0) return null; if (g.opts.mode === 'coop') return g.own[i] === p ? g.key[i] : null; return p === g.cap[0] || p === g.cap[1] ? g.key[i] : null; }
  function remain(g, t) { return g.key.filter(function (k, i) { return k === t && !g.open[i]; }).length; }
  function clueErr(g, t) {
    t = String(t || '').trim(); if (!t) return 'Scrivi un indizio.'; if (/\s/.test(t)) return 'L’indizio è di una parola sola.'; if (t.length > MAXL) return 'È troppo lungo: al massimo ' + MAXL + ' lettere.'; if (P.norm(t).length < 2 && !/\d/.test(t)) return 'Scrivi una parola vera.';
    var w = g.words.filter(function (x, i) { return !g.open[i] && P.near(t, x); })[0]; return w ? 'È troppo simile a «' + w + '», che è ancora in cielo.' : null;
  }
  function endTurn(g, now) {
    g.marks = {}; g.clue = null; g.phase = 'clue'; g.turnN++;
    if (g.opts.mode === 'coop') {
      if (g.cluesLeft <= 0) return finish(g, null, 'clues', now);
      // tocca al prossimo che ha ancora stelle nel suo telescopio
      for (var k = 1; k <= g.players.length; k++) { var c = (g.cap[0] + k) % g.players.length; if (g.key.some(function (x, i) { return x === 0 && !g.open[i] && g.own[i] === c; })) { g.cap[0] = c; break; } }
    } else g.t = 1 - g.t;
    arm(g, now); fx(g, { k: 'turn', t: g.t, p: captain(g) });
  }
  function finish(g, team, why, now) {
    var coop = g.opts.mode === 'coop', all = g.players.map(function (x, i) { return i; });
    g.phase = 'over'; g.until = 0; g.clock = now; g.turnN++; g.why = why; g.team = team; g.winners = team == null ? [] : all.filter(function (i) { return coop || g.players[i].team === team; });
    var pl = all.map(function (i) { return g.winners.indexOf(i) >= 0 ? 1 : 2; });
    g.final = { order: all.slice().sort(function (a, b) { return pl[a] - pl[b] || g.players[b].found - g.players[a].found || a - b; }), place: pl, score: all.map(function (i) { return coop ? g.stars - remain(g, 0) : (g.key.filter(function (k) { return k === g.players[i].team; }).length - remain(g, g.players[i].team)); }) };
    fx(g, { k: 'over', w: g.winners[0] });
  }
  function reveal(g, p, i, now) {
    var k = g.key[i], coop = g.opts.mode === 'coop', w = g.words[i]; g.open[i] = true; g.by[i] = g.t; g.turnN++; g.left--; Object.keys(g.marks).forEach(function (q) { if (g.marks[q] === i) delete g.marks[q]; });
    var good = k === g.t; fx(g, { k: 'open', i: i, v: k, good: good, p: p, t: g.t });
    if (k === HOLE) { log(g, nick(g, p) + ' tocca «' + w + '»: è il buco nero!', 'bad', p); return finish(g, coop ? null : 1 - g.t, 'hole', now); }
    if (good) { g.players[p].found++; g.players[captain(g)].linked++; g.sky[g.sky.length - 1].s.push(i); log(g, nick(g, p) + ' trova la stella «' + w + '».', 'win', p); }
    else log(g, nick(g, p) + ' tocca «' + w + '»: ' + (k === EMPTY ? 'cielo vuoto.' : 'è una stella degli altri.'), 'bad', p);
    if (!remain(g, 0)) return finish(g, 0, 'stars', now); if (!coop && !remain(g, 1)) return finish(g, 1, 'stars', now);
    if (!good || g.left <= 0) return endTurn(g, now);
    // con il tempo, ogni stella trovata lascia almeno 25 secondi per la prossima
    g.clock = now; if (g.until) { g.until = Math.max(g.until, now + 25000); }
  }
  function act(g, p, a, now) {
    now = now || Date.now(); if (!a || typeof a.a !== 'string') return 'Mossa non valida.'; if (g.phase === 'over') return 'La partita è finita.'; if (!g.players[p]) return 'Non sei al tavolo.';
    if (a.a === 'clue') {
      if (g.phase !== 'clue') return 'L’indizio c’è già.'; if (p !== captain(g)) return 'L’indizio lo dà ' + nick(g, captain(g)) + '.'; var e = clueErr(g, a.t); if (e) return e;
      var n = +a.n; if (!(n >= 1 && n <= 9) || Math.floor(n) !== n) return 'Scegli quante stelle collega, da 1 a 9.';
      g.clue = { t: String(a.t).trim(), n: n }; g.left = n + 1; g.phase = 'guess'; g.turnN++; g.marks = {}; g.players[p].clues++; if (g.opts.mode === 'coop') g.cluesLeft--;
      g.sky.push({ t: g.t, c: g.clue.t, n: n, p: p, s: [] }); log(g, nick(g, p) + ': «' + g.clue.t + '», ' + n + '.', 'clue', p); fx(g, { k: 'clue', t: g.t, p: p, c: g.clue.t, v: n }); arm(g, now); g.seq++; return null;
    }
    if (a.a === 'mark' || a.a === 'open') {
      if (g.phase !== 'guess') return 'Prima serve l’indizio.'; if (guessers(g).indexOf(p) < 0) return p === captain(g) ? 'Tu hai dato l’indizio: ora cercano gli altri.' : 'Ora cerca l’altra squadra.';
      if (!(a.i >= 0 && a.i < 25) || g.open[a.i]) return 'Questa parola è già stata toccata.';
      if (g.opts.mode === 'coop' && g.own[a.i] === p) return g.key[a.i] === HOLE ? 'È un buco nero, lo vedi solo tu.' : 'Questa stella la vedi solo tu: falla trovare agli altri con un tuo indizio.';
      if (a.a === 'mark') { if (g.marks[p] === a.i) delete g.marks[p]; else g.marks[p] = a.i; g.seq++; return null; }
      reveal(g, p, a.i, now); g.seq++; return null;
    }
    if (a.a === 'stop') { if (g.phase !== 'guess') return 'Non è il momento.'; if (guessers(g).indexOf(p) < 0) return 'Lo decide chi sta cercando.'; log(g, nick(g, p) + ' chiude il turno.', 'sys', p); endTurn(g, now); g.seq++; return null; }
    return 'Mossa non valida.';
  }
  function advance(g, now) {
    if (g.phase === 'over') return false; if (g.phase === 'clue' && g.opts.mode === 'coop') g.cluesLeft--;
    log(g, 'Tempo scaduto.', 'sys'); endTurn(g, now); g.seq++; return true;
  }
  function tick(g, now) { if (g.phase === 'over' || !g.until || now < g.until) return false; return advance(g, now); }
  function pending(g) { return g.phase === 'clue' ? [captain(g)] : g.phase === 'guess' ? guessers(g) : []; }
  function decider(g) { if (g.phase === 'clue') return captain(g); if (g.phase === 'guess') { var L = guessers(g); return L.length === 1 ? L[0] : null; } return null; }
  return { newGame: newGame, act: act, tick: tick, pending: pending, decider: decider, forceNext: advance, captain: captain, guessers: guessers, sees: sees, remain: remain, clueErr: clueErr, setRandom: setRandom, shuffle: shuffle, OPT: OPT, MODES: MODES, HOLE: HOLE, EMPTY: EMPTY, MAXL: MAXL, MAXW: MAXW };
})();
if (typeof module !== 'undefined') module.exports = CSEngine;
