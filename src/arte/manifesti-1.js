/* I manifesti, prima parte. Ogni gioco: f = carattere del titolo, d(P) = disegno (senza titolo), t(P) = titolo.
   La tavola è 600×800; in alto si lascia respirare il titolo. */
var M = {};

M.cabo = { f: 'Righteous', d: function (P) {
  P.sky([[0, '#071233'], [.45, '#123a78'], [.72, '#2f7fa6'], [.74, '#0d2f5c'], [1, '#050d26']]);
  P.stars(90, 0, 0, 600, 420, '#dfeaff', 1.7);
  P.shade(P.all(), '#6fd0d6', [300, 600, 300, 380], .75, 0);
  // fascio di luce
  var lx = 418, ly = 292;
  var beam = poly([[lx, ly - 8], [-60, 250], [-60, 560], [lx, ly + 10]]), beam2 = poly([[lx, ly - 7], [660, 190], [660, 300], [lx, ly + 7]]);
  P.shade(beam, '#ffe9a3', [lx, ly, -40, 420], .98, .2); P.shade(beam2, '#ffe9a3', [lx, ly, 640, 250], .9, .12);
  P.fill(poly([[lx, ly - 4], [-60, 330], [-60, 480], [lx, ly + 5]]), '#fff6d8', .32);
  // carte rivelate dalla luce
  P.card(118, 372, 104, -14, '#fdf6e3', function (Q) { Q.fill(rect(0, 0, 100, 150), '#ff6f4e'); Q.shade(rect(0, 0, 100, 150), '#ffd05a', [0, 150, 100, 0], .95, 0); Q.text('7', 50, 104, 92, 'Righteous', '#fff8e6'); });
  P.card(238, 356, 84, 9, '#12315f', function (Q) { Q.fill(rect(6, 6, 88, 138, 6), '#1d4c8f'); Q.shade(rect(6, 6, 88, 138, 6), '#071233', [0, 0, 100, 150], 0, .8); Q.fill(circle(50, 75, 25), '#ffe08a'); Q.shade(circle(50, 75, 25), '#ff8a4e', [30, 55, 75, 100], 0, 1); Q.fill(ellipse(50, 75, 10, 19), '#12315f'); });
  // mare
  P.fill(rect(0, 590, 600, 220), '#0a2450'); P.shade(rect(0, 590, 600, 220), '#58c1d0', [0, 588, 0, 690], .62, 0);
  for (var i = 0; i < 9; i++) { var y = 604 + i * i * 2.6; P.fill(poly([[40 + i * 14, y], [330 - i * 9, y - 1], [300 - i * 9, y + 2.4 + i * .6], [60 + i * 14, y + 2.6 + i * .5]]), '#ffe9a3', .5 - i * .04); }
  // faro
  P.fill(poly([[330, 700], [360, 566], [476, 566], [512, 700]]), '#101c3d');
  var tower = poly([[388, 322], [448, 322], [470, 600], [366, 600]]);
  P.fill(tower, '#fbf3df'); P.clip(tower, function (Q) { [[348, 402], [456, 512], [566, 620]].forEach(function (b) { Q.fill(poly([[340, b[0]], [500, b[0] + 10], [500, b[1] + 10], [340, b[1]]]), '#ef4a3c'); }); });
  P.shade(tower, '#0a1536', [392, 0, 474, 0], 0, 1); P.shade(tower, '#fff6d8', [380, 0, 406, 0], .8, 0);
  P.fill(rect(376, 310, 84, 14, 3), '#101c3d'); P.fill(rect(394, 262, 48, 48), '#fff3c4'); P.shade(rect(394, 262, 48, 48), '#ffb43c', [394, 0, 444, 0], 0, .9);
  for (i = 0; i < 4; i++) P.fill(rect(393 + i * 15.6, 262, 3, 48), '#101c3d');
  P.fill(path('M384 264 Q418 206 452 264Z'), '#ef4a3c'); P.shade(path('M384 264 Q418 206 452 264Z'), '#3a0a1c', [396, 0, 456, 0], 0, .95); P.fill(circle(418, 230, 5), '#fbf3df'); P.fill(rect(416, 212, 4, 16), '#fbf3df');
  P.glow(lx, ly - 4, 150, '#ffe9a3', .75);
  // scogli
  var r1 = poly([[250, 720], [322, 640], [372, 592], [470, 588], [540, 634], [640, 676], [640, 860], [200, 860]]);
  P.fill(r1, '#16244d'); P.shade(r1, '#02071a', [380, 590, 470, 770], 0, 1); P.shade(poly([[250, 720], [322, 640], [372, 592], [420, 600], [350, 690], [300, 780], [200, 860]]), '#5fb9cc', [250, 640, 400, 720], .75, 0);
  var r2 = poly([[-20, 760], [60, 700], [150, 716], [230, 762], [260, 830], [-20, 830]]); P.fill(r2, '#0d1838'); P.shade(r2, '#3f8fae', [40, 690, 90, 790], .6, 0);
}, t: function (P) { P.title(['Cabo'], { f: this.f, y: 46, c: '#fff3cf', wide: 420, max: 176, sh: '#ef4a3c', sx: 5, sy: 7 }); } };

