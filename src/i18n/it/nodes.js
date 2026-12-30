export default {
  // Asking before a fork. {copy} is drawn in bold: ownedPath or ownedCopy.
  fork: {
    title: {
      node: 'Fork di questo nodo',
      post: 'Fork di questo post',
      comment: 'Fork di questo commento',
      fork: 'Fork di questo fork',
      path: 'Fork di questo percorso',
      label: 'Fork di questa etichetta',
      skeleton: 'Fork di questo scheletro',
      link: 'Fork di questo link',
      moment: 'Fork di questo momento',
      secret: 'Fork di questo segreto',
      entity: 'Fork di questa entità',
      element: 'Fork di questo elemento'
    },
    ownedPath: 'percorso tutto tuo',
    ownedCopy: 'copia tutta tua',
    pathText: 'Verrà creato per te un nuovo {copy}: il titolo viene copiato come punto di partenza e la catena di link sottostante è condivisa, così vedi gli stessi passi. Commenti, voti e allegati del tuo fork sono indipendenti dall’originale.',
    pathHint: 'Dopo la conferma arriverai sul tuo fork. Rinominalo, allegaci qualcosa o discutine senza toccare il percorso di partenza.',
    text: 'Verrà creata per te una nuova {copy}: il contenuto attuale viene ereditato come punto di partenza. Commenti e fork derivati vengono con lei, contrassegnati come ereditati. I voti partono da zero.',
    hint: 'Dopo la conferma arriverai sul tuo fork. Da lì ne modifichi il contenuto: ogni salvataggio crea una nuova versione concatenata al nodo ereditato.',
    cancel: 'annulla',
    confirm: 'Conferma fork',
    busy: 'creazione del fork…'
  },
  card: {
    kind: 'Un nodo {type}',
    edit: 'Modifica questo nodo'
  },
  mini: {
    untitled: 'Nodo #{id}',
    embed: 'Incorporato'
  },
  body: {
    empty: '(nessun contenuto)',
    withheld: 'testo trattenuto: verifica di integrità non superata',
    openReport: 'apri il rapporto di Talavero'
  },
  file: {
    name: 'file .{ext}',
    image: 'immagine .{ext}',
    imageAlt: 'immagine del nodo .{ext}',
    missing: 'Il file dietro questo nodo manca su disco ({address}).'
  },
  editor: {
    live: 'Dal vivo',
    raw: 'Sorgente',
    words: '{count} parola | {count} parole',
    chars: '{count} carattere | {count} caratteri',
    placeholder: 'Scrivi in markdown…',
    bold: 'Grassetto',
    italic: 'Corsivo',
    inlineCode: 'Codice in linea',
    codeBlock: 'Blocco di codice',
    bullets: 'Elenco puntato',
    numbers: 'Elenco numerato',
    quote: 'Citazione',
    link: 'Link',
    divider: 'Divisore',
    table: 'Tabella / scheletro: le chiavi sono etichette, le celle sono contenuto'
  },
  // What a node came out of.
  origin: {
    head: 'Origine',
    original: 'Creato da zero',
    forkedFrom: 'fork di',
    commentOn: 'commento su',
    openSource: 'Apri il nodo di partenza',
    openPost: 'Apri il post commentato',
    openNode: 'Apri il nodo commentato'
  }
}
