/* ===== Carovane: disegni (cammelli, oasi, carte, tessere delle scommesse, logo) ===== */
var CVArt = (function () {
  var IC = {
    help: '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.2 9.3a2.9 2.9 0 1 1 4.3 2.5c-.9.5-1.5 1.1-1.5 2.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17.4" r="1.3" fill="currentColor"/>',
    coin: '<circle cx="12" cy="12" r="9" fill="#f5c542" stroke="#9a6a00" stroke-width="1.6"/><path d="M12 7.5l1.4 2.9 3.1.4-2.3 2.2.6 3.1-2.8-1.5-2.8 1.5.6-3.1-2.3-2.2 3.1-.4z" fill="#b07800"/>',
    palm: '<path d="M12 22c0-6 .5-10 1.5-13" stroke="#8a5a2b" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M13.5 9C11 5 6 5 3 7c3-.2 6 .5 8 2.5M13.5 9c1-4 5-6 8.5-5-2.6.6-5 2.6-6.4 5M13.5 9c3-1 6.5.5 8 3.5-2.4-1.4-5-1.8-7.5-1.5M13.5 9C10 8.5 6.5 10 5 13c2.4-1.6 5-2.2 8-2" fill="#3f9a3a"/>',
    ticket: '<path d="M3 7a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v10a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2z" fill="#ffe3a0" stroke="#8a5a1a" stroke-width="1.6"/><path d="M9 6v12" stroke="#8a5a1a" stroke-width="1.2" stroke-dasharray="1.5 1.5"/>',
    storm: '<path d="M4 9c3-2 7-2 9 0s6 2 7 0M4 14c3-2 7-2 9 0s6 2 7 0M6 19c2-1.5 5-1.5 7 0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'
  };
  var COL = [['#e2524a', '#8a221c'], ['#3d7fe0', '#163f80'], ['#3aa860', '#15532c'], ['#f2c230', '#8a6200'], ['#9a5ae0', '#4a1f80']];
  function icon(k) { return '<svg class="ic ic-' + k + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[k] || '') + '</svg>'; }
  // un cammello di profilo (verso destra), nel colore c
  function camelBody(c) {
    var f = COL[c][0], s = COL[c][1];
    return '<path d="M4 15c0-2.6 1.6-4.4 3.6-4.6.8-2.6 2.2-3.8 3.6-3.8s2 1.2 2.6 2.6c.6-1.6 1.6-2.4 2.6-2.4 1.4 0 1.8 1.4 1.8 3V12l1.6-3.2c.4-.8 1.6-1 2.2-.4l.8.8-1.2.6-1.6 4.8c-.4 1-1.2 1.4-2.2 1.4H7.6C5.6 16 4 15.8 4 15z" fill="' + f + '" stroke="' + s + '" stroke-width="1" stroke-linejoin="round"/>' +
      '<path d="M7 16v5M9.4 16v5M15.4 16v5M17.6 16v5" stroke="' + s + '" stroke-width="1.6" stroke-linecap="round"/><circle cx="21.4" cy="9.3" r=".5" fill="#1a1a1a"/><path d="M8.5 11.5c2.4.8 5.6.8 8.4 0" stroke="rgba(255,255,255,.35)" stroke-width="1" fill="none"/>';
  }
  function camel(c, cls) { return '<svg class="cml' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" role="img" aria-label="Cammello ' + CVEngine.CAMELS[c] + '">' + camelBody(c) + '</svg>'; }
  function card(id, cls) {
    var C = CVEngine.DECK[id], f = COL[C.c][0], s = COL[C.c][1];
    return '<svg class="cvc' + (cls ? ' ' + cls : '') + '" viewBox="0 0 70 96" role="img" aria-label="' + CVEngine.cardTxt(C) + '"><rect x="2" y="2" width="66" height="92" rx="9" fill="#fbf1dc" stroke="' + s + '" stroke-width="3"/><rect x="7" y="7" width="56" height="50" rx="6" fill="' + f + '" opacity=".2"/>' +
      '<g transform="translate(11 6) scale(2)">' + camelBody(C.c) + '</g>' +
      (C.s < 0 ? '<g transform="translate(23 60) scale(1)" color="#5a6a80">' + IC.storm + '</g><text x="35" y="90" text-anchor="middle" font-family="Baloo 2, sans-serif" font-weight="800" font-size="13" fill="#5a6a80">−1</text>'
        : '<text x="35" y="85" text-anchor="middle" font-family="Baloo 2, sans-serif" font-weight="800" font-size="28" fill="' + s + '">+' + C.s + '</text>') + '</svg>';
  }
  function hero() {
    var h = '<svg class="hero-scene" viewBox="0 0 380 200" aria-hidden="true"><circle cx="70" cy="50" r="28" fill="#fff0b0"/>' +
      '<path d="M0 130c60-26 120-26 190-6s130 16 190-8v84H0z" fill="#e8b46a"/><path d="M0 160c80-18 160-14 240 4s110 6 140-2v38H0z" fill="#d99a4e"/>' +
      '<g transform="translate(300 60) scale(3.4)">' + IC.palm + '</g><ellipse cx="340" cy="138" rx="34" ry="7" fill="#4fb6d8"/>';
    [[40, 118, 0, 2.6], [110, 124, 3, 2.4], [178, 112, 1, 2.8], [240, 128, 2, 2.3]].forEach(function (k) { h += '<g transform="translate(' + k[0] + ' ' + (k[1] - 24 * k[3] / 1.3) + ') scale(' + k[3] + ')">' + camelBody(k[2]) + '</g>'; });
    return h + '</svg>';
  }
  function defs() { return ''; }
  function logo() {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="cv-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9a52"/><stop offset=".6" stop-color="#f6c66a"/><stop offset=".61" stop-color="#e3a95a"/><stop offset="1" stop-color="#b8743a"/></linearGradient></defs>' +
      '<rect width="512" height="512" fill="url(#cv-bg)"/><circle cx="380" cy="150" r="64" fill="#fff0b0"/><g transform="translate(60 118) scale(16)">' + camelBody(0) + '</g></svg>';
  }
  return { icon: icon, camel: camel, camelBody: camelBody, card: card, hero: hero, defs: defs, logo: logo, COL: COL };
})();