M['binari-italia'] = { f: 'Limelight', d: function (P) {
  P.sky([[0, '#f6c65b'], [.5, '#f08a4b'], [.78, '#c4483a'], [1, '#6b1f2c']]);
  P.rays(300, 470, 900, 28, '#fff0c2', .2, .05); P.shade(P.all(), '#fff3c9', [300, 470, 60, 520], .85, 0, { rad: true });
  // colline
  var h1 = path('M-10 520 Q120 430 260 500 T610 470 V640 H-10Z'); P.fill(h1, '#8c3b3a'); P.shade(h1, '#f6b05b', [0, 440, 0, 600], .5, 0);
  // binari verso l'orizzonte
  P.fill(poly([[0, 560], [600, 560], [600, 820], [0, 820]]), '#3a1722'); P.shade(rect(0, 560, 600, 260), '#e0713f', [0, 560, 0, 740], .7, 0);
  // vapore
  [[150, 300, 74], [88, 232, 96], [204, 236, 60], [20, 150, 110], [250, 330, 40]].forEach(function (c) { P.fill(circle(c[0], c[1], c[2]), '#fff4dd', .96); P.shade(circle(c[0], c[1], c[2]), '#e08a5a', [c[0] - c[2], c[1] - c[2], c[0] + c[2] * .9, c[1] + c[2]], 0, .85); });
  // locomotiva di fronte, vista dal basso
  var body = path('M150 720 L176 470 Q184 330 300 322 Q416 330 424 470 L450 720Z');
  P.shadow(body, 26, 16, 26, '#1a0710', .55); P.fill(body, '#0f4a4f'); P.shade(body, '#041c22', [300, 0, 452, 0], 0, 1); P.shade(body, '#4fb3a6', [168, 0, 290, 0], .9, 0);
  P.fill(rect(276, 262, 48, 78, 4), '#0b3035'); P.shade(rect(276, 262, 48, 78), '#4fb3a6', [276, 0, 306, 0], .7, 0); P.fill(rect(266, 250, 68, 18, 5), '#d9a441'); P.shade(rect(266, 250, 68, 18, 5), '#5a2a10', [290, 0, 336, 0], 0, .8);
  var boiler = circle(300, 460, 112); P.fill(boiler, '#123c41'); P.shade(boiler, '#02141a', [260, 420, 30, 150], 0, 1, { rad: true }); P.line(circle(300, 460, 112), '#d9a441', 11); P.shade(ring(300, 460, 118, 106), '#5a2a10', [230, 380, 400, 560], 0, .9);
  P.fill(circle(300, 452, 46), '#fff6d8'); P.shade(circle(300, 452, 46), '#f0a53c', [288, 440, 10, 58], 0, .9, { rad: true }); P.line(circle(300, 452, 46), '#d9a441', 7); P.glow(300, 452, 230, '#ffe7a6', .8);
  // fascia rossa e respingenti
  var bar = rect(118, 608, 364, 62, 8); P.fill(bar, '#d8392f'); P.shade(bar, '#4a0a16', [200, 0, 490, 0], 0, .95); P.shade(bar, '#ff9a6a', [118, 608, 118, 640], .6, 0);
  [164, 436].forEach(function (x) { P.fill(circle(x, 640, 37), '#d9a441'); P.shade(circle(x, 640, 37), '#3a150a', [x - 10, 628, 8, 46], 0, 1, { rad: true }); P.fill(circle(x, 640, 23), '#22343a'); P.shade(circle(x, 640, 23), '#8fd0c4', [x - 20, 620, x + 10, 650], .8, 0); });
  P.text('IT', 300, 654, 44, 'Limelight', '#fff1cf');
  // cacciapietre e rotaie
  var cow = poly([[176, 672], [424, 672], [476, 772], [124, 772]]); P.fill(cow, '#16282d'); P.shade(cow, '#02090c', [180, 672, 300, 780], 0, 1); for (var i = 0; i < 7; i++) P.line('M' + (196 + i * 34.7) + ' 674 L' + (142 + i * 52.7) + ' 772', '#d9a441', 5, .85);
  P.fill(poly([[132, 772], [160, 772], [110, 830], [60, 830]]), '#f2d9a0'); P.fill(poly([[440, 772], [468, 772], [540, 830], [490, 830]]), '#f2d9a0');
}, t: function (P) { P.title(['Ticket to Ride'], { f: this.f, y: 38, c: '#4a0f1c', wide: 530, max: 120 }); P.text('ITALY', 300, 158, 40, 'Limelight', '#4a0f1c', { ls: 22 }); } };

