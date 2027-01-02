export default {
  // The per-kind search bars, and the copied element every search bar offers.
  search: {
    clipboard: 'Nei tuoi appunti',
    find: {
      posts: 'Trova un post…',
      entities: 'Trova qualcuno…',
      labels: "Trova un'etichetta…",
      nodes: 'Trova un nodo…',
      paths: 'Trova un percorso…',
      skeletons: 'Trova uno schema…',
      moments: 'Trova un momento…',
      links: 'Trova un link…'
    }
  },
  // One fact on a card's foot or beside a grant.
  fact: {
    by: 'da {name}'
  },
  // The words before the thing an element came out of: "Comment on <chip>".
  origin: {
    commentOn: 'Commento su',
    forkOf: 'Fork di'
  },
  // Who can read an element.
  access: {
    who: 'chi può leggerlo',
    public: 'pubblico: il mondo è sul percorso',
    history: 'cronologia delle concessioni: il percorso ACCESS sulla catena',
    world: 'il mondo',
    unpublish: 'Rendi privato: togli il mondo dal percorso',
    revoke: 'Revoca {name}',
    revokeGrant: 'Revoca questa concessione',
    onlyYou: 'Solo tu: nessuna concessione registrata su questo elemento.'
  },
  // A private element, and asking its owner for access.
  locked: {
    address: 'elemento privato',
    title: 'Elemento privato',
    guard: 'Talavero, il polpo di porcellana, a guardia di un elemento privato',
    guardThis: 'Talavero, il polpo di porcellana, a guardia di questo elemento privato',
    text: 'Non hai accesso a questo elemento. Se vuoi davvero vederne il contenuto, chiedi il permesso a chi lo possiede.',
    note: 'Puoi vedere l’hash di questo elemento, ma il contenuto appartiene a qualcun altro. Chiedi l’accesso a chi lo possiede.',
    request: 'Richiedi accesso',
    why: 'Perché ti serve l’accesso? (messaggio facoltativo)',
    send: 'Chiedi il permesso',
    sent: 'Richiesta inviata: chi lo possiede ha ricevuto il tuo messaggio e un sondaggio di accesso.',
    pending: 'Accesso già richiesto: chi lo possiede ha il tuo messaggio e un sondaggio in attesa.',
    noChannel: 'Le richieste passeranno dalle chat quando saranno disponibili: per ora chiedi direttamente a chi lo possiede.',
    failed: 'Richiesta non riuscita'
  },
  // Who, for whom and when, under a card's head.
  byline: {
    openProfile: '{name}: apri profilo',
    openTheProfile: '{name}: apri il profilo',
    openOrganization: '{name}: apri organizzazione',
    openSeatOrganization: '{name}: pubblicato sotto questo posto. Apri organizzazione',
    openMoment: '{when}: apri momento'
  },
  foot: {
    copyAddress: 'Copia l’indirizzo nella pathchain',
    addressCopied: 'Indirizzo copiato'
  },
  // An element's address, recomputed and read out.
  inspection: {
    recomputes: 'indirizzo ricalcolato come',
    recomputation: 'ricalcolo',
    binds: 'l’indirizzo vincola',
    excludes: 'NON vincola',
    notDerivable: 'non ricavabile, per scelta: {reason}',
    covers: 'la firma copre',
    fields: 'campi firmati',
    signature: 'firma',
    holds: 'regge: l’indirizzo corrisponde al suo momento e al suo autore',
    contradicted: 'CONTRADDETTO: l’indirizzo non corrisponde',
    noProtobuf: 'non disponibile (nessun protobuf da cui ricalcolare)',
    valid: 'valida',
    invalid: 'NON VALIDA',
    invalidWhy: 'NON VALIDA: {reason}',
    unsigned: 'non firmato (elemento anteriore alla spina di verità: garantisce solo il server)',
    unavailable: 'non disponibile'
  },
  // A file whose author keeps it on their own storage.
  held: {
    title: 'Conservato altrove',
    revoked: 'Chi l’ha creato lo tiene su un proprio spazio di archiviazione e ha tolto l’accesso a questo server. Si vedrà di nuovo se lo ricollega.',
    unreachable: 'Chi l’ha creato lo tiene su un proprio spazio di archiviazione, che in questo momento non risponde.',
    checksum: 'Chi l’ha creato lo tiene su un proprio spazio di archiviazione, e ciò che c’è ora non è ciò che era stato registrato. Non viene mostrato.',
    missing: 'Chi l’ha creato lo tiene su un proprio spazio di archiviazione, e non è più lì.',
    unlinked: 'Chi l’ha creato lo teneva su un proprio spazio di archiviazione, che non è più collegato.',
    unread: 'Chi l’ha creato lo tiene su un proprio spazio di archiviazione. In questo momento non è stato possibile leggerlo.'
  },
  // A pasted address or file the editor offers to add as an element.
  catch: {
    use: 'Usalo',
    useHint: 'Metti qui la mini vista del nodo #{id}: non si crea nulla di nuovo',
    addLink: 'Aggiungi link',
    addFile: 'Aggiungi file',
    keepText: 'Lascialo come testo semplice',
    leaveFile: 'Non aggiungere il file',
    existing: 'già nella tua pathchain · nodo #{id}',
    existingWhat: '{what}: già nella tua pathchain · nodo #{id}',
    link: 'aggiungerlo con la mini vista?',
    linkWhat: '{what}: aggiungerlo con la mini vista?',
    file: '{what}: aggiungerlo alla tua pathchain?',
    // {kind}: the word for the element found (vocab.kind)
    undo: 'Annulla',
    embed: 'Incorpora',
    found: '{kind}: incorporarlo con la mini vista?',
    embedded: '{kind}: incorporato'
  },
  // The markdown editors (components/editor).
  editor: {
    bar: 'Formato del testo',
    write: 'Scrivi',
    preview: 'Anteprima',
    refControls: 'Come appare questo riferimento',
    asMini: 'Mini vista',
    asPill: 'Pillola',
    refRemove: 'Rimuovi questo riferimento',
    lost: 'Un riferimento il cui elemento non esiste più è stato rimosso da questo testo | {count} riferimenti i cui elementi non esistono più sono stati rimossi da questo testo',
    saveVersion: 'Salva nuova versione',
    saving: 'Salvataggio…',
    draftKept: 'Bozza conservata',
    draftTooLong: 'Troppo lungo per una bozza: salva prima di uscire',
    loadFailed: 'Impossibile aprire il testo',
    saveFailed: 'Impossibile salvare la nuova versione'
  },
  // The verdict light on a chip.
  integrity: {
    chained: 'incatenato alla pathchain ({origin}): il valore è un dato della catena stessa, ricavato di nuovo e verificato',
    contradicted: 'catena contraddetta ({origin}): la catena dice {expected}, il record indica {actual}',
    nothing: 'niente',
    verified: 'prova verificata',
    verifiedFile: 'prova verificata: file della catena presente e decodificabile (questo tipo non è firmato)',
    check: 'integrità',
    violatedReport: 'integrità violata: {check}. Clicca per il rapporto di Talavero',
    violatedNoReport: 'integrità violata: {check}. Rapporto non disponibile'
  },
  chip: {
    locked: 'Elemento privato: clicca per richiedere l’accesso',
    claim: 'tesi · {status}',
    openWindow: {
      entity: 'apri questa entità in una finestra a comparsa',
      node: 'apri questo nodo in una finestra a comparsa',
      post: 'apri questo post in una finestra a comparsa',
      path: 'apri questo percorso in una finestra a comparsa',
      label: 'apri questa etichetta in una finestra a comparsa',
      skeleton: 'apri questo scheletro in una finestra a comparsa',
      dashboard: 'apri questa dashboard in una finestra a comparsa',
      moment: 'apri questo momento in una finestra a comparsa',
      pioneer: 'apri questo pioniere in una finestra a comparsa',
      secret: 'apri questo segreto in una finestra a comparsa',
      link: 'apri questo link in una finestra a comparsa',
      action: 'apri questa azione in una finestra a comparsa',
      element: 'apri questo elemento in una finestra a comparsa'
    }
  },
  // A mini's head.
  mini: {
    hashCopied: 'hash copiato',
    copyHash: {
      entity: 'copia l’hash completo dell’entità',
      node: 'copia l’hash completo del nodo',
      post: 'copia l’hash completo del post',
      path: 'copia l’hash completo del percorso',
      label: 'copia l’hash completo dell’etichetta',
      skeleton: 'copia l’hash completo dello scheletro',
      dashboard: 'copia l’hash completo della dashboard',
      moment: 'copia l’hash completo del momento',
      pioneer: 'copia l’hash completo del pioniere',
      secret: 'copia l’hash completo del segreto',
      link: 'copia l’hash completo del link',
      action: 'copia l’hash completo dell’azione',
      element: 'copia l’hash completo dell’elemento'
    },
    showLabels: 'mostra l’etichetta ({count}) | mostra le etichette ({count})',
    hideLabels: 'nascondi le etichette',
    openWindow: 'apri in una finestra a comparsa'
  },
  votes: {
    upVotes: 'voti a favore',
    downVotes: 'voti contrari',
    thumbUp: 'Pollice su',
    thumbDown: 'Pollice giù',
    takeBackThumbUp: 'Togli il tuo pollice su',
    takeBackThumbDown: 'Togli il tuo pollice giù',
    voteUp: 'Vota a favore',
    voteDown: 'Vota contro',
    takeBackUp: 'Ritira il tuo voto a favore',
    takeBackDown: 'Ritira il tuo voto contrario',
    up: '{count} a favore | {count} a favore',
    down: '{count} contro | {count} contro',
    youUp: 'hai votato a favore',
    youDown: 'hai votato contro'
  },
  // Does an element's story on the chain hold?
  provenance: {
    verifying: 'verifica in corso',
    verified: 'catena verificata',
    broken: 'catena rotta',
    unsigned: 'non firmato',
    verifiedTitle: 'Firmato con la chiave del suo autore e ogni controllo incrociato regge: clicca per scaricare il pacchetto e verificarlo per conto tuo, offline',
    missingFile: 'file della catena mancante o illeggibile',
    crossCheck: 'un controllo incrociato non è riuscito',
    brokenTitle: 'La storia di questo elemento sulla catena non regge ({why})',
    unsignedTitle: 'Creato prima della spina di verità: coerente, ma garantisce solo il server'
  },
  refs: {
    structure: 'Apri struttura (visore dello scheletro)',
    content: 'Apri contenuto (visore del post)'
  },
  toggle: {
    manual: 'manuale',
    on: '{name}: attivo',
    off: '{name}: non attivo'
  },
  // A web page or a player shown inside a node.
  embed: {
    back: 'indietro',
    forward: 'avanti',
    unavailable: 'pagina non disponibile',
    openTab: 'apri in una scheda',
    failed: 'passaggio non riuscito'
  },
  // The floating window of one element.
  window: {
    minimize: 'Riduci nella striscia in alto',
    fullScreen: 'Schermo intero',
    openSide: {
      entity: 'Apri questa entità nel visore laterale',
      node: 'Apri questo nodo nel visore laterale',
      post: 'Apri questo post nel visore laterale',
      path: 'Apri questo percorso nel visore laterale',
      label: 'Apri questa etichetta nel visore laterale',
      skeleton: 'Apri questo scheletro nel visore laterale',
      dashboard: 'Apri questa dashboard nel visore laterale',
      moment: 'Apri questo momento nel visore laterale',
      secret: 'Apri questo segreto nel visore laterale',
      link: 'Apri questo link nel visore laterale',
      element: 'Apri questo elemento nel visore laterale'
    },
    copyLink: 'Copia link',
    linkCopied: 'Link copiato',
    copyPath: 'Copia il percorso nella pathchain',
    pathCopied: 'Percorso copiato',
    unpin: 'Non fissare più',
    commentSkeleton: 'Commenta questo scheletro',
    fork: 'Fork: una copia di lavoro con chiavi tue',
    forking: 'Creazione del fork…',
    share: 'Condividi in una conversazione',
    shareSeal: 'Condividi in una conversazione: prima sigilla un’istantanea',
    seal: 'Sigilla una versione: un’istantanea congelata, elencata tra le versioni',
    sealing: 'Sigillatura…',
    versions: 'Versioni: istantanee sigillate di questo scheletro',
    versionsHead: 'versioni sigillate',
    versionsNone: '(ancora nessuna sigillata)',
    openVersion: 'apri {address}',
    keepGoing: 'Continua',
    signIn: 'Accedi',
    skeleton: 'Scheletro',
    skeletonOf: 'Scheletro di {name}',
    showProfileSkeleton: 'Mostra lo scheletro del profilo',
    showSkeleton: 'Mostra lo scheletro',
    showPost: 'Mostra il post',
    showVisits: 'Mostra le visite',
    showEntity: 'Mostra l’entità',
    showElement: 'Mostra l’elemento'
  }
}
