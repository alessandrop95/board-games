/* ===== Skyjo: carte disegnate da zero (numero grande su un paesaggio piatto per fascia, dorso con la mongolfiera) e icone =====
   Le fasce di colore aiutano a leggere il tavolo a colpo d'occhio:
   notte (−2, −1), nuvole (0), colline (1–4), sole (5–8), temporale (9–12). */
var SKArt = (function () {
  var STAR = '*';
  function band(v) { return v === STAR ? 'star' : v < 0 ? 'neg' : v === 0 ? 'zero' : v <= 4 ? 'low' : v <= 8 ? 'mid' : 'high'; }
  var INK = { neg: '#1c1650', zero: '#0f5f84', low: '#1d6a2e', mid: '#8a5a00', high: '#7e1d16', star: '#4a1a6b' };
  var NAME = { neg: 'notte', zero: 'nuvole', low: 'colline', mid: 'sole', high: 'temporale', star: 'stella' };
  function lab(v) { return v === STAR ? '★' : v < 0 ? '−' + (-v) : String(v); }

  // sfumature e motivi comuni (una volta sola nella pagina)
  function defs() {
    function lg(id, a, b, c) { return '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/>' + (c ? '<stop offset=".55" stop-color="' + c + '"/>' : '') + '<stop offset="1" stop-color="' + b + '"/></linearGradient>'; }
    return '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
      lg('sk-b-neg', '#3b2f9a', '#150f45', '#2a2179') + lg('sk-b-zero', '#8fe3ff', '#2aa3d8', '#55c4ee') + lg('sk-b-low', '#a6e57a', '#2f9a48', '#62c35a') +
      lg('sk-b-mid', '#fff1a0', '#f0a91c', '#ffd34d') + lg('sk-b-high', '#ff9a6e', '#c22a22', '#ef5a3e') + lg('sk-b-star', '#8a3fd1', '#2a0f5c', '#5b23a3') + lg('sk-star', '#fff6b0', '#f0a91c', '#ffd75e') + lg('sk-aback', '#6a3fc4', '#24104f', '#43228a') +
      lg('sk-back', '#2d6fd6', '#0d2a6b', '#1c4ea8') + lg('sk-balloon', '#ff6b4a', '#c0261d') + lg('sk-balloon2', '#ffd75e', '#e89b12') + lg('sk-basket', '#b07a3e', '#6b4520') +
      '<radialGradient id="sk-sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff8d0"/><stop offset=".55" stop-color="#ffe066"/><stop offset="1" stop-color="#ffb000"/></radialGradient>' +
      '<radialGradient id="sk-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="sk-moon" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fffbe6"/><stop offset="1" stop-color="#e9d58a"/></radialGradient>' +
      '<linearGradient id="sk-shine" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient>' +
      '<clipPath id="sk-clip"><rect width="100" height="140" rx="13"/></clipPath>' +
      '</defs></svg>';
  }

  /* ---------- motivi delle fasce: un paesaggio piatto per ogni fascia, sempre nella metà bassa ---------- */
  var SKY = { neg: '#3a2f8f', zero: '#57b7ea', low: '#3fae6a', mid: '#ffc93c', high: '#ee5b45', star: '#7a3fc0' };
  function cloud(x, y, s, fill, op) {
    return '<path transform="translate(' + x + ' ' + y + ') scale(' + s + ')" opacity="' + (op == null ? 1 : op) + '" d="M-24 8a10 10 0 0 1 1-20 15 15 0 0 1 28-3 11 11 0 0 1 17 9 7.500 7.500 0 0 1 0 14z" fill="' + (fill || '#fff') + '"/>';
  }
  function dots(l, fill) { return l.map(function (d) { return '<circle cx="' + d[0] + '" cy="' + d[1] + '" r="' + d[2] + '" fill="' + fill + '"/>'; }).join(''); }
  function motif(b) {
    if (b === 'neg') return dots([[72, 20, 1.8], [88, 44, 1.4], [14, 54, 1.6], [30, 12, 1.4], [90, 84, 1.8], [10, 88, 1.3]], '#ffe9a8') + '<path d="M84 14a14 14 0 1 0 8 22 12 12 0 0 1-8-22z" fill="#ffe9a8"/><path d="M0 116L22 94l16 16 20-24 24 26 18-14v42H0z" fill="#2a2170"/><path d="M0 128l30-14 26 12 44-16v30H0z" fill="#1c164f"/>';
    if (b === 'zero') return '<circle cx="80" cy="24" r="13" fill="#fff3b8"/>' + cloud(26, 116, 1.25, '#fff', .55) + cloud(74, 122, 1.35, '#fff', .8) + cloud(40, 136, 1.6, '#fff');
    if (b === 'low') return '<circle cx="80" cy="24" r="11" fill="#fff0a3"/><path d="M0 112C22 92 44 96 62 108c14 8 26 6 38-2v34H0z" fill="#2b9155"/><path d="M0 130c26-16 52-14 100-6v16H0z" fill="#1e7443"/><path d="M80 112l8-20 8 20zM68 118l7-17 7 17z" fill="#14582f"/>';
    if (b === 'mid') { for (var i = 0, r = ''; i < 9; i++) r += '<path d="M46 60h8l-4-26z" transform="rotate(' + (-80 + i * 20) + ' 50 134)" fill="#fff" opacity=".5"/>'; return '<g transform="translate(0 2)">' + r + '</g><circle cx="50" cy="136" r="36" fill="#f58a1f"/><circle cx="50" cy="136" r="26" fill="#ffd972"/>'; }
    if (b === 'star') return dots([[14, 40, 2], [86, 54, 2.4], [22, 104, 1.8], [80, 108, 2], [64, 16, 1.8]], '#ffe9a8');
    return cloud(28, 114, 1.4, '#a92c2c') + cloud(74, 108, 1.5, '#8a2030') + '<path d="M60 104H46l-8 20h9l-5 16 20-22H51z" fill="#ffd84a"/>' + '<path d="M16 126l-4 9M28 126l-4 9M76 124l-4 9M88 124l-4 9" stroke="#ffc3b5" stroke-width="3" stroke-linecap="round"/>';
  }

  /* ---------- carta ---------- */
  var cache = {};
  var FONT = 'font-family="Lexend,system-ui,sans-serif" font-weight="800"';
  function num(x, y, size, v, b, anchor) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '" ' + FONT + ' font-size="' + size + '" letter-spacing="-' + (size * .05).toFixed(1) + '" fill="' + (b === 'mid' ? '#5a2b00' : '#fff') + '">' + lab(v) + '</text>'; }
  function starPath(cx, cy, R) {
    var d = ''; for (var k = 0; k < 10; k++) { var r = k % 2 ? R * .45 : R, a = -Math.PI / 2 + k * Math.PI / 5; d += (k ? 'L' : 'M') + (cx + Math.cos(a) * r).toFixed(1) + ' ' + (cy + Math.sin(a) * r).toFixed(1); }
    return d + 'Z';
  }
  function bigStar(cx, cy, R) { return '<path d="' + starPath(cx, cy, R) + '" fill="#ffd84a" stroke="#ffd84a" stroke-width="' + (R * .16).toFixed(1) + '" stroke-linejoin="round"/>'; }
  function face(v, mini) {
    var key = v + (mini ? 'm' : ''); if (cache[key]) return cache[key];
    var b = band(v), wide = lab(v).length > 1;
    var o = '<svg class="skc-svg" viewBox="0 0 100 140" aria-hidden="true"><rect width="100" height="140" rx="13" fill="' + SKY[b] + '"/>';
    if (!mini) o += '<g clip-path="url(#sk-clip)">' + motif(b) + '</g>';
    if (v === STAR) o += bigStar(50, mini ? 74 : 66, mini ? 38 : 32) + (mini ? '' : '<text x="50" y="126" text-anchor="middle" ' + FONT + ' font-size="13" fill="#fff">JOLLY 0</text>');
    else if (mini) o += num(48, 97, wide ? 66 : 80, v, b);
    else o += num(48, 85, wide ? 60 : 72, v, b) + num(8, 24, 17, v, b, 'start');
    return (cache[key] = o + '</svg>');
  }
  function balloon(x, y, s) {   // mongolfiera a spicchi
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M0-32c18 0 27 13 27 26C27 7 14 14 8 22H-8C-14 14-27 7-27-6-27-19-18-32 0-32z" fill="#ff6a4d"/><path d="M0-32c10 0 15 13 15 26C15 7 8 14 4.500 22h-9C-8 14-15 7-15-6-15-19-10-32 0-32z" fill="#ffd84a"/><path d="M0-32c4 0 6 13 6 26C6 7 3 14 2 22h-4C-3 14-6 7-6-6-6-19-4-32 0-32z" fill="#fff"/>' +
      '<path d="M-7 23l2 8M7 23l-2 8" stroke="#fff" stroke-width="1.500"/><path d="M-6.500 31h13l-1.500 9H-5z" fill="#fff"/></g>';
  }
  var backCache = null, backMini = null;
  function back(mini) {
    if (mini) return backMini || (backMini = '<svg class="skc-svg" viewBox="0 0 100 140" aria-hidden="true"><rect width="100" height="140" rx="13" fill="#1d3f94"/>' + balloon(50, 64, 1.35) + '</svg>');
    return backCache || (backCache = '<svg class="skc-svg" viewBox="0 0 100 140" aria-hidden="true"><rect width="100" height="140" rx="13" fill="#1d3f94"/><g clip-path="url(#sk-clip)"><circle cx="50" cy="62" r="42" fill="#2b57bd"/>' + cloud(20, 34, .6, '#fff', .3) + cloud(84, 82, .7, '#fff', .3) + cloud(18, 126, 1.3, '#3f70d8') + cloud(78, 132, 1.5, '#3f70d8') + '</g>' + balloon(50, 62, 1.05) + '<rect x="4" y="4" width="92" height="132" rx="10" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2"/></svg>');
  }
  // carta completa con le due facce (per girarla in 3D): up = scoperta
  function card(v, up, o) {
    o = o || {};
    return '<span class="skc' + (up ? ' up' : '') + (o.cls ? ' ' + o.cls : '') + (v != null ? ' b-' + band(v) : '') + '"' + (o.attrs || '') + '><span class="skc-in"><span class="skc-f skc-back">' + back(o.mini) + '</span><span class="skc-f skc-front">' + (v != null ? face(v, o.mini) : '') + '</span></span></span>';
  }
  function flat(v, mini) { return '<span class="skc up flat b-' + band(v) + '"><span class="skc-in"><span class="skc-f skc-front">' + face(v, mini) + '</span></span></span>'; }

  /* ---------- carte Azione ---------- */
  var ACOL = { exch: ['#3fd0b8', '#0f6e62'], swap2: ['#6fb0ff', '#1b4fa8'], draw3: ['#ffe066', '#c98a00'], look: ['#c48bff', '#5a2aa3'], rmall: ['#ff8a7a', '#b0281f'],
    two: ['#ffad7a', '#c2501a'], prot: ['#7fe0a0', '#1f7a44'], redo: ['#7fe6f0', '#11808c'], steal: ['#b7a3e0', '#3e2f6e'] };
  var AG = {
    exch: '<path d="M4 8h14m0 0l-4-4m4 4l-4 4M20 16H6m0 0l4-4m-4 4l4 4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    swap2: '<path d="M7 20V5m0 0L3.5 8.5M7 5l3.5 3.5M17 4v15m0 0l-3.5-3.5M17 19l3.5-3.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    draw3: '<rect x="2.5" y="6" width="8" height="12" rx="1.5" transform="rotate(-14 6.5 12)" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="8" y="5" width="8" height="12" rx="1.5" fill="currentColor" fill-opacity=".25" stroke="currentColor" stroke-width="1.8"/><rect x="13.5" y="6" width="8" height="12" rx="1.5" transform="rotate(14 17.5 12)" fill="none" stroke="currentColor" stroke-width="1.8"/>',
    look: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/>',
    rmall: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12.5h16a3 3 0 1 1-3 3M3 17h7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    two: '<path d="M4 6l6 6-6 6M12 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    prot: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9.5C7.5 20 4 17 4 12V6z" fill="currentColor" fill-opacity=".25" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M8.5 12l2.5 2.5 4.5-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    redo: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4v4.5H15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    steal: '<path d="M2.5 9.5c3-2.2 6.3-2.2 9.5 0 3.2-2.2 6.5-2.2 9.5 0 0 4.2-2.6 6.5-5 6.5-2 0-3.2-2-4.5-2s-2.5 2-4.5 2c-2.4 0-5-2.3-5-6.5z" fill="currentColor"/><circle cx="7.5" cy="11.3" r="1.6" fill="#1b1b2e"/><circle cx="16.5" cy="11.3" r="1.6" fill="#1b1b2e"/>'
  };
  var ANAME = { exch: 'Scambio', swap2: 'Rimescola', draw3: 'Pesca tre', look: 'Sbircia', rmall: 'Spazzata', two: 'Doppio turno', prot: 'Scudo', redo: 'Ripesca', steal: 'Furto' };
  function aicon(k) { return '<svg class="ic aic" viewBox="0 0 24 24" aria-hidden="true">' + (AG[k] || '') + '</svg>'; }
  var aCache = {};
  function aface(k) {
    if (aCache[k]) return aCache[k];
    var c = ACOL[k] || ['#ccc', '#555'];
    return (aCache[k] = '<svg class="skc-svg" viewBox="0 0 100 140" aria-hidden="true"><defs><linearGradient id="sk-a-' + k + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></linearGradient></defs>' +
      '<rect x="1" y="1" width="98" height="138" rx="11" fill="url(#sk-a-' + k + ')"/><rect x="6" y="6" width="88" height="128" rx="8" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.6"/>' +
      '<circle cx="50" cy="60" r="30" fill="#fff" fill-opacity=".22"/><circle cx="50" cy="60" r="30" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.4"/>' +
      '<g transform="translate(26 36) scale(2)" color="#fff" style="color:#fff">' + (AG[k] || '') + '</g>' +
      '<rect x="10" y="102" width="80" height="26" rx="6" fill="#0b1f4a" fill-opacity=".55"/><text x="50" y="120" text-anchor="middle" font-family="Lexend,Nunito,sans-serif" font-weight="800" font-size="' + (ANAME[k].length > 9 ? 12.5 : 15) + '" fill="#fff">' + ANAME[k] + '</text>' +
      '<text x="12" y="22" font-family="Lexend,Nunito,sans-serif" font-weight="800" font-size="11" fill="#fff" opacity=".85">AZIONE</text>' +
      '<rect x="1" y="1" width="98" height="138" rx="11" fill="url(#sk-shine)"/><rect x="1" y="1" width="98" height="138" rx="11" fill="none" stroke="' + c[1] + '" stroke-width="2"/></svg>');
  }
  var abackC = null;
  function aback() {
    return abackC || (abackC = '<svg class="skc-svg" viewBox="0 0 100 140" aria-hidden="true"><rect x="1" y="1" width="98" height="138" rx="11" fill="url(#sk-aback)"/>' +
      '<rect x="6" y="6" width="88" height="128" rx="8" fill="none" stroke="#ffd75e" stroke-opacity=".75" stroke-width="1.6"/>' + bigStar(50, 60, 26) +
      '<text x="50" y="114" text-anchor="middle" font-family="Lexend,Nunito,sans-serif" font-weight="800" font-size="15" letter-spacing="1.5" fill="#ffd75e" stroke="#24104f" stroke-width="2.4" paint-order="stroke">AZIONE</text>' +
      '<rect x="1" y="1" width="98" height="138" rx="11" fill="url(#sk-shine)"/><rect x="1" y="1" width="98" height="138" rx="11" fill="none" stroke="#14082e" stroke-width="2"/></svg>');
  }
  // carta Azione (k = tipo; null = dorso)
  function acard(k, o) { o = o || {}; return '<span class="skc up ac' + (k ? ' ac-' + k : ' ac-back') + (o.cls ? ' ' + o.cls : '') + '"' + (o.attrs || '') + '><span class="skc-in"><span class="skc-f skc-front">' + (k ? aface(k) : aback()) + '</span></span></span>'; }

  var IC = {
    help: '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.2 9.3a2.9 2.9 0 1 1 4.3 2.5c-.9.5-1.5 1.1-1.5 2.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17.4" r="1.3" fill="currentColor"/>',
    cards: '<rect x="3" y="6" width="11" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 3.5h10a2 2 0 0 1 2 2V18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    grid: '<rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7.5 4v16M12 4v16M16.5 4v16M3 9.3h18M3 14.7h18" stroke="currentColor" stroke-width="1.4"/>',
    star: '<path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z" fill="currentColor"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    x: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4.5a3 3 0 0 0 3.5 4M16 6h3.5a3 3 0 0 1-3.5 4M12 13v4M8 20h8M9.5 17h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/>'
  };
  function icon(k) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + (IC[k] || '') + '</svg>'; }
  return { acard: acard, aicon: aicon, ANAME: ANAME, ACOL: ACOL, STAR: STAR, defs: defs, face: face, back: back, card: card, flat: flat, band: band, lab: lab, icon: icon, balloon: balloon, cloud: cloud, NAME: NAME };
})();
