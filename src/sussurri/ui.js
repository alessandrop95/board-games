/* ===== Sussurri: impostazioni del tavolo ===== */
var E = SUEngine, BOT = SUBot, ART = SUArt, RU = SURules, IC = ART.icon;
function isCoop(d) { return (d.opts || {}).mode === 'coop'; }
function leadOf(d, t) { var L = d.seats.filter(function (s) { return isCoop(d) || (s.team || 0) === t; }); return L.filter(function (s) { return s.lead; })[0] || L.filter(function (s) { return !s.bot; })[0] || L[0] || null; }
var CFG = {
  key: 'su', name: 'Sussurri', min: 2, max: 10, rule2: 'turn', confetti: ['#ffc861', '#efe8ff', '#7fe0cd', '#ff9f6b', '#b98ae0'],
  teamColors: ['#ffa95c', '#66dcc6'], teamNames: ['Soffitta', 'Cantina'],
  botNames: ['Zia Ofelia', 'Conte Nebbia', 'Lady Bruma', 'Barone Tarlo', 'Miss Fruscio', 'Don Cigolio', 'Madama Eco', 'Nonno Ragnatela', 'Dama Bianca'],
  kicker: 'Una lettera alla volta', tag: 'Fate domande segrete al vostro fantasma per scoprire l’oggetto della villa. Le sue risposte le leggono tutti: fermatelo appena avete capito. A squadre da 4 a 10, o tutti insieme anche in 2.',
  hero: function () { return ART.hero(); },
  teams: function (d) { return isCoop(d) ? 1 : 2; },
  defaults: function (o) { if (o.mode == null) o.mode = 'teams'; if (o.goal == null) o.goal = 2; if (o.timer == null) o.timer = 0; if (o.breath == null) o.breath = 24; },
  setOpt: function (o, op) { if (E.MODES.indexOf(op.mode) >= 0) o.mode = op.mode; ['timer', 'goal', 'breath'].forEach(function (k) { if (op[k] != null && E.OPT[k].indexOf(+op[k]) >= 0) o[k] = +op[k]; }); },
  canStart: function (d) { if (isCoop(d)) return null; return teamCount(d, 0) < 2 || teamCount(d, 1) < 2 ? 'Servono almeno 2 giocatori per squadra. In 2 o 3 scegliete «Una squadra sola».' : null; },
  op: function (doc, from, op, isHost) {
    if (op.t !== 'lead') return null; if (doc.phase !== 'lobby') return { changed: false };
    var s = doc.seats.filter(function (x) { return x.uid === op.uid; })[0], me = doc.seats.filter(function (x) { return x.uid === from; })[0], co = isCoop(doc); if (!s) return { changed: false };
    if (!isHost && (!me || (!co && (me.team || 0) !== (s.team || 0)))) return { err: 'Il fantasma lo sceglie la sua squadra.' };
    doc.seats.forEach(function (x) { if (co || (x.team || 0) === (s.team || 0)) x.lead = x === s; }); return {};
  },
  seatInfo: function (d, s) { var l = leadOf(d, s.team || 0); return l && l.uid === s.uid ? '<br><b class="good">primo fantasma</b>' : ''; },
  seatBtn: function (d, s, i, isHost) {
    var l = leadOf(d, s.team || 0), my = d.seats.filter(function (x) { return x.uid === Net.uid; })[0]; if (l && l.uid === s.uid) return '';
    return isHost || (my && (isCoop(d) || (my.team || 0) === (s.team || 0))) ? '<button class="chip" data-act="lead" data-uid="' + esc(s.uid) + '" aria-label="Fai cominciare ' + esc(s.nick) + ' da fantasma">' + IC('ghost') + '</button>' : '';
  },
  options: function (d, isHost) {
    var o = d.opts || {}, coop = isCoop(d);
    if (!isHost) return '<p class="lead">' + (coop ? '<b>Una squadra sola</b>: 3 oggetti e ' + o.breath + ' lettere di fiato per ognuno.' : '<b>Due squadre</b>: vince chi scopre prima ' + (o.goal === 1 ? '1 oggetto.' : o.goal + ' oggetti.')) + ' ' + (o.timer ? 'Tempo: <b>' + o.timer + ' secondi</b>.' : 'Senza limite di tempo.') + '</p>';
    return selOpt('opt-mode', 'Come si gioca', coop ? 'Tutti contro la villa. Anche in 2.' : 'Soffitta contro Cantina.', o.mode || 'teams', [['teams', 'Due squadre'], ['coop', 'Una squadra sola']]) +
      (coop ? selOpt('opt-breath', 'Fiato del fantasma', 'Quante lettere può scrivere per ogni oggetto.', o.breath || 24, [[30, 'Facile: 30'], [24, 'Normale: 24'], [18, 'Difficile: 18']]) : selOpt('opt-goal', 'Oggetti per vincere', 'A ogni oggetto cambia il fantasma.', o.goal || 2, [[1, '1'], [2, '2'], [3, '3']])) +
      selOpt('opt-timer', 'Tempo per ogni mossa', 'Se il fantasma non risponde, perde il turno.', o.timer || 0, [[0, 'Libero'], [60, '60 s'], [90, '90 s']]);
  },
  duration: function (d) { return 'Dura circa ' + (isCoop(d) ? 15 : [0, 10, 20, 30][(d.opts || {}).goal || 2]) + ' minuti.'; },
  drive: function (g) { E.pending(g).forEach(function (p) { if (g.players[p].bot && BOT.decide(g, p)) botStep(p, g.phase === 'spell' ? 350 : 2300, g.phase + (g.phase === 'spell' ? E.cur(g).s : '')); }); },
  playerSub: function (g, i) { var P = g.players[i]; return (g.nt > 1 ? tname(P.team) + ' · ' : '') + (g.ghost[P.team] === i ? 'fantasma' : 'medium') + ' · ' + P.hits + (P.hits === 1 ? ' oggetto scoperto' : ' oggetti scoperti'); },
  overHead: function (g, me) {
    var iw = g.winners.indexOf(me) >= 0;
    if (g.nt === 1) return '<h2>' + (g.won ? 'La villa è libera!' : 'I fantasmi restano') + '</h2><p class="lead">Avete scoperto ' + g.pts[0] + ' oggetti su ' + g.hist.length + '.</p>';
    return '<h2>' + (g.team == null ? 'Pareggio' : iw ? 'Avete vinto!' : 'Vince la ' + tname(g.team)) + '</h2><p class="score-big"><b style="color:' + tcol(0) + '">' + g.pts[0] + '</b> a <b style="color:' + tcol(1) + '">' + g.pts[1] + '</b></p>';
  },
  overTable: function (g) { return '<table class="tab"><tr><th>Oggetto</th><th>Scoperto da</th><th>Domande</th></tr>' + g.hist.map(function (h) { return '<tr><td><b>' + esc(h.w) + '</b></td><td' + (h.t != null && g.nt > 1 ? ' style="color:' + tcol(h.t) + '"' : '') + '>' + (h.t == null ? 'nessuno' : g.nt > 1 ? tname(h.t) : 'voi') + '</td><td>' + h.n + '</td></tr>'; }).join('') + '</table>'; },
  intro: [['Benvenuti nella villa', 'goal'], ['Come va un turno', 'turn'], ['Dire l’oggetto', 'guess'], ['Due aiuti', 'peek']]
};
Coach.setup({ bots: 3, startText: 'Vuoi vedere come funziona? Prova una partita con i giocatori automatici.',
  myTurn: function (g, me) { return E.pending(g).indexOf(me) >= 0; },
  tip: function (g, me) {
    if (me < 0) return null; var t = g.players[me].team, gh = g.ghost[t] === me; if (t !== g.t) return null;
    if (g.phase === 'ask' && !gh) return 'Tocca <b>una domanda</b>: gli avversari vedranno la risposta, ma non la domanda.';
    if (g.phase === 'answer' && gh) return 'Rispondi con <b>una parola</b> che si capisca dalle prime lettere. Pensa a <b>' + esc(g.obj) + '</b>.';
    if (g.phase === 'spell' && !gh) return 'Appena capisci la parola tocca <b>Basta!</b>, così gli altri non la leggono tutta.';
    if (g.phase === 'guess' && !gh) return 'Hai un’idea? Scrivi l’oggetto. Se non sei sicuro, <b>passa</b>.'; return null;
  } });
Score.setup({ game: 'sussurri', result: function (g) { if (!g.final) return null; return g.players.map(function (P, i) { return { won: g.winners.indexOf(i) >= 0, place: g.final.place[i], score: g.final.score[i] }; }); } });
Turns.setup({ decider: function (g) { return E.decider(g); }, onTimeout: function () { return false; } });
Net.setLobbyInfo(function (d) { return { max: 10, note: isCoop(d) ? 'una squadra sola' : 'a squadre' }; });
