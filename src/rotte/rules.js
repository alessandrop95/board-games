/* ===== Rotte di vento: regolamento (sezioni richiamabili dal «?») ===== */
var RVRules = (function () {
  var S = {
    goal: ['Lo scopo',
      '<p>È una regata a vela. Si parte dalla <b>linea a scacchi</b> in basso, si gira la <b>boa 1</b>, poi la <b>boa 2</b>, e si torna alla linea. Vince chi la taglia per primo.</p>'],
    round: ['Il round',
      '<p>A ogni round <b>tutti insieme e in segreto</b> scegliete una direzione (una delle 6 frecce) e toccate <b>Salpa</b>. Poi le barche si muovono tutte insieme, dritte nella direzione scelta. Chi non sceglie in tempo va dove conviene di più.</p>' +
      '<p>Le barche non si scontrano: possono stare nella stessa casella.</p>'],
    wind: ['Il vento',
      '<p>La freccia in alto a destra dice <b>verso dove soffia</b> il vento. Quanti passi fai dipende da come navighi rispetto al vento:</p>' +
      '<ul><li><b>Al traverso</b> (60° dal vento): <b>3 passi</b>.</li><li><b>In poppa</b> (col vento): <b>2 passi</b>.</li><li><b>Di bolina</b> (120°): <b>1 passo</b>.</li><li><b>Controvento</b>: resti fermo.</li></ul>' +
      '<p>Isole e bordo della mappa fermano la barca. Dopo ogni round il vento può girare di un passo, per tutti.</p>'],
    cards: ['Le carte',
      '<p>Hai 3 carte. In un round puoi giocarne una (poi ne peschi un’altra):</p>' +
      '<ul><li><b>Raffica</b>: un passo in più.</li><li><b>Spinnaker</b>: 3 passi in qualunque direzione, tranne controvento.</li><li><b>Virata</b>: dopo il movimento, ancora 1 passo in un’altra direzione.</li></ul>'],
    buoys: ['Boe e arrivo',
      '<p>Una boa è girata quando la barca le passa <b>accanto</b> (a una casella o meno, il cerchio tratteggiato). Vanno girate in ordine: prima la 1, poi la 2. Dopo la 2, appena la barca passa sulla linea a scacchi è arrivata.</p>' +
      '<p>La regata finisce alla fine del round in cui qualcuno arriva: chi arriva nello stesso round vince insieme, gli altri sono in classifica per boe girate e strada che manca.</p>'],
    tips: ['Consigli',
      '<ul><li>La strada più corta non è la più veloce: due round al traverso battono tre di bolina.</li>' +
      '<li>La linea tratteggiata ti mostra dove arriverai con la direzione scelta.</li>' +
      '<li>Tieni lo Spinnaker per quando il vento ti è contro.</li></ul>']
  };
  var ORDER = ['goal', 'round', 'wind', 'cards', 'buoys', 'tips'];
  function section(k) { var s = S[k]; return s ? '<section class="rsec" id="r-' + k + '"><h3>' + s[0] + '</h3>' + s[1] + '</section>' : ''; }
  function html() { return '<div class="rules">' + ORDER.map(section).join('') + '</div>'; }
  function toc() { return '<nav class="rtoc">' + ORDER.map(function (k) { return '<button class="chip" data-act="rulego" data-r="' + k + '">' + S[k][0] + '</button>'; }).join('') + '</nav>'; }
  return { html: html, toc: toc, section: section, S: S, ORDER: ORDER };
})();
