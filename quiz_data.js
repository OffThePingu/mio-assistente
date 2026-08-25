// Database Ufficiale di 100 Quesiti EFPA EIP (European Investment Practitioner)
// Con opzioni perfettamente bilanciate in lunghezza, plausibilità tecnica e distribuzione A, B, C, D

const QUIZ_DATABASE = [
  {
    "category": "Modulo 1: Quadro Normativo & MiFID II",
    "q": "Ai sensi della direttiva MiFID II, quando un intermediario presta la consulenza su base indipendente:",
    "options": [
      "Valuta un'ampia gamma di strumenti non emessi da soggetti legati e non trattiene incentivi monetari di terzi.",
      "Può raccomandare solo prodotti del proprio gruppo bancario purché comunichi il conflitto d'interessi.",
      "È esonerato dalla valutazione di adeguatezza per i clienti professionali che chiedono titoli azionari.",
      "Trattiene provvigioni di collocamento da terzi purché migliorino tangibilmente la qualità del servizio."
    ],
    "correct": 0,
    "exp": "La consulenza indipendente vieta di trattenere inducements e impone di analizzare strumenti diversificati sul mercato."
  },
  {
    "category": "Modulo 1: Quadro Normativo & MiFID II",
    "q": "La valutazione di adeguatezza (Suitability test) è obbligatoria per l'intermediario quando presta:",
    "options": [
      "Il servizio accessorio di custodia e amministrazione titoli senza alcuna raccomandazione personalizzata.",
      "La pura esecuzione o ricezione e trasmissione di ordini su iniziativa esclusiva del cliente (Execution Only).",
      "Il servizio di consulenza in materia di investimenti o il servizio di gestione di portafogli individuali.",
      "La negoziazione per conto proprio di titoli di Stato su mercati regolamentati all'ingrosso (MTS)."
    ],
    "correct": 2,
    "exp": "L'adeguatezza riguarda esclusivamente la consulenza e le gestioni patrimoniali (valuta obiettivi, patrimonio e conoscenze)."
  },
  {
    "category": "Modulo 1: Quadro Normativo & MiFID II",
    "q": "La valutazione di appropriatezza (Appropriateness test) si differenzia dall'adeguatezza perché:",
    "options": [
      "Impedisce legalmente all'intermediario di eseguire l'operazione in caso di esito negativo del questionario.",
      "Verifica unicamente se il cliente ha le conoscenze ed esperienze necessarie per comprendere i rischi del prodotto.",
      "Analizza la situazione patrimoniale, la capacità di sostenere le perdite e gli obiettivi di investimento.",
      "Si applica esclusivamente ai contratti di gestione patrimoniale e alle polizze assicurative ramo vita."
    ],
    "correct": 1,
    "exp": "L'appropriatezza valuta solo conoscenze ed esperienze per servizi esecutivi su strumenti complessi."
  },
  {
    "category": "Modulo 1: Quadro Normativo & MiFID II",
    "q": "Quale dei seguenti strumenti finanziari può essere classificato come 'non complesso' ai fini MiFID II?",
    "options": [
      "Un'azione ordinaria quotata su mercato regolamentato priva di derivati incorporati e facilmente liquidabile.",
      "Un certificato d'investimento a capitale condizionatamente protetto con opzione barriera continua.",
      "Una quota di fondo comune d'investimento alternativo chiuso riservato a clienti istituzionali.",
      "Un'obbligazione bancaria subordinata Tier 2 soggetta a potenziale svalutazione in caso di Bail-in."
    ],
    "correct": 0,
    "exp": "Gli strumenti non complessi (azioni ordinarie quotate, bond non strutturati) offrono liquidità e assenza di derivati impliciti."
  },
  {
    "category": "Modulo 1: Quadro Normativo & MiFID II",
    "q": "Quale soggetto rientra tra i 'clienti professionali di diritto' secondo la normativa Consob?",
    "options": [
      "Persone fisiche con un patrimonio mobiliare superiore a trecentomila euro depositato in banca.",
      "Tutti i possessori di partita IVA attiva da almeno due anni nel settore del commercio al dettaglio.",
      "Banche, imprese di investimento, compagnie di assicurazione, fondi pensione e governi nazionali.",
      "Società a responsabilità limitata con fatturato annuo inferiore a un milione di euro e cinque dipendenti."
    ],
    "correct": 2,
    "exp": "I clienti professionali di diritto sono gli intermediari vigilati, investitori istituzionali e grandi imprese con precisi requisiti."
  },
  {
    "category": "Modulo 1: Quadro Normativo & MiFID II",
    "q": "Per la riclassificazione di un cliente retail a professionale 'su richiesta', quali criteri devono sussistere (almeno 2 su 3)?",
    "options": [
      "Sottoscrizione di una polizza vita Ramo I > 100k€, reddito annuo > 80k€ e assenza di debiti bancari pendenti.",
      "Patrimonio totale > 1 milione di euro, laurea in giurisprudenza ed esecuzione di almeno 50 operazioni all'anno.",
      "Frequenza di 5 operazioni al mese, possesso di quote di PMI innovative e superamento di un esame universitario.",
      "10 operazioni/trimestre significative, portafoglio strumenti/depositi > 500k€, lavoro nel settore finanziario > 1 anno."
    ],
    "correct": 3,
    "exp": "I 3 criteri: 10 operazioni a trimestre significative, portafoglio > 500.000€, esperienza professionale specifica > 1 anno (almeno 2)."
  },
  {
    "category": "Modulo 1: Quadro Normativo & MiFID II",
    "q": "Cosa impone la Product Governance di MiFID II in merito al 'Target Market' negativo?",
    "options": [
      "Segnalare alla Consob i singoli clienti che hanno acquistato titoli ad alto rischio nell'ultimo trimestre.",
      "Vietare la commercializzazione del prodotto a tutti i clienti con età anagrafica superiore a sessantacinque anni.",
      "Imporre la restituzione integrale del capitale investito qualora il benchmark registri perdite superiori al 5%.",
      "Identificare chiaramente la tipologia di clientela per la quale il prodotto non è considerato adatto o idoneo."
    ],
    "correct": 3,
    "exp": "Il target market negativo descrive il gruppo di clienti per i quali il prodotto non risponde alle caratteristiche o ai bisogni."
  },
  {
    "category": "Modulo 1: Quadro Normativo & MiFID II",
    "q": "Ai sensi della direttiva IDD, per i prodotti d'investimento assicurativi (IBIPs), il distributore deve:",
    "options": [
      "Trattenere commissioni di retrocessione senza dover fornire alcuna informativa trasparente sui costi.",
      "Agire con equità, onestà e professionalità per il miglior interesse del cliente, valutando l'adeguatezza.",
      "Escludere la possibilità di recesso contrattuale una volta trascorse le prime ventiquattro ore dalla firma.",
      "Garantire sempre un rendimento minimo annuale del capitale rivalutato in base all'inflazione Istat."
    ],
    "correct": 1,
    "exp": "L'IDD impone regole di condotta analoghe a MiFID II (adeguatezza, trasparenza e prevenzione dei conflitti d'interesse)."
  },
  {
    "category": "Modulo 1: Quadro Normativo & MiFID II",
    "q": "Il documento sintetico precontrattuale KID (Key Information Document) per i PRIIPs ha una lunghezza massima di:",
    "options": [
      "1 pagina riassuntiva redatta liberamente dall'ufficio marketing dell'intermediario senza vincoli di schema.",
      "10 pagine dettagliate comprensive del bilancio d'esercizio dell'emittente e della relazione di revisione.",
      "30 pagine con l'elenco analitico di tutti i titoli azionari e obbligazionari contenuti nel patrimonio del fondo.",
      "3 pagine in formato A4 standardizzato contenente indicatori sintetici di rischio, costi e scenari."
    ],
    "correct": 3,
    "exp": "Il KID dei PRIIPs è un documento standardizzato di massimo 3 facciate A4."
  },
  {
    "category": "Modulo 1: Quadro Normativo & MiFID II",
    "q": "La rendicontazione ex-post dei costi e oneri prevista da MiFID II deve essere inviata al cliente:",
    "options": [
      "Solo su esplicita richiesta scritta del cliente da inviare a mezzo raccomandata con ricevuta di ritorno.",
      "Almeno una volta all'anno, indicando i costi totali in valore monetario (€) e in percentuale (%).",
      "Con cadenza trimestrale obbligatoria, indicando esclusivamente le commissioni di performance del gestore.",
      "Esclusivamente qualora il valore del portafoglio titoli sia diminuito di oltre il dieci per cento nel periodo."
    ],
    "correct": 1,
    "exp": "La rendicontazione ex-post è annuale, personalizzata e deve riportare il totale costi in euro e percentuale."
  },
  {
    "category": "Modulo 1: Quadro Normativo & MiFID II",
    "q": "Nel collocamento fuori sede o a distanza di strumenti finanziari a clienti retail, il diritto di recesso:",
    "options": [
      "Può essere esercitato entro 7 giorni dalla sottoscrizione senza spese né corrispettivi per il cliente.",
      "Non è mai ammesso per i contratti aventi a oggetto quote di OICR aperti armonizzati negoziati su Borsa.",
      "È valido solo se l'investitore dimostra di aver subito una perdita di valore nei primi quindici giorni di borsa.",
      "Può essere esercitato entro 30 giorni lavorativi pagando una penale massima pari all'uno per cento del capitale."
    ],
    "correct": 0,
    "exp": "Art. 30 TUF: il collocamento fuori sede prevede il diritto di recesso entro 7 giorni con sospensione dell'efficacia."
  },
  {
    "category": "Modulo 1: Quadro Normativo & MiFID II",
    "q": "In base alla normativa antiriciclaggio (D.Lgs. 231/2007), l'adeguata verifica della clientela va effettuata:",
    "options": [
      "Una volta ogni cinque anni solo per i clienti titolari di cariche politiche e amministrative estere (PEP).",
      "Soltanto nel caso in cui il cliente effettui prelievi in contanti allo sportello superiori a tremila euro.",
      "Esclusivamente quando il cliente richiede un prestito chirografario di importo superiore a centomila euro.",
      "All'instaurazione di un rapporto continuativo, per operazioni occasionali > 15.000€ o in presenza di sospetti."
    ],
    "correct": 3,
    "exp": "L'adeguata verifica scatta all'apertura del rapporto, per operazioni sopra soglia (15k€) o se vi sono dubbi/sospetti."
  },
  {
    "category": "Modulo 1: Quadro Normativo & MiFID II",
    "q": "L'Arbitro per le Controversie Finanziarie (ACF) istituito presso la Consob ha competenza per richieste fino a:",
    "options": [
      "100.000 euro esclusivamente per controversie relative alla mancata concessione di mutui fondiari.",
      "50.000 euro limitatamente a contestazioni sul pagamento di dividendi azionari ordinari di società quotate.",
      "500.000 euro per violazione degli obblighi di informazione, diligenza, correttezza e trasparenza.",
      "1.000.000 di euro per qualsiasi tipologia di lite contrattuale o risarcimento del danno biologico."
    ],
    "correct": 2,
    "exp": "L'ACF decide controversie tra investitori retail e intermediari fino a un valore massimo di 500.000€."
  },
  {
    "category": "Modulo 1: Quadro Normativo & MiFID II",
    "q": "Chi vigila in Italia sulla trasparenza e correttezza dei comportamenti degli intermediari finanziari?",
    "options": [
      "La Consob (Commissione Nazionale per le Società e la Borsa).",
      "L'Antitrust (AGCM) in via esclusiva per ogni contratto di borsa.",
      "L'IVASS per tutti gli strumenti finanziari quotati a Piazza Affari.",
      "La Banca d'Italia per i soli requisiti di trasparenza pubblicitaria."
    ],
    "correct": 0,
    "exp": "La Consob vigila su trasparenza e correttezza degli intermediari, mentre Banca d'Italia vigila sulla stabilità patrimoniale."
  },
  {
    "category": "Modulo 1: Quadro Normativo & MiFID II",
    "q": "La disciplina del 'Bail-in' prevista dalla direttiva BRRD stabilisce che in caso di risoluzione bancaria:",
    "options": [
      "Lo Stato interviene con fondi pubblici a fondo perduto prima di toccare qualsiasi titolo obbligazionario emesso.",
      "I creditori subordinati sono interamente tutelati dal Fondo Interbancario di Tutela dei Depositi (FITD).",
      "Tutti i depositi bancari anche sotto i centomila euro sono immediatamente convertiti in azioni ordinarie.",
      "Le perdite ricadono su azionisti, obbligazionisti subordinati, bond senior e depositi sopra i 100.000€."
    ],
    "correct": 3,
    "exp": "Bail-in: gerarchia di assorbimento perdite (azioni -> bond subordinati -> bond senior -> depositi eccedenti 100k€)."
  },
  {
    "category": "Modulo 1: Quadro Normativo & MiFID II",
    "q": "Il Fondo Interbancario di Tutela dei Depositi (FITD) garantisce i depositi in conto corrente fino a:",
    "options": [
      "50.000 euro per i conti correnti e fino a mezzo milione di euro per i libretti di deposito al portatore.",
      "200.000 euro complessivi per ogni nucleo familiare indipendentemente dal numero di banche.",
      "100% dell'importo depositato senza alcun limite massimale per i clienti persone fisiche residenti.",
      "100.000 euro per depositante e per singolo istituto di credito aderente al fondo."
    ],
    "correct": 3,
    "exp": "La garanzia legale dei depositi bancari (FITD) copre fino a 100.000€ per depositante per istituto."
  },
  {
    "category": "Modulo 1: Quadro Normativo & MiFID II",
    "q": "Cosa si intende per 'Abuso di Informazioni Privilegiate' (Insider Trading)?",
    "options": [
      "La compravendita di titoli azionari effettuata da un investitore retail tramite un conto online estero.",
      "La diffusione di raccomandazioni di investimento basate esclusivamente su modelli di analisi tecnica grafica.",
      "L'utilizzo o comunicazione di notizie precise, non pubbliche e price-sensitive per compiere operazioni finanziarie.",
      "La pubblicazione tempestiva del bilancio d'esercizio certificato sul sito istituzionale della società."
    ],
    "correct": 2,
    "exp": "Insider Trading: sfruttare informazioni riservate (precise, non pubbliche, price sensitive) per trarre profitto su strumenti quotati."
  },
  {
    "category": "Modulo 1: Quadro Normativo & MiFID II",
    "q": "Cosa stabilisce l'obbligo di 'Best Execution' per gli intermediari negoziatori?",
    "options": [
      "Inoltrare gli ordini solo alle controparti che offrono le maggiori retrocessioni economiche all'intermediario.",
      "Eseguire gli ordini di acquisto solo ed esclusivamente sul mercato regolamentato principale del paese di residenza.",
      "Ottenere il miglior risultato possibile per il cliente considerando prezzo, costi, rapidità e probabilità di esecuzione.",
      "Garantire al cliente il rendimento positivo della transazione al netto di qualsiasi commissione bancaria applicata."
    ],
    "correct": 2,
    "exp": "La Best Execution impone di adottare tutte le misure ragionevoli per ottenere il miglior risultato complessivo (total consideration)."
  },
  {
    "category": "Modulo 1: Quadro Normativo & MiFID II",
    "q": "Un consulente finanziario autonomo (persona fisica) o società di consulenza (SCF):",
    "options": [
      "È iscritto nella medesima sezione dell'albo OCF riservata ai consulenti finanziari abilitati all'offerta fuori sede.",
      "Ha facoltà di commercializzare direttamente quote di fondi comuni percependo commissioni di ingresso.",
      "Può ricevere e detenere somme di denaro o strumenti finanziari di pertinenza dei propri clienti in custodia.",
      "Può prestare solo consulenza su base indipendente e non può percepire provvigioni o incentivi da emittenti."
    ],
    "correct": 3,
    "exp": "I consulenti autonomi e SCF sono remunerati solo a parcella dal cliente (fee-only) e non possono detenere fondi altrui."
  },
  {
    "category": "Modulo 1: Quadro Normativo & MiFID II",
    "q": "Nel caso di consulenza non indipendente, l'intermediario può trattenere incentivi (inducements) se:",
    "options": [
      "Migliorano la qualità del servizio al cliente, non violano l'obbligo di agire nel suo interesse e sono rendicontati.",
      "Il cliente ha firmato una clausola generale di rinuncia a qualsiasi forma di risarcimento contrattuale futuro.",
      "Vengono utilizzati per finanziare le campagne pubblicitarie e gli eventi promozionali dell'intermediario.",
      "L'importo annuale delle commissioni di retrocessione è inferiore al due per cento del controvalore collocato."
    ],
    "correct": 0,
    "exp": "Gli inducements nella consulenza non indipendente sono ammessi solo se aumentano la qualità del servizio e sono trasparenti."
  },
  {
    "category": "Modulo 1: Quadro Normativo & MiFID II",
    "q": "Quale tra i seguenti costituisce un OICR (Organismo di Investimento Collettivo del Risparmio)?",
    "options": [
      "Fondi comuni di investimento aperti e chiusi, SICAV (Società di Investimento a Capitale Variabile) e SICAF.",
      "Compagnie di assicurazione che stipulano esclusivamente polizze contro i danni da eventi atmosferici.",
      "Istituti di credito autorizzati all'emissione di moneta elettronica e alla concessione di fidi bancari.",
      "Società per azioni quotate sul listino industriale che producono e commercializzano beni di consumo."
    ],
    "correct": 0,
    "exp": "Gli OICR sono i fondi comuni, le SICAV e le SICAF con patrimonio autonomo gestito in monte."
  },
  {
    "category": "Modulo 1: Quadro Normativo & MiFID II",
    "q": "In una gestione di portafogli su base individuale, l'investitore:",
    "options": [
      "Riceve unicamente pareri non vincolanti senza che l'intermediario possa eseguire autonomamente alcuna operazione.",
      "Acquista quote di un fondo comune di investimento diventando titolare di una frazione indivisa del patrimonio.",
      "Affida la gestione del proprio patrimonio a un intermediario autorizzato che opera in base a linee guida vincolanti.",
      "Deve approvare preventivamente ogni singola operazione di acquisto e vendita prima della trasmissione al mercato."
    ],
    "correct": 2,
    "exp": "La gestione patrimoniale individuale conferisce un mandato discrezionale all'intermediario nei limiti del contratto."
  },
  {
    "category": "Modulo 1: Quadro Normativo & MiFID II",
    "q": "Cosa si intende per 'Cross-Selling' (vendita abbinata) di prodotti finanziari e assicurativi?",
    "options": [
      "La vendita simultanea di titoli azionari quotati su due borse valori internazionali con fusi orari differenti.",
      "La conversione automatica di un conto corrente bancario in un libretto di risparmio vincolato a cinque anni.",
      "L'offerta di un servizio finanziario congiuntamente a un altro prodotto o pacchetto, informando sui prezzi separati.",
      "La cessione di crediti deteriorati (NPL) da una banca commerciale a una società veicolo di cartolarizzazione."
    ],
    "correct": 2,
    "exp": "Il cross-selling è l'offerta combinata di più prodotti/servizi; l'intermediario deve informare se è possibile acquistarli separatamente."
  },
  {
    "category": "Modulo 1: Quadro Normativo & MiFID II",
    "q": "In caso di perdite pari o superiori al 10% in un portafoglio di gestione individuale o su posizioni a leva:",
    "options": [
      "Non è prevista alcuna comunicazione al cliente purché la perdita rientri nel benchmark di settore dichiarato.",
      "L'intermediario deve informare il cliente entro e non oltre la fine della giornata lavorativa (o successiva).",
      "Il gestore deve richiedere una cauzione integrativa in contanti pari ad almeno il venti per cento del capitale residuo.",
      "L'intermediario è obbligato per legge a liquidare immediatamente tutte le posizioni a mercato per stop-loss."
    ],
    "correct": 1,
    "exp": "Regola del 10% (MiFID II): notifica obbligatoria al cliente entro la fine del giorno lavorativo in cui la soglia è superata."
  },
  {
    "category": "Modulo 1: Quadro Normativo & MiFID II",
    "q": "La disciplina sul 'Market Abuse' (Regolamento UE 596/2014 - MAR) punisce:",
    "options": [
      "La richiesta di rimborso anticipato di quote di fondi comuni prima che siano trascorsi tre anni dall'ingresso.",
      "L'insider trading, la comunicazione illecita di informazioni privilegiate e la manipolazione del mercato.",
      "La mancata pubblicazione delle tariffe orarie applicate dai consulenti finanziari abilitati all'offerta fuori sede.",
      "L'emissione di obbligazioni con tasso di rendimento effettivo a scadenza inferiore al tasso d'inflazione programmato."
    ],
    "correct": 1,
    "exp": "La MAR punisce abusi di informazioni privilegiate, manipolazioni informative e operative dei mercati."
  },
  {
    "category": "Modulo 2: Strumenti Finanziari & Derivati",
    "q": "Se i tassi di mercato aumentano dell'1%, un bond con Duration Modificata di 5 anni subirà indicativamente:",
    "options": [
      "Un aumento del rendimento cedolare fisso pari a cinque punti.",
      "Nessun impatto se il titolo ha rating Investment Grade.",
      "Un incremento del valore di mercato pari a circa il 5%.",
      "Una variazione negativa del prezzo pari a circa il 5%."
    ],
    "correct": 3,
    "exp": "ΔP/P ≈ - Duration Modificata * Δy. Con DM=5 e Δy=+1%, ΔP/P ≈ -5%."
  },
  {
    "category": "Modulo 2: Strumenti Finanziari & Derivati",
    "q": "Quale tra le seguenti obbligazioni presenta la Duration di Macaulay più elevata a parità di scadenza e TRES?",
    "options": [
      "Uno Zero Coupon Bond (ZCB) che non stacca cedole fino alla scadenza finale.",
      "Un'obbligazione a tasso variabile indicizzata trimestralmente all'Euribor 3 mesi.",
      "Un'obbligazione strutturata step-up con cedole crescenti del 4% annuo.",
      "Un'obbligazione a tasso fisso con cedola annua dell'8% pagata semestralmente."
    ],
    "correct": 0,
    "exp": "Negli Zero Coupon Bond la Duration coincide esattamente con la vita residua ed è la massima possibile."
  },
  {
    "category": "Modulo 2: Strumenti Finanziari & Derivati",
    "q": "L'acquirente di un'opzione Put (Long Put):",
    "options": [
      "Si impegna incondizionatamente a consegnare titoli fisici al compratore alla data di regolamento.",
      "Incassa un premio assumendosi l'obbligo di acquistare il sottostante a qualsiasi prezzo di borsa.",
      "Paga un premio per acquisire il diritto di vendere il sottostante al prezzo strike entro la scadenza.",
      "Acquisisce il diritto di acquistare il sottostante sperando in un forte rialzo delle quotazioni."
    ],
    "correct": 2,
    "exp": "Long Put: acquisto della facoltà di vendere a strike price per proteggersi dal ribasso o speculare."
  },
  {
    "category": "Modulo 2: Strumenti Finanziari & Derivati",
    "q": "Cosa distingue i contratti Futures dai contratti Forward?",
    "options": [
      "I Forward sono standardizzati e regolati con margine giornaliero di compensazione (Mark-to-Market).",
      "I Futures sono contratti OTC privati e personalizzati privi di qualsiasi garanzia di adempimento.",
      "I Futures sono standardizzati, negoziati su mercati regolamentati e garantiti dalla Clearing House.",
      "I Forward eliminano completamente il rischio di controparte grazie all'intervento della banca centrale."
    ],
    "correct": 2,
    "exp": "Futures: mercati regolamentati con Clearing House e margini MTM. Forward: contratti bilaterali OTC."
  },
  {
    "category": "Modulo 2: Strumenti Finanziari & Derivati",
    "q": "Cosa indica una curva dei rendimenti invertita (tassi a breve superiori ai tassi a lungo)?",
    "options": [
      "Imminente rialzo dei tassi a lungo termine per compensare la svalutazione della moneta unica.",
      "Perfetta stabilità dei mercati monetari e assenza di rischi di credito per gli emittenti corporate.",
      "Aspettative degli operatori di un futuro rallentamento economico, recessione o tagli dei tassi ufficiali.",
      "Forte accelerazione della crescita economica e aspettative di inflazione elevata e prolungata."
    ],
    "correct": 2,
    "exp": "La curva invertita anticipa storicamente fasi di rallentamento/recessione e allentamento monetario."
  },
  {
    "category": "Modulo 2: Strumenti Finanziari & Derivati",
    "q": "La Convexity (convessità) di un'obbligazione è una misura che:",
    "options": [
      "Rappresenta il rapporto tra il valore di liquidazione anticipata e il valore nominale del titolo.",
      "Calcola il flusso cedolare netto annuale al netto dell'imposta sostitutiva sui titoli di debito.",
      "Misura la percentuale esatta di obbligazioni che entreranno in insolvenza nei successivi sei mesi.",
      "Migliora la stima della variazione di prezzo della duration per ampie oscillazioni dei tassi."
    ],
    "correct": 3,
    "exp": "La Convexity coglie la non-linearità del rapporto prezzo-rendimento dei titoli obbligazionari."
  },
  {
    "category": "Modulo 2: Strumenti Finanziari & Derivati",
    "q": "Un certificato a capitale condizionatamente protetto con 'Barriera Continua' (Americana):",
    "options": [
      "Garantisce sempre e comunque la restituzione del valore nominale indipendentemente dal mercato.",
      "Perde la protezione del capitale se il sottostante tocca la barriera in qualsiasi momento della sua vita.",
      "Verifica il rispetto della barriera solo ed esclusivamente alla data di valutazione finale a scadenza.",
      "Rimborsa il doppio del capitale investito qualora l'indice azionario registri una flessione del 20%."
    ],
    "correct": 1,
    "exp": "Barriera continua (americana): attiva ogni istante di negoziazione (intraday); se toccata, decade la protezione."
  },
  {
    "category": "Modulo 2: Strumenti Finanziari & Derivati",
    "q": "Un Exchange Traded Fund (ETF) a replica sintetica (swap-based) ottiene il rendimento del benchmark:",
    "options": [
      "Investendo il cento per cento del patrimonio in contratti future su materie prime agricole ed energetiche.",
      "Acquistando direttamente tutti i singoli titoli fisici che compongono l'indice nelle esatte percentuali.",
      "Depositando l'intero capitale in conti correnti infruttiferi vincolati presso la Banca Centrale Europea.",
      "Stipulando un contratto derivato di Total Return Swap con una controparte bancaria finanziaria."
    ],
    "correct": 3,
    "exp": "Replica sintetica: l'ETF usa un contratto Total Return Swap (TRS) con un intermediario garante."
  },
  {
    "category": "Modulo 2: Strumenti Finanziari & Derivati",
    "q": "Il venditore di un'opzione Call non coperta (Naked Short Call) è esposto a:",
    "options": [
      "Un profitto illimitato in caso di forte rialzo del titolo e una perdita fissa pari al valore strike.",
      "Una perdita massima esattamente quantificabile e pari alla metà del valore nominale del sottostante.",
      "Un profitto massimo limitato al premio incassato e una perdita potenziale teoricamente illimitata.",
      "Nessun rischio di perdita patrimoniale poiché il premio viene accreditato il giorno della stipula."
    ],
    "correct": 2,
    "exp": "Short Call scoperta: guadagno max = premio; perdita potenziale = illimitata se il sottostante sale all'infinito."
  },
  {
    "category": "Modulo 2: Strumenti Finanziari & Derivati",
    "q": "In un Interest Rate Swap (IRS) plain vanilla, la controparte 'Fixed Rate Payer':",
    "options": [
      "Paga un tasso di interesse fisso prestabilito e riceve un tasso variabile (es. Euribor) sul nozionale.",
      "Acquista il diritto di convertire il capitale nozionale in azioni ordinarie al termine di dieci anni.",
      "Incassa entrambi i tassi di interesse versando una commissione una tantum alla Clearing House.",
      "Paga un tasso variabile indicizzato all'inflazione e riceve una cedola fissa semestrale esente da tasse."
    ],
    "correct": 0,
    "exp": "Fixed Rate Payer: paga tasso fisso e riceve tasso variabile (usato per proteggersi dal rialzo dei tassi)."
  },
  {
    "category": "Modulo 2: Strumenti Finanziari & Derivati",
    "q": "Il rendimento effettivo a scadenza (TRES / YTM) di un'obbligazione a tasso fisso presuppone che:",
    "options": [
      "Il titolo sia detenuto fino a scadenza e le cedole siano reinvestite allo stesso tasso del TRES.",
      "Le cedole periodiche siano sempre depositate su un conto corrente a tasso di interesse pari a zero.",
      "L'emittente rimborsi il capitale con un premio addizionale del dieci per cento rispetto al nominale.",
      "Il prezzo di mercato del titolo rimanga perfettamente costante durante l'intera durata del prestito."
    ],
    "correct": 0,
    "exp": "Il TRES assume detenzione a scadenza e reinvestimento delle cedole al tasso interno di rendimento (TIR)."
  },
  {
    "category": "Modulo 2: Strumenti Finanziari & Derivati",
    "q": "Un'obbligazione callable attribuisce la facoltà di rimborso anticipato a favore di:",
    "options": [
      "L'emittente, che la eserciterà tipicamente quando i tassi di mercato scendono per rifinanziarsi a costi minori.",
      "L'autorità di vigilanza bancaria in caso di mancato superamento degli stress test patrimoniali europei.",
      "L'investitore, che la eserciterà quando i tassi di mercato salgono per acquistare titoli più redditizi.",
      "La società di gestione che detiene le quote del fondo per conto dei clienti retail sottoscrittori."
    ],
    "correct": 0,
    "exp": "Callable Bond: opzione a favore dell'emittente (call), esercitata quando i tassi calano."
  },
  {
    "category": "Modulo 2: Strumenti Finanziari & Derivati",
    "q": "Le azioni di risparmio si differenziano dalle azioni ordinarie principalmente perché:",
    "options": [
      "Garantiscono la restituzione del valore nominale a scadenza come un titolo obbligazionario senior.",
      "Attribuiscono doppio diritto di voto in assemblea straordinaria ma non possono percepire dividendi.",
      "Possono essere emesse da qualsiasi società a responsabilità limitata non quotata su mercati regolamentati.",
      "Sono prive del diritto di voto ma beneficiano di privilegi patrimoniali nella distribuzione degli utili."
    ],
    "correct": 3,
    "exp": "Azioni di risparmio (solo società quotate): niente diritto di voto, privilegi patrimoniali rafforzati."
  },
  {
    "category": "Modulo 2: Strumenti Finanziari & Derivati",
    "q": "Il rapporto Prezzo/Utili (Price/Earnings - P/E) di un titolo azionario esprime:",
    "options": [
      "La percentuale di utili netti che la società distribuisce sotto forma di dividendo agli azionisti (Payout).",
      "Quante volte l'utile netto unitario è contenuto nel prezzo di mercato dell'azione.",
      "Il rapporto tra il patrimonio netto contabile e il valore totale delle passività a lungo termine.",
      "La variazione percentuale del fatturato registrata rispetto al medesimo trimestre dell'anno precedente."
    ],
    "correct": 1,
    "exp": "P/E = Prezzo / Utile per azione (EPS). Misura quante volte il mercato valuta gli utili correnti."
  },
  {
    "category": "Modulo 2: Strumenti Finanziari & Derivati",
    "q": "Il Dividend Yield di un titolo azionario si calcola come:",
    "options": [
      "Rapporto tra l'utile netto complessivo dell'esercizio e il numero totale di azioni in circolazione.",
      "Differenza percentuale tra il prezzo massimo e il prezzo minimo registrati nel corso dell'anno.",
      "Percentuale di debito finanziario netto rispetto al margine operativo lordo (EBITDA).",
      "Rapporto tra il dividendo unitario annuo distribuito e il prezzo corrente di mercato dell'azione."
    ],
    "correct": 3,
    "exp": "Dividend Yield = Dividendo per azione / Prezzo dell'azione. Misura il rendimento cedolare dell'azione."
  },
  {
    "category": "Modulo 2: Strumenti Finanziari & Derivati",
    "q": "Nel mercato dei cambi (Forex), la quotazione 'EUR/USD = 1,10' indica che:",
    "options": [
      "Il dollaro si è apprezzato del dieci per cento rispetto alla moneta unica europea nel periodo.",
      "Occorrono 1,10 euro per acquistare 1 dollaro statunitense sul mercato dei cambi a pronti.",
      "Il tasso di interesse della Federal Reserve è superiore dell'1,10% rispetto a quello della BCE.",
      "Occorrono 1,10 dollari statunitensi per acquistare 1 euro (euro valuta base, dollaro valuta quotata)."
    ],
    "correct": 3,
    "exp": "EUR/USD = 1,10: 1 Euro (Base) = 1,10 Dollari (Quotata)."
  },
  {
    "category": "Modulo 2: Strumenti Finanziari & Derivati",
    "q": "In una posizione di 'Covered Call' (acquisto del sottostante e vendita di un'opzione Call out-of-the-money):",
    "options": [
      "L'investitore incassa il premio riducendo il prezzo di carico ma rinuncia a rialzi oltre lo strike.",
      "Si assume una posizione ribassista pura che trae profitto solo da violenti crolli delle quotazioni.",
      "L'investitore elimina totalmente qualsiasi rischio di perdita in caso di crollo a zero del sottostante.",
      "La posizione genera un rendimento infinito qualora il prezzo del titolo azionario salga del 100%."
    ],
    "correct": 0,
    "exp": "Covered Call: Long Stock + Short Call. Incassa il premio (yield enhancement), ma cappa il guadagno a strike."
  },
  {
    "category": "Modulo 2: Strumenti Finanziari & Derivati",
    "q": "Cosa rappresenta il 'Delta' (Δ) di un'opzione finanziaria?",
    "options": [
      "La perdita di valore temporale che l'opzione subisce con il passare di ogni singolo giorno (Theta).",
      "La variazione attesa del prezzo dell'opzione a fronte di una variazione unitaria del prezzo del sottostante.",
      "La sensibilità del prezzo dell'opzione rispetto alle variazioni della volatilità implicita (Vega).",
      "Il tasso di variazione del rendimento cedolare distribuito dal titolo azionario sottostante."
    ],
    "correct": 1,
    "exp": "Delta = d(Prezzo Opzione) / d(Prezzo Sottostante). Varia da 0 a 1 per Call, da -1 a 0 per Put."
  },
  {
    "category": "Modulo 2: Strumenti Finanziari & Derivati",
    "q": "Un'obbligazione 'Subordinata Tier 1' (Additional Tier 1 - AT1 / CoCo Bond):",
    "options": [
      "È garantita dal Fondo Interbancario di Tutela dei Depositi per qualsiasi perdita di capitale nominale.",
      "Non può mai subire perdite di valore nominale in quanto classificata come debito senior non garantito.",
      "Può prevedere la cancellazione delle cedole o la conversione in azioni al verificarsi di trigger patrimoniali.",
      "Ha priorità assoluta di rimborso rispetto a tutti i depositi e a tutti i titoli di Stato in portafoglio."
    ],
    "correct": 2,
    "exp": "I CoCo Bond (AT1) sono strumenti ibridi di capitale: assorbono perdite con svalutazione o conversione in equity."
  },
  {
    "category": "Modulo 2: Strumenti Finanziari & Derivati",
    "q": "Il 'Corso Secco' (Clean Price) di un'obbligazione corrisponde a:",
    "options": [
      "Il prezzo del titolo calcolato al netto del rateo di interesse maturato dall'ultima cedola.",
      "Il valore nominale di rimborso a scadenza maggiorato dell'imposta sostitutiva sulle plusvalenze.",
      "Il prezzo di emissione sul mercato primario decurtato delle commissioni di collocamento bancarie.",
      "Il prezzo complessivo effettivamente pagato dall'acquirente comprensivo del rateo cedolare (Tel Quel)."
    ],
    "correct": 0,
    "exp": "Corso Secco = Prezzo quotato senza rateo. Prezzo Tel Quel (Dirty Price) = Corso Secco + Rateo maturato."
  },
  {
    "category": "Modulo 2: Strumenti Finanziari & Derivati",
    "q": "La vendita allo scoperto (Short Selling) di azioni consente di ottenere un profitto quando:",
    "options": [
      "La società emittente delibera un aumento di capitale a titolo gratuito con emissione di warrant.",
      "Il prezzo dell'azione registra un forte rialzo superando i massimi storici dei precedenti cinque anni.",
      "Il prezzo del titolo azionario diminuisce sul mercato rispetto al prezzo di vendita iniziale.",
      "I tassi ufficiali di sconto della Banca Centrale Europea vengono aumentati di cinquanta punti base."
    ],
    "correct": 2,
    "exp": "Short selling: vendere a pronti titoli presi a prestito per riacquistarli a prezzo inferiore (profitto sul ribasso)."
  },
  {
    "category": "Modulo 2: Strumenti Finanziari & Derivati",
    "q": "Nel mercato monetario, il tasso 'Euribor' (Euro Interbank Offered Rate) rappresenta:",
    "options": [
      "Il tasso medio a cui primari istituti bancari europei si scambiano depositi interbancari non garantiti.",
      "Il rendimento minimo garantito sui conti di deposito postali e sui buoni fruttiferi dello Stato.",
      "Il tasso di cambio ufficiale tra la moneta unica europea e il paniere delle principali valute mondiali.",
      "Il tasso ufficiale al quale la Banca Centrale Europea finanzia le imprese industriali private a lungo termine."
    ],
    "correct": 0,
    "exp": "Euribor: tasso interbancario lettera non garantito per scadenze da 1 settimana a 12 mesi nell'area Euro."
  },
  {
    "category": "Modulo 2: Strumenti Finanziari & Derivati",
    "q": "Il tasso '€STR' (Euro Short-Term Rate) calcolato dalla BCE misura:",
    "options": [
      "Il rendimento annuo dei Titoli di Stato a scadenza trentennale emessi dalla Repubblica Federale Tedesca.",
      "Il costo del denaro sui prestiti a brevissimo termine (overnight) non garantiti tra banche nell'Eurozona.",
      "Il tasso di inflazione medio armonizzato per i beni alimentari ed energetici registrato dall'Eurostat.",
      "Il tasso fisso applicato sui contratti di mutuo ipotecario residenziale stipulati da giovani under 36."
    ],
    "correct": 1,
    "exp": "€STR: tasso overnight calcolato dalla BCE su transazioni effettive wholesale non garantite (sostituto di EONIA)."
  },
  {
    "category": "Modulo 2: Strumenti Finanziari & Derivati",
    "q": "Un certificato d'investimento 'Benchmark' (a replica lineare 1:1 privo di leva):",
    "options": [
      "Replica linearmente l'andamento del sottostante senza protezione del capitale né barriere protettive.",
      "Garantisce sempre un rendimento minimo del 5% annuo anche in caso di crollo del mercato azionario.",
      "Rimborsa il capitale solo se tutte le azioni del paniere rimangono sopra lo strike iniziale a scadenza.",
      "Moltiplica per tre la performance giornaliera dell'indice sottostante applicando una leva dinamica."
    ],
    "correct": 0,
    "exp": "Certificati Benchmark (Classe A ACEPI): strumenti a replica lineare 1:1 dell'attività sottostante senza cap né floor."
  },
  {
    "category": "Modulo 2: Strumenti Finanziari & Derivati",
    "q": "In caso di liquidazione di una società emittente, la gerarchia di rimborso (Seniority) prevede che:",
    "options": [
      "Gli azionisti ordinari abbiano priorità assoluta rispetto a tutti i titolari di obbligazioni bancarie.",
      "I creditori privilegiati e obbligazionisti senior siano rimborsati prima dei subordinati e degli azionisti.",
      "Tutti i creditori ricevano la medesima percentuale indipendentemente dalla natura del contratto firmato.",
      "I titolari di obbligazioni subordinate siano rimborsati prima dei titolari di conti correnti operativi."
    ],
    "correct": 1,
    "exp": "Gerarchia: Crediti senior/privilegiati -> Subordinati (Tier 2, Tier 1) -> Azioni di risparmio/privilegiate -> Azioni ordinarie."
  },
  {
    "category": "Modulo 3: Gestione di Portafoglio & Valutazione",
    "q": "La diversificazione secondo Markowitz riduce la varianza complessiva del portafoglio al massimo quando:",
    "options": [
      "Il coefficiente di correlazione (ρ) tra i titoli è pari a -1 (correlazione negativa perfetta).",
      "I titoli appartengono al medesimo settore industriale e presentano identico valore di capitalizzazione.",
      "Tutti gli strumenti hanno un coefficiente Beta superiore a 2 rispetto all'indice azionario globale.",
      "Il coefficiente di correlazione tra tutte le attività finanziarie è esattamente pari a +1."
    ],
    "correct": 0,
    "exp": "Con rho = -1 la riduzione della varianza è massima (è possibile annullare il rischio a parità di rendimento)."
  },
  {
    "category": "Modulo 3: Gestione di Portafoglio & Valutazione",
    "q": "La diversificazione internazionale e settoriale di un portafoglio azionario consente di:",
    "options": [
      "Azzerare completamente il rischio sistematico di mercato eliminando qualsiasi fluttuazione dei prezzi.",
      "Eliminare il rischio di cambio sulle valute estere senza necessità di stipulare contratti di copertura.",
      "Garantire un rendimento composto positivo annuale indipendente dall'andamento dell'economia mondiale.",
      "Eliminare quasi totalmente il rischio specifico (non sistematico) lasciando solo il rischio di mercato."
    ],
    "correct": 3,
    "exp": "La diversificazione riduce il rischio specifico (idiosincratico), ma non può cancellare il rischio sistematico (Beta)."
  },
  {
    "category": "Modulo 3: Gestione di Portafoglio & Valutazione",
    "q": "L'indice di Sharpe (Sharpe Ratio) misura l'efficienza di un portafoglio calcolando:",
    "options": [
      "L'extra-rendimento rispetto al tasso privo di rischio rapportato alla deviazione standard totale.",
      "La percentuale di operazioni chiuse in profitto dal gestore rispetto al totale delle transazioni.",
      "La differenza tra il rendimento del fondo comune e il rendimento medio del settore immobiliare.",
      "Il rendimento assoluto diviso per il coefficiente Beta calcolato rispetto al mercato di riferimento."
    ],
    "correct": 0,
    "exp": "Sharpe Ratio = (Rp - Rf) / sigma_p (rapporta l'extra-rendimento al rischio totale/volatilità)."
  },
  {
    "category": "Modulo 3: Gestione di Portafoglio & Valutazione",
    "q": "L'indice di Treynor (Treynor Ratio) si differenzia dallo Sharpe Ratio perché:",
    "options": [
      "Non tiene conto del tasso privo di rischio nella determinazione del premio di rendimento conseguito.",
      "Utilizza come misura di rischio la semivarianza dei soli rendimenti negativi registrati (Downside Risk).",
      "Rapporta l'extra-rendimento al rischio sistematico misurato dal Beta anziché alla volatilità totale.",
      "È applicabile esclusivamente ai titoli obbligazionari a tasso fisso con scadenza inferiore a due anni."
    ],
    "correct": 2,
    "exp": "Treynor Ratio = (Rp - Rf) / Beta_p (rapporta l'extra-rendimento al solo rischio sistematico)."
  },
  {
    "category": "Modulo 3: Gestione di Portafoglio & Valutazione",
    "q": "Un titolo azionario con Beta (β) pari a 0,70 si qualifica come:",
    "options": [
      "Un titolo perfettamente decorrelato che si muove sempre in direzione contraria all'indice di borsa.",
      "Un titolo difensivo, meno volatile del mercato (se il mercato varia dell'1%, il titolo varia dello 0,70%).",
      "Un titolo speculativo ad altissimo rischio che amplifica del settanta per cento i ribassi di borsa.",
      "Un titolo che garantisce una rivalutazione monetaria costante del settanta per cento in cinque anni."
    ],
    "correct": 1,
    "exp": "Beta < 1: titolo difensivo (meno reattivo delle oscillazioni dell'indice di mercato)."
  },
  {
    "category": "Modulo 3: Gestione di Portafoglio & Valutazione",
    "q": "L'Alpha di Jensen (Jensen's Alpha) positivo indica che il gestore:",
    "options": [
      "Ha ottenuto un rendimento inferiore a quello di un investimento privo di rischio a breve termine.",
      "Ha generato un extra-rendimento superiore a quello teorico previsto dal CAPM dato il rischio assunto.",
      "Ha aumentato il turnover di portafoglio generando commissioni di negoziazione per la banca.",
      "Ha replicato passivamente il benchmark di riferimento senza commettere errori di campionamento."
    ],
    "correct": 1,
    "exp": "Alpha > 0 indica che il gestore attivo ha sovraperformato il rendimento atteso dal modello CAPM."
  },
  {
    "category": "Modulo 3: Gestione di Portafoglio & Valutazione",
    "q": "La Security Market Line (SML) nel Capital Asset Pricing Model (CAPM) esprime la relazione tra:",
    "options": [
      "Il tasso di inflazione programmato e il livello dei tassi a lungo termine stabiliti dalla banca centrale.",
      "Il rendimento atteso di un singolo titolo o portafoglio e il suo rischio sistematico misurato dal Beta.",
      "La volatilità totale di un portafoglio efficiente e il suo orizzonte temporale di detenzione medio.",
      "Il dividendo distribuito dalle società quotate e il valore del patrimonio netto contabile aziendale."
    ],
    "correct": 1,
    "exp": "SML: E(Ri) = Rf + Beta * [E(Rm) - Rf]. Lega rendimento atteso e rischio sistematico (Beta)."
  },
  {
    "category": "Modulo 3: Gestione di Portafoglio & Valutazione",
    "q": "L'Information Ratio di un fondo a gestione attiva misura:",
    "options": [
      "Il rendimento lordo realizzato diviso per il tasso di inflazione ufficiale calcolato dall'Istat.",
      "Il rapporto tra l'extra-rendimento rispetto al benchmark e la Tracking Error Volatility (TEV).",
      "Il costo totale annuo trattenuto dalla società di gestione rispetto alla media dei fondi concorrenti.",
      "Il numero di report finanziari inviati ai clienti rispetto alle richieste di chiarimento pervenute."
    ],
    "correct": 1,
    "exp": "Information Ratio = (R_fondo - R_bench) / TEV. Misura l'efficienza della gestione attiva per unità di rischio attivo."
  },
  {
    "category": "Modulo 3: Gestione di Portafoglio & Valutazione",
    "q": "Il Maximum Drawdown di un fondo comune quantifica:",
    "options": [
      "Il guadagno percentuale massimo ottenuto dal miglior titolo presente nel portafoglio di gestione.",
      "Il numero massimo di giorni lavorativi necessari per eseguire il riscatto totale delle quote del fondo.",
      "La massima perdita percentuale registrata tra un picco massimo storico e il successivo punto di minimo.",
      "La commissione massima di incentivo che la società di gestione può prelevare nell'anno solare."
    ],
    "correct": 2,
    "exp": "Maximum Drawdown: misura la peggiore perdita cumulata subita dal portafoglio dal picco al fondo della discesa."
  },
  {
    "category": "Modulo 3: Gestione di Portafoglio & Valutazione",
    "q": "Nella Teoria di Portafoglio, l'introduzione di un'attività priva di rischio (Risk-Free Asset):",
    "options": [
      "Trasforma la frontiera efficiente curva in una retta tangente detta Capital Allocation Line (CAL).",
      "Aumenta la volatilità di tutti i portafogli azionari a causa dell'effetto leva finanziaria implicito.",
      "Rende impossibile qualsiasi combinazione di investimento per clienti con elevata propensione al rischio.",
      "Costringe l'investitore a detenere esclusivamente titoli di debito sovrani a brevissima scadenza."
    ],
    "correct": 0,
    "exp": "Con l'attività priva di rischio, la frontiera diventa la Capital Allocation Line (CAL), retta tangente al portafoglio di mercato."
  },
  {
    "category": "Modulo 3: Gestione di Portafoglio & Valutazione",
    "q": "Il fenomeno del 'Rebalancing' (ribilanciamento periodico) di portafoglio consiste in:",
    "options": [
      "Sostituire la totalità degli strumenti azionari con obbligazioni societarie ad alto rendimento (High Yield).",
      "Ripristinare i pesi percentuali originari delle asset class alterati dalle diverse performance di mercato.",
      "Vendere tutti i titoli in perdita alla fine dell'anno per azzerare l'imposta di bollo sugli estratti conto.",
      "Aumentare costantemente la quota di liquidità fino a raggiungere il cento per cento del patrimonio totale."
    ],
    "correct": 1,
    "exp": "Il ribilanciamento riporta il portafoglio ai pesi target definiti nell'Asset Allocation Strategica."
  },
  {
    "category": "Modulo 3: Gestione di Portafoglio & Valutazione",
    "q": "In finanza comportamentale, l'effetto 'Avversione alle Perdite' (Loss Aversion) descritto da Kahneman e Tversky indica che:",
    "options": [
      "Il dolore psicologico di una perdita è circa doppio rispetto al piacere provato per un guadagno equivalente.",
      "Gli investitori preferiscono vendere immediatamente i titoli in perdita conservando quelli in forte guadagno.",
      "La decisione di investire è guidata unicamente dal calcolo razionale e oggettivo delle probabilità matematiche.",
      "I risparmiatori anziani accettano livelli di rischio finanziario superiori rispetto ai giovani investitori."
    ],
    "correct": 0,
    "exp": "Loss Aversion: la disutilità di una perdita è psicologicamente pari a circa 2-2.5 volte l'utilità di un pari guadagno."
  },
  {
    "category": "Modulo 3: Gestione di Portafoglio & Valutazione",
    "q": "Il 'Disposition Effect' (effetto disposizione) induce gli investitori a:",
    "options": [
      "Investire l'intero patrimonio mobiliare esclusivamente in titoli azionari del proprio paese di residenza.",
      "Diversificare eccessivamente il portafoglio acquistando quote di centinaia di fondi comuni identici.",
      "Vendere troppo presto i titoli in guadagno e mantenere troppo a lungo i titoli in perdita sperando nel recupero.",
      "Delegare interamente le scelte di investimento a consulenti finanziari senza leggere i prospetti informativi."
    ],
    "correct": 2,
    "exp": "Disposition Effect: propensione a liquidare i titoli vincenti (ride the winners) e trattenere quelli perdenti (hold losers)."
  },
  {
    "category": "Modulo 3: Gestione di Portafoglio & Valutazione",
    "q": "La distorsione comportamentale dell''Home Bias' consiste nella tendenza a:",
    "options": [
      "Ritenere che i tassi di interesse futuri saranno sempre identici alla media registrata negli ultimi dieci anni.",
      "Custodire il proprio denaro contante presso la propria abitazione senza depositarlo in banca.",
      "Sovrappesare sistematicamente gli investimenti in titoli del proprio paese domestico rispetto a quelli esteri.",
      "Acquistare esclusivamente immobili residenziali rifiutando qualsiasi forma di investimento mobiliare."
    ],
    "correct": 2,
    "exp": "Home Bias: preferenza distorta per titoli nazionali considerati erroneamente più familiari e meno rischiosi."
  },
  {
    "category": "Modulo 3: Gestione di Portafoglio & Valutazione",
    "q": "Il Time-Weighted Rate of Return (TWRR) è il metodo corretto per misurare:",
    "options": [
      "Il rendimento personale dell'investitore tenendo conto dell'esatto momento in cui ha versato denaro (MWRR).",
      "L'abilità del gestore neutralizzando l'effetto distorsivo dei flussi di liquidità in entrata e uscita del cliente.",
      "Il costo percentuale totale delle imposte fiscali pagate sulle plusvalenze realizzate nel corso dell'anno.",
      "La velocità media con cui la banca depositaria esegue il regolamento delle compravendite azionarie."
    ],
    "correct": 1,
    "exp": "Il TWRR scompone i sottoperiodi escludendo l'impatto dei versamenti/riscatti (usato per valutare il gestore)."
  },
  {
    "category": "Modulo 3: Gestione di Portafoglio & Valutazione",
    "q": "Il Money-Weighted Rate of Return (MWRR / TIR) misura:",
    "options": [
      "Il rendimento effettivo conseguito dal cliente tenendo conto dell'importo e del timing dei flussi finanziari.",
      "Il tasso medio di inflazione registrato nei singoli paesi in cui il fondo comune ha investito il capitale.",
      "La performance pura della strategia del gestore prescindendo dai versamenti o riscatti effettuati dal cliente.",
      "Il rapporto tra le commissioni di gestione annue e il patrimonio totale amministrato dall'intermediario."
    ],
    "correct": 0,
    "exp": "Il MWRR è il TIR (Tasso Interno di Rendimento) del portafoglio: riflette le decisioni di timing e importi del cliente."
  },
  {
    "category": "Modulo 3: Gestione di Portafoglio & Valutazione",
    "q": "Cosa si intende per 'Smart Beta' o Factor Investing nelle strategie di gestione?",
    "options": [
      "Strategie basate su indici ponderati per fattori sistematici (es. Value, Momentum, Quality, Low Volatility).",
      "La compravendita ad altissima frequenza (HFT) eseguita da algoritmi su valute non regolamentate.",
      "L'utilizzo esclusivo di consulenti finanziari dotati di certificazioni professionali internazionali EFPA.",
      "L'investimento in obbligazioni bancarie a tasso variabile con floor garantito e cap prefissato."
    ],
    "correct": 0,
    "exp": "Smart Beta: combina gestione attiva e passiva ponderando i titoli per fattori noti (Value, Size, Momentum, Quality)."
  },
  {
    "category": "Modulo 3: Gestione di Portafoglio & Valutazione",
    "q": "Nel modello di Black-Litterman per l'asset allocation, i rendimenti di equilibrio di mercato vengono integrati con:",
    "options": [
      "L'elenco dei dividendi distribuiti da tutte le società quotate nell'indice S&P 500 americano.",
      "I dati storici sui tassi di cambio delle valute emergenti registrati negli ultimi cinquant'anni.",
      "Il valore contabile di bilancio delle riserve auree custodite presso le banche centrali nazionali.",
      "Le viste soggettive (views) dell'investitore o analista ponderate per il rispettivo livello di confidenza."
    ],
    "correct": 3,
    "exp": "Black-Litterman combina i rendimenti di equilibrio di mercato (CAPM inverso) con le views dell'analista."
  },
  {
    "category": "Modulo 3: Gestione di Portafoglio & Valutazione",
    "q": "La 'Duration Gap Analysis' utilizzata dagli istituti bancari serve a valutare:",
    "options": [
      "La quota di mercato detenuta dalla banca nel collocamento di polizze vita rispetto ai concorrenti.",
      "La differenza percentuale tra il tasso di inflazione programmato e il tasso di rendimento dei depositi.",
      "La sensibilità del valore economico del patrimonio netto bancario al variare dei tassi di interesse.",
      "Il numero medio di giorni lavorativi necessari per erogare un mutuo ipotecario a una famiglia retail."
    ],
    "correct": 2,
    "exp": "Duration Gap: misura il disallineamento temporale tra attivo e passivo bancario e l'esposizione al rischio tasso."
  },
  {
    "category": "Modulo 3: Gestione di Portafoglio & Valutazione",
    "q": "Il Sortino Ratio differisce dallo Sharpe Ratio poiché alla base del calcolo del rischio:",
    "options": [
      "Considera esclusivamente la volatilità dei rendimenti negativi (Downside Deviation / semivarianza).",
      "Utilizza il Beta di mercato come unica variabile esplicativa della rischiosità dell'investimento.",
      "Elimina il tasso privo di rischio e divide il rendimento per il coefficiente di correlazione settoriale.",
      "Rapporta il guadagno totale alle commissioni di overperformance pagate dall'investitore al gestore."
    ],
    "correct": 0,
    "exp": "Sortino Ratio = (Rp - Target) / Downside Deviation (penalizza solo la volatilità negativa/dannosa)."
  },
  {
    "category": "Modulo 3: Gestione di Portafoglio & Valutazione",
    "q": "Un portafoglio composto da 2 titoli perfettamente decorrelati (ρ = 0) con pesi uguali e stessa volatilità (σ):",
    "options": [
      "Raddoppia la propria volatilità complessiva rispetto a quella dei singoli titoli che lo compongono.",
      "Presenta una volatilità complessiva pari a σ diviso radice di 2 (circa il 30% in meno della singola volatilità).",
      "Presenta una volatilità esattamente pari a zero azzerando completamente qualsiasi rischio di oscillazione.",
      "Mantiene inalterata la volatilità che resta identica a quella di ciascuno dei due titoli presi singolarmente."
    ],
    "correct": 1,
    "exp": "Con rho = 0 e pesi uguali: sigma_p = sigma / sqrt(2) ≈ 0,707 * sigma (riduzione del 29,3% del rischio)."
  },
  {
    "category": "Modulo 3: Gestione di Portafoglio & Valutazione",
    "q": "L'analisi dello 'Stile di Gestione' (Style Analysis di William Sharpe) determina:",
    "options": [
      "La correttezza formale della documentazione legale depositata presso il registro delle imprese.",
      "L'impatto dei costi pubblicitari sul valore della quota unitaria del fondo comune di investimento.",
      "L'esposizione effettiva del fondo a diverse classi di attivo mediante regressione dei rendimenti storici.",
      "Il livello di gradimento commerciale espresso dai clienti attraverso questionari di soddisfazione periodici."
    ],
    "correct": 2,
    "exp": "La Returns-Based Style Analysis di Sharpe identifica la composizione effettiva del portafoglio tramite regressione su indici."
  },
  {
    "category": "Modulo 3: Gestione di Portafoglio & Valutazione",
    "q": "In un piano di accumulo del capitale (PAC), l'investimento periodico costante di somme uguali (Dollar Cost Averaging):",
    "options": [
      "Consente di ottenere l'esenzione totale e permanente dall'imposta sostitutiva sulle plusvalenze del 26%.",
      "Garantisce l'azzeramento del rischio di credito dell'emittente per l'intero periodo di versamento.",
      "Impedisce al patrimonio di subire qualsiasi fluttuazione negativa durante le fasi ribassiste di mercato.",
      "Permette di acquistare più quote quando i prezzi scendono e meno quote quando salgono, mediando il prezzo."
    ],
    "correct": 3,
    "exp": "Il PAC sfrutta il Dollar Cost Averaging: acquista più quote a prezzi bassi e meno a prezzi alti, mediando il carico."
  },
  {
    "category": "Modulo 3: Gestione di Portafoglio & Valutazione",
    "q": "La diversificazione è definita da Harry Markowitz come 'l'unico pasto gratis in finanza' perché:",
    "options": [
      "Consente di abbattere il rischio complessivo di portafoglio senza sacrificare il rendimento atteso atteso.",
      "Permette di non pagare alcuna commissione di gestione agli intermediari e alle società prodotto.",
      "Elimina la necessità di monitorare l'evoluzione dei mercati finanziari e le scelte dei gestori.",
      "Assicura la rivalutazione automatica del capitale al tasso di inflazione reale per legge."
    ],
    "correct": 0,
    "exp": "La diversificazione riduce la varianza (rischio) a parità di rendimento atteso ponderato."
  },
  {
    "category": "Modulo 3: Gestione di Portafoglio & Valutazione",
    "q": "Il 'Tracking Error' di un fondo indicizzato misura:",
    "options": [
      "L'importo delle commissioni di custodia applicate dalla banca depositaria per la tenuta del conto.",
      "Il tempo necessario per eseguire la riconciliazione contabile delle operazioni di compravendita.",
      "La differenza puntuale tra il rendimento registrato dal fondo e quello registrato dal benchmark.",
      "La quota di titoli obbligazionari societari convertiti forzosamente in azioni dell'emittente."
    ],
    "correct": 2,
    "exp": "Tracking Error = R_fondo - R_benchmark. La deviazione standard di tale differenza è la Tracking Error Volatility (TEV)."
  },
  {
    "category": "Modulo 4: Fiscalità, Previdenza & ESG",
    "q": "L'aliquota di imposta sostitutiva applicata sugli interessi e plusvalenze dei Titoli di Stato italiani è:",
    "options": [
      "12,50%, applicata anche ai titoli governativi di paesi inclusi nella cosiddetta White List.",
      "26,00%, identica all'aliquota ordinaria che colpisce azioni societarie, dividendi e derivati.",
      "0,00%, essendo i titoli di debito pubblico totalmente esenti da qualsiasi imposizione fiscale.",
      "20,00%, con possibilità di detrarre interamente le spese bancarie sostenute per la custodia."
    ],
    "correct": 0,
    "exp": "I Titoli di Stato ed equiparati (White List) sono tassati con l'aliquota agevolata del 12,50% (anziché 26%)."
  },
  {
    "category": "Modulo 4: Fiscalità, Previdenza & ESG",
    "q": "Le minusvalenze da capital gain possono essere compensate fiscalmente:",
    "options": [
      "Senza alcun limite temporale di scadenza fino a totale esaurimento del credito di imposta maturato.",
      "Con qualsiasi reddito da capitale, inclusi dividendi azionari e cedole di obbligazioni ordinarie.",
      "Direttamente dall'imposta IRPEF dovuta sui redditi da lavoro dipendente o pensione di vecchiaia.",
      "Esclusivamente con plusvalenze qualificate come 'Redditi Diversi' entro i successivi 4 anni solari."
    ],
    "correct": 3,
    "exp": "Minusvalenze (Redditi Diversi) si compensano solo con plusvalenze (Redditi Diversi) entro i 4 anni successivi."
  },
  {
    "category": "Modulo 4: Fiscalità, Previdenza & ESG",
    "q": "I contributi versati a forme di previdenza complementare sono deducibili dal reddito IRPEF fino a:",
    "options": [
      "5.164,57 euro annui (compresi i contributi del datore di lavoro, con esclusione del TFR).",
      "Un importo illimitato senza alcun tetto massimo prefissato dalla normativa tributaria vigente.",
      "3.000,00 euro annui calcolati al lordo delle commissioni di caricamento e delle spese di iscrizione.",
      "10.000,00 euro annui per i dipendenti del settore privato e fino a ventimila euro per i commercianti."
    ],
    "correct": 0,
    "exp": "Plafond di deducibilità annuale per la previdenza complementare: 5.164,57€ (il TFR non concorre)."
  },
  {
    "category": "Modulo 4: Fiscalità, Previdenza & ESG",
    "q": "La prestazione pensionistica complementare (rendita o capitale) è soggetta a ritenuta fiscale con aliquota:",
    "options": [
      "Ordinaria ad aliquota progressiva IRPEF applicata sullo scaglione di reddito più elevato del cliente.",
      "Del 15%, riducibile dello 0,30% per ogni anno di iscrizione oltre il 15° fino a un minimo del 9%.",
      "Fissa del ventisei per cento su tutto l'importo lordo liquidato comprensivo del capitale conferito.",
      "Pari a zero per cento se la prestazione viene richiesta interamente sotto forma di rendita vitalizia."
    ],
    "correct": 1,
    "exp": "Tassazione finale agevolata del 15%, che scende fino al 9% dopo 35 anni di anzianità (0,30% all'anno dal 16°)."
  },
  {
    "category": "Modulo 4: Fiscalità, Previdenza & ESG",
    "q": "Nel Regolamento europeo SFDR (2019/2088), i fondi d'investimento 'Articolo 9' (Dark Green):",
    "options": [
      "Promuovono caratteristiche ambientali e sociali generiche senza avere un target sostenibile dedicato (Art. 8).",
      "Non integrano alcun tipo di fattore ESG nel processo di selezione dei titoli in portafoglio (Art. 6).",
      "Investono esclusivamente in titoli di Stato di paesi emergenti con rating creditizio High Yield.",
      "Hanno come obiettivo vincolante e principale investimenti sostenibili misurabili e verificabili."
    ],
    "correct": 3,
    "exp": "Art. 9 (Dark Green): fondi che hanno come obiettivo esplicito investimenti sostenibili."
  },
  {
    "category": "Modulo 4: Fiscalità, Previdenza & ESG",
    "q": "Il principio DNSH (Do No Significant Harm) nella Tassonomia Europea delle attività sostenibili impone che:",
    "options": [
      "Tutti i titoli presenti nel portafoglio di gestione debbano distribuire dividendi crescenti ogni anno.",
      "L'attività che contribuisce a un obiettivo ambientale non deve arrecare danno significativo agli altri 5.",
      "I prodotti finanziari sostenibili debbano essere commercializzati solo a investitori professionali.",
      "Le aziende emittenti debbano ridurre i propri costi operativi di almeno il cinquanta per cento in tre anni."
    ],
    "correct": 1,
    "exp": "DNSH (Do No Significant Harm): nessun danno significativo a nessuno degli altri 5 obiettivi ambientali UE."
  },
  {
    "category": "Modulo 4: Fiscalità, Previdenza & ESG",
    "q": "I Piani Individuali di Risparmio (PIR) ordinari prevedono l'esenzione da imposte di capital gain se:",
    "options": [
      "Il patrimonio è investito al cento per cento in azioni di multinazionali statunitensi ad alta tecnologia.",
      "I titoli sono detenuti per almeno 5 anni e rispettano i vincoli di investimento nelle imprese italiane.",
      "L'investimento è rimborsato entro sei mesi reinvestendo il capitale in contratti di swap sui cambi.",
      "Il sottoscrittore versa almeno centomila euro all'anno su un conto vincolato a tasso variabile."
    ],
    "correct": 1,
    "exp": "PIR Ordinari: detenzione min. 5 anni, max 40k€/anno (200k€ totali), 70% in aziende italiane/UE con stabile organizzazione in Italia."
  },
  {
    "category": "Modulo 4: Fiscalità, Previdenza & ESG",
    "q": "L'iscritto a una forma pensionistica complementare può richiedere un'anticipazione fino al 75%:",
    "options": [
      "Esclusivamente dopo dieci anni di iscrizione per acquistare un'autovettura nuova di classe ecologica.",
      "In qualsiasi momento per spese sanitarie straordinarie a seguito di gravissime situazioni per sé e familiari.",
      "In qualsiasi momento e senza alcuna motivazione documentata fino a un importo massimo di ventimila euro.",
      "Solo dopo il compimento dei sessantacinque anni di età qualora sia ancora assunto con contratto part-time."
    ],
    "correct": 1,
    "exp": "Spese sanitarie gravissime: anticipazione fino al 75% in qualsiasi momento (tassata al 15%-9%)."
  },
  {
    "category": "Modulo 4: Fiscalità, Previdenza & ESG",
    "q": "La Rendita Integrativa Temporanea Anticipata (R.I.T.A.) può essere richiesta dal lavoratore che:",
    "options": [
      "Sia ancora regolarmente occupato e desideri raddoppiare la retribuzione netta mensile percepita.",
      "Abbia subito un declassamento professionale all'interno dell'organigramma aziendale del datore.",
      "Cessi l'attività lavorativa e maturi l'età per la pensione di vecchiaia entro i successivi 5 anni (o 10 se inoccupato).",
      "Abbia maturato almeno due anni di contribuzione e decida di trasferire la residenza fiscale all'estero."
    ],
    "correct": 2,
    "exp": "RITA: anticipo della pensione complementare fino a 5 anni (o 10 se inoccupato da oltre 24 mesi) prima della vecchiaia."
  },
  {
    "category": "Modulo 4: Fiscalità, Previdenza & ESG",
    "q": "L'imposta di bollo sui prodotti e strumenti finanziari (quadro patrimoniale) in Italia è pari a:",
    "options": [
      "0,50% semestrale applicato unicamente sui conti correnti bancari con giacenza superiore a cinquemila euro.",
      "1,00% annuo calcolato esclusivamente sulle plusvalenze nette realizzate nell'anno solare precedente.",
      "0,20% annuo (2 per mille) calcolato sul valore di mercato complessivo degli strumenti detenuti a fine periodo.",
      "Un importo fisso pari a 34,20 euro indipendentemente dall'ammontare del patrimonio investito in titoli."
    ],
    "correct": 2,
    "exp": "L'imposta di bollo sulle attività finanziarie è dello 0,20% annuo sul controvalore di mercato."
  },
  {
    "category": "Modulo 4: Fiscalità, Previdenza & ESG",
    "q": "Quale regime fiscale consente la compensazione immediata tra minusvalenze e plusvalenze nel periodo?",
    "options": [
      "Il Regime del Risparmio Gestito (imposta applicata sul risultato complessivo maturato della gestione).",
      "Nessun regime fiscale italiano consente la compensazione tra diverse posizioni in strumenti finanziari.",
      "Il Regime del Risparmio Amministrato applicato su conti correnti monointestati di banche estere.",
      "Il Regime della Dichiarazione (Quadro RT del Modello Redditi) senza dover conservare documentazione."
    ],
    "correct": 0,
    "exp": "Nel Risparmio Gestito (gestioni patrimoniali) la tassazione è sul maturato e compensa redditi di capitale e diversi."
  },
  {
    "category": "Modulo 4: Fiscalità, Previdenza & ESG",
    "q": "Nel Regime del Risparmio Amministrato, l'intermediario finanziario:",
    "options": [
      "Calcola le imposte sul risultato complessivo maturato a fine anno anziché su quello effettivamente realizzato.",
      "Trattiene le imposte solo al momento della chiusura definitiva del rapporto di conto corrente bancario.",
      "Obbliga il cliente a compilare personalmente il Quadro RT della dichiarazione annuale dei redditi.",
      "Agisce come sostituto d'imposta, calcolando e versando le ritenute fiscali dovute per conto del cliente."
    ],
    "correct": 3,
    "exp": "Risparmio Amministrato: l'intermediario fa da sostituto d'imposta su ogni plusvalenza realizzata (anonimato fiscale)."
  },
  {
    "category": "Modulo 4: Fiscalità, Previdenza & ESG",
    "q": "I proventi derivanti dalla partecipazione a Fondi Comuni d'investimento e ETF aperti armonizzati sono considerati:",
    "options": [
      "Completamente esenti da tassazione qualora il fondo comune sia denominato in valuta straniera.",
      "'Redditi Diversi' e pertanto possono essere liberamente utilizzati per recuperare pregresse minusvalenze.",
      "'Redditi da Lavoro Assimilato' soggetti alle aliquote progressive IRPEF e alle addizionali regionali.",
      "'Redditi di Capitale' (tassati al 26% o 12,5% per la quota White List) e non possono compensare minusvalenze."
    ],
    "correct": 3,
    "exp": "I guadagni da fondi ed ETF sono Redditi di Capitale (non compensano minusvalenze pregresse, che sono Redditi Diversi)."
  },
  {
    "category": "Modulo 4: Fiscalità, Previdenza & ESG",
    "q": "Le polizze assicurative vita di Ramo I (rivalutabili collegate a Gestioni Separate):",
    "options": [
      "Offrono la garanzia del capitale investito e la tassazione dei rendimenti differita al momento del riscatto.",
      "Hanno rendimenti calcolati esclusivamente sull'andamento delle azioni tecnologiche del mercato Nasdaq.",
      "Sono soggette a un'imposta di successione del dieci per cento senza alcuna franchigia di legge.",
      "Espongono il sottoscrittore al rischio totale di perdita del capitale investito in fondi speculativi."
    ],
    "correct": 0,
    "exp": "Ramo I: gestione separata a costo storico, garanzia di capitale, esenzione da imposta di successione e differimento fiscale."
  },
  {
    "category": "Modulo 4: Fiscalità, Previdenza & ESG",
    "q": "Le polizze assicurative vita di Ramo III (Unit Linked):",
    "options": [
      "Non possono mai essere riscattate prima che siano trascorsi almeno venti anni dalla sottoscrizione.",
      "Sono coperte integralmente dal Fondo Interbancario di Tutela dei Depositi fino a centomila euro.",
      "Garantiscono sempre un tasso di interesse fisso minimo del 4% annuo rivalutato al costo della vita.",
      "Hanno prestazioni direttamente collegate al valore di quote di OICR o indici, con rischio a carico dell'assicurato."
    ],
    "correct": 3,
    "exp": "Unit-Linked (Ramo III): il rischio finanziario di mercato è a carico del contraente/assicurato."
  },
  {
    "category": "Modulo 4: Fiscalità, Previdenza & ESG",
    "q": "Il capitale liquidato ai beneficiari di una polizza vita in caso di morte dell'assicurato è:",
    "options": [
      "Tassato con le aliquote ordinarie IRPEF progressive come reddito percepito dagli eredi legittimi.",
      "Soggetto a una ritenuta straordinaria del venti per cento da versare entro trenta giorni dall'evento.",
      "Inserito obbligatoriamente nell'attivo ereditario e decurtato delle franchigie di successione.",
      "Completamente esente dall'imposta sulle successioni ed esente da IRPEF per la quota demografica di rischio."
    ],
    "correct": 3,
    "exp": "Le polizze vita non rientrano nell'asse ereditario: esenti da imposta di successione ed esenti IRPEF per la componente caso morte."
  },
  {
    "category": "Modulo 4: Fiscalità, Previdenza & ESG",
    "q": "I 'Green Bond' (obbligazioni verdi) sono titoli di debito emessi per:",
    "options": [
      "Consentire all'emittente di non rimborsare il capitale qualora l'indice azionario di settore scenda.",
      "Finanziare l'acquisto di quote azionarie di società operanti nell'estrazione di combustibili fossili.",
      "Garantire la distribuzione di cedole fisse raddoppiate rispetto ai titoli di debito convenzionali.",
      "Finanziare o rifinanziare esclusivamente progetti con un impatto ambientale positivo certificato."
    ],
    "correct": 3,
    "exp": "Green Bond: i proventi (use of proceeds) sono vincolati al finanziamento di progetti ambientali certificati (Green Bond Principles)."
  },
  {
    "category": "Modulo 4: Fiscalità, Previdenza & ESG",
    "q": "L'integrazione delle preferenze di sostenibilità (ESG) nel questionario di profilatura MiFID II impone di raccogliere:",
    "options": [
      "Se il cliente desidera investire in prodotti conformi a Tassonomia, SFDR (Art. 8/9) o che considerano i PAI.",
      "La copia delle ricevute di pagamento delle donazioni benefiche effettuate dal cliente negli ultimi tre anni.",
      "L'impegno scritto del cliente a non utilizzare automobili con motore endotermico per la durata del contratto.",
      "Il consenso a convertire automaticamente tutti i risparmi in titoli azionari di società del settore solare."
    ],
    "correct": 0,
    "exp": "Aggiornamento MiFID II (2022): obbligo di indagare le preferenze ESG (Tassonomia, SFDR art. 8/9, PAI - Principali Impatti Negativi)."
  },
  {
    "category": "Modulo 4: Fiscalità, Previdenza & ESG",
    "q": "Cosa si intende per PAI (Principal Adverse Impacts) nella rendicontazione di sostenibilità europea?",
    "options": [
      "I principali impatti negativi che le decisioni di investimento producono sui fattori di sostenibilità ESG.",
      "I costi commissionali addizionali richiesti per la custodia di titoli azionari a basso impatto carbonico.",
      "Le sanzioni pecuniarie applicate dalla Consob alle società che non pubblicano il rendiconto trimestrale.",
      "Le perdite patrimoniali massime che un fondo sostenibile può registrare durante una crisi bancaria."
    ],
    "correct": 0,
    "exp": "PAI: gli effetti negativi rilevanti delle decisioni di investimento su ambiente, diritti umani, lotta alla corruzione e società."
  },
  {
    "category": "Modulo 4: Fiscalità, Previdenza & ESG",
    "q": "La strategia d'investimento sostenibile di tipo 'Best-in-Class' consiste nel:",
    "options": [
      "Investire esclusivamente nella società con la più alta capitalizzazione di borsa del mercato statunitense.",
      "Selezionare le aziende leader nella gestione delle tematiche ESG all'interno di ciascun settore economico.",
      "Escludere a priori la totalità delle aziende appartenenti al comparto industriale e manifatturiero.",
      "Acquistare quote di fondi che applicano le commissioni di gestione più basse rispetto alla concorrenza."
    ],
    "correct": 1,
    "exp": "Best-in-Class: seleziona i migliori emittenti sotto il profilo ESG all'interno di ogni singolo settore di appartenenza."
  },
  {
    "category": "Modulo 4: Fiscalità, Previdenza & ESG",
    "q": "La strategia di 'Esclusione' (Negative Screening) negli investimenti sostenibili prevede di:",
    "options": [
      "Rifiutare l'apertura di rapporti di conto corrente a clienti che non possiedono certificazioni ecologiche.",
      "Escludere emittenti coinvolti in settori controversi quali armi controverse, tabacco, pornografia o carbone.",
      "Vendere tempestivamente qualsiasi titolo azionario che registri una flessione temporanea dei dividendi.",
      "Escludere tutti i titoli obbligazionari sovrani emessi da paesi membri dell'Unione Europea."
    ],
    "correct": 1,
    "exp": "Esclusione: filtro negativo su settori o comportamenti non etici/dannosi (armi, armi di distruzione di massa, tabacco, carbone)."
  },
  {
    "category": "Modulo 4: Fiscalità, Previdenza & ESG",
    "q": "Nel sistema pensionistico pubblico italiano, il metodo di calcolo 'Contributivo' determina la pensione in base a:",
    "options": [
      "Un importo fisso stabilito annualmente dal parlamento uguale per tutti i cittadini residenti in Italia.",
      "La media degli stipendi percepiti negli ultimi cinque anni di servizio prima del collocamento a riposo.",
      "Il valore di mercato delle riserve auree e degli immobili di proprietà dell'istituto nazionale di previdenza.",
      "I contributi effettivamente versati nell'intera vita lavorativa moltiplicati per il coefficiente di trasformazione."
    ],
    "correct": 3,
    "exp": "Metodo contributivo (Riforma Dini/Fornero): montante contributivo rivalutato al PIL * coefficiente di trasformazione per età."
  },
  {
    "category": "Modulo 4: Fiscalità, Previdenza & ESG",
    "q": "In caso di premorienza dell'iscritto a un Fondo Pensione prima del pensionamento:",
    "options": [
      "La posizione viene trasferita obbligatoriamente all'INPS per finanziare le pensioni sociali minime.",
      "L'intera posizione individuale accumulata viene riscattata dagli eredi legittimi o dai beneficiari designati.",
      "Il capitale maturato viene integralmente incamerato dallo Stato senza alcun rimborso per i familiari.",
      "I beneficiari ricevono esclusivamente una rendita temporanea pari al dieci per cento del valore maturato."
    ],
    "correct": 1,
    "exp": "Premorienza prima della pensione: riscatto del 100% del montante accumulato a favore dei beneficiari designati o eredi."
  },
  {
    "category": "Modulo 4: Fiscalità, Previdenza & ESG",
    "q": "I Fondi Pensione Negoziali (o Chiusi) sono istituiti mediante:",
    "options": [
      "Contratti o accordi collettivi di lavoro tra le organizzazioni sindacali dei lavoratori e dei datori di lavoro.",
      "Iniziativa esclusiva di una singola compagnia assicurativa senza alcun vincolo di categoria contrattuale.",
      "Decreto del Ministero dell'Economia e delle Finanze emanato all'inizio di ogni legislatura.",
      "Delibera straordinaria del comitato esecutivo dell'Associazione Bancaria Italiana (ABI)."
    ],
    "correct": 0,
    "exp": "Fondi Negoziali: derivano dalla contrattazione collettiva e sono riservati ai lavoratori di specifici settori/aziende."
  },
  {
    "category": "Modulo 4: Fiscalità, Previdenza & ESG",
    "q": "I Piani Pensionistici Individuali (PIP) sono forme pensionistiche complementari attuate mediante:",
    "options": [
      "Contratti collettivi aziendali sottoscritti esclusivamente dai dipendenti di imprese multinazionali.",
      "Società di intermediazione mobiliare autorizzate unicamente alla negoziazione di derivati esotici.",
      "Polizze assicurative sulla vita di Ramo I o Ramo III istituite da compagnie di assicurazione.",
      "Istituti di pagamento esteri che emettono carte di credito prepagate ricaricabili in criptovalute."
    ],
    "correct": 2,
    "exp": "I PIP (Piani Individuali Pensionistici) sono forme pensionistiche complementari realizzate tramite polizze vita (Ramo I/III)."
  }
];
