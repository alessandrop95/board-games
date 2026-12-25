/* ===== Disegna e indovina: interfaccia (sala d'attesa con le squadre, regole del tavolo, giocatori automatici, tempo) ===== */
var E = DGEngine, BOT = DGBot, ART = DGArt, RU = DGRules, D = DGData;
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
var $ = function (s) { return document.querySelector(s); };
var App = { screen: 'lobby', code: null, doc: null, sheet: null, busy: false, botKeys: {}, sheetKey: null, introShown: false, lastFxN: null, hide: {}, off: 0, clock: null, live: {}, pen: { c: '#1d2333', w: 8 } };
var BOTNAMES = ['Pennello', 'Pastello', 'Carboncino', 'Acquerello', 'Tempera', 'Gessetto', 'Pennarello', 'Cavalletto', 'Tavolozza', 'Schizzo', 'Bozzetto', 'Scarabocchio'];
var PCOL = ['#ff6b5a', '#3d8bfd', '#2fb36d', '#f2b705', '#a35cf0', '#ef4f8b', '#16b5c4', '#c27a3a'];
var TCOL = ['#ff5a4e', '#3d8bfd', '#2fb36d', '#f2b705'];
var MAXP = 12, MINP = 2, KEY_TABLE = 'dg-table', KEY_RECENT = 'dg-recent';
var IC = ART.icon;

function toast(msg, cls, ms) { var t = document.createElement('div'); t.className = 'toast ' + (cls || ''); t.setAttribute('role', 'status'); t.innerHTML = msg; document.body.appendChild(t); setTimeout(function () { t.remove(); }, ms || 3200); }
function myNick() { return (lsGet('pp-nick') || '').trim().slice(0, 18); }
function G() { return App.doc && App.doc.game; }
function myIdx() { var g = G(); if (!g) return -1; for (var i = 0; i < g.players.length; i++) if (g.players[i].uid === Net.uid) return i; return -1; }
function pcol(g, p) { return PCOL[g.players[p].col % PCOL.length]; }
function tcol(g, t) { var T = g.teams[t]; return T.pc ? PCOL[T.col % PCOL.length] : TCOL[T.col % TCOL.length]; }
function pname(g, p) { return '<b class="pn-c" style="--pc:' + pcol(g, p) + '">' + esc(g.players[p].nick) + '</b>'; }
function tlabel(g, t) { return '<b class="pn-c" style="--pc:' + tcol(g, t) + '">' + esc(g.teams[t].name) + '</b>'; }
// «ai Rossi» a squadre, «a Ale» quando ognuno gioca per sé
function tto(g, t) { return (g.teams[t].pc ? 'a ' : 'ai ') + tlabel(g, t); }
// l'ora dell'host vista da questo telefono (i telefoni possono avere l'orologio un po' diverso)
function hostNow() { return Date.now() + (Net.isHost ? 0 : App.off); }
function left(g) { return Math.max(0, g.until - hostNow()); }

