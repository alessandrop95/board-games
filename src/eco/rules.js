/* ===== Senza eco: regolamento (sezioni richiamabili dal «?») ===== */
var SERules = (function () {
  var S = {
    goal: ['Lo scopo', '<p>A turno uno di voi <b>ascolta</b> e deve scoprire una parola segreta. Tutti gli altri gli scrivono <b>un indizio di una parola</b>, senza mettersi d’accordo.</p><p>Se due indizi sono uguali fanno <b>eco</b>: si cancellano a vicenda e chi ascolta non li vede. Quindi non siate troppo ovvi!</p>'],
    turn: ['Un turno', '<ol><li>Chi ascolta sceglie una di <b>tre parole coperte</b>: vede solo quante lettere hanno.</li><li>Gli altri vedono la parola e scrivono un indizio.</li><li>L’app toglie gli indizi uguali. Chi scrive li ricontrolla e può toglierne o rimetterne.</li><li>Chi ascolta legge quelli rimasti e scrive la parola, oppure <b>passa</b>.</li></ol><p>In 3 giocatori se ne scrivono <b>due a testa</b>.</p>'],
    clue: ['Indizi validi', '<ul><li>Una parola sola, anche un nome o un numero.</li><li>Niente parole della stessa famiglia: per «pesca» non vale «pescatore».</li><li>Singolare e plurale, o parola e diminutivo, contano come uguali: «gatto» e «gattini» si cancellano.</li><li>Niente traduzioni in altre lingue: controllatele voi e toglietele con un tocco.</li></ul>'],
    score: ['Punti', '<ul><li><b>Tutti insieme</b>: contate le parole indovinate. Se chi ascolta <b>sbaglia</b>, si perde anche la parola dopo; se <b>passa</b>, si perde solo quella. Vincete con almeno 6 parole su 10.</li><li><b>Gara</b>: chi indovina prende <b>2 punti</b>, e chi gli ha dato un indizio rimasto in gioco ne prende <b>1</b>. Tutti ascoltano lo stesso numero di volte.</li></ul><p>Se la risposta è un sinonimo o ha un errore di battitura, gli altri possono darla per buona.</p>']
  };
  var ORDER = ['goal', 'turn', 'clue', 'score'];
  function section(k) { var s = S[k]; return s ? '<section class="rsec" id="r-' + k + '"><h3>' + s[0] + '</h3>' + s[1] + '</section>' : ''; }
  return { html: function () { return '<div class="rules">' + ORDER.map(section).join('') + '</div>'; }, toc: function () { return '<nav class="rtoc">' + ORDER.map(function (k) { return '<button class="chip" data-act="rulego" data-r="' + k + '">' + S[k][0] + '</button>'; }).join('') + '</nav>'; }, section: section, S: S, ORDER: ORDER };
})();
