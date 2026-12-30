export default {
  // Asking before a fork. {copy} is drawn in bold: ownedPath or ownedCopy.
  fork: {
    title: {
      node: 'Diesen Knoten forken',
      post: 'Diesen Beitrag forken',
      comment: 'Diesen Kommentar forken',
      fork: 'Diesen Fork forken',
      path: 'Diesen Pfad forken',
      label: 'Dieses Label forken',
      skeleton: 'Dieses Skelett forken',
      link: 'Diesen Link forken',
      moment: 'Diesen Moment forken',
      secret: 'Dieses Geheimnis forken',
      entity: 'Diese Entität forken',
      element: 'Dieses Element forken'
    },
    ownedPath: 'ein neuer, eigener Pfad',
    ownedCopy: 'eine neue, eigene Kopie',
    pathText: 'Für dich entsteht {copy}: Der Titel wird als Ausgangspunkt kopiert, und die zugrunde liegende Kette von Links wird geteilt, damit du dieselben Schritte siehst. Kommentare, Stimmen und Anhänge deines Forks sind vom Original unabhängig.',
    pathHint: 'Nach dem Bestätigen landest du auf deinem Fork. Benenne ihn um, häng etwas an oder diskutiere darüber, ohne den Ausgangspfad zu verändern.',
    text: 'Für dich entsteht {copy}: Der aktuelle Inhalt wird als Ausgangspunkt geerbt. Kommentare und Unter-Forks kommen mit und sind als geerbt markiert. Die Stimmen beginnen bei null.',
    hint: 'Nach dem Bestätigen landest du auf deinem Fork. Bearbeite dort seinen Inhalt: Jedes Speichern erstellt eine neue Version, die an den geerbten Knoten anschließt.',
    cancel: 'abbrechen',
    confirm: 'Forken',
    busy: 'wird geforkt…'
  },
  card: {
    kind: 'Ein Knoten vom Typ {type}',
    edit: 'Diesen Knoten bearbeiten'
  },
  mini: {
    untitled: 'Knoten #{id}',
    embed: 'Einbettung'
  },
  body: {
    empty: '(kein Inhalt)',
    withheld: 'Text zurückgehalten: Integritätsprüfung fehlgeschlagen',
    openReport: 'Talaveros Bericht öffnen'
  },
  file: {
    name: '.{ext}-Datei',
    image: '.{ext}-Bild',
    imageAlt: 'Bild des Knotens .{ext}',
    missing: 'Die Datei hinter diesem Knoten fehlt auf der Festplatte ({address}).'
  },
  editor: {
    live: 'Live',
    raw: 'Roh',
    words: '{count} Wort | {count} Wörter',
    chars: '{count} Zeichen | {count} Zeichen',
    placeholder: 'In Markdown schreiben…',
    bold: 'Fett',
    italic: 'Kursiv',
    inlineCode: 'Code im Text',
    codeBlock: 'Codeblock',
    bullets: 'Aufzählung',
    numbers: 'Nummerierte Liste',
    quote: 'Zitatblock',
    link: 'Link',
    divider: 'Trennlinie',
    table: 'Tabelle / Skelett: Schlüssel sind Labels, Zellen sind Inhalt'
  },
  // What a node came out of.
  origin: {
    head: 'Herkunft',
    original: 'Von Grund auf neu erstellt',
    forkedFrom: 'geforkt von',
    commentOn: 'Kommentar zu',
    openSource: 'Ausgangsknoten öffnen',
    openPost: 'Kommentierten Beitrag öffnen',
    openNode: 'Kommentierten Knoten öffnen'
  }
}
