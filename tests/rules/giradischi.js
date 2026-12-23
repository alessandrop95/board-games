// gioco: giradischi
// Prove delle regole di Giradischi (una prova per regola), dell'elenco delle canzoni e partite intere tra automatici
var path = require('path'), SRC = path.join(__dirname, '../../src/giradischi/');
var E = require(SRC + 'engine.js'), B = require(SRC + 'bot.js'), D = require(SRC + 'data.js');
var ok = 0, ko = 0; function t(n, c, x) { if (c) ok++; else { ko++; console.log('NO  ' + n, x === undefined ? '' : x); } }
function seats(n, b) { var a = []; for (var i = 0; i < n; i++) a.push({ uid: 'u' + i, nick: 'G' + i, bot: !!b }); return a; }
var T0 = 1000, S = D.S;
t('almeno 270 canzoni diverse, con anno, titolo, artista e lingua', S.length >= 270 && new Set(S.map(function (s) { return s[1] + s[2]; })).size === S.length && S.every(function (s) { return s[0] >= 1950 && s[0] <= 2026 && s[1] && s[2] && (s[3] === 0 || s[3] === 1); }));
function by(y) { for (var i = 0; i < S.length; i++) if (S[i][0] === y) return i; }
function mk(n, o) { var g = E.newGame(seats(n || 4), o || {}, T0); g.start = 1; g.turn = 1; g.dj = g.opts.audio === 'dj' ? 0 : null; g.players[1].line = [by(1970), by(1985), by(2001)]; g.song = by(1990); return g; }
var g = E.newGame(seats(4), {}, T0); t('si parte con un disco e 2 gettoni a testa', g.players.every(function (P) { return P.line.length === 1 && P.tok === 2; }) && g.dj === (g.turn + 3) % 4);
t('i dischi scelti: italiani o internazionali', E.newGame(seats(2), { pack: 'ita' }, T0).deck.every(function (i) { return S[i][3] === 0; }) && E.newGame(seats(2), { pack: 'int' }, T0).deck.every(function (i) { return S[i][3] === 1; }));
var L = [by(1970), by(1985), by(2001)]; t('il posto giusto è tra i due vicini', E.fits(L, 2, 1990) && !E.fits(L, 1, 1990) && !E.fits(L, 3, 1990) && E.fits(L, 0, 1960) && E.fits(L, 3, 2020)); t('stesso anno: vanno bene i due lati', E.fits(L, 1, 1985) && E.fits(L, 2, 1985));
g = mk(); t('titolo e artista li vede solo il DJ', E.knows(g, 0) && !E.knows(g, 1) && !E.knows(g, 2)); t('mette il disco solo chi è di turno', E.act(g, 2, { a: 'place', s: 2 }, T0) !== null && E.act(g, 1, { a: 'place', s: 4 }, T0) !== null && E.act(g, 1, { a: 'place', s: 2 }, T0) === null && g.phase === 'contest');
t('il DJ e chi è di turno non sfidano', E.act(g, 0, { a: 'contest', s: 1 }, T0) !== null && E.act(g, 1, { a: 'contest', s: 1 }, T0) !== null); t('si sfida su un posto diverso, con un gettone', E.act(g, 2, { a: 'contest', s: 2 }, T0) !== null && E.act(g, 2, { a: 'contest', s: 1 }, T0) === null && g.players[2].tok === 1 && E.act(g, 3, { a: 'contest', s: 1 }, T0) !== null);
E.act(g, 3, { a: 'pass' }, T0); t('decisi tutti si gira il disco: giusto, è di chi l’ha messo', g.phase === 'reveal' && g.res === 1 && g.players[1].line.length === 4 && E.year(g.players[1].line[2]) === 1990);
g = mk(); E.act(g, 1, { a: 'place', s: 0 }, T0); E.act(g, 2, { a: 'contest', s: 2 }, T0); E.act(g, 3, { a: 'pass' }, T0); t('sbagliato: il disco va a chi ha sfidato sul posto giusto', g.res === 2 && g.players[2].line.length === 2 && g.players[1].line.length === 3 && g.players[2].steals === 1);
g = mk(); E.act(g, 1, { a: 'place', s: 0 }, T0); E.act(g, 2, { a: 'contest', s: 1 }, T0); E.act(g, 3, { a: 'pass' }, T0); t('sbagliano tutti: il disco non va a nessuno', g.res === null);
g = mk(); t('il DJ conferma titolo e artista: un gettone, una volta sola', E.act(g, 2, { a: 'named' }, T0) !== null && E.act(g, 0, { a: 'named' }, T0) === null && g.players[1].tok === 3 && E.act(g, 0, { a: 'named' }, T0) !== null);
g = mk(); g.players[1].tok = 5; E.act(g, 0, { a: 'named' }, T0); t('al massimo 5 gettoni', g.players[1].tok === 5);
g = mk(); var old = g.song; t('un gettone per cambiare canzone', E.act(g, 1, { a: 'skip' }, T0) === null && g.song !== old && g.players[1].tok === 1); g.players[1].tok = 0; t('senza gettoni non si cambia', E.act(g, 1, { a: 'skip' }, T0) !== null);
g = mk(4, { audio: 'none' }); t('senza audio il titolo lo leggono tutti e non c’è DJ', g.dj === null && E.knows(g, 1) && E.knows(g, 3)); g.players[1].run = 1; g.players.forEach(function (P, i) { if (i !== 1) P.tok = 0; }); E.act(g, 1, { a: 'place', s: 2 }, T0); t('senza rivali con gettoni si gira subito; due di fila valgono un gettone', g.phase === 'reveal' && g.players[1].tok === 3);
var B2 = seats(3); B2[1].bot = B2[2].bot = true; g = E.newGame(B2, {}, T0); t('il DJ è sempre una persona vera, mai chi è di turno', g.turn === 0 ? g.dj === null : g.dj === 0);
g = mk(4, { goal: 5, timer: 60 }); g.players[1].line = [by(1960), by(1970), by(1985), by(2001)]; E.act(g, 1, { a: 'place', s: 3 }, T0); E.tick(g, T0 + 15000); t('la sfida dura 15 secondi', g.phase === 'reveal' && g.last); var n = 0; while (g.phase !== 'over' && n++ < 20) E.forceNext(g, T0); t('si finisce il giro, poi vince chi ha più dischi', g.phase === 'over' && g.winners.join() === '1' && g.turn === 1);
g = mk(4, { timer: 60 }); g.until = T0 + 90000; t('tempo scaduto: si passa al prossimo', E.tick(g, T0 + 90000) && g.turn === 2 && g.phase === 'place');
g = E.newGame(seats(4), { seen: S.slice(0, 200).map(function (s) { return s[1]; }) }, T0); t('le canzoni già uscite vanno in fondo', g.deck.slice(0, 40).every(function (i) { return i >= 200; }));
var N = 0, turns = 0, good = 0, tot = 0;
E.AUDIO.forEach(function (au) { E.PACK.forEach(function (pk) { [2, 3, 5, 10].forEach(function (n) { E.OPT.goal.forEach(function (go) { for (var k = 0; k < 3; k++) {
  var g = E.newGame(seats(n, true), { audio: au, pack: pk, goal: go }, T0), now = T0, guard = 0, c = 0;
  while (g.phase !== 'over' && guard++ < 6000) { var did = false; for (var p = 0; p < n && g.phase !== 'over'; p++) { var a = B.decide(g, p); if (a) { var e = E.act(g, p, a, now); if (e) t('automatico: ' + e, false, a); else did = true; } } if (g.phase === 'reveal' && !g._c) { tot++; c++; if (g.good) good++; } if (!did) { now = g.until || now + 1000; if (!E.tick(g, now)) E.forceNext(g, now); } }
  if (g.phase !== 'over' || g.players.some(function (P) { return P.line.some(function (x, i) { return i && E.year(P.line[i - 1]) > E.year(x); }) || P.tok < 0; })) t('partita intera ' + au + pk + n, false); N++; turns += g.used.length;
} }); }); }); });
t('partite intere: tutte finite, scaffali in ordine', N === 216); console.log('automatici: ' + Math.round(100 * good / tot) + '% di dischi al posto giusto, ' + Math.round(turns / N) + ' canzoni a partita');
console.log('Giradischi: ' + ok + ' prove superate, ' + ko + ' fallite'); process.exit(ko ? 1 : 0);
