/* ===== Emoji in scena: finestre (regole, menu, squadra, classifica, presentazione) ed eventi ===== */
function renderSheet() {
  var root = $('#sheet'), s = App.sheet;
  if (!s) { root.innerHTML = ''; root._s = null; root._h = null; return; }
  var h = sheetBody(s); if (!h) { App.sheet = null; root.innerHTML = ''; return; }
  var same = root._s === s;
  if (!same) { root._s = s; App.sheetAt = Date.now(); }
  if (same && root._h === h) return;
  var sc = same && root.querySelector('.sheet') ? root.querySelector('.sheet').scrollTop : 0;
  root.innerHTML = '<div class="sheet-back' + (same ? ' still' : '') + '" data-act="sheetback"><div class="sheet sh-' + s.kind + '" role="dialog" aria-modal="true">' + h + '</div></div>'; root._h = h;
  if (sc) root.querySelector('.sheet').scrollTop = sc;
  if (s.kind === 'rules' && s.focus) { var t = document.getElementById('r-' + s.focus); if (t) t.scrollIntoView({ block: 'start' }); }
  s.fresh = false;
}
function closeBtn(t) { return '<button class="btn block ghost" data-act="close">' + (t || 'Chiudi') + '</button>'; }
function sheetBody(s) {
  var g = G(), me = myIdx();
  if (s.kind === 'rules') return '<h2>Come si gioca</h2>' + RU.toc() + RU.html() + closeBtn('Ho capito');
  if (s.kind === 'help') return RU.section(s.r) + '<button class="btn ghost small" data-act="rules">Tutte le regole</button>' + closeBtn('Ho capito');
  if (s.kind === 'menu' && App.doc) {
    var d = App.doc;
    return '<h2>Tavolo ' + esc(d.code) + '</h2><div style="display:grid;gap:8px">' +
      '<button class="btn ghost block" data-act="invite">Invita amici al tavolo</button><button class="btn ghost block" data-act="rules">Regole</button><button class="btn ghost block" data-act="intro">Rivedi la presentazione</button>' +
      (g ? '<button class="btn ghost block" data-act="scorecard">Segnapunti della partita</button><button class="btn ghost block" data-act="log">Tutte le mosse</button>' : '') +
      Awake.menuHTML('btn ghost block') +
      (d.host !== Net.uid ? '<button class="btn ghost block" data-act="takehost">Prendi il comando del tavolo (se l’host se n’è andato)</button>' : '') +
      (d.host === Net.uid && d.phase !== 'lobby' ? '<button class="btn ghost block" data-act="rematch">Chiudi la partita e torna alla sala d’attesa</button>' : '') +
      (d.host === Net.uid ? '<button class="btn ghost block" data-act="closetable">Chiudi il tavolo per tutti</button>' : '') +
      '<button class="btn ghost block" data-act="tohome">Vai alla home del gioco (resti seduto)</button><button class="btn ghost block" data-act="leave">Esci dal tavolo</button></div>' + closeBtn();
  }
  if (s.kind === 'closeconfirm' && App.doc) return '<h2>Chiudere il tavolo ' + esc(App.doc.code) + '?</h2><p class="lead">Il tavolo sparisce dalla lista' + (App.doc.game && App.doc.phase === 'play' ? ', la partita in corso finisce' : '') + ' e tutti tornano alla schermata iniziale. Non si può annullare.</p>' +
    '<button class="btn block red" data-act="closeyes">Chiudi per tutti</button>' + closeBtn('Annulla');
  if (s.kind === 'intro') return introBody(s);
  if (!g) return '';
  if (s.kind === 'log') return '<h2>Le mosse della partita</h2><div class="loglist">' + g.log.slice().reverse().map(function (l) { var c = l.p != null && g.players[l.p] ? pcol(g, l.p) : 'rgba(255,215,94,.5)'; return '<div class="fl k-' + l.k + '" style="border-left-color:' + c + '">' + esc(l.t) + '</div>'; }).join('') + '</div>' + closeBtn();
  if (s.kind === 'team') {
    var T = g.teams[s.t]; if (!T) return '';
    var isHost = App.doc.host === Net.uid;
    return '<div class="phead"><span class="pv big" style="--pc:' + tcol(g, s.t) + '">' + esc(T.name.charAt(0)) + '</span><div><div class="kicker">' + (T.pc ? 'Giocatore' : 'Squadra') + '</div><h2>' + esc(T.name) + '</h2></div></div>' +
      '<div class="tags"><span class="gc">Punti: <b>' + T.total + '</b></span>' + (T.hist.length ? '<span class="gc">Manche: ' + T.hist.join(' · ') + '</span>' : '') + '</div>' +
      '<div style="display:grid;gap:6px">' + E.members(g, s.t).map(function (i) {
        var P = g.players[i];
        return '<div class="seat full"><div class="ava" style="--pc:' + pcol(g, i) + '">' + esc(P.nick.charAt(0).toUpperCase()) + '</div><div style="flex:1"><div class="nm">' + Net.dot(P.uid) + esc(P.nick) + (i === me ? ' (tu)' : '') + '</div><div class="sub">' + (P.away ? 'assente: gioca l’automatico' : P.bot ? 'giocatore automatico' : 'giocatore') + '</div></div>' +
          (isHost && i !== me && g.phase !== 'over' ? '<button class="btn ghost small" data-act="auto" data-p="' + i + '">' + (P.bot ? 'Ridai il controllo' : 'Automatico') + '</button>' : '') + '</div>';
      }).join('') + '</div>' + closeBtn();
  }
  if (s.kind === 'scorecard') return '<h2>Segnapunti</h2>' + scorecard(g) + closeBtn();
  if (s.kind === 'over' && g.phase === 'over') return overBody(g, me);
  return '';
}
// i turni della partita: chi ha raccontato cosa, con quali emoji, e chi ha preso i punti
function scorecard(g) {
  if (!g.hist.length) return '<p class="lead">Ancora nessun turno finito.</p>';
  var over = g.phase === 'over', me = myIdx(), c = {}; Object.keys(g.likes || {}).forEach(function (p) { c[g.likes[p]] = (c[g.likes[p]] || 0) + 1; });
  return '<div class="turns">' + g.hist.map(function (h, i) { return [h, i]; }).reverse().map(function (r) {
    var h = r[0], i = r[1], it = D.ITEMS[h.item], on = me >= 0 && g.likes && g.likes[me] === i;
    return '<div class="tn" style="--tc:' + tcol(g, h.t) + '"><span class="tn-h"><b>' + esc(it[0]) + '</b><small>' + esc(it[1]) + ' · ' + E.LEVELS[it[2] - 1] + ' · ' + (g.opts.mode === 'gara' ? (h.clue.length ? 'di ' + esc(g.players[h.p].nick) : 'nessun racconto') : 'regista ' + esc(g.players[h.p].nick)) + '</small></span><span class="tn-c">' + (h.clue.length ? h.clue.map(esc).join('') : '—') + '</span>' +
      '<span class="tn-r">' + (h.hit ? (h.hit.steal ? 'rubato dai ' : g.opts.mode === 'ffa' ? 'indovina ' : '') + esc(g.teams[h.hit.t].name) + ' <b>+' + h.hit.pts + '</b>' + (h.hit.dp ? ', regista <b>+' + h.hit.dp + '</b>' : '') : 'nessuno') + '</span>' +
      (over && h.clue.length ? '<button class="chip like" data-act="like" data-i="' + i + '"' + (me < 0 || h.p === me ? ' disabled' : '') + ' aria-label="Vota questo racconto" aria-pressed="' + on + '">' + (on ? '❤️' : '🤍') + ' ' + (c[i] || 0) + '</button>' : '') + '</div>';
  }).join('') + '</div><div class="tags">' + g.teams.map(function (T, t) { return '<span class="gc" style="border-color:' + tcol(g, t) + '"><b>' + esc(T.name) + '</b> ' + T.total + '</span>'; }).join('') + '</div>';
}
function overBody(g, me) {
  var W = g.winners, order = g.final.order, place = g.final.place, mt = me >= 0 ? g.players[me].team : -1, iw = W.indexOf(mt) >= 0;
  var podium = order.slice(0, 3).map(function (t, k) { var T = g.teams[t]; return '<div class="pod p' + (k + 1) + '" style="--pc:' + tcol(g, t) + '"><span class="pv big">' + esc(T.name.charAt(0)) + '</span><b>' + esc(T.name) + '</b><span class="pod-s">' + T.total + '</span><span class="pod-b">' + place[t] + '</span></div>'; }).join('');
  var solo = !!g.teams[0].pc, title = iw ? (solo ? 'Hai vinto!' : 'Avete vinto!') : W.length > 1 ? 'Pari tra ' + W.map(function (t) { return esc(g.teams[t].name); }).join(' e ') : (solo ? 'Vince ' : 'Vincono i ') + esc(g.teams[W[0]].name);
  return '<div class="over"><span class="over-logo">' + ART.logo() + '</span><h2>' + title + '</h2><p class="lead">' + (g.opts.mode === 'gara' ? g.order.length : g.hist.length) + ' titoli raccontati con le emoji.</p>' +
    '<div class="podium">' + podium + '</div>' + awardsHTML(g) + '<h3 class="ovh">I racconti</h3>' + (me >= 0 ? '<p class="lead">Dai un cuore al racconto più bello (non al tuo).</p>' : '') + scorecard(g) +
    Score.endHTML(App.doc) + (App.doc.host === Net.uid ? '<button class="btn block" data-act="rematch">Nuova partita con lo stesso tavolo</button>' : '<p class="lead">L’host può avviare una nuova partita.</p>') + closeBtn('Guarda il tavolo') + '</div>';
}
function awardsHTML(g) {
  var A = E.awards(g); if (!A.length) return '';
  return '<h3 class="ovh">I premi della partita</h3><div class="awards">' + A.map(function (a) { return '<div class="aw"><span class="aw-i">' + a.ic + '</span><span><small>' + esc(a.t) + '</small><b>' + a.w.map(function (p) { return pname(g, p); }).join(' e ') + '</b><small>' + esc(a.sub) + '</small></span></div>'; }).join('') + '</div>';
}
function introBody(s) {
  var pages = [['Benvenuto a Emoji in scena', RU.S.goal[1]], ['Il regista', RU.S.director[1]], ['Indovinare', RU.S.guess[1]], ['I punti', RU.S.points[1]]];
  var p = Math.max(0, Math.min(pages.length - 1, s.page || 0)), pg = pages[p];
  return '<div class="kicker">' + (p + 1) + ' di ' + pages.length + '</div><h2>' + pg[0] + '</h2>' + pg[1] +
    '<div class="row intro-nav">' + (p > 0 ? '<button class="btn ghost" data-act="introprev">Indietro</button>' : '') + (p < pages.length - 1 ? '<button class="btn" data-act="intronext">Avanti</button>' : '<button class="btn" data-act="introdone">Si gioca!</button>') + '<button class="btn ghost small" data-act="introdone">Salta</button></div>';
}

