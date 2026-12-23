/* ===== Giradischi: schermata di gioco ===== */
var pickS = null, pickK = null;
function songCard(i, cls, x) { var y = E.year(i); return '<div class="dsc ' + (cls || '') + '" style="--dc:' + ART.col(y) + '"' + (x || '') + '><b>' + y + '</b><span>' + esc(E.title(i)) + '</span><small>' + esc(E.artist(i)) + '</small></div>'; }
// lo scaffale di un giocatore; con slots si può scegliere uno spazio
function shelf(g, p, me, slots) {
  var L = g.phase === 'reveal' && p === g.turn ? g.shelf : g.players[p].line, o = '';
  for (var s = 0; s <= L.length; s++) {
    var taken = p === g.turn && g.phase !== 'place' && g.slot === s ? g.turn : null, bid = p === g.turn ? g.bids.filter(function (b) { return b.s === s; })[0] : null, who = taken != null ? taken : bid ? bid.p : null;
    if (p === g.turn && (slots || who != null)) o += '<button class="slt' + (who != null ? ' tk' : '') + (slots && pickS === s ? ' sel' : '') + (g.phase === 'reveal' && E.fits(L, s, E.year(g.song)) && who != null ? ' good' : g.phase === 'reveal' && who != null ? ' ko' : '') + '" data-act="slot" data-s="' + s + '"' + (!slots || who != null ? ' disabled' : '') + ' style="--pc:' + (who != null ? pcol(g, who) : 'transparent') + '" aria-label="' + (L.length ? (s === 0 ? 'Prima del ' + E.year(L[0]) : s === L.length ? 'Dopo il ' + E.year(L[s - 1]) : 'Tra il ' + E.year(L[s - 1]) + ' e il ' + E.year(L[s])) : 'Qui') + '">' + (who != null ? esc(g.players[who].nick.charAt(0).toUpperCase()) : '+') + '</button>';
    if (s < L.length) o += songCard(L[s]);
  }
  return '<div class="shelf" data-shelf="' + p + '" role="group" aria-label="Scaffale di ' + esc(g.players[p].nick) + '">' + o + '</div>';
}
function links(i) {
  var q = encodeURIComponent(E.title(i) + ' ' + E.artist(i));
  return '<div class="lnk">' + [['Spotify', 'https://open.spotify.com/search/' + q], ['YouTube', 'https://www.youtube.com/results?search_query=' + q], ['Apple Music', 'https://music.apple.com/it/search?term=' + q]].map(function (l) { return '<a class="btn small" target="_blank" rel="noopener noreferrer" href="' + l[1] + '">' + IC('play') + ' ' + l[0] + '</a>'; }).join('') + '</div>';
}
var Game = makeGame({
  back: function () { return ART.back(); }, overDelay: 2400,
  info: function (g) { return (g.last ? 'ultimo giro' : 'si vince a ' + g.opts.goal + ' dischi'); },
  players: function (g, me) { var W = E.pending(g); return g.players.map(function (P, i) { return plate(g, i, me, { cls: (i === g.turn ? 'now' : '') + (g.phase === 'contest' && W.indexOf(i) >= 0 ? ' ok' : ''), av: i === g.dj ? IC('dj') : null, sub: i === g.dj ? 'fa il DJ' : P.tok + (P.tok === 1 ? ' gettone' : ' gettoni'), right: P.line.length }); }).join(''); },
  mid: function (g, me) {
    var rev = g.phase === 'reveal' || g.phase === 'over', y = E.year(g.song), know = E.knows(g, me), who = pname(g, g.turn), s = g.song;
    var k = g.turnN && App.gid + ':' + g.song; if (pickK !== k + g.phase) { pickK = k + g.phase; pickS = null; }
    var info = know ? '<b class="tt">' + esc(E.title(s)) + '</b><span class="ar">' + esc(E.artist(s)) + '</span>' : '<b class="tt">Che canzone è?</b><span class="ar">' + (g.dj != null ? 'La fa suonare ' + pname(g, g.dj) : '') + '</span>';
    var deck = '<div class="deck' + (rev ? ' rev' : '') + '"><div class="vin' + (rev ? '' : ' in') + '" data-song="' + s + '">' + ART.disc(rev ? y : null) + '</div><div class="sng">' + info + (rev ? '<span class="vrd ' + (g.good ? 'good' : 'bad') + '">' + (g.good ? 'Giusto!' : g.res != null ? 'Se lo prende ' + pname(g, g.res) : 'Non va a nessuno') + '</span>' : '') + '</div></div>';
    var djb = me === g.dj && me >= 0 && !rev ? '<div class="card djc"><p><b>Sei il DJ.</b> Apri la canzone, fai sentire solo l’audio e non dire niente.</p>' + links(s) + '<button class="btn ghost" data-act="named"' + (g.named ? ' disabled' : '') + '>' + (g.named ? 'Gettone dato a ' + esc(g.players[g.turn].nick) : esc(g.players[g.turn].nick) + ' ha detto titolo e artista giusti') + '</button></div>' : '';
    var sl = (g.phase === 'place' && me === g.turn) || (g.phase === 'contest' && E.canContest(g, me));
    return deck + djb + (g.until && !rev ? timeBar() : '') + '<div class="shw"><h3>' + (g.turn === me ? 'Il tuo scaffale' : 'Scaffale di ' + who) + '</h3>' + shelf(g, g.turn, me, sl) + '</div>';
  },
  me: function (g, me) {
    if (me < 0) return '<div class="card"><p class="muted tc">Stai guardando la partita.</p></div>'; var P = g.players[me], h = '', L = g.players[g.turn].line, isHost = App.doc.host === Net.uid;
    if (g.phase === 'place' && g.turn === me) h = '<div class="row acts"><button class="btn big" data-act="place"' + (pickS == null ? ' disabled' : '') + '>' + (pickS == null ? 'Tocca uno spazio' : 'Mettilo ' + E.where(g, pickS)) + '</button>' + (P.tok ? '<button class="btn ghost" data-act="skip">Cambia canzone ' + toks(1) + '</button>' : '') + '</div>';
    else if (g.phase === 'contest' && E.canContest(g, me)) h = '<div class="row acts"><button class="btn big" data-act="contest"' + (pickS == null ? ' disabled' : '') + '>' + (pickS == null ? 'Per sfidare tocca un altro spazio' : 'Sfida: ' + E.where(g, pickS)) + ' ' + toks(1) + '</button><button class="btn ghost" data-act="passc">Lascio stare</button></div>';
    else if (g.phase === 'reveal') h = '<button class="btn block" data-act="oknext">Prossimo disco <span data-clock></span></button>';
    else if (g.phase === 'place' && isHost && !g.until) h = '<button class="btn ghost small" data-act="nextround" style="justify-self:center">Salta il turno di ' + esc(g.players[g.turn].nick) + '</button>';
    return h + (g.turn !== me ? '<div class="shw mine"><h3>Il tuo scaffale</h3>' + shelf(g, me, me, false) + '</div>' : '');
  },
  prompt: function (g, me) {
    var who = pname(g, g.turn);
    if (g.phase === 'over') return { h: '<b>Partita finita.</b> Vince ' + g.winners.map(function (i) { return pname(g, i); }).join(' e ') + '.', btn: '<button class="btn small" data-act="showover">Classifica</button>', help: 'goal' };
    if (g.phase === 'place') return { h: g.turn === me ? (g.dj != null ? '<b>Tocca a te:</b> ascolta e scegli il posto. Titolo e artista valgono un gettone.' : '<b>Tocca a te:</b> in che anno è uscita?') : me === g.dj ? '<b>Sei il DJ:</b> fai partire la canzone.' : who + ' sceglie il posto.', help: g.dj != null ? 'dj' : 'turn' };
    if (g.phase === 'contest') return { h: g.turn === me ? 'Vediamo se qualcuno ti sfida…' : E.canContest(g, me) ? '<b>Lo sfidi?</b> Se ha sbagliato e hai ragione, il disco è tuo.' : 'Gli altri decidono se sfidare.', help: 'token' };
    return { h: g.last ? 'È l’<b>ultimo giro</b>!' : 'Era del <b>' + E.year(g.song) + '</b>.', help: 'year' };
  },
  ticks: function (g, me) { return E.pending(g).indexOf(me) >= 0; },
  // il disco entra con un giro solo quando cambia canzone; lo scaffale scorre fino allo spazio scelto
  after: function (g) { var v = document.querySelector('.vin.in'); if (v && App.lastSong === App.gid + ':' + g.song) v.classList.remove('in'); App.lastSong = App.gid + ':' + g.song; document.querySelectorAll('.shelf').forEach(function (s) { var t = s.querySelector('.slt.sel, .slt.tk'), k = g.turnN + ':' + s.getAttribute('data-shelf'); if (App.shAt && App.shAt[k] != null && !t) s.scrollLeft = App.shAt[k]; else if (t) s.scrollLeft = t.offsetLeft - s.clientWidth / 2 + t.offsetWidth / 2; }); },
  fx: function (g, me, e, S) {
    if (e.k === 'turn') S.enqueue(function () { Sound.play('needle'); if (e.p === me) { Sound.play('turn'); S.banner('Tocca a te', 'In che anno è uscita?'); } else if (e.dj === me) { Sound.play('turn'); S.banner('Sei il DJ', 'Fai partire la canzone'); } return S.sleep(300); });
    else if (e.k === 'place' || e.k === 'bid') S.enqueue(function () { Sound.play('put'); });
    else if (e.k === 'skip') S.enqueue(function () { Sound.play('needle'); toast(pname(g, e.p) + ' cambia canzone.'); });
    else if (e.k === 'token') S.enqueue(function () { Sound.play('token'); if (e.p === me) toast('Hai guadagnato un gettone!'); });
    else if (e.k === 'reveal') S.enqueue(function () { Sound.play(e.good ? 'ok' : e.p != null ? 'steal' : 'miss'); S.banner(String(e.y), e.good ? 'Giusto!' : e.p != null ? 'Se lo prende ' + esc(G().players[e.p].nick) : 'Posto sbagliato', e.good ? 'good' : e.p != null ? '' : 'bad'); return S.sleep(600); });
  }
});
document.addEventListener('scroll', function (e) { var s = e.target; if (s.classList && s.classList.contains('shelf')) { var g = G(); if (g) { App.shAt = App.shAt || {}; App.shAt[g.turnN + ':' + s.getAttribute('data-shelf')] = s.scrollLeft; } } }, true);
CFG.click = function (a, el) {
  var g = G(), me = myIdx(); if (!g || me < 0) return;
  if (a === 'slot') { var s = +el.getAttribute('data-s'); pickS = pickS === s ? null : s; Sound.play('put'); Game.render(); }
  else if (a === 'place') { if (pickS != null) quiet({ a: 'place', s: pickS }); } else if (a === 'contest') { if (pickS != null) quiet({ a: 'contest', s: pickS }); }
  else if (a === 'passc') quiet({ a: 'pass' }); else if (a === 'skip') quiet({ a: 'skip' }); else if (a === 'named') quiet({ a: 'named' }); else if (a === 'oknext') quiet({ a: 'ok' });
};
