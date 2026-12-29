/* I manifesti, terza parte. */
M.citadels = { f: 'Cinzel', w: 900, d: function (P) {
  P.sky([[0, '#1a1038'], [.45, '#4a2476'], [.75, '#b0487a'], [1, '#3a1230']]); P.stars(70, 0, 0, 600, 400, '#ffe9c4', 1.6); P.rays(300, 380, 900, 26, '#ffcf6a', .1, .06); P.shade(P.all(), '#ffd98a', [300, 380, 40, 420], .75, 0, { rad: true });
  // torri in tre piani di profondità
  function tw(x, y, w, col, dark, lite, roof) { var b = rect(x, y, w, 860 - y); P.fill(b, col); P.shade(b, dark, [x + w * .15, 0, x + w, 0], 0, 1); P.shade(b, lite, [x, 0, x + w * .5, 0], .6, 0); var r; if (roof === 't') { r = poly([[x - w * .14, y], [x + w / 2, y - w * 1.15], [x + w * 1.14, y]]); P.fill(r, '#c43a4e'); P.shade(r, '#3a0a2a', [x + w * .2, 0, x + w * 1.1, 0], 0, 1); P.line('M' + (x + w / 2) + ' ' + (y - w * 1.15) + 'v-20', '#ffd66b', 4); } else if (roof === 'd') { r = path('M' + (x - 4) + ' ' + y + ' Q' + (x - 6) + ' ' + (y - w * .8) + ' ' + (x + w / 2) + ' ' + (y - w * .95) + ' Q' + (x + w + 6) + ' ' + (y - w * .8) + ' ' + (x + w + 4) + ' ' + y + 'Z'); P.fill(r, '#2f7f8a'); P.shade(r, '#0a2434', [x, 0, x + w, 0], 0, 1); P.line('M' + (x + w / 2) + ' ' + (y - w * .95) + 'v-18', '#ffd66b', 4); } else for (var i = 0; i < 4; i++) P.fill(rect(x + i * w / 3.5, y - 13, w / 7, 15), col);
    for (var yy = y + 26, k = 0; yy < 790; yy += 44, k++) for (var c = 0; c < Math.max(1, Math.floor(w / 34)); c++) if (P.rand() > .35) { var wx = x + (c + .5) * w / Math.max(1, Math.floor(w / 34)); P.fill(path('M' + (wx - 5) + ' ' + (yy + 16) + 'v-10q5 -9 10 0v10Z'), '#ffdf8a'); } }
  [[20, 470, 60, 't'], [104, 520, 70, ''], [196, 452, 54, 'd'], [330, 470, 58, 't'], [410, 506, 74, ''], [508, 460, 62, 'd']].forEach(function (t) { tw(t[0], t[1], t[2], '#7a3f86', '#2a1040', '#e88fa0', t[3]); });
  [[-20, 600, 84, ''], [76, 580, 66, 't'], [150, 640, 92, ''], [400, 610, 80, 'd'], [490, 590, 70, 't'], [560, 640, 80, '']].forEach(function (t) { tw(t[0], t[1], t[2], '#4a2a6a', '#140824', '#c86a90', t[3]); });
  tw(240, 520, 120, '#33204f', '#0c0518', '#a85a86', 't'); P.fill('M268 820 V742 Q300 700 332 742 V820Z', '#0c0518');
  // corona
  P.at(300, 330, 0, 1.15, function () { var c = path('M-118 52 L-134 -44 L-72 6 L-44 -78 L0 -6 L44 -78 L72 6 L134 -44 L118 52Z'); P.shadow(c, 0, 14, 34, '#1a0626', .6); P.fill(c, '#ffc83a'); P.shade(c, '#8a3a10', [-30, -60, 110, 70], 0, 1); P.shade(c, '#fff6c8', [-130, -60, -40, 40], .9, 0); var b = rect(-120, 44, 240, 34, 8); P.fill(b, '#e8a020'); P.shade(b, '#6a2408', [-60, 0, 120, 0], 0, 1); [[-134, -50, 11], [-44, -86, 13], [44, -86, 13], [134, -50, 11]].forEach(function (d) { P.fill(circle(d[0], d[1], d[2]), '#fff0b8'); P.shade(circle(d[0], d[1], d[2]), '#c06a14', [d[0] - 4, d[1] - 6, d[0] + 10, d[1] + 12], 0, 1); }); [[-72, '#e23b52'], [0, '#3aa0e8'], [72, '#3fbf7a']].forEach(function (g) { P.fill(ngon(g[0], 61, 12, 4), g[1]); P.shade(ngon(g[0], 61, 12, 4), '#000000', [g[0] - 6, 52, g[0] + 10, 72], 0, .7); }); });
}, t: function (P) { P.title(['Citadels'], { f: this.f, w: 900, y: 46, c: '#ffe2a0', wide: 520, max: 130, sh: '#1a0626', sx: 4, sy: 6 }); } };

