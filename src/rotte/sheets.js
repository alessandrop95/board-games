/* ===== Rotte di vento: mosse della partita (le finestre comuni sono in ui.js) ===== */
CFG.click = function (a, el) {
  var g = G(), me = myIdx();
  if (!g || me < 0 || g.phase !== 'plan') return;
  if (a === 'dir' || a === 'dir2') { Game.choose(a, +el.getAttribute('data-d')); return; }
  if (a === 'card') { Game.choose('card', el.getAttribute('data-c')); return; }
  if (a === 'sail') { var m = Game.move(); if (m) { Sound.play('mysail'); quiet(m); } }
};
