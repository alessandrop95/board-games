/* ===== Giradischi: motore delle regole (gira sull'host; lo stato è JSON) =====
   Da 2 a 10 giocatori. Ognuno ha uno scaffale di dischi in ordine di anno. A turno si mette la canzone al posto giusto:
   prima, dopo o tra due dischi. Gli altri possono sfidare con un gettone scegliendo un altro posto. Poi si gira il disco.
   audio 'dj': il giocatore prima di quello di turno fa il DJ. Vede titolo e artista e fa suonare la canzone dal suo telefono;
     chi è di turno guadagna un gettone se dice titolo e artista (lo conferma il DJ).
   audio 'none': titolo e artista si leggono, l'anno no. Due dischi giusti di fila valgono un gettone.
   Fasi: place → contest → reveal. Finisce il giro in cui qualcuno arriva a opts.goal dischi. */
var GDEngine = (function () {
  var D = (typeof GDData !== 'undefined') ? GDData : require('./data.js');
  var rand = Math.random;
  function setRandom(f) { rand = f || Math.random; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var OPT = { goal: [5, 7, 10], timer: [0, 60, 90] }, AUDIO = ['dj', 'none'], PACK = ['mix', 'ita', 'int'], START = 2, MAXT = 5, CONTEST = 15000, REVEAL = 14000;
  function log(g, t, k, p) { g.log.push({ n: ++g.logN, t: t, k: k || '', p: p == null ? null : p }); if (g.log.length > 200) g.log.splice(0, g.log.length - 200); }
  function fx(g, e) { e.n = ++g.fxN; g.fx.push(e); if (g.fx.length > 40) g.fx.splice(0, g.fx.length - 40); }
  function nick(g, p) { return g.players[p].nick; }
  function pick(list, v, def) { return list.indexOf(v) >= 0 ? v : def; }
  function year(i) { return D.S[i][0]; } function title(i) { return D.S[i][1]; } function artist(i) { return D.S[i][2]; }
  function newGame(seats, opts, now) {
    opts = opts || {}; now = now || Date.now();
    var o = { audio: pick(AUDIO, opts.audio, 'dj'), pack: pick(PACK, opts.pack, 'mix'), goal: pick(OPT.goal, +opts.goal, 7), timer: pick(OPT.timer, +opts.timer, 0) }, seen = opts.seen || [];
    var all = shuffle(D.S.map(function (s, i) { return i; }).filter(function (i) { return o.pack === 'mix' || D.S[i][3] === (o.pack === 'ita' ? 0 : 1); }));
    // le canzoni già uscite nelle ultime partite vanno in fondo al mazzo
    var deck = all.filter(function (i) { return seen.indexOf(title(i)) < 0; }).concat(all.filter(function (i) { return seen.indexOf(title(i)) >= 0; }));
    var g = {
      v: 1, phase: 'place', seq: 0, turnN: 0, clock: now, until: 0, span: 0, opts: o,
      players: seats.map(function (s, i) { return { uid: s.uid, nick: s.nick, bot: !!s.bot, away: false, col: i, line: [], tok: START, run: 0, steals: 0, named: 0 }; }),
      deck: deck, used: [], turn: 0, start: 0, dj: null, song: null, slot: null, bids: [], out: [], named: false, res: null, last: false, log: [], logN: 0, fx: [], fxN: 0, winners: null, final: null
    };
    g.players.forEach(function (P) { P.line.push(draw(g)); });
    g.turn = g.start = Math.floor(rand() * seats.length); startTurn(g, now); return g;
  }
  function draw(g) { var i = g.deck.shift(); g.used.push(title(i)); return i; }
  function arm(g, ms, now) { g.span = ms; g.until = ms ? now + ms : 0; g.clock = now; }
  // il DJ è la persona vera più vicina prima di chi è di turno: un automatico non può far suonare niente
  function findDJ(g) { if (g.opts.audio !== 'dj') return null; for (var k = 1; k < g.players.length; k++) { var i = (g.turn - k + g.players.length) % g.players.length; if (!g.players[i].bot) return i; } return null; }
  function startTurn(g, now) {
    g.phase = 'place'; g.turnN++; g.song = draw(g); g.slot = null; g.bids = []; g.out = []; g.named = false; g.res = null; g.dj = findDJ(g);
    arm(g, g.opts.timer ? (g.opts.timer + (g.dj != null ? 30 : 0)) * 1000 : 0, now); fx(g, { k: 'turn', p: g.turn, dj: g.dj });
  }
  // il posto s (0 = prima di tutti) è giusto se l'anno sta tra i due vicini; a parità di anno vanno bene tutti e due i lati
  function fits(line, s, y) { return (s === 0 || year(line[s - 1]) <= y) && (s === line.length || y <= year(line[s])); }
  function insert(line, i) { var s = 0; while (s < line.length && year(line[s]) <= year(i)) s++; line.splice(s, 0, i); }
  function canContest(g, p) { return g.phase === 'contest' && p !== g.turn && p !== g.dj && g.players[p].tok > 0 && g.out.indexOf(p) < 0 && !g.bids.some(function (b) { return b.p === p; }) && g.bids.length < g.players[g.turn].line.length; }
  function rivals(g) { return g.players.map(function (x, i) { return i; }).filter(function (i) { return canContest(g, i); }); }
  function place(g, s, now) {
    g.slot = s; g.phase = 'contest'; g.turnN++; arm(g, CONTEST, now); log(g, nick(g, g.turn) + ' mette il disco ' + where(g, s) + '.', '', g.turn); fx(g, { k: 'place', p: g.turn }); if (!rivals(g).length) reveal(g, now);
  }
  function where(g, s) { var L = g.players[g.turn].line; return s === 0 ? 'prima del ' + year(L[0]) : s === L.length ? 'dopo il ' + year(L[L.length - 1]) : 'tra il ' + year(L[s - 1]) + ' e il ' + year(L[s]); }
  function reveal(g, now) {
    var P = g.players[g.turn], y = year(g.song), win = null; g.good = fits(P.line, g.slot, y); g.phase = 'reveal'; g.turnN++;
    if (g.good) win = g.turn; else { var b = g.bids.filter(function (x) { return fits(P.line, x.s, y); })[0]; if (b) { win = b.p; g.players[b.p].steals++; } }
    g.shelf = P.line.slice(); g.res = win; log(g, '«' + title(g.song) + '» di ' + artist(g.song) + ' è del ' + y + '. ' + (win == null ? 'Il disco non va a nessuno.' : win === g.turn ? 'Giusto!' : 'Se lo prende ' + nick(g, win) + '!'), win == null ? 'bad' : 'win', win);
    if (win != null) insert(g.players[win].line, g.song);
    if (g.opts.audio === 'none' || g.dj == null) { if (g.good) { P.run++; if (P.run % 2 === 0) gain(g, g.turn, 'due di fila'); } else P.run = 0; }
    if (g.players.some(function (x) { return x.line.length >= g.opts.goal; })) g.last = true;
    fx(g, { k: 'reveal', p: win, good: g.good, y: y }); arm(g, REVEAL, now);
  }
  function gain(g, p, why) { if (g.players[p].tok >= MAXT) return; g.players[p].tok++; log(g, nick(g, p) + ' guadagna un gettone: ' + why + '.', 'win', p); fx(g, { k: 'token', p: p }); }
  function next(g, now) { g.turn = (g.turn + 1) % g.players.length; if ((g.last && g.turn === g.start) || !g.deck.length) return finish(g, now); startTurn(g, now); }
  function finish(g, now) {
    g.phase = 'over'; g.until = 0; g.clock = now; g.turnN++; var key = g.players.map(function (P) { return P.line.length * 100 + P.tok; }), all = key.map(function (k, i) { return i; }), pl = key.map(function (k) { return 1 + key.filter(function (x) { return x > k; }).length; });
    g.winners = all.filter(function (i) { return pl[i] === 1; }); g.final = { order: all.slice().sort(function (a, b) { return pl[a] - pl[b] || a - b; }), place: pl, score: g.players.map(function (P) { return P.line.length; }) };
    log(g, 'Vince ' + g.winners.map(function (i) { return nick(g, i); }).join(' e ') + '.', 'end', g.winners[0]); fx(g, { k: 'over', w: g.winners[0] });
  }
  function act(g, p, a, now) {
    now = now || Date.now(); if (!a || typeof a.a !== 'string') return 'Mossa non valida.'; if (g.phase === 'over') return 'La partita è finita.'; var P = g.players[p]; if (!P) return 'Non sei al tavolo.'; var L = g.players[g.turn].line;
    if (a.a === 'place') { if (g.phase !== 'place') return 'Il disco è già sullo scaffale.'; if (p !== g.turn) return 'Tocca a ' + nick(g, g.turn) + '.'; if (!(a.s >= 0 && a.s <= L.length) || Math.floor(a.s) !== a.s) return 'Scegli un posto sullo scaffale.'; place(g, a.s, now); g.seq++; return null; }
    if (a.a === 'skip') { if (g.phase !== 'place') return 'Ormai il disco è sullo scaffale.'; if (p !== g.turn) return 'Tocca a ' + nick(g, g.turn) + '.'; if (P.tok < 1) return 'Serve un gettone.'; if (!g.deck.length) return 'I dischi sono finiti.'; P.tok--; log(g, nick(g, p) + ' paga un gettone e cambia canzone: era «' + title(g.song) + '».', '', p); g.song = draw(g); g.named = false; g.turnN++; if (g.until) arm(g, g.span, now); fx(g, { k: 'skip', p: p }); g.seq++; return null; }
    if (a.a === 'named') { if (p !== g.dj) return 'Lo conferma il DJ.'; if (g.phase !== 'place' && g.phase !== 'contest') return 'Ormai il titolo si vede.'; if (g.named) return 'Già confermato.'; g.named = true; g.players[g.turn].named++; gain(g, g.turn, 'titolo e artista giusti'); g.seq++; return null; }
    if (a.a === 'contest') {
      if (g.phase !== 'contest') return 'Non è il momento di sfidare.'; if (p === g.turn) return 'Non puoi sfidare te stesso.'; if (p === g.dj) return 'Il DJ sa che canzone è: non può sfidare.'; if (!canContest(g, p)) return P.tok < 1 ? 'Non hai gettoni.' : 'Hai già deciso.';
      if (!(a.s >= 0 && a.s <= L.length) || Math.floor(a.s) !== a.s) return 'Scegli un posto sullo scaffale.'; if (a.s === g.slot || g.bids.some(function (b) { return b.s === a.s; })) return 'Quel posto è già preso.';
      P.tok--; g.bids.push({ p: p, s: a.s }); log(g, nick(g, p) + ' sfida: lo metterebbe ' + where(g, a.s) + '.', '', p); fx(g, { k: 'bid', p: p }); g.seq++; if (!rivals(g).length) reveal(g, now); return null;
    }
    if (a.a === 'pass') { if (!canContest(g, p)) return 'Non c’è niente da decidere.'; g.out.push(p); g.seq++; if (!rivals(g).length) reveal(g, now); return null; }
    if (a.a === 'ok') { if (g.phase !== 'reveal') return 'Non è il momento.'; next(g, now); g.seq++; return null; }
    return 'Mossa non valida.';
  }
  function advance(g, now) { if (g.phase === 'place') { log(g, 'Tempo scaduto per ' + nick(g, g.turn) + '.', 'bad', g.turn); g.players[g.turn].run = 0; next(g, now); } else if (g.phase === 'contest') reveal(g, now); else if (g.phase === 'reveal') next(g, now); else return false; g.seq++; return true; }
  function tick(g, now) { if (g.phase === 'over' || !g.until || now < g.until) return false; return advance(g, now); }
  function pending(g) { return g.phase === 'place' ? [g.turn] : g.phase === 'contest' ? rivals(g) : []; }
  function decider(g) { return g.phase === 'place' ? g.turn : null; }
  // chi può leggere titolo e artista adesso
  function knows(g, p) { return g.phase === 'reveal' || g.phase === 'over' || g.dj == null || p === g.dj; }
  return { newGame: newGame, act: act, tick: tick, pending: pending, decider: decider, forceNext: advance, fits: fits, rivals: rivals, canContest: canContest, where: where, knows: knows, year: year, title: title, artist: artist, setRandom: setRandom, shuffle: shuffle, OPT: OPT, AUDIO: AUDIO, PACK: PACK, START: START, MAXT: MAXT };
})();
if (typeof module !== 'undefined') module.exports = GDEngine;
