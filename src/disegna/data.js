/* ===== Disegna e indovina: le parole da disegnare =====
   Facili (1 punto): oggetti, animali, cibi, persone e luoghi che si disegnano in pochi tratti. Anche di più parole,
   se è il nome con cui tutti chiamano quella cosa (pupazzo di neve, ferro da stiro).
   Difficili (2 punti): SOLO parole singole, senza spazi né apostrofi, più rare o complesse (acquedotto, sonnambulo,
   clessidra): mestieri, azioni, scienza, storia, natura, sentimenti. Frasi e modi di dire non ci sono più: con le
   lettere da scrivere erano impossibili da indovinare.
   Le parole già uscite al tavolo non tornano finché non sono finite tutte (vedi engine.js e ui.js). */
var DGData = (function () {
  function L(s) { return s.split('|'); }
  var EASY = L(
    'casa|sole|luna|albero|gatto|cane|pesce|fiore|mela|banana|automobile|bicicletta|treno|aereo|nave|barca|palla|libro|occhiali|cappello|ombrello' +
    '|chiave|orologio|telefono|sedia|tavolo|letto|lampada|finestra|porta|scala|ponte|montagna|nuvola|pioggia|neve|stella|cuore|fungo|carota|uovo|' +
    'pizza|gelato|torta|candela|regalo|palloncino|aquilone|farfalla|ape|ragno|serpente|uccello|coniglio|tartaruga|elefante|giraffa|leone|mucca|ma' +
    'iale|cavallo|pecora|rana|lumaca|balena|squalo|polpo|granchio|pinguino|gufo|mano|piede|occhio|naso|bocca|orecchio|dente|scarpa|maglietta|pant' +
    'aloni|guanto|sciarpa|corona|spada|scudo|castello|razzo|robot|chitarra|tamburo|campana|forbici|matita|zaino|bottiglia|bicchiere|forchetta|cuc' +
    'chiaio|coltello|pentola|tazza|ciliegia|fragola|uva|pera|ananas|anguria|limone|pomodoro|cactus|palma|isola|vulcano|arcobaleno|fulmine|faro|te' +
    'nda|fuoco|ancora|bandiera|freccia|busta|televisione|computer|microfono|valigia|anello|dado|scopa|secchio|martello|lucchetto|semaforo|autobus' +
    '|camion|trattore|elicottero|sottomarino|mongolfiera|paracadute|pupazzo di neve|ombrellone|conchiglia|stella marina|occhiolino|sorriso|nido|r' +
    'agnatela|tromba|violino|pianoforte|biscotto|panino|hamburger|ciambella|lecca lecca|caramella|torre|piramide|igloo|tavola da surf|altalena|sc' +
    'ivolo|scheletro|teschio|cappello da cowboy|baffi|barba|parrucca|cravatta|calzino|stivale|ombra|vela|remo|bussola|mappa|tesoro|topo|criceto|s' +
    'coiattolo|riccio|volpe|lupo|orso|orso polare|panda|koala|canguro|scimmia|gorilla|tigre|leopardo|ghepardo|zebra|rinoceronte|ippopotamo|cammel' +
    'lo|dromedario|lama|alce|cervo|renna|cinghiale|castoro|talpa|pipistrello|procione|puzzola|tasso|lontra|foca|tricheco|delfino|orca|pesce rosso' +
    '|pesce palla|pesce spada|cavalluccio marino|medusa|riccio di mare|aragosta|gambero|calamaro|seppia|vongola|cozza|ostrica|coccodrillo|alligat' +
    'ore|lucertola|camaleonte|geco|iguana|cobra|rospo|girino|salamandra|chiocciola|verme|lombrico|scorpione|formica|vespa|calabrone|mosca|zanzara' +
    '|coccinella|bruco|libellula|grillo|cavalletta|cicala|scarafaggio|lucciola|pulce|gallina|gallo|pulcino|anatra|oca|cigno|tacchino|pavone|struz' +
    'zo|fenicottero|pellicano|gabbiano|piccione|passero|pettirosso|rondine|merlo|corvo|pappagallo|tucano|aquila|falco|civetta|picchio|colibrì|tor' +
    'o|vitello|agnello|capra|asino|pony|unicorno|drago|dinosauro|mammut|sirena|pane|focaccia|piadina|toast|tramezzino|hot dog|patatine|spaghetti|' +
    'lasagna|ravioli|tortellini|gnocchi|risotto|minestra|polpetta|salame|prosciutto|formaggio|mozzarella|uovo fritto|frittata|bistecca|sushi|taco' +
    '|burrito|kebab|insalata|patata|cipolla|aglio|peperone|peperoncino|melanzana|zucchina|zucca|cetriolo|broccolo|cavolfiore|lattuga|piselli|fagi' +
    'oli|mais|pannocchia|oliva|arancia|mandarino|pompelmo|melone|cocco|kiwi|pesca|albicocca|prugna|fico|mango|lampone|mirtillo|melograno|castagna' +
    '|noce|nocciola|arachide|mandorla|cono gelato|ghiacciolo|torta di compleanno|crostata|cornetto|brioche|cannolo|panettone|colomba|pasticcino|m' +
    'uffin|cupcake|pancake|waffle|cioccolata|zucchero filato|pop corn|marmellata|miele|burro|latte|caffè|tè|succo di frutta|limonata|frullato|bib' +
    'ita|lattina|acqua|vino|birra|spumante|cocktail|cannuccia|villa|grattacielo|capanna|tetto|camino|balcone|ascensore|cancello|recinto|cassetta ' +
    'della posta|campanello|serratura|cuscino|coperta|armadio|cassettiera|comodino|sveglia|lampadina|specchio|quadro|tappeto|divano|poltrona|sgab' +
    'ello|scrivania|libreria|mensola|telecomando|radio|cellulare|portatile|tablet|tastiera|mouse|stampante|cuffie|altoparlante|macchina fotografi' +
    'ca|frigorifero|forno|microonde|lavatrice|lavastoviglie|aspirapolvere|ferro da stiro|asciugacapelli|ventilatore|condizionatore|termosifone|la' +
    'vandino|rubinetto|vasca da bagno|doccia|water|carta igienica|spazzolino|dentifricio|pettine|spazzola|sapone|shampoo|asciugamano|rasoio|profu' +
    'mo|rossetto|smalto|padella|coperchio|mestolo|piatto|teiera|caffettiera|barattolo|scatola|cestino|paletta|mocio|spugna|bacinella|stendino|mol' +
    'letta|appendiabiti|gruccia|borsa|portafoglio|moneta|banconota|salvadanaio|carta di credito|francobollo|lettera|pacco|fiocco|nastro|festone|c' +
    'oriandoli|maschera|trombetta|camicia|maglione|felpa|giacca|cappotto|impermeabile|pantaloncini|jeans|gonna|vestito|pigiama|costume da bagno|c' +
    'alzini|calze|mutande|scarpe|scarpe da ginnastica|stivali|ciabatte|infradito|sandali|tacchi|berretto|cappellino|cuffia|guanti|cintura|papillo' +
    'n|bretelle|occhiali da sole|collana|braccialetto|orecchini|diadema|mantello|grembiule|tuta|quaderno|diario|penna|gomma|temperino|righello|sq' +
    'uadra|compasso|astuccio|pennarello|pastelli|pennello|tavolozza|colla|graffetta|puntina|cartella|lavagna|gesso|cartina geografica|mappamondo|' +
    'calcolatrice|microscopio|telescopio|lente d\'ingrandimento|provetta|calamita|chiodo|vite|cacciavite|pinza|chiave inglese|sega|trapano|metro|' +
    'livella|scala a pioli|carriola|pala|rastrello|zappa|annaffiatoio|tosaerba|tubo dell\'acqua|cesoie|taxi|pullman|furgone|camper|roulotte|ruspa' +
    '|gru|betoniera|ambulanza|camion dei pompieri|moto|motorino|monopattino|skateboard|pattini|locomotiva|tram|metropolitana|funivia|seggiovia|al' +
    'iante|deltaplano|dirigibile|astronave|disco volante|satellite|barca a vela|gommone|canoa|kayak|zattera|nave pirata|traghetto|yacht|motoscafo' +
    '|jet ski|slitta|carrozza|carro|ruota|volante|cartello stradale|strisce pedonali|benzinaio|parcheggio|galleria|binari|stazione|porto|aeroport' +
    'o|luna piena|mezzaluna|stella cadente|cometa|pianeta|terra|temporale|fiocco di neve|grandine|vento|tornado|nebbia|collina|grotta|cascata|fiu' +
    'me|lago|mare|onda|spiaggia|deserto|oasi|duna|bosco|foresta|giungla|prato|campo di grano|pino|abete|quercia|salice|cespuglio|siepe|foglia|ram' +
    'o|radice|tronco|ghianda|pigna|rosa|margherita|girasole|tulipano|papavero|giglio|orchidea|ninfea|quadrifoglio|erba|sasso|roccia|sabbia|castel' +
    'lo di sabbia|pozzanghera|ghiacciaio|iceberg|testa|faccia|lingua|labbra|capelli|sopracciglio|ciglia|collo|spalla|braccio|gomito|dito|pollice|' +
    'unghia|pancia|ombelico|schiena|gamba|ginocchio|tallone|cervello|impronta|impronta digitale|pallone da calcio|pallone da basket|pallina da te' +
    'nnis|racchetta|mazza da baseball|mazza da golf|porta da calcio|canestro|rete|fischietto|coppa|medaglia|trofeo|birillo|bocce|freccette|bersag' +
    'lio|arco|elmo|armatura|pistola ad acqua|fionda|yo yo|trottola|bambola|orsacchiotto|peluche|cavallo a dondolo|giostra|ruota panoramica|montag' +
    'ne russe|castello gonfiabile|carte da gioco|scacchi|dama|puzzle|cubo di rubik|videogioco|joystick|chitarra elettrica|basso|violoncello|contr' +
    'abbasso|arpa|organo|fisarmonica|flauto|clarinetto|sassofono|trombone|tuba|batteria|maracas|triangolo|xilofono|campanella|nota musicale|girad' +
    'ischi|disco|cassetta|mp3|tempio|chiesa|campanile|moschea|colosseo|torre di pisa|torre eiffel|statua della libertà|mulino a vento|fattoria|fi' +
    'enile|stalla|pozzo|fontana|panchina|lampione|cabina telefonica|edicola|negozio|supermercato|carrello|cassa|bancomat|banca|ospedale|farmacia|' +
    'scuola|biblioteca|museo|cinema|teatro|stadio|piscina|palestra|parco|parco giochi|zoo|acquario|circo|tendone|luna park|ristorante|pizzeria|ba' +
    'r|gelateria|panetteria|macelleria|pescheria|mercato|bancarella|hotel|campeggio|rifugio|baita|prigione|municipio|ufficio postale|caserma dei ' +
    'pompieri|commissariato|cimitero|piazza|strada|incrocio|rotonda|autostrada|marciapiede|fogna|tombino|bambino|neonato|nonno|nonna|mamma|papà|g' +
    'emelli|sposi|re|regina|principe|principessa|cavaliere|pirata|cowboy|indiano|ninja|samurai|vichingo|astronauta|alieno|fantasma|mostro|vampiro' +
    '|zombie|mummia|strega|mago|fata|folletto|gnomo|gigante|nano|elfo|babbo natale|befana|angelo|diavolo|supereroe|clown|mimo|giocoliere|equilibr' +
    'ista|sub|sciatore|surfista|pugile|ballerina|cuoco|pizzaiolo|medico|infermiere|dentista|poliziotto|vigile|pompiere|soldato|marinaio|pilota|au' +
    'tista|postino|contadino|pescatore|giardiniere|muratore|idraulico|elettricista|meccanico|falegname|pittore|scultore|fotografo|cantante|musici' +
    'sta|direttore d\'orchestra|maestra|scienziato|detective|ladro|spazzacamino|pastore|cacciatore|minatore|albero di natale|pallina di natale|st' +
    'ella cometa|presepe|calza della befana|uovo di pasqua|zucca di halloween|cappello da strega|fuochi d\'artificio|petardo|candelina|bouquet|co' +
    'nfetti|cuore spezzato|bacio|abbraccio|lacrima|sudore|punto interrogativo|punto esclamativo|hashtag|codice a barre|divieto di sosta|mappa del' +
    ' tesoro|forziere|diamante|cristallo|bacchetta magica|tappeto volante|sfera di cristallo|calderone|osso|cuccia|guinzaglio|ciotola|gabbia|voli' +
    'era|spaventapasseri|sdraio|salvagente|materassino|pinne|maschera da sub|boa|occhiali da sci|sci|snowboard|slittino|pattini da ghiaccio|bob|s' +
    'cala mobile|barbiere|pagliaccio|cappuccino|gondola|pinocchio|navigatore|bagaglio|passaporto|podio|popcorn|fumetto|caricabatterie|ridere|pian' +
    'gere|sbadigliare|cerotto|stampelle|sedia a rotelle|termometro|siringa|pillola|sciroppo|mascherina|stetoscopio|emoji|drone|scontrino|gatto ne' +
    'ro|ferro di cavallo|mangiafuoco|pallavolo|beach volley|basket|tennis|ping pong|golf|minigolf|bowling|biliardo|rugby|football americano|baseb' +
    'all|hockey su ghiaccio');
  var HARD = L(
    'compleanno|matrimonio|vacanza|sciare|nuotare|dormire|russare|starnuto|selfie|ingorgo|eclissi|terremoto|tombola|carnevale|rigore|tuffo|karate' +
    '|yoga|picnic|barbecue|labirinto|idea|sogno|orchestra|chirurgo|tribunale|elezioni|pagella|compiti|ricreazione|interrogazione|colazione|traslo' +
    'co|mutuo|bolletta|sciopero|coda|multa|casello|dogana|abbronzatura|scottatura|nevicata|valanga|pattinaggio|maratona|arbitro|tifoso|concerto|k' +
    'araoke|discoteca|wifi|influencer|fidanzati|gelosia|vergogna|paura|felicità|noia|correre|camminare|saltare|tuffarsi|pattinare|arrampicarsi|sc' +
    'alare|ballare|cantare|fischiare|urlare|starnutire|tossire|sognare|svegliarsi|stiracchiarsi|pettinarsi|truccarsi|radersi|vestirsi|cucinare|im' +
    'pastare|friggere|apparecchiare|sparecchiare|stirare|spolverare|annaffiare|potare|seminare|raccogliere|pescare|cacciare|guidare|parcheggiare|' +
    'frenare|sorpassare|pedalare|remare|navigare|volare|atterrare|decollare|cadere|inciampare|scivolare|rotolare|girare|spingere|tirare|sollevare' +
    '|lanciare|afferrare|calciare|palleggiare|segnare|parare|tifare|esultare|applaudire|salutare|abbracciare|baciare|litigare|bisbigliare|spiare|' +
    'nascondersi|cercare|trovare|perdere|rubare|scappare|inseguire|aspettare|pagare|comprare|vendere|regalare|festeggiare|brindare|telefonare|leg' +
    'gere|scrivere|disegnare|dipingere|colorare|ritagliare|incollare|costruire|aggiustare|rompere|smontare|contare|misurare|pesare|studiare|copia' +
    're|sbagliare|vincere|meditare|cucire|bussare|cavalcare|amore|amicizia|invidia|coraggio|rabbia|stanchezza|fame|sete|freddo|caldo|febbre|raffr' +
    'eddore|singhiozzo|solletico|prurito|livido|ingessatura|radiografia|alluvione|incendio|siccità|tramonto|alba|mezzanotte|mezzogiorno|buio|eco|' +
    'riflesso|silenzio|rumore|musica|odore|puzza|velocità|gravità|elettricità|magnetismo|calore|vapore|fumo|inquinamento|riciclo|password|interne' +
    't|notifica|meme|youtuber|podcast|autovelox|manifestazione|saldi|coupon|prestito|stipendio|pensione|ferie|ritardo|appuntamento|scadenza|sorpr' +
    'esa|scherzo|barzelletta|indovinello|segreto|pettegolezzo|bugia|promessa|scommessa|fortuna|sfortuna|desiderio|oroscopo|zodiaco|destino|magia|' +
    'incantesimo|maledizione|pozione|leggenda|favola|fiaba|biancaneve|cenerentola|aladino|ulisse|ercole|icaro|archeologo|architetto|avvocato|giud' +
    'ice|notaio|commercialista|impiegato|segretaria|cassiere|commesso|barista|cameriere|sommelier|chef|pasticciere|panettiere|macellaio|pescivend' +
    'olo|fruttivendolo|fioraio|tabaccaio|edicolante|parrucchiere|estetista|tatuatore|sarto|stilista|modella|giornalista|inviato|attore|regista|ca' +
    'meraman|truccatore|coreografo|dj|rapper|rockstar|violinista|pianista|batterista|chitarrista|scrittore|poeta|bibliotecario|insegnante|profess' +
    'ore|preside|bidello|pediatra|veterinario|farmacista|psicologo|fisioterapista|allenatore|guardalinee|portiere|calciatore|tennista|nuotatore|c' +
    'iclista|fantino|torero|alpinista|hostess|steward|comandante|controllore|ferroviere|tassista|camionista|rider|corriere|magazziniere|operaio|s' +
    'aldatore|imbianchino|piastrellista|apicoltore|viticoltore|allevatore|boscaiolo|bagnino|carabiniere|spia|hacker|programmatore|prete|sindaco|p' +
    'residente|prestigiatore|illusionista|trapezista|burattinaio|cantastorie|olimpiadi|staffetta|pallanuoto|badminton|scherma|judo|boxe|lotta|equ' +
    'itazione|polo|curling|slalom|windsurf|kitesurf|canottaggio|rafting|parapendio|paracadutismo|arrampicata|trekking|triathlon|motogp|rally|auto' +
    'scontro|karting|fuorigioco|autogol|oscar|autografo|fan|sipario|applausi|telenovela|telegiornale|pubblicità|spot|videoclip|abbazia|abisso|acq' +
    'uazzone|acquedotto|acrobata|addestratore|aerografo|aeronauta|affresco|aggrapparsi|alambicco|albatro|alchimista|alfabeto|allarme|allenamento|' +
    'allucinazione|altalenarsi|alveare|amaca|ambulante|ammaccatura|ammiraglio|ammutinamento|anaconda|anatomia|anestesia|anfiteatro|anfora|angosci' +
    'a|antenna|antifurto|antilope|appassire|apnea|apparizione|approdo|arazzo|archivio|arcipelago|argilla|armadillo|arrosto|artigiano|assedio|asse' +
    'mblea|asteroide|astrologo|astronomo|atlante|attaccapanni|attesa|auditorium|aureola|autostoppista|avvoltoio|avvistamento|bagarino|baldacchino' +
    '|balbettare|baleniera|ballottaggio|bancarotta|barcollare|barella|barricata|bassorilievo|battesimo|bavaglio|biberon|biforcazione|bigliettaio|' +
    'binocolo|bisonte|bivacco|boato|boomerang|botanico|botola|bottino|bradipo|branchie|brivido|bruciatura|bufera|buffet|bugiardo|bulldozer|buttaf' +
    'uori|caleidoscopio|calligrafia|calvizie|camerino|camuffarsi|candelabro|cannibale|canyon|capitombolo|capogiro|capovolgere|capriola|carambola|' +
    'carillon|carceriere|cartapesta|cartomante|cascatore|cassaforte|catacombe|catapulta|catena|cavatappi|censura|centauro|centrifuga|cerbottana|c' +
    'erimonia|chimico|chiromante|chirurgia|ciclope|cicogna|ciminiera|cinguettare|circuito|citofono|clessidra|clonazione|coccolare|cofano|collaudo' +
    '|collezionista|collisione|colonnato|comizio|complotto|condominio|condor|confessionale|confine|congelatore|congestione|contagio|contorsionist' +
    'a|contrabbandiere|controfigura|convalescenza|coprifuoco|corridoio|corteo|cortocircuito|cosmonauta|costellazione|cratere|crepaccio|crociato|c' +
    'ronometro|cruciverba|cupola|curiosità|custode|decollo|deforestazione|degustazione|delusione|deragliamento|desertificazione|detonatore|diagno' +
    'si|dieta|digestione|digiuno|diligenza|diluvio|dinamite|diploma|diplomatico|disordine|dissetarsi|distributore|divorzio|doping|doppiatore|dorm' +
    'itorio|duello|ecografia|edera|ellisse|emicrania|emigrante|enigma|equatore|equilibrio|equipaggio|eremita|ergastolo|eruzione|esca|escavatore|e' +
    'silio|esorcista|esplosione|esploratore|estintore|estrazione|eternità|evaporazione|evasione|evoluzione|falena|fanfara|faraone|fattorino|fenic' +
    'e|ferita|fermentazione|fiaccola|filigrana|fischiettare|fobia|fonografo|formicaio|formichiere|fossile|fotosintesi|frammento|frana|frantumare|' +
    'frenata|fucile|fucina|fuggitivo|funambolo|funerale|fusione|galassia|galateo|galeotto|gargoyle|gargarismo|generale|geologo|geometra|germoglio' +
    '|geroglifico|gettone|geyser|ghigliottina|ghirlanda|giostraio|giuramento|giuria|gladiatore|gocciolare|gorgo|graffio|graffito|grammofono|grana' +
    'io|granata|grattugia|gravidanza|grondaia|groviglio|guastafeste|guerriero|idrante|idromassaggio|idrovolante|idrovora|iena|illuminazione|imbav' +
    'agliare|imboscata|imbuto|immersione|immondizia|imperatore|impollinazione|imprenditore|inaugurazione|incubatrice|incubo|incudine|indagine|ind' +
    'igestione|infarto|infermeria|inferno|infortunio|ingranaggio|iniezione|innaffiatura|inondazione|insonnia|interprete|interruttore|intervista|i' +
    'nvenzione|inventore|investigatore|invisibile|ipnosi|ipnotizzatore|ippodromo|irrigazione|isolamento|istrice|lampadario|lampara|latitudine|lav' +
    'aggio|legionario|letargo|levitazione|liana|lievitare|linfa|liuto|locandina|lottatore|lussazione|macerie|macinino|maggiordomo|malinconia|mand' +
    'ria|manette|manicure|mareggiata|marionetta|marmotta|martire|masticare|matrioska|mausoleo|mazziere|megafono|mendicante|meridiana|metamorfosi|' +
    'meteorite|metronomo|migrazione|mimetizzarsi|minotauro|miraggio|missile|mitragliatrice|moltiplicazione|monaco|monsone|mosaico|motosega|muragl' +
    'ia|muschio|museruola|narice|narratore|nascita|naufragio|naufrago|necropoli|negoziante|nomade|nostalgia|obelisco|oblò|occultista|oculista|odi' +
    'ssea|officina|ologramma|onnivoro|opossum|oracolo|orafo|orbita|orfanotrofio|origami|ormeggio|ornitorinco|orologiaio|ortopedico|ossigeno|ostac' +
    'olo|ostaggio|ottovolante|pagoda|palafitta|palcoscenico|palombaro|pantano|paracarro|parafulmine|paralisi|parassita|parrocchia|passaparola|pas' +
    'serella|pattuglia|pedinare|pellegrino|pelliccia|pendolare|pendolo|penisola|pensatore|perforatrice|periscopio|pesista|petroliera|piattaforma|' +
    'piedistallo|pilone|pinnacolo|pioniere|piranha|piromane|pizzicare|planetario|plastilina|pneumatico|poligono|polmonite|polverone|porcospino|po' +
    'rcellana|portabagagli|portineria|precipizio|predatore|preistoria|prigioniero|prisma|processione|profezia|proiettile|proiettore|propaganda|pr' +
    'otesta|protesi|prua|pulpito|punizione|quarantena|questura|quintetto|rabdomante|radar|raffineria|rampicante|rapina|rapinatore|rastrellare|rec' +
    'inzione|recluta|regata|relitto|reliquia|restauratore|reticolato|retromarcia|riciclaggio|rimorchio|rimpatriata|rinascimento|ripetizione|risai' +
    'a|riscaldamento|risveglio|rivoluzione|rodeo|rosicchiare|rosone|rovine|sabotaggio|sacrificio|saccheggio|salsedine|saltimbanco|salvataggio|san' +
    'guisuga|sarcofago|satiro|saturno|sbarco|scacchista|scafandro|scalinata|scarabeo|scatolone|scavare|scheggia|sciamano|scialuppa|scintilla|scio' +
    'gliersi|scomparire|scomparsa|scorta|scottarsi|scultura|sentinella|sepoltura|serenata|serra|sestante|setaccio|sfilata|sfinge|sfratto|siesta|s' +
    'ilhouette|simmetria|sismografo|smarrimento|smorfia|solitudine|sommozzatore|sonnambulo|sosia|sorveglianza|spaccalegna|spadaccino|spartito|spa' +
    'zzatrice|speleologo|sperone|spettatore|spirale|spremiagrumi|squadriglia|staccionata|stalattite|stalagmite|starnazzare|statuetta|stendardo|st' +
    'raniero|stratega|stregone|strizzare|struccarsi|stuzzicadenti|subacqueo|sudoku|suggeritore|svenimento|taccuino|tamponamento|tartufo|tassiderm' +
    'ista|telecamera|telecronista|telegrafo|telepatia|temperamatite|tempesta|tentacolo|terrario|testimone|tifone|timone|tiranno|tosatura|totem|tr' +
    'aguardo|trampoli|trampolino|transatlantico|trapianto|trasfusione|trasformazione|traslocatore|travestimento|trebbiatrice|tribù|triceratopo|tr' +
    'incea|troglodita|trombettista|tsunami|tunnel|turbante|turbina|turista|ubriaco|uccelliera|ufologo|ululare|umidità|universo|uragano|urna|usign' +
    'olo|ustione|utopia|vaccino|valchiria|vandalo|vedetta|veggente|velodromo|vendemmia|ventaglio|ventriloquo|ventosa|verricello|vertebra|vertigin' +
    'e|vetrata|viandante|vibrazione|videogiocatore|vigilia|villeggiatura|vittoria|vivaio|vocabolario|voragine|vulcanologo|zampogna|zavorra|zanna|' +
    'zoologo|zoppicare');
  return { EASY: EASY, HARD: HARD };
})();
if (typeof module !== 'undefined') module.exports = DGData;
