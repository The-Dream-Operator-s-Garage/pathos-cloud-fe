export default {
  untitled: '(ohne Titel)',
  untitledBoard: '(Board ohne Titel)',
  slots: '{count} Feld | {count} Felder',
  depth: 'Tiefe {depth}',
  by: 'von {name}',
  instanceOf: 'Instanz von {name}',
  cuentista: {
    about: 'erzählt und zählt',
    ask: 'frag etwas zu diesem Board…',
    empty: 'Noch nichts: Frag nach den Tabellen auf diesem Board.',
    placeholder: 'Frag etwas oder sag, was sich ändern soll; zieh Elemente als Kontext hierher',
    send: 'Cuentista fragen (gibt die Verweise des Boards für den Agenten frei)',
    absent: 'Cuentista ist in dieser Welt nicht eingerichtet.',
    sendFailed: 'Senden fehlgeschlagen'
  },
  board: {
    nameTitle: 'Der Name des Boards, gespeichert im Skelett; drück Enter oder verlass das Feld',
    hint: 'Feld teilen · am Griff einer Trennlinie ziehen · Elemente hineinziehen',
    saveTemplate: 'Als Vorlage speichern',
    saveTemplateTitle: 'Diese Anordnung als Vorlage speichern: eine Komponente pro Feld, der Baum mit Feldern als Blättern',
    saveTemplateNote: 'Der Name des Schemas: eine Komponente pro Feld, mit dieser Anordnung als Layout.',
    unreadable: 'dieses Board ist hier nicht lesbar',
    layoutFailed: 'das Layout wurde nicht gespeichert',
    renameFailed: 'Umbenennen abgelehnt',
    templateFailed: 'die Vorlage wurde nicht gespeichert'
  },
  card: {
    kind: 'Ein Dashboard: ein Board aus Elementen',
    depthTitle: 'wie tief die Teilungen gehen',
    origin: 'Instanz von',
    arrange: 'Dieses Board anordnen: teilen, Größe ändern, Felder füllen',
    arrangeDone: 'Anordnen beenden'
  },
  composer: {
    name: 'gib dem Board einen Namen (optional)',
    templateTitle: 'Die Vorlage: DASHBOARD ist ein freies Feld; eine Vorlage führt ihre Komponenten auf',
    components: '{count} Komponente | {count} Komponenten',
    findKind: {
      entity: 'Eine Entität für {slot} suchen',
      node: 'Einen Knoten für {slot} suchen',
      post: 'Einen Beitrag für {slot} suchen',
      path: 'Einen Pfad für {slot} suchen',
      label: 'Ein Label für {slot} suchen',
      skeleton: 'Ein Skelett für {slot} suchen',
      dashboard: 'Ein Dashboard für {slot} suchen',
      moment: 'Einen Moment für {slot} suchen',
      secret: 'Ein Geheimnis für {slot} suchen',
      link: 'Einen Link für {slot} suchen',
      element: 'Ein Element für {slot} suchen'
    },
    findElement: 'Element für {slot} suchen',
    firstSlot: 'DAS ERSTE FELD',
    clear: 'leeren',
    create: 'Board erstellen',
    needsFirst: 'ein Board braucht ein erstes Element: das Wurzelfeld; teilen kannst du es, sobald es existiert',
    needsOne: 'fülle die {count} Komponente der Vorlage | fülle mindestens eine der {count} Komponenten der Vorlage',
    failed: 'das Board wurde nicht erstellt'
  },
  dock: {
    head: 'Dashboard',
    minimize: 'In die Navigationsleiste minimieren',
    closeTab: 'Tab schließen',
    newBoard: 'Neues Dashboard',
    yourBoards: 'Deine Boards',
    share: 'Dieses Board in einem Chat teilen',
    arrange: 'Dieses Board anordnen',
    arrangeDone: 'Anordnen beenden',
    noBoards: '(keine Boards)',
    empty: 'leer'
  },
  mini: {
    again: 'dieses Board, noch einmal',
    templateTitle: 'die Vorlage, von der dieses Board eine Instanz ist',
    cycle: 'dieses Board steht weiter oben: Ein Kreis wird nicht tiefer gezeichnet',
    depthSpent: 'die eingestellte Tiefe endet hier: Öffne das Board, um es zu lesen'
  },
  slot: {
    splitSide: 'Nebeneinander teilen',
    splitStacked: 'Übereinander teilen',
    openWindow: 'In einem Fenster öffnen',
    clear: 'Dieses Feld leeren',
    drop: 'oder ein Element hier ablegen',
    feeds: 'Steuerung der Test-Feeds',
    feedsTitle: 'Die Steuerung der Test-Feeds in dieses Feld setzen',
    review: 'Prüfung der Geister-Inhalte',
    reviewTitle: 'Die Prüfung der von Geistern erstellten Inhalte in dieses Feld setzen (nur die Garage selbst liest sie)',
    emptyNamed: '{slot}: leer',
    empty: 'leeres Feld',
    template: 'Vorlagenfeld {slot}',
    templateTakes: 'Vorlagenfeld {slot}: nimmt {kind}'
  },
  split: {
    drag: 'Ziehen, um die Größe zu ändern',
    dragEven: 'Ziehen, um die Größe zu ändern · Doppelklick zum Angleichen',
    joinSecond: 'Zusammenführen: diese Teilung in den zweiten Bereich klappen',
    joinFirst: 'Zusammenführen: diese Teilung in den ersten Bereich klappen'
  },
  picker: {
    placeholder: 'Element suchen: ein Board, ein Beitrag, ein Knoten, ein Label… oder die Adresse einfügen',
    address: 'Adresse',
    yourBoards: 'deine Boards',
    nothing: 'nichts mit diesem Namen',
    start: 'tippe einen Namen oder füge eine Adresse ein'
  },
  obs: {
    title: 'Beobachtungstabelle',
    window: 'Die Tage, die diese Tabelle liest',
    edit: 'Das Skelett dieser Tabelle öffnen, um ihre Felder zu bearbeiten',
    refresh: 'Tabelle neu lesen',
    fix: 'Öffne das Skelett der Tabelle (der Chip oben) und korrigiere das Feld.',
    gridLabel: 'Klicks pro Bildschirmzelle, {cols} Spalten mal {rows} Zeilen',
    upTo: 'bis {count}',
    clicks: '{count} Klick | {count} Klicks',
    built: 'erstellt {when}',
    builtTitle: 'Wann der neueste Tag dieses Zeitraums zuletzt zusammengefasst wurde',
    refusal: {
      admins: 'Diese Tabelle lesen die Admins der Organisation, um die es geht. Wechsle in deine Admin-Maske dort (der Identitäts-Chip) und aktualisiere dann.',
      notShared: 'Diese Tabelle ist nicht für die Identität freigegeben, als die du handelst.',
      absent: 'Die Beobachtung läuft auf diesem Server nicht, oder diese Adresse ist keine Tabelle.',
      silent: 'Der Server hat nicht geantwortet. Aktualisiere, um es erneut zu versuchen.',
      other: 'Die Tabelle konnte nicht gelesen werden ({status}). Aktualisiere, um es erneut zu versuchen.'
    }
  },
  sessions: {
    head: 'Sitzungsaktivität',
    active: '{count} aktiv | {count} aktiv',
    session: 'Sitzung',
    device: 'Gerät',
    ip: 'IP',
    none: '(keine aktiven Sitzungen)',
    current: 'dieses Gerät',
    signedIn: 'Login {when}',
    seen: 'gesehen {when}',
    unknown: 'unbekannt',
    mobile: 'Mobil',
    app: 'App',
    browser: 'Browser'
  }
}
