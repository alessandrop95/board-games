/* ===== Carte italiane da 40 (condivise da Briscola e Scopa): disegnate da zero =====
   Una carta è un numero da 0 a 39: seme = Math.floor(c / 10) (0 coppe, 1 denari, 2 spade, 3 bastoni),
   valore = c % 10 + 1 (1 asso … 7, poi 8 fante, 9 cavallo, 10 re).
   Le figure sono a mezzo busto dentro un arco, così si riconoscono anche a carta piccola: il Fante ha il berretto
   piumato, il Cavallo un cavaliere con l'elmo dietro la testa del suo cavallo, il Re corona, barba ed ermellino.
   Ognuna ha il nome e il valore sulla fascia in basso e il seme nel tondo. */
var ITArt = (function () {
  var SUITS = ['coppe', 'denari', 'spade', 'bastoni'], SUIT1 = ['Coppe', 'Denari', 'Spade', 'Bastoni'];
  var NAMES = { 1: 'Asso', 8: 'Fante', 9: 'Cavallo', 10: 'Re' };
  var FONT = "font-family=\"'Bitter',Georgia,serif\" font-weight=\"800\"";
  // un colore pieno per seme, più la sua ombra e la sua tinta chiara (il fondo dell'arco nelle figure)
  var INK = ['#c8323a', '#b9780a', '#23539c', '#2a7d4c'], DARK = ['#8d1c26', '#7d4d00', '#143463', '#17502f'], TINT = ['#f7d9d2', '#fae6b4', '#d3e1f3', '#d5ead6'];
  var SKIN = '#f2c9a1', SHADE = '#dfa97c', LINE = '#1f2433', GOLD = '#eeb02c', PAPER = '#fdf7e9';
  function suit(c) { return Math.floor(c / 10); }
  function rank(c) { return c % 10 + 1; }
  function name(c) { var r = rank(c); return (NAMES[r] || String(r)) + ' di ' + SUITS[suit(c)]; }
  function short(c) { var r = rank(c); return (r === 1 ? 'A' : r === 8 ? 'F' : r === 9 ? 'C' : r === 10 ? 'R' : String(r)); }
  // i quattro semi, centrati in 0,0 e alti circa 24: forme piene, due toni e niente contorni sottili
  function pip(s, x, y, k) {
    var g = '<g transform="translate(' + x + ' ' + y + ') scale(' + (k || 1) + ')">';
    if (s === 0) g += '<path d="M-10-11H10C10 0 6 4.500 2 5.300V8.500C5.500 9 7 10.500 7 13H-7C-7 10.500-5.500 9-2 8.500V5.300C-6 4.500-10 0-10-11z" fill="#c8323a"/><path d="M0-11H10C10 0 6 4.500 2 5.300V8.500C5.500 9 7 10.500 7 13H0z" fill="#8d1c26" opacity=".55"/><rect x="-11" y="-13" width="22" height="4.200" rx="2.100" fill="#eeb02c"/><path d="M-6.500-5.500a13 13 0 0 0 2.500 6" stroke="#fff" stroke-opacity=".6" stroke-width="1.800" fill="none" stroke-linecap="round"/><rect x="-7.500" y="11.200" width="15" height="2.800" rx="1.400" fill="#eeb02c"/>';
    else if (s === 1) g += '<circle r="12" fill="#eeb02c"/><path d="M0-12a12 12 0 0 1 0 24z" fill="#b9780a" opacity=".35"/><circle r="8.800" fill="none" stroke="#fff3cf" stroke-width="1.300"/>' + [0, 45, 90, 135].map(function (a) { return '<path d="M0-7.400L1.900 0 0 7.400-1.900 0z" fill="#b5452a" transform="rotate(' + a + ')"/>'; }).join('') + '<circle r="2.300" fill="#fff3cf"/>';
    else if (s === 2) g += '<path d="M0-15.500L3.100-10V4.500H-3.100V-10z" fill="#8fb4e3"/><path d="M0-15.500L3.100-10V4.500H0z" fill="#23539c"/><rect x="-8.500" y="4" width="17" height="3.600" rx="1.800" fill="#eeb02c"/><rect x="-1.700" y="7" width="3.400" height="5" fill="#7a3a1a"/><circle cy="13" r="2.600" fill="#eeb02c"/>';
    else g += '<path d="M-2.200 14L-4.300-7C-4.300-13 4.300-13 4.300-7L2.200 14z" fill="#9a6230"/><path d="M0 14V-11.500C2.500-11.500 4.300-10 4.300-7L2.200 14z" fill="#6d3f17" opacity=".7"/><path d="M-3.300 1C-9 1-10.500-3-10-6.500-6-6.500-3.300-4-3.300 1zM3.200 7C9 7 10.500 3 10-.5 6-.5 3.200 2 3.200 7z" fill="#2a7d4c"/><path d="M-4-9.500C-3-15 3-15 4-9.500 1.500-11 -1.500-11 -4-9.500z" fill="#3fa468"/>';
    return g + '</g>';
  }
  // posizione dei semi per i valori da 1 a 7 (carta 100×150)
  var LAY = { 1: [[50, 75]], 2: [[50, 46], [50, 104]], 3: [[50, 37], [50, 75], [50, 113]], 4: [[31, 46], [69, 46], [31, 104], [69, 104]], 5: [[31, 42], [69, 42], [50, 75], [31, 108], [69, 108]], 6: [[31, 40], [69, 40], [31, 75], [69, 75], [31, 110], [69, 110]], 7: [[31, 38], [69, 38], [50, 57], [31, 78], [69, 78], [31, 113], [69, 113]] };
  var SIZE = { 2: 1.55, 3: 1.3, 4: 1.3, 5: 1.18, 6: 1.12, 7: 1.02 };

  /* ---------- le figure: mezzo busto dentro un arco ---------- */
  function eyes(x, y, w) { return '<path d="M' + (x - w) + ' ' + y + 'h.01M' + (x + w) + ' ' + y + 'h.01" stroke="' + LINE + '" stroke-width="3" stroke-linecap="round"/>'; }
  function head(x, y, o) {   // viso a due toni, con il naso ricavato dall'ombra
    return '<path d="M' + (x - 6) + ' ' + (y + 10) + 'h12v11h-12z" fill="' + SHADE + '"/><ellipse cx="' + x + '" cy="' + y + '" rx="12.500" ry="14.500" fill="' + SKIN + '"/><path d="M' + x + ' ' + (y - 3) + 'l3.300 7H' + x + 'v10.500a12.500 14.500 0 0 0 0-29z" fill="' + SHADE + '" opacity=".6"/>' + eyes(x, y - 1, 5) + (o && o.beard ? '' : '<path d="M' + (x - 3) + ' ' + (y + 8) + 'q3 2.200 6 0" stroke="#a8432f" stroke-width="1.800" fill="none" stroke-linecap="round"/>');
  }
  function fante(s) {
    var c = INK[s], d = DARK[s];
    return '<path d="M8 130C8 104 24 95 44 93h12c20 2 36 11 36 37z" fill="' + c + '"/><path d="M50 93h6c20 2 36 11 36 37H50z" fill="' + d + '" opacity=".6"/>' +
      '<path d="M37 92L50 110 63 92 57 86H43z" fill="' + PAPER + '"/><path d="M50 110v20" stroke="' + GOLD + '" stroke-width="3" stroke-dasharray=".1 6" stroke-linecap="round"/>' +
      '<path d="M35 74C32 52 40 46 50 46s18 6 15 28l-4 8H39z" fill="#6b3a1e"/>' + head(50, 71) + '<path d="M37 66C40 56 46 58 50 58s10-2 13 8C64 52 58 50 50 50s-14 2-13 16z" fill="#6b3a1e"/>' +
      '<path d="M29 54C28 38 44 31 56 34c12 3 17 12 15 19-10 5-31 6-42 1z" fill="' + c + '"/><path d="M29 54c11 5 32 4 42-1 1 3 0 5-2 6-11 4-27 5-38 1-2-1-3-3-2-6z" fill="' + GOLD + '"/><path d="M60 38C64 24 74 19 86 22 83 33 74 41 63 43z" fill="' + PAPER + '"/><path d="M62 42C68 32 76 26 86 22" stroke="' + c + '" stroke-width="1.500" fill="none"/>';
  }
  function cavallo(s) {
    var c = INK[s], d = DARK[s];
    return '<path d="M44 130C44 108 52 99 66 97h8c10 1 16 6 18 14v19z" fill="' + c + '"/><path d="M72 97h2c10 1 16 6 18 14v19H72z" fill="' + d + '" opacity=".6"/>' + '<g transform="translate(21 0) scale(.96)">' + head(50, 72) + '</g>' +
      // elmo con la cresta
      '<path d="M55 71C53 52 60 44 69.500 44S86 52 84 71l-4-7H59z" fill="#c5cedb"/><path d="M69.500 44C79 44 86 52 84 71l-4-7H69.500z" fill="#8a97ab"/><path d="M56 63h27v4.500H56z" fill="' + GOLD + '"/><path d="M58 47C58 32 70 25 87 31 82 34 80 40 80 49 74 43 66 42 58 47z" fill="' + c + '"/>' +
      // cavallo baio: collo arcuato, muso di profilo verso sinistra, criniera a ciocche, briglie del colore del seme
      '<path d="M22 130C22 116 28 108 30 100 24 104 17 107 12 106 7 105 5 100 7 96L18 80C22 73 28 69 35 69L37 61 43 70C55 76 60 92 60 130z" fill="#a9683a"/><path d="M37 61L43 70C55 76 60 92 60 130H49C50 104 46 86 35 73z" fill="#5b3218"/><path d="M43 70c7 1 13 6 16 13-5-1-8-1-11 1M52 80c6 3 10 9 11 17-4-3-7-4-11-3M57 95c4 5 6 11 6 18-3-3-5-5-7-5" fill="#5b3218"/>' +
      '<path d="M7 96c-2 4 0 9 5 10 3 .6 6-.4 9-2-1-5-5-9-14-8z" fill="#8a5029"/><circle cx="27" cy="82" r="2.300" fill="' + LINE + '"/><circle cx="10.500" cy="99.500" r="1.300" fill="' + LINE + '"/><path d="M17 82C22 86 25 93 25 102M19 92C27 92 35 88 39 80M25 97C34 101 42 108 47 117" stroke="' + c + '" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="24" cy="94" r="3" fill="' + GOLD + '"/>';
  }
  function re(s) {
    var c = INK[s], d = DARK[s];
    return '<path d="M4 130C5 102 22 94 42 92h16c20 2 37 10 38 38z" fill="' + c + '"/><path d="M50 92h8c20 2 37 10 38 38H50z" fill="' + d + '" opacity=".6"/>' +
      // collo d'ermellino e medaglione
      '<path d="M22 101C32 92 40 90 50 90s18 2 28 11c-2 7-6 11-12 13-5-7-10-9-16-9s-11 2-16 9c-6-2-10-6-12-13z" fill="' + PAPER + '"/><path d="M31 101l2 5M41 96l1 5M59 96l-1 5M69 101l-2 5" stroke="' + LINE + '" stroke-width="2.200" stroke-linecap="round"/><circle cx="50" cy="117" r="7" fill="' + GOLD + '"/><circle cx="50" cy="117" r="3.200" fill="' + d + '"/>' +
      '<path d="M34 62C32 84 36 90 40 92h20c4-2 8-8 6-30z" fill="#e9e3d6"/>' + head(50, 69, { beard: 1 }) +
      // barba e baffi
      '<path d="M37 70C36 94 44 102 50 102s14-8 13-32c-3 6-8 7-13 7s-10-1-13-7z" fill="#f4efe4"/><path d="M50 77c5 0 10-1 13-7 1 24-7 32-13 32z" fill="#cfc7b6"/><path d="M42 78c3-3 6-3 8-1 2-2 5-2 8 1-3 2-6 2-8 0-2 2-5 2-8 0z" fill="#a99f8c"/>' +
      // corona
      '<path d="M31 57L28 32 40 42 50 25 60 42 72 32 69 57z" fill="' + GOLD + '"/><path d="M50 25L60 42 72 32 69 57H50z" fill="#b9780a" opacity=".45"/><rect x="30" y="51" width="40" height="7.500" rx="2.500" fill="' + c + '"/><path d="M38 54.700h.01M50 54.700h.01M62 54.700h.01" stroke="' + PAPER + '" stroke-width="3.600" stroke-linecap="round"/><circle cx="28" cy="31" r="3" fill="' + c + '"/><circle cx="50" cy="24" r="3.400" fill="' + c + '"/><circle cx="72" cy="31" r="3" fill="' + c + '"/>';
  }
  function banner(t, col) { return '<path d="M4 128h92v13a8 8 0 0 1-8 8H12a8 8 0 0 1-8-8z" fill="' + col + '"/><text x="50" y="142.500" text-anchor="middle" ' + FONT + ' font-size="10.500" letter-spacing=".5" fill="#fff">' + t + '</text>'; }

  var cache = {};
  function faceSvg(c) {
    if (cache[c] != null) return cache[c];
    var s = suit(c), r = rank(c), col = INK[s];
    var o = '<svg class="skc-svg" viewBox="0 0 100 150" aria-hidden="true"><rect x=".5" y=".5" width="99" height="149" rx="10" fill="' + PAPER + '" stroke="#d9cba9"/>';
    var idx = '<text x="8.500" y="25" ' + FONT + ' font-size="22" fill="' + col + '">' + short(c) + '</text>';
    if (r === 1) {
      // l'asso: il seme grande dentro una corona di raggi
      for (var i = 0, ray = ''; i < 24; i++) ray += '<path d="M50 29l' + (i % 2 ? '1.600 8-1.600 3-1.600-3' : '2.600 11-2.600 4-2.600-4') + 'z" fill="' + (i % 2 ? GOLD : col) + '" transform="rotate(' + i * 15 + ' 50 75)"/>';
      o += '<circle cx="50" cy="75" r="33" fill="' + TINT[s] + '"/>' + ray + pip(s, 50, 75, 2.05) + idx + '<text x="91.500" y="142" text-anchor="end" ' + FONT + ' font-size="22" fill="' + col + '">A</text>';
    } else if (r <= 7) {
      o += LAY[r].map(function (p) { return pip(s, p[0], p[1], SIZE[r]); }).join('') + (r < 4 ? idx + '<text x="91.500" y="142" text-anchor="end" ' + FONT + ' font-size="22" fill="' + col + '">' + r + '</text>' : '<text x="6.500" y="19" ' + FONT + ' font-size="16" fill="' + col + '">' + r + '</text><text x="93.500" y="145" text-anchor="end" ' + FONT + ' font-size="16" fill="' + col + '">' + r + '</text>');
    } else {
      o += '<path d="M4 128V54C4 24 24 10 50 10s46 14 46 44v74z" fill="' + TINT[s] + '"/>' + (r === 8 ? fante(s) : r === 9 ? cavallo(s) : re(s)) + banner(NAMES[r].toUpperCase() + ' ' + r, col) + idx + '<circle cx="' + (r === 9 ? 19 : 84) + '" cy="' + (r === 9 ? 48 : 20) + '" r="14.500" fill="' + PAPER + '"/>' + pip(s, r === 9 ? 19 : 84, r === 9 ? 48 : 20, .84);
    }
    o += '</svg>';
    return (cache[c] = o);
  }
  var backC = null;
  function back() {   // dorso: maiolica a stelle, blu notte e oro
    if (backC) return backC; var t = '';
    for (var y = 0; y < 5; y++) for (var x = 0; x < 3; x++) t += '<g transform="translate(' + (24 + x * 26) + ' ' + (23 + y * 26) + ')"><path d="M0-11L3-3 11 0 3 3 0 11-3 3-11 0-3-3z" fill="' + ((x + y) % 2 ? '#e9dcc0' : '#eeb02c') + '"/><circle r="2.200" fill="#8d1c26"/></g>';
    for (y = 0; y < 4; y++) for (x = 0; x < 2; x++) t += '<circle cx="' + (37 + x * 26) + '" cy="' + (36 + y * 26) + '" r="3.200" fill="#c8323a"/>';
    return (backC = '<svg class="skc-svg" viewBox="0 0 100 150" aria-hidden="true"><rect x=".5" y=".5" width="99" height="149" rx="10" fill="' + PAPER + '" stroke="#d9cba9"/><rect x="5" y="5" width="90" height="140" rx="7" fill="#7d1d2b"/><rect x="8.500" y="8.500" width="83" height="133" rx="4.500" fill="none" stroke="#eeb02c" stroke-width="1.200"/>' + t + '</svg>');
  }
  function card(c, up, o) {
    o = o || {};
    return '<span class="skc it' + (up ? ' up' : '') + (o.cls ? ' ' + o.cls : '') + '"' + (o.attrs || '') + '><span class="skc-in"><span class="skc-f skc-back">' + back() + '</span><span class="skc-f skc-front">' + (c != null ? faceSvg(c) : '') + '</span></span></span>';
  }
  function flat(c) { return '<span class="skc it up flat"><span class="skc-in"><span class="skc-f skc-front">' + faceSvg(c) + '</span></span></span>'; }
  function suitIcon(s) { return '<svg class="sic" viewBox="-14 -16 28 32" aria-hidden="true">' + pip(s, 0, 0, 1) + '</svg>'; }
  function defs() { return ''; }
  return { defs: defs, card: card, flat: flat, face: faceSvg, back: back, suitIcon: suitIcon, pip: pip, suit: suit, rank: rank, name: name, short: short, SUITS: SUITS, SUIT1: SUIT1 };
})();
