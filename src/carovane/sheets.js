/* ===== Carovane: mosse della partita (le finestre comuni sono in ui.js) ===== */
CFG.click = function (a, el) {
  var g = G(), me = myIdx();
  if (!g || me < 0 || E.decider(g) !== me) return;
  if (a === 'selcard') { Game.select({ k: 'card', id: +el.getAttribute('data-id') }); return; }
  if (a === 'selbet') { Game.select({ k: 'bet', c: +el.getAttribute('data-c') }); return; }
  if (a === 'confirm') {
    var s = Game.chosen(); if (!s) return;
    act(s.k === 'card' ? { a: 'play', id: s.id } : { a: 'bet', c: s.c });
  }
};
