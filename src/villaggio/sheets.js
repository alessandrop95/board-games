/* ===== Villaggio: mosse della partita (le finestre comuni sono in ui.js) ===== */
CFG.click = function (a, el) {
  var g = G(), me = myIdx();
  if (!g || me < 0 || E.decider(g) !== me) return;
  if (a === 'spot') { Game.choose('spot', +el.getAttribute('data-i')); return; }
  if (a === 'res') { Game.choose('res', +el.getAttribute('data-k')); return; }
  if (a === 'bld') { Game.choose('bld', +el.getAttribute('data-id')); return; }
  if (a === 'go') { var m = Game.move(); if (m) act(m); }
};
