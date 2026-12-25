/* ===== Tombola: motore delle regole (gira sull'host; lo stato è JSON) =====
   Da 2 a 20 giocatori, da 1 a 6 cartelle a testa (15 numeri: 3 righe da 5). Tre modi di estrarre (opts.mode):
   - 'board'  una persona tiene il tabellone ed estrae i numeri; il tabellone vale 6 cartelle (se opts.boardPlays);
   - 'auto'   estrae il computer, quando l'host preme (o da solo ogni opts.every secondi);
   - 'real'   i numeri si estraggono davvero: l'host tocca quelli usciti (e può annullare l'ultimo).
   Come si segna (opts.play): 'easy' fa tutto l'app · 'hand' ognuno segna i suoi, i premi li vede l'app ·
   'shout' ognuno segna i suoi e deve chiamare il premio prima del numero dopo.
   Premi: ambo, terno, quaterna, cinquina, tombola (e tombolino). Se più persone lo fanno con lo stesso numero si divide.
   opts.money: con le monete finte ogni cartella costa PRICE e il montepremi si divide tra i premi.
   opts.cur = 'euro': al posto delle monete finte, il prezzo vero di una cartella (opts.price, in centesimi). L'app fa
   solo i conti: i soldi li raccoglie e li paga chi gioca. Gli automatici non pagano, quindi non possono vincere. */
