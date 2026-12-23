/* ===== Costellazioni: giocatori automatici =====
   Chi dà l'indizio cerca un'associazione comune a più stelle sue, lontana dal buco nero; chi cerca tocca le parole più vicine
   all'indizio. Se in squadra c'è una persona vera, l'automatico propone soltanto: la parola la tocca lei. */
var CSBot = (function () {
  var E = (typeof CSEngine !== 'undefined') ? CSEngine : require('./engine.js'), P = (typeof PAROLE !== 'undefined') ? PAROLE : require('../shared/parole.js');
  function clue(g, p) {
    var coop = g.opts.mode === 'coop', live = g.words.map(function (w, i) { return i; }).filter(function (i) { return !g.open[i]; });
    var mine = live.filter(function (i) { return g.key[i] === g.t && (!coop || g.own[i] === p); }), best = null, seen = {};
    var past = g.sky.map(function (s) { return P.norm(s.c); });
    mine.forEach(function (i) { P.tags(g.words[i]).forEach(function (t) {
      if (seen[t]) return; seen[t] = 1; if (E.clueErr(g, t) || past.indexOf(P.norm(t)) >= 0) return;
      var S = live.map(function (j) { return { i: j, v: P.link(t, g.words[j]) }; }), ok = S.filter(function (x) { return mine.indexOf(x.i) >= 0 && x.v >= .5; }), min = Math.min.apply(null, ok.map(function (x) { return x.v; }).concat(1));
      var bad = 0; S.forEach(function (x) { if (mine.indexOf(x.i) >= 0) return; var k = coop ? E.sees(g, p, x.i) : g.key[x.i]; if (coop && k === null) k = E.EMPTY; if (x.v >= min - .05) bad += k === E.HOLE ? 9 : k === E.EMPTY ? .45 : 1; else if (k === E.HOLE && x.v > .3) bad += 2; });
      var v = ok.length + ok.reduce(function (a, x) { return a + x.v; }, 0) * .2 - bad + Math.random() * .3; if (ok.length && (!best || v > best.v)) best = { v: v, t: t, n: Math.min(4, ok.length) };
    }); });
    return best && best.v > -5 ? { a: 'clue', t: best.t, n: best.n } : { a: 'clue', t: ['cielo', 'mistero', 'infinito', 'boh', 'forse'].filter(function (t) { return !E.clueErr(g, t); })[0] || 'chissà', n: 1 };
  }
  function rank(g, p) {
    var coop = g.opts.mode === 'coop';
    return g.words.map(function (w, i) { return { i: i, v: g.open[i] || (coop && g.own[i] === p) ? -1 : P.link(g.clue.t, w) + Math.random() * .04 }; }).filter(function (x) { return x.v >= 0; }).sort(function (a, b) { return b.v - a.v; });
  }
  function decide(g, p) {
    if (g.phase === 'clue' && p === E.captain(g)) return clue(g, p);
    if (g.phase !== 'guess') return null; var L = E.guessers(g); if (L.indexOf(p) < 0) return null;
    var human = L.some(function (q) { return !g.players[q].bot; }), R = rank(g, p), top = R[0], done = g.clue.n + 1 - g.left;
    if (human) return top && top.v > .3 && g.marks[p] == null ? { a: 'mark', i: top.i } : null;
    var first = L.map(function (q) { return { q: q, v: (rank(g, q)[0] || { v: -1 }).v }; }).sort(function (a, b) { return Math.round((b.v - a.v) * 5) || a.q - b.q; })[0]; if (first.q !== p) return null;
    if (!top || top.v < .3 || done >= g.clue.n) return done === 0 && top && top.v > .12 ? { a: 'open', i: top.i } : { a: 'stop' };
    return { a: 'open', i: top.i };
  }
  return { decide: decide, clue: clue };
})();
if (typeof module !== 'undefined') module.exports = CSBot;
