/* ===== Il Porto: regolamento (sezioni richiamabili dal «?») ===== */
var PORules = (function () {
  var S = {
    goal: ['Lo scopo',
      '<p>Sei un mercante del porto. Al molo attraccano navi cariche di <b>pesce, sale, spezie e stoffa</b>; sul banco ci sono gli <b>ordini dei mercanti</b>. Scarica le merci giuste e consegna gli ordini: ognuno vale punti.</p>' +
      '<p>Quando qualcuno arriva al <b>traguardo</b> (di solito 20 punti) si finisce il giro e vince chi ha più punti.</p>'],
    turn: ['Il tuo turno',
      '<ol><li><b>Scegli una nave</b> al molo e scarica <b>tutte</b> le sue merci nel tuo magazzino. Al suo posto arriva una nave nuova.<br>Oppure vai al <b>mercato</b>: dai 2 merci uguali e prendi 1 merce a scelta.</li>' +
      '<li>Poi, se puoi, <b>consegna un ordine</b>: paghi le merci che chiede e prendi i suoi punti. Al suo posto arriva un ordine nuovo.</li></ol>'],
    store: ['Il magazzino',
      '<p>Il magazzino tiene al massimo <b>10 merci</b>. Se una nave te ne porta di più, quelle in più tornano al mare, cominciando dal tipo che hai in quantità maggiore.</p>' +
      '<p>I magazzini di tutti si vedono: guarda cosa serve agli altri.</p>'],
    orders: ['Gli ordini',
      '<ul><li>Un ordine chiede da 3 a 5 merci: 3 merci valgono 3 punti, 4 ne valgono 5, 5 ne valgono 7.</li>' +
      '<li><b>+1</b> se chiede almeno 3 tipi diversi, un altro <b>+1</b> se li chiede tutti e 4, e <b>+1</b> se è di un tipo solo.</li></ul>'],
    end: ['Fine della partita',
      '<p>Quando qualcuno raggiunge il traguardo, si gioca fino all’ultimo del giro: tutti fanno lo stesso numero di turni. Vince chi ha più punti; a parità chi ha consegnato più ordini. La partita finisce anche se non restano più ordini.</p>'],
    tips: ['Consigli',
      '<ul><li>La nave più grande non è sempre la migliore: con il magazzino pieno le merci in più si perdono.</li>' +
      '<li>A volte conviene prendere la nave che serve al giocatore dopo di te.</li>' +
      '<li>Il mercato costa caro, ma sblocca l’ordine a cui manca una sola merce.</li></ul>']
  };
  var ORDER = ['goal', 'turn', 'store', 'orders', 'end', 'tips'];
  function section(k) { var s = S[k]; return s ? '<section class="rsec" id="r-' + k + '"><h3>' + s[0] + '</h3>' + s[1] + '</section>' : ''; }
  function html() { return '<div class="rules">' + ORDER.map(section).join('') + '</div>'; }
  function toc() { return '<nav class="rtoc">' + ORDER.map(function (k) { return '<button class="chip" data-act="rulego" data-r="' + k + '">' + S[k][0] + '</button>'; }).join('') + '</nav>'; }
  return { html: html, toc: toc, section: section, S: S, ORDER: ORDER };
})();
