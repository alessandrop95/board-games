/* ===== Disegna e indovina: motore delle regole (gira sull'host; lo stato è JSON) =====
   Modalità (opts.mode):
   - teams  «A squadre»: a turno uno disegna e i compagni indovinano; se il tempo finisce le altre squadre
            hanno 12 secondi per rubare la parola.
   - ffa    «Tutti contro tutti»: niente squadre; chiunque indovini per primo prende i punti, e anche chi disegna.
   - relay  «Staffetta»: a squadre, ma ogni 10 secondi la penna passa al compagno successivo, che vede la parola
            solo quando la riceve; indovina chi non ha ancora disegnato.
   - blind  «Indovina tu per me»: un avversario sceglie la parola e scrive fino a 3 parole di aiuto; chi disegna
            vede solo gli aiuti (non la parola) e indovinano lui e i compagni. Niente furto.
   - chain  «Telefono senza fili»: tutti insieme; ognuno disegna la sua parola, il vicino scrive cosa vede, il
            successivo disegna quella scritta… Alla fine si rivedono le catene. Un punto a chi scrive la parola
            di partenza giusta e a chi l'ha disegnata.
   - fake   «L'impostore»: tutti sanno la parola tranne uno, che conosce solo il tema. A turno ognuno aggiunge UN
            tratto allo stesso disegno, poi si vota chi è l'impostore. Se lo scoprono può ancora salvarsi indovinando.
   Regole in più (opts.extra = sì): tra quelle scelte (line una linea sola, mono un colore senza gomma, dark a occhi
   chiusi, hand con la mano sbagliata, shrink tempo ridotto a metà, bet scommessa da 1 a 3 punti, mirror allo specchio,
   few al massimo 6 tratti, thick pennarellone, fade inchiostro che svanisce, torch torcia, double vale doppio) ne estrae
   una a caso; vale per un disegnatore di ogni squadra (un disegno in «Tutti contro tutti», un passaggio nel
   telefono senza fili) e poi se ne estrae un'altra, diversa dalla precedente.
   Le parole facili valgono 1 punto, le difficili 2, le diaboliche 3; indovinata entro metà del tempo: +1.
   Opzioni: theme (tema delle parole), aid (a metà tempo compaiono una o due lettere), finale (l'ultimo giro vale
   doppio, se i giri sono almeno 2). A fine partita: galleria dei disegni da votare e premi.
   Le funzioni che dipendono dall'ora ricevono «now» (millisecondi dell'host). */