M.costellazioni = { f: 'Federo', d: function (P) {
  P.sky([[0, '#050720'], [.5, '#16205c'], [.82, '#4b4a9a'], [1, '#0a0c2c']]); var cx = 190, cy = 372;
  for (var i = 0; i < 26; i++) { var r = 60 + i * 26, a0 = P.rand() * TAU, a1 = a0 + .7 + P.rand() * 1.9; P.line(sectorLine(cx, cy, r, a0, a1), i % 4 ? '#8fa2f0' : '#ffd98a', 1.4 + P.rand() * 1.4, .2 + P.rand() * .28); }
  P.stars(150, 0, 0, 600, 640, '#ffffff', 2); P.shade(P.all(), '#7f6fd8', [300, 700, 300, 420], .7, 0);
  // costellazione della balena
  var S = [[96, 420], [168, 356], [270, 336], [372, 362], [440, 432], [512, 380], [548, 316], [566, 414], [440, 432], [330, 470], [196, 474], [96, 420]], d = 'M' + S.map(function (p) { return p.join(' '); }).join('L'); P.fill(d + 'Z', '#ffd98a', .1); P.line(d, '#ffd98a', 3.4, .95); P.line('M168 356L196 474M270 336L330 470M372 362L330 470', '#ffd98a', 1.8, .5);
  S.slice(0, 11).forEach(function (p, i) { P.glow(p[0], p[1], 34, '#ffe9b8', .7); P.fill(star(p[0], p[1], i % 3 ? 13 : 20, i % 3 ? 3.4 : 5, 4), '#fff8e0'); }); P.fill(circle(150, 412, 6), '#fff8e0');
  // collina, astronoma e telescopio
  var h = path('M-10 700 Q160 610 330 668 T610 640 V840 H-10Z'); P.fill(h, '#0d1038'); P.shade(h, '#6a68c8', [120, 630, 180, 740], .7, 0); var h2 = path('M-10 770 Q220 700 420 760 T610 742 V840 H-10Z'); P.fill(h2, '#060820');
  P.line('M346 668 L322 744 M352 668 L356 748 M356 668 L388 742', '#05061c', 6); P.at(352, 656, -38, 1, function () { var t = rect(-34, -13, 132, 26, 5); P.fill(t, '#d9a23c'); P.shade(t, '#3a1a10', [0, -12, 0, 14], 0, 1); P.fill(rect(88, -18, 20, 36, 4), '#f6d68a'); P.fill(rect(-52, -7, 22, 14, 3), '#0a0c2c'); });
  var p = join(circle(292, 590, 17), path('M278 612 Q292 602 308 612 L316 636 L344 652 L340 662 L312 652 L322 706 Q290 716 262 700Z')); P.shade(P.all(), '#a99cf5', [292, 640, 10, 130], .6, 0, { rad: true }); P.fill(p, '#05061c'); P.fill('M272 588 Q276 566 296 568 Q312 572 312 586Z', '#ff8a5c');
}, t: function (P) { P.title(['Costellazioni'], { f: this.f, y: 50, c: '#ffe9b8', wide: 530, max: 120 }); } };
function sectorLine(x, y, r, a0, a1) { var p = new Path2D(); p.arc(x, y, r, a0, a1); return p; }

