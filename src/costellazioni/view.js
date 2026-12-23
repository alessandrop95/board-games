/* ===== Costellazioni: schermata di gioco ===== */
var clueN = 2;
function kcls(g, k) { return k === E.HOLE ? 'hole' : k === E.EMPTY ? 'empty' : 't' + k; }
function skyHTML(g, me) {
  var canG = me >= 0 && g.phase === 'guess' && E.guessers(g).indexOf(me) >= 0, lines = '';
  g.sky.forEach(function (s) { if (s.s.length < 2) return; lines += '<polyline points="' + s.s.map(function (i) { return (i % 5 * 20 + 10) + ',' + (Math.floor(i / 5) * 20 + 10); }).join(' ') + '" stroke="' + tcol(s.t) + '"/>'; });
  return '<div class="sky' + (g.opts.mode === 'coop' ? ' coop' : '') + '"><svg class="lns" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + lines + '</svg>' + g.words.map(function (w, i) {
    var k = E.sees(g, me, i), op = g.open[i], over = g.phase === 'over', who = Object.keys(g.marks).filter(function (p) { return g.marks[p] === i; }), mine = me >= 0 && g.marks[me] === i;
    var lab = esc(w) + (k == null ? '' : k === E.HOLE ? ', buco nero' : k === E.EMPTY ? ', cielo vuoto' : g.opts.mode === 'coop' ? ', stella' : ', ' + tname(k));
    return '<button class="st ' + (k == null ? '' : kcls(g, k)) + (op ? ' op' : k != null && !over ? ' know' : '') + (over && !op ? ' end' : '') + (mine ? ' sel' : '') + '" data-act="star" data-i="' + i + '" style="--l:' + Math.max(5, w.length) + '" aria-label="' + lab + '"' + (canG && !op ? '' : ' tabindex="-1"') + '>' +
      (op && k !== E.EMPTY || (k === E.HOLE) ? '<span class="sti">' + IC(k === E.HOLE ? 'hole' : 'star') + '</span>' : '') + '<b>' + esc(w) + '</b>' + (who.length ? '<span class="mk">' + who.map(function (p) { return '<i style="--pc:' + pcol(g, +p) + '">' + esc(g.players[p].nick.charAt(0).toUpperCase()) + '</i>'; }).join('') + '</span>' : '') + '</button>';
  }).join('') + '</div>';
}
var Game = makeGame({
  back: function () { return ART.back(); }, overDelay: 2200,
  info: function (g) { return g.opts.mode === 'coop' ? g.cluesLeft + ' indizi' : 'tocca: ' + tname(g.t); },
  players: function (g, me) {
    var coop = g.opts.mode === 'coop', c = E.captain(g), G1 = g.phase === 'guess' ? E.guessers(g) : [];
    return g.players.map(function (P, i) { var cap = coop ? i === c : i === g.cap[P.team], on = g.phase === 'clue' ? i === c : G1.indexOf(i) >= 0; return plate(g, i, me, { cls: on ? 'now' : '', col: coop ? null : tcol(P.team), av: cap ? IC('scope') : null, sub: cap ? (coop ? 'dà l’indizio' : 'Astronomo') : on ? 'cerca…' : coop ? 'telescopio' : tname(P.team), right: P.found || '' }); }).join('');
  },
  mid: function (g, me) {
    var coop = g.opts.mode === 'coop', c = E.captain(g), sc;
    if (coop) sc = '<div class="cscore"><span class="tms" style="--tc:#ffe08a">' + IC('star') + '<b>' + (g.stars - E.remain(g, 0)) + '</b> di ' + g.stars + '</span><span class="tms" style="--tc:#b79bff"><b>' + g.cluesLeft + '</b> indizi</span></div>';
    else sc = '<div class="cscore">' + [0, 1].map(function (t) { return '<span class="tms' + (g.phase !== 'over' && g.t === t ? ' on' : '') + '" style="--tc:' + tcol(t) + '">' + IC('star') + tname(t) + ' <b>' + E.remain(g, t) + '</b></span>'; }).join('') + '</div>';
    var cl = g.clue ? '<div class="clue" style="--tc:' + (coop ? '#ffe08a' : tcol(g.t)) + '"><b>' + esc(g.clue.t) + '</b><span>' + g.clue.n + '</span><small>' + (g.left > 1 ? 'ancora ' + g.left + ' tentativi' : 'ultimo tentativo') + '</small></div>'
      : g.phase === 'clue' ? '<div class="clue wait"><small>' + (c === me ? 'Il tuo indizio?' : pname(g, c) + ' cerca un indizio…') + '</small></div>' : '';
    return sc + cl + (g.until && g.phase !== 'over' ? timeBar() : '') + skyHTML(g, me);
  },
  meKey: function (g, me) { return [App.gid, g.phase, g.turnN, me, g.marks[me], g.phase === 'clue' && E.captain(g) === me ? clueN : ''].join('|'); },
  me: function (g, me) {
    if (me < 0) return '<div class="card"><p class="muted tc">Stai guardando la partita.</p></div>';
    var c = E.captain(g), isHost = App.doc.host === Net.uid;
    if (g.phase === 'clue') {
      if (c !== me) return isHost && !g.until ? '<button class="btn ghost small" data-act="nextround" style="justify-self:center">Salta il turno di ' + esc(g.players[c].nick) + '</button>' : '';
      var mx = Math.min(6, g.opts.mode === 'coop' ? g.own.filter(function (o, i) { return o === me && g.key[i] === 0 && !g.open[i]; }).length : E.remain(g, g.t)); if (clueN > mx) clueN = Math.max(1, mx);
      var ns = ''; for (var n = 1; n <= mx; n++) ns += '<button type="button" class="chip' + (n === clueN ? ' on' : '') + '" data-act="cn" data-n="' + n + '" aria-pressed="' + (n === clueN) + '">' + n + '</button>';
      return '<form class="card myturn" data-form="clue"><div class="guess"><input id="cl" class="field" maxlength="' + E.MAXL + '" placeholder="Una parola sola" aria-label="Il tuo indizio" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send"><button class="btn" type="submit">Dai l’indizio</button></div><div class="row nrow"><span class="muted">Stelle collegate</span>' + ns + '</div></form>';
    }
    if (g.phase === 'guess' && E.guessers(g).indexOf(me) >= 0) {
      var m = g.marks[me]; return '<div class="row acts"><button class="btn big" data-act="confirm"' + (m == null ? ' disabled' : '') + '>' + (m == null ? 'Tocca una parola' : 'Conferma «' + esc(g.words[m]) + '»') + '</button><button class="btn ghost" data-act="stop">Chiudi il turno</button></div>';
    }
    return '';
  },
  prompt: function (g, me) {
    var c = E.captain(g), coop = g.opts.mode === 'coop', G1 = g.phase === 'guess' ? E.guessers(g) : [];
    if (g.phase === 'over') return { h: '<b>Partita finita.</b> ' + (g.winners.length ? (coop ? 'Avete trovato tutte le stelle!' : 'Vincono le ' + tname(g.team) + '.') : 'Avete perso.'), btn: '<button class="btn small" data-act="showover">Risultati</button>', help: 'goal' };
    if (g.phase === 'clue') return { h: c === me ? (coop ? '<b>Tocca a te:</b> collega le stelle che vedi solo tu.' : '<b>Tocca a te:</b> collega le tue stelle, lontano dal buco nero.') : coop ? 'Le stelle dorate le vedi solo tu.' : g.cap[0] === me || g.cap[1] === me ? 'Prepara già il prossimo indizio.' : 'Aspetta l’indizio.', help: 'clue' };
    return { h: G1.indexOf(me) >= 0 ? '<b>Cercate</b> le parole legate a «' + esc(g.clue.t) + '».' : c === me ? 'Zitto e immobile: ora cercano gli altri.' : 'Stanno cercando le ' + tname(g.t) + '.', help: coop ? 'coop' : 'guess' };
  },
  ticks: function (g, me) { return E.pending(g).indexOf(me) >= 0; },
  fx: function (g, me, e, S) {
    var coop = g.opts.mode === 'coop';
    if (e.k === 'turn') S.enqueue(function () { if (e.p === me) { Sound.play('turn'); S.banner('Tocca a te', 'Dai un indizio'); } });
    else if (e.k === 'clue') S.enqueue(function () { Sound.play('clue'); S.banner(esc(e.c) + ' · ' + e.v, esc(G().players[e.p].nick)); return S.sleep(500); });
    else if (e.k === 'open') S.enqueue(function () {
      Sound.play(e.good ? 'star' : e.v === E.HOLE ? 'hole' : e.v === E.EMPTY ? 'empty' : 'rival'); var el = document.querySelector('.sky [data-i="' + e.i + '"]'); if (el && !S.reduce) el.classList.add('flip');
      if (e.v === E.HOLE) S.banner('Buco nero!', esc(G().words[e.i]), 'bad'); return S.sleep(450);
    });
  }
});
CFG.click = function (a, el) {
  if (a === 'lead') { send({ t: 'lead', uid: el.getAttribute('data-uid') }); return; }
  var g = G(), me = myIdx(); if (!g || me < 0) return;
  if (a === 'star') { var i = +el.getAttribute('data-i'); if (g.phase !== 'guess' || g.open[i] || E.guessers(g).indexOf(me) < 0) return; if (g.opts.mode === 'coop' && g.own[i] === me) { toast(g.key[i] === E.HOLE ? 'È un buco nero: lo vedi solo tu.' : 'Questa stella la vedi solo tu: serve un tuo indizio.'); return; } Sound.play('mark'); quiet({ a: 'mark', i: i }); }
  else if (a === 'confirm') { if (g.marks[me] != null) quiet({ a: 'open', i: g.marks[me] }); }
  else if (a === 'stop') quiet({ a: 'stop' });
  else if (a === 'cn') { clueN = +el.getAttribute('data-n'); var f = document.querySelector('.nrow'); f.querySelectorAll('.chip').forEach(function (b) { var on = +b.getAttribute('data-n') === clueN; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); document.getElementById('gv-me')._k = [App.gid, g.phase, g.turnN, me, g.marks[me], clueN].join('|'); }
};
document.addEventListener('submit', function (ev) {
  if (!ev.target.getAttribute || ev.target.getAttribute('data-form') !== 'clue') return; ev.preventDefault();
  var g = G(), i = document.getElementById('cl'), t = i.value.trim(); if (!g || !t) { i.focus(); return; } var e = E.clueErr(g, t); if (e) { toast(esc(e), 'bad'); Sound.play('no'); return; }
  quiet({ a: 'clue', t: t, n: clueN });
});
