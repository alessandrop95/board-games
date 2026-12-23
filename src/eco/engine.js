/* ===== Senza eco: motore delle regole (gira sull'host; lo stato è JSON) =====
   Da 3 a 10 giocatori. A turno uno ascolta: sceglie una di tre parole coperte (vede solo quante lettere hanno).
   Gli altri scrivono in segreto un indizio di una parola. Gli indizi uguali fanno eco e si annullano a vicenda.
   Con quelli rimasti chi ascolta prova a indovinare, oppure passa. Fasi: pick → write → check → guess → reveal.
   mode 'coop': tutti insieme, si contano le parole indovinate. mode 'gara': punti a chi indovina e a chi l'ha aiutato. */
var SEEngine = (function () {
  var P = (typeof PAROLE !== 'undefined') ? PAROLE : require('../shared/parole.js');
  var rand = Math.random;
  function setRandom(f) { rand = f || Math.random; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var OPT = { words: [6, 9, 12], timer: [0, 45, 60, 90] }, MODES = ['coop', 'gara'], REVEAL = 14000, CHECK = 40000, MAXL = 18, GOAL = .6;
  function log(g, t, k, p) { g.log.push({ n: ++g.logN, t: t, k: k || '', p: p == null ? null : p }); if (g.log.length > 200) g.log.splice(0, g.log.length - 200); }
  function fx(g, e) { e.n = ++g.fxN; g.fx.push(e); if (g.fx.length > 40) g.fx.splice(0, g.fx.length - 40); }
  function nick(g, p) { return g.players[p].nick; }
  function pick(list, v, def) { return list.indexOf(v) >= 0 ? v : def; }

  function newGame(seats, opts, now) {
    opts = opts || {}; now = now || Date.now();
    var o = { mode: pick(MODES, opts.mode, 'coop'), words: pick(OPT.words, +opts.words, 9), timer: pick(OPT.timer, opts.timer == null ? 60 : +opts.timer, 60) }, n = seats.length;
    // nella gara tutti ascoltano lo stesso numero di volte
    var total = o.mode === 'gara' ? Math.max(1, Math.round(o.words / n)) * n : o.words;
    var seen = opts.seen || [], all = shuffle(P.L.map(function (e) { return e.w; })), fresh = all.filter(function (w) { return seen.indexOf(w) < 0; });
    if (fresh.length < total * 3) fresh = fresh.concat(all.filter(function (w) { return seen.indexOf(w) >= 0; }));
    var g = {
      v: 1, phase: 'pick', seq: 0, turnN: 0, clock: now, until: 0, span: 0, opts: o, total: total, k: 0, two: n === 3,
      players: seats.map(function (s, i) { return { uid: s.uid, nick: s.nick, bot: !!s.bot, away: false, col: i, score: 0, hits: 0, echo: 0, good: 0 }; }),
      deck: fresh.slice(0, total * 3), used: [], who: 0, trio: [], word: null, clues: [], done: [], hist: [], fails: 0,
      log: [], logN: 0, fx: [], fxN: 0, winners: null, final: null
    };
    g.who = Math.floor(rand() * n);
    log(g, 'Ci sono ' + total + ' parole da indovinare.', 'sys');
    startTurn(g, now); return g;
  }
  function span(g, ms, now) { g.span = ms; g.until = ms ? now + ms : 0; g.clock = now; }
  function startTurn(g, now) {
    g.phase = 'pick'; g.turnN++; g.trio = g.deck.splice(0, 3); g.word = null; g.clues = []; g.done = []; g.guess = null; g.res = null;
    span(g, g.opts.timer ? 25000 : 0, now); fx(g, { k: 'turn', p: g.who });
  }
  function writers(g) { return g.players.map(function (x, i) { return i; }).filter(function (i) { return i !== g.who; }); }
  function need(g) { return g.two ? 2 : 1; }
  function choose(g, i, now) { g.word = g.trio[i]; g.used.push(g.word); g.phase = 'write'; g.turnN++; span(g, g.opts.timer * 1000, now); log(g, nick(g, g.who) + ' ascolta: gli altri scrivono gli indizi.', 'sys', g.who); fx(g, { k: 'pick' }); }
  function cluesOf(g, p) { return g.clues.filter(function (c) { return c.p === p; }); }
  // gli indizi che fanno eco: uguali, singolare e plurale, diminutivi
  function echoes(g) { g.clues.forEach(function (c, i) { c.off = g.clues.some(function (d, j) { return i !== j && P.same(c.t, d.t); }); c.auto = c.off; }); }
  function toCheck(g, now) { echoes(g); g.phase = 'check'; g.turnN++; g.done = []; span(g, writers(g).some(function (w) { return !g.players[w].bot; }) ? CHECK : 3500, now); fx(g, { k: 'check', off: g.clues.filter(function (c) { return c.off; }).length }); if (!g.clues.length) toGuess(g, now); }
  function alive(g) { return g.clues.filter(function (c) { return !c.off; }); }
  function toGuess(g, now) {
    g.phase = 'guess'; g.turnN++; g.done = []; g.clues.forEach(function (c) { if (c.off) g.players[c.p].echo++; });
    span(g, g.opts.timer ? Math.max(60, g.opts.timer) * 1000 : 0, now); fx(g, { k: 'guess', p: g.who });
  }
  function isRight(t, w) { return P.norm(t) === P.norm(w) || P.same(t, w) || (P.norm(w).length >= 6 && P.dist(t, w) <= 1); }
  function settle(g, res, now) {
    g.res = res; g.phase = 'reveal'; g.turnN++; g.done = [];
    if (res === 'ok') {
      g.fails = 0; g.players[g.who].hits++;
      alive(g).forEach(function (c) { g.players[c.p].good++; });
      if (g.opts.mode === 'gara') { g.players[g.who].score += 2; uniq(alive(g).map(function (c) { return c.p; })).forEach(function (p) { g.players[p].score++; }); }
    }
    g.hist.push({ w: g.word, p: g.who, res: res, guess: g.guess });
    log(g, res === 'ok' ? nick(g, g.who) + ' indovina «' + g.word + '»!' : res === 'pass' ? nick(g, g.who) + ' passa: era «' + g.word + '».' : nick(g, g.who) + ' dice «' + g.guess + '», ma era «' + g.word + '».', res === 'ok' ? 'win' : 'bad', g.who);
    fx(g, { k: 'res', r: res, w: g.word, p: g.who }); span(g, REVEAL, now);
  }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  // chi scrive può dare per buona una risposta sbagliata (un sinonimo, un errore di battitura)
  function accept(g, now) { var h = g.hist.pop(); g.log.pop(); settle(g, 'ok', now); g.hist[g.hist.length - 1].guess = h.guess; g.hist[g.hist.length - 1].fixed = true; }
  function next(g, now) {
    g.k++;
    // un errore si porta via anche la parola dopo (solo nella partita tutti insieme)
    if (g.res === 'no' && g.opts.mode === 'coop' && g.k < g.total) { g.k++; g.deck.splice(0, 3); g.hist.push({ w: null, p: null, res: 'lost' }); log(g, 'L’errore si porta via anche la parola dopo.', 'bad'); }
    if (g.k >= g.total) return finish(g, now);
    g.who = (g.who + 1) % g.players.length; startTurn(g, now);
  }
  function hits(g) { return g.hist.filter(function (h) { return h.res === 'ok'; }).length; }
  function finish(g, now) {
    g.phase = 'over'; g.until = 0; g.clock = now; g.turnN++;
    var all = g.players.map(function (x, i) { return i; }), h = hits(g), coop = g.opts.mode === 'coop';
    var val = g.players.map(function (x) { return coop ? 0 : x.score * 100 + x.hits; });
    var place = val.map(function (v) { return 1 + val.filter(function (w) { return w > v; }).length; });
    g.won = coop ? h >= Math.ceil(g.total * GOAL) : true;
    g.winners = coop ? (g.won ? all : []) : all.filter(function (i) { return place[i] === 1; });
    g.final = { order: all.slice().sort(function (a, b) { return place[a] - place[b] || a - b; }), place: place, score: g.players.map(function (x) { return coop ? h : x.score; }), hits: h };
    log(g, coop ? 'Finito: ' + h + ' parole su ' + g.total + '.' : 'Vince ' + g.winners.map(function (i) { return nick(g, i); }).join(' e ') + '.', 'end'); fx(g, { k: 'over', w: g.winners[0] });
  }
  function clueErr(g, p, t) {
    t = String(t || '').trim(); if (!t) return 'Scrivi un indizio.';
    if (/\s/.test(t)) return 'L’indizio è di una parola sola.'; if (t.length > MAXL) return 'È troppo lungo: al massimo ' + MAXL + ' lettere.';
    if (P.norm(t).length < 2 && !/\d/.test(t)) return 'Scrivi una parola vera.';
    if (P.near(t, g.word)) return 'È troppo simile alla parola da far indovinare.';
    if (cluesOf(g, p).some(function (c) { return P.same(c.t, t); })) return 'I tuoi due indizi devono essere diversi.';
    return null;
  }
  function act(g, p, a, now) {
    now = now || Date.now(); if (!a || typeof a.a !== 'string') return 'Mossa non valida.'; if (g.phase === 'over') return 'La partita è finita.'; if (!g.players[p]) return 'Non sei al tavolo.';
    var ear = p === g.who, W = writers(g);
    if (a.a === 'pick') { if (g.phase !== 'pick') return 'La parola è già stata scelta.'; if (!ear) return 'Sceglie chi ascolta.'; if (!(a.i >= 0 && a.i < 3) || Math.floor(a.i) !== a.i) return 'Scegli una delle tre carte.'; choose(g, a.i, now); g.seq++; return null; }
    if (a.a === 'clue') {
      if (g.phase !== 'write') return 'Non è il momento degli indizi.'; if (ear) return 'Tu ascolti: gli indizi li scrivono gli altri.';
      if (cluesOf(g, p).length >= need(g)) return 'Hai già scritto.'; var e = clueErr(g, p, a.t); if (e) return e;
      g.clues.push({ p: p, t: String(a.t).trim(), off: false, auto: false }); g.seq++;
      if (W.every(function (w) { return cluesOf(g, w).length >= need(g); })) { shuffle(g.clues); toCheck(g, now); } return null;
    }
    if (a.a === 'undo') { if (g.phase !== 'write' || !cluesOf(g, p).length) return 'Non c’è niente da cambiare.'; g.clues = g.clues.filter(function (c) { return c.p !== p; }); g.seq++; return null; }
    if (a.a === 'strike') {
      if (g.phase !== 'check') return 'Non è il momento.'; if (ear) return 'Gli indizi li controllano gli altri.'; var c = g.clues[a.i]; if (!c) return 'Indizio non valido.';
      c.off = !c.off; g.done = []; g.seq++; return null;
    }
    if (a.a === 'ok') {
      if (g.phase === 'check') { if (ear) return 'Gli indizi li controllano gli altri.'; if (g.done.indexOf(p) < 0) g.done.push(p); g.seq++; if (W.every(function (w) { return g.players[w].bot || g.done.indexOf(w) >= 0; })) toGuess(g, now); return null; }
      if (g.phase === 'reveal') { next(g, now); g.seq++; return null; } return 'Non è il momento.';
    }
    if (a.a === 'guess') { if (g.phase !== 'guess') return 'Non è il momento di indovinare.'; if (!ear) return 'Indovina chi ascolta.'; var t = String(a.t || '').trim().slice(0, 30); if (!t) return 'Scrivi la parola.'; g.guess = t; settle(g, isRight(t, g.word) ? 'ok' : 'no', now); g.seq++; return null; }
    if (a.a === 'pass') { if (g.phase !== 'guess') return 'Non è il momento.'; if (!ear) return 'Può passare solo chi ascolta.'; settle(g, 'pass', now); g.seq++; return null; }
    if (a.a === 'accept') { if (g.phase !== 'reveal' || g.res !== 'no') return 'Non c’è niente da correggere.'; if (ear) return 'Lo decidono gli altri.'; accept(g, now); g.seq++; return null; }
    return 'Mossa non valida.';
  }
  function advance(g, now) {
    if (g.phase === 'pick') choose(g, Math.floor(rand() * 3), now); else if (g.phase === 'write') { shuffle(g.clues); toCheck(g, now); } else if (g.phase === 'check') toGuess(g, now);
    else if (g.phase === 'guess') settle(g, 'pass', now); else if (g.phase === 'reveal') next(g, now); else return false; g.seq++; return true;
  }
  function tick(g, now) { if (g.phase === 'over' || !g.until || now < g.until) return false; return advance(g, now); }
  function pending(g) { if (g.phase === 'pick' || g.phase === 'guess') return [g.who]; if (g.phase === 'write') return writers(g).filter(function (w) { return cluesOf(g, w).length < need(g); }); if (g.phase === 'check') return writers(g).filter(function (w) { return !g.players[w].bot && g.done.indexOf(w) < 0; }); return []; }
  function decider(g) { return g.phase === 'pick' || g.phase === 'guess' ? g.who : null; }
  return { newGame: newGame, act: act, tick: tick, pending: pending, decider: decider, forceNext: advance, writers: writers, cluesOf: cluesOf, need: need, alive: alive, hits: hits, clueErr: clueErr, setRandom: setRandom, shuffle: shuffle, MODES: MODES, OPT: OPT, MAXL: MAXL, GOAL: GOAL };
})();
if (typeof module !== 'undefined') module.exports = SEEngine;
