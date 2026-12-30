export default {
  // ConnectPage: an application asks for an account
  connect: {
    head: 'connetti',
    gets: 'Riceve',
    name: 'Il tuo nome',
    work: 'Ciò che crei lì',
    approve: 'Connetti',
    linkGoogle: 'Collega Google',
    otherAccount: 'Usa un altro account',
    over: {
      gone: 'Questa richiesta non è disponibile.',
      framed: 'Apri questa pagina in una scheda tutta sua.',
      away: 'pathos.cloud non ha risposto. Ricarica per riprovare.'
    },
    obstacle: {
      google: 'Prima collega Google. Una copia di ciò che crei va sul tuo Drive.',
      seat: 'Questo account fa già parte del suo team.'
    },
    changed: 'Ora l’accesso è con un altro account.',
    failed: 'Non ha funzionato. Riprova.',
    googleAway: 'Google ora non è disponibile.'
  },
  // ErrorNotFound
  notFound: {
    art: 'Talavero, il polpo di porcellana, a guardia di un percorso che non esiste',
    text: 'Percorso non trovato nella pathchain. Talavero ha cercato dappertutto: ciò che doveva essere qui non è mai stato creato, oppure l’indirizzo è scritto male.',
    back: 'Torna al feed'
  },
  // FeedPage
  feed: {
    expand: 'Espandi il feed',
    collapse: 'Comprimi il feed',
    resize: 'Trascina per ridimensionare il feed: la barra è la maniglia'
  },
  // FileTreePage
  files: {
    title: 'Albero dei file',
    browseAll: 'sfoglia tutto',
    mine: 'il mio sotto-albero',
    reload: 'ricarica',
    entity: 'entità #{id}',
    you: 'tu',
    all: 'tutti i file',
    allHint: 'registri condivisi + un sotto-albero per entità',
    owner: 'sotto-albero dell’entità',
    loading: 'caricamento dell’albero…',
    empty: 'Ancora nessuna cartella di file.',
    loadFailed: 'caricamento non riuscito',
    treeFailed: 'impossibile caricare l’albero'
  },
  // LabelExplorerPage
  labels: {
    title: 'Etichette',
    search: 'Cerca etichette...',
    results: 'Risultati della ricerca: clicca per raggiungere l’etichetta',
    system: 'Etichette di sistema: entra in un quadrato per scoprirne la discendenza',
    unread: 'Impossibile caricare le etichette: {reason}',
    unknownError: 'errore sconosciuto',
    empty: 'Ancora nessuna etichetta di sistema. Esegui il seeder:'
  },
  // LegalPage: the words round a document in English; round a Spanish one the
  // page speaks Spanish by itself
  legal: {
    nav: 'Documenti legali',
    privacy: 'privacy',
    terms: 'termini',
    assistance: 'assistenza',
    unavailable: 'Questa pagina ora non è disponibile. Scrivi a {address}',
    receipt: 'letto dal vivo da una nota firmata di {author}',
    version: 'versione {hash}',
    appSection: 'questa sezione fa parte dell’app, non della nota firmata qui sopra'
  },
  // NodeEditPage
  nodeEdit: {
    back: 'Torna al visore',
    editing: 'Modifica',
    notFound: 'Nodo non trovato.',
    notYours: 'Puoi modificare solo i nodi che possiedi.',
    view: 'Vedi nodo',
    saved: 'Salvato.',
    saveFailed: 'Salvataggio non riuscito',
    error: 'Errore'
  },
  // NodeExplorerPage
  nodes: {
    title: 'Nodi',
    search: 'Cerca contenuti...'
  },
  // SkeletonExplorerPage
  skeletons: {
    title: 'Scheletri',
    filter: 'Filtra scheletri...',
    roots: 'Modelli e directory: entra in un quadrato per scoprirne le istanze',
    empty: 'Ancora nessuno scheletro. Esegui i seeder:'
  },
  // OrgDetailPage
  org: {
    members: '{count} membro | {count} membri',
    subOf: 'sotto-organizzazione di {name}',
    acting: 'in uso',
    wear: 'Indossa la maschera',
    wearFailed: 'cambio non riuscito',
    nowActing: 'Ora agisci come {name}',
    locked: 'La vita interna di {name} appartiene ai suoi membri.',
    lockedHint: 'Si entra su invito: un membro può mandartene uno in chat o condividere un segreto d’ingresso.',
    missing: 'Questa organizzazione non esiste.',
    tree: 'albero delle decisioni',
    subs: 'sotto-organizzazioni',
    subsEmpty: 'Ancora nessuna sotto-organizzazione.',
    subNew: 'Nuova sotto-organizzazione',
    subName: 'Nome della sotto-organizzazione',
    subLead: 'Guidata da (maschera)',
    subFailed: 'creazione non riuscita',
    rules: 'regole',
    rulesEmpty: 'Ancora nessuna regola incatenata: pubblica come organizzazione, poi incatena qui il post.',
    resources: 'albero delle risorse',
    resourcesEmpty: 'Ancora niente di condiviso.',
    share: 'condividi qualcosa',
    shareHint: 'Scegli un elemento che possiedi: viene concesso all’organizzazione e alla maschera di ogni membro, e arriva nell’albero delle risorse.',
    shared: 'Condiviso: concesso a {count} maschera. | Condiviso: concesso a {count} maschere.',
    shareFailed: 'condivisione non riuscita',
    invite: 'invita un’entità',
    inviteFind: 'Trova un’entità…',
    inviteRole: 'Titolo del ruolo (un dato, ad es. “VP di Stregoneria e Propaganda”)',
    inviteReports: 'Risponde a (maschera)',
    inviteAdmin: 'Posto da admin',
    inviteMessage: 'Messaggio (viaggia nella chat dell’invito)',
    inviteSend: 'Invia invito',
    inviteSent: 'Invito inviato: arriva nella chat con l’entità invitata.',
    inviteSentTo: 'Invito inviato a {name}: arriva nella vostra chat.',
    inviteFailed: 'invito non riuscito'
  },
  // OrganizationsPage
  orgs: {
    title: 'Organizzazioni',
    // to found (create) one
    found: 'Fonda un’organizzazione',
    foundConfirm: 'Fondala',
    foundFailed: 'creazione non riuscita',
    new: 'nuova organizzazione',
    name: 'Nome',
    roleTitle: 'Il titolo del tuo ruolo',
    about: 'Descrizione (facoltativa)',
    invitations: 'inviti',
    inviteRole: 'come “{title}”',
    inviteFrom: 'da {name}',
    accepted: 'Ora ne fai parte: la tua maschera è pronta.',
    acceptFailed: 'accettazione non riuscita',
    mine: 'le mie organizzazioni',
    mineEmpty: 'Non fai ancora parte di nessuna organizzazione: fondane una qui sopra, o riscatta un segreto d’ingresso qui sotto.',
    admin: 'admin',
    join: 'entra con un segreto',
    joinHint: 'Qualcuno ti ha dato il segreto d’ingresso di un’organizzazione? Riscattalo qui: la tua maschera viene creata all’istante.',
    joinSecret: 'Segreto d’ingresso (hash)',
    joinSubmit: 'Entra',
    joined: 'Ora ne fai parte: la tua maschera è pronta.',
    joinFailed: 'ingresso non riuscito'
  }
}
