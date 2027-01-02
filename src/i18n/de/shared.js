export default {
  // The per-kind search bars, and the copied element every search bar offers.
  search: {
    clipboard: 'In deiner Zwischenablage',
    find: {
      posts: 'Beitrag finden…',
      entities: 'Person finden…',
      labels: 'Label finden…',
      nodes: 'Knoten finden…',
      paths: 'Pfad finden…',
      skeletons: 'Schema finden…',
      moments: 'Moment finden…',
      links: 'Link finden…'
    }
  },
  // One fact on a card's foot or beside a grant.
  fact: {
    by: 'von {name}'
  },
  // The words before the thing an element came out of: "Comment on <chip>".
  origin: {
    commentOn: 'Kommentar zu',
    forkOf: 'Fork von'
  },
  // Who can read an element.
  access: {
    who: 'wer das lesen kann',
    public: 'öffentlich: Die ganze Welt steht auf dem Pfad',
    history: 'Verlauf der Freigaben: der ACCESS-Pfad in der Kette',
    world: 'die ganze Welt',
    unpublish: 'Zurückziehen: die Welt vom Pfad nehmen',
    revoke: '{name} den Zugriff entziehen',
    revokeGrant: 'Diese Freigabe widerrufen',
    onlyYou: 'Nur du: Für dieses Element sind keine Freigaben eingetragen.'
  },
  // A private element, and asking its owner for access.
  locked: {
    address: 'privates Element',
    title: 'Privates Element',
    guard: 'Talavero, der Oktopus aus Porzellan, bewacht ein privates Element',
    guardThis: 'Talavero, der Oktopus aus Porzellan, bewacht dieses private Element',
    text: 'Du hast keinen Zugriff auf dieses Element. Bitte um Erlaubnis, wenn du den Inhalt wirklich sehen möchtest.',
    note: 'Du siehst den Hash-Namen dieses Elements, aber der Inhalt gehört einer anderen Entität. Bitte sie um Zugriff.',
    request: 'Zugriff anfragen',
    why: 'Wozu brauchst du den Zugriff? (Nachricht optional)',
    send: 'Um Erlaubnis bitten',
    sent: 'Anfrage gesendet: Deine Nachricht und eine Zugriffsabstimmung sind angekommen.',
    pending: 'Zugriff schon angefragt: Deine Nachricht und eine offene Abstimmung liegen vor.',
    noChannel: 'Anfragen laufen künftig über Chats: Frag vorerst die Identität direkt, der das Element gehört.',
    failed: 'Anfrage fehlgeschlagen'
  },
  // Who, for whom and when, under a card's head.
  byline: {
    openProfile: '{name}: Profil öffnen',
    openTheProfile: '{name}: das Profil öffnen',
    openOrganization: '{name}: Organisation öffnen',
    openSeatOrganization: '{name}: von diesem Platz aus veröffentlicht; Organisation öffnen',
    openMoment: '{when}: Moment öffnen'
  },
  foot: {
    copyAddress: 'Pathchain-Adresse kopieren',
    addressCopied: 'Adresse kopiert'
  },
  // An element's address, recomputed and read out.
  inspection: {
    recomputes: 'Adresse ergibt neu berechnet',
    recomputation: 'Neuberechnung',
    binds: 'die Adresse bindet',
    excludes: 'sie bindet NICHT',
    notDerivable: 'absichtlich nicht ableitbar: {reason}',
    covers: 'die Signatur umfasst',
    fields: 'signierte Felder',
    signature: 'Signatur',
    holds: 'stimmt: Die Adresse passt zu Moment und Identität',
    contradicted: 'WIDERSPRUCH: Die Adresse passt nicht',
    noProtobuf: 'nicht verfügbar (kein Protobuf zum Neuberechnen)',
    valid: 'gültig',
    invalid: 'UNGÜLTIG',
    invalidWhy: 'UNGÜLTIG: {reason}',
    unsigned: 'unsigniert (Element aus der Zeit vor den Signaturen: nur der Server bürgt dafür)',
    unavailable: 'nicht verfügbar'
  },
  // A file whose author keeps it on their own storage.
  held: {
    title: 'Liegt anderswo',
    revoked: 'Wer das erstellt hat, bewahrt es auf eigenem Speicher auf und hat diesem Server den Zugriff entzogen. Es erscheint wieder, sobald der Speicher erneut verknüpft wird.',
    unreachable: 'Wer das erstellt hat, bewahrt es auf eigenem Speicher auf, und der antwortet gerade nicht.',
    checksum: 'Wer das erstellt hat, bewahrt es auf eigenem Speicher auf, und was jetzt dort liegt, ist nicht das, was eingetragen wurde. Es wird nicht angezeigt.',
    missing: 'Wer das erstellt hat, bewahrt es auf eigenem Speicher auf, und dort ist es nicht mehr.',
    unlinked: 'Wer das erstellt hat, bewahrte es auf eigenem Speicher auf, und der ist nicht mehr verknüpft.',
    unread: 'Wer das erstellt hat, bewahrt es auf eigenem Speicher auf. Es konnte gerade nicht gelesen werden.'
  },
  // A pasted address or file the editor offers to add as an element.
  catch: {
    use: 'Verwenden',
    useHint: 'Die Mini-Ansicht von Knoten #{id} hier einsetzen: Es entsteht nichts Neues',
    addLink: 'Link hinzufügen',
    addFile: 'Datei hinzufügen',
    keepText: 'Als einfachen Text behalten',
    leaveFile: 'Datei weglassen',
    existing: 'schon in deiner Pathchain · Knoten #{id}',
    existingWhat: '{what}: schon in deiner Pathchain · Knoten #{id}',
    link: 'mit Mini-Ansicht hinzufügen?',
    linkWhat: '{what}: mit Mini-Ansicht hinzufügen?',
    file: '{what}: zu deiner Pathchain hinzufügen?',
    // {kind}: the word for the element found (vocab.kind)
    undo: 'Rückgängig',
    embed: 'Einbetten',
    found: '{kind}: mit Mini-Ansicht einbetten?',
    embedded: '{kind}: eingebettet'
  },
  // The markdown editors (components/editor).
  editor: {
    bar: 'Textformat',
    write: 'Schreiben',
    preview: 'Vorschau',
    refControls: 'Darstellung dieser Referenz',
    asMini: 'Mini-Ansicht',
    asPill: 'Pille',
    refRemove: 'Diese Referenz entfernen',
    lost: 'Eine Referenz, deren Element nicht mehr existiert, wurde aus diesem Text entfernt | {count} Referenzen, deren Elemente nicht mehr existieren, wurden aus diesem Text entfernt',
    saveVersion: 'Neue Version speichern',
    saving: 'Wird gespeichert…',
    draftKept: 'Entwurf gesichert',
    draftTooLong: 'Zu lang für einen Entwurf: vor dem Verlassen speichern',
    loadFailed: 'Der Text konnte nicht geöffnet werden',
    saveFailed: 'Die neue Version konnte nicht gespeichert werden'
  },
  // The verdict light on a chip.
  integrity: {
    chained: 'an die Pathchain gekettet ({origin}): Der Wert stammt aus der Kette selbst, neu abgeleitet und verifiziert',
    contradicted: 'Widerspruch zur Kette ({origin}): Die Kette sagt {expected}, der Eintrag bindet {actual}',
    nothing: 'nichts',
    verified: 'Nachweis verifiziert',
    verifiedFile: 'Nachweis verifiziert: Kettendatei vorhanden und dekodierbar (diese Art wird nicht signiert)',
    check: 'Integrität',
    violatedReport: 'Integrität verletzt: {check} (klicken für Talaveros Bericht)',
    violatedNoReport: 'Integrität verletzt: {check} (Bericht nicht verfügbar)'
  },
  chip: {
    locked: 'Privates Element: klicken, um Zugriff anzufragen',
    claim: 'These · {status}',
    openWindow: {
      entity: 'diese Entität in einem Schwebefenster öffnen',
      node: 'diesen Knoten in einem Schwebefenster öffnen',
      post: 'diesen Beitrag in einem Schwebefenster öffnen',
      path: 'diesen Pfad in einem Schwebefenster öffnen',
      label: 'dieses Label in einem Schwebefenster öffnen',
      skeleton: 'dieses Skelett in einem Schwebefenster öffnen',
      dashboard: 'dieses Dashboard in einem Schwebefenster öffnen',
      moment: 'diesen Moment in einem Schwebefenster öffnen',
      pioneer: 'diesen Pionier in einem Schwebefenster öffnen',
      secret: 'dieses Geheimnis in einem Schwebefenster öffnen',
      link: 'diesen Link in einem Schwebefenster öffnen',
      action: 'diese Aktion in einem Schwebefenster öffnen',
      element: 'dieses Element in einem Schwebefenster öffnen'
    }
  },
  // A mini's head.
  mini: {
    hashCopied: 'Hash kopiert',
    copyHash: {
      entity: 'vollständigen Hash der Entität kopieren',
      node: 'vollständigen Hash des Knotens kopieren',
      post: 'vollständigen Hash des Beitrags kopieren',
      path: 'vollständigen Hash des Pfads kopieren',
      label: 'vollständigen Hash des Labels kopieren',
      skeleton: 'vollständigen Hash des Skeletts kopieren',
      dashboard: 'vollständigen Hash des Dashboards kopieren',
      moment: 'vollständigen Hash des Moments kopieren',
      pioneer: 'vollständigen Hash des Pioniers kopieren',
      secret: 'vollständigen Hash des Geheimnisses kopieren',
      link: 'vollständigen Hash des Links kopieren',
      action: 'vollständigen Hash der Aktion kopieren',
      element: 'vollständigen Hash des Elements kopieren'
    },
    showLabels: 'die Labels anzeigen ({count}) | die Labels anzeigen ({count})',
    hideLabels: 'die Labels ausblenden',
    openWindow: 'in einem Schwebefenster öffnen'
  },
  votes: {
    upVotes: 'Stimmen dafür',
    downVotes: 'Stimmen dagegen',
    thumbUp: 'Daumen hoch',
    thumbDown: 'Daumen runter',
    takeBackThumbUp: 'Deinen Daumen hoch zurücknehmen',
    takeBackThumbDown: 'Deinen Daumen runter zurücknehmen',
    voteUp: 'Dafür stimmen',
    voteDown: 'Dagegen stimmen',
    takeBackUp: 'Deine Stimme dafür zurücknehmen',
    takeBackDown: 'Deine Stimme dagegen zurücknehmen',
    up: '{count} dafür | {count} dafür',
    down: '{count} dagegen | {count} dagegen',
    youUp: 'du hast dafür gestimmt',
    youDown: 'du hast dagegen gestimmt'
  },
  // Does an element's story on the chain hold?
  provenance: {
    verifying: 'wird geprüft',
    verified: 'Kette verifiziert',
    broken: 'Kette gebrochen',
    unsigned: 'unsigniert',
    verifiedTitle: 'Mit dem Schlüssel der Identität signiert, die es erstellt hat, und jede Gegenprüfung stimmt: klicken, um das Bündel herunterzuladen und es selbst zu prüfen, offline',
    missingFile: 'Kettendatei fehlt oder ist nicht lesbar',
    crossCheck: 'eine Gegenprüfung ist fehlgeschlagen',
    brokenTitle: 'Die Kettengeschichte dieses Elements stimmt nicht ({why})',
    unsignedTitle: 'Aus der Zeit vor den Signaturen: in sich stimmig, aber nur der Server bürgt dafür'
  },
  refs: {
    structure: 'Struktur öffnen (Skelettansicht)',
    content: 'Inhalt öffnen (Beitragsansicht)'
  },
  toggle: {
    manual: 'manuell',
    on: '{name}: an',
    off: '{name}: aus'
  },
  // A web page or a player shown inside a node.
  embed: {
    back: 'zurück',
    forward: 'vor',
    unavailable: 'Seite nicht verfügbar',
    openTab: 'in einem Tab öffnen',
    failed: 'Schritt fehlgeschlagen'
  },
  // The floating window of one element.
  window: {
    minimize: 'In den oberen Streifen minimieren',
    fullScreen: 'Vollbild',
    openSide: {
      entity: 'Diese Entität in der Seitenansicht öffnen',
      node: 'Diesen Knoten in der Seitenansicht öffnen',
      post: 'Diesen Beitrag in der Seitenansicht öffnen',
      path: 'Diesen Pfad in der Seitenansicht öffnen',
      label: 'Dieses Label in der Seitenansicht öffnen',
      skeleton: 'Dieses Skelett in der Seitenansicht öffnen',
      dashboard: 'Dieses Dashboard in der Seitenansicht öffnen',
      moment: 'Diesen Moment in der Seitenansicht öffnen',
      secret: 'Dieses Geheimnis in der Seitenansicht öffnen',
      link: 'Diesen Link in der Seitenansicht öffnen',
      element: 'Dieses Element in der Seitenansicht öffnen'
    },
    copyLink: 'Link kopieren',
    linkCopied: 'Link kopiert',
    copyPath: 'Pathchain-Pfad kopieren',
    pathCopied: 'Pfad kopiert',
    unpin: 'Pin lösen',
    commentSkeleton: 'Dieses Skelett kommentieren',
    fork: 'Forken: eine Arbeitskopie mit deinen eigenen Schlüsseln',
    forking: 'Wird geforkt…',
    share: 'In einem Chat teilen',
    shareSeal: 'In einem Chat teilen: versiegelt zuerst einen Snapshot',
    seal: 'Version versiegeln: ein eingefrorener Snapshot, aufgeführt unter Versionen',
    sealing: 'Wird versiegelt…',
    versions: 'Versionen: versiegelte Snapshots dieses Skeletts',
    versionsHead: 'versiegelte Versionen',
    versionsNone: '(noch keine versiegelt)',
    openVersion: '{address} öffnen',
    keepGoing: 'Weitermachen',
    signIn: 'Anmelden',
    skeleton: 'Skelett',
    skeletonOf: 'Skelett: {name}',
    showProfileSkeleton: 'Profilskelett anzeigen',
    showSkeleton: 'Skelett anzeigen',
    showPost: 'Beitrag anzeigen',
    showVisits: 'Besuche anzeigen',
    showEntity: 'Entität anzeigen',
    showElement: 'Element anzeigen'
  }
}
