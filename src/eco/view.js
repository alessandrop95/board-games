/* ===== Senza eco: schermata di gioco ===== */
function clueInput(id, ph, btn, act, max) { return '<form class="guess" data-form="' + act + '"><input id="' + id + '" class="field" maxlength="' + max + '" placeholder="' + ph + '" aria-label="' + ph + '" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send"><button class="btn" type="submit">' + btn + '</button></form>'; }
function bubbles(g, me, mode) {
  return '<div class="bubs">' + g.clues.map(function (c, i) {
    var see = mode !== 'guess' || !c.off, on = mode === 'check' && me >= 0 && me !== g.who;
    if (!see) return '<span class="bub gone" style="--i:' + i + '">eco</span>';
    return '<' + (on ? 'button data-act="strike" data-i="' + i + '" aria-pressed="' + c.off + '"' : 'span') + ' class="bub' + (c.off ? ' off' : '') + (i % 2 ? ' r' : '') + '" style="--pc:' + pcol(g, c.p) + ';--i:' + i + '"><b>' + esc(c.t) + '</b><small>' + esc(g.players[c.p].nick) + '</small></' + (on ? 'button' : 'span') + '>';
  }).join('') + '</div>';
}
var Game = makeGame({
  back: function () { return ART.back(); }, overDelay: 1600,
  info: function (g) { return 'parola ' + Math.min(g.k + 1, g.total) + ' di ' + g.total; },
  players: function (g, me) {
    var wait = E.pending(g);
    return g.players.map(function (P, i) {
      var ear = i === g.who, s = ear ? 'ascolta' : g.phase === 'write' ? (wait.indexOf(i) >= 0 ? 'scrive…' : 'ha scritto') : g.phase === 'check' ? (P.bot || g.done.indexOf(i) >= 0 ? 'ha controllato' : 'controlla…') : 'aiuta';
      return plate(g, i, me, { cls: (ear ? 'now' : '') + (!ear && wait.indexOf(i) < 0 && (g.phase === 'write' || g.phase === 'check') ? ' ok' : ''), sub: s, av: ear ? IC('ear') : null, right: g.opts.mode === 'gara' ? String(P.score) : '' });
    }).join('');
  },
  mid: function (g, me) {
    var ear = me === g.who, dots = '<div class="dots" aria-label="Parole indovinate: ' + E.hits(g) + '">';
    for (var i = 0; i < g.total; i++) { var h = g.hist[i]; dots += '<i class="' + (h ? h.res : i === g.k ? 'cur' : '') + '"></i>'; } dots += '</div>';
    var who = pname(g, g.who), body;
    if (g.phase === 'pick') body = ear ? '<h2 class="ttl">Scegli una parola</h2><p class="hint">Vedi solo quante lettere ha: gli altri la leggeranno.</p><div class="trio">' + g.trio.map(function (w, i) { return '<button class="cov" data-act="pick" data-i="' + i + '" style="--i:' + i + '"><b>' + w.length + '</b><small>lettere</small></button>'; }).join('') + '</div>' : '<div class="earbox">' + ART.ear() + '</div><h2 class="ttl">' + who + ' sceglie la parola</h2>';
    else {
      var hide = ear && g.phase !== 'reveal' && g.phase !== 'over';
      body = '<div class="word' + (hide ? ' hid' : '') + (g.phase === 'reveal' || g.phase === 'over' ? ' ' + g.res : '') + '">' + (hide ? '<span class="earbox sm">' + ART.ear() + '</span><b>' + g.word.length + ' lettere</b>' : '<small>' + (g.phase === 'write' ? who + ' deve indovinare' : g.phase === 'reveal' || g.phase === 'over' ? 'la parola era' : who + ' non la vede') + '</small><b>' + esc(g.word) + '</b>') + '</div>';
      if (g.phase === 'write') body += '<div class="cnt">' + g.clues.map(function () { return '<i class="on"></i>'; }).join('') + Array(Math.max(0, E.writers(g).length * E.need(g) - g.clues.length) + 1).join('<i></i>') + '</div>';
      if (g.phase === 'check') body += ear ? '<p class="hint">Gli altri tolgono gli indizi uguali: tra poco tocca a te.</p>' : bubbles(g, me, 'check');
      if (g.phase === 'guess') body += bubbles(g, me, ear ? 'guess' : 'all');
      if (g.phase === 'reveal' || g.phase === 'over') body += '<p class="verd ' + g.res + '">' + (g.res === 'ok' ? 'Indovinata!' : g.res === 'pass' ? who + ' ha passato' : who + ' ha detto «' + esc(g.guess) + '»') + '</p>' + bubbles(g, me, 'all');
    }
    return dots + (g.until && g.phase !== 'reveal' && g.phase !== 'over' ? timeBar() : '') + body;
  },
  meKey: function (g, me) { return [App.gid, g.phase, g.turnN, me, me >= 0 ? E.cluesOf(g, me).length : 0, g.done.indexOf(me), g.res].join('|'); },
  me: function (g, me) {
    if (me < 0) return '<div class="card"><p class="muted tc">Stai guardando la partita.</p></div>';
    var ear = me === g.who, mine = E.cluesOf(g, me), isHost = App.doc.host === Net.uid;
    if (g.phase === 'write') {
      if (ear) return '<div class="card"><p class="tc">Gli altri stanno scrivendo i loro indizi. Orecchie aperte!</p></div>';
      if (mine.length >= E.need(g)) return '<div class="card"><p class="tc">' + mine.map(function (c) { return 'Hai scritto <b>«' + esc(c.t) + '»</b>'; }).join('<br>') + '</p><button class="btn ghost small" data-act="undoclue" style="justify-self:center">Cambia indizio</button>' + (isHost && !g.until ? '<button class="btn ghost small" data-act="nextround" style="justify-self:center">Vai avanti senza aspettare</button>' : '') + '</div>';
      return '<div class="card myturn"><label for="clue"><b>' + (E.need(g) > 1 ? 'Il tuo indizio ' + (mine.length + 1) + ' di 2' : 'Il tuo indizio') + '</b></label>' + clueInput('clue', 'Una parola sola', 'Scrivi', 'clue', E.MAXL) + '<p class="hint" id="cluehint">Se un altro scrive lo stesso, sparite tutti e due.</p></div>';
    }
    if (g.phase === 'check' && !ear) return '<div class="card' + (g.done.indexOf(me) < 0 ? ' myturn' : '') + '"><p class="tc">I barrati fanno eco. Tocca un indizio per <b>toglierlo</b> o <b>rimetterlo</b>.</p><button class="btn block" data-act="okcheck"' + (g.done.indexOf(me) >= 0 ? ' disabled' : '') + '>' + (g.done.indexOf(me) >= 0 ? 'Aspettiamo gli altri' : 'Va bene così') + '</button></div>';
    if (g.phase === 'guess') return ear ? '<div class="card myturn"><label for="gs"><b>Qual è la parola?</b></label>' + clueInput('gs', 'Scrivi la parola', 'Provo', 'guess', 30) + '<button class="btn ghost" data-act="pass">Passo: non lo so</button></div>' : '<div class="card"><p class="tc">' + pname(g, g.who) + ' ci sta pensando. Niente suggerimenti!</p>' + (isHost && !g.until ? '<button class="btn ghost small" data-act="nextround" style="justify-self:center">Passa al suo posto</button>' : '') + '</div>';
    if (g.phase === 'reveal') return '<div class="card"><button class="btn block" data-act="okcheck">' + (g.k + 1 >= g.total ? 'Vedi com’è andata' : 'Prossima parola') + ' <span data-clock></span></button>' + (g.res === 'no' && !ear ? '<button class="btn ghost" data-act="accept">Era giusta: vale lo stesso</button>' : '') + '</div>';
    return '';
  },
  prompt: function (g, me) {
    var ear = me === g.who, who = pname(g, g.who);
    if (g.phase === 'over') return { h: '<b>Partita finita.</b> ' + E.hits(g) + ' parole su ' + g.total + '.', btn: '<button class="btn small" data-act="showover">Risultati</button>', help: 'score' };
    if (g.phase === 'pick') return { h: ear ? '<b>Tocca a te:</b> scegli una carta.' : who + ' sceglie una carta coperta.', help: 'turn' };
    if (g.phase === 'write') return { h: ear ? 'Aspetta gli indizi degli altri.' : E.cluesOf(g, me).length < E.need(g) && me >= 0 ? '<b>Scrivi un indizio</b> per ' + who + '.' : 'Aspettiamo ' + E.pending(g).length + (E.pending(g).length === 1 ? ' indizio.' : ' indizi.'), help: 'clue' };
    if (g.phase === 'check') return { h: ear ? 'Gli altri controllano gli indizi.' : '<b>Controllate</b> gli indizi uguali.', help: 'clue' };
    if (g.phase === 'guess') return { h: ear ? '<b>Indovina!</b> Se sbagli ' + (g.opts.mode === 'coop' ? 'si perde anche la parola dopo.' : 'non prendi punti.') : who + ' prova a indovinare.', help: 'score' };
    return { h: g.res === 'ok' ? '<b>Bravi!</b>' : g.res === 'no' && g.opts.mode === 'coop' && g.k + 1 < g.total ? 'L’errore si porta via anche la parola dopo.' : 'Pronti per la prossima?', help: 'score' };
  },
  ticks: function (g, me) { return E.pending(g).indexOf(me) >= 0; },
  after: function (g, me) { var f = document.querySelector('#gv-me .field'), k = g.turnN + ':' + g.phase; if (f && App.focusKey !== k && window.matchMedia('(hover: hover)').matches) f.focus(); App.focusKey = k; },
  fx: function (g, me, e, S) {
    if (e.k === 'turn') S.enqueue(function () { if (e.p === me) { Sound.play('turn'); S.banner('Tocca a te', 'Ascolti gli indizi degli altri'); } return S.sleep(200); });
    else if (e.k === 'pick') S.enqueue(function () { Sound.play('pick'); });
    else if (e.k === 'check') S.enqueue(function () { Sound.play(e.off ? 'echo' : 'write'); if (e.off && me !== g.who) S.banner('Eco!', e.off + ' indizi si cancellano', 'bad'); return S.sleep(300); });
    else if (e.k === 'guess') S.enqueue(function () { if (e.p === me) Sound.play('turn'); });
    else if (e.k === 'res') S.enqueue(function () { Sound.play(e.r === 'ok' ? 'ok' : 'miss'); S.banner(esc(e.w), e.r === 'ok' ? 'Indovinata!' : e.r === 'pass' ? 'Passata' : 'Sbagliata', e.r === 'ok' ? 'good' : e.r === 'no' ? 'bad' : ''); return S.sleep(500); });
  }
});
CFG.click = function (a, el) {
  var g = G(), me = myIdx(); if (!g || me < 0) return;
  if (a === 'pick') quiet({ a: 'pick', i: +el.getAttribute('data-i') });
  else if (a === 'strike') { Sound.play('write'); quiet({ a: 'strike', i: +el.getAttribute('data-i') }); }
  else if (a === 'okcheck') quiet({ a: 'ok' }); else if (a === 'undoclue') quiet({ a: 'undo' }); else if (a === 'pass') quiet({ a: 'pass' }); else if (a === 'accept') quiet({ a: 'accept' });
};
document.addEventListener('submit', function (ev) {
  var f = ev.target.getAttribute && ev.target.getAttribute('data-form'); if (!f) return; ev.preventDefault();
  var g = G(), me = myIdx(), i = ev.target.querySelector('input'), t = i.value.trim(); if (!g || me < 0 || !t) return;
  if (f === 'clue') { var e = E.clueErr(g, me, t); if (e) { toast(esc(e), 'bad'); Sound.play('no'); return; } Sound.play('write'); i.value = ''; quiet({ a: 'clue', t: t }); }
  else quiet({ a: 'guess', t: t });
});
