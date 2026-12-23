/* ===== Tombola: regolamento (sezioni richiamabili dal «?») ===== */
var TORules = (function () {
  var S = {
    goal: ['Lo scopo', '<p>Si estraggono i numeri da 1 a 90 e ognuno li segna sulle sue cartelle. Vince chi riempie per primo un’intera cartella: <b>tombola!</b></p>'],
    prizes: ['I premi', '<p>Prima della tombola ci sono i premi di riga. Ognuno si vince una volta sola, in quest’ordine:</p><ul><li><b>Ambo</b>: 2 numeri sulla stessa riga</li><li><b>Terno</b>: 3 sulla stessa riga</li><li><b>Quaterna</b>: 4 sulla stessa riga</li><li><b>Cinquina</b>: una riga intera</li><li><b>Tombola</b>: tutti i 15 numeri della cartella</li><li><b>Tombolino</b> (se lo accendete): la seconda cartella piena</li></ul><p>Se più persone fanno il premio con lo stesso numero, si divide.</p>'],
    draw: ['Chi estrae i numeri', '<ul><li><b>Il computer</b>: l’host preme «Estrai» e il numero esce per tutti. Può anche uscire da solo ogni 6, 10 o 15 secondi.</li><li><b>Tabellone a uno di voi</b>: chi lo tiene estrae i numeri e gioca con il tabellone, che vale 6 cartelle. Se preferite può solo chiamare.</li><li><b>Numeri veri</b>: usate il vostro panariello. Nell’app restano le cartelle: l’host tocca il numero uscito e conferma. Se sbaglia può annullare l’ultimo.</li></ul>'],
    mark: ['Come si segna', '<ul><li><b>Pensa a tutto l’app</b>: i numeri si segnano da soli.</li><li><b>Segno io</b>: tocca i numeri usciti sulle tue cartelle. I premi li vede l’app, anche se te ne sfugge uno.</li><li><b>Come a casa</b>: segni tu e devi anche <b>chiamare il premio</b> con il pulsante. Se nessuno lo chiama, resta in palio.</li></ul><p>Ti sei perso qualche numero? «Segna quelli persi» rimette tutto a posto.</p>'],
    money: ['Le monete finte', '<p>Ognuno parte con <b>50 monete finte</b> e ogni cartella ne costa <b>2</b>. Il montepremi si divide così: ambo 10%, terno 15%, quaterna 20%, cinquina 25%, tombola 30%. Con il tombolino: 10, 10, 15, 20, 30 e 15%.</p><p>Le monete restano da una partita all’altra finché il tavolo è aperto. Chi resta senza ne riceve altre 50 dalla banca. Non valgono niente fuori dal gioco.</p><p>Se preferite, l’app segna solo chi ha vinto i premi.</p>'],
    cards: ['Le cartelle', '<p>Da 1 a 6 a testa: si scelgono in sala d’attesa con − e +. Chi ha 6 cartelle ha tutti i 90 numeri, una volta ciascuno.</p>']
  };
  var ORDER = ['goal', 'prizes', 'draw', 'mark', 'money', 'cards'];
  function section(k) { var s = S[k]; return s ? '<section class="rsec" id="r-' + k + '"><h3>' + s[0] + '</h3>' + s[1] + '</section>' : ''; }
  function html() { return '<div class="rules">' + ORDER.map(section).join('') + '</div>'; }
  function toc() { return '<nav class="rtoc">' + ORDER.map(function (k) { return '<button class="chip" data-act="rulego" data-r="' + k + '">' + S[k][0] + '</button>'; }).join('') + '</nav>'; }
  return { html: html, toc: toc, section: section, S: S, ORDER: ORDER };
})();
