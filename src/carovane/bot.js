/* ===== Carovane: giocatori automatici =====
   Stimano quanto è probabile che ogni cammello arrivi primo o secondo (più è avanti e più la corsa è vicina alla
   fine, più conta il vantaggio). Una scommessa vale il suo numero se il cammello vince, 1 se arriva secondo, −1
   altrimenti. Provano ogni carta della mano e ogni scommessa ancora libera e scelgono quella che fa crescere di più
   il valore delle loro scommesse; senza scommesse, aspettano qualche turno che la corsa si delinei. */
var CVBot = (function () {
  var E = (typeof CVEngine !== 'undefined') ? CVEngine : require('./engine.js');
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }
  // probabilità di arrivare primo e secondo, stimate dalle posizioni
  function odds(pos, stamp) {
    var lead = Math.max.apply(null, pos), left = E.GOAL - lead, T = 1.2 + left / 3.2;
    var w = pos.map(function (x, c) { return Math.exp((x + stamp[c] * 1e-3) / T); }), tot = w.reduce(function (a, b) { return a + b; }, 0);
    var p1 = w.map(function (x) { return x / tot; });
    var p2 = p1.map(function (q, c) { var s = 0; p1.forEach(function (pw, o) { if (o !== c) s += pw * q / (1 - pw); }); return s; });
    return { p1: p1, p2: p2 };
  }
  function ev(c, v, o) { return v * o.p1[c] + o.p2[c] - (1 - o.p1[c] - o.p2[c]); }
  function mine(P, o) { return P.bets.reduce(function (a, b) { return a + ev(b.c, b.v, o); }, 0); }
  function decide(g, p) {
    if (g.phase !== 'play' || g.turn !== p) return null;
    var P = g.players[p], o = odds(g.pos, g.stamp), base = mine(P, o), best = null;
    P.hand.forEach(function (id) {
      var C = E.DECK[id], pos = g.pos.slice(), st = g.stamp.slice();
      pos[C.c] = Math.max(0, Math.min(E.GOAL, pos[C.c] + C.s)); st[C.c] = g.stampN + 1;
      var o2 = odds(pos, st), v = mine(P, o2) - base;
      // con un solo cammello al traguardo la corsa finisce: conta solo il risultato vero
      if (pos[C.c] >= E.GOAL) { var rk = [0, 1, 2, 3, 4].sort(function (a, b) { return pos[b] - pos[a] || st[b] - st[a]; }); v = P.bets.reduce(function (a, b) { return a + E.betValue(rk, b.c, b.v); }, 0) - base; }
      v += (hash(g.turnN + ':' + p + ':' + id) - .5) * .05;
      if (!best || v > best.v) best = { a: { a: 'play', id: id }, v: v };
    });
    var lead = Math.max.apply(null, g.pos), early = lead < 4 ? .35 : 0;
    for (var c = 0; c < E.NC; c++) {
      var st2 = g.bets[c]; if (!st2.length) continue;
      var e = ev(c, st2[0], o) - early - P.bets.length * .15;
      if (e > (best ? best.v : -9) && e > .25) best = { a: { a: 'bet', c: c }, v: e };
    }
    return best.a;
  }
  return { decide: decide, odds: odds };
})();
if (typeof module !== 'undefined') module.exports = CVBot;
