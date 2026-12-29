// gioco: comuni
// Il ripiego per gli iPhone fermi a iOS 15 (src/shared/vecchi.js), provato sugli stili delle pagine già costruite di tutti i giochi:
// non deve restare niente che quei telefoni non capiscono (cqw, cqh, color-mix) e sugli altri telefoni non deve toccare nulla.
const fs = require('fs'), path = require('path'), vm = require('vm'), ROOT = path.join(__dirname, '../..');
const src = fs.readFileSync(path.join(ROOT, 'src/shared/vecchi.js'), 'utf8'); let ok = 0, ko = 0;
function t(nome, vero, x) { if (vero) ok++; else { ko++; console.log('NO  ' + nome + (x ? ' — ' + x : '')); } }
function gira(css, supports) {
  const st = { textContent: css, setAttribute() {} }, CSS = { supports }, classi = [];
  vm.runInNewContext(src, { window: { CSS }, CSS, requestAnimationFrame() {}, MutationObserver: function () { this.observe = () => {}; },
    document: { documentElement: { classList: { add: c => classi.push(c) } }, querySelectorAll: q => q[0] === 's' ? [st] : [] } });
  return { css: st.textContent, classi };
}
const nulla = () => false, tutto = () => true, conta = (s, c) => s.split(c).length - 1, senza = s => s.replace(/\/\*[^]*?\*\//g, '');

// casi piccoli
t('misura di schermo', gira('.a{width:50cqw}', nulla).css === '.a{width:47.00vw}');
t('altezza del riquadro', gira('.a{height:50cqh}', nulla).css === '.a{height:21.00vh}');
t('dentro una carta conta la carta', gira('.card .ttl{font-size:10cqw}', nulla).css === '.card .ttl{font-size:calc(var(--cw,96px)*0.1000)}');
t('la grandezza della carta viene dallo schermo', gira('.hand .card{--cw:clamp(72px, 21cqw, 104px)}', nulla).css === '.hand .card{--cw:clamp(72px, 19.74vw, 104px)}');
t('colore pieno', gira('.a{color:color-mix(in srgb, var(--pc) 70%, #fff)}', nulla).css === '.a{color:var(--pc)}');
t('colore di fondo', gira('.a{color:color-mix(in srgb, var(--pc, #555) 20%, #0b1f4a)}', nulla).css === '.a{color:#0b1f4a}');
t('velo trasparente', gira('.a{background:color-mix(in srgb, var(--tc) 30%, transparent)}', nulla).css === '.a{background:rgba(255,255,255,0.12)}');
const misto = '.a{width:50cqw;color:color-mix(in srgb, red 70%, blue)}';
t('telefoni di oggi: niente cambia', gira(misto, tutto).css === misto && !gira(misto, tutto).classi.length);
t('iOS 16.0: solo i colori', gira(misto, p => p === 'width').css === '.a{width:50cqw;color:red}');

// le pagine vere
const giochi = fs.readdirSync(ROOT).filter(d => d !== 'questionario' && fs.existsSync(path.join(ROOT, d, 'index.html')));
t('ci sono tutti i giochi', giochi.length >= 42, String(giochi.length));
for (const g of giochi) {
  const h = fs.readFileSync(path.join(ROOT, g, 'index.html'), 'utf8'), css = h.slice(h.indexOf('<style>') + 7, h.indexOf('</style>')), o = gira(css, nulla).css, p = senza(o);
  t(g + ': il ripiego è nella testa della pagina, dopo gli stili', h.indexOf('cq([wh])') > h.indexOf('</style>') && h.indexOf('cq([wh])') < h.indexOf('</head>'));
  t(g + ': niente misure o colori sconosciuti', !/\dcq[whi]|color-mix\(/.test(p), (p.match(/.{40}(\dcq[whi]|color-mix\().{30}/) || [''])[0]);
  t(g + ': regole intere', conta(o, '{') === conta(css, '{') && conta(o, '}') === conta(css, '}') && conta(p, '(') === conta(p, ')') && !/NaN|undefined/.test(p));
}
console.log('Ripiego per iOS 15: ' + ok + ' prove superate, ' + ko + ' fallite'); process.exit(ko ? 1 : 0);
