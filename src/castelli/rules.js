/* ===== Castelli di sabbia: regolamento (sezioni richiamabili dal «?») ===== */
var CSRules = (function () {
  var S = {
    goal: ['Lo scopo',
      '<p>Una giornata al mare con <b>5 spiagge</b>: il Faro, gli Scogli, la Pineta, il Molo e le Dune. Si gioca per <b>6 round</b> (o 4, o 8: lo sceglie chi apre il tavolo) e in ogni round ognuno ha <b>10 secchielli di sabbia</b>.</p>' +
      '<p>Chi ha più sabbia su una spiaggia ci costruisce il castello e prende le sue <b>conchiglie</b>. Alla fine vince chi ne ha di più.</p>'],
    build: ['Il round',
      '<ul><li>Ogni spiaggia mostra quante conchiglie vale in questo round: i valori da 1 a 5 cambiano ogni volta.</li>' +
      '<li><b>Tutti insieme e in segreto</b> dividete i vostri 10 secchielli tra le spiagge con <b>+</b> e <b>−</b>, poi toccate <b>Costruisco</b>. Finché gli altri non hanno finito puoi cambiare idea.</li>' +
      '<li>Chi non finisce in tempo mette 2 secchielli per spiaggia.</li>' +
      '<li>Quando hanno finito tutti si scopre tutto.</li></ul>'],
    beach: ['Chi costruisce',
      '<ul><li>La sabbia nuova si somma a quella <b>rimasta dai round prima</b>: tutta la sabbia sulle spiagge si vede sempre.</li>' +
      '<li>Su ogni spiaggia chi ha <b>più sabbia, da solo</b>, costruisce il castello e prende le conchiglie. Per costruire <b>usa tutta la sua sabbia</b> su quella spiaggia.</li>' +
      '<li>Chi non ha costruito <b>tiene la sua sabbia lì</b>: nel round dopo parte avvantaggiato.</li>' +
      '<li>Se due o più sono <b>pari in testa</b>, nessuno costruisce e la sabbia di tutti resta.</li></ul>'],
    wave: ['L’onda',
      '<p>A ogni round un’onda 🌊 si avvicina a una spiaggia, e si sa già quale. Alla fine del round, <b>dopo</b> i castelli, l’onda porta via <b>tutta la sabbia</b> rimasta lì.</p>' +
      '<p>Sulla spiaggia dell’onda si gioca solo per questo round: la sabbia messa lì non resta per dopo.</p>'],
    points: ['Fine della partita',
      '<p>Dopo l’ultimo round vince chi ha <b>più conchiglie</b>. A parità vince chi ha costruito <b>più castelli</b>; se sono pari anche lì, vincono insieme.</p>'],
    tips: ['Consigli',
      '<ul><li>Non serve vincere ovunque: tre spiagge prese bene valgono più di cinque tentate.</li>' +
      '<li>Guarda la sabbia rimasta: dove un altro ha già un mucchio grande, a volte conviene lasciargliela e puntare altrove.</li>' +
      '<li>Perdere una spiaggia non è uno spreco: la tua sabbia resta e il round dopo ne basta meno, a meno che arrivi l’onda.</li>' +
      '<li>Pareggiare con chi è in testa gli fa saltare il castello.</li></ul>']
  };
  var ORDER = ['goal', 'build', 'beach', 'wave', 'points', 'tips'];
  function section(k) { var s = S[k]; return s ? '<section class="rsec" id="r-' + k + '"><h3>' + s[0] + '</h3>' + s[1] + '</section>' : ''; }
  function html() { return '<div class="rules">' + ORDER.map(section).join('') + '</div>'; }
  function toc() { return '<nav class="rtoc">' + ORDER.map(function (k) { return '<button class="chip" data-act="rulego" data-r="' + k + '">' + S[k][0] + '</button>'; }).join('') + '</nav>'; }
  return { html: html, toc: toc, section: section, S: S, ORDER: ORDER };
})();
