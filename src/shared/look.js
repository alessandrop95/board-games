/* ===== Aspetto e movimento comuni a tutti i giochi =====
   Ogni gioco tiene i suoi colori, caratteri e disegni; qui sta il modo in cui le parti comuni sono fatte e si
   muovono: pulsanti, riquadri, finestre, sala d'attesa, ingresso nella pagina, «tocca a te».
   Movimento: solo animazioni BREVI, su transform e opacity (le fa la scheda grafica senza ridisegnare), e solo
   quando succede qualcosa: si entra in una schermata, si apre una finestra, arriva il turno. Niente gira
   all'infinito, così il telefono riposa. Con «riduci movimento» o il risparmio batteria (calm.js) non si muove niente.
   Fuori: i giochi con pulsanti illustrati a modo loro (BESPOKE) tengono i propri. */
var Look = (function () {
  var root = document.documentElement, meta = document.querySelector('meta[name="pp-build"]'), game = meta ? meta.getAttribute('data-game') : '';
  var BESPOKE = ['gattomina', 'polvere-e-piombo', 'presagio'];
  var EASE = 'cubic-bezier(.2,.9,.25,1)';
  var CSS = [
    // riquadri: una superficie sola, niente vetro sfocato (dietro c'è uno sfumato: non si vedeva, ma costava)
    '.panel{border-radius:24px;border:0;padding:20px;-webkit-backdrop-filter:none;backdrop-filter:none;box-shadow:inset 0 0 0 1px rgba(255,255,255,.07),0 24px 40px -32px rgba(0,0,0,.7)}',
    '.panel h2,.sheet h2{letter-spacing:-.015em}',
    '.lobby .panel .kit-status,.lobby .panel .cx-start{background:rgba(255,255,255,.055);box-shadow:none;border:0;border-radius:18px}',
    '.lobby{gap:18px;padding-top:12px}.lobby .field{border-radius:14px;min-height:50px}',
    // chi arriva vuole giocare: prima il nome e «Apri un tavolo», poi i tavoli degli altri
    '.lobby .grid2>.panel[style*="order"]{order:1!important}',
    '.hero{border:0!important;border-radius:30px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.12),0 28px 44px -34px rgba(0,0,0,.8)}',
    '.hero h1{letter-spacing:-.025em;text-wrap:balance}.hero .kicker{letter-spacing:.03em;text-transform:none;font-size:14px}',
    '@media(max-width:819px){.hero .tag,.hero p.tag{font-size:15.5px;line-height:1.45;font-weight:600}}',
    '@media(max-width:600px){.vis-pick .kit-choice>span>span{display:none}.vis-pick .kit-choice{align-items:center}}',
    // finestre: salgono morbide, lo sfondo si scurisce senza sfocare
    '.sheet{border-radius:28px 28px 0 0;border-left:0;border-right:0}@media(min-width:700px){.sheet{border-radius:28px;border:0}}',
    '.kit-sheet{border-radius:26px 26px 0 0}@media(min-width:640px){.kit-sheet{border-radius:26px}}',
    '.kit-back{-webkit-backdrop-filter:none;backdrop-filter:none}',
    '.toast{-webkit-backdrop-filter:none;backdrop-filter:none;border-radius:16px}',
    '.gv-prompt{-webkit-backdrop-filter:none;backdrop-filter:none;border-radius:18px}',
    '.btn,.iconbtn,.chip,.seat,.trow{-webkit-tap-highlight-color:transparent}'
  ];
  var FLAT = [
    // pulsanti: un colore pieno e un'ombra leggera al posto del rilievo a caramella
    '.btn{border-radius:16px;background:var(--gold,var(--k-accent));box-shadow:0 10px 18px -12px rgba(0,0,0,.65);font-weight:800;letter-spacing:-.005em;transition:transform .16s ' + EASE + ',filter .16s}',
    '.btn.small{border-radius:12px}.btn.ghost{box-shadow:inset 0 0 0 1px rgba(255,255,255,.17)}',
    '.btn.red{box-shadow:0 10px 18px -12px rgba(0,0,0,.65)}',
    '.btn:not(:disabled):active{transform:scale(.965);box-shadow:none}',
    '@media(hover:hover){.btn:not(:disabled):hover{filter:brightness(1.07)}}'
  ];
  var MOVE = [
    '@media(prefers-reduced-motion:no-preference){',
    'html:not(.eco) .iconbtn,html:not(.eco) .chip,html:not(.eco) .snd-btn{transition:transform .16s ' + EASE + '}html:not(.eco) :is(.iconbtn,.chip,.snd-btn):active{transform:scale(.93)}',
    // ingresso in una schermata, una volta sola
    'html.lk-in .hero .hero-txt>*{animation:lk-up .55s ' + EASE + ' backwards}html.lk-in .hero .hero-txt>:nth-child(2){animation-delay:.05s}html.lk-in .hero .hero-txt>:nth-child(3){animation-delay:.1s}',
    'html.lk-in .hero-art>*{animation:lk-art .7s cubic-bezier(.2,1.15,.3,1) backwards .08s}',
    'html.lk-in .lobby .panel{animation:lk-up .5s ' + EASE + ' backwards .14s}html.lk-in .lobby .panel~.panel{animation-delay:.2s}',
    'html.lk-in .seats>*{animation:lk-up .4s ' + EASE + ' backwards}' + [2, 3, 4, 5, 6].map(function (n) { return 'html.lk-in .seats>:nth-child(' + n + '){animation-delay:' + (n - 1) * 45 + 'ms}'; }).join(''),
    'html.lk-in .gv-pl>*{animation:lk-up .42s ' + EASE + ' backwards}' + [2, 3, 4, 5, 6].map(function (n) { return 'html.lk-in .gv-pl>:nth-child(' + n + '){animation-delay:' + (n - 1) * 45 + 'ms}'; }).join(''),
    'html.lk-in .gv-mid{animation:lk-up .5s ' + EASE + ' backwards .12s}html.lk-in .gv-me{animation:lk-up .5s ' + EASE + ' backwards .2s}',
    '@keyframes lk-up{from{transform:translateY(18px);opacity:0}}@keyframes lk-art{from{translate:0 26px;scale:.9;opacity:0}}',
    // finestre e messaggi
    '.sheet-back:not(.still) .sheet,.kit-sheet{animation:lk-sheet .4s ' + EASE + '}@keyframes lk-sheet{from{transform:translateY(46px);opacity:0}}',
    // «tocca a te»: un'onda sola che parte dalla barra delle istruzioni
    'html.lk-turn .gv-prompt{animation:lk-turn .95s ' + EASE + '}@keyframes lk-turn{0%{transform:scale(.985);outline:3px solid var(--gold,var(--k-accent));outline-offset:0}35%{transform:scale(1.012)}100%{transform:none;outline:3px solid transparent;outline-offset:16px}}',
    // dalla copertina nella home alla pagina del gioco
    '.hero{view-transition-name:cover}',
    '::view-transition-group(cover){animation-duration:.42s;animation-timing-function:' + EASE + '}::view-transition-old(root),::view-transition-new(root){animation-duration:.24s}',
    '}',
    '@media(prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}'
  ];
  var st = document.createElement('style'); st.id = 'look-css';
  st.textContent = CSS.concat(BESPOKE.indexOf(game) < 0 ? FLAT : []).join('\n') + '\n' + MOVE.join('');
  document.head.appendChild(st);

  /* La schermata cambia (home del gioco, sala d'attesa, partita): per un attimo html.lk-in fa entrare i pezzi.
     Le pagine si ridisegnano spesso: se la schermata è la stessa l'ingresso non si ripete. */
  var key = null, inT = null, mine = false, turnT = null;
  function screen() { var A = window.App; if (!A) return ''; var d = A.screen === 'table' ? A.doc : null; return A.screen + '|' + (d ? (d.game && d.phase !== 'lobby' ? 'game' + (d.gid || '') : 'room') : A.screen === 'table' ? 'wait' : ''); }
  function off() { clearTimeout(inT); inT = null; root.classList.remove('lk-in'); }
  function changed() {
    var k = screen();
    if (k !== key) { key = k; off(); root.classList.add('lk-in'); inT = setTimeout(off, 1000); }
    else if (inT) off();
    turn();
  }
  function turn() {
    var d = window.App && App.doc, now = !!(window.Awake && Awake.mine && Awake.mine(d));
    if (now && !mine) { clearTimeout(turnT); root.classList.remove('lk-turn'); void root.offsetWidth; root.classList.add('lk-turn'); turnT = setTimeout(function () { root.classList.remove('lk-turn'); }, 1000); }
    mine = now;
  }
  function watch() {
    var app = document.getElementById('app'); if (!app || !window.MutationObserver) return;
    new MutationObserver(changed).observe(app, { childList: true }); changed();
    if (window.Net && Net.onState) Net.onState(function () { setTimeout(turn, 0); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
  return { screen: screen };
})();
