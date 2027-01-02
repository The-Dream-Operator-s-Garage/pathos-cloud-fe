export default {
  action: {
    close: 'Chiudi',
    cancel: 'Annulla',
    cancelEsc: 'Annulla (Esc)',
    save: 'Salva',
    saveEnter: 'Salva (Invio)',
    sendEnter: 'Invia (Invio)',
    create: 'Crea',
    discard: 'Scarta',
    remove: 'Rimuovi',
    delete: 'Elimina',
    edit: 'Modifica',
    rename: 'Rinomina',
    copy: 'Copia',
    copied: 'Copiato',
    refresh: 'Aggiorna',
    revoke: 'Revoca',
    undo: 'Annulla',
    done: 'Fatto',
    notNow: 'Non ora',
    tryAgain: 'Riprova',
    showMore: 'Mostra altro',
    preview: 'Anteprima',
    back: 'Indietro',
    forward: 'Avanti',
    moveUp: 'Sposta su',
    moveDown: 'Sposta giù',
    accept: 'Accetta',
    decline: 'Rifiuta',
    publish: 'Pubblica',
    unpublish: 'Rendi privato',
    retry: 'riprova'
  },
  word: {
    untitled: 'senza titolo',
    loading: 'caricamento…',
    failed: 'non riuscito',
    required: 'Obbligatorio'
  },
  // sizes, after a number
  unit: { B: 'B', kB: 'kB', KB: 'KB', MB: 'MB', GB: 'GB' },
  count: {
    more: 'altri {count}',
    plusMore: '+{count} | +{count}',
    of: '{used} di {limit}'
  },
  window: {
    minimize: 'Riduci a icona',
    maximize: 'Ingrandisci',
    restoreSize: 'Ripristina dimensioni'
  },
  time: {
    justNow: 'proprio ora',
    secondsAgo: '{count} s fa',
    minutesAgo: '{count} min fa',
    hoursAgo: '{count} h fa',
    daysAgo: '{count} g fa',
    future: '{date} (futuro?)'
  },
  error: {
    connection: 'Errore di connessione',
    unknown: 'Qualcosa è andato storto'
  },
  // Text of utils/, stores/, composables/ and services/: one group a file,
  // named after it.
  labelBundles: {
    platform: '{root}: le etichette della piattaforma (verificate)',
    addedBy: 'etichette aggiunte da {name}',
    by: '{root}: etichette di {name}'
  },
  madeBy: {
    all: 'tutti',
    without: {
      original: 'senza originali',
      alterEgo: 'senza alter ego',
      agent: 'senza agenti',
      ghost: 'senza fantasmi',
      other: 'senza altri'
    },
    original: { word: 'originale', title: 'Creato da una persona invitata, a proprio nome' },
    alterEgo: { word: 'alter ego', title: 'Creato da un alter ego o da una maschera di un’organizzazione' },
    agent: { word: 'agente', title: 'Creato da un agente' },
    ghost: { word: 'fantasma', title: 'Creato durante una visita di prova (un fantasma ospitato)' },
    other: { word: 'altro', title: 'Creato da un’organizzazione o da un altro tipo di entità' }
  },
  navActions: {
    // What was done at a stop of the trail, as a completed act.
    act: {
      other: 'Azione',
      VISIT: 'Visita',
      BACK: 'Ritorno',
      FORWARD: 'Avanti',
      CHECKPOINT: 'Segnaposto',
      CHECKPOINT_BACK: 'Al segnaposto prima',
      CHECKPOINT_FORWARD: 'Al segnaposto dopo',
      INTERACT: 'Riferimento seguito',
      OPEN_WINDOW: 'Finestra aperta',
      MINIMIZE_WINDOW: 'Finestra ridotta',
      RESTORE_WINDOW: 'Finestra ripristinata',
      MAXIMIZE_WINDOW: 'Finestra ingrandita',
      CLOSE_WINDOW: 'Finestra chiusa',
      SWITCH_VIEW: 'Vista cambiata',
      OPEN_MAKER: 'Editor di post aperto',
      CLOSE_MAKER: 'Editor di post chiuso',
      OPEN_UPLOADER: 'Caricamenti aperti',
      CLOSE_UPLOADER: 'Caricamenti chiusi',
      OPEN_BUILDER: 'Editor di schemi aperto',
      CLOSE_BUILDER: 'Editor di schemi chiuso',
      OPEN_LABELS: 'Editor di etichette aperto',
      CLOSE_LABELS: 'Editor di etichette chiuso',
      OPEN_CAPTURE: 'Cattura aperta',
      CLOSE_CAPTURE: 'Cattura chiusa',
      OPEN_BUGS: 'Finestra dei bug aperta',
      CLOSE_BUGS: 'Finestra dei bug chiusa',
      FILE_BUG: 'Bug segnalato',
      CREATE_POST: 'Post pubblicato',
      CREATE_NODE: 'Nodo creato',
      COMMENT: 'Commento',
      FORK: 'Fork',
      EDIT: 'Modifica',
      SAVE_DRAFT: 'Bozza salvata',
      DISCARD_DRAFT: 'Bozza scartata',
      PROMOTE: 'Bozza pubblicata',
      UPLOAD: 'Caricamento',
      UPLOAD_IMAGE: 'Immagine caricata',
      UPLOAD_VIDEO: 'Video caricato',
      UPLOAD_AUDIO: 'Audio caricato',
      UPLOAD_DOC: 'Documento caricato',
      CREATE_NOTE: 'Nota scritta',
      CREATE_LINK: 'Link salvato',
      CAPTURE_PHOTO: 'Foto scattata',
      CAPTURE_VIDEO: 'Video registrato',
      CAPTURE_AUDIO: 'Nota vocale registrata',
      VERSION_NOTE: 'Versione della nota salvata',
      NOTE_TO_POST: 'Nota trasformata in post',
      LINK_TO_POST: 'Link trasformato in post',
      NEW_DRAFT: 'Bozza iniziata',
      SKELETON_DRAFT: 'Bozza di scheletro',
      ATTACH: 'Elemento allegato',
      DELETE: 'Eliminazione',
      VOTE_UP: 'Voto a favore',
      VOTE_DOWN: 'Voto contrario',
      UNVOTE: 'Voto ritirato',
      POLL_VOTE: 'Voto nel sondaggio',
      POLL_REVERSE: 'Voto ribaltato',
      CLAIM: 'Tesi proposta',
      CLAIM_VOTE: 'Tesi sostenuta',
      CLAIM_RETRACT: 'Tesi ritirata',
      PIN: 'Elemento fissato',
      UNPIN: 'Tolto dai fissati',
      LABEL_ATTACH: 'Etichetta assegnata',
      LABEL_CREATE: 'Etichetta creata',
      LABEL_FORK: 'Fork di etichetta',
      LABEL_SUGGEST: 'Etichetta suggerita',
      LABEL_DELETE: 'Etichetta eliminata',
      LABEL_RENAME: 'Etichetta rinominata',
      LABEL_MOVE: 'Etichetta spostata',
      DASHBOARD_ADD: 'Aggiunta alla dashboard',
      DASHBOARD_REMOVE: 'Rimozione dalla dashboard',
      SKELETON_CREATE: 'Schema creato',
      SKELETON_FORK: 'Fork di schema',
      INSTANTIATE: 'Istanza creata',
      SLOT_SET: 'Campo compilato',
      SLOT_CLEAR: 'Campo svuotato',
      SLOT_DECLARE: 'Campo dichiarato',
      AXIS_SET: 'Asse impostato',
      ORDER_SET: 'Ordine cambiato',
      SNAPSHOT: 'Istantanea creata',
      LOCK: 'Blocco attivato',
      UNLOCK: 'Blocco tolto',
      GRANT: 'Accesso concesso',
      REVOKE: 'Accesso revocato',
      PUBLISH: 'Reso pubblico',
      REQUEST_ACCESS: 'Accesso richiesto',
      CHAT_START: 'Chat avviata',
      CHAT_SEND: 'Messaggio inviato',
      ORG_CREATE: 'Organizzazione creata',
      ORG_INVITE: 'Invito inviato',
      ORG_JOIN: 'Ingresso in un’organizzazione',
      TRANSFER: 'DOG inviati',
      IDENTITY_SWITCH: 'Identità cambiata'
    }
  },
  platonic: {
    line: 'entità platonica · affidata a {steward}: letta da link pubblici, non scritta dalla diretta fonte',
    lineOf: 'entità platonica ({kind}) · affidata a {steward}: letta da link pubblici, non scritta dalla diretta fonte',
    library: 'la Biblioteca DOG',
    kind: {
      person: 'persona',
      channel: 'canale',
      artist: 'artista',
      band: 'gruppo musicale',
      character: 'personaggio',
      organization: 'organizzazione'
    }
  },
  roleBadges: {
    admin: 'Admin',
    member: 'Membro',
    asAdmin: '{badge} (admin)'
  },
  typingReadable: {
    action: {
      typed: 'digitato',
      composed: 'composto',
      pasted: 'incollato',
      dropped: 'trascinato',
      program: 'programma',
      deleted: 'cancellato',
      replaced: 'sostituito'
    },
    column: { at: 'tempo', action: 'azione', text: 'testo' },
    earlier: '+{count} precedente | +{count} precedenti'
  },
  typingView: {
    honesty: 'Una traccia di digitazione, mai un certificato: mostra ciò che questo browser ha registrato e il server ha ricevuto, non che lo abbia digitato una mano umana.',
    status: {
      complete: { word: 'completa', title: 'ogni versione ha una traccia, ogni blocco è stato riprodotto e ogni riproduzione è finita sul testo della versione' },
      partial: { word: 'parziale', title: 'una parte del testo non ha traccia; nulla nella traccia si contraddice' },
      broken: { word: 'incoerente', title: 'le prove si contraddicono tra loro' },
      untraced: { word: 'senza traccia', title: 'questa versione non ha una traccia di digitazione' }
    },
    tag: {
      typed: { word: 'digitato', title: 'digitato sulla tastiera' },
      composed: { word: 'composto', title: 'digitato con composizione, correzione automatica o dettatura' },
      pasted: { word: 'incollato', title: 'incollato' },
      dropped: { word: 'trascinato', title: 'trascinato nel testo' },
      program: { word: 'programma', title: 'inserito dal programma (un pulsante di formattazione, un annullamento, una riscrittura)' },
      unaccounted: { word: 'non spiegato', title: 'nel testo, senza un evento che ce l’abbia messo' },
      earlier: { word: 'precedente', title: 'testo da cui è partita questa versione' }
    },
    break: {
      untraced: 'questa versione non ha una traccia di digitazione',
      base: 'un blocco non parte dal testo che lo precede',
      body: 'la digitazione non finisce sul testo di questa versione',
      erased: 'un blocco è stato rimosso da chi lo possiede',
      binned: 'un blocco è nel cestino di chi lo possiede',
      erasedForGood: 'un blocco è stato cancellato da chi lo possiede',
      file: 'un file di eventi manca o è malformato',
      sequence: 'un blocco è in disaccordo con la catena che lo circonda',
      range: 'un evento va oltre la fine del testo',
      result: 'gli eventi non producono il testo dichiarato dal blocco'
    },
    reason: {
      recorderOff: 'il registratore era spento',
      erased: 'il blocco precedente è stato cancellato',
      noTrace: 'non è stato registrato nulla'
    },
    noReplay: {
      baseLocked: 'la versione precedente a questa ti è preclusa, quindi questa non può essere riprodotta',
      baseMissing: 'il testo da cui è partita questa versione non è disponibile, quindi non può essere riprodotta',
      noBlock: 'nessun blocco di questa versione si riproduce a partire dal testo che lo precede'
    },
    count: {
      typed: '{count} digitato | {count} digitati',
      pasted: '{count} incollato | {count} incollati',
      program: '{count} dal programma | {count} dal programma'
    },
    verdict: {
      typed: 'digitati sulla tastiera, nel testo finale',
      composed: '{typed} digitati, di cui {composed} con composizione, correzione automatica o dettatura',
      pasted: 'incollati o trascinati, nel testo finale',
      program: 'inseriti dal programma, nel testo finale',
      unaccounted: 'nel testo finale, senza un evento che ce li abbia messi'
    }
  },
  bugs: {
    failure: {
      label: 'Guasto',
      title: 'Qualcosa si è rotto: cosa è successo, cosa ti aspettavi, come ci si arriva',
      verb: 'Segnala bug',
      placeholder: 'Che cosa è successo? Che cosa ti aspettavi? I passaggi che ti ci hanno portato…',
      tab: 'bug'
    },
    idea: {
      label: 'Idea',
      title: 'Una correzione o un’idea, scritta come la passeresti al livello dei prompt',
      verb: 'Invia idea',
      placeholder: 'La modifica, scritta come un prompt: che cosa fare, dove si trova, come sapremo che ha funzionato…',
      tab: 'idea'
    }
  },
  capture: {
    tab: 'cattura',
    recorder: { act: 'Registra', title: 'Registra una nota vocale', tab: 'voce' },
    camera: { act: 'Scatta una foto', title: 'Scatta una foto o gira un video', tab: 'fotocamera' },
    notepad: { act: 'Scrivi una nota', title: 'Scrivi una nota', tab: 'nota' },
    file: { act: 'Carica un file', title: 'Carica dei file', tab: 'file' },
    link: { act: 'Aggiungi un link', title: 'Aggiungi un link', tab: 'link' }
  },
  geo: {
    title: 'Vuoi ancorare i tuoi momenti?',
    message: 'pathos può segnare ciò che crei con il luogo in cui eri: un piccolo segnaposto sul mappamondo del suo momento. Si conserva solo la tua città approssimativa (le coordinate vengono sfocate a circa 11 km prima di lasciare il browser).',
    share: 'Condividi la mia città',
    refuse: 'No, grazie'
  },
  maker: {
    commentOn: 'commento su {kind} #{id}'
  },
  // Names saved in English, made again for the eye (utils/savedName.js).
  savedName: {
    page: {
      feed: 'Feed',
      nodes: 'Esplora nodi',
      labels: 'Esplora etichette',
      paths: 'Esplora percorsi',
      skeletons: 'Scheletri',
      organizations: 'Organizzazioni',
      files: 'Albero dei file'
    },
    editNode: 'Modifica nodo #{id}'
  },
  entityKind: {
    USER: 'utente',
    BOT: 'bot',
    ORGANIZATION: 'organizzazione',
    ALTER_EGO: 'alter ego',
    COMMUNITY: 'comunità',
    ENTITY: 'entità',
    other: 'tipo {number}'
  },
  schemaBuilder: {
    blank: 'nuovo'
  },
  typing: {
    unreadable: 'stato della digitazione illeggibile',
    notWritten: 'stato della digitazione non salvato'
  },
  useElementCard: {
    showElement: {
      entity: 'Mostra l’entità',
      node: 'Mostra il nodo',
      post: 'Mostra il post',
      path: 'Mostra il percorso',
      label: 'Mostra l’etichetta',
      skeleton: 'Mostra lo scheletro',
      dashboard: 'Mostra la dashboard',
      moment: 'Mostra il momento',
      secret: 'Mostra il segreto',
      link: 'Mostra il link',
      element: 'Mostra l’elemento'
    },
    showSkeleton: {
      entity: 'Mostra lo scheletro di questa entità',
      node: 'Mostra lo scheletro di questo nodo',
      post: 'Mostra lo scheletro di questo post',
      path: 'Mostra lo scheletro di questo percorso',
      label: 'Mostra lo scheletro di questa etichetta',
      skeleton: 'Mostra lo scheletro di questo scheletro',
      dashboard: 'Mostra lo scheletro di questa dashboard',
      moment: 'Mostra lo scheletro di questo momento',
      secret: 'Mostra lo scheletro di questo segreto',
      link: 'Mostra lo scheletro di questo link',
      element: 'Mostra lo scheletro di questo elemento'
    },
    openGrid: 'Apri la griglia di questo scheletro nel visore a comparsa',
    openSkeleton: {
      entity: 'Mostra lo scheletro di questa entità nel visore a comparsa',
      node: 'Mostra lo scheletro di questo nodo nel visore a comparsa',
      post: 'Mostra lo scheletro di questo post nel visore a comparsa',
      path: 'Mostra lo scheletro di questo percorso nel visore a comparsa',
      label: 'Mostra lo scheletro di questa etichetta nel visore a comparsa',
      skeleton: 'Mostra lo scheletro di questo scheletro nel visore a comparsa',
      dashboard: 'Mostra lo scheletro di questa dashboard nel visore a comparsa',
      moment: 'Mostra lo scheletro di questo momento nel visore a comparsa',
      secret: 'Mostra lo scheletro di questo segreto nel visore a comparsa',
      link: 'Mostra lo scheletro di questo link nel visore a comparsa',
      element: 'Mostra lo scheletro di questo elemento nel visore a comparsa'
    },
    share: {
      entity: 'Condividi questa entità in una conversazione',
      node: 'Condividi questo nodo in una conversazione',
      post: 'Condividi questo post in una conversazione',
      path: 'Condividi questo percorso in una conversazione',
      label: 'Condividi questa etichetta in una conversazione',
      skeleton: 'Condividi questo scheletro in una conversazione',
      dashboard: 'Condividi questa dashboard in una conversazione',
      moment: 'Condividi questo momento in una conversazione',
      secret: 'Condividi questo segreto in una conversazione',
      link: 'Condividi questo link in una conversazione',
      element: 'Condividi questo elemento in una conversazione'
    },
    open: {
      entity: 'Apri questa entità nel visore a comparsa',
      node: 'Apri questo nodo nel visore a comparsa',
      post: 'Apri questo post nel visore a comparsa',
      path: 'Apri questo percorso nel visore a comparsa',
      label: 'Apri questa etichetta nel visore a comparsa',
      skeleton: 'Apri questo scheletro nel visore a comparsa',
      dashboard: 'Apri questa dashboard nel visore a comparsa',
      moment: 'Apri questo momento nel visore a comparsa',
      secret: 'Apri questo segreto nel visore a comparsa',
      link: 'Apri questo link nel visore a comparsa',
      element: 'Apri questo elemento nel visore a comparsa'
    },
    comments: '{count} commento: mostra / scrivi | {count} commenti: mostra / scrivi',
    forks: '{count} fork: mostra | {count} fork: mostra'
  },
  useLinkCatch: {
    tooBig: 'oltre il limite di caricamento di 25 MB',
    linkFailed: 'Impossibile salvare il link',
    invalid: 'Link non valido',
    fileFailed: 'Impossibile caricare il file'
  },
  useMadeByLens: {
    keeps: 'Lente autore: questo feed mostra {kinds}. Vale per tutti i feed che leggi',
    open: 'Lente autore: tieni o escludi i contenuti in base a chi li ha creati (originali, alter ego, agenti, fantasmi della prova)'
  },
  usePin: {
    pin: {
      node: 'Fissa questo nodo',
      post: 'Fissa questo post',
      label: 'Fissa questa etichetta',
      skeleton: 'Fissa questo scheletro',
      dashboard: 'Fissa questa dashboard',
      element: 'Fissa questo elemento'
    },
    unpin: {
      node: 'Non fissare più questo nodo',
      post: 'Non fissare più questo post',
      label: 'Non fissare più questa etichetta',
      skeleton: 'Non fissare più questo scheletro',
      dashboard: 'Non fissare più questa dashboard',
      element: 'Non fissare più questo elemento'
    }
  },
  useTrash: {
    noAnswer: 'il cestino non ha risposto',
    restored: {
      node: 'Ripristinato: il nodo è di nuovo dov’era',
      post: 'Ripristinato: il post è di nuovo dov’era',
      path: 'Ripristinato: il percorso è di nuovo dov’era',
      skeleton: 'Ripristinato: lo scheletro è di nuovo dov’era',
      dashboard: 'Ripristinata: la dashboard è di nuovo dov’era',
      link: 'Ripristinato: il link è di nuovo dov’era',
      element: 'Ripristinato: l’elemento è di nuovo dov’era'
    },
    thrown: 'Spostato nel cestino. Non è stato cancellato nulla.',
    thrownWith: 'Spostato nel cestino (con {count} parte che era solo sua). Non è stato cancellato nulla. | Spostato nel cestino (con {count} parti che erano solo sue). Non è stato cancellato nulla.',
    restore: {
      node: 'Ripristina questo nodo dal cestino',
      post: 'Ripristina questo post dal cestino',
      path: 'Ripristina questo percorso dal cestino',
      skeleton: 'Ripristina questo scheletro dal cestino',
      dashboard: 'Ripristina questa dashboard dal cestino',
      link: 'Ripristina questo link dal cestino',
      element: 'Ripristina questo elemento dal cestino'
    },
    throw: {
      node: 'Sposta questo nodo nel cestino (si può ripristinare)',
      post: 'Sposta questo post nel cestino (si può ripristinare)',
      path: 'Sposta questo percorso nel cestino (si può ripristinare)',
      skeleton: 'Sposta questo scheletro nel cestino (si può ripristinare)',
      dashboard: 'Sposta questa dashboard nel cestino (si può ripristinare)',
      link: 'Sposta questo link nel cestino (si può ripristinare)',
      element: 'Sposta questo elemento nel cestino (si può ripristinare)'
    }
  },
  authService: {
    visitLost: 'Non è stato possibile portare con te la tua visita.'
  },
  packageService: {
    notABag: 'Questo file non è una borsa di pathos.',
    damaged: 'Questa borsa è danneggiata o è stata modificata dopo essere stata preparata.',
    damagedAt: 'Questa borsa è danneggiata o è stata modificata dopo essere stata preparata ({member}).',
    alive: 'Questa borsa appartiene a un’identità che qui esiste ancora. Una borsa ne ripristina una che non c’è più.',
    held: 'Qualcuno ha già importato questa borsa.',
    importing: 'Questa borsa è in corso di importazione. Riprova tra un momento.',
    conflict: 'Questa borsa è in conflitto con contenuti già presenti qui.',
    tooLarge: 'Questa borsa è troppo grande per essere importata qui.',
    here: {
      plain: 'Questa borsa cita cose che questa installazione non ha. Non è stato importato nulla.',
      counted: 'Questa borsa cita cose che questa installazione non ha ({count} mancante). Non è stato importato nulla. | Questa borsa cita cose che questa installazione non ha ({count} mancanti). Non è stato importato nulla.',
      named: 'Questa borsa cita cose che questa installazione non ha: {names}. Non è stato importato nulla.',
      namedMore: 'Questa borsa cita cose che questa installazione non ha: {names} e {count} altra. Non è stato importato nulla. | Questa borsa cita cose che questa installazione non ha: {names} e altre {count}. Non è stato importato nulla.'
    },
    foreign: {
      plain: 'Questa borsa è stata preparata su un’altra installazione di pathos e cita cose che questa non ha. Non è stato importato nulla.',
      counted: 'Questa borsa è stata preparata su un’altra installazione di pathos e cita cose che questa non ha ({count} mancante). Non è stato importato nulla. | Questa borsa è stata preparata su un’altra installazione di pathos e cita cose che questa non ha ({count} mancanti). Non è stato importato nulla.',
      named: 'Questa borsa è stata preparata su un’altra installazione di pathos e cita cose che questa non ha: {names}. Non è stato importato nulla.',
      namedMore: 'Questa borsa è stata preparata su un’altra installazione di pathos e cita cose che questa non ha: {names} e {count} altra. Non è stato importato nulla. | Questa borsa è stata preparata su un’altra installazione di pathos e cita cose che questa non ha: {names} e altre {count}. Non è stato importato nulla.'
    },
    roleThere: '{role} di quell’installazione',
    noRoom: 'Il tuo livello di spazio non ha posto per questa borsa: aggiungerebbe {count} elementi e te ne restano {left}. Non è stato importato nulla. | Il tuo livello di spazio non ha posto per questa borsa: aggiungerebbe {count} elementi e te ne restano {left}. Non è stato importato nulla.',
    budget: 'Il tuo spazio di archiviazione è troppo piccolo per questa borsa.',
    storageSilent: 'Una parte di questo albero sta su un proprio spazio di archiviazione, che non ha risposto. Non si è perso nulla: riprova quando risponderà.',
    secret: 'Qualcosa in questo albero nomina un segreto, e un pacchetto non ne contiene mai. Non è stato preparato nulla.',
    serverFull: 'In questo momento il server non ha spazio per ricevere un file di queste dimensioni.',
    packing: 'È già in preparazione una borsa per te. Riprova tra un momento.',
    ownLogin: 'Solo una persona entrata con il proprio accesso può importare una borsa.',
    cutShort: 'Il download si è interrotto. Riprova.',
    silent: 'Il server non ha risposto. Riprova.',
    other: 'Non è stato possibile farlo ({status}).'
  }
}
