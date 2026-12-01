/* ===== Castelli di sabbia: mosse della partita (le finestre comuni sono in ui.js) ===== */
CFG.click = function (a, el) {
  var g = G(), me = myIdx();
  if (!g || me < 0) return;
  if (a === 'add' || a === 'sub') { Game.nudge(+el.getAttribute('data-b'), a === 'add' ? 1 : -1); return; }
  if (a === 'clear') { Game.setDraft([0, 0, 0, 0, 0]); return; }
  if (a === 'even') { Game.setDraft(E.spread()); return; }
  if (a === 'build') {
    if (g.phase !== 'build') return;
    Sound.play('mybuild');
    quiet({ a: 'build', s: Game.value() });
  }
};
