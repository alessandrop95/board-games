/* ===== Costellazioni: disegni (cielo, stelle, buco nero, osservatorio, logo) ===== */
var CSArt = (function () {
  function star(x, y, r, col, rot) { var d = ''; for (var i = 0; i < 8; i++) { var a = Math.PI / 4 * i + (rot || 0), q = i % 2 ? r * .34 : r; d += (i ? 'L' : 'M') + (x + Math.sin(a) * q).toFixed(1) + ' ' + (y - Math.cos(a) * q).toFixed(1); } return '<path d="' + d + 'z" fill="' + col + '"/>'; }
  var IC = {
    help: '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.200 9.300a2.900 2.900 0 1 1 4.300 2.500c-.9.5-1.500 1.100-1.500 2.200" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17.400" r="1.300" fill="currentColor"/>',
    scope: '<path d="M3 13.500l12-7 3 5.200-12 7zM15 6.500l2-1.200 4 7-2 1.100M10.500 16L7 21M11.500 15.500L15 21" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linejoin="round" stroke-linecap="round"/>',
    star: star(12, 12, 10.5, 'currentColor'),
    hole: '<circle cx="12" cy="12" r="5" fill="#05030d"/><ellipse cx="12" cy="12" rx="11" ry="4.200" fill="none" stroke="currentColor" stroke-width="2" transform="rotate(-22 12 12)"/>'
  };
  function icon(k) { return '<svg class="ic ic-' + k + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[k] || '') + '</svg>'; }
  function dust(n, w, h, seed) { var o = '', s = seed; function r() { s = (s * 9301 + 49297) % 233280; return s / 233280; } for (var i = 0; i < n; i++) o += '<circle cx="' + (r() * w).toFixed(0) + '" cy="' + (r() * h).toFixed(0) + '" r="' + (.5 + r() * 1.3).toFixed(1) + '" fill="#fff" opacity="' + (.25 + r() * .6).toFixed(2) + '"/>'; return o; }
  function fig(pts, links, col, r) { return '<path d="' + links.map(function (l) { return 'M' + pts[l[0]].join(' ') + 'L' + pts[l[1]].join(' '); }).join('') + '" stroke="' + col + '" stroke-width="2.500" opacity=".75" fill="none"/>' + pts.map(function (p, i) { return star(p[0], p[1], r * (i % 3 ? .8 : 1.15), col); }).join(''); }
  // costellazioni inventate: una volpe e una barca a vela
  var FOX = [[40, 60], [62, 98], [100, 104], [138, 98], [160, 60], [146, 132], [100, 172], [54, 132]], FOXL = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0]];
  var BOAT = [[262, 70], [262, 150], [318, 146], [226, 162], [336, 162], [310, 190], [250, 190]], BOATL = [[0, 1], [0, 2], [2, 1], [3, 4], [4, 5], [5, 6], [6, 3]];
  function hero() {
    return '<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMin slice"><defs><linearGradient id="cs-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1038"/><stop offset=".55" stop-color="#2a2468"/><stop offset="1" stop-color="#4a2f73"/></linearGradient><linearGradient id="cs-f" x1="0" y1="0" x2="0" y2="1"><stop offset=".4" stop-color="#090c2a" stop-opacity="0"/><stop offset=".68" stop-color="#090c2a" stop-opacity=".95"/></linearGradient></defs><rect width="400" height="400" fill="url(#cs-g)"/>' + dust(90, 400, 260, 7) +
      fig(FOX, FOXL, '#ff9a82', 9) + fig(BOAT, BOATL, '#7fd0ff', 9) + star(206, 48, 13, '#ffe08a') + '<circle cx="356" cy="44" r="19" fill="#ffe9b8"/><circle cx="348" cy="39" r="17" fill="#141646"/><path d="M0 262q60-40 130-20t130-6 140 14v150H0z" fill="#0d0f33"/><rect width="400" height="400" fill="url(#cs-f)"/></svg>';
  }
  function back() { return '<svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMin slice"><defs><linearGradient id="cs-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0e33"/><stop offset=".6" stop-color="#1c1a52"/><stop offset="1" stop-color="#33245f"/></linearGradient></defs><rect width="400" height="800" fill="url(#cs-b)"/>' + dust(130, 400, 800, 21) + '</svg>'; }
  function logo() { var p = [[120, 150], [230, 250], [370, 130], [400, 300], [270, 390], [140, 350]]; return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="cs-l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#151a5a"/><stop offset="1" stop-color="#4a2f7d"/></linearGradient></defs><rect width="512" height="512" fill="url(#cs-l)"/>' + dust(40, 512, 512, 3) + '<path d="M120 150L230 250 370 130 400 300 270 390 140 350 230 250" fill="none" stroke="#ffe08a" stroke-width="9" stroke-linejoin="round" opacity=".7"/>' + p.map(function (q, i) { return star(q[0], q[1], i === 1 ? 74 : 44, i % 2 ? '#ffe08a' : i === 0 || i === 4 ? '#ff9a82' : '#7fd0ff'); }).join('') + '</svg>'; }
  return { icon: icon, star: star, hero: hero, back: back, defs: function () { return ''; }, logo: logo };
})();
if (typeof module !== 'undefined') module.exports = CSArt;
