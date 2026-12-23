/* ===== Senza eco: giocatori automatici =====
   Scrivono un'associazione della parola (più spesso le prime, che sono le più forti) e indovinano guardando solo gli indizi. */
var SEBot = (function () {
  var E = (typeof SEEngine !== 'undefined') ? SEEngine : require('./engine.js'), P = (typeof PAROLE !== 'undefined') ? PAROLE : require('../shared/parole.js');
  function clue(g, p) {
    var T = P.tags(g.word).filter(function (t) { return !E.clueErr(g, p, t); }); if (!T.length) return null;
    var w = T.map(function (t, i) { return 1 / (1 + i * .35); }), s = w.reduce(function (a, b) { return a + b; }, 0), r = Math.random() * s;
    for (var i = 0; i < T.length; i++) { r -= w[i]; if (r <= 0) return T[i]; } return T[T.length - 1];
  }
  function guess(g) {
    var C = E.alive(g).map(function (c) { return c.t; }), old = g.used.slice(0, -1); if (!C.length) return null;
    var S = P.L.filter(function (e) { return old.indexOf(e.w) < 0; }).map(function (e) { return { w: e.w, s: C.reduce(function (a, c) { return a + P.link(c, e.w); }, 0) / C.length }; }).filter(function (x) { return x.s > 0 && !C.some(function (c) { return P.near(c, x.w); }); }).sort(function (a, b) { return b.s - a.s; });
    return S[0] && S[0].s >= .5 && (!S[1] || S[0].s - S[1].s > .05 || Math.random() < .5) ? S[0].w : null;
  }
  function decide(g, p) {
    if (g.phase === 'pick' && p === g.who) return { a: 'pick', i: Math.floor(Math.random() * 3) };
    if (g.phase === 'write' && p !== g.who && E.cluesOf(g, p).length < E.need(g)) { var t = clue(g, p); return t ? { a: 'clue', t: t } : null; }
    if (g.phase === 'guess' && p === g.who) { var w = guess(g); return w ? { a: 'guess', t: w } : { a: 'pass' }; }
    return null;
  }
  return { decide: decide, clue: clue, guess: guess };
})();
if (typeof module !== 'undefined') module.exports = SEBot;
