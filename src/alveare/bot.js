/* ===== Alveare: giocatori automatici =====
   Provano ogni cella libera: punti presi subito chiudendo fiori, quanto si rafforzano intorno ai fiori ancora
   aperti (conta di più dove mancano poche celle), quanto cresce il proprio favo. Poi tolgono quello che il giocatore
   dopo potrebbe prendersi subito chiudendo un fiore che la mossa ha lasciato con una sola cella libera. */
var AVBot = (function () {
  var E = (typeof AVEngine !== 'undefined') ? AVEngine : require('./engine.js');
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }
  function emptyAround(g, j) { return E.neighbors(g, j).filter(function (k) { var c = g.cells[k]; return !c.f && c.o < 0; }).length; }
  // quanto guadagna subito chi posa in i (simulando la mossa)
  function gainAt(g, i, p) {
    g.cells[i].o = p; var tot = 0;
    E.neighbors(g, i).forEach(function (j) { var F = g.cells[j]; if (F.f && !F.won && E.closed(g, j)) tot += E.award(g, j).gain[p]; });
    g.cells[i].o = -1; return tot;
  }
  function value(g, i, p) {
    var v = gainAt(g, i, p), nx = (p + 1) % g.players.length;
    g.cells[i].o = p;
    E.neighbors(g, i).forEach(function (j) {
      var F = g.cells[j]; if (!F.f || F.won || E.closed(g, j)) return;
      var cnt = E.around(g, j), mine = cnt[p], other = 0; cnt.forEach(function (c, q) { if (q !== p && c > other) other = c; });
      var e = emptyAround(g, j);
      v += F.f * (mine > other ? 1.2 : mine === other ? .7 : .3) / (e + 1);
      if (e === 1) {   // il prossimo potrebbe chiuderlo: quanto prenderebbe lui
        var last = E.neighbors(g, j).filter(function (k) { var c = g.cells[k]; return !c.f && c.o < 0; })[0];
        v -= gainAt(g, last, nx) * .8;
      }
    });
    var own = E.neighbors(g, i).filter(function (k) { return g.cells[k].o === p; }).length;
    g.cells[i].o = -1;
    return v + own * .25;
  }
  function decide(g, p) {
    if (g.phase !== 'play' || g.turn !== p) return null;
    var best = null;
    E.free(g).forEach(function (i) {
      var v = value(g, i, p) + hash(g.turnN + ':' + p + ':' + i) * .2;
      if (!best || v > best.v) best = { i: i, v: v };
    });
    return best ? { a: 'bee', i: best.i } : null;
  }
  return { decide: decide };
})();
if (typeof module !== 'undefined') module.exports = AVBot;
