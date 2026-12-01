/* ===== Il Porto: disegni (merci, navi, ordini, logo) ===== */
var POArt = (function () {
  var IC = {
    help: '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.2 9.3a2.9 2.9 0 1 1 4.3 2.5c-.9.5-1.5 1.1-1.5 2.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17.4" r="1.3" fill="currentColor"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
    coin: '<circle cx="12" cy="12" r="9" fill="#f5c542" stroke="#9a6a00" stroke-width="1.6"/><path d="M12 7.5l1.4 2.9 3.1.4-2.3 2.2.6 3.1-2.8-1.5-2.8 1.5.6-3.1-2.3-2.2 3.1-.4z" fill="#b07800"/>',
    scroll: '<path d="M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" fill="#f6e7c1" stroke="#8a6230" stroke-width="1.6"/><path d="M5 6a2 2 0 1 1 4 0v2H5z" fill="#e5cf98" stroke="#8a6230" stroke-width="1.6"/><path d="M10 10h6M10 13h6M10 16h4" stroke="#8a6230" stroke-width="1.4" stroke-linecap="round"/>',
    store: '<path d="M3 10l9-6 9 6v10H3z" fill="#c98b4a" stroke="#6b4320" stroke-width="1.6" stroke-linejoin="round"/><path d="M8 20v-6h8v6" fill="#6b4320"/><path d="M8 17h8" stroke="#c98b4a" stroke-width="1.2"/>',
    swap: '<path d="M5 8h12l-3-3M19 16H7l3 3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    anchor: '<circle cx="12" cy="5" r="2.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7.2V21M7 11h10M4.5 14.5c0 3.6 3.4 6.5 7.5 6.5s7.5-2.9 7.5-6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
  };
  var GOOD = [
    // pesce
    '<path d="M3 12c3-4.5 9-5.5 13-2.4L20.5 6v12l-4.5-3.6C12 17.5 6 16.5 3 12z" fill="#7fc4e8" stroke="#1f5f86" stroke-width="1.5" stroke-linejoin="round"/><circle cx="7.4" cy="11" r="1.2" fill="#123a52"/><path d="M10.5 9.5c.8 1.6.8 3.4 0 5" fill="none" stroke="#1f5f86" stroke-width="1.2"/>',
    // sale
    '<path d="M6 8c0-1.4 2.7-2.4 6-2.4s6 1 6 2.4l1 11c.1 1.1-3.1 2-7 2s-7.1-.9-7-2z" fill="#f4f1ea" stroke="#7d7a72" stroke-width="1.5"/><path d="M8.6 6.6l3.4 2.6 3.4-2.6" fill="none" stroke="#7d7a72" stroke-width="1.3"/><path d="M9.5 13l1.4-1.4 1.4 1.4-1.4 1.4zM13 16l1.2-1.2 1.2 1.2-1.2 1.2z" fill="#b9d6e6" stroke="#6c8da0" stroke-width=".8"/>',
    // spezie
    '<path d="M5 19.5c0-4.6 3.1-9.5 7-9.5s7 4.9 7 9.5z" fill="#e8742e" stroke="#8a3410" stroke-width="1.5" stroke-linejoin="round"/><path d="M8.5 15.5h1.5M12 13.5h1.5M14.5 16.5h1.5M10.5 18h1.2" stroke="#ffcf7a" stroke-width="1.4" stroke-linecap="round"/><path d="M12 10c.4-2.6 2.2-4.6 4.6-5" fill="none" stroke="#3f7a2a" stroke-width="1.8" stroke-linecap="round"/><path d="M16.6 5c-.4 1.6-1.8 2.6-3.2 2.4.4-1.6 1.8-2.6 3.2-2.4z" fill="#5fa83a"/>',
    // stoffa
    '<path d="M4 7.5a3.5 3.5 0 0 1 7 0v9a3.5 3.5 0 0 1-7 0z" fill="#9b5fe0" stroke="#4a237a" stroke-width="1.5"/><ellipse cx="7.5" cy="7.5" rx="1.6" ry="1.4" fill="#4a237a"/><path d="M7.5 20h12.5l-2-3 2-3H11" fill="#b98af0" stroke="#4a237a" stroke-width="1.5" stroke-linejoin="round"/><path d="M5 11.5h5M5 14.5h5" stroke="#d3b4fa" stroke-width="1.2"/>'
  ];
  var GCOL = ['#7fc4e8', '#f4f1ea', '#e8742e', '#9b5fe0'];
  function icon(k) { return '<svg class="ic ic-' + k + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[k] || '') + '</svg>'; }
  function good(k, cls) { return '<svg class="gd' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" role="img" aria-label="' + POEngine.GOODS[k][1] + '">' + GOOD[k] + '</svg>'; }
  // merci in fila: [2,0,1,0] → due pesci e una spezia
  function goods(c, cls) { var h = ''; c.forEach(function (n, k) { for (var i = 0; i < n; i++) h += good(k, cls); }); return h; }
  // la nave: scafo, albero e vela, con la bandierina del porto
  function ship(sz) {
    var w = 60 + sz * 10;
    return '<svg class="shp" viewBox="0 0 120 70" aria-hidden="true"><path d="M60 6v38" stroke="#5a3a1a" stroke-width="3"/><path d="M62 9c16 6 22 18 20 31H62z" fill="#fff6e0" stroke="#c9a86a" stroke-width="1.6"/><path d="M58 13c-12 6-16 16-15 27h15z" fill="#f3e4c0" stroke="#c9a86a" stroke-width="1.6"/>' +
      '<path d="M60 6l12 4-12 4z" fill="#e2524a"/><path d="M' + (60 - w / 2) + ' 44h' + w + 'l-8 16H' + (60 - w / 2 + 8) + 'z" fill="#8a5a2b" stroke="#4e2f12" stroke-width="2" stroke-linejoin="round"/><path d="M' + (60 - w / 2 + 4) + ' 50h' + (w - 8) + '" stroke="#b07a40" stroke-width="2"/></svg>';
  }
  function hero() {
    return '<svg class="hero-scene" viewBox="0 0 380 200" aria-hidden="true"><circle cx="318" cy="46" r="24" fill="#ffd36b"/>' +
      '<path d="M0 132h380v68H0z" fill="#1e6a8a"/><path d="M0 140c30 0 40-8 70-8s40 8 70 8 40-8 70-8 40 8 70 8 40-8 70-8 30 8 30 8" fill="none" stroke="#7fd0ee" stroke-width="3" opacity=".6"/>' +
      '<path d="M0 120h150v24H0z" fill="#9a6a3a"/><path d="M0 118h150" stroke="#5b3b1c" stroke-width="4"/>' + [12, 52, 92, 132].map(function (x) { return '<path d="M' + x + ' 120v40" stroke="#5b3b1c" stroke-width="6"/>'; }).join('') +
      '<g transform="translate(28 84) scale(1.2)">' + GOOD[0] + '</g><g transform="translate(62 84) scale(1.2)">' + GOOD[1] + '</g><g transform="translate(96 84) scale(1.2)">' + GOOD[2] + '</g>' +
      '<g transform="translate(170 52) scale(1.6)">' + ship(4).replace(/^<svg[^>]*>/, '').replace('</svg>', '') + '</g><g transform="translate(250 86) scale(.9)"><g transform="translate(0 0)">' + GOOD[3] + '</g></g></svg>';
  }
  function defs() { return ''; }
  function logo() {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="po-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f5c27a"/><stop offset=".55" stop-color="#e08a4a"/><stop offset=".56" stop-color="#1e6a8a"/><stop offset="1" stop-color="#0f3c56"/></linearGradient></defs>' +
      '<rect width="512" height="512" fill="url(#po-bg)"/><circle cx="380" cy="170" r="60" fill="#ffd36b" opacity=".9"/>' +
      '<g transform="translate(56 92) scale(3.3)">' + ship(4).replace(/^<svg[^>]*>/, '').replace('</svg>', '') + '</g>' +
      '<g transform="translate(70 360) scale(3.2)">' + GOOD[0] + '</g><g transform="translate(200 372) scale(3)">' + GOOD[2] + '</g><g transform="translate(322 360) scale(3.2)">' + GOOD[3] + '</g></svg>';
  }
  return { icon: icon, good: good, goods: goods, ship: ship, hero: hero, defs: defs, logo: logo, GCOL: GCOL };
})();
