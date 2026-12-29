/* ===== Risparmio energetico (condiviso da tutti i giochi e dalla home) =====
   1. Calma: le animazioni decorative che girano all'infinito costringono il telefono a ridisegnare lo schermo di
      continuo. Dopo 12 secondi senza tocchi (e sempre con la pagina nascosta) si fermano dove sono; ripartono al
      primo tocco o quando arriva il tuo turno (Calm.wake()). Le animazioni brevi non vengono toccate.
   2. Eco (html.eco): quando il telefono è in affanno si toglie tutto il superfluo: sfocature, ombre calcolate,
      animazioni infinite, neve. Un iPhone con la batteria bassa rallenta da solo processore e grafica (risparmio
      energetico, o batteria usurata): se l'app continua a chiedere lo stesso lavoro di prima, ogni fotogramma
      arriva in ritardo e sembra bloccata. iPhone non dice quanta batteria resta, ma con il risparmio energetico
      disegna al massimo 30 fotogrammi al secondo invece di 60: li misuriamo. Dove il livello si può leggere
      (Android) si usa quello. Scelta manuale nelle impostazioni: automatico, sempre, mai (pp-eco).
   3. Si tolgono i pezzi di animazione rimasti appesi alla pagina per errore: con il tempo rallenterebbero tutto. */
// Passaggio animato tra due pagine (look.js, home): se viene annullato non è un errore, si cambia pagina e basta.
['pageswap', 'pagereveal'].forEach(function (ev) {
  window.addEventListener(ev, function (e) { var v = e.viewTransition; if (v) [v.ready, v.finished, v.updateCallbackDone].forEach(function (p) { if (p) p.catch(function () {}); }); });
});
var Calm = (function () {
  var IDLE = 12000, STALE = 12000, last = Date.now(), calm = false, seen = typeof WeakMap !== 'undefined' ? new WeakMap() : null, root = document.documentElement;
  var LEFTOVERS = 'body > .flyer, body > .burst, body > .floatxt, body > .banner, body > .confetti, body > .ball, body > .popcard';

  /* ---------- eco ---------- */
  var KEY = 'pp-eco', eco = false, slow = false, low = false, votes = 0, probing = false, bat = null;
  var css = document.createElement('style'); css.id = 'eco-css';
  var ECO = 'html.eco *,html.eco *::before,html.eco *::after{-webkit-backdrop-filter:none!important;backdrop-filter:none!important;animation-iteration-count:1!important;text-shadow:none!important}' +
    'html.eco :is(svg,img,button,span,div,i,g){filter:none!important}html.eco body{background-attachment:scroll!important}' +
    'html.eco :is(.confetti,.burst){display:none!important}';   // provarle su ogni pezzo della pagina costa: si aggiungono solo quando il risparmio è acceso
  // telefoni: uno sfondo «fisso» si ridisegna tutto a ogni scorrimento
  var BASE = '@media(hover:none){body{background-attachment:scroll!important}}';
  css.textContent = BASE;
  document.head.appendChild(css);
  function mode() { var v = null; try { v = localStorage.getItem(KEY); } catch (e) {} return v === 'on' || v === 'off' ? v : 'auto'; }
  function sync() {
    var m = mode(), on = m === 'on' || (m === 'auto' && (slow || low)); if (on === eco) return;
    eco = on; css.textContent = on ? ECO + BASE : BASE; root.classList.toggle('eco', on);
    document.dispatchEvent(new CustomEvent('eco', { detail: on }));
  }
  function setMode(v) { try { if (v === 'auto') localStorage.removeItem(KEY); else localStorage.setItem(KEY, v); } catch (e) {} sync(); if (v === 'auto') probe(); }
  // Quanto dura un fotogramma: 24 di fila, meno di un secondo. Due misure uguali di seguito per cambiare idea.
  function probe() {
    if (probing || document.hidden || mode() !== 'auto') return;
    probing = true; var t = [], prev = 0;
    function step(ts) {
      if (document.hidden) { probing = false; return; }
      if (prev) t.push(ts - prev); prev = ts;
      if (t.length < 24) { requestAnimationFrame(step); return; }
      probing = false; t.sort(function (a, b) { return a - b; });
      var mid = t[12], is = mid >= 28 ? true : mid <= 21 ? false : slow;
      if (is === slow) { votes = 0; return; }
      if (++votes < 2) { setTimeout(probe, 1500); return; }
      votes = 0; slow = is; sync();
    }
    requestAnimationFrame(step);
  }
  function battery() { low = !!bat && !bat.charging && bat.level <= .2; sync(); }
  if (navigator.getBattery) navigator.getBattery().then(function (b) { bat = b; ['levelchange', 'chargingchange'].forEach(function (e) { b.addEventListener(e, battery); }); battery(); }, function () {});
  sync(); setTimeout(probe, 3500);
  setInterval(function () { if (!calm) probe(); }, 60000);   // solo mentre qualcuno usa l'app: la misura stessa tiene sveglio lo schermo

  /* ---------- calma ---------- */
  function infinite() {
    if (!document.getAnimations) return [];
    return document.getAnimations().filter(function (a) {
      try { var t = a.effect && a.effect.getComputedTiming && a.effect.getComputedTiming(); return !!t && t.iterations === Infinity; } catch (e) { return false; }
    });
  }
  // si riavvia solo quello che si è fermato qui: sui telefoni le animazioni decorative nascono già ferme (vedi leggero in build.py)
  var held = typeof WeakSet !== 'undefined' ? new WeakSet() : null;
  function pauseAll() { infinite().forEach(function (a) { try { if (a.playState === 'running') { a.pause(); if (held) held.add(a); } } catch (e) {} }); }
  function resumeAll() { infinite().forEach(function (a) { try { if (a.playState === 'paused' && (!held || held.has(a))) { a.play(); if (held) held.delete(a); } } catch (e) {} }); }
  function setCalm(on) { calm = on; root.classList.toggle('calm', on); if (on) pauseAll(); else resumeAll(); document.dispatchEvent(new CustomEvent('calm', { detail: on })); }
  function wake() { last = Date.now(); if (calm && !document.hidden) setCalm(false); }
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (ev) { document.addEventListener(ev, wake, { capture: true, passive: true }); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) setCalm(true); else { wake(); setTimeout(probe, 1200); } });
  function sweep() {
    if (document.hidden) return;
    var now = Date.now();
    if (!calm && now - last > IDLE) setCalm(true);
    else if (calm) pauseAll();   // le animazioni nate nel frattempo (un giocatore ha mosso) si fermano anche loro
    if (seen) Array.prototype.forEach.call(document.querySelectorAll(LEFTOVERS), function (n) {
      var t = seen.get(n); if (!t) seen.set(n, now); else if (now - t > STALE) n.remove();
    });
  }
  setInterval(sweep, 4000);
  return { wake: wake, setMode: setMode, probe: probe, get mode() { return mode(); }, get eco() { return eco; }, get calm() { return calm; }, get lastInput() { return last; } };
})();
