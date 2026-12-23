// gioco: emoji
// Prove delle regole di Emoji in scena (una prova per regola) e partite intere tra giocatori automatici
var path = require('path'), SRC = path.join(__dirname, '../../src/emoji/');
var D = require(SRC + 'data.js'), E = require(SRC + 'engine.js'), B = require(SRC + 'bot.js');
var ok = 0, ko = 0;
function t(name, cond, extra) { if (cond) ok++; else { ko++; console.log('NO  ' + name, extra === undefined ? '' : extra); } }
function seats(n, teams, bots) { var a = []; for (var i = 0; i < n; i++) a.push({ uid: 'u' + i, nick: 'G' + i, team: teams ? teams[i] : i % 2, bot: !!bots }); return a; }
function find(ans) { return D.ITEMS.findIndex(function (x) { return x[0] === ans; }); }
var T0 = 1000;

t('ogni titolo ha categoria, livello e un indizio fatto solo di emoji', D.ITEMS.every(function (x) { return D.CATS.indexOf(x[1]) >= 0 && (x[2] >= 1 && x[2] <= 3) && x[3].split(' ').every(E.isEmoji); }));
t('la tastiera ha solo emoji', D.PAD.every(function (c) { return c.list.every(E.isEmoji); }));
var padAll = []; D.PAD.forEach(function (c) { padAll = padAll.concat(c.list); });
t('la tastiera non ripete emoji, in nessun gruppo', padAll.length === new Set(padAll).size && padAll.length > 1000, padAll.length);
t('ogni indizio dei giocatori automatici si può scrivere con la tastiera', D.ITEMS.every(function (x) { return x[3].split(' ').every(function (e) { return padAll.indexOf(e) >= 0; }); }), D.ITEMS.filter(function (x) { return !x[3].split(' ').every(function (e) { return padAll.indexOf(e) >= 0; }); }).map(function (x) { return x[0]; }));
t('nessuna risposta ripetuta e tutte riconosciute (anche le alternative)', new Set(D.ITEMS.map(function (x) { return E.norm(x[0]); })).size === D.ITEMS.length && D.ITEMS.every(function (x) { return [x[0]].concat(x[4]).every(function (a) { return E.right(a, x); }); }));
t('ogni categoria ha titoli facili, difficili e diabolici', D.CATS.every(function (c) { return [1, 2, 3].every(function (l) { return D.ITEMS.some(function (x) { return x[1] === c && x[2] === l; }); }); }));
t('lettere, numeri e testo non sono emoji', !['a', 'ciao', '7', 'x😀', '😀 😀', '<b>', ''].some(E.isEmoji) && E.isEmoji('1️⃣') && E.isEmoji('🇮🇹') && E.isEmoji('🧜‍♀️'));
t('risposte: articolo, maiuscole, errori di battitura, altre risposte', E.right('re leone', D.ITEMS[find('Il re leone')]) && E.right('TITANIK', D.ITEMS[find('Titanic')]) && E.right('star wars', D.ITEMS[find('Guerre stellari')]) && !E.right('Tritone', D.ITEMS[find('Titanic')]));
t('modi di dire lunghi: bastano quasi tutte le parole', E.right('una mela al giorno toglie il medico', D.ITEMS[find('Una mela al giorno toglie il medico di torno')]) && E.right('chi dorme non prende pesci', D.ITEMS[find('Chi dorme non piglia pesci')]) && !E.right('chi dorme', D.ITEMS[find('Chi dorme non piglia pesci')]));
var g = E.newGame(seats(4, [0, 1, 0, 1]), { teams: 2, time: 60 }, T0);
t('squadre e ordine dei registi alternato', g.teams.length === 2 && g.order.map(function (o) { return o.p; }).join() === '0,1,2,3' && g.phase === 'pick' && g.regista === 0);
t('tre titoli: facile, difficile e diabolico', D.ITEMS[g.choices[0]][2] === 1 && D.ITEMS[g.choices[1]][2] === 2 && D.ITEMS[g.choices[2]][2] === 3);
t('sceglie solo il regista', E.act(g, 1, { a: 'pick', i: 0 }, T0) !== null);
g.choices = [find('Titanic'), find('Piove sul bagnato')];
t('il regista sceglie', E.act(g, 0, { a: 'pick', i: 0 }, T0) === null && g.phase === 'play' && E.item(g)[0] === 'Titanic' && g.until === T0 + 60000);
t('solo emoji', E.act(g, 0, { a: 'emo', e: 'nave' }, T0) !== null && E.act(g, 0, { a: 'emo', e: '🚢' }, T0) === null && g.clue.join() === '🚢');
t('le emoji le mette solo il regista', E.act(g, 2, { a: 'emo', e: '🧊' }, T0) !== null);
E.act(g, 0, { a: 'emo', e: '🧊' }, T0); E.act(g, 0, { a: 'emo', e: '💔' }, T0); E.act(g, 0, { a: 'undo' }, T0);
t('togli l’ultima', g.clue.join() === '🚢,🧊');
t('il regista non indovina', E.act(g, 0, { a: 'guess', t: 'Titanic' }, T0) !== null);
t('gli avversari non rispondono durante il turno', E.act(g, 1, { a: 'guess', t: 'Titanic' }, T0) !== null);
t('risposta sbagliata del compagno', E.act(g, 2, { a: 'guess', t: 'La nave dei sogni' }, T0 + 1000) === null && g.guesses.length === 1 && !g.guesses[0].ok);
t('il regista segna 🔥 e lo toglie', E.act(g, 0, { a: 'mark', i: 0, m: 'hot' }, T0) === null && g.guesses[0].m === 'hot' && E.act(g, 0, { a: 'mark', i: 0, m: 'hot' }, T0) === null && g.guesses[0].m === null);
t('cambiare titolo una volta', E.act(g, 0, { a: 'skip' }, T0) === null && E.item(g)[2] === 1 && E.item(g)[0] !== 'Titanic' && !g.clue.length && E.act(g, 0, { a: 'skip' }, T0) !== null);
g.item = find('Titanic');
t('indovinato presto: punti + bonus', E.act(g, 2, { a: 'guess', t: 'titanic' }, T0 + 5000) === null && g.phase === 'reveal' && g.teams[0].total === 2 && g.hit.bonus === 1 && g.players[2].guessed === 1 && g.players[0].told === 1);
t('i risultati restano qualche secondo, poi il prossimo regista', E.tick(g, g.until) && g.phase === 'pick' && g.regista === 1);
// tempo finito: si ruba
E.act(g, 1, { a: 'pick', i: 1 }, T0 + 20000); var lv = E.item(g)[2], ans = E.item(g)[0];
t('tempo finito: le altre squadre possono rubare', E.tick(g, g.until) && g.phase === 'steal' && E.canGuess(g, 0) && E.canGuess(g, 2) && !E.canGuess(g, 3));
t('durante il furto la squadra del regista non risponde', E.act(g, 3, { a: 'guess', t: ans }, g.until - 1000) !== null);
t('rubato: solo i punti del titolo', E.act(g, 0, { a: 'guess', t: ans }, g.until - 1000) === null && g.hit.steal && g.teams[0].total === 2 + lv && g.hit.bonus === 0);
E.tick(g, g.until); E.act(g, 2, { a: 'pick', i: 0 }, T0); E.tick(g, g.until);
t('nessuno ruba: niente punti', E.tick(g, g.until) && g.phase === 'reveal' && !g.hit && g.hist.length === 3);
E.tick(g, g.until); E.act(g, 3, { a: 'pick', i: 0 }, T0); E.tick(g, g.until); E.tick(g, g.until);
t('dopo l’ultimo regista vince la squadra con più punti', E.tick(g, g.until) && g.phase === 'over' && g.winners.join() === '0' && g.final.place.join() === '1,2');
var s3 = E.newGame(seats(6, [0, 1, 2, 0, 1, 2]), { teams: 3, rounds: 2 }, T0);
t('3 squadre e 2 giri: ognuno regista due volte', s3.order.length === 12 && s3.order.slice(0, 3).map(function (o) { return s3.players[o.p].team; }).join() === '0,1,2');
t('il titolo scelto non torna nella stessa partita', (function () { var z = E.newGame(seats(4), {}, T0), seen = {}; for (var k = 0; k < 4; k++) { E.tick(z, z.until); var a = E.item(z)[0]; if (seen[a]) return false; seen[a] = 1; E.tick(z, z.until); E.tick(z, z.until); E.tick(z, z.until); } return true; })());
// titoli in più, categoria scelta, livello diabolico
t('almeno 1.500 titoli', D.ITEMS.length >= 1500, D.ITEMS.length);
t('una sola categoria', (function () { var z = E.newGame(seats(4), { cat: 'Cibo', rounds: 3 }, T0); for (var k = 0; k < 60 && z.phase !== 'over'; k++) { if (z.phase === 'pick' && !z.choices.every(function (i, l) { return D.ITEMS[i][1] === 'Cibo' && D.ITEMS[i][2] === l + 1; })) return false; E.tick(z, z.until); } return z.phase === 'over'; })());
// tutti contro tutti
var f = E.newGame(seats(3), { mode: 'ffa', time: 60 }, T0);
t('tutti contro tutti: ognuno per sé, un turno a testa', f.teams.length === 3 && f.teams[1].name === 'G1' && f.order.length === 3);
E.act(f, 0, { a: 'pick', i: 1 }, T0);
t('tutti contro tutti: indovinano tutti tranne il regista', E.canGuess(f, 1) && E.canGuess(f, 2) && !E.canGuess(f, 0));
E.act(f, 2, { a: 'guess', t: E.item(f)[0] }, T0 + 1000);
t('tutti contro tutti: punti a chi indovina e al regista', f.teams[2].total === 3 && f.teams[0].total === 2 && f.hit.dp === 2 && f.teams[0].hist.join() === '2');
E.tick(f, f.until); E.tick(f, f.until);
t('tutti contro tutti: niente furto', E.tick(f, f.until) && f.phase === 'reveal' && !f.hit);
// raffica
var ra = E.newGame(seats(4), { mode: 'raffica', time: 60 }, T0);
t('raffica: due scelte', ra.choices.length === 2 && E.act(ra, 0, { a: 'pick', i: 2 }, T0) !== null);
E.act(ra, 0, { a: 'pick', i: 0 }, T0);
var tit = {}; for (var q = 0; q < 3; q++) { tit[E.item(ra)[0]] = 1; E.act(ra, 0, { a: 'emo', e: '🚢' }, T0 + 10); E.act(ra, 2, { a: 'guess', t: E.item(ra)[0] }, T0 + 100); }
t('raffica: dopo ogni titolo ne arriva un altro; al terzo un punto in più', ra.phase === 'play' && Object.keys(tit).length === 3 && ra.teams[0].total === 4 && !ra.clue.length && !ra.guesses.length && ra.hist.length === 3);
t('raffica: tre cambi di titolo', E.act(ra, 0, { a: 'skip' }, T0) === null && E.act(ra, 0, { a: 'skip' }, T0) === null && E.act(ra, 0, { a: 'skip' }, T0) === null && E.act(ra, 0, { a: 'skip' }, T0) !== null);
t('raffica: a tempo finito niente furto', E.tick(ra, ra.until) && ra.phase === 'reveal' && ra.teams[0].hist.join() === '4' && ra.teams[1].hist.join() === '0');
// concorso
var c = E.newGame(seats(3), { mode: 'gara', time: 60, finale: true }, T0);
t('concorso: tutti compongono lo stesso titolo', c.phase === 'compose' && c.order.length === 3 && E.pending(c).length === 3);
t('concorso: non si consegna vuoto', E.act(c, 0, { a: 'comp', turn: 0, c: ['ciao'], done: true }, T0) !== null);
E.act(c, 0, { a: 'comp', turn: 0, c: ['🚢', 'x', '🧊'], done: true }, T0); E.act(c, 1, { a: 'comp', turn: 0, c: Array(20).fill('🚢') }, T0);
t('concorso: solo emoji, al massimo 8', c.comp[0].c.join('') === '🚢🧊' && c.comp[1].c.length === 8 && !c.comp[1].done);
t('concorso: dopo la consegna non si cambia', E.act(c, 0, { a: 'comp', turn: 0, c: ['🧊'] }, T0) !== null);
t('concorso: a tempo finito vale anche chi non ha consegnato, purché abbia messo qualcosa', E.tick(c, c.until) && c.phase === 'vote' && c.entries.slice().sort().join() === '0,1');
t('concorso: il proprio e i racconti che non ci sono non si votano', E.act(c, 0, { a: 'vote', p: 0 }, T0) !== null && E.act(c, 0, { a: 'vote', p: 2 }, T0) !== null);
E.act(c, 0, { a: 'vote', p: 1 }, T0); E.act(c, 1, { a: 'vote', p: 0 }, T0); E.act(c, 2, { a: 'vote', p: 1 }, T0);
t('concorso: un punto a voto, uno in più al vincitore', c.phase === 'reveal' && c.res.win === 1 && c.teams.map(function (x) { return x.total; }).join() === '1,3,0');
E.tick(c, c.until);
t('concorso: nessun racconto, nessun voto', E.tick(c, c.until) && c.phase === 'reveal' && c.res.win === null);
E.tick(c, c.until);
t('concorso: l’ultimo titolo vale doppio', E.finale(c) && E.mult(c) === 2);
// regole a sorpresa
function withRule(r, o) { var x = E.newGame(seats(4), Object.assign({ time: 60 }, o), T0); x.opts.extra = true; x.rule = r; return x; }
var w = withRule('few'); E.act(w, 0, { a: 'pick', i: 0 }, T0); for (q = 0; q < 4; q++) E.act(w, 0, { a: 'emo', e: '🚢' }, T0);
t('solo 4 emoji', E.act(w, 0, { a: 'emo', e: '🚢' }, T0) !== null && w.clue.length === 4);
w = withRule('ban'); w.ban = 'Animali'; E.act(w, 0, { a: 'pick', i: 0 }, T0);
t('gruppo vietato', E.act(w, 0, { a: 'emo', e: '🐶' }, T0) !== null && E.act(w, 0, { a: 'emo', e: '🚢' }, T0) === null);
w = withRule('noundo'); E.act(w, 0, { a: 'pick', i: 0 }, T0); E.act(w, 0, { a: 'emo', e: '🚢' }, T0);
t('buona la prima', E.act(w, 0, { a: 'undo' }, T0) !== null && E.act(w, 0, { a: 'clear' }, T0) !== null);
w = withRule('memory'); E.act(w, 0, { a: 'pick', i: 0 }, T0); ['🚢', '🧊', '💔', '🌊'].forEach(function (e) { E.act(w, 0, { a: 'emo', e: e }, T0); });
t('memoria corta: solo le ultime 3', E.shown(w).join('') === '🧊💔🌊'); w.rule = 'reverse';
t('al contrario', E.shown(w).join('') === '🌊💔🧊🚢');
w = withRule('shrink'); E.act(w, 0, { a: 'pick', i: 0 }, T0); t('tempo ridotto', w.until === T0 + 30000);
w = withRule('double'); E.act(w, 0, { a: 'pick', i: 2 }, T0); E.act(w, 2, { a: 'guess', t: E.item(w)[0] }, T0); t('vale doppio', w.teams[0].total === 8);
t('la regola cambia a ogni giro di squadre e non si ripete subito', (function () { var z = E.newGame(seats(6), { extra: true, rounds: 3 }, T0), last = null, prev = null; while (z.phase !== 'over') { if (z.phase === 'pick') { var gr = z.order[z.turn].grp; if (gr === last ? z.rule !== prev : z.rule === prev) return false; last = gr; prev = z.rule; } E.tick(z, z.until); } return true; })());
t('si usano solo le regole spuntate, mai quelle escluse dalla modalità', E.rulePool({ mode: 'teams', few: true }).join() === 'few' && E.rulePool({ mode: 'gara', memory: true }).indexOf('memory') < 0);
// gran finale, aiuti, premi
var gf = E.newGame(seats(4), { rounds: 2, finale: true }, T0); gf.turn = 4; gf.round = 2;
t('gran finale: l’ultimo giro vale doppio', E.mult(gf) === 2 && !E.finale(E.newGame(seats(4), { rounds: 1, finale: true }, T0)));
var ai = E.newGame(seats(4), { aid: true, time: 60 }, T0); E.act(ai, 0, { a: 'pick', i: 0 }, T0);
t('lettere in aiuto: niente, lunghezza, iniziali', E.aidLevel(ai, T0 + 20000) === 0 && E.aidLevel(ai, T0 + 31000) === 1 && E.aidLevel(ai, T0 + 46000) === 2 && E.maskOf('Il re leone', 1).join() === '__,__,_____' && E.maskOf('L’era glaciale', 2).join() === 'L’___,G_______');
t('a fine partita: un cuore, non al proprio racconto, e i premi', (function () { f.hist[0].clue = ['🚢']; while (f.phase !== 'over') E.tick(f, f.until); return E.act(f, 0, { a: 'like', i: 0 }) !== null && E.act(f, 1, { a: 'like', i: 0 }) === null && E.awards(f)[0].k === 'art' && E.act(f, 1, { a: 'like', i: 0 }) === null && f.likes[1] == null; })());
t('controllo delle squadre', E.checkSeats(seats(4, [0, 0, 0, 1]), {}) !== null && E.checkSeats(seats(4), {}) === null && E.checkSeats(seats(3), { mode: 'gara' }) === null && E.checkSeats(seats(2), { mode: 'ffa' }) !== null);
// partite intere tra automatici
E.MODES.forEach(function (m) { for (var n = 3; n <= 12; n += 3) for (var k = 0; k < 6; k++) {
  if (E.teamed(m) && n < 4) continue;
  var b = E.newGame(seats(n, null, true), { mode: m, rounds: 2, extra: true, aid: true, finale: true }, T0), now = T0, nxt = b.players.map(function () { return 0; }), guard = 0, er = 0;
  while (b.phase !== 'over' && guard++ < 60000) {
    now += 500; if (E.tick(b, now)) continue;
    for (var p = 0; p < n; p++) { if (now < nxt[p]) continue; nxt[p] = now + (p === b.regista ? 1500 : 6000); var a = B.decide(b, p, now); if (a) { var err = E.act(b, p, a, now); if (err) { er++; console.log('errore', m, b.rule, err, JSON.stringify(a)); } } }
  }
  t('partita ' + m + ' con ' + n + ' automatici e regole a sorpresa', b.phase === 'over' && !er && b.winners.length > 0 && Array.isArray(E.awards(b)));
} });
var bad = 0, N = +process.argv[2] || 10;
for (var n = 4; n <= 12; n += 2) for (var k = 0; k < N; k++) {
  var nt = 2 + (k % 3), tm = []; for (var i = 0; i < n; i++) tm.push(i % nt);
  var b = E.newGame(seats(n, tm, true), { teams: nt, rounds: 1 }, T0), now = T0, nxt = tm.map(function () { return 0; }), guard = 0;
  while (b.phase !== 'over' && guard++ < 40000) {
    now += 500; if (E.tick(b, now)) continue;
    for (var p = 0; p < n; p++) { if (now < nxt[p]) continue; nxt[p] = now + (p === b.regista ? 1500 : 7000); var a = B.decide(b, p, now); if (a) { var err = E.act(b, p, a, now); if (err) { bad++; console.log('errore', err, JSON.stringify(a)); } } }
  }
  if (b.phase !== 'over') { bad++; console.log('non finita'); }
}
t('partite tra automatici da 4 a 12 giocatori, 2-4 squadre, finite senza errori', bad === 0, bad);
console.log('Emoji in scena: ' + ok + ' prove superate, ' + ko + ' fallite');
process.exit(ko ? 1 : 0);
