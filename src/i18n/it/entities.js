export default {
  numbered: 'entità #{id}',
  alterEgos: {
    title: 'Alter ego',
    actingAs: 'agisci come',
    returnToRoot: 'Torna all’identità radice',
    subOf: 'sotto-entità di {name}',
    empty: 'ancora nessun alter ego',
    new: 'Nuovo alter ego…',
    newOf: 'Nuovo alter ego di {name}',
    thisEntity: 'questa entità',
    name: 'Nome',
    bio: 'Bio (facoltativa)',
    inherit: 'eredita dalla tua identità radice',
    inheritPhoto: 'foto del profilo (il volto della radice)',
    inheritBio: 'bio (solo se qui sopra non ne scrivi una)',
    disclosure: 'visibilità dell’origine',
    disclosePublic: 'pubblica: chiunque può risalire da questa identità a te',
    disclosePrivate: 'privata: gli altri vedono il filo svanire prima di arrivare a te',
    disclosureHint: 'La scelta è salvata nel record ORIGIN del profilo: una normale impostazione di riservatezza dei contenuti che potrai cambiare in seguito dalla costellazione dell’origine.',
    mint: 'Crea identità',
    createdPublic: 'Alter ego “{name}” creato: origine pubblica',
    createdPrivate: 'Alter ego “{name}” creato: origine privata',
    createFailed: 'Creazione non riuscita',
    switchFailed: 'Cambio non riuscito',
    logInAs: 'Accedi come {name}'
  },
  mask: {
    nowActing: 'Ora agisci come {name}',
    acting: 'in uso',
    switchFailed: 'cambio non riuscito',
    putOn: 'Indossa la maschera'
  },
  card: {
    noBio: '(nessuna bio)',
    joined: 'ingresso',
    organization: 'organizzazione',
    members: '{count} membro | {count} membri',
    origin: 'origine',
    originPioneer: 'il pioniere: la prima entità di questa installazione',
    joinedWhen: 'ingresso {when}'
  },
  pioneerName: 'Pioniere',
  pioneerMark: 'pioniere',
  anchors: {
    title: 'Ancoraggi',
    mintedAt: 'creazione',
    noMoment: 'nessun momento ancorato',
    profileSkeleton: 'scheletro del profilo',
    wallet: 'portafoglio',
    receipt: 'ricevuta',
    invite: {
      title: 'segreto d’invito',
      hint: 'Condividi questo segreto con chi vuoi invitare. Ogni segreto si usa una volta sola, e l’attesa prima del prossimo invito raddoppia ogni volta che ne fai uno.',
      number: 'Invito #{number}',
      unlocked: 'disponibile',
      unlocksIn: 'disponibile tra {wait}',
      inherited: '({count} ereditato da chi ti ha invitato) | ({count} ereditati da chi ti ha invitato)',
      generate: 'Genera segreto',
      fresh: 'Segreto · non usato',
      freshHint: 'appena creato: clicca per vederlo',
      notYet: 'Non ancora: l’invito #{number} sarà disponibile tra {wait}',
      failed: 'Generazione non riuscita'
    },
    recovery: {
      title: 'recupero della password',
      hint: 'Hai invitato tu questa persona. Se non riesce più a entrare, crea un segreto di recupero e consegnaglielo: reimposta solo la sua password, una volta sola, e vale solo per lei.',
      mint: 'Crea segreto di recupero',
      failed: 'Creazione non riuscita'
    },
    sessions: {
      title: 'sessioni',
      empty: 'nessuna sessione in elenco: i token creati prima del tracciamento delle sessioni compaiono solo dal loro prossimo accesso',
      unknownDevice: 'dispositivo sconosciuto',
      google: 'accesso con Google',
      current: 'questo dispositivo',
      revoke: 'Revoca questa sessione',
      lastSeen: 'ultima attività'
    },
    secrets: {
      title: 'i tuoi segreti',
      empty: 'ancora nessun segreto creato',
      numbered: 'Segreto #{id}',
      reset: 'reimpostazione · {status}',
      keyStatus: 'chiave · {status}',
      status: {
        used: 'usato',
        unused: 'non usato',
        active: 'attiva',
        revoked: 'revocata'
      },
      key: 'chiave',
      recovered: 'recuperato',
      recovers: 'recupera',
      usedBy: 'usato da'
    }
  },
  wait: {
    seconds: '{count} s',
    minutes: '{count} min',
    hours: '{count} h',
    days: '{count} g',
    years: '{count} a'
  },
  contributions: {
    instances: 'Istanze',
    plumbing: 'interni',
    noInstances: 'Ancora nessuna istanza di scheletro.',
    ofSchema: 'di {schema}',
    posts: 'Post',
    noPosts: 'Ancora nessun post.',
    postNumbered: 'post #{id}',
    content: 'Contenuti',
    noContent: 'Ancora nessun contenuto caricato.'
  },
  loadMore: 'carica altro',
  members: {
    open: 'apri {name}',
    sounds: '{count} suono pubblico | {count} suoni pubblici',
    founder: 'alla fondazione',
    member: 'membro',
    formerMember: 'ex membro',
    since: 'dal {year}',
    until: 'fino al {year}',
    title: 'Membri',
    memberOf: 'Membro di'
  },
  orgPanel: {
    title: 'Organizzazione',
    open: 'Apri la pagina dell’organizzazione',
    locked: 'La vita interna di {org} appartiene ai suoi membri.',
    lockedHint: 'Si entra su invito: un membro può mandartene uno in chat o condividere un segreto d’ingresso.',
    tree: 'albero delle decisioni',
    noSeats: 'Ancora nessun posto.',
    subOrgs: 'sotto-organizzazioni',
    noSubOrgs: 'Ancora nessuna sotto-organizzazione.',
    members: '{count} membro | {count} membri'
  },
  myOrgs: {
    title: 'Le mie organizzazioni',
    admin: 'admin',
    subOrgOf: 'sotto-organizzazione di {org}'
  },
  polls: {
    title: 'I miei sondaggi',
    empty: 'Ancora nessun sondaggio di accesso: compaiono qui quando qualcuno chiede un tuo contenuto, o tu chiedi quello di qualcun altro.',
    youDecide: 'decidi tu',
    yourRequest: 'la tua richiesta'
  },
  reference: {
    title: 'Riferimento'
  },
  references: {
    title: 'Citata in',
    related: 'Collegata a',
    open: '{role}: apri',
    published: 'Pubblicati',
    made: 'Creati',
    madeWithOthers: 'Creati con altri',
    appearsIn: 'Compare in',
    subjectOf: 'È il soggetto di',
    mentionedIn: 'Menzionata in'
  },
  relation: {
    PUBLISHER: 'editore',
    AUTHOR: 'autore',
    COAUTHOR: 'coautore',
    FEATURED: 'ospite',
    SUBJECT: 'soggetto',
    MENTIONED: 'menzione'
  },
  origin: {
    title: 'Costellazione dell’origine',
    fog: 'qui il filo svanisce',
    fogHint: 'questa identità tiene privata la sua origine',
    thisEntity: 'questa entità',
    youAreHere: 'sei qui',
    hidden: 'origine nascosta agli altri',
    visible: 'origine visibile a tutti',
    empty: 'niente da dipanare',
    unravelsTo: 'si dipana fino a',
    invitedBy: 'su invito di',
    hops: 'a {count} grado di distanza | a {count} gradi di distanza',
    you: 'tu',
    thisIsYou: 'Questa è la tua identità',
    chain: 'Catena degli inviti: {names}',
    disclosed: 'Origine rivelata: il filo è visibile a tutti',
    concealed: 'Origine nascosta: gli altri vedono il filo svanire',
    changeFailed: 'impossibile cambiare la visibilità'
  },
  related: {
    title: 'Entità collegate: di chi è o di chi parla'
  }
}
