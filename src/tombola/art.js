/* ===== Tombola: disegni (panariello, numeri di legno, lucine, logo) ===== */
var TOArt = (function () {
  var IC = {
    help: '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.2 9.3a2.9 2.9 0 1 1 4.3 2.5c-.9.5-1.5 1.1-1.5 2.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17.4" r="1.3" fill="currentColor"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
    coin: '<circle cx="12" cy="12" r="9.5" fill="#f4c04a" stroke="#a86a12" stroke-width="1.5"/><circle cx="12" cy="12" r="6.4" fill="none" stroke="#a86a12" stroke-width="1.2"/><path d="M12 8.2l1.2 2.5 2.7.3-2 1.9.5 2.7-2.4-1.3-2.4 1.3.5-2.7-2-1.9 2.7-.3z" fill="#a86a12"/>',
    voice: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.5z" fill="currentColor"/><path d="M15.500 8.800a4.500 4.500 0 0 1 0 6.400M18 6a8.300 8.300 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    mute: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/><path d="M16 9.500l5 5M21 9.500l-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    board: '<rect x="3" y="4" width="18" height="16" rx="2.500" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 9.300h18M3 14.700h18M9 4v16M15 4v16" stroke="currentColor" stroke-width="1.500"/>',
    undo: '<path d="M8 6L4 10l4 4M4 10h10a5.500 5.500 0 0 1 0 11h-3" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>',
    basket: '<path d="M4 9h16l-1.800 10a2 2 0 0 1-2 1.700H7.800a2 2 0 0 1-2-1.700z" fill="#c98a45" stroke="#6e431a" stroke-width="1.400"/><path d="M5 13h14M5.600 16.600h12.800" stroke="#6e431a" stroke-width="1.200"/><path d="M6.500 9C7 4.500 9 3 12 3s5 1.500 5.500 6" fill="none" stroke="#6e431a" stroke-width="1.800"/>'
  };
  function icon(k) { return '<svg class="ic ic-' + k + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[k] || '') + '</svg>'; }
  // un numero di legno: dischetto tornito con il numero inciso in rosso
  function token(n, x, y, r, rot) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ')"><ellipse cx="0" cy="' + r * .16 + '" rx="' + r + '" ry="' + r + '" fill="#8a5521"/><circle r="' + r + '" fill="#e9bd7c"/><circle r="' + r * .82 + '" fill="none" stroke="#c48a45" stroke-width="' + r * .07 + '"/>' +
      '<path d="M' + -r * .7 + ' ' + -r * .25 + 'q' + r * .7 + ' ' + -r * .3 + ' ' + r * 1.4 + ' 0M' + -r * .72 + ' ' + r * .32 + 'q' + r * .7 + ' ' + r * .22 + ' ' + r * 1.44 + ' 0" stroke="#d6a55f" stroke-width="' + r * .05 + '" fill="none"/>' +
      '<text y="' + r * .36 + '" text-anchor="middle" font-family="Yeseva One, Georgia, serif" font-size="' + r * 1.05 + '" fill="#a3161c">' + n + '</text></g>';
  }
  function big(n) { return '<svg class="tok" viewBox="-54 -54 108 116" aria-hidden="true">' + token(n, 0, 0, 50) + '</svg>'; }
  function basket() {
    return '<path d="M-78-6C-70-96 70-96 78-6" fill="none" stroke="#8a5521" stroke-width="12"/><path d="M-78-6C-70-96 70-96 78-6" fill="none" stroke="#c98a45" stroke-width="5" stroke-dasharray="9 7"/>' +
      '<path d="M-96-8H96L80 78q-2 10-14 10H-66q-12 0-14-10z" fill="#b87738"/>' + [8, 26, 44, 62].map(function (y, i) { var w = 92 - y * .19; return '<path d="M' + -w + ' ' + y + 'q' + w / 4 + ' ' + (i % 2 ? 8 : -8) + ' ' + w / 2 + ' 0t' + w / 2 + ' 0 ' + w / 2 + ' 0 ' + w / 2 + ' 0" fill="none" stroke="' + (i % 2 ? '#8a5521' : '#dca35a') + '" stroke-width="5"/>'; }).join('') +
      '<path d="M-102-14H102v14H-102z" fill="#dca35a"/><path d="M-98-7H98" stroke="#8a5521" stroke-width="3" stroke-dasharray="10 8"/>';
  }
  function lights(y, w, n) {
    var cols = ['#ffcf5a', '#ff6b5a', '#8fe08a', '#7fd0ff'], o = '', d = 'M0 ' + y, step = w / n;
    for (var i = 0; i < n; i++) { d += 'q' + step / 2 + ' 26 ' + step + ' 0'; }
    o = '<path d="' + d + '" fill="none" stroke="#0a2a1f" stroke-width="2.500"/>';
    for (i = 0; i < n; i++) o += '<g transform="translate(' + (i + .5) * step + ' ' + (y + 16) + ')"><circle r="15" fill="' + cols[i % 4] + '" opacity=".22"/><path d="M-3.500-3h7v4h-7z" fill="#0a2a1f"/><path d="M0 1c6 4 5 14 0 16-5-2-6-12 0-16z" fill="' + cols[i % 4] + '"/></g>';
    return o;
  }
  function card(x, y, s, rot) {
    var nums = [[4, 0, 21, 0, 45, 0, 62, 78, 0], [0, 15, 0, 33, 47, 0, 0, 71, 90], [9, 0, 28, 0, 0, 56, 69, 0, 84]], o = '<g transform="translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ') scale(' + s + ')"><rect x="-6" y="-6" width="192" height="72" rx="8" fill="#b3242b"/><rect width="180" height="60" rx="3" fill="#fff8e6"/>';
    nums.forEach(function (r, j) { r.forEach(function (n, i) { o += '<rect x="' + (i * 20 + 1) + '" y="' + (j * 20 + 1) + '" width="18" height="18" rx="2" fill="' + (n ? '#fffdf6' : '#f0dfba') + '" stroke="#d9b981" stroke-width=".8"/>' + (n ? '<text x="' + (i * 20 + 10) + '" y="' + (j * 20 + 15) + '" text-anchor="middle" font-family="Yeseva One, Georgia, serif" font-size="12.500" fill="#3a1a10">' + n + '</text>' : ''); }); });
    return o + '<circle cx="90" cy="10" r="7" fill="#1f7a4d" opacity=".78"/><circle cx="130" cy="10" r="7" fill="#1f7a4d" opacity=".78"/></g>';
  }
  function hero() {
    return '<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMin slice"><defs><radialGradient id="to-g" cx=".5" cy=".2" r=".9"><stop offset="0" stop-color="#22875a"/><stop offset=".55" stop-color="#0f4d36"/><stop offset="1" stop-color="#072a1e"/></radialGradient><linearGradient id="to-f" x1="0" y1="0" x2="0" y2="1"><stop offset=".3" stop-color="#072a1e" stop-opacity="0"/><stop offset=".62" stop-color="#072a1e" stop-opacity=".92"/></linearGradient></defs>' +
      '<rect width="400" height="400" fill="url(#to-g)"/>' + lights(14, 400, 9) + '<g transform="translate(250 146) scale(.86)">' + basket() + '</g>' + token(47, 196, 116, 25, -14) + token(90, 246, 104, 27, 8) + token(8, 298, 118, 24, 16) + '<g transform="translate(250 146) scale(.86)"><path d="M-96-8H96L93 10H-93z" fill="#b87738"/><path d="M-102-14H102v14H-102z" fill="#dca35a"/><path d="M-98-7H98" stroke="#8a5521" stroke-width="3" stroke-dasharray="10 8"/></g>' +
      card(26, 116, .74, -9) + token(25, 74, 206, 22, -8) + token(77, 348, 212, 23, 12) + '<rect width="400" height="400" fill="url(#to-f)"/></svg>';
  }
  function back() { return '<svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMin slice"><defs><radialGradient id="to-b" cx=".5" cy=".12" r=".95"><stop offset="0" stop-color="#1b6b49"/><stop offset=".5" stop-color="#0d4330"/><stop offset="1" stop-color="#062419"/></radialGradient></defs><rect width="400" height="800" fill="url(#to-b)"/></svg>'; }
  function defs() { return ''; }
  function logo() { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><radialGradient id="to-l" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#2a9a68"/><stop offset="1" stop-color="#0a3a28"/></radialGradient></defs><rect width="512" height="512" fill="url(#to-l)"/>' + card(92, 296, 1.82, -7) + token(90, 256, 190, 128, -6) + '</svg>'; }
  return { icon: icon, big: big, hero: hero, back: back, defs: defs, logo: logo };
})();
if (typeof module !== 'undefined') module.exports = TOArt;
