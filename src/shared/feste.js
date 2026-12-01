/* ===== Feste di Natale (condivise: home e tutti i giochi) =====
   Dal 1° dicembre all'Epifania (6 gennaio) cade la neve e la home augura buone feste; poi si spegne da sola.
   La neve scende solo fuori dai tavoli (home dell'app e home dei giochi): durante una partita non distrae e non
   consuma batteria. Chi non la vuole la spegne dalle impostazioni («Neve di Natale»); la scelta vale per tutti i
   giochi. Con «riduci movimento» del telefono i fiocchi restano fermi. Per provarla fuori stagione: ?feste=1. */
var Feste = (function () {
  var KEY = 'pp-feste';
  var force = /[?&]feste=1\b/.test(location.search);
  function season(d) { d = d || new Date(); var m = d.getMonth(), g = d.getDate(); return force || m === 11 || (m === 0 && g <= 6); }
  function enabled() { try { return localStorage.getItem(KEY) !== '0'; } catch (e) { return true; } }
  function on() { return season() && enabled(); }
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cv = null, ctx = null, flakes = [], raf = 0, w = 0, h = 0, dpr = 1, last = 0;

  // al tavolo (sala d'attesa o partita) niente neve
  function atTable() { return !!(window.Net && Net.tableCode); }
  function light() { return document.documentElement.getAttribute('data-k-theme') === 'light'; }
  function size() {
    dpr = Math.min(2, window.devicePixelRatio || 1); w = innerWidth; h = innerHeight;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var want = Math.round(Math.min(90, Math.max(28, w * h / 14000)));
    while (flakes.length < want) flakes.push(flake(true));
    flakes.length = want;
    if (still) draw(0);
  }
  function flake(anywhere) {
    var r = 1 + Math.random() * 2.6;
    return { x: Math.random() * w, y: anywhere ? Math.random() * h : -10, r: r, vy: 14 + r * 11 + Math.random() * 10, ph: Math.random() * 6.28, sw: 8 + Math.random() * 18, a: .45 + Math.random() * .45 };
  }
  function draw(dt) {
    ctx.clearRect(0, 0, w, h);
    var col = light() ? '150,172,205' : '255,255,255', t = Date.now() / 1000;
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      if (dt) { f.y += f.vy * dt; if (f.y > h + 6) { flakes[i] = f = flake(false); } }
      var x = f.x + Math.sin(t * .8 + f.ph) * f.sw;
      ctx.beginPath(); ctx.arc(x, f.y, f.r, 0, 6.2832); ctx.fillStyle = 'rgba(' + col + ',' + f.a + ')'; ctx.fill();
    }
  }
  function loop(ts) {
    raf = 0;
    if (!cv || document.hidden) return;
    var dt = last ? Math.min(.05, (ts - last) / 1000) : 0; last = ts;
    draw(dt);
    raf = requestAnimationFrame(loop);
  }
  function show() {
    if (!cv) {
      cv = document.createElement('canvas'); cv.className = 'feste-snow'; cv.setAttribute('aria-hidden', 'true');
      cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:40';
      ctx = cv.getContext('2d'); document.body.appendChild(cv); size();
    }
    if (!still && !raf) { last = 0; raf = requestAnimationFrame(loop); }
  }
  function hide() { if (raf) cancelAnimationFrame(raf); raf = 0; if (cv) { cv.remove(); cv = null; ctx = null; flakes = []; } }
  function update() { if (!document.body) return; if (on() && !atTable()) show(); else hide(); greet(); }

  // l'augurio nella home dell'app, sopra il titolo
  function greet() {
    var e = document.querySelector('[data-k-home] .hero .eyebrow'); if (!e) return;
    if (!e.hasAttribute('data-orig')) e.setAttribute('data-orig', e.textContent);
    e.textContent = season() ? '🎄 Buone feste · ' + e.getAttribute('data-orig') : e.getAttribute('data-orig');
  }
  function set(v) { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {} update(); }

  window.addEventListener('resize', function () { if (cv) size(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && cv && !still && !raf) { last = 0; raf = requestAnimationFrame(loop); } });
  window.addEventListener('storage', function (e) { if (e.key === KEY) update(); });   // cambiato in un'altra scheda
  // si entra e si esce dai tavoli senza ricaricare la pagina: si ricontrolla ogni tanto (costa niente)
  setInterval(update, 1500);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', update); else update();
  return { season: season, enabled: enabled, set: set, update: update };
})();