M.disegna = { f: 'Grandstander', w: 900, d: function (P) {
  P.sky([[0, '#ff7a5c'], [.55, '#f0457a'], [1, '#5a1a7a']]); P.shade(P.all(), '#ffd36a', [90, 200, 20, 480], .8, 0, { rad: true });
  // foglio
  P.at(270, 520, -6, 1, function () { var f = rect(-216, -196, 452, 440, 16); P.shadow(f, 14, 24, 34, '#3a0a4a', .5); P.fill(f, '#fffaf0'); P.shade(f, '#e8a878', [-60, -196, 230, 260], 0, .7); });
  // la linea che diventa disegno: una casa, un sole, un'onda
  var L = 'M96 668 Q120 622 150 650 T206 650 T262 646 L262 560 L236 562 L316 484 L396 548 L370 552 L372 640 L326 642 L324 592 L294 594 L296 642 L262 646'; P.line(L, '#3b2a8c', 9);
  var s = circle(178, 456, 40); P.fill(s, '#ffc42e'); P.shade(s, '#ff6a3c', [160, 430, 210, 500], 0, .95); P.line(s, '#3b2a8c', 7); for (var i = 0; i < 9; i++) { var t = i / 9 * TAU + .2; P.line('M' + (178 + Math.cos(t) * 54) + ' ' + (456 + Math.sin(t) * 54) + ' L' + (178 + Math.cos(t) * 72) + ' ' + (456 + Math.sin(t) * 72), '#3b2a8c', 7); }
  P.fill(poly([[244, 558], [316, 488], [388, 546]]), '#f0457a', .8);
  // matita gigante
  P.at(392, 548, 38, 1, function () { var w = 74, b = rect(-w / 2, -470, w, 420); P.shadow(join(b, poly([[-w / 2, -50], [w / 2, -50], [0, 66]])), 18, 20, 26, '#2a0638', .5); P.fill(b, '#ffc42e'); P.fill(rect(-w / 2, -470, w * .3, 420), '#ffdf70'); P.fill(rect(w * .18, -470, w * .32, 420), '#e8891c'); P.shade(b, '#7a2a10', [0, 0, w / 2, 0], 0, .7); var c = poly([[-w / 2, -52], [-w * .2, -44], [0, -54], [w * .2, -44], [w / 2, -52], [0, 66]]); P.fill(c, '#ffe0b0'); P.shade(c, '#b0602a', [-6, 0, w / 2, 0], 0, .9); P.fill(poly([[-11, 34], [11, 34], [0, 66]]), '#3b2a8c'); });
  [[70, 300, '#fffaf0', 9], [508, 700, '#ffd36a', 10], [540, 306, '#fffaf0', 6], [60, 740, '#ffd36a', 6]].forEach(function (d) { P.fill(circle(d[0], d[1], d[3]), d[2]); });
}, t: function (P) { P.title(['Disegna', 'e indovina'], { f: this.f, w: 900, y: 40, c: '#fffaf0', wide: 500, max: 118, lh: .86, cap: .74, sh: '#5a1a7a', sx: 4, sy: 6 }); } };

