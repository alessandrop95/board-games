// gioco: carovane
// Prove delle regole di Carovane (una prova per regola) e partite intere tra giocatori automatici
var path = require('path'), SRC = path.join(__dirname, '../../src/carovane/');
var E = require(SRC + 'engine.js'), B = require(SRC + 'bot.js');
var ok = 0, ko = 0;
function t(name, cond, extra) { if (cond) ok++; else { ko++; console.log('NO  ' + name, extra === undefined ? '' : extra); } }
function seats(n, bots) { var a = []; for (var i = 0; i < n; i++) a.push({ uid: 'u' + i, nick: 'G' + i, bot: !!bots }); return a; }
function card(c, s) { return E.DECK.filter(function (C) { return C.c === c && C.s === s; })[0].id; }
var T0 = 1000;

var g = E.newGame(seats(3), {}, T0);
t('5 cammelli in partenza, 3 carte a testa, tessere 5-3-2-1, 2 corse', g.pos.join() === '0,0,0,0,0' && g.players.every(function (P) { return P.hand.length === 3; }) && g.bets[0].join() === '5,3,2,1' && g.opts.races === 2);
t('il mazzo: 45 carte, 9 per cammello', E.DECK.length === 45 && E.DECK.filter(function (C) { return C.c === 2; }).length === 9);
t('corse scelte', E.newGame(seats(2), { races: 3 }, T0).opts.races === 3 && E.newGame(seats(2), { races: 9 }, T0).opts.races === 2);
t('solo chi è di turno', E.act(g, 1, { a: 'bet', c: 0 }, T0) !== null);
t('solo le carte che hai', E.act(g, 0, { a: 'play', id: g.players[1].hand[0] }, T0) !== null);
g.players[0].hand[0] = card(2, 3);
t('giocare una carta: il cammello avanza e si pesca', E.act(g, 0, { a: 'play', id: card(2, 3) }, T0) === null && g.pos[2] === 3 && g.players[0].hand.length === 3 && g.turn === 1);
t('scommettere: si prende la tessera più alta', E.act(g, 1, { a: 'bet', c: 2 }, T0) === null && g.players[1].bets[0].v === 5 && g.bets[2].join() === '3,2,1' && g.turn === 2);
g.players[2].hand[0] = card(0, -1);
t('la tempesta non porta sotto la partenza', E.act(g, 2, { a: 'play', id: card(0, -1) }, T0) === null && g.pos[0] === 0);
g.bets[4] = [];
t('finite le tessere di un cammello non si scommette più', E.act(g, 0, { a: 'bet', c: 4 }, T0) !== null);
// arrivo: a parità di casella sta davanti chi è arrivato dopo
g.pos = [11, 9, 11, 0, 2]; g.stamp = [5, 1, 9, 0, 0]; g.stampN = 9;
t('a parità di casella sta davanti chi è arrivato per ultimo', E.ranking(g).slice(0, 2).join() === '2,0');
g.players[0].bets = [{ c: 0, v: 5 }, { c: 1, v: 3 }]; g.players[1].bets = [{ c: 2, v: 5 }]; g.players[2].bets = [];
g.turn = 0; g.players[0].hand[0] = card(0, 1);
E.act(g, 0, { a: 'play', id: card(0, 1) }, T0);
t('all’oasi la corsa finisce', g.phase === 'show' && g.res.rank[0] === 0 && g.res.rank[1] === 2);
t('scommesse: primo = il numero, secondo +1, gli altri −1', g.players[0].pts === 5 - 1 && g.players[1].pts === 1 && g.players[2].pts === 0 && g.players[0].right === 1);
t('i risultati restano qualche secondo', !E.tick(g, T0 + 1000) && E.tick(g, T0 + E.SHOW_MS + 10) && g.phase === 'play' && g.race === 2 && g.pos.join() === '0,0,0,0,0' && g.players.every(function (P) { return !P.bets.length && P.hand.length === 3; }));
g.pos = [11, 0, 0, 0, 0]; g.players[g.turn].hand[0] = card(0, 2); E.act(g, g.turn, { a: 'play', id: card(0, 2) }, T0); E.forceNext(g, T0);
t('dopo l’ultima corsa la classifica', g.phase === 'over' && g.winners.length >= 1);
// partite intere tra automatici
var bad = 0, N = +process.argv[2] || 10, turns = 0, races = 0;
for (var n = 2; n <= 6; n++) for (var k = 0; k < N; k++) {
  var z = E.newGame(seats(n, true), { races: 1 + k % 3 }, T0), guard = 0;
  while (z.phase !== 'over' && guard++ < 3000) {
    if (z.phase === 'show') { E.forceNext(z, T0); continue; }
    var p = E.decider(z), mv = B.decide(z, p), err = E.act(z, p, mv, T0); turns++;
    if (err) { bad++; console.log('errore', err, JSON.stringify(mv)); break; }
  }
  races += z.opts.races;
  if (z.phase !== 'over') { bad++; console.log('non finita'); }
}
t('partite tra automatici da 2 a 6 giocatori finite senza errori', bad === 0, bad);
console.log('turni per corsa in media: ' + Math.round(turns / races));
console.log('Carovane: ' + ok + ' prove superate, ' + ko + ' fallite');
if (ko) process.exitCode = 1;
