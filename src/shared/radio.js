/* ===== Walkie-talkie dal vivo (condiviso da tutti i giochi) =====
   Tasto 📻 nella barra in alto (accanto alla chat). Il primo tocco lo accende: il telefono si collega direttamente agli
   altri del tavolo che l'hanno acceso (WebRTC, voce cifrata da telefono a telefono) e sblocca l'audio (su iPhone serve un
   tocco). Poi si tiene premuto 📻 per parlare: gli altri sentono dal vivo e vedono «📻 Ale sta parlando». Un tocco breve
   apre il pannello (chi è collegato, «Spegni»). Il microfono è acceso solo mentre si parla.
   Per collegare i telefoni si usano i messaggi del tavolo (Net.sendRtc) e i server STUN gratuiti di Google: su alcune
   reti (certe reti mobili, Wi-Fi aziendali) il collegamento diretto non riesce e si avvisa di usare i vocali.
   Chi inizia il collegamento tra due telefoni: quello con l'id più basso (così non partono due offerte incrociate). */
var Radio = (function () {
  var ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }];
  var on = false, code = null, peers = {}, mic = null, talking = false, talkTimer = null, press = { id: null }, talkers = {}, unlocked = false;

  function supported() { return !!(window.RTCPeerConnection && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.isSecureContext !== false && window.Net && Net.sendRtc); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function nickOf(u) {
    var d = window.App && App.doc, s = d && d.seats ? d.seats.filter(function (x) { return x.uid === u; })[0] : null;
    if (s) return s.nick;
    var P = d && d.game && d.game.players ? d.game.players.filter(function (x) { return x.uid === u; })[0] : null;
    return P ? P.nick : 'Qualcuno';
  }
  function toast(t) { if (window.Kit && Kit.toast) Kit.toast(t); }
  function css() {
    if (document.getElementById('radio-css')) return;
    var s = document.createElement('style'); s.id = 'radio-css';
    s.textContent = '.radio-btn{position:relative;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;transition:transform .12s}' +
      'html[data-radio-st="on"] .radio-btn{box-shadow:inset 0 0 0 2px var(--k-ok,#3ccf7d)}html[data-radio-st="talk"] .radio-btn{background:var(--k-danger,#e5484d)!important;color:#fff;transform:scale(1.12);box-shadow:0 0 0 6px color-mix(in srgb,var(--k-danger,#e5484d) 30%,transparent)}' +
      '.radio-talk{position:fixed;left:50%;top:calc(58px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:66;padding:7px 14px;border-radius:999px;background:rgba(14,16,21,.9);color:#f2f0eb;font:650 14px/1.3 var(--k-font,system-ui,sans-serif);box-shadow:0 10px 28px rgba(0,0,0,.45),inset 0 0 0 1px rgba(255,255,255,.14);pointer-events:none;display:flex;align-items:center;gap:8px}' +
      '.radio-talk i{width:9px;height:9px;border-radius:50%;background:var(--k-ok,#3ccf7d);animation:rdpulse 1s ease-in-out infinite}@keyframes rdpulse{50%{opacity:.3}}';
    document.head.appendChild(s);
  }

  /* ---------- stato e grafica ---------- */
  function buttonHTML() { if (!supported()) return ''; css(); return '<button type="button" class="iconbtn radio-btn" data-radio aria-label="Walkie-talkie: tocca per accenderlo, poi tieni premuto per parlare" title="Walkie-talkie">📻</button>'; }
  function connected() { return Object.keys(peers).filter(function (u) { return peers[u].pc.connectionState === 'connected'; }); }
  // lo stato sta in html[data-radio-st]: NON in data-radio, che è il segno del tasto (altrimenti ogni tocco sulla pagina sembrerebbe un tocco sul tasto)
  function paint() {
    document.documentElement.setAttribute('data-radio-st', !on ? 'off' : talking ? 'talk' : 'on');
    var n = connected().length, lab = !on ? 'Walkie-talkie spento: tocca per accenderlo' : talking ? 'Stai parlando' : 'Walkie-talkie acceso (' + n + (n === 1 ? ' collegato' : ' collegati') + '): tieni premuto per parlare';
    document.querySelectorAll('[data-radio]').forEach(function (b) { b.setAttribute('aria-label', lab); b.title = lab; });
    paintPanel();
  }
  function paintTalk() {
    var now = Date.now(), who = Object.keys(talkers).filter(function (u) { return talkers[u] && now - talkers[u] < 65000; });
    var el = document.querySelector('.radio-talk');
    if (!who.length || !on) { if (el) el.remove(); return; }
    css();
    if (!el) { el = document.createElement('div'); el.className = 'radio-talk'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.innerHTML = '<i aria-hidden="true"></i>📻 ' + who.map(function (u) { return esc(nickOf(u)); }).join(', ') + (who.length > 1 ? ' stanno parlando' : ' sta parlando');
  }

  /* ---------- collegamenti con gli altri telefoni ---------- */
  function drop(u) {
    var p = peers[u]; if (!p) return;
    delete peers[u];
    try { p.pc.close(); } catch (e) {}
    if (p.audio) { try { p.audio.pause(); p.audio.srcObject = null; } catch (e) {} }
  }
  function peer(u, initiator) {
    var pc = new RTCPeerConnection({ iceServers: ICE }), p = peers[u] = { pc: pc, u: u, audio: null, sender: null, q: [], failed: false };
    if (initiator) { p.sender = pc.addTransceiver('audio', { direction: 'sendrecv' }).sender; liveTrack(p); }
    pc.onicecandidate = function (e) { if (e.candidate && peers[u] === p) Net.sendRtc({ k: 'ice', to: u, c: e.candidate.toJSON ? e.candidate.toJSON() : e.candidate }); };
    pc.ontrack = function (e) {
      var a = p.audio || (p.audio = new Audio());
      a.autoplay = true; a.setAttribute('playsinline', '');
      a.srcObject = e.streams && e.streams[0] ? e.streams[0] : new MediaStream([e.track]);
      var pr = a.play(); if (pr && pr.catch) pr.catch(function () { if (!unlocked) toast('Tocca 📻 per sentire il walkie-talkie.'); });
    };
    pc.onconnectionstatechange = function () {
      if (peers[u] !== p) return;
      if (pc.connectionState === 'failed' && !p.failed) { p.failed = true; toast('Con ' + nickOf(u) + ' il walkie-talkie non riesce a collegarsi su questa rete: usate i vocali della chat.'); }
      if (pc.connectionState === 'connected') p.failed = false;
      paint();
    };
    return p;
  }
  // mentre parlo, ogni nuovo collegamento riceve subito la mia voce
  function liveTrack(p) { if (talking && mic && p.sender) p.sender.replaceTrack(mic.getAudioTracks()[0]).catch(function () {}); }
  async function call(u) {
    drop(u);
    var p = peer(u, true);
    try { await p.pc.setLocalDescription(await p.pc.createOffer()); Net.sendRtc({ k: 'offer', to: u, sdp: p.pc.localDescription }); } catch (e) { drop(u); }
  }
  async function flush(p) { var q = p.q; p.q = []; for (var i = 0; i < q.length; i++) { try { await p.pc.addIceCandidate(q[i]); } catch (e) {} } }
  async function onMsg(m) {
    if (!on || !window.Net || Net.tableCode !== code) return;   // walkie-talkie spento: nessun collegamento
    var u = String(m.uid || '').slice(0, 40), mine = Net.uid, p;
    if (!u) return;
    if (m.k === 'hello') {
      // chi ha l'id più basso fa l'offerta; l'altro risponde «ciao» e aspetta
      if (mine < u) call(u); else { drop(u); if (!m.re) Net.sendRtc({ k: 'hello', to: u, re: 1 }); }
    } else if (m.k === 'offer' && m.sdp) {
      drop(u); p = peer(u, false);
      try {
        await p.pc.setRemoteDescription(m.sdp);
        var t = p.pc.getTransceivers()[0]; if (t) { t.direction = 'sendrecv'; p.sender = t.sender; liveTrack(p); }
        await p.pc.setLocalDescription(await p.pc.createAnswer());
        await flush(p);
        Net.sendRtc({ k: 'answer', to: u, sdp: p.pc.localDescription });
      } catch (e) { drop(u); }
    } else if (m.k === 'answer' && m.sdp) {
      p = peers[u]; if (!p || p.pc.signalingState !== 'have-local-offer') return;
      try { await p.pc.setRemoteDescription(m.sdp); await flush(p); } catch (e) { drop(u); }
    } else if (m.k === 'ice' && m.c) {
      p = peers[u]; if (!p) return;
      if (!p.pc.remoteDescription) p.q.push(m.c); else p.pc.addIceCandidate(m.c).catch(function () {});
    } else if (m.k === 'bye') { drop(u); delete talkers[u]; paintTalk(); paint(); }
    else if (m.k === 'talk') {
      var was = !!talkers[u]; talkers[u] = m.on ? Date.now() : 0; paintTalk();
      if (m.on && !was && window.Sound && Sound.play) { try { Sound.play('pick'); } catch (e) {} }
    }
  }
  if (window.Net && Net.onRtc) Net.onRtc(function (m) { onMsg(m); });

  /* ---------- accendere, parlare, spegnere ---------- */
  function unlockAudio() {
    // su iPhone l'audio si sblocca solo dentro un tocco: si fa partire un suono vuoto e i suoni già arrivati
    unlocked = true;
    Object.keys(peers).forEach(function (u) { var a = peers[u].audio; if (a) a.play().catch(function () {}); });
    try { var A = window.AudioContext || window.webkitAudioContext; if (A) { var c = new A(), o = c.createOscillator(), g = c.createGain(); g.gain.value = 0; o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + .05); setTimeout(function () { c.close(); }, 300); } } catch (e) {}
  }
  function enable() {
    if (on || !supported() || !Net.tableCode) return;
    on = true; code = Net.tableCode; unlockAudio(); paint();
    Net.sendRtc({ k: 'hello' });
    // il permesso del microfono si chiede adesso, così poi tenendo premuto si parla subito
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) { s.getTracks().forEach(function (t) { t.stop(); }); }, function () { toast('Senza il permesso del microfono puoi solo ascoltare: lo dai dalle impostazioni del browser.'); });
    toast('📻 Walkie-talkie acceso: tieni premuto 📻 per parlare. Ti sente chi al tavolo l’ha acceso.');
  }
  function disable(silent) {
    if (!on) return;
    stopTalk(); if (!silent) Net.sendRtc({ k: 'bye' });
    Object.keys(peers).forEach(drop);
    on = false; talkers = {}; paintTalk(); paint(); closePanel();
  }
  function stopStream() { if (mic) { mic.getTracks().forEach(function (t) { t.stop(); }); mic = null; } }
  async function startTalk() {
    if (!on || talking) return;
    talking = true; paint();
    var s;
    try { s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
    catch (e) { talking = false; paint(); toast('Per parlare serve il permesso del microfono: puoi darlo dalle impostazioni del browser.'); return; }
    if (!talking) { s.getTracks().forEach(function (t) { t.stop(); }); return; }   // rilasciato mentre arrivava il microfono
    mic = s;
    Object.keys(peers).forEach(function (u) { liveTrack(peers[u]); });
    Net.sendRtc({ k: 'talk', on: true });
    if (!connected().length) toast('Nessuno ti sente ancora: gli altri devono accendere 📻.');
    clearTimeout(talkTimer); talkTimer = setTimeout(stopTalk, 60000);   // al massimo un minuto di fila
  }
  function stopTalk() {
    if (!talking) return;
    talking = false; clearTimeout(talkTimer);
    Object.keys(peers).forEach(function (u) { var p = peers[u]; if (p.sender) p.sender.replaceTrack(null).catch(function () {}); });
    if (mic) Net.sendRtc({ k: 'talk', on: false });
    stopStream(); paint();
  }

  /* ---------- pannello (tocco breve con il walkie-talkie acceso) ---------- */
  function closePanel() { var b = document.querySelector('.kit-back[data-radio-sheet]'); if (b) b.remove(); }
  function panelBody() {
    var us = Object.keys(peers), lines = us.length ? us.map(function (u) {
      var st = peers[u].pc.connectionState;
      return '<div class="kit-row"><span class="kit-rt"><b>' + esc(nickOf(u)) + '</b><small>' + (st === 'connected' ? 'collegato' : st === 'failed' ? 'non raggiungibile su questa rete' : 'mi sto collegando…') + '</small></span></div>';
    }).join('') : '<p class="kit-note">Nessun altro ha ancora acceso il walkie-talkie: quando lo accendono, li senti e ti sentono.</p>';
    return '<p class="kit-note">Tieni premuto 📻 e parla: ti sente dal vivo chi al tavolo l’ha acceso. Il microfono si accende solo mentre tieni premuto.</p>' +
      (us.length ? '<section class="kit-group"><h3 class="kit-gtitle">Collegati</h3><div class="kit-list">' + lines + '</div></section>' : lines) +
      '<button type="button" class="kit-btn sec block" data-radio-off>Spegni il walkie-talkie</button>';
  }
  function paintPanel() { var b = document.querySelector('.kit-back[data-radio-sheet] .kit-body'); if (b) b.innerHTML = panelBody(); }
  function openPanel() {
    if (window.Kit && Kit.css) Kit.css();
    closePanel();
    var back = document.createElement('div'); back.className = 'kit-back'; back.setAttribute('data-radio-sheet', '');
    back.innerHTML = '<div class="kit-sheet" role="dialog" aria-modal="true" aria-label="Walkie-talkie"><div class="kit-head"><span class="kit-icbtn ghost"></span><h2>📻 Walkie-talkie</h2><button type="button" class="kit-icbtn" data-radio-close aria-label="Chiudi">' + (window.Kit ? Kit.icon('x') : '×') + '</button></div><div class="kit-body">' + panelBody() + '</div></div>';
    back.addEventListener('click', function (e) { if (e.target === back || e.target.closest('[data-radio-close]')) closePanel(); else if (e.target.closest('[data-radio-off]')) { disable(); toast('Walkie-talkie spento.'); } });
    document.body.appendChild(back);
  }

  // tasto 📻: spento → un tocco lo accende; acceso → tieni premuto per parlare, tocco breve per il pannello
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('[data-radio]'); if (!b || (e.button != null && e.button > 0)) return;
    e.preventDefault();
    if (!on) { enable(); return; }
    try { b.setPointerCapture(e.pointerId); } catch (x) {}
    press = { id: e.pointerId, at: Date.now() };
    startTalk();
  });
  function release(e) {
    if (press.id == null || e.pointerId !== press.id) return;
    var short = Date.now() - press.at < 350; press.id = null;
    stopTalk();
    if (short && e.type === 'pointerup') openPanel();
  }
  document.addEventListener('pointerup', release);
  document.addEventListener('pointercancel', release);
  // tocco lungo sul tasto: niente menu, selezione o ricerca del browser (serve un ascoltatore non passivo)
  document.addEventListener('touchstart', function (e) { if (e.target.closest && e.target.closest('[data-radio]')) e.preventDefault(); }, { passive: false });
  document.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('[data-radio]')) e.preventDefault(); });
  // tastiera: Invio/spazio accende o apre il pannello
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-radio]'); if (b && e.detail === 0) { if (!on) enable(); else openPanel(); } });

  // uscendo dal tavolo si spegne; chi parla da troppo tempo senza «fine» smette di comparire
  setInterval(function () {
    if (on && (!window.Net || Net.tableCode !== code)) disable(true);
    if (on) paintTalk();
  }, 1500);
  window.addEventListener('pagehide', function () { if (on && window.Net) Net.sendRtc({ k: 'bye' }); });
  paint();
  return { buttonHTML: buttonHTML, supported: supported, enable: enable, disable: disable, get on() { return on; }, get talking() { return talking; }, peers: function () { return peers; } };
})();
