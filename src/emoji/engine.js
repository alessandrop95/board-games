/* ===== Emoji in scena: motore delle regole (gira sull'host; lo stato è JSON) =====
   Modalità (opts.mode):
   - teams    «A squadre»: quella classica, descritta qui sotto.
   - ffa      «Tutti contro tutti»: niente squadre; indovinano tutti, i punti vanno al primo e anche al regista.
   - raffica  «Raffica»: a squadre; nel tempo del turno il regista fa indovinare più titoli che può, uno dopo l'altro.
   - gara     «Concorso»: tutti raccontano lo STESSO titolo con le emoji, poi si vota (in anonimo) il racconto migliore.
   Regole in più (opts.extra): a ogni giro di squadre se ne estrae una — few 4 emoji, ban gruppo vietato, noundo buona
   la prima, nocat senza categoria, memory memoria corta, reverse al contrario, shrink metà tempo, double vale doppio.
   Opzioni: cat (una sola categoria), aid (a metà tempo quante lettere, poi le iniziali), finale (ultimo giro doppio).

   A squadre (2, 3 o 4), da 4 a 12 giocatori. A turno ogni giocatore è il «regista»: sceglie tra un titolo facile
   (1 punto), uno difficile (2 punti) e uno diabolico (3 punti) — un film, un modo di dire, un personaggio, un cibo, un luogo, una cosa — e lo
   racconta ai compagni usando SOLO emoji, una dopo l'altra. I compagni scrivono le risposte; il regista può segnare
   una risposta con 🔥 (ci sei quasi) o ❄️ (fuori strada) e può cambiare titolo una volta.
   - Indovinato: i punti del titolo alla squadra, +1 se nella prima metà del tempo.
   - Tempo finito: le altre squadre hanno 15 secondi per rubare il titolo (solo i punti del titolo).
   Un giro = ognuno fa il regista una volta; le squadre si alternano. Vince la squadra con più punti.
   Le funzioni che dipendono dall'ora ricevono «now» (millisecondi dell'host). */
