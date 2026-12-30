export default {
  // ConnectPage: an application asks for an account
  connect: {
    head: 'verbinden',
    gets: 'Die App bekommt',
    name: 'Deinen Namen',
    work: 'Was du dort erstellst',
    approve: 'Verbinden',
    linkGoogle: 'Google verknüpfen',
    otherAccount: 'Anderes Konto verwenden',
    over: {
      gone: 'Diese Anfrage ist nicht verfügbar.',
      framed: 'Öffne diese Seite in einem eigenen Tab.',
      away: 'pathos.cloud hat nicht geantwortet. Lade neu, um es erneut zu versuchen.'
    },
    obstacle: {
      google: 'Verknüpfe zuerst Google. Eine Kopie dessen, was du erstellst, kommt in dein Drive.',
      seat: 'Dieses Konto ist schon in deren Team.'
    },
    changed: 'Jetzt ist ein anderes Konto angemeldet.',
    failed: 'Das hat nicht geklappt. Versuche es erneut.',
    googleAway: 'Google ist gerade nicht verfügbar.'
  },
  // ErrorNotFound
  notFound: {
    art: 'Talavero, der Oktopus aus Porzellan, bewacht einen Pfad, den es nicht gibt',
    text: 'Dieser Pfad ist nicht in der Pathchain. Talavero hat überall gesucht: Was hier stehen sollte, wurde nie erstellt, oder die Adresse ist vertippt.',
    back: 'Zurück zum Feed'
  },
  // FeedPage
  feed: {
    expand: 'Feed ausklappen',
    collapse: 'Feed einklappen',
    resize: 'Ziehen, um die Größe des Feeds zu ändern: Die Leiste ist der Griff'
  },
  // FileTreePage
  files: {
    title: 'Dateibaum',
    browseAll: 'alles ansehen',
    mine: 'mein Unterbaum',
    reload: 'neu laden',
    entity: 'Entität #{id}',
    you: 'du',
    all: 'alle Dateien',
    allHint: 'gemeinsame Register + je ein Unterbaum pro Entität',
    owner: 'Unterbaum der Entität',
    loading: 'lädt den Baum…',
    empty: 'Noch kein Dateiverzeichnis.',
    loadFailed: 'Laden fehlgeschlagen',
    treeFailed: 'der Baum konnte nicht geladen werden'
  },
  // LabelExplorerPage
  labels: {
    title: 'Labels',
    search: 'Labels suchen...',
    results: 'Suchergebnisse: klicken, um dorthin zu graben',
    system: 'System-Labels: Grab dich in ein Quadrat, um seine Nachkommen freizulegen',
    unread: 'Die Labels konnten nicht geladen werden: {reason}',
    unknownError: 'unbekannter Fehler',
    empty: 'Noch keine System-Labels. Führe den Seeder aus:'
  },
  // LegalPage: the words round a document in English; round a Spanish one the
  // page speaks Spanish by itself
  legal: {
    nav: 'Rechtliche Dokumente',
    privacy: 'Datenschutz',
    terms: 'Bedingungen',
    assistance: 'Hilfe',
    unavailable: 'Diese Seite ist gerade nicht verfügbar. Schreib an {address}',
    receipt: 'live gelesen aus einer signierten Notiz von {author}',
    version: 'Version {hash}',
    appSection: 'dieser Abschnitt gehört zur App selbst, nicht zur signierten Notiz oben'
  },
  // NodeEditPage
  nodeEdit: {
    back: 'Zurück zur Ansicht',
    editing: 'Bearbeiten',
    notFound: 'Knoten nicht gefunden.',
    notYours: 'Du kannst nur Knoten bearbeiten, die dir gehören.',
    view: 'Knoten ansehen',
    saved: 'Gespeichert.',
    saveFailed: 'Speichern fehlgeschlagen',
    error: 'Fehler'
  },
  // NodeExplorerPage
  nodes: {
    title: 'Knoten',
    search: 'Inhalte suchen...'
  },
  // SkeletonExplorerPage
  skeletons: {
    title: 'Skelette',
    filter: 'Skelette filtern...',
    roots: 'Vorlagen & Verzeichnisse: Grab dich in ein Quadrat, um seine Instanzen freizulegen',
    empty: 'Noch keine Skelette. Führe die Seeder aus:'
  },
  // OrgDetailPage
  org: {
    members: '{count} Mitglied | {count} Mitglieder',
    subOf: 'Unterorganisation von {name}',
    acting: 'aktiv',
    wear: 'Maske aufsetzen',
    wearFailed: 'Wechsel fehlgeschlagen',
    nowActing: 'Du handelst jetzt als {name}',
    locked: 'Das Innenleben von {name} gehört den Mitgliedern.',
    lockedHint: 'Mitglied wird man per Einladung: Ein Mitglied kann dir im Chat eine schicken oder ein Beitrittsgeheimnis mit dir teilen.',
    missing: 'Diese Organisation gibt es nicht.',
    tree: 'Entscheidungsbaum',
    subs: 'Unterorganisationen',
    subsEmpty: 'Noch keine Unterorganisationen.',
    subNew: 'Neue Unterorganisation',
    subName: 'Name der Unterorganisation',
    subLead: 'Geleitet von (Maske)',
    subFailed: 'Erstellen fehlgeschlagen',
    rules: 'Regeln',
    rulesEmpty: 'Noch keine Regeln in der Kette: Veröffentliche als Organisation und kette den Beitrag dann hier an.',
    resources: 'Ressourcenbaum',
    resourcesEmpty: 'Noch nichts geteilt.',
    share: 'etwas teilen',
    shareHint: 'Wähle ein Element, das dir gehört: Es wird für die Organisation und alle Mitgliedsmasken freigegeben und landet im Ressourcenbaum.',
    shared: 'Geteilt: für {count} Maske freigegeben. | Geteilt: für {count} Masken freigegeben.',
    shareFailed: 'Teilen fehlgeschlagen',
    invite: 'eine Entität einladen',
    inviteFind: 'Entität suchen…',
    inviteRole: 'Rollentitel (frei wählbar, z. B. „Leitung Hexerei und Propaganda“)',
    inviteReports: 'Berichtet an (Maske)',
    inviteAdmin: 'Adminsitz',
    inviteMessage: 'Nachricht (kommt mit der Einladung in den Chat)',
    inviteSend: 'Einladung senden',
    inviteSent: 'Einladung gesendet: Sie kommt per Chat an.',
    inviteSentTo: 'Einladung an {name} gesendet: Sie kommt per Chat an.',
    inviteFailed: 'Einladen fehlgeschlagen'
  },
  // OrganizationsPage
  orgs: {
    title: 'Organisationen',
    // to found (create) one
    found: 'Organisation gründen',
    foundConfirm: 'Gründen',
    foundFailed: 'Erstellen fehlgeschlagen',
    new: 'neue Organisation',
    name: 'Name',
    roleTitle: 'Dein Rollentitel',
    about: 'Beschreibung (optional)',
    invitations: 'Einladungen',
    inviteRole: 'als „{title}“',
    inviteFrom: 'von {name}',
    accepted: 'Willkommen: Deine Maske liegt bereit.',
    acceptFailed: 'Annehmen fehlgeschlagen',
    mine: 'meine Organisationen',
    mineEmpty: 'Du gehörst noch zu keiner Organisation: Gründe oben eine oder löse unten ein Beitrittsgeheimnis ein.',
    admin: 'Admin',
    join: 'mit einem Geheimnis beitreten',
    joinHint: 'Hat jemand ein Beitrittsgeheimnis einer Organisation mit dir geteilt? Löse es hier ein: Deine Maske entsteht sofort.',
    joinSecret: 'Beitrittsgeheimnis (Hash)',
    joinSubmit: 'Beitreten',
    joined: 'Beigetreten: Deine Maske liegt bereit.',
    joinFailed: 'Beitreten fehlgeschlagen'
  }
}
