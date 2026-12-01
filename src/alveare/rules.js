/* ===== Alveare: regolamento (sezioni richiamabili dal «?») ===== */
var AVRules = (function () {
  var S = {
    goal: ['Lo scopo',
      '<p>Ognuno ha uno sciame di api di un colore. L’alveare è fatto di celle esagonali e su alcune ci sono dei <b>fiori</b> che valgono da 1 a 3. Circonda i fiori con le tue api per prenderne il polline!</p>' +
      '<p>Quando l’alveare è pieno vince chi ha <b>più punti</b>.</p>'],
    turn: ['Il tuo turno',
      '<p>Tocca una cella libera e poi <b>Posa l’ape</b> (o tocca di nuovo la stessa cella). Le api si posano dove vuoi, anche lontano dalle altre, ma <b>mai sui fiori</b>.</p>'],
    flower: ['I fiori',
      '<ul><li>Un fiore si <b>chiude</b> quando tutte le celle intorno sono occupate.</li>' +
      '<li>Chi ha <b>più api</b> intorno prende il <b>doppio</b> del suo valore (un fiore da 3 vale 6 punti).</li>' +
      '<li>Se due o più sono <b>pari in testa</b>, ognuno di loro prende il valore del fiore.</li></ul>'],
    end: ['Fine della partita',
      '<p>Quando non ci sono più celle libere, ognuno prende <b>1 punto ogni 2 api</b> del suo favo più grande (le api attaccate tra loro). Vince chi ha più punti; a parità chi ha chiuso più fiori.</p>'],
    tips: ['Consigli',
      '<ul><li>Non chiudere un fiore se lo vince un altro: aspetta che sia lui a posare l’ultima ape… o che non gli convenga.</li>' +
      '<li>Una cella tocca fino a tre fiori: quelle in mezzo valgono di più.</li>' +
      '<li>Tenere le api attaccate tra loro dà punti alla fine.</li></ul>']
  };
  var ORDER = ['goal', 'turn', 'flower', 'end', 'tips'];
  function section(k) { var s = S[k]; return s ? '<section class="rsec" id="r-' + k + '"><h3>' + s[0] + '</h3>' + s[1] + '</section>' : ''; }
  function html() { return '<div class="rules">' + ORDER.map(section).join('') + '</div>'; }
  function toc() { return '<nav class="rtoc">' + ORDER.map(function (k) { return '<button class="chip" data-act="rulego" data-r="' + k + '">' + S[k][0] + '</button>'; }).join('') + '</nav>'; }
  return { html: html, toc: toc, section: section, S: S, ORDER: ORDER };
})();
