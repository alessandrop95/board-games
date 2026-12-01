/* ===== Villaggio: regolamento (sezioni richiamabili dal «?») ===== */
var VGRules = (function () {
  var S = {
    goal: ['Lo scopo',
      '<p>Ognuno guida una famiglia di <b>3 abitanti</b>. Mandali a raccogliere <b>legno, pietra e grano</b> e a costruire <b>case e botteghe</b>: ogni edificio vale punti.</p>' +
      '<p>Si gioca per <b>8 round</b> (o 6, o 10). Alla fine vince chi ha più punti.</p>'],
    turn: ['Il turno',
      '<p>A ogni round, a turno, si manda <b>un abitante alla volta</b> in un posto libero del villaggio, finché tutti non hanno mandato i loro 3. <b>Se un posto è occupato, è occupato</b>: nessun altro può andarci in quel round.</p>'],
    spots: ['I posti',
      '<ul><li><b>Bosco</b> 2 legno · <b>Cava</b> 2 pietra · <b>Campi</b> 2 grano. In tre o quattro ognuno ha un secondo posto che ne dà 1.</li>' +
      '<li><b>Fiume</b>: 1 legno e 1 grano.</li><li><b>Mercato</b>: 1 risorsa a scelta.</li>' +
      '<li><b>Cantiere</b> (due posti): costruisci subito un edificio della fila, pagando il suo costo.</li>' +
      '<li><b>Municipio</b>: 1 punto, e il prossimo round cominci tu.</li></ul>'],
    build: ['Gli edifici',
      '<p>Le <b>case</b> valgono da 2 a 9 punti. Le <b>botteghe</b> (Segheria, Scalpellino, Mulino) valgono 1 punto ma a ogni inizio round ti regalano 1 risorsa: conviene costruirle presto.</p>' +
      '<p>Quando un edificio viene costruito, al suo posto nella fila ne arriva uno nuovo.</p>'],
    end: ['Fine della partita',
      '<p>Dopo l’ultimo round si aggiunge <b>1 punto ogni 3 risorse</b> avanzate. Vince chi ha più punti; a parità chi ha costruito più edifici.</p>'],
    tips: ['Consigli',
      '<ul><li>Il cantiere è conteso: occupalo prima che lo prendano gli altri.</li>' +
      '<li>Il municipio fa cominciare per primi: utile quando in fila c’è un edificio che vuoi.</li>' +
      '<li>Guarda le risorse degli altri: se a uno manca solo la pietra, la cava vale doppio.</li></ul>']
  };
  var ORDER = ['goal', 'turn', 'spots', 'build', 'end', 'tips'];
  function section(k) { var s = S[k]; return s ? '<section class="rsec" id="r-' + k + '"><h3>' + s[0] + '</h3>' + s[1] + '</section>' : ''; }
  function html() { return '<div class="rules">' + ORDER.map(section).join('') + '</div>'; }
  function toc() { return '<nav class="rtoc">' + ORDER.map(function (k) { return '<button class="chip" data-act="rulego" data-r="' + k + '">' + S[k][0] + '</button>'; }).join('') + '</nav>'; }
  return { html: html, toc: toc, section: section, S: S, ORDER: ORDER };
})();
