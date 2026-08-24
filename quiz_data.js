const QUIZ_DATABASE = [
  {
    "category": "EIP • Quadro Normativo",
    "q": "Ai sensi della MiFID II, in quale caso la consulenza in materia di investimenti è definita \"indipendente\"?",
    "options": [
      "Quando valuta una congrua gamma di strumenti di emittenti terzi e non percepisce incentivi/retrocessioni da terzi",
      "Quando consiglia esclusivamente prodotti finanziari della banca di appartenenza",
      "Quando il consulente opera come dipendente bancario a stipendio fisso senza provvigioni",
      "Quando non richiede al cliente la compilazione del questionario di adeguatezza"
    ],
    "correct": 0,
    "exp": "La consulenza indipendente richiede l'analisi di un'ampia gamma di strumenti sul mercato e il divieto assoluto di percepire o trattenere inducement."
  },
  {
    "category": "EIP • Quadro Normativo",
    "q": "Qual è l'autorità di vigilanza europea sui mercati degli strumenti finanziari?",
    "options": [
      "L'EIOPA (Autorità assicurativa)",
      "L'ESMA (European Securities and Markets Authority)",
      "La BCE (Banca Centrale Europea)",
      "L'EBA (European Banking Authority)"
    ],
    "correct": 1,
    "exp": "L'ESMA è l'autorità dell'UE incaricata di salvaguardare la stabilità del sistema finanziario e la protezione degli investitori nei mercati mobiliari."
  },
  {
    "category": "EIP • Quadro Normativo",
    "q": "Quale informazione NON è strettamente necessaria per la valutazione di APPROPRIATEZZA?",
    "options": [
      "Il livello di istruzione e la professione del cliente",
      "La situazione finanziaria complessiva e la capacità di sostenere le perdite del cliente",
      "La tipologia e frequenza delle operazioni in strumenti finanziari già effettuate",
      "La conoscenza specifica delle caratteristiche e rischi dello strumento finanziario"
    ],
    "correct": 1,
    "exp": "L'appropriatezza valuta solo conoscenza ed esperienza. La capacità di sostenere perdite e gli obiettivi sono richiesti per l'ADEGUATEZZA."
  },
  {
    "category": "EIP • Quadro Normativo",
    "q": "In caso di valutazione di NON adeguatezza di una raccomandazione di investimento:",
    "options": [
      "L'operazione può essere eseguita solo se convalidata dal direttore generale",
      "L'intermediario deve astenersi dal prestare la raccomandazione o dal concludere l'operazione in regime di consulenza",
      "L'intermediario può eseguire comunque l'operazione se fa firmare una liberatoria generica",
      "L'intermediario deve segnalare il cliente alla Banca d'Italia"
    ],
    "correct": 1,
    "exp": "In regime di consulenza o gestione, se il prodotto non è adeguato l'intermediario ha il divieto assoluto di raccomandarlo (suitability rule)."
  },
  {
    "category": "EIP • Quadro Normativo",
    "q": "Secondo la MiFID II, i costi e gli oneri associati al servizio di investimento devono essere illustrati:",
    "options": [
      "Solo in percentuale e mai in valore monetario assoluto (€)",
      "Esclusivamente su richiesta scritta inviata tramite PEC dal cliente",
      "Solo ex-post al termine del quinquennio contrattuale",
      "Sia in forma ex-ante (preventiva) sia in forma ex-post (annuale consuntiva)"
    ],
    "correct": 3,
    "exp": "La trasparenza sui costi impone una stima ex-ante prima dell'operazione e un rendiconto ex-post periodico dettagliato in euro e %."
  },
  {
    "category": "EIP • Quadro Normativo",
    "q": "Chi è considerato \"Cliente Professionale di Diritto\" nei mercati finanziari?",
    "options": [
      "I dipendenti di aziende quotate in borsa",
      "Qualsiasi persona fisica con patrimonio superiore a 100.000 euro",
      "Tutti i laureati in economia e commercio",
      "Banche, imprese di investimento, assicurazioni, SGR e fondi pensione"
    ],
    "correct": 3,
    "exp": "I soggetti autorizzati e regolamentati dal TUF/MiFID (banche, SIM, SGR, assicurazioni) sono clienti professionali di diritto."
  },
  {
    "category": "EIP • Quadro Normativo",
    "q": "Cosa stabilisce l'obbligo di \"Product Governance\" introdotto dalla MiFID II?",
    "options": [
      "Il divieto assoluto di commercializzare fondi comuni esteri",
      "I produttori e distributori devono definire per ciascun prodotto un mercato di riferimento (Target Market) positivo e negativo",
      "L'obbligo per il cliente di acquistare solo pacchetti preconfezionati",
      "L'obbligo di vendere i prodotti finanziari a prezzo fisso imposto per legge"
    ],
    "correct": 1,
    "exp": "La Product Governance richiede di individuare a monte le categorie di clienti target a cui il prodotto è destinato (Target Market)."
  },
  {
    "category": "EIP • Quadro Normativo",
    "q": "Nell'ambito dell'antiriciclaggio, chi è il \"Titolare Effettivo\"?",
    "options": [
      "Il notaio che ha rogato l'atto costitutivo",
      "La persona fisica che, in ultima istanza, possiede o controlla l'entità cliente (detiene > 25% del capitale)",
      "Il legale rappresentante o l'amministratore delegato dell'istituto di credito",
      "Il cassiere che materialmente esegue il versamento"
    ],
    "correct": 1,
    "exp": "Il titolare effettivo è la persona fisica per conto della quale viene realizzata un'operazione o che controlla oltre il 25% della società."
  },
  {
    "category": "EIP • Quadro Normativo",
    "q": "La direttiva IDD (Insurance Distribution Directive) impone l'obbligo di consegnare per i prodotti IBIPs:",
    "options": [
      "Il KID (Key Information Document) e il DIP Aggiuntivo IBIP",
      "Il solo certificato di assicurazione obbligatoria RCA",
      "Il bilancio consolidato triennale dell'assicurazione",
      "La dichiarazione dei redditi della compagnia"
    ],
    "correct": 0,
    "exp": "Per i prodotti di investimento assicurativo (IBIPs) sono obbligatori il KID PRIIPs e il Documento Informativo Precontrattuale Aggiuntivo (DIP)."
  },
  {
    "category": "EIP • Quadro Normativo",
    "q": "Qual è la soglia di segnalazione di operazione sospetta (SOS) per l'antiriciclaggio alla UIF?",
    "options": [
      "Esclusivamente per importi in contanti superiori a 1 milione di euro",
      "Solo per operazioni effettuate da soggetti non residenti",
      "Per qualsiasi bonifico superiore a 5.000 euro",
      "Non esiste una soglia quantitativa fissa: la segnalazione scatta per motivi di anomalia e ragionevole sospetto soggettivo"
    ],
    "correct": 3,
    "exp": "La segnalazione SOS all'Unità di Informazione Finanziaria (UIF) si basa su indici di anomalia e valutazione soggettiva del profilo del cliente."
  },
  {
    "category": "EIP • Quadro Normativo",
    "q": "L'indicatore SRI (Summary Risk Indicator) nel KID varia su una scala da:",
    "options": [
      "Da 1 a 10",
      "Da 1 (minimo rischio) a 7 (massimo rischio)",
      "Da AAA a D",
      "Da 0% a 100%"
    ],
    "correct": 1,
    "exp": "L'SRI standard dei prodotti PRIIPs classifica il rischio complessivo (combinando rischio di credito e di mercato) da 1 a 7."
  },
  {
    "category": "EIP • Quadro Normativo",
    "q": "Cosa disciplina il TUF (Testo Unico della Finanza, D.Lgs. 58/1998)?",
    "options": [
      "I tassi di interesse sui conti correnti postali",
      "L'emissione delle banconote in euro da parte della Banca d'Italia",
      "La disciplina degli intermediari finanziari, dei mercati, della gestione collettiva e degli emittenti quotati in Italia",
      "Esclusivamente le aliquote IRPEF sui redditi da lavoro dipendente"
    ],
    "correct": 2,
    "exp": "Il TUF è il pilastro normativo italiano che regola i mercati mobiliari, le SIM, le SGR, l'appello al pubblico risparmio e la Consob."
  },
  {
    "category": "EIP • Quadro Normativo",
    "q": "La procedura di \"Whistleblowing\" introdotta nelle banche serve a:",
    "options": [
      "Gestire i reclami dei clienti sull'estratto conto",
      "Consentire ai dipendenti di segnalare violazioni normative interne garantendo la riservatezza e protezione da ritorsioni",
      "Eseguire il controllo automatico degli scontrini fiscali",
      "Pubblicizzare i tassi d'interesse sui mutui alla clientela retail"
    ],
    "correct": 1,
    "exp": "Il Whistleblowing tutela chi segnala all'interno dell'istituto comportamenti illeciti o violazioni di legge e regolamenti."
  },
  {
    "category": "EIP • Quadro Normativo",
    "q": "Qual è la funzione del \"Market Abuse Regulation\" (MAR)?",
    "options": [
      "Prevenire e sanzionare l'abuso di informazioni privilegiate (Insider Trading) e la manipolazione del mercato",
      "Regolamentare gli orari di apertura dei mercati all'ingrosso",
      "Fissare i prezzi massimi di vendita dei titoli azionari",
      "Imporre l'uso esclusivo di moneta elettronica"
    ],
    "correct": 0,
    "exp": "La normativa sugli abusi di mercato tutela l'integrità dei mercati reprimendo l'insider trading e le false informazioni."
  },
  {
    "category": "EIP • Quadro Normativo",
    "q": "Il regime MiFID di \"Execution Only\" (mera esecuzione) è consentito solo se:",
    "options": [
      "Il cliente è analfabeta e non ha mai investito in titoli",
      "L'operazione è richiesta su iniziativa del cliente e riguarda strumenti non complessi (es. azioni quotate o titoli di Stato)",
      "La banca ha fornito una specifica raccomandazione personalizzata",
      "Lo strumento finanziario è un derivato esotico altamente strutturato"
    ],
    "correct": 1,
    "exp": "L'Execution Only evita la valutazione di appropriatezza purché l'iniziativa sia del cliente e lo strumento sia \"non complesso\"."
  },
  {
    "category": "EIP • Quadro Normativo",
    "q": "I contratti quadro relativi alla prestazione dei servizi di investimento devono essere redatti:",
    "options": [
      "In qualsiasi forma, anche con semplice scambio di messaggi informali",
      "Solo con rogito notarile in presenza di due testimoni",
      "Esclusivamente in forma verbale con registrazione audio opzionale",
      "Per iscritto (o con firma digitale qualificata) a pena di nullità, con copia consegnata al cliente"
    ],
    "correct": 3,
    "exp": "L'art. 23 TUF impone la forma scritta ad substantiam per la validità dei contratti di investimento."
  },
  {
    "category": "EIP • Quadro Normativo",
    "q": "La separazione patrimoniale (art. 22 TUF) stabilisce che:",
    "options": [
      "Il patrimonio dei clienti confluisce nel fondo di riserva legale della SGR",
      "I patrimoni dei clienti sono distinti a tutti gli effetti dal patrimonio dell'intermediario e non sono aggredibili dai creditori di quest'ultimo",
      "I titoli dei clienti diventano di proprietà della banca depositaria in caso di default",
      "La banca può utilizzare liberamente il denaro dei clienti per ripianare le proprie perdite"
    ],
    "correct": 1,
    "exp": "La segregazione patrimoniale protegge i beni degli investitori dall'insolvenza della banca o dell'intermediario."
  },
  {
    "category": "EIP • Quadro Normativo",
    "q": "Chi è l'Arbitro per le Controversie Finanziarie (ACF)?",
    "options": [
      "L'organismo istituito presso la CONSOB per la risoluzione stragiudiziale rapida e gratuita delle controversie tra investitori e intermediari",
      "L'ufficio contabile della Banca d'Italia",
      "Il giudice penale del tribunale di Milano",
      "L'associazione di categoria dei consulenti autonomi"
    ],
    "correct": 0,
    "exp": "L'ACF offre una tutela rapida ed economica (fino a 500.000€) per violazioni di trasparenza e diligenza degli intermediari."
  },
  {
    "category": "EIP • Quadro Normativo",
    "q": "Nella profilatura del cliente, l'Orizzonte Temporale dell'investimento deve essere coerente con:",
    "options": [
      "Il giorno di chiusura del trimestre contabile",
      "L'età anagrafica del consulente finanziario",
      "La durata dell'anno fiscale in corso",
      "La scadenza e il periodo di detenzione raccomandato (RHP) degli strumenti finanziari selezionati"
    ],
    "correct": 3,
    "exp": "L'orizzonte temporale del cliente deve collimare con il Recommended Holding Period (RHP) indicato nel KID del prodotto."
  },
  {
    "category": "EIP • Quadro Normativo",
    "q": "Il Codice Deontologico EFPA richiede al professionista di mantenere la certificazione attraverso:",
    "options": [
      "La formazione continua accreditata (CPD) annuale e il rispetto degli standard etici",
      "La ripetizione dell'esame di Stato ogni 12 mesi",
      "Il versamento di una percentuale sui contratti stipulati",
      "La pubblicazione di articoli scientifici universitari"
    ],
    "correct": 0,
    "exp": "Il mantenimento della certificazione EFPA (EIP/EFA/EFP) presuppone il completamento delle ore di formazione continua (CPD)."
  },
  {
    "category": "EIP • Strumenti Finanziari",
    "q": "Cosa distingue un'azione ordinaria da un'azione privilegiata?",
    "options": [
      "L'azione privilegiata garantisce un tasso di interesse fisso annuale",
      "L'azione ordinaria conferisce pieno diritto di voto in tutte le assemblee; la privilegiata ha priorità nei dividendi ma voto limitato",
      "L'azione ordinaria ha scadenza fissa a 10 anni",
      "L'azione ordinaria non partecipa alle perdite societarie"
    ],
    "correct": 1,
    "exp": "Le azioni privilegiate offrono vantaggi patrimoniali (priorità nel riparto utili) a fronte di limitazioni nel diritto di voto."
  },
  {
    "category": "EIP • Strumenti Finanziari",
    "q": "Un'obbligazione Zero Coupon (ZCB):",
    "options": [
      "È convertibile obbligatoriamente in quote societarie",
      "Ha tasso di interesse pari a zero senza alcun guadagno per l'investitore",
      "Non distribuisce cedole periodiche: il rendimento è dato dallo scarto tra prezzo di emissione e valore di rimborso",
      "Distribuisce cedole semestrali indicizzate all'inflazione"
    ],
    "correct": 2,
    "exp": "Nei titoli Zero Coupon (come i BOT) l'interesse è interamente incorporato nello scarto di emissione (Prezzo < 100)."
  },
  {
    "category": "EIP • Strumenti Finanziari",
    "q": "Cos'è il Dividend Yield di un titolo azionario?",
    "options": [
      "La percentuale di utile societario accantonata a riserva",
      "La variazione del prezzo dell'azione nell'ultimo anno",
      "Il valore nominale dell'azione diviso per il patrimonio netto",
      "Il rapporto percentuale tra il dividendo annuo per azione e il prezzo corrente di mercato del titolo"
    ],
    "correct": 3,
    "exp": "Dividend Yield = (Dividendo per azione / Prezzo Azione) * 100: misura il rendimento cedolare immediato dell'investimento azionario."
  },
  {
    "category": "EIP • Strumenti Finanziari",
    "q": "Nelle obbligazioni indicizzate all'inflazione (es. BTP Italia o BTP€i):",
    "options": [
      "Il capitale è decurtato in caso di inflazione positiva",
      "Le cedole rimangono fisse e solo il capitale è rivalutato",
      "Il rendimento scende a zero se l'inflazione aumenta",
      "Sia il capitale rimborsato a scadenza sia le cedole vengono rivalutati in base alla variazione dell'indice dei prezzi"
    ],
    "correct": 3,
    "exp": "I BTP indicizzati all'inflazione proteggono il potere d'acquisto rivalutando cedole e capitale in funzione dell'indice FOI/IAPC."
  },
  {
    "category": "EIP • Strumenti Finanziari",
    "q": "Cosa sono le obbligazioni Convertible (Convertibili)?",
    "options": [
      "Prestiti bancari a tasso variabile garantiti dallo Stato",
      "Titoli di debito che si annullano automaticamente dopo 3 anni",
      "Obbligazioni che possono essere convertite solo in valuta estera",
      "Titoli che offrono al possessore la facoltà di trasformare il credito in azioni della società a condizioni prefissate"
    ],
    "correct": 3,
    "exp": "Le convertibili combinano la natura difensiva dell'obbligazione con l'opzione di partecipare ai rialzi del titolo azionario."
  },
  {
    "category": "EIP • Strumenti Finanziari",
    "q": "Un certificato a capitale condizionatamente protetto con \"Barriera Continua (Americana)\":",
    "options": [
      "Verifica il livello barriera esclusivamente nel giorno della scadenza finale (Barriera Europea)",
      "Garantisce sempre il 100% del capitale anche se il sottostante azzera il valore",
      "Paga il doppio del capitale a scadenza indipendentemente dal mercato",
      "Perde la protezione del capitale se il sottostante tocca o scende sotto la barriera in qualsiasi momento della vita del prodotto"
    ],
    "correct": 3,
    "exp": "La barriera americana (continua) è attiva durante tutta la durata; la barriera europea (discreta) rileva solo alla data di scadenza."
  },
  {
    "category": "EIP • Strumenti Finanziari",
    "q": "Qual è il rischio principale dei titoli obbligazionari \"High Yield\" (sub-investment grade)?",
    "options": [
      "Un elevato rischio di credito/insolvenza dell'emittente (rating da BB+ in giù), compensato da cedole più alte",
      "Un rischio di tasso nullo poiché hanno durata sempre inferiore a 1 mese",
      "L'assoluta impossibilità di venderli sul mercato secondario",
      "La presenza di una garanzia dello Stato emittente"
    ],
    "correct": 0,
    "exp": "I bond High Yield (speculativi) hanno rating inferiore a BBB- e comportano un concreto rischio di default."
  },
  {
    "category": "EIP • Strumenti Finanziari",
    "q": "Nel contratto FUTURE, cosa rappresenta il meccanismo del \"Marking to Market\"?",
    "options": [
      "La cancellazione automatica dell'ordine se il mercato scende",
      "Il ricalcolo giornaliero della posizione con addebito/accredito delle perdite o dei profitti sul conto di margine",
      "Il pagamento di una commissione fissa una tantum a scadenza",
      "La consegna fisica immediata del bene sottostante"
    ],
    "correct": 1,
    "exp": "Il Marking to Market della Clearing House liquida giornalmente le differenze di prezzo eliminando il rischio controparte."
  },
  {
    "category": "EIP • Strumenti Finanziari",
    "q": "Chi vende un'opzione CALL allo scoperto (senza possedere il sottostante):",
    "options": [
      "Assume un potenziale di perdita illimitato in caso di forte rialzo del prezzo del sottostante",
      "Gode di una perdita massima limitata al valore del premio incassato",
      "Non rischia alcuna perdita monetaria",
      "Ha diritto di pretendere l'acquisto del sottostante a prezzo maggiorato"
    ],
    "correct": 0,
    "exp": "Il venditore (short) di una Call incassa il premio ma è esposto a perdite potenzialmente infinite se il titolo sale."
  },
  {
    "category": "EIP • Strumenti Finanziari",
    "q": "In un contratto Interest Rate Swap (IRS) di tipo \"Plain Vanilla\":",
    "options": [
      "Si trasferisce il debito di un mutuo fondiario ad una terza banca",
      "Due controparti si scambiano periodicamente flussi di interesse calcolati su un nozionale (uno a tasso fisso e uno a tasso variabile)",
      "Una parte acquista quote societarie dell'altra controparte",
      "Le parti si scambiano fisicamente il capitale nozionale alla data di stipula"
    ],
    "correct": 1,
    "exp": "L'IRS scambia flussi di interesse (es. tasso fisso 3% contro Euribor 6 mesi) per gestire o coprire il rischio di tasso."
  },
  {
    "category": "EIP • Strumenti Finanziari",
    "q": "Cosa misura il Credit Default Swap (CDS)?",
    "options": [
      "La commissione di ingresso applicata sui fondi obbligazionari",
      "Il rendimento percentuale netto dei titoli azionari bancari",
      "Il costo per assicurarsi contro il rischio di default o fallimento di un emittente obbligazionario",
      "Il tasso di cambio tra dollaro ed euro nei mercati a termine"
    ],
    "correct": 2,
    "exp": "Lo spread CDS (espresso in punti base) esprime il premio di rischio per proteggersi dall'insolvenza di uno Stato o azienda."
  },
  {
    "category": "EIP • Strumenti Finanziari",
    "q": "Cosa sono gli ETC (Exchange Traded Commodities)?",
    "options": [
      "Titoli azionari di società agricole cooperative",
      "Strumenti finanziari emessi come titoli di debito senza scadenza che replicano la performance di materie prime o indici di materie prime",
      "Contratti di fornitura energetica all'ingrosso",
      "Fondi comuni aperti tradizionali armonizzati UCITS"
    ],
    "correct": 1,
    "exp": "Gli ETC consentono di investire su commodity fisiche (es. oro fisico) o derivate (petrolio, gas) negoziandole in borsa come azioni."
  },
  {
    "category": "EIP • Strumenti Finanziari",
    "q": "Qual è la differenza tra Fondi Comuni Aperti e Fondi Chiusi?",
    "options": [
      "I fondi chiusi non hanno commissioni di gestione",
      "Nei fondi aperti gli investitori possono sottoscrivere o riscattare quote in qualsiasi momento; nei fondi chiusi il capitale è fisso con finestre prefissate",
      "I fondi aperti investono solo in oro; i chiusi solo in titoli di Stato",
      "I fondi aperti non possono essere acquistati dai clienti retail"
    ],
    "correct": 1,
    "exp": "I fondi aperti hanno patrimonio variabile con rimborsi giornalieri (UCITS); i fondi chiusi investono spesso in asset illiquidi (Private Equity/Real Estate)."
  },
  {
    "category": "EIP • Strumenti Finanziari",
    "q": "Un'opzione finanziaria si definisce \"In The Money\" (ITM) quando:",
    "options": [
      "Il prezzo del sottostante coincide con lo strike price (At The Money)",
      "Il suo valore temporale coincide esattamente con il valore di mercato",
      "Se esercitata immediatamente, genera un valore intrinseco positivo per il possessore",
      "Il valore intrinseco è nullo o negativo"
    ],
    "correct": 2,
    "exp": "Un'opzione Call è ITM se il prezzo di mercato > Strike; una Put è ITM se il prezzo di mercato < Strike."
  },
  {
    "category": "EIP • Strumenti Finanziari",
    "q": "La strategia con opzioni denominata \"Straddle comprato\" (Long Straddle) consiste in:",
    "options": [
      "Comprare azioni di due società concorrenti",
      "Scommettere sulla totale stabilità dei prezzi",
      "Vendere titoli azionari e contemporaneamente comprare BOT",
      "Acquistare contemporaneamente una Call e una Put con stesso strike e stessa scadenza, scommettendo su un forte aumento di volatilità"
    ],
    "correct": 3,
    "exp": "Il Long Straddle genera profitti se il sottostante si muove violentemente in rialzo o in ribasso superando i premi pagati."
  },
  {
    "category": "EIP • Strumenti Finanziari",
    "q": "I titoli di debito \"Senior Non-Preferred\" emessi dalle banche:",
    "options": [
      "Sono garantiti integralmente dal Fondo di Tutela dei Depositi FITD",
      "Hanno un grado di subordinazione intermedio tra i bond subordinati Tier 2 e i bond Senior Preferred ordinari",
      "Sono riservati esclusivamente a investitori non residenti",
      "Non subiscono alcuna perdita in caso di risoluzione bancaria"
    ],
    "correct": 1,
    "exp": "I Senior Non-Preferred servono a rispettare i requisiti MREL per assorbire perdite in caso di Bail-in prima dei Senior ordinari."
  },
  {
    "category": "EIP • Strumenti Finanziari",
    "q": "Cosa indica il \"Total Expense Ratio\" (TER) di un fondo comune?",
    "options": [
      "L'imposta sostitutiva sulle plusvalenze addebitata dallo Stato",
      "Il rendimento percentuale netto del fondo",
      "La percentuale annua totale delle spese operative e di gestione gravanti sul patrimonio del fondo",
      "La commissione di ingresso massima applicabile al momento del versamento"
    ],
    "correct": 2,
    "exp": "Il TER sintetizza i costi ricorrenti annui (gestione, banca depositaria, revisione) sottratti giornalmente dal NAV."
  },
  {
    "category": "EIP • Strumenti Finanziari",
    "q": "Qual è la caratteristica di un titolo obbligazionario \"Floater\" (CCTeu)?",
    "options": [
      "Paga cedole fisse decrescenti nel tempo",
      "Paga cedole variabili indicizzate a un tasso interbancario a breve termine (es. Euribor 6M + spread)",
      "Ha una duration finanziaria pari a 30 anni",
      "Non rimborsa mai il capitale a scadenza"
    ],
    "correct": 1,
    "exp": "I floater (come i CCTeu) hanno cedola variabile; di conseguenza presentano una duration molto bassa e scarsa sensibilità ai tassi."
  },
  {
    "category": "EIP • Strumenti Finanziari",
    "q": "Cosa significa che un fondo UCITS è a gestione \"Armonizzata\"?",
    "options": [
      "È conforme alle direttive europee di tutela, diversificazione e liquidità e può essere commercializzato in tutta l'UE con passaporto europeo",
      "Investe esclusivamente in strumenti musicali o beni da collezione",
      "Non può subire alcuna oscillazione di prezzo negativa",
      "È esente da qualsiasi forma di tassazione sui rendimenti"
    ],
    "correct": 0,
    "exp": "I fondi UCITS (armonizzati) rispettano limiti rigidi di concentrazione e liquidità stabiliti dall'Unione Europea."
  },
  {
    "category": "EIP • Strumenti Finanziari",
    "q": "In caso di aumento di capitale a pagamento di una società quotata, il \"Diritto di Opzione\":",
    "options": [
      "È riservato esclusivamente ai nuovi investitori esterni",
      "Permette ai vecchi azionisti di sottoscrivere nuove azioni in proporzione a quelle possedute per evitare la diluizione della quota",
      "Obbliga la banca a riacquistare tutte le azioni a prezzo raddoppiato",
      "Consente agli amministratori di azzerare i debiti bancari"
    ],
    "correct": 1,
    "exp": "Il diritto d'opzione (art. 2441 c.c.) tutela il socio contro la diluizione della partecipazione patrimoniale e del diritto di voto."
  },
  {
    "category": "EIP • Portafoglio & Rischio",
    "q": "Cosa rappresenta la \"Frontiera Efficiente\" nel modello di Markowitz?",
    "options": [
      "L'elenco dei titoli azionari che hanno registrato le maggiori perdite storiche",
      "Il confine geografico dei mercati finanziari dell'eurozona",
      "L'insieme dei portafogli che massimizzano il rendimento atteso per un dato livello di rischio (o minimizzano il rischio per un dato rendimento)",
      "La linea dei rendimenti privi di rischio emessi dallo Stato"
    ],
    "correct": 2,
    "exp": "La frontiera efficiente individua le combinazioni ottimali di asset che offrono il miglior trade-off rischio/rendimento."
  },
  {
    "category": "EIP • Portafoglio & Rischio",
    "q": "Qual è la formula corretta del Capital Asset Pricing Model (CAPM) per il rendimento atteso E(Ri)?",
    "options": [
      "E(Ri) = Rf + Duration * Variazione Tassi",
      "E(Ri) = Rf * Beta + E(Rm)",
      "E(Ri) = [ E(Rm) - Rf ] / Volatilità",
      "E(Ri) = Rf + Beta * [ E(Rm) - Rf ]"
    ],
    "correct": 3,
    "exp": "Il CAPM lega il rendimento atteso al tasso privo di rischio (Rf) più il premio al rischio di mercato ponderato per il Beta del titolo."
  },
  {
    "category": "EIP • Portafoglio & Rischio",
    "q": "L'Indice di Treynor differisce dall'Indice di Sharpe perché misura l'extra-rendimento in rapporto a:",
    "options": [
      "Il numero di titoli presenti nel paniere",
      "La commissione di performance trattenuta dalla SGR",
      "La duration modificata del comparto obbligazionario",
      "Il rischio sistematico misurato dal coefficiente BETA (anziché la volatilità totale)"
    ],
    "correct": 3,
    "exp": "Treynor = (Rend - Rf) / Beta: valuta l'efficienza considerando solo il rischio sistematico non diversificabile."
  },
  {
    "category": "EIP • Portafoglio & Rischio",
    "q": "L'Indice di Sortino è particolarmente utile rispetto a Sharpe perché considera:",
    "options": [
      "I costi fiscali di successione",
      "Solo le giornate in cui la borsa guadagna oltre il 2%",
      "Esclusivamente la volatilità dei rendimenti negativi (Downside Risk / semideviazione standard)",
      "La sola liquidità sul conto corrente"
    ],
    "correct": 2,
    "exp": "Sortino penalizza solo le oscillazioni al ribasso (rischio reale per l'investitore), ignorando la volatilità positiva favorevole."
  },
  {
    "category": "EIP • Portafoglio & Rischio",
    "q": "La \"Convexity\" (Convessità) di un'obbligazione rappresenta:",
    "options": [
      "Il tempo necessario per ottenere il rimborso del capitale",
      "La variazione della Duration modificata al variare dei tassi (stima di secondo ordine della curvatura del prezzo)",
      "Il rischio di cambio su valute estere",
      "La percentuale di dividendo incassata annualmente"
    ],
    "correct": 1,
    "exp": "La convessità migliora la stima della duration: amplifica i guadagni quando i tassi scendono e attenua le perdite quando i tassi salgono."
  },
  {
    "category": "EIP • Portafoglio & Rischio",
    "q": "L'Information Ratio (IR) di un fondo attivo misura:",
    "options": [
      "Il numero di pagine informative presenti nel prospetto",
      "La velocità di connessione del terminale Bloomberg",
      "La percentuale di costi trattenuta dal distributore",
      "Il rapporto tra l'extra-rendimento rispetto al benchmark e il Tracking Error (rischio attivo assunto)"
    ],
    "correct": 3,
    "exp": "Information Ratio = (Rendimento Fondo - Rendimento Benchmark) / TEV: indica la consistenza della sovraperformance attiva del gestore."
  },
  {
    "category": "EIP • Portafoglio & Rischio",
    "q": "Cosa stabilisce l'ipotesi dei mercati efficienti in \"Forma Forte\" (Fama)?",
    "options": [
      "I prezzi delle azioni salgono sempre nel lungo periodo",
      "I grafici dell'analisi tecnica consentono guadagni certi",
      "I prezzi riflettono istantaneamente tutte le informazioni esistenti, sia pubbliche che private/riservate",
      "Nessun investitore può subire perdite in borsa"
    ],
    "correct": 2,
    "exp": "Nella forma forte, neanche l'insider trading può generare extra-rendimenti stabili poiché ogni informazione è già scontata nel prezzo."
  },
  {
    "category": "EIP • Portafoglio & Rischio",
    "q": "Cos'è il \"Maximum Drawdown\" di una strategia d'investimento?",
    "options": [
      "Il limite massimo di fido concedibile su un conto corrente",
      "Il costo complessivo di intermediazione",
      "La massima perdita percentuale registrata dal punto di massimo storico al successivo punto di minimo relativo",
      "Il massimo guadagno conseguibile in un singolo mese"
    ],
    "correct": 2,
    "exp": "Il Maximum Drawdown misura il peggior calo storico di portafoglio, fondamentale per valutare la tenuta psicologica del cliente."
  },
  {
    "category": "EIP • Portafoglio & Rischio",
    "q": "Se un titolo ha una Duration pari a 6 anni, un aumento immediato dei tassi dell'1,5% provocherà:",
    "options": [
      "Nessuna variazione poiché la cedola è garantita",
      "Un aumento del valore del titolo del 9%",
      "Una diminuzione approssimativa del prezzo del titolo pari a circa il 9% (6 * 1,5%)",
      "Una perdita del 100% del capitale"
    ],
    "correct": 2,
    "exp": "Variazione Prezzo % ≈ - Duration * Variazione Tasso = - 6 * 1,5% = - 9%."
  },
  {
    "category": "EIP • Portafoglio & Rischio",
    "q": "In finanza comportamentale, l'effetto \"Loss Aversion\" (Avversione alle Perdite di Kahneman e Tversky) dimostra che:",
    "options": [
      "Gli investitori preferiscono perdere denaro piuttosto che guadagnarlo",
      "Tutti i risparmiatori hanno una razionalità perfetta e immutabile",
      "Le decisioni di investimento non sono influenzate dalle emozioni",
      "Il dolore psicologico di una perdita è circa il doppio rispetto alla gioia provata per un guadagno di pari importo"
    ],
    "correct": 3,
    "exp": "L'avversione alle perdite spiega perché gli investitori tengono troppo a lungo i titoli in perdita e vendono troppo presto quelli in utile."
  },
  {
    "category": "EIP • Portafoglio & Rischio",
    "q": "La Capital Market Line (CML) unisce:",
    "options": [
      "Le banche commerciali con le banche d'affari",
      "I mercati azionari emergenti con i mercati sviluppati",
      "I titoli peggiori con i migliori titoli di Stato",
      "Il tasso privo di rischio (Risk-Free) con il portafoglio di mercato tangente alla frontiera efficiente"
    ],
    "correct": 3,
    "exp": "La CML rappresenta le migliori combinazioni possibili tra asset risk-free e portafoglio di mercato ottimale."
  },
  {
    "category": "EIP • Portafoglio & Rischio",
    "q": "Il rischio di cambio (o valutario) sorge quando si investe in:",
    "options": [
      "Titoli di Stato dell'eurozona privi di cedola",
      "Strumenti finanziari denominati in valuta diversa da quella di riferimento dell'investitore (es. azioni in USD per un investitore in EUR)",
      "Conti di deposito bancari italiani garantiti dal FITD",
      "BOT italiani a 12 mesi denominati in euro"
    ],
    "correct": 1,
    "exp": "Se la valuta estera si deprezza rispetto all'euro, il rendimento complessivo dell'investimento per l'investitore europeo diminuisce."
  },
  {
    "category": "EIP • Portafoglio & Rischio",
    "q": "Cos'è il \"Rebalancing\" (Ribilanciamento) periodico del portafoglio?",
    "options": [
      "La conversione obbligatoria di tutte le azioni in contanti",
      "L'operazione di riallineamento delle percentuali degli asset all'asset allocation strategica originaria (vendendo ciò che è salito e comprando ciò che è sceso)",
      "La chiusura forzata di tutte le posizioni di investimento",
      "Il passaggio annuale da una banca ad un'altra concorrente"
    ],
    "correct": 1,
    "exp": "Il ribilanciamento ripristina il profilo di rischio desiderato e costringe sistematicamente a vendere sui massimi e comprare sui minimi."
  },
  {
    "category": "EIP • Portafoglio & Rischio",
    "q": "La teoria della \"Curva dei Rendimenti Invertita\" (Inverted Yield Curve):",
    "options": [
      "Si verifica solo quando i mercati azionari salgono al massimo",
      "Comporta l'azzeramento del debito pubblico dello Stato",
      "Mostra tassi a breve termine più alti dei tassi a lungo termine ed è storicamente un affidabile segnale predittivo di recessione",
      "Indica un periodo di straordinaria crescita economica e boom industriale"
    ],
    "correct": 2,
    "exp": "Una curva invertita segnala che il mercato si aspetta futuri tagli dei tassi da parte della banca centrale a causa del rallentamento economico."
  },
  {
    "category": "EIP • Portafoglio & Rischio",
    "q": "Cosa misura la \"Duration di Macaulay\"?",
    "options": [
      "L'aliquota fiscale sulle rendite finanziarie",
      "La media ponderata delle scadenze dei flussi di cassa (cedole e capitale) di un'obbligazione espressa in anni",
      "Il guadagno totale in termini percentuali lordi",
      "Il rating creditizio assegnato da Fitch"
    ],
    "correct": 1,
    "exp": "La Duration di Macaulay indica il tempo necessario affinché i flussi di cassa dell'obbligazione ripaghino il prezzo pagato."
  },
  {
    "category": "EIP • Fiscalità Finanziaria",
    "q": "Qual è la differenza fiscale fondamentale tra \"Redditi di Capitale\" e \"Redditi Diversi\"?",
    "options": [
      "I redditi di capitale non pagano alcuna tassa; i redditi diversi pagano l'IVA al 22%",
      "Non vi è alcuna differenza nella normativa tributaria italiana",
      "I redditi diversi si applicano solo ai conti correnti bancari",
      "I redditi di capitale (cedole, dividendi) sono sempre positivi e non compensano minusvalenze; i redditi diversi (plus/minusvalenze da compravendita) permettono la compensazione"
    ],
    "correct": 3,
    "exp": "La normativa italiana separa redditi di capitale (imponibili al lordo) e redditi diversi (dove si possono detrarre le minusvalenze pregresse)."
  },
  {
    "category": "EIP • Fiscalità Finanziaria",
    "q": "Cosa accade a una minusvalenza finanziaria se non viene compensata entro il quarto anno solare successivo al realizzo?",
    "options": [
      "Cade definitivamente in prescrizione fiscale e non può più essere recuperata",
      "Si rinnova automaticamente per altri 10 anni",
      "Viene automaticamente convertita in detrazione per spese mediche",
      "Viene rimborsata direttamente dall'Agenzia delle Entrate sul conto"
    ],
    "correct": 0,
    "exp": "Il credito d'imposta da minusvalenze ha validità per l'anno in corso più i 4 successivi (es. minus 2026 scade il 31/12/2030)."
  },
  {
    "category": "EIP • Fiscalità Finanziaria",
    "q": "I dividendi azionari distribuiti a una persona fisica privata non imprenditore sono soggetti a:",
    "options": [
      "Tassazione ordinaria IRPEF ad aliquota marginale progressiva (fino al 43%)",
      "Aliquota agevolata del 12,50%",
      "Ritenuta a titolo d'imposta del 26% trattenuta alla fonte dalla banca o intermediario",
      "Esenzione totale permanente per legge"
    ],
    "correct": 2,
    "exp": "Dal 2018 tutti i dividendi percepiti da persone fisiche (qualificate e non) sono soggetti a ritenuta secca del 26%."
  },
  {
    "category": "EIP • Fiscalità Finanziaria",
    "q": "Qual è l'imposta di bollo proporzionale sul dossier titoli (conto titoli) in Italia?",
    "options": [
      "Il 2% del capitale iniziale investito",
      "L'1% trattenuto solo sulle plusvalenze attive",
      "Una quota fissa di 10 euro all'anno indipendente dal patrimonio",
      "Lo 0,20% annuo (2 per mille) calcolato sul controvalore di mercato al termine del periodo di rendicontazione"
    ],
    "correct": 3,
    "exp": "L'imposta di bollo sulle comunicazioni relative ai prodotti finanziari è pari allo 0,20% annuo del valore di mercato."
  },
  {
    "category": "EIP • Fiscalità Finanziaria",
    "q": "Nel regime del \"Risparmio Gestito\" (Gestioni Patrimoniali GPF/GPM):",
    "options": [
      "Si pagano imposte solo al momento del disinvestimento totale",
      "Il cliente deve calcolare manualmente le tasse nella dichiarazione dei redditi",
      "I proventi delle azioni non sono tassati",
      "L'imposta del 26% viene applicata a fine anno sul risultato complessivo maturato della gestione, consentendo la compensazione interna automatica tra tutti i proventi"
    ],
    "correct": 3,
    "exp": "Nel risparmio gestito la tassazione avviene sul maturato e permette di compensare minusvalenze e redditi di capitale internamente."
  },
  {
    "category": "EIP • Fiscalità Finanziaria",
    "q": "Come vengono tassati i proventi dei fondi comuni che investono sia in azioni che in titoli di Stato?",
    "options": [
      "Il fondo è esente da qualsiasi ritenuta",
      "L'intero fondo gode dell'aliquota 12,50%",
      "Si applica il criterio della \"tassazione mista\": 12,50% per la quota investita in titoli pubblici e 26% per la quota rimanente",
      "L'intero fondo viene tassato obbligatoriamente al 26%"
    ],
    "correct": 2,
    "exp": "L'intermediario calcola la percentuale di titoli di Stato in portafoglio applicando l'aliquota del 12,5% pro-quota."
  },
  {
    "category": "EIP • Fiscalità Finanziaria",
    "q": "I Certificati a capitale protetto o condizionato generano fiscalmente:",
    "options": [
      "Redditi Diversi (consentendo la compensazione di eventuali minusvalenze pregresse nello zainetto fiscale)",
      "Redditi da lavoro autonomo con partita IVA",
      "Redditi di Capitale non compensabili",
      "Redditi esenti da imposta sostitutiva"
    ],
    "correct": 0,
    "exp": "I proventi e le cedole dei certificati sono qualificati come redditi diversi e costituiscono lo strumento d'elezione per recuperare minus."
  },
  {
    "category": "EIP • Fiscalità Finanziaria",
    "q": "La \"Tobin Tax\" italiana (Financial Transaction Tax) si applica principalmente su:",
    "options": [
      "Tutti i titoli di Stato italiani BOT e BTP",
      "I trasferimenti di proprietà di azioni emesse da società italiane con capitalizzazione pari o superiore a 500 milioni di euro",
      "I fondi pensione aperti italiani",
      "I conti correnti bancari con giacenza superiore a 5.000 euro"
    ],
    "correct": 1,
    "exp": "La Tobin Tax (0,10% sui mercati regolamentati) colpisce le azioni di società italiane a media/grande capitalizzazione."
  },
  {
    "category": "EIP • Fiscalità Finanziaria",
    "q": "In caso di successione ereditaria, i titoli di Stato italiani (BOT, BTP, CCT) e i titoli equiparati:",
    "options": [
      "Possono essere trasferiti solo agli eredi con partita IVA",
      "Sono soggetti ad aliquota di successione maggiorata del 20%",
      "Sono totalmente esenti dall'imposta di successione e non concorrono a formare l'attivo ereditario",
      "Vengono liquidati forzosamente dallo Stato al 50% del valore"
    ],
    "correct": 2,
    "exp": "I titoli di Stato godono del fondamentale beneficio dell'esenzione totale dall'imposta sulle successioni e donazioni."
  },
  {
    "category": "EIP • Fiscalità Finanziaria",
    "q": "Nel Regime \"Dichiarativo\":",
    "options": [
      "Si applica un'aliquota forfettaria del 5%",
      "Il contribuente ha l'onere di calcolare tutte le plusvalenze e minusvalenze e indicarle nel quadro RT del modello Redditi PF",
      "La banca versa le imposte in forma del tutto anonima",
      "Non è richiesta alcuna dichiarazione fiscale"
    ],
    "correct": 1,
    "exp": "Nel dichiarativo il cliente gestisce in proprio il calcolo fiscale riportando i dati nella dichiarazione annuale."
  },
  {
    "category": "EIP • Previdenza & ESG",
    "q": "Cosa prevede la \"Riforma Dini\" (L. 335/1995) nel sistema pensionistico pubblico italiano?",
    "options": [
      "L'obbligo per tutti i cittadini di investire in criptovalute",
      "Il passaggio dal sistema retributivo al sistema contributivo (la pensione dipende dai contributi effettivamente versati e capitalizzati)",
      "La cancellazione di tutti i fondi pensione integrativi",
      "Il calcolo della pensione basato solo sull'ultimo stipendio percepito"
    ],
    "correct": 1,
    "exp": "Il sistema contributivo collega l'assegno pensionistico al montante contributivo accumulato rivalutato al PIL e moltiplicato per i coefficienti di trasformazione."
  },
  {
    "category": "EIP • Previdenza & ESG",
    "q": "La R.I.T.A. (Rendita Integrativa Temporanea Anticipata) consente al lavoratore di:",
    "options": [
      "Ricevere un prestito a fondo perduto dallo Stato",
      "Riscattare il fondo pensione solo dopo il compimento degli 85 anni",
      "Erogare in anticipo il capitale accumulato nel fondo pensione per accompagnarlo al pensionamento fino a 5 o 10 anni prima dei requisiti di vecchiaia",
      "Pagare un mutuo ipotecario senza interessi bancari"
    ],
    "correct": 2,
    "exp": "La RITA è un anticipo previdenziale a tassazione agevolata per chi cessa l'attività lavorativa in prossimità della pensione."
  },
  {
    "category": "EIP • Previdenza & ESG",
    "q": "Nei fondi pensione, l'anticipazione per \"Acquisto della prima casa di abitazione per sé o per i figli\" è consentita:",
    "options": [
      "Fino al 75% della posizione maturata dopo almeno 8 anni di iscrizione al fondo (con ritenuta del 23%)",
      "Esclusivamente per acquisto di immobili commerciali all'estero",
      "Solo fino al 10% dell'importo versato",
      "Fin dal primo giorno di iscrizione senza alcun limite"
    ],
    "correct": 0,
    "exp": "Dopo 8 anni di anzianità nel sistema previdenziale è possibile richiedere fino al 75% per acquisto o ristrutturazione prima casa."
  },
  {
    "category": "EIP • Previdenza & ESG",
    "q": "Il TFR (Trattamento di Fine Rapporto) destinato alla previdenza complementare:",
    "options": [
      "Subisce un prelievo forzoso immediato del 50%",
      "Non può mai essere trasferito in un fondo pensione aperto",
      "Non è soggetto alla tassazione ordinaria al momento del versamento e beneficia della tassazione agevolata (15% - 9%) all'erogazione finale",
      "Viene accreditato solo a favore del datore di lavoro"
    ],
    "correct": 2,
    "exp": "Conferire il TFR al fondo pensione evita la tassazione separata IRPEF e garantisce le aliquote ridotte finali."
  },
  {
    "category": "EIP • Previdenza & ESG",
    "q": "Nelle polizze vita Ramo I (Gestioni Separate), la garanzia di impignorabilità e insequestrabilità (art. 1923 c.c.):",
    "options": [
      "Non esiste nell'ordinamento giuridico italiano",
      "Protegge le somme dovute dall'assicuratore al beneficiario dalle azioni esecutive dei creditori del contraente (salvi casi di dolo o revocatoria fallimentare)",
      "Vale solo per polizze con premi superiori a 10 milioni di euro",
      "Si applica solo alle auto aziendali"
    ],
    "correct": 1,
    "exp": "L'art. 1923 c.c. stabilisce la protezione delle polizze vita caso morte da pignoramenti e sequestri a tutela del risparmio previdenziale."
  },
  {
    "category": "EIP • Previdenza & ESG",
    "q": "Le polizze \"Multiramo\" combinano all'interno di un unico contratto:",
    "options": [
      "Un conto corrente postale e un fondo speculativo estero",
      "Solo investimenti in valute virtuali non regolamentate",
      "Una componente di Ramo I (Gestione Separata difensiva) e una componente di Ramo III (Fondi Unit-Linked per cogliere opportunità di mercato)",
      "Una polizza RCA per veicoli e un mutuo a tasso fisso"
    ],
    "correct": 2,
    "exp": "Le multiramo offrono flessibilità unendo la stabilità del Ramo I alle potenzialità di rendimento dei fondi Unit-Linked di Ramo III."
  },
  {
    "category": "EIP • Previdenza & ESG",
    "q": "Nel Regolamento europeo sulla Tassonomia (Reg. UE 2020/852), un'attività economica è definita ecosostenibile se:",
    "options": [
      "Contribuisce in modo sostanziale ad almeno uno dei 6 obiettivi ambientali senza arrecare danno significativo agli altri (principio DNSH)",
      "Utilizza esclusivamente materiale cartaceo in ufficio",
      "Garantisce un utile operativo superiore al 30% all'anno",
      "Non assume dipendenti con contratti a termine"
    ],
    "correct": 0,
    "exp": "La Tassonomia UE si basa sul principio DNSH (\"Do No Significant Harm\") a salvaguardia di clima, biodiversità e risorse idriche."
  },
  {
    "category": "EIP • Previdenza & ESG",
    "q": "Cosa indica il fenomeno del \"Greenwashing\" nella finanza?",
    "options": [
      "La stampa dei prospetti informativi con inchiostro vegetale",
      "La pratica ingannevole di presentare come ecologici e sostenibili prodotti o strategie che in realtà non rispettano autentici criteri ambientali",
      "L'obbligo di acquistare solo titoli di Stato verdi",
      "La pulizia periodica degli impianti fotovoltaici"
    ],
    "correct": 1,
    "exp": "Il Greenwashing è la falsa dichiarazione di sostenibilità per attrarre investitori sensibili ai fattori ambientali."
  },
  {
    "category": "EIP • Previdenza & ESG",
    "q": "I PAI (Principal Adverse Impacts) previsti dalla normativa SFDR rappresentano:",
    "options": [
      "Le commissioni massime applicate dai gestori patrimoniali",
      "I principali impatti negativi che le decisioni di investimento producono sui fattori di sostenibilità ambientale e sociale",
      "I tassi di interesse minimi garantiti dai conti deposito",
      "Le perdite economiche subite dagli investitori nelle giornate di borsa negativa"
    ],
    "correct": 1,
    "exp": "Gli intermediari devono monitorare e dichiarare come considerano i PAI (emissioni gas serra, rifiuti pericolosi, diritti umani)."
  },
  {
    "category": "EIP • Previdenza & ESG",
    "q": "Qual è la caratteristica di un fondo sostenibile \"Articolo 9 SFDR\" (Dark Green)?",
    "options": [
      "È escluso dall'applicazione di qualsiasi normativa europea di trasparenza",
      "Non può essere venduto ai risparmiatori residenti in Italia",
      "Ha come obiettivo vincolante e prioritario un investimento specificamente sostenibile e misurabile (es. riduzione emissioni carboniche)",
      "Investe solo in aziende che operano nel settore del tabacco o armi"
    ],
    "correct": 2,
    "exp": "I fondi Art. 9 sono il livello più elevato di sostenibilità, con obiettivi d'impatto ESG rigorosamente quantificati."
  },
  {
    "category": "EIP • Previdenza & ESG",
    "q": "In tema di pianificazione successoria, il capitale liquidato ai beneficiari designati di una polizza vita caso morte:",
    "options": [
      "Può essere liquidato solo dopo 10 anni dalla data del decesso",
      "Viene ripartito obbligatoriamente solo tra i creditori del defunto",
      "Non rientra nell'asse ereditario ed è totalmente esente dalle imposte sulle successioni e sui redditi IRPEF",
      "È soggetto a una tassa di successione fissa del 30%"
    ],
    "correct": 2,
    "exp": "L'indennizzo caso morte è iure proprio del beneficiario: è esente da imposte di successione ed escluso dall'asse ereditario."
  },
  {
    "category": "EIP • Previdenza & ESG",
    "q": "La \"Designazione del Beneficiario\" in una polizza vita:",
    "options": [
      "Deve essere obbligatoriamente un parente entro il primo grado",
      "È valida solo se approvata dal tribunale dei minori",
      "È irrevocabile e non può mai essere modificata dopo la firma",
      "Può essere effettuata nel contratto o con testamento ed è sempre revocabile o modificabile dal contraente fino al momento del decesso"
    ],
    "correct": 3,
    "exp": "Il contraente può cambiare o revocare il beneficiario in qualsiasi momento per iscritto o per via testamentaria (art. 1921 c.c.)."
  },
  {
    "category": "EIP • Previdenza & ESG",
    "q": "Il \"Gap Previdenziale\" (tasso di sostituzione) esprime:",
    "options": [
      "Il tempo di attesa per l'apertura di un conto titoli",
      "Il costo annuo di tenuta conto della banca",
      "La distanza in chilometri dalla sede INPS più vicina",
      "La differenza percentuale tra l'ultimo reddito da lavoro percepito e il primo assegno di pensione pubblica erogato"
    ],
    "correct": 3,
    "exp": "Il tasso di sostituzione indica quale percentuale dell'ultimo stipendio sarà coperta dalla pensione INPS; il gap misura il dislivello."
  },
  {
    "category": "EIP • Previdenza & ESG",
    "q": "Nel questionario MiFID II aggiornato, la valutazione delle \"Preferenze di Sostenibilità\" (ESG) serve a:",
    "options": [
      "Escludere i clienti over 60 dagli investimenti finanziari",
      "Verificare se e in quale misura il cliente desidera che i propri investimenti integrino criteri di sostenibilità ambientale o sociale",
      "Obbligare il cliente a donare parte dei rendimenti a enti benefici",
      "Imporre l'acquisto di sole auto elettriche aziendali"
    ],
    "correct": 1,
    "exp": "Dall'agosto 2022 la MiFID II impone di raccogliere obbligatoriamente le preferenze ESG dei clienti nella profilatura."
  },
  {
    "category": "EIP • Previdenza & ESG",
    "q": "I \"Green Bond\" (Obbligazioni Verdi) sono titoli di debito i cui proventi sono vincolati a:",
    "options": [
      "Coprire i debiti tributari scaduti dell'azienda",
      "Finanziare o rifinanziare esclusivamente progetti con benefici ambientali certificati (es. energie rinnovabili, efficienza idrica)",
      "Pagare i dividendi agli azionisti di maggioranza",
      "Finanziare l'acquisto di combustibili da centrali a carbone"
    ],
    "correct": 1,
    "exp": "I Green Bond rispettano i Green Bond Principles (ICMA) e destinano il 100% dei fondi raccolti a progetti ecologici certificati."
  },
  {
    "category": "EIP • Previdenza & ESG",
    "q": "Cosa prevede la \"Clausola di Esclusione\" (Negative Screening) nelle strategie di investimento etico?",
    "options": [
      "L'esclusione dei clienti che hanno meno di 10.000 euro di patrimonio",
      "L'esclusione preventiva dall'universo investibile di società o settori controversi (es. armi, tabacco, pornografia, gioco d'azzardo)",
      "L'obbligo di acquistare solo azioni quotate a Wall Street",
      "Il divieto di vendere titoli obbligazionari durante i mesi estivi"
    ],
    "correct": 1,
    "exp": "Il Negative Screening (o filtro di esclusione) elimina a monte i settori contrari ai principi etici o alle convenzioni internazionali."
  },
  {
    "category": "EIP • Previdenza & ESG",
    "q": "La strategia ESG \"Best in Class\" consiste nel:",
    "options": [
      "Investire unicamente in aziende nate da meno di 1 anno",
      "Premiare solo le banche con il maggior numero di sportelli fisici",
      "Comprare solo ed esclusivamente le azioni più costose del listino",
      "Selezionare all'interno di ogni singolo settore economico le aziende con i punteggi e le pratiche ESG più virtuosi"
    ],
    "correct": 3,
    "exp": "L'approccio Best in Class premia i leader di sostenibilità in ogni settore industriale incentivando il miglioramento complessivo."
  },
  {
    "category": "EIP • Previdenza & ESG",
    "q": "I PIP (Piani Individuali Pensionistici) sono forme di previdenza complementare attuate mediante:",
    "options": [
      "Contratti di locazione immobiliare commerciale",
      "Contratti di assicurazione sulla vita di ramo I o di ramo III istituiti da compagnie di assicurazione",
      "Fondi comuni speculativi riservati ad hedge fund",
      "Semplici libretti di risparmio bancari al portatore"
    ],
    "correct": 1,
    "exp": "I PIP sono fondi pensione individuali istituiti da compagnie assicurative vigilati dalla COVIP."
  },
  {
    "category": "EIP • Previdenza & ESG",
    "q": "Qual è l'autorità pubblica italiana che vigila sul corretto funzionamento dei Fondi Pensione?",
    "options": [
      "La CONSOB",
      "L'Agenzia delle Dogane e dei Monopoli",
      "L'ISTAT",
      "La COVIP (Commissione di vigilanza sui fondi pensione)"
    ],
    "correct": 3,
    "exp": "La COVIP garantisce la trasparenza, correttezza e sana gestione delle forme pensionistiche complementari in Italia."
  },
  {
    "category": "EIP • Previdenza & ESG",
    "q": "Il principio di \"Good Governance\" nei fattori ESG valuta:",
    "options": [
      "Il tasso di cambio tra valute estere",
      "La quantità di plastica utilizzata per gli imballaggi",
      "Solo le condizioni meteorologiche nei paesi in cui opera la società",
      "La trasparenza del CdA, l'indipendenza degli amministratori, la remunerazione dei manager e i diritti dei soci di minoranza"
    ],
    "correct": 3,
    "exp": "La \"G\" di Governance verifica la correttezza della governance societaria, la lotta alla corruzione e la tutela di tutti gli azionisti."
  },
  {
    "category": "EIP • Analisi Finanziaria",
    "q": "Cosa esprime il multiplo P/E (Price to Earnings) di un'azione quotata?",
    "options": [
      "Il rapporto tra i debiti bancari totali e il patrimonio netto",
      "Il rapporto tra il prezzo di mercato dell'azione e l'utile netto per azione conseguito dalla società",
      "Il tasso di interesse fisso nominale",
      "La percentuale di dividendo incassata mensilmente"
    ],
    "correct": 1,
    "exp": "Il P/E indica quante volte l'utile annuo l'investitore è disposto a pagare per acquistare l'azione (multiplo di valutazione fondamentale)."
  },
  {
    "category": "EIP • Analisi Finanziaria",
    "q": "In analisi tecnica, cosa indica un livello di \"Supporto\"?",
    "options": [
      "La commissione minima trattenuta dalla banca per l'ordine",
      "Un livello di prezzo in corrispondenza del quale la domanda di acquisto è storicamente abbastanza forte da arrestare un trend ribassista",
      "Il tasso di inflazione medio registrato nell'eurozona",
      "Il prezzo massimo storico oltre il quale il titolo crolla sempre"
    ],
    "correct": 1,
    "exp": "Il supporto è una soglia di prezzo in cui la concentrazione di ordini in acquisto blocca la discesa dei prezzi (al contrario della resistenza)."
  },
  {
    "category": "EIP • Analisi Finanziaria",
    "q": "In analisi tecnica, cosa indica una \"Media Mobile Semplice (SMA)\" a 200 giorni?",
    "options": [
      "Il volume totale delle transazioni effettuate a Piazza Affari",
      "La percentuale di azioni possedute dagli amministratori",
      "La media aritmetica dei prezzi di chiusura degli ultimi 200 giorni, utile per individuare la direzione del trend primario di lungo termine",
      "Il rendimento percentuale netto esente da tasse"
    ],
    "correct": 2,
    "exp": "La media mobile a 200 giorni smussa le oscillazioni giornaliere e definisce il trend di lungo periodo di un asset."
  },
  {
    "category": "EIP • Banche & Politica Monetaria",
    "q": "Qual è il \"Tasso sui Depositi presso la Banca Centrale\" (DFR - Deposit Facility Rate)?",
    "options": [
      "L'imposta sul conto corrente bancario per somme sopra i 100.000€",
      "Il rendimento cedolare fisso dei titoli azionari bancari",
      "Il tasso applicato sui mutui prima casa per giovani under 36",
      "Il tasso di interesse che le banche commerciali ricevono per depositare la loro liquidità in eccesso overnight presso la BCE"
    ],
    "correct": 3,
    "exp": "Il tasso sui depositi (DFR) è il principale tasso guida della politica monetaria della BCE per orientare i tassi interbancari di mercato a breve."
  },
  {
    "category": "EIP • Banche & Politica Monetaria",
    "q": "Cosa si intende per \"Forward Guidance\" della Banca Centrale Europea?",
    "options": [
      "La vendita forzata delle riserve auree dello Stato",
      "L'obbligo per le banche di erogare prestiti a fondo perduto",
      "La svalutazione obbligatoria delle banconote in circolazione",
      "La comunicazione preventiva e trasparente sulle future intenzioni di politica monetaria e traiettoria dei tassi di interesse"
    ],
    "correct": 3,
    "exp": "La Forward Guidance orienta le aspettative dei mercati finanziari comunicando in anticipo la futura direzione dei tassi."
  },
  {
    "category": "EIP • Strumenti Monetari",
    "q": "Cosa caratterizza un'operazione di \"Pronti contro Termine\" (PCT) con la banca?",
    "options": [
      "Un acquisto di azioni speculative ad altissima leva finanziaria",
      "Un bonifico bancario istantaneo privo di commissioni",
      "Un contratto con cui un cliente acquista a pronti dei titoli e la banca si impegna a riacquistarli a termine a un prezzo prefissato maggiorato degli interessi",
      "Un finanziamento a fondo perduto per acquisto prima casa"
    ],
    "correct": 2,
    "exp": "Il PCT è un impiego di liquidità a breve termine (1-6 mesi) a basso rischio garantito da un sottostante obbligazionario."
  },
  {
    "category": "EIP • Strumenti Monetari",
    "q": "I Certificati di Deposito (CD) bancari sono:",
    "options": [
      "Polizze assicurative sanitarie integrative",
      "Fatture commerciali emesse tra imprese fornitrici",
      "Titoli di credito a breve o medio termine emessi da una banca che vincolano una somma a un tasso fisso o variabile per una durata prestabilita",
      "Quote di fondi speculativi esteri non armonizzati"
    ],
    "correct": 2,
    "exp": "I CD sono strumenti di raccolta bancaria nominativi con scadenza da pochi mesi a qualche anno con rendimento certo."
  },
  {
    "category": "EIP • Forex & Valute",
    "q": "In un contratto di compravendita valute a termine (Forex Forward):",
    "options": [
      "La valuta estera viene eliminata dal mercato monetario",
      "Il cambio avviene istantaneamente entro 2 giorni lavorativi (Tasso Spot)",
      "Le parti non pagano alcuna commissione bancaria",
      "Le parti si impegnano a scambiarsi due valute a una data futura a un tasso di cambio prefissato oggi, bloccando il rischio di oscillazione valutaria"
    ],
    "correct": 3,
    "exp": "I contratti Forward Forex consentono alle aziende e agli investitori di coprirsi integralmente contro il rischio di cambio futuro."
  },
  {
    "category": "EIP • Strumenti Finanziari",
    "q": "Un'obbligazione con clausola \"Callable\" attribuisce:",
    "options": [
      "All'investitore il diritto di pretendere il rimborso anticipato a suo piacimento (Puttable)",
      "All'emittente la facoltà di rimborsare anticipatamente il prestito prima della scadenza naturale (tipicamente quando i tassi di mercato scendono)",
      "Agli azionisti il raddoppio automatico del dividendo",
      "Alla banca la proprietà gratuita delle quote aziendali"
    ],
    "correct": 1,
    "exp": "L'emittente richiama (call) l'obbligazione se i tassi scendono per rifinanziarsi a costi inferiori: per questo offre un rendimento iniziale più alto."
  },
  {
    "category": "EIP • Strumenti Finanziari",
    "q": "Un'obbligazione con clausola \"Puttable\" attribuisce:",
    "options": [
      "All'investitore il diritto di richiedere all'emittente il rimborso anticipato del capitale a date prestabilite",
      "Alla banca la facoltà di trasformare il titolo in carta prepagata",
      "Al cliente l'obbligo di versare somme aggiuntive ogni anno",
      "All'emittente la facoltà di cancellare il debito senza pagare"
    ],
    "correct": 0,
    "exp": "Le obbligazioni Puttable tutelano l'investitore contro il rialzo dei tassi consentendogli di uscire anticipatamente alla pari."
  },
  {
    "category": "EIP • Portafoglio & Strategia",
    "q": "Qual è la differenza fondamentale tra Asset Allocation Strategica (SAA) e Asset Allocation Tattica (TAA)?",
    "options": [
      "La strategica riguarda solo i titoli di Stato; la tattica solo i conti deposito",
      "Non vi è alcuna differenza operativa tra i due concetti",
      "L'asset allocation strategica definisce i pesi ottimali di lungo periodo coerenti con il profilo; la tattica introduce scostamenti temporanei di breve termine per sfruttare opportunità",
      "La tattica non consente mai di investire in azioni quotate"
    ],
    "correct": 2,
    "exp": "La SAA è la rotta di lungo termine (es. 60% azionario, 40% obbligazionario); la TAA attua piccoli scostamenti tattici di breve."
  },
  {
    "category": "EIP • Finanza Comportamentale",
    "q": "Il bias cognitivo dell'\"Overconfidence\" (Eccesso di Fiducia) induce l'investitore a:",
    "options": [
      "Acquistare solo titoli garantiti dal debito sovrano",
      "Sopravvalutare le proprie capacità e conoscenze finanziarie, sottostimando i rischi e aumentando eccessivamente la frequenza delle operazioni (overtrading)",
      "Rifiutarsi categoricamente di investire in qualsiasi strumento finanziario",
      "Accettare passivamente i consigli di qualsiasi conoscente"
    ],
    "correct": 1,
    "exp": "L'overconfidence porta a credere di poter prevedere il mercato (\"timing the market\"), causando costi elevati e perdite."
  },
  {
    "category": "EIP • Finanza Comportamentale",
    "q": "L'effetto gregge (Herding Behavior) nei mercati finanziari consiste nel:",
    "options": [
      "Diversificare il portafoglio su oltre 1.000 titoli azionari globali",
      "Investire esclusivamente in aziende del settore dell'allevamento ovino",
      "Seguire acriticamente le scelte e le masse di altri investitori (comprando sui massimi e vendendo sui minimi in preda al panico)",
      "Compilare con regolarità il questionario di adeguatezza MiFID"
    ],
    "correct": 2,
    "exp": "L'herding behavior alimenta bolle speculative (FOMO - Fear of Missing Out) e vendite irrazionali dettate dal panico collettivo."
  },
  {
    "category": "EIP • Finanza Comportamentale",
    "q": "L'effetto \"Anchoring\" (Ancoraggio mentale) si manifesta quando l'investitore:",
    "options": [
      "Investe solo in titoli del settore marittimo o nautico",
      "Pretende rendimenti certi al 100% senza alcuna oscillazione",
      "Blocca il proprio denaro in una cassetta di sicurezza bancaria",
      "Resta eccessivamente ancorato al prezzo di acquisto iniziale di un titolo, rifiutandosi di venderlo in perdita per motivi psicologici"
    ],
    "correct": 3,
    "exp": "L'ancoraggio al prezzo di carico impedisce scelte razionali di ribilanciamento o di stop-loss quando i fondamentali cambiano."
  },
  {
    "category": "EIP • Portafoglio & Rischio",
    "q": "Cosa stabilisce la \"Regola del 72\" nella matematica finanziaria?",
    "options": [
      "L'aliquota fiscale applicata sulle polizze vita estere",
      "Il numero minimo di titoli azionari da inserire in un fondo comune",
      "Una regola rapida per stimare gli anni necessari a raddoppiare un capitale: Anni ≈ 72 / Tasso di interesse percentuale annuo",
      "L'età massima per poter sottoscrivere un prestito chirografario"
    ],
    "correct": 2,
    "exp": "Es. con un rendimento del 6% annuo composto, il capitale raddoppia in circa 72 / 6 = 12 anni."
  }
];
