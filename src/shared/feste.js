/* ===== Feste di Natale (condivise: home e tutti i giochi) =====
   Dal 1° dicembre all'Epifania (6 gennaio) cade la neve e la home augura buone feste; poi si spegne da sola.
   La neve scende solo fuori dai tavoli (home dell'app e home dei giochi): durante una partita non distrae e non
   consuma batteria. Chi non la vuole la spegne dalle impostazioni («Neve di Natale»); la scelta vale per tutti i
   giochi. Sui telefoni, e con «riduci movimento», i fiocchi restano fermi. Per provarla fuori stagione: ?feste=1. */
var Feste = (function () {
  var KEY = 'pp-feste';
  var force = /[?&]feste=1\b/.test(location.search);
  function season(d) { d = d || new Date(); var m = d.getMonth(), g = d.getDate(); return force || m === 11 || (m === 0 && g <= 6); }
  function enabled() { try { return localStorage.getItem(KEY) !== '0'; } catch (e) { return true; } }
  function on() { return season() && enabled() && !(window.Calm && Calm.eco); }
  function rest() { return document.hidden || !!(window.Calm && Calm.calm); }   // nessuno la guarda: i fiocchi si fermano dove sono
  /* Sui telefoni i fiocchi restano fermi: la neve sta dietro a tutta la pagina, e a ogni suo movimento Safari ridisegnava
     tutto quello che c'è sopra. Misurato: da 60 a 7-10 fotogrammi al secondo, proprio dove si cerca un tavolo o ci si registra. */
  function mq(q) { return !!(window.matchMedia && matchMedia(q).matches); }
  var still = mq('(prefers-reduced-motion: reduce)') || mq('(hover: none)') || mq('(pointer: coarse)');
  var cv = null, ctx = null, flakes = [], raf = 0, w = 0, h = 0, dpr = 1, last = 0;

  // al tavolo (sala d'attesa o partita) niente neve
  function atTable() { return !!(window.Net && Net.tableCode); }
  function light() { return document.documentElement.getAttribute('data-k-theme') === 'light'; }
  function size() {
    dpr = Math.min(1.5, window.devicePixelRatio || 1); w = innerWidth; h = innerHeight;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var want = Math.round(Math.min(60, Math.max(22, w * h / 17000)));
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
    if (!cv || rest()) return;
    raf = requestAnimationFrame(loop);
    if (last && ts - last < 30) return;   // 30 fotogrammi al secondo bastano
    var dt = last ? Math.min(.05, (ts - last) / 1000) : 0; last = ts;
    draw(dt);
  }
  function show() {
    if (!cv) {
      cv = document.createElement('canvas'); cv.className = 'feste-snow'; cv.setAttribute('aria-hidden', 'true');
      cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1';
      ctx = cv.getContext('2d'); document.body.appendChild(cv); size();
    }
    if (!still && !raf && !rest()) { last = 0; raf = requestAnimationFrame(loop); }
  }
  function hide() { if (raf) cancelAnimationFrame(raf); raf = 0; if (cv) { cv.remove(); cv = null; ctx = null; flakes = []; } }
  function update() { if (!document.body) return; if (on() && !atTable()) show(); else hide(); greet(); }

  // l'augurio nella home dell'app, sopra il titolo
  function greet() {
    var e = document.querySelector('[data-k-home] .hero .eyebrow'); if (!e) return;
    e.hidden = !season(); e.textContent = 'Buone feste!';
  }
  function set(v) { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {} update(); }

  window.addEventListener('resize', function () { if (cv) size(); });
  function go() { if (cv && !still && !raf && !rest()) { last = 0; raf = requestAnimationFrame(loop); } }
  document.addEventListener('visibilitychange', go); document.addEventListener('calm', go); document.addEventListener('eco', update);
  window.addEventListener('storage', function (e) { if (e.key === KEY) update(); });   // cambiato in un'altra scheda
  // si entra e si esce dai tavoli senza ricaricare la pagina: si ricontrolla ogni tanto (costa niente)
  setInterval(update, 1500);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', update); else update();
  return { season: season, enabled: enabled, set: set, update: update };
})();
