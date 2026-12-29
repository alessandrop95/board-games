/* ===== Pennello: disegna i manifesti dei giochi =====
   Forme grandi e piatte con sfumature «a grana» (puntini, come l'aerografo dei manifesti di una volta).
   Gira solo sul computer di chi prepara l'app (vedi arte.py): i telefoni ricevono immagini già pronte.
   Coordinate: tavola da 600 di larghezza; l'altezza dipende dal formato (P.H). */
var TAU = Math.PI * 2;
function rng(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function hex(c) { c = c.replace('#', ''); if (c.length === 3) c = c.replace(/./g, '$&$&'); return [0, 2, 4].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
function rgba(c, a) { var h = hex(c); return 'rgba(' + h.join(',') + ',' + a + ')'; }
function mix(a, b, t) { var A = hex(a), B = hex(b); return '#' + A.map(function (x, i) { return ('0' + Math.round(x + (B[i] - x) * t).toString(16)).slice(-2); }).join(''); }

function Painter(W, H, k, seed) {
  this.W = W; this.H = H; this.k = k;
  this.c = document.createElement('canvas'); this.c.width = Math.round(W * k); this.c.height = Math.round(H * k);
  this.x = this.c.getContext('2d', { willReadFrequently: true }); this.x.scale(k, k); this.x.lineJoin = 'round'; this.x.lineCap = 'round';
  this.rand = rng(seed || 7); this.clips = [];
  // grana: rumore bianco leggermente ammorbidito, sempre lo stesso per tutta la tavola
  var n = this.c.width * this.c.height, N = this.noise = new Float32Array(n), r = this.rand;
  for (var i = 0; i < n; i++) N[i] = r() * .82 + r() * .18;
}
var PP = Painter.prototype;
/* --- forme: tutte restituiscono un Path2D --- */
function path(d) { return d instanceof Path2D ? d : new Path2D(d); }
function circle(x, y, r) { var p = new Path2D(); p.arc(x, y, r, 0, TAU); return p; }
function ellipse(x, y, rx, ry, rot) { var p = new Path2D(); p.ellipse(x, y, rx, ry, rot || 0, 0, TAU); return p; }
function rect(x, y, w, h, r) { var p = new Path2D(); if (r) p.roundRect(x, y, w, h, r); else p.rect(x, y, w, h); return p; }
function poly(pts) { var p = new Path2D(); pts.forEach(function (q, i) { p[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); p.closePath(); return p; }
function ngon(x, y, r, n, rot) { var a = []; for (var i = 0; i < n; i++) { var t = (rot || 0) + i / n * TAU; a.push([x + Math.cos(t) * r, y + Math.sin(t) * r]); } return poly(a); }
function star(x, y, R, r, n, rot) { var a = []; for (var i = 0; i < n * 2; i++) { var t = (rot || 0) - Math.PI / 2 + i / (n * 2) * TAU, q = i % 2 ? r : R; a.push([x + Math.cos(t) * q, y + Math.sin(t) * q]); } return poly(a); }
function ring(x, y, R, r) { var p = new Path2D(); p.arc(x, y, R, 0, TAU); p.arc(x, y, r, 0, TAU, true); return p; }
function sector(x, y, R, a0, a1, r) { var p = new Path2D(); if (r) { p.arc(x, y, R, a0, a1); p.arc(x, y, r, a1, a0, true); } else { p.moveTo(x, y); p.arc(x, y, R, a0, a1); } p.closePath(); return p; }
function join() { var p = new Path2D(); for (var i = 0; i < arguments.length; i++) p.addPath(arguments[i]); return p; }
function moved(p, x, y, rot, s, sy) { var q = new Path2D(), m = new DOMMatrix().translate(x, y); if (rot) m = m.rotate(rot); if (s != null) m = m.scale(s, sy == null ? s : sy); q.addPath(path(p), m); return q; }

/* --- colore --- */
PP.fill = function (p, col, a) { var x = this.x; x.save(); x.globalAlpha = a == null ? 1 : a; x.fillStyle = col; x.fill(path(p)); x.restore(); return this; };
PP.line = function (p, col, w, a, dash) { var x = this.x; x.save(); x.globalAlpha = a == null ? 1 : a; x.strokeStyle = col; x.lineWidth = w; if (dash) x.setLineDash(dash); x.stroke(path(p)); x.restore(); return this; };
PP.all = function () { return rect(-50, -50, this.W + 100, this.H + 100); };
PP.lin = function (x0, y0, x1, y1, stops) { var g = this.x.createLinearGradient(x0, y0, x1, y1); stops.forEach(function (s) { g.addColorStop(s[0], s[1]); }); return g; };
PP.rad = function (cx, cy, r0, r1, stops) { var g = this.x.createRadialGradient(cx, cy, r0, cx, cy, r1); stops.forEach(function (s) { g.addColorStop(s[0], s[1]); }); return g; };
PP.sky = function (stops) { this.x.fillStyle = this.lin(0, 0, 0, this.H, stops); this.x.fillRect(0, 0, this.W, this.H); return this; };
/* sfumatura a grana dentro una forma. d: [x0,y0,x1,y1] lineare oppure [cx,cy,r0,r1] con o.rad; da a0 (inizio) ad a1 (fine).
   o.soft: quanto è morbido il puntino (0 = inchiostro secco, 1 = quasi sfumato) */
PP.shade = function (p, col, d, a0, a1, o) {
  o = o || {}; p = path(p);
  var W = this.c.width, H = this.c.height, k = this.k, c = this.tmp || (this.tmp = document.createElement('canvas')); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  var x = c.getContext('2d', { willReadFrequently: true }); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.setTransform(this.x.getTransform());
  var g = o.rad ? x.createRadialGradient(d[0], d[1], d[2], d[0], d[1], d[3]) : x.createLinearGradient(d[0], d[1], d[2], d[3]);
  g.addColorStop(0, rgba(col, a0)); if (o.mid != null) g.addColorStop(o.at || .5, rgba(col, o.mid)); g.addColorStop(1, rgba(col, a1));
  x.fillStyle = g; x.fill(p);
  var im = x.getImageData(0, 0, W, H), D = im.data, N = this.noise, soft = o.soft == null ? .55 : o.soft, op = (o.op == null ? 1 : o.op) * 255, rgb = hex(col);
  for (var i = 3, j = 0; i < D.length; i += 4, j++) { var a = D[i]; if (!a) continue; a /= 255; var t = (a - N[j]) / soft + .5, m = t <= 0 ? 0 : t >= 1 ? 1 : t; m = m * m * (3 - 2 * m); m = m * .72 + a * .28; D[i] = m * op; D[i - 3] = rgb[0]; D[i - 2] = rgb[1]; D[i - 1] = rgb[2]; }
  x.putImageData(im, 0, 0);
  this.x.save(); this.x.setTransform(1, 0, 0, 1, 0, 0); if (o.blend) this.x.globalCompositeOperation = o.blend; this.x.drawImage(c, 0, 0); this.x.restore(); return this;
};
PP.clip = function (p, fn) { var x = this.x; x.save(); x.clip(path(p)); fn.call(this, this); x.restore(); return this; };
PP.at = function (x, y, rot, s, fn) { var c = this.x; c.save(); c.translate(x, y); if (rot) c.rotate(rot * Math.PI / 180); if (s && s !== 1) c.scale(s, s); fn.call(this, this); c.restore(); return this; };
PP.glow = function (x, y, r, col, a, blend) { var c = this.x; c.save(); if (blend !== false) c.globalCompositeOperation = blend || 'screen'; c.fillStyle = this.rad(x, y, 0, r, [[0, rgba(col, a)], [.35, rgba(col, a * .55)], [1, rgba(col, 0)]]); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore(); return this; };
PP.rays = function (x, y, R, n, col, a, rot, share, r0) { var c = this.x; c.save(); c.globalAlpha = a; c.fillStyle = col; for (var i = 0; i < n; i++) { var t = (rot || 0) + i / n * TAU, w = TAU / n * (share || .5); c.fill(r0 ? sector(x, y, R, t, t + w, r0) : sector(x, y, R, t, t + w)); } c.restore(); return this; };
PP.shadow = function (p, dx, dy, blur, col, a) { var c = this.x; c.save(); c.shadowColor = rgba(col || '#000000', a == null ? .4 : a); c.shadowBlur = blur * this.k; c.shadowOffsetX = dx * this.k; c.shadowOffsetY = dy * this.k; c.fillStyle = col || '#000'; c.fill(path(p)); c.restore(); return this; };
PP.stars = function (n, x0, y0, x1, y1, col, max) { for (var i = 0; i < n; i++) { var r = this.rand, z = r(); this.fill(circle(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), .6 + z * z * (max || 1.8)), col || '#ffffff', .35 + z * .6); } return this; };
PP.text = function (s, x, y, size, font, col, o) {
  o = o || {}; var c = this.x; c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot * Math.PI / 180); if (o.sx) c.scale(o.sx, 1);
  c.font = (o.w || 400) + ' ' + size + 'px "' + font + '"'; c.textAlign = o.al || 'center'; c.textBaseline = o.base || 'alphabetic'; if (o.ls != null) c.letterSpacing = o.ls + 'px';
  if (o.a != null) c.globalAlpha = o.a; if (o.stroke) { c.strokeStyle = o.stroke; c.lineWidth = o.sw || 6; c.strokeText(s, 0, 0); }
  c.fillStyle = col; c.fillText(s, 0, 0); var w = c.measureText(s).width; c.restore(); return w;
};
/* titolo del manifesto: righe adattate alla larghezza */
PP.title = function (lines, o) {
  var c = this.x, self = this, y = o.y, big = o.max || 150;
  lines.forEach(function (l, i) {
    c.save(); c.font = (o.w || 400) + ' 100px "' + o.f + '"'; if (o.ls) c.letterSpacing = o.ls + 'px'; var w = c.measureText(l).width; c.restore();
    var size = Math.min(big, (o.wide || 520) / w * 100), lh = size * (o.lh || .95); if (!i && o.top !== false) y += size * (o.cap || .72); else if (i) y += lh;
    if (o.sh) self.text(l, (o.x || self.W / 2) + (o.sx || 0), y + (o.sy || 7), size, o.f, o.sh, { w: o.w, al: o.al, ls: o.ls });
    self.text(l, o.x || self.W / 2, y, size, o.f, o.c, { w: o.w, al: o.al, ls: o.ls });
  }); return y;
};
/* una carta da gioco vista di fronte, con il disegno fatto da fn in coordinate 0..100 × 0..150 */
PP.card = function (x, y, w, rot, col, fn, o) { o = o || {}; var s = w / 100, self = this; return this.at(x, y, rot, s, function () { var r = rect(-50, -75, 100, 150, 9); self.shadow(r, 5, 9, 12, o.sh || '#000000', o.sa == null ? .38 : o.sa); self.fill(r, col); if (fn) { self.x.save(); self.x.clip(r); self.x.translate(-50, -75); fn.call(self, self); self.x.restore(); } self.shade(r, o.dark || '#000000', [-50, -75, 70, 95], 0, o.sd == null ? .22 : o.sd); }); };
PP.end = function (o) { o = o || {}; if (o.vig !== 0) this.shade(this.all(), o.vc || '#000000', [this.W / 2, this.H * .46, this.H * .3, this.H * .82], 0, o.vig == null ? .34 : o.vig, { rad: true, soft: .8 }); return this; };

/* --- pezzi che tornano in più manifesti --- */
var SUIT = {
  c: 'M50 92 C10 60 2 42 8 24 C15 6 40 4 50 26 C60 4 85 6 92 24 C98 42 90 60 50 92Z',
  p: 'M50 6 C62 28 94 40 92 62 C90 80 66 82 56 70 C57 80 62 88 70 94 L30 94 C38 88 43 80 44 70 C34 82 10 80 8 62 C6 40 38 28 50 6Z',
  q: 'M50 4 Q64 30 86 50 Q64 70 50 96 Q36 70 14 50 Q36 30 50 4Z',
  f: 'M50 6 C68 6 76 24 66 38 C84 32 96 46 92 60 C88 76 66 78 56 66 C57 78 62 88 70 94 L30 94 C38 88 43 78 44 66 C34 78 12 76 8 60 C4 46 16 32 34 38 C24 24 32 6 50 6Z'
};
function suitPath(k, x, y, s, rot) { return moved(moved(SUIT[k], -50, -50), x, y, rot || 0, s / 100); }
PP.suit = function (k, x, y, s, col, rot) { return this.fill(suitPath(k, x, y, s, rot), col); };
/* carta francese: valore e semi */
PP.french = function (x, y, w, rot, val, k, o) { o = o || {}; var red = k === 'c' || k === 'q', col = red ? '#d8362f' : '#1d2433', self = this, px = o.px || 56, py = o.py || 92, ps = o.ps || 62; return this.card(x, y, w, rot, '#fffaf0', function () { self.text(val, 16, 32, 30, 'Rozha One', col); self.suit(k, 16, 46, 17, col); self.suit(k, px, py, ps, col); self.shade(suitPath(k, px, py, ps), '#3a0008', [px - ps * .3, py - ps * .4, px + ps * .5, py + ps * .5], 0, .6); }, o); };
/* dado di fronte */
var PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
PP.die = function (x, y, s, rot, n, col, pip, o) { var self = this; o = o || {}; return this.at(x, y, rot, s / 100, function () { var r = rect(-50, -50, 100, 100, 20); self.shadow(r, 6, 10, 12, '#000000', .4); self.fill(r, col); self.shade(r, o.dark || '#5a1420', [-30, -50, 60, 60], 0, .7); PIPS[n].forEach(function (p) { self.fill(circle(p[0] * 25, p[1] * 25, n === 1 ? 14 : 10), pip); }); }); };
/* dado in prospettiva (tre facce): facce = [sopra, sinistra, destra] */
PP.cube = function (x, y, s, facce, c) {
  var h = s * .5, w = s * .87, self = this, F = [[[0, -s], [w, -h], [0, 0], [-w, -h]], [[-w, -h], [0, 0], [0, s], [-w, h]], [[0, 0], [w, -h], [w, h], [0, s]]];
  F.forEach(function (f, i) { var p = poly(f.map(function (q) { return [x + q[0], y + q[1]]; })); self.fill(p, c[i]); self.shade(p, c[3] || '#000000', i === 0 ? [x, y - s, x, y] : i === 1 ? [x - w, y, x, y + s * .4] : [x + w, y - h, x, y + s], i === 1 ? .1 : 0, i === 0 ? .3 : i === 1 ? .6 : .85); });
  F.forEach(function (f, i) { var a = f[0], b = f[1], d = f[3]; PIPS[facce[i]].forEach(function (q) { var u = .5 + q[0] * .26, v = .5 + q[1] * .26, px = a[0] + (b[0] - a[0]) * u + (d[0] - a[0]) * v, py = a[1] + (b[1] - a[1]) * u + (d[1] - a[1]) * v; self.fill(ellipse(x + px, y + py, s * .115, s * (i ? .125 : .075), i === 1 ? .5 : i === 2 ? -.5 : 0), c[4] || '#2a1230'); }); });
  self.line(poly([[x, y - s], [x + w, y - h], [x + w, y + h], [x, y + s], [x - w, y + h], [x - w, y - h]]), c[5] || '#ffffff', s * .02, .35); return this;
};
PP.cloud = function (x, y, s, col, dark, a) { var p = join(circle(x - 52 * s, y, 30 * s), circle(x - 14 * s, y - 24 * s, 42 * s), circle(x + 38 * s, y - 8 * s, 34 * s), rect(x - 80 * s, y - 2 * s, 152 * s, 32 * s, 16 * s)); this.fill(p, col, a); this.shade(p, dark, [x, y - 40 * s, x + 14 * s, y + 40 * s], 0, .85); return this; };
/* onde a ventaglio, come sui vecchi manifesti di mare */
function wavePath(y, len, amp, W, H, ph) { var d = 'M' + (-len + (ph || 0)) + ' ' + y; for (var x = -len + (ph || 0); x < W + len; x += len) d += 'Q' + (x + len * .5) + ' ' + (y - amp * 2) + ' ' + (x + len) + ' ' + y; return new Path2D(d + 'V' + (H + 40) + 'H' + (-len * 2) + 'Z'); }
PP.waves = function (y, n, dy, len, amp, cols, light, dark) { for (var i = 0; i < n; i++) { var yy = y + i * dy, p = wavePath(yy, len, amp, this.W, this.H, i % 2 ? len / 2 : 0); this.fill(p, cols[i % cols.length]); this.shade(p, light, [0, yy - amp, 0, yy + dy * .9], .7, 0); if (dark) this.shade(p, dark, [0, yy + dy * .4, 0, yy + dy * 1.6], 0, .6); } return this; };
PP.coin = function (x, y, r, c1, c2, c3) { this.shadow(circle(x, y, r), r * .1, r * .14, r * .16, '#000000', .35); this.fill(circle(x, y, r), c1); this.shade(circle(x, y, r), c2, [x - r * .4, y - r * .4, r * .2, r * 1.5], 0, 1, { rad: true }); this.line(circle(x, y, r * .8), c3 || c2, r * .06); this.rays(x, y, r * .7, 12, c3 || c2, .8, 0, .4, r * .34); this.fill(circle(x, y, r * .26), c3 || c2); return this; };
PP.gem = function (x, y, s, cols, light, dark) { // taglio brillante visto di lato
  var a = [[-1, -.35], [-.55, -.8], [.55, -.8], [1, -.35], [0, 1]], m = [[-.48, -.35], [.48, -.35], [0, -.8]], self = this; function q(i) { return i.map(function (p) { return [x + p[0] * s, y + p[1] * s]; }); }
  this.shadow(poly(q(a)), 10, 16, 22, '#000000', .4);
  [[a[0], a[1], m[0]], [a[1], m[2], m[0]], [m[2], a[2], m[1]], [a[2], a[3], m[1]], [m[0], m[2], m[1]], [a[0], m[0], a[4]], [m[0], m[1], a[4]], [m[1], a[3], a[4]]].forEach(function (f, i) { var p = poly(q(f)); self.fill(p, cols[i % cols.length]); self.shade(p, i % 2 ? dark : light, [x - s, y - s, x + s, y + s], i % 2 ? .1 : .85, i % 2 ? .95 : 0); });
  return this.line(poly(q(a)), light, s * .018, .7);
};
/* mano aperta (palmo): dita in su, polsino in basso */
PP.palm = function (x, y, s, rot, col, dark, cuff) { var self = this; return this.at(x, y, rot, s, function () { var p = join(rect(-46, -30, 92, 96, 26), rect(-46, -104, 21, 100, 11), rect(-22, -122, 21, 120, 11), rect(2, -116, 21, 112, 11), rect(25, -96, 21, 92, 11), moved(rect(-11, -62, 22, 78, 11), -46, 26, -42)); self.fill(p, col); self.shade(p, dark, [-40, -80, 60, 70], 0, .85); [-23.5, .5, 24].forEach(function (u) { self.line('M' + u + ' -92 V-20', dark, 2, .5); }); self.line('M-30 14 Q0 34 34 4', dark, 3, .55); if (cuff) { self.fill(rect(-52, 62, 104, 60, 8), cuff); self.shade(rect(-52, 62, 104, 60, 8), '#000000', [-20, 60, 60, 120], 0, .6); } }); };
