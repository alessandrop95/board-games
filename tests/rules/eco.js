// gioco: eco
// Prove delle regole di Senza eco (una prova per regola), delle parole condivise e partite intere tra automatici
var path = require('path'), SRC = path.join(__dirname, '../../src/');
var E = require(SRC + 'eco/engine.js'), B = require(SRC + 'eco/bot.js'), P = require(SRC + 'shared/parole.js');
var ok = 0, ko = 0; function t(n, c, x) { if (c) ok++; else { ko++; console.log('NO  ' + n, x === undefined ? '' : x); } }
function seats(n, b) { var a = []; for (var i = 0; i < n; i++) a.push({ uid: 'u' + i, nick: 'G' + i, bot: !!b }); return a; }
var T0 = 1000;
// parole
t('almeno 500 parole, tutte diverse e con 5 o più associazioni', P.L.length >= 500 && P.L.every(function (e) { return e.t.length >= 5; }));
t('singolare, plurale e diminutivi sono uguali', P.same('gatto', 'gatti') && P.same('gatto', 'gattino') && P.same('lago', 'laghi') && P.same('Città', 'citta'));
t('parole diverse non sono uguali', !P.same('pesca', 'pesce') && !P.same('porto', 'porta') && !P.same('sole', 'solo') && !P.same('faro', 'faraone'));
t('la stessa famiglia della parola è vietata', P.near('pescatore', 'Pesca') && P.near('gattone', 'Gatto') && !P.near('mare', 'Faro'));
function mk(n, o) { var g = E.newGame(seats(n || 4), o || {}, T0); g.who = 0; g.trio = ['Faro', 'Vulcano', 'Pirata']; return g; }
var g = mk();
t('sceglie solo chi ascolta', E.act(g, 1, { a: 'pick', i: 0 }, T0) !== null && E.act(g, 0, { a: 'pick', i: 4 }, T0) !== null && E.act(g, 0, { a: 'pick', i: 0 }, T0) === null && g.word === 'Faro' && g.phase === 'write');
t('chi ascolta non scrive indizi', E.act(g, 0, { a: 'clue', t: 'mare' }, T0) !== null);
t('un indizio è una parola sola', E.act(g, 1, { a: 'clue', t: 'luce forte' }, T0) !== null && E.act(g, 1, { a: 'clue', t: '' }, T0) !== null && E.act(g, 1, { a: 'clue', t: 'supercalifragilisti' }, T0) !== null);
t('l’indizio non può essere la parola', E.act(g, 1, { a: 'clue', t: 'fari' }, T0) !== null);
t('si può cambiare indizio finché si scrive', E.act(g, 1, { a: 'clue', t: 'mare' }, T0) === null && E.act(g, 1, { a: 'clue', t: 'nave' }, T0) !== null && E.act(g, 1, { a: 'undo' }, T0) === null && E.act(g, 1, { a: 'clue', t: 'Luce' }, T0) === null);
E.act(g, 2, { a: 'clue', t: 'luci' }, T0); E.act(g, 3, { a: 'clue', t: 'torre' }, T0);
t('gli indizi uguali si annullano a vicenda', g.phase === 'check' && E.alive(g).map(function (c) { return c.t; }).join() === 'torre');
var ix = g.clues.map(function (c) { return c.t; }).indexOf('torre');
t('chi scrive può togliere e rimettere un indizio', E.act(g, 0, { a: 'strike', i: ix }, T0) !== null && E.act(g, 1, { a: 'strike', i: ix }, T0) === null && !E.alive(g).length && E.act(g, 2, { a: 'strike', i: ix }, T0) === null && E.alive(g).length === 1);
E.act(g, 1, { a: 'ok' }, T0); E.act(g, 2, { a: 'ok' }, T0); t('si indovina quando tutti hanno controllato', g.phase === 'check' && E.act(g, 3, { a: 'ok' }, T0) === null && g.phase === 'guess');
t('indovina solo chi ascolta', E.act(g, 1, { a: 'guess', t: 'faro' }, T0) !== null && E.act(g, 0, { a: 'guess', t: ' FARO ' }, T0) === null && g.res === 'ok' && E.hits(g) === 1);
function upto(g, guess) { E.act(g, g.who, { a: 'pick', i: 0 }, T0); g.word = 'Vulcano'; E.writers(g).forEach(function (w, i) { for (var k = 0; k < E.need(g); k++) E.act(g, w, { a: 'clue', t: ['lava', 'cratere', 'isola', 'eruzione', 'cenere', 'magma'][i * E.need(g) + k] }, T0); }); E.writers(g).forEach(function (w) { E.act(g, w, { a: 'ok' }, T0); }); if (guess === null) E.act(g, g.who, { a: 'pass' }, T0); else E.act(g, g.who, { a: 'guess', t: guess }, T0); }
g = mk(); upto(g, 'vulcamo'); t('un errore di battitura vale lo stesso', g.res === 'ok');
g = mk(); upto(g, 'montagna'); E.act(g, 0, { a: 'ok' }, T0); t('un errore si porta via anche la parola dopo', g.k === 2 && g.hist.length === 2 && g.hist[1].res === 'lost' && g.who === 1);
g = mk(); upto(g, null); E.act(g, 0, { a: 'ok' }, T0); t('passare costa solo quella parola', g.k === 1 && g.hist.length === 1);
g = mk(); upto(g, 'eruttatore'); t('gli altri possono dare per buona la risposta', E.act(g, 0, { a: 'accept' }, T0) !== null && E.act(g, 1, { a: 'accept' }, T0) === null && g.res === 'ok' && E.hits(g) === 1 && g.hist.length === 1);
g = mk(3); upto(g, 'vulcano'); t('in 3 si scrivono due indizi a testa', g.two && g.clues.length === 4 && g.res === 'ok');
g = mk(4, { mode: 'gara' }); upto(g, 'vulcano'); t('gara: 2 punti a chi indovina, 1 a chi l’ha aiutato', g.players.map(function (x) { return x.score; }).join() === '2,1,1,1');
t('gara: tutti ascoltano lo stesso numero di volte', E.newGame(seats(4), { mode: 'gara', words: 9 }, T0).total === 8 && E.newGame(seats(5), { mode: 'gara', words: 12 }, T0).total === 10 && E.newGame(seats(10), { mode: 'gara', words: 6 }, T0).total === 10);
g = mk(4, { timer: 45 }); E.act(g, 0, { a: 'pick', i: 0 }, T0); E.act(g, 1, { a: 'clue', t: 'mare' }, T0); t('quando scade il tempo valgono gli indizi scritti', !E.tick(g, T0 + 44000) && E.tick(g, T0 + 45000) && g.phase === 'check' && g.clues.length === 1);
g = E.newGame(seats(4), { seen: P.L.slice(0, 200).map(function (e) { return e.w; }) }, T0); t('le parole già uscite non tornano', g.deck.concat(g.trio).every(function (w) { return P.L.slice(0, 200).every(function (e) { return e.w !== w; }); }));
// partite intere
var N = 0, H = 0, W = 0, wins = 0;
['coop', 'gara'].forEach(function (mode) { [3, 4, 5, 7, 10].forEach(function (n) { E.OPT.words.forEach(function (w) { for (var k = 0; k < 6; k++) {
  var g = E.newGame(seats(n, true), { mode: mode, words: w }, T0), now = T0, guard = 0;
  while (g.phase !== 'over' && guard++ < 4000) { var did = false; for (var p = 0; p < n; p++) { var a = B.decide(g, p); if (a) { var e = E.act(g, p, a, now); if (e) t('automatico: ' + e, false, a); else did = true; } } if (!did) { now = g.until || now; E.tick(g, now); } }
  if (g.phase !== 'over' || g.hist.length !== g.total) t('partita intera ' + mode + ' ' + n, false, [g.phase, g.hist.length, g.total]);
  N++; if (mode === 'coop') { H += E.hits(g); W += g.total; if (g.won) wins++; }
} }); }); });
t('partite intere: tutte finite', N === 180); console.log('automatici: parole indovinate ' + Math.round(100 * H / W) + '%, partite vinte ' + Math.round(100 * wins / 90) + '%');
console.log('Senza eco: ' + ok + ' prove superate, ' + ko + ' fallite'); process.exit(ko ? 1 : 0);
