/* ===== Replay di fine partita (condiviso da tutti i giochi) =====
   Durante la partita si tiene in memoria ogni stato del gioco arrivato dal tavolo (Net.onState). A fine partita
   «Rivedi la partita» ridisegna il tavolo stato per stato con la grafica del gioco stesso: la pagina viene messa in
   pausa (Net.hold), App.doc diventa lo stato di quel momento e si chiama render() del gioco; uscendo, la pagina torna
   allo stato vero (quello che nel frattempo è arrivato). Si vede dal proprio posto, come durante la partita: le carte
   coperte degli altri restano coperte. Usa le funzioni globali dei giochi: App, render, renderSheet (se c'è). */
var Replay = (function () {
  var MAX = 900, BUDGET = 14e6;   // stati e caratteri al massimo: oltre, si tiene uno stato ogni due (la partita resta tutta)
  var rec = { gid: null, code: null, snaps: [], size: 0, last: null }, st = null, bar = null, catcher = null;

  function record(doc) {
    if (!doc || !doc.game || !doc.gid || !window.Net) return;
    if (rec.gid !== doc.gid || rec.code !== Net.tableCode) rec = { gid: doc.gid, code: Net.tableCode, snaps: [], size: 0, last: null };
    var s = JSON.stringify(doc.game); if (s === rec.last) return;
    rec.last = s; rec.snaps.push(s); rec.size += s.length;
    if (rec.snaps.length > MAX || rec.size > BUDGET) {
      var n = rec.snaps.length, keep = rec.snaps.filter(function (x, i) { return i === 0 || i === n - 1 || i % 2 === 0; });
      rec.snaps = keep; rec.size = keep.reduce(function (a, x) { return a + x.length; }, 0);
    }
  }
  if (window.Net && Net.onState) Net.onState(record);

  // c'è un replay per la partita appena finita?
  function available() {
    var d = window.App && App.doc;
    return !!(d && d.game && d.phase === 'over' && rec.gid === d.gid && rec.code === (window.Net && Net.tableCode) && rec.snaps.length > 3);
  }

  function css() {
    if (document.getElementById('rp-css')) return;
    var s = document.createElement('style'); s.id = 'rp-css';
    s.textContent = '.rp-catch{position:fixed;inset:0;z-index:74;background:transparent}' +
      '.rp-bar{position:fixed;left:50%;bottom:calc(8px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:76;width:min(600px,calc(100vw - 16px));display:flex;align-items:center;gap:5px;padding:6px 7px;border-radius:999px;background:rgba(14,16,21,.92);color:#f2f0eb;box-shadow:0 14px 40px rgba(0,0,0,.5),inset 0 0 0 1px rgba(255,255,255,.12);font:14px/1.3 var(--k-font,system-ui,sans-serif);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}' +
      '.rp-bar button{appearance:none;border:0;width:38px;height:38px;flex:none;border-radius:50%;background:rgba(255,255,255,.1);color:inherit;font-size:14px;cursor:pointer;display:grid;place-items:center}' +
      '.rp-bar button.go{background:var(--k-accent,#e8ab4c);color:var(--k-on-accent,#17120a)}.rp-bar input{flex:1;min-width:30px;accent-color:var(--k-accent,#e8ab4c)}' +
      '.rp-bar small{font-variant-numeric:tabular-nums;opacity:.75;font-size:12.5px;white-space:nowrap;padding:0 2px}.rp-bar .rp-x{width:auto;padding:0 13px;font:650 13.5px var(--k-font,system-ui,sans-serif);background:rgba(255,255,255,.16)}' +
      '@media(max-width:400px){.rp-bar [data-rp=first],.rp-bar [data-rp=last]{display:none}}';
    document.head.appendChild(s);
  }
  function paintBar() {
    if (!bar || !st) return;
    var n = rec.snaps.length;
    bar.querySelector('small').textContent = (st.i + 1) + '/' + n;
    bar.querySelector('input').value = st.i;
    var pb = bar.querySelector('[data-rp="play"]'); pb.textContent = st.playing ? '❚❚' : '▶'; pb.setAttribute('aria-label', st.playing ? 'Pausa' : 'Avanti da solo');
  }
  function show(i) {
    if (!st) return;
    st.i = Math.max(0, Math.min(rec.snaps.length - 1, i));
    var d = JSON.parse(JSON.stringify(st.base));
    d.game = JSON.parse(rec.snaps[st.i]);
    if (st.i < rec.snaps.length - 1) d.phase = 'play';
    App.doc = d;
    if (d.game.fxN != null) App.lastFxN = d.game.fxN;   // niente animazioni né suoni: si salta da uno stato all'altro
    App.linger = null; App.sel = null; App.sheet = null;
    try { if (typeof window.renderSheet === 'function') window.renderSheet(); if (typeof window.render === 'function') window.render(); } catch (e) { console.warn('replay', e); }
    paintBar();
  }
  function tick() { if (!st || !st.playing) return; if (st.i >= rec.snaps.length - 1) { st.playing = false; paintBar(); return; } show(st.i + 1); st.timer = setTimeout(tick, st.speed); }
  function play(on) { if (!st) return; st.playing = on == null ? !st.playing : !!on; clearTimeout(st.timer); if (st.playing) { if (st.i >= rec.snaps.length - 1) show(0); st.timer = setTimeout(tick, st.speed); } paintBar(); }

  function start() {
    if (st || !available()) return false;
    css();
    st = { i: 0, playing: false, speed: 800, timer: null, base: JSON.parse(JSON.stringify(App.doc)), code: Net.tableCode };
    Net.hold(true);
    catcher = document.createElement('div'); catcher.className = 'rp-catch'; catcher.setAttribute('aria-hidden', 'true');
    bar = document.createElement('div'); bar.className = 'rp-bar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Replay della partita');
    bar.innerHTML = '<button type="button" data-rp="first" aria-label="Dall’inizio">⏮</button><button type="button" data-rp="prev" aria-label="Indietro di una mossa">◀</button>' +
      '<button type="button" class="go" data-rp="play">▶</button><button type="button" data-rp="next" aria-label="Avanti di una mossa">▶▶</button><button type="button" data-rp="last" aria-label="Alla fine">⏭</button>' +
      '<input type="range" min="0" max="' + (rec.snaps.length - 1) + '" value="0" aria-label="Momento della partita"><small></small><button type="button" class="rp-x" data-rp="exit">🎬 Esci</button>';
    document.body.appendChild(catcher); document.body.appendChild(bar);
    bar.querySelector('input').addEventListener('input', function (e) { var v = +e.target.value; play(false); show(v); });   // prima si legge il cursore: la pausa lo ridisegna
    show(0); play(true);
    return true;
  }
  function stop() {
    if (!st) return;
    clearTimeout(st.timer); st = null;
    if (bar) bar.remove(); if (catcher) catcher.remove(); bar = catcher = null;
    if (window.Net) Net.hold(false);   // torna lo stato vero (e con lui la classifica di fine partita)
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-rp],[data-replay]'); if (!b) return;
    if (b.hasAttribute('data-replay')) { if (start() && window.App) { App.sheet = null; } return; }
    var a = b.getAttribute('data-rp');
    if (a === 'exit') stop(); else if (a === 'play') play();
    else if (a === 'first') { play(false); show(0); } else if (a === 'last') { play(false); show(rec.snaps.length - 1); }
    else if (a === 'prev') { play(false); show(st.i - 1); } else if (a === 'next') { play(false); show(st.i + 1); }
  });
  document.addEventListener('keydown', function (e) {
    if (!st) return;
    if (e.key === 'Escape') { e.stopPropagation(); stop(); } else if (e.key === 'ArrowLeft') { play(false); show(st.i - 1); } else if (e.key === 'ArrowRight') { play(false); show(st.i + 1); } else if (e.key === ' ') { e.preventDefault(); play(); }
  }, true);
  // se si lascia il tavolo durante il replay, si chiude
  setInterval(function () { if (st && window.Net && Net.tableCode !== st.code) stop(); }, 1000);
  // pulsante per la schermata di fine partita (lo mette score.js)
  function buttonHTML() { return available() ? '<button type="button" class="btn small" data-replay="1">🎬 Rivedi la partita</button>' : ''; }
  return { available: available, start: start, stop: stop, buttonHTML: buttonHTML, get on() { return !!st; } };
})();
