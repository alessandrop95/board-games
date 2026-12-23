/* ===== Burraco: carte francesi disegnate da zero (semi, figure, jolly, dorso) =====
   Indici grandi, perché in mano le carte stanno molto sovrapposte; Fante, Donna e Re a mezzo busto dentro un arco. Carte 0-103 (due mazzi), 104-107 jolly. */
var BUArt = (function () {
  var E = BUEngine;
  var RED = '#d93a45', BLACK = '#1d2a44';
  var SUIT = [
    'M0-9.5C4-5 9.5-1.6 9.5 2.6 9.5 6 6.6 8 3.9 8 2.4 8 1.2 7.2.6 6.3L2 9.6H-2l1.4-3.3C-1.2 7.2-2.4 8-3.9 8-6.6 8-9.5 6-9.5 2.6-9.5-1.6-4-5 0-9.5Z',
    'M0 9C-4-1.5-9.5-2.5-9.5-6.2-9.5-9-7.3-10.2-5.3-10.2-3-10.2-1-8.9 0-6.6 1-8.9 3-10.2 5.3-10.2 7.3-10.2 9.5-9 9.5-6.2 9.5-2.5 4-1.5 0 9Z',
    'M0-10L7.6 0 0 10-7.6 0Z',
    'M0-9.6A4.2 4.2 0 0 1 3.4-2.8 4.2 4.2 0 1 1 1.6 4.2L2.6 9.6H-2.6L-1.6 4.2A4.2 4.2 0 1 1-3.4-2.8 4.2 4.2 0 0 1 0-9.6Z'
  ];
  var FONT = "font-family=\"'Bricolage Grotesque',system-ui,sans-serif\" font-weight=\"800\"";
  function suitColor(s) { return s === 1 || s === 2 ? RED : BLACK; }
  function suitPath(s, x, y, k, fill) { return '<path d="' + SUIT[s] + '" transform="translate(' + x + ' ' + y + ') scale(' + k + ')" fill="' + (fill || suitColor(s)) + '"/>'; }
  function suitIcon(s, size) { return '<svg class="sic" viewBox="-11 -11 22 22" width="' + (size || 14) + '" height="' + (size || 14) + '" aria-hidden="true">' + suitPath(s, 0, 0, 1) + '</svg>'; }
  var RL = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K' };
  var SKIN = '#f3c9a3', SHADE = '#dfa67c', LINE = '#1d2a44', GOLD = '#f0b43c', PAPER = '#fffaf0';
  function head(x, y, beard) {   // viso a due toni, con il naso ricavato dall'ombra
    return '<path d="M' + (x - 6) + ' ' + (y + 10) + 'h12v12h-12z" fill="' + SHADE + '"/><ellipse cx="' + x + '" cy="' + y + '" rx="12.500" ry="14.500" fill="' + SKIN + '"/><path d="M' + x + ' ' + (y - 3) + 'l3.300 7H' + x + 'v10.500a12.500 14.500 0 0 0 0-29z" fill="' + SHADE + '" opacity=".6"/>' +
      '<path d="M' + (x - 5) + ' ' + (y - 1) + 'h.01M' + (x + 5) + ' ' + (y - 1) + 'h.01" stroke="' + LINE + '" stroke-width="3" stroke-linecap="round"/>' + (beard ? '' : '<path d="M' + (x - 3) + ' ' + (y + 8) + 'q3 2.200 6 0" stroke="#b03a35" stroke-width="2" fill="none" stroke-linecap="round"/>');
  }
  // figure a mezzo busto dentro un arco: Fante (J), Donna (Q), Re (K)
  function portrait(r, s, col) {
    var red = s === 1 || s === 2, d = red ? '#9c1f30' : '#0f1930', t = red ? '#fbdcd3' : '#d6e0ee', w = red ? '#1f8a86' : '#e2574c';
    var o = '<path d="M22 134V62C22 38 38 26 59 26s36 12 36 36v64a8 8 0 0 1-8 8z" fill="' + t + '"/><g transform="translate(9 -1)">';
    o += '<path d="M13 135C14 110 28 101 44 99h12c18 2 29 11 30 28a8 8 0 0 1-8 8z" fill="' + col + '"/><path d="M50 99h6c18 2 29 11 30 28a8 8 0 0 1-8 8H50z" fill="' + d + '" opacity=".7"/>';
    if (r === 11) {   // Fante: caschetto rosso, cappello a tesa con piuma, fazzoletto
      o += '<path d="M36 82C33 60 41 54 50 54s17 6 14 28l-4 8H40z" fill="#b5562b"/>' + head(50, 78) + '<path d="M37 73c3-11 9-8 13-8s10-3 13 8c1-14-6-16-13-16s-14 2-13 16z" fill="#b5562b"/>' +
        '<path d="M37 99l13 8 13-8 3 8-16 9-16-9z" fill="' + w + '"/><path d="M27 62c8-4 12-5 13-14 1-7 21-9 23 0 1 8 5 9 12 11-9 9-36 13-48 3z" fill="' + col + '"/><path d="M40 53c7 4 17 3 23-1l1 5c-7 4-18 5-25 1z" fill="' + GOLD + '"/><path d="M61 53C62 40 70 34 82 35c-2 10-9 17-18 20z" fill="' + PAPER + '"/>';
    } else if (r === 12) {   // Donna: capelli scuri raccolti, diadema, orecchini e collana
      o += '<path d="M33 80C30 56 40 50 50 50s20 6 17 30c4 8 3 16-2 20H35c-5-4-6-12-2-20z" fill="#3b2540"/><circle cx="50" cy="47" r="8" fill="#3b2540"/>' + head(50, 78) +
        '<path d="M36.500 78C36 64 44 60 52 62c5 1 10 4 11.500 16C67 62 60 56 50 56s-17 6-13.500 22z" fill="#3b2540"/><path d="M36 60l5 4 4-7 5 6 5-6 4 7 5-4-2 9c-8-4-16-4-24 0z" fill="' + GOLD + '"/><circle cx="50" cy="62.500" r="1.800" fill="' + w + '"/><circle cx="37" cy="87" r="2.200" fill="' + GOLD + '"/><circle cx="63" cy="87" r="2.200" fill="' + GOLD + '"/>' +
        '<path d="M34 101c10 10 22 10 32 0" stroke="' + PAPER + '" stroke-width="4.500" stroke-dasharray=".1 5.400" stroke-linecap="round" fill="none"/><path d="M50 108l4 6-4 6-4-6z" fill="' + w + '"/>';
    } else {   // Re: barba nera, corona bassa, mantello con bordo chiaro
      o += '<path d="M24 105c8-6 16-8 26-8s18 2 26 8l-8 12c-5-7-11-9-18-9s-13 2-18 9z" fill="' + PAPER + '"/><path d="M34 103l2 5M43 100l1 4M57 100l-1 4M66 103l-2 5" stroke="' + LINE + '" stroke-width="2.200" stroke-linecap="round"/>' + head(50, 76, true) +
        '<path d="M36 74c-1 22 6 31 14 31s15-9 14-31c-3 5-8 7-14 7s-11-2-14-7z" fill="#2c2433"/><path d="M50 81c6 0 11-2 14-7 1 22-6 31-14 31z" fill="#17121d"/><path d="M44 88q6 3.500 12 0" stroke="#e58b7b" stroke-width="2.200" fill="none" stroke-linecap="round"/>' +
        '<path d="M34 66l-3-21 10 7 9-12 9 12 10-7-3 21z" fill="' + GOLD + '"/><path d="M50 40l9 12 10-7-3 21H50z" fill="#c07d12" opacity=".5"/><path d="M34 60h32l-.800 6.500H34.800z" fill="' + w + '"/><circle cx="50" cy="39" r="3" fill="' + w + '"/>';
    }
    return o + '</g>';
  }
  // disposizione dei semi da 2 a 10 (carta 100×140); quelli nella metà bassa sono capovolti
  var L = 45, C = 61, R = 77;
  var PIPS = {
    2: [[C, 32], [C, 108]], 3: [[C, 32], [C, 70], [C, 108]], 4: [[L, 32], [R, 32], [L, 108], [R, 108]],
    5: [[L, 32], [R, 32], [C, 70], [L, 108], [R, 108]], 6: [[L, 32], [R, 32], [L, 70], [R, 70], [L, 108], [R, 108]],
    7: [[L, 32], [R, 32], [C, 51], [L, 70], [R, 70], [L, 108], [R, 108]], 8: [[L, 32], [R, 32], [C, 51], [L, 70], [R, 70], [C, 89], [L, 108], [R, 108]],
    9: [[L, 30], [R, 30], [L, 55], [R, 55], [C, 70], [L, 85], [R, 85], [L, 110], [R, 110]],
    10: [[L, 30], [R, 30], [C, 43], [L, 55], [R, 55], [L, 85], [R, 85], [C, 97], [L, 110], [R, 110]]
  };
  function pips(r, s) {
    return PIPS[r].map(function (p) { var k = r >= 9 ? .84 : r > 6 ? .9 : 1.05; return p[1] > 72 ? '<g transform="rotate(180 ' + p[0] + ' ' + p[1] + ')">' + suitPath(s, p[0], p[1], k) + '</g>' : suitPath(s, p[0], p[1], k); }).join('');
  }
  var cache = {};
  function face(c) {
    if (cache[c]) return cache[c];
    var o = '<svg class="skc-svg" viewBox="0 0 100 140" aria-hidden="true"><rect x=".5" y=".5" width="99" height="139" rx="10" fill="' + PAPER + '" stroke="#d8ccb4"/>';
    if (E.joker(c)) {   // jolly: il giullare con il cappello a tre punte
      var jc = c % 2 ? RED : '#1f8a86', j2 = c % 2 ? '#1f8a86' : RED;
      o += '<rect x="5" y="5" width="90" height="130" rx="7" fill="' + jc + '"/><circle cx="54" cy="66" r="34" fill="#fff" opacity=".16"/>' +
        '<path d="M34 70C20 66 14 50 20 38c8-2 16 2 21 9 0-12 5-20 13-26 8 6 13 14 13 26 5-7 13-11 21-9 6 12 0 28-14 32z" fill="' + PAPER + '"/><path d="M54 21c8 6 13 14 13 26 5-7 13-11 21-9 6 12 0 28-14 32H54z" fill="' + j2 + '"/><circle cx="20" cy="38" r="5" fill="' + GOLD + '"/><circle cx="54" cy="21" r="5" fill="' + GOLD + '"/><circle cx="88" cy="38" r="5" fill="' + GOLD + '"/>' +
        '<g transform="translate(4 8)">' + head(50, 74) + '</g><path d="M37 72q17-10 34 0v5q-17-9-34 0z" fill="' + GOLD + '"/><path d="M30 122l8-20 8 9 8-10 8 10 8-9 8 20z" fill="' + PAPER + '"/><path d="M54 101l8 10 8-9 8 20H54z" fill="' + j2 + '"/>' +
        '<text x="54" y="131" text-anchor="middle" ' + FONT + ' font-size="12" fill="#fff">JOLLY</text><text x="16" y="28" text-anchor="middle" ' + FONT + ' font-size="21" fill="#fff">★</text>';
    } else {
      var r = E.rank(c), s = E.suit(c), col = suitColor(s), Lb = RL[r] || String(r);
      if (r > 10) o += portrait(r, s, col);
      else if (r === 1) o += suitPath(s, 58, 80, 3.3);
      else o += pips(r, s);
      o += '<text x="' + (Lb.length > 1 ? 3.500 : 6.500) + '" y="29" ' + FONT + ' font-size="29" fill="' + col + '"' + (Lb.length > 1 ? ' textLength="29" lengthAdjust="spacingAndGlyphs"' : '') + '>' + Lb + '</text>' + suitPath(s, 15.5, 44, .95);
      // la pinella (il 2) vale da jolly: ha la sua stella
      if (r === 2) o += '<circle cx="86" cy="14" r="9" fill="' + GOLD + '"/><text x="86" y="18.500" text-anchor="middle" ' + FONT + ' font-size="13" fill="#5a3300">★</text>';
    }
    return (cache[c] = o + '</svg>');
  }
  var backC = null;
  function back() {   // dorso: losanghe corallo e petrolio
    if (backC) return backC; var t = '';
    for (var y = 0; y < 6; y++) for (var x = 0; x < 4; x++) t += '<path d="M' + (20 + x * 20) + ' ' + (12 + y * 19.600) + 'l8 9-8 9-8-9z" fill="' + ((x + y) % 2 ? '#ffb199' : PAPER) + '"/>';
    return (backC = '<svg class="skc-svg" viewBox="0 0 100 140" aria-hidden="true"><rect x=".5" y=".5" width="99" height="139" rx="10" fill="' + PAPER + '" stroke="#d8ccb4"/><rect x="5" y="5" width="90" height="130" rx="7" fill="#e8604f"/>' + t + '</svg>');
  }
  function card(c, up, o) {
    o = o || {};
    return '<span class="skc fr' + (up ? ' up' : '') + (o.cls ? ' ' + o.cls : '') + '"' + (o.attrs || '') + '><span class="skc-in"><span class="skc-f skc-back">' + back() + '</span><span class="skc-f skc-front">' + (c != null ? face(c) : '') + '</span></span></span>';
  }
  function flat(c) { return '<span class="skc fr up flat"><span class="skc-in"><span class="skc-f skc-front">' + face(c) + '</span></span></span>'; }
  function name(c) { return E.cname(c); }
  function defs() { return ''; }
  return { card: card, flat: flat, face: face, back: back, suitIcon: suitIcon, name: name, defs: defs };
})();
