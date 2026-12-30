export default {
  // The grid of keys and values.
  table: {
    noKeys: '(nessuna chiave)',
    renameKey: 'rinomina {name}: scegli un’altra etichetta',
    removeKey: 'rimuovi la chiave {name}',
    renameHead: 'rinomina {name} con un’etichetta esistente',
    cancel: 'annulla',
    addKey: 'chiave',
    addKeyHint: 'aggiungi una chiave (un’etichetta esistente)',
    addKeyHead: 'aggiungi una chiave: scegli un’etichetta esistente',
    cellPlaceholder: 'testo, o incolla un riferimento [[pathos:…]]',
    cycle: 'già aperto qui sopra: un ciclo',
    replace: 'sostituisci questo riferimento',
    unfold: 'apri questo scheletro',
    dropHere: 'trascina qui uno scheletro',
    dropToAdd: 'trascina uno scheletro per aggiungerlo',
    emptyList: '(elenco vuoto)',
    withheld: 'trattenuto',
    tapToSet: 'tocca per impostare',
    unbound: 'vuoto',
    axisCol: 'col.',
    axisRow: 'riga',
    flipToRow: 'chiavi nella prima colonna: passa a una riga in alto',
    flipToColumn: 'chiavi nella riga in alto: passa a una prima colonna',
    flipToRowView: 'chiavi nella prima colonna: passa a una riga in alto (solo la disposizione nel visore; l’asse salvato non cambia)',
    flipToColumnView: 'chiavi nella riga in alto: passa a una prima colonna (solo la disposizione nel visore; l’asse salvato non cambia)',
    putBack: 'rimetti {name}',
    undoRemove: 'annulla la rimozione di {name}',
    accepts: 'accetta {kind}',
    anyContent: 'qualsiasi contenuto',
    keyTools: '⇄ rinomina (scegli un’altra etichetta) · × rimuovi · trascina per riordinare'
  },
  layout: {
    vertical: 'Disponi lo scheletro in verticale: chiavi nella prima colonna, elenchi come colonne',
    horizontal: 'Disponi lo scheletro in orizzontale: chiavi in alto, elenchi da sinistra a destra',
    verticalShort: 'Disponi lo scheletro in verticale: chiavi nella prima colonna',
    horizontalShort: 'Disponi lo scheletro in orizzontale: chiavi in alto'
  },
  // Who may write a field, and whether a whole skeleton is locked.
  lock: {
    locked: 'bloccato: questo campo lo scrive la piattaforma, non una mano',
    unlocked: 'sbloccato: questo campo lo modifica chi lo possiede',
    chained: 'incatenato alla pathchain ({origin})',
    chainedOk: 'incatenato alla pathchain ({origin}), verificato: il valore è un dato della catena stessa',
    chainedViolated: 'incatenato alla pathchain ({origin}), CONTRADDETTO: la catena dice {expected}, il record indica {actual}',
    chainedUnbound: 'incatenato alla pathchain ({origin}), ancora vuoto: la catena dice {expected}',
    chainedUnreadable: 'incatenato alla pathchain ({origin}), origine illeggibile',
    chainedUnreadableWhy: 'incatenato alla pathchain ({origin}), origine illeggibile: {reason}',
    cycle: '{state}. Clicca per passare da sbloccato → bloccato → incatenato',
    unproven: 'Blocco non provato: il nodo LOCK è violato; vedi l’incidente di integrità',
    sealed: 'Una versione sigillata: i sigilli non si aprono mai; crea un fork per lavorare su una copia',
    isLocked: 'Bloccato',
    unlock: 'Bloccato: clicca per sbloccare',
    lock: 'Sbloccato: clicca per bloccare (congela chiavi e celle)',
    asked: 'Richiesta inviata a chi ti gestisce: il cambio sarà possibile quando il sondaggio sarà approvato; allora clicca di nuovo.',
    askedInChat: 'Richiesta inviata a chi ti gestisce: il cambio sarà possibile quando il sondaggio nella vostra conversazione sarà approvato; allora clicca di nuovo.',
    wordLocked: 'bloccato',
    wordSealed: 'sigillato',
    wordSealedVersion: 'versione sigillata',
    wordUnproven: 'non provato',
    wordLockUnproven: 'blocco non provato'
  },
  // Asking which fact of the chain a field is derived from. The words owner,
  // moment, ancestor and the dotted forms are typed as they are.
  chain: {
    title: 'Incatena {name} alla pathchain',
    message: 'L’espressione di origine da cui la piattaforma ricava questo campo: owner · moment · ancestor, un passo oltre (owner.ancestor, owner.moment), o l’elemento di un campo vicino (TARGET.owner, MEMBER.moment).',
    confirm: 'Incatena'
  },
  integrity: {
    verified: 'prova verificata: la spina e il legame di ogni chiave attiva',
    violated: 'integrità violata: {check}',
    checkOn: '{check} su {element}'
  },
  card: {
    untitled: 'Scheletro #{id}',
    instanceOf: 'Istanza di',
    keys: '{count} chiave | {count} chiavi',
    withheld: 'chiavi trattenute',
    withheldWhy: 'chiavi trattenute: verifica di integrità non superata',
    schemaId: 'schema #{id}',
    schemaIdLocked: 'schema #{id} (chiavi bloccate)',
    axis: 'asse {axis}'
  },
  mini: {
    addressCopied: 'indirizzo copiato',
    copyAddress: 'copia l’indirizzo completo dello scheletro',
    schemaBadge: 'SCHEMA',
    schema: 'schema',
    skeleton: 'scheletro',
    instanceOf: 'istanza di {name}',
    renameHint: 'doppio clic per rinominare'
  },
  // Filling an instance's fields.
  editor: {
    fields: 'Campi ({count}) | Campi ({count})',
    hint: 'clicca un valore per modificarlo: scrivi, oppure trascina / scegli un elemento a destra',
    field: 'Campo',
    accepts: 'Accetta',
    content: 'Contenuto',
    any: 'qualsiasi',
    editText: 'Modifica testo',
    pickDate: 'Scegli una data',
    clear: 'Svuota',
    chainFills: 'vuoto: lo riempie la catena',
    platformFills: 'vuoto: lo riempie la piattaforma',
    dateHint: 'clicca per scegliere una data, o trascina / scegli un momento',
    typeHint: 'clicca per scrivere, o trascina / scegli un elemento',
    dropHint: {
      entity: 'trascina o scegli un’entità',
      node: 'trascina o scegli un nodo',
      post: 'trascina o scegli un post',
      path: 'trascina o scegli un percorso',
      label: 'trascina o scegli un’etichetta',
      skeleton: 'trascina o scegli uno scheletro',
      dashboard: 'trascina o scegli una dashboard',
      moment: 'trascina o scegli un momento',
      secret: 'trascina o scegli un segreto',
      link: 'trascina o scegli un link',
      element: 'trascina o scegli un elemento'
    },
    populate: 'Compila',
    upload: 'Carica',
    uploadHint: 'Carica un file / salva un link / scrivi un nodo',
    buildPost: 'Crea post',
    buildPostHint: 'Scrivi un post',
    fresh: 'Appena creati: trascinali o sceglili per un campo',
    selectFirst: 'Scegli prima un campo (clicca una riga)',
    isChained: '{name} è incatenato alla pathchain ({origin}): si ricava, non si imposta mai a mano',
    isLocked: '{name} è bloccato: lo scrive la piattaforma',
    refuses: '{name} accetta {kind}, non {given}'
  },
  instances: {
    none: 'nessuna istanza',
    dig: 'Entra nelle istanze di questa istanza',
    more: '+ {count} altra… | + altre {count}…',
    // Ages on a narrow row: as short as the language allows.
    minutes: '{count}m | {count}m',
    hours: '{count}h | {count}h',
    days: '{count}g | {count}g'
  },
  squares: {
    template: 'modello / origine'
  },
  // The panel beside the list: what one skeleton holds.
  usages: {
    head: 'Struttura',
    open: 'apri',
    openHint: 'Apri la vista completa della struttura',
    empty: 'Scegli uno scheletro per vedere che cosa contiene.',
    identity: 'identità',
    slots: 'campi',
    labels: 'etichette',
    unbound: '(vuoto)',
    origin: 'origine / modello',
    instanceOf: 'istanza di #{id}'
  },
  error: {
    lockFlip: 'Cambio del blocco non riuscito',
    rename: 'Impossibile rinominare',
    axis: 'Impossibile salvare l’asse',
    lock: 'Impossibile cambiare il blocco',
    changeKey: 'Impossibile cambiare la chiave',
    removeKey: 'Impossibile rimuovere la chiave',
    putBack: 'Impossibile rimettere la chiave',
    reorder: 'Impossibile riordinare',
    save: 'Impossibile salvare',
    addToList: 'Impossibile aggiungere all’elenco',
    remove: 'Impossibile rimuovere',
    moment: 'Impossibile creare il momento'
  },
  // A merged pull request, drawn as a card.
  pullRequest: {
    noRepo: 'repository sconosciuto',
    untitled: '(pull request senza titolo)'
  }
}
