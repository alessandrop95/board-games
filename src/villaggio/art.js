/* ===== Villaggio: disegni (risorse, abitanti, posti, edifici, logo) ===== */
var VGArt = (function () {
  var IC = {
    help: '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.2 9.3a2.9 2.9 0 1 1 4.3 2.5c-.9.5-1.5 1.1-1.5 2.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17.4" r="1.3" fill="currentColor"/>',
    star: '<path d="M12 2.8l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" fill="#ffd23d" stroke="#9a6a00" stroke-width="1.4" stroke-linejoin="round"/>',
    bosco: '<path d="M12 2l6 8h-3l4 6h-5v5h-4v-5H5l4-6H6z" fill="#3f9a4a" stroke="#1f5a26" stroke-width="1.3" stroke-linejoin="round"/>',
    cava: '<path d="M3 19l4-8 4 3 3-7 7 12z" fill="#9aa4b0" stroke="#4a5462" stroke-width="1.4" stroke-linejoin="round"/><path d="M8 14l3 2M14 9l2 5" stroke="#4a5462" stroke-width="1.1"/>',
    campi: '<path d="M12 21V6M12 9c-2-1-3-3-3-4 2 0 3 1.4 3 4zM12 9c2-1 3-3 3-4-2 0-3 1.4-3 4zM12 13c-2-1-3-3-3-4 2 0 3 1.4 3 4zM12 13c2-1 3-3 3-4-2 0-3 1.4-3 4zM12 17c-2-1-3-3-3-4 2 0 3 1.4 3 4zM12 17c2-1 3-3 3-4-2 0-3 1.4-3 4z" fill="#f0c040" stroke="#9a6a00" stroke-width="1.1" stroke-linejoin="round"/>',
    fiume: '<path d="M2 9c3-2.5 5 2.5 8 0s5 2.5 8 0 3 0 4 0M2 15c3-2.5 5 2.5 8 0s5 2.5 8 0 3 0 4 0" fill="none" stroke="#4fb6d8" stroke-width="2.4" stroke-linecap="round"/>',
    mercato: '<path d="M4 10h16l-1.5-5h-13z" fill="#e2524a" stroke="#8a221c" stroke-width="1.3" stroke-linejoin="round"/><path d="M6 10v9h12v-9" fill="#f6e7c1" stroke="#8a6230" stroke-width="1.3"/><path d="M8 5l-1 5M12 5v5M16 5l1 5" stroke="#fff" stroke-width="1.2"/><circle cx="10" cy="15" r="1.6" fill="#f0a531"/><circle cx="14" cy="15" r="1.6" fill="#3f9a4a"/>',
    cantiere: '<path d="M4 20l9-9" stroke="#8a5a2b" stroke-width="2.6" stroke-linecap="round"/><path d="M11.5 4.5l8 8-3 3-8-8z" fill="#9aa4b0" stroke="#4a5462" stroke-width="1.4" stroke-linejoin="round"/>',
    municipio: '<path d="M3 9l9-5 9 5z" fill="#c9623e" stroke="#6b2a12" stroke-width="1.3" stroke-linejoin="round"/><path d="M5 9v10h14V9" fill="#f6e7c1" stroke="#8a6230" stroke-width="1.3"/><path d="M8 19v-6M12 19v-6M16 19v-6" stroke="#8a6230" stroke-width="1.6"/><path d="M3 20h18" stroke="#6b4320" stroke-width="2"/>',
    house: '<path d="M3 11l9-7 9 7v9H3z" fill="#f6e7c1" stroke="#8a6230" stroke-width="1.5" stroke-linejoin="round"/><path d="M2 11.5l10-8 10 8" fill="none" stroke="#c9623e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 20v-5h4v5" fill="#8a5a2b"/>',
    shop: '<path d="M4 9h16v11H4z" fill="#f6e7c1" stroke="#8a6230" stroke-width="1.5"/><path d="M3 9l2-4h14l2 4" fill="#3f8ae0" stroke="#163f80" stroke-width="1.4" stroke-linejoin="round"/><path d="M7 20v-6h4v6M13 14h4v3h-4z" fill="#8a5a2b"/>'
  };
  var RES = [
    '<path d="M3 15.5l12-7 4.6 2.6-12 7z" fill="#b5773e" stroke="#5c3510" stroke-width="1.3" stroke-linejoin="round"/><ellipse cx="17.2" cy="9.8" rx="2.8" ry="2.2" fill="#e8b47a" stroke="#5c3510" stroke-width="1.2" transform="rotate(-30 17.2 9.8)"/><path d="M7 14l7-4" stroke="#7a4a1c" stroke-width="1"/>',
    '<path d="M4 16l2-7 6-3 7 3 1 7-6 3z" fill="#a6aeb8" stroke="#4a5462" stroke-width="1.4" stroke-linejoin="round"/><path d="M6 9l6 2 7-2M12 11v8" stroke="#6c7682" stroke-width="1.1" fill="none"/>',
    '<path d="M12 21V7" stroke="#9a6a00" stroke-width="1.4"/><path d="M12 10c-2.4-1-3.4-3-3.4-4.6 2.2.2 3.4 1.8 3.4 4.6zM12 10c2.4-1 3.4-3 3.4-4.6-2.2.2-3.4 1.8-3.4 4.6zM12 14.5c-2.4-1-3.4-3-3.4-4.6 2.2.2 3.4 1.8 3.4 4.6zM12 14.5c2.4-1 3.4-3 3.4-4.6-2.2.2-3.4 1.8-3.4 4.6zM12 19c-2.4-1-3.4-3-3.4-4.6 2.2.2 3.4 1.8 3.4 4.6zM12 19c2.4-1 3.4-3 3.4-4.6-2.2.2-3.4 1.8-3.4 4.6zM12 7c-.6-1.4 0-3 0-4 .6 1 1 2.6 0 4z" fill="#f0c040" stroke="#9a6a00" stroke-width="1" stroke-linejoin="round"/>'
  ];
  function icon(k) { return '<svg class="ic ic-' + k + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[k] || '') + '</svg>'; }
  function res(k, cls) { return '<svg class="rs' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" role="img" aria-label="' + VGEngine.RES[k][1] + '">' + RES[k] + '</svg>'; }
  function cost(c, cls) { var h = ''; c.forEach(function (n, k) { for (var i = 0; i < n; i++) h += res(k, cls); }); return h; }
  // un abitante (sagoma semplice) del colore del giocatore
  function worker(col, cls) { return '<svg class="wk' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="6.5" r="3.6" fill="' + col + '" stroke="rgba(0,0,0,.45)" stroke-width="1"/><path d="M5 21c0-5.5 3-9 7-9s7 3.5 7 9z" fill="' + col + '" stroke="rgba(0,0,0,.45)" stroke-width="1" stroke-linejoin="round"/></svg>'; }
  function hero() {
    var h = '<svg class="hero-scene" viewBox="0 0 380 200" aria-hidden="true"><circle cx="320" cy="44" r="24" fill="#fff3b0"/>' +
      '<path d="M0 140c60-20 130-24 200-10s120 10 180-4v74H0z" fill="#7bc043"/><path d="M0 170c90-14 180-10 260 2s90 4 120-2v30H0z" fill="#5a9a2e"/>';
    [[30, 96, 1.9], [72, 104, 1.6], [330, 110, 1.7]].forEach(function (t) { h += '<g transform="translate(' + t[0] + ' ' + t[1] + ') scale(' + t[2] + ')">' + IC.bosco + '</g>'; });
    h += '<g transform="translate(130 80) scale(3)">' + IC.house + '</g><g transform="translate(204 92) scale(2.6)">' + IC.shop + '</g><g transform="translate(262 100) scale(2.2)">' + IC.municipio + '</g>';
    h += '<g transform="translate(110 150) scale(1.4)">' + worker('#ff6b5a').replace(/^<svg[^>]*>/, '').replace('</svg>', '') + '</g><g transform="translate(150 156) scale(1.4)">' + worker('#3d8bfd').replace(/^<svg[^>]*>/, '').replace('</svg>', '') + '</g><g transform="translate(250 152) scale(1.4)">' + worker('#f2b705').replace(/^<svg[^>]*>/, '').replace('</svg>', '') + '</g>';
    return h + '</svg>';
  }
  function defs() { return ''; }
  function logo() {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="vg-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd3f4"/><stop offset=".62" stop-color="#cdeefa"/><stop offset=".63" stop-color="#7bc043"/><stop offset="1" stop-color="#4a8a24"/></linearGradient></defs>' +
      '<rect width="512" height="512" fill="url(#vg-bg)"/><g transform="translate(36 150) scale(6)">' + IC.bosco + '</g><g transform="translate(150 96) scale(11)">' + IC.house + '</g>' +
      '<g transform="translate(330 300) scale(6)">' + worker('#ff5a4a').replace(/^<svg[^>]*>/, '').replace('</svg>', '') + '</g></svg>';
  }
  return { icon: icon, res: res, cost: cost, worker: worker, hero: hero, defs: defs, logo: logo };
})();
