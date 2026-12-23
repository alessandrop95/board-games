/* ===== Sussurri: motore delle regole (gira sull'host; lo stato è JSON) =====
   Nella villa c'è un oggetto segreto e solo i fantasmi sanno qual è. A turno i medium di una squadra scelgono una domanda
   (segreta per gli altri); il loro fantasma risponde con una parola, che si scrive una lettera alla volta davanti a tutti.
   Quando hanno capito dicono «Basta!», poi possono dire l'oggetto. Un tentativo sbagliato svela quante lettere iniziali sono giuste.
   Fasi: ask → answer → spell → guess → (altra squadra) … → reveal → parola dopo.
   mode 'teams': vince chi indovina per primo opts.goal oggetti. mode 'coop': una squadra sola, 3 oggetti e un «fiato» limitato. */
var SUEngine = (function () {
  var P = (typeof PAROLE !== 'undefined') ? PAROLE : require('../shared/parole.js'), D = (typeof SUData !== 'undefined') ? SUData : require('./data.js');
  var rand = Math.random;
  function setRandom(f) { rand = f || Math.random; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var OPT = { goal: [1, 2, 3], timer: [0, 60, 90], breath: [30, 24, 18] }, MODES = ['teams', 'coop'], STEP = 1900, REVEAL = 16000, HAND = 5, MAXASK = 8, WORDS = 3;
  function log(g, t, k, p) { g.log.push({ n: ++g.logN, t: t, k: k || '', p: p == null ? null : p }); if (g.log.length > 200) g.log.splice(0, g.log.length - 200); }
  function fx(g, e) { e.n = ++g.fxN; g.fx.push(e); if (g.fx.length > 40) g.fx.splice(0, g.fx.length - 40); }
  function nick(g, p) { return g.players[p].nick; }
  function pick(list, v, def) { return list.indexOf(v) >= 0 ? v : def; }
  function members(g, t) { return g.players.map(function (x, i) { return i; }).filter(function (i) { return g.players[i].team === t; }); }
  function newGame(seats, opts, now) {
    opts = opts || {}; now = now || Date.now();
    var o = { mode: pick(MODES, opts.mode, 'teams'), goal: pick(OPT.goal, +opts.goal, 2), timer: pick(OPT.timer, +opts.timer, 0), breath: pick(OPT.breath, +opts.breath, 24) }, coop = o.mode === 'coop', seen = opts.seen || [];
    var g = {
      v: 1, phase: 'ask', seq: 0, turnN: 0, clock: now, until: 0, span: 0, opts: o, nt: coop ? 1 : 2,
      players: seats.map(function (s, i) { return { uid: s.uid, nick: s.nick, bot: !!s.bot, away: false, col: i, team: coop ? 0 : s.team || 0, lead: !!s.lead, hits: 0 }; }),
      deck: [], qdeck: [], used: [], hist: [], pts: [0, 0], round: 0, ghost: [0, 0], first: 0, t: 0, log: [], logN: 0, fx: [], fxN: 0, winners: null, final: null
    };
    var all = shuffle(D.O.map(function (x) { return x.w; })); g.deck = all.filter(function (w) { return seen.indexOf(w) < 0; }).concat(all.filter(function (w) { return seen.indexOf(w) >= 0; })).slice(0, 12);
    // chi comincia da fantasma: quello scelto in sala d'attesa, o un giocatore vero
    g.order = []; for (var t = 0; t < g.nt; t++) { var M = members(g, t), l = M.filter(function (i) { return g.players[i].lead; })[0]; if (l == null) l = M.filter(function (i) { return !g.players[i].bot; })[0]; if (l == null) l = M[0]; var k = M.indexOf(l); g.order.push(M.slice(k).concat(M.slice(0, k))); }
    g.first = Math.floor(rand() * g.nt); startWord(g, now); return g;
  }
  function drawQ(g) { if (!g.qdeck.length) g.qdeck = shuffle(D.Q.map(function (q, i) { return i; })); return g.qdeck.pop(); }
  // cinque domande di almeno quattro gruppi diversi
  function fill(g, t) { var H = g.hands[t], tries = 0; while (H.length < HAND) { var q = drawQ(g), same = H.filter(function (x) { return D.Q[x].c === D.Q[q].c; }).length; if (H.indexOf(q) >= 0 || (same && tries++ < 12)) { g.qdeck.unshift(q); if (H.indexOf(q) >= 0) tries++; if (tries < 80) continue; } H.push(q); } }
  function startWord(g, now) {
    g.obj = g.deck.shift(); g.used.push(g.obj); g.asks = []; g.tries = []; g.hands = []; g.peek = []; g.swap = []; g.breath = g.opts.breath; g.res = null;
    for (var t = 0; t < g.nt; t++) { g.ghost[t] = g.order[t][g.round % g.order[t].length]; g.hands.push([]); fill(g, t); g.peek.push(false); g.swap.push(false); }
    g.t = (g.first + g.round) % g.nt; g.round++; g.phase = 'ask'; g.turnN++; arm(g, now); log(g, 'Oggetto ' + g.round + ': i fantasmi lo conoscono, i medium no.', 'sys'); fx(g, { k: 'word' });
  }
  function arm(g, now) { var s = g.opts.timer * 1000; g.span = s; g.until = s ? now + s : 0; g.clock = now; }
  function mediums(g, t) { return members(g, t).filter(function (i) { return i !== g.ghost[t]; }); }
  function cur(g) { return g.asks[g.asks.length - 1]; }
  function letters(w) { return P.norm(w).replace(/[^a-z]/g, ''); }
  function shown(a) { return letters(a.w).slice(0, a.s); }
  function phase(g, ph, now) { g.phase = ph; g.turnN++; arm(g, now); fx(g, { k: 'ph', v: ph, t: g.t }); }
  function spell(g, now) { g.phase = 'spell'; g.turnN++; g.span = 0; g.until = now + STEP; g.clock = now; fx(g, { k: 'spell', t: g.t }); }
  function letter(g, now) {
    var a = cur(g), L = letters(a.w); a.s++; if (g.nt === 1) g.breath--; g.clock = now; fx(g, { k: 'let', c: L.charAt(a.s - 1) });
    if (a.s >= L.length || (g.nt === 1 && g.breath <= 0)) { a.full = a.s >= L.length; return phase(g, 'guess', now); }
    g.until = now + STEP;
  }
  function pass(g, now) {
    if (g.nt === 1) { if (g.breath <= 0) return endWord(g, null, now); }
    else { if (g.asks.length >= MAXASK * 2) return endWord(g, null, now); g.t = 1 - g.t; }
    fill(g, g.t); phase(g, 'ask', now);
  }
  function right(t, w) { return P.norm(t) === P.norm(w) || P.same(t, w) || (P.norm(w).length >= 6 && P.dist(t, w) <= 1); }
  function prefix(a, b) { a = letters(a); b = letters(b); var i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; return i; }
  function endWord(g, t, now) {
    g.res = t; if (t != null) g.pts[t]++; g.hist.push({ w: g.obj, t: t, n: g.asks.length }); g.phase = 'reveal'; g.turnN++; g.span = REVEAL; g.until = now + REVEAL; g.clock = now; fx(g, { k: 'rev', t: t, w: g.obj });
    log(g, 'L’oggetto era «' + g.obj + '».', 'win');
  }
  function next(g, now) {
    if (g.nt === 1 ? g.hist.length >= WORDS : (Math.max(g.pts[0], g.pts[1]) >= g.opts.goal || g.hist.length >= g.opts.goal * 2 + 2)) return finish(g, now); startWord(g, now);
  }
  function finish(g, now) {
    g.phase = 'over'; g.until = 0; g.clock = now; g.turnN++; var all = g.players.map(function (x, i) { return i; }), coop = g.nt === 1;
    g.won = coop ? g.pts[0] >= 2 : g.pts[0] !== g.pts[1]; g.team = coop ? 0 : g.pts[0] > g.pts[1] ? 0 : g.pts[1] > g.pts[0] ? 1 : null;
    g.winners = coop ? (g.won ? all : []) : g.team == null ? all : members(g, g.team); var pl = all.map(function (i) { return g.winners.indexOf(i) >= 0 ? 1 : 2; });
    g.final = { order: all.slice().sort(function (a, b) { return pl[a] - pl[b] || g.players[b].hits - g.players[a].hits || a - b; }), place: pl, score: all.map(function (i) { return g.pts[g.players[i].team]; }) }; fx(g, { k: 'over', w: g.winners[0] });
  }
  function ansErr(g, t) { t = String(t || '').trim(); if (!t) return 'Scrivi una parola.'; if (/\s/.test(t)) return 'Rispondi con una parola sola.'; var L = letters(t); if (L.length < 3) return 'Servono almeno 3 lettere.'; if (L.length > 14) return 'È troppo lunga: al massimo 14 lettere.'; if (P.near(t, g.obj)) return 'È troppo simile all’oggetto segreto.'; return null; }
  function act(g, p, a, now) {
    now = now || Date.now(); if (!a || typeof a.a !== 'string') return 'Mossa non valida.'; if (g.phase === 'over') return 'La partita è finita.'; var X = g.players[p]; if (!X) return 'Non sei al tavolo.';
    var t = X.team, gh = g.ghost[t] === p, mine = t === g.t, med = mine && !gh, c = cur(g);
    if (a.a === 'ask') {
      if (g.phase !== 'ask') return 'Non è il momento delle domande.'; if (!med) return mine ? 'Le domande le scelgono i medium.' : 'Ora tocca all’altra squadra.'; var h = g.hands[t].indexOf(a.q); if (h < 0) return 'Questa domanda non è tra le vostre.';
      g.hands[t].splice(h, 1); g.asks.push({ t: t, q: a.q, w: null, s: 0, cat: false }); log(g, nick(g, p) + ' fa una domanda al fantasma.', '', p); phase(g, 'answer', now); g.seq++; return null;
    }
    if (a.a === 'swap') { if (g.phase !== 'ask' || !med) return 'Non è il momento.'; if (g.swap[t]) return 'Le avete già cambiate per questo oggetto.'; g.swap[t] = true; g.qdeck = g.hands[t].concat(g.qdeck); g.hands[t] = []; fill(g, t); g.seq++; return null; }
    if (a.a === 'peek') {
      if (g.phase !== 'ask' || !med) return 'Lo Spiraglio si usa nel vostro turno, prima della domanda.'; if (g.peek[t]) return 'Avete già usato lo Spiraglio per questo oggetto.'; var r = g.asks[a.i]; if (!r || r.t === t) return 'Scegli una risposta degli altri.';
      g.peek[t] = true; r.cat = true; log(g, nick(g, p) + ' apre uno spiraglio su una domanda degli altri.', '', p); fx(g, { k: 'peek', t: t }); g.seq++; return null;
    }
    if (a.a === 'answer') { if (g.phase !== 'answer') return 'Non è il momento di rispondere.'; if (!(mine && gh)) return 'Risponde il fantasma.'; var e = ansErr(g, a.t); if (e) return e; c.w = String(a.t).trim(); spell(g, now); g.seq++; return null; }
    if (a.a === 'enough') { if (g.phase !== 'spell') return 'Il fantasma non sta scrivendo.'; if (!med) return 'Lo dicono i suoi medium.'; if (!c.s) return 'Aspetta almeno una lettera.'; log(g, nick(g, p) + ' dice «Basta!».', '', p); phase(g, 'guess', now); g.seq++; return null; }
    if (a.a === 'guess') {
      if (g.phase !== 'guess') return 'Non è il momento di indovinare.'; if (!med) return 'Indovinano i medium di turno.'; var w = String(a.t || '').trim().slice(0, 24); if (!w) return 'Scrivi l’oggetto.';
      if (right(w, g.obj)) { X.hits++; log(g, nick(g, p) + ' indovina!', 'win', p); endWord(g, t, now); }
      else { var n = prefix(w, g.obj); g.tries.push({ t: t, p: p, w: w, n: n }); log(g, nick(g, p) + ' dice «' + w + '»: ' + (n ? (n === 1 ? 'giusta solo la prima lettera.' : 'giuste le prime ' + n + ' lettere.') : 'nemmeno la prima lettera è giusta.'), 'bad', p); fx(g, { k: 'wrong', t: t, p: p, w: w, v: n }); pass(g, now); }
      g.seq++; return null;
    }
    if (a.a === 'pass') { if (g.phase !== 'guess') return 'Non è il momento.'; if (!med) return 'Decidono i medium di turno.'; pass(g, now); g.seq++; return null; }
    if (a.a === 'ok') { if (g.phase !== 'reveal') return 'Non è il momento.'; next(g, now); g.seq++; return null; }
    return 'Mossa non valida.';
  }
  function advance(g, now) {
    if (g.phase === 'ask') { var h = g.hands[g.t].splice(Math.floor(rand() * g.hands[g.t].length), 1)[0]; g.asks.push({ t: g.t, q: h, w: null, s: 0, cat: false }); phase(g, 'answer', now); }
    else if (g.phase === 'answer') { g.asks.pop(); log(g, 'Il fantasma resta in silenzio.', 'bad'); phase(g, 'guess', now); }
    else if (g.phase === 'spell') letter(g, now); else if (g.phase === 'guess') pass(g, now); else if (g.phase === 'reveal') next(g, now); else return false; g.seq++; return true;
  }
  function tick(g, now) { if (g.phase === 'over' || !g.until || now < g.until) return false; return advance(g, now); }
  function pending(g) { return g.phase === 'answer' ? [g.ghost[g.t]] : g.phase === 'ask' || g.phase === 'guess' || g.phase === 'spell' ? mediums(g, g.t) : []; }
  function decider(g) { var L = g.phase === 'spell' ? [] : pending(g); return L.length === 1 ? L[0] : null; }
  return { newGame: newGame, act: act, tick: tick, pending: pending, decider: decider, forceNext: advance, mediums: mediums, members: members, cur: cur, shown: shown, letters: letters, ansErr: ansErr, setRandom: setRandom, shuffle: shuffle, OPT: OPT, MODES: MODES, WORDS: WORDS, STEP: STEP, HAND: HAND };
})();
if (typeof module !== 'undefined') module.exports = SUEngine;
