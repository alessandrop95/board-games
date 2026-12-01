/* ===== Il Porto: mosse della partita (le finestre comuni sono in ui.js) ===== */
CFG.click = function (a, el) {
  var g = G(), me = myIdx();
  if (!g || me < 0 || E.decider(g) !== me) return;
  if (a === 'ship') { Sound.play('click'); act({ a: 'ship', i: +el.getAttribute('data-i') }); return; }
  if (a === 'order') { act({ a: 'order', i: +el.getAttribute('data-i') }); return; }
  if (a === 'pass') { Sound.play('click'); act({ a: 'pass' }); return; }
  if (a === 'mkopen' || a === 'mkclose' || a === 'mkgive' || a === 'mkget') { Game.market(a, +el.getAttribute('data-k')); return; }
  if (a === 'mkgo') { var t = Game.trade(); if (t) act(t); }
};