/* ---------- regole del tavolo (girano sull'host) ---------- */
function uniqueNick(seats, n) { var base = n, k = 2; while (seats.some(function (s) { return s.nick.toLowerCase() === n.toLowerCase(); })) n = base + ' ' + k++; return n; }
function modeOf(doc) { var m = doc.opts && doc.opts.mode; return E.MODES.indexOf(m) >= 0 ? m : 'teams'; }
function nTeams(doc) { if (!E.teamed(modeOf(doc))) return 0; var t = doc.opts && doc.opts.teams; return t == null ? 2 : +t; }
// la squadra con meno giocatori (per chi arriva)
function lightTeam(doc) { var n = nTeams(doc); if (!n) return 0; var c = []; for (var i = 0; i < n; i++) c.push(0); doc.seats.forEach(function (s) { if (s.team >= 0 && s.team < n) c[s.team]++; }); return c.indexOf(Math.min.apply(null, c)); }
function balance(doc) { var n = nTeams(doc); doc.seats.forEach(function (s, i) { s.team = n ? i % n : 0; }); }
// cosa è già uscito: sul tavolo (vale per tutti, anche se cambia l'host) e sul telefono di chi apre il tavolo
var SEEN_KEY = 'dg-seen', SEEN_MAX = 400;
function seenLocal() { try { return JSON.parse(lsGet(SEEN_KEY) || '[]') || []; } catch (e) { return []; } }
function rememberUsed(doc) {
  var g = doc.game; if (!g) return;
  var add = (g.offered || g.words || []).filter(function (w) { return w; });
  if (!add.length) return;
  doc.seen = (doc.seen || []).concat(add).slice(-SEEN_MAX);
  var loc = seenLocal().filter(function (w) { return add.indexOf(w) < 0; }).concat(add).slice(-SEEN_MAX); lsSet(SEEN_KEY, JSON.stringify(loc));
}
function seenList(doc) { var s = seenLocal(); (doc.seen || []).forEach(function (w) { if (s.indexOf(w) < 0) s.push(w); }); return s.slice(-SEEN_MAX); }
function tableReducer(doc, from, op) {
  var isHost = doc.host === from, seat = doc.seats.filter(function (s) { return s.uid === from; })[0];
  var hostOnly = { err: 'Solo chi ha aperto il tavolo può farlo.' };
  doc.opts = doc.opts || {}; if (doc.opts.rounds == null) doc.opts.rounds = 2; if (doc.opts.time == null) doc.opts.time = 80; if (doc.opts.choose == null) doc.opts.choose = 30; if (doc.opts.teams == null) doc.opts.teams = 2; if (doc.opts.mode == null) doc.opts.mode = 'teams'; if (doc.opts.aid == null) doc.opts.aid = true; if (doc.opts.finale == null) doc.opts.finale = true;
  // il posto di chi apre il tavolo nasce senza squadra
  doc.seats.forEach(function (s) { if (s.team == null) s.team = lightTeam({ opts: doc.opts, seats: doc.seats.filter(function (x) { return x.team != null; }) }); });
  switch (op.t) {
    case 'join': {
      var nick = String(op.nick || '').trim().slice(0, 18) || 'Giocatore';
      if (seat) { if (doc.phase === 'lobby' && seat.nick !== nick) { seat.nick = uniqueNick(doc.seats.filter(function (s) { return s !== seat; }), nick); return {}; } return { changed: false, out: 'seated' }; }
      if (doc.phase !== 'lobby') return { changed: false, out: 'spect' };
      if (doc.seats.length >= MAXP) return { err: 'Il tavolo è pieno (' + MAXP + ' giocatori).' };
      doc.seats.push({ uid: from, nick: uniqueNick(doc.seats, nick), team: lightTeam(doc) }); return {};
    }
    case 'leave': case 'kick': {
      var who = op.t === 'leave' ? from : op.uid;
      if (op.t === 'kick' && who !== from && !isHost) return hostOnly;
      if (doc.phase !== 'lobby') return { changed: false };
      doc.seats = doc.seats.filter(function (s) { return s.uid !== who; });
      if (doc.host === who) { var h = doc.seats.filter(function (s) { return !s.bot; })[0]; doc.host = h ? h.uid : null; }
      return {};
    }
    case 'addbot': {
      if (!isHost) return hostOnly;
      if (doc.phase !== 'lobby') return { changed: false };
      if (doc.seats.length >= MAXP) return { err: 'Il tavolo è pieno.' };
      var used = doc.seats.map(function (s) { return s.nick; }), nm = BOTNAMES.filter(function (b) { return used.indexOf(b) < 0; })[0] || 'Matita';
      doc.seats.push({ uid: 'bot-' + Math.random().toString(36).slice(2, 8), nick: nm, bot: true, team: lightTeam(doc) }); return {};
    }
    case 'team': {
      if (doc.phase !== 'lobby') return { changed: false };
      var s = doc.seats.filter(function (x) { return x.uid === (op.uid || from); })[0]; if (!s) return { changed: false };
      if (s.uid !== from && !isHost) return hostOnly;
      var n = nTeams(doc); if (!n) return { changed: false };
      s.team = ((+s.team || 0) + 1) % n; return {};
    }
    case 'shuffle': {
      if (!isHost) return hostOnly; if (doc.phase !== 'lobby') return { changed: false };
      var n2 = nTeams(doc), order = doc.seats.map(function (s, i) { return i; }); E.shuffle(order); order.forEach(function (i, k) { doc.seats[i].team = n2 ? k % n2 : 0; }); return {};
    }
    case 'vis': if (!isHost) return hostOnly; doc.vis = op.vis === 'invite' ? 'invite' : 'public'; return {};
    case 'opt': {
      if (!isHost) return hostOnly;
      if (doc.phase !== 'lobby') return { changed: false };
      if (op.rounds != null && E.OPT.rounds.indexOf(+op.rounds) >= 0) doc.opts.rounds = +op.rounds;
      if (op.time != null && E.OPT.time.indexOf(+op.time) >= 0) doc.opts.time = +op.time;
      if (op.choose != null && E.OPT.choose.indexOf(+op.choose) >= 0) doc.opts.choose = +op.choose;
      if (op.teams != null && E.OPT.teams.indexOf(+op.teams) >= 0 && +op.teams !== doc.opts.teams) { doc.opts.teams = +op.teams; balance(doc); }
      if (op.mode != null && E.MODES.indexOf(op.mode) >= 0 && op.mode !== doc.opts.mode) { var wasT = E.teamed(modeOf(doc)); doc.opts.mode = op.mode; if (!wasT && E.teamed(op.mode)) balance(doc); }
      if (op.rule != null && E.RULES.indexOf(op.rule) >= 0) doc.opts[op.rule] = !!op.on;
      if (op.extra != null) doc.opts.extra = !!op.extra;
      if (op.aid != null) doc.opts.aid = !!op.aid;
      if (op.finale != null) doc.opts.finale = !!op.finale;
      if (op.theme != null) doc.opts.theme = D.THEMES[op.theme] ? op.theme : '';
      return {};
    }
    case 'back': {
      var gb = doc.game; if (!gb) return { changed: false };
      var pb = -1; gb.players.forEach(function (P, k) { if (P.uid === from) pb = k; });
      if (pb < 0 || !gb.players[pb].bot) return { changed: false };
      gb.players[pb].bot = false; gb.players[pb].away = false;
      gb.log.push({ n: ++gb.logN, t: gb.players[pb].nick + ' è tornato al tavolo.', k: 'sys' });
      return {};
    }
    case 'start': {
      if (!isHost) return hostOnly;
      if (doc.phase !== 'lobby') return { changed: false };
      if (doc.seats.length < MINP) return { err: 'Servono almeno ' + MINP + ' giocatori: aggiungi giocatori automatici.' };
      var why = E.checkSeats(doc.seats, nTeams(doc), doc.opts); if (why) return { err: why };
      rememberUsed(doc); doc.game = E.newGame(doc.seats.slice(), doc.opts, Date.now(), seenList(doc)); doc.phase = 'play'; return {};
    }
    case 'rematch': if (!isHost) return hostOnly; rememberUsed(doc); doc.phase = 'lobby'; doc.game = null; return {};
    case 'auto': if (!isHost) return hostOnly; if (!doc.game || !doc.game.players[op.p]) return { changed: false }; doc.game.players[op.p].bot = !!op.on; if (!op.on) doc.game.players[op.p].away = false; return {};
    case 'act': {
      var g = doc.game; if (!g) return { err: 'La partita non è più disponibile.' };
      var p = -1; g.players.forEach(function (P, k) { if (P.uid === from) p = k; });
      if (p < 0) return { err: 'Stai solo guardando questa partita.' };
      if (g.players[p].bot && g.players[p].uid === from) { g.players[p].bot = false; g.players[p].away = false; }
      var err = E.act(g, p, op.a, Date.now()); if (err) return { err: err };
      if (g.phase === 'over') doc.phase = 'over';
      return {};
    }
  }
  return { err: 'Azione sconosciuta.' };
}
Net.setReducer(tableReducer);
function needsMe(g, me) {
  if (me < 0 || !g) return false;
  if (g.phase === 'chain') { var tk = E.chainTask(g, me); return !!tk && !tk.done; }
  if (g.phase === 'hint') return g.hinter === me;
  if (g.phase === 'fdraw') return g.drawer === me;
  if (g.phase === 'vote') return g.fake.votes[me] == null;
  if (g.phase === 'last') return g.fake.imp === me;
  if (g.phase === 'choose' || g.phase === 'draw') return g.drawer === me || E.canGuess(g, me);
  return g.phase === 'steal' && E.canGuess(g, me);
}
Coach.setup({ bots: 3, startText: 'Non hai mai giocato qui? Prova una partita con i giocatori automatici: tu disegni e loro indovinano, ti spiego cosa fare.',
  myTurn: function (g, me) { return needsMe(g, me); },
  tip: function (g, me) {
    if (!g.players[me]) return null;
    if (g.phase === 'chain') { var tk = E.chainTask(g, me); if (!tk || tk.done) return null; return tk.kind === 'draw' ? 'Disegna <b>' + esc(tk.text) + '</b> e tocca <b>Consegna</b>: il vicino dovrà capire cos’è.' : 'Guarda il disegno del vicino e scrivi <b>che cosa rappresenta</b>.'; }
    if (g.phase === 'hint') return g.hinter === me ? 'Scegli la parola per l’avversario e scrivi fino a <b>3 parole di aiuto</b> (senza la parola!): lui disegnerà solo con quelle.' : null;
    if (g.phase === 'fdraw') return g.drawer !== me ? null : g.fake.imp === me ? 'Sei l’<b>impostore</b>: non sai la parola. Aggiungi un tratto credibile e cerca di capire cosa disegnano gli altri.' : 'Aggiungi <b>un solo tratto</b> al disegno: deve far capire agli altri che sai la parola, senza svelarla all’impostore.';
    if (g.phase === 'vote') return 'Vota chi secondo te <b>non sapeva la parola</b>.';
    if (g.phase === 'last') return 'Ti hanno scoperto, ma se scrivi la <b>parola giusta</b> ti salvi. Hai un solo tentativo.';
    if (g.phase === 'choose') return g.drawer === me ? 'Tocca a te disegnare: scegli la parola. La <b>facile</b> vale 1 punto, la <b>difficile</b> 2, la <b>diabolica</b> 3.' : null;
    if (g.phase === 'draw' && g.drawer === me && g.opts.mode === 'blind') return 'Non sai la parola: disegna quello che ti suggeriscono gli aiuti e prova anche tu a indovinarla!';
    if (g.phase === 'draw' && g.drawer === me) return 'Disegna <b>' + esc(g.word) + '</b> con il dito: niente lettere né numeri! Se è troppo difficile tocca <b>Passo</b>.';
    if (E.canGuess(g, me)) return 'Guarda il disegno e scrivi la parola: puoi provare quante volte vuoi.';
    return null;
  } });
