/* ===== Giradischi: impostazioni del tavolo ===== */
var E = GDEngine, BOT = GDBot, ART = GDArt, RU = GDRules, IC = ART.icon;
function audioOf(d) { return (d.opts || {}).audio || 'dj'; }
function toks(n) { return '<span class="toks" aria-label="' + n + (n === 1 ? ' gettone' : ' gettoni') + '">' + IC('token') + n + '</span>'; }
var PACKN = { mix: 'italiane e internazionali', ita: 'italiane', int: 'internazionali' };
var CFG = {
  key: 'gd', name: 'Giradischi', min: 2, max: 10, rule2: 'turn', seenMax: 220, confetti: ['#f2b441', '#e87b35', '#cf4a2b', '#1f9a8f', '#f6e3bf'],
  botNames: ['Vinile', 'Puntina', 'Juke', 'Cassetta', 'Mangianastri', 'Autoradio', 'Bandana', 'Paillette', 'Zampa d’Elefante'],
  kicker: 'Prima o dopo?', tag: 'Parte una canzone: è più vecchia o più nuova dei tuoi dischi? Mettila al posto giusto nel tempo. Con il DJ a turno che la fa suonare, oppure senza audio. Da 2 a 10 giocatori.',
  hero: function () { return ART.hero(); },
  defaults: function (o) { if (o.audio == null) o.audio = 'dj'; if (o.pack == null) o.pack = 'mix'; if (o.goal == null) o.goal = 7; if (o.timer == null) o.timer = 0; },
  setOpt: function (o, op) { if (E.AUDIO.indexOf(op.audio) >= 0) o.audio = op.audio; if (E.PACK.indexOf(op.pack) >= 0) o.pack = op.pack; ['goal', 'timer'].forEach(function (k) { if (op[k] != null && E.OPT[k].indexOf(+op[k]) >= 0) o[k] = +op[k]; }); },
  options: function (d, isHost) {
    var o = d.opts || {}, dj = audioOf(d) === 'dj', hum = d.seats.filter(function (s) { return !s.bot; }).length;
    if (!isHost) return '<p class="lead">' + (dj ? '<b>DJ a turno</b>: chi viene prima di te fa suonare la canzone dal suo telefono.' : '<b>Senza audio</b>: titolo e artista si leggono.') + ' Canzoni <b>' + PACKN[o.pack || 'mix'] + '</b>. Vince chi arriva a <b>' + o.goal + ' dischi</b>.' + (o.timer ? ' Tempo: <b>' + (o.timer + (dj ? 30 : 0)) + ' secondi</b>.' : '') + '</p>';
    return selOpt('opt-audio', 'La musica', dj ? 'Il DJ apre la canzone con la sua app di musica. Ideale nella stessa stanza.' : 'Titolo e artista si leggono. Ideale a distanza.', audioOf(d), [['dj', 'DJ a turno'], ['none', 'Senza audio']]) + (dj && hum < 2 ? '<p class="notice">Per il DJ servono almeno 2 persone vere: da solo con gli automatici leggerai titolo e artista.</p>' : '') +
      selOpt('opt-pack', 'Canzoni', 'Dagli anni ’50 a oggi.', o.pack || 'mix', [['mix', 'Tutte'], ['ita', 'Italiane'], ['int', 'Internazionali']]) +
      selOpt('opt-goal', 'Dischi per vincere', 'Il primo è già sullo scaffale.', o.goal || 7, [[5, '5'], [7, '7'], [10, '10']]) +
      selOpt('opt-timer', 'Tempo per turno', dj ? 'Con il DJ ci sono 30 secondi in più per far partire la canzone.' : 'Se scade, il turno passa.', o.timer || 0, [[0, 'Libero'], [60, '60 s'], [90, '90 s']]);
  },
  duration: function (d) { var o = d.opts || {}; return 'Dura circa ' + Math.max(5, Math.round((o.goal || 7) * d.seats.length * (audioOf(d) === 'dj' ? 1 : .55) / 5) * 5) + ' minuti.'; },
  drive: function (g) { E.pending(g).forEach(function (p, i) { if (g.players[p].bot) botStep(p, g.phase === 'place' ? (g.dj != null ? 9000 : 3500) : 2500 + i * 900, g.phase + g.bids.length); }); },
  playerSub: function (g, i) { var P = g.players[i]; return P.line.length + (P.line.length === 1 ? ' disco · ' : ' dischi · ') + P.tok + (P.tok === 1 ? ' gettone' : ' gettoni'); },
  overScore: function (g, p) { var n = g.players[p].line.length; return n + (n === 1 ? ' disco' : ' dischi'); }, overLead: function (g) { return 'Avete ascoltato ' + g.log.filter(function (l) { return / è del \d{4}\./.test(l.t); }).length + ' canzoni in tutto.'; },
  overTable: function (g) { return '<table class="tab"><tr><th>Giocatore</th><th class="num">Dischi</th><th class="num">Presi agli altri</th><th>Gettoni</th></tr>' + g.final.order.map(function (p) { var P = g.players[p]; return '<tr><td>' + pname(g, p) + '</td><td class="num">' + P.line.length + '</td><td class="num">' + P.steals + '</td><td>' + P.tok + '</td></tr>'; }).join('') + '</table>'; },
  intro: [['Benvenuti in Giradischi', 'goal'], ['Come va un turno', 'turn'], ['Il DJ a turno', 'dj'], ['I gettoni', 'token']]
};
Coach.setup({ bots: 2, startText: 'Vuoi vedere come funziona? Prova una partita con i giocatori automatici: leggerai titolo e artista.',
  myTurn: function (g, me) { return E.pending(g).indexOf(me) >= 0; },
  tip: function (g, me) {
    if (g.phase === 'place' && g.turn === me) return 'Questa canzone è più vecchia o più nuova dei tuoi dischi? Tocca <b>uno spazio sullo scaffale</b>, poi conferma.';
    if (g.phase === 'contest' && E.canContest(g, me)) return 'Secondo te ha sbagliato posto? Tocca <b>un altro spazio</b> e sfidalo, oppure lascia stare.'; return null;
  } });
Score.setup({ game: 'giradischi', result: function (g) { if (!g.final) return null; return g.players.map(function (P, i) { return { won: g.winners.indexOf(i) >= 0, place: g.final.place[i], score: P.line.length }; }); } });
Turns.setup({ decider: function (g) { return E.decider(g); }, onTimeout: function () { return false; } });
Net.setLobbyInfo(function (d) { return { max: 10, note: audioOf(d) === 'dj' ? 'DJ a turno' : 'senza audio' }; });
