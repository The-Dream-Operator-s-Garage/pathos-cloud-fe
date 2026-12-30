export default {
  // A guest's budget, in the identity window.
  budget: {
    title: 'Dein Test',
    refresh: 'Neu lesen',
    unread: 'Das Testbudget konnte nicht gelesen werden.',
    counter: {
      posts: 'Beiträge',
      comments: 'Kommentare',
      files: 'Dateien',
      uploads: 'Uploads',
      questions: 'Fragen an Talavero',
      typingReports: 'heutige Tippberichte',
      transcriptions: 'Transkriptionen',
      dog: 'DOG',
      records: 'Platz in deinem Baum'
    },
    left: 'noch {left} von {limit}',
    percent: '{percent} % verbraucht',
    capBoth: 'Eine Datei darf bis zu {size} groß sein, eine Aufnahme bis zu {minutes} Minuten lang.',
    capFile: 'Eine Datei darf bis zu {size} groß sein.',
    capRecording: 'Eine Aufnahme darf bis zu {minutes} Minuten lang sein.',
    lifted: 'Deine Sachen liegen in deinem Drive: kein Limit für das, was du speicherst. Der Rest des Tests bleibt wie oben.',
    walled: 'Du hast das Limit erreicht: {counters}. Lesen geht weiterhin, und deine Tasche lässt sich noch herunterladen.'
  },
  // The banner a guest sees before leaving.
  farewell: {
    title: 'Bevor du gehst',
    art: 'Talavero, der Oktopus aus Porzellan, hält eine durchsichtige Tasche mit deinen Sachen',
    lead: 'Talavero hat gepackt, was du erstellt hast.',
    noteKept: 'Dieser Besuch wird mit Google behalten, beim Verlassen wird also nichts gelöscht. Die Tasche kannst du trotzdem mitnehmen, und mit einem Einladungsgeheimnis gehört alles dauerhaft dir.',
    note: 'Du bist als Gast hier, deine Beiträge und Dateien werden also nach dem Besuch gelöscht. Nimm die Tasche mit, behalte den Besuch mit Google oder tritt mit einem Einladungsgeheimnis bei: Dein Besuch kommt mit.',
    download: 'Meine Tasche herunterladen',
    downloadAgain: 'Noch mal herunterladen',
    packing: 'Packt…',
    google: 'Mit Google behalten',
    invite: 'Ich habe ein Einladungsgeheimnis',
    wall: 'Dein Test hat sein Limit erreicht. Die Tasche lässt sich noch herunterladen.',
    packingWhat: 'Packt deine Beiträge, Dateien und offenen Fenster…',
    saved: '{file} gespeichert ({size}). Bewahre die Datei auf: Ein mit Google behaltener Gast oder ein eingeladenes Konto importiert sie im Identitätsfenster und bekommt so Beiträge und Fenster zurück. Wenn du aus diesem Besuch heraus mit einem Einladungsgeheimnis beitrittst, brauchst du keine Tasche: Der Besuch kommt mit.'
  },
  // The notice on arrival.
  guest: {
    title: 'Du bist als Gast hier',
    text: 'Wir messen, wie der Test genutzt wird, und deine Arbeit wird nach einem Tag ohne Aktivität gelöscht, wenn du sie nicht behältst.',
    privacy: 'Datenschutz',
    ok: 'Verstanden'
  },
  // Keeping a visit with Google.
  keep: {
    off: 'Einen Besuch mit Google zu behalten, ist auf diesem Server nicht eingerichtet.',
    title: 'Diesen Besuch mit Google behalten',
    consent: {
      access: 'Google wird dich bitten, pathos.cloud das Erstellen und Öffnen eigener Dateien in deinem Google Drive zu erlauben. Anderes kann es dort weder sehen noch ändern.',
      folder: 'Wir legen eine Kopie dessen, was du erstellst, in einen Ordner namens {folder} in deinem Drive. So liegt deine Arbeit in deinem eigenen Konto und wird nach dem Besuch nicht gelöscht.',
      sealed: 'Die Dateien sind versiegelt. Um deine Sachen selbst zu lesen, lade deine Tasche herunter.',
      account: 'Wir lesen die ID und die E-Mail-Adresse deines Google-Kontos, nur um dich in jedem Browser wieder anzumelden.',
      moves: 'Deine Sachen ziehen dann in dein Drive um: Dieser Server löscht seine Kopie von jedem Stück, sobald es sicher dort liegt, und die Speichergrenzen des Tests gelten nicht mehr. Beiträge, Fragen und DOG bleiben begrenzt. Wenn du uns bei Google den Zugriff entziehst, erscheinen deine Sachen als anderswo liegend, bis du sie wieder behältst.',
      copies: 'Vorerst ist es eine Kopie: Deine Sachen bleiben auch auf diesem Server, und die Grenzen deines Tests bleiben gleich.'
    },
    start: 'Weiter zu Google',
    kept: 'Mit Google behalten',
    someAccount: 'dein Google-Konto',
    // {action}: the sign-in button's own words, auth.google.continue
    comeBack: 'In jedem Browser kommst du mit „{action}“ zurück.',
    copyNow: 'Jetzt kopieren',
    folder: 'Ordner öffnen',
    stop: 'Nicht mehr behalten',
    stopTitle: 'Nicht mehr mit Google behalten',
    stopReturns: 'Deine Sachen kommen zuerst aus deinem Drive auf diesen Server zurück, und die Speichergrenzen des Tests gelten wieder.',
    stopWarning: 'Dein Besuch wird wieder ein Gastbesuch und danach gelöscht. Der Ordner bleibt in deinem Drive: Lösche ihn dort, wenn er weg soll.',
    stopConfirm: 'Nicht mehr behalten',
    copying: 'wird gerade kopiert…',
    moved: 'in dein Drive verschoben',
    revoked: 'Google lässt uns nicht mehr hinein: Behalte den Besuch erneut mit demselben Konto',
    unreachable: 'Google Drive antwortet nicht',
    unfinished: 'die letzte Kopie wurde nicht fertig',
    firstCopy: 'die erste Kopie ist unterwegs',
    copied: 'kopiert {when}',
    limitsLifted: 'Deine Sachen liegen in deinem Drive, die Speichergrenzen des Tests gelten also nicht mehr.',
    limitsMoving: 'Deine Sachen sind auf dem Weg in dein Drive. Die Speichergrenzen fallen weg, sobald alles dort ist.',
    limitsStay: 'Vorerst ist es eine Kopie, die Grenzen deines Tests bleiben also.',
    failed: 'Das hat nicht geklappt. Versuche es erneut.',
    errors: {
      40110: 'Google lässt uns nicht mehr in dein Drive schreiben. Beende das Behalten und behalte den Besuch dann erneut.',
      40330: 'Die Organisation, die Gäste beherbergt, lässt sie ihren Speicher nicht selbst wählen.',
      40351: 'Dieser Zugang ist für Gäste. Verknüpfe Google in deinem Identitätsfenster.',
      40400: 'Für diesen Besuch ist nichts verknüpft.',
      40930: 'Deine Sachen liegen in deinem Drive und konnten nicht alle zurückgeholt werden, daher hat sich nichts geändert. Falls Google uns nicht mehr hineinlässt, behalte den Besuch zuerst wieder mit demselben Konto.',
      40972: 'Deine Sachen liegen im Drive eines anderen Google-Kontos. Behalte den Besuch wieder mit jenem Konto oder beende zuerst das Behalten.',
      50320: 'Einen Besuch mit Google zu behalten, ist auf diesem Server nicht eingerichtet.',
      50322: 'Google Drive hat nicht geantwortet. Versuche es gleich noch einmal.',
      50711: 'Auf diesem Server ist gerade kein Platz, um deine Sachen zurückzuholen. Sie bleiben in deinem Drive.'
    }
  },
  // Importing a downloaded bag.
  bag: {
    note: 'Hast du hier als Gast etwas erstellt und deine Tasche heruntergeladen? Bring sie zurück: Ihre Beiträge und Dateien kommen als eine deiner Identitäten wieder. Ein ganzes Konto, gepackt mit „Alles mitnehmen“, kommt auf demselben Weg zurück.',
    choose: 'Tasche auswählen (.zip)',
    check: 'Diese Tasche prüfen',
    checking: 'Wird geprüft…',
    checkFirst: 'Prüfe zuerst die Tasche',
    import: 'Importieren',
    importing: 'Wird importiert…',
    importHint: 'Die Einträge der Tasche in deinen Baum schreiben',
    guest: 'ein Gast',
    foreign: 'In einer anderen pathos-Installation gepackt. {count} ihrer Labels und Schemas wurden über den Namen denen hier zugeordnet.',
    unsigned: '{count} Eintrag trägt keine Signatur (geschrieben, bevor Einträge signiert wurden). Er kommt als unsignierter Eintrag. | {count} Einträge tragen keine Signatur (geschrieben, bevor Einträge signiert wurden). Sie kommen als unsignierte Einträge.',
    withheld: '{count} Identität wurde beim Packen ausgelassen: Ihr Speicher hat nicht geantwortet. | {count} Identitäten wurden beim Packen ausgelassen: Ihr Speicher hat nicht geantwortet.',
    noRoom: 'Deine Speicherstufe hat dafür keinen Platz: Es kämen {add} Elemente dazu, und du hast noch {left} frei.',
    verified: 'Jeder Eintrag wurde verifiziert. Geschrieben wird erst, wenn du importierst.',
    already: 'Diese Tasche wurde hier schon importiert.',
    done: 'Importiert.',
    doneRead: 'Der Inhalt ist geblieben, wo er veröffentlicht wurde; du kannst ihn jetzt ganz lesen.',
    doneIdentity: 'Der Inhalt ist jetzt eine deiner Identitäten: Wechsle bei deinen Identitäten zu ihr, um als sie zu handeln.',
    restore: 'Ihr {count} Fenster und den Verlauf der Ansicht zurückholen | Ihre {count} Fenster und den Verlauf der Ansicht zurückholen',
    restoreHint: 'Das ersetzt die Fenster und den Verlauf der Seitenansicht, die du gerade offen hast, und lädt die Seite neu.',
    // what the whole bag is on this server
    standing: {
      root: 'eine ganze Wurzel: {count} Identitäten',
      absent: 'noch nicht hier: wird wiederhergestellt',
      mine: 'gehört schon dir',
      husk: 'teilweise hier veröffentlicht: du wirst es lesen können',
      read: 'von dir lesbar',
      restored: 'wiederhergestellt'
    },
    // what one identity of the bag is on this server
    identity: {
      absent: 'wird wiederhergestellt',
      mine: 'gehört schon dir: Neues kommt dazu',
      husk: 'hier veröffentlicht: du wirst es lesen können',
      already: 'schon importiert'
    },
    facts: {
      records: 'Ketteneinträge',
      skeletons: 'Beiträge und andere Skelette',
      nodes: 'Notizen und Dateieinträge',
      files: 'Dateien',
      wouldWrite: 'würden geschrieben',
      written: 'geschrieben',
      recordCount: '{count} Einträge',
      packed: 'gepackt'
    }
  },
  // A guest's question to Talavero.
  ask: {
    hint: 'Bitte Talavero, etwas in den öffentlichen Beiträgen zu finden',
    field: 'Eine Frage an Talavero',
    send: 'fragen',
    back: 'zurück',
    backHint: 'Den Filter verlassen und wieder den kuratierten Feed lesen',
    reading: 'Talavero liest deine Frage…',
    away: 'Talavero ist gerade nicht an seinem Platz. Deine Frage wartet auf ihn, bis zu zehn Minuten.',
    answered: 'Talavero hat einen Filter gesetzt.',
    sung: 'Talavero hat gesungen, statt zu antworten.',
    unanswered: 'Talavero hat darauf nicht geantwortet. Die Frage zählt trotzdem.',
    timedOut: 'Talavero hat zehn Minuten lang nicht geantwortet. Die Frage zählt trotzdem.',
    spent: 'Du hast deine fünf Fragen für diesen Besuch gestellt.',
    day: 'Talavero hat für heute alle Testfragen beantwortet, die er kann. Versuche es morgen wieder.',
    tooMany: 'Zu viele Anfragen auf einmal. Warte einen Moment und frag noch einmal.',
    failed: 'Die Frage konnte nicht gesendet werden.',
    // the lens he set, in short chips
    lens: {
      title: 'Titel „{title}“',
      labels: '{count} Label | {count} Labels',
      by: 'von {who}',
      byDate: 'nach Datum',
      chosen: '{count} gewählt',
      curated: 'ein kuratierter Feed'
    }
  },
  // The owner's control of the trial feeds.
  feeds: {
    title: 'Test-Feeds',
    count: '{drawn} von {total} gezeigt',
    openSet: 'Das Skelett des Satzes öffnen',
    openFeed: 'Das Skelett dieses Feeds öffnen',
    openPost: 'Diesen Beitrag öffnen',
    new: 'Neuer Feed',
    refresh: 'Den Satz neu lesen',
    none: 'Der Identität, als die du handelst, gehört kein Satz von Test-Feeds. Er gehört zu einer Wurzelidentität: Wechsle zu ihr zurück, um die Feeds anzuordnen.',
    unread: 'Der Satz konnte nicht gelesen werden. Aktualisiere, um es erneut zu versuchen.',
    side: {
      opensOn: 'Seitenansicht beginnt mit',
      notPublic: 'nicht öffentlich',
      any: 'einem Beitrag des Feeds',
      search: 'Beitrag nach Titel suchen oder seine Adresse einfügen',
      keep: 'Lassen, wie es war',
      change: 'Anderen Beitrag wählen',
      choose: 'Wählen',
      closed: 'Nicht öffentlich: Bei Gästen beginnt die Seitenansicht stattdessen mit einem Beitrag des Feeds.'
    },
    fold: 'Diesen Feed einklappen',
    unfold: 'Die Beiträge dieses Feeds zeigen',
    untitled: 'Feed ohne Titel',
    thisFeed: 'dieser Feed',
    posts: '{count} Beiträge',
    warned: '{count} davon werden Gäste nicht sehen',
    words: 'Text bearbeiten',
    wordsHint: 'Den Titel und die Zeile darunter ändern',
    drawn: 'an',
    drawnHint: 'Wird Gästen gezeigt. Drücken, um ihn nicht mehr zu zeigen',
    off: 'aus',
    offHint: 'Wird nicht gezeigt. Drücken, um ihn Gästen zu zeigen',
    empty: 'Noch kein Beitrag. Füge unten einen hinzu.',
    drag: 'Ziehen zum Umordnen',
    removeHint: 'Diesen Beitrag aus dem Feed nehmen (der Beitrag selbst bleibt)',
    publish: 'Öffentlich machen',
    publishAll: 'Ja, öffentlich machen',
    add: 'Beitrag hinzufügen: nach Titel suchen oder seine Adresse einfügen',
    memberGone: 'Dieser Eintrag existiert nicht mehr.',
    memberKind: 'Kein Beitrag: Ein Feed zeigt nur Beiträge.',
    memberClosed: 'Nicht öffentlich: Gäste werden diesen Beitrag nicht sehen. Mach ihn öffentlich oder entferne ihn.',
    memberTwice: 'Doppelt aufgeführt: Er wird nur einmal gezeigt.',
    memberOpens: 'Dieser Beitrag zeigt {count} private Sache von dir. Den Beitrag und sie öffentlich machen? | Dieser Beitrag zeigt {count} private Sachen von dir. Den Beitrag und sie öffentlich machen?',
    errorMoved: 'Die Liste wurde anderswo geändert. Sie wurde neu gelesen; verschiebe noch einmal.',
    errorLocked: 'Diese Liste ist gesperrt.',
    errorOwner: 'Nur die Identität, der der Satz gehört, kann ihn ändern.',
    failed: {
      active: 'Der Schalter konnte nicht geändert werden.',
      side: 'Der Beitrag der Seitenansicht konnte nicht geändert werden.',
      create: 'Der Feed konnte nicht erstellt werden.',
      words: 'Der Text konnte nicht gespeichert werden.',
      publish: 'Der Beitrag konnte nicht öffentlich gemacht werden.',
      add: 'Der Beitrag konnte nicht hinzugefügt werden.',
      remove: 'Der Beitrag konnte nicht entfernt werden.',
      order: 'Die Reihenfolge konnte nicht gespeichert werden.'
    }
  },
  // The form for a feed's title and line.
  words: {
    title: 'Titel',
    titleHint: 'Der Titel, wie Gäste ihn lesen',
    line: 'Zeile unter dem Titel',
    lineHint: 'Eine Zeile darunter'
  },
  // The owner's public posts that are in no feed.
  shelf: {
    title: 'Öffentlich, in keinem Feed',
    unread: 'Deine öffentlichen Beiträge konnten nicht gelesen werden. Aktualisiere, um es erneut zu versuchen.',
    empty: 'Jeder deiner öffentlichen Beiträge ist in einem Feed.',
    openPost: 'Diesen Beitrag öffnen',
    by: 'von {name}',
    add: 'Zu {feed} hinzufügen',
    addHint: 'Diesen Beitrag ans Ende von {feed} setzen',
    close: 'Privat machen',
    closeHint: 'Nur du wirst ihn lesen',
    closeAll: 'Alle privat machen',
    closeCount: '{count} privat machen',
    ask: '{count} Beitrag wird nur noch für dich lesbar sein. Nichts wird gelöscht. | {count} Beiträge werden nur noch für dich lesbar sein. Nichts wird gelöscht.',
    // {parts}: askParts
    askWith: '{count} Beitrag und {parts} werden nur noch für dich lesbar sein. Nichts wird gelöscht. | {count} Beiträge und {parts} werden nur noch für dich lesbar sein. Nichts wird gelöscht.',
    askParts: '{count} Bild oder Notiz, nur dort zu sehen, | {count} Bilder oder Notizen, nur dort zu sehen,',
    closed: '{count} Beitrag ist jetzt privat. | {count} Beiträge sind jetzt privat.',
    closedFailed: '{count} ließen sich nicht ändern.',
    failed: 'Das hat nicht geklappt. Sonst wurde nichts geändert.',
    undoFailed: '{count} Element konnte nicht wieder öffentlich gemacht werden. | {count} Elemente konnten nicht wieder öffentlich gemacht werden.'
  },
  // The Garage's review of what guests made.
  review: {
    title: 'Inhalte von Geistern',
    tabs: 'Welche Stücke',
    tab: {
      pending: 'offen',
      published: 'veröffentlicht',
      all: 'alle'
    },
    refresh: 'Die Liste neu lesen',
    none: 'Noch hat kein Geist etwas erstellt.',
    nonePending: 'Nichts wartet auf Prüfung.',
    nonePublished: 'Von Geistern ist nichts veröffentlicht.',
    ghost: 'Geist',
    ghostEntity: 'Geist-Entität #{id}',
    kind: {
      file: 'Datei',
      note: 'Notiz',
      post: 'Beitrag'
    },
    state: {
      pending: 'offen',
      published: 'veröffentlicht',
      publishedOn: 'veröffentlicht {when}'
    },
    publishHint: 'Veröffentlichen: Die Garage hält dieses Stück mit, und alle können es lesen',
    publishFailed: 'Dieses Stück konnte nicht veröffentlicht werden.',
    unpublishHint: 'Die Veröffentlichung zurücknehmen: Nur der Geist und die Garage lesen es dann wieder',
    unpublishFailed: 'Die Veröffentlichung konnte nicht zurückgenommen werden.',
    count: '{shown} von {total}',
    refusedSeat: 'Nur die Dream Operator\'s Garage selbst prüft Inhalte von Geistern. Admins der Garage wechseln dafür in deren eigene Identität (der Identitäts-Chip), nicht in ihre Admin-Maske.',
    refusedOff: 'Der kostenlose Test läuft auf diesem Server nicht, es gibt also keine Inhalte von Geistern zu prüfen.',
    refusedSilent: 'Der Server hat nicht geantwortet. Aktualisiere, um es erneut zu versuchen.',
    refusedStatus: 'Die Liste konnte nicht gelesen werden ({status}). Aktualisiere, um es erneut zu versuchen.'
  }
}