Score.setup({ game: 'disegna', result: function (g) {
  var place = g.final ? g.final.place : g.teams.map(function (T) { return 1 + g.teams.filter(function (U) { return U.total > T.total; }).length; });
  return g.players.map(function (P) { return { won: (g.winners || []).indexOf(P.team) >= 0, place: place[P.team], score: g.teams[P.team].total }; });
} });
Turns.setup({ decider: function (g) { return E.decider(g); }, onTimeout: function () { return false; } });
Net.setLobbyInfo(function (d) { var o = d.opts || {}, notes = [], m = modeOf(d); notes.push(m === 'teams' ? (o.teams || 2) + ' squadre' : E.MODE_NAME[m]); if (o.theme && D.THEMES[o.theme]) notes.push('tema ' + D.THEMES[o.theme].n); if (o.extra) notes.push('regole a sorpresa'); if (o.rounds && o.rounds !== 2) notes.push(o.rounds + (o.rounds > 1 ? ' giri' : ' giro')); if (o.time && o.time !== 80) notes.push(o.time + ' secondi'); return { max: MAXP, note: notes.join(', ') }; });
Net.setOnTakeover(function () { toast('L’host non rispondeva: ora reggi tu il tavolo, il tempo e i giocatori automatici.'); render(); });

/* ---------- connessione al tavolo ---------- */
async function run(p) { if (App.busy) return; App.busy = true; paintBusy(); try { await p(); } catch (e) { toast(esc(typeof e === 'string' ? e : (e && e.message) || 'Qualcosa è andato storto. Riprova.'), 'bad'); Sound.play('no'); } finally { App.busy = false; paintBusy(); if (App.screen !== 'table' || !G()) render(); } }
function paintBusy() { document.body.classList.toggle('busy', !!App.busy); }
function requireNick() {
  if (window.Account && !Account.allow()) return null;
  var n = ($('#nick') && $('#nick').value.trim()) || myNick();
  if (!n) { toast('Scrivi il tuo nome.'); if ($('#nick')) { $('#nick').focus(); $('#nick').scrollIntoView({ block: 'center' }); } return null; }
  lsSet('pp-nick', n.slice(0, 18)); return n.slice(0, 18);
}
function remember(code) { var list = []; try { list = JSON.parse(lsGet(KEY_RECENT) || '[]'); } catch (e) {} list = list.filter(function (x) { return x.code !== code; }); list.unshift({ code: code, t: Date.now() }); lsSet(KEY_RECENT, JSON.stringify(list.slice(0, 5))); }
function createTable() { var nick = requireNick(); if (!nick) return; var vis = Lobby.pickedVis(); App.status = 'Apro un tavolo…'; run(async function () { var code = await Net.create(nick, { vis: vis }); await enterTable(code, nick); }); }
function joinTable(code) {
  code = (code || '').trim().toUpperCase();
  if (App.code === code && App.doc) { toTable(); return; }
  if (!/^[A-Z]{4}$/.test(code)) { toast('Il codice del tavolo ha 4 lettere.'); return; }
  var nick = requireNick(); if (!nick) return;
  App.status = 'Cerco il tavolo ' + code + '…'; run(function () { return enterTable(code, nick); });
}
function resetLocal() { App.sheetKey = null; App.sheet = null; App.lastFxN = null; App.hide = {}; App.live = {}; App.roundKey = null; }
async function enterTable(code, nick) {
  if (App.code && App.code !== code && App.doc) {
    var d0 = App.doc;
    if (d0.phase === 'lobby' && d0.seats.some(function (s) { return s.uid === Net.uid; })) {
      if (Net.isHost && !d0.seats.some(function (s) { return !s.bot && s.uid !== Net.uid; })) Net.clearTable(); else Net.send({ t: 'leave' }).catch(function () {});
    }
  }
  App.code = code; App.doc = null; App.gidSeen = false; resetLocal(); App.botKeys = {}; App.introShown = false; App.seenFirstDoc = false;
  App.screen = 'table'; render();
  var ok = await Net.open(code, function (doc) {
    if (!doc) { Lobby.forget(code); if (App.code === code) { toast(App.closing ? 'Hai chiuso il tavolo ' + code + '.' : 'Il tavolo ' + code + ' è stato chiuso dall’host.'); App.closing = false; leaveTable(true); } return; }
    App.doc = doc; onDoc();
  }, function () { var sig = Net.connected + ':' + Net.hostAlive() + ':' + Net.isHost + ':' + Net.presenceSig(); if (sig !== App.netSig) { App.netSig = sig; render(); } });
  if (ok !== true) {
    App.screen = 'lobby'; App.code = null; lsSet(KEY_TABLE, null); if (ok === 'closed') Lobby.forget(code); render();
    throw ok === 'private' ? 'Il tavolo ' + code + ' è privato: entri solo con l’invito personale di chi l’ha aperto.' : ok === 'closed' ? 'Il tavolo ' + code + ' è stato chiuso. L’ho tolto dai tuoi tavoli recenti.' : 'Non riesco a raggiungere il tavolo ' + code + '. Se la connessione è lenta, riprova tra poco da «I tuoi tavoli recenti».';
  }
  lsSet(KEY_TABLE, code); remember(code);
  if (nick) { var out = await Net.send({ t: 'join', nick: nick }); if (out === 'spect' && myIdx() < 0) toast('La partita è già iniziata: la guardi da spettatore.'); }
  Nav.guard(code);
  Chat.reset();
}
function send(op) { return run(function () { return Net.send(op); }); }
function act(a) { return send({ t: 'act', a: a }); }
// le parole scritte partono senza bloccare lo schermo (si continua a scrivere nelle altre caselle)
function quiet(a) { return Net.send({ t: 'act', a: a }).catch(function (e) { if (typeof e === 'string' && !/disegnando|Tempo/.test(e)) toast(esc(e), 'bad'); }); }

