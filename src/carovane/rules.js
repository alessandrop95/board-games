/* ===== Carovane: regolamento (sezioni richiamabili dal «?») ===== */
var CVRules = (function () {
  var S = {
    goal: ['Lo scopo',
      '<p>Cinque cammelli corrono verso l’<b>oasi</b>, 12 caselle più in là. I cammelli <b>non sono di nessuno</b>: tutti li spingono con le carte e tutti ci scommettono sopra.</p>' +
      '<p>Si fanno 2 corse (o 1, o 3). Vince chi ha guadagnato più punti con le scommesse.</p>'],
    turn: ['Il tuo turno',
      '<p>Fai <b>una</b> di queste due cose:</p><ul><li><b>Gioca una carta</b>: il cammello del suo colore avanza di 1, 2 o 3 caselle. La carta <b>tempesta</b> lo fa tornare indietro di 1. Poi peschi una carta nuova (ne hai sempre 3).</li>' +
      '<li><b>Scommetti</b> su un cammello: prendi la sua tessera più alta. La prima vale 5, poi 3, 2, 1.</li></ul>'],
    race: ['L’arrivo',
      '<p>Appena un cammello arriva all’oasi la corsa finisce. In classifica conta la casella; se due cammelli sono sulla stessa casella, sta davanti <b>quello arrivato per ultimo</b>.</p>'],
    bets: ['Le scommesse',
      '<ul><li>Sul cammello <b>primo</b>: vale il numero della tessera.</li><li>Sul <b>secondo</b>: +1.</li><li>Sugli altri: <b>−1</b>.</li></ul>' +
      '<p>Le tue carte non le vede nessuno, le scommesse invece le vedono tutti: guarda su chi hanno puntato gli altri.</p>'],
    tips: ['Consigli',
      '<ul><li>Scommettere presto paga di più, ma la corsa può cambiare in un attimo.</li>' +
      '<li>Spingere un cammello aiuta anche chi ci ha scommesso: a volte conviene giocare la tempesta.</li>' +
      '<li>Tieni in mano le carte del tuo cammello per il momento giusto.</li></ul>']
  };
  var ORDER = ['goal', 'turn', 'race', 'bets', 'tips'];
  function section(k) { var s = S[k]; return s ? '<section class="rsec" id="r-' + k + '"><h3>' + s[0] + '</h3>' + s[1] + '</section>' : ''; }
  function html() { return '<div class="rules">' + ORDER.map(section).join('') + '</div>'; }
  function toc() { return '<nav class="rtoc">' + ORDER.map(function (k) { return '<button class="chip" data-act="rulego" data-r="' + k + '">' + S[k][0] + '</button>'; }).join('') + '</nav>'; }
  return { html: html, toc: toc, section: section, S: S, ORDER: ORDER };
})();
