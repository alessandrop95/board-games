/* ===== Emoji in scena: regolamento (sezioni richiamabili dal «?») ===== */
var ESRules = (function () {
  var S = {
    goal: ['Lo scopo',
      '<p>Si gioca <b>a squadre</b>. A turno un giocatore fa il <b>regista</b>: racconta un titolo ai compagni usando <b>solo emoji</b>, niente parole. Un film, una serie o un cartone, un modo di dire, un personaggio, un mestiere, una canzone, un cibo, un luogo, una fiaba, un gioco… Più di 1.500 titoli in tutto.</p>' +
      '<p>La tastiera del regista ha quasi 1.400 emoji divise in gruppi (facce, persone, mestieri, animali, cibo, sport, casa, oggetti, viaggi, bandiere, segni, numeri e orari…): tocca l’icona in alto per cambiare gruppo.</p>' +
      '<p>I compagni scrivono le risposte dal loro telefono. Vince la squadra che, alla fine dei turni, ha <b>più punti</b>.</p>'],
    director: ['Il regista',
      '<ul><li>Scegli tra un titolo <b>facile</b> (1 punto), uno <b>difficile</b> (2 punti) e uno <b>diabolico</b> (3 punti). Lo vedi solo tu.</li>' +
      '<li>Tocca le emoji una dopo l’altra: compaiono subito sui telefoni di tutti. Puoi togliere l’ultima o ricominciare.</li>' +
      '<li>Vedi in diretta le risposte dei compagni: toccane una con <b>🔥</b> se ci sono vicini o con <b>❄️</b> se sono fuori strada.</li>' +
      '<li>Una volta per turno puoi <b>cambiare titolo</b>, se proprio non sai come raccontarlo.</li></ul>'],
    guess: ['Indovinare',
      '<ul><li>Guarda le emoji del regista e scrivi cosa raccontano. Puoi provare quante volte vuoi.</li>' +
      '<li>Non serve l’articolo e un errore di battitura si perdona. Per i modi di dire lunghi bastano quasi tutte le parole giuste.</li>' +
      '<li>Se il tempo finisce senza la risposta giusta, le <b>altre squadre</b> hanno 15 secondi per <b>rubare</b> il titolo.</li>' +
      '<li><b>Lettere in aiuto</b>: a metà del tempo si vede quante lettere ha ogni parola, verso la fine compaiono le iniziali. Chi apre il tavolo può toglierle.</li></ul>'],
    points: ['I punti',
      '<ul><li>Titolo facile: <b>1 punto</b>; difficile: <b>2 punti</b>; diabolico: <b>3 punti</b>.</li><li><b>+1</b> se la squadra indovina nella prima metà del tempo.</li><li>Chi ruba prende i punti del titolo, senza bonus.</li><li><b>Gran finale</b>: se i giri sono almeno 2, l’ultimo vale doppio.</li><li>Alla fine ci sono i <b>premi</b> della partita e ognuno dà un <b>cuore</b> al racconto più bello.</li></ul>'],
    modes: ['Le modalità',
      '<p>Chi apre il tavolo sceglie come si gioca:</p><ul>' +
      '<li><b>A squadre</b>: quella classica, con il furto (da 4 giocatori).</li>' +
      '<li><b>Tutti contro tutti</b>: niente squadre (da 3 giocatori). A turno ognuno fa il regista e tutti gli altri indovinano. Il primo che indovina prende i punti del titolo (+1 se entro metà del tempo) e li prende anche il <b>regista</b>. Niente furto.</li>' +
      '<li><b>Raffica</b> e <b>Concorso</b>: vedi sotto.</li></ul>' +
      '<p>Si può scegliere anche <b>una sola categoria</b>: solo film, solo modi di dire, solo fiabe e libri…</p>'],
    raffica: ['Raffica',
      '<p>A squadre. Il regista sceglie se avere titoli facili o difficili e poi parte il tempo: appena i compagni indovinano arriva <b>subito un altro titolo</b>, fino alla fine. Ogni titolo vale i suoi punti e ogni <b>3 indovinati</b> c’è un punto in più. Il regista può cambiare titolo 3 volte. Qui non si ruba.</p>'],
    gara: ['Concorso',
      '<p>Niente squadre, da 3 giocatori. Tutti ricevono <b>lo stesso titolo</b> e lo raccontano con al massimo 8 emoji, nello stesso momento. Poi i racconti compaiono <b>senza nome</b> e ognuno vota il migliore (non il proprio).</p>' +
      '<p>Ogni voto vale <b>1 punto</b>; il racconto più votato, se è uno solo, ne prende <b>1 in più</b>. L’ultimo titolo vale doppio.</p>'],
    extra: ['Regole a sorpresa',
      '<p>Se chi apre il tavolo le accende, ogni tanto il gioco ne estrae una: vale per un regista di ogni squadra, poi cambia.</p><ul>' +
      '<li><b>Solo 4 emoji</b>: non una di più.</li><li><b>Gruppo vietato</b>: un gruppo della tastiera non si può usare.</li>' +
      '<li><b>Buona la prima</b>: le emoji messe non si tolgono.</li><li><b>Senza categoria</b>: chi indovina non sa cosa sta cercando.</li>' +
      '<li><b>Memoria corta</b>: si vedono solo le ultime 3 emoji.</li><li><b>Al contrario</b>: chi indovina vede le emoji in ordine rovesciato.</li>' +
      '<li><b>Tempo ridotto</b>: metà tempo.</li><li><b>Vale doppio</b>: punti doppi.</li></ul>'],
    tips: ['Consigli',
      '<ul><li>Spezza i titoli lunghi: un’emoji per ogni parola importante (🍎 1️⃣ 📅 …).</li><li>I numeri si fanno con i tasti 1️⃣ 2️⃣ 3️⃣, i segni con ➕ ➖ 🟰 ➡️.</li><li>Leggi le risposte sbagliate: spesso basta un’emoji in più per correggere la strada.</li></ul>']
  };
  var ORDER = ['goal', 'director', 'guess', 'points', 'modes', 'raffica', 'gara', 'extra', 'tips'];
  function section(k) { var s = S[k]; return s ? '<section class="rsec" id="r-' + k + '"><h3>' + s[0] + '</h3>' + s[1] + '</section>' : ''; }
  function html() { return '<div class="rules">' + ORDER.map(section).join('') + '</div>'; }
  function toc() { return '<nav class="rtoc">' + ORDER.map(function (k) { return '<button class="chip" data-act="rulego" data-r="' + k + '">' + S[k][0] + '</button>'; }).join('') + '</nav>'; }
  return { html: html, toc: toc, section: section, S: S, ORDER: ORDER };
})();