function curTableHTML() {
  if (!App.code || !App.doc) return '<div id="curtable"></div>';
  var d = App.doc, seated = d.seats.some(function (s) { return s.uid === Net.uid; }), host = d.seats.filter(function (s) { return s.uid === d.host; })[0];
  var st = d.phase === 'play' ? 'partita in corso' : d.phase === 'over' ? 'partita finita' : 'in attesa · ' + d.seats.length + ' giocatori';
  return '<div id="curtable" class="notice row"><span style="flex:1;min-width:180px">' + (seated ? 'Sei seduto al tavolo' : 'Stai guardando il tavolo') + ' <b>' + esc(d.code) + '</b>' + (host ? ' di ' + esc(host.nick) : '') + ' · ' + st + '</span><button class="btn small" data-act="totable">Torna al tavolo</button></div>';
}
function paintCur() { var el = document.getElementById('curtable'); if (el) el.outerHTML = curTableHTML(); }
function toTable() { if (!App.code) return; App.screen = 'table'; Nav.guard(App.code); if (App.doc) onDoc(); else render(); window.scrollTo(0, 0); }
function toHome() { if (history.state && history.state.ppTable) history.back(); else { App.screen = 'lobby'; render(); window.scrollTo(0, 0); } }
Nav.setup(function (state) {
  if (App.screen === 'table' && App.code) {
    if (App.sheet) { App.sheet = null; render(); Nav.guard(App.code); return; }
    App.screen = 'lobby'; render(); window.scrollTo(0, 0); return;
  }
  if (state && state.ppTable && state.ppTable === App.code && App.doc) { App.screen = 'table'; onDoc(); }
});
function leaveTable(silent) {
  Chat.reset();
  var d = App.doc;
  if (!silent && d && d.phase === 'lobby' && d.seats.some(function (s) { return s.uid === Net.uid; })) {
    var humans = d.seats.filter(function (s) { return !s.bot && s.uid !== Net.uid; });
    if (Net.isHost && !humans.length) Net.clearTable(); else Net.send({ t: 'leave' }).catch(function () {});
  }
  setTimeout(function () { Net.close(); }, 400);
  App.code = null; App.doc = null; lsSet(KEY_TABLE, null); history.replaceState(null, '', location.pathname);
  App.screen = 'lobby'; App.sheet = null; render();
}
function inviteLink() { return location.origin + location.pathname + '?t=' + App.code; }
function copyText(t, ok) { try { navigator.clipboard.writeText(t).then(function () { toast(ok || 'Copiato'); }, function () { toast(esc(t)); }); } catch (e) { toast(esc(t)); } }
function invite() {
  var url = inviteLink(), text = 'Siediti al mio tavolo di ' + document.title + ': codice ' + App.code;
  if (navigator.share) { navigator.share({ title: document.title, text: text, url: url }).catch(function () {}); return; }
  copyText(url, 'Link d’invito copiato');
}

