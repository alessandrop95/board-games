/* ===== Gattomina: carte disegnate da zero. Un solo muso di gatto, a due toni, con manto, occhi, bocca e accessorio
   diversi per ogni carta; lo stesso muso fa gli avatar. Le emoji (Noto di Google, licenza Apache 2.0) restano negli effetti. ===== */
var GMCards = (function () {
  var D = GMData;
  function src(code) { return 'img/e/' + code + '.webp'; }
  var INK = '#2b1a3d';
  // muso centrato in 0,0 (largo 120): f manto, d ombra, l muso chiaro; e occhi, m bocca, k disegno del manto
  function eye(x, e) {
    if (e === 'zzz') return '<path d="M' + (x - 11) + ' 2q11 10 22 0" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
    if (e === 'gioia') return '<path d="M' + (x - 11) + ' 7q11-13 22 0" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
    if (e === 'benda' && x > 0) return '<path d="M8-10h32c0 16-6 25-16 25S8 6 8-10z" fill="' + INK + '"/>';
    if (e === 'stella') return '<path d="M' + x + '-13l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="' + INK + '"/>';
    var big = e === 'tondi' ? 15 : 12.5, look = e === 'lato' ? 4 : 0;
    var o = '<ellipse cx="' + x + '" cy="3" rx="' + big + '" ry="' + (big + 1) + '" fill="#fff"/><ellipse cx="' + (x + look) + '" cy="4" rx="' + (e === 'tondi' ? 4.5 : 5.5) + '" ry="' + (e === 'tondi' ? 5 : 9.5) + '" fill="' + INK + '"/>';
    return e === 'ira' ? o + '<path d="M' + (x < 0 ? '-42-14L-8 0V-18z' : '42-14L8 0V-18z') + '" fill="var(--fd)"/>' : o;
  }
  function muso(f, d, l, e, m, k) {
    var o = '<g style="--fd:' + (e === 'ira' ? f : d) + '"><path d="M-62 8C-62-24-56-58-49-70-38-67-26-55-19-46-7-50 7-50 19-46 26-55 38-67 49-70 56-58 62-24 62 8 62 42 34 57 0 57S-62 42-62 8z" fill="' + f + '"/><path d="M0-49c7 0 13 1 19 3 7-9 19-21 30-24 7 12 13 46 13 78 0 34-28 49-62 49z" fill="' + d + '" opacity=".5"/>' +
      '<path d="M-46-56c6 4 13 10 18 17l-19 14c-1-11 0-22 1-31zM46-56c-6 4-13 10-18 17l19 14c1-11 0-22-1-31z" fill="' + l + '"/>';
    if (k === 'strisce') o += '<path d="M-4-49h8l-1 20h-6zM-20-45l8-2 3 14-5 2zM20-45l-8-2-3 14 5 2zM-62 8l20 3v6l-19 2zM62 8L42 11v6l19 2z" fill="' + d + '"/>';
    if (k === 'macchia') o += '<path d="M8-49C28-50 52-24 50 6 48 28 12 26 8 4z" fill="' + d + '"/>';
    o += '<ellipse cx="-13" cy="30" rx="17" ry="14" fill="' + l + '"/><ellipse cx="13" cy="30" rx="17" ry="14" fill="' + l + '"/>' + eye(-24, e) + eye(24, e);
    o += m === 'soffia' ? '<path d="M-22 28c10-7 34-7 44 0 0 18-9 28-22 28S-22 46-22 28z" fill="#7d1230"/><path d="M-17 26l5 13 6-14zM17 26l-5 13-6-14z" fill="#fff"/><path d="M-10 48c5-7 15-7 20 0-5 7-15 7-20 0z" fill="#ff8a9c"/>'
      : m === 'canta' ? '<ellipse cx="0" cy="40" rx="11" ry="13" fill="#7d1230"/><path d="M-8 47c4-5 12-5 16 0-4 6-12 6-16 0z" fill="#ff8a9c"/>'
      : m === 'giu' ? '<path d="M-9 41q9-9 18 0" stroke="' + INK + '" stroke-width="4" fill="none" stroke-linecap="round"/>'
      : '<path d="M-14 31q7 9 14 0 7 9 14 0" stroke="' + INK + '" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' + (m === 'lingua' ? '<path d="M2 36h13c2 16-14 17-13 0z" fill="#ff7a90"/>' : '');
    return o + '<path d="M-6 18h12l-6 8z" fill="#ff7a90"/><path d="M-34 28l-24-4M-34 35l-22 5M34 28l24-4M34 35l22 5" stroke="' + INK + '" stroke-width="2.500" stroke-linecap="round" opacity=".55"/></g>';
  }
  function at(x, y, k, h, r) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')' + (r ? ' rotate(' + r + ')' : '') + '">' + h + '</g>'; }
  function star(x, y, r, c) { return '<path d="M' + x + ' ' + (y - r) + 'l' + r * .3 + ' ' + r * .7 + ' ' + r * .7 + ' ' + r * .3 + '-' + r * .7 + ' ' + r * .3 + '-' + r * .3 + ' ' + r * .7 + '-' + r * .3 + '-' + r * .7 + '-' + r * .7 + '-' + r * .3 + ' ' + r * .7 + '-' + r * .3 + 'z" fill="' + c + '"/>'; }
  var F = { rosso: ['#f08a3c', '#cf5f1f', '#ffe3c2'], grigio: ['#93a0b8', '#66748f', '#eef1f7'], nero: ['#4a3b63', '#2f2344', '#cfc2e6'], bianco: ['#fff4e2', '#ecd0ab', '#ffffff'], crema: ['#f4cf95', '#d79d55', '#fff3dc'], blu: ['#6f8fd8', '#4763ae', '#e2eafc'], rosa: ['#f3a5b5', '#d66f88', '#ffe9ed'], verde: ['#8fc47a', '#5f984c', '#ecf7e4'] };
  function M(c, e, m, k) { return muso(F[c][0], F[c][1], F[c][2], e, m, k); }
  // per ogni carta: fondo (c1), colore pieno (c2), testo (ink) e disegno su un riquadro 200×170
  var LOOK = {
    bomba: { c1: '#ff6a4d', c2: '#a91f3c', ink: '#fff', art: function () {   // la mina con le orecchie
      return '<path d="M100 8l14 34 32-20-6 38 40-4-26 30 34 18-38 10 14 36-36-12-12 32-24-28-30 22 2-36-38 2 22-30-34-18 36-12-14-36 36 12z" fill="#ffc93c"/><path d="M62 78L56 34l34 22h20l34-22-6 44z" fill="#2b1a3d"/><circle cx="100" cy="100" r="50" fill="#2b1a3d"/><path d="M100 50a50 50 0 0 1 0 100z" fill="#160b22" opacity=".7"/>' +
        '<path d="M100 52C98 30 122 32 126 14" stroke="#fff4e2" stroke-width="6" fill="none" stroke-linecap="round"/>' + star(128, 12, 17, '#fff') + star(128, 12, 10, '#ff6a4d') +
        '<path d="M64 84l28 14c-4 12-24 12-28-14zM136 84l-28 14c4 12 24 12 28-14z" fill="#ffe14d"/><path d="M78 122q11 12 22 0 11 12 22 0" stroke="#fff4e2" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M82 126l5 9 6-7M118 126l-5 9-6-7" fill="#fff4e2"/>'; } },
    scatoletta: { c1: '#8fe3c4', c2: '#0f7a62', ink: '#fff', art: function () {
      return at(100, 74, 1.05, M('rosso', 'gioia', 'lingua', 'strisce')) + '<path d="M48 124h104v24c0 14-104 14-104 0z" fill="#d6dee8"/><path d="M100 124h52v24c0 7-26 11-52 11z" fill="#a4b1c4"/><path d="M48 134h104v12H48z" fill="#ff6a4d"/><ellipse cx="100" cy="124" rx="52" ry="13" fill="#eef3f8"/><ellipse cx="100" cy="124" rx="43" ry="9" fill="#f08a6c"/><path d="M80 122q8-6 16 0t16 0 12 0" stroke="#ffd0bd" stroke-width="4" fill="none" stroke-linecap="round"/>'; } },
    agguato: { c1: '#ffcf7a', c2: '#c4501b', ink: '#fff', art: function () {
      return at(100, 84, 1.12, M('nero', 'ira', 'giu')) + '<path d="M0 170v-34c10-12 24-8 28 2 4-20 28-22 34-4 8-16 30-14 34 4 8-18 32-16 36 2 8-14 26-12 32 2 8-12 26-10 36 2v26z" fill="#3f9a5a"/><path d="M0 170v-14c18-12 34-8 46 2 14-12 34-10 46 2 16-12 36-10 48 0 18-12 42-8 60 0v10z" fill="#287043"/>'; } },
    pisolino: { c1: '#b9c2ff', c2: '#4348b8', ink: '#fff', art: function () {
      return '<path d="M22 150c-6-50 32-78 78-78s84 28 78 78z" fill="#93a0b8"/><path d="M100 72c46 0 84 28 78 78h-78z" fill="#66748f" opacity=".6"/><path d="M178 146c14-34-14-46-26-34" stroke="#66748f" stroke-width="17" fill="none" stroke-linecap="round"/><rect x="8" y="142" width="184" height="22" rx="11" fill="#ff8f6b"/>' + at(76, 104, .82, M('grigio', 'zzz', '', 'strisce')) +
        '<path d="M126 52h20l-20 22h20M156 18h26l-26 28h26" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'; } },
    fusa: { c1: '#ffc2d4', c2: '#c22b6b', ink: '#fff', art: function () {
      return at(88, 80, 1.1, M('bianco', 'gioia', '', 'macchia')) + '<rect x="112" y="102" width="70" height="56" rx="7" fill="#8a4fd1"/><path d="M147 102h35v56h-35z" fill="#6a35ac"/><path d="M106 92h82v18h-82z" fill="#a56be8"/><path d="M141 92h13v66h-13z" fill="#ffd84a"/><path d="M147 92c-26-2-26-28-8-24 7 2 8 14 8 24 0-10 1-22 8-24 18-4 18 22-8 24z" fill="#ffd84a"/><path d="M26 34c-10-14-28 0-12 16l12 11 12-11c16-16-2-30-12-16z" fill="#ff4f7b"/>'; } },
    gomitolo: { c1: '#dcb8ff', c2: '#6f2fb8', ink: '#fff', art: function () {
      return at(78, 74, 1.02, M('crema', 'lato', '', 'strisce')) + '<circle cx="140" cy="118" r="42" fill="#ff6a4d"/><path d="M140 76a42 42 0 0 1 0 84z" fill="#d63f3a" opacity=".7"/><path d="M104 104c22-20 50-22 70-6M100 122c26-20 54-20 80-2M108 142c22-16 44-16 66-2M124 80c-14 24-12 54 4 76M152 78c12 22 14 52 0 78" stroke="#ffc9b8" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M104 140C76 172 52 128 22 156" stroke="#ff6a4d" stroke-width="7" fill="none" stroke-linecap="round"/>'; } },
    sfera: { c1: '#a5ecf2', c2: '#12708f', ink: '#fff', art: function () {
      return '<path d="M52 146h96l12 20H40z" fill="#8a4fd1"/><path d="M100 146h48l12 20h-60z" fill="#6a35ac"/><circle cx="100" cy="82" r="72" fill="#d9f7ff"/><path d="M100 10a72 72 0 0 1 0 144z" fill="#8fd6ea" opacity=".7"/>' + at(100, 88, .8, M('blu', 'tondi', '')) + '<path d="M46 62c5-15 15-25 28-31" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/>' + star(24, 30, 15, '#fff') + star(178, 24, 19, '#ffd84a') + star(180, 132, 12, '#fff'); } },
    soffio: { c1: '#ff9aa6', c2: '#c0152f', ink: '#fff', art: function () {
      return '<path d="M100 85L-6 40l0 26zM100 85L-6 118v26zM100 85l106-45v26zM100 85l106 33v26zM100 85L70-4h26zM100 85l30-89h-26z" fill="#fff" opacity=".4"/>' + at(100, 88, 1.34, M('rosso', 'ira', 'soffia', 'strisce')); } },
    pirata: { c1: '#a9c3f2', c2: '#1f4289', ink: '#fff', art: function () {
      return at(100, 98, 1.08, M('grigio', 'benda', '')) + '<path d="M36 88L112 80" stroke="#2b1a3d" stroke-width="5"/><path d="M24 62C40 14 70 4 100 18c30-14 60-4 76 44-48-14-104-14-152 0z" fill="#2b1a3d"/><path d="M100 18c30-14 60-4 76 44-24-7-50-10-76-10z" fill="#160b22"/><path d="M26 60c48-14 100-14 148 0" stroke="#ffd84a" stroke-width="6" fill="none"/><path d="M82 30l36 14M118 30L82 44" stroke="#fff4e2" stroke-width="6" stroke-linecap="round"/><path d="M100 24l4 7 8 1-6 6 2 8-8-4-8 4 2-8-6-6 8-1z" fill="#fff4e2"/><circle cx="160" cy="118" r="8" fill="none" stroke="#ffd84a" stroke-width="5"/>'; } },
    spaghetti: { c1: '#ffe08a', c2: '#c06a08', ink: '#fff', art: function () {
      return at(100, 70, 1.02, M('bianco', 'gioia', 'lingua', 'macchia')) + '<path d="M30 122c0-22 20-30 34-20 8-14 28-14 36-2 10-12 30-10 36 2 14-8 34 0 34 20z" fill="#ffd34d"/><path d="M44 118c6-14 26-14 30 0M72 116c6-16 30-16 34 0M104 118c6-14 30-14 34 0M136 118c4-10 20-10 24 0" stroke="#e39a1a" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="76" cy="104" r="10" fill="#c03a2a"/><circle cx="126" cy="106" r="10" fill="#c03a2a"/><path d="M22 120h156c-4 30-34 46-78 46s-74-16-78-46z" fill="#3a86c8"/><path d="M100 120h78c-4 30-34 46-78 46z" fill="#25629b"/>'; } },
    re: { c1: '#ffd9a0', c2: '#a8341f', ink: '#fff', art: function () {
      return '<path d="M20 170c4-40 40-52 80-52s76 12 80 52z" fill="#c0263a"/><path d="M100 118c40 0 76 12 80 52h-80z" fill="#8a1429"/><path d="M42 134c34-20 82-20 116 0l-12 18c-28-14-64-14-92 0z" fill="#fff4e2"/>' + at(100, 92, 1.04, M('crema', 'lato', '', 'strisce')) + '<path d="M62 48L54 6l26 18L100 0l20 24 26-18-8 42z" fill="#ffd84a"/><path d="M100 0l20 24 26-18-8 42h-38z" fill="#d99a14" opacity=".7"/><circle cx="80" cy="38" r="5" fill="#c0263a"/><circle cx="100" cy="36" r="6" fill="#3a86c8"/><circle cx="120" cy="38" r="5" fill="#c0263a"/>'; } },
    rapito: { c1: '#8d7be8', c2: '#2a1f70', ink: '#fff', art: function () {
      return '<path d="M74 50h52l38 120H36z" fill="#fff6a8" opacity=".75"/>' + at(100, 118, .84, M('nero', 'tondi', 'canta'), -10) + '<path d="M66 34c2-40 66-40 68 0z" fill="#a5ecf2"/><path d="M100 4c18 0 33 10 34 30h-34z" fill="#62bcd0"/><ellipse cx="100" cy="42" rx="76" ry="18" fill="#d6dee8"/><path d="M100 24c42 0 76 8 76 18s-34 18-76 18z" fill="#97a5bb"/><circle cx="52" cy="44" r="6" fill="#ff6a4d"/><circle cx="84" cy="50" r="6" fill="#ffd84a"/><circle cx="118" cy="50" r="6" fill="#ff6a4d"/><circle cx="150" cy="44" r="6" fill="#ffd84a"/>' + star(20, 98, 11, '#fff') + star(182, 92, 13, '#fff'); } },
    rockstar: { c1: '#cdf08a', c2: '#3a7d1c', ink: '#fff', art: function () {
      return at(84, 82, 1.06, M('rosa', 'stella', 'canta')) + '<path d="M54 38C46 8 62-4 74 14 78-8 98-8 98 14 112-4 126 8 114 38 96 28 72 28 54 38z" fill="#8a4fd1"/><g transform="rotate(38 142 118)"><rect x="136" y="34" width="13" height="70" rx="3" fill="#7a3a1a"/><rect x="131" y="20" width="23" height="20" rx="5" fill="#2b1a3d"/><path d="M118 104c-6-16 16-18 24-8 10-10 32-6 24 10-4 8 4 12 6 24 2 22-14 32-30 32s-32-10-30-32c2-12 10-16 6-26z" fill="#ff4f5e"/><circle cx="142" cy="126" r="11" fill="#2b1a3d"/><path d="M142 40v104" stroke="#fff4e2" stroke-width="2.500"/></g>'; } }
  };
  function art(t) { return '<div class="art"><svg viewBox="0 0 200 170" aria-hidden="true">' + LOOK[t].art() + '</svg></div>'; }
  function style(t) { var L = LOOK[t]; return '--c1:' + L.c1 + ';--c2:' + L.c2 + ';--ink:' + L.ink; }
  function html(id, cls, attrs) {
    var t = D.CARDS[id].t, T = D.TYPES[t];
    return '<div class="card k-' + T.k + ' t-' + t + ' ' + (cls || '') + '" data-c="' + id + '" style="' + style(t) + '" ' + (attrs || '') + '><div class="face">' +
      '<div class="ttl">' + T.n + '</div>' + art(t) + '<div class="txt"><b>' + T.s + '</b><span>' + T.txt + '</span></div>' +
      (T.k === 'cat' ? '<div class="combo" title="Si gioca in coppia">×2</div>' : '') + '</div></div>';
  }
  function typeHTML(t, cls) { var id = D.CARDS.filter(function (c) { return c.t === t; })[0].id; return html(id, cls).replace(/ data-c="\d+"/, ''); }
  function back(cls, attrs) {   // dorso: zampette e la mina con le orecchie
    var z = ''; for (var y = 0; y < 5; y++) for (var x = 0; x < 3; x++) z += '<g transform="translate(' + (24 + x * 38 + (y % 2) * 19) + ' ' + (20 + y * 34) + ')"><ellipse cy="5" rx="7" ry="6"/><circle cx="-8" cy="-3" r="3"/><circle cx="-3" cy="-7" r="3"/><circle cx="3" cy="-7" r="3"/><circle cx="8" cy="-3" r="3"/></g>';
    return '<div class="card back ' + (cls || '') + '" ' + (attrs || '') + '><div class="face"><svg viewBox="0 0 125 175" aria-hidden="true"><rect width="125" height="175" fill="#ff6a4d"/><g fill="#ff8f6b">' + z + '</g><circle cx="62" cy="88" r="43" fill="#fff4e2"/><g transform="translate(16 40) scale(.46)">' + LOOK.bomba.art().replace(/^<path[^>]*>/, '') + '</g></svg></div></div>';
  }
  var AV = [['rosso', '', '', 'strisce'], ['grigio', 'gioia', '', 'strisce'], ['nero', 'lato', ''], ['bianco', '', 'lingua', 'macchia'], ['blu', 'tondi', ''], ['crema', 'gioia', 'lingua', 'strisce'], ['rosa', 'lato', ''], ['verde', '', '', 'macchia']];
  function avatar(i, out) {
    var a = AV[i % AV.length];
    return '<svg class="avimg" viewBox="-70 -76 140 140" aria-hidden="true">' + (out ? '<path d="M-54 60C-60-30-50-72 0-72S60-30 54 60l-18-14-18 14L0 46l-18 14-18-14z" fill="#fff"/><path d="M-20-20h.01M20-20h.01" stroke="' + INK + '" stroke-width="16" stroke-linecap="round"/><ellipse cy="8" rx="9" ry="12" fill="' + INK + '"/>' : M(a[0], a[1], a[2], a[3])) + '</svg>';
  }
  function name(id) { return D.TYPES[D.CARDS[id].t].n; }
  function preload() { ['1f47b', '1f525', '1f4a5', '1f389', '1f3c6', '1f451', '1f4ab', '1f4a3'].forEach(function (c) { var im = new Image(); im.src = src(c); }); }
  return { html: html, typeHTML: typeHTML, back: back, avatar: avatar, name: name, src: src, preload: preload, LOOK: LOOK };
})();
