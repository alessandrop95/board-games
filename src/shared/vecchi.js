/* ===== iPhone fermi a iOS 15 (6s, 7, SE del 2016) =====
   Non conoscono le misure prese dal riquadro (cqw, cqh) né color-mix: le regole che li usano cadrebbero e le carte resterebbero
   senza grandezza. Solo su quei telefoni si riscrivono gli stili con misure e colori vicini, prima che la pagina si veda.
   Dentro una carta (.card, .uc) l'unità è la larghezza della carta, altrove quella dello schermo, tolti i margini (.94). */
(function () {
  var si = function (p, v) { return !!(window.CSS && CSS.supports && CSS.supports(p, v)); };
  var misure = !si('width', '1cqw'), colori = !si('color', 'color-mix(in srgb, red, blue)');
  if (!misure && !colori) return;
  function pari(s, i) { for (var d = 0; i < s.length; i++) { if (s[i] === '(') d++; else if (s[i] === ')' && !--d) return i; } return s.length - 1; }
  function parti(s) { for (var o = [], d = 0, q = '', i = 0; i < s.length; i++) { var c = s[i]; if (c === '(') d++; if (c === ')') d--; if (c === ',' && !d) { o.push(q); q = ''; } else q += c; } o.push(q); return o; }
  function mischia(s) {
    for (var i; (i = s.lastIndexOf('color-mix(')) >= 0;) {
      var f = pari(s, i), p = parti(s.slice(i + 10, f)), m = /^([^]*?)\s+([\d.]+)%\s*$/.exec(p[1] || ''), a = (m ? m[1] : p[1] || '').trim(), n = m ? +m[2] : 50, b = (p[2] || '').trim();
      s = s.slice(0, i) + (b === 'transparent' && n < 60 ? 'rgba(255,255,255,' + (n / 250).toFixed(2) + ')' : n >= 50 || b === 'transparent' ? a : b) + s.slice(f + 1);
    }
    return s;
  }
  function riscrivi(css) {
    if (misure && /\dcq[wh]/.test(css)) css = css.replace(/([^{};]*)\{([^{}]*)\}/g, function (t, sel, corpo) {
      if (!/\dcq[wh]/.test(corpo)) return t;
      var carta = /\.card[ .:>]|\.uc/.test(sel);
      return sel + '{' + corpo.split(';').map(function (d) {
        var dentro = carta && !/^\s*--/.test(d);
        return d.replace(/([\d.]+)cq([wh])/g, function (x, n, q) { return dentro ? 'calc(var(--cw,96px)*' + (n / 100).toFixed(4) + ')' : q === 'w' ? (n * .94).toFixed(2) + 'vw' : (n * .42).toFixed(2) + 'vh'; });
      }).join(';') + '}';
    });
    return colori && css.indexOf('color-mix(') >= 0 ? mischia(css) : css;
  }
  function passa() { document.querySelectorAll('style:not([data-v])').forEach(function (s) { s.setAttribute('data-v', ''); var a = s.textContent, b = riscrivi(a); if (b !== a) s.textContent = b; }); }
  // le carte di Unlock! prendono la larghezza dal posto in cui stanno: la si misura quando compaiono
  function carte() { document.querySelectorAll('.uc').forEach(function (e) { var w = e.offsetWidth; if (w && e._cw !== w) { e._cw = w; e.style.setProperty('--cw', w + 'px'); } }); }
  document.documentElement.classList.add('ios15'); passa();
  var att = 0, fai = function () { att = 0; passa(); if (misure) carte(); };
  new MutationObserver(function () { if (!att) att = requestAnimationFrame(fai); }).observe(document.documentElement, { childList: true, subtree: true });
})();