var DGEngine = (function () {
  var D = (typeof DGData !== 'undefined') ? DGData : require('./data.js');
  var rand = Math.random;
  function setRandom(f) { rand = f || Math.random; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var TEAMS = [['Rossi', 0], ['Blu', 1], ['Verdi', 2], ['Gialli', 3]];
  var STEAL_MS = 12000, REVEAL_MS = 5000, RELAY_MS = 10000, WRITE_MS = 35000, SHOW_MS = 3800, MAXPTS = 2600, MAXSTROKES = 400, FEW = 6;
  var FDRAW_MS = 20000, VOTE_MS = 45000, LAST_MS = 25000, FSHOW_MS = 10000, ALBUM = 24;
  var MODES = ['teams', 'ffa', 'relay', 'blind', 'chain', 'fake'];
  var MODE_NAME = { teams: 'A squadre', ffa: 'Tutti contro tutti', relay: 'Staffetta', blind: 'Indovina tu per me', chain: 'Telefono senza fili', fake: 'L’impostore' };
  var RULES = ['line', 'mono', 'dark', 'hand', 'shrink', 'bet', 'mirror', 'few', 'thick', 'fade', 'torch', 'double'];
  // dove una regola non avrebbe senso
  var NOT = { chain: ['bet', 'fade', 'torch', 'double'], fake: ['line', 'mono', 'dark', 'bet', 'few', 'fade', 'torch'] };
  var LEVELS = ['facile', 'difficile', 'diabolica'];
  var RULE_NAME = { line: 'Una linea sola', mono: 'Un colore, niente gomma', dark: 'A occhi chiusi', hand: 'Con la mano sbagliata', shrink: 'Tempo ridotto', bet: 'Scommessa',
    mirror: 'Allo specchio', few: 'Solo 6 tratti', thick: 'Pennarellone', fade: 'Inchiostro che svanisce', torch: 'La torcia', double: 'Vale doppio' };
  var OPT = { rounds: [1, 2, 3], time: [60, 80, 100, 120], choose: [15, 30, 60, 90], teams: [2, 3, 4] };
  var INK = '#1d2333';

  function norm(s) {
    var t = String(s == null ? '' : s).toLowerCase();
    if (t.normalize) t = t.normalize('NFD').replace(/[̀-ͯ]/g, '');
    t = t.replace(/[’`´]/g, "'").replace(/\s+/g, ' ').trim();
    t = t.replace(/^(l'|un'|il |lo |la |i |gli |le |un |uno |una )/, '');
    return t.replace(/['-]/g, ' ').replace(/[^a-z ]/g, '').replace(/\s+/g, ' ').trim();   // l'apostrofo separa due parole
  }
  // Com'è fatta la parola da indovinare, senza svelarla: quante lettere ha ogni parola e che segno la segue.
  // «tubo dell'acqua» → tubo (4), dell (4) con l'apostrofo, acqua (5): l'apostrofo si vede e non conta come lettera.
  function shape(word) {
    return String(word == null ? '' : word).replace(/[’`´]/g, "'").replace(/(['-])/g, '$1 ').trim().split(/\s+/).filter(Boolean)
      .map(function (x) { var m = /['-]$/.exec(x); return { n: x.replace(/['-]/g, '').length, sep: m ? (m[0] === "'" ? '’' : '-') : '' }; }).filter(function (x) { return x.n; });
  }
  function shapeText(word) { var S = shape(word), n = S.reduce(function (a, x) { return a + x.n; }, 0); return n + (n === 1 ? ' lettera' : ' lettere') + (S.length > 1 ? ', ' + S.length + ' parole' : ''); }
  // distanza tra parole: lettere in più, in meno, cambiate o scambiate di posto («elefnate») contano 1
  function lev(a, b) {
    var d = [], i, j;
    for (i = 0; i <= a.length; i++) { d[i] = [i]; }
    for (j = 0; j <= b.length; j++) d[0][j] = j;
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  }
  // giusta: uguale (senza spazi), con un errore di battitura nelle parole lunghe, o al plurale/singolare
  function right(guess, word) {
    var a = norm(guess).replace(/ /g, ''), b = norm(word).replace(/ /g, '');
    if (!a) return false; if (a === b) return true;
    if (b.length >= 5 && lev(a, b) <= (b.length >= 22 ? 3 : b.length >= 13 ? 2 : 1)) return true;
    return a.length >= 4 && a.slice(0, -1) === b.slice(0, -1);
  }
  function near(guess, word) { var a = norm(guess).replace(/ /g, ''), b = norm(word).replace(/ /g, ''); return !!a && !right(guess, word) && (lev(a, b) <= 2 || (a.length >= 4 && b.indexOf(a) >= 0)); }

  function nick(g, p) { return g.players[p].nick; }
  function log(g, t, k, p) { g.log.push({ n: ++g.logN, t: t, k: k || '', p: p == null ? null : p }); if (g.log.length > 120) g.log.splice(0, g.log.length - 120); }
  function fx(g, e) { e.n = ++g.fxN; g.fx.push(e); if (g.fx.length > 30) g.fx.splice(0, g.fx.length - 30); }
  function pick(list, v, def) { v = +v; return list.indexOf(v) >= 0 ? v : def; }
  function members(g, t) { return g.players.map(function (P, i) { return i; }).filter(function (i) { return g.players[i].team === t; }); }
  function humans(g, t) { return members(g, t).filter(function (i) { return !g.players[i].bot || g.players[i].away; }); }
  // la regola in più in vigore adesso
  function on(g, r) { return !!(g && g.opts && g.opts.extra && g.rule === r); }
  function rulePool(o) {
    var ok = function (r) { return (NOT[o.mode] || []).indexOf(r) < 0; };
    var p = RULES.filter(function (r) { return o[r] && ok(r); });
    return p.length ? p : RULES.filter(ok);   // nessuna spuntata: valgono tutte
  }
  function newRule(g) {
    if (!g.opts.extra) { g.rule = null; return; }
    var p = rulePool(g.opts), c = p.filter(function (r) { return r !== g.rule; });
    g.rule = (c.length ? c : p)[Math.floor(rand() * (c.length ? c : p).length)];
    log(g, 'Nuova regola: ' + RULE_NAME[g.rule] + '.', 'rule');
    fx(g, { k: 'rule', r: g.rule });
  }
  function teamed(mode) { return mode === 'teams' || mode === 'relay' || mode === 'blind'; }
  function cleanOpts(opts) {
    opts = opts || {};
    var o = { rounds: pick(OPT.rounds, opts.rounds, 2), time: pick(OPT.time, opts.time, 80), choose: pick(OPT.choose, opts.choose, 30), teams: pick(OPT.teams, opts.teams, 2), mode: MODES.indexOf(opts.mode) >= 0 ? opts.mode : 'teams' };
    o.extra = !!opts.extra;
    RULES.forEach(function (r) { o[r] = !!opts[r]; });
    (NOT[o.mode] || []).forEach(function (r) { o[r] = false; });
    o.theme = D.THEMES[opts.theme] ? opts.theme : ''; o.aid = !!opts.aid; o.finale = !!opts.finale;
    return o;
  }

  // controllo prima di iniziare
  function checkSeats(seats, n, opts) {
    var mode = opts && MODES.indexOf(opts.mode) >= 0 ? opts.mode : 'teams';
    var people = seats.filter(function (s) { return !s.bot; }).length;
    if (mode === 'chain') return people < 3 ? 'Il telefono senza fili si gioca tra persone: servono almeno 3 persone (i giocatori automatici guardano).' : null;
    if (mode === 'fake') return people < 3 ? 'L’impostore si gioca tra persone: ne servono almeno 3 (meglio 4 o più); i giocatori automatici guardano.' : null;
    if (mode === 'ffa') {
      if (seats.length < 2) return 'Servono almeno 2 giocatori.';
      return people ? null : 'Serve almeno una persona che disegni.';
    }
    var by = {}; seats.forEach(function (s) { var t = +s.team || 0; (by[t] = by[t] || []).push(s); });
    var ts = Object.keys(by);
    if (ts.length < 2) return 'Servono almeno due squadre.';
    for (var i = 0; i < ts.length; i++) {
      if (by[ts[i]].length < 2) return 'Ogni squadra ha bisogno di almeno 2 giocatori (anche automatici): uno disegna e l’altro indovina.';
    }
    if (!people) return 'Serve almeno una persona che disegni.';
    return null;
  }
  // seen: parole uscite nelle partite precedenti a questo tavolo (o su questo telefono), da non riproporre
  function newGame(seats, opts, now, seen) {
    now = now || Date.now();
    var o = cleanOpts(opts), teamsMode = teamed(o.mode), teams, team;
    if (o.mode === 'chain' || o.mode === 'fake') seats = seats.filter(function (s) { return !s.bot; });
    if (teamsMode) {
      var want = seats.map(function (s, i) { var t = +s.team; return t >= 0 && t < o.teams && t === Math.floor(t) ? t : i % o.teams; });
      var used = []; want.forEach(function (t) { if (used.indexOf(t) < 0) used.push(t); }); used.sort();
      teams = used.map(function (t) { return { name: TEAMS[t][0], col: TEAMS[t][1], total: 0 }; });
      team = function (i) { return used.indexOf(want[i]); };
    } else {   // tutti contro tutti e telefono: ognuno è una «squadra» da solo
      teams = seats.map(function (s, i) { return { name: s.nick, col: i, pc: true, total: 0 }; });
      team = function (i) { return i; };
    }
    var g = {
      v: 1, phase: 'choose', seq: 0, turnN: 0, round: 0, turn: -1, clock: now, opts: o, teams: teams,
      players: seats.map(function (s, i) { return { uid: s.uid, nick: s.nick, bot: !!s.bot, away: false, col: i, team: team(i), st: { d: 0, ok: 0, hit: 0, steal: 0, miss: 0 } }; }),
      order: [], drawer: null, choices: null, word: null, pts: 0, bet: 1, until: 0, start: 0, pic: { t: 0, v: 0, s: [] }, guesses: [], hit: null,
      words: [], offered: [], avoid: (seen || []).slice(-300), relay: null, hinter: null, clues: null, rule: null, fake: null, album: [], likes: {},
      log: [], logN: 0, fx: [], fxN: 0, winners: null, final: null
    };
    if (o.mode === 'chain') { startChain(g, now); return g; }
    g.order = makeOrder(g);
    nextTurn(g, now);
    return g;
  }
  // l'ordine dei turni: un giro = ogni persona disegna una volta; le squadre si alternano
  function makeOrder(g) {
    var out = [], hs;
    // l'impostore: due parole per giro; comincia ogni volta il giocatore dopo
    if (g.opts.mode === 'fake') { for (var w = 0, from = Math.floor(rand() * g.players.length); w < g.opts.rounds * 2; w++) out.push({ p: (from + w) % g.players.length, r: Math.floor(w / 2) + 1, grp: w }); return out; }
    if (!teamed(g.opts.mode)) hs = [g.players.map(function (P, i) { return i; }).filter(function (i) { return !g.players[i].bot; })];
    else hs = g.teams.map(function (T, t) { return members(g, t).filter(function (i) { return !g.players[i].bot; }); });
    var max = Math.max.apply(null, hs.map(function (h) { return h.length; }));
    // grp: i disegni con la stessa regola in più (uno per squadra; uno solo quando ognuno gioca per sé)
    for (var r = 0; r < g.opts.rounds; r++) for (var k = 0; k < max; k++) hs.forEach(function (h) { if (k < h.length) out.push({ p: h[k], r: r + 1, grp: teamed(g.opts.mode) ? r * 100 + k : out.length }); });
    return out;
  }
  function draw(g, kind) {
    var T = D.THEMES[g.opts.theme];
    var L = kind === 'x' ? D.DEVIL : kind === 'h' ? (T ? T.h : D.HARD) : (T ? T.e : D.EASY), off = g.offered || [], av = g.avoid || [];
    var pool = L.filter(function (w) { return off.indexOf(w) < 0 && av.indexOf(w) < 0; });
    if (!pool.length) pool = L.filter(function (w) { return off.indexOf(w) < 0; });
    if (!pool.length) { g.offered = []; pool = L; }
    var w = pool[Math.floor(rand() * pool.length)];
    (g.offered || (g.offered = [])).push(w);
    return w;
  }
  // le parole tra cui scegliere: facile, difficile e (se il tavolo non ha un tema) diabolica
  function offer(g) { var c = [draw(g, 'e'), draw(g, 'h')]; if (!g.opts.theme && g.opts.mode !== 'blind') c.push(draw(g, 'x')); return c; }
  // gran finale: l'ultimo giro vale doppio (solo se i giri sono almeno 2, così vale per tutti)
  function finale(g) { return !!(g.opts.finale && g.opts.rounds > 1 && g.opts.mode !== 'chain' && g.round === g.opts.rounds); }
  function mult(g) { return (on(g, 'double') ? 2 : 1) * (finale(g) ? 2 : 1); }
  // quanto vale la parola di adesso (senza il bonus di velocità)
  function worth(g) { return (on(g, 'bet') ? g.bet + Math.max(0, g.pts - 1) : g.pts) * mult(g); }
  // lettere in aiuto: a metà tempo la prima, a tre quarti un'altra (posizioni nella parola senza spazi)
  function aidLetters(g, now) {
    if (!g.opts.aid || !g.word || (g.phase !== 'draw' && g.phase !== 'steal')) return [];
    var f = g.phase === 'steal' ? 1 : (now - g.start) / (drawTime(g) * 1000), S = shape(g.word), n = S.reduce(function (a, x) { return a + x.n; }, 0), out = [];
    if (f >= .5) out.push(0);
    if (f >= .75 && n > 4) out.push(S.length > 1 ? n - S[S.length - 1].n : Math.floor(n / 2));
    return out;
  }
  // il tempo per disegnare: con «Tempo che si accorcia» scende di 20 secondi a ogni giro (minimo 30)
  // tempo per scegliere la parola; con «Indovina tu per me» chi sceglie deve anche scrivere gli aiuti: 30 secondi in più
  function chooseMs(g) { return (g.opts.choose || 30) * 1000; }
  function hintMs(g) { return chooseMs(g) + 30000; }
  function drawTime(g) { return on(g, 'shrink') ? Math.max(30, Math.round(g.opts.time / 2)) : g.opts.time; }
  // chi suggerisce in «Indovina tu per me»: a rotazione, una persona di un'altra squadra
  function pickHinter(g, drawer) {
    var t = g.players[drawer].team, cand = g.players.map(function (P, i) { return i; }).filter(function (i) { return g.players[i].team !== t && !g.players[i].bot; });
    if (!cand.length) return null;
    return cand[(g.turn + Math.floor(g.turn / Math.max(1, cand.length))) % cand.length];
  }
  function nextTurn(g, now) {
    var wasFinal = finale(g);
    g.turn++;
    if (g.turn >= g.order.length) { finish(g); return; }
    var o = g.order[g.turn], prev = g.order[g.turn - 1];
    if (!prev || prev.grp !== o.grp) newRule(g);
    g.round = o.r; g.drawer = o.p; g.phase = 'choose'; g.choices = []; g.word = null; g.pts = 0; g.fake = null; g.hit = null; g.bet = 1; g.relay = null; g.clues = null; g.hinter = null;
    // numero del disegno unico anche tra una partita e l'altra (così un disegno vecchio non torna)
    g.pic = { t: (Math.floor(now) % 1000000000) * 10 + (g.turn % 10) + 1, v: 0, s: [] }; g.guesses = [];
    g.until = now + chooseMs(g); g.clock = now; g.turnN++;
    if (finale(g) && !wasFinal) { log(g, 'Gran finale: da adesso ogni punto vale doppio!', 'rule'); fx(g, { k: 'finale' }); }
    if (g.opts.mode === 'fake') { startFake(g, now); return; }
    g.choices = offer(g);
    if (g.opts.mode === 'blind') {
      g.hinter = pickHinter(g, o.p);
      g.phase = 'hint'; g.until = now + (g.hinter == null ? 1500 : hintMs(g));
    }
    fx(g, { k: 'turn', p: o.p, t: g.players[o.p].team, turn: g.turn, hinter: g.hinter });
  }
  function startDraw(g, now) {
    g.phase = 'draw'; g.start = now; g.until = now + drawTime(g) * 1000; g.clock = now;
    if (g.opts.mode === 'relay') {
      var t = g.players[g.drawer].team, hs = members(g, t).filter(function (i) { return !g.players[i].bot; });
      var k = hs.indexOf(g.drawer), list = hs.slice(k).concat(hs.slice(0, k)), hasBot = members(g, t).some(function (i) { return g.players[i].bot; });
      g.relay = { list: list, k: 0, seen: [g.drawer], next: now + RELAY_MS, max: Math.max(1, hasBot ? list.length : list.length - 1) };
    }
    fx(g, { k: 'draw', p: g.drawer });
  }
  function choose(g, i, now, bet) {
    g.word = g.choices[i]; g.pts = i + 1; g.words.push(g.word);
    if (on(g, 'bet') && bet != null) g.bet = Math.max(1, Math.min(3, +bet || 1));
    log(g, nick(g, g.drawer) + ' disegna una parola ' + LEVELS[i] + (on(g, 'bet') ? ' e punta ' + g.bet + (g.bet > 1 ? ' punti' : ' punto') : '') + '.', 'sys', g.drawer);
    startDraw(g, now);
  }
  // «Indovina tu per me»: gli aiuti non devono contenere la parola (né un suo pezzo)
  function clueOk(c, word) {
    var a = norm(c).replace(/ /g, ''), parts = norm(word).split(' ').filter(function (x) { return x.length >= 3; });
    if (!a) return false;
    if (right(c, word) || near(c, word)) return false;
    return !parts.some(function (x) { return a.indexOf(x.slice(0, Math.max(3, x.length - 2))) >= 0 || (a.length >= 4 && x.indexOf(a) >= 0); });
  }
  function autoClues(word) { var w = norm(word); return ['inizia per ' + w.charAt(0).toUpperCase(), shapeText(word)]; }
  function giveHint(g, i, clues, now) {
    g.word = g.choices[i ? 1 : 0]; g.pts = i ? 2 : 1; g.words.push(g.word); g.clues = clues;
    log(g, (g.hinter != null ? nick(g, g.hinter) + ' sceglie una parola ' + (i ? 'difficile' : 'facile') + ' e lascia ' + clues.length + (clues.length > 1 ? ' aiuti' : ' aiuto') : 'Gli aiuti arrivano dal gioco') + ' per ' + nick(g, g.drawer) + '.', 'sys', g.hinter);
    startDraw(g, now);
  }
  function addTo(g, t, pts) { g.teams[t].total = Math.max(0, g.teams[t].total + pts); }
  function score(g, p, steal, now) {
    var m = g.opts.mode, t = g.players[p].team, dt = g.players[g.drawer].team;
    var bonus = !steal && now - g.start < drawTime(g) * 500 ? 1 : 0;
    var M = mult(g), pts = worth(g) + bonus * M;
    g.players[p].st[steal ? 'steal' : 'hit']++;
    if (!steal) g.players[g.drawer].st.ok++;
    if (m === 'ffa') {
      addTo(g, t, pts);
      var dp = (on(g, 'bet') ? g.bet : g.pts) * M; addTo(g, dt, dp);
      g.hit = { p: p, t: t, pts: pts, steal: false, dp: dp };
    } else {
      addTo(g, t, pts);
      if (steal && on(g, 'bet')) addTo(g, dt, -g.bet * M);
      g.hit = { p: p, t: t, pts: pts, steal: !!steal };
    }
    g.phase = 'reveal'; g.until = now + REVEAL_MS; g.clock = now; keep(g);
    log(g, nick(g, p) + (steal ? ' ruba' : ' indovina') + ' «' + g.word + '»: +' + pts + (m === 'ffa' ? ' a ' + nick(g, p) + ' e +' + g.hit.dp + ' a ' + nick(g, g.drawer) : ' ai ' + g.teams[t].name) + '.', steal ? 'steal' : 'hit', p);
    fx(g, { k: 'hit', p: p, t: t, pts: pts, steal: !!steal, word: g.word });
  }
  function missed(g, now) {
    g.hit = null; g.phase = 'reveal'; g.until = now + REVEAL_MS; g.clock = now; keep(g);
    var lost = on(g, 'bet') && g.drawer != null ? g.bet * mult(g) : 0;
    if (lost) addTo(g, g.players[g.drawer].team, -lost);
    log(g, 'Nessuno ha indovinato «' + g.word + '»' + (lost ? ': ' + (g.opts.mode === 'ffa' ? nick(g, g.drawer) : 'i ' + g.teams[g.players[g.drawer].team].name) + ' perdono la scommessa (−' + lost + ').' : '.'), 'miss');
    fx(g, { k: 'miss', word: g.word, lost: lost });
  }
  // galleria: ogni disegno finito si tiene, compatto, per rivederlo (e votarlo) a fine partita
  function keep(g) {
    var by = g.fake ? null : g.order[g.turn].p;
    if (by != null) g.players[by].st.d++;
    var s = pack(g.pic.s, 260); if (!s.length) return;
    g.album.push({ w: g.word, p: by, s: s, ok: !!(g.hit || (g.fake && g.fake.caught)) });
    if (g.album.length > ALBUM) g.album.shift();
  }
  // i premi di fine partita: solo se qualcuno se li è meritati
  function awards(g) {
    var out = [], best = function (f) { var m = 0, w = []; g.players.forEach(function (P, i) { var v = P.st ? f(P.st) : 0; if (v > m) { m = v; w = [i]; } else if (v === m && v) w.push(i); }); return { n: m, w: w }; };
    var add = function (k, ic, t, b, sub) { if (b.n && b.w.length <= 2) out.push({ k: k, ic: ic, t: t, w: b.w, n: b.n, sub: sub(b.n) }); };
    var L = {}, top = 0; Object.keys(g.likes || {}).forEach(function (p) { var i = g.likes[p]; L[i] = (L[i] || 0) + 1; top = Math.max(top, L[i]); });
    if (top) { var win = Object.keys(L).filter(function (i) { return L[i] === top; }), a = g.album[win[0]]; if (win.length === 1 && a) out.push({ k: 'art', ic: '❤️', t: 'Disegno della serata', w: a.p == null ? [] : [a.p], n: top, sub: '«' + a.w + '», ' + top + (top > 1 ? ' voti' : ' voto') }); }
    add('brush', '🖌️', 'Pennello d’oro', best(function (s) { return s.ok; }), function (n) { return n + (n > 1 ? ' disegni capiti' : ' disegno capito') + ' dai compagni'; });
    add('eye', '👁️', 'Occhio di falco', best(function (s) { return s.hit; }), function (n) { return n + (g.opts.mode === 'fake' ? (n > 1 ? ' impostori riconosciuti' : ' impostore riconosciuto') : n > 1 ? ' parole indovinate' : ' parola indovinata'); });
    add('thief', '🦝', 'Ladro di parole', best(function (s) { return s.steal; }), function (n) { return n + (n > 1 ? ' furti riusciti' : ' furto riuscito'); });
    add('wild', '🤪', 'Fantasia sfrenata', best(function (s) { return s.miss >= 3 ? s.miss : 0; }), function (n) { return n + ' risposte sbagliate'; });
    return out;
  }

  /* ---------- L'impostore ---------- */
  function startFake(g, now) {
    var ks = Object.keys(D.THEMES), th = g.opts.theme || ks[Math.floor(rand() * ks.length)], n = g.players.length, first = g.order[g.turn].p;
    var L = D.THEMES[th].e, pool = L.filter(function (w) { return g.offered.indexOf(w) < 0 && g.avoid.indexOf(w) < 0; });
    if (!pool.length) pool = L;
    g.word = pool[Math.floor(rand() * pool.length)]; g.offered.push(g.word); g.words.push(g.word); g.pts = 1;
    var list = []; for (var i = 0; i < n; i++) list.push((first + i) % n);
    g.fake = { imp: Math.floor(rand() * n), theme: th, list: list, k: 0, max: n * (n > 6 ? 1 : 2), votes: {}, caught: null, saved: false, word: null, top: null, gain: null };
    g.phase = 'fdraw'; g.drawer = list[0]; g.start = now; g.until = now + fakeTime(g);
    log(g, 'C’è un impostore al tavolo! Tema: ' + D.THEMES[th].n + '. Un tratto a testa.', 'sys');
    fx(g, { k: 'fake', turn: g.turn });
  }
  function fakeTime(g) { return on(g, 'shrink') ? FDRAW_MS / 2 : FDRAW_MS; }
  function fakeNext(g, now) {
    var F = g.fake; F.k++; g.clock = now;
    if (F.k >= F.max) { g.phase = 'vote'; g.drawer = null; g.until = now + VOTE_MS; log(g, 'Si vota: chi è l’impostore?', 'sys'); fx(g, { k: 'vote' }); return; }
    g.drawer = F.list[F.k % F.list.length]; g.until = now + fakeTime(g);
    fx(g, { k: 'fturn', p: g.drawer });
  }
  function voters(g) { return g.players.map(function (P, i) { return i; }).filter(function (i) { return !g.players[i].bot; }); }
  function closeVote(g, now) {
    var F = g.fake, c = {}, m = 0; Object.keys(F.votes).forEach(function (p) { var v = F.votes[p]; c[v] = (c[v] || 0) + 1; m = Math.max(m, c[v]); });
    var top = Object.keys(c).filter(function (v) { return c[v] === m; });
    F.top = top.length === 1 ? +top[0] : null; F.caught = F.top === F.imp;   // a pari voti l'impostore la fa franca
    if (F.caught) { g.phase = 'last'; g.until = now + LAST_MS; g.clock = now; log(g, nick(g, F.imp) + ' era l’impostore! Può salvarsi indovinando la parola.', 'sys', F.imp); fx(g, { k: 'last', p: F.imp }); }
    else fakeEnd(g, now);
  }
  // punti: impostore non scoperto +3, scoperto ma indovina +2; se non si salva +1 a tutti gli altri; +1 a chi l'ha votato
  function fakeEnd(g, now) {
    var F = g.fake, M = mult(g);
    F.gain = g.players.map(function (P, i) { return ((i === F.imp ? (!F.caught ? 3 : F.saved ? 2 : 0) : (F.caught && !F.saved ? 1 : 0) + (F.votes[i] === F.imp ? 1 : 0))) * M; });
    F.gain.forEach(function (n, i) { if (n) addTo(g, g.players[i].team, n); });
    g.players.forEach(function (P, i) { if (i !== F.imp && F.votes[i] === F.imp) P.st.hit++; });
    g.phase = 'reveal'; g.drawer = null; g.until = now + FSHOW_MS; g.clock = now; keep(g);
    log(g, (!F.caught ? nick(g, F.imp) + ' era l’impostore e nessuno l’ha scoperto' : F.saved ? nick(g, F.imp) + ' è stato scoperto ma ha indovinato' : nick(g, F.imp) + ' è stato scoperto') + ': la parola era «' + g.word + '».', F.caught && !F.saved ? 'hit' : 'steal', F.imp);
    fx(g, { k: 'fend', p: F.imp, caught: F.caught, saved: F.saved });
  }
  function finish(g) {
    var order = g.teams.map(function (T, t) { return t; }).sort(function (a, b) { return g.teams[b].total - g.teams[a].total || a - b; });
    var place = g.teams.map(function (T) { return 1 + g.teams.filter(function (U) { return U.total > T.total; }).length; });
    g.winners = order.filter(function (t) { return place[t] === 1; }); g.final = { order: order, place: place };
    g.phase = 'over'; g.drawer = null;
    var art = teamed(g.opts.mode) ? 'i ' : '';
    log(g, (g.winners.length > 1 ? 'Pari! Vincono ' + g.winners.map(function (t) { return art + g.teams[t].name; }).join(' e ') : 'Vince' + (art ? 'no ' : ' ') + art + g.teams[g.winners[0]].name) + ' con ' + g.teams[g.winners[0]].total + ' punti.', 'win');
    fx(g, { k: 'over', t: g.winners[0] });
  }
  // staffetta: la penna passa al compagno successivo
  function passPen(g, now) {
    var R = g.relay; R.k = (R.k + 1) % R.max;
    var p = R.list[R.k]; g.drawer = p; if (R.seen.indexOf(p) < 0) R.seen.push(p);
    R.next = now + RELAY_MS; g.pic.v = (g.pic.v || 0) + 1;
    fx(g, { k: 'relay', p: p });
  }
  function tick(g, now) {
    if (g.phase === 'over') return false;
    if (g.opts.mode === 'chain') return tickChain(g, now);
    if (g.phase === 'draw' && g.relay && g.relay.max > 1 && now >= g.relay.next && now < g.until) { passPen(g, now); g.seq++; return true; }
    if (now < g.until) return false;
    if (g.phase === 'choose') choose(g, 0, now);
    else if (g.phase === 'hint') giveHint(g, 0, autoClues(g.choices[0]), now);
    else if (g.phase === 'draw') {
      if (g.opts.mode === 'teams' || g.opts.mode === 'relay') { g.phase = 'steal'; g.until = now + STEAL_MS; g.clock = now; fx(g, { k: 'steal', t: g.players[g.drawer].team }); }
      else missed(g, now);
    } else if (g.phase === 'steal') missed(g, now);
    else if (g.phase === 'reveal') nextTurn(g, now);
    else if (g.phase === 'fdraw') { log(g, nick(g, g.drawer) + ' non ha disegnato in tempo.', 'sys', g.drawer); fakeNext(g, now); }
    else if (g.phase === 'vote') closeVote(g, now);
    else if (g.phase === 'last') fakeEnd(g, now);
    g.seq++;
    return true;
  }
  // chi può scrivere le risposte adesso
  function canGuess(g, p) {
    if (g.opts.mode === 'fake') return g.phase === 'last' && !!g.players[p] && p === g.fake.imp;
    if (g.opts.mode === 'chain' || g.drawer == null || !g.players[p]) return false;
    var m = g.opts.mode, dt = g.players[g.drawer].team, t = g.players[p].team;
    if (g.phase === 'draw') {
      if (m === 'ffa') return p !== g.drawer;
      if (m === 'blind') return t === dt;   // anche chi disegna: la parola non la sa
      if (p === g.drawer) return false;
      if (m === 'relay' && g.relay && g.relay.seen.indexOf(p) >= 0) return false;
      return t === dt;
    }
    if (g.phase === 'steal') return t !== dt;
    return false;
  }
  // chi vede la parola adesso
  function knows(g, p) {
    if (p < 0 || !g.players[p] || g.word == null) return false;
    if (g.phase === 'reveal' || g.phase === 'over') return true;
    var m = g.opts.mode, dt = g.drawer != null ? g.players[g.drawer].team : -1;
    if (m === 'fake') return !!g.fake && p !== g.fake.imp;
    if (m === 'blind') return g.players[p].team !== dt;
    if (m === 'relay') return !!g.relay && g.relay.seen.indexOf(p) >= 0;
    return p === g.drawer;
  }
  function decider() { return null; }
  function pending(g) { if (g.phase === 'vote') return voters(g).filter(function (i) { return g.fake.votes[i] == null; }); if (g.opts && g.opts.mode === 'chain' && g.phase === 'chain') return g.players.map(function (P, i) { return i; }).filter(function (i) { return !g.chain.done[i]; }); return []; }

  /* ---------- Telefono senza fili ---------- */
  // i disegni della catena restano nello stato fino alla fine: si salvano compatti (tratti semplificati,
  // coordinate in base 36 con due caratteri)
  var COLS = ['#1d2333', '#e0402c', '#3d8bfd', '#2fb36d', '#f2b705', '#8a5a22', '#ef7aa8', '#9a5cf0', '#fffdf6'];
  function b36(n) { var s = Math.max(0, Math.min(1295, Math.round(n))).toString(36); return s.length < 2 ? '0' + s : s; }
  function pack(strokes, limit) {
    var out = [], budget = limit || 600;
    (strokes || []).slice(0, 200).forEach(function (s) {
      if (!Array.isArray(s) || s.length < 4 || budget <= 0) return;
      var ci = COLS.indexOf(String(s[0]).toLowerCase()); if (ci < 0) ci = 0;
      var w = Math.max(1, Math.min(60, Math.round(+s[1] || 6))), pts = b36(s[2]) + b36(s[3]), lx = +s[2], ly = +s[3];
      for (var i = 4; i + 1 < s.length && budget > 0; i += 2) {
        var x = +s[i], y = +s[i + 1];
        if (Math.abs(x - lx) + Math.abs(y - ly) < 7 && i + 2 < s.length) continue;
        pts += b36(x) + b36(y); lx = x; ly = y; budget--;
      }
      out.push(ci + ':' + w + ':' + pts);
    });
    return out;
  }
  function unpack(packed) {
    return (packed || []).map(function (p) {
      var a = String(p).split(':'); if (a.length < 3) return null;
      var s = [COLS[+a[0]] || COLS[0], +a[1] || 6], d = a[2];
      for (var i = 0; i + 3 < d.length; i += 4) s.push(parseInt(d.substr(i, 2), 36), parseInt(d.substr(i + 2, 2), 36));
      return s.length >= 4 ? s : null;
    }).filter(Boolean);
  }
  function chainTime(g, k) { return k % 2 ? WRITE_MS : (on(g, 'shrink') ? Math.max(30, Math.round(g.opts.time / 2)) : g.opts.time) * 1000; }
  // al passo k il giocatore p lavora sulla catena (p - k) mod n
  function chainOf(g, p, k) { var n = g.players.length; return ((p - (k == null ? g.chain.k : k)) % n + n) % n; }
  function startChain(g, now) {
    var n = g.players.length, steps = Math.min(n, 6);
    g.order = [];
    g.chain = { k: 0, steps: steps, done: {}, list: g.players.map(function () { return { w: draw(g, rand() < .65 ? 'e' : 'h'), it: [] }; }) };
    g.chain.list.forEach(function (c) { g.words.push(c.w); });
    newRule(g);
    g.phase = 'chain'; g.round = 1; g.start = now; g.until = now + chainTime(g, 0); g.clock = now; g.turnN++;
    log(g, 'Telefono senza fili: ognuno disegna la sua parola segreta.', 'sys');
    fx(g, { k: 'chain', step: 0 });
  }
  // cosa deve fare adesso il giocatore p: disegnare un testo o scrivere cosa vede in un disegno
  function chainTask(g, p) {
    if (g.phase !== 'chain' || !g.players[p]) return null;
    var k = g.chain.k, c = g.chain.list[chainOf(g, p, k)], prev = c.it[k - 1];
    if (k % 2 === 0) return { kind: 'draw', text: k === 0 ? c.w : (prev && prev.w) || '…', done: !!g.chain.done[p] };
    return { kind: 'write', pic: prev ? prev.s : [], done: !!g.chain.done[p] };
  }
  function chainStep(g, now) {
    var C = g.chain, k = C.k;
    g.players.forEach(function (P, p) {
      var c = C.list[chainOf(g, p, k)];
      if (!c.it[k]) c.it[k] = k % 2 ? { p: p, w: '' } : { p: p, s: [] };
    });
    C.k++; C.done = {};
    if (C.k >= C.steps) { showChains(g, now); return; }
    newRule(g);
    g.round = C.k + 1; g.start = now; g.until = now + chainTime(g, C.k); g.clock = now; g.turnN++;
    fx(g, { k: 'chain', step: C.k });
  }
  function showChains(g, now) {
    // punti: chi scrive esattamente la parola di partenza (+1) e chi ha fatto il disegno che ha capito (+1)
    g.chain.list.forEach(function (c) {
      c.it.forEach(function (x, j) {
        if (j % 2 === 1 && x.w && right(x.w, c.w)) { x.ok = true; addTo(g, g.players[x.p].team, 1); var d = c.it[j - 1]; if (d) { d.ok = true; addTo(g, g.players[d.p].team, 1); } }
      });
    });
    g.phase = 'show'; g.show = { c: 0, i: -1 }; g.until = now + SHOW_MS; g.clock = now;
    log(g, 'Si rivedono le catene!', 'sys');
    fx(g, { k: 'show' });
  }
  function tickChain(g, now) {
    if (g.phase === 'chain') {
      var all = g.players.every(function (P, p) { return g.chain.done[p]; });
      if (!all && now < g.until) return false;
      chainStep(g, now);
    } else if (g.phase === 'show') {
      if (now < g.until) return false;
      var S = g.show, c = g.chain.list[S.c];
      if (S.i < c.it.length - 1) S.i++;
      else if (S.c < g.chain.list.length - 1) { S.c++; S.i = -1; }
      else { finish(g); g.seq++; return true; }
      g.until = now + (S.i === -1 ? 2500 : SHOW_MS); g.clock = now;
    } else return false;
    g.seq++;
    return true;
  }

  function act(g, p, a, now) {
    now = now || Date.now();
    if (!a || typeof a.a !== 'string') return 'Mossa non valida.';
    if (!g.players[p]) return 'Non sei al tavolo.';
    // a partita finita si può ancora votare il disegno più bello (uno a testa, non il proprio)
    if (a.a === 'like' && g.phase === 'over' && g.album) {
      var al = g.album[+a.i]; if (!al) return 'Disegno sconosciuto.';
      if (al.p === p) return 'Il tuo disegno non lo puoi votare!';
      if (g.likes[p] === +a.i) delete g.likes[p]; else g.likes[p] = +a.i;
      g.seq++; return null;
    }
    if (g.phase === 'over') return 'La partita è finita.';
    var r = doAct(g, p, a, now);
    if (!r) { g.seq++; g.clock = now; }
    return r;
  }
  // le regole che cambiano i tratti
  function clean(g, list) {
    var s = (Array.isArray(list) ? list : []).slice(0, MAXSTROKES).map(function (x) { return cleanStroke(x, on(g, 'mono'), on(g, 'thick')); }).filter(Boolean);
    return on(g, 'line') ? s.slice(0, 1) : on(g, 'few') ? s.slice(0, FEW) : s;
  }
  function cleanStroke(s, mono, thick) {
    if (!Array.isArray(s) || s.length < 4) return null;
    var col = String(s[0]).slice(0, 9), w = Math.max(1, Math.min(60, +s[1] || 6)), out = [mono ? INK : /^#[0-9a-f]{3,8}$/i.test(col) ? col : '#222', mono ? Math.min(w, 18) : thick ? Math.max(w, 44) : w];
    for (var i = 2; i + 1 < s.length && out.length < MAXPTS; i += 2) { out.push(Math.max(0, Math.min(1000, Math.round(+s[i] || 0)))); out.push(Math.max(0, Math.min(750, Math.round(+s[i + 1] || 0)))); }
    return out.length >= 4 ? out : null;
  }
  function cleanText(w, n) { return String(w == null ? '' : w).replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n || 40); }
  function doAct(g, p, a, now) {
    if (g.opts.mode === 'chain') return chainAct(g, p, a, now);
    if (now >= g.until && (g.phase === 'draw' || g.phase === 'steal' || g.phase === 'choose' || g.phase === 'hint' || g.opts.mode === 'fake')) { tick(g, now); if (a.a !== 'pic') return 'Tempo scaduto.'; }
    if (a.a === 'bet') {
      if (!on(g, 'bet') || p !== g.drawer || (g.phase !== 'choose' && g.phase !== 'hint')) return 'Adesso non si scommette.';
      g.bet = Math.max(1, Math.min(3, +a.b || 1)); return null;
    }
    if (a.a === 'choose') {
      if (g.phase !== 'choose' || p !== g.drawer) return 'Non tocca a te scegliere.';
      choose(g, Math.max(0, Math.min(g.choices.length - 1, Math.floor(+a.i) || 0)), now, a.b); return null;
    }
    if (a.a === 'hint') {
      if (g.phase !== 'hint' || p !== g.hinter) return 'Non tocca a te dare gli aiuti.';
      var i = +a.i ? 1 : 0, word = g.choices[i];
      if (a.auto) { giveHint(g, i, autoClues(word), now); return null; }   // chi suggerisce è assente: aiuti automatici
      var cl = (Array.isArray(a.c) ? a.c : []).map(function (x) { return cleanText(x, 24); }).filter(Boolean);
      var nw = cl.reduce(function (s, x) { return s + x.split(' ').length; }, 0);
      if (!cl.length) return 'Scrivi almeno un aiuto.';
      if (nw > 3) return 'Al massimo 3 parole di aiuto in tutto.';
      for (var k = 0; k < cl.length; k++) if (!clueOk(cl[k], word)) return '«' + cl[k] + '» è troppo simile alla parola: scegline un altro.';
      giveHint(g, i, cl, now); return null;
    }
    if (a.a === 'fstroke') {
      if (g.phase !== 'fdraw' || p !== g.drawer) return 'Non tocca a te disegnare.';
      if (+a.k !== g.fake.k) return null;
      var fs = cleanStroke(a.s, false, on(g, 'thick')); if (!fs) return 'Disegna un tratto.';
      g.pic.s.push(fs); g.pic.v++; fakeNext(g, now); return null;
    }
    if (a.a === 'vote') {
      if (g.phase !== 'vote') return 'Adesso non si vota.';
      var vt = Math.floor(+a.p); if (!g.players[vt]) return 'Voto non valido.';
      if (vt === p) return 'Non puoi votare te stesso.';
      g.fake.votes[p] = vt;
      if (voters(g).every(function (i) { return g.fake.votes[i] != null; })) closeVote(g, now);
      return null;
    }
    if (a.a === 'pic') {
      // il disegno intero (chi disegna lo manda ogni tanto): così lo vede anche chi arriva dopo
      if (p !== g.drawer || (g.phase !== 'draw' && g.phase !== 'steal')) return 'Non stai disegnando.';
      if (+a.t !== g.pic.t || !Array.isArray(a.s)) return null;
      if ((+a.v || 0) < g.pic.v) return null;
      g.pic.v = +a.v || 0;
      g.pic.s = clean(g, a.s);   // una linea sola: conta solo il primo tratto
      return null;
    }
    if (a.a === 'guess') {
      if (!canGuess(g, p)) return g.phase === 'draw' ? 'Adesso indovina solo la squadra di chi disegna.' : 'Adesso non si indovina.';
      var w = cleanText(a.w); if (!w) return 'Scrivi una risposta.';
      if (g.phase === 'last') { g.fake.word = w; g.fake.saved = right(w, g.word); fakeEnd(g, now); return null; }   // un tentativo solo
      if (right(w, g.word)) { score(g, p, g.phase === 'steal', now); return null; }
      g.guesses.push({ p: p, w: w, near: near(w, g.word) }); g.players[p].st.miss++; if (g.guesses.length > 40) g.guesses.splice(0, g.guesses.length - 40);
      return null;
    }
    if (a.a === 'skip') {
      if (p !== g.drawer || g.phase !== 'draw') return 'Non stai disegnando.';
      if (g.opts.mode === 'teams' || g.opts.mode === 'relay') { g.phase = 'steal'; g.until = now + STEAL_MS; fx(g, { k: 'steal', t: g.players[g.drawer].team }); }
      else missed(g, now);
      return null;
    }
    return 'Mossa sconosciuta.';
  }
  function chainAct(g, p, a, now) {
    if (g.phase !== 'chain') return 'Adesso si guardano le catene.';
    var task = chainTask(g, p); if (!task) return 'Non stai giocando.';
    if (task.done) return 'Hai già consegnato: aspetta gli altri.';
    var C = g.chain, c = C.list[chainOf(g, p, C.k)];
    if (a.a === 'cdraw') {
      if (task.kind !== 'draw') return 'Adesso si scrive.';
      c.it[C.k] = { p: p, s: pack(clean(g, a.s)) };
    } else if (a.a === 'cwrite') {
      if (task.kind !== 'write') return 'Adesso si disegna.';
      var w = cleanText(a.w); if (!w) return 'Scrivi che cosa vedi.';
      c.it[C.k] = { p: p, w: w };
    } else return 'Mossa sconosciuta.';
    C.done[p] = 1;
    if (g.players.every(function (P, i) { return C.done[i]; })) chainStep(g, now);
    return null;
  }
  return { newGame: newGame, act: act, tick: tick, decider: decider, pending: pending, canGuess: canGuess, knows: knows, checkSeats: checkSeats, members: members, humans: humans,
    on: on, rulePool: rulePool, worth: worth, mult: mult, finale: finale, aidLetters: aidLetters, awards: awards, voters: voters, fakeTime: fakeTime, norm: norm, shape: shape, shapeText: shapeText, right: right, near: near, clueOk: clueOk, drawTime: drawTime, chainTask: chainTask, chainOf: chainOf, chainTime: chainTime, pack: pack, unpack: unpack, cleanOpts: cleanOpts, teamed: teamed,
    setRandom: setRandom, shuffle: shuffle, TEAMS: TEAMS, OPT: OPT, MODES: MODES, MODE_NAME: MODE_NAME, RULES: RULES, RULE_NAME: RULE_NAME, NOT: NOT, LEVELS: LEVELS, FEW: FEW, VOTE_MS: VOTE_MS, LAST_MS: LAST_MS, FSHOW_MS: FSHOW_MS,
    STEAL_MS: STEAL_MS, REVEAL_MS: REVEAL_MS, chooseMs: chooseMs, hintMs: hintMs, RELAY_MS: RELAY_MS, WRITE_MS: WRITE_MS, SHOW_MS: SHOW_MS, D: D };
})();
if (typeof module !== 'undefined') module.exports = DGEngine;
