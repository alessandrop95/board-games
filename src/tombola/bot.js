/* ===== Tombola: giocatori automatici =====
   Le cartelle si segnano da sole; se i premi si chiamano a voce, chiamano quando ce l'hanno. Se tengono il tabellone
   i numeri li estrae l'host al posto loro. */
var TOBot = (function () {
  var E = (typeof TOEngine !== 'undefined') ? TOEngine : require('./engine.js');
  function decide(g, p) {
    if (g.phase !== 'play') return null;
    if (g.opts.play === 'shout') {
      var k = E.curKind(g), A = E.open(g);
      if (k && !(A && A.who.some(function (w) { return w.p === p; })) && E.holds(g, p, k).length) return { a: 'shout' };
    }
    return null;
  }
  return { decide: decide };
})();
if (typeof module !== 'undefined') module.exports = TOBot;
