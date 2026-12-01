/* ===== Castelli di sabbia: disegni (secchiello, conchiglia, castello, onda, logo) ===== */
var CSArt = (function () {
  var IC = {
    help: '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.2 9.3a2.9 2.9 0 1 1 4.3 2.5c-.9.5-1.5 1.1-1.5 2.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17.4" r="1.3" fill="currentColor"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
    minus: '<path d="M6 12h12" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    plus: '<path d="M6 12h12M12 6v12" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    bucket: '<path d="M5 8h14l-1.6 12.2a1.6 1.6 0 0 1-1.6 1.3H8.2a1.6 1.6 0 0 1-1.6-1.3z" fill="#ff8a3d" stroke="#a8461a" stroke-width="1.4" stroke-linejoin="round"/><path d="M5 8c0-1.4 3.1-2.2 7-2.2s7 .8 7 2.2" fill="#f3d9a4" stroke="#a8461a" stroke-width="1.4"/><path d="M6.4 8.6C6 4 9 2.4 12 2.4S18 4 17.6 8.6" fill="none" stroke="#a8461a" stroke-width="1.4" stroke-linecap="round"/><path d="M8 13h8" stroke="#ffd0a8" stroke-width="1.6" stroke-linecap="round"/>',
    shell: '<path d="M12 3.2c-4.6 0-8.4 3.6-8.4 8.2 0 2.5 1.2 4.6 3 6l1.2 2.6h8.4l1.2-2.6c1.8-1.4 3-3.5 3-6 0-4.6-3.8-8.2-8.4-8.2z" fill="#ffd9c4" stroke="#c9623e" stroke-width="1.4" stroke-linejoin="round"/><path d="M12 20V4.4M12 20L6.2 7M12 20l5.8-13M12 20L4 11.6M12 20l8-8.4" stroke="#e08a66" stroke-width="1.1" fill="none" stroke-linecap="round"/>',
    castle: '<path d="M3 21V9h3v2h2V9h3v2h2V9h3v2h2V9h3v12z" fill="currentColor"/><path d="M10 21v-4a2 2 0 0 1 4 0v4" fill="rgba(0,0,0,.35)"/><path d="M12 9V3l4 1.6L12 6" fill="currentColor" stroke="currentColor" stroke-width="1" stroke-linejoin="round"/>',
    wave: '<path d="M2 15c2.2 0 2.8-2.6 5-2.6s2.8 2.6 5 2.6 2.8-2.6 5-2.6 2.8 2.6 5 2.6M2 19.5c2.2 0 2.8-2.6 5-2.6s2.8 2.6 5 2.6 2.8-2.6 5-2.6 2.8 2.6 5 2.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M4 11c0-4 3-7 7.5-7 3.2 0 5.5 1.8 5.5 4.2 0 1.8-1.4 3-3 3-1.3 0-2.2-.8-2.2-1.9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    sun: '<circle cx="12" cy="12" r="5" fill="#ffd84a"/><path d="M12 1.8v3M12 19.2v3M1.8 12h3M19.2 12h3M4.8 4.8l2.1 2.1M17.1 17.1l2.1 2.1M4.8 19.2l2.1-2.1M17.1 6.9l2.1-2.1" stroke="#ffd84a" stroke-width="2" stroke-linecap="round"/>'
  };
  function icon(k) { return '<svg class="ic ic-' + k + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[k] || '') + '</svg>'; }
  // un castello di sabbia grande, con la bandierina del colore di chi l'ha costruito
  function castle(color, cls) { return '<svg class="cast' + (cls ? ' ' + cls : '') + '" viewBox="0 0 100 90" aria-hidden="true">' + castleBody(color) + '</svg>'; }
  function castleBody(color) {
    return '<path d="M4 86c10-8 82-8 92 0z" fill="#d9b072"/>' +
      '<path d="M14 84V50h8v6h7v-6h8v6h7v-6h8v6h7v-6h8v6h7v-6h8v34z" fill="#f0cf8a" stroke="#b88a46" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M34 50V26h6v5h6v-5h8v5h6v-5h6v24" fill="#f6dc9e" stroke="#b88a46" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M43 84V70a7 7 0 0 1 14 0v14z" fill="#8a6230"/><circle cx="27" cy="66" r="2.6" fill="#b88a46"/><circle cx="73" cy="66" r="2.6" fill="#b88a46"/>' +
      '<path d="M50 26V6" stroke="#6b4a22" stroke-width="2.2"/><path d="M50 6l16 5-16 5z" fill="' + (color || '#ff6b5a') + '" stroke="rgba(0,0,0,.35)" stroke-width="1.2" stroke-linejoin="round"/>' +
      '<path d="M18 60h4M78 60h4M30 76h3M66 76h3" stroke="#d6ae68" stroke-width="2" stroke-linecap="round"/>';
  }
  function hero() {
    return '<svg class="hero-scene" viewBox="0 0 380 200" aria-hidden="true">' +
      '<circle cx="320" cy="44" r="26" fill="#ffd84a"/><circle cx="320" cy="44" r="38" fill="#ffd84a" opacity=".2"/>' +
      '<path d="M0 120c40-10 70 6 110-2s80-14 120-4 90 10 150-2v88H0z" fill="#d9b072"/>' +
      '<path d="M0 150c50-12 90 4 140-4s100-8 140 2 70 6 100-2v54H0z" fill="#ecc98a"/>' +
      '<g transform="translate(40 58) scale(1.25)">' + castleBody('#ff6b5a') + '</g>' +
      '<g transform="translate(196 92) scale(.8)">' + castleBody('#3d8bfd') + '</g>' +
      '<g transform="translate(290 128) scale(2)">' + IC.bucket + '</g><g transform="translate(160 160) scale(1.3) rotate(-14)">' + IC.shell + '</g>' +
      '<path class="hero-wave" d="M0 186c20 0 26-10 46-10s26 10 46 10 26-10 46-10 26 10 46 10 26-10 46-10 26 10 46 10 26-10 46-10 26 10 46 10v20H0z" fill="#3fc1c9" opacity=".85"/></svg>';
  }
  function defs() { return ''; }
  function logo() {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="cs-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fb7d6"/><stop offset=".62" stop-color="#9fe3ea"/><stop offset=".62" stop-color="#e9c582"/><stop offset="1" stop-color="#d6a85c"/></linearGradient></defs>' +
      '<rect width="512" height="512" fill="url(#cs-sky)"/><circle cx="400" cy="104" r="52" fill="#ffd84a"/><circle cx="400" cy="104" r="78" fill="#ffd84a" opacity=".25"/>' +
      '<path d="M0 300c50 0 64-22 114-22s64 22 114 22 64-22 114-22 64 22 114 22 56-22 56-22v40H0z" fill="#2aa3b8"/>' +
      '<g transform="translate(76 128) scale(3.6)">' + castleBody('#ff5a4a') + '</g></svg>';
  }
  return { icon: icon, castle: castle, hero: hero, defs: defs, logo: logo };
})();