/* ---------- la risposta ---------- */
document.addEventListener('submit', function (ev) {
  if (ev.target.id !== 'gform') return; ev.preventDefault();
  var i = document.getElementById('gin'), g = G(); if (!i || !g) return;
  var w = i.value.trim(); if (!w) return;
  i.value = ''; Sound.play('send'); quiet({ a: 'guess', t: w });
});

/* ---------- eventi ---------- */
document.addEventListener('click', function (ev) {
  var el = ev.target.closest('[data-act]');
  if (!el || el.disabled) return;
  var a = el.getAttribute('data-act'), g = G(), me = myIdx(), s = App.sheet;
  switch (a) {
    case 'sheetback': if (ev.target === el && s && s.kind !== 'intro' && Date.now() - (App.sheetAt || 0) > 450) { App.sheet = null; renderSheet(); } return;
    case 'create': createTable(); break;
    case 'join': joinTable($('#joincode').value); break;
    case 'jointable': case 'lobbyjoin': joinTable(el.getAttribute('data-code')); break;
    case 'noinvite': App.inviteCode = null; history.replaceState(null, '', location.pathname); render(); break;
    case 'rules': App.sheet = { kind: 'rules' }; renderSheet(); break;
    case 'rulego': { var t = document.getElementById('r-' + el.getAttribute('data-r')); if (t) t.scrollIntoView({ block: 'start', behavior: 'smooth' }); break; }
    case 'help': App.sheet = { kind: 'help', r: el.getAttribute('data-r'), back: s && s.kind !== 'help' ? s : null }; renderSheet(); break;
    case 'menu': App.sheet = { kind: 'menu' }; renderSheet(); break;
    case 'log': App.sheet = { kind: 'log' }; renderSheet(); break;
    case 'scorecard': App.sheet = { kind: 'scorecard' }; renderSheet(); break;
    case 'intro': App.sheet = { kind: 'intro', page: 0 }; renderSheet(); break;
    case 'intronext': s.page++; renderSheet(); break;
    case 'introprev': s.page--; renderSheet(); break;
    case 'introdone': lsSet('em-intro-done', '1'); App.sheet = s.after || null; renderSheet(); break;
    case 'showover': App.sheet = { kind: 'over' }; renderSheet(); break;
    case 'showround': App.sheet = { kind: 'round' }; renderSheet(); break;
    case 'close': if (s && s.kind === 'help' && s.back) App.sheet = s.back; else App.sheet = null; renderSheet(); break;
    case 'leave': App.sheet = null; if (Exit.ask()) renderSheet(); else leaveTable(); break;
    case 'invite': App.sheet = null; renderSheet(); invite(); break;
    case 'copylink': copyText(inviteLink(), 'Link d’invito copiato'); break;
    case 'addbot': send({ t: 'addbot' }); break;
    case 'kick': send({ t: 'kick', uid: el.getAttribute('data-uid') }); if (el.getAttribute('data-uid') === Net.uid) leaveTable(true); break;
    case 'team':
      if (el.hasAttribute('data-t')) { App.sheet = { kind: 'team', t: +el.getAttribute('data-t') }; renderSheet(); }
      else send({ t: 'team', uid: el.getAttribute('data-uid') });
      break;
    case 'shuffle': send({ t: 'shuffle' }); break;
    case 'start': send({ t: 'start' }); break;
    case 'rematch': App.sheet = null; App.sheetKey = null; send({ t: 'rematch' }); break;
    case 'totable': toTable(); break;
    case 'tohome': App.sheet = null; renderSheet(); toHome(); break;
    case 'lobbycode': { var jc = $('#joincode'); if (jc) { jc.focus(); jc.scrollIntoView({ block: 'center' }); } toast('Tavolo solo su invito: chiedi il codice a ' + esc(el.getAttribute('data-host') || 'chi l’ha aperto') + ' e scrivilo qui.'); break; }
    case 'closetable': App.sheet = { kind: 'closeconfirm' }; renderSheet(); break;
    case 'closeyes': App.sheet = null; renderSheet(); App.closing = true; if (!Net.closeTable()) { App.closing = false; toast('Sei offline: il tavolo non è stato chiuso. Riprova.'); } break;
    case 'takehost': App.sheet = null; renderSheet(); if (!Net.takeHost()) { toast('Solo chi è seduto al tavolo può prendere il comando.'); break; } toast('Ora sei tu a reggere il tavolo, il tempo e i giocatori automatici.'); break;
    case 'auto': App.sheet = null; renderSheet(); send({ t: 'auto', p: +el.getAttribute('data-p'), on: !g.players[+el.getAttribute('data-p')].bot }); break;
    case 'resume': send({ t: 'back' }); break;
    // la partita
    case 'pickc': Sound.play('pick'); act({ a: 'pick', i: +el.getAttribute('data-i') }); break;
    case 'emo': Game.tap(el.getAttribute('data-e')); Game.edit('emo', el.getAttribute('data-e')); break;
    case 'undo': Game.edit('undo'); break;
    case 'clear': Game.edit('clear'); break;
    case 'deliver': Sound.play('send'); Game.deliver(); break;
    case 'vote': Sound.play('pick'); quiet({ a: 'vote', p: +el.getAttribute('data-p') }); break;
    case 'like': Sound.play('mark'); quiet({ a: 'like', i: +el.getAttribute('data-i') }); break;
    case 'skip': quiet({ a: 'skip' }); break;
    case 'mark': Sound.play('mark'); quiet({ a: 'mark', i: +el.getAttribute('data-i'), m: el.getAttribute('data-m') }); break;
    case 'pad': Game.pad(+el.getAttribute('data-k')); break;
    case 'nextround': send({ t: 'nextround' }); break;
  }
});
document.addEventListener('change', function (ev) {
  var id = ev.target.id;
  if (id === 'opt-vis') send({ t: 'vis', vis: ev.target.value });
  if (id === 'opt-rounds') send({ t: 'opt', rounds: +ev.target.value });
  if (id === 'opt-time') send({ t: 'opt', time: +ev.target.value });
  if (id === 'opt-teams') send({ t: 'opt', teams: +ev.target.value });
  if (id === 'opt-mode') send({ t: 'opt', mode: ev.target.value });
  if (id === 'opt-cat') send({ t: 'opt', cat: ev.target.value });
  if (id === 'opt-aid') send({ t: 'opt', aid: ev.target.value === '1' });
  if (id === 'opt-finale') send({ t: 'opt', finale: ev.target.value === '1' });
  if (id === 'opt-extra') send({ t: 'opt', extra: ev.target.value === '1' });
  if (ev.target.getAttribute && ev.target.getAttribute('data-rule')) send({ t: 'opt', rule: ev.target.getAttribute('data-rule'), on: ev.target.checked });
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'Enter' && e.target && e.target.id === 'joincode') joinTable(e.target.value);
  if (e.key === 'Escape') { if (App.sheet && App.sheet.kind !== 'intro') { App.sheet = null; renderSheet(); } }
});

/* ---------- avvio ---------- */
(function boot() {
  document.body.insertAdjacentHTML('afterbegin', ART.defs());
  var q = new URLSearchParams(location.search), t = (q.get('t') || '').toUpperCase(), last = lsGet(KEY_TABLE);
  if (/^[A-Z]{4}$/.test(t)) {
    if ((t === last || myNick()) && (!window.Account || Account.allowQuiet())) { App.status = 'Mi siedo al tavolo ' + t + '…'; run(function () { return enterTable(t, myNick() || null); }); }
    else App.inviteCode = t;
  } else if (last && /^[A-Z]{4}$/.test(last)) { App.status = 'Rientro al tavolo ' + last + '…'; run(function () { return enterTable(last, null); }); }
  render();
})();
