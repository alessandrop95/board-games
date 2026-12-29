/* ===== Ingressi e «tocca a te» =====
   html.lk-in per un secondo quando la schermata cambia davvero (pagina del gioco, sala d'attesa, partita): i pezzi entrano
   uno dopo l'altro (gli stili stanno in mondo.css e scena.css). Le pagine si ridisegnano spesso: se la schermata è la stessa
   l'ingresso non si ripete. Quando arriva il mio turno ci pensa scena.js. */
var Look = (function () {
  var root = document.documentElement, key = null, inT = null;
  function screen() { var A = window.App; if (!A) return ''; var d = A.screen === 'table' ? A.doc : null; return A.screen + '|' + (d ? (d.game && d.phase !== 'lobby' ? 'game' + (d.gid || '') : 'room') : A.screen === 'table' ? 'wait' : ''); }
  function off() { clearTimeout(inT); inT = null; root.classList.remove('lk-in'); }
  function changed() {
    var k = screen();
    if (k !== key) { key = k; off(); root.classList.add('lk-in'); root.setAttribute('data-dove', k.split('|')[1].indexOf('game') === 0 ? 'tavolo' : k.indexOf('table') === 0 ? 'sala' : 'inizio'); inT = setTimeout(off, 1000); }
    else if (inT) off();
  }
  function watch() {
    var app = document.getElementById('app'); if (!app || !window.MutationObserver) return;
    new MutationObserver(changed).observe(app, { childList: true }); changed();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
  return { screen: screen };
})();
