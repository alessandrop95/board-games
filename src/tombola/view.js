/* ===== Tombola: schermata di gioco =====
   In alto i giocatori; al centro il numero appena uscito con la smorfia, gli ultimi usciti, i premi e il pulsante per
   estrarre (o la griglia da 1 a 90 per chi tiene il tabellone e per i numeri veri). Sotto, le mie cartelle da segnare.
   I segni restano su questo telefono (localStorage): sono i «fagioli» di ognuno. */
var Marks = (function () {
  var key = null, set = {};
  function load() { var k = CFG.key + '-marks:' + App.code + ':' + (App.gid || ''); if (k === key) return; key = k; set = {}; try { var o = JSON.parse(lsGet(CFG.key + '-marks') || 'null'); if (o && o.k === k) set = o.m; } catch (e) {} }
  function save() { lsSet(CFG.key + '-marks', JSON.stringify({ k: key, m: set })); }
  return { has: function (n) { load(); return !!set[n]; }, put: function (n, v) { load(); if (v) set[n] = 1; else delete set[n]; save(); }, all: function (l) { load(); l.forEach(function (n) { set[n] = 1; }); save(); } };
})();
// la voce che chiama i numeri: si accende e spegne su ogni telefono; di norma parla solo quello di chi estrae
var Voice = (function () {
  var ok = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  function on() { var v = lsGet('to-voice'); if (v != null) return ok && v === '1'; var g = G(), me = myIdx(); return ok && !!g && me >= 0 && E.canDraw(g, me, Net.isHost); }
  function say(t) { if (!on() || document.hidden) return; try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = 'it-IT'; u.rate = .95; var v = speechSynthesis.getVoices().filter(function (x) { return /^it/i.test(x.lang); })[0]; if (v) u.voice = v; speechSynthesis.speak(u); } catch (e) {} }
  return { ok: ok, on: on, say: say, toggle: function () { var v = !on(); lsSet('to-voice', v ? '1' : '0'); if (v) say('Voce accesa'); else try { speechSynthesis.cancel(); } catch (e) {} } };
})();
var pickN = null;
var Game = makeGame({
  back: function () { return ART.back(); }, overDelay: 2200,
  info: function (g) { return g.drawn.length + (g.drawn.length === 1 ? ' numero uscito' : ' numeri usciti'); },
  players: function (g, me) {
    var M = E.money(g), k = E.curKind(g);
    return g.players.map(function (P, i) {
      var miss = P.cards.length && k && !P.cpu ? E.missing(g, i) : null, near = miss === 1 && g.phase === 'play' && E.KINDS[k].need >= 4;
      var won = g.awards.filter(function (a) { return a.who.some(function (w) { return w.p === i; }); }).length;
      return plate(g, i, me, { cls: (near ? 'near' : '') + (won ? ' ok' : ''), sub: near ? '<b class="th">' + (i === me ? 'ti manca 1!' : 'manca 1!') + '</b>' : g.opts.euro && M[i].win ? '<b>+' + E.euro(M[i].win) + '</b>' : g.opts.money && !g.opts.euro ? coins(M[i].now) : P.board ? 'tabellone' : P.cards.length + ' cart.', right: won ? '★' + (won > 1 ? won : '') : '' });
    }).join('');
  },
  mid: function (g, me) {
    var n = g.drawn[g.drawn.length - 1], can = me >= 0 && E.canDraw(g, me, App.doc.host === Net.uid), real = g.opts.mode === 'real', pr = E.prizes(g), cur = E.curKind(g);
    var who = g.opts.mode === 'board' ? pname(g, g.caller) : 'l’host';
    var stage = '<div class="stage"><div class="now">' + (n ? '<span class="nowt' + (pickN ? '' : ' roll') + '">' + ART.big(n) + '</span><b class="smo">' + E.SMORFIA[n] + '</b>' : '<span class="nowt wait">' + IC('basket') + '</span><b class="smo">Si comincia!</b>') + '</div><div class="lato">';
    var big = can && (real || me === g.caller);   // chi estrae ha il tabellone aperto: gli ultimi numeri li vede lì
    var last = g.drawn.length > 1 && !big ? '<div class="last" aria-label="Ultimi numeri usciti">' + g.drawn.slice(-7, -1).reverse().map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div>' : '';
    var prz = '<div class="prz">' + g.kinds.map(function (k) {
      var a = g.awards.filter(function (x) { return x.k === k; })[0], ps = a ? a.who.map(function (w) { return w.p; }).filter(function (x, i, l) { return l.indexOf(x) === i; }) : [];
      return '<div class="pz' + (a ? ' done' : k === cur ? ' cur' : '') + '"><b>' + E.KINDS[k].n + '</b><small>' + (ps.length ? ps.map(function (p) { return esc(g.players[p].nick); }).join(', ') : g.opts.money ? amount(g, pr[k]) : 'in palio') + '</small></div>';
    }).join('') + '</div>';
    var ctl = '';
    if (g.phase === 'over') ctl = '<button class="btn" data-act="showover">Premi e classifica</button>';
    else if (g.closing) ctl = '<p class="hint">Qualcun altro ha fatto <b>' + E.KINDS[cur].n.toLowerCase() + '</b> con questo numero? <b data-clock></b></p>';
    else if (can && real) ctl = '<div class="row ctlr"><button class="btn big" data-act="realok"' + (pickN ? '' : ' disabled') + '>' + (pickN ? 'È uscito il ' + pickN : 'Tocca il numero uscito') + '</button>' + (g.drawn.length ? '<button class="btn ghost small" data-act="undo">' + IC('undo') + ' Annulla il ' + n + '</button>' : '') + '</div>';
    else if (can) ctl = '<button class="btn big drawb" data-act="draw">' + IC('basket') + (n ? ' Estrai' : ' Estrai il primo numero') + '</button>';
    else ctl = '<p class="hint">' + (g.opts.every ? 'Il prossimo numero esce da solo.' : real ? who.charAt(0).toUpperCase() + who.slice(1) + ' segna i numeri che estraete.' : 'I numeri li estrae ' + who + '.') + '</p>';
    if (g.opts.every && g.phase === 'play' && !g.closing) ctl = timeBar() + ctl;
    var board = '<details class="bd"' + (big || App.bdOpen ? ' open' : '') + '><summary>' + IC('board') + ' Tabellone <small>' + g.drawn.length + ' su 90</small></summary>' + boardHTML(g, can && real) + '</details>';
    return stage + ctl + last + '</div></div>' + prz + board;
  },
  meKey: function (g, me) { return [App.gid, g.drawn.length, g.awards.length, g.phase, me, Marks_sig(g, me), E.curKind(g), g.closing].join('|'); },
  me: function (g, me) {
    if (me < 0) return '<div class="card"><p class="muted tc">Stai guardando la partita.</p></div>';
    var P = g.players[me], auto = g.opts.play === 'easy' || P.bot;
    if (!P.cards.length) return '<div class="card"><p class="tc">Chiami i numeri per tutti: buon divertimento!</p></div>';
    if (P.board) return '<div class="card"><p class="tc">Giochi con il <b>tabellone</b>: i suoi numeri si segnano da soli.</p>' + (g.opts.play === 'shout' ? shoutBtn(g, me) : '') + '</div>';
    var lost = auto ? 0 : P.cards.reduce(function (a, c) { return a + c.reduce(function (b, r) { return b + r.filter(function (n) { return n && g.drawn.indexOf(n) >= 0 && !Marks.has(n); }).length; }, 0); }, 0);
    return '<div class="cards">' + P.cards.map(function (c, ci) { return cardHTML(g, me, c, ci, auto); }).join('') + '</div>' + (g.opts.play === 'shout' ? shoutBtn(g, me) : '') +
      (lost && g.phase === 'play' ? '<button class="btn ghost small lost" data-act="catchup">Segna quelli persi (' + lost + ')</button>' : '');
  },
  prompt: function (g, me) {
    var k = E.curKind(g), v = Voice.ok ? '<button class="iconbtn" data-act="voice" aria-label="' + (Voice.on() ? 'Spegni la voce' : 'Accendi la voce') + '">' + IC(Voice.on() ? 'voice' : 'mute') + '</button>' : '';
    if (g.phase === 'over') return { h: '<b>Tombola!</b> ' + g.winners.map(function (i) { return pname(g, i); }).join(' e ') + '.', btn: '<button class="btn small" data-act="showover">Classifica</button>', help: 'prizes' };
    var m = me >= 0 && g.players[me].cards.length ? E.missing(g, me) : null, nm = E.KINDS[k].n.toLowerCase();
    return { h: 'Si gioca per: <b>' + nm + '</b>.' + (m === 0 && g.opts.play === 'shout' ? ' <b>Guarda bene le tue cartelle…</b>' : m && m <= 3 ? ' Ti ' + (m === 1 ? 'manca <b>1 numero</b>' : 'mancano ' + m + ' numeri') + '.' : ''), btn: v, help: g.opts.play === 'shout' ? 'mark' : 'prizes' };
  },
  fx: function (g, me, e, S) {
    if (e.k === 'num') S.enqueue(function () { Sound.play('num'); if (navigator.vibrate && me >= 0 && g.players[me].cards.some(function (c) { return c.some(function (r) { return r.indexOf(e.v) >= 0; }); })) try { navigator.vibrate(30); } catch (x) {} setTimeout(function () { Voice.say(e.v + '. ' + E.SMORFIA[e.v]); }, 420); return S.sleep(250); });
    else if (e.k === 'prize') S.enqueue(function () {
      var mine = e.p.indexOf(me) >= 0, nm = E.KINDS[e.kind].n; Sound.play(mine ? 'mine' : 'prize');
      S.banner(nm + '!', mine ? 'È tuo!' : e.p.map(function (p) { return esc(G().players[p].nick); }).join(' e ')); setTimeout(function () { Voice.say(nm + ' di ' + e.p.map(function (p) { return G().players[p].nick; }).join(' e ')); }, 2400); return S.sleep(900);
    });
    else if (e.k === 'false') S.enqueue(function () { Sound.play('no'); toast(pname(g, e.p) + ' ha chiamato ' + E.KINDS[e.kind].n.toLowerCase() + ', ma non c’è!'); });
    else if (e.k === 'undo') toast('Annullato il ' + e.v + '.');
  }
});
function Marks_sig(g, me) { if (me < 0) return ''; return g.players[me].cards.map(function (c) { return c.map(function (r) { return r.map(function (n) { return n && Marks.has(n) ? 1 : 0; }).join(''); }).join(''); }).join(''); }
function shoutBtn(g, me) {
  if (g.phase !== 'play') return ''; var k = E.curKind(g), A = E.open(g), did = A && A.who.some(function (w) { return w.p === me; });
  return '<button class="btn big block shout" data-act="shout"' + (did ? ' disabled' : '') + '>' + (did ? 'Chiamato!' : E.KINDS[k].n + '!') + '</button>';
}
function cardHTML(g, me, c, ci, auto) {
  var wins = g.awards.filter(function (a) { return a.who.some(function (w) { return w.p === me && w.c === ci; }); }), full = 0;
  var rows = c.map(function (r, ri) {
    var won = wins.some(function (a) { return a.who.some(function (w) { return w.p === me && w.c === ci && w.r === ri; }); });
    return '<div class="cr' + (won ? ' won' : '') + '">' + r.map(function (n) {
      if (!n) return '<i></i>';
      var on = auto ? g.drawn.indexOf(n) >= 0 : Marks.has(n); if (on) full++;
      return '<button class="cn' + (on ? ' on' : '') + '" data-act="mark" data-n="' + n + '" aria-pressed="' + on + '"' + (auto ? ' tabindex="-1"' : '') + '>' + n + '</button>';
    }).join('') + '</div>';
  }).join('');
  return '<div class="cart' + (full === 15 ? ' full' : '') + '" role="group" aria-label="Cartella ' + (ci + 1) + '">' + rows + (wins.length ? '<div class="cw">' + wins.map(function (a) { return E.KINDS[a.k].n; }).join(' · ') + '</div>' : '') + '</div>';
}
function boardHTML(g, pickable) {
  var last = g.drawn[g.drawn.length - 1], o = '';
  for (var n = 1; n <= 90; n++) { var out = g.drawn.indexOf(n) >= 0; o += pickable ? '<button class="bn' + (out ? ' out' : '') + (n === last ? ' last1' : '') + (n === pickN ? ' sel' : '') + '" data-act="realpick" data-n="' + n + '"' + (out ? ' disabled' : '') + '>' + n + '</button>' : '<span class="bn' + (out ? ' out' : '') + (n === last ? ' last1' : '') + '">' + n + '</span>'; }
  return '<div class="bgrid">' + o + '</div>';
}
document.addEventListener('toggle', function (e) { if (e.target.classList && e.target.classList.contains('bd')) App.bdOpen = e.target.open; }, true);
CFG.click = function (a, el) {
  if (a === 'cards') { send({ t: 'cards', uid: el.getAttribute('data-uid'), n: +el.getAttribute('data-n') }); return; }
  if (a === 'caller') { send({ t: 'caller', uid: el.getAttribute('data-uid') }); return; }
  var g = G(), me = myIdx(); if (!g) return;
  if (a === 'voice') { Voice.toggle(); Game.render(); return; }
  if (me < 0) return;
  if (a === 'draw') { if (el._t && Date.now() - el._t < 700) return; el._t = Date.now(); quiet({ a: 'draw' }); return; }
  if (a === 'realpick') { var n = +el.getAttribute('data-n'); pickN = pickN === n ? null : n; Sound.play('mark'); Game.render(); return; }
  if (a === 'realok') { if (!pickN) return; var x = pickN; pickN = null; quiet({ a: 'draw', n: x }); return; }
  if (a === 'undo') { quiet({ a: 'undo' }); return; }
  if (a === 'shout') { quiet({ a: 'shout' }); return; }
  if (a === 'catchup') { Marks.all(g.drawn); Sound.play('mark'); Game.render(); return; }
  if (a === 'mark') {
    var m = +el.getAttribute('data-n'); if (g.opts.play === 'easy' || g.players[me].bot) return;
    if (g.drawn.indexOf(m) < 0) { el.classList.remove('shk'); void el.offsetWidth; el.classList.add('shk'); Sound.play('no'); return; }
    Marks.put(m, !Marks.has(m)); Sound.play('mark'); Game.render();
  }
};
