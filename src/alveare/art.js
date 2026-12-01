/* ===== Alveare: disegni (celle, fiori, api, logo) ===== */
var AVArt = (function () {
  var IC = {
    help: '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.2 9.3a2.9 2.9 0 1 1 4.3 2.5c-.9.5-1.5 1.1-1.5 2.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17.4" r="1.3" fill="currentColor"/>',
    honey: '<path d="M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5z" fill="#ffc83d" stroke="#9a6200" stroke-width="1.6" stroke-linejoin="round"/><path d="M8 10c1.5-1.4 6.5-1.4 8 0" fill="none" stroke="#fff3c0" stroke-width="1.6" stroke-linecap="round"/>',
    flower: '<g fill="#ff8fb8">' + [0, 72, 144, 216, 288].map(function (a) { return '<ellipse cx="12" cy="6.5" rx="3.6" ry="4.6" transform="rotate(' + a + ' 12 12)"/>'; }).join('') + '</g><circle cx="12" cy="12" r="3.4" fill="#ffd23d" stroke="#b87a00" stroke-width="1.2"/>',
    bee: beeBody('#ffc83d'),
    check: '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
  };
  function beeBody(col) {
    return '<ellipse cx="8.5" cy="7.5" rx="4" ry="3" fill="#e8f6ff" stroke="#7fa6c0" stroke-width="1" transform="rotate(-25 8.5 7.5)"/><ellipse cx="15" cy="7" rx="4" ry="3" fill="#e8f6ff" stroke="#7fa6c0" stroke-width="1" transform="rotate(25 15 7)"/>' +
      '<ellipse cx="12" cy="14" rx="6" ry="5" fill="' + col + '" stroke="#2a1a00" stroke-width="1.4"/><path d="M9.3 9.9v8.2M12 9v10M14.7 9.9v8.2" stroke="#2a1a00" stroke-width="1.6"/><circle cx="6.8" cy="13" r="1" fill="#2a1a00"/>';
  }
  function icon(k) { return '<svg class="ic ic-' + k + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[k] || '') + '</svg>'; }
  var S = 10, SQ = Math.sqrt(3);
  function xy(c) { return [S * SQ * (c.q + c.r / 2), S * 1.5 * c.r]; }
  function hexPts(x, y, s) { var p = []; for (var k = 0; k < 6; k++) { var a = Math.PI / 180 * (60 * k - 30); p.push((x + s * Math.cos(a)).toFixed(2) + ',' + (y + s * Math.sin(a)).toFixed(2)); } return p.join(' '); }
  var PET = ['#ff8fb8', '#b48cff', '#ff9a52'];   // fiori da 1, 2 e 3
  function flowerAt(x, y, v, s) {
    var h = '<g class="fl" transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') scale(' + s + ')">';
    for (var k = 0; k < 5 + v; k++) h += '<ellipse cx="0" cy="-4.3" rx="2.4" ry="3.6" fill="' + PET[v - 1] + '" stroke="rgba(0,0,0,.25)" stroke-width=".5" transform="rotate(' + (360 / (5 + v) * k).toFixed(1) + ')"/>';
    return h + '<circle r="3.4" fill="#ffd23d" stroke="#b87a00" stroke-width=".8"/><text y="1.6" text-anchor="middle" font-family="Baloo 2, sans-serif" font-weight="800" font-size="5" fill="#5a3200">' + v + '</text></g>';
  }
  // l'alveare intero: celle, fiori, api. o = { sel, last, can, col(p), won(i) }
  function board(g, o) {
    var R = g.R, w = S * SQ * (R + .6), hgt = S * (1.5 * R + 1.15);
    var out = '<svg class="hive" viewBox="' + (-w).toFixed(1) + ' ' + (-hgt).toFixed(1) + ' ' + (2 * w).toFixed(1) + ' ' + (2 * hgt).toFixed(1) + '" role="img" aria-label="L’alveare">';
    g.cells.forEach(function (c, i) {
      var p = xy(c), x = p[0], y = p[1], cls = 'cell';
      if (c.f) cls += ' flower' + (c.won ? ' done' : '');
      else if (c.o >= 0) cls += ' bee';
      else if (o.can) cls += ' free';
      if (i === o.sel) cls += ' sel';
      if (i === o.last) cls += ' last';
      var fill = c.o >= 0 ? o.col(c.o) : c.f ? '#5a8a2a' : '#f7c65a';
      out += '<g class="' + cls + '"' + (o.can && !c.f && c.o < 0 ? ' data-act="cell" data-i="' + i + '"' : '') + '><polygon points="' + hexPts(x, y, S * .96) + '" fill="' + fill + '"/>';
      if (c.f) {
        if (c.won && c.won.length) c.won.forEach(function (q, k) { out += '<polygon class="ring" points="' + hexPts(x, y, S * (.86 - k * .12)) + '" fill="none" stroke="' + o.col(q) + '" stroke-width="1.6"/>'; });
        out += flowerAt(x, y, c.f, c.won ? .82 : 1);
      } else if (c.o >= 0) out += '<g class="bz"><g transform="translate(' + (x - 6).toFixed(2) + ' ' + (y - 6.2).toFixed(2) + ') scale(.5)">' + beeBody('#fff3c0') + '</g></g>';
      else out += '<polygon class="inner" points="' + hexPts(x, y, S * .62) + '" fill="none" stroke="rgba(154,98,0,.35)" stroke-width=".8"/>';
      out += '</g>';
    });
    return out + '</svg>';
  }
  function hero() {
    var h = '<svg class="hero-scene" viewBox="0 0 380 200" aria-hidden="true">';
    var cols = ['#ffc83d', '#f7b52a', '#ffd86a'], spots = [[230, 60], [262, 60], [294, 60], [214, 88], [246, 88], [278, 88], [310, 88], [230, 116], [262, 116], [294, 116], [246, 144], [278, 144]];
    spots.forEach(function (s, k) { h += '<polygon points="' + hexPts(s[0], s[1], 17) + '" fill="' + cols[k % 3] + '" stroke="#9a6200" stroke-width="2"/>'; });
    h += '<g transform="translate(262 88) scale(2.3)">' + flowerAt(0, 0, 3, 1).replace(/<text[\s\S]*?<\/text>/, '') + '</g>';
    h += '<g transform="translate(190 120) scale(2.2)">' + beeBody('#ff6b5a') + '</g><g transform="translate(320 28) scale(1.8) rotate(12)">' + beeBody('#3d8bfd') + '</g><g transform="translate(300 140) scale(1.6) rotate(-10)">' + beeBody('#2fb36d') + '</g>';
    return h + '</svg>';
  }
  function defs() { return ''; }
  function logo() {
    var h = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><radialGradient id="av-bg" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".6" stop-color="#f0a92a"/><stop offset="1" stop-color="#8a4f00"/></radialGradient></defs><rect width="512" height="512" fill="url(#av-bg)"/>';
    [[256, 256], [256, 150], [256, 362], [164, 203], [348, 203], [164, 309], [348, 309]].forEach(function (s, k) { h += '<polygon points="' + hexPts(s[0], s[1], 58) + '" fill="' + (k ? '#ffc83d' : '#fff0b8') + '" stroke="#8a5200" stroke-width="8"/>'; });
    h += '<g transform="translate(256 256) scale(9)">' + flowerAt(0, 0, 2, 1).replace(/<text[\s\S]*?<\/text>/, '') + '</g>';
    return h + '<g transform="translate(300 300) scale(7)">' + beeBody('#ff5a4a') + '</g></svg>';
  }
  return { icon: icon, board: board, beeBody: beeBody, hero: hero, defs: defs, logo: logo };
})();
