/* ===== Sussurri: regolamento (sezioni richiamabili dal «?») ===== */
var SURules = (function () {
  var S = {
    goal: ['Lo scopo', '<p>Nella villa c’è un <b>oggetto segreto</b>. In ogni squadra uno fa il <b>fantasma</b> e sa qual è; gli altri sono i <b>medium</b> e devono scoprirlo facendogli domande.</p><p>Il fantasma però risponde piano, <b>una lettera alla volta</b>, e la risposta la vedono anche gli avversari.</p>'],
    turn: ['Un turno', '<ol><li>I medium scelgono una delle loro <b>5 domande</b>: gli altri non la vedono.</li><li>Il fantasma scrive una parola in risposta, e le lettere appaiono una dopo l’altra.</li><li>Appena avete capito, dite <b>«Basta!»</b>: meno lettere escono, meno scoprono gli altri.</li><li>Se volete, dite l’oggetto. Poi tocca all’altra squadra.</li></ol>'],
    guess: ['Dire l’oggetto', '<p>Se è giusto, il punto è vostro. Se è sbagliato, l’app dice a tutti <b>quante lettere iniziali</b> sono giuste: un aiuto anche per gli altri, quindi pensateci bene.</p><p>Vince chi scopre per primo 1, 2 o 3 oggetti, come avete scelto. A ogni oggetto cambia il fantasma.</p>'],
    peek: ['Spiraglio e domande nuove', '<ul><li><b>Spiraglio</b>: una volta per oggetto, nel vostro turno, scoprite di che cosa parlava una domanda degli altri (il colore, chi lo usa, dove si trova…).</li><li><b>Domande nuove</b>: una volta per oggetto potete cambiare tutte e 5 le domande.</li></ul>'],
    coop: ['Una squadra sola', '<p>Si gioca anche in 2 o 3. Il fantasma ha poco <b>fiato</b>: ogni lettera ne consuma un po’, e ne ha 30, 24 o 18 per oggetto. Quando finisce resta un ultimo tentativo.</p><p>Vincete se scoprite almeno <b>2 oggetti su 3</b>.</p>']
  };
  var ORDER = ['goal', 'turn', 'guess', 'peek', 'coop'];
  function section(k) { var s = S[k]; return s ? '<section class="rsec" id="r-' + k + '"><h3>' + s[0] + '</h3>' + s[1] + '</section>' : ''; }
  return { html: function () { return '<div class="rules">' + ORDER.map(section).join('') + '</div>'; }, toc: function () { return '<nav class="rtoc">' + ORDER.map(function (k) { return '<button class="chip" data-act="rulego" data-r="' + k + '">' + S[k][0] + '</button>'; }).join('') + '</nav>'; }, section: section, S: S, ORDER: ORDER };
})();
