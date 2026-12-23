// gioco: sussurri
// Prove delle regole di Sussurri (una prova per regola), degli oggetti e delle domande, e partite intere tra automatici
var path = require('path'), SRC = path.join(__dirname, '../../src/');
var E = require(SRC + 'sussurri/engine.js'), B = require(SRC + 'sussurri/bot.js'), D = require(SRC + 'sussurri/data.js'), P = require(SRC + 'shared/parole.js');
var ok = 0, ko = 0; function t(n, c, x) { if (c) ok++; else { ko++; console.log('NO  ' + n, x === undefined ? '' : x); } }
function seats(n, b) { var a = []; for (var i = 0; i < n; i++) a.push({ uid: 'u' + i, nick: 'G' + i, bot: !!b, team: i % 2 }); return a; }
var T0 = 1000;
var bad = D.O.filter(function (o) { return o.a.length !== 8 || o.a.some(function (x) { return E.ansErr({ obj: o.w }, x); }); });
t('più di 120 oggetti diversi con 8 risposte valide', D.O.length > 120 && new Set(D.O.map(function (o) { return o.w; })).size === D.O.length && !bad.length, bad.map(function (o) { return o.w; }));
t('più di 60 domande, per ognuno degli 8 gruppi', D.Q.length > 60 && new Set(D.Q.map(function (q) { return q.t; })).size === D.Q.length && [0, 1, 2, 3, 4, 5, 6, 7].every(function (c) { return D.Q.filter(function (q) { return q.c === c; }).length >= 7; }));
function mk(n, o) { var g = E.newGame(seats(n || 4), o || {}, T0); g.t = 0; g.obj = 'Chitarra'; return g; }
var g = mk(), gh = g.ghost[0], me = E.mediums(g, 0)[0], ri = E.mediums(g, 1)[0];
t('5 domande a squadra, di gruppi diversi', g.hands.every(function (h) { return h.length === 5 && new Set(h).size === 5 && new Set(h.map(function (q) { return D.Q[q].c; })).size >= 4; }));
t('domanda: solo i medium di turno, solo dalla loro mano', E.act(g, gh, { a: 'ask', q: g.hands[0][0] }, T0) !== null && E.act(g, ri, { a: 'ask', q: g.hands[1][0] }, T0) !== null && E.act(g, me, { a: 'ask', q: -1 }, T0) !== null);
var q0 = g.hands[0].slice(); t('una volta per oggetto si cambiano le domande', E.act(g, me, { a: 'swap' }, T0) === null && g.hands[0].join() !== q0.join() && E.act(g, me, { a: 'swap' }, T0) !== null);
E.act(g, me, { a: 'ask', q: g.hands[0][0] }, T0);
t('risponde solo il fantasma, con una parola', g.phase === 'answer' && E.act(g, me, { a: 'answer', t: 'corde' }, T0) !== null && E.act(g, gh, { a: 'answer', t: 'le corde' }, T0) !== null && E.act(g, gh, { a: 'answer', t: 'sì' }, T0) !== null);
t('la risposta non può essere l’oggetto', E.act(g, gh, { a: 'answer', t: 'chitarrista' }, T0) !== null && E.act(g, gh, { a: 'answer', t: 'Corde' }, T0) === null && g.phase === 'spell');
t('prima di una lettera non si può dire basta', E.act(g, me, { a: 'enough' }, T0) !== null);
E.tick(g, T0 + E.STEP); E.tick(g, T0 + 2 * E.STEP); t('le lettere escono una alla volta', E.shown(E.cur(g)) === 'co' && g.phase === 'spell');
t('«Basta!» lo dicono i medium di turno', E.act(g, ri, { a: 'enough' }, T0) !== null && E.act(g, me, { a: 'enough' }, T0) === null && g.phase === 'guess');
t('tentativo sbagliato: si sa quante lettere iniziali sono giuste', E.act(g, ri, { a: 'guess', t: 'x' }, T0) !== null && E.act(g, me, { a: 'guess', t: 'chiodo' }, T0) === null && g.tries[0].n === 3 && g.t === 1 && g.phase === 'ask' && g.hands[1].length === 5);
t('Spiraglio: una volta per oggetto, solo sulle domande degli altri', E.act(g, me, { a: 'peek', i: 0 }, T0) !== null && E.act(g, ri, { a: 'peek', i: 0 }, T0) === null && g.asks[0].cat && E.act(g, ri, { a: 'peek', i: 0 }, T0) !== null);
E.act(g, ri, { a: 'ask', q: g.hands[1][0] }, T0); E.act(g, g.ghost[1], { a: 'answer', t: 're' + 'mo' }, T0); for (var i = 1; i < 5; i++) E.tick(g, T0 + i * E.STEP * 2); t('finita la parola si passa al tentativo', g.phase === 'guess' && g.asks[1].full);
E.act(g, ri, { a: 'guess', t: 'chitara' }, T0); t('oggetto indovinato: un punto alla squadra', g.phase === 'reveal' && g.pts.join() === '0,1' && g.players[ri].hits === 1);
var gh0 = g.ghost[0]; E.act(g, 0, { a: 'ok' }, T0); t('con un nuovo oggetto cambia il fantasma', g.phase === 'ask' && g.ghost[0] !== gh0 && !g.asks.length && !g.peek[1]);
g.t = 1; E.act(g, E.mediums(g, 1)[0], { a: 'ask', q: g.hands[1][0] }, T0); E.advance; E.act(g, g.ghost[1], { a: 'answer', t: 'zanzibar' }, T0); E.tick(g, T0 + 1e5); E.act(g, E.mediums(g, 1)[0], { a: 'enough' }, T0); E.act(g, E.mediums(g, 1)[0], { a: 'guess', t: g.obj }, T0); E.act(g, 0, { a: 'ok' }, T0); t('vince chi arriva agli oggetti richiesti', g.phase === 'over' && g.team === 1 && g.winners.length === 2);
g = mk(4, { timer: 60 }); t('tempo scaduto: la domanda parte da sola, il fantasma muto perde il turno', E.tick(g, T0 + 60000) && g.phase === 'answer' && E.tick(g, T0 + 120000) && g.phase === 'guess' && !g.asks.length);
// una squadra sola
g = E.newGame(seats(2), { mode: 'coop', breath: 18 }, T0); var c = E.mediums(g, 0)[0]; g.obj = 'Chitarra'; E.act(g, c, { a: 'ask', q: g.hands[0][0] }, T0); E.act(g, g.ghost[0], { a: 'answer', t: 'musicista' }, T0); for (i = 0; i < 3; i++) { E.tick(g, 1e6 + i * 1e5); } E.act(g, c, { a: 'enough' }, 2e6);
t('in 2: ogni lettera costa fiato', g.breath === 15 && g.nt === 1 && g.phase === 'guess'); E.act(g, c, { a: 'pass' }, 2e6); t('in 2: si continua con la stessa squadra', g.phase === 'ask' && g.t === 0);
g.breath = 1; E.act(g, c, { a: 'ask', q: g.hands[0][0] }, 2e6); E.act(g, g.ghost[0], { a: 'answer', t: 'musicista' }, 2e6); E.tick(g, 3e6); t('finito il fiato resta un ultimo tentativo', g.phase === 'guess' && g.breath === 0); E.act(g, c, { a: 'pass' }, 3e6); t('poi l’oggetto è perso', g.phase === 'reveal' && g.res === null);
// partite intere
function play(n, o) { var g = E.newGame(seats(n, true), o, T0), now = T0, guard = 0; while (g.phase !== 'over' && guard++ < 6000) { var did = false; for (var p = 0; p < n && g.phase !== 'over'; p++) { var a = B.decide(g, p); if (a) { var e = E.act(g, p, a, now); if (e) t('automatico: ' + e, false, a); else did = true; } } if (!did) { now = g.until || now + 1000; if (!E.tick(g, now)) E.forceNext(g, now); } } return g; }
var N = 0, asks = 0, words = 0, none = 0, cw = 0, cn = 0;
[4, 5, 6, 8].forEach(function (n) { E.OPT.goal.forEach(function (goal) { for (var k = 0; k < 6; k++) { var g = play(n, { goal: goal, timer: k % 2 ? 60 : 0 }); if (g.phase !== 'over') t('partita a squadre in ' + n, false, g.phase); g.hist.forEach(function (h) { words++; asks += h.n; if (h.t == null) none++; }); N++; } }); });
[2, 3, 4].forEach(function (n) { E.OPT.breath.forEach(function (b) { for (var k = 0; k < 12; k++) { var g = play(n, { mode: 'coop', breath: b }); if (g.phase !== 'over') t('una squadra in ' + n, false, g.phase); cn++; if (g.won) cw++; N++; } }); });
t('partite intere: tutte finite', N === 180); console.log('a squadre: ' + (asks / words).toFixed(1) + ' domande per oggetto, ' + none + ' oggetti su ' + words + ' senza soluzione · una squadra: vinte ' + Math.round(100 * cw / cn) + '%');
console.log('Sussurri: ' + ok + ' prove superate, ' + ko + ' fallite'); process.exit(ko ? 1 : 0);
