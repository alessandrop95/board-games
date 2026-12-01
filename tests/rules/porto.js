// gioco: porto
// Prove delle regole di Il Porto (una prova per regola) e partite intere tra giocatori automatici
var path = require('path'), SRC = path.join(__dirname, '../../src/porto/');
var E = require(SRC + 'engine.js'), B = require(SRC + 'bot.js');
var ok = 0, ko = 0;
function t(name, cond, extra) { if (cond) ok++; else { ko++; console.log('NO  ' + name, extra === undefined ? '' : extra); } }
function seats(n, bots) { var a = []; for (var i = 0; i < n; i++) a.push({ uid: 'u' + i, nick: 'G' + i, bot: !!bots }); return a; }
var T0 = 1000;

var g = E.newGame(seats(3), {}, T0);
t('3 navi al molo, 4 ordini sul banco, traguardo 20', g.docks.length === 3 && g.row.length === 4 && g.deck.length === 18 && g.opts.target === 20 && g.phase === 'take');
t('navi da 2 a 4 merci', g.docks.every(function (S) { var n = E.sum(S.cargo); return n >= 2 && n <= 4; }));
t('ordini da 3 a 5 merci con i punti giusti', g.row.concat(g.deck).every(function (O) { var n = E.sum(O.need); return n >= 3 && n <= 5 && O.pts >= 3 && O.pts <= 9; }));
t('traguardo scelto', E.newGame(seats(2), { target: 30 }, T0).opts.target === 30 && E.newGame(seats(2), { target: 7 }, T0).opts.target === 20);
t('solo chi è di turno', E.act(g, 1, { a: 'ship', i: 0 }, T0) !== null);
t('prima si sceglie la nave', E.act(g, 0, { a: 'order', i: 0 }, T0) !== null && E.act(g, 0, { a: 'pass' }, T0) !== null);
// nave pilotata: si scarica tutto e arriva una nave nuova
g.docks[1] = { cargo: [2, 1, 0, 0], id: 99 }; g.row[0] = { id: 50, need: [2, 1, 0, 0], pts: 5 };
t('si scarica tutta la nave', E.act(g, 0, { a: 'ship', i: 1 }, T0) === null && g.players[0].store.join() === '2,1,0,0' && g.docks[1].id !== 99);
t('con un ordine pagabile si può consegnare', g.phase === 'deliver' && g.turn === 0 && E.deliverable(g, 0).indexOf(0) >= 0);
t('non si consegna un ordine che non si può pagare', (function () { var bad = g.row.findIndex(function (O, i) { return i > 0 && !E.canPay(g.players[0].store, O.need); }); return bad < 0 || E.act(g, 0, { a: 'order', i: bad }, T0) !== null; })());
var d0 = g.deck.length;
t('si consegna: punti, merci pagate e nuovo ordine sul banco', E.act(g, 0, { a: 'order', i: 0 }, T0) === null && g.players[0].pts === 5 && g.players[0].store.join() === '0,0,0,0' && g.row.length === 4 && g.deck.length === d0 - 1 && g.players[0].done.join() === '50');
t('poi tocca al giocatore dopo', g.turn === 1 && g.phase === 'take');
// senza ordini pagabili il turno passa da solo
g.row = [{ id: 60, need: [0, 0, 0, 5], pts: 7 }, { id: 61, need: [0, 0, 5, 0], pts: 7 }]; g.docks[0] = { cargo: [1, 1, 0, 0], id: 98 };
E.act(g, 1, { a: 'ship', i: 0 }, T0);
t('niente da consegnare: il turno passa da solo', g.turn === 2 && g.phase === 'take');
// magazzino pieno
g.players[2].store = [5, 3, 1, 0]; g.docks[2] = { cargo: [2, 0, 1, 0], id: 97 };
E.act(g, 2, { a: 'ship', i: 2 }, T0);
t('massimo 10 merci: quelle in più tornano al mare, dalle più numerose', E.sum(g.players[2].store) === 10 && g.players[2].store[0] === 5 && g.players[2].lost === 2);
// mercato
var m = E.newGame(seats(2), {}, T0); m.players[0].store = [3, 0, 0, 0]; m.row = [{ id: 80, need: [1, 1, 0, 0], pts: 3 }];
t('al mercato servono 2 merci uguali', E.act(m, 0, { a: 'trade', give: 1, get: 0 }, T0) !== null && E.act(m, 0, { a: 'trade', give: 0, get: 0 }, T0) !== null);
t('mercato: 2 merci uguali per 1 a scelta, poi si può consegnare', E.act(m, 0, { a: 'trade', give: 0, get: 1 }, T0) === null && m.players[0].store.join() === '1,1,0,0' && m.phase === 'deliver');
// fine partita: si finisce il giro
var f = E.newGame(seats(3), { target: 15 }, T0);
f.players[1].pts = 14; f.turn = 1; f.row = [{ id: 70, need: [1, 0, 0, 0], pts: 3 }, { id: 71, need: [0, 1, 0, 0], pts: 3 }]; f.deck = [];
f.docks = [{ cargo: [1, 0, 0, 0], id: 1 }, { cargo: [0, 1, 0, 0], id: 2 }, { cargo: [0, 0, 1, 0], id: 3 }];
E.act(f, 1, { a: 'ship', i: 0 }, T0); E.act(f, 1, { a: 'order', i: 0 }, T0);
t('al traguardo si finisce il giro', f.last && f.phase === 'take' && f.turn === 2);
f.players[2].store = [0, 0, 0, 0]; f.docks[0] = { cargo: [0, 1, 0, 0], id: 4 };
E.act(f, 2, { a: 'ship', i: 0 }, T0); E.act(f, 2, { a: 'pass' }, T0);
t('l’ultimo del giro gioca, poi la partita finisce', f.phase === 'over' && f.winners.join() === '1');
// partite intere tra automatici
var bad = 0, N = +process.argv[2] || 10, turns = 0, games = 0;
for (var n = 2; n <= 4; n++) for (var k = 0; k < N; k++) {
  var z = E.newGame(seats(n, true), { target: [15, 20, 30][k % 3] }, T0), guard = 0;
  while (z.phase !== 'over' && guard++ < 2000) { var p = E.decider(z), mv = B.decide(z, p); var err = E.act(z, p, mv, T0); if (err) { bad++; console.log('errore', err, JSON.stringify(mv)); break; } }
  if (z.phase !== 'over') { bad++; console.log('non finita'); }
  turns += z.turnN; games++;
  if (z.players.some(function (P) { return E.sum(P.store) > E.CAP; })) { bad++; console.log('magazzino oltre il limite'); }
}
t('partite tra automatici da 2 a 4 giocatori finite senza errori', bad === 0, bad);
console.log('turni per partita in media: ' + Math.round(turns / games));
console.log('Il Porto: ' + ok + ' prove superate, ' + ko + ' fallite');
if (ko) process.exitCode = 1;
