/* ===== Sussurri: schermata di gioco ===== */
function form(id, ph, btn, max) { return '<form class="guess" data-form="' + id + '"><input id="' + id + '" class="field" maxlength="' + max + '" placeholder="' + ph + '" aria-label="' + ph + '" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send"><button class="btn" type="submit">' + btn + '</button></form>'; }
function lets(a, live) { return '<span class="lets' + (live ? ' live' : '') + '">' + E.shown(a).split('').map(function (c) { return '<i>' + c + '</i>'; }).join('') + (a.full ? '' : '<i class="dots3">…</i>') + '</span>'; }
function askRow(g, a, i, me, t) {
  var mine = me >= 0 && g.players[me].team === a.t, all = mine || g.phase === 'reveal' || g.phase === 'over' || g.nt === 1, canPeek = me >= 0 && !mine && g.phase === 'ask' && g.t === g.players[me].team && g.ghost[g.t] !== me && !g.peek[g.t];
  return '<li class="ask" style="--tc:' + tcol(a.t) + '">' + (a.w ? lets(a, false) : '') + '<small>' + (all ? esc(SUData.Q[a.q].t) : a.cat ? 'Parlava di: <b>' + SUData.CAT[SUData.Q[a.q].c][1].toLowerCase() + '</b>' : 'domanda segreta') + '</small>' + (canPeek ? '<button class="chip pk" data-act="peek" data-i="' + i + '">' + IC('eye') + ' Spiraglio</button>' : '') + '</li>';
}
var Game = makeGame({
  back: function () { return ART.back(); }, overDelay: 1500,
  info: function (g) { return 'oggetto ' + g.round + (g.nt === 1 ? ' di ' + E.WORDS : ''); },
  players: function (g, me) {
    var P0 = E.pending(g);
    return g.players.map(function (P, i) { var gh = g.ghost[P.team] === i; return plate(g, i, me, { cls: P0.indexOf(i) >= 0 ? 'now' : '', col: g.nt > 1 ? tcol(P.team) : null, av: gh ? IC('ghost') : null, sub: gh ? 'fantasma' : g.nt > 1 ? 'medium' : 'medium', right: P.hits || '' }); }).join('');
  },
  mid: function (g, me) {
    var t = me >= 0 ? g.players[me].team : -1, gh = t >= 0 && g.ghost[t] === me, open = g.phase === 'reveal' || g.phase === 'over', top = '';
    if (g.nt > 1) top = '<div class="cscore">' + [0, 1].map(function (x) { return '<span class="tms' + (!open && g.t === x ? ' on' : '') + '" style="--tc:' + tcol(x) + '">' + tname(x) + ' <b>' + g.pts[x] + '</b><small>/' + g.opts.goal + '</small></span>'; }).join('') + '</div>';
    else top = '<div class="cscore"><span class="tms" style="--tc:#ffc861">Scoperti <b>' + g.pts[0] + '</b><small>/' + E.WORDS + '</small></span><span class="tms br" style="--tc:#efe8ff">' + IC('ghost') + 'Fiato <b>' + g.breath + '</b><span class="brb"><i style="transform:scaleX(' + (g.breath / g.opts.breath).toFixed(2) + ')"></i></span></span></div>';
    var obj = gh || open ? '<div class="obj' + (open ? ' open' : '') + '"><small>' + (open ? (g.res == null ? 'nessuno l’ha scoperto: era' : 'l’oggetto era') : 'l’oggetto segreto è') + '</small><b>' + esc(g.obj) + '</b></div>' : '';
    var c = E.cur(g), live = (g.phase === 'spell' || (g.phase === 'guess' && c && c.t === g.t && c.w)) ? '<div class="board"><span class="gho">' + ART.ghost() + '</span>' + lets(c, g.phase === 'spell') + '<small>' + (t === c.t || g.nt === 1 ? esc(SUData.Q[c.q].t) : 'risposta a una domanda segreta') + '</small></div>'
      : g.phase === 'answer' ? '<div class="board"><span class="gho">' + ART.ghost() + '</span><b class="think">' + (g.ghost[g.t] === me ? 'Tocca a te rispondere' : pname(g, g.ghost[g.t]) + ' ci pensa…') + '</b><small>' + (t === c.t || g.nt === 1 ? esc(SUData.Q[c.q].t) : 'domanda segreta') + '</small></div>' : '';
    var list = '', past = g.asks.map(function (a, i) { return { a: a, i: i }; }).filter(function (x) { return x.a.w && !(live && x.a === c); });
    if (past.length) list = '<div class="asks' + (g.nt > 1 ? ' two' : '') + '">' + (g.nt > 1 ? [0, 1] : [0]).map(function (x) { return '<ul style="--tc:' + tcol(x) + '">' + past.filter(function (y) { return y.a.t === x; }).map(function (y) { return askRow(g, y.a, y.i, me, t); }).join('') + '</ul>'; }).join('') + '</div>';
    var tr = g.tries.length ? '<div class="tries"><small>Tentativi sbagliati</small>' + g.tries.map(function (r) { var L = r.w; return '<span style="--tc:' + tcol(r.t) + '"><b>' + esc(L.slice(0, r.n)) + '</b>' + esc(L.slice(r.n)) + '</span>'; }).join('') + '</div>' : '';
    return top + obj + (g.until && g.span && !open ? timeBar() : '') + live + tr + list;
  },
  meKey: function (g, me) { return [App.gid, g.phase, g.turnN, me, me >= 0 ? g.hands[g.players[me].team].join() + g.swap.join() : '', g.phase === 'spell' && E.cur(g).s > 0].join('|'); },
  me: function (g, me) {
    if (me < 0) return '<div class="card"><p class="muted tc">Stai guardando la partita.</p></div>';
    var t = g.players[me].team, gh = g.ghost[t] === me, my = t === g.t, isHost = App.doc.host === Net.uid, skip = isHost && !g.until && E.pending(g).indexOf(me) < 0 && (g.phase === 'ask' || g.phase === 'answer' || g.phase === 'guess') ? '<button class="btn ghost small" data-act="nextround" style="justify-self:center">Vai avanti senza aspettare</button>' : '';
    if (g.phase === 'ask') {
      if (gh) return '<div class="card"><p class="tc">Sei il <b>fantasma</b>: aspetta la domanda e pensa a parole che si capiscono in fretta.</p>' + skip + '</div>';
      var hand = g.hands[t].map(function (q, i) { return '<button class="qst" data-act="ask" data-q="' + q + '"' + (my ? '' : ' disabled') + ' style="--i:' + i + '"><small>' + SUData.CAT[SUData.Q[q].c][1] + '</small>' + esc(SUData.Q[q].t) + '</button>'; }).join('');
      return '<div class="hand">' + hand + '</div>' + (my ? (g.swap[t] ? '' : '<button class="btn ghost small" data-act="swap" style="justify-self:center;margin-top:8px">Cambia tutte le domande (una volta)</button>') : '') + skip;
    }
    if (g.phase === 'answer') return my && gh ? '<div class="card myturn"><label for="ans"><b>' + esc(SUData.Q[E.cur(g).q].t) + '</b></label>' + form('ans', 'Una parola, da 3 a 14 lettere', 'Rispondi', 14) + '</div>' : skip ? '<div class="card">' + skip + '</div>' : '';
    if (g.phase === 'spell') return my && !gh ? '<button class="btn big block stopb" data-act="enough"' + (E.cur(g).s ? '' : ' disabled') + '>Basta!</button>' : '';
    if (g.phase === 'guess') return my && !gh ? '<div class="card myturn"><label for="gs"><b>Che oggetto è?</b></label>' + form('gs', 'Scrivi l’oggetto', 'Provo', 24) + '<button class="btn ghost" data-act="pass">' + (g.nt === 1 && g.breath <= 0 ? 'Ci arrendiamo' : 'Non ancora: passiamo') + '</button></div>' : skip ? '<div class="card">' + skip + '</div>' : '';
    if (g.phase === 'reveal') return '<button class="btn block" data-act="okrev">' + 'Avanti <span data-clock></span></button>';
    return '';
  },
  prompt: function (g, me) {
    var t = me >= 0 ? g.players[me].team : -1, gh = t >= 0 && g.ghost[t] === me, my = t === g.t, who = g.nt > 1 ? 'La ' + tname(g.t) : 'La squadra';
    if (g.phase === 'over') return { h: '<b>Partita finita.</b>', btn: '<button class="btn small" data-act="showover">Risultati</button>', help: 'goal' };
    if (g.phase === 'ask') return { h: my && !gh ? '<b>Scegliete una domanda</b> per ' + pname(g, g.ghost[t]) + '.' : who + ' sceglie una domanda.', help: 'turn' };
    if (g.phase === 'answer') return { h: my && gh ? '<b>Rispondi</b> con una parola sola.' : 'Il fantasma ' + pname(g, g.ghost[g.t]) + ' prepara la risposta.', help: 'turn' };
    if (g.phase === 'spell') return { h: my && !gh ? '<b>Fermalo</b> appena hai capito!' : my ? 'Le tue lettere stanno apparendo.' : 'Leggi bene: che cosa staranno chiedendo?', help: 'turn' };
    if (g.phase === 'guess') return { h: my && !gh ? '<b>Volete dire l’oggetto?</b>' : who + ' decide se dire l’oggetto.', help: 'guess' };
    return { h: g.res == null ? 'Nessuno l’ha scoperto.' : g.nt > 1 ? 'Punto alla <b>' + tname(g.res) + '</b>!' : '<b>Scoperto!</b>', help: 'guess' };
  },
  ticks: function (g, me) { return g.phase !== 'spell' && E.pending(g).indexOf(me) >= 0; },
  fx: function (g, me, e, S) {
    var t = me >= 0 ? g.players[me].team : -1, gh = t >= 0 && g.ghost[t] === me;
    if (e.k === 'word') S.enqueue(function () { Sound.play('word'); S.banner(gh ? 'Sei il fantasma' : 'Oggetto ' + G().round, gh ? 'Solo tu sai che cos’è' : 'Chiedete al vostro fantasma'); return S.sleep(600); });
    else if (e.k === 'ph') S.enqueue(function () { if (E.pending(G()).indexOf(me) >= 0 && G().phase === e.v) Sound.play(e.v === 'guess' ? 'stop' : 'turn'); });
    else if (e.k === 'spell') S.enqueue(function () { Sound.play('ask'); });
    else if (e.k === 'let') Sound.play('letter');
    else if (e.k === 'wrong') S.enqueue(function () { Sound.play('wrong'); S.banner('«' + esc(e.w) + '»', e.v ? (e.v === 1 ? 'Giusta solo la prima lettera' : 'Giuste le prime ' + e.v + ' lettere') : 'Nemmeno la prima lettera', 'bad'); return S.sleep(700); });
    else if (e.k === 'peek') S.enqueue(function () { Sound.play('ask'); if (t >= 0 && e.t !== t) toast('Gli altri hanno aperto uno spiraglio su una vostra domanda.'); });
    else if (e.k === 'rev') S.enqueue(function () { Sound.play(e.t == null ? 'wrong' : 'found'); S.banner(esc(e.w), e.t == null ? 'Nessuno l’ha scoperto' : g.nt > 1 ? 'Scoperto dalla ' + tname(e.t) : 'Scoperto!', e.t == null ? 'bad' : 'good'); return S.sleep(600); });
  }
});
CFG.click = function (a, el) {
  if (a === 'lead') { send({ t: 'lead', uid: el.getAttribute('data-uid') }); return; }
  var g = G(), me = myIdx(); if (!g || me < 0) return;
  if (a === 'ask') quiet({ a: 'ask', q: +el.getAttribute('data-q') }); else if (a === 'swap') { Sound.play('ask'); quiet({ a: 'swap' }); } else if (a === 'peek') quiet({ a: 'peek', i: +el.getAttribute('data-i') });
  else if (a === 'enough') quiet({ a: 'enough' }); else if (a === 'pass') quiet({ a: 'pass' }); else if (a === 'okrev') quiet({ a: 'ok' });
};
document.addEventListener('submit', function (ev) {
  var f = ev.target.getAttribute && ev.target.getAttribute('data-form'); if (f !== 'ans' && f !== 'gs') return; ev.preventDefault();
  var g = G(), i = ev.target.querySelector('input'), v = i.value.trim(); if (!g || !v) return;
  if (f === 'ans') { var e = E.ansErr(g, v); if (e) { toast(esc(e), 'bad'); Sound.play('no'); return; } quiet({ a: 'answer', t: v }); } else quiet({ a: 'guess', t: v });
});
