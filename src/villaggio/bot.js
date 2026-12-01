/* ===== Villaggio: giocatori automatici =====
   Valutano ogni posto libero: le risorse valgono di più se avvicinano un edificio della fila (soprattutto quelli
   che rendono tanti punti per risorsa); al cantiere scelgono l'edificio con più punti, contando le botteghe per i
   round che restano; il municipio vale il punto e il primo posto del prossimo round. */
var VGBot = (function () {
  var E = (typeof VGEngine !== 'undefined') ? VGEngine : require('./engine.js');
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }
  function missing(r, c) { var m = 0; for (var k = 0; k < E.NR; k++) m += Math.max(0, c[k] - r[k]); return m; }
  function bval(g, b) { var left = g.opts.rounds - g.round; return b.p + (b.inc >= 0 ? left * .9 : 0); }
  function worth(g, r) {
    var best = 0, tot = 0;
    g.row.forEach(function (id) { var b = E.B[id], v = bval(g, b) / (1 + missing(r, b.c) * 1.4); tot += v; if (v > best) best = v; });
    return best + tot * .2 + E.sum(r) / 3 * .35;
  }
  function decide(g, p) {
    if (g.phase !== 'play' || g.turn !== p) return null;
    var P = g.players[p], base = worth(g, P.res), best = null;
    E.legal(g, p).forEach(function (i) {
      var S = g.spots[i], mv = { a: 'place', l: i }, v;
      if (S.k === 'cantiere') {
        var bb = null;
        g.row.forEach(function (id) { var b = E.B[id]; if (!E.canPay(P.res, b.c)) return; var r = P.res.slice(); for (var k = 0; k < E.NR; k++) r[k] -= b.c[k]; var x = bval(g, b) + worth(g, r) - base; if (!bb || x > bb.v) bb = { id: id, v: x }; });
        mv.b = bb.id; v = bb.v + .5;
      } else if (S.k === 'mercato') {
        var br = null;
        for (var r = 0; r < E.NR; r++) { var q = P.res.slice(); q[r]++; var x2 = worth(g, q) - base; if (!br || x2 > br.v) br = { r: r, v: x2 }; }
        mv.r = br.r; v = br.v;
      } else if (S.k === 'municipio') v = 1 + (g.round < g.opts.rounds ? .4 : 0);
      else { var q2 = P.res.slice(); for (var k2 = 0; k2 < E.NR; k2++) q2[k2] += S.g[k2]; v = worth(g, q2) - base; }
      v += hash(g.turnN + ':' + p + ':' + i) * .15;
      if (!best || v > best.v) best = { mv: mv, v: v };
    });
    return best ? best.mv : null;
  }
  return { decide: decide };
})();
if (typeof module !== 'undefined') module.exports = VGBot;
