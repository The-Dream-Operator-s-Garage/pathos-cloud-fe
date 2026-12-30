export default {
  // A guest's budget, in the identity window.
  budget: {
    title: 'La tua prova',
    refresh: 'Rileggi',
    unread: 'Non è stato possibile leggere i limiti della prova.',
    counter: {
      posts: 'post',
      comments: 'commenti',
      files: 'file',
      uploads: 'caricamenti',
      questions: 'domande a Talavero',
      typingReports: 'resoconti di digitazione oggi',
      transcriptions: 'trascrizioni',
      dog: 'DOG',
      records: 'spazio nel tuo albero'
    },
    left: 'restano {left} di {limit}',
    percent: '{percent}% usato',
    capBoth: 'Un file può arrivare a {size}, una registrazione a {minutes} minuti.',
    capFile: 'Un file può arrivare a {size}.',
    capRecording: 'Una registrazione può arrivare a {minutes} minuti.',
    lifted: 'Le tue cose stanno sul tuo Drive: nessun limite a ciò che conservi. Il resto della prova è come sopra.',
    walled: 'Hai raggiunto il limite di {counters}. Puoi continuare a leggere, e puoi ancora scaricare la tua borsa.'
  },
  // The banner a guest sees before leaving.
  farewell: {
    title: 'Prima di andare',
    art: 'Talavero, il polpo di porcellana, con in mano una borsa trasparente con dentro le tue cose',
    lead: 'Talavero ha messo in borsa ciò che hai creato.',
    noteKept: 'Questa visita è conservata con Google, quindi quando esci non si cancella nulla. La borsa è comunque tua, e un segreto d’invito rende tutto tuo per sempre.',
    note: 'La tua è una visita da ospite, quindi i tuoi post e file vengono cancellati dopo la visita. Prendi la borsa con te, conserva la visita con Google, o unisciti con un segreto d’invito: la tua visita viene con te.',
    download: 'Scarica la mia borsa',
    downloadAgain: 'Scaricala di nuovo',
    packing: 'Preparazione…',
    google: 'Conservala con Google',
    invite: 'Ho un segreto d’invito',
    wall: 'La tua prova ha raggiunto il limite. La borsa si può ancora scaricare.',
    packingWhat: 'Preparazione dei tuoi post, file e finestre aperte…',
    saved: 'Salvata in {file} ({size}). Conserva il file: da una visita conservata con Google, o da un account invitato, si importa nella finestra dell’identità per ritrovare i post e le finestre. Se ti unisci con un segreto d’invito da questa visita non serve la borsa: la visita viene con te.'
  },
  // The notice on arrival.
  guest: {
    title: 'La tua è una visita da ospite',
    text: 'Misuriamo come viene usata la prova, e ciò che crei viene cancellato dopo un giorno di inattività, a meno che tu non lo conservi.',
    privacy: 'Privacy',
    ok: 'Ho capito'
  },
  // Keeping a visit with Google.
  keep: {
    off: 'Su questo server non è possibile conservare una visita con Google.',
    title: 'Conserva questa visita con Google',
    consent: {
      access: 'Google ti chiederà di permettere a pathos.cloud di creare e aprire i propri file nel tuo Google Drive. Non può vedere né modificare nient’altro.',
      folder: 'Mettiamo una copia di ciò che crei in una cartella chiamata {folder} nel tuo Drive, così il tuo lavoro sta nel tuo account e non viene cancellato dopo la visita.',
      sealed: 'I file sono sigillati. Per leggere tu le tue cose, scarica la borsa.',
      account: 'Leggiamo l’id e l’indirizzo email del tuo account Google, solo per farti accedere di nuovo da qualsiasi browser.',
      moves: 'Poi le tue cose si spostano sul tuo Drive: questo server elimina la propria copia di ciascuna quando è al sicuro lì, e i limiti di archiviazione della prova non valgono più. Post, domande e DOG restano limitati. Se togli il nostro accesso presso Google, le tue cose appaiono come conservate altrove finché non conservi di nuovo la visita.',
      copies: 'Per ora è una copia: le tue cose restano anche su questo server, e i limiti della prova non cambiano.'
    },
    start: 'Continua su Google',
    kept: 'Conservata con Google',
    someAccount: 'il tuo account Google',
    // {action}: the sign-in button's own words, auth.google.continue
    comeBack: 'Torna da qualsiasi browser con {action}.',
    copyNow: 'Copia ora',
    folder: 'Apri la cartella',
    stop: 'Non conservare più',
    stopTitle: 'Non conservare più con Google',
    stopReturns: 'Prima le tue cose tornano dal tuo Drive a questo server, e i limiti di archiviazione della prova valgono di nuovo.',
    stopWarning: 'La tua visita torna a essere una visita da ospite e viene cancellata alla fine. La cartella resta nel tuo Drive: eliminala lì se non la vuoi più.',
    stopConfirm: 'Non conservare più',
    copying: 'copia in corso…',
    moved: 'spostata sul tuo Drive',
    revoked: 'Google non ci permette più di entrare: conserva di nuovo la visita con lo stesso account',
    unreachable: 'Google Drive non risponde',
    unfinished: 'l’ultima copia non è stata completata',
    firstCopy: 'la prima copia è in arrivo',
    copied: 'copiata {when}',
    limitsLifted: 'Le tue cose stanno sul tuo Drive, quindi i limiti di archiviazione della prova non valgono più.',
    limitsMoving: 'Le tue cose stanno andando sul tuo Drive. I limiti di archiviazione cadono quando saranno tutte lì.',
    limitsStay: 'Per ora è una copia, quindi i limiti della prova restano.',
    failed: 'Non ha funzionato. Riprova.',
    errors: {
      40110: 'Google non ci permette più di scrivere sul tuo Drive. Smetti di conservare la visita, poi conservala di nuovo.',
      40330: 'L’organizzazione che ospita le visite non permette agli ospiti di scegliere dove salvare.',
      40351: 'Questa porta è per gli ospiti. Collega Google dalla tua finestra dell’identità.',
      40400: 'Non c’è nulla di collegato a questa visita.',
      40930: 'Le tue cose sono sul tuo Drive e non è stato possibile riportarle tutte, quindi non è cambiato nulla. Se Google non ci permette più di entrare, prima conserva di nuovo la visita con lo stesso account.',
      40972: 'Le tue cose sono sul Drive di un altro account Google. Conserva di nuovo la visita con quell’account, o prima smetti di conservarla.',
      50320: 'Su questo server non è possibile conservare una visita con Google.',
      50322: 'Google Drive non ha risposto. Riprova tra un momento.',
      50711: 'In questo momento su questo server non c’è spazio per far tornare le tue cose. Restano sul tuo Drive.'
    }
  },
  // Importing a downloaded bag.
  bag: {
    note: 'Hai creato qualcosa qui come ospite e hai scaricato la tua borsa? Riportala: i suoi post e file tornano come una tua identità. Un intero account preparato con “Prendi tutto” torna allo stesso modo.',
    choose: 'Scegli una borsa (.zip)',
    check: 'Controlla questa borsa',
    checking: 'Controllo…',
    checkFirst: 'Prima controlla la borsa',
    import: 'Importala',
    importing: 'Importazione…',
    importHint: 'Scrivi i record della borsa nel tuo albero',
    guest: 'ospite',
    foreign: 'Preparata su un’altra installazione di pathos. {count} tra etichette e schemi sono stati abbinati per nome a quelli di questa.',
    unsigned: '{count} record è senza firma (scritto prima che i record fossero firmati). Arriva come record non firmato. | {count} record sono senza firma (scritti prima che i record fossero firmati). Arrivano come record non firmati.',
    withheld: '{count} identità è rimasta fuori quando la borsa è stata preparata: il suo spazio di archiviazione non ha risposto. | {count} identità sono rimaste fuori quando la borsa è stata preparata: il loro spazio di archiviazione non ha risposto.',
    noRoom: 'Il tuo livello di spazio non ha posto per questa borsa: aggiungerebbe {add} elementi e te ne restano {left}.',
    verified: 'Ogni record è stato verificato. Non si scrive nulla finché non importi.',
    already: 'Questa borsa è già stata importata qui.',
    done: 'Importata.',
    doneRead: 'Il suo contenuto è rimasto dov’era pubblicato; ora puoi leggerlo tutto.',
    doneIdentity: 'Il suo contenuto ora è una tua identità: passa a questa dalle tue identità per agire con il suo nome.',
    restore: 'Rimetti la sua {count} finestra e la cronologia del visore | Rimetti le sue {count} finestre e la cronologia del visore',
    restoreHint: 'Sostituisce le finestre e la cronologia del visore laterale che hai aperte ora, e ricarica la pagina.',
    // what the whole bag is on this server
    standing: {
      root: 'un’intera radice: {count} identità',
      absent: 'non ancora qui: verrà ripristinata',
      mine: 'già tua',
      husk: 'in parte pubblicata qui: potrai leggerla',
      read: 'già leggibile da te',
      restored: 'ripristinata'
    },
    // what one identity of the bag is on this server
    identity: {
      absent: 'verrà ripristinata',
      mine: 'già tua: si aggiunge ciò che è nuovo',
      husk: 'pubblicata qui: potrai leggerla',
      already: 'già importata'
    },
    facts: {
      records: 'record della catena',
      skeletons: 'post e altri scheletri',
      nodes: 'note e record di file',
      files: 'file',
      wouldWrite: 'da scrivere',
      written: 'scritti',
      recordCount: '{count} record',
      packed: 'preparata'
    }
  },
  // A guest's question to Talavero.
  ask: {
    hint: 'Chiedi a Talavero di trovare qualcosa tra i post pubblici',
    field: 'Una domanda per Talavero',
    send: 'chiedi',
    back: 'indietro',
    backHint: 'Lascia la lente e torna al feed curato',
    reading: 'Talavero sta leggendo la tua domanda…',
    away: 'Talavero non è al suo posto. La tua domanda lo aspetta, per dieci minuti al massimo.',
    answered: 'Talavero ha impostato una lente.',
    sung: 'Invece di rispondere, Talavero ha cantato.',
    unanswered: 'Talavero non ha risposto a questa domanda. È stata comunque contata.',
    timedOut: 'Talavero non ha risposto entro dieci minuti. La domanda è stata comunque contata.',
    spent: 'Hai fatto le tue cinque domande per questa visita.',
    day: 'Talavero ha risposto a tutte le domande di prova che può per oggi. Riprova domani.',
    tooMany: 'Troppe richieste insieme. Aspetta un momento e chiedi di nuovo.',
    failed: 'Non è stato possibile inviare la domanda.',
    // the lens he set, in short chips
    lens: {
      title: 'titolo “{title}”',
      labels: '{count} etichetta | {count} etichette',
      by: 'di {who}',
      byDate: 'per data',
      chosen: '{count} scelti',
      curated: 'un feed curato'
    }
  },
  // The owner's control of the trial feeds.
  feeds: {
    title: 'Feed di prova',
    count: '{drawn} di {total} attivi',
    openSet: 'Apri lo scheletro della raccolta',
    openFeed: 'Apri lo scheletro di questo feed',
    openPost: 'Apri questo post',
    new: 'Nuovo feed',
    refresh: 'Rileggi la raccolta',
    none: 'L’identità con cui stai agendo non possiede una raccolta di feed di prova. La raccolta appartiene all’identità radice di chi la possiede: torna a quella per disporre i feed.',
    unread: 'Non è stato possibile leggere la raccolta. Aggiorna per riprovare.',
    side: {
      opensOn: 'Il visore laterale si apre su',
      notPublic: 'non pubblico',
      any: 'un post del feed',
      search: 'cerca un post per titolo, o incolla il suo indirizzo',
      keep: 'Lascia com’era',
      change: 'Scegli un altro post',
      choose: 'Scegli',
      closed: 'Non è pubblico: per chi visita, il visore laterale si apre invece su un post del feed.'
    },
    fold: 'Comprimi questo feed',
    unfold: 'Mostra i post di questo feed',
    untitled: 'feed senza titolo',
    thisFeed: 'questo feed',
    posts: '{count} post',
    warned: '{count} elementi che chi visita non vedrà',
    words: 'Modifica testi',
    wordsHint: 'Cambia il titolo e la riga sotto',
    drawn: 'attivo',
    drawnHint: 'Viene proposto a chi visita. Premi per non proporlo più',
    off: 'spento',
    offHint: 'Non viene proposto. Premi per proporlo a chi visita',
    empty: 'Ancora nessun post. Aggiungine uno qui sotto.',
    drag: 'Trascina per riordinare',
    removeHint: 'Togli questo post dal feed (il post resta)',
    publish: 'Rendi pubblico',
    publishAll: 'Sì, rendi tutto pubblico',
    add: 'aggiungi un post: cerca per titolo, o incolla il suo indirizzo',
    memberGone: 'Questo elemento non esiste più.',
    memberKind: 'Non è un post: un feed mostra solo post.',
    memberClosed: 'Non è pubblico: chi visita non vedrà questo post. Rendilo pubblico, o toglilo.',
    memberTwice: 'È in elenco due volte: viene mostrato una volta sola.',
    memberOpens: 'Questo post mostra {count} tua cosa privata. Rendere pubblici il post e questa cosa? | Questo post mostra {count} tue cose private. Rendere pubblici il post e queste cose?',
    errorMoved: 'L’elenco è cambiato altrove. È stato riletto; ripeti lo spostamento.',
    errorLocked: 'Questo elenco è bloccato.',
    errorOwner: 'Solo chi possiede la raccolta può cambiarla.',
    failed: {
      active: 'Non è stato possibile cambiare l’interruttore.',
      side: 'Non è stato possibile cambiare il post del visore laterale.',
      create: 'Non è stato possibile creare il feed.',
      words: 'Non è stato possibile salvare i testi.',
      publish: 'Non è stato possibile rendere pubblico il post.',
      add: 'Non è stato possibile aggiungere il post.',
      remove: 'Non è stato possibile togliere il post.',
      order: 'Non è stato possibile salvare l’ordine.'
    }
  },
  // The form for a feed's title and line.
  words: {
    title: 'Titolo',
    titleHint: 'Titolo, come lo legge chi visita',
    line: 'Riga sotto il titolo',
    lineHint: 'Una riga sotto il titolo'
  },
  // The owner's public posts that are in no feed.
  shelf: {
    title: 'Pubblici, in nessun feed',
    unread: 'Non è stato possibile leggere i tuoi post pubblici. Aggiorna per riprovare.',
    empty: 'Tutti i tuoi post pubblici sono in un feed.',
    openPost: 'Apri questo post',
    by: 'di {name}',
    add: 'Aggiungi a {feed}',
    addHint: 'Metti questo post alla fine di {feed}',
    close: 'Rendi privato',
    closeHint: 'Potrai leggerlo solo tu',
    closeAll: 'Rendi tutto privato',
    closeCount: 'Rendine privati {count}',
    ask: '{count} post sarà leggibile solo da te. Non viene eliminato nulla. | {count} post saranno leggibili solo da te. Non viene eliminato nulla.',
    // {parts}: askParts
    askWith: '{count} post e {parts} saranno leggibili solo da te. Non viene eliminato nulla. | {count} post e {parts} saranno leggibili solo da te. Non viene eliminato nulla.',
    askParts: '{count} immagine o nota mostrata solo lì | {count} immagini o note mostrate solo lì',
    closed: '{count} post ora è privato. | {count} post ora sono privati.',
    closedFailed: 'Non è stato possibile cambiarne {count}.',
    failed: 'L’operazione non è riuscita. Non è cambiato nient’altro.',
    undoFailed: 'Non è stato possibile rendere di nuovo pubblico {count} elemento. | Non è stato possibile rendere di nuovo pubblici {count} elementi.'
  },
  // The Garage's review of what guests made.
  review: {
    title: 'Contenuti fantasma',
    tabs: 'Quali contenuti',
    tab: {
      pending: 'in attesa',
      published: 'pubblicati',
      all: 'tutti'
    },
    refresh: 'Rileggi l’elenco',
    none: 'Nessun fantasma ha ancora creato qualcosa.',
    nonePending: 'Niente in attesa di revisione.',
    nonePublished: 'Nessun contenuto creato da un fantasma è pubblicato.',
    ghost: 'fantasma',
    ghostEntity: 'Entità fantasma #{id}',
    kind: {
      file: 'file',
      note: 'nota',
      post: 'post'
    },
    state: {
      pending: 'in attesa',
      published: 'pubblicato',
      publishedOn: 'pubblicato {when}'
    },
    publishHint: 'Pubblica: il Garage diventa contitolare di questo contenuto e tutti possono leggerlo',
    publishFailed: 'Non è stato possibile pubblicare questo contenuto.',
    unpublishHint: 'Ritira la pubblicazione: potranno leggerlo di nuovo solo il fantasma e il Garage',
    unpublishFailed: 'Non è stato possibile ritirare la pubblicazione.',
    count: '{shown} di {total}',
    refusedSeat: 'Solo il Dream Operator\'s Garage stesso rivede i contenuti fantasma. Un admin del Garage passa all’identità del Garage (il chip dell’identità), non alla propria maschera admin.',
    refusedOff: 'Su questo server la prova gratuita non è attiva, quindi non ci sono contenuti fantasma da rivedere.',
    refusedSilent: 'Il server non ha risposto. Aggiorna per riprovare.',
    refusedStatus: 'Non è stato possibile leggere l’elenco ({status}). Aggiorna per riprovare.'
  }
}
