// gioco: alveare
// Prove delle regole di Alveare (una prova per regola) e partite intere tra giocatori automatici
var path = require('path'), SRC = path.join(__dirname, '../../src/alveare/');
var E = require(SRC + 'engine.js'), B = require(SRC + 'bot.js');
var ok = 0, ko = 0;
function t(name, cond, extra) { if (cond) ok++; else { ko++; console.log('NO  ' + name, extra === undefined ? '' : extra); } }
function seats(n, bots) { var a = []; for (var i = 0; i < n; i++) a.push({ uid: 'u' + i, nick: 'G' + i, bot: !!bots }); return a; }
function at(g, q, r) { return g.cells.findIndex(function (c) { return c.q === q && c.r === r; }); }
var T0 = 1000;

var g = E.newGame(seats(2), {}, T0);
t('in due: 37 celle; in quattro: 61', g.cells.length === 37 && E.newGame(seats(4), {}, T0).cells.length === 61);
var fl = g.cells.filter(function (c) { return c.f; });
t('fiori da 1 a 3, mai accanto, mai al centro', fl.length === 9 && fl.every(function (c) { return c.f >= 1 && c.f <= 3; }) && g.cells.every(function (c, i) { return !c.f || !E.neighbors(g, i).some(function (j) { return g.cells[j].f; }); }) && !g.cells[at(g, 0, 0)].f);
t('ogni cella ha al massimo 6 vicine', E.neighbors(g, at(g, 0, 0)).length === 6 && E.neighbors(g, at(g, 3, 0)).length === 3);
// alveare pilotato: un fiore al centro
g.cells.forEach(function (c) { c.f = 0; c.o = -1; }); var C = at(g, 0, 0); g.cells[C].f = 3;
var ring = E.neighbors(g, C);
t('solo chi è di turno', E.act(g, 1, { a: 'bee', i: ring[0] }, T0) !== null);
t('sui fiori non si posa', E.act(g, 0, { a: 'bee', i: C }, T0) !== null);
E.act(g, 0, { a: 'bee', i: ring[0] }, T0);
t('si posa e passa il turno', g.cells[ring[0]].o === 0 && g.turn === 1);
t('una cella occupata no', E.act(g, 1, { a: 'bee', i: ring[0] }, T0) !== null);
E.act(g, 1, { a: 'bee', i: ring[1] }, T0); E.act(g, 0, { a: 'bee', i: ring[2] }, T0); E.act(g, 1, { a: 'bee', i: at(g, 3, 0) }, T0); E.act(g, 0, { a: 'bee', i: ring[3] }, T0); E.act(g, 1, { a: 'bee', i: ring[4] }, T0);
t('il fiore resta aperto finché c’è una cella libera intorno', !g.cells[C].won && g.players[0].pts === 0);
E.act(g, 0, { a: 'bee', i: ring[5] }, T0);
t('fiore chiuso: chi ha più api prende il doppio', g.cells[C].won.join() === '0' && g.players[0].pts === 6 && g.players[0].flowers === 1 && g.players[1].pts === 0);
// pari in testa
var h = E.newGame(seats(2), {}, T0); h.cells.forEach(function (c) { c.f = 0; c.o = -1; }); var C2 = at(h, 0, 0); h.cells[C2].f = 2; var r2 = E.neighbors(h, C2);
r2.forEach(function (j, k) { if (k < 5) h.cells[j].o = k % 2; }); h.turn = 1;
E.act(h, 1, { a: 'bee', i: r2[5] }, T0);
t('pari in testa: ognuno prende il valore', h.cells[C2].won.join() === '0,1' && h.players[0].pts === 2 && h.players[1].pts === 2);
// favo più grande e fine
var f = E.newGame(seats(2), {}, T0); f.cells.forEach(function (c) { c.f = 0; c.o = 1; });
var a0 = at(f, 0, 0), a1 = at(f, 1, 0), a2 = at(f, 2, 0), a3 = at(f, -2, 0); [a0, a1, a2, a3].forEach(function (i) { f.cells[i].o = 0; }); f.cells[at(f, 3, 0)].o = -1;
t('il favo più grande conta le api attaccate', E.largest(f, 0) === 3);
E.act(f, 0, { a: 'bee', i: at(f, 3, 0) }, T0);
t('alveare pieno: +1 ogni 2 api del favo più grande, poi la classifica', f.phase === 'over' && f.players[0].group === 4 && f.players[0].pts === 2 && f.players[1].pts === Math.floor(f.players[1].group / 2) && f.winners.length >= 1);
// partite intere tra automatici
var bad = 0, N = +process.argv[2] || 10;
for (var n = 2; n <= 4; n++) for (var k = 0; k < N; k++) {
  var z = E.newGame(seats(n, true), {}, T0), guard = 0;
  while (z.phase !== 'over' && guard++ < 200) { var p = E.decider(z), mv = B.decide(z, p), err = E.act(z, p, mv, T0); if (err) { bad++; console.log('errore', err, JSON.stringify(mv)); break; } }
  if (z.phase !== 'over') { bad++; console.log('non finita'); }
  if (z.cells.some(function (c) { return c.f && !c.won; })) { bad++; console.log('fiore rimasto aperto'); }
}
t('partite tra automatici da 2 a 4 giocatori finite senza errori e con tutti i fiori chiusi', bad === 0, bad);
console.log('Alveare: ' + ok + ' prove superate, ' + ko + ' fallite');
if (ko) process.exitCode = 1;