M.eco = { f: 'Fredoka', w: 700, d: function (P) {
  P.sky([[0, '#3a2a9a'], [.6, '#6a3ab8'], [1, '#1c1250']]); var x = 300, y = 520; for (var i = 9; i > 0; i--) { P.fill(circle(x, y, 60 + i * 44), i % 2 ? '#5a3cc0' : '#4a2fa8', .9); P.shade(ring(x, y, 60 + i * 44, 16 + i * 44), '#ff8fa8', [x - 200, y - 200, x + 100, y + 200], i % 2 ? .55 : .2, 0); }
  // orecchio
  P.at(300, 520, 6, 1.12, function () { var o = path('M-30 156 C-86 150 -72 92 -84 40 C-98 -20 -112 -58 -92 -106 C-70 -160 14 -176 66 -140 C122 -100 116 -18 78 32 C52 66 48 92 34 124 C22 150 -2 160 -30 156Z'); P.shadow(o, 16, 22, 30, '#120638', .55); P.fill(o, '#ff9a7a'); P.shade(o, '#a8245a', [-40, -120, 100, 130], 0, 1); P.shade(o, '#ffe3c0', [-100, -130, -20, 0], .85, 0); var n = path('M-50 -40 C-56 -100 -8 -128 34 -106 C78 -80 66 -22 34 8 C10 30 6 52 -6 84 C-14 104 -34 98 -34 78'); P.line(n, '#8a1a4e', 20); P.line(n, '#5a0a3a', 9); P.fill('M-20 -34 C-20 -66 24 -74 32 -44 C38 -16 8 -6 -4 10 C-16 26 -34 14 -26 -4 C-22 -14 -20 -20 -20 -34Z', '#6a1040'); });
  // fumetti: due uguali che si annullano, uno unico
  function b(x, y, w, h, col, dark, flip, txt, tc, x2) { var p = path('M' + (x - w / 2 + 22) + ' ' + (y - h / 2) + ' h' + (w - 44) + ' q22 0 22 22 v' + (h - 44) + ' q0 22 -22 22 h' + (flip ? -(w * .18) : -(w * .62)) + ' l' + (flip ? '10 30 l-46 -30' : '-34 30 l4 -30') + ' H' + (x - w / 2 + 22) + ' q-22 0 -22 -22 v' + (-(h - 44)) + ' q0 -22 22 -22Z'); P.shadow(p, 8, 12, 16, '#120638', .45); P.fill(p, col); P.shade(p, dark, [x - w * .1, y - h / 2, x + w / 2, y + h / 2], 0, .7); P.text(txt, x, y + 11, 34, 'Fredoka', tc, { w: 700 }); if (x2) P.line('M' + (x - w / 2 + 12) + ' ' + (y + 6) + ' L' + (x + w / 2 - 12) + ' ' + (y - 8), '#ff5a6e', 9); }
  b(118, 330, 150, 72, '#fff6e6', '#c98ab0', 0, 'mare', '#3a2a9a', 1); b(474, 312, 150, 72, '#fff6e6', '#c98ab0', 1, 'mare', '#3a2a9a', 1); b(476, 712, 160, 78, '#ffd04a', '#f0703a', 1, 'onda', '#3a1a5a');
}, t: function (P) { P.title(['Senza eco'], { f: this.f, w: 700, y: 46, c: '#fff6e6', wide: 510, max: 124, sh: '#ff6a7a', sx: 0, sy: 6 }); } };

