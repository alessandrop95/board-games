// gioco: disegna
// Prove delle regole di Disegna e indovina (una prova per regola) e partite intere con giocatori automatici
var path = require('path'), SRC = path.join(__dirname, '../../src/disegna/');
var D = require(SRC + 'data.js'), E = require(SRC + 'engine.js'), B = require(SRC + 'bot.js');
var ok = 0, ko = 0;
function t(name, cond, extra) { if (cond) ok++; else { ko++; console.log('NO  ' + name, extra === undefined ? '' : extra); } }
function seats(teams, bots) { return teams.map(function (tm, i) { return { uid: 'u' + i, nick: 'G' + i, team: tm, bot: !!(bots && bots[i]) }; }); }
var T0 = 1000000;

t('risposte: maiuscole, accenti, spazi, plurale ed errore di battitura', E.right('GATTI', 'gatto') && E.right('pupazzodineve', 'pupazzo di neve') && E.right('elefnate', 'elefante') && E.right('Felicita', 'felicità') && !E.right('gatto', 'gelato') && !E.right('', 'sole'));
t('l’apostrofo separa le parole e non conta come lettera', JSON.stringify(E.shape("tubo dell'acqua")) === JSON.stringify([{ n: 4, sep: '' }, { n: 4, sep: '’' }, { n: 5, sep: '' }]) && E.shapeText('fuochi d’artificio') === '16 lettere, 3 parole' && E.shapeText('clessidra') === '9 lettere');
t('la risposta vale con o senza apostrofo', ["lente d'ingrandimento", 'lente d’ingrandimento', 'lente dingrandimento', 'lente d ingrandimento', 'LENTE INGRANDIMENTO'].every(function (w) { return E.right(w, "lente d'ingrandimento"); }));
t('difficili: solo parole singole, senza apostrofi', D.HARD.every(function (w) { return /^[a-zàèéìòù]+$/.test(w); }), D.HARD.filter(function (w) { return !/^[a-zàèéìòù]+$/.test(w); }).join());
t('«quasi»: vicina ma non giusta', E.near('elefan', 'elefante') && !E.near('sole', 'sole') && !E.near('pizza', 'balena'));
t('parole senza doppioni', D.EASY.length > 150 && D.HARD.length > 150 && D.EASY.concat(D.HARD).every(function (w, i, a) { return a.findIndex(function (x) { return E.norm(x) === E.norm(w); }) === i; }), D.EASY.concat(D.HARD).filter(function (w, i, a) { return a.findIndex(function (x) { return E.norm(x) === E.norm(w); }) !== i; }));
t('prima di iniziare: squadre da almeno 2', E.checkSeats(seats([0, 1, 1]), 2) !== null && E.checkSeats(seats([0, 0, 0]), 2) !== null && E.checkSeats(seats([0, 0, 1, 1]), 2) === null);
var g = E.newGame(seats([0, 1, 0, 1, 1], [0, 0, 0, 0, 1]), { rounds: 2, time: 60 }, T0);
t('turni: ogni persona disegna una volta per giro, le squadre si alternano', g.order.map(function (o) { return o.p; }).join() === '0,1,2,3,0,1,2,3' && g.order[4].r === 2);
t('si comincia scegliendo tra una parola facile e una difficile', g.phase === 'choose' && g.drawer === 0 && D.EASY.indexOf(g.choices[0]) >= 0 && D.HARD.indexOf(g.choices[1]) >= 0);
t('sceglie solo chi disegna', E.act(g, 1, { a: 'choose', i: 1 }, T0 + 1000) !== null);
t('scelta: parola difficile, 2 punti, parte il tempo', E.act(g, 0, { a: 'choose', i: 1 }, T0 + 1000) === null && g.phase === 'draw' && g.pts === 2 && g.until === T0 + 61000 && g.word === g.choices[1]);
t('il disegno viene salvato (e ripulito)', E.act(g, 0, { a: 'pic', t: g.pic.t, s: [['#ff0000', 8, 10, 10, 2000, -5], ['bad']] }, T0 + 2000) === null && g.pic.s.length === 1 && g.pic.s[0].join() === '#ff0000,8,10,10,1000,0');
t('solo chi disegna manda il disegno', E.act(g, 2, { a: 'pic', t: g.pic.t, s: [] }, T0 + 2000) !== null);
t('gli avversari non indovinano durante il disegno', E.act(g, 1, { a: 'guess', w: g.word }, T0 + 3000) !== null);
t('chi disegna non indovina', E.act(g, 0, { a: 'guess', w: g.word }, T0 + 3000) !== null);
t('risposta sbagliata: resta nell’elenco', E.act(g, 2, { a: 'guess', w: 'pomodoro' }, T0 + 4000) === null && g.guesses.length === 1 && g.guesses[0].w === 'pomodoro');
t('risposta giusta in fretta: punti della parola +1', E.act(g, 2, { a: 'guess', w: g.word.toUpperCase() }, T0 + 5000) === null && g.phase === 'reveal' && g.teams[0].total === 3 && g.hit.p === 2 && !g.hit.steal);
t('poi si vede la parola e tocca all’altra squadra', E.tick(g, T0 + 5000 + E.REVEAL_MS) && g.phase === 'choose' && g.drawer === 1 && g.pic.s.length === 0 && g.guesses.length === 0);
t('tempo per scegliere: 30 secondi, o quelli decisi dal tavolo', E.newGame(seats([0, 1, 0, 1]), {}, T0).until === T0 + 30000 && E.newGame(seats([0, 1, 0, 1]), { choose: 90 }, T0).until === T0 + 90000 && E.newGame(seats([0, 1, 0, 1]), { choose: 7 }, T0).until === T0 + 30000);
t('se chi disegna non sceglie, parte la facile', E.tick(g, g.until) && g.phase === 'draw' && g.pts === 1);
var st = g.start;
t('tempo finito: le altre squadre possono rubare', E.tick(g, st + 60000) && g.phase === 'steal' && E.canGuess(g, 0) && !E.canGuess(g, 3));
t('i compagni di chi disegna non indovinano più', E.act(g, 3, { a: 'guess', w: g.word }, st + 61000) !== null);
t('furto: punti della parola, senza bonus', E.act(g, 0, { a: 'guess', w: g.word }, st + 62000) === null && g.hit.steal && g.teams[0].total === 4);
E.tick(g, g.until);
E.tick(g, g.until); E.tick(g, g.until); E.tick(g, g.until);
t('nessuno indovina: si passa avanti senza punti', g.phase === 'reveal' && g.hit === null && g.teams[0].total === 4 && g.teams[1].total === 0);
t('chi disegna può arrendersi: si passa al furto', (function () { E.tick(g, g.until); E.act(g, g.drawer, { a: 'choose', i: 0 }, g.until - 1000); return E.act(g, g.drawer, { a: 'skip' }, g.until - 1000) === null && g.phase === 'steal'; })());
// fine della partita
var f = E.newGame(seats([0, 1, 0, 1]), { rounds: 1 }, T0), now = T0;
for (var k = 0; k < 100 && f.phase !== 'over'; k++) { now = f.until; E.tick(f, now); }
t('dopo l’ultimo turno vince chi ha più punti (pari se nessuno indovina)', f.phase === 'over' && f.winners.length === 2);
t('opzioni fuori dall’elenco tornano a quelle normali', E.newGame(seats([0, 1, 0, 1]), { rounds: 9, time: 5, teams: 7 }, T0).opts.time === 80);
// partite con automatici che indovinano
var bad = 0, N = +process.argv[2] || 10, hits = 0, turns = 0;
for (var k2 = 0; k2 < N; k2++) for (var nt = 2; nt <= 4; nt++) {
  var tm = []; for (var i = 0; i < nt * 3; i++) tm.push(i % nt);
  var b = E.newGame(seats(tm, tm.map(function (x, i) { return i >= nt; })), { teams: nt, rounds: 1 }, T0), now2 = T0, guard = 0;
  while (b.phase !== 'over' && guard++ < 20000) {
    now2 += 900;
    if (E.tick(b, now2)) continue;
    if (b.phase === 'choose') { E.act(b, b.drawer, { a: 'choose', i: guard % 2 }, now2); continue; }
    for (var q = 0; q < b.players.length; q++) { var a = B.decide(b, q, now2); if (a && Math.random() < .2) { var err = E.act(b, q, a, now2); if (err) { bad++; console.log('errore', err, a); } break; } }
  }
  if (b.phase !== 'over') { bad++; console.log('non finita', b.phase); }
  turns += b.order.length; b.teams.forEach(function (T) { hits += T.total; });
}
t('partite con 2, 3 e 4 squadre finite senza errori', bad === 0, bad);
// parole già uscite nelle partite precedenti: non tornano finché ce ne sono di nuove
t('almeno 1000 parole facili e 700 difficili', D.EASY.length >= 1000 && D.HARD.length >= 700);
var seenW = D.EASY.slice(0, 200).concat(D.HARD.slice(0, 100)), fresh = 0;
for (var z = 0; z < 20; z++) { var gz = E.newGame(seats([0, 1, 0, 1]), { rounds: 1 }, T0, seenW); if (seenW.indexOf(gz.choices[0]) < 0 && seenW.indexOf(gz.choices[1]) < 0) fresh++; }
t('le parole già uscite a questo tavolo non vengono riproposte', fresh === 20);
var gw = E.newGame(seats([0, 1, 0, 1]), { rounds: 1 }, T0), firsts = gw.choices.slice();
t('nella stessa partita le parole proposte non si ripetono', gw.offered.length === 3 && new Set(firsts).size === 3);
console.log('punti per turno: ' + (hits / turns).toFixed(2));
// ===== modalità e regole aggiuntive =====
function hum(teams) { return teams.map(function (tm, i) { return { uid: 'h' + i, nick: 'P' + i, team: tm }; }); }
// regole
t('senza «Regole in più» nessuna regola, anche se spuntata', (function () { var x = E.newGame(seats([0, 1, 0, 1]), { line: true, bet: true }, T0); return x.rule === null && !E.on(x, 'line') && E.drawTime(x) === 80; })());
var sh = E.newGame(seats([0, 1, 0, 1]), { time: 80, extra: true, shrink: true }, T0);
t('tempo ridotto: metà del tempo', sh.rule === 'shrink' && E.drawTime(sh) === 40 && E.drawTime(E.newGame(seats([0, 1, 0, 1]), { time: 60, extra: true, shrink: true }, T0)) === 30);
// la regola estratta vale per un disegnatore di ogni squadra, poi cambia
var rot = E.newGame(seats([0, 1, 0, 1, 0, 1]), { rounds: 2, extra: true, line: true, mono: true, dark: true }, T0), seenRules = [], changes = 0, last = rot.rule;
for (var zr = 0; zr < 200 && rot.phase !== 'over'; zr++) { if (rot.phase === 'choose') { seenRules.push({ t: rot.turn, r: rot.rule }); } E.tick(rot, rot.until); }
var pairsOk = seenRules.every(function (x, i) { return i % 2 === 1 ? seenRules[i - 1].r === x.r : i === 0 || seenRules[i - 1].r !== x.r; });
t('regole a sorpresa: la stessa per i due disegni di ogni giro di squadre, poi una diversa', seenRules.length === 12 && pairsOk && seenRules.every(function (x) { return ['line', 'mono', 'dark'].indexOf(x.r) >= 0; }), JSON.stringify(seenRules));
var ffr = E.newGame(hum([0, 0, 0]), { mode: 'ffa', rounds: 1, extra: true, line: true, mono: true }, T0), r1 = ffr.rule; E.tick(ffr, ffr.until); E.tick(ffr, ffr.until); E.tick(ffr, ffr.until); E.tick(ffr, ffr.until);
t('tutti contro tutti: la regola cambia a ogni disegno', ffr.turn === 1 && ffr.rule !== r1);
t('se non se ne sceglie nessuna possono uscire tutte', E.rulePool({ mode: 'teams' }).length === 12 && E.rulePool({ mode: 'chain' }).indexOf('bet') < 0);
var bt = E.newGame(seats([0, 1, 0, 1]), { extra: true, bet: true }, T0);
t('scommessa: chi disegna punta 3 punti scegliendo la parola', E.act(bt, 0, { a: 'choose', i: 1, b: 3 }, T0 + 1000) === null && bt.bet === 3);
t('scommessa vinta: puntata +1 per la difficile +1 se in fretta', E.act(bt, 2, { a: 'guess', w: bt.word }, T0 + 2000) === null && bt.teams[0].total === 5);
E.tick(bt, bt.until);   // turno della squadra 1: sceglie la parola
bt.teams[1].total = 4; E.act(bt, bt.drawer, { a: 'bet', b: 2 }, bt.until - 100);
t('la puntata si cambia prima di disegnare', bt.bet === 2);
E.tick(bt, bt.until); E.tick(bt, bt.until); E.tick(bt, bt.until);
t('scommessa persa: nessuno indovina e la squadra perde la puntata', bt.phase === 'reveal' && !bt.hit && bt.teams[1].total === 2);
var ln = E.newGame(seats([0, 1, 0, 1]), { extra: true, line: true }, T0); E.act(ln, 0, { a: 'choose', i: 0 }, T0 + 1000);
E.act(ln, 0, { a: 'pic', t: ln.pic.t, s: [['#e0402c', 30, 1, 1, 50, 50], ['#3d8bfd', 8, 5, 5, 9, 9]] }, T0 + 2000);
t('una linea sola: conta solo il primo tratto', ln.pic.s.length === 1);
var mn = E.newGame(seats([0, 1, 0, 1]), { extra: true, mono: true }, T0); E.act(mn, 0, { a: 'choose', i: 0 }, T0 + 1000); E.act(mn, 0, { a: 'pic', t: mn.pic.t, s: [['#e0402c', 30, 1, 1, 50, 50]] }, T0 + 2000);
t('un colore solo: il tratto diventa nero e sottile', mn.pic.s[0][0] === '#1d2333' && mn.pic.s[0][1] <= 18);
t('opzioni: le regole si salvano solo se valide', E.cleanOpts({ mode: 'boh', dark: 1, hand: 'si', bet: true }).mode === 'teams' && E.cleanOpts({ dark: 1, extra: 1 }).dark === true && E.cleanOpts({ extra: 1 }).extra === true && E.cleanOpts({ mode: 'chain', bet: true }).bet === false);
// tutti contro tutti
t('tutti contro tutti: basta un giocatore in più', E.checkSeats(hum([0, 0]), 0, { mode: 'ffa' }) === null && E.checkSeats(hum([0]), 0, { mode: 'ffa' }) !== null);
var ff = E.newGame(hum([0, 0, 1]), { mode: 'ffa', rounds: 1 }, T0);
t('tutti contro tutti: ognuno ha il suo punteggio, disegnano tutti a turno', ff.teams.length === 3 && ff.players.every(function (P, i) { return P.team === i; }) && ff.order.length === 3);
E.act(ff, 0, { a: 'choose', i: 0 }, T0 + 1000);
t('indovinano tutti tranne chi disegna', E.canGuess(ff, 1) && E.canGuess(ff, 2) && !E.canGuess(ff, 0));
t('chi indovina prende i punti (+1 se in fretta) e li prende anche chi disegna', E.act(ff, 2, { a: 'guess', w: ff.word }, T0 + 2000) === null && ff.teams[2].total === 2 && ff.teams[0].total === 1 && ff.teams[1].total === 0);
E.tick(ff, ff.until); E.tick(ff, ff.until); E.tick(ff, ff.until);
t('tutti contro tutti: niente furto, a tempo scaduto si vede la parola', ff.phase === 'reveal' && !ff.hit);
// staffetta
var rl = E.newGame(hum([0, 0, 0, 1, 1, 1]), { mode: 'relay', rounds: 1 }, T0), r0 = rl.drawer;
E.act(rl, r0, { a: 'choose', i: 0 }, T0 + 1000);
var mates = E.members(rl, rl.players[r0].team).filter(function (i) { return i !== r0; });
t('staffetta: comincia uno, i compagni indovinano', rl.relay && rl.relay.max === 2 && mates.every(function (i) { return E.canGuess(rl, i) && !E.knows(rl, i); }) && E.knows(rl, r0));
t('dopo 10 secondi la penna passa: il nuovo vede la parola e non indovina più', E.tick(rl, T0 + 1000 + E.RELAY_MS) && rl.drawer === mates[0] && E.knows(rl, mates[0]) && !E.canGuess(rl, mates[0]) && E.canGuess(rl, mates[1]));
t('poi torna a chi aveva già disegnato: resta sempre qualcuno che indovina', E.tick(rl, T0 + 1000 + 2 * E.RELAY_MS) && rl.drawer === r0 && E.canGuess(rl, mates[1]) && rl.relay.seen.length === 2);
t('la squadra indovina con chi non ha mai disegnato', E.act(rl, mates[1], { a: 'guess', w: rl.word }, T0 + 25000) === null && rl.hit && rl.hit.t === rl.players[r0].team);
var rb = E.newGame(seats([0, 0, 1, 1], [0, 1, 0, 1]), { mode: 'relay' }, T0); E.act(rb, rb.drawer, { a: 'choose', i: 0 }, T0 + 1000);
t('staffetta con un solo disegnatore in squadra: la penna resta a lui', rb.relay.max === 1 && !E.tick(rb, T0 + 1000 + E.RELAY_MS));
// indovina tu per me
var bl = E.newGame(hum([0, 1, 0, 1]), { mode: 'blind' }, T0), bd = bl.drawer, bh = bl.hinter;
t('indovina tu per me: prima un avversario sceglie la parola e scrive gli aiuti', bl.phase === 'hint' && bh != null && bl.players[bh].team !== bl.players[bd].team);
var wd = bl.choices[0];
t('gli aiuti non possono contenere la parola', E.act(bl, bh, { a: 'hint', i: 0, c: [wd] }, T0 + 1000) !== null);
t('al massimo 3 parole di aiuto', E.act(bl, bh, { a: 'hint', i: 0, c: ['uno due', 'tre quattro'] }, T0 + 1000) !== null);
t('solo chi suggerisce dà gli aiuti', E.act(bl, bd, { a: 'hint', i: 0, c: ['zzz'] }, T0 + 1000) !== null);
t('con gli aiuti si comincia a disegnare', E.act(bl, bh, { a: 'hint', i: 0, c: ['qwerty'] }, T0 + 1000) === null && bl.phase === 'draw' && bl.clues.join() === 'qwerty');
var bmate = E.members(bl, bl.players[bd].team).filter(function (i) { return i !== bd; })[0];
t('chi disegna non vede la parola, gli avversari sì', !E.knows(bl, bd) && !E.knows(bl, bmate) && E.knows(bl, bh));
t('indovinano chi disegna e i compagni, non gli avversari', E.canGuess(bl, bd) && E.canGuess(bl, bmate) && !E.canGuess(bl, bh));
E.tick(bl, bl.until);
t('niente furto: a tempo scaduto si vede la parola', bl.phase === 'reveal');
var bn = E.newGame(seats([0, 0, 1, 1], [0, 0, 1, 1]), { mode: 'blind' }, T0);
t('senza avversari in carne e ossa gli aiuti li dà il gioco', bn.hinter === null && E.tick(bn, bn.until) && bn.phase === 'draw' && bn.clues.length === 2);
// telefono senza fili
t('telefono senza fili: almeno 3 persone', E.checkSeats(seats([0, 0, 0], [0, 0, 1]), 0, { mode: 'chain' }) !== null && E.checkSeats(hum([0, 0, 0]), 0, { mode: 'chain' }) === null);
var ch = E.newGame(seats([0, 0, 0, 0, 0], [0, 0, 0, 0, 1]), { mode: 'chain', time: 60 }, T0);
t('i giocatori automatici guardano soltanto', ch.players.length === 4 && ch.chain.steps === 4 && ch.phase === 'chain');
var tk = E.chainTask(ch, 0);
t('primo passo: ognuno disegna la sua parola', tk.kind === 'draw' && tk.text === ch.chain.list[0].w && E.chainTask(ch, 1).text === ch.chain.list[1].w);
t('non si scrive quando si disegna', E.act(ch, 0, { a: 'cwrite', w: 'ciao' }, T0 + 1000) !== null);
E.act(ch, 0, { a: 'cdraw', s: [['#e0402c', 8, 100, 100, 200, 200, 300, 150]] }, T0 + 2000);
t('il disegno si salva compatto e si rilegge', typeof ch.chain.list[0].it[0].s[0] === 'string' && E.unpack(ch.chain.list[0].it[0].s)[0][0] === '#e0402c' && E.unpack(ch.chain.list[0].it[0].s)[0].length === 8);
t('una volta sola', E.act(ch, 0, { a: 'cdraw', s: [] }, T0 + 2500) !== null);
[1, 2, 3].forEach(function (p) { E.act(ch, p, { a: 'cdraw', s: [] }, T0 + 3000); });
t('quando hanno consegnato tutti si passa al disegno del vicino', ch.chain.k === 1 && E.chainTask(ch, 1).kind === 'write' && E.chainOf(ch, 1) === 0);
var orig0 = ch.chain.list[0].w;
E.act(ch, 1, { a: 'cwrite', w: orig0 }, T0 + 4000);
E.tick(ch, ch.until);
t('a tempo scaduto chi non ha consegnato lascia la casella vuota', ch.chain.k === 2 && ch.chain.list[1].it[1].w === '' && E.chainTask(ch, 2).text === orig0);
for (var z2 = 0; z2 < 3 && ch.phase === 'chain'; z2++) E.tick(ch, ch.until);
t('poi si rivedono le catene: un punto a chi ha scritto la parola giusta e a chi l’ha disegnata', ch.phase === 'show' && ch.teams[1].total === 1 && ch.teams[0].total === 1);
for (var z3 = 0; z3 < 60 && ch.phase !== 'over'; z3++) E.tick(ch, ch.until);
t('dopo le catene la partita finisce', ch.phase === 'over' && ch.winners.length === 2);
// partite intere con giocatori automatici in tutte le modalità a turni
var badm = 0;
['ffa', 'relay', 'blind'].forEach(function (mode) {
  for (var r = 0; r < 15; r++) {
    var gm = E.newGame(seats([0, 1, 0, 1, 0, 1], [0, 0, 0, 0, 1, 1]), { mode: mode, rounds: 1, extra: r % 2 === 0, bet: r % 3 === 0, shrink: r % 4 === 0 }, T0), nw = T0;
    for (var s2 = 0; s2 < 3000 && gm.phase !== 'over'; s2++) {
      nw += 1000;
      gm.players.forEach(function (P, p) { P.bot = true; var a = B.decide(gm, p, nw); if (a && (a.a !== 'guess' || Math.random() < .2)) { var e = E.act(gm, p, a, nw); if (e && !/scaduto|Adesso|tocca/.test(e)) { badm++; if (badm < 4) console.log(mode, e, JSON.stringify(a)); } } });
      E.tick(gm, nw);
    }
    if (gm.phase !== 'over') { badm++; console.log('non finita', mode, gm.phase); }
  }
});
t('partite intere in tutte le modalità senza errori', badm === 0, badm);
// ===== parole diaboliche, temi, aiuti, gran finale =====
t('diaboliche: solo parole singole, senza doppioni con le altre', D.DEVIL.length >= 200 && D.DEVIL.every(function (w) { return /^[a-zàèéìòù]+$/.test(w) && D.EASY.indexOf(w) < 0 && D.HARD.indexOf(w) < 0; }));
t('ogni tema ha abbastanza parole facili e difficili, tutte nel mazzo generale', Object.keys(D.THEMES).length >= 10 && Object.keys(D.THEMES).every(function (k) { var T = D.THEMES[k]; return T.e.length >= 50 && T.h.length >= 50 && T.e.every(function (w) { return D.EASY.indexOf(w) >= 0; }) && T.h.every(function (w) { return D.HARD.indexOf(w) >= 0; }); }));
var dv = E.newGame(seats([0, 1, 0, 1]), { rounds: 1 }, T0); E.act(dv, 0, { a: 'choose', i: 2 }, T0 + 1000);
t('la parola diabolica vale 3 punti', dv.pts === 3 && D.DEVIL.indexOf(dv.word) >= 0 && E.act(dv, 2, { a: 'guess', w: dv.word }, T0 + 60000) === null && dv.teams[0].total === 3);
var tg = E.newGame(seats([0, 1, 0, 1]), { theme: 'animali' }, T0);
t('con un tema: due parole, entrambe del tema', tg.choices.length === 2 && D.THEMES.animali.e.indexOf(tg.choices[0]) >= 0 && D.THEMES.animali.h.indexOf(tg.choices[1]) >= 0 && E.cleanOpts({ theme: 'boh' }).theme === '');
var ai = E.newGame(seats([0, 1, 0, 1]), { aid: true, time: 80 }, T0); E.act(ai, 0, { a: 'choose', i: 0 }, T0); ai.word = 'elefante';
t('lettere in aiuto: nessuna, poi la prima, poi un’altra', [10, 45, 65].map(function (s) { return E.aidLetters(ai, T0 + s * 1000).join(); }).join('|') === '|0|0,4' && (ai.opts.aid = false, E.aidLetters(ai, T0 + 70000).length === 0));
var gf = E.newGame(seats([0, 1, 0, 1]), { rounds: 2, finale: true }, T0), f1 = E.mult(gf); while (gf.round < 2) E.tick(gf, gf.until);
E.act(gf, gf.drawer, { a: 'choose', i: 0 }, gf.until - 1000); E.act(gf, 2, { a: 'guess', w: gf.word }, gf.start + 1000);
t('gran finale: l’ultimo giro vale doppio', f1 === 1 && E.mult(gf) === 2 && gf.teams[0].total === 4);
t('con un giro solo niente gran finale', E.mult(E.newGame(seats([0, 1, 0, 1]), { rounds: 1, finale: true }, T0)) === 1);
function ruled(r) { var x = {}; x.extra = true; x[r] = true; var z = E.newGame(seats([0, 1, 0, 1]), x, T0); E.act(z, 0, { a: 'choose', i: 0 }, T0 + 1000); return z; }
var S9 = []; for (var i9 = 0; i9 < 9; i9++) S9.push(['#e0402c', 8, i9, 1, 50, 50]);
var fw = ruled('few'); E.act(fw, 0, { a: 'pic', t: fw.pic.t, s: S9 }, T0 + 2000); t('solo 6 tratti: gli altri non contano', fw.pic.s.length === 6);
var tk9 = ruled('thick'); E.act(tk9, 0, { a: 'pic', t: tk9.pic.t, s: S9 }, T0 + 2000); t('pennarellone: tratti enormi', tk9.pic.s.every(function (s) { return s[1] >= 44; }));
var db = ruled('double'); E.act(db, 2, { a: 'guess', w: db.word }, T0 + 2000); t('vale doppio: anche il bonus', db.teams[0].total === 4);
// ===== galleria e premi =====
var al = ruled('few'); E.act(al, 0, { a: 'pic', t: al.pic.t, s: S9 }, T0 + 2000); E.act(al, 2, { a: 'guess', w: 'sbagliata' }, T0 + 2500); E.act(al, 2, { a: 'guess', w: al.word }, T0 + 3000);
t('il disegno finito va nella galleria', al.album.length === 1 && al.album[0].p === 0 && al.album[0].ok && E.unpack(al.album[0].s).length === 6);
t('non si vota prima della fine', E.act(al, 1, { a: 'like', i: 0 }, T0 + 3000) !== null);
while (al.phase !== 'over') E.tick(al, al.until);
t('a fine partita un cuore a testa, non al proprio disegno', E.act(al, 0, { a: 'like', i: 0 }) !== null && E.act(al, 1, { a: 'like', i: 0 }) === null && E.act(al, 2, { a: 'like', i: 0 }) === null && E.act(al, 1, { a: 'like', i: 9 }) !== null);
t('premi: disegno della serata, pennello d’oro, occhio di falco', E.awards(al).map(function (a) { return a.k + a.w.join(); }).join(' ') === 'art0 brush0 eye2', JSON.stringify(E.awards(al)));
t('il cuore si può togliere', E.act(al, 1, { a: 'like', i: 0 }) === null && Object.keys(al.likes).length === 1);
// ===== l'impostore =====
t('l’impostore: almeno 3 persone', E.checkSeats(seats([0, 0, 0], [0, 0, 1]), 0, { mode: 'fake' }) !== null && E.checkSeats(hum([0, 0, 0]), 0, { mode: 'fake' }) === null);
function fakeGame(n) { var x = E.newGame(hum([0, 0, 0, 0].slice(0, n || 4)), { mode: 'fake', rounds: 1 }, T0); x.fake.imp = 1; return x; }
function drawAll(x) { var nw = T0; while (x.phase === 'fdraw') E.act(x, x.drawer, { a: 'fstroke', k: x.fake.k, s: ['#e0402c', 10, 1, 1, 90, 90] }, nw += 1000); return nw; }
var fk = fakeGame();
t('tutti sanno la parola tranne l’impostore', E.knows(fk, 0) && !E.knows(fk, 1) && E.knows(fk, 2) && !E.knows(fk, -1) && fk.order.length === 2);
var fd = fk.drawer;
t('disegna solo chi è di turno, un tratto alla volta', E.act(fk, (fd + 1) % 4, { a: 'fstroke', k: 0, s: ['#e0402c', 10, 1, 1, 90, 90] }, T0) !== null && E.act(fk, fd, { a: 'fstroke', k: 0, s: ['#e0402c', 10, 1, 1, 90, 90] }, T0) === null && fk.drawer === (fd + 1) % 4 && fk.pic.s.length === 1);
t('chi non disegna in tempo salta il turno', E.tick(fk, fk.until) && fk.drawer === (fd + 2) % 4 && fk.pic.s.length === 1);
drawAll(fk);
t('due tratti a testa, poi si vota', fk.phase === 'vote' && fk.fake.k === 8 && fk.pic.s.length === 7);
t('non si vota per sé stessi', E.act(fk, 0, { a: 'vote', p: 0 }, T0) !== null);
[[0, 1], [2, 1], [3, 0], [1, 0]].forEach(function (v) { E.act(fk, v[0], { a: 'vote', p: v[1] }, T0); });
t('a pari voti l’impostore la fa franca: +3, e +1 a chi l’ha votato', fk.phase === 'reveal' && !fk.fake.caught && fk.teams.map(function (x) { return x.total; }).join() === '1,3,1,0', fk.teams.map(function (x) { return x.total; }).join());
var fc = fakeGame(); drawAll(fc); [[0, 1], [2, 1], [3, 1], [1, 0]].forEach(function (v) { E.act(fc, v[0], { a: 'vote', p: v[1] }, T0); });
t('scoperto: ha un tentativo solo lui', fc.phase === 'last' && E.canGuess(fc, 1) && !E.canGuess(fc, 0));
var fs2 = JSON.parse(JSON.stringify(fc)); E.act(fc, 1, { a: 'guess', w: 'zzzzz' }, T0 + 1000);
t('se sbaglia: +1 a tutti gli altri e +1 a chi l’ha votato', fc.phase === 'reveal' && fc.teams.map(function (x) { return x.total; }).join() === '2,0,2,2');
E.act(fs2, 1, { a: 'guess', w: fs2.word }, T0 + 1000);
t('se indovina si salva: +2', fs2.fake.saved && fs2.teams.map(function (x) { return x.total; }).join() === '1,2,1,1');
for (var zf = 0; zf < 200 && fs2.phase !== 'over'; zf++) E.tick(fs2, fs2.until);
t('l’impostore: la partita finisce anche se nessuno fa niente', fs2.phase === 'over' && fs2.album.length === 1);
console.log('Disegna e indovina: ' + ok + ' prove superate, ' + ko + ' fallite');
process.exit(ko ? 1 : 0);
