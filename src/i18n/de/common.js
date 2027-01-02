export default {
  action: {
    close: 'Schließen',
    cancel: 'Abbrechen',
    cancelEsc: 'Abbrechen (Esc)',
    save: 'Speichern',
    saveEnter: 'Speichern (Enter)',
    sendEnter: 'Senden (Enter)',
    create: 'Erstellen',
    discard: 'Verwerfen',
    remove: 'Entfernen',
    delete: 'Löschen',
    edit: 'Bearbeiten',
    rename: 'Umbenennen',
    copy: 'Kopieren',
    copied: 'Kopiert',
    refresh: 'Aktualisieren',
    revoke: 'Widerrufen',
    undo: 'Rückgängig',
    done: 'Fertig',
    notNow: 'Nicht jetzt',
    tryAgain: 'Erneut versuchen',
    showMore: 'Mehr anzeigen',
    preview: 'Vorschau',
    back: 'Zurück',
    forward: 'Vorwärts',
    moveUp: 'Nach oben',
    moveDown: 'Nach unten',
    accept: 'Annehmen',
    decline: 'Ablehnen',
    publish: 'Veröffentlichen',
    unpublish: 'Zurückziehen',
    retry: 'noch mal'
  },
  word: {
    untitled: 'ohne Titel',
    loading: 'lädt…',
    failed: 'fehlgeschlagen',
    required: 'Erforderlich'
  },
  // sizes, after a number
  unit: { B: 'B', kB: 'kB', KB: 'KB', MB: 'MB', GB: 'GB' },
  count: {
    more: '{count} weitere',
    plusMore: '+{count} weiteres | +{count} weitere',
    of: '{used} von {limit}'
  },
  window: {
    minimize: 'Minimieren',
    maximize: 'Maximieren',
    restoreSize: 'Größe wiederherstellen'
  },
  time: {
    justNow: 'gerade eben',
    secondsAgo: 'vor {count} s',
    minutesAgo: 'vor {count} min',
    hoursAgo: 'vor {count} h',
    daysAgo: 'vor {count} T.',
    future: '{date} (Zukunft?)'
  },
  error: {
    connection: 'Verbindungsfehler',
    unknown: 'Etwas ist schiefgelaufen'
  },
  // Text of utils/, stores/, composables/ and services/: one group a file,
  // named after it.
  labelBundles: {
    platform: '{root}: die eigenen Labels der Plattform (verifiziert)',
    addedBy: 'Labels von {name} hinzugefügt',
    by: '{root}: Labels von {name}'
  },
  madeBy: {
    all: 'alle',
    without: {
      original: 'ohne Original',
      alterEgo: 'ohne Alter Ego',
      agent: 'ohne Agent',
      ghost: 'ohne Geist',
      other: 'ohne Andere'
    },
    original: { word: 'Original', title: 'Von einer eingeladenen Person selbst erstellt' },
    alterEgo: { word: 'Alter Ego', title: 'Von einem Alter Ego oder der Maske einer Organisation erstellt' },
    agent: { word: 'Agent', title: 'Von einem Agenten erstellt' },
    ghost: { word: 'Geist', title: 'Von einem Testgast erstellt (ein hier beherbergter Geist)' },
    other: { word: 'Andere', title: 'Von einer Organisation oder einer anderen Art von Entität erstellt' }
  },
  navActions: {
    // What was done at a stop of the trail, as a completed act.
    act: {
      other: 'Gehandelt',
      VISIT: 'Besucht',
      BACK: 'Zurückgegangen',
      FORWARD: 'Vorwärts gegangen',
      CHECKPOINT: 'Markiert',
      CHECKPOINT_BACK: 'Zurück zur Marke',
      CHECKPOINT_FORWARD: 'Vor zur Marke',
      INTERACT: 'Aufgerufen',
      OPEN_WINDOW: 'Fenster geöffnet',
      MINIMIZE_WINDOW: 'Minimiert',
      RESTORE_WINDOW: 'Wiederhergestellt',
      MAXIMIZE_WINDOW: 'Maximiert',
      CLOSE_WINDOW: 'Fenster geschlossen',
      SWITCH_VIEW: 'Ansicht gewechselt',
      OPEN_MAKER: 'Beitragseditor geöffnet',
      CLOSE_MAKER: 'Beitragseditor geschlossen',
      OPEN_UPLOADER: 'Uploader geöffnet',
      CLOSE_UPLOADER: 'Uploader geschlossen',
      OPEN_BUILDER: 'Schema-Editor geöffnet',
      CLOSE_BUILDER: 'Schema-Editor geschlossen',
      OPEN_LABELS: 'Label-Editor geöffnet',
      CLOSE_LABELS: 'Label-Editor geschlossen',
      OPEN_CAPTURE: 'Aufnahme geöffnet',
      CLOSE_CAPTURE: 'Aufnahme geschlossen',
      OPEN_BUGS: 'Bug-Fenster geöffnet',
      CLOSE_BUGS: 'Bug-Fenster geschlossen',
      FILE_BUG: 'Bug gemeldet',
      CREATE_POST: 'Gepostet',
      CREATE_NODE: 'Knoten erstellt',
      COMMENT: 'Kommentiert',
      FORK: 'Geforkt',
      EDIT: 'Bearbeitet',
      SAVE_DRAFT: 'Entwurf gespeichert',
      DISCARD_DRAFT: 'Entwurf verworfen',
      PROMOTE: 'Entwurf veröffentlicht',
      UPLOAD: 'Hochgeladen',
      UPLOAD_IMAGE: 'Bild hochgeladen',
      UPLOAD_VIDEO: 'Video hochgeladen',
      UPLOAD_AUDIO: 'Audio hochgeladen',
      UPLOAD_DOC: 'Dokument hochgeladen',
      CREATE_NOTE: 'Notiz geschrieben',
      CREATE_LINK: 'Link gespeichert',
      CAPTURE_PHOTO: 'Foto aufgenommen',
      CAPTURE_VIDEO: 'Video aufgenommen',
      CAPTURE_AUDIO: 'Sprachnotiz aufgenommen',
      VERSION_NOTE: 'Notizversion gespeichert',
      NOTE_TO_POST: 'Notiz zum Beitrag gemacht',
      LINK_TO_POST: 'Link zum Beitrag gemacht',
      NEW_DRAFT: 'Entwurf begonnen',
      SKELETON_DRAFT: 'Skelett entworfen',
      ATTACH: 'Angehängt',
      DELETE: 'Gelöscht',
      VOTE_UP: 'Dafür gestimmt',
      VOTE_DOWN: 'Dagegen gestimmt',
      UNVOTE: 'Stimme zurückgenommen',
      POLL_VOTE: 'Abgestimmt',
      POLL_REVERSE: 'Abstimmung umgekehrt',
      CLAIM: 'These aufgestellt',
      CLAIM_VOTE: 'These gestützt',
      CLAIM_RETRACT: 'These zurückgezogen',
      PIN: 'Angepinnt',
      UNPIN: 'Pin gelöst',
      LABEL_ATTACH: 'Gelabelt',
      LABEL_CREATE: 'Label erstellt',
      LABEL_FORK: 'Label geforkt',
      LABEL_SUGGEST: 'Label vorgeschlagen',
      LABEL_DELETE: 'Label gelöscht',
      LABEL_RENAME: 'Label umbenannt',
      LABEL_MOVE: 'Label umgehängt',
      DASHBOARD_ADD: 'Aufs Dashboard gelegt',
      DASHBOARD_REMOVE: 'Vom Dashboard genommen',
      SKELETON_CREATE: 'Schema erstellt',
      SKELETON_FORK: 'Schema geforkt',
      INSTANTIATE: 'Instanz erstellt',
      SLOT_SET: 'Feld belegt',
      SLOT_CLEAR: 'Feld geleert',
      SLOT_DECLARE: 'Feld angelegt',
      AXIS_SET: 'Achse gesetzt',
      ORDER_SET: 'Neu sortiert',
      SNAPSHOT: 'Snapshot erstellt',
      LOCK: 'Gesperrt',
      UNLOCK: 'Entsperrt',
      GRANT: 'Zugriff gewährt',
      REVOKE: 'Zugriff entzogen',
      PUBLISH: 'Öffentlich gemacht',
      REQUEST_ACCESS: 'Zugriff angefragt',
      CHAT_START: 'Chat begonnen',
      CHAT_SEND: 'Nachricht gesendet',
      ORG_CREATE: 'Organisation gegründet',
      ORG_INVITE: 'Eingeladen',
      ORG_JOIN: 'Organisation beigetreten',
      TRANSFER: 'DOG gesendet',
      IDENTITY_SWITCH: 'Identität gewechselt'
    }
  },
  platonic: {
    line: 'platonisch · betreut von {steward}: aus öffentlichen Links gelesen, nicht selbst geschrieben',
    lineOf: 'platonisch: {kind} · betreut von {steward}: aus öffentlichen Links gelesen, nicht selbst geschrieben',
    library: 'der DOG Library',
    kind: {
      person: 'Person',
      channel: 'Kanal',
      artist: 'Act',
      band: 'Band',
      character: 'Figur',
      organization: 'Organisation'
    }
  },
  roleBadges: {
    admin: 'Admin',
    member: 'Mitglied',
    asAdmin: '{badge} (Admin)'
  },
  typingReadable: {
    action: {
      typed: 'getippt',
      composed: 'komponiert',
      pasted: 'eingefügt',
      dropped: 'abgelegt',
      program: 'Programm',
      deleted: 'gelöscht',
      replaced: 'ersetzt'
    },
    column: { at: 'Zeit', action: 'Aktion', text: 'Text' },
    earlier: '+{count} früheres | +{count} frühere'
  },
  typingView: {
    honesty: 'Eine Tippspur, nie ein Zertifikat: Sie zeigt, was dieser Browser aufgezeichnet und der Server empfangen hat, nicht, dass eine menschliche Hand getippt hat.',
    status: {
      complete: { word: 'vollständig', title: 'jede Version hat eine Spur, jeder Block ließ sich wiedergeben, und jede Wiedergabe endete beim Text der Version' },
      partial: { word: 'teilweise', title: 'ein Teil des Textes hat keine Spur; nichts in der Spur widerspricht sich' },
      broken: { word: 'fehlerhaft', title: 'die Belege widersprechen sich' },
      untraced: { word: 'ohne Spur', title: 'diese Version hat keine Tippspur' }
    },
    tag: {
      typed: { word: 'getippt', title: 'auf der Tastatur getippt' },
      composed: { word: 'komponiert', title: 'über Zeichenkomposition, Autokorrektur oder Diktat getippt' },
      pasted: { word: 'eingefügt', title: 'eingefügt' },
      dropped: { word: 'abgelegt', title: 'hineingezogen' },
      program: { word: 'Programm', title: 'vom Programm eingesetzt (Formatknopf, Rückgängig, Umschreiben)' },
      unaccounted: { word: 'ungeklärt', title: 'im Text, ohne ein Ereignis, das es dorthin gebracht hat' },
      earlier: { word: 'früher', title: 'Text, von dem diese Version ausging' }
    },
    break: {
      untraced: 'diese Version hat keine Tippspur',
      base: 'ein Block beginnt nicht beim Text davor',
      body: 'das Getippte endet nicht beim Text dieser Version',
      erased: 'ein Block wurde von der Identität entfernt, der er gehört',
      binned: 'ein Block liegt im Papierkorb der Identität, der er gehört',
      erasedForGood: 'ein Block wurde von der Identität gelöscht, der er gehört',
      file: 'eine Ereignisdatei fehlt oder ist fehlerhaft',
      sequence: 'ein Block passt nicht zur Kette um ihn herum',
      range: 'ein Ereignis reicht über das Textende hinaus',
      result: 'die Ereignisse ergeben nicht den Text, den der Block angibt'
    },
    reason: {
      recorderOff: 'die Aufzeichnung war aus',
      erased: 'der Block davor wurde gelöscht',
      noTrace: 'es wurde nichts aufgezeichnet'
    },
    noReplay: {
      baseLocked: 'die Version davor ist für dich gesperrt, daher lässt sich diese nicht wiedergeben',
      baseMissing: 'der Text, von dem diese Version ausging, ist nicht verfügbar, daher lässt sie sich nicht wiedergeben',
      noBlock: 'kein Block dieser Version lässt sich ab dem Text davor wiedergeben'
    },
    count: {
      typed: '{count} getippt | {count} getippt',
      pasted: '{count} eingefügt | {count} eingefügt',
      program: '{count} Programm | {count} Programm'
    },
    verdict: {
      typed: 'vom endgültigen Text auf der Tastatur getippt',
      composed: '{typed} getippt, davon {composed} über Zeichenkomposition, Autokorrektur oder Diktat',
      pasted: 'vom endgültigen Text eingefügt oder hineingezogen',
      program: 'vom endgültigen Text durch das Programm eingesetzt',
      unaccounted: 'im endgültigen Text, ohne ein Ereignis, das es dorthin gebracht hat'
    }
  },
  bugs: {
    failure: {
      label: 'Fehler',
      title: 'Etwas ist kaputt: was passiert ist, was du erwartet hast, wie man dorthin kommt',
      verb: 'Bug melden',
      placeholder: 'Was ist passiert? Was hast du stattdessen erwartet? Welche Schritte haben dich dorthin gebracht…',
      tab: 'Bug'
    },
    idea: {
      label: 'Idee',
      title: 'Eine Korrektur oder eine Idee, so geschrieben, wie du sie der Prompt-Ebene geben würdest',
      verb: 'Idee melden',
      placeholder: 'Die Änderung, als Prompt geschrieben: was zu tun ist, wo es sitzt, woran wir merken, dass es klappt…',
      tab: 'Idee'
    }
  },
  capture: {
    tab: 'Aufnahme',
    recorder: { act: 'Aufnehmen', title: 'Eine Sprachnotiz aufnehmen', tab: 'Audio' },
    camera: { act: 'Foto machen', title: 'Ein Foto oder Video aufnehmen', tab: 'Kamera' },
    notepad: { act: 'Notiz schreiben', title: 'Eine Notiz schreiben', tab: 'Notiz' },
    file: { act: 'Datei hochladen', title: 'Dateien hochladen', tab: 'Dateien' },
    link: { act: 'Link hinzufügen', title: 'Einen Link hinzufügen', tab: 'Link' }
  },
  geo: {
    title: 'Deine Momente verorten?',
    message: 'pathos kann festhalten, wo du warst, als du etwas erstellt hast: eine kleine Nadel auf der Weltkarte an seinem Moment. Gespeichert wird nur ungefähr deine Stadt (die Koordinaten werden auf ~11 km vergröbert, bevor sie deinen Browser verlassen).',
    share: 'Meine Stadt teilen',
    refuse: 'Nein danke'
  },
  maker: {
    commentOn: 'Kommentar zu {kind} #{id}'
  },
  // Names saved in English, made again for the eye (utils/savedName.js).
  savedName: {
    page: {
      feed: 'Feed',
      nodes: 'Knoten-Explorer',
      labels: 'Label-Explorer',
      paths: 'Pfad-Explorer',
      skeletons: 'Skelette',
      organizations: 'Organisationen',
      files: 'Dateibaum'
    },
    editNode: 'Knoten #{id} bearbeiten'
  },
  entityKind: {
    USER: 'Person',
    BOT: 'Bot',
    ORGANIZATION: 'Organisation',
    ALTER_EGO: 'Alter Ego',
    COMMUNITY: 'Community',
    ENTITY: 'Entität',
    other: 'Typ {number}'
  },
  schemaBuilder: {
    blank: 'neu'
  },
  typing: {
    unreadable: 'Tippstatus nicht lesbar',
    notWritten: 'Tippstatus nicht gespeichert'
  },
  useElementCard: {
    showElement: {
      entity: 'Die Entität anzeigen',
      node: 'Den Knoten anzeigen',
      post: 'Den Beitrag anzeigen',
      path: 'Den Pfad anzeigen',
      label: 'Das Label anzeigen',
      skeleton: 'Das Skelett anzeigen',
      dashboard: 'Das Dashboard anzeigen',
      moment: 'Den Moment anzeigen',
      secret: 'Das Geheimnis anzeigen',
      link: 'Den Link anzeigen',
      element: 'Das Element anzeigen'
    },
    showSkeleton: {
      entity: 'Skelett dieser Entität anzeigen',
      node: 'Skelett dieses Knotens anzeigen',
      post: 'Skelett dieses Beitrags anzeigen',
      path: 'Skelett dieses Pfads anzeigen',
      label: 'Skelett dieses Labels anzeigen',
      skeleton: 'Skelett dieses Skeletts anzeigen',
      dashboard: 'Skelett dieses Dashboards anzeigen',
      moment: 'Skelett dieses Moments anzeigen',
      secret: 'Skelett dieses Geheimnisses anzeigen',
      link: 'Skelett dieses Links anzeigen',
      element: 'Skelett dieses Elements anzeigen'
    },
    openGrid: 'Tabelle dieses Skeletts im Schwebefenster öffnen',
    openSkeleton: {
      entity: 'Skelett dieser Entität im Schwebefenster anzeigen',
      node: 'Skelett dieses Knotens im Schwebefenster anzeigen',
      post: 'Skelett dieses Beitrags im Schwebefenster anzeigen',
      path: 'Skelett dieses Pfads im Schwebefenster anzeigen',
      label: 'Skelett dieses Labels im Schwebefenster anzeigen',
      skeleton: 'Skelett dieses Skeletts im Schwebefenster anzeigen',
      dashboard: 'Skelett dieses Dashboards im Schwebefenster anzeigen',
      moment: 'Skelett dieses Moments im Schwebefenster anzeigen',
      secret: 'Skelett dieses Geheimnisses im Schwebefenster anzeigen',
      link: 'Skelett dieses Links im Schwebefenster anzeigen',
      element: 'Skelett dieses Elements im Schwebefenster anzeigen'
    },
    share: {
      entity: 'Diese Entität in einem Chat teilen',
      node: 'Diesen Knoten in einem Chat teilen',
      post: 'Diesen Beitrag in einem Chat teilen',
      path: 'Diesen Pfad in einem Chat teilen',
      label: 'Dieses Label in einem Chat teilen',
      skeleton: 'Dieses Skelett in einem Chat teilen',
      dashboard: 'Dieses Dashboard in einem Chat teilen',
      moment: 'Diesen Moment in einem Chat teilen',
      secret: 'Dieses Geheimnis in einem Chat teilen',
      link: 'Diesen Link in einem Chat teilen',
      element: 'Dieses Element in einem Chat teilen'
    },
    open: {
      entity: 'Diese Entität im Schwebefenster öffnen',
      node: 'Diesen Knoten im Schwebefenster öffnen',
      post: 'Diesen Beitrag im Schwebefenster öffnen',
      path: 'Diesen Pfad im Schwebefenster öffnen',
      label: 'Dieses Label im Schwebefenster öffnen',
      skeleton: 'Dieses Skelett im Schwebefenster öffnen',
      dashboard: 'Dieses Dashboard im Schwebefenster öffnen',
      moment: 'Diesen Moment im Schwebefenster öffnen',
      secret: 'Dieses Geheimnis im Schwebefenster öffnen',
      link: 'Diesen Link im Schwebefenster öffnen',
      element: 'Dieses Element im Schwebefenster öffnen'
    },
    comments: '{count} Kommentar: anzeigen / schreiben | {count} Kommentare: anzeigen / schreiben',
    forks: '{count} Fork: anzeigen | {count} Forks: anzeigen'
  },
  useLinkCatch: {
    tooBig: 'über dem Upload-Limit von 25 MB',
    linkFailed: 'Der Link konnte nicht gespeichert werden',
    invalid: 'Ungültiger Link',
    fileFailed: 'Die Datei konnte nicht hochgeladen werden'
  },
  useMadeByLens: {
    keeps: 'Filter „Erstellt von“: Dieser Feed zeigt {kinds}. Gespeichert für jeden Feed, den du liest',
    open: 'Filter „Erstellt von“: Inhalte danach zeigen oder ausblenden, wer sie erstellt hat (Originale, Alter Egos, Agenten, Testgeister)'
  },
  usePin: {
    pin: {
      node: 'Diesen Knoten anpinnen',
      post: 'Diesen Beitrag anpinnen',
      label: 'Dieses Label anpinnen',
      skeleton: 'Dieses Skelett anpinnen',
      dashboard: 'Dieses Dashboard anpinnen',
      element: 'Dieses Element anpinnen'
    },
    unpin: {
      node: 'Pin dieses Knotens lösen',
      post: 'Pin dieses Beitrags lösen',
      label: 'Pin dieses Labels lösen',
      skeleton: 'Pin dieses Skeletts lösen',
      dashboard: 'Pin dieses Dashboards lösen',
      element: 'Pin dieses Elements lösen'
    }
  },
  useTrash: {
    noAnswer: 'der Papierkorb hat nicht geantwortet',
    restored: {
      node: 'Wiederhergestellt: Der Knoten ist wieder am alten Platz',
      post: 'Wiederhergestellt: Der Beitrag ist wieder am alten Platz',
      path: 'Wiederhergestellt: Der Pfad ist wieder am alten Platz',
      skeleton: 'Wiederhergestellt: Das Skelett ist wieder am alten Platz',
      dashboard: 'Wiederhergestellt: Das Dashboard ist wieder am alten Platz',
      link: 'Wiederhergestellt: Der Link ist wieder am alten Platz',
      element: 'Wiederhergestellt: Das Element ist wieder am alten Platz'
    },
    thrown: 'In den Papierkorb geworfen. Nichts ist gelöscht.',
    thrownWith: 'In den Papierkorb geworfen (mit {count} Teil, den nur dies enthielt). Nichts ist gelöscht. | In den Papierkorb geworfen (mit {count} Teilen, die nur dies enthielt). Nichts ist gelöscht.',
    restore: {
      node: 'Diesen Knoten aus dem Papierkorb wiederherstellen',
      post: 'Diesen Beitrag aus dem Papierkorb wiederherstellen',
      path: 'Diesen Pfad aus dem Papierkorb wiederherstellen',
      skeleton: 'Dieses Skelett aus dem Papierkorb wiederherstellen',
      dashboard: 'Dieses Dashboard aus dem Papierkorb wiederherstellen',
      link: 'Diesen Link aus dem Papierkorb wiederherstellen',
      element: 'Dieses Element aus dem Papierkorb wiederherstellen'
    },
    throw: {
      node: 'Diesen Knoten in den Papierkorb werfen (Wiederherstellen ist möglich)',
      post: 'Diesen Beitrag in den Papierkorb werfen (Wiederherstellen ist möglich)',
      path: 'Diesen Pfad in den Papierkorb werfen (Wiederherstellen ist möglich)',
      skeleton: 'Dieses Skelett in den Papierkorb werfen (Wiederherstellen ist möglich)',
      dashboard: 'Dieses Dashboard in den Papierkorb werfen (Wiederherstellen ist möglich)',
      link: 'Diesen Link in den Papierkorb werfen (Wiederherstellen ist möglich)',
      element: 'Dieses Element in den Papierkorb werfen (Wiederherstellen ist möglich)'
    }
  },
  authService: {
    visitLost: 'Dein Besuch konnte nicht mitgenommen werden.'
  },
  packageService: {
    notABag: 'Diese Datei ist keine pathos-Tasche.',
    damaged: 'Diese Tasche ist beschädigt oder wurde nach dem Packen verändert.',
    damagedAt: 'Diese Tasche ist beschädigt oder wurde nach dem Packen verändert ({member}).',
    alive: 'Diese Tasche gehört zu einer Identität, die es hier noch gibt. Eine Tasche stellt eine wieder her, die es nicht mehr gibt.',
    held: 'Diese Tasche wurde schon von jemandem importiert.',
    importing: 'Diese Tasche wird gerade importiert. Versuche es gleich noch einmal.',
    conflict: 'Diese Tasche steht im Konflikt mit Inhalten, die schon hier sind.',
    tooLarge: 'Diese Tasche ist zu groß, um sie hier zu importieren.',
    here: {
      plain: 'Diese Tasche verweist auf Dinge, die es in dieser Installation nicht gibt. Es wurde nichts importiert.',
      counted: 'Diese Tasche verweist auf Dinge, die es in dieser Installation nicht gibt ({count} fehlt). Es wurde nichts importiert. | Diese Tasche verweist auf Dinge, die es in dieser Installation nicht gibt ({count} fehlen). Es wurde nichts importiert.',
      named: 'Diese Tasche verweist auf Dinge, die es in dieser Installation nicht gibt: {names}. Es wurde nichts importiert.',
      namedMore: 'Diese Tasche verweist auf Dinge, die es in dieser Installation nicht gibt: {names} und {count} weiteres. Es wurde nichts importiert. | Diese Tasche verweist auf Dinge, die es in dieser Installation nicht gibt: {names} und {count} weitere. Es wurde nichts importiert.'
    },
    foreign: {
      plain: 'Das wurde in einer anderen pathos-Installation gepackt und verweist auf Dinge, die es in dieser nicht gibt. Es wurde nichts importiert.',
      counted: 'Das wurde in einer anderen pathos-Installation gepackt und verweist auf Dinge, die es in dieser nicht gibt ({count} fehlt). Es wurde nichts importiert. | Das wurde in einer anderen pathos-Installation gepackt und verweist auf Dinge, die es in dieser nicht gibt ({count} fehlen). Es wurde nichts importiert.',
      named: 'Das wurde in einer anderen pathos-Installation gepackt und verweist auf Dinge, die es in dieser nicht gibt: {names}. Es wurde nichts importiert.',
      namedMore: 'Das wurde in einer anderen pathos-Installation gepackt und verweist auf Dinge, die es in dieser nicht gibt: {names} und {count} weiteres. Es wurde nichts importiert. | Das wurde in einer anderen pathos-Installation gepackt und verweist auf Dinge, die es in dieser nicht gibt: {names} und {count} weitere. Es wurde nichts importiert.'
    },
    roleThere: '{role} jener Installation',
    noRoom: 'Deine Speicherstufe hat dafür keinen Platz: Es kämen {count} Element dazu, und du hast noch {left} frei. Es wurde nichts importiert. | Deine Speicherstufe hat dafür keinen Platz: Es kämen {count} Elemente dazu, und du hast noch {left} frei. Es wurde nichts importiert.',
    budget: 'Dein eigenes Speicherbudget ist zu klein für diese Tasche.',
    storageSilent: 'Ein Teil dieses Baums liegt auf einem eigenen Speicher, der nicht geantwortet hat. Nichts ist verloren: Versuche es erneut, sobald er antwortet.',
    secret: 'Etwas in diesem Baum nennt ein Geheimnis, und ein Paket enthält nie eines. Es wurde nichts gepackt.',
    serverFull: 'Dieser Server hat gerade keinen Platz für eine Datei dieser Größe.',
    packing: 'Für dich wird bereits eine Tasche gepackt. Versuche es gleich noch einmal.',
    ownLogin: 'Nur wer sich mit der eigenen Anmeldung angemeldet hat, kann eine Tasche importieren.',
    cutShort: 'Der Download wurde abgebrochen. Versuche es erneut.',
    silent: 'Der Server hat nicht geantwortet. Versuche es erneut.',
    other: 'Das ging nicht ({status}).'
  }
}
