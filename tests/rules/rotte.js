// gioco: rotte
// Prove delle regole di Rotte di vento (una prova per regola) e regate intere tra giocatori automatici
var path = require('path'), SRC = path.join(__dirname, '../../src/rotte/');
var E = require(SRC + 'engine.js'), B = require(SRC + 'bot.js');
var ok = 0, ko = 0;
function t(name, cond, extra) { if (cond) ok++; else { ko++; console.log('NO  ' + name, extra === undefined ? '' : extra); } }
function seats(n, bots) { var a = []; for (var i = 0; i < n; i++) a.push({ uid: 'u' + i, nick: 'G' + i, bot: !!bots }); return a; }
var T0 = 1000;

var g = E.newGame(seats(3), {}, T0);
t('tutti sulla linea di partenza, 3 carte a testa, si sceglie insieme', g.players.every(function (P) { return E.isLine(P.pos[0], P.pos[1]) && P.hand.length === 3 && P.next === 0; }) && g.phase === 'plan' && g.round === 1);
t('le boe e la linea si raggiungono da ogni casella libera', [E.BUOYS[0], E.BUOYS[1], null].every(function (tg) { var f = E.field(tg); return Object.keys(f).length > 60; }));
t('velocità: traverso 3, poppa 2, bolina 1, controvento ferma', E.speed(1, 0) === 3 && E.speed(0, 0) === 2 && E.speed(2, 0) === 1 && E.speed(3, 0) === 0);
t('carte: raffica +1, spinnaker 3 (non controvento)', E.speed(0, 0, 'raffica') === 3 && E.speed(2, 0, 'spi') === 3 && E.speed(3, 0, 'spi') === 0);
t('serve una direzione', E.act(g, 0, { a: 'sail' }, T0) !== null);
t('solo carte che hai', E.act(g, 0, { a: 'sail', d: 1, c: g.players[1].hand.indexOf('spi') >= 0 && g.players[0].hand.indexOf('spi') < 0 ? 'spi' : 'nessuna' }, T0) !== null);
g.wind = 0; g.players[0].pos = [-2, 4]; g.players[0].hand = ['raffica', 'virata', 'spi'];
t('si sceglie in segreto e si può cambiare', E.act(g, 0, { a: 'sail', d: 2 }, T0) === null && E.act(g, 0, { a: 'sail', d: 1 }, T0) === null && g.phase === 'plan' && E.pending(g).join() === '1,2');
t('la virata non va controvento né nella stessa direzione', E.act(g, 1, { a: 'sail', d: 1, c: g.players[1].hand[0] === 'virata' ? 'virata' : (g.players[1].hand = ['virata', 'raffica', 'spi'], 'virata'), d2: 3 }, T0) !== null && E.act(g, 1, { a: 'sail', d: 1, c: 'virata', d2: 1 }, T0) !== null);
E.act(g, 1, { a: 'sail', d: 0 }, T0); E.act(g, 2, { a: 'sail', d: 3 }, T0);
t('quando hanno scelto tutti si naviga', g.phase === 'show' && g.res.moves.length === 3);
t('la barca va dritta per i suoi passi', g.players[0].pos.join() === '1,1' || g.players[0].pos.join() === [-2 + 3, 4 - 3].join());
t('controvento si resta fermi', g.res.moves[2].from.join() === g.players[2].pos.join());
t('i risultati restano qualche secondo, poi il vento può girare', !E.tick(g, T0 + 100) && E.tick(g, T0 + E.SHOW_MS + 10) && g.phase === 'plan' && g.round === 2);
// isole e bordo fermano la barca
var b = E.newGame(seats(2), {}, T0); b.wind = 0; var P = b.players[0]; P.pos = [-2, 0];
E.sail(b, P, 0, 3, []);
t('un’isola ferma la barca prima', P.pos.join() === '-1,0');
P.pos = [4, 0]; E.sail(b, P, 0, 3, []);
t('il bordo della mappa ferma la barca', P.pos.join() === '5,0');
// boe e traguardo
var c = E.newGame(seats(2), {}, T0), Q = c.players[0]; Q.pos = [2, -3]; Q.next = 0;
E.sail(c, Q, 0, 1, []);
t('passando accanto alla boa la si gira', Q.next === 1);
Q.pos = [1, -4]; Q.next = 0; E.sail(c, Q, 0, 3, []);
t('le boe vanno girate in ordine', Q.next === 1);
var f = E.newGame(seats(2), {}, T0); f.players[0].next = 2; f.players[0].pos = [-1, 4]; f.wind = 5;
E.act(f, 0, { a: 'sail', d: 5 }, T0); E.act(f, 1, { a: 'sail', d: 1 }, T0);
t('dopo le due boe si taglia il traguardo', f.players[0].done === f.round);
E.tick(f, T0 + E.SHOW_MS + 10);
t('la regata finisce alla fine del round in cui qualcuno arriva', f.phase === 'over' && f.winners.join() === '0');
// regate intere tra automatici
var bad = 0, N = +process.argv[2] || 10, rounds = 0, races = 0;
for (var n = 2; n <= 6; n++) for (var k = 0; k < N; k++) {
  var z = E.newGame(seats(n, true), {}, T0), now = T0, guard = 0;
  while (z.phase !== 'over' && guard++ < 400) {
    now += 100;
    if (z.phase === 'plan') { for (var p = 0; p < n; p++) { var mv = B.decide(z, p); if (mv) { var err = E.act(z, p, mv, now); if (err) { bad++; console.log('errore', err, JSON.stringify(mv)); } } } }
    else E.tick(z, now + E.SHOW_MS);
  }
  if (z.phase !== 'over') { bad++; console.log('non finita'); }
  if (!z.players.some(function (P2) { return P2.done; })) { bad++; console.log('nessuno è arrivato'); }
  rounds += z.round; races++;
}
t('regate tra automatici da 2 a 6 giocatori finite con un arrivo', bad === 0, bad);
console.log('round per regata in media: ' + (rounds / races).toFixed(1));
console.log('Rotte di vento: ' + ok + ' prove superate, ' + ko + ' fallite');
if (ko) process.exitCode = 1;