/* ---------- l'host muove i giocatori automatici e tiene il tempo ---------- */
function botStep(p, wait, tag) {
  var g = G(), key = App.code + ':' + g.round + ':' + g.phase + ':' + (tag || g.seq) + ':' + p;
  if (App.botKeys[p] === key) return; App.botKeys[p] = key;
  setTimeout(function () {
    Net.hostApply(function (cur) {
      if (!cur || !cur.game || cur.phase !== 'play') return false;
      var gg = cur.game; if (!gg.players[p] || !gg.players[p].bot) return false;
      var a = BOT.decide(gg, p); if (!a) return false;
      var err = E.act(gg, p, a, Date.now());
      if (err) { console.warn('automatico', err, a); return false; }
      if (gg.phase === 'over') cur.phase = 'over';
      return true;
    });
  }, wait);
}
function driveBots() {
  var doc = App.doc;
  if (!doc || !Net.isHost || doc.phase !== 'play' || !doc.game) return;
  var g = doc.game;
  // un tentativo ogni 5-9 secondi per ogni automatico che può indovinare (o che deve scegliere/passare al posto di un assente)
  if (g.phase === 'hint' && g.hinter != null && g.players[g.hinter].bot) botStep(g.hinter, 2000, g.turn + ':hint');
  if (g.phase === 'choose' || g.phase === 'draw' || g.phase === 'steal') g.players.forEach(function (P, p) {
    if (!P.bot || !(p === g.drawer || E.canGuess(g, p))) return;
    var slot = Math.floor((Date.now() + p * 1300) / 7000);
    botStep(p, g.phase === 'choose' ? 2500 : 1000 + Math.random() * 3000, g.turn + ':' + slot);
  });
}
// ogni mezzo secondo: l'host fa scadere il tempo e muove gli automatici; tutti aggiornano l'orologio
setInterval(function () {
  var d = App.doc, g = d && d.game;
  if (!g || d.phase !== 'play') return;
  if (Net.isHost && g.phase !== 'over' && (Date.now() >= g.until || (g.phase === 'draw' && g.relay && g.relay.max > 1 && Date.now() >= g.relay.next))) {
    Net.hostApply(function (cur) { var gg = cur && cur.game; if (!gg || !E.tick(gg, Date.now())) return false; if (gg.phase === 'over') cur.phase = 'over'; return true; });
  }
  if (Net.isHost) driveBots();
  if (App.screen === 'table' && window.Game) Game.clock();
}, 500);

/* ---------- stato in arrivo ---------- */
function onDoc() {
  var g = G(), me = myIdx();
  // partita nuova sullo stesso tavolo (rivincita): gli effetti ripartono da zero, compreso il primo
  if (App.gidSeen && App.doc.gid !== App.gid) { App.botKeys = {}; resetLocal(); App.lastFxN = 0; }
  App.gid = App.doc.gid; App.gidSeen = true;
  if (!g && App.lastFxN) { App.lastFxN = 0; App.hide = {}; }
  if (g && g.clock !== App.clock) { App.clock = g.clock; App.off = g.clock - Date.now(); }
  if (App.screen !== 'table') { driveBots(); Turns.watch(App.doc); paintCur(); return; }
  if (g) {
    if (me >= 0 && !App.introShown) { App.introShown = true; if (!lsGet('dg-intro-done')) App.sheet = { kind: 'intro', page: 0 }; }
    var rk = g.turn + ':' + g.pic.t + ':' + (g.chain ? g.chain.k : ''); if (App.roundKey !== rk) { App.roundKey = rk; App.live = {}; App.sent = null; App.fsent = null; }
  }
  render(); if (g) Game.fx(g, me); driveBots(); Turns.watch(App.doc);
  if (g) App.seenFirstDoc = true;
}

