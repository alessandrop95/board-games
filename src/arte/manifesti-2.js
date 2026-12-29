/* I manifesti, seconda parte. */
M.alveare = { f: 'Titan One', d: function (P) {
  P.sky([[0, '#ffd45a'], [.5, '#f2a01e'], [1, '#7a3a08']]); P.shade(P.all(), '#fff2b8', [300, 330, 20, 420], .9, 0, { rad: true });
  var R = 74, dx = R * 1.5, dy = R * Math.sqrt(3); for (var c = -1; c < 7; c++) for (var r = -1; r < 6; r++) { var x = c * dx, y = 330 + r * dy + (c % 2 ? dy / 2 : 0), h = ngon(x, y, R - 5, 6), v = P.rand(); if (y < 300 + v * 110) continue; P.fill(h, v > .72 ? '#ffc23c' : v > .4 ? '#e58a13' : '#b95f0a'); P.shade(h, '#5a2606', [x, y - R, x + 20, y + R], 0, .85); P.shade(h, '#ffe28a', [x - R, y - R, x, y], .7, 0); if (v > .72) { P.fill(ngon(x, y + 4, R - 20, 6), '#ffdf7a', .75); } }
  P.at(318, 520, -18, 1.18, function () {
    [[-28, -112, 44, 92, -22], [44, -108, 38, 82, 20]].forEach(function (w) { var e = ellipse(w[0], w[1], w[2], w[3], w[4] * Math.PI / 180); P.fill(e, '#fffaf0', .9); P.shade(e, '#e9a53a', [w[0], w[1] - 90, w[0] + 20, w[1] + 90], 0, .8); P.line('M' + w[0] + ' ' + (w[1] + 78) + ' L' + (w[0] + w[4] * .7) + ' ' + (w[1] - 60), '#c97a1a', 3, .6); });
    var b = ellipse(20, 0, 128, 84); P.shadow(b, 14, 26, 24, '#4a1d04', .5); P.fill(poly([[134, -18], [178, 4], [134, 24]]), '#2a1206'); P.fill(b, '#ffc52e'); P.clip(b, function () { [[-58, 34], [4, 36], [66, 34]].forEach(function (s) { P.fill(rect(s[0], -100, s[1], 200), '#2a1206'); }); }); P.shade(b, '#3a1405', [0, -84, 30, 90], 0, .95); P.shade(ellipse(8, -44, 92, 26), '#fff7d0', [0, -74, 0, -14], .85, 0);
    P.fill(circle(-112, 6, 58), '#2a1206'); P.shade(circle(-112, 6, 58), '#a8691c', [-150, -50, -100, 40], .6, 0); P.fill(circle(-128, -4, 17), '#fffaf0'); P.fill(circle(-132, -3, 8), '#1a0a02'); P.line('M-138 34 Q-120 48 -102 38', '#ffc52e', 5); P.line('M-128 -46 Q-140 -92 -176 -96', '#2a1206', 7); P.line('M-98 -50 Q-96 -98 -124 -116', '#2a1206', 7); P.fill(circle(-178, -97, 9), '#2a1206'); P.fill(circle(-126, -118, 9), '#2a1206');
  });
}, t: function (P) { P.title(['Alveare'], { f: this.f, y: 44, c: '#4a1d04', wide: 500, max: 150, sh: '#fff0b0', sx: 0, sy: 6 }); } };

