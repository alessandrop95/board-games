/* ===== Sussurri: giocatori automatici =====
   Il fantasma risponde con l'associazione dell'oggetto. Il medium tiene il conto degli oggetti compatibili con le lettere viste
   (delle sue domande sa il gruppo, di quelle degli altri no) e con i tentativi sbagliati. Non guarda mai l'oggetto segreto. */
var SUBot = (function () {
  var E = (typeof SUEngine !== 'undefined') ? SUEngine : require('./engine.js'), D = (typeof SUData !== 'undefined') ? SUData : require('./data.js');
  D.O.forEach(function (o) { o.n = E.letters(o.w); o.an = o.a.map(E.letters); });
  function scores(g, t) {
    return D.O.map(function (o) {
      var s = 0, m = 0; g.asks.forEach(function (a) { if (!a.s) return; var x = E.shown(a), c = D.Q[a.q].c, hit = a.t === t || a.cat ? o.an[c].indexOf(x) === 0 : o.an.some(function (y) { return y.indexOf(x) === 0; }), w = Math.min(4, x.length) * (a.t === t || a.cat ? 1 : .35); if (hit) s += w; else { s -= w * .7; m++; } });
      if (g.tries.some(function (r) { var k = E.letters(r.w); return k === o.n || o.n.slice(0, r.n) !== k.slice(0, r.n) || (r.n < k.length && o.n.charAt(r.n) === k.charAt(r.n)); })) s -= 50; return { w: o.w, s: s, m: m };
    }).sort(function (a, b) { return b.s - a.s; });
  }
  function sure(S) { return S[0].s >= 5 && S[0].s - S[1].s >= 1.5; }
  function decide(g, p) {
    var t = g.players[p].team; if (t !== g.t) return null; var gh = g.ghost[t] === p;
    if (g.phase === 'answer' && gh) { var o = D.O.filter(function (x) { return x.w === g.obj; })[0], w = o.a[D.Q[E.cur(g).q].c]; return { a: 'answer', t: w }; }
    if (gh) return null; var M = E.mediums(g, t), human = M.some(function (q) { return !g.players[q].bot; }); if (human || M[0] !== p) return null;
    if (g.phase === 'ask') { var done = g.asks.filter(function (a) { return a.t === t; }).map(function (a) { return D.Q[a.q].c; }), H = g.hands[t], F = H.filter(function (q) { return done.indexOf(D.Q[q].c) < 0; }), pref = [6, 4, 3, 5, 2, 7, 1, 0]; F = (F.length ? F : H).slice().sort(function (a, b) { return pref.indexOf(D.Q[a].c) - pref.indexOf(D.Q[b].c); }); return { a: 'ask', q: F[Math.random() < .75 ? 0 : Math.min(1, F.length - 1)] }; }
    var S = scores(g, t); if (g.phase === 'spell') { var a = E.cur(g); return a.s >= (g.nt === 1 ? 4 : 3) + (a.q % 3) ? { a: 'enough' } : null; }
    if (g.phase === 'guess') {
      // come una persona: vuole almeno tre risposte sue e ogni tanto esita o si confonde con un oggetto simile
      var own = g.asks.filter(function (a) { return a.t === t && a.s; }).length, last = g.nt === 1 && g.breath <= 0;
      if (!last && (own < 3 || !sure(S) || Math.random() < .35)) return { a: 'pass' };
      var near = S.filter(function (x) { return x.s > 0 && x.s >= S[0].s - 3; }); return { a: 'guess', t: (near.length > 1 && Math.random() < .3 ? near[1] : S[0]).w };
    }
    return null;
  }
  return { decide: decide, scores: scores };
})();
if (typeof module !== 'undefined') module.exports = SUBot;