M.emoji = { f: 'Sansita Swashed', w: 900, d: function (P) {
  P.sky([[0, '#2a0410'], [.6, '#6a0a22'], [1, '#1c0208']]); P.shade(P.all(), '#ffd98a', [300, 470, 30, 360], .9, 0, { rad: true }); P.fill(poly([[300, 60], [560, 700], [40, 700]]), '#fff0c0', .12);
  var pal = rect(0, 676, 600, 140); P.fill(pal, '#b8662a'); P.shade(pal, '#3a1208', [0, 680, 0, 800], 0, 1); for (var i = -9; i <= 9; i++) P.line('M' + (300 + i * 40) + ' 676 L' + (300 + i * 74) + ' 810', '#6a2c10', 3, .7); P.fill(ellipse(300, 716, 210, 26), '#ffe9b0', .55);
  // maschera: metà ride, metà piange
  var f = circle(300, 480, 172); P.shadow(f, 10, 24, 36, '#1c0208', .6); P.fill(f, '#ffc931'); P.clip(f, function () { P.fill(rect(300, 300, 200, 400), '#4f8fe8'); }); P.shade(f, '#c2410c', [230, 360, 300, 700], 0, .9); P.shade(sector(300, 480, 172, -Math.PI / 2, Math.PI / 2), '#12205a', [330, 340, 440, 660], 0, 1); P.shade(f, '#fff8d8', [170, 340, 270, 470], .9, 0);
  P.line('M206 440 Q232 402 262 440', '#4a1508', 15); P.line('M340 424 Q366 408 398 430', '#0c1440', 13); P.fill(ellipse(370, 456, 17, 21), '#0c1440'); P.fill(circle(376, 449, 6), '#ffffff'); var t = path('M372 486 Q344 536 372 548 Q402 536 372 486Z'); P.fill(t, '#c8f0ff'); P.shade(t, '#3f8fe0', [356, 500, 392, 556], 0, .9);
  P.fill('M196 512 Q222 604 300 606 L300 512Z', '#5a0f14'); P.fill('M214 520 L300 520 L300 540 L226 540Z', '#fffaf0'); P.fill('M238 584 Q264 560 300 566 L300 606 Q262 606 238 584Z', '#ff6a5a'); P.line('M300 582 Q352 520 402 584', '#0c1440', 14); P.line('M300 308 V652', '#fff8d8', 4, .8);
  // sipario
  [[0, 1], [600, -1]].forEach(function (s) { for (var k = 0; k < 4; k++) { var x0 = s[0] + s[1] * (k * 34 - 8), w = 42, p = path('M' + x0 + ' -10 H' + (x0 + s[1] * w) + ' Q' + (x0 + s[1] * (w + 14 - k * 4)) + ' 420 ' + (x0 + s[1] * (w - k * 13)) + ' 820 H' + (x0 - s[1] * k * 11) + ' Q' + (x0 + s[1] * 4) + ' 420 ' + x0 + ' -10Z'); P.fill(p, '#d4203c'); P.shade(p, '#3a0210', [x0, 0, x0 + s[1] * w, 0], .1, 1); P.shade(p, '#ff8a8a', [x0, 0, x0 + s[1] * w * .5, 0], .5, 0); } });
  for (i = 0; i < 7; i++) { var vx = i * 100, v = path('M' + (vx - 54) + ' -10 H' + (vx + 54) + ' V20 Q' + vx + ' 72 ' + (vx - 54) + ' 20Z'); P.fill(v, '#b8142e'); P.shade(v, '#3a0210', [vx - 40, 0, vx + 54, 0], 0, 1); P.line('M' + (vx - 54) + ' 20 Q' + vx + ' 72 ' + (vx + 54) + ' 20', '#ffc931', 5); }
}, t: function (P) { P.title(['Emoji in scena'], { f: this.f, w: 900, y: 96, c: '#fff3cf', wide: 470, max: 104, sh: '#3a0210', sx: 3, sy: 5 }); } };

M.flip7 = { f: 'Luckiest Guy', d: function (P) {
  P.sky([[0, '#2a0f7a'], [.5, '#8a1fb0'], [1, '#ff4f8a']]); P.rays(300, 500, 1000, 24, '#ff7ad0', .28, .1); P.shade(P.all(), '#1a0850', [300, 500, 240, 640], 0, .9, { rad: true });
  [[102, 420, -24, '#3fc9e8', '0'], [500, 372, 22, '#ff8a3c', '12'], [84, 640, 14, '#6ad05a', '4'], [520, 634, -16, '#ff5a6e', '9']].forEach(function (c) { P.card(c[0], c[1], 118, c[2], '#fffaf0', function () { P.fill(rect(8, 8, 84, 134, 6), c[3]); P.shade(rect(8, 8, 84, 134, 6), '#2a0f5a', [20, 10, 90, 150], 0, .85); P.text(c[4], 50, 98, 66, 'Luckiest Guy', '#fffaf0'); }, { sh: '#1a0640' }); });
  // il sette luminoso
  var s = path('M150 336 H452 V420 L322 748 H212 L338 432 H150Z'); P.shadow(s, 14, 24, 32, '#1a0640', .7); P.fill(s, '#ffc42e'); P.shade(s, '#ff5a2a', [200, 340, 420, 760], 0, 1); P.shade(s, '#fff8d0', [150, 336, 240, 430], .95, 0); P.line(s, '#fffaf0', 9); P.line(s, '#c21a5a', 3);
  [[172, 360], [214, 360], [256, 360], [298, 360], [340, 360], [382, 360], [426, 362], [424, 404], [172, 402], [214, 404], [256, 404], [298, 404], [340, 406], [372, 440], [356, 482], [339, 524], [322, 566], [306, 608], [289, 650], [272, 692], [246, 722]].forEach(function (b) { P.glow(b[0], b[1], 24, '#fff6c0', .7); P.fill(circle(b[0], b[1], 7.5), '#fffbe6'); });
  [[70, 290, 26], [536, 520, 22], [306, 292, 16], [60, 540, 14], [450, 740, 18]].forEach(function (b) { P.fill(star(b[0], b[1], b[2], b[2] * .42, 5), '#ffe14a'); });
}, t: function (P) { P.title(['Flip 7'], { f: this.f, y: 48, c: '#fffaf0', wide: 460, max: 190, cap: .74, sh: '#ff3f7f', sx: 5, sy: 8 }); } };