M.asta = { f: 'Dela Gothic One', d: function (P) {
  P.sky([[0, '#2f7bff'], [.55, '#1638a8'], [1, '#070f3a']]); P.shade(P.all(), '#7fd4ff', [120, 200, 20, 520], .7, 0, { rad: true });
  var bolt = poly([[590, -20], [168, 456], [296, 462], [96, 830], [520, 414], [378, 408], [760, -20]]); P.shadow(bolt, 0, 0, 60, '#ffe14a', .7); P.fill(bolt, '#ffd62e'); P.shade(bolt, '#ff7a1f', [480, 180, 200, 800], 0, 1); P.shade(bolt, '#fffbe0', [400, 200, 300, 480], .9, 0);
  P.gem(252, 590, 148, ['#ff4a5e', '#e01e46', '#ff7a86', '#b3123a', '#ff9aa0', '#d01c40', '#ff5a6c', '#8f0c30'], '#ffe0e0', '#5a0420');
  P.at(424, 372, 32, 1, function () { var m = rect(-15, 20, 30, 260, 12); P.shadow(m, 12, 14, 18, '#000000', .45); P.fill(m, '#c8792f'); P.shade(m, '#3f1a08', [-10, 0, 18, 0], 0, 1); var h = rect(-118, -62, 236, 104, 16); P.shadow(h, 12, 18, 22, '#000000', .5); P.fill(h, '#a4531d'); P.shade(h, '#2d0f05', [0, -62, 40, 52], 0, 1); P.shade(h, '#ffbd73', [-100, -62, -80, 0], .8, 0); [-118, 88].forEach(function (x) { P.fill(rect(x, -72, 30, 124, 8), '#f0b43c'); P.shade(rect(x, -72, 30, 124, 8), '#6a2c08', [x, -72, x + 30, 60], 0, .95); }); });
  [[84, 330, 10], [516, 640, 12], [470, 720, 7], [70, 700, 8], [540, 540, 6]].forEach(function (s) { P.fill(star(s[0], s[1], s[2] * 2.4, s[2] * .5, 4), '#fff6c8'); });
}, t: function (P) { P.title(['Asta', 'lampo'], { f: this.f, y: 40, x: 40, al: 'left', c: '#ffffff', wide: 330, max: 104, sh: '#0a1a66', sx: 6, sy: 7 }); } };

M.bugiardo = { f: 'Ultra', d: function (P) {
  P.sky([[0, '#e2563c'], [.45, '#a61f34'], [1, '#2c0614']]); P.rays(330, 470, 900, 22, '#ff9a5c', .22, .1); P.shade(P.all(), '#2c0614', [330, 480, 200, 620], 0, .9, { rad: true });
  P.fill(ellipse(300, 742, 330, 74), '#1d030d', .75);
  // bicchiere coricato con due occhi furbi nel buio
  var cup = path('M196 330 Q420 226 560 300 L596 560 Q500 690 292 706Z'); P.shadow(cup, 18, 30, 34, '#12010a', .6); P.fill(cup, '#8c3a1c'); P.shade(cup, '#260806', [330, 300, 520, 690], 0, 1); P.shade(cup, '#f3a45e', [250, 290, 380, 430], .85, 0);
  P.line('M470 262 Q540 420 498 640', '#f0b24a', 12); P.line('M498 266 Q566 420 526 624', '#f0b24a', 5);
  var m = ellipse(244, 518, 116, 192, -.16); P.fill(m, '#d98a3c'); P.shade(m, '#4a1608', [160, 360, 330, 680], 0, .95); var i = ellipse(240, 520, 94, 166, -.16); P.fill(i, '#16020a'); P.shade(i, '#5a1418', [320, 560, 180, 480], .7, 0);
  [[204, 474, -8], [276, 466, 8]].forEach(function (e, k) { P.at(e[0], e[1], e[2], 1, function () { var s = path('M-30 0 Q0 -26 30 0 Q0 20 -30 0Z'); P.fill(s, '#fff1c8'); P.shade(s, '#ffb53c', [0, -20, 0, 20], 0, .9); P.fill(circle(8, -2, 9), '#16020a'); P.line(k ? 'M-32 -14 L30 -26' : 'M-30 -26 L32 -14', '#fff1c8', 5); }); });
  P.line('M208 560 Q244 588 286 550', '#fff1c8', 6);
  P.die(116, 700, 104, -14, 5, '#fff6e2', '#c22a2a'); P.die(236, 736, 92, 11, 1, '#fff6e2', '#c22a2a'); P.die(356, 716, 98, -6, 3, '#fff6e2', '#c22a2a'); P.die(470, 742, 80, 18, 6, '#fff6e2', '#c22a2a');
}, t: function (P) { P.title(['Dadi del', 'bugiardo'], { f: this.f, y: 40, c: '#fff1cf', wide: 520, max: 106, lh: .98, sh: '#5a0a18', sx: 5, sy: 6 }); } };

