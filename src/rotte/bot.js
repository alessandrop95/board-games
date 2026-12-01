/* ===== Rotte di vento: giocatori automatici =====
   Provano ogni direzione, con e senza ciascuna carta (e con la virata ogni seconda direzione), simulando la rotta
   sulla mappa: tengono quella che li porta più avanti (boe girate, poi meno strada verso il prossimo obiettivo).
   Una carta si gioca solo se fa guadagnare davvero: tenerla ha un piccolo valore. */
var RVBot = (function () {
  var E = (typeof RVEngine !== 'undefined') ? RVEngine : require('./engine.js');
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }
  function sim(g, P, d, c, d2) {
    var Q = { pos: P.pos.slice(), next: P.next, done: 0 }, path = [];
    E.sail(g, Q, d, E.speed(d, g.wind, c), path);
    if (c === 'virata' && !Q.done) E.sail(g, Q, d2, 1, path);
    if (Q.done) return 5000;
    return E.progress(Q);
  }
  function decide(g, p) {
    var P = g.players[p]; if (!P || g.phase !== 'plan' || P.plan) return null;
    var best = null, cards = [null].concat(P.hand.filter(function (c, i) { return P.hand.indexOf(c) === i; }));
    for (var d = 0; d < 6; d++) cards.forEach(function (c) {
      var opts = c === 'virata' ? [0, 1, 2, 3, 4, 5].filter(function (x) { return x !== d && E.angle(x, g.wind) !== 3; }) : [null];
      opts.forEach(function (d2) {
        if (!E.speed(d, g.wind, c)) return;
        var v = sim(g, P, d, c, d2) - (c ? .6 : 0) + hash(g.round + ':' + p + ':' + d + ':' + c + ':' + d2) * .1;
        if (!best || v > best.v) best = { v: v, m: { a: 'sail', d: d, c: c, d2: d2 } };
      });
    });
    return best ? best.m : { a: 'sail', d: E.auto(g, p).d };
  }
  return { decide: decide };
})();
if (typeof module !== 'undefined') module.exports = RVBot;
