/* ===== Tombola: impostazioni del tavolo ===== */
var E = TOEngine, BOT = TOBot, ART = TOArt, RU = TORules, IC = ART.icon;
function coins(n) { return n === 1 ? '1 moneta' : n + ' monete'; }
function coinTag(n) { return '<span class="coin">' + IC('coin') + '<b>' + n + '</b></span>'; }
function amount(g, n) { return g.opts.euro ? E.euro(n) : coins(n); }
function isEuro(o) { return o.money !== false && o.cur === 'euro'; }
function priceOf(o) { return E.euroPrice(o.price) || E.EURO.def; }
// «1,50», «1.5», «2 €» → centesimi (null se non è un prezzo valido)
function readPrice(t) { t = String(t).replace(/[€\s]/g, '').replace(',', '.'); return /^\d*\.?\d+$|^\d+\.$/.test(t) ? E.euroPrice(Math.round(parseFloat(t) * 100)) : null; }
function cardsOf(d, s) { var o = d.opts || {}; return modeOf(d) === 'board' && callerOf(d) === s.uid ? (o.boardPlays === false ? 0 : 6) : s.cards || 2; }
// quanto si raccoglie e come si divide, già in sala d'attesa
function euroPlan(d) {
  var o = d.opts || {}, p = priceOf(o), n = d.seats.reduce(function (a, s) { return a + (s.bot ? 0 : cardsOf(d, s)); }, 0), g = { opts: { euro: p, tombolino: !!o.tombolino }, pot: n * p, phase: 'play', awards: [], kinds: ['ambo', 'terno', 'quaterna', 'cinquina', 'tombola'].concat(o.tombolino ? ['tombolino'] : []) }, pr = E.prizes(g);
  return '<div class="eur"><p><b>' + n + (n === 1 ? ' cartella' : ' cartelle') + ' × ' + E.euro(p) + ' = ' + E.euro(g.pot) + '</b> da dividere tra i premi</p><div class="prz">' + g.kinds.map(function (k) { return '<div class="pz"><b>' + E.KINDS[k].n + '</b><small>' + E.euro(pr[k]) + '</small></div>'; }).join('') + '</div>' +
    '<p class="muted">L’app fa solo i conti: i soldi li raccogliete e li pagate voi.' + (d.seats.some(function (s) { return s.bot; }) ? ' I giocatori automatici non pagano e non vincono premi.' : '') + '</p></div>';
}
function modeOf(d) { return (d.opts || {}).mode || 'auto'; }
function callerOf(d) { var o = d.opts || {}, c = d.seats.filter(function (s) { return s.uid === o.caller; })[0]; return c ? c.uid : d.host; }
var CFG = {
  key: 'to', name: 'Tombola', min: 2, max: 20, rule2: 'prizes', confetti: ['#e23b3b', '#ffcf5a', '#3fae74', '#fff6e0', '#7fd0ff'],
  botNames: ['Nonna Pina', 'Zio Ciro', 'Zia Assunta', 'Peppino', 'Carmela', 'Cugino Gigi', 'Donna Rosa', 'Tonino', 'Mimì', 'Gennaro', 'Titina', 'Nonno Vito', 'Concetta', 'Sasà', 'Filumena', 'Ciccio', 'Nunzia', 'Tore', 'Lina'],
  kicker: 'Il classico delle feste', tag: 'Cartelle sul telefono, smorfia, ambo, terno e tombola. I numeri li estrae il computer, chi di voi tiene il tabellone, oppure il vostro panariello vero. Da 2 a 20 giocatori.',
  hero: function () { return ART.hero(); },
  defaults: function (o) { if (o.mode == null) o.mode = 'auto'; if (o.play == null) o.play = 'hand'; if (o.every == null) o.every = 0; if (o.money == null) o.money = true; if (o.cur == null) o.cur = 'coin'; if (o.price == null) o.price = E.EURO.def; if (o.tombolino == null) o.tombolino = false; if (o.boardPlays == null) o.boardPlays = true; },
  setOpt: function (o, op) {
    if (E.MODES.indexOf(op.mode) >= 0) o.mode = op.mode; if (E.PLAYS.indexOf(op.play) >= 0) o.play = op.play;
    if (op.every != null && E.OPT.every.indexOf(+op.every) >= 0) o.every = +op.every;
    if (op.money === 'euro') { o.money = true; o.cur = 'euro'; op = Object.assign({}, op, { money: null }); }
    else if (op.money != null) o.cur = 'coin';
    if (op.price != null) { var pc = readPrice(op.price); if (pc) o.price = pc; }
    ['money', 'tombolino', 'boardPlays'].forEach(function (k) { if (op[k] != null) o[k] = String(op[k]) === '1' || op[k] === true; });
  },
  op: function (doc, from, op, isHost) {
    if (doc.phase !== 'lobby') return null;
    if (op.t === 'cards') {
      var s = doc.seats.filter(function (x) { return x.uid === (op.uid || from); })[0]; if (!s) return { changed: false };
      if (s.uid !== from && !(isHost && s.bot)) return { err: 'Ognuno sceglie le sue cartelle.' };
      s.cards = Math.max(1, Math.min(E.MAXC, Math.round(+op.n) || 2)); return {};
    }
    if (op.t === 'caller') { if (!isHost) return { err: 'Lo sceglie l’host.' }; if (!doc.seats.some(function (x) { return x.uid === op.uid; })) return { changed: false }; doc.opts.caller = op.uid; return {}; }
    return null;
  },
  startOpts: function (doc) { return { caller: callerOf(doc), purse: doc.purse || {} }; },
  onOver: function (doc) { if (!doc.game.opts.money || doc.game.opts.euro) return; doc.purse = doc.purse || {}; doc.game.players.forEach(function (P, i) { doc.purse[P.uid] = doc.game.final.money[i].now; }); },
  seatInfo: function (d, s) {
    var o = d.opts || {}, b = modeOf(d) === 'board' && callerOf(d) === s.uid, k = cardsOf(d, s);
    return '<br>' + (b ? '<b class="good">tiene il tabellone</b>' : k + (k === 1 ? ' cartella' : ' cartelle')) + (isEuro(o) ? ' · ' + (s.bot ? 'gioca gratis' : 'paga ' + E.euro(k * priceOf(o))) : o.money !== false ? ' · ' + coins(d.purse && d.purse[s.uid] != null ? d.purse[s.uid] : E.START) : '');
  },
  seatBtn: function (d, s, i, isHost, mine) {
    var b = modeOf(d) === 'board' && callerOf(d) === s.uid, k = s.cards || 2, u = esc(s.uid);
    if (b) return '';
    return (modeOf(d) === 'board' && isHost ? '<button class="chip" data-act="caller" data-uid="' + u + '" aria-label="Dai il tabellone a ' + esc(s.nick) + '">' + IC('board') + '</button>' : '') +
      (mine || (isHost && s.bot) ? '<span class="stp"><button class="chip" data-act="cards" data-uid="' + u + '" data-n="' + (k - 1) + '"' + (k < 2 ? ' disabled' : '') + ' aria-label="Una cartella in meno">−</button><b>' + k + '</b><button class="chip" data-act="cards" data-uid="' + u + '" data-n="' + (k + 1) + '"' + (k >= E.MAXC ? ' disabled' : '') + ' aria-label="Una cartella in più">+</button></span>' : '');
  },
  options: function (d, isHost) {
    var o = d.opts || {}, M = { auto: 'li estrae il computer', board: 'uno di voi tiene il tabellone', real: 'li estraete davvero' }, P = { easy: 'l’app segna da sola', hand: 'ognuno segna i suoi', shout: 'ognuno segna i suoi e chiama i premi' };
    if (!isHost) return '<p class="lead">Numeri: <b>' + M[o.mode || 'auto'] + '</b>. Cartelle: <b>' + P[o.play || 'hand'] + '</b>.' + (isEuro(o) ? ' Ogni cartella costa <b>' + E.euro(priceOf(o)) + '</b>.' : o.money !== false ? ' Si gioca con le <b>monete finte</b>.' : '') + (o.tombolino ? ' C’è anche il <b>tombolino</b>.' : '') + '</p>' + (isEuro(o) ? euroPlan(d) : '');
    return selOpt('opt-mode', 'Chi estrae i numeri', { auto: 'Premi «Estrai» e il numero esce per tutti.', board: 'Scegli chi lo tiene con il pulsante del tabellone accanto al suo nome.', real: 'Usate il vostro panariello: tu tocchi i numeri usciti.' }[o.mode || 'auto'], o.mode || 'auto', [['auto', 'Il computer'], ['board', 'Tabellone a uno di voi'], ['real', 'Numeri veri']]) +
      (o.mode === 'board' ? selOpt('opt-boardPlays', 'Il tabellone', 'Può giocare anche lui, come 6 cartelle.', o.boardPlays === false ? 0 : 1, [[1, 'Gioca'], [0, 'Chiama e basta']]) : '') +
      (o.mode !== 'real' ? selOpt('opt-every', 'Quando esce un numero', 'Anche da solo, senza premere ogni volta.', o.every || 0, [[0, 'Quando premi'], [6, 'Ogni 6 s'], [10, 'Ogni 10 s'], [15, 'Ogni 15 s']]) : '') +
      selOpt('opt-play', 'Come si segna', { easy: 'Ideale per chi ha poca dimestichezza col telefono.', hand: 'Si toccano i numeri, ma i premi li vede l’app.', shout: 'Se non chiami il premio, non lo prendi.' }[o.play || 'hand'], o.play || 'hand', [['easy', 'Fa tutto l’app'], ['hand', 'Segno io'], ['shout', 'Come a casa']]) +
      selOpt('opt-money', 'Premi', isEuro(o) ? 'I soldi raccolti con le cartelle si dividono tra i premi.' : 'Con le monete finte ogni cartella ne costa ' + E.PRICE + '.', o.money === false ? 0 : isEuro(o) ? 'euro' : 1, [[1, 'Monete finte'], ['euro', 'Euro'], [0, 'Solo chi ha vinto']]) +
      (isEuro(o) ? '<div class="tt-opt row"><label for="opt-price" style="flex:1;min-width:160px"><b>Prezzo di una cartella</b><br><span class="muted" style="font-size:14px">In euro, da 0,05 a 50.</span></label><span class="eurf"><input id="opt-price" class="field" type="text" inputmode="decimal" autocomplete="off" maxlength="7" value="' + E.euro(priceOf(o)).replace(' €', '') + '"><b>€</b></span></div>' : '') +
      selOpt('opt-tombolino', 'Tombolino', 'Un premio anche alla seconda cartella piena.', o.tombolino ? 1 : 0, [[0, 'No'], [1, 'Sì']]) + (isEuro(o) ? euroPlan(d) : '');
  },
  duration: function (d) { var e = (d.opts || {}).every; return 'Dura circa ' + (e ? Math.max(6, Math.round(76 * e / 60)) : 15) + ' minuti.'; },
  drive: function (g) { if (g.opts.play === 'shout') g.players.forEach(function (P, p) { if (P.bot && BOT.decide(g, p)) botStep(p, 1800 + Math.random() * 2500, 'n' + g.drawn.length); }); },
  playerSub: function (g, i) { var P = g.players[i]; return (P.board ? 'tabellone' : P.cards.length + (P.cards.length === 1 ? ' cartella' : ' cartelle')) + (g.opts.euro ? ' · ' + (P.cpu ? 'gioca gratis' : 'pagato ' + E.euro(P.cost)) : g.opts.money ? ' · ' + coins(E.money(g)[i].now) : ''); },
  overHead: function (g, me) {
    var W = g.winners, iw = W.indexOf(me) >= 0, t = g.awards.some(function (a) { return a.k === 'tombola'; });
    return '<h2>' + (iw ? 'Tombola! Hai vinto!' : t ? 'Tombola di ' + W.map(function (p) { return esc(g.players[p].nick); }).join(' e ') + '!' : 'Partita finita') + '</h2><p class="lead">Sono usciti ' + g.drawn.length + ' numeri.</p>';
  },
  overTable: function (g) { return prizeTable(g) + (g.opts.euro ? euroTable(g) : g.opts.money ? '<table class="tab"><tr><th>Monete finte</th><th class="num">Vinte</th><th>Adesso</th></tr>' + g.final.order.map(function (p) { var m = g.final.money[p]; return '<tr><td>' + pname(g, p) + '</td><td class="num">' + (m.win ? '+' + m.win : '0') + '</td><td>' + coinTag(m.now) + '</td></tr>'; }).join('') + '</table>' : ''); },
  menu: null,
  intro: [['Benvenuti alla Tombola', 'goal'], ['Chi estrae i numeri', 'draw'], ['Come si segna', 'mark'], ['I premi', 'prizes']]
};
function euroTable(g) {
  return '<table class="tab eurt"><tr><th>In euro</th><th class="num">Pagato</th><th class="num">Vinto</th><th class="num">Saldo</th></tr>' + g.final.order.filter(function (p) { return !g.players[p].cpu; }).map(function (p) {
    var m = g.final.money[p]; return '<tr><td>' + pname(g, p) + '</td><td class="num">' + E.euro(m.cost) + '</td><td class="num"><b>' + E.euro(m.win) + '</b></td><td class="num">' + (m.now > 0 ? '+' : '') + E.euro(m.now) + '</td></tr>';
  }).join('') + '</table><p class="muted">Raccolti ' + E.euro(g.pot) + '. L’app fa solo i conti: i soldi li pagate voi.</p>';
}
// il prezzo scritto a mano: si controlla prima di mandarlo al tavolo
document.addEventListener('change', function (ev) {
  if (ev.target.id !== 'opt-price') return;
  var c = readPrice(ev.target.value);
  if (c) ev.target.value = E.euro(c).replace(' €', '');
  else { ev.stopPropagation(); ev.target.value = E.euro(priceOf(App.doc.opts)).replace(' €', ''); toast('Scrivi un prezzo da 0,05 a 50 euro.'); }
}, true);
function prizeTable(g) {
  var pr = E.prizes(g);
  return '<table class="tab"><tr><th>Premio</th><th>Chi l’ha vinto</th><th>' + (g.opts.euro ? 'Euro' : g.opts.money ? 'Monete' : '') + '</th></tr>' + g.kinds.map(function (k) {
    var a = g.awards.filter(function (x) { return x.k === k; })[0], ps = a ? a.who.map(function (w) { return w.p; }).filter(function (x, i, l) { return l.indexOf(x) === i; }) : [];
    return '<tr><td><b>' + E.KINDS[k].n + '</b></td><td>' + (ps.length ? ps.map(function (p) { return pname(g, p); }).join(', ') : '–') + '</td><td>' + (g.opts.euro ? E.euro(pr[k]) : g.opts.money ? pr[k] : '') + '</td></tr>';
  }).join('') + '</table>';
}
Coach.setup({ bots: 4, startText: 'Vuoi vedere come funziona? Prova una partita con i giocatori automatici.',
  myTurn: function (g, me) { return g.phase === 'play' && (E.canDraw(g, me, App.doc && App.doc.host === g.players[me].uid) && !g.opts.every); },
  tip: function (g, me) {
    if (!g.drawn.length) return 'Tocca <b>Estrai</b> per far uscire il primo numero.';
    if (g.opts.play === 'easy') return 'I numeri si segnano da soli: tu estrai e guarda le tue cartelle.';
    return 'Se il numero uscito è sulle tue cartelle, <b>toccalo per segnarlo</b>. Poi estrai il prossimo.';
  } });
Score.setup({ game: 'tombola', result: function (g) { if (!g.final) return null; return g.players.map(function (P, i) { return { won: g.winners.indexOf(i) >= 0, place: g.final.place[i], score: g.opts.money && !g.opts.euro ? g.final.money[i].win : g.final.money[i].pts }; }); } });
Turns.setup({ decider: function () { return null; }, onTimeout: function () { return false; } });
Net.setLobbyInfo(function (d) { return { max: 20, note: { auto: '', board: 'con il tabellone', real: 'con i numeri veri' }[modeOf(d)] }; });