M.burraco = { f: 'Abril Fatface', ff: [['Rozha One']], d: function (P) {
  P.sky([[0, '#0c5a66'], [.5, '#0f7f82'], [1, '#04262e']]); P.shade(P.all(), '#5fd2c0', [300, 700, 60, 560], .75, 0, { rad: true }); P.rays(300, 800, 1000, 40, '#0a4a55', .35, 0);
  var v = ['3', '4', '5', '6', '7', '8', '9'];
  for (var i = 0; i < 7; i++) { var a = -48 + i * 16, t = a * Math.PI / 180, R = 372, x = 300 + Math.sin(t) * R, y = 838 - Math.cos(t) * R; P.french(x, y, 186, a, v[i], 'c', { sd: .3, px: 27, py: 88, ps: 40 }); }
  // giullare al centro
  P.at(300, 700, 0, 1.12, function () {
    var h1 = path('M-6 -20 C-60 -150 -150 -120 -168 -40 C-130 -76 -92 -40 -84 30 L84 30 C92 -40 130 -76 168 -40 C150 -120 60 -150 6 -20 C30 -120 10 -168 0 -190 C-10 -168 -30 -120 -6 -20Z'); P.shadow(h1, 6, 14, 22, '#02181c', .6); P.fill(h1, '#ff6a4c'); P.clip(h1, function () { P.fill(rect(0, -220, 200, 280), '#ffce4a'); }); P.shade(h1, '#5a1020', [-40, -190, 60, 40], 0, .85);
    [[-168, -34], [168, -34], [0, -194]].forEach(function (b) { P.fill(circle(b[0], b[1], 15), '#fff3cf'); P.shade(circle(b[0], b[1], 15), '#c07a1e', [b[0] - 8, b[1] - 10, b[0] + 12, b[1] + 14], 0, 1); });
    P.fill(rect(-92, 18, 184, 34, 12), '#123a44'); P.shade(rect(-92, 18, 184, 34, 12), '#02181c', [0, 18, 80, 52], 0, 1); for (var k = 0; k < 5; k++) P.fill(ngon(-72 + k * 36, 35, 9, 4), '#ffce4a');
  });
}, t: function (P) { P.title(['Burraco'], { f: this.f, y: 42, c: '#fff3dc', wide: 480, max: 158, sh: '#ff6a4c', sx: 5, sy: 6 }); } };

