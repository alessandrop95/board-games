/* ===== Giradischi: disegni (vinile, strisce, giradischi, logo) ===== */
var GDArt = (function () {
  var DEC = { 195: '#e9b949', 196: '#f28f3b', 197: '#d9532c', 198: '#c8407d', 199: '#7a5bd0', 200: '#3d86d6', 201: '#1fa99a', 202: '#7bb241' };
  function col(y) { return DEC[Math.floor(y / 10)] || '#e9b949'; }
  var IC = {
    help: '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.200 9.300a2.900 2.900 0 1 1 4.300 2.500c-.9.5-1.500 1.100-1.500 2.200" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17.400" r="1.300" fill="currentColor"/>',
    token: '<circle cx="12" cy="12" r="9.800" fill="#f2b441" stroke="#8a4b12" stroke-width="1.500"/><path d="M10 16.500V8.200l5.500-1.200v7.500" fill="none" stroke="#6b3408" stroke-width="1.800"/><circle cx="8.700" cy="16.500" r="1.900" fill="#6b3408"/><circle cx="14.200" cy="14.700" r="1.900" fill="#6b3408"/>',
    dj: '<path d="M4 14v-2a8 8 0 0 1 16 0v2" fill="none" stroke="currentColor" stroke-width="2.200"/><rect x="2.500" y="13" width="5" height="7.500" rx="2" fill="currentColor"/><rect x="16.500" y="13" width="5" height="7.500" rx="2" fill="currentColor"/>',
    play: '<path d="M7 4.500v15l12.500-7.500z" fill="currentColor"/>'
  };
  function icon(k) { return '<svg class="ic ic-' + k + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[k] || '') + '</svg>'; }
  function vinyl(x, y, r, lab, txt) {
    var o = '<g transform="translate(' + x + ' ' + y + ')"><circle r="' + r + '" fill="#17100d"/>'; [.92, .83, .74, .65, .56, .48].forEach(function (k, i) { o += '<circle r="' + (r * k).toFixed(1) + '" fill="none" stroke="#fff" stroke-opacity="' + (i % 2 ? .07 : .13) + '" stroke-width="' + (r * .012).toFixed(2) + '"/>'; });
    return o + '<path d="M0 0L' + -r * .5 + ' ' + -r * .8 + 'A' + r * .94 + ' ' + r * .94 + ' 0 0 1 ' + -r * .12 + ' ' + -r * .93 + 'zM0 0L' + r * .5 + ' ' + r * .8 + 'A' + r * .94 + ' ' + r * .94 + ' 0 0 1 ' + r * .12 + ' ' + r * .93 + 'z" fill="#fff" opacity=".1"/><circle r="' + r * .39 + '" fill="' + lab + '"/><circle r="' + r * .33 + '" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="' + r * .012 + '"/>' + (txt ? '<text y="' + r * .115 + '" text-anchor="middle" font-family="Righteous, sans-serif" font-size="' + r * .3 + '" fill="#fff">' + txt + '</text>' : '<circle r="' + r * .045 + '" fill="#17100d"/>') + '</g>';
  }
  function stripes(d, w, cols) { return cols.map(function (c, i) { return '<path d="' + d(i * w) + '" fill="none" stroke="' + c + '" stroke-width="' + (w + .6) + '"/>'; }).join(''); }
  var C = ['#f2b441', '#e87b35', '#cf4a2b', '#1f9a8f'];
  function hero() {
    return '<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMin slice"><defs><linearGradient id="gd-f" x1="0" y1="0" x2="0" y2="1"><stop offset=".42" stop-color="#23130c" stop-opacity="0"/><stop offset=".68" stop-color="#23130c" stop-opacity=".96"/></linearGradient></defs><rect width="400" height="400" fill="#f6e3bf"/>' +
      stripes(function (k) { return 'M-10 ' + (40 + k) + 'H150Q' + (250 - k) + ' ' + (40 + k) + ' ' + (250 - k) + ' ' + (140 + k * .2) + 'V420'; }, 20, C) + '<rect x="96" y="34" width="232" height="204" rx="22" fill="#5a2f1a"/><rect x="106" y="44" width="212" height="184" rx="15" fill="#7a4326"/>' + vinyl(196, 136, 82, '#cf4a2b') +
      '<circle cx="296" cy="70" r="13" fill="#e9d3a4"/><path d="M296 70v92l-34 28" fill="none" stroke="#e9d3a4" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><path d="M266 182l-16 14 9 10 16-13z" fill="#f2b441"/><circle cx="298" cy="206" r="8" fill="#f2b441"/><rect width="400" height="400" fill="url(#gd-f)"/></svg>';
  }
  function back() { return '<svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMin slice"><rect width="400" height="800" fill="#2e1a11"/><g opacity=".3">' + stripes(function (k) { return 'M-10 ' + (560 + k) + 'H180Q' + (330 - k) + ' ' + (560 + k) + ' ' + (330 - k) + ' ' + (690 + k * .2) + 'V820'; }, 22, C) + '</g></svg>'; }
  function logo() { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#f6e3bf"/>' + stripes(function (k) { return 'M-20 ' + (330 + k) + 'H532'; }, 42, C) + vinyl(256, 236, 186, '#cf4a2b') + '<circle cx="430" cy="70" r="24" fill="#5a2f1a"/><path d="M430 70v150l-62 62" fill="none" stroke="#5a2f1a" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/></svg>'; }
  return { icon: icon, col: col, hero: hero, back: back, defs: function () { return ''; }, logo: logo, disc: function (y) { return '<svg viewBox="-100 -100 200 200" aria-hidden="true">' + vinyl(0, 0, 98, y ? col(y) : '#cf4a2b', y ? String(y) : '?') + '</svg>'; } };
})();
if (typeof module !== 'undefined') module.exports = GDArt;