M.forziere = { f: 'Pirata One', d: function (P) {
  P.sky([[0, '#081c26'], [.5, '#17505c'], [.76, '#4f9a90'], [1, '#04141c']]); P.fill(circle(300, 392, 186), '#f6edc8'); P.shade(circle(300, 392, 186), '#d98a4a', [300, 250, 300, 600], 0, .9); P.shade(P.all(), '#f6edc8', [300, 392, 170, 480], .55, 0, { rad: true });
  P.fill(circle(238, 340, 26), '#e2c88a', .5); P.fill(circle(372, 300, 18), '#e2c88a', .5); P.fill(circle(330, 262, 10), '#e2c88a', .5);
  P.cloud(80, 470, 1, '#2c6a70', '#0a2a34', .95); P.cloud(540, 440, .9, '#2c6a70', '#0a2a34', .95);
  // galeone
  [[214, 610, 258], [312, 610, 220], [410, 610, 286]].forEach(function (m) { P.line('M' + m[0] + ' ' + m[1] + ' V' + m[2], '#1c1014', 9); });
  function vela(x, y, w, h, c) { var p = path('M' + (x - w / 2) + ' ' + y + ' Q' + (x + w * .1) + ' ' + (y + 14) + ' ' + (x + w / 2) + ' ' + y + ' Q' + (x + w * .72) + ' ' + (y + h * .55) + ' ' + (x + w * .5) + ' ' + (y + h) + ' Q' + (x + w * .06) + ' ' + (y + h - 16) + ' ' + (x - w / 2) + ' ' + (y + h) + ' Q' + (x - w * .3) + ' ' + (y + h * .5) + ' ' + (x - w / 2) + ' ' + y + 'Z'); P.fill(p, c); P.shade(p, '#2a0610', [x - w * .1, y, x + w * .6, y + h], 0, 1); P.shade(p, '#ffc9a0', [x - w / 2, y, x - w * .1, y + h * .3], .7, 0); }
  vela(212, 290, 104, 84, '#c9342c'); vela(210, 390, 126, 104, '#c9342c'); vela(312, 254, 118, 96, '#d9423a'); vela(312, 366, 146, 130, '#d9423a'); vela(410, 316, 98, 80, '#c9342c'); vela(412, 410, 118, 92, '#c9342c');
  P.at(312, 430, 0, .5, function () { P.fill(path('M0 -50 C44 -50 58 -14 50 14 C46 28 32 30 32 48 H-32 C-32 30 -46 28 -50 14 C-58 -14 -44 -50 0 -50Z'), '#f6edc8'); P.fill(circle(-20, 0, 13), '#2a0610'); P.fill(circle(20, 0, 13), '#2a0610'); P.fill(poly([[0, 14], [-7, 28], [7, 28]]), '#2a0610'); });
  P.fill(path('M312 220 V196 Q340 188 360 200 Q346 208 360 216 Q340 224 312 220Z'), '#10080c');
  var s = path('M96 556 L150 566 L170 598 H438 L470 552 L528 536 Q520 640 452 690 H196 Q128 660 96 556Z'); P.shadow(s, 0, 16, 26, '#02090c', .6); P.fill(s, '#5a2c18'); P.shade(s, '#140708', [160, 560, 300, 700], .1, 1); P.shade(s, '#f0a868', [100, 560, 170, 620], .8, 0); P.line('M150 616 Q300 640 494 600', '#d9a441', 6); P.line('M170 646 Q300 668 474 634', '#d9a441', 3); for (var i = 0; i < 6; i++) { P.fill(rect(196 + i * 42, 626 - Math.abs(i - 2) * 1.5, 17, 15, 3), '#0c0406'); } P.line('M96 556 L36 508', '#1c1014', 8);
  P.waves(664, 4, 42, 118, 15, ['#1f6a74', '#155560', '#0d3f4a', '#082a34'], '#9fe0d0', '#02141c');
}, t: function (P) { P.title(['Il Forziere', 'Maledetto'], { f: this.f, y: 34, c: '#f6edc8', wide: 460, max: 104, lh: .86, cap: .74, sh: '#02090c', sx: 3, sy: 5 }); } };