M['campi-acciaio'] = { f: 'Saira Stencil One', d: function (P) {
  P.sky([[0, '#e9c983'], [.42, '#d99a4e'], [.62, '#a85a30'], [1, '#2a1712']]); P.fill(circle(182, 398, 122), '#fff0cc'); P.shade(circle(182, 398, 122), '#e2683a', [182, 290, 182, 520], 0, .95); P.shade(P.all(), '#fff0cc', [182, 398, 110, 430], .6, 0, { rad: true });
  var h = path('M-10 540 Q160 486 330 530 T610 500 V700 H-10Z'); P.fill(h, '#6b3a22'); P.shade(h, '#e9a45a', [0, 490, 0, 590], .7, 0);
  P.fill(rect(0, 560, 600, 260), '#c98a35'); P.shade(rect(0, 560, 600, 260), '#4a2412', [0, 580, 0, 800], 0, 1); for (var i = -12; i <= 12; i++) P.fill(poly([[300 + i * 16, 560], [303 + i * 16, 560], [300 + i * 120 + 26, 830], [300 + i * 120, 830]]), '#f3cc74', .55);
  // macchina da guerra a vapore
  var D = '#26231f', leg = function (p, w) { var q = poly(p); P.fill(q, D); P.shade(q, '#8a6a48', [p[0][0] - 20, p[0][1], p[0][0] + 30, p[0][1] + 20], .8, 0); };
  leg([[300, 520], [336, 500], [262, 640], [252, 770], [206, 770], [222, 630]]); leg([[470, 510], [506, 520], [566, 630], [588, 776], [538, 776], [524, 646]]); leg([[352, 540], [394, 540], [372, 650], [388, 748], [340, 748], [334, 650]]); leg([[430, 540], [468, 540], [486, 640], [482, 738], [438, 738], [446, 650]]);
  [[206, 766, 74], [536, 772, 74], [334, 744, 62], [434, 734, 58]].forEach(function (f) { P.fill(rect(f[0] - 8, f[1], f[2], 20, 7), '#14110f'); });
  [[490, 246, 26], [530, 224, 36], [582, 236, 42]].forEach(function (c) { P.fill(circle(c[0], c[1], c[2]), '#5a4334', .9); P.shade(circle(c[0], c[1], c[2]), '#e9b06a', [c[0] - c[2], c[1], c[0] + c[2], c[1]], .8, 0); });
  P.fill(rect(456, 262, 34, 110, 5), '#1c1916'); P.shade(rect(456, 262, 34, 110, 5), '#a37b50', [456, 0, 480, 0], .7, 0); P.fill(rect(448, 254, 50, 18, 5), '#3a322b');
  var b = path('M262 486 Q258 356 382 348 H470 Q548 356 548 470 L530 556 H292Z'); P.shadow(b, 16, 24, 26, '#0c0705', .55); P.fill(b, '#4a4238'); P.shade(b, '#0f0c0a', [360, 360, 520, 560], 0, 1); P.shade(b, '#d9b98a', [262, 380, 360, 440], .8, 0);
  P.fill(rect(278, 520, 262, 26, 6), '#c2362a'); P.shade(rect(278, 520, 262, 26, 6), '#3a0a0a', [300, 0, 540, 0], 0, .9); P.fill(circle(340, 440, 40), '#1a1613'); P.fill(circle(340, 440, 28), '#ff6a35'); P.shade(circle(340, 440, 28), '#fff0b0', [332, 432, 2, 26], 1, 0, { rad: true }); P.glow(340, 440, 110, '#ff8a4a', .8);
  P.line(poly([[210, 462], [276, 478], [276, 492], [206, 480]]), '#14110f', 8); P.fill(poly([[150, 452], [280, 474], [280, 494], [150, 480]]), '#2f2a25'); for (i = 0; i < 6; i++) P.fill(circle(400 + i * 24, 372 + Math.abs(i - 2) * 3, 4), '#c9a878');
}, t: function (P) { P.title(['Scythe'], { f: this.f, y: 44, c: '#2a1712', wide: 500, max: 158 }); } };

M.carovane = { f: 'Rakkas', d: function (P) {
  P.sky([[0, '#f25c3a'], [.4, '#ff9a4a'], [.7, '#ffd183'], [1, '#c4602c']]); P.fill(circle(300, 408, 172), '#fff2cf'); P.shade(circle(300, 408, 172), '#ff7a3c', [300, 260, 300, 590], 0, 1);
  var D = [['M-10 520 Q160 440 330 520 T620 470 V840 H-10Z', '#e8813c', '#7a2a2a'], ['M-10 610 Q120 540 320 610 T620 580 V840 H-10Z', '#c9562f', '#4a1530'], ['M-10 720 Q200 610 420 700 T620 700 V840 H-10Z', '#8a2f3a', '#2c0a28']];
  var cam = 'M10 52 Q12 40 27 40 Q33 14 47 14 Q62 14 66 40 Q76 42 82 45 Q91 43 93 28 Q95 13 103 10 Q113 7 121 13 Q123 17 118 19 Q110 21 107 25 Q104 44 96 56 Q90 64 83 66 L85 80 L82 100 L76 100 L78 82 L73 70 L68 70 L70 84 L66 100 L60 100 L62 84 L58 69 Q44 72 33 66 L30 82 L32 100 L26 100 L23 82 L24 71 L19 69 L16 82 L10 100 L4 100 L9 80 L12 64 Q7 60 10 52Z';
  D.forEach(function (d, i) { P.fill(d[0], d[1]); P.shade(d[0], d[2], i === 1 ? [200, 560, 420, 780] : [360, 470 + i * 90, 160, 700 + i * 90], 0, 1); P.shade(d[0], '#ffd58a', i === 1 ? [520, 560, 420, 660] : [90, 470 + i * 80, 170, 590 + i * 80], .75, 0);
    if (i === 0) [[84, 368, 1.3, '#2a8fd6'], [254, 380, 1.45, '#e23b3b'], [444, 402, 1.3, '#35a35c']].forEach(function (c) { var q = moved(cam, c[0], c[1], 0, c[2]); P.fill(q, '#4a1530'); P.shade(q, '#e8813c', [c[0], c[1], c[0] + 60, c[1] + 40], .7, 0); var s = moved('M27 44 Q30 22 47 22 Q63 22 67 44 L70 58 Q48 64 25 58Z', c[0], c[1], 0, c[2]); P.fill(s, c[3]); P.shade(s, '#2c0a28', [c[0] + 40, c[1] + 20, c[0] + 100, c[1] + 90], 0, .9); P.line(moved('M26 52 Q48 58 69 52', c[0], c[1], 0, c[2]), '#ffe0a0', 3); });
  });
  
  // palma in primo piano
  P.line('M520 840 Q486 720 516 610', '#2c0a28', 20); [[-150, 70], [-176, 10], [-120, -60], [-40, -60], [10, 0], [30, 70]].forEach(function (l, i) { var x = 514, y = 606, q = path('M' + x + ' ' + y + ' Q' + (x + l[0] * .5) + ' ' + (y + l[1] - 70) + ' ' + (x + l[0]) + ' ' + (y + l[1]) + ' Q' + (x + l[0] * .4) + ' ' + (y + l[1] * .5 - 16) + ' ' + x + ' ' + y); P.fill(q, '#2c0a28'); P.shade(q, '#c9562f', [x, y - 80, x, y], .45, 0); });
}, t: function (P) { P.title(['Carovane'], { f: this.f, y: 36, c: '#4a1024', wide: 530, max: 176, sh: '#ffd58a', sx: 0, sy: 5 }); } };