/* ---------- render principale ---------- */
function connInfo(txt) { return Net.connected ? txt : '<span class="bad">Riconnessione…</span> ' + txt; }
function hostBanner() {
  var d = App.doc; if (!d || Net.isHost || Net.hostAlive()) return '';
  var h = d.seats.filter(function (s) { return s.uid === d.host; })[0];
  return '<div class="notice red">' + esc(h ? h.nick : 'L’host') + ' non risponde: forse ha chiuso il gioco o ha il telefono in standby. Tra pochi secondi il comando passa da solo a un altro giocatore, oppure prendilo tu adesso. <button class="btn small" data-act="takehost">Prendi il comando</button></div>';
}
function render() {
  var root = $('#app');
  if (App.screen === 'table' && App.doc && App.doc.game && App.doc.phase !== 'lobby') { Lobby.end(); Game.render(); renderSheet(); return; }
  Game.unmount();
  if (App.screen === 'lobby') root.innerHTML = lobbyHTML();
  else if (!App.doc) root.innerHTML = '<div class="wrap lobby"><p class="muted">' + esc(App.status || 'Mi siedo al tavolo…') + '</p></div>';
  else root.innerHTML = roomHTML();
  if (App.screen === 'lobby') Lobby.start(); else Lobby.end();
  renderSheet();
}
function heroArt() {
  return '<div class="hero-art" aria-hidden="true"><div class="hero-board">' + ART.doodle() + '</div><span class="hero-guess g1">Una casa?</span><span class="hero-guess g2">Un castello!</span><span class="hero-pen">' + ART.pencil() + '</span></div>';
}
function lobbyHTML() {
  var inv = App.inviteCode ? '<div class="notice">Sei stato invitato al tavolo <b>' + esc(App.inviteCode) + '</b>. Scrivi il tuo nome e tocca Siediti.</div>' : '';
  return '<div class="wrap lobby"><div class="row" style="justify-content:space-between"><a class="back-link" href="../">← Tutti i giochi</a>' + Sound.buttonHTML() + '</div>' + curTableHTML() +
    '<section class="hero"><div class="hero-txt"><div class="kicker">A squadre, col dito sul telefono</div><h1>Disegna e indovina</h1><p class="tag">A turno uno disegna e i suoi compagni indovinano la parola, mentre gli avversari guardano il disegno in diretta pronti a rubarla. Si gioca anche a distanza, ognuno dal proprio telefono. Da 4 a 12 giocatori.</p></div>' + heroArt() + '</section>' + inv +
    '<div class="grid2"><section class="panel"><h2>Il tuo nome</h2><label class="lead" for="nick">Come ti vedranno gli altri al tavolo</label><input id="nick" class="field" maxlength="18" autocomplete="nickname" placeholder="Es. Ale" value="' + esc(myNick()) + '">' +
    (App.inviteCode ? '' : Lobby.pickHTML() + '<button class="btn block" data-act="create"' + (App.busy ? ' disabled' : '') + '>Apri un tavolo</button>') +
    '<div class="row" style="flex-wrap:nowrap"><input id="joincode" class="field code" maxlength="4" placeholder="CODICE" aria-label="Codice del tavolo" autocapitalize="characters" value="' + esc(App.inviteCode || '') + '"><button class="btn' + (App.inviteCode ? '' : ' ghost') + '" data-act="join" style="flex:none"' + (App.busy ? ' disabled' : '') + '>Siediti</button></div>' +
    (App.inviteCode ? '<button class="btn ghost small" data-act="noinvite">Apri invece un tavolo tuo</button>' : '') + '</section>' +
    '<section class="panel" style="order:-1"><h2>Tavoli aperti</h2>' + Lobby.panelHTML() + '<h3 class="muted" style="font-size:16px;margin:6px 0 0">I tuoi tavoli recenti</h3><div id="tlist" class="tables" style="display:grid;gap:8px">' + Lobby.recentRows() + '</div>' +
    '<div class="row"><button class="btn ghost small" data-act="rules">Regole</button>' + PWA.buttonHTML('btn ghost small') + '</div></section></div>' +
    '<section class="panel"><h2>Come si gioca, in 30 secondi</h2>' + RU.section('goal') + RU.section('steal') + '<button class="btn ghost small" data-act="rules" style="justify-self:start">Tutte le regole</button></section></div>';
}
Lobby.setRecentKey(KEY_RECENT);
var MODE_DESC = {
  teams: 'Uno disegna, i compagni indovinano; se il tempo finisce le altre squadre possono rubare la parola.',
  ffa: 'Niente squadre: chi indovina per primo prende i punti, e li prende anche chi disegna.',
  relay: 'A squadre, ma ogni 10 secondi la penna passa a un compagno, che vede la parola solo quando la riceve.',
  blind: 'Un avversario sceglie la parola e scrive fino a 3 aiuti: chi disegna vede solo quelli e indovina insieme ai compagni.',
  chain: 'Tutti insieme: si disegna, il vicino scrive cosa vede, il successivo disegna la scritta… alla fine si ride rivedendo le catene.',
  fake: 'Tutti sanno la parola tranne uno. A turno ognuno aggiunge un solo tratto allo stesso disegno, poi si vota: chi è l’impostore? Da 3 persone in su.'
};
var RULE_DESC = {
  line: 'Non si alza il dito: il disegno è un unico tratto.', mono: 'Solo nero, niente gomma né annulla.', dark: 'Chi disegna non vede il proprio disegno.',
  hand: 'Si disegna con la mano che non si usa di solito (parola d’onore!).', shrink: 'Metà del tempo per disegnare.', bet: 'Chi disegna punta 1, 2 o 3 punti: se nessuno indovina li perde.',
  mirror: 'Il tratto esce dalla parte opposta del dito, come in uno specchio.', few: 'Il disegno si fa con 6 tratti al massimo (si può annullare).', thick: 'Una sola punta, enorme: addio dettagli.',
  fade: 'Ogni tratto sparisce dopo 7 secondi: chi indovina deve ricordarselo.', torch: 'Chi guarda vede solo un cerchio di luce attorno alla penna.', double: 'Tutti i punti di questi disegni valgono doppio.'
};
function optionsHTML(d, isHost) {
  var o = d.opts || {}, m = modeOf(d), teams = o.teams || 2, r = o.rounds || 2, tm = o.time || 80;
  var rules = o.extra ? E.rulePool(Object.assign({}, o, { mode: m })) : [];
  var desc = E.MODE_NAME[m] + (E.teamed(m) ? ' · ' + teams + ' squadre' : '') + (m === 'chain' ? '' : m === 'fake' ? ' · ' + r * 2 + ' parole' : ' · ' + r + (r > 1 ? ' giri' : ' giro')) + (m === 'fake' ? '' : ' · ' + tm + ' secondi per disegno') + (m === 'fake' || m === 'chain' ? '' : ' · ' + (o.choose || 30) + ' secondi per scegliere la parola') + (o.theme && D.THEMES[o.theme] ? ' · tema ' + D.THEMES[o.theme].n : '') + (o.aid !== false && m !== 'chain' && m !== 'fake' ? ' · lettere in aiuto' : '') + (o.finale !== false && m !== 'chain' && r > 1 ? ' · gran finale' : '');
  if (!isHost) return '<p class="lead">Si gioca: <b>' + desc + '</b>.<br><span class="muted">' + MODE_DESC[m] + '</span></p>' + (rules.length ? '<p class="lead">Regole in più a sorpresa, tra: ' + rules.map(function (k) { return '<b>' + E.RULE_NAME[k] + '</b>'; }).join(', ') + '. Ne esce una a caso, vale per un disegnatore di ogni squadra e poi cambia.</p>' : '<p class="lead muted">Senza regole in più.</p>');
  function sel(id, cur, list) { return '<select id="' + id + '" class="field" style="max-width:240px">' + list.map(function (k) { return '<option value="' + k[0] + '"' + (String(k[0]) === String(cur) ? ' selected' : '') + '>' + k[1] + '</option>'; }).join('') + '</select>'; }
  function opt(id, title, sub, cur, list) { return '<div class="tt-opt row"><label for="' + id + '" style="flex:1;min-width:160px"><b>' + title + '</b><br><span class="muted" style="font-size:14px">' + sub + '</span></label>' + sel(id, cur, list) + '</div>'; }
  var h = opt('opt-mode', 'Modalità', MODE_DESC[m], m, E.MODES.map(function (k) { return [k, E.MODE_NAME[k]]; }));
  if (E.teamed(m)) h += opt('opt-teams', 'Squadre', 'Almeno 2 giocatori per squadra.', teams, [[2, '2 squadre'], [3, '3 squadre'], [4, '4 squadre']]);
  h += opt('opt-theme', 'Tema', 'Da dove arrivano le parole.' + (m === 'fake' ? ' «Tutti»: un tema a caso ogni volta.' : ' Con un tema non ci sono le diaboliche.'), o.theme || '', [['', 'Tutti']].concat(Object.keys(D.THEMES).map(function (k) { return [k, D.THEMES[k].ic + ' ' + D.THEMES[k].n]; })));
  if (m === 'fake') h += opt('opt-rounds', 'Parole', 'A ogni parola cambia l’impostore.', r, [[1, '2 parole'], [2, '4 parole'], [3, '6 parole']]);
  else if (m !== 'chain') h += opt('opt-rounds', 'Giri', 'In un giro ogni persona disegna una volta.', r, [[1, '1 giro'], [2, '2 giri'], [3, '3 giri']]);
  if (m !== 'fake') h += opt('opt-time', 'Tempo', m === 'chain' ? 'Per ogni disegno (per scrivere ci sono 35 secondi).' : 'Per ogni disegno.', tm, [[60, '60 secondi'], [80, '80 secondi'], [100, '100 secondi'], [120, '2 minuti']]);
  if (m !== 'chain' && m !== 'fake') h += opt('opt-choose', 'Tempo per scegliere la parola', m === 'blind' ? 'Più 30 secondi per scrivere gli aiuti.' : 'Se scade, parte la parola facile.', o.choose || 30, [[15, '15 secondi'], [30, '30 secondi'], [60, '60 secondi'], [90, '90 secondi']]);
  if (m !== 'chain' && m !== 'fake') h += opt('opt-aid', 'Lettere in aiuto', 'A metà del tempo compare la prima lettera, verso la fine un’altra.', o.aid === false ? 0 : 1, [[1, 'Sì'], [0, 'No']]);
  if (m !== 'chain' && r > 1) h += opt('opt-finale', 'Gran finale', m === 'fake' ? 'Le ultime due parole valgono doppio.' : 'L’ultimo giro vale doppio: si può sempre rimontare.', o.finale === false ? 0 : 1, [[1, 'Sì'], [0, 'No']]);
  h += opt('opt-extra', 'Regole in più', o.extra ? 'Il gioco estrae una regola tra quelle scelte qui sotto: vale per un disegnatore di ogni squadra' + (m === 'ffa' ? ' (qui: per un disegno)' : m === 'chain' ? ' (qui: per un passaggio)' : '') + ', poi ne esce un’altra.' : 'Si gioca normale, senza regole a sorpresa.', o.extra ? 1 : 0, [[0, 'No'], [1, 'Sì, a sorpresa']]);
  if (o.extra) h += '<div class="rules-pick"><b>Quali regole possono uscire</b><small class="muted">Se non ne scegli nessuna, possono uscire tutte.</small>' + E.RULES.filter(function (k) { return (E.NOT[m] || []).indexOf(k) < 0; }).map(function (k) {
    return '<label class="rpick"><input type="checkbox" data-rule="' + k + '"' + (o[k] ? ' checked' : '') + '><span><b>' + E.RULE_NAME[k] + '</b><small>' + RULE_DESC[k] + '</small></span></label>';
  }).join('') + '</div>';
  return h;
}
function roomHTML() {
  var d = App.doc, isHost = d.host === Net.uid, seated = d.seats.some(function (s) { return s.uid === Net.uid; }), n = d.seats.length, nt = nTeams(d), seats = '';
  function seatHTML(s, i) {
    var mine = s.uid === Net.uid, canTeam = nt && (isHost || mine);
    return '<div class="seat full"><div class="ava" style="--pc:' + PCOL[i % PCOL.length] + '">' + esc(s.nick.charAt(0).toUpperCase()) + '</div><div style="flex:1;min-width:0"><div class="nm">' + Net.dot(s.uid) + esc(s.nick) + Net.offTag(s.uid) + '</div><div class="sub">' + (s.bot ? 'giocatore automatico' : s.uid === d.host ? 'host' : 'giocatore') + (mine ? ' · tu' : '') + '</div></div>' +
      (canTeam ? '<button class="chip tchip" style="--tc:' + TCOL[s.team || 0] + '" data-act="team" data-uid="' + esc(s.uid) + '" aria-label="Cambia squadra">' + IC('hand') + ' Cambia</button>' : '') +
      ((isHost && !mine) || (mine && !isHost) ? '<button class="x" data-act="kick" data-uid="' + esc(s.uid) + '" aria-label="Togli ' + esc(s.nick) + '">×</button>' : '') + '</div>';
  }
  if (nt) {
    for (var t = 0; t < nt; t++) {
      var list = d.seats.map(function (s, i) { return [s, i]; }).filter(function (x) { return (x[0].team || 0) === t; });
      seats += '<div class="tbox" style="--tc:' + TCOL[t] + '"><h3>' + E.TEAMS[t][0] + ' <span class="muted">(' + list.length + ')</span></h3>' + (list.length ? list.map(function (x) { return seatHTML(x[0], x[1]); }).join('') : '<p class="muted">Ancora nessuno: tocca «Cambia» per venire qui.</p>') + '</div>';
    }
    seats = '<div class="tboxes">' + seats + '</div>';
  } else seats = '<div class="seats">' + d.seats.map(seatHTML).join('') + '</div>';
  return '<div class="topbar"><div class="wrap"><span class="brand">Disegna e indovina</span><span class="info">' + connInfo('Tavolo ' + esc(d.code)) + '</span>' + Sound.buttonHTML() + Chat.badgeHTML() + '<button class="iconbtn" data-act="rules">Regole</button><button class="iconbtn" data-act="leave">Esci</button></div></div>' +
    '<div class="wrap lobby">' + hostBanner() +
    '<section class="panel"><span class="lead">Codice del tavolo</span><span class="codebig">' + esc(d.code) + '</span><div class="row"><button class="btn" data-act="invite">Invita amici</button><button class="btn ghost small" data-act="copylink">Copia link</button></div>' +
    '<p class="lead">Chi apre il link si siede dal suo telefono, senza registrarsi, anche da un’altra città. Fino a 12 giocatori: disegnano solo le persone, i giocatori automatici aiutano a indovinare.</p></section>' +
    '<section class="panel"><h2>Al tavolo (' + n + '/' + MAXP + ')</h2>' + seats + (nt && isHost && n > 2 ? '<button class="btn ghost small" data-act="shuffle" style="justify-self:start">Squadre a caso</button>' : '') + Lobby.roomHTML(d, isHost) + optionsHTML(d, isHost) +
    (isHost ? '<div class="row"><button class="btn ghost" data-act="addbot"' + (n >= MAXP ? ' disabled' : '') + '>Aggiungi giocatore automatico</button><button class="btn" data-act="start"' + (n < MINP ? ' disabled' : '') + '>Inizia la partita</button></div>' + (n < MINP ? '<p class="lead">Servono almeno ' + MINP + ' giocatori: aggiungi giocatori automatici.</p>' : '<p class="lead">Dura circa ' + (modeOf(d) === 'fake' ? Math.max(4, Math.round((d.opts.rounds || 2) * 2 * (Math.min(12, d.seats.filter(function (s) { return !s.bot; }).length * 2) * 10 + 50) / 60)) : modeOf(d) === 'chain' ? Math.max(5, Math.round(Math.min(6, d.seats.filter(function (s) { return !s.bot; }).length) * ((d.opts.time || 80) + 40) / 2 / 60 + 3)) : Math.max(5, Math.round((d.opts.rounds || 2) * d.seats.filter(function (s) { return !s.bot; }).length * ((d.opts.time || 80) + 25) / 60))) + ' minuti.</p>')
      : seated ? '<p class="lead">In attesa che l’host inizi la partita.' + (nt ? ' Puoi cambiare squadra con «Cambia».' : '') + '</p>' : '<button class="btn" data-act="jointable" data-code="' + esc(d.code) + '">Siediti</button>') +
    (isHost ? '<button class="btn ghost small" data-act="closetable" style="justify-self:start">Chiudi il tavolo</button>' : '') + '</section>' +
    '<section class="panel"><h2>Prima di cominciare</h2>' + RU.section('goal') + RU.section('steal') + '<button class="btn ghost small" data-act="rules" style="justify-self:start">Tutte le regole</button></section></div>';
}