M.fune = { f: 'Sigmar One', d: function (P) {
  P.sky([[0, '#ff8a3c'], [1, '#e23b4a']]); var b = poly([[330, -10], [610, -10], [610, 820], [240, 820], [330, 520], [276, 500]]); P.fill(b, '#2f6fe0'); P.shade(b, '#0a1a5a', [340, 200, 600, 800], 0, 1); P.shade(poly([[-10, -10], [330, -10], [276, 500], [330, 520], [240, 820], [-10, 820]]), '#7a0a2a', [260, 200, 0, 820], 0, 1); P.shade(P.all(), '#fff0b0', [302, 510, 10, 280], 1, 0, { rad: true });
  P.line('M330 -10 L276 500 L330 520 L240 820', '#fff6d8', 8);
  // corda
  var c = rect(-20, 482, 640, 52); P.shadow(c, 0, 14, 18, '#1a0618', .5); P.fill(c, '#e8b765'); for (var i = -1; i < 26; i++) { var p = path('M' + (i * 26) + ' 534 Q' + (i * 26 + 14) + ' 520 ' + (i * 26 + 30) + ' 482 Q' + (i * 26 + 40) + ' 500 ' + (i * 26 + 26) + ' 534Z'); P.fill(p, i % 2 ? '#f6d08a' : '#d99a45'); } P.shade(c, '#5a2408', [0, 500, 0, 536], 0, .95); P.shade(c, '#fff3cf', [0, 482, 0, 504], .7, 0);
  // fazzoletto al centro
  var k = path('M280 470 H328 V548 H280Z'); P.fill(k, '#fffaf0'); P.shade(k, '#a83a4a', [280, 0, 330, 0], 0, .8); var kk = path('M286 548 L262 640 L302 612 L340 646 L324 548Z'); P.fill(kk, '#fffaf0'); P.shade(kk, '#a83a4a', [270, 550, 330, 640], 0, .9);
  // pugni
  function fist(x, dir, skin, dark, sl, sd) { P.at(x, 508, 0, 1, function () { P.x.scale(dir, 1); var arm = path('M-250 -54 L-66 -50 V52 L-250 74Z'); P.shadow(arm, 0, 18, 20, '#1a0618', .4); P.fill(arm, sl); P.shade(arm, sd, [0, -40, 0, 70], 0, 1); P.fill(rect(-84, -62, 34, 124, 8), '#fffaf0'); P.shade(rect(-84, -62, 34, 124, 8), '#5a2a4a', [0, -40, 0, 64], 0, .8); var h = rect(-60, -62, 132, 124, 38); P.fill(h, skin); P.shade(h, dark, [-10, -60, 40, 70], 0, .9); for (var i = 0; i < 4; i++) { var f = rect(-34 + i * 27, -70, 27, 98, 13); P.fill(f, skin); P.shade(f, dark, [-34 + i * 27, 0, -4 + i * 27, 0], .05, .85); P.shade(f, dark, [0, -20, 0, 30], 0, .6); } var t = path('M-52 22 Q-10 6 44 24 Q58 34 46 46 Q0 60 -46 56Z'); P.fill(t, skin); P.shade(t, dark, [0, 14, 10, 58], 0, .9); }); }
  fist(138, 1, '#ffd0a0', '#a83a2a', '#fff0c0', '#f0703a'); fist(466, -1, '#b8743f', '#4a1c14', '#9fd0ff', '#1a3a9a');
  for (i = 0; i < 10; i++) { var t = i / 10 * TAU + .3; P.line('M' + (302 + Math.cos(t) * 118) + ' ' + (508 + Math.sin(t) * 118 * 1.1) + ' L' + (302 + Math.cos(t) * 160) + ' ' + (508 + Math.sin(t) * 160 * 1.1), '#fff6d8', 7, .9); }
}, t: function (P) { P.title(['Tiro', 'alla fune'], { f: this.f, y: 42, c: '#fffaf0', wide: 520, max: 116, lh: .98, sh: '#3a0a3a', sx: 5, sy: 7 }); } };

