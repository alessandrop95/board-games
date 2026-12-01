/* ===== Alveare: mosse della partita (le finestre comuni sono in ui.js) ===== */
CFG.click = function (a, el) {
  var g = G(), me = myIdx();
  if (!g || me < 0 || E.decider(g) !== me) return;
  if (a === 'cell') { var i = +el.getAttribute('data-i'); if (Game.pick(i)) act({ a: 'bee', i: i }); return; }
  if (a === 'place') { var s = Game.chosen(); if (s != null) act({ a: 'bee', i: s }); }
};
