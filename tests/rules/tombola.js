// gioco: tombola
// Prove delle regole della Tombola (una prova per regola) e partite intere tra giocatori automatici
var path = require('path'), SRC = path.join(__dirname, '../../src/tombola/');
var E = require(SRC + 'engine.js'), B = require(SRC + 'bot.js');
var ok = 0, ko = 0;
function t(name, cond, extra) { if (cond) ok++; else { ko++; console.log('NO  ' + name, extra === undefined ? '' : extra); } }
function seats(n, cards, bots) { var a = []; for (var i = 0; i < n; i++) a.push({ uid: 'u' + i, nick: 'G' + i, bot: !!bots, cards: cards || 2 }); return a; }
var T0 = 1000;
// cartelle
var bad = 0;
for (var s = 0; s < 300; s++) {
  var six = E.series(), all = [];
  six.forEach(function (c) {
    c.forEach(function (r) { if (r.filter(Boolean).length !== 5) bad++; });
    for (var k = 0; k < 9; k++) { var col = c.map(function (r) { return r[k]; }).filter(Boolean); if (!col.length || col.length > 3) bad++; col.forEach(function (n, i) { if (i && col[i - 1] >= n) bad++; if ((n === 90 ? 8 : Math.floor(n / 10)) !== k) bad++; all.push(n); }); }
  });
  if (all.sort(function (a, b) { return a - b; }).join() !== Array.apply(null, Array(90)).map(function (x, i) { return i + 1; }).join()) bad++;
}
t('300 serie di 6 cartelle: 5 numeri per riga, colonne in ordine, tutti i 90 numeri una volta', bad === 0, bad);
var bc = E.boardCards();
t('il tabellone ha 6 riquadri con tutti i 90 numeri', bc.length === 6 && [].concat.apply([], bc.map(function (c) { return [].concat.apply([], c); })).sort(function (a, b) { return a - b; }).join() === Array.apply(null, Array(90)).map(function (x, i) { return i + 1; }).join() && bc[0][1].join() === '11,12,13,14,15' && bc[1][0].join() === '6,7,8,9,10');
t('90 nomi della smorfia', E.SMORFIA.length === 91 && E.SMORFIA.slice(1).every(Boolean));
// modalità
var g = E.newGame(seats(3), { mode: 'auto' }, T0);
t('estrae solo l’host', E.act(g, 1, { a: 'draw' }, T0, false) !== null && E.act(g, 0, { a: 'draw' }, T0, true) === null && g.drawn.length === 1 && g.drawn[0] === g.bag[0]);
t('con il computer non si scelgono i numeri né si annulla', E.act(g, 0, { a: 'undo' }, T0, true) !== null);
g = E.newGame(seats(3), { mode: 'board', caller: 'u1' }, T0);
t('tabellone: estrae chi lo tiene, anche se non è l’host', E.act(g, 0, { a: 'draw' }, T0, true) !== null && E.act(g, 1, { a: 'draw' }, T0, false) === null && g.players[1].cards.length === 6 && g.players[1].cost === 12);
g = E.newGame(seats(3), { mode: 'board', caller: 'u1', boardPlays: false }, T0);
t('chi tiene il tabellone può anche solo chiamare i numeri', g.players[1].cards.length === 0 && g.players[1].cost === 0 && g.pot === 8);
g = E.newGame(seats(3), { mode: 'real' }, T0);
t('numeri veri: li sceglie l’host, una volta sola, da 1 a 90', E.act(g, 1, { a: 'draw', n: 5 }, T0, false) !== null && E.act(g, 0, { a: 'draw', n: 5 }, T0, true) === null && E.act(g, 0, { a: 'draw', n: 5 }, T0, true) !== null && E.act(g, 0, { a: 'draw', n: 91 }, T0, true) !== null && E.act(g, 0, { a: 'draw' }, T0, true) !== null && g.drawn.join() === '5');
g = E.newGame(seats(2), { mode: 'auto', every: 10 }, T0);
t('estrazione da sola ogni 10 secondi', !E.tick(g, T0 + 9000) && E.tick(g, T0 + 10000) && g.drawn.length === 1 && g.until === T0 + 20000);
// premi, con cartelle scelte
function fixed(opts, n) { var g = E.newGame(seats(n || 3, 1), Object.assign({ mode: 'real' }, opts), T0); for (var i = 0; i < g.players.length; i++) { var rows = []; for (var r = 0; r < 3; r++) { var row = []; for (var k = 1; k <= 5; k++) row.push(i * 15 + r * 5 + k); rows.push(row); } g.players[i].cards = [rows]; } return g; }
function D(g, list) { list.forEach(function (n) { var e = E.act(g, 0, { a: 'draw', n: n }, T0, true); if (e) throw new Error(e); }); }
g = fixed({ play: 'easy' });
D(g, [1, 6]); t('due numeri su righe diverse non fanno ambo', g.awards.length === 0);
D(g, [2]); t('ambo sulla stessa riga', g.awards.length === 1 && g.awards[0].k === 'ambo' && g.awards[0].who[0].p === 0 && E.curKind(g) === 'terno');
D(g, [16, 17]); t('l’ambo si vince una volta sola', g.awards.length === 1);
D(g, [18, 3]); t('il terno va a chi lo fa per primo', g.awards.length === 2 && g.awards[1].who[0].p === 1);
E.act(g, 0, { a: 'undo' }, T0, true); t('annullare un numero senza premi non toglie premi', g.awards.length === 2 && g.drawn.length === 6);
E.act(g, 0, { a: 'undo' }, T0, true); t('annullare il numero toglie anche il suo premio', g.awards.length === 1 && E.curKind(g) === 'terno' && g.drawn.indexOf(18) < 0);
// montepremi
g = fixed({ play: 'easy' }); g.pot = 100; var pr = E.prizes(g);
t('montepremi diviso 10-15-20-25-30', [pr.ambo, pr.terno, pr.quaterna, pr.cinquina, pr.tombola].join() === '10,15,20,25,30');
g.pot = 13; pr = E.prizes(g); t('gli arrotondamenti vanno alla tombola', pr.ambo + pr.terno + pr.quaterna + pr.cinquina + pr.tombola === 13 && pr.tombola >= 3);
g.pot = 100; g.players[1].cards[0][0][1] = 2; D(g, [1, 16, 2]);
t('ambo con lo stesso numero: si divide', g.awards[0].who.length === 2 && E.money(g)[0].win === 5 && E.money(g)[1].win === 5 && E.money(g)[2].win === 0);
t('chi non vince perde il costo delle cartelle', E.money(g)[2].now === 50 - 2);
g = E.newGame(seats(2, 2), { purse: { u0: 1, u1: 80 } }, T0);
t('senza monete la banca te ne ridà', g.players[0].purse === 50 && g.players[0].gift && g.players[1].purse === 80);
t('senza monete finte non c’è montepremi', E.newGame(seats(2), { money: false }, T0).pot === 0);
// in euro
function sum(o) { return Object.keys(o).reduce(function (x, k) { return x + o[k]; }, 0); }
g = E.newGame(seats(5, 2), { cur: 'euro', price: 100 }, T0); pr = E.prizes(g);
t('euro: 10 cartelle da 1 € fanno 10 € divisi 1, 1,50, 2, 2,50, 3', g.pot === 1000 && [pr.ambo, pr.terno, pr.quaterna, pr.cinquina, pr.tombola].join() === '100,150,200,250,300' && g.players[0].cost === 200);
var badE = 0; for (var pz = 5; pz <= 5000; pz += 35) for (var nc = 1; nc <= 6; nc++) [false, true].forEach(function (tb) { var q = E.newGame(seats(3, nc), { cur: 'euro', price: pz, tombolino: tb }, T0), r = E.prizes(q); if (sum(r) !== q.pot || q.pot !== 3 * nc * pz || Object.keys(r).some(function (k) { return r[k] % 5; })) badE++; });
t('euro: i premi danno sempre la somma raccolta, a passi di 5 centesimi', badE === 0, badE);
t('euro: prezzo non valido, si torna a quello normale', [0, -3, 'x', 9999999].every(function (v) { return E.newGame(seats(2), { cur: 'euro', price: v }, T0).opts.euro === E.EURO.def; }));
t('euro: scritture', E.euro(150) === '1,50 €' && E.euro(200) === '2 €' && E.euro(-5) === '−0,05 €');
g = E.newGame(seats(3, 2).concat([{ uid: 'b', nick: 'Bot', bot: true, cards: 6 }]), { mode: 'real', play: 'easy', cur: 'euro', price: 50 }, T0);
t('euro: gli automatici non pagano', g.pot === 300 && g.players[3].cost === 0);
g.players.forEach(function (P, i) { P.cards = i < 3 ? [fixed({}).players[0].cards[0]] : P.cards; });
g.players[3].cards = [[[0, 88, 89, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0, 0]]];
D(g, [88, 89]); t('euro: e non vincono', g.awards.length === 0 && E.curKind(g) === 'ambo');
D(g, [1, 2]); g.pot = 1000; var me3 = E.money(g).map(function (m) { return m.win; });
t('euro: premio in tre, si divide senza perdere centesimi', me3.join() === '35,35,30,0', me3);
g.players[0].bot = true; t('euro: chi passa all’automatico a partita iniziata può ancora vincere', E.holds(g, 0, 'ambo').length === 1);
t('euro: le monete finte non si toccano', E.newGame(seats(2), { cur: 'euro', price: 100, purse: { u0: 0 } }, T0).players[0].gift === false);
// chiamare a voce
g = fixed({ play: 'shout' }); D(g, [1, 2]);
t('a voce: il premio non arriva da solo', g.awards.length === 0);
t('chiamata sbagliata: nessun premio', E.act(g, 1, { a: 'shout' }, T0) === null && g.awards.length === 0 && g.fx[g.fx.length - 1].k === 'false');
t('chiamata giusta', E.act(g, 0, { a: 'shout' }, T0) === null && g.awards.length === 1 && E.act(g, 0, { a: 'shout' }, T0) !== null);
D(g, [3]); t('dal numero dopo si gioca per il premio successivo', E.curKind(g) === 'terno');
D(g, [4, 5]); E.act(g, 0, { a: 'shout' }, T0); D(g, [31]); E.act(g, 0, { a: 'shout' }, T0); D(g, [32]); E.act(g, 0, { a: 'shout' }, T0); D(g, [6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
t('tombola a voce: qualche secondo per gli altri, poi si chiude', E.act(g, 0, { a: 'shout' }, T0) === null && g.phase === 'play' && g.closing && E.act(g, 0, { a: 'draw', n: 40 }, T0, true) !== null && E.tick(g, T0 + 7000) && g.phase === 'over' && g.winners.join() === '0');
t('i premi stanno nello stato finale', g.final.place[0] === 1 && g.final.money[0].pts === 16);
// tombolino
g = fixed({ play: 'easy', tombolino: true }); D(g, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
t('con il tombolino si continua dopo la tombola', g.phase === 'play' && E.curKind(g) === 'tombolino' && g.awards.length === 5);
D(g, [16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30]);
t('il tombolino va alla seconda cartella piena', g.phase === 'over' && g.awards[5].k === 'tombolino' && g.awards[5].who[0].p === 1 && g.winners.join() === '0');
// tutte le cartelle fanno tombola con lo stesso numero: il tombolino non resta appeso
['easy', 'shout'].forEach(function (play) {
  g = E.newGame(seats(2, 1), { mode: 'real', play: play, tombolino: true }, T0); g.players[1].cards = JSON.parse(JSON.stringify(g.players[0].cards)); g.pot = 100;
  [].concat.apply([], g.players[0].cards[0]).filter(Boolean).forEach(function (n) { E.act(g, 0, { a: 'draw', n: n }, T0, true); if (play === 'shout') { E.act(g, 0, { a: 'shout' }, T0); E.act(g, 1, { a: 'shout' }, T0); } });
  t('tombola di tutte le cartelle insieme (' + play + '): si chiude e il tombolino va alla tombola', g.phase === 'over' && g.winners.length === 2 && g.drawn.length === 15 && E.prizes(g).tombolino === 0 && Object.keys(E.prizes(g)).reduce(function (x, k) { return x + E.prizes(g)[k]; }, 0) === 100, [g.phase, g.drawn.length, g.awards.length]);
});
// partite intere
var games = 0, tot = 0;
['auto', 'board'].forEach(function (mode) { E.PLAYS.forEach(function (play) { [2, 5, 12, 20].forEach(function (n) { for (var k = 0; k < 8; k++) {
  var st = seats(n, 1 + k % 6, true); if (k % 4 === 3) st.forEach(function (x) { x.bot = false; });
  var g = E.newGame(st, { mode: mode, play: play, tombolino: k % 2 === 0, money: k % 3 !== 0, cur: k % 4 === 3 ? 'euro' : 'coin', price: 35 }, T0), now = T0, guard = 0;
  while (g.phase !== 'over' && guard++ < 400) {
    for (var p = 0; p < n; p++) { var a = B.decide(g, p); if (a) { var e = E.act(g, p, a, now, false); if (e) t('automatico: ' + e, false); } }
    now += 1000; if (!E.tick(g, now) && !g.closing && g.phase === 'play') { var er = E.act(g, 0, { a: 'draw' }, now, true); if (er) t('estrazione: ' + er, false); }
  }
  var M = g.final && g.final.money, paid = M ? M.reduce(function (x, m) { return x + m.win; }, 0) : -1;
  var tb = g.awards.filter(function (a) { return a.k === 'tombola'; })[0], lone = tb && g.awards.length === 5 && tb.who.length === g.players.reduce(function (x, P) { return x + P.cards.length; }, 0);   // tutte le cartelle insieme: niente tombolino
  if (g.phase !== 'over' || (g.awards.length !== g.kinds.length && !lone) || paid > g.pot || (g.opts.euro && paid !== g.pot) || g.drawn.length > 90) t('partita intera ' + mode + ' ' + play + ' ' + n, false, [g.phase, g.awards.length, paid, g.pot]);
  games++; tot += g.drawn.length;
} }); }); });
t('partite intere: tutte finite con tutti i premi', games === 192);
console.log('numeri estratti in media: ' + (tot / games).toFixed(1));
console.log('Tombola: ' + ok + ' prove superate, ' + ko + ' fallite'); process.exit(ko ? 1 : 0);
