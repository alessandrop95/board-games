// gioco: villaggio
// Prove delle regole di Villaggio (una prova per regola) e partite intere tra giocatori automatici
var path = require('path'), SRC = path.join(__dirname, '../../src/villaggio/');
var E = require(SRC + 'engine.js'), B = require(SRC + 'bot.js');
var ok = 0, ko = 0;
function t(name, cond, extra) { if (cond) ok++; else { ko++; console.log('NO  ' + name, extra === undefined ? '' : extra); } }
function seats(n, bots) { var a = []; for (var i = 0; i < n; i++) a.push({ uid: 'u' + i, nick: 'G' + i, bot: !!bots }); return a; }
function spot(g, k, nth) { var i = -1, c = 0; g.spots.forEach(function (S, j) { if (S.k === k && i < 0) { if (c === (nth || 0)) i = j; c++; } }); return i; }
var T0 = 1000;

var g = E.newGame(seats(2), {}, T0);
t('in due 8 posti, in tre 11, in quattro 12', g.spots.length === 8 && E.newGame(seats(3), {}, T0).spots.length === 11 && E.newGame(seats(4), {}, T0).spots.length === 12);
t('8 round, 3 abitanti, una risorsa per tipo, 4 edifici in fila', g.opts.rounds === 8 && g.round === 1 && g.players.every(function (P) { return P.left === 3 && P.res.join() === '1,1,1'; }) && g.row.length === 4);
t('round scelti', E.newGame(seats(2), { rounds: 6 }, T0).opts.rounds === 6 && E.newGame(seats(2), { rounds: 5 }, T0).opts.rounds === 8);
t('solo chi è di turno', E.act(g, 1, { a: 'place', l: spot(g, 'bosco') }, T0) !== null);
t('bosco: 2 legno, poi tocca all’altro', E.act(g, 0, { a: 'place', l: spot(g, 'bosco') }, T0) === null && g.players[0].res.join() === '3,1,1' && g.turn === 1 && g.players[0].left === 2);
t('se un posto è occupato, è occupato', E.act(g, 1, { a: 'place', l: spot(g, 'bosco') }, T0) !== null);
t('mercato: bisogna scegliere la risorsa', E.act(g, 1, { a: 'place', l: spot(g, 'mercato') }, T0) !== null && E.act(g, 1, { a: 'place', l: spot(g, 'mercato'), r: 1 }, T0) === null && g.players[1].res.join() === '1,2,1');
// cantiere
var g2 = E.newGame(seats(2), {}, T0); g2.row = [6, 20, 21, 22]; g2.deck = g2.deck.filter(function (id) { return g2.row.indexOf(id) < 0; }); g2.players[0].res = [2, 1, 0];
t('il cantiere non si prende se non puoi costruire niente', (function () { var x = E.newGame(seats(2), {}, T0); x.players[0].res = [0, 0, 0]; x.row = [20, 21, 22, 23]; return E.legal(x, 0).indexOf(spot(x, 'cantiere')) < 0; })());
t('non si costruisce senza le risorse', E.act(g2, 0, { a: 'place', l: spot(g2, 'cantiere'), b: 20 }, T0) !== null);
t('cantiere: si paga, si prendono i punti, arriva un edificio nuovo', E.act(g2, 0, { a: 'place', l: spot(g2, 'cantiere'), b: 6 }, T0) === null && g2.players[0].pts === 3 && g2.players[0].res.join() === '0,0,0' && g2.players[0].built.join() === '6' && g2.row.length === 4 && g2.row.indexOf(6) < 0);
// municipio e botteghe
var m = E.newGame(seats(2), {}, T0); m.turn = 1; m.first = 0;
m.players[1].built = [0];   // Segheria: 1 legno a ogni round
E.act(m, 1, { a: 'place', l: spot(m, 'municipio') }, T0);
t('municipio: +1 punto', m.players[1].pts === 1);
['bosco', 'cava', 'campi', 'fiume', 'mercato'].forEach(function (k) { E.act(m, m.turn, { a: 'place', l: spot(m, k), r: 0 }, T0); });
t('finiti gli abitanti si passa al round dopo', m.round === 2 && m.players.every(function (P) { return P.left === 3; }));
t('chi è andato al municipio comincia il round dopo', m.turn === 1 && m.first === 1);
t('le botteghe producono a ogni round', m.players[1].res[0] >= 2);
// fine partita
var f = E.newGame(seats(2), { rounds: 6 }, T0); f.round = 6; f.players[0].res = [3, 3, 2]; f.players[1].res = [0, 0, 0]; f.players[0].pts = 4; f.players[1].pts = 6;
for (var s = 0; s < 6; s++) { var L = E.legal(f, f.turn).filter(function (i) { return f.spots[i].k !== 'cantiere'; }); E.act(f, f.turn, { a: 'place', l: L[0], r: 0 }, T0); }
t('dopo l’ultimo round: +1 ogni 3 risorse avanzate', f.phase === 'over' && f.players[0].bonus === Math.floor(E.sum(f.players[0].res) / 3) && f.winners.length >= 1);
// partite intere tra automatici
var bad = 0, N = +process.argv[2] || 10, pts = 0, games = 0;
for (var n = 2; n <= 4; n++) for (var k = 0; k < N; k++) {
  var z = E.newGame(seats(n, true), { rounds: [6, 8, 10][k % 3] }, T0), guard = 0;
  while (z.phase !== 'over' && guard++ < 500) { var p = E.decider(z), mv = B.decide(z, p), err = E.act(z, p, mv, T0); if (err) { bad++; console.log('errore', err, JSON.stringify(mv)); break; } }
  if (z.phase !== 'over') { bad++; console.log('non finita'); }
  if (z.players.some(function (P) { return P.res.some(function (x) { return x < 0; }); })) { bad++; console.log('risorse negative'); }
  pts += Math.max.apply(null, z.players.map(function (P) { return P.pts; })); games++;
}
t('partite tra automatici da 2 a 4 giocatori finite senza errori', bad === 0, bad);
console.log('punti del vincitore in media: ' + Math.round(pts / games));
console.log('Villaggio: ' + ok + ' prove superate, ' + ko + ' fallite');
if (ko) process.exitCode = 1;
