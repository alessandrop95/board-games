/* ===== Senza eco: impostazioni del tavolo ===== */
var E = SEEngine, BOT = SEBot, ART = SEArt, RU = SERules, IC = ART.icon;
function turns(o, n) { return o.mode === 'gara' ? Math.max(1, Math.round((o.words || 9) / Math.max(1, n))) * n : o.words || 9; }
var CFG = {
  key: 'se', name: 'Senza eco', min: 3, max: 10, rule2: 'turn', confetti: ['#ff8f7a', '#6fe0c2', '#ffd36b', '#a99bff', '#ffffff'],
  botNames: ['Sussurro', 'Tamburo', 'Flauto', 'Campana', 'Fischio', 'Ronzio', 'Brusio', 'Rimbombo', 'Trillo'],
  kicker: 'Una parola, tanti indizi', tag: 'Scrivi un indizio per far indovinare la parola a chi ascolta. Ma se un altro scrive lo stesso, fate eco e sparite tutti e due. Da 3 a 10 giocatori, tutti insieme o in gara.',
  hero: function () { return ART.hero(); },
  defaults: function (o) { if (o.mode == null) o.mode = 'coop'; if (o.words == null) o.words = 9; if (o.timer == null) o.timer = 60; },
  setOpt: function (o, op) { if (E.MODES.indexOf(op.mode) >= 0) o.mode = op.mode; ['words', 'timer'].forEach(function (k) { if (op[k] != null && E.OPT[k].indexOf(+op[k]) >= 0) o[k] = +op[k]; }); },
  options: function (d, isHost) {
    var o = d.opts || {}, n = d.seats.length;
    if (!isHost) return '<p class="lead">' + (o.mode === 'gara' ? '<b>Gara</b>: punti a chi indovina e a chi lo aiuta.' : '<b>Tutti insieme</b>: contate quante parole indovinate.') + ' Parole: <b>' + turns(o, n) + '</b>. ' + (o.timer ? 'Tempo per scrivere: <b>' + o.timer + ' secondi</b>.' : 'Senza limite di tempo.') + '</p>';
    return selOpt('opt-mode', 'Come si gioca', o.mode === 'gara' ? 'Punti a chi indovina e a chi lo ha aiutato.' : 'Un solo punteggio per tutto il tavolo.', o.mode || 'coop', [['coop', 'Tutti insieme'], ['gara', 'Gara']]) +
      selOpt('opt-words', 'Parole', o.mode === 'gara' && n > 2 ? 'Con ' + n + ' giocatori saranno ' + turns(o, n) + ', così ascoltate tutti lo stesso numero di volte.' : 'Quante parole in tutta la partita.', o.words || 9, [[6, '6'], [9, '9'], [12, '12']]) +
      selOpt('opt-timer', 'Tempo per scrivere', 'Vale anche per chi indovina.', o.timer == null ? 60 : o.timer, [[0, 'Libero'], [45, '45 s'], [60, '60 s'], [90, '90 s']]);
  },
  duration: function (d) { return 'Dura circa ' + Math.round(turns(d.opts || {}, d.seats.length) * 1.7) + ' minuti.'; },
  drive: function (g) {
    if (g.phase === 'pick' && g.players[g.who].bot) botStep(g.who, 1600);
    else if (g.phase === 'write') g.players.forEach(function (P, p) { if (P.bot && p !== g.who && E.cluesOf(g, p).length < E.need(g)) botStep(p, 1500 + Math.random() * 5000, 'c' + E.cluesOf(g, p).length); });
    else if (g.phase === 'guess' && g.players[g.who].bot) botStep(g.who, 4500);
  },
  playerSub: function (g, i) { var P = g.players[i]; return (g.opts.mode === 'gara' ? P.score + ' punti · ' : '') + P.hits + (P.hits === 1 ? ' parola indovinata' : ' parole indovinate') + ' · ' + (P.good === 1 ? '1 indizio utile' : P.good + ' indizi utili') + ''; },
  overScore: function (g, p) { return g.players[p].score + ' punti'; }, overLead: function (g) { return E.hits(g) + ' parole indovinate su ' + g.total + '.'; },
  overHead: null,
  overTable: function (g) {
    var best = g.players.map(function (P, i) { return i; }).sort(function (a, b) { return g.players[b].good - g.players[a].good; })[0], loud = g.players.map(function (P, i) { return i; }).sort(function (a, b) { return g.players[b].echo - g.players[a].echo; })[0];
    return '<div class="awards">' + (g.players[best].good ? '<div class="rbox"><b>L’indizio giusto</b><br>' + pname(g, best) + ': ' + (g.players[best].good === 1 ? '1 indizio utile' : g.players[best].good + ' indizi utili') + '</div>' : '') + (g.players[loud].echo ? '<div class="rbox"><b>L’eco più forte</b><br>' + pname(g, loud) + ': ' + g.players[loud].echo + ' indizi cancellati</div>' : '') + '</div>' +
      '<table class="tab"><tr><th>Parola</th><th>Chi ascoltava</th><th>Com’è andata</th></tr>' + g.hist.map(function (h) { return h.w ? '<tr><td><b>' + esc(h.w) + '</b></td><td>' + pname(g, h.p) + '</td><td class="' + (h.res === 'ok' ? 'good' : 'bad') + '">' + (h.res === 'ok' ? 'indovinata' : h.res === 'pass' ? 'passata' : '«' + esc(h.guess) + '»') + '</td></tr>' : '<tr><td class="muted">persa</td><td></td><td class="muted">per l’errore prima</td></tr>'; }).join('') + '</table>';
  },
  intro: [['Benvenuti in Senza eco', 'goal'], ['Come va un turno', 'turn'], ['Gli indizi validi', 'clue'], ['I punti', 'score']]
};
// tutti insieme: un titolo per il gruppo; in gara c'è il podio
Object.defineProperty(CFG, 'overHead', { get: function () { var g = G(); if (!g || g.opts.mode === 'gara') return null; return function (g) {
  var h = E.hits(g), r = h / g.total, t = r === 1 ? 'Sintonia perfetta!' : r >= .8 ? 'Vi leggete nel pensiero!' : g.won ? 'Ce l’avete fatta!' : r >= .4 ? 'Ci siete quasi' : 'Troppo eco stavolta';
  return '<h2>' + t + '</h2><p class="score-big"><b>' + h + '</b> su ' + g.total + '</p><p class="lead">' + (g.won ? 'Avete vinto tutti insieme.' : 'Per vincere servivano ' + Math.ceil(g.total * E.GOAL) + ' parole.') + '</p>';
}; } });
Coach.setup({ bots: 3, startText: 'Vuoi vedere come funziona? Prova una partita con i giocatori automatici.',
  myTurn: function (g, me) { return E.pending(g).indexOf(me) >= 0; },
  tip: function (g, me) {
    if (g.phase === 'pick') return me === g.who ? 'Tocca <b>una delle tre carte</b>: gli altri vedranno la parola, tu no.' : null;
    if (g.phase === 'write' && me !== g.who) return 'Scrivi una parola che faccia pensare a <b>' + esc(g.word) + '</b>, ma non la prima che verrebbe in mente a tutti.';
    if (g.phase === 'check' && me !== g.who) return 'Quelli barrati fanno eco e non si vedranno. Se va bene tocca <b>Va bene così</b>.';
    if (g.phase === 'guess' && me === g.who) return 'Che cosa hanno in comune questi indizi? <b>Scrivi la parola</b>, oppure passa.'; return null;
  } });
Score.setup({ game: 'eco', result: function (g) { if (!g.final) return null; return g.players.map(function (P, i) { return { won: g.winners.indexOf(i) >= 0, place: g.opts.mode === 'coop' ? (g.won ? 1 : 2) : g.final.place[i], score: g.final.score[i] }; }); } });
Turns.setup({ decider: function (g) { return E.decider(g); }, onTimeout: function () { return false; } });
Net.setLobbyInfo(function (d) { return { max: 10, note: (d.opts || {}).mode === 'gara' ? 'gara' : 'tutti insieme' }; });
