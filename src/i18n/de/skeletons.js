export default {
  // The grid of keys and values.
  table: {
    noKeys: '(keine Schlüssel)',
    renameKey: '{name} umbenennen: anderes Label wählen',
    removeKey: 'Schlüssel {name} entfernen',
    renameHead: '{name} in ein vorhandenes Label umbenennen',
    cancel: 'abbrechen',
    addKey: 'Schlüssel',
    addKeyHint: 'einen Schlüssel hinzufügen (ein vorhandenes Label)',
    addKeyHead: 'Schlüssel hinzufügen: vorhandenes Label wählen',
    cellPlaceholder: 'Text, oder einen [[pathos:…]]-Verweis einfügen',
    cycle: 'oben schon geöffnet: ein Kreis',
    replace: 'diesen Verweis ersetzen',
    unfold: 'dieses Skelett aufklappen',
    dropHere: 'ein Skelett hier ablegen',
    dropToAdd: 'ein Skelett ablegen, um es hinzuzufügen',
    emptyList: '(leere Liste)',
    withheld: 'zurückgehalten',
    tapToSet: 'tippen zum Füllen',
    unbound: 'leer',
    axisCol: 'Spalte',
    axisRow: 'Zeile',
    flipToRow: 'Schlüssel in der ersten Spalte: in die oberste Zeile umklappen',
    flipToColumn: 'Schlüssel in der obersten Zeile: in die erste Spalte umklappen',
    flipToRowView: 'Schlüssel in der ersten Spalte: in die oberste Zeile umklappen (nur in dieser Ansicht; die gespeicherte Achse bleibt)',
    flipToColumnView: 'Schlüssel in der obersten Zeile: in die erste Spalte umklappen (nur in dieser Ansicht; die gespeicherte Achse bleibt)',
    putBack: '{name} zurücklegen',
    undoRemove: 'Entfernen von {name} rückgängig machen',
    accepts: 'nimmt {kind}',
    anyContent: 'beliebiger Inhalt',
    keyTools: '⇄ umbenennen (anderes Label wählen) · × entfernen · ziehen zum Umordnen'
  },
  layout: {
    vertical: 'Das Skelett senkrecht anordnen: Schlüssel in der ersten Spalte, Listen als Spalten',
    horizontal: 'Das Skelett waagerecht anordnen: Schlüssel oben, Listen von links nach rechts',
    verticalShort: 'Das Skelett senkrecht anordnen: Schlüssel in der ersten Spalte',
    horizontalShort: 'Das Skelett waagerecht anordnen: Schlüssel oben'
  },
  // Who may write a field, and whether a whole skeleton is locked.
  lock: {
    locked: 'gesperrt: Dieses Feld schreibt die Plattform, keine Hand',
    unlocked: 'frei: Dieses Feld bearbeitet die Identität, der es gehört',
    chained: 'an die Pathchain gekettet ({origin})',
    chainedOk: 'an die Pathchain gekettet ({origin}), verifiziert: Der Wert stammt aus der Kette selbst',
    chainedViolated: 'an die Pathchain gekettet ({origin}), WIDERSPRUCH: Die Kette sagt {expected}, der Eintrag bindet {actual}',
    chainedUnbound: 'an die Pathchain gekettet ({origin}), noch leer; die Kette sagt {expected}',
    chainedUnreadable: 'an die Pathchain gekettet ({origin}), Herkunft nicht lesbar',
    chainedUnreadableWhy: 'an die Pathchain gekettet ({origin}), Herkunft nicht lesbar: {reason}',
    cycle: '{state}; klicken wechselt frei → gesperrt → gekettet',
    unproven: 'Sperre nicht belegt: Der LOCK-Knoten ist verletzt; siehe den Integritätsvorfall',
    sealed: 'Eine versiegelte Version: Siegel öffnen sich nie; forke sie, um an einer Kopie zu arbeiten',
    isLocked: 'Gesperrt',
    unlock: 'Gesperrt: klicken zum Entsperren',
    lock: 'Frei: klicken zum Sperren (friert Schlüssel und Zellen ein)',
    asked: 'Deine Leitung ist gefragt: Umschalten geht, sobald die Abstimmung angenommen ist; klicke dann noch einmal.',
    askedInChat: 'Deine Leitung ist gefragt: Umschalten geht, sobald die Abstimmung in eurem Chat angenommen ist; klicke dann noch einmal.',
    wordLocked: 'gesperrt',
    wordSealed: 'versiegelt',
    wordSealedVersion: 'versiegelte Version',
    wordUnproven: 'nicht belegt',
    wordLockUnproven: 'Sperre nicht belegt'
  },
  // Asking which fact of the chain a field is derived from. The words owner,
  // moment, ancestor and the dotted forms are typed as they are.
  chain: {
    title: '{name} an die Pathchain ketten',
    message: 'Der Herkunftsausdruck, aus dem die Plattform dieses Feld ableitet: owner · moment · ancestor, einen Schritt weiter (owner.ancestor, owner.moment), oder das Element eines Nachbarfeldes (TARGET.owner, MEMBER.moment).',
    confirm: 'Ketten'
  },
  integrity: {
    verified: 'Nachweis verifiziert: das Rückgrat und jeder aktive Schlüssel-Link',
    violated: 'Integrität verletzt: {check}',
    checkOn: '{check} bei {element}'
  },
  card: {
    untitled: 'Skelett #{id}',
    instanceOf: 'Instanz von',
    keys: '{count} Schlüssel | {count} Schlüssel',
    withheld: 'Schlüssel zurückgehalten',
    withheldWhy: 'Schlüssel zurückgehalten: Integritätsprüfung fehlgeschlagen',
    schemaId: 'Schema #{id}',
    schemaIdLocked: 'Schema #{id} (Schlüssel gesperrt)',
    axis: 'Achse {axis}'
  },
  mini: {
    addressCopied: 'Adresse kopiert',
    copyAddress: 'die vollständige Adresse des Skeletts kopieren',
    schemaBadge: 'SCHEMA',
    schema: 'Schema',
    skeleton: 'Skelett',
    instanceOf: 'Instanz von {name}',
    renameHint: 'Doppelklick zum Umbenennen'
  },
  // Filling an instance's fields.
  editor: {
    fields: 'Felder ({count}) | Felder ({count})',
    hint: 'klick auf einen Wert, um ihn zu bearbeiten: tippen, oder rechts ein Element ziehen / wählen',
    field: 'Feld',
    accepts: 'Nimmt',
    content: 'Inhalt',
    any: 'alles',
    editText: 'Text bearbeiten',
    pickDate: 'Datum wählen',
    clear: 'Leeren',
    chainFills: 'leer: das füllt die Kette',
    platformFills: 'leer: das füllt die Plattform',
    dateHint: 'klicken, um ein Datum zu wählen, oder einen Moment ablegen / wählen',
    typeHint: 'klicken zum Tippen, oder ein Element ablegen / wählen',
    dropHint: {
      entity: 'eine Entität ablegen oder wählen',
      node: 'einen Knoten ablegen oder wählen',
      post: 'einen Beitrag ablegen oder wählen',
      path: 'einen Pfad ablegen oder wählen',
      label: 'ein Label ablegen oder wählen',
      skeleton: 'ein Skelett ablegen oder wählen',
      dashboard: 'ein Dashboard ablegen oder wählen',
      moment: 'einen Moment ablegen oder wählen',
      secret: 'ein Geheimnis ablegen oder wählen',
      link: 'einen Link ablegen oder wählen',
      element: 'ein Element ablegen oder wählen'
    },
    populate: 'Ausfüllen',
    upload: 'Hochladen',
    uploadHint: 'Eine Datei hochladen / einen Link speichern / einen Knoten schreiben',
    buildPost: 'Beitrag bauen',
    buildPostHint: 'Einen Beitrag schreiben',
    fresh: 'Gerade erstellt: in ein Feld ziehen oder dafür wählen',
    selectFirst: 'Wähle zuerst ein Feld (klick auf eine Zeile)',
    isChained: '{name} ist an die Pathchain gekettet ({origin}): abgeleitet, nie von Hand gesetzt',
    isLocked: '{name} ist gesperrt: das schreibt die Plattform',
    refuses: '{name} nimmt {kind}, nicht {given}'
  },
  instances: {
    none: 'keine Instanzen',
    dig: 'Zu den eigenen Instanzen dieser Instanz graben',
    more: '+ {count} weitere… | + {count} weitere…',
    // Ages on a narrow row: as short as the language allows.
    minutes: '{count}m | {count}m',
    hours: '{count}h | {count}h',
    days: '{count}T | {count}T'
  },
  squares: {
    template: 'Vorlage / Herkunft'
  },
  // The panel beside the list: what one skeleton holds.
  usages: {
    head: 'Struktur',
    open: 'öffnen',
    openHint: 'Die vollständige Strukturansicht öffnen',
    empty: 'Wähle ein Skelett, um zu sehen, was es enthält.',
    identity: 'Identität',
    slots: 'Felder',
    labels: 'Labels',
    unbound: '(leer)',
    origin: 'Herkunft / Vorlage',
    instanceOf: 'Instanz von #{id}'
  },
  error: {
    lockFlip: 'Umschalten der Sperre fehlgeschlagen',
    rename: 'Umbenennen fehlgeschlagen',
    axis: 'Die Achse konnte nicht gespeichert werden',
    lock: 'Die Sperre konnte nicht geändert werden',
    changeKey: 'Der Schlüssel konnte nicht geändert werden',
    removeKey: 'Der Schlüssel konnte nicht entfernt werden',
    putBack: 'Der Schlüssel konnte nicht zurückgelegt werden',
    reorder: 'Umordnen fehlgeschlagen',
    save: 'Speichern fehlgeschlagen',
    addToList: 'Konnte nicht zur Liste hinzugefügt werden',
    remove: 'Entfernen fehlgeschlagen',
    moment: 'Der Moment konnte nicht erstellt werden'
  },
  // A merged pull request, drawn as a card.
  pullRequest: {
    noRepo: 'unbekanntes Repo',
    untitled: '(Pull Request ohne Titel)'
  }
}