M.castelli = { f: 'Lilita One', d: function (P) {
  P.sky([[0, '#2ab3c9'], [.5, '#8fe0d8'], [.72, '#fff0c4'], [1, '#e8b765']]); P.fill(circle(470, 322, 66), '#fff6d8'); P.shade(circle(470, 322, 66), '#ffb347', [450, 280, 500, 400], 0, .95); P.cloud(120, 330, .9, '#ffffff', '#7fd4d8'); P.cloud(330, 268, .5, '#ffffff', '#7fd4d8');
  P.fill(rect(0, 520, 600, 90), '#2a9fb8'); P.shade(rect(0, 520, 600, 90), '#0b5a78', [0, 520, 0, 610], .1, .9);
  var g = path('M-10 640 Q200 560 610 610 V840 H-10Z'); P.fill(g, '#f1cf86'); P.shade(g, '#a8662a', [120, 620, 420, 860], 0, .9);
  function tower(x, y, w, h, roof) { var b = rect(x, y, w, h), n = Math.round(w / 22); P.fill(b, '#f6d68f'); P.shade(b, '#8a4a1c', [x + w * .2, 0, x + w, 0], 0, 1); for (var i = 0; i < n; i++) { var u = w / n; if (i % 2 === 0) { P.fill(rect(x + i * u, y - 16, u, 18), i > n / 2 ? '#c48a4a' : '#f6d68f'); } } P.fill(rect(x - 5, y + 8, w + 10, 9), '#c98f4c'); if (roof) { P.line('M' + (x + w / 2) + ' ' + (y - 14) + ' V' + (y - 84), '#7a3f18', 5); var f = path('M' + (x + w / 2) + ' ' + (y - 84) + ' q34 4 58 18 q-28 6 -58 20Z'); P.fill(f, roof); P.shade(f, '#3a0a1c', [x + w / 2, y - 84, x + w / 2 + 60, y - 50], 0, .7); } }
  P.fill(ellipse(300, 720, 280, 46), '#b9793a', .6); tower(214, 430, 156, 280, '#ff5b4a'); tower(116, 526, 116, 194, '#ffc23c'); tower(356, 500, 122, 220, '#3b7dd8');
  P.fill('M256 712 V634 Q292 590 328 634 V712Z', '#5a2c10'); [[272, 500], [312, 500], [166, 590], [408, 566]].forEach(function (w) { P.fill(path('M' + (w[0] - 9) + ' ' + (w[1] + 34) + ' V' + (w[1] + 8) + ' Q' + w[0] + ' ' + (w[1] - 8) + ' ' + (w[0] + 9) + ' ' + (w[1] + 8) + ' V' + (w[1] + 34) + 'Z'), '#7a3f18'); });
  // l'onda che arriva
  var w = path('M610 600 Q520 560 470 620 Q438 672 486 700 Q520 712 530 682 Q520 742 440 742 Q330 742 250 780 Q160 812 -10 790 V860 H610Z'); P.shadow(w, -4, -8, 18, '#0b3a5a', .35); P.fill(w, '#1f8fb4'); P.shade(w, '#063a5c', [560, 600, 420, 830], 0, 1); P.shade(w, '#a6f0ea', [480, 590, 500, 720], .9, 0); P.line('M610 600 Q520 560 470 620 Q438 672 486 700 Q520 712 530 682', '#ffffff', 11); P.line('M530 684 Q520 742 440 742 Q330 742 250 780 Q160 812 -10 790', '#ffffff', 8);
  [[432, 642, 9], [414, 668, 6], [446, 700, 7], [380, 716, 6], [456, 604, 6]].forEach(function (d) { P.fill(circle(d[0], d[1], d[2]), '#ffffff'); });
}, t: function (P) { P.title(['Castelli', 'di sabbia'], { f: this.f, y: 36, c: '#ffffff', wide: 470, max: 112, lh: .92, sh: '#0b5a78', sx: 4, sy: 6 }); } };

