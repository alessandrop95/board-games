/* ===== Novità dell'app (home) =====
   Un'icona accanto all'account apre l'elenco delle ultime novità. Il pallino compare finché c'è una novità
   che su questo dispositivo non è ancora stata vista (si ricorda l'ultima vista in localStorage).
   Per aggiungere una novità: una voce in cima a ITEMS, con un id nuovo e mai riusato. */
var News = (function () {
  var KEY = 'pp-news-seen';
  // la più recente in cima. g: giochi collegati [cartella, nome]
  var ITEMS = [
    { id: '2026-12-29-rivoluzione-grafica', d: '2026-12-29', t: 'Tutta l’app ha un aspetto nuovo, tavoli compresi',
      x: 'Ogni gioco ha il suo <b>manifesto</b> e il suo ambiente, dalla home fino al tavolo. I <b>tavoli sono rifatti</b>: in alto i giocatori, al centro la partita, in basso le tue carte e che cosa puoi fare adesso. Quando <b>tocca a te</b> il pannello si accende, e carte, punti e monete si muovono così capisci subito che cosa è successo. Dal browser puoi anche girare il telefono <b>in orizzontale</b>: il tavolo resta a sinistra e le tue mosse vanno a destra. I tavoli sono anche <b>più leggeri</b> e si adattano agli schermi piccoli e agli iPhone meno recenti. Anche in tanti i nomi non rubano più spazio al gioco, e in Tombola le cartelle si vedono meglio. È nuova pure l’<b>icona</b> dell’app. <b>Skyjo</b> tiene le sue carte di sempre.' },
    { id: '2026-12-25-tombola-euro', d: '2026-12-25', t: 'Tombola in euro, più tempo in Disegna e indovina, e il vecchio Skyjo',
      x: '<b>Tombola</b>: in «Premi» puoi scegliere <b>Euro</b> e scrivere quanto costa una cartella. L’app somma i soldi raccolti, li divide tra ambo, terno, quaterna, cinquina e tombola e alla fine dice chi ha vinto quanto (i soldi li pagate voi). <b>Disegna e indovina</b>: per scegliere la parola ora ci sono <b>30 secondi</b>, e chi apre il tavolo può metterne da 15 a 90. <b>Skyjo</b>: è tornata la grafica di prima. In più, i menu con tante scelte in sala d’attesa ora si leggono bene in tutti i giochi.',
      g: [['tombola', 'Tombola'], ['disegna', 'Disegna e indovina'], ['skyjo', 'Skyjo']] },
    { id: '2026-12-24-iphone-sincronia', d: '2026-12-24', t: 'Più veloce su iPhone, e i tavoli restano in pari',
      x: 'I <b>tavoli aperti</b> si trovano anche se un server di gioco non risponde e, se manca il collegamento, l’app te lo dice e continua a provare. Se un telefono perde una mossa <b>si rimette in pari da solo</b> in pochi secondi. <b>Accedere e registrarsi</b> funziona anche con la rete lenta. Sui telefoni la neve e le decorazioni restano ferme e la prima apertura scarica molto meno: le pagine scorrono molto meglio. Prima di giocare insieme, <b>aggiornate l’app tutti</b>.' },
    { id: '2026-12-23-veste-nuova', d: '2026-12-23', t: 'Veste nuova per i dodici giochi più giocati',
      x: 'Ogni gioco adesso ha un aspetto tutto suo. <b>Carte ridisegnate</b> per Briscola, Scopa, Tressette, Burraco, Skyjo ed Exploding Kittens, con una famiglia di gatti nuova che trovi anche al posto dei giocatori. <b>Tavoli nuovi</b> per Bang!, al tramonto, e Catan, in mezzo a una laguna. Disegna e indovina, Emoji in scena, Nomi, cose, città e Sintonia non si somigliano più: uno studio con i pennarelli, un teatro, la lavagna di scuola e le onde. Sul telefono la barra in alto è più ordinata e le scritte si leggono meglio.',
      g: [['skyjo', 'Skyjo'], ['gattomina', 'Exploding Kittens'], ['briscola', 'Briscola'], ['scopa', 'Scopa'], ['tressette', 'Tressette'], ['burraco', 'Burraco'], ['catan', 'Catan'], ['polvere-e-piombo', 'Bang!'], ['disegna', 'Disegna e indovina'], ['emoji', 'Emoji in scena'], ['nomicose', 'Nomi, cose, città'], ['sintonia', 'Sintonia']] },
    { id: '2026-12-23-giochi-di-gruppo', d: '2026-12-23', t: 'Cinque giochi nuovi per le feste',
      x: 'Per le serate in tanti arrivano <b>Tombola</b> (i numeri li estrae il computer, uno di voi con il tabellone, oppure il vostro sacchetto vero: sul telefono restano le cartelle), <b>Senza eco</b> (scrivi un indizio, ma se un altro ha scritto lo stesso spariscono tutti e due), <b>Costellazioni</b> (un indizio solo per collegare più parole, a squadre o tutti insieme), <b>Sussurri</b> (il fantasma della tua squadra risponde una lettera alla volta, e leggono anche gli altri) e <b>Giradischi</b> (metti le canzoni nell’anno giusto, con un DJ a turno o senza audio).',
      g: [['tombola', 'Tombola'], ['eco', 'Senza eco'], ['costellazioni', 'Costellazioni'], ['sussurri', 'Sussurri'], ['giradischi', 'Giradischi']] },
    { id: '2026-12-23-disegna-emoji', d: '2026-12-23', t: 'Disegna e indovina ed Emoji in scena: più parole, più modi di giocare',
      x: '<b>Disegna e indovina</b>: oltre 3.200 parole, anche <b>diaboliche</b> da 3 punti e divise per <b>tema</b>; la modalità nuova <b>L’impostore</b> (uno di voi non sa la parola!), 6 regole a sorpresa in più e, alla fine, premi e galleria dei disegni da votare. <b>Emoji in scena</b>: oltre 1.500 titoli, con «Fiaba e libro» e «Gioco e sport», e tre modalità nuove: <b>Tutti contro tutti</b>, <b>Raffica</b> e <b>Concorso</b>, più 8 regole a sorpresa. In tutti e due arrivano le <b>lettere in aiuto</b> e il <b>gran finale</b> che vale doppio.',
      g: [['disegna', 'Disegna e indovina'], ['emoji', 'Emoji in scena']] },
    { id: '2026-12-22-disegna-parole', d: '2026-12-22', t: 'Disegna e indovina: parole nuove',
      x: 'Le <b>difficili</b> ora sono solo <b>parole singole</b>, più rare e complesse (acquedotto, sonnambulo, clessidra…): via frasi e modi di dire. E nelle parole da indovinare l’<b>apostrofo si vede</b> e non conta più come una lettera: «tubo dell’acqua» sono tre parole, non due.',
      g: [['disegna', 'Disegna e indovina']] },
    { id: '2026-12-22-grafica-batteria', d: '2026-12-22', t: 'Grafica nuova e meno batteria',
      x: 'La home è tutta nuova: scegli in quanti siete e il <b>mazzo pesca il gioco</b> della serata, oppure sfoglia le copertine nella ludoteca. Nei giochi pulsanti, riquadri e finestre sono più puliti e si muovono meglio, e «Apri un tavolo» è subito in vista. L’app usa molta meno rete e grafica e, quando il telefono rallenta (per esempio iPhone in risparmio energetico), toglie da sola gli effetti superflui. Lo regoli in <b>Impostazioni → Risparmio batteria</b>.' },
    { id: '2026-12-02-cinque-giochi-strategia', d: '2026-12-02', t: 'Cinque giochi nuovi di strategia',
      x: 'Tra i giochi di strategia arrivano cinque giochi nuovi, tutti con i giocatori automatici e la partita guidata: <b>Il Porto</b> (scarica le navi e consegna gli ordini dei mercanti), <b>Alveare</b> (circonda i fiori con le tue api), <b>Carovane</b> (spingi i cammelli e scommetti su chi arriva all’oasi), <b>Villaggio</b> (manda i tuoi abitanti a raccogliere e costruire: se un posto è occupato, è occupato) e <b>Rotte di vento</b> (regata a vela in cui il vento cambia per tutti).',
      g: [['porto', 'Il Porto'], ['alveare', 'Alveare'], ['carovane', 'Carovane'], ['villaggio', 'Villaggio'], ['rotte', 'Rotte di vento']] },
    { id: '2026-12-02-castelli-di-sabbia', d: '2026-12-02', t: 'Gioco nuovo: Castelli di sabbia',
      x: 'Tra i giochi di strategia arriva <b>Castelli di sabbia</b>, da 2 a 6 giocatori. A ogni round dividi in segreto <b>10 secchielli di sabbia</b> tra 5 spiagge, tutti nello stesso momento: chi ne ha di più su una spiaggia ci costruisce il castello e prende le conchiglie. La sabbia di chi perde resta lì per il round dopo, ma l’onda 🌊 ne porta via una spiaggia a ogni round. Si impara in un minuto e una partita dura un quarto d’ora.',
      g: [['castelli', 'Castelli di sabbia']] },
    { id: '2026-12-01-walkie-talkie', d: '2026-12-01', t: 'Walkie-talkie dal vivo',
      x: 'In tutti i giochi, nella barra in alto c’è il tasto <b>📻</b>. Un tocco lo accende; poi <b>tienilo premuto e parla</b>: chi al tavolo l’ha acceso ti sente dal vivo e vede «📻 Ale sta parlando». La voce va direttamente da telefono a telefono, cifrata, e il microfono è acceso solo mentre tieni premuto. Su alcune reti (certe reti mobili, Wi-Fi aziendali) il collegamento non riesce: l’app lo dice e restano i vocali della chat. Un tocco breve apre il pannello per vedere chi è collegato o spegnerlo.' },
    { id: '2026-12-01-replay-partita', d: '2026-12-01', t: 'Rivedi la partita',
      x: 'In tutti i giochi, a fine partita c’è <b>🎬 Rivedi la partita</b>: il tavolo torna all’inizio e si rivede mossa per mossa, da solo o avanti e indietro con i tasti e il cursore. Lo vedi dal tuo posto, come quando giocavi: le carte coperte degli altri restano coperte. «Esci» riporta al tavolo vero.' },
    { id: '2026-12-01-tornei-amici', d: '2026-12-01', t: 'Tornei tra amici: la serata a punti',
      x: 'Con l’account puoi creare un <b>torneo</b>: scegli da 2 a 6 giochi, anche diversi, e gli amici che partecipano. Per ogni gioco «Apri il tavolo» apre un tavolo legato al torneo; a fine partita i punti vanno in classifica da soli (1º 10, 2º 6, 3º 4, 4º 3, 5º 2, poi 1). Lo trovi nelle impostazioni → «Tornei tra amici».' },
    { id: '2026-12-01-profilo-traguardi', d: '2026-12-01', t: 'Profilo e traguardi',
      x: 'Con l’account hai un <b>profilo</b>: partite, vittorie, record di vittorie di fila, giochi preferiti e <b>15 traguardi</b> da sbloccare, dalla «Prima vittoria» al «Re della tavolata». Valgono anche le partite già giocate, e quando ne sblocchi uno nuovo a fine partita compare un avviso. Toccando il nome di un amico vedi il suo profilo. Lo trovi nelle impostazioni → «Profilo e traguardi».' },
    { id: '2026-12-01-neve-natale', d: '2026-12-01', t: 'Buone feste: arriva la neve',
      x: 'Fino all’Epifania nella home e nelle pagine dei giochi cade la neve ❄️. Al tavolo, durante le partite, si ferma per non distrarre. Se non ti piace la spegni dalle impostazioni (il tuo nome in alto a destra → «Neve di Natale»).' },
    { id: '2026-11-26-chat-vocali', d: '2026-11-26', t: 'Chat: arrivano i vocali',
      x: 'In tutti i giochi, nella chat del tavolo c’è il tasto 🎤: <b>tienilo premuto e parla</b>, rilascia per inviare (trascina il dito via per annullare). Con un tocco breve registri senza tenere premuto e poi scegli «Invia» o «Annulla». Al massimo 30 secondi; li ascolta chi è al tavolo in quel momento.' },
    { id: '2026-11-25-emoji-tastiera', d: '2026-11-25', t: 'Emoji in scena: molte più emoji e titoli',
      x: 'La tastiera del regista passa da circa 400 a <b>oltre 1200 emoji</b>, in 17 gruppi: arrivano mestieri, vestiti, casa, oggetti, scuola e tecnologia, viaggi, bandiere, numeri e orari. I titoli da raccontare sono più di 460 (prima 127), con tre categorie nuove: <b>serie e cartoni</b>, <b>mestieri</b> e <b>canzoni</b>. E ci sono tanti modi di dire, personaggi, film, cibi e luoghi in più.',
      g: [['emoji', 'Emoji in scena']] },
    { id: '2026-11-25-tressette-eliminazione', d: '2026-11-25', t: 'Tressette a perdere: ad eliminazione',
      x: 'Nuova opzione nella sala d’attesa: con la fine partita <b>ad eliminazione</b> chi arriva ai punti stabiliti esce, e gli altri continuano a giocare finché ne resta uno solo, che vince. Quando restate in due si gioca con dieci carte a testa e il tallone.',
      g: [['tressette', 'Tressette']] },
    { id: '2026-11-23-tressette-bastoni', d: '2026-11-23', t: 'Tressette a perdere: asso di bastoni da 11',
      x: 'Nuova opzione nella sala d’attesa: chi apre il tavolo sceglie se l’asso di bastoni vale 1 o 11 punti. Con l’asso da 11 ogni mano vale 21 punti, il cappotto ne regala 21 e si gioca fino a 31, 41, 51 o 61.',
      g: [['tressette', 'Tressette']] },
    { id: '2026-11-23-skyjo-ordine', d: '2026-11-23', t: 'Skyjo: ordine casuale e avversari in fila',
      x: 'A ogni partita, anche nella rivincita, l’ordine dei giocatori si mescola. Gli avversari si vedono nell’ordine in cui giocano: per primo chi viene dopo di te. Quando siete in tanti la fila scorre da sola fino a chi sta giocando.',
      g: [['skyjo', 'Skyjo']] },
    { id: '2026-11-23-quattro-giochi', d: '2026-11-23', t: 'Quattro giochi nuovi',
      x: 'Tra le feste a squadre arrivano <b>Vocabolario bugiardo</b> (inventa definizioni credibili di parole vere e rarissime) ed <b>Emoji in scena</b> (racconta film e modi di dire solo con le emoji). Tra i giochi veloci <b>Dadi e rischio</b> (tiri ancora o ti fermi?) e <b>Asta lampo</b> (offerte segrete, senza bisogno di parlarsi).',
      g: [['vocabolario', 'Vocabolario bugiardo'], ['emoji', 'Emoji in scena'], ['rischio', 'Dadi e rischio'], ['asta', 'Asta lampo']] },
    { id: '2026-11-23-wizard-coperte', d: '2026-11-23', t: 'Wizard: previsioni coperte tutti insieme',
      x: 'Con le previsioni coperte ora tutti scelgono quante prese faranno nello stesso momento, senza aspettare il proprio turno. La mano comincia appena hanno scelto tutti.',
      g: [['presagio', 'Wizard']] },
    { id: '2026-11-23-nomicose-5punti', d: '2026-11-23', t: 'Nomi, cose, città: parole da 5 punti',
      x: 'Una parola contestata non vale più per forza 0: si può votare anche «vale 5 punti». E per ogni parola si vede chi l’ha contestata e come hanno votato gli altri.',
      g: [['nomicose', 'Nomi, cose, città']] }
  ];
  var esc = function (s) { return Kit.esc(s); };
  var MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  function day(d) { var p = d.split('-'); return +p[2] + ' ' + MESI[+p[1] - 1] + ' ' + p[0]; }
  function seen() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  // quante novità non ancora viste (tutte, se non se n'è mai vista nessuna)
  function unread() { var s = seen(), n = 0; for (var i = 0; i < ITEMS.length; i++) { if (ITEMS[i].id === s) break; n++; } return n; }
  function markSeen() { try { if (ITEMS.length) localStorage.setItem(KEY, ITEMS[0].id); } catch (e) {} paint(); }

  function buttonHTML() {
    var n = unread();
    return '<button type="button" class="news-btn" data-news="open" aria-label="' + (n ? 'Novità: ' + n + (n === 1 ? ' da leggere' : ' da leggere') : 'Novità') + '" title="Novità">' +
      '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.5l1.6 4.4a2 2 0 0 0 1.2 1.2l4.4 1.6-4.4 1.6a2 2 0 0 0-1.2 1.2L10 17.9l-1.6-4.4a2 2 0 0 0-1.2-1.2L2.8 10.7l4.4-1.6a2 2 0 0 0 1.2-1.2z"/><path d="M18 14.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/><path d="M18.5 3v3M17 4.5h3"/></svg>' +
      (n ? '<i class="news-dot" aria-hidden="true"></i>' : '') + '</button>';
  }
  var slot = null;
  function paint() { if (slot) slot.innerHTML = buttonHTML(); }
  function mount(el) { slot = el; paint(); }

  function close() { var b = document.querySelector('.kit-back[data-news-sheet]'); if (b) b.remove(); }
  function open() {
    var fresh = unread();
    close();
    var back = document.createElement('div'); back.className = 'kit-back'; back.setAttribute('data-news-sheet', '');
    back.addEventListener('click', function (e) { if (e.target === back || e.target.closest('[data-news="close"]')) close(); });
    var list = ITEMS.map(function (it, i) {
      return '<article class="news-it' + (i < fresh ? ' new' : '') + '">' +
        '<div class="news-meta"><time datetime="' + it.d + '">' + day(it.d) + '</time>' + (i < fresh ? '<span class="news-new">Nuovo</span>' : '') + '</div>' +
        '<h3>' + esc(it.t) + '</h3><p>' + it.x + '</p>' +
        (it.g && it.g.length ? '<div class="news-go">' + it.g.map(function (g) { return '<a href="' + g[0] + '/"><img src="' + g[0] + '/manifesto-s.webp" alt="" width="22" height="28" loading="lazy">' + esc(g[1]) + '</a>'; }).join('') + '</div>' : '') +
        '</article>';
    }).join('');
    back.innerHTML = '<div class="kit-sheet" role="dialog" aria-modal="true" aria-labelledby="news-title"><div class="kit-head"><span class="kit-icbtn ghost"></span>' +
      '<h2 id="news-title">Novità</h2><button type="button" class="kit-icbtn" data-news="close" aria-label="Chiudi">' + Kit.icon('x') + '</button></div>' +
      '<div class="kit-body"><div class="news-list">' + list + '</div></div></div>';
    document.body.appendChild(back);
    markSeen();
  }
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-news="open"]')) open(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.querySelector('.kit-back[data-news-sheet]')) close(); });
  window.addEventListener('storage', function (e) { if (e.key === KEY) paint(); });   // letto in un'altra scheda

  function style(t) { Kit.css(); if (document.getElementById('news-css')) return; var s = document.createElement('style'); s.id = 'news-css'; s.textContent = t; (document.head || document.documentElement).appendChild(s); }
  style(
    '.news-btn{appearance:none;position:relative;display:grid;place-items:center;width:44px;height:44px;flex:none;border-radius:15px;border:0;background:rgba(255,250,240,.12);color:inherit;cursor:pointer}' +
    '.news-btn:hover{background:rgba(255,255,255,.12)}.news-btn:focus-visible{outline:2px solid var(--k-accent-ink,#e8ab4c);outline-offset:2px}' +
    '[data-k-theme="light"] .news-btn{background:rgba(48,32,16,.07)}[data-k-theme="light"] .news-btn:hover{background:rgba(48,32,16,.11)}' +
    '.news-dot{position:absolute;top:6px;right:6px;width:10px;height:10px;border-radius:50%;background:var(--k-danger,#ff6a5c);box-shadow:0 0 0 2px var(--top,#120d09)}' +
    '.news-list{display:grid;gap:12px}' +
    '.news-it{display:grid;gap:6px;padding:17px;border-radius:22px;background:var(--k-surface)}' +
    '.news-it.new{background:color-mix(in srgb,var(--k-accent) 14%,var(--k-surface))}' +
    '.news-meta{display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--k-muted)}' +
    '.news-new{font:700 11px/1 var(--k-font);letter-spacing:.05em;text-transform:uppercase;padding:4px 7px;border-radius:999px;background:var(--k-accent);color:var(--k-on-accent)}' +
    '.news-it h3{margin:0;font:800 19px/1.18 var(--k-font);letter-spacing:-.015em;color:var(--k-text)}.news-it p{font-size:14.5px;line-height:1.5;color:var(--k-text);opacity:.88}' +
    '.news-go{display:flex;flex-wrap:wrap;gap:6px;margin-top:2px}' +
    '.news-go a{display:inline-flex;align-items:center;gap:7px;padding:4px 10px 4px 4px;border-radius:999px;background:var(--k-surface-2);color:var(--k-text);text-decoration:none;font:600 13px/1 var(--k-font)}' +
    '.news-go a:hover{background:var(--k-surface-3)}.news-go img{border-radius:5px;object-fit:cover}');
  return { ITEMS: ITEMS, mount: mount, open: open, close: close, unread: unread };
})();
