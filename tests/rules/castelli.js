// gioco: castelli
// Prove delle regole di Castelli di sabbia (una prova per regola) e partite intere tra giocatori automatici
var path = require('path'), SRC = path.join(__dirname, '../../src/castelli/');
var E = require(SRC + 'engine.js'), B = require(SRC + 'bot.js');
var ok = 0, ko = 0;
function t(name, cond, extra) { if (cond) ok++; else { ko++; console.log('NO  ' + name, extra === undefined ? '' : extra); } }
function seats(n, bots) { var a = []; for (var i = 0; i < n; i++) a.push({ uid: 'u' + i, nick: 'G' + i, bot: !!bots }); return a; }
function col(g, b) { return g.sand[b].join(); }
var T0 = 1000;

var g = E.newGame(seats(3), {}, T0);
t('6 round, 5 spiagge che valgono da 1 a 5, un’onda annunciata', g.opts.rounds === 6 && g.round === 1 && g.val.slice().sort().join() === '1,2,3,4,5' && g.wave >= 0 && g.wave < 5 && g.phase === 'build');
t('tempo per costruire scelto', E.newGame(seats(2), { time: 30 }, T0).until === T0 + 30000 && g.until === T0 + 45000);
t('opzioni non previste: valori normali', E.newGame(seats(2), { rounds: 99, time: 7 }, T0).opts.rounds === 6);
// round pilotato
g.val = [5, 4, 3, 2, 1]; g.wave = 4;
t('più di 10 secchielli no', E.act(g, 0, { a: 'build', s: [5, 5, 1, 0, 0] }, T0) !== null);
t('numeri negativi o con la virgola no', E.act(g, 0, { a: 'build', s: [-1, 5, 0, 0, 0] }, T0) !== null && E.act(g, 0, { a: 'build', s: [1.5, 0, 0, 0, 0] }, T0) !== null);
t('servono 5 spiagge', E.act(g, 0, { a: 'build', s: [5, 5] }, T0) !== null);
t('si costruisce in segreto', E.act(g, 0, { a: 'build', s: [6, 0, 4, 0, 0] }, T0) === null && g.phase === 'build' && E.pending(g).join() === '1,2');
t('si può cambiare idea finché gli altri non hanno finito', E.act(g, 0, { a: 'build', s: [5, 0, 4, 0, 1] }, T0) === null && g.players[0].put.join() === '5,0,4,0,1');
t('si possono lasciare secchielli in tasca', E.act(g, 1, { a: 'build', s: [3, 3, 0, 0, 0] }, T0) === null);
E.act(g, 2, { a: 'build', s: [5, 2, 0, 3, 0] }, T0);
// Faro 5-3-5 pari, Scogli 0-3-2 → G1, Pineta 4-0-0 → G0, Molo 0-0-3 → G2, Dune 1-0-0 → G0 (poi l'onda)
t('quando hanno finito tutti si scopre tutto', g.phase === 'show' && g.res.round === 1);
t('chi ha più sabbia da solo prende le conchiglie', g.players[0].pts === 3 + 1 && g.players[1].pts === 4 && g.players[2].pts === 2 && g.players[0].castles === 2);
t('pari in testa: nessun castello e la sabbia resta', g.res.who[0] === null && g.res.tied[0].join() === '0,2' && col(g, 0) === '5,3,5');
t('chi costruisce usa tutta la sua sabbia, quella degli altri resta', col(g, 1) === '0,0,2' && col(g, 2) === '0,0,0' && col(g, 3) === '0,0,0');
t('l’onda porta via la sabbia della sua spiaggia', col(g, 4) === '0,0,0' && g.res.washed.join() === '0,0,0');
t('durante i risultati non si costruisce', E.act(g, 1, { a: 'build', s: [1, 0, 0, 0, 0] }, T0) !== null);
t('i risultati restano qualche secondo', !E.tick(g, T0 + 1000) && E.tick(g, T0 + E.SHOW_MS + 10) && g.phase === 'build' && g.round === 2);
// la sabbia rimasta conta nel round dopo; chi non finisce in tempo mette 2 per spiaggia
g.val = [1, 2, 3, 4, 5]; g.wave = 0;
E.act(g, 0, { a: 'build', s: [0, 0, 0, 0, 10] }, T0); E.act(g, 1, { a: 'build', s: [0, 3, 0, 0, 0] }, T0);
t('chi non finisce in tempo: 2 secchielli per spiaggia', E.tick(g, g.until) && g.res.put[2].join() === '2,2,2,2,2');
t('la sabbia rimasta dai round prima si somma', g.res.piles[1].join() === '0,3,4' && g.res.who[1] === 2);
t('l’onda porta via anche la sabbia dei pari', g.res.piles[0].join() === '5,3,7' && g.res.who[0] === 2 && col(g, 0) === '0,0,0');
// fine partita
var f = E.newGame(seats(3), { rounds: 4 }, T0); f.round = 4; f.val = [5, 4, 3, 2, 1];
f.players[0].pts = 10; f.players[1].pts = 6; f.players[2].pts = 10; f.players[2].castles = 3; f.players[0].castles = 2;
E.act(f, 0, { a: 'build', s: [0, 0, 0, 0, 0] }, T0); E.act(f, 1, { a: 'build', s: [0, 0, 0, 0, 0] }, T0); E.act(f, 2, { a: 'build', s: [0, 0, 0, 0, 0] }, T0);
E.forceNext(f, T0 + 1);
t('dopo l’ultimo round vince chi ha più conchiglie, a parità più castelli', f.phase === 'over' && f.winners.join() === '2' && f.final.place.join() === '2,3,1');
var f2 = E.newGame(seats(2), { rounds: 4 }, T0); f2.round = 4;
E.act(f2, 0, { a: 'build', s: [0, 0, 0, 0, 0] }, T0); E.act(f2, 1, { a: 'build', s: [0, 0, 0, 0, 0] }, T0); E.forceNext(f2, T0 + 1);
t('pari anche nei castelli: vincono tutti e due', f2.winners.join() === '0,1' && f2.final.place.join() === '1,1');
// partite intere tra automatici
var bad = 0, N = +process.argv[2] || 10, built = 0, beaches = 0, spread = [];
for (var n = 2; n <= 6; n++) for (var k = 0; k < N; k++) {
  var z = E.newGame(seats(n, true), { rounds: [4, 6, 8][k % 3] }, T0), now = T0, guard = 0;
  while (z.phase !== 'over' && guard++ < 500) {
    now += 400;
    if (z.phase === 'build') { for (var p = 0; p < n; p++) { var mv = B.decide(z, p); if (mv) { var err = E.act(z, p, mv, now); if (err) { bad++; console.log('errore', err, JSON.stringify(mv)); } } } }
    else E.tick(z, now + E.SHOW_MS);
  }
  if (z.phase !== 'over') { bad++; console.log('non finita'); }
  z.hist.forEach(function (h) { h.who.forEach(function (w) { beaches++; if (w != null) built++; }); });
  var pts = z.players.map(function (P) { return P.pts; });
  spread.push(Math.max.apply(null, pts) - Math.min.apply(null, pts));
}
t('partite tra automatici da 2 a 6 giocatori finite senza errori', bad === 0, bad);
console.log('spiagge con un castello: ' + Math.round(built / beaches * 100) + '% · distacco medio tra primo e ultimo: ' + (spread.reduce(function (a, x) { return a + x; }, 0) / spread.length).toFixed(1));
console.log('Castelli di sabbia: ' + ok + ' prove superate, ' + ko + ' fallite');
if (ko) process.exitCode = 1;