M.gattomina = { f: 'Bangers', d: function (P) {
  P.sky([[0, '#ff8a3c'], [.5, '#f0386a'], [1, '#4a1070']]); P.rays(300, 540, 1000, 26, '#ffd05a', .42, .05); P.shade(P.all(), '#4a1070', [300, 540, 250, 660], 0, .9, { rad: true });
  // miccia
  P.line('M352 372 Q372 300 440 300 Q500 300 492 246', '#fff0c8', 13); P.line('M352 372 Q372 300 440 300 Q500 300 492 246', '#c9783a', 7, 1, [9, 8]); P.fill(star(490, 236, 74, 26, 9, .2), '#ff7a2a'); P.fill(star(490, 236, 52, 20, 9, .5), '#ffd23c'); P.fill(star(490, 236, 28, 12, 7), '#fffbe6'); P.glow(490, 236, 130, '#ffd05a', .8);
  // gatta bomba
  var o1 = path('M156 470 L138 306 Q152 292 170 306 L262 392Z'), o2 = path('M444 470 L462 330 Q450 314 430 326 L344 396Z'), c = circle(300, 552, 194), all = join(o1, o2, c); P.shadow(all, 14, 28, 36, '#1c0432', .6); P.fill(o1, '#1e1433'); P.fill(o2, '#1e1433'); P.fill(path('M168 432 L160 336 L222 392Z'), '#ff6a8a'); P.fill(path('M432 436 L440 352 L384 398Z'), '#ff6a8a'); P.fill(c, '#1e1433'); P.shade(c, '#7a4ab8', [150, 420, 330, 560], .95, 0); P.shade(c, '#07030f', [330, 560, 420, 740], 0, 1);
  P.fill(rect(322, 352, 62, 36, 6), '#3a2a58'); P.shade(rect(322, 352, 62, 36, 6), '#0c0618', [322, 0, 384, 0], 0, 1);
  [[226, 540, 1], [374, 540, -1]].forEach(function (e) { P.fill(circle(e[0], e[1], 47), '#ffe14a'); P.shade(circle(e[0], e[1], 47), '#f0702a', [e[0] - 20, e[1] - 30, e[0] + 30, e[1] + 46], 0, .95); P.fill(ellipse(e[0] + e[2] * 8, e[1] - 4, 11, 33), '#140a26'); P.fill(circle(e[0] - 10, e[1] - 20, 9), '#ffffff'); });
  P.fill(path('M284 600 H316 L300 618Z'), '#ff6a8a'); P.line('M300 618 Q296 646 262 642 M300 618 Q304 646 338 642', '#ff9ab0', 7); [[-1, 0], [-1, 1], [1, 0], [1, 1]].forEach(function (w) { P.line('M' + (300 + w[0] * 96) + ' ' + (612 + w[1] * 16) + ' L' + (300 + w[0] * 208) + ' ' + (596 + w[1] * 40), '#ffe9f0', 4, .9); });
}, t: function (P) { P.title(['Exploding', 'Kittens'], { f: this.f, y: 32, c: '#fffaf0', wide: 520, max: 140, lh: .84, cap: .74, ls: 2, sh: '#4a1070', sx: 5, sy: 7 }); } };
