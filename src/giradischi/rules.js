/* ===== Giradischi: regolamento (sezioni richiamabili dal «?») ===== */
var GDRules = (function () {
  var S = {
    goal: ['Lo scopo', '<p>Ascoltate una canzone e mettete il disco <b>al posto giusto nel tempo</b>. Il tuo scaffale va dal disco più vecchio al più nuovo: decidi se la canzone viene prima, dopo o in mezzo.</p><p>Vince chi arriva per primo a 5, 7 o 10 dischi, come avete scelto. Il giro si finisce sempre.</p>'],
    turn: ['Un turno', '<ol><li>Parte una canzone nuova.</li><li>Chi è di turno tocca un posto sul suo scaffale e conferma.</li><li>Gli altri hanno 15 secondi per <b>sfidarlo</b>.</li><li>Il disco si gira e si vede l’anno. Se il posto è giusto, il disco resta sullo scaffale.</li></ol><p>Due canzoni dello stesso anno possono stare in qualsiasi ordine.</p>'],
    dj: ['Il DJ a turno', '<p>Il <b>DJ</b> cambia a ogni turno: è chi viene prima di chi gioca. Solo lui vede titolo e artista, e apre la canzone dal suo telefono con <b>Spotify, YouTube o Apple Music</b>.</p><ul><li>Non fate vedere lo schermo e non dite l’anno.</li><li>Se chi è di turno dice <b>titolo e artista</b> prima che il disco si giri, il DJ tocca «Li ha detti giusti» e lui guadagna un gettone.</li><li>Il DJ non può sfidare, perché sa che canzone è.</li></ul><p>Va bene quando siete nella stessa stanza o in chiamata.</p>'],
    none: ['Senza audio', '<p>Titolo e artista si leggono sullo schermo e l’anno resta nascosto. Va bene anche a distanza e nessuno deve fare il DJ. Qui il gettone si guadagna con <b>due dischi giusti di fila</b>.</p>'],
    token: ['I gettoni', '<p>Si comincia con <b>2 gettoni</b> e se ne possono avere al massimo 5. Servono a:</p><ul><li><b>Sfidare</b> (1 gettone): scegli un altro posto sullo scaffale di chi gioca. Se lui ha sbagliato e tu hai ragione, il disco è tuo.</li><li><b>Cambiare canzone</b> (1 gettone) nel tuo turno, se proprio non la conosci.</li></ul>'],
    year: ['Quale anno vale', '<p>Vale l’anno in cui la canzone è uscita <b>la prima volta</b>, non quello di raccolte, versioni dal vivo o rimasterizzate. Su Spotify a volte si legge l’anno della raccolta: fidatevi di quello del gioco.</p>']
  };
  var ORDER = ['goal', 'turn', 'dj', 'none', 'token', 'year'];
  function section(k) { var s = S[k]; return s ? '<section class="rsec" id="r-' + k + '"><h3>' + s[0] + '</h3>' + s[1] + '</section>' : ''; }
  return { html: function () { return '<div class="rules">' + ORDER.map(section).join('') + '</div>'; }, toc: function () { return '<nav class="rtoc">' + ORDER.map(function (k) { return '<button class="chip" data-act="rulego" data-r="' + k + '">' + S[k][0] + '</button>'; }).join('') + '</nav>'; }, section: section, S: S, ORDER: ORDER };
})();
