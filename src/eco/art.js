/* ===== Senza eco: disegni (onde sonore, fumetti, orecchio, logo) ===== */
var SEArt = (function () {
  var IC = {
    help: '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.200 9.300a2.900 2.900 0 1 1 4.300 2.500c-.9.5-1.500 1.100-1.500 2.200" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17.400" r="1.300" fill="currentColor"/>',
    ear: '<path d="M7 10a5.500 5.500 0 1 1 11 0c0 3.500-3 4.500-3.500 7.500-.4 2.300-1.700 3.500-3.500 3.500a3.200 3.200 0 0 1-3.200-3M10 10a2.500 2.500 0 0 1 5 0c0 1.700-2 2-2 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    pen: '<path d="M4 20l1-4.500L16 4.500 19.500 8 8.500 19z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    check: '<path d="M5 12.500l4.500 4.500L19 7.500" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>'
  };
  function icon(k) { return '<svg class="ic ic-' + k + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[k] || '') + '</svg>'; }
  function rings(x, y, n, step, col, op) { var o = ''; for (var i = n; i >= 1; i--) o += '<circle cx="' + x + '" cy="' + y + '" r="' + i * step + '" fill="none" stroke="' + col + '" stroke-width="' + (10 - i) * .55 + '" opacity="' + (op * (1 - i / (n + 1))).toFixed(2) + '"/>'; return o; }
  function bubble(x, y, w, h, col, side, inner) { var t = side < 0 ? 'M' + (x + 24) + ' ' + (y + h - 4) + 'l-14 26 34-24z' : 'M' + (x + w - 24) + ' ' + (y + h - 4) + 'l14 26-34-24z'; return '<path d="' + t + '" fill="' + col + '"/><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + h / 2.4 + '" fill="' + col + '"/>' + (inner || ''); }
  function lines(x, y, w, col) { return '<path d="M' + x + ' ' + y + 'h' + w + '" stroke="' + col + '" stroke-width="8" stroke-linecap="round"/>'; }
  // la mascotte: una conchiglia-orecchio che ascolta
  function listener(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M-46 8C-52-40-14-66 20-56 58-45 62 0 36 24 20 39 22 54 4 62-20 72-42 52-46 8z" fill="#ffd9c7"/><path d="M-24 4C-28-26-4-42 16-34 38-25 36 0 20 12 8 21 12 32 0 36-12 39-22 26-24 4z" fill="#ff8f7a"/><path d="M-6 0c-2-12 6-18 14-14 8 5 4 14-3 18-5 3-3 8-7 9" fill="none" stroke="#8a2f3f" stroke-width="7" stroke-linecap="round"/></g>';
  }
  function back() { return '<svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMin slice"><defs><linearGradient id="se-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3196"/><stop offset=".45" stop-color="#262061"/><stop offset="1" stop-color="#16133a"/></linearGradient></defs><rect width="400" height="800" fill="url(#se-b)"/>' + rings(200, 230, 8, 46, '#8be8cf', .22) + '</svg>'; }
  function logo() { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="se-l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a4ed0"/><stop offset="1" stop-color="#1e1a52"/></linearGradient></defs><rect width="512" height="512" fill="url(#se-l)"/>' + rings(256, 262, 6, 44, '#8be8cf', 1) + listener(256, 262, 2.1) + '</svg>'; }
  return { icon: icon, back: back, defs: function () { return ''; }, logo: logo, ear: function () { return '<svg viewBox="-70 -76 140 152" aria-hidden="true">' + listener(0, 0, 1) + '</svg>'; } };
})();
if (typeof module !== 'undefined') module.exports = SEArt;