M.briscola = { f: 'Rozha One', d: function (P) {
  P.sky([[0, '#0c4a37'], [.55, '#0f6b49'], [1, '#04251c']]);
  P.rays(300, 505, 900, 32, '#2f9a68', .38, .02); P.shade(P.all(), '#04251c', [300, 505, 200, 640], 0, .9, { rad: true });
  // carta girata, l'asso di denari come un sole
  P.at(300, 512, -7, 1, function () {
    var r = rect(-188, -262, 376, 540, 26); P.shadow(r, 20, 26, 40, '#01130d', .6); P.fill(r, '#fdf4dc'); P.shade(r, '#e2b36a', [-120, -262, 200, 300], 0, .7); P.line(rect(-172, -246, 344, 508, 18), '#c9362c', 4);
    P.rays(0, 8, 160, 24, '#f2a81d', 1, .06, .5); P.rays(0, 8, 150, 24, '#c9362c', 1, .06 + Math.PI / 24, .42);
    P.fill(circle(0, 8, 104), '#f7c02c'); P.shade(circle(0, 8, 104), '#b9481a', [-40, -40, 20, 170], 0, 1, { rad: true }); P.line(circle(0, 8, 104), '#7a1d16', 5); P.line(circle(0, 8, 88), '#7a1d16', 2.5);
    // volto del sole, geometrico
    P.shade(sector(0, 8, 86, -Math.PI / 2, Math.PI / 2), '#8f2a14', [0, 0, 90, 0], .75, .2);
    P.line('M-46 -16 Q-30 -34 -10 -18', '#7a1d16', 6); P.line('M10 -18 Q30 -34 46 -16', '#7a1d16', 6); P.fill(ellipse(-28, -4, 9, 6), '#7a1d16'); P.fill(ellipse(28, -4, 9, 6), '#7a1d16');
    P.line('M0 -20 L-9 26 L8 26', '#7a1d16', 5); P.line('M-32 48 Q0 74 32 48', '#7a1d16', 6); P.fill(circle(-52, 26, 11), '#e0502e', .8); P.fill(circle(52, 26, 11), '#e0502e', .8);
    P.text('A', -148, -186, 62, 'Rozha One', '#c9362c'); P.at(148, 200, 180, 1, function () { P.text('A', 0, 0, 62, 'Rozha One', '#c9362c'); });
  });
}, t: function (P) { P.title(['Briscola'], { f: this.f, y: 40, c: '#fdf0cf', wide: 500, max: 170, sh: '#c9362c', sx: 5, sy: 6 }); } };