var ESEngine = (function () {
  var D = (typeof ESData !== 'undefined') ? ESData : require('./data.js');
  var rand = Math.random;
  function setRandom(f) { rand = f || Math.random; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var TEAMS = [['Rossi', 0], ['Blu', 1], ['Verdi', 2], ['Gialli', 3]];
  var PICK_MS = 15000, STEAL_MS = 15000, REVEAL_MS = 6500, MAXCLUE = 16, MAXGUESS = 60;
  var VOTE_MS = 45000, GCLUE = 8, FEW = 4, TITLES = { 1: 3, 2: 5, 3: 8 };
  var OPT = { rounds: [1, 2, 3], time: [60, 80, 100], teams: [2, 3, 4] };
  var MODES = ['teams', 'ffa', 'raffica', 'gara'];
  var MODE_NAME = { teams: 'A squadre', ffa: 'Tutti contro tutti', raffica: 'Raffica', gara: 'Concorso' };
  var RULES = ['few', 'ban', 'noundo', 'nocat', 'memory', 'reverse', 'shrink', 'double'];
  var RULE_NAME = { few: 'Solo 4 emoji', ban: 'Gruppo vietato', noundo: 'Buona la prima', nocat: 'Senza categoria', memory: 'Memoria corta', reverse: 'Al contrario', shrink: 'Tempo ridotto', double: 'Vale doppio' };
  var NOT = { gara: ['noundo', 'nocat', 'memory', 'reverse'] };
  var BANS = ['Facce', 'Persone', 'Animali', 'Cibo e bevande', 'Oggetti', 'Segni', 'Natura e meteo'], LEVELS = ['facile', 'difficile', 'diabolico'];
  function teamed(m) { return m === 'teams' || m === 'raffica'; }
  function on(g, r) { return !!(g && g.opts && g.opts.extra && g.rule === r); }
  function rulePool(o) {
    var ok = RULES.filter(function (r) { return (NOT[o.mode] || []).indexOf(r) < 0; }), p = ok.filter(function (r) { return o[r]; });
    return p.length ? p : ok;   // nessuna spuntata: valgono tutte
  }
  function cleanOpts(opts) {
    opts = opts || {};
    var o = { rounds: pick(OPT.rounds, opts.rounds, 1), time: pick(OPT.time, opts.time, 80), teams: pick(OPT.teams, opts.teams, 2), mode: MODES.indexOf(opts.mode) >= 0 ? opts.mode : 'teams' };
    o.extra = !!opts.extra; o.aid = !!opts.aid; o.finale = !!opts.finale; o.cat = D.CATS.indexOf(opts.cat) >= 0 ? opts.cat : '';
    RULES.forEach(function (r) { o[r] = !!opts[r] && (NOT[o.mode] || []).indexOf(r) < 0; });
    return o;
  }
  // controllo prima di iniziare
  function checkSeats(seats, opts) {
    var m = opts && MODES.indexOf(opts.mode) >= 0 ? opts.mode : 'teams';
    if (!teamed(m)) return seats.length < 3 ? 'Servono almeno 3 giocatori (anche automatici).' : null;
    if (seats.length < 4) return 'A squadre servono almeno 4 giocatori: aggiungi giocatori automatici.';
    var c = {}; seats.forEach(function (s) { var t = +s.team || 0; c[t] = (c[t] || 0) + 1; });
    if (Object.keys(c).length < 2) return 'Servono almeno due squadre: cambia la squadra a qualcuno.';
    return Object.keys(c).some(function (k) { return c[k] < 2; }) ? 'Ogni squadra ha bisogno di almeno 2 giocatori (anche automatici): uno racconta con le emoji e l’altro indovina.' : null;
  }

  /* ---------- risposte ---------- */
  function norm(s) {
    var t = String(s == null ? '' : s).toLowerCase();
    if (t.normalize) t = t.normalize('NFD').replace(/[̀-ͯ]/g, '');
    t = t.replace(/[’`´]/g, "'").replace(/\s+/g, ' ').trim();
    t = t.replace(/^(l'|un'|il |lo |la |i |gli |le |un |uno |una )/, '');
    return t.replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function lev(a, b) {
    var d = [], i, j;
    for (i = 0; i <= a.length; i++) d[i] = [i];
    for (j = 0; j <= b.length; j++) d[0][j] = j;
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  }
  // giusta: uguale (senza spazi) con qualche errore di battitura nelle risposte lunghe; per i modi di dire lunghi
  // basta avere quasi tutte le parole importanti, in qualsiasi ordine
  function rightOne(guess, ans) {
    var a = norm(guess).replace(/ /g, ''), b = norm(ans).replace(/ /g, '');
    if (!a) return false; if (a === b) return true;
    if (b.length >= 5 && lev(a, b) <= (b.length >= 22 ? 3 : b.length >= 12 ? 2 : 1)) return true;
    var words = norm(ans).split(' ').filter(function (w) { return w.length >= 3; });
    if (words.length >= 4) {
      var gw = norm(guess).split(' '), hit = words.filter(function (w) { return gw.some(function (x) { return x === w || (w.length >= 5 && lev(x, w) <= 1); }); }).length;
      return hit / words.length >= .8;
    }
    return false;
  }
  function right(guess, item) { return [item[0]].concat(item[4] || []).some(function (x) { return rightOne(guess, x); }); }
  function near(guess, item) {
    var a = norm(guess).replace(/ /g, ''), b = norm(item[0]).replace(/ /g, '');
    if (!a || right(guess, item)) return false;
    if (lev(a, b) <= 3) return true;
    var words = norm(item[0]).split(' ').filter(function (w) { return w.length >= 4; }), gw = norm(guess).split(' ');
    return words.some(function (w) { return gw.indexOf(w) >= 0; });
  }
  // solo emoji: niente lettere, numeri scritti o spazi (i tasti numerici 1️⃣ vanno bene)
  function isEmoji(e) {
    if (typeof e !== 'string' || !e || e.length > 16) return false;
    var t = e.replace(/[0-9#*]️?⃣/g, '⭐');
    try { if (/[\p{L}\p{N}\s<>&"'`]/u.test(t)) return false; } catch (x) { if (/[A-Za-z0-9\s<>&"'`À-ɏ]/.test(t)) return false; }
    return /[ -㌀\uD83C-\uDBFF️⃣]/.test(t);
  }

  /* ---------- registro ed effetti ---------- */
  function nick(g, p) { return g.players[p].nick; }
  function log(g, t, k, p) { g.log.push({ n: ++g.logN, t: t, k: k || '', p: p == null ? null : p }); if (g.log.length > 140) g.log.splice(0, g.log.length - 140); }
  function fx(g, e) { e.n = ++g.fxN; g.fx.push(e); if (g.fx.length > 40) g.fx.splice(0, g.fx.length - 40); }
  function pick(list, v, def) { v = +v; return list.indexOf(v) >= 0 ? v : def; }
  function members(g, t) { return g.players.map(function (P, i) { return i; }).filter(function (i) { return g.players[i].team === t; }); }
  function item(g) { return g.item == null ? null : D.ITEMS[g.item]; }
  function teamOf(g) { return g.regista == null ? -1 : g.players[g.regista].team; }

  // seen: titoli usciti nelle partite precedenti a questo tavolo, da non riproporre
  function newGame(seats, opts, now, seen) {
    opts = opts || {}; now = now || Date.now();
    var o = cleanOpts(opts), solo = !teamed(o.mode);
    var want = seats.map(function (s, i) { var t = +s.team; return t >= 0 && t < o.teams && t === Math.floor(t) ? t : i % o.teams; });
    var used = []; want.forEach(function (t) { if (used.indexOf(t) < 0) used.push(t); }); used.sort();
    if (solo) { want = seats.map(function (s, i) { return i; }); used = want.slice(); }   // ognuno per sé
    var g = {
      v: 1, phase: 'pick', seq: 0, turnN: 0, round: 0, turn: -1, clock: now, opts: o,
      teams: used.map(function (t) { return solo ? { name: seats[t].nick, col: t, pc: true, total: 0, hist: [] } : { name: TEAMS[t][0], col: TEAMS[t][1], total: 0, hist: [] }; }),
      players: seats.map(function (s, i) { return { uid: s.uid, nick: s.nick, bot: !!s.bot, away: false, col: i, team: used.indexOf(want[i]), guessed: 0, told: 0, stolen: 0, wrong: 0 }; }),
      order: [], regista: null, choices: null, item: null, clue: [], guesses: [], hit: null, skips: 1, until: 0, start: 0,
      usedQ: [], offered: [], avoid: (seen || []).slice(-400), hist: [],
      rule: null, ban: null, run: null, comp: null, entries: null, votes: null, res: null, likes: {},
      log: [], logN: 0, fx: [], fxN: 0, winners: null, final: null
    };
    g.order = makeOrder(g);
    log(g, solo ? MODE_NAME[o.mode] + ': ' + g.players.map(function (P) { return P.nick; }).join(', ') + '.' : 'Si gioca a ' + g.teams.length + ' squadre: ' + g.teams.map(function (T, t) { return T.name + ' (' + members(g, t).map(function (i) { return nick(g, i); }).join(', ') + ')'; }).join(' contro ') + '.', 'sys');
    nextTurn(g, now);
    return g;
  }
  // un giro: ognuno fa il regista una volta, le squadre si alternano
  function makeOrder(g) {
    if (g.opts.mode === 'gara') { var o = []; for (var i = 0; i < TITLES[g.opts.rounds]; i++) o.push({ p: null, r: i + 1, grp: i }); return o; }
    if (g.opts.mode === 'ffa') { var f = []; for (var q = 0; q < g.opts.rounds; q++) g.players.forEach(function (P, i) { f.push({ p: i, r: q + 1, grp: f.length }); }); return f; }
    var hs = g.teams.map(function (T, t) { return members(g, t); }), max = Math.max.apply(null, hs.map(function (h) { return h.length; })), out = [];
    for (var r = 0; r < g.opts.rounds; r++) for (var k = 0; k < max; k++) hs.forEach(function (h) { if (k < h.length) out.push({ p: h[k], r: r + 1, grp: r * 100 + k }); });
    return out;
  }
  // una regola nuova (diversa da prima) per ogni giro di squadre
  function newRule(g) {
    if (!g.opts.extra) { g.rule = null; return; }
    var p = rulePool(g.opts), c = p.filter(function (r) { return r !== g.rule; }); if (!c.length) c = p;
    g.rule = c[Math.floor(rand() * c.length)];
    g.ban = g.rule === 'ban' ? BANS[Math.floor(rand() * BANS.length)] : null;
    log(g, 'Nuova regola: ' + RULE_NAME[g.rule] + (g.ban ? ' (' + g.ban + ')' : '') + '.', 'rule'); fx(g, { k: 'rule', r: g.rule, b: g.ban });
  }
  // gran finale: l'ultimo giro (nel concorso: l'ultimo titolo) vale doppio
  function finale(g) { return !!g.opts.finale && (g.opts.mode === 'gara' ? g.turn === g.order.length - 1 : g.opts.rounds > 1 && g.round === g.opts.rounds); }
  function mult(g) { return (on(g, 'double') ? 2 : 1) * (finale(g) ? 2 : 1); }
  function playTime(g) { return on(g, 'shrink') ? Math.max(30, Math.round(g.opts.time / 2)) : g.opts.time; }
  function maxClue(g) { return on(g, 'few') ? FEW : g.opts.mode === 'gara' ? GCLUE : MAXCLUE; }
  function banned(g, e) { return !!g.ban && on(g, 'ban') && D.PAD.some(function (c) { return c.n === g.ban && c.list.indexOf(e) >= 0; }); }
  // le emoji come le vede chi indovina
  function shown(g) { var c = g.clue.slice(); if (g.phase === 'play' || g.phase === 'steal') { if (on(g, 'memory')) c = c.slice(-3); if (on(g, 'reverse')) c.reverse(); } return c; }
  // aiuto: 0 niente, 1 quante lettere ha ogni parola, 2 anche le iniziali
  function aidLevel(g, now) {
    if (!g.opts.aid || g.item == null || g.opts.mode === 'raffica') return 0;
    if (g.phase === 'steal') return 2; if (g.phase !== 'play') return 0;
    var f = (now - g.start) / (playTime(g) * 1000); return f >= .75 ? 2 : f >= .5 ? 1 : 0;
  }
  function maskOf(title, lvl) { return String(title).split(/\s+/).map(function (w) { var first = lvl > 1; return w.split('').map(function (c) { if (!/[A-Za-zÀ-ÿ0-9]/.test(c)) return c; if (first) { first = false; return c.toUpperCase(); } return '_'; }).join(''); }); }
  function draw(g, lvl, not) {
    var off = g.offered, av = g.avoid, cat = g.opts.cat;
    var all = D.ITEMS.map(function (x, i) { return i; }).filter(function (i) { return D.ITEMS[i][2] === lvl && i !== not && (!cat || D.ITEMS[i][1] === cat); });
    var pool = all.filter(function (i) { return off.indexOf(i) < 0 && av.indexOf(D.ITEMS[i][0]) < 0; });
    if (!pool.length) pool = all.filter(function (i) { return off.indexOf(i) < 0; });
    if (!pool.length) { g.offered = off = off.filter(function (i) { return all.indexOf(i) < 0; }); pool = all; }
    var i = pool[Math.floor(rand() * pool.length)];
    g.offered.push(i);
    return i;
  }
  function nextTurn(g, now) {
    var was = g.turn >= 0 && finale(g);
    g.turn++;
    if (g.turn >= g.order.length) { finish(g, now); return; }
    var o = g.order[g.turn], prev = g.order[g.turn - 1], m = g.opts.mode;
    g.round = o.r;
    if (!prev || prev.grp !== o.grp) newRule(g);
    if (finale(g) && !was) { log(g, 'Gran finale: i punti valgono doppio!', 'rule'); fx(g, { k: 'finale' }); }
    g.regista = o.p; g.item = null; g.clue = []; g.guesses = []; g.hit = null; g.skips = m === 'raffica' ? 3 : 1; g.run = m === 'raffica' ? [] : null; g.res = null;
    if (m === 'gara') { startGara(g, now); return; }
    g.phase = 'pick'; g.choices = m === 'raffica' ? [draw(g, 1), draw(g, 2)] : [draw(g, 1), draw(g, 2), draw(g, 3)];
    g.until = now + PICK_MS; g.clock = now; g.turnN++;
    fx(g, { k: 'turn', p: o.p, t: g.players[o.p].team, turn: g.turn });
  }
  function choose(g, i, now) {
    g.item = g.choices[i]; g.usedQ.push(D.ITEMS[g.item][0]);
    g.phase = 'play'; g.start = now; g.until = now + playTime(g) * 1000; g.clock = now;
    if (g.run) log(g, nick(g, g.regista) + ' (' + g.teams[teamOf(g)].name + ') parte con la raffica: titoli ' + (i ? 'difficili' : 'facili') + '!', 'sys', g.regista);
    else log(g, nick(g, g.regista) + (g.opts.mode === 'ffa' ? '' : ' (' + g.teams[teamOf(g)].name + ')') + ' racconta con le emoji un titolo ' + LEVELS[item(g)[2] - 1] + ': ' + item(g)[1].toLowerCase() + '.', 'sys', g.regista);
    fx(g, { k: 'play', p: g.regista });
  }
  function score(g, p, steal, now) {
    var M = mult(g), t = g.players[p].team, it = item(g), pts = it[2] * M, bonus = !steal && !g.run && now - g.start <= playTime(g) * 500 ? M : 0, ffa = g.opts.mode === 'ffa';
    if (g.run) bonus = (g.run.filter(function (x) { return x.ok; }).length + 1) % 3 === 0 ? M : 0;   // raffica: +1 ogni 3 indovinati
    g.teams[t].total += pts + bonus; g.players[p][steal ? 'stolen' : 'guessed']++;
    if (!steal) g.players[g.regista].told++;
    if (ffa) g.teams[teamOf(g)].total += pts;   // anche il regista: ha raccontato bene
    g.hit = { p: p, t: t, pts: pts + bonus, bonus: bonus, steal: !!steal, dp: ffa ? pts : 0 };
    if (g.run) { nextShot(g, true, now); return; }
    log(g, nick(g, p) + (steal ? ' ruba' : ' indovina') + ' «' + it[0] + '»: +' + (pts + bonus) + (ffa ? ' a ' + g.teams[t].name + ' e +' + pts + ' a ' + nick(g, g.regista) : ' ai ' + g.teams[t].name) + (bonus ? ' (con il bonus di velocità)' : '') + '.', steal ? 'steal' : 'hit', p);
    fx(g, { k: 'hit', p: p, t: t, steal: !!steal, pts: pts + bonus });
    reveal(g, now);
  }
  // raffica: il titolo appena finito va nell'elenco e ne arriva subito un altro dello stesso livello
  function nextShot(g, ok, now) {
    var it = item(g), H = ok ? g.hit : null;
    g.run.push({ item: g.item, ok: ok });
    g.hist.push({ turn: g.turn, p: g.regista, t: teamOf(g), item: g.item, clue: g.clue.slice(), hit: H });
    if (ok) { log(g, nick(g, H.p) + ' indovina «' + it[0] + '»: +' + H.pts + ' ai ' + g.teams[H.t].name + (H.bonus ? ' (tre di fila nella raffica!)' : '') + '.', 'hit', H.p); fx(g, { k: 'shot', p: H.p, pts: H.pts, w: it[0], combo: !!H.bonus }); }
    g.item = draw(g, it[2], g.item); g.usedQ.push(item(g)[0]); g.clue = []; g.guesses = []; g.hit = null; g.clock = now;
  }
  function endRun(g, now) {
    var ok = g.run.filter(function (x) { return x.ok; }).length;
    if (g.clue.length) { g.run.push({ item: g.item, ok: false }); g.hist.push({ turn: g.turn, p: g.regista, t: teamOf(g), item: g.item, clue: g.clue.slice(), hit: null }); }
    g.teams.forEach(function (T, t) { T.hist.push(g.hist.reduce(function (s, h) { return s + (h.turn === g.turn && h.hit && h.hit.t === t ? h.hit.pts : 0); }, 0)); });
    log(g, 'Tempo! ' + g.teams[teamOf(g)].name + ': ' + ok + (ok === 1 ? ' titolo indovinato' : ' titoli indovinati') + ' nella raffica.', 'sys'); fx(g, { k: 'endrun', n: ok, t: teamOf(g) });
    g.phase = 'reveal'; g.until = now + REVEAL_MS; g.clock = now; g.turnN++;
  }

  /* ---------- Concorso: tutti raccontano lo stesso titolo, poi si vota ---------- */
  function startGara(g, now) {
    var r = rand();
    g.item = draw(g, r < .45 ? 1 : r < .85 ? 2 : 3); g.usedQ.push(item(g)[0]);
    g.phase = 'compose'; g.start = now; g.until = now + playTime(g) * 1000; g.clock = now; g.turnN++;
    g.comp = g.players.map(function () { return { c: [], done: false }; }); g.entries = null; g.votes = {};
    log(g, 'Titolo ' + (g.turn + 1) + ' del concorso: «' + item(g)[0] + '».', 'sys'); fx(g, { k: 'compose', turn: g.turn });
  }
  function toVote(g, now) {
    g.entries = shuffle(g.comp.map(function (c, i) { return i; }).filter(function (i) { return g.comp[i].c.length; }));
    if (g.entries.length < 2) { endGara(g, now); return; }   // con un racconto solo non c'è niente da votare
    g.phase = 'vote'; g.until = now + VOTE_MS; g.clock = now; g.turnN++; fx(g, { k: 'vote' });
  }
  function voters(g) { return g.players.map(function (P, i) { return i; }).filter(function (i) { return !g.players[i].away; }); }
  // un punto a voto; al più votato (se è da solo) un punto in più
  function endGara(g, now) {
    var M = mult(g), n = g.players.map(function () { return 0; }), it = item(g);
    Object.keys(g.votes).forEach(function (p) { n[g.votes[p]]++; });
    var top = Math.max.apply(null, n), best = n.map(function (x, i) { return i; }).filter(function (i) { return top && n[i] === top; }), win = best.length === 1 ? best[0] : null;
    var gain = n.map(function (x, i) { return (x + (i === win ? 1 : 0)) * M; });
    gain.forEach(function (x, i) { g.teams[g.players[i].team].total += x; g.teams[g.players[i].team].hist.push(x); g.players[i].told += n[i]; });
    g.res = { n: n, gain: gain, win: win };
    // nel segnapunti: il racconto più votato (o i primi a pari merito)
    (best.length ? best.slice(0, 2) : []).forEach(function (i) { g.hist.push({ turn: g.turn, p: i, t: g.players[i].team, item: g.item, clue: g.comp[i].c.slice(), hit: { p: i, t: g.players[i].team, pts: gain[i] } }); });
    if (!best.length) g.hist.push({ turn: g.turn, p: g.entries[0] == null ? 0 : g.entries[0], t: 0, item: g.item, clue: g.entries[0] == null ? [] : g.comp[g.entries[0]].c.slice(), hit: null });
    log(g, best.length ? '«' + it[0] + '»: vince ' + best.map(function (i) { return nick(g, i); }).join(' e ') + ' con ' + top + (top > 1 ? ' voti.' : ' voto.') : '«' + it[0] + '»: nessun voto.', best.length ? 'hit' : 'miss', win);
    g.phase = 'reveal'; g.until = now + REVEAL_MS + 3500; g.clock = now; g.turnN++; fx(g, { k: 'gres', p: win });
  }
  // i premi di fine partita
  function awards(g) {
    var out = [], best = function (f) { var m = 0, w = []; g.players.forEach(function (P, i) { var v = f(P) || 0; if (v > m) { m = v; w = [i]; } else if (v && v === m) w.push(i); }); return { n: m, w: w }; };
    var add = function (k, ic, t, b, one, many) { if (b.n && b.w.length <= 2) out.push({ k: k, ic: ic, t: t, w: b.w, n: b.n, sub: b.n + ' ' + (b.n > 1 ? many : one) }); };
    var L = {}, top = 0; Object.keys(g.likes || {}).forEach(function (p) { var i = g.likes[p]; L[i] = (L[i] || 0) + 1; top = Math.max(top, L[i]); });
    var w = Object.keys(L).filter(function (i) { return L[i] === top; }), h = w.length === 1 && g.hist[w[0]];
    if (h) out.push({ k: 'art', ic: '❤️', t: 'Racconto della serata', w: [h.p], n: top, sub: '«' + D.ITEMS[h.item][0] + '», ' + top + (top > 1 ? ' voti' : ' voto') });
    if (g.opts.mode === 'gara') add('dir', '🎬', 'Regia da Oscar', best(function (P) { return P.told; }), 'voto ricevuto', 'voti ricevuti');
    else add('dir', '🎬', 'Regia da Oscar', best(function (P) { return P.told; }), 'titolo fatto indovinare', 'titoli fatti indovinare');
    add('eye', '🧠', 'Mente brillante', best(function (P) { return P.guessed; }), 'titolo indovinato', 'titoli indovinati');
    add('thief', '🦝', 'Ladro di titoli', best(function (P) { return P.stolen; }), 'furto riuscito', 'furti riusciti');
    add('wild', '🤪', 'Fantasia sfrenata', best(function (P) { return P.wrong >= 3 ? P.wrong : 0; }), 'risposta sbagliata', 'risposte sbagliate');
    return out;
  }
  function reveal(g, now) {
    var it = item(g);
    g.hist.push({ turn: g.turn, p: g.regista, t: teamOf(g), item: g.item, clue: g.clue.slice(), hit: g.hit });
    g.teams.forEach(function (T, t) { T.hist.push(g.hit && g.hit.t === t ? g.hit.pts : g.hit && t === teamOf(g) ? g.hit.dp || 0 : 0); });
    if (!g.hit) { log(g, 'Nessuno ha indovinato «' + it[0] + '».', 'miss'); fx(g, { k: 'miss' }); }
    g.phase = 'reveal'; g.until = now + REVEAL_MS; g.clock = now; g.turnN++;
  }
  function finish(g, now) {
    g.phase = 'over'; g.until = 0; g.clock = now; g.regista = null;
    var order = g.teams.map(function (T, t) { return t; }).sort(function (a, b) { return g.teams[b].total - g.teams[a].total || a - b; });
    var solo = !!g.teams[0].pc;
    var place = g.teams.map(function (T) { return 1 + g.teams.filter(function (U) { return U.total > T.total; }).length; });
    g.winners = order.filter(function (t) { return place[t] === 1; });
    g.final = { order: order, place: place };
    log(g, (g.winners.length > 1 ? 'Pari! Vincono ' + g.winners.map(function (t) { return g.teams[t].name; }).join(' e ') : (solo ? 'Vince ' : 'Vincono i ') + g.teams[g.winners[0]].name) + ' con ' + g.teams[g.winners[0]].total + ' punti.', 'win');
    fx(g, { k: 'over', t: g.winners[0] });
  }
  // l'host la chiama ogni mezzo secondo
  function tick(g, now) {
    if (g.phase === 'over' || now < g.until) return false;
    if (g.phase === 'pick') { choose(g, 0, now); g.seq++; return true; }
    if (g.phase === 'compose') { toVote(g, now); g.seq++; return true; }
    if (g.phase === 'vote') { endGara(g, now); g.seq++; return true; }
    if (g.phase === 'play' && g.run) { endRun(g, now); g.seq++; return true; }
    if (g.phase === 'play') {
      var others = g.opts.mode !== 'ffa' && g.players.some(function (P) { return P.team !== teamOf(g); });
      if (others) { g.phase = 'steal'; g.until = now + STEAL_MS; g.clock = now; g.turnN++; log(g, 'Tempo! Le altre squadre possono rubare il titolo.', 'sys'); fx(g, { k: 'steal' }); }
      else reveal(g, now);
      g.seq++; return true;
    }
    if (g.phase === 'steal') { reveal(g, now); g.seq++; return true; }
    if (g.phase === 'reveal') { nextTurn(g, now); g.seq++; return true; }
    return false;
  }
  // chi può scrivere risposte adesso
  function canGuess(g, p) {
    var P = g.players[p]; if (!P || p === g.regista) return false;
    if (g.phase === 'play') return g.opts.mode === 'ffa' || P.team === teamOf(g);
    if (g.phase === 'steal') return P.team !== teamOf(g);
    return false;
  }
  function pending(g) { if (g.phase === 'compose') return voters(g).filter(function (i) { return !g.comp[i].done; }); if (g.phase === 'vote') return voters(g).filter(function (i) { return g.votes[i] == null; }); return g.phase === 'pick' ? [g.regista] : []; }
  function decider() { return null; }   // si gioca a tempo

  function act(g, p, a, now) {
    now = now || Date.now();
    if (!a || typeof a.a !== 'string') return 'Mossa non valida.';
    if (!g.players[p]) return 'Non sei al tavolo.';
    // a partita finita si può ancora votare il racconto più bello (uno a testa, non il proprio)
    if (a.a === 'like' && g.phase === 'over') {
      var lk = Math.floor(+a.i), hh = g.hist[lk]; if (!hh || !hh.clue.length) return 'Racconto sconosciuto.';
      if (hh.p === p) return 'Il tuo racconto non lo puoi votare!';
      if (g.likes[p] === lk) delete g.likes[p]; else g.likes[p] = lk;
      g.seq++; return null;
    }
    if (g.phase === 'over') return 'La partita è finita.';
    var r = doAct(g, p, a, now);
    if (!r) { g.seq++; g.clock = now; }
    return r;
  }
  function doAct(g, p, a, now) {
    var reg = p === g.regista;
    // concorso: il racconto intero (chi compone lo manda ogni tanto e quando consegna)
    if (a.a === 'comp') {
      if (g.phase !== 'compose') return 'Adesso non si racconta.';
      if (+a.turn !== g.turn) return null;
      var C = g.comp[p]; if (C.done) return 'Hai già consegnato.';
      C.c = (Array.isArray(a.c) ? a.c : []).filter(function (e) { return isEmoji(e) && !banned(g, e); }).slice(0, maxClue(g));
      if (a.done) { if (!C.c.length) return 'Metti almeno un’emoji.'; C.done = true; }
      if (voters(g).every(function (i) { return g.comp[i].done; })) toVote(g, now);
      return null;
    }
    if (a.a === 'vote') {
      if (g.phase !== 'vote') return 'Adesso non si vota.';
      var v = Math.floor(+a.p); if (g.entries.indexOf(v) < 0) return 'Racconto sconosciuto.';
      if (v === p) return 'Non puoi votare il tuo.';
      g.votes[p] = v;
      if (voters(g).every(function (i) { return g.votes[i] != null; })) endGara(g, now);
      return null;
    }
    if (a.a === 'pick') {
      if (g.phase !== 'pick') return 'Il titolo è già stato scelto.';
      if (!reg) return 'Sceglie il regista.';
      var i = +a.i; if (!(i >= 0 && i < g.choices.length && i === Math.floor(i))) return 'Scegli uno dei titoli.';
      choose(g, i, now); return null;
    }
    if (a.a === 'emo' || a.a === 'undo' || a.a === 'clear' || a.a === 'skip' || a.a === 'mark') {
      if (!reg) return 'Solo il regista racconta con le emoji.';
      if (g.phase !== 'play') return 'Adesso non si possono cambiare le emoji.';
      if (a.a === 'emo') {
        if (!isEmoji(a.e)) return 'Solo emoji, niente lettere né numeri!';
        if (banned(g, a.e)) return 'Il gruppo «' + g.ban + '» è vietato!';
        if (g.clue.length >= maxClue(g)) return 'Al massimo ' + maxClue(g) + ' emoji.';
        g.clue.push(a.e); return null;
      }
      if ((a.a === 'undo' || a.a === 'clear') && on(g, 'noundo')) return 'Buona la prima: non si cancella!';
      if (a.a === 'undo') { g.clue.pop(); return null; }
      if (a.a === 'clear') { g.clue = []; return null; }
      if (a.a === 'skip') {
        if (g.skips <= 0) return g.run ? 'Hai finito i cambi di titolo.' : 'Hai già cambiato titolo in questo turno.';
        g.skips--;
        if (g.run && g.clue.length) g.run.push({ item: g.item, ok: false });
        var lvl = item(g)[2];
        g.usedQ.pop(); g.item = draw(g, lvl, g.item); g.usedQ.push(item(g)[0]); g.clue = []; g.guesses = [];
        log(g, nick(g, p) + ' cambia titolo.', 'sys', p); fx(g, { k: 'skip' }); return null;
      }
      var gi = Math.floor(+a.i), gu = g.guesses[gi];
      if (!gu) return 'Risposta sconosciuta.';
      gu.m = a.m === 'hot' || a.m === 'cold' ? (gu.m === a.m ? null : a.m) : null; return null;
    }
    if (a.a === 'guess') {
      if (!canGuess(g, p)) return reg ? 'Il regista non indovina!' : g.phase === 'steal' ? 'Adesso possono rispondere solo le altre squadre.' : g.phase === 'play' ? 'Adesso risponde la squadra del regista: se non indovina, potrete rubare.' : 'Adesso non si risponde.';
      var t = String(a.t == null ? '' : a.t).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MAXGUESS);
      if (!norm(t)) return 'Scrivi una risposta.';
      var it = item(g);
      if (right(t, it)) { g.guesses.push({ p: p, t: t, ok: true }); score(g, p, g.phase === 'steal', now); return null; }
      g.guesses.push({ p: p, t: t, ok: false, near: near(t, it) }); g.players[p].wrong++;
      if (g.guesses.length > 40) g.guesses.splice(0, g.guesses.length - 40);
      fx(g, { k: 'guess', p: p });
      return null;
    }
    return 'Mossa non valida.';
  }
  // l'host salta l'attesa dei risultati
  function forceNext(g, now) {
    now = now || Date.now();
    if (g.phase === 'reveal') { nextTurn(g, now); g.seq++; return true; }
    return false;
  }
  return { on: on, teamed: teamed, rulePool: rulePool, cleanOpts: cleanOpts, checkSeats: checkSeats, finale: finale, mult: mult, playTime: playTime, maxClue: maxClue, banned: banned, shown: shown, aidLevel: aidLevel, maskOf: maskOf, voters: voters, awards: awards,
    MODES: MODES, MODE_NAME: MODE_NAME, RULES: RULES, RULE_NAME: RULE_NAME, NOT: NOT, LEVELS: LEVELS, TITLES: TITLES, VOTE_MS: VOTE_MS,
    newGame: newGame, act: act, tick: tick, decider: decider, pending: pending, forceNext: forceNext, canGuess: canGuess, members: members, item: item, teamOf: teamOf,
    norm: norm, right: right, near: near, isEmoji: isEmoji, lev: lev, setRandom: setRandom, shuffle: shuffle, TEAMS: TEAMS, OPT: OPT, PICK_MS: PICK_MS, STEAL_MS: STEAL_MS, REVEAL_MS: REVEAL_MS, MAXCLUE: MAXCLUE, D: D };
})();
if (typeof module !== 'undefined') module.exports = ESEngine;
