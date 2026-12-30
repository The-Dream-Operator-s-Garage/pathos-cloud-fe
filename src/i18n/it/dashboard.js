export default {
  untitled: '(senza titolo)',
  untitledBoard: '(dashboard senza titolo)',
  slots: '{count} campo | {count} campi',
  depth: 'profondità {depth}',
  by: 'di {name}',
  instanceOf: 'istanza di {name}',
  cuentista: {
    about: 'il cantastorie che conta',
    ask: 'chiedi di questa dashboard…',
    empty: 'Ancora niente: chiedi delle tabelle di questa dashboard.',
    placeholder: 'Chiedi, o di’ che cosa cambiare; trascina qui degli elementi per dare contesto',
    send: 'Chiedi a Cuentista (gli concede di leggere i riferimenti della dashboard)',
    absent: 'Cuentista non è presente in questo mondo.',
    sendFailed: 'invio non riuscito'
  },
  board: {
    nameTitle: 'Il nome della dashboard, un dato dello scheletro; premi Invio o esci dal campo',
    hint: 'dividi un campo · trascina la presa di un divisore · trascina qui degli elementi',
    saveTemplate: 'Salva come modello',
    saveTemplateTitle: 'Salva questa disposizione come modello: un componente per campo, l’albero con i campi come foglie',
    saveTemplateNote: 'Il nome dello schema: un componente per campo, con questa disposizione come layout.',
    unreadable: 'questa dashboard non si può leggere qui',
    layoutFailed: 'la disposizione non è stata salvata',
    renameFailed: 'nuovo nome rifiutato',
    templateFailed: 'il modello non è stato salvato'
  },
  card: {
    kind: 'Una dashboard: una bacheca di elementi',
    depthTitle: 'fin dove scendono le divisioni',
    origin: 'Istanza di',
    arrange: 'Disponi questa dashboard: dividi, ridimensiona, riempi i campi',
    arrangeDone: 'Fine disposizione'
  },
  composer: {
    name: 'dai un nome a questa dashboard (facoltativo)',
    templateTitle: 'Il modello: DASHBOARD è un solo campo libero; un modello elenca i suoi componenti',
    components: '{count} componente | {count} componenti',
    findKind: {
      entity: 'trova un’entità per {slot}',
      node: 'trova un nodo per {slot}',
      post: 'trova un post per {slot}',
      path: 'trova un percorso per {slot}',
      label: 'trova un’etichetta per {slot}',
      skeleton: 'trova uno scheletro per {slot}',
      dashboard: 'trova una dashboard per {slot}',
      moment: 'trova un momento per {slot}',
      secret: 'trova un segreto per {slot}',
      link: 'trova un link per {slot}',
      element: 'trova un elemento per {slot}'
    },
    findElement: 'trova un elemento per {slot}',
    firstSlot: 'IL PRIMO CAMPO',
    clear: 'svuota',
    create: 'Crea dashboard',
    needsFirst: 'una dashboard ha bisogno del suo primo elemento, il campo radice; potrai dividerlo una volta creata',
    needsOne: 'riempi almeno {count} componente del modello | riempi almeno uno dei {count} componenti del modello',
    failed: 'la dashboard non è stata creata'
  },
  dock: {
    head: 'Dashboard',
    minimize: 'Riduci nella barra di navigazione',
    closeTab: 'Chiudi scheda',
    newBoard: 'Nuova dashboard',
    yourBoards: 'Le tue dashboard',
    share: 'Condividi questa dashboard in una conversazione',
    arrange: 'Disponi questa dashboard',
    arrangeDone: 'Fine disposizione',
    noBoards: '(nessuna dashboard)',
    empty: 'vuota'
  },
  mini: {
    again: 'di nuovo questa dashboard',
    templateTitle: 'il modello di cui questa dashboard è un’istanza',
    cycle: 'questa dashboard è già qui sopra: un ciclo non si disegna più a fondo',
    depthSpent: 'qui la profondità impostata è esaurita: apri la dashboard per leggerla'
  },
  slot: {
    splitSide: 'Dividi fianco a fianco',
    splitStacked: 'Dividi sopra e sotto',
    openWindow: 'Apri in una finestra',
    clear: 'Svuota questo campo',
    drop: 'o trascina qui un elemento',
    feeds: 'controllo dei feed di prova',
    feedsTitle: 'Metti in questo campo il controllo dei feed di prova',
    review: 'revisione dei contenuti fantasma',
    reviewTitle: 'Metti in questo campo la revisione dei contenuti creati dai fantasmi (la legge l’identità stessa del Garage)',
    emptyNamed: '{slot}: vuoto',
    empty: 'campo vuoto',
    template: 'campo del modello {slot}',
    templateTakes: 'campo del modello {slot}: accetta {kind}'
  },
  split: {
    drag: 'Trascina per ridimensionare',
    dragEven: 'Trascina per ridimensionare · doppio clic per pareggiare',
    joinSecond: 'Unisci: tieni solo il secondo riquadro di questa divisione',
    joinFirst: 'Unisci: tieni solo il primo riquadro di questa divisione'
  },
  picker: {
    placeholder: 'trova un elemento (una dashboard, un post, un nodo, un’etichetta…) o incolla il suo indirizzo',
    address: 'indirizzo',
    yourBoards: 'le tue dashboard',
    nothing: 'niente con quel nome',
    start: 'scrivi un nome o incolla un indirizzo'
  },
  obs: {
    title: 'Tabella di osservabilità',
    window: 'I giorni letti da questa tabella',
    edit: 'Apri lo scheletro di questa tabella per modificarne i campi',
    refresh: 'Rileggi la tabella',
    fix: 'Apri lo scheletro della tabella (il chip qui sopra) e correggi il campo.',
    gridLabel: 'Clic per cella dello schermo, {cols} colonne per {rows} righe',
    upTo: 'fino a {count}',
    clicks: '{count} clic | {count} clic',
    built: 'calcolata {when}',
    builtTitle: 'Quando è stato aggregato l’ultima volta il giorno più recente di questa finestra',
    refusal: {
      admins: 'La leggono gli admin dell’organizzazione di cui parla questa tabella. Passa alla tua maschera admin di quell’organizzazione (il chip dell’identità), poi aggiorna.',
      notShared: 'Questa tabella non è condivisa con l’identità con cui stai agendo.',
      absent: 'Su questo server l’osservabilità non è attiva, oppure questo indirizzo non è una tabella.',
      silent: 'Il server non ha risposto. Aggiorna per riprovare.',
      other: 'Non è stato possibile leggere la tabella ({status}). Aggiorna per riprovare.'
    }
  },
  sessions: {
    head: 'Attività delle sessioni',
    active: '{count} attiva | {count} attive',
    session: 'Sessione',
    device: 'Dispositivo',
    ip: 'IP',
    none: '(nessuna sessione attiva)',
    current: 'questo dispositivo',
    signedIn: 'accesso {when}',
    seen: 'attività {when}',
    unknown: 'sconosciuto',
    mobile: 'mobile',
    app: 'app',
    browser: 'browser'
  }
}
