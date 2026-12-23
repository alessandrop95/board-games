/* ===== Giradischi: giocatori automatici =====
   Si ricordano l'anno di una canzone con qualche errore, come una persona, e sfidano se avrebbero scelto un altro posto. */
var GDBot = (function () {
  var E = (typeof GDEngine !== 'undefined') ? GDEngine : require('./engine.js');
  // un errore che resta lo stesso per la stessa canzone e lo stesso giocatore
  function guess(g, p) { var x = Math.sin(g.song * 12.9898 + p * 78.233 + g.players[p].uid.length) * 43758.5453, r = x - Math.floor(x), y = Math.sin(g.song * 39.425 + p * 11.135) * 24634.6345, q = y - Math.floor(y); return E.year(g.song) + Math.round((r + q - 1) * 13); }
  function slot(line, y) { var s = 0; while (s < line.length && E.year(line[s]) <= y) s++; return s; }
  function decide(g, p) {
    var L = g.players[g.turn].line; if (g.phase === 'place' && p === g.turn) return { a: 'place', s: slot(L, guess(g, p)) };
    if (g.phase === 'contest' && E.canContest(g, p)) { var s = slot(L, guess(g, p)); return s !== g.slot && !g.bids.some(function (b) { return b.s === s; }) && Math.random() < .55 ? { a: 'contest', s: s } : { a: 'pass' }; }
    return null;
  }
  return { decide: decide };
})();
if (typeof module !== 'undefined') module.exports = GDBot;
