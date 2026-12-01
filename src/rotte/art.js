/* ===== Rotte di vento: disegni (mappa, barche, boe, vento, carte, logo) ===== */
var RVArt = (function () {
  var IC = {
    help: '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.2 9.3a2.9 2.9 0 1 1 4.3 2.5c-.9.5-1.5 1.1-1.5 2.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17.4" r="1.3" fill="currentColor"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
    wind: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    flag: '<path d="M6 21V4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M6 4h12l-3 4 3 4H6z" fill="currentColor"/>',
    raffica: '<path d="M3 9h10a3 3 0 1 0-3-3M3 14h14a3 3 0 1 1-3 3" fill="none" stroke="#2a7ab8" stroke-width="2.2" stroke-linecap="round"/><path d="M17 4l3 3-3 3" fill="none" stroke="#e2524a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    spi: '<path d="M12 3c6 2 8 8 7 15H12z" fill="#ef4f8b" stroke="#8a1f4a" stroke-width="1.3" stroke-linejoin="round"/><path d="M12 3v18M5 21h14" stroke="#5a3a1a" stroke-width="1.6"/><path d="M12 9c3 .5 5 2 6.4 4" stroke="#fff" stroke-width="1" fill="none"/>',
    virata: '<path d="M5 18V9a4 4 0 0 1 4-4h8" fill="none" stroke="#2a8a5a" stroke-width="2.4" stroke-linecap="round"/><path d="M14 2l3.5 3L14 8" fill="none" stroke="#2a8a5a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'
  };
  function icon(k) { return '<svg class="ic ic-' + k + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[k] || '') + '</svg>'; }
  var S = 10, SQ = Math.sqrt(3);
  function xy(q, r) { return [S * SQ * (q + r / 2), S * 1.5 * r]; }
  function hexPts(x, y, s) { var p = []; for (var k = 0; k < 6; k++) { var a = Math.PI / 180 * (60 * k - 30); p.push((x + s * Math.cos(a)).toFixed(2) + ',' + (y + s * Math.sin(a)).toFixed(2)); } return p.join(' '); }
  function rot(d) { return -60 * d; }
  // una barchetta a vela del colore col (centrata in 0,0, prua verso destra)
  function boatBody(col) { return '<path d="M-6 2h12l-3 3.5h-7z" fill="#5a3a1a"/><path d="M0 1.5V-8" stroke="#3a2a10" stroke-width=".9"/><path d="M.5-8c4 2 5 5.5 4.5 9.5H.5z" fill="' + col + '" stroke="rgba(0,0,0,.45)" stroke-width=".6"/><path d="M-.5-6.5c-2.6 1.6-3.6 4.4-3.4 8H-.5z" fill="#fff" stroke="rgba(0,0,0,.35)" stroke-width=".5"/>'; }
  function arrow(d, cls) { return '<svg class="arr' + (cls ? ' ' + cls : '') + '" viewBox="-12 -12 24 24" aria-hidden="true"><g transform="rotate(' + rot(d) + ')"><path d="M-8 0H6M1-5l6 5-6 5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g></svg>'; }
  // la mappa: o = { col(p), me, plan: [[q,r]…] rotta prevista, moves: ultime rotte }
  function map(g, o) {
    var E = RVEngine, R = E.R, w = S * SQ * (R + .6), h = S * (1.5 * R + 1.2);
    var out = '<svg class="sea" viewBox="' + (-w).toFixed(1) + ' ' + (-h).toFixed(1) + ' ' + (2 * w).toFixed(1) + ' ' + (2 * h).toFixed(1) + '" role="img" aria-label="La mappa della regata">';
    out += '<defs><pattern id="rv-chk" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="2" height="2" fill="#fff"/><rect x="2" y="2" width="2" height="2" fill="#fff"/><rect x="2" width="2" height="2" fill="#1a2a3a"/><rect y="2" width="2" height="2" fill="#1a2a3a"/></pattern></defs>';
    for (var q = -R; q <= R; q++) for (var r = -R; r <= R; r++) {
      if (!E.onMap(q, r)) continue;
      var p = xy(q, r), isl = E.ISLANDS.indexOf(E.key(q, r)) >= 0, line = E.isLine(q, r);
      out += '<polygon class="hx' + (isl ? ' isl' : '') + (line ? ' line' : '') + '" points="' + hexPts(p[0], p[1], S * .98) + '"/>';
      if (line) out += '<polygon points="' + hexPts(p[0], p[1], S * .55) + '" fill="url(#rv-chk)" opacity=".7"/>';
      if (isl) out += '<g transform="translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')"><path d="M-.3 4c.2-3 .6-5 1.4-6.5M1.1-2.5c-1.8-2.2-4.5-2-6-.6 1.6-.3 3.4.1 4.6 1M1.1-2.5c.4-2.4 2.8-3.6 5-3-1.5.4-3 1.6-3.8 3.2M1.1-2.5c2 -.4 4 .6 4.8 2.4-1.4-.8-3-1-4.4-.8" stroke="#2f6a2a" stroke-width=".9" fill="#3f9a3a" stroke-linecap="round"/></g>';
    }
    E.BUOYS.forEach(function (b, k) { var p = xy(b[0], b[1]); out += '<g class="buoy"><circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (S * 1.75).toFixed(1) + '" fill="none" stroke="#ff9a3d" stroke-width=".7" stroke-dasharray="2 2"/><circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="5" fill="#ff7a2a" stroke="#fff" stroke-width="1.2"/><text x="' + p[0].toFixed(1) + '" y="' + (p[1] + 2.4).toFixed(1) + '" text-anchor="middle" font-family="Baloo 2, sans-serif" font-weight="800" font-size="7" fill="#fff">' + (k + 1) + '</text></g>'; });
    // le rotte dell'ultimo round
    (o.moves || []).forEach(function (m) {
      var pts = [m.from].concat(m.path.filter(function (x) { return Array.isArray(x); }));
      if (pts.length < 2) return;
      out += '<polyline class="trail" points="' + pts.map(function (c) { var p = xy(c[0], c[1]); return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '" stroke="' + o.col(m.p) + '"/>';
    });
    // la mia rotta prevista
    if (o.plan && o.plan.length > 1) out += '<polyline class="plan" points="' + o.plan.map(function (c) { var p = xy(c[0], c[1]); return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '"/>';
    // barche (più barche nella stessa casella si spostano un po')
    var seen = {};
    g.players.forEach(function (P, i) {
      var k = E.key(P.pos[0], P.pos[1]), n = seen[k] = (seen[k] || 0) + 1, p = xy(P.pos[0], P.pos[1]);
      var dx = (n - 1) % 3 * 4 - 4 * ((n - 1) % 3 ? 0 : 0), dy = Math.floor((n - 1) / 3) * 4;
      if (n > 1) { dx = [0, 5, -5, 0, 5, -5][n - 1]; dy = [0, 3, 3, -4, -4, -4][n - 1]; }
      out += '<g class="boat' + (i === o.me ? ' me' : '') + (P.done ? ' done' : '') + '" transform="translate(' + (p[0] + dx).toFixed(1) + ' ' + (p[1] + dy).toFixed(1) + ')">' + (i === o.me ? '<circle r="8.5" fill="none" stroke="#fff" stroke-width="1" opacity=".8"/>' : '') + boatBody(o.col(i)) + '</g>';
    });
    // il vento
    out += '<g class="windg" transform="translate(' + (w - 14).toFixed(1) + ' ' + (-h + 14).toFixed(1) + ')"><circle r="11" fill="rgba(255,255,255,.85)"/><g transform="rotate(' + rot(g.wind) + ')"><path d="M-7 0H5M0-4.5l5.5 4.5L0 4.5" fill="none" stroke="#1a5a8a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g></g>';
    return out + '</svg>';
  }
  function card(c, cls) {
    var C = RVEngine.CARDS.filter(function (x) { return x[0] === c; })[0];
    return '<span class="rc ' + c + (cls ? ' ' + cls : '') + '">' + icon(c) + '<b>' + C[1] + '</b><small>' + C[2] + '</small></span>';
  }
  function hero() {
    var h = '<svg class="hero-scene" viewBox="0 0 380 200" aria-hidden="true"><path d="M0 120c40-6 80 6 120 0s80-8 120 0 90 6 140-2v82H0z" fill="#2a7ab8"/>';
    h += '<path d="M0 140c40-6 80 6 120 0s80-8 120 0 90 6 140-2" fill="none" stroke="#8fd3f4" stroke-width="3" opacity=".6"/>';
    [[110, 112, '#ff6b5a', 4.2], [210, 126, '#3d8bfd', 3.2], [290, 118, '#2fb36d', 2.6]].forEach(function (b) { h += '<g transform="translate(' + b[0] + ' ' + b[1] + ') scale(' + b[3] + ')">' + boatBody(b[2]) + '</g>'; });
    h += '<g transform="translate(330 150)"><circle r="9" fill="#ff7a2a" stroke="#fff" stroke-width="2"/></g>';
    h += '<g transform="translate(40 40) scale(2.2)" color="#ffffff">' + IC.wind + '</g>';
    return h + '</svg>';
  }
  function defs() { return ''; }
  function logo() {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="rv-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fc0ee"/><stop offset=".6" stop-color="#bfe6fa"/><stop offset=".61" stop-color="#2a7ab8"/><stop offset="1" stop-color="#0a2a4a"/></linearGradient></defs>' +
      '<rect width="512" height="512" fill="url(#rv-bg)"/><g transform="translate(250 290) scale(20)">' + boatBody('#ff5a4a') + '</g>' +
      '<g transform="translate(40 50) scale(5)" color="#ffffff">' + IC.wind + '</g><circle cx="420" cy="400" r="26" fill="#ff7a2a" stroke="#fff" stroke-width="6"/></svg>';
  }
  return { icon: icon, map: map, arrow: arrow, card: card, boatBody: boatBody, hero: hero, defs: defs, logo: logo };
})();
