// gioco: costellazioni
// Prove delle regole di Costellazioni (una prova per regola) e partite intere tra giocatori automatici
var path = require('path'), SRC = path.join(__dirname, '../../src/');
var E = require(SRC + 'costellazioni/engine.js'), B = require(SRC + 'costellazioni/bot.js'), P = require(SRC + 'shared/parole.js');
var ok = 0, ko = 0; function t(n, c, x) { if (c) ok++; else { ko++; console.log('NO  ' + n, x === undefined ? '' : x); } }
function seats(n, b) { var a = []; for (var i = 0; i < n; i++) a.push({ uid: 'u' + i, nick: 'G' + i, bot: !!b, team: i % 2 }); return a; }
var T0 = 1000, H = E.HOLE, V = E.EMPTY; function cnt(g, k) { return g.key.filter(function (x) { return x === k; }).length; } function at(g, k, f) { for (var i = 0; i < 25; i++) if (g.key[i] === k && !g.open[i] && (!f || f(i))) return i; }
var g = E.newGame(seats(4), {}, T0);
t('25 parole diverse: 9 e 8 stelle, 7 vuote, 1 buco nero', new Set(g.words).size === 25 && cnt(g, g.t) === 9 && cnt(g, 1 - g.t) === 8 && cnt(g, V) === 7 && cnt(g, H) === 1);
t('le parole stanno in una casella', g.words.every(function (w) { return w.length <= E.MAXW; }));
var S = seats(6); S[3].lead = true; g = E.newGame(S, {}, T0); t('l’Astronomo è quello scelto, o la prima persona della squadra', g.cap[1] === 3 && g.cap[0] === 0);
S = seats(4); S[0].bot = true; t('l’automatico fa l’Astronomo solo se non ci sono persone', E.newGame(S, {}, T0).cap[0] === 2);
t('la mappa la vedono solo gli Astronomi', E.sees(g, 0, 0) === g.key[0] && E.sees(g, 3, 0) === g.key[0] && E.sees(g, 1, 0) === null && E.sees(g, -1, 0) === null);
function mk(o) { var g = E.newGame(seats(6), o || {}, T0); g.t = 0; g.words = P.L.filter(function (e) { return ['Faro', 'Vulcano', 'Pirata', 'Mela', 'Tigre', 'Scala', 'Dado', 'Torta', 'Luna', 'Ponte', 'Lana', 'Nodo', 'Robot', 'Naso', 'Vaso', 'Bar', 'Grillo', 'Coro', 'Sci', 'Uva', 'Trono', 'Zebra', 'Fiume', 'Banca', 'Letto'].indexOf(e.w) >= 0; }).map(function (e) { return e.w; }); g.key = [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, V, V, V, V, V, V, V, H]; return g; }
g = mk(); var c = E.captain(g), G1 = E.guessers(g)[0], G2 = E.guessers(g)[1], other = g.cap[1];
t('l’indizio lo dà solo il proprio Astronomo', E.act(g, G1, { a: 'clue', t: 'acqua', n: 2 }, T0) !== null && E.act(g, other, { a: 'clue', t: 'acqua', n: 2 }, T0) !== null);
t('indizi non validi', E.act(g, c, { a: 'clue', t: 'due parole', n: 1 }, T0) !== null && E.act(g, c, { a: 'clue', t: 'fari', n: 1 }, T0) !== null && E.act(g, c, { a: 'clue', t: 'acqua', n: 0 }, T0) !== null && E.act(g, c, { a: 'clue', t: 'acqua', n: 2.5 }, T0) !== null);
t('prima dell’indizio non si tocca niente', E.act(g, G1, { a: 'open', i: 0 }, T0) !== null);
t('indizio valido: tentativi uguali al numero più uno', E.act(g, c, { a: 'clue', t: 'acqua', n: 2 }, T0) === null && g.phase === 'guess' && g.left === 3);
t('l’Astronomo e gli altri non toccano', E.act(g, c, { a: 'open', i: 0 }, T0) !== null && E.act(g, other, { a: 'open', i: 0 }, T0) !== null);
t('si può proporre senza toccare', E.act(g, G1, { a: 'mark', i: 1 }, T0) === null && g.marks[G1] === 1 && !g.open[1] && E.act(g, G1, { a: 'mark', i: 1 }, T0) === null && g.marks[G1] === undefined);
t('una stella giusta: si continua e finisce nella costellazione', E.act(g, G1, { a: 'open', i: 0 }, T0) === null && g.phase === 'guess' && g.sky[0].s.join() === '0' && g.left === 2 && E.act(g, G2, { a: 'open', i: 0 }, T0) !== null);
t('cielo vuoto: tocca agli altri', E.act(g, G2, { a: 'open', i: 17 }, T0) === null && g.phase === 'clue' && g.t === 1);
g = mk(); E.act(g, c, { a: 'clue', t: 'acqua', n: 1 }, T0); E.act(g, G1, { a: 'open', i: 9 }, T0); t('una stella degli altri vale per loro e chiude il turno', g.t === 1 && E.remain(g, 1) === 7);
g = mk(); E.act(g, c, { a: 'clue', t: 'acqua', n: 1 }, T0); E.act(g, G1, { a: 'open', i: 0 }, T0); E.act(g, G1, { a: 'open', i: 1 }, T0); t('finiti i tentativi il turno passa', g.phase === 'clue' && g.t === 1);
g = mk(); E.act(g, c, { a: 'clue', t: 'acqua', n: 1 }, T0); E.act(g, G1, { a: 'open', i: 24 }, T0); t('il buco nero fa perdere', g.phase === 'over' && g.why === 'hole' && g.winners.every(function (p) { return g.players[p].team === 1; }) && g.winners.length === 3);
g = mk(); for (var i = 0; i < 8; i++) g.open[i] = true; E.act(g, c, { a: 'clue', t: 'acqua', n: 1 }, T0); E.act(g, G1, { a: 'open', i: 8 }, T0); t('vince chi trova tutte le sue stelle', g.phase === 'over' && g.why === 'stars' && g.winners.indexOf(c) >= 0);
g = mk(); for (i = 9; i < 16; i++) g.open[i] = true; E.act(g, c, { a: 'clue', t: 'acqua', n: 1 }, T0); E.act(g, G1, { a: 'open', i: 16 }, T0); t('toccare l’ultima stella degli altri li fa vincere', g.phase === 'over' && g.winners.indexOf(other) >= 0);
g = mk(); E.act(g, c, { a: 'clue', t: 'acqua', n: 1 }, T0); t('si può chiudere il turno', E.act(g, other, { a: 'stop' }, T0) !== null && E.act(g, G1, { a: 'stop' }, T0) === null && g.t === 1);
g = mk({ timer: 60 }); g.until = T0 + 90000; t('allo scadere del tempo il turno passa', !E.tick(g, T0 + 89000) && E.tick(g, T0 + 90000) && g.t === 1);
// telescopi
[2, 3, 4, 5, 6, 8].forEach(function (n) {
  var g = E.newGame(seats(n), { mode: 'coop' }, T0), st = n === 5 ? 10 : 12, per = g.players.map(function (x, p) { return g.own.filter(function (o, i) { return o === p && g.key[i] === 0; }).length; });
  t('telescopi in ' + n + ': stelle divise tra tutti', cnt(g, 0) === st && per.reduce(function (a, b) { return a + b; }, 0) === st && Math.max.apply(null, per) - Math.min.apply(null, per) <= 1, per);
});
g = E.newGame(seats(3), { mode: 'coop', clues: 8 }, T0); c = E.captain(g); var o = E.guessers(g)[0], mineC = at(g, 0, function (i) { return g.own[i] === c; }), mineO = at(g, 0, function (i) { return g.own[i] === o; });
t('ognuno vede solo le sue stelle', E.sees(g, c, mineC) === 0 && E.sees(g, o, mineC) === null);
E.act(g, c, { a: 'clue', t: 'zanzibar', n: 1 }, T0); t('ogni indizio si conta', g.cluesLeft === 7);
t('non si toccano le proprie stelle', E.act(g, o, { a: 'open', i: mineO }, T0) !== null); E.act(g, o, { a: 'open', i: mineC }, T0); t('le stelle degli altri sì', g.open[mineC] && g.players[o].found === 1);
E.act(g, o, { a: 'stop' }, T0); t('poi l’indizio lo dà un altro', E.captain(g) !== c); g.cluesLeft = 1; E.act(g, E.captain(g), { a: 'clue', t: 'zanzibar', n: 1 }, T0); E.act(g, E.guessers(g)[0], { a: 'stop' }, T0); t('finiti gli indizi la partita è persa', g.phase === 'over' && g.why === 'clues' && !g.winners.length);
// partite intere
function play(n, o) {
  var g = E.newGame(seats(n, true), o, T0), now = T0, guard = 0;
  while (g.phase !== 'over' && guard++ < 1500) { var did = false; for (var p = 0; p < n && g.phase !== 'over'; p++) { var a = B.decide(g, p); if (a) { var e = E.act(g, p, a, now); if (e) t('automatico: ' + e, false, a); else did = true; } } if (!did) { now = g.until || now + 1000; if (!E.tick(g, now)) E.forceNext(g, now); } }
  return g;
}
var N = 0, why = {}, coopW = 0, coopN = 0;
[4, 5, 6, 8, 12].forEach(function (n) { for (var k = 0; k < 30; k++) { var g = play(n, { timer: k % 2 ? 60 : 0 }); if (g.phase !== 'over') t('partita a squadre in ' + n, false); why[g.why] = (why[g.why] || 0) + 1; N++; } });
[2, 3, 4, 6].forEach(function (n) { E.OPT.clues.forEach(function (c) { for (var k = 0; k < 12; k++) { var g = play(n, { mode: 'coop', clues: c }); if (g.phase !== 'over') t('telescopi in ' + n, false); coopN++; if (g.winners.length) coopW++; N++; } }); });
t('partite intere: tutte finite', N === 294); console.log('a squadre finite per', JSON.stringify(why), '· telescopi vinti ' + Math.round(100 * coopW / coopN) + '%');
console.log('Costellazioni: ' + ok + ' prove superate, ' + ko + ' fallite'); process.exit(ko ? 1 : 0);
