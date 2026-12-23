/* ===== Costellazioni: regolamento (sezioni richiamabili dal «?») ===== */
var CSRules = (function () {
  var S = {
    goal: ['Lo scopo', '<p>In cielo ci sono <b>25 parole</b>. Alcune sono le vostre stelle, ma solo l’<b>Astronomo</b> sa quali. Con un indizio deve collegarne più di una alla volta.</p><p>Vince la squadra che trova per prima tutte le sue stelle.</p>'],
    clue: ['L’indizio', '<ul><li>È fatto di <b>una parola</b> e <b>un numero</b>: quante stelle collega. «Acqua, 3» vuol dire tre stelle che c’entrano con l’acqua.</li><li>Non può essere una parola ancora in cielo, né una della stessa famiglia.</li><li>Dopo l’indizio l’Astronomo non aiuta: niente facce, niente sospiri!</li></ul>'],
    guess: ['Cercare le stelle', '<ul><li>Tocca una parola per <b>proporla</b>: la vedono tutti. Poi <b>Conferma</b>.</li><li>Una vostra stella: continuate a cercare. Avete tanti tentativi quanto il numero, <b>più uno</b>.</li><li>Cielo vuoto: il turno finisce.</li><li>Una stella degli altri: vale per loro e il turno finisce.</li><li>Il <b>buco nero</b>: avete perso subito.</li></ul><p>Potete chiudere il turno quando volete. Le stelle trovate con lo stesso indizio si uniscono in una costellazione.</p>'],
    coop: ['Tutti insieme: Telescopi', '<p>Si gioca anche in 2, senza squadre. Le stelle sono <b>12</b> (10 se siete in 5) e ognuno vede dal suo telescopio <b>solo una parte</b>, più uno o due buchi neri.</p><ul><li>A turno uno dà un indizio per le stelle che vede lui, e gli altri cercano.</li><li>Non puoi toccare le stelle che vedi tu, né dire quali sono.</li><li>Avete 12, 10 o 8 indizi in tutto. Il buco nero fa perdere tutti.</li></ul>'],
    roles: ['Squadre e Astronomo', '<p>Servono almeno <b>2 persone per squadra</b>. In sala d’attesa la freccia ⇄ sposta una persona nell’altra squadra e il cannocchiale sceglie chi fa l’Astronomo.</p><p>Se in squadra c’è una persona che cerca, gli automatici propongono soltanto.</p>']
  };
  var ORDER = ['goal', 'clue', 'guess', 'coop', 'roles'];
  function section(k) { var s = S[k]; return s ? '<section class="rsec" id="r-' + k + '"><h3>' + s[0] + '</h3>' + s[1] + '</section>' : ''; }
  return { html: function () { return '<div class="rules">' + ORDER.map(section).join('') + '</div>'; }, toc: function () { return '<nav class="rtoc">' + ORDER.map(function (k) { return '<button class="chip" data-act="rulego" data-r="' + k + '">' + S[k][0] + '</button>'; }).join('') + '</nav>'; }, section: section, S: S, ORDER: ORDER };
})();
