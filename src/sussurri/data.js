/* ===== Sussurri: oggetti segreti e domande =====
   Ogni oggetto: Nome:colore|materiale|dove|azione|insieme|parte|chi|quando. Le domande sono divise negli stessi otto gruppi. */
var SUData = (function () {
  var T = `
Ombrello:nero|stoffa|ingresso|riparare|pioggia|manico|passante|autunno
Candela:bianco|cera|tavola|illuminare|fiammifero|stoppino|sacrestano|notte
Chitarra:marrone|legno|palco|suonare|plettro|corde|musicista|concerto
Orologio:argento|metallo|polso|misurare|cinturino|lancette|ritardatario|sempre
Specchio:argento|vetro|bagno|riflettere|pettine|cornice|vanitoso|mattina
Scarpa:marrone|cuoio|piede|camminare|calzino|suola|calzolaio|giorno
Forchetta:argento|acciaio|cucina|infilzare|coltello|denti|commensale|pranzo
Cuscino:bianco|piume|letto|dormire|lenzuolo|federa|dormiglione|notte
Bicicletta:rosso|metallo|strada|pedalare|casco|ruote|ciclista|primavera
Libro:bianco|carta|scaffale|leggere|occhiali|pagine|lettore|sera
Forbici:argento|acciaio|cassetto|tagliare|stoffa|lame|sarto|lavoro
Lampada:giallo|metallo|comodino|illuminare|interruttore|paralume|elettricista|sera
Chiave:oro|metallo|tasca|aprire|serratura|dentini|custode|rientro
Pentola:argento|acciaio|cucina|bollire|coperchio|manici|cuoco|pranzo
Scopa:giallo|saggina|ripostiglio|spazzare|paletta|manico|bidello|pulizie
Valigia:nero|plastica|aeroporto|viaggiare|vestiti|rotelle|turista|vacanza
Occhiali:nero|vetro|naso|vedere|custodia|stanghette|miope|lettura
Telefono:nero|vetro|tasca|chiamare|caricatore|schermo|adolescente|sempre
Martello:grigio|ferro|officina|battere|chiodo|manico|falegname|lavoro
Tamburo:rosso|pelle|orchestra|percuotere|bacchette|membrana|batterista|parata
Aquilone:rosso|carta|cielo|volare|vento|filo|bambino|primavera
Barca:bianco|legno|mare|navigare|remo|chiglia|pescatore|estate
Campana:bronzo|bronzo|chiesa|suonare|corda|batacchio|parroco|domenica
Cappello:nero|feltro|testa|coprire|cappotto|tesa|signore|inverno
Tazza:bianco|ceramica|cucina|bere|cucchiaino|manico|nonna|colazione
Letto:bianco|legno|camera|dormire|materasso|testata|ospite|notte
Pianoforte:nero|legno|teatro|suonare|sgabello|tasti|pianista|concerto
Coltello:argento|acciaio|cucina|tagliare|tagliere|lama|macellaio|cena
Finestra:bianco|vetro|parete|guardare|tenda|maniglia|vetraio|mattina
Tappeto:rosso|lana|pavimento|calpestare|battipanni|frange|mercante|sempre
Sveglia:rosso|plastica|comodino|disturbare|batteria|suoneria|studente|alba
Bottiglia:verde|vetro|cantina|versare|tappo|collo|oste|cena
Zaino:blu|tela|spalle|trasportare|quaderni|cerniera|scolaro|settembre
Matita:giallo|legno|astuccio|disegnare|gomma|punta|artista|scuola
Sedia:marrone|legno|cucina|sedersi|tavolo|schienale|invitato|cena
Divano:grigio|tessuto|salotto|riposare|cuscini|braccioli|pigrone|domenica
Secchio:blu|plastica|cortile|riempire|acqua|manico|contadino|pulizie
Scala:grigio|alluminio|garage|salire|parete|pioli|imbianchino|trasloco
Rubinetto:argento|ottone|bagno|sgocciolare|lavandino|manopola|idraulico|mattina
Spazzolino:azzurro|plastica|bagno|strofinare|dentifricio|setole|dentista|mattina
Pettine:nero|osso|bagno|sciogliere|capelli|denti|barbiere|mattina
Anello:oro|oro|dito|promettere|diamante|castone|sposa|matrimonio
Corona:oro|oro|castello|governare|scettro|gemme|regina|cerimonia
Spada:argento|acciaio|castello|combattere|scudo|elsa|cavaliere|battaglia
Violino:marrone|legno|orchestra|suonare|archetto|corde|musicista|concerto
Palla:bianco|cuoio|campo|calciare|porta|cuciture|calciatore|domenica
Racchetta:giallo|carbonio|campo|colpire|pallina|incordatura|tennista|estate
Pattini:bianco|metallo|pista|scivolare|ghiaccio|lame|ballerina|inverno
Slitta:rosso|legno|neve|scivolare|renne|pattini|bambino|natale
Sci:rosso|carbonio|montagna|scendere|scarponi|attacchi|maestro|inverno
Guanti:rosso|lana|mani|scaldare|sciarpa|dita|sciatore|inverno
Sciarpa:rosso|lana|collo|scaldare|cappotto|frange|nonno|inverno
Maglione:verde|lana|armadio|scaldare|ferri|maniche|nonna|inverno
Bottone:bianco|madreperla|camicia|chiudere|asola|buchi|sarta|vestirsi
Ago:argento|acciaio|cestino|cucire|filo|cruna|sarta|rammendo
Cravatta:blu|seta|collo|annodare|camicia|nodo|impiegato|matrimonio
Portafoglio:marrone|pelle|tasca|conservare|banconote|scomparti|cliente|spesa
Moneta:bronzo|metallo|salvadanaio|pagare|borsellino|bordo|collezionista|spesa
Salvadanaio:rosa|ceramica|mensola|risparmiare|monete|fessura|bambino|compleanno
Bilancia:bianco|vetro|bagno|pesare|farina|quadrante|fruttivendolo|dieta
Mattarello:marrone|legno|cucina|stendere|farina|impugnatura|nonna|domenica
Grattugia:argento|acciaio|cucina|sminuzzare|formaggio|fori|cuoca|pranzo
Caffettiera:argento|alluminio|fornello|bollire|tazzina|beccuccio|barista|colazione
Teiera:bianco|porcellana|vassoio|versare|bustina|beccuccio|zia|pomeriggio
Imbuto:arancione|plastica|cantina|travasare|damigiana|cono|vignaiolo|vendemmia
Cavatappi:argento|acciaio|cassetto|stappare|bottiglia|spirale|cameriere|brindisi
Bicchiere:trasparente|vetro|tavola|bere|tovagliolo|stelo|assetato|cena
Frigorifero:bianco|metallo|cucina|raffreddare|avanzi|ripiani|goloso|estate
Lavatrice:bianco|metallo|bagno|lavare|detersivo|oblò|massaia|bucato
Ventilatore:bianco|plastica|soffitto|rinfrescare|corrente|pale|accaldato|estate
Camino:grigio|pietra|salotto|scaldare|legna|cenere|nonno|inverno
Accendino:rosso|plastica|tasca|accendere|gas|fiamma|fumatore|campeggio
Torcia:nero|plastica|zaino|illuminare|batterie|pulsante|esploratore|buio
Tenda:verde|nylon|campeggio|accampare|picchetti|cerniera|campeggiatore|estate
Bussola:oro|ottone|nave|orientare|mappa|ago|marinaio|viaggio
Mappa:beige|carta|cassetto|orientare|bussola|legenda|esploratore|viaggio
Binocolo:nero|metallo|montagna|osservare|custodia|lenti|ornitologo|escursione
Telescopio:bianco|metallo|terrazza|osservare|stelle|lente|astronomo|notte
Ancora:grigio|ferro|fondale|fermare|catena|uncini|marinaio|sosta
Remo:marrone|legno|fiume|vogare|barca|pala|canottiere|gara
Canna:nero|bambù|lago|pescare|esca|mulinello|pescatore|alba
Rete:verde|corda|porto|catturare|pesci|maglie|pescatore|alba
Conchiglia:rosa|calcare|spiaggia|ascoltare|sabbia|spirale|bagnante|estate
Ombrellone:arancione|tela|spiaggia|ombreggiare|sdraio|asta|bagnino|agosto
Maschera:bianco|cartapesta|teatro|nascondere|costume|elastico|attore|carnevale
Marionetta:colorato|legno|teatro|recitare|burattinaio|fili|giostraio|festa
Trottola:rosso|legno|pavimento|girare|cordino|punta|bambino|ricreazione
Bambola:rosa|porcellana|soffitta|giocare|vestitino|trecce|bambina|compleanno
Altalena:verde|legno|parco|dondolare|spinta|catene|bambina|pomeriggio
Dado:bianco|avorio|tavolo|tirare|pedine|facce|giocatore|serata
Scacchiera:nero|legno|salotto|sfidare|pedoni|caselle|stratega|torneo
Palloncino:rosso|gomma|festa|gonfiare|elio|nodo|clown|compleanno
Regalo:rosso|carta|albero|scartare|biglietto|fiocco|festeggiato|natale
Lettera:bianco|carta|buca|spedire|francobollo|busta|postino|lontananza
Francobollo:rosso|carta|busta|incollare|lettera|dentelli|collezionista|spedizione
Penna:blu|plastica|scrivania|scrivere|foglio|cappuccio|poeta|esame
Giornale:grigio|carta|edicola|informare|caffè|titoli|pensionato|mattina
Computer:grigio|metallo|ufficio|digitare|mouse|tastiera|programmatore|lavoro
Televisione:nero|vetro|salotto|guardare|telecomando|schermo|spettatore|sera
Radio:marrone|legno|mensola|ascoltare|antenna|manopole|camionista|viaggio
Microfono:nero|metallo|palco|amplificare|altoparlante|griglia|cantante|concerto
Macchinario:grigio|ferro|fabbrica|produrre|corrente|ingranaggi|operaio|turno
Trattore:rosso|ferro|campagna|arare|aratro|ruote|contadino|semina
Rastrello:verde|ferro|giardino|raccogliere|foglie|denti|giardiniere|autunno
Annaffiatoio:verde|latta|balcone|innaffiare|acqua|beccuccio|giardiniere|sera
Vaso:arancione|terracotta|davanzale|contenere|fiori|bordo|fioraia|primavera
Gabbia:argento|ferro|circo|rinchiudere|mangime|sbarre|domatore|sempre
Sella:marrone|cuoio|scuderia|cavalcare|cavallo|staffe|fantino|gara
Siringa:trasparente|plastica|ospedale|iniettare|vaccino|stantuffo|infermiera|malattia
Termometro:argento|vetro|farmacia|misurare|ascella|tacche|dottore|febbre
Cerotto:rosa|cotone|farmacia|medicare|ferita|garza|infermiere|caduta
Stampella:grigio|alluminio|ospedale|sostenere|gesso|impugnatura|infortunato|frattura
Bara:marrone|legno|cimitero|seppellire|fiori|coperchio|becchino|funerale
Catena:grigio|ferro|prigione|legare|lucchetto|anelli|fantasma|mezzanotte
Mantello:nero|velluto|castello|avvolgere|canini|cappuccio|vampiro|notte
Clessidra:oro|vetro|scrivania|misurare|sabbia|strozzatura|alchimista|attesa
Pozzo:grigio|pietra|cortile|attingere|secchio|carrucola|contadina|siccità
Lanterna:giallo|ferro|stalla|illuminare|petrolio|gancio|guardiano|notte
Ventaglio:rosso|carta|borsetta|sventolare|kimono|stecche|dama|estate
Profumo:giallo|vetro|mobiletto|spruzzare|collo|boccetta|signora|appuntamento
Rossetto:scarlatto|cera|borsetta|colorare|labbra|tubetto|attrice|serata
Rasoio:argento|acciaio|bagno|radere|schiuma|lama|barbiere|mattina
Sapone:verde|glicerina|bagno|lavare|spugna|schiuma|bambino|doccia
Spugna:giallo|gommapiuma|doccia|strofinare|sapone|pori|lavapiatti|bagno
Amaca:bianco|corda|giardino|dondolare|alberi|nodi|pigrone|vacanza`;
  var CAT = [['colore', 'Il colore'], ['mat', 'Di che cosa è fatto'], ['dove', 'Dove si trova'], ['uso', 'A che serve'], ['con', 'Con che cosa sta'], ['parte', 'Una sua parte'], ['chi', 'Chi lo usa'], ['quando', 'Quando']];
  var Q = [
    ['Di che colore te lo ricordi?', 'Se lo dipingessi, che tinta useresti?', 'Con quale colore sta bene?', 'Che colore ha quando è nuovo?', 'Di che colore è quello della tua soffitta?', 'Che colore vedi se chiudi gli occhi?', 'Di che colore lo sceglieresti in negozio?'],
    ['Di che cosa è fatto?', 'Che cosa senti se lo tocchi?', 'Che materiale serve per costruirlo?', 'Se bruciasse, che cosa resterebbe?', 'Che cosa diventerebbe se lo riciclassi?', 'Di che materiale è la parte più grande?', 'Che cosa compra chi lo fabbrica?'],
    ['Dove l’hai visto l’ultima volta?', 'In quale stanza lo cercheresti?', 'Dove lo lasciano i vivi?', 'In che posto non può mancare?', 'Dove andresti per usarlo?', 'Se lo perdessi, dove guarderesti prima?', 'Dove si trova più spesso?', 'Che cosa c’è intorno?'],
    ['Che cosa ci fai?', 'Quale verbo gli assomiglia di più?', 'Che cosa ti aiuta a fare?', 'Che gesto fanno le mani?', 'Perché l’hanno inventato?', 'Che cosa non riesci a fare senza?', 'Che cosa succede quando lo usi?', 'Che cosa gli chiederesti di fare per te?'],
    ['Che cosa ci metti vicino?', 'Qual è il suo migliore amico?', 'Senza che cosa è inutile?', 'Che cosa compri insieme?', 'Se avesse un compagno, chi sarebbe?', 'Che cosa ci trovi sopra, dentro o accanto?', 'Che cosa tocca più spesso?', 'Con che cosa va in coppia?'],
    ['Quale pezzo si rompe per primo?', 'Dimmi una sua parte.', 'Che cosa noti se lo guardi da vicino?', 'Da dove lo prendi?', 'Che cosa ha che gli altri oggetti non hanno?', 'Se lo smonti, che cosa trovi?', 'Che particolare disegneresti?', 'Qual è il suo pezzo più importante?'],
    ['Chi lo usa di mestiere?', 'A chi lo regaleresti?', 'Chi ne ha uno di sicuro?', 'Chi piangerebbe se sparisse?', 'Chi lo teneva in questa villa?', 'Chi sa usarlo meglio di tutti?', 'Chi lo tocca ogni giorno?', 'Con quale personaggio lo vedresti?'],
    ['Quando ti serve?', 'In che momento lo tiri fuori?', 'Che occasione ti ricorda?', 'In quale stagione o ora lo vedi di più?', 'Quando ci pensi?', 'Quando lo usavi da vivo?', 'In che giorno speciale compare?']
  ];
  var O = T.trim().split('\n').map(function (r) { var x = r.split(':'); return { w: x[0], a: x[1].split('|') }; }), qs = [];
  Q.forEach(function (l, c) { l.forEach(function (t) { qs.push({ t: t, c: c }); }); });
  return { O: O, Q: qs, CAT: CAT };
})();
if (typeof module !== 'undefined') module.exports = SUData;
