export default {
  // ── said in several places ──
  private: 'privata',
  emptyText: '(vuoto)',
  lastTyped: 'ultima digitazione {when}',
  // {grant}: one of the words under `grant`
  publicGrant: 'pubblico: {grant}',
  // where it was typed, for {surface}; English shows the label's own name
  surface: { NOTE: 'nota', POST: 'post', COMMENT: 'commento', CHAT: 'chat', FIELD: 'modulo', SEARCH: 'ricerca' },
  grant: {
    none: 'niente',
    verdict: 'verdetto',
    replay: 'riproduzione'
  },
  count: {
    blocks: '{count} blocco | {count} blocchi',
    versions: '{count} versione | {count} versioni',
    events: '{count} evento | {count} eventi'
  },
  // ── one block of typing ──
  block: {
    chip: 'digitazione',
    copyHash: 'copia l’hash completo del blocco',
    started: 'iniziato {when} (orologio del client)',
    where: 'digitato nell’area {surface}, in {duration}',
    whereField: 'digitato nell’area {surface}, campo {field}, in {duration}',
    typed: 'digitati',
    typedHint: 'caratteri inseriti dalla tastiera o con un metodo di immissione durante questo blocco',
    pasted: 'incollati',
    pastedHint: 'caratteri incollati o trascinati durante questo blocco',
    deleted: 'cancellati',
    deletedHint: 'caratteri rimossi durante questo blocco',
    program: 'programma',
    programHint: 'caratteri inseriti dal programma durante questo blocco',
    replay: {
      base: 'non parte dal testo che lo precede',
      range: 'un evento va oltre il testo',
      result: 'non produce il testo dichiarato',
      file: 'il suo file di eventi non ha superato i controlli',
      sequence: 'è in disaccordo con la catena che lo circonda'
    },
    seq: 'seq {number}',
    seqHint: 'blocco {number} del flusso {stream}',
    edit: 'una modifica',
    editHint: 'digitato mentre si modificava {address}',
    received: 'ricevuto {time}',
    receivedHint: 'il server ha ricevuto questo blocco: {when}',
    late: 'in ritardo',
    lateHint: 'tra l’orologio del blocco e la ricezione del server ci sono più di due minuti di differenza',
    publicHint: 'che cosa possono leggere tutti di questo blocco',
    grant: 'concessione: {grant}',
    grantReplay: 'puoi leggere gli eventi di questo blocco',
    grantVerdict: 'puoi leggere i conteggi e i tempi di questo blocco, non il testo',
    erased: 'un blocco cancellato da chi lo possiede',
    binned: 'un blocco nel cestino di chi lo possiede',
    open: 'Apri questo blocco di digitazione nel visore laterale ({summary})'
  },
  // ── a page's frame round the trace ──
  panel: {
    open: 'mostra la riproduzione',
    openHint: 'Leggi gli eventi e mostra la riproduzione di questa traccia'
  },
  // ── who else reads the trace ──
  publish: {
    publish: 'pubblica',
    sharing: 'condivisione',
    hint: 'Chi altro può leggere questa traccia di digitazione',
    again: 'pubblica di nuovo',
    againReplay: 'I blocchi digitati dopo l’ultima pubblicazione sono privati. Pubblica di nuovo la traccia, come riproduzione completa.',
    againVerdict: 'I blocchi digitati dopo l’ultima pubblicazione sono privati. Pubblica di nuovo la traccia, come verdetto.',
    warning: 'Una riproduzione completa dà a chi legge i file degli eventi, quindi ogni bozza abbandonata e ogni parola cancellata: il testo che hai digitato e poi cancellato viene mostrato.',
    back: 'Indietro',
    replayConfirm: 'Pubblica la riproduzione completa',
    nowPartial: 'Pubblicata in parte: ciò che hai digitato dopo l’ultima pubblicazione è ancora privato.',
    nowVerdict: 'Tutti possono leggere il verdetto. Il testo resta privato.',
    nowReplay: 'Tutti possono riprodurre questa traccia.',
    nowPrivate: 'Privata: solo tu puoi leggere questa traccia.',
    verdict: 'Pubblica il verdetto',
    verdictOnly: 'Solo il verdetto',
    verdictHint: 'I conteggi, i tempi, gli hash e lo stato. Il testo digitato e cancellato resta privato.',
    replay: 'Pubblica la riproduzione completa…',
    replayHint: 'Il verdetto, e anche i tasti premuti.',
    noneHint: 'Solo tu potrai di nuovo leggere questa traccia.',
    unavailable: 'su questo server non è ancora possibile pubblicarla',
    failed: 'la traccia non è stata pubblicata'
  },
  // ── a block read back by its owner ──
  readable: {
    title: 'Che cosa hai digitato',
    copy: 'copia tabella',
    copyHint: 'Copia i passaggi come tabella Markdown',
    copied: 'copiata',
    unreadable: 'Non è possibile rileggere i tasti premuti in questo blocco ({reason}).',
    fileMissing: 'il file manca',
    after: 'Il testo dopo questo blocco',
    alreadyThere: '{count} caratteri che erano già nel testo prima di questo blocco',
    wasThere: '{count} caratteri che erano nel testo prima di questo blocco',
    gapNote: '⋯n⋯ indica testo che era già lì prima di questo blocco; i suoi caratteri non fanno parte di questo blocco.',
    // {steps}: stepCount · {events}: eventCount
    steps: 'Passo per passo ({steps} da {events})',
    stepCount: '{count} passaggio | {count} passaggi',
    eventCount: '{count} evento di tastiera | {count} eventi di tastiera',
    colAt: 'tempo',
    colAction: 'azione',
    colText: 'testo',
    more: 'mostra altri {count} di {left}',
    loading: 'lettura dei tasti premuti…'
  },
  // ── the scrubber ──
  replay: {
    play: 'riproduci',
    pause: 'pausa',
    again: 'riproduci dall’inizio',
    back: 'un evento indietro',
    forward: 'un evento avanti',
    end: 'alla fine',
    startText: 'il testo da cui è partita questa versione',
    beforeFirst: 'prima del primo tasto',
    bridge: 'il testo salvato: ciò che gli eventi non spiegano è contato come non spiegato',
    // "typed +3 at 120": what happened, the characters in and out, where
    event: '{cause} {change} in posizione {position}'
  },
  // ── the trace under a text ──
  section: {
    title: 'digitazione',
    countHint: 'blocchi di digitazione sulle versioni di questo testo',
    unread: 'non è stato possibile leggere la traccia di digitazione',
    partial: 'pubblicata in parte',
    partialHint: 'i blocchi digitati dopo l’ultima pubblicazione sono privati finché la traccia non viene pubblicata di nuovo',
    verdictHint: 'tutti possono leggere i conteggi, i tempi e lo stato; il testo digitato e cancellato resta privato',
    replayHint: 'tutti possono riprodurre questa traccia, comprese ogni bozza abbandonata e ogni parola cancellata',
    privateHint: 'solo tu puoi leggere questa traccia'
  },
  verdict: {
    privateHint: 'a questo testo è allegata una traccia di digitazione; chi l’ha scritto non l’ha pubblicata per te',
    attached: 'traccia di digitazione allegata',
    active: '{duration} di digitazione',
    late: '{count} in ritardo',
    lateHint: '{count} blocco è arrivato al server con più di due minuti di scarto rispetto al proprio orologio | {count} blocchi sono arrivati al server con più di due minuti di scarto rispetto al proprio orologio',
    noCounts: 'per una traccia che non puoi leggere non si mostrano conteggi',
    firstKey: 'primo tasto {when} UTC',
    lastKey: 'ultimo tasto {when} UTC',
    length: '{count} caratteri nel testo finale'
  },
  version: {
    ordinal: 'versione {number} di questo testo',
    created: 'questa versione è stata creata {when}',
    unchanged: 'testo invariato (rinominato o salvato di nuovo)',
    unchangedHint: 'questa versione ha lo stesso testo della precedente: è nata da un nuovo nome o da un nuovo salvataggio',
    unaccounted: 'passaggio non spiegato',
    unaccountedHint: 'qui il testo è cambiato e nessuna digitazione lo spiega',
    noTrace: 'nessuna traccia di digitazione',
    noTraceHint: 'dietro il testo di questa versione non c’è digitazione: conta come non spiegato',
    erasedBlock: 'blocco cancellato',
    binnedBlock: 'blocco nel cestino'
  },
  // ── the first-run notice ──
  notice: {
    title: 'pathos registra ciò che digiti qui.',
    text: 'Tutto ciò che digiti in questa dashboard viene conservato come traccia di digitazione privata. Solo tu puoi leggerla, e nulla di ciò che contiene viene mai pubblicato, a meno che non lo pubblichi tu. Password, chiavi, inviti e campi di accesso non vengono mai registrati. Puoi disattivarla o attivarla in qualsiasi momento con il chip della tastiera nella barra in alto.',
    textDevice: 'Come ospite, ciò che digiti in questa dashboard viene conservato solo su questo dispositivo, così puoi chiedere un resoconto di digitazione del tuo testo. Sul server non viene salvato nulla. Password, chiavi, inviti e campi di accesso non vengono mai registrati. Puoi disattivarla o attivarla in qualsiasi momento con il chip della tastiera nella barra in alto.',
    policy: 'Che cosa viene registrato',
    close: 'Chiudi senza rispondere',
    closeHint: 'Chiudi senza rispondere: te lo chiederemo di nuovo',
    failed: 'L’operazione non è riuscita ({error}). Non viene ancora registrato nulla.',
    off: 'Disattiva',
    on: 'Lascia attiva'
  },
  // ── the header's piece ──
  piece: {
    on: 'Traccia di digitazione: registrazione in corso. Apri la sezione digitazione',
    off: 'Traccia di digitazione: disattivata. Apri la sezione digitazione per attivarla',
    waiting: 'Traccia di digitazione: in attesa della tua risposta, non viene registrato nulla. Apri la sezione digitazione',
    unread: 'Traccia di digitazione: non registra',
    unreadError: 'Traccia di digitazione: non registra ({error})',
    refused: '{count} blocco di digitazione rifiutato dal server in questa sessione | {count} blocchi di digitazione rifiutati dal server in questa sessione'
  },
  // ── the panel it opens ──
  stack: {
    label: 'Traccia di digitazione',
    title: 'Digitazione',
    close: 'Chiudi la sezione digitazione',
    stateOn: 'registra',
    stateOnHint: 'Tutto ciò che digiti in questa dashboard viene conservato come traccia di digitazione privata',
    stateOff: 'disattivata',
    stateOffHint: 'Nulla di ciò che digiti viene registrato',
    stateWaiting: 'in attesa della tua risposta',
    stateWaitingHint: 'Non viene registrato nulla finché non rispondi all’avviso',
    stateUnread: 'non ancora letto',
    stateUnreadHint: 'Lo stato del registratore non è stato letto',
    stateUnreadError: 'Lo stato del registratore non è stato letto ({error})',
    switchOff: 'Traccia di digitazione: registrazione in corso. Disattivala',
    switchOn: 'Traccia di digitazione: disattivata. Attivala',
    switchNotice: 'Leggi l’avviso e rispondi',
    switchRead: 'Rileggi lo stato del registratore',
    onSince: 'il registratore è attivo dal {when}',
    offSince: 'il registratore è disattivato dal {when}',
    kept: '{count} blocco conservato su questo dispositivo | {count} blocchi conservati su questo dispositivo',
    keptHint: 'blocchi chiusi, conservati in questo browser per un resoconto; al server non viene inviato nulla',
    queued: '{count} blocco in attesa di invio | {count} blocchi in attesa di invio',
    queuedHint: 'blocchi di digitazione chiusi su questo dispositivo che il server non ha ancora preso',
    refused: '{count} blocco rifiutato | {count} blocchi rifiutati',
    refusedHint: 'blocchi di digitazione che il server ha rifiutato definitivamente in questa sessione: ognuno è un bug del registratore o un campo rifiutato',
    errorHint: 'l’ultima chiamata sullo stato del registratore non è riuscita',
    private: 'solo tu puoi leggerla',
    privateHint: 'Una traccia di digitazione è privata finché non la pubblichi tu',
    unread: 'non è stato possibile leggere i tuoi percorsi di digitazione',
    empty: 'ancora niente di digitato',
    unbound: 'legata a nulla',
    unboundHint: 'digitazione che non ha prodotto alcun nodo: caselle di ricerca, righe di chat, bozze mai salvate',
    refresh: 'Rileggi',
    refreshLabel: 'Rileggi i percorsi di digitazione',
    grouped: 'raggruppati dai tuoi blocchi',
    groupedNewest: 'raggruppati dai tuoi {seen} blocchi più recenti su {total}',
    groupedHint: 'L’elenco raggruppato non è ancora fornito dal server: questo è composto qui dai tuoi blocchi, senza titoli, versioni né stati',
    reading: 'lettura…',
    items: '{count} elemento | {count} elementi',
    unboundCount: '{count} senza legame'
  },
  // ── a written item in that panel ──
  item: {
    show: 'Mostra le sue versioni e i suoi blocchi',
    hide: 'Nascondi le sue versioni e i suoi blocchi',
    open: 'Apri la traccia di digitazione di {name} nel visore laterale',
    openVersion: 'Apri la traccia di digitazione alla versione {number} nel visore laterale',
    none: 'nessuna traccia di digitazione su questo testo',
    missing: 'qui non è ancora possibile leggere i suoi sotto-percorsi',
    locked: 'questo testo ti è precluso',
    unread: 'non è stato possibile leggere i suoi sotto-percorsi',
    noneToShow: 'nessuna traccia di digitazione da mostrare per questo testo'
  },
  // ── typing that ended in no element ──
  unbound: {
    show: 'Mostra i suoi blocchi',
    hide: 'Nascondi i suoi blocchi',
    surface: 'digitato nell’area {surface}',
    field: 'campo {field}',
    unread: 'non è stato possibile leggere i suoi blocchi',
    none: 'nessuno tra i {count} più recenti',
    older: '{count} più vecchi',
    olderHint: '{count} blocchi più vecchi di questo campo non sono elencati qui'
  },
  // ── a guest's report, from the blocks kept on the device ──
  device: {
    note: 'Conservati solo su questo dispositivo. Chiedi un resoconto e il server riproduce questi blocchi una volta: non salva nulla.',
    empty: 'Ancora niente di digitato. Scrivi un post o un commento, poi torna qui.',
    someField: 'un campo',
    report: 'Resoconto',
    reportHint: 'Riproduci questi blocchi e leggi il verdetto',
    reportAgain: 'Nuovo resoconto',
    firstOnly: 'Vengono riprodotti i primi {count} blocchi',
    blocksOf: '{count} blocco di {total} | {count} blocchi di {total}',
    typed: '{count} digitati',
    pasted: '{count} incollati',
    deleted: '{count} cancellati',
    fieldGone: 'il campo non è più nella pagina, quindi non c’è un testo con cui confrontare',
    silent: 'Il server non ha risposto. Riprova.',
    failed: 'Non è stato possibile creare il resoconto.',
    errors: {
      40340: 'Questo campo non viene mai registrato, quindi non ha un resoconto.',
      40341: 'Questi blocchi sono stati digitati da un’altra identità.',
      41310: 'Uno di questi blocchi è troppo grande per essere riprodotto.',
      50710: 'Hai usato i resoconti di digitazione di oggi. Tornano domani.'
    }
  }
}
