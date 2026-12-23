/* ===== Costellazioni: impostazioni del tavolo ===== */
var E = CSEngine, BOT = CSBot, ART = CSArt, RU = CSRules, IC = ART.icon;
function isCoop(d) { return (d.opts || {}).mode === 'coop'; }
function leadOf(d, t) { var L = d.seats.filter(function (s) { return (s.team || 0) === t; }); return L.filter(function (s) { return s.lead; })[0] || L.filter(function (s) { return !s.bot; })[0] || L[0] || null; }
var CFG = {
  key: 'cz', name: 'Costellazioni', min: 2, max: 12, rule2: 'guess', confetti: ['#ffe08a', '#ff9a82', '#7fd0ff', '#ffffff', '#b79bff'],
  teamColors: ['#ff8a73', '#62c4ff'], teamNames: ['Comete', 'Lune'],
  botNames: ['Vega', 'Sirio', 'Altair', 'Rigel', 'Mira', 'Deneb', 'Bellatrix', 'Polluce', 'Antares', 'Spica', 'Capella'],
  kicker: 'Un indizio, tante stelle', tag: 'Venticinque parole in cielo e un solo indizio per collegarne più di una. A squadre, con l’Astronomo che conosce la mappa, oppure tutti insieme, anche in 2.',
  hero: function () { return ART.hero(); },
  teams: function (d) { return isCoop(d) ? 1 : 2; },
  defaults: function (o) { if (o.mode == null) o.mode = 'teams'; if (o.timer == null) o.timer = 0; if (o.clues == null) o.clues = 10; },
  setOpt: function (o, op) { if (E.MODES.indexOf(op.mode) >= 0) o.mode = op.mode; ['timer', 'clues'].forEach(function (k) { if (op[k] != null && E.OPT[k].indexOf(+op[k]) >= 0) o[k] = +op[k]; }); },
  canStart: function (d) { if (isCoop(d)) return null; return teamCount(d, 0) < 2 || teamCount(d, 1) < 2 ? 'Servono almeno 2 giocatori per squadra. In 2 o 3 scegliete «Tutti insieme».' : null; },
  op: function (doc, from, op, isHost) {
    if (op.t !== 'lead') return null; if (doc.phase !== 'lobby') return { changed: false };
    var s = doc.seats.filter(function (x) { return x.uid === op.uid; })[0], me = doc.seats.filter(function (x) { return x.uid === from; })[0]; if (!s) return { changed: false };
    if (!isHost && (!me || (me.team || 0) !== (s.team || 0))) return { err: 'L’Astronomo lo sceglie la sua squadra.' };
    doc.seats.forEach(function (x) { if ((x.team || 0) === (s.team || 0)) x.lead = x === s; }); return {};
  },
  seatInfo: function (d, s) { if (isCoop(d)) return ''; var l = leadOf(d, s.team || 0); return l && l.uid === s.uid ? '<br><b class="good">Astronomo</b>' : ''; },
  seatBtn: function (d, s, i, isHost) {
    if (isCoop(d)) return ''; var l = leadOf(d, s.team || 0), my = d.seats.filter(function (x) { return x.uid === Net.uid; })[0]; if (l && l.uid === s.uid) return '';
    return isHost || (my && (my.team || 0) === (s.team || 0)) ? '<button class="chip" data-act="lead" data-uid="' + esc(s.uid) + '" aria-label="Fai fare l’Astronomo a ' + esc(s.nick) + '">' + IC('scope') + '</button>' : '';
  },
  options: function (d, isHost) {
    var o = d.opts || {}, coop = isCoop(d);
    if (!isHost) return '<p class="lead">' + (coop ? '<b>Tutti insieme</b>: ' + o.clues + ' indizi per trovare tutte le stelle.' : '<b>Due squadre</b>: Comete contro Lune.') + ' ' + (o.timer ? 'Tempo: <b>' + o.timer + ' secondi</b>.' : 'Senza limite di tempo.') + '</p>';
    return selOpt('opt-mode', 'Come si gioca', coop ? 'Ognuno vede solo una parte delle stelle. Anche in 2.' : 'Comete contro Lune, con un Astronomo a testa.', o.mode || 'teams', [['teams', 'Due squadre'], ['coop', 'Tutti insieme']]) +
      (coop ? selOpt('opt-clues', 'Indizi', 'Meno sono, più è difficile.', o.clues || 10, [[12, 'Facile: 12'], [10, 'Normale: 10'], [8, 'Difficile: 8']]) : '') +
      selOpt('opt-timer', 'Tempo per turno', 'L’Astronomo ne ha la metà in più.', o.timer || 0, [[0, 'Libero'], [60, '60 s'], [90, '90 s'], [120, '2 min']]);
  },
  duration: function (d) { return 'Dura circa ' + (isCoop(d) ? '15' : '20') + ' minuti.'; },
  drive: function (g) {
    if (g.phase === 'clue' && g.players[E.captain(g)].bot) botStep(E.captain(g), 3200);
    else if (g.phase === 'guess') E.guessers(g).forEach(function (p, i) { if (g.players[p].bot && BOT.decide(g, p)) botStep(p, 2300 + i * 700, 'g' + g.left); });
  },
  playerSub: function (g, i) { var P = g.players[i]; return (g.opts.mode === 'coop' ? '' : tname(P.team) + (i === g.cap[P.team] ? ', Astronomo' : '') + ' · ') + P.found + (P.found === 1 ? ' stella trovata' : ' stelle trovate'); },
  overHead: function (g, me) {
    var coop = g.opts.mode === 'coop', iw = g.winners.indexOf(me) >= 0, why = { stars: coop ? 'Avete trovato tutte le stelle.' : 'Tutte le stelle trovate.', hole: 'Qualcuno è finito nel buco nero.', clues: 'Gli indizi sono finiti: mancavano ' + E.remain(g, 0) + ' stelle.' }[g.why];
    return '<h2>' + (coop ? (g.winners.length ? 'Cielo completo!' : 'Stavolta il cielo ha vinto') : iw ? 'Avete vinto!' : 'Vincono le ' + tname(g.team)) + '</h2><p class="lead">' + why + '</p>';
  },
  overTable: function (g) {
    var best = g.players.map(function (P, i) { return i; }).sort(function (a, b) { return g.players[b].found - g.players[a].found; })[0];
    return '<div class="skyend">' + skyHTML(g, -1) + '</div>' + (g.players[best].found ? '<p class="lead">Occhio di falco: ' + pname(g, best) + ', ' + g.players[best].found + (g.players[best].found === 1 ? ' stella' : ' stelle') + '.</p>' : '') +
      '<table class="tab"><tr><th>Costellazione</th><th>Stelle</th></tr>' + g.sky.map(function (s) { return '<tr><td><b style="color:' + tcol(s.t) + '">' + esc(s.c) + '</b> ' + s.n + '<br><small class="muted">' + esc(g.players[s.p].nick) + '</small></td><td>' + (s.s.map(function (i) { return esc(g.words[i]); }).join(', ') || '–') + '</td></tr>'; }).join('') + '</table>';
  },
  intro: [['Benvenuti in Costellazioni', 'goal'], ['L’indizio', 'clue'], ['Cercare le stelle', 'guess'], ['Tutti insieme', 'coop']]
};
Coach.setup({ bots: 3, startText: 'Vuoi vedere come funziona? Prova una partita con i giocatori automatici.',
  myTurn: function (g, me) { return E.pending(g).indexOf(me) >= 0; },
  tip: function (g, me) {
    var cap = E.captain(g) === me;
    if (g.phase === 'clue' && cap) return 'Le parole colorate sono le <b>tue stelle</b>. Cerca una parola che ne unisca due o tre e scrivi quante sono.';
    if (g.phase === 'guess' && E.guessers(g).indexOf(me) >= 0) return 'Quale parola c’entra con <b>«' + esc(g.clue.t) + '»</b>? Toccala, poi tocca <b>Conferma</b>.'; return null;
  } });
Score.setup({ game: 'costellazioni', result: function (g) { if (!g.final) return null; return g.players.map(function (P, i) { return { won: g.winners.indexOf(i) >= 0, place: g.final.place[i], score: g.final.score[i] }; }); } });
Turns.setup({ decider: function (g) { return E.decider(g); }, onTimeout: function () { return false; } });
Net.setLobbyInfo(function (d) { return { max: 12, note: isCoop(d) ? 'tutti insieme' : 'a squadre' }; });