M.catan = { f: 'Caprasimo', d: function (P) {
  P.sky([[0, '#ffd98a'], [.36, '#ffb765'], [.5, '#4fc0b8'], [1, '#063a4c']]); P.fill(circle(300, 350, 128), '#fff4d2'); P.shade(circle(300, 350, 128), '#ff8a45', [300, 250, 300, 480], 0, .9);
  P.fill(rect(0, 398, 600, 420), '#1f9c9c'); P.shade(rect(0, 398, 600, 420), '#042f42', [0, 420, 0, 800], 0, 1); P.shade(rect(0, 398, 600, 420), '#fff0c0', [300, 400, 10, 330], .8, 0, { rad: true }); for (var i = 0; i < 26; i++) { var yy = 420 + P.rand() * 370, xx = P.rand() * 600; P.fill(rect(xx, yy, 30 + P.rand() * 60, 3, 2), '#c9f5ea', .35); }
  // isola di esagoni in prospettiva
  var R = 84, F = .56, T = { bosco: ['#2f7a45', '#0e3a22'], grano: ['#f2bb3a', '#a35a12'], argilla: ['#d9633a', '#6a1f14'], monte: ['#8f9bb0', '#343c52'], prato: ['#9bcf57', '#3f7a22'], sole: ['#f0d59a', '#a8743a'] }, L = [['bosco', 0, -2], ['monte', 1, -2], ['grano', 2, -2], ['prato', -1, -1], ['argilla', 0, -1], ['bosco', 1, -1], ['prato', 2, -1], ['grano', -2, 0], ['bosco', -1, 0], ['sole', 0, 0], ['monte', 1, 0], ['argilla', 2, 0], ['monte', -2, 1], ['prato', -1, 1], ['grano', 0, 1], ['bosco', 1, 1], ['argilla', -2, 2], ['grano', -1, 2], ['prato', 0, 2]];
  function hx(x, y, r) { var a = []; for (var k = 0; k < 6; k++) { var t = k / 6 * TAU + Math.PI / 6; a.push([x + Math.cos(t) * r, y + Math.sin(t) * r * F]); } return a; }
  L.map(function (l) { return [l[0], 300 + (l[1] + l[2] / 2) * R * 1.732 * .74, 588 + l[2] * R * 1.5 * F * .82]; }).sort(function (a, b) { return a[2] - b[2]; }).forEach(function (l) {
    var x = l[1], y = l[2], r = R * .74 * 1.0, a = hx(x, y, r), c = T[l[0]], s = poly([a[2], a[1], a[0], [a[0][0], a[0][1] + 26], [a[1][0], a[1][1] + 26], [a[2][0], a[2][1] + 26]]); P.fill(s, '#8a5a2c'); P.shade(s, '#2a1206', [x - r, 0, x + r, 0], .2, 1); var p = poly(a); P.fill(p, c[0]); P.shade(p, c[1], [x - r * .5, y - r * .5, x + r, y + r * .6], 0, .8); P.line(p, '#fff0c8', 2, .5);
    if (l[0] === 'bosco') [[-22, 2, 1], [18, -6, 1.1], [0, 14, 1.2]].forEach(function (t) { var q = poly([[x + t[0] - 13 * t[2], y + t[1]], [x + t[0], y + t[1] - 42 * t[2]], [x + t[0] + 13 * t[2], y + t[1]]]); P.fill(q, '#1d5a35'); P.shade(q, '#062014', [x + t[0] - 6, 0, x + t[0] + 13, 0], 0, 1); });
    if (l[0] === 'monte') [[-16, 10, 1], [14, 8, 1.35]].forEach(function (t) { var q = poly([[x + t[0] - 24 * t[2], y + t[1]], [x + t[0], y + t[1] - 42 * t[2]], [x + t[0] + 24 * t[2], y + t[1]]]); P.fill(q, '#a9b4c8'); P.shade(q, '#262c40', [x + t[0] - 8, 0, x + t[0] + 22 * t[2], 0], 0, 1); P.fill(poly([[x + t[0] - 8 * t[2], y + t[1] - 28 * t[2]], [x + t[0], y + t[1] - 42 * t[2]], [x + t[0] + 8 * t[2], y + t[1] - 28 * t[2]]]), '#ffffff'); });
    if (l[0] === 'grano') for (var k = 0; k < 8; k++) { var gx = x - 34 + k * 9.6; P.line('M' + gx + ' ' + (y + 12) + ' V' + (y - 14 - (k % 2) * 7), '#a35a12', 3); P.fill(ellipse(gx, y - 19 - (k % 2) * 7, 3.6, 9), '#fff0a8'); }
    if (l[0] === 'prato') [[-14, 4], [18, -4]].forEach(function (t) { P.fill(ellipse(x + t[0], y + t[1], 14, 10), '#fffaf0'); P.shade(ellipse(x + t[0], y + t[1], 14, 10), '#7a8a6a', [x + t[0], y + t[1] - 8, x + t[0] + 8, y + t[1] + 10], 0, .8); P.fill(circle(x + t[0] - 13, y + t[1] - 2, 5.5), '#2a2a2a'); });
    if (l[0] === 'argilla') [[-20, -2], [4, -2], [-8, 9], [16, 9]].forEach(function (t) { P.fill(rect(x + t[0], y + t[1], 21, 9, 2), '#ffb08a'); });
    if (l[0] === 'sole') { P.fill(ellipse(x, y + 2, 13, 7), '#3a2a1c'); P.fill(path('M' + (x - 11) + ' ' + (y + 2) + ' Q' + x + ' ' + (y - 46) + ' ' + (x + 11) + ' ' + (y + 2) + 'Z'), '#4a3a2c'); P.fill(circle(x, y - 26, 8), '#4a3a2c'); }
  });
  // casetta rossa e nave
  P.fill(poly([[238, 566], [238, 544], [252, 530], [266, 544], [266, 566]]), '#e23b2e'); P.shade(poly([[252, 530], [266, 544], [266, 566], [252, 566]]), '#4a0a0a', [252, 0, 268, 0], .4, 1);
  var v = path('M488 470 Q540 440 540 392 Q488 410 488 470Z'); P.fill(v, '#fff6e0'); P.shade(v, '#e2683a', [500, 400, 550, 470], 0, .9); P.line('M488 380 V486', '#4a1f0c', 5); P.fill('M452 484 H532 Q520 512 494 512 H472 Q456 508 452 484Z', '#7a3214');
}, t: function (P) { P.title(['Catan'], { f: this.f, y: 38, c: '#7a1f14', wide: 420, max: 176, sh: '#fff0c4', sx: 0, sy: 6 }); } };
