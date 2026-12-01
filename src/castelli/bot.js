/* ===== Castelli di sabbia: giocatori automatici =====
   Per ogni spiaggia stimano quanta sabbia avrà l'avversario più forte (quella che ha già più quella che probabilmente
   aggiungerà: di più dove le conchiglie valgono di più) e quanti secchielli servono per superarlo. Poi scelgono la
   combinazione di spiagge che rende più conchiglie con 10 secchielli (le provano tutte: sono solo 32). Quello che
   avanza va come margine sulle spiagge scelte o, se non è l'ultimo round, come scorta su quelle che l'onda non tocca. */
var CSBot = (function () {
  var E = (typeof CSEngine !== 'undefined') ? CSEngine : require('./engine.js');
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }
  var ADD = [0, .4, 1, 2, 3, 4];   // quanta sabbia ci si aspetta che aggiunga l'avversario più forte, per valore della spiaggia
  function bold(p) { return .8 + ((p * 37) % 7) / 7 * .5; }   // da 0,8 a 1,3: quanto si aspetta che gli altri spingano
  function decide(g, p) {
    var P = g.players[p]; if (!P || g.phase !== 'build' || P.put != null) return null;
    var n = g.players.length, NB = E.NB, last = g.round >= g.opts.rounds;
    var need = [], my = [];
    for (var b = 0; b < NB; b++) {
      var S = g.sand[b], opp = 0;
      S.forEach(function (v, q) { if (q !== p && v > opp) opp = v; });
      my.push(S[p]);
      var e = ADD[g.val[b]] * (1 + .08 * (n - 2)) * bold(p);
      var est = opp + Math.round(e * (.75 + .5 * hash(g.round + ':' + p + ':' + b)));
      need.push(Math.max(0, est - S[p] + 1));
    }
    // la combinazione migliore di spiagge
    var best = null;
    for (var m = 1; m < (1 << NB); m++) {
      var cost = 0, val = 0;
      for (var k = 0; k < NB; k++) if (m & (1 << k)) { cost += need[k]; val += g.val[k]; }
      if (cost > E.BUCKETS) continue;
      if (!best || val > best.val || (val === best.val && cost < best.cost)) best = { m: m, val: val, cost: cost };
    }
    var s = [0, 0, 0, 0, 0], left = E.BUCKETS;
    if (best) for (var c = 0; c < NB; c++) if (best.m & (1 << c)) { s[c] = need[c]; left -= need[c]; }
    // margine sulle spiagge scelte, dalla più ricca
    var chosen = [0, 1, 2, 3, 4].filter(function (i) { return best && (best.m & (1 << i)); }).sort(function (a, b) { return g.val[b] - g.val[a]; });
    var marg = last ? 99 : 1 + Math.floor(hash('m' + g.round + p) * 2);
    for (var r = 0; r < marg && left > 0 && chosen.length; r++) chosen.forEach(function (i) { if (left > 0) { s[i]++; left--; } });
    // scorta per i round dopo, dove l'onda non arriva (meglio dove sono già indietro: lì la sabbia resta)
    var keep = [0, 1, 2, 3, 4].filter(function (i) { return i !== g.wave && s[i] === 0; }).sort(function (a, b) { return my[b] - my[a] || hash('k' + g.round + p + a) - hash('k' + g.round + p + b); });
    if (!keep.length) keep = [0, 1, 2, 3, 4].filter(function (i) { return i !== g.wave; });
    for (var k2 = 0; left > 0; k2++) { s[keep[k2 % keep.length]]++; left--; }
    return { a: 'build', s: s };
  }
  return { decide: decide };
})();
if (typeof module !== 'undefined') module.exports = CSBot;