var TOEngine = (function () {
  var rand = Math.random;
  function setRandom(f) { rand = f || Math.random; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var MODES = ['board', 'auto', 'real'], PLAYS = ['easy', 'hand', 'shout'], OPT = { every: [0, 6, 10, 15] }, PRICE = 2, EURO = { def: 50, min: 5, max: 5000, step: 5 }, START = 50, MAXC = 6, LAST_MS = 7000;
  var KINDS = { ambo: { n: 'Ambo', need: 2, w: 1 }, terno: { n: 'Terno', need: 3, w: 2 }, quaterna: { n: 'Quaterna', need: 4, w: 3 }, cinquina: { n: 'Cinquina', need: 5, w: 4 }, tombola: { n: 'Tombola', need: 15, w: 6 }, tombolino: { n: 'Tombolino', need: 15, w: 3 } };
  var SHARE = { ambo: 10, terno: 15, quaterna: 20, cinquina: 25, tombola: 30 }, SHARE6 = { ambo: 10, terno: 10, quaterna: 15, cinquina: 20, tombola: 30, tombolino: 15 };
  // la smorfia napoletana, in italiano
  var SMORFIA = ['', 'L’Italia', 'La bambina', 'La gatta', 'Il maiale', 'La mano', 'Quella che guarda a terra', 'Il vaso', 'La Madonna', 'La figliolanza', 'I fagioli', 'I topolini', 'Il soldato', 'Sant’Antonio', 'L’ubriaco', 'Il ragazzo', 'Il sedere', 'La disgrazia', 'Il sangue', 'La risata', 'La festa', 'La donna senza veli', 'Il pazzo', 'Lo scemo', 'Le guardie', 'Natale', 'Nannina', 'Il vaso da notte', 'Il décolleté', 'Il papà dei bambini', 'Le palle del tenente', 'Il padrone di casa', 'Il capitone', 'Gli anni di Cristo', 'La testa', 'L’uccellino', 'Le nacchere', 'Il monaco', 'Le botte', 'La corda al collo', 'L’ernia', 'Il coltello', 'Il caffè', 'La donna al balcone', 'La prigione', 'Il vino buono', 'I soldi', 'Il morto', 'Il morto che parla', 'Il pezzo di carne', 'Il pane', 'Il giardino', 'La mamma', 'Il vecchio', 'Il cappello', 'La musica', 'La caduta', 'Il gobbo', 'Il pacchetto', 'I peli', 'Il lamento', 'Il cacciatore', 'Il morto ammazzato', 'La sposa', 'La marsina', 'Il pianto', 'Le due zitelle', 'Il totano nella chitarra', 'La zuppa cotta', 'Sottosopra', 'Il palazzo', 'L’uomo da poco', 'La meraviglia', 'L’ospedale', 'La grotta', 'Pulcinella', 'La fontana', 'Le gambe delle donne', 'La bella figliola', 'Il ladro', 'La bocca', 'I fiori', 'La tavola imbandita', 'Il maltempo', 'La chiesa', 'Le anime del Purgatorio', 'La bottega', 'I pidocchi', 'I caciocavalli', 'La vecchia', 'La paura'];

  /* ---------- cartelle: 6 alla volta, con tutti i numeri da 1 a 90 una volta sola ---------- */
  function colOf(n) { return n === 90 ? 8 : Math.floor(n / 10); }
  function series() {
    for (var tries = 0; tries < 400; tries++) {
      var cnt = [], need = [], ok = true, c, k;
      for (k = 0; k < 6; k++) { cnt.push([1, 1, 1, 1, 1, 1, 1, 1, 1]); need.push(6); }
      var extra = []; for (c = 0; c < 9; c++) for (k = 0; k < (c === 0 ? 3 : c === 8 ? 5 : 4); k++) extra.push(c);
      shuffle(extra);
      for (var e = 0; e < extra.length && ok; e++) {
        var can = []; for (k = 0; k < 6; k++) if (need[k] > 0 && cnt[k][extra[e]] < 3) can.push(k);
        if (!can.length) { ok = false; break; }
        var top = Math.max.apply(null, can.map(function (x) { return need[x]; })); can = can.filter(function (x) { return need[x] >= top - 1; });
        var w = can[Math.floor(rand() * can.length)]; cnt[w][extra[e]]++; need[w]--;
      }
      if (!ok) continue;
      var pools = []; for (c = 0; c < 9; c++) pools.push([]);
      for (var n = 1; n <= 90; n++) pools[colOf(n)].push(n);
      pools.forEach(shuffle);
      return cnt.map(function (cc) { return layout(cc, pools); });
    }
    return null;
  }
  // mette i numeri di una cartella nelle 3 righe: 5 per riga, in ogni colonna in ordine crescente dall'alto
  function layout(cc, pools) {
    var rows = [[0, 0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0, 0]], left = [5, 5, 5];
    var cols = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).sort(function (a, b) { return cc[b] - cc[a]; });
    cols.forEach(function (c) {
      var r = shuffle([0, 1, 2]).sort(function (a, b) { return left[b] - left[a]; }).slice(0, cc[c]).sort();
      var nums = pools[c].splice(0, cc[c]).sort(function (a, b) { return a - b; });
      r.forEach(function (x, i) { rows[x][c] = nums[i]; left[x]--; });
    });
    return rows;
  }
  function deal(k) { return shuffle(series()).slice(0, k); }
  // il tabellone: 6 riquadri di 3 righe da 5 numeri
  function boardCards() {
    var out = [];
    for (var v = 0; v < 3; v++) for (var h = 0; h < 2; h++) { var rows = []; for (var r = 0; r < 3; r++) { var row = []; for (var i = 1; i <= 5; i++) row.push((v * 3 + r) * 10 + h * 5 + i); rows.push(row); } out.push(rows); }
    return out;
  }

  function nick(g, p) { return g.players[p].nick; }
  function log(g, t, k, p) { g.log.push({ n: ++g.logN, t: t, k: k || '', p: p == null ? null : p }); if (g.log.length > 200) g.log.splice(0, g.log.length - 200); }
  function fx(g, e) { e.n = ++g.fxN; g.fx.push(e); if (g.fx.length > 40) g.fx.splice(0, g.fx.length - 40); }
  function names(g, ps) { return ps.map(function (p) { return nick(g, p); }).join(' e '); }
  function pick(list, v, def) { return list.indexOf(v) >= 0 ? v : def; }

  // prezzo in centesimi, a passi di 5 centesimi; null se non va bene
  function euroPrice(v) { v = Math.round(+v / EURO.step) * EURO.step; return v >= EURO.min && v <= EURO.max ? v : null; }
  function euro(c) { return (c < 0 ? '−' : '') + (Math.abs(c) % 100 ? (Math.abs(c) / 100).toFixed(2).replace('.', ',') : Math.abs(c) / 100) + ' €'; }

  function newGame(seats, opts, now) {
    opts = opts || {}; now = now || Date.now();
    var o = { mode: pick(MODES, opts.mode, 'auto'), play: pick(PLAYS, opts.play, 'hand'), every: pick(OPT.every, +opts.every, 0), money: opts.money !== false, tombolino: !!opts.tombolino, boardPlays: opts.boardPlays !== false };
    o.euro = o.money && opts.cur === 'euro' ? euroPrice(opts.price) || EURO.def : 0;
    if (o.mode === 'real') o.every = 0;
    var caller = -1;
    if (o.mode === 'board') { seats.forEach(function (s, i) { if (s.uid === opts.caller) caller = i; }); if (caller < 0) seats.forEach(function (s, i) { if (caller < 0 && !s.bot) caller = i; }); if (caller < 0) caller = 0; }
    var purse = opts.purse || {};
    var g = {
      v: 1, phase: 'play', seq: 0, turnN: 0, clock: now, opts: o, caller: caller, until: 0, span: 0,
      players: seats.map(function (s, i) {
        var k = Math.max(1, Math.min(MAXC, +s.cards || 2)), b = i === caller;
        var P = { uid: s.uid, nick: s.nick, bot: !!s.bot, away: false, col: i, board: b, cards: b ? (o.boardPlays ? boardCards() : []) : deal(k), purse: purse[s.uid] == null ? START : purse[s.uid], gift: false };
        P.cpu = !!(o.euro && s.bot);
        P.cost = o.euro ? (P.cpu ? 0 : P.cards.length * o.euro) : o.money ? P.cards.length * PRICE : 0;
        if (o.money && !o.euro && P.purse < P.cost) { P.purse = START; P.gift = true; }
        return P;
      }),
      bag: o.mode === 'real' ? [] : shuffle(Array.apply(null, Array(90)).map(function (x, i) { return i + 1; })), drawn: [],
      kinds: ['ambo', 'terno', 'quaterna', 'cinquina', 'tombola'].concat(o.tombolino ? ['tombolino'] : []), cur: 0, awards: [],
      log: [], logN: 0, fx: [], fxN: 0, winners: null, final: null
    };
    g.pot = g.players.reduce(function (a, P) { return a + P.cost; }, 0);
    log(g, 'Si gioca con ' + g.players.reduce(function (a, P) { return a + P.cards.length; }, 0) + ' cartelle' + (o.money ? ' e un montepremi di ' + (o.euro ? euro(g.pot) : g.pot + ' monete finte') : '') + '.', 'sys');
    if (caller >= 0) log(g, nick(g, caller) + ' tiene il tabellone ed estrae i numeri.', 'sys', caller);
    g.players.forEach(function (P, i) { if (P.gift) log(g, 'La banca ridà ' + START + ' monete finte a ' + P.nick + '.', 'sys', i); });
    arm(g, now);
    return g;
  }
  function arm(g, now) { g.span = g.opts.every * 1000; g.until = g.span ? now + g.span : 0; }

  /* ---------- premi ---------- */
  // le monete (o i centesimi) di ogni premio; gli arrotondamenti vanno alla tombola. In euro si va a passi di 5 centesimi
  function prizes(g) {
    var sh = g.opts.tombolino ? SHARE6 : SHARE, out = {}, sum = 0, u = g.opts.euro ? EURO.step : 1;
    g.kinds.forEach(function (k) { out[k] = Math.floor(g.pot * sh[k] / 100 / u) * u; sum += out[k]; });
    out.tombola += g.pot - sum;
    // tombolino rimasto senza cartelle: le sue monete vanno alla tombola
    if (out.tombolino && g.phase === 'over' && !g.awards.some(function (a) { return a.k === 'tombolino'; })) { out.tombola += out.tombolino; out.tombolino = 0; }
    return out;
  }
  function hits(g, row) { return row.filter(function (n) { return n && g.drawn.indexOf(n) >= 0; }).length; }
  // cartelle (e riga) con cui un giocatore può prendere il premio k adesso
  function holds(g, p, k) {
    var need = KINDS[k].need, out = [];
    if (g.players[p].cpu) return out;
    g.players[p].cards.forEach(function (c, ci) {
      if (need === 15) {
        if (k === 'tombolino' && g.awards.some(function (a) { return a.k === 'tombola' && a.who.some(function (w) { return w.p === p && w.c === ci; }); })) return;
        if (c.every(function (r) { return hits(g, r) === 5; })) out.push({ p: p, c: ci, r: -1 });
      } else c.some(function (r, ri) { if (hits(g, r) >= need) { out.push({ p: p, c: ci, r: ri }); return true; } return false; });
    });
    return out;
  }
  function curKind(g) { return g.kinds[g.cur] || null; }
  function open(g) { var a = g.awards[g.awards.length - 1]; return a && a.at === g.drawn.length && a.k === curKind(g) ? a : null; }
  function award(g, k, who, now) {
    var a = open(g);
    if (a) a.who = a.who.concat(who); else { a = { k: k, at: g.drawn.length, who: who }; g.awards.push(a); }
    var ps = uniq(who.map(function (w) { return w.p; }));
    log(g, KINDS[k].n + ' di ' + names(g, ps) + '!', 'win', ps[0]);
    fx(g, { k: 'prize', kind: k, p: ps });
    return a;
  }
  // tutte le cartelle hanno fatto tombola insieme: il tombolino non lo può più vincere nessuno
  function noneLeft(g) { var t = g.awards.filter(function (a) { return a.k === 'tombola'; })[0]; return !!t && t.who.length >= g.players.reduce(function (n, P) { return n + (P.cpu ? 0 : P.cards.length); }, 0); }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function autoAward(g, now) {
    var k = curKind(g); if (!k) return false;
    var who = []; g.players.forEach(function (P, p) { who = who.concat(holds(g, p, k)); });
    if (!who.length) return false;
    award(g, k, who, now); g.cur++; return true;
  }
  function draw(g, n, now) {
    // chi doveva chiamare il premio l'ha fatto: si passa al prossimo
    if (open(g)) g.cur++;
    g.drawn.push(n); g.turnN++; g.clock = now;
    log(g, 'Esce il ' + n + ': ' + SMORFIA[n].toLowerCase().replace('italia', 'Italia') + '.', 'num');
    fx(g, { k: 'num', v: n });
    if (g.opts.play !== 'shout') autoAward(g, now);
    if (!curKind(g) || noneLeft(g)) return finish(g, now);
    if (g.drawn.length >= 90) { while (curKind(g) && autoAward(g, now)); return finish(g, now); }
    arm(g, now);
  }
  function takeNext(g) { return g.bag[g.drawn.length]; }
  // monete e punti di ognuno (i premi pari si dividono; il resto resta nel piatto e va alla banca).
  // In euro non avanza niente: gli ultimi 5 centesimi vanno ai primi della lista, e «now» è il saldo (vinto meno pagato)
  function money(g) {
    var pr = prizes(g), out = g.players.map(function (P) { return { cost: P.cost, win: 0, pts: 0 }; });
    g.awards.forEach(function (a) {
      var ps = uniq(a.who.map(function (w) { return w.p; }));
      var u = g.opts.euro ? EURO.step : 1, each = Math.floor(pr[a.k] / ps.length / u) * u, left = g.opts.euro ? pr[a.k] - each * ps.length : 0;
      ps.forEach(function (p) { out[p].pts += KINDS[a.k].w; if (g.opts.money) { out[p].win += each; if (left > 0) { out[p].win += u; left -= u; } } });
    });
    out.forEach(function (x, i) { x.now = (g.opts.euro ? 0 : g.players[i].purse) - x.cost + x.win; });
    return out;
  }
  function finish(g, now) {
    g.phase = 'over'; g.until = 0; g.clock = now;
    var M = money(g), tom = [], t = g.awards.filter(function (a) { return a.k === 'tombola'; })[0];
    if (t) tom = uniq(t.who.map(function (w) { return w.p; }));
    function key(i) { return (tom.indexOf(i) >= 0 ? 1e9 : 0) + (g.opts.money ? M[i].win * 100 : 0) + M[i].pts; }
    var place = g.players.map(function (P, i) { return 1 + g.players.filter(function (Q, j) { return key(j) > key(i); }).length; });
    var order = g.players.map(function (P, i) { return i; }).sort(function (a, b) { return place[a] - place[b] || a - b; });
    g.winners = tom.length ? tom : order.filter(function (i) { return place[i] === 1; });
    g.final = { order: order, place: place, money: M };
    log(g, tom.length ? 'Tombola! Vince ' + names(g, tom) + '.' : 'Numeri finiti.', 'end', g.winners[0]);
    fx(g, { k: 'over', w: g.winners[0] });
  }
  function tick(g, now) {
    if (g.phase !== 'play' || !g.until || now < g.until) return false;
    if (g.closing) { g.closing = false; g.cur++; g.seq++; if (!curKind(g)) finish(g, now); else arm(g, now); return true; }
    if (g.opts.every) { draw(g, takeNext(g), now); g.seq++; return true; }
    g.until = 0; return false;
  }
  function canDraw(g, p, host) { return g.phase === 'play' && !g.closing && (g.opts.mode === 'board' ? p === g.caller || (host && g.players[g.caller].bot) : !!host); }
  function act(g, p, a, now, host) {
    now = now || Date.now();
    if (!a || typeof a.a !== 'string') return 'Mossa non valida.';
    if (g.phase === 'over') return 'La partita è finita.';
    if (!g.players[p]) return 'Non sei al tavolo.';
    if (a.a === 'draw') {
      if (g.closing) return 'Un attimo: qualcun altro potrebbe chiamare.';
      if (!canDraw(g, p, host)) return g.opts.mode === 'board' ? 'I numeri li estrae ' + nick(g, g.caller) + '.' : 'I numeri li estrae l’host.';
      if (g.opts.mode === 'real') {
        if (typeof a.n !== 'number' || a.n < 1 || a.n > 90 || Math.floor(a.n) !== a.n) return 'Scegli un numero da 1 a 90.';
        if (g.drawn.indexOf(a.n) >= 0) return 'Il ' + a.n + ' è già uscito.';
        draw(g, a.n, now);
      } else draw(g, takeNext(g), now);
      g.seq++; return null;
    }
    if (a.a === 'undo') {
      if (g.opts.mode !== 'real') return 'Si può annullare solo con i numeri estratti davvero.';
      if (!canDraw(g, p, host)) return 'Lo può fare solo l’host.';
      if (!g.drawn.length) return 'Non è ancora uscito nessun numero.';
      var at = g.drawn.length, n = g.drawn.pop(), last = g.awards[g.awards.length - 1];
      if (last && last.at === at) { g.awards.pop(); }
      g.cur = g.awards.length; if (open(g)) g.cur = g.awards.length - 1;
      g.turnN++; g.seq++; log(g, 'Annullato il ' + n + ': non era uscito.', 'sys', p); fx(g, { k: 'undo', v: n }); return null;
    }
    if (a.a === 'shout') {
      if (g.opts.play !== 'shout') return 'I premi li assegna l’app da sola.';
      var k = curKind(g), A = open(g);
      if (A && A.who.some(function (w) { return w.p === p; })) return 'L’hai già chiamato!';
      var h = holds(g, p, k);
      if (!h.length) { fx(g, { k: 'false', p: p, kind: k }); log(g, nick(g, p) + ' chiama ' + KINDS[k].n.toLowerCase() + '… ma non c’è!', 'bad', p); g.seq++; return null; }
      award(g, k, h, now); g.clock = now;
      // l'ultimo premio: qualche secondo per chi l'ha fatto con lo stesso numero
      if (noneLeft(g)) finish(g, now);
      else if (g.cur === g.kinds.length - 1) { g.closing = true; g.span = LAST_MS; g.until = now + LAST_MS; g.turnN++; }
      g.seq++; return null;
    }
    return 'Mossa non valida.';
  }
  function pending(g) { return []; }
  function decider(g) { return null; }
  function forceNext() { return false; }
  // quanti numeri mancano alla riga (o cartella) migliore per il premio in palio
  function missing(g, p) {
    var k = curKind(g); if (!k) return null; var need = KINDS[k].need, best = 99;
    g.players[p].cards.forEach(function (c) { if (need === 15) best = Math.min(best, 15 - c.reduce(function (a, r) { return a + hits(g, r); }, 0)); else c.forEach(function (r) { best = Math.min(best, Math.max(0, need - hits(g, r))); }); });
    return best;
  }
  return { newGame: newGame, act: act, tick: tick, pending: pending, decider: decider, forceNext: forceNext, holds: holds, prizes: prizes, money: money, curKind: curKind, open: open, canDraw: canDraw, missing: missing,
    series: series, boardCards: boardCards, setRandom: setRandom, shuffle: shuffle, KINDS: KINDS, SMORFIA: SMORFIA, MODES: MODES, PLAYS: PLAYS, OPT: OPT, PRICE: PRICE, EURO: EURO, euroPrice: euroPrice, euro: euro, START: START, MAXC: MAXC };
})();
if (typeof module !== 'undefined') module.exports = TOEngine;
