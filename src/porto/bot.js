/* ===== Il Porto: giocatori automatici =====
   Per ogni nave guardano come cambierebbe il loro magazzino: quanto si avvicinano agli ordini sul banco (un ordine
   che diventa consegnabile vale tutti i suoi punti, uno a cui manca poco ne vale una parte), quante merci
   butterebbero per il magazzino pieno, e se lasciare quella nave permetterebbe al prossimo giocatore di consegnare
   subito un ordine ricco. Poi consegnano l'ordine che vale di più. */
var POBot = (function () {
  var E = (typeof POEngine !== 'undefined') ? POEngine : require('./engine.js');
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }
  function missing(store, need) { var m = 0; for (var k = 0; k < E.NG; k++) m += Math.max(0, need[k] - store[k]); return m; }
  // quanto vale un magazzino rispetto agli ordini sul banco
  function worth(g, store) {
    var best = 0, total = 0;
    g.row.forEach(function (O) { var m = missing(store, O.need), v = O.pts / (1 + m * 1.3); total += v; if (v > best) best = v; });
    return best + total * .25;
  }
  function after(store, cargo) {
    var s = store.slice(), lost = 0;
    for (var k = 0; k < E.NG; k++) s[k] += cargo[k];
    while (E.sum(s) > E.CAP) { var mx = 0; for (var k2 = 1; k2 < E.NG; k2++) if (s[k2] > s[mx]) mx = k2; s[mx]--; lost++; }
    return { s: s, lost: lost };
  }
  function decide(g, p) {
    if (g.phase === 'over' || g.turn !== p) return null;
    var P = g.players[p];
    if (g.phase === 'deliver') {
      var can = E.deliverable(g, p); if (!can.length) return { a: 'pass' };
      can.sort(function (a, b) { return g.row[b].pts - g.row[a].pts; });
      return { a: 'order', i: can[0] };
    }
    var base = worth(g, P.store), nx = (g.turn + 1) % g.players.length, best = null;
    g.docks.forEach(function (S, i) {
      var r = after(P.store, S.cargo), v = worth(g, r.s) - base - r.lost * .4 + E.sum(S.cargo) * .05;
      // non lasciare al prossimo la nave che gli fa consegnare subito un ordine ricco
      var deny = 0;
      g.docks.forEach(function (T, j) {
        if (j === i) return;
        var q = after(g.players[nx].store, T.cargo).s, top = 0;
        g.row.forEach(function (O) { if (E.canPay(q, O.need) && !E.canPay(g.players[nx].store, O.need)) top = Math.max(top, O.pts); });
        deny = Math.max(deny, top);
      });
      v -= deny * .15;
      v += (hash(g.turnN + ':' + p + ':' + i) - .5) * .3;
      if (!best || v > best.v) best = { i: i, v: v };
    });
    // il mercato, se rende di più (soprattutto quando fa consegnare subito un ordine)
    for (var gv = 0; gv < E.NG; gv++) if (P.store[gv] >= 2) for (var gt = 0; gt < E.NG; gt++) if (gt !== gv) {
      var s2 = P.store.slice(); s2[gv] -= 2; s2[gt]++;
      var now = 0; g.row.forEach(function (O) { if (E.canPay(s2, O.need)) now = Math.max(now, O.pts); });
      var v2 = worth(g, s2) - base - .6 + (now ? .5 : 0);
      if (v2 > best.v) best = { trade: [gv, gt], v: v2 };
    }
    if (best.trade) return { a: 'trade', give: best.trade[0], get: best.trade[1] };
    return { a: 'ship', i: best.i };
  }
  return { decide: decide };
})();
if (typeof module !== 'undefined') module.exports = POBot;
