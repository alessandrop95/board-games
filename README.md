# Board Games

Giochi da tavolo da giocare online con gli amici.

## Bang! (`polvere-e-piombo`)

Gioco di carte western a ruoli segreti, da 4 a 7 giocatori, ognuno dal proprio telefono.

**Gioca:** https://alessandrop95.github.io/board-games/polvere-e-piombo/

- Apri un tavolo, tocca **Invita amici** e manda il link: chi lo apre si siede al tavolo, senza registrarsi.
- I posti vuoti si riempiono con pistoleri automatici.
- Chi apre il tavolo (l'host) tiene la partita sul suo telefono. Se in partita mette l'app in secondo piano il comando passa subito a chi sta guardando; se sparisce del tutto subentra un altro giocatore: dopo una quindicina di secondi, oppure in circa 5 secondi se aveva l'app in secondo piano e il telefono l'ha sospesa (chi torna a guardare il tavolo non resta fermo ad aspettarlo). In entrambi i casi chi ha aperto il tavolo ne resta il **titolare** e riprende il comando da solo quando torna.
- **App in secondo piano**: al tavolo lo schermo resta acceso (si spegne dal Menu del tavolo), la connessione viene tenuta viva finché il telefono lascia girare la pagina e gli altri vedono «in pausa» (pallino giallo) invece di «offline». Quando arriva il tuo turno e non hai il gioco davanti ricevi la notifica «Tocca a te» (serve l'account con le notifiche attive). Chi apre un invito mentre l'host ha l'app sospesa si siede comunque. Al ritorno nell'app la connessione si rifà subito: se quella vecchia non risponde se ne apre una nuova in parallelo, senza aspettare, e le mosse fatte nel frattempo partono appena è pronta.
- **Aggiornamenti**: pagine e script arrivano sempre dalla rete (la copia salvata serve solo senza rete o con rete lentissima). Un'app rimasta aperta da prima di un aggiornamento lo scopre da `version.json` (scritto da `build.py`), mostra «Aggiorna» e si ricarica da sola al ritorno in primo piano, rientrando al tavolo.
- **Account**: niente email. Alla registrazione ricevi un **codice di recupero** per scegliere una nuova password se la dimentichi; dalla scheda dell'account si vedono i dispositivi collegati e si può uscire da tutti gli altri.
- Un tavolo finito si chiude da solo quando esce l'ultimo giocatore; uno fermo da più di una settimana risulta chiuso.

La sincronizzazione passa da broker MQTT pubblici e gratuiti (HiveMQ, EMQX), senza server proprio né account.
Nomi, testi e grafica delle carte sono originali. Le illustrazioni sono disegni e dipinti western di pubblico dominio
(soprattutto Frederic Remington, più stampe dell'Ottocento da Harper's Weekly e cartoline d'inizio Novecento), presi da
Wikimedia Commons e appena virati in seppia da `tools/process_pp.py`; originali e crediti in `polvere-e-piombo/img/src/`.

- Su ogni avviso dei giocatori si leggono il potere del personaggio, i punti vita, le carte in mano, l'arma, la distanza
  e le carte in gioco con il loro effetto.
- Animazioni: carte che volano tra mano, mazzo, scarti e tavolo; colpi di pistola, Mitraglia, Stampede, esplosioni del
  Candelotto, sfide, eliminazioni, estrazioni, distribuzione iniziale e fine partita.

## Wizard (`presagio`)

Gioco di carte a prese con previsione, da 3 a 6 giocatori.

**Gioca:** https://alessandrop95.github.io/board-games/presagio/

- 60 carte: quattro casate (Fiamme, Maree, Foreste, Sabbie) da 1 a 13, 4 Arcimaghi (vincono sempre) e 4 Giullari (perdono sempre).
- A ogni mano le carte aumentano di una. Prima si prevede quante prese si faranno, poi si gioca.
- Previsione esatta: 20 punti + 10 per presa. Sbagliata: −10 per ogni presa di differenza.
- Opzione del tavolo: la somma delle previsioni non può essere uguale al numero di prese.
- Opzione del tavolo: previsioni coperte, fatte da tutti nello stesso momento e scoperte solo a fine mano.
- Con tante carte in mano il ventaglio passa su due file, così ogni carta resta leggibile.
- Tavolo animato: le carte volano dalla mano al centro, la presa va al vincitore, la distribuzione parte dal mazzo.

Illustrazioni: incisioni antiche di pubblico dominio da Wikimedia Commons (Gustave Doré, l'incisione di Will Sommers,
il planisfero di Cellarius e la xilografia Flammarion), ricolorate in stile fantasy da `tools/process_assets.py`.
Originali e crediti in `presagio/img/src/` (scaricati dalla Action «assets»).

## Exploding Kittens (`gattomina`)

Gioco di carte esplosivo con i gatti, da 2 a 5 giocatori (regole equivalenti al gioco base dei gattini esplosivi, con nomi e grafica originali).

**Gioca:** https://alessandrop95.github.io/board-games/gattomina/

- 56 carte: 4 Gattomine, 6 Scatolette (disinnesco), Agguato, Pisolino, Fusa, Gomitolo, Sfera, Soffio! e cinque tipi di Micio da giocare in coppia.
- Ognuno riceve 7 carte e una Scatoletta; nel mazzo ci sono tante Gattomine quanti i giocatori meno uno.
- Dopo ogni carta giocata compare un annuncio con chi la gioca, su chi e che effetto avrà; ci sono 9 secondi (6–15 a scelta dell'host) per rispondere con un Soffio!, anche a catena. Se tutti toccano «Lascia passare» si prosegue subito.
- Combinazioni: coppia (rubi a caso), tris (chiedi una carta precisa), cinque diverse (prendi dagli scarti).
- Grafica: emoji 3D di [Noto Emoji](https://github.com/googlefonts/noto-emoji) di Google, licenza Apache 2.0 (copia in `gattomina/img/e/`), composte in carte cartoon.

## Scythe (`campi-acciaio`)

Strategia dieselpunk da 2 a 5 giocatori (regole equivalenti a un noto gioco di mech e campagne; nomi, testi, carte e grafica originali).

**Gioca:** https://alessandrop95.github.io/board-games/campi-acciaio/

- Cinque fazioni (Regno di Brina, Unione di Ferro, Orda della Steppa, Impero di Carbone, Repubblica dei Campi), ognuna con personaggio, animale, abilità e quattro mech diversi; cinque plance giocatore. Fazioni e plance vengono assegnate a caso.
- Ogni turno si sceglie una colonna della plancia: azione in alto (Muovi, Rinforza, Commercia, Produci) e poi in basso (Aggiorna, Schiera, Costruisci, Arruola). La partita finisce quando qualcuno conquista la sesta stella; vince chi ha più monete.
- Mappa di 54 esagoni dipinta dal codice (nessuna immagine esterna): fiumi, gallerie, laghi, incontri, la Fabbrica che fuma (sul computer). Le mosse si preparano sulla mappa in anteprima e partono solo alla conferma.
- Battaglie con scelta segreta di potere e carte, 28 incontri, 12 carte Fabbrica e 23 obiettivi scritti da zero. Ogni passo ha un «?» con la spiegazione; le regole complete sono nel gioco.
- Giocatori automatici che valutano ogni colonna della plancia su una copia della partita.

## Ticket to Ride Italy

Gioco di treni e tratte ferroviarie da 2 a 5 giocatori con le regole della mappa Italia (cartella `binari-italia/`: indirizzi, tavoli e statistiche restano quelli di prima). Mappa, carte e grafica sono originali.

**Gioca:** https://alessandrop95.github.io/board-games/binari-italia/

- Mappa dell’Italia con 43 città, 4 Paesi confinanti (Francia, Svizzera, Austria, Slovenia) con 10 valichi e 93 tratte, compresi i traghetti per Sicilia e Sardegna e i binari doppi. Coste, laghi e fiumi da [Natural Earth](https://www.naturalearthdata.com/) (pubblico dominio), dipinti dal codice in stile carta ferroviaria d’epoca.
- 5 biglietti all’inizio (se ne tengono almeno 3), 56 biglietti in tutto, 12 dei quali verso i Paesi confinanti; durante la partita se ne pescano 4.
- Quattro azioni per turno: pescare 2 carte vagone, conquistare una tratta, pescare biglietti o prendere una **carta Traghetto** (al massimo 2 in mano; ognuna paga fino a 2 spazi con l’onda, una locomotiva uno solo).
- Le tratte verso i Paesi confinanti sono vicoli ciechi: tratte diverse verso lo stesso Paese non sono collegate tra loro.
- A fine partita c’è il **bonus delle regioni**: ogni rete di tratte collegate vale punti secondo quante delle 19 regioni tocca, e Sicilia, Sardegna e Puglia complete valgono doppio. Non c’è il bonus per il percorso più lungo. Il pulsante con lo stemma colora le stazioni per regione; «Regioni e bonus» mostra le proprie reti.
- Presentazione delle regole alla prima partita, «?» su ogni fase, mete dei propri biglietti cerchiate sulla mappa, conteggio finale con biglietti e regioni.
- Giocatori automatici che pianificano i biglietti con il percorso più economico, prendono le carte Traghetto quando servono e cercano di unire le proprie reti. Dati della mappa generati con gli script in `tools/binari-italia/`.

## Catan

Gioco di coloni, risorse e commercio da 3 a 4 giocatori, con le regole del gioco base (fondazione, produzione, 7 e ladro, commercio con giocatori, banca e porti, carte sviluppo, Strada più lunga ed Esercito più grande). Grafica originale.

**Gioca:** https://alessandrop95.github.io/board-games/catan/

- Isola di 19 tessere diversa a ogni partita (6 e 8 mai vicini), 9 porti, numeri con i puntini della probabilità. I sei terreni sono dipinti dal codice: foreste di abeti, pascoli con le pecore, campi di grano, colline d’argilla con la fornace, montagne innevate con la miniera, deserto.
- Fondazione a serpentina, poi a ogni turno: lancio dei dadi, commercio e costruzione nell’ordine che si vuole (variante combinata). I posti validi si accendono sull’isola: si tocca e si conferma.
- Scambi tra giocatori dal proprio telefono: chi è di turno propone a tutti, gli altri accettano o rifiutano, lui sceglie con chi chiudere. Scambi con la banca e i porti (4:1, 3:1, 2:1).
- Col 7: scarto di metà delle carte per chi ne ha più di 7, poi ladro e furto. Carte sviluppo: Cavaliere, Punto vittoria, Costruzione di strade, Invenzione, Monopolio.
- Opzioni dell’host: punti per vincere (8, 10 o 12) e «ladro gentile» (non colpisce chi ha 2 punti o meno).
- Presentazione alla prima partita, «?» su ogni fase, schede delle tessere con la probabilità, conteggio finale dei punti.
- Giocatori automatici che scelgono gli incroci migliori, commerciano, usano le carte e spostano il ladro sul giocatore in testa.

## Machiavelli

Il gioco di carte italiano con due mazzi francesi (104 carte, senza jolly), da 2 a 5 giocatori.

**Gioca:** https://alessandrop95.github.io/board-games/machiavelli/

- 13 carte a testa (l’host può scegliere 15). Combinazioni: tris e poker (stesso valore, semi diversi) e scale dello stesso seme (asso basso A-2-3 o alto Q-K-A, mai K-A-2).
- Nel proprio turno o si gioca almeno una carta della mano riorganizzando a piacere tutto il tavolo (alla fine le combinazioni devono essere tutte valide e le carte del tavolo restano sul tavolo), oppure si pesca. Vince chi finisce le carte; a mazzo finito chi non può giocare passa e, se passano tutti, vince chi ha meno carte.
- Variante «apertura a 36»: la prima giocata solo con carte proprie, per almeno 36 punti.
- Sul telefono le carte si **trascinano** (o si selezionano a tocchi) dalla mano e dal tavolo: mentre si trascina, le combinazioni dove la carta sta bene si accendono di verde, le mosse sbagliate vengono rifiutate, le combinazioni incomplete restano rosse finché non vanno a posto. «Annulla» rimette tutto com’era; gli altri vedono la bozza in diretta.
- Carte disegnate da zero (semi, figure e dorso), giocatori automatici che attaccano carte, spezzano scale e prendono in prestito carte libere dal tavolo.

## Unlock!

Escape room cooperativa in carte, da 1 a 6 giocatori, ognuno dal proprio telefono: si gioca tutti insieme contro lo stesso timer.

**Gioca:** https://alessandrop95.github.io/board-games/unlock/

- Le regole sono quelle di Unlock!: carte numerate da scoprire quando il loro numero compare su una carta in tavola (anche nascosto nei disegni), carte **rosse + blu** da unire sommando i numeri, modificatori «+N», macchine (carte verdi) da far funzionare, lucchetti con codici di 4 cifre (carte gialle), carte da scartare, penalità di tempo, indizi e soluzioni per ogni carta, pausa e valutazione da 1 a 5 stelle.
- Le avventure sono **originali** (storie, enigmi e disegni creati da zero, non quelle delle scatole ufficiali), con difficoltà da 1 a 4:
  - «La soffitta del nonno» (1/4, tutorial, 10 minuti);
  - «Abisso» (2/4, 60 minuti, a bordo di un sottomarino in avaria);
  - «Espresso di Mezzanotte» (3/4, 60 minuti): un treno del 1928 lanciato verso un viadotto crollato. Indizi da incrociare tra più carte (registro, biglietto, porte), un’incisione da leggere allo specchio, comandi in tedesco da tradurre; **solo 2 indizi** in tutta l’avventura, che costano anche tempo;
  - «Il teatro dell’illusionista» (3/4, 60 minuti): Milano 1908, il Grande Zambrini chiuso nella cassa d’acqua della Sparizione. Carte segnate da riconoscere, luci di scena da ricostruire incrociando copione e campionario, un cifrario di Cesare, due numeri da trovare con «Cerca» (la botola e il palco); **solo 2 indizi**;
  - «La tomba di Neferka» (4/4, **estremo**, 60 minuti): sepolti in una tomba egizia. Numeri egizi da decifrare, il nome del re da scrivere in geroglifici, stelle da allineare, trappole; **un solo indizio**, errori e ricerche a vuoto che costano 2–4 minuti;
  - «Stazione Polare» (4/4, **estremo**, 60 minuti): Svalbard 1958, un aereo nella tormenta e la pista al buio. Una catena lunga tra quattro stanze: frequenza radio da calcolare, Morse da decifrare, una mappa con la bussola girata, un registro con un dato falso, due taniche da non confondere, l’avviamento a freddo di un diesel e il vento da leggere sulla manica; **un solo indizio**.
- **Numeri da calcolare** (livelli 3 e 4): alcune carte non hanno un numero da toccare, si deduce dagli indizi e si cerca con **Cerca**. Una ricerca a vuoto costa tempo.
- **Tempo scaduto = avventura persa**: allo zero (anche per colpa di una penalità) il gioco si ferma per tutti e l’host fa **ricominciare da capo**, con tutte le carte di nuovo coperte e il timer pieno.
- Carte illustrate e animate (bolle, luci d’emergenza, pesci, polvere), carte che si girano quando escono, unioni che si scontrano, lucchetti che si aprono, schermo rosso per le penalità, timer che batte negli ultimi secondi.
- Ognuno vede le stesse carte ma può guardarne una diversa: sotto ogni carta compare chi la sta guardando, e con «Segnala» la si fa lampeggiare sugli altri telefoni.
- Partita guidata: il tutorial da soli, con il passo consigliato sempre a portata di dito.

## Skyjo

Il gioco di carte delle griglie, da 2 a 8 giocatori, con le regole ufficiali. Grafica originale.

**Gioca:** https://alessandrop95.github.io/board-games/skyjo/

- 150 carte da −2 a 12, colorate per fasce (notte, nuvole, colline, sole, temporale). Ognuno ha 12 carte coperte in 3 righe × 4 colonne e all’inizio di ogni manche ne scopre 2 (tutti insieme); nella prima manche comincia chi ha la somma più alta, poi chi ha chiuso la manche prima.
- Nel turno: prendi la carta degli scarti e mettila al posto di una tua, oppure pesca dal mazzo e tienila o scartala scoprendo una carta coperta. Tre carte scoperte uguali in colonna spariscono.
- Chi scopre tutte le carte chiude: gli altri giocano un ultimo turno. Se chi ha chiuso non ha il punteggio più basso (da solo), i suoi punti positivi raddoppiano. La partita finisce a 100 punti (l’host può scegliere 50 o 150): vince il totale più basso.
- Tavolo animato: carte che volano dal mazzo e dagli scarti e si girano in 3D, colonne che brillano ed esplodono verso gli scarti, il cielo che cambia a ogni manche (alba, giorno, tramonto, notte), punti della manche con il timbro del raddoppio, podio e segnapunti a fine partita.
- Presentazione alla prima partita, «?» su ogni fase, regole complete con esempi, giocatori automatici che inseguono le colonne ed evitano di chiudere quando rischiano il raddoppio.

## Flip 7

Il gioco di carte dove si tenta la fortuna, da 2 a 8 giocatori (dà il meglio da 3 in su), con le regole ufficiali. Grafica originale: un luna park di notte.

**Gioca:** https://alessandrop95.github.io/board-games/flip7/

- 94 carte: un solo 0 e tante copie quanto il valore da 1 a 12 (i puntini sotto il numero ricordano quante sono), i modificatori +2 +4 +6 +8 +10 e ×2, e tre copie di ognuna delle azioni Congela, Flip Three e Seconda possibilità.
- A ogni manche il mazziere dà una carta scoperta a testa, poi a turno si sceglie PESCA o STOP. Un numero doppio fa sballare (zero punti), a meno di avere la Seconda possibilità. Sette numeri diversi: Flip 7, la manche finisce subito e valgono 15 punti in più. Le azioni si danno a chi si vuole tra chi è in gioco (Flip Three a catena, con le azioni pescate nel mezzo usate dopo).
- Punti: somma dei numeri, ×2 sui numeri, poi i modificatori, poi +15 per il Flip 7. Le carte giocate non tornano nel mazzo finché non finisce. Si gioca fino a 200 punti (l’host può scegliere 100 o 300); a pari merito in testa si gioca un’altra manche.
- Tavolo animato: ruota panoramica, lucine e fari sullo sfondo; carte che volano dal mazzo e si girano, le azioni che si fermano sotto il faretto e poi volano dal giocatore scelto, la fila che trema e il timbro «SBALLATO!», il ghiaccio di Congela, i fuochi d’artificio del Flip 7, i punti della manche che contano da zero, podio e segnapunti.
- Indicatore del rischio di sballare (dalle carte rimaste nel mazzo), presentazione alla prima partita, «?» su ogni momento, regole complete con esempi, giocatori automatici che contano le carte e scelgono con cura a chi dare le azioni.
- Flip 7 usa per ora tre brani già presenti nel sito.

## Citadels

Il gioco dei personaggi segreti, da 4 a 7 giocatori (se siete in meno, i posti mancanti li prendono i giocatori automatici), con le regole ufficiali dell’edizione 2016. Grafica originale: una città medievale di notte, carte e ritratti disegnati da zero.

**Gioca:** https://alessandrop95.github.io/board-games/citadels/

- 8 personaggi (Assassino, Ladro, Mago, Re, Vescovo, Mercante, Architetto, Condottiero) e 68 quartieri: 54 base in quattro colori (nobili, religiosi, commerciali, militari) e 14 quartieri unici viola con il loro effetto (Porta del Drago, Fabbrica, Quartiere Infestato, Tesoro Imperiale, Mastio, Laboratorio, Biblioteca, Sala delle Mappe, Cava, Scuola di Magia, Fucina, Statua, Covo dei Ladri, Pozzo dei Desideri).
- Ogni round: scelta segreta dei personaggi a giro (comincia chi ha la corona; scarti scoperti con 4 e 5 giocatori, uno coperto sempre, il Re mai scoperto, il settimo giocatore può prendere quello coperto), poi chiamata dall’1 all’8. Nel turno: 2 oro oppure 2 carte (se ne tiene una), un quartiere da costruire (tre per l’Architetto), il potere del personaggio e l’oro dei quartieri del suo colore.
- Fine partita al round in cui una città arriva a 7 quartieri. Punti: costo dei quartieri, +3 per i cinque colori, +4 a chi completa per primo e +2 agli altri, bonus degli unici; a pari merito vince il personaggio più alto.
- Istruzioni sempre chiare: la riga «Adesso» spiega cosa succede e cosa fare, con i passi del turno (① Risorse ② Costruisci ③ Potere) che si spuntano; la corte in alto mostra gli 8 personaggi con chi è di turno, chi ha già giocato, chi è stato scartato, ucciso o derubato; il registro delle ultime mosse; il «?» apre la regola giusta per ogni momento; la finestra di scelta del personaggio dice quanto oro renderebbe ciascuno con la propria città; avviso se si chiude il turno senza costruire.
- Tavolo animato: la grande rivelazione del personaggio chiamato («Si chiama il 6… è Bea!»), il pugnale dell’Assassino, il sacco del Ladro, le monete che volano dal tesoro, le carte dal mazzo, i quartieri che si costruiscono nella città, l’esplosione del Condottiero, la corona che passa, i fuochi della città completa, la classifica con i punti voce per voce.
- Presentazione alla prima partita, regole complete, giocatori automatici che scelgono il personaggio più utile, mirano Assassino e Ladro su chi è in testa e usano il Condottiero contro chi sta per completare la città.
- Citadels usa per ora tre brani già presenti nel sito.

## Nomi, cose, città

Il gioco di carta e penna a squadre (o ognuno per sé), da 2 a 12 giocatori, anche a distanza.

**Gioca:** https://alessandrop95.github.io/board-games/nomicose/

- Esce una lettera e ci sono 6 categorie (classiche o a sorpresa). Ogni squadra ha un foglio solo che i compagni riempiono insieme, in diretta; chi riempie tutto può dire «Stop!».
- Controllo finale: le risposte vuote o con la lettera sbagliata non valgono, quelle dubbie si contestano e si votano (vale, solo 5 punti o non vale; si vede chi ha contestato e come ha votato ognuno). 20 punti alla risposta unica, 10 all’originale, 5 al doppione.

## Disegna e indovina

A squadre, da 4 a 12 giocatori: uno disegna col dito, i compagni indovinano, gli avversari possono rubare la parola a tempo scaduto.

**Gioca:** https://alessandrop95.github.io/board-games/disegna/

- Oltre 3.200 parole, anche divise in 11 temi: facili (1 punto), difficili (2) o diaboliche (3), +1 se indovinate in fretta.
- Modalità: a squadre, tutti contro tutti, staffetta, indovina tu per me, telefono senza fili, l’impostore. 12 regole a sorpresa, lettere in aiuto, gran finale doppio; alla fine premi e galleria dei disegni da votare.
- Colori, spessori, gomma, annulla e cancella.
- Il disegno arriva agli altri in diretta (canale «live» di `net.js`, senza passare dall’host) ed è salvato anche nel tavolo per chi arriva dopo. I giocatori automatici indovinano ma non disegnano.

## Briscola

Con le carte italiane (disegnate da zero, in `src/carte/`), uno contro uno o due contro due.

**Gioca:** https://alessandrop95.github.io/board-games/briscola/

- Partita a una mano o a chi vince 2 o 3 mani. In coppia: segni al compagno (se l’host li permette) e carte del compagno scoperte a mazzo finito.

## Scopa

Con le carte italiane, uno contro uno o due contro due, anche a Scopone scientifico.

**Gioca:** https://alessandrop95.github.io/board-games/scopa/

- Presa obbligata della carta uguale, scelta tra più combinazioni toccando la tavola, scope, carte, denari, settebello e primiera. Partita a 11 o 21.

## Burraco

Due mazzi francesi con 4 jolly, uno contro uno o due contro due.

**Gioca:** https://alessandrop95.github.io/board-games/burraco/

- Scale e tris con al massimo una matta (jolly o pinella; la pinella al suo posto è una carta normale), burraco pulito e sporco, pozzetto preso al volo o scartando, chiusura con il burraco. Partita a 1005, 1505 o 2005.

## Sintonia

Da 3 a 12 giocatori, a squadre o ognuno per sé: esce un tema e vince chi scrive la stessa cosa dei compagni, senza mettersi d’accordo.

**Gioca:** https://alessandrop95.github.io/board-games/sintonia/

## Tiro alla fune

Due squadre, una griglia di 5×5 lettere: ogni parola trovata tira la corda in diretta. Al meglio di 1, 3 o 5 round.

**Gioca:** https://alessandrop95.github.io/board-games/fune/

- Le parole conosciute dal gioco valgono subito, le altre a fine round si possono contestare e votare.

## Conquista l’Italia

Quiz a squadre sulla mappa delle 20 regioni: chi risponde giusto per primo (o stima più vicino) conquista una regione confinante; finite le libere si strappano agli avversari.

**Gioca:** https://alessandrop95.github.io/board-games/conquista/

## Vocabolario bugiardo

Da 3 a 12 giocatori, ognuno per sé: esce una parola italiana vera e rarissima, ognuno inventa una definizione credibile e poi si vota quella che si crede vera.

**Gioca:** https://alessandrop95.github.io/board-games/vocabolario/

- 4, 6, 8 o 10 parole; 60, 90 o 120 secondi per inventare, 45 per votare.
- +2 a chi vota la definizione vera, +1 all’autore di una bugia per ogni voto che riceve, +3 a chi scrive proprio la definizione vera. Definizioni uguali si uniscono e la bugia vale per tutti gli autori.
- 133 parole rare (sostantivi, verbi e aggettivi) con la definizione vera; i giocatori automatici inventano definizioni dello stesso tipo della parola.

## Emoji in scena

Da 3 a 12 giocatori. A squadre: a turno il regista racconta un titolo usando solo emoji e i compagni indovinano scrivendo dal telefono. Altre modalità: tutti contro tutti, raffica (più titoli possibile nel tempo) e concorso (tutti raccontano lo stesso titolo e si vota).

**Gioca:** https://alessandrop95.github.io/board-games/emoji/

- Oltre 1.500 titoli in 11 categorie: facili (1 punto), difficili (2) o diabolici (3). +1 se indovinato nella prima metà del tempo.
- Il regista usa una tastiera di sole emoji (niente lettere né numeri scritti), segna le risposte con 🔥 o ❄️ e può cambiare titolo una volta.
- A tempo scaduto le altre squadre hanno 15 secondi per rubare il titolo. I giocatori automatici fanno anche da registi, con indizi già pronti.
- A scelta: una sola categoria, lettere in aiuto, gran finale doppio e 8 regole a sorpresa. Alla fine, premi e voto al racconto più bello.

## Dadi e rischio

Da 2 a 8 giocatori: tira cinque dadi e metti da parte valori sempre diversi; se un tiro non offre niente di nuovo, il piatto del turno è perso.

**Gioca:** https://alessandrop95.github.io/board-games/rischio/

- Una fila di 5 valori diversi vale +15 e restituisce tutti i dadi. Prima di tirare il telefono mostra il rischio esatto di sballare.
- Traguardo a 100, 200 o 300 punti: chi lo raggiunge apre l’ultimo giro, così tutti giocano lo stesso numero di turni.

## Asta lampo

Da 2 a 6 giocatori: gemme e maledizioni all’asta una alla volta, con offerte segrete e simultanee. Strategia pura, senza bisogno di parlarsi.

**Gioca:** https://alessandrop95.github.io/board-games/asta/

- Gemme: vince l’offerta più alta; con un pareggio in testa nessuno paga e il lotto cresce. Maledizioni: le prende chi offre meno, che incassa le offerte degli altri.
- Punti: valore delle gemme, +5 per la maggioranza in ogni colore, +4 per ogni collezione di 4 colori, maledizioni negative, 1 punto ogni 2 monete rimaste. 12 o 20 lotti.

## Castelli di sabbia

Da 2 a 6 giocatori: cinque spiagge e dieci secchielli di sabbia a round, divisi in segreto e tutti nello stesso momento. Strategia leggera, senza bisogno di parlarsi.

**Gioca:** https://alessandrop95.github.io/board-games/castelli/

- Ogni round le spiagge valgono da 1 a 5 conchiglie (rimescolate) e un’onda annuncia quale spiaggia porterà via.
- Su ogni spiaggia chi ha più sabbia, da solo, costruisce il castello e prende le conchiglie, usando tutta la sua sabbia lì; la sabbia di chi perde resta per il round dopo. Con un pareggio in testa nessuno costruisce. Poi l’onda spazza via la sua spiaggia.
- 4, 6 o 8 round; vince chi ha più conchiglie, a parità chi ha costruito più castelli.

## Il Porto

Da 2 a 4 giocatori, a turni: navi cariche di merci al molo e ordini dei mercanti da consegnare. Strategia leggera, senza bisogno di parlarsi.

**Gioca:** https://alessandrop95.github.io/board-games/porto/

- A ogni turno si scarica una nave (tutte le sue merci, magazzino da 10) oppure si va al mercato (2 merci uguali per 1 a scelta); poi si può consegnare un ordine.
- Ordini da 3 a 5 merci: 3, 5 o 7 punti, con bonus per i tipi diversi o per un tipo solo. Traguardo a 15, 20 o 30 punti: si finisce il giro.

## Alveare

Da 2 a 4 giocatori, a turni: api da posare sulle celle esagonali per conquistare i fiori. Strategia leggera, senza bisogno di parlarsi.

**Gioca:** https://alessandrop95.github.io/board-games/alveare/

- Un fiore si chiude quando tutte le celle intorno sono occupate: chi ha più api intorno prende il doppio del suo valore (a parità il valore a testa).
- Alveare da 37 celle in due, 61 in tre o quattro. Alla fine +1 punto ogni 2 api del favo più grande.

## Carovane

Da 2 a 6 giocatori, a turni: cinque cammelli di nessuno corrono verso l’oasi e si scommette su chi vince. Strategia leggera, senza bisogno di parlarsi.

**Gioca:** https://alessandrop95.github.io/board-games/carovane/

- A ogni turno si gioca una carta (il cammello avanza di 1, 2 o 3, la tempesta lo fa tornare indietro) oppure si prende la tessera di scommessa più alta di un cammello (5, 3, 2, 1).
- Scommessa sul primo: il suo valore; sul secondo +1; sugli altri −1. 1, 2 o 3 corse.

## Villaggio

Da 2 a 4 giocatori: piazzamento di abitanti nei posti del villaggio, se un posto è occupato è occupato. Strategia leggera, senza bisogno di parlarsi.

**Gioca:** https://alessandrop95.github.io/board-games/villaggio/

- Bosco, cava, campi, fiume e mercato danno risorse; il cantiere fa costruire un edificio della fila; il municipio dà 1 punto e il primo posto.
- Case da 2 a 9 punti, botteghe da 1 punto che regalano una risorsa a ogni round. 6, 8 o 10 round; alla fine +1 ogni 3 risorse.

## Rotte di vento

Da 2 a 6 giocatori, a round simultanei: regata a vela su una mappa a esagoni. Strategia leggera, senza bisogno di parlarsi.

**Gioca:** https://alessandrop95.github.io/board-games/rotte/

- Al traverso 3 passi, in poppa 2, di bolina 1, controvento fermi; il vento può girare dopo ogni round. Carte Raffica, Spinnaker e Virata.
- Si girano la boa 1 e la boa 2 e si torna alla linea: la regata finisce alla fine del round in cui qualcuno arriva.

## Tombola

Da 2 a 20 giocatori: la tombola delle feste con le cartelle sul telefono.

**Gioca:** https://alessandrop95.github.io/board-games/tombola/

- Tre modi di estrarre: il computer (quando chi ospita tocca il pulsante, o da solo ogni tot secondi), una persona che tiene il tabellone, oppure i numeri veri estratti sul tavolo e segnati da chi ospita.
- Premi da ambo a tombola, con monete finte e montepremi oppure solo con l’elenco di chi ha vinto. La smorfia accompagna ogni numero.

## Senza eco

Da 3 a 10 giocatori: indizi scritti di nascosto per far indovinare una parola.

**Gioca:** https://alessandrop95.github.io/board-games/eco/

- Gli indizi uguali, o della stessa famiglia, si annullano a vicenda prima che chi indovina li veda.
- Tutti insieme per il punteggio più alto, oppure in gara.

## Costellazioni

Da 2 a 12 giocatori: 25 parole e un indizio con un numero per collegarne più di una.

**Gioca:** https://alessandrop95.github.io/board-games/costellazioni/

- A squadre: l’Astronomo conosce la mappa e dà l’indizio, gli altri scelgono le stelle. Il buco nero fa perdere subito.
- Tutti insieme, anche in 2: un numero limitato di indizi per accendere tutte le stelle.

## Sussurri

Da 2 a 10 giocatori: domande segrete al fantasma della propria squadra per scoprire un oggetto.

**Gioca:** https://alessandrop95.github.io/board-games/sussurri/

- Il fantasma risponde con una parola, una lettera alla volta, e la vedono tutti: la squadra lo ferma appena ha capito.
- Due squadre (vince chi scopre prima 1, 2 o 3 oggetti) oppure una squadra sola con il fiato contato.

## Giradischi

Da 2 a 10 giocatori: canzoni italiane e internazionali da mettere in ordine di anno.

**Gioca:** https://alessandrop95.github.io/board-games/giradischi/

- DJ a turno: solo il DJ vede titolo e artista e apre la canzone su Spotify, YouTube o Apple Music dal suo telefono. Senza audio: titolo e artista si leggono.
- Il gioco contiene solo titolo, artista e anno: niente musica, testi o copertine. Con un gettone si sfida chi gioca o si cambia canzone.

## Musica e suoni

- Ogni gioco ha la sua musica di sottofondo e i suoi effetti (spari e cavalli nel western, cristalli e arpe in Presagio, miagolii ed esplosioni in Gattomina).
- Il pulsante con l'altoparlante accende o spegne separatamente musica ed effetti; la scelta resta salvata sul telefono.
- Skyjo usa per ora tre brani già presenti nel sito («Carefree», «Fluffing a Duck», «Enchanted Valley»).
- Musica di Kevin MacLeod (incompetech.com, CC BY 3.0) e «Maple Leaf Rag» suonata da Scott Joplin (1916, pubblico dominio); suoni registrati da Wikimedia Commons (pubblico dominio, CC0, CC BY-SA); gli altri effetti sono sintetizzati nel browser. Originali in `*/audio/src/`, conversione con `tools/process_audio.sh`.

## Installare i giochi sul telefono

- **Android:** nella home tocca *Scarica l’app* e installa `board-games.apk` (la prima volta Android chiede di consentire l’installazione da Chrome).
  È una vera app: icona, schermo intero e notifiche anche a telefono bloccato. Gli aggiornamenti si installano sopra la versione precedente.
  In alternativa, dal browser: *Installa dal browser*, oppure menu ⋮ → *Installa app* / *Aggiungi a schermata Home*.
- **iPhone e iPad (Safari):** Condividi → *Aggiungi alla schermata Home* → *Aggiungi*. Le notifiche su iPhone arrivano solo aprendo i giochi dall’icona sulla Home (iOS 16.4 o successivo).

## Tavoli aperti e chiusura

- Nella schermata iniziale di ogni gioco c'è la lista dal vivo dei **Tavoli aperti**.
- Chi apre un tavolo sceglie: **Aperto a tutti** (ci si siede con un tocco; in partita si può guardare), **Solo su invito** (compare nella lista ma serve il codice o il link) oppure, con l'account, **Solo amici** (lo vedono e ricevono la notifica solo i tuoi amici, che si siedono con un tocco). L'host può cambiarlo dalla sala d'attesa.
- **Invita amico** (tavolo privato): il tavolo non compare in nessuna lista, nessuno riceve avvisi e gli amici non vedono dove sei; col solo codice non si entra. L'host crea un **invito personale** (pulsante *Crea un invito personale*, *Invita amici* o *Copia link*): è un link che vale per una sola persona, che può poi rientrare quando vuole; per gli altri quel link non funziona più. Con l'account, l'invito a un amico dalla sala gli manda direttamente il suo link personale. Nello stato del tavolo c'è solo l'impronta della chiave, non la chiave.
- **Serie di partite**: in sala d'attesa l'host sceglie *Partite singole*, *Al meglio di 3* o *Al meglio di 5*. Con «Nuova partita con lo stesso tavolo» le vittorie si sommano; la classifica della serie è in sala d'attesa e nella schermata finale.
- **Partita guidata**: nella lista dei tavoli di ogni gioco, *🎓 Partita guidata* apre una partita di prova contro i bot (non compare nella lista, nessun limite di tempo). Una barra in alto spiega cosa fare in quel momento e *Fai la mossa consigliata* gioca la mossa che sceglierebbe un giocatore esperto. Si nasconde con ×.
- In **home**, *Continua la partita* mostra i tavoli dove sei seduto, in qualsiasi gioco.
- L'host può **chiudere il tavolo** (sala d'attesa o Menu): tutti tornano alla home e il tavolo sparisce dalla lista. I tavoli abbandonati spariscono da soli dopo poco più di un minuto.
- **Uscire (pulsante *Esci*):**
  - **host**: sceglie tra *Esci e lascia il comando a…* (passa da solo al primo giocatore collegato; in partita al suo posto gioca l'automatico) e *Chiudi il tavolo per tutti*. Se al tavolo restano solo giocatori automatici, il tavolo si può solo chiudere e la partita finisce;
  - **gli altri, a partita iniziata**: *Lascia la partita* (l'automatico prende il posto fino alla fine) oppure *Esci per ora* (il posto resta tuo e puoi rientrare). In sala d'attesa si esce e basta.

## Chat al tavolo

- **Reazioni rapide**: il pulsante 😊 accanto a *Chat* manda un'emoji che tutti vedono per qualche secondo.

- Pulsante **Chat** in alto, nella sala d'attesa e durante la partita, con il numero di messaggi nuovi e un'anteprima quando arriva un messaggio.
- Frasi rapide ("Ben giocata!", "Tocca a te!"…); chi entra dopo vede gli ultimi messaggi; i messaggi arrivano anche se l'host è assente.
- **Fissa sul tavolo**: gli ultimi messaggi restano sempre in vista sopra il tavolo (si sgancia con la ×). La scelta vale per il tuo telefono.

## Connessione e assenze

- Se la connessione cade o resta "appesa", il gioco se ne accorge e si ricollega da solo; quando riapri l'app dal background si ricollega subito.
- Se l'host sparisce, dopo circa 30 secondi il comando passa automaticamente a un altro giocatore.
- Timer di turno (opzione del tavolo, 60 secondi di base): chi resta fermo oltre il tempo gioca in automatico finché non tocca *Riprendo io*.

## Modificare i giochi

I sorgenti sono in `src/` (parte di rete condivisa in `src/shared/`). Dopo una modifica: `python3 build.py` rigenera tutte le pagine, oppure `python3 build.py campi-acciaio` solo quella di un gioco.

**Modifiche dal telefono (o da github.com).** Modifica i file in `src/` e conferma con *Commit changes* sul ramo `main`.
L'azione *Ricostruisci i giochi* controlla che il codice non abbia errori di scrittura, rigenera con `build.py` solo le pagine
dei giochi i cui sorgenti sono cambiati (tutte, se cambia `src/shared/` o `build.py`) e le pubblica: dopo 1–2 minuti il gioco aggiornato è online. Se qualcosa va storto, la scheda *Actions* mostra l'errore in rosso
e il gioco online resta com'era. Conviene modificare `src/`: se cambi a mano una pagina `*/index.html`, l'azione se ne accorge e **non** la sovrascrive
(compare un avviso giallo in *Actions*), ma quella pagina smette di ricevere gli aggiornamenti finché la stessa modifica non viene riportata in `src/`.

## Grafica: manifesti, mondi e scena

Ogni gioco ha il suo **manifesto**: i colori, il carattere del titolo e il fondale del tavolo vengono da lì, e sono gli stessi nella home, nella pagina del gioco, in sala d’attesa e al tavolo. Tutti i disegni sono originali.

- `src/shared/mondi.js`: per ogni gioco i cinque colori e il carattere del titolo. `build.py` li scrive nella pagina come variabili `--w-*`.
- `src/arte/`: i manifesti e i fondali, disegnati dal codice. `python src/arte/arte.py skyjo` ridisegna quelli di un gioco (serve Playwright); le immagini `.webp` pronte stanno nella cartella del gioco.
- `src/shared/mondo.css`: pulsanti, pagina del gioco, sala d’attesa e finestre. `src/shared/scena.css`: com’è fatto un tavolo (barra, giocatori con la luce del turno, ultima mossa, scena, sponda con le istruzioni e la mano).
- `src/shared/scena.js`: il movimento di tutti i tavoli. Guarda cosa è cambiato e lo fa vedere (il turno che passa, l’ultima mossa, i punti, le carte che scorrono), senza toccare le regole. `src/shared/look.js`: gli ingressi delle schermate.
- `src/<gioco>/scena.css` (se c’è): i ritocchi di quel gioco, dopo tutto il resto.
- Con il telefono **in orizzontale** (`max-height: 500px`) il tavolo va a due colonne: partita a sinistra, istruzioni e mie mosse a destra. La regola generale è in `scena.css`, le eccezioni nel file del gioco.
- `src/arte/icona.py` disegna l'**icona dell'app** (`icon.svg`) e ne ricava le immagini per iPhone e Android. Chi ha già l'app installata su iPhone vede quella nuova solo se la toglie e la rimette.
- `src/shared/vecchi.js`: il ripiego per gli iPhone fermi a **iOS 15**, che non conoscono `cqw`/`cqh` e `color-mix`. Sta nella testa della pagina e lavora solo su quei telefoni.

Regole per restare leggeri sui telefoni: si muovono solo `transform` e `opacity`, con misure in pixel (con le percentuali Chrome non usa la scheda grafica); niente sfocature e niente `:has()` nella parte alta del tavolo (a ogni mossa il telefono ricontrolla tutta la pagina); gli effetti continui sui telefoni durano tre giri e, se cambiano ombre o tratteggi, vanno a scatti (ci pensa `build.py`). Con il risparmio batteria (`html.eco`) resta tutto fermo.

## Presenza e notifiche

- Accanto a ogni giocatore c'è un pallino: verde se è collegato, grigio con la scritta «offline» se ha chiuso l'app o perso la rete.
  Se tocca a un giocatore offline da più di 45 secondi, gioca l'automatico al suo posto (anche con «Nessun limite»); quando torna riprende lui.
- **Notifiche** (anche ad app chiusa, senza app esterne): *Nuovo tavolo* quando qualcuno apre un tavolo **aperto a tutti** nei giochi scelti,
  e *Inviti degli amici*. Si attivano dal pulsante 👤 → *Notifiche*, dove si scelgono anche i giochi. Ogni telefono va attivato una volta.
  Con l’app aperta l’avviso compare in alto nella pagina, con «Siediti». I tavoli «solo su invito» non vengono annunciati.

## Account e amici

- Per giocare serve un account: **nome utente e password**, nient’altro (niente email). Si crea dal pulsante 👤 *Accedi o registrati* nella home o in un gioco.
- **Amici:** 👤 → *Amici* → scrivi il nome utente. L’altro riceve la richiesta (anche come notifica) e la accetta.
- **Invitare:** nella sala d’attesa del tavolo tocca *Invita un amico* → *Invita*: all’amico arriva una notifica che lo porta direttamente al tavolo.
- Dal pannello 👤 si cambia la password, si esce o si cancella l’account (con amici e notifiche).
- Le password sono salvate cifrate (bcrypt); dopo troppi tentativi sbagliati l’accesso a quel nome si blocca per qualche minuto.
- **Amici online**: nella lista amici (pulsante 👤) un pallino verde indica chi è collegato, con dove si trova («sta giocando a Wizard», «è al tavolo di Bang!, in attesa»); *Raggiungi* ti porta al suo tavolo.
- **Statistiche** (👤 → *Statistiche e classifica tra amici*): partite giocate e vinte per gioco, ultime partite e classifica tra te e i tuoi amici, per tutti i giochi o per uno. Contano le partite finite da quando hai l'account (non quelle di prova).

## Prove automatiche

In `tests/` ci sono le prove di tutto il progetto (regole, notifiche, database e partite vere nel browser con più telefoni simulati): vedi `tests/README.md`.
Le fa girare da solo il workflow **Prove** dopo ogni ricostruzione dei giochi e quando cambiano server, home o pagine: se qualcosa si rompe il pallino in *Actions* diventa rosso e arriva una email da GitHub. Le prove girano divise in parti, tutte insieme: un giro completo dura meno di 10 minuti.

## Configurare il server

Account, amici e notifiche usano un progetto **Supabase** gratuito. Va creato una volta sola; il resto lo fa GitHub da solo
(workflow *Server (Supabase)*: database, funzione `notify` che manda le notifiche Web Push, chiavi delle notifiche, `server.json` per il sito).
Finché il server non è configurato i giochi funzionano come prima, senza account.

1. Vai su [supabase.com](https://supabase.com), registrati (piano *Free*) e crea un **New project**: nome `board-games`,
   regione *Central EU (Frankfurt)*. Come **Database Password** tocca *Generate a password* e **copiala** subito.
2. **Project ref**: è il codice nell’indirizzo della dashboard, `supabase.com/dashboard/project/`**`abcdefghijklmnop`**
   (si trova anche in *Project Settings → General → Project ID*).
3. **Access token**: in alto a destra, avatar → *Account preferences* → *Access Tokens* → *Generate new token* (nome `github`), e copialo.
4. Su GitHub: repository → *Settings* → *Secrets and variables* → *Actions* → *New repository secret*, tre volte:
   | Nome | Valore |
   |---|---|
   | `SUPABASE_ACCESS_TOKEN` | il token del punto 3 |
   | `SUPABASE_PROJECT_REF` | il project ref del punto 2 |
   | `SUPABASE_DB_PASSWORD` | la password del punto 1 |
5. *Actions* → **Server (Supabase)** → *Run workflow*. Dopo 2–3 minuti il workflow è verde, nel repository compare `server.json`
   e poco dopo nel sito appare *Accedi o registrati*.

Il workflow riparte da solo quando cambia `supabase/`, e ogni giorno fa una piccola richiesta al server perché il progetto gratuito
non venga messo in pausa per inattività. Le chiavi delle notifiche vengono create la prima volta e restano solo su Supabase.

## App Android

L’app è una *Trusted Web Activity*: apre il sito nel motore di Chrome a schermo intero, quindi ogni aggiornamento dei giochi arriva subito anche nell’app.
Sorgenti in `android/` (icone generate con `python3 tools/android/icone.py`). La costruisce il workflow **App Android**, che la pubblica
nelle *Releases* del repository; il sito la offre da `app.json`.

1. Aggiungi il segreto del repository **`ANDROID_KEYSTORE_PASSWORD`**: una password lunga (almeno 12 caratteri) che non userai altrove.
   **Conservala** (per esempio nel gestore delle password): senza di lei non si possono più pubblicare aggiornamenti dell’app.
2. *Actions* → **App Android** → *Run workflow*. La prima volta crea la chiave di firma `android/firma.p12` (protetta dalla password) e la salva nel repository;
   dopo 3–5 minuti l’APK è nelle *Releases* e nella home compare *Scarica l’app*. Ogni modifica in `android/` pubblica una nuova versione.
3. *Facoltativo, ma consigliato:* per togliere la barra con l’indirizzo in cima all’app, crea il repository pubblico **`alessandrop95.github.io`**
   (*Add file → Create new file*) con due file:
   - `.nojekyll` (vuoto);
   - `.well-known/assetlinks.json` con il contenuto di `android/assetlinks.json` (creato dal workflow al punto 2).

   Poi riapri l’app (se serve, cancellane i dati una volta): Android verifica il collegamento e la barra sparisce.
