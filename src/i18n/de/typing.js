export default {
  // ── said in several places ──
  private: 'privat',
  emptyText: '(leer)',
  lastTyped: 'zuletzt getippt {when}',
  // {grant}: one of the words under `grant`
  publicGrant: 'öffentlich: {grant}',
  // where it was typed, for {surface}; English shows the label's own name
  surface: { NOTE: 'Notiz', POST: 'Beitrag', COMMENT: 'Kommentar', CHAT: 'Chat', FIELD: 'Formular', SEARCH: 'Suche' },
  grant: {
    none: 'nichts',
    verdict: 'Befund',
    replay: 'Wiedergabe'
  },
  count: {
    blocks: '{count} Block | {count} Blöcke',
    versions: '{count} Version | {count} Versionen',
    events: '{count} Ereignis | {count} Ereignisse'
  },
  // ── one block of typing ──
  block: {
    chip: 'Tippen',
    copyHash: 'den vollständigen Hash des Blocks kopieren',
    started: 'begonnen {when} (nach der Uhr des Geräts)',
    where: 'getippt im Bereich {surface}, über {duration}',
    whereField: 'getippt im Bereich {surface}, Feld {field}, über {duration}',
    typed: 'getippt',
    typedHint: 'Zeichen, die in diesem Block per Tastatur oder über eine Eingabemethode eingegeben wurden',
    pasted: 'eingefügt',
    pastedHint: 'Zeichen, die in diesem Block eingefügt oder hineingezogen wurden',
    deleted: 'gelöscht',
    deletedHint: 'Zeichen, die in diesem Block entfernt wurden',
    program: 'Programm',
    programHint: 'Zeichen, die das Programm in diesem Block eingesetzt hat',
    replay: {
      base: 'beginnt nicht beim Text davor',
      range: 'ein Ereignis reicht über den Text hinaus',
      result: 'ergibt nicht den angegebenen Text',
      file: 'seine Ereignisdatei hat die Prüfungen nicht bestanden',
      sequence: 'passt nicht zur Kette um ihn herum'
    },
    seq: 'Nr. {number}',
    seqHint: 'Block {number} im Strom {stream}',
    edit: 'eine Bearbeitung',
    editHint: 'getippt beim Bearbeiten von {address}',
    received: 'empfangen {time}',
    receivedHint: 'der Server hat diesen Block empfangen: {when}',
    late: 'verspätet',
    lateHint: 'zwischen der eigenen Uhr des Blocks und dem Empfang am Server liegen mehr als zwei Minuten',
    publicHint: 'was alle von diesem Block sehen dürfen',
    grant: 'Freigabe: {grant}',
    grantReplay: 'du darfst die Ereignisse dieses Blocks lesen',
    grantVerdict: 'du darfst die Zahlen und Zeiten dieses Blocks lesen, nicht seinen Text',
    erased: 'ein Block, gelöscht von der Identität, der er gehört',
    binned: 'ein Block im Papierkorb der Identität, der er gehört',
    open: 'Diesen Tippblock in der Seitenansicht öffnen ({summary})'
  },
  // ── a page's frame round the trace ──
  panel: {
    open: 'Wiedergabe zeigen',
    openHint: 'Die Ereignisse lesen und die Wiedergabe dieser Spur zeigen'
  },
  // ── who else reads the trace ──
  publish: {
    publish: 'veröffentlichen',
    sharing: 'Freigabe',
    hint: 'Wer diese Tippspur sonst noch lesen darf',
    again: 'erneut veröffentlichen',
    againReplay: 'Blöcke, die nach der letzten Veröffentlichung getippt wurden, sind privat. Veröffentliche die Spur erneut, als vollständige Wiedergabe.',
    againVerdict: 'Blöcke, die nach der letzten Veröffentlichung getippt wurden, sind privat. Veröffentliche die Spur erneut, als Befund.',
    warning: 'Eine vollständige Wiedergabe gibt die Ereignisdateien heraus, also jeden aufgegebenen Entwurf und jedes gelöschte Wort: Text, den du getippt und dann gelöscht hast, wird gezeigt.',
    back: 'Zurück',
    replayConfirm: 'Vollständige Wiedergabe veröffentlichen',
    nowPartial: 'Teilweise veröffentlicht: Was du nach der letzten Veröffentlichung getippt hast, ist noch privat.',
    nowVerdict: 'Alle dürfen den Befund lesen. Der Text bleibt privat.',
    nowReplay: 'Alle dürfen diese Spur wiedergeben.',
    nowPrivate: 'Privat: Nur du kannst diese Spur lesen.',
    verdict: 'Befund veröffentlichen',
    verdictOnly: 'Nur den Befund',
    verdictHint: 'Die Zahlen, die Zeiten, die Hashes und der Status. Der getippte und gelöschte Text bleibt privat.',
    replay: 'Vollständige Wiedergabe veröffentlichen…',
    replayHint: 'Der Befund und die Tastenanschläge selbst.',
    noneHint: 'Diese Spur liest wieder nur du.',
    unavailable: 'Veröffentlichen ist auf diesem Server noch nicht möglich',
    failed: 'die Spur wurde nicht veröffentlicht'
  },
  // ── a block read back by its owner ──
  readable: {
    title: 'Was du getippt hast',
    copy: 'Tabelle kopieren',
    copyHint: 'Die Schritte als Markdown-Tabelle kopieren',
    copied: 'kopiert',
    unreadable: 'Die Tastenanschläge dieses Blocks lassen sich nicht zurücklesen ({reason}).',
    fileMissing: 'die Datei fehlt',
    after: 'Der Text nach diesem Block',
    alreadyThere: '{count} Zeichen, die schon vor diesem Block im Text standen',
    wasThere: '{count} Zeichen, die vor diesem Block im Text standen',
    gapNote: '⋯n⋯ steht für Text, der schon vor diesem Block da war; seine Zeichen gehören nicht zu diesem Block.',
    // {steps}: stepCount · {events}: eventCount
    steps: 'Schritt für Schritt ({steps} aus {events})',
    stepCount: '{count} Schritt | {count} Schritte',
    eventCount: '{count} Tastenereignis | {count} Tastenereignissen',
    colAt: 'Zeit',
    colAction: 'Aktion',
    colText: 'Text',
    more: '{count} weitere von {left} zeigen',
    loading: 'liest die Tastenanschläge…'
  },
  // ── the scrubber ──
  replay: {
    play: 'abspielen',
    pause: 'Pause',
    again: 'von vorn abspielen',
    back: 'ein Ereignis zurück',
    forward: 'ein Ereignis vor',
    end: 'zum Ende',
    startText: 'der Text, von dem diese Version ausging',
    beforeFirst: 'vor der ersten Taste',
    bridge: 'der gespeicherte Text: Was die Ereignisse nicht erklären, ist ungeklärt',
    // "typed +3 at 120": what happened, the characters in and out, where
    event: '{cause} {change} bei {position}'
  },
  // ── the trace under a text ──
  section: {
    title: 'Tippen',
    countHint: 'Tippblöcke zu den Versionen dieses Textes',
    unread: 'die Tippspur konnte nicht gelesen werden',
    partial: 'teilweise veröffentlicht',
    partialHint: 'Blöcke, die nach der letzten Veröffentlichung getippt wurden, sind privat, bis die Spur erneut veröffentlicht wird',
    verdictHint: 'alle dürfen die Zahlen, die Zeiten und den Status lesen; der getippte und gelöschte Text bleibt privat',
    replayHint: 'alle dürfen diese Spur wiedergeben, jeden aufgegebenen Entwurf und jedes gelöschte Wort inbegriffen',
    privateHint: 'nur du kannst diese Spur lesen'
  },
  verdict: {
    privateHint: 'zu diesem Text gehört eine Tippspur; sie ist nicht für dich veröffentlicht',
    attached: 'Tippspur vorhanden',
    active: '{duration} getippt',
    late: '{count} verspätet',
    lateHint: '{count} Block erreichte den Server mehr als zwei Minuten neben seiner eigenen Uhr | {count} Blöcke erreichten den Server mehr als zwei Minuten neben ihrer eigenen Uhr',
    noCounts: 'zu einer Spur, die du nicht lesen darfst, werden keine Zahlen gezeigt',
    firstKey: 'erste Taste {when} UTC',
    lastKey: 'letzte Taste {when} UTC',
    length: '{count} Zeichen im endgültigen Text'
  },
  version: {
    ordinal: 'Version {number} dieses Textes',
    created: 'diese Version wurde {when} erstellt',
    unchanged: 'Text unverändert (umbenannt oder erneut gespeichert)',
    unchangedHint: 'diese Version hat denselben Text wie die davor: Sie entstand durch Umbenennen oder erneutes Speichern',
    unaccounted: 'ungeklärter Schritt',
    unaccountedHint: 'der Text hat sich hier geändert, und kein Tippen erklärt es',
    noTrace: 'keine Tippspur',
    noTraceHint: 'hinter dem Text dieser Version steht kein Tippen: Er zählt als ungeklärt',
    erasedBlock: 'gelöschter Block',
    binnedBlock: 'Block im Papierkorb'
  },
  // ── the first-run notice ──
  notice: {
    title: 'pathos zeichnet auf, was du hier tippst.',
    text: 'Alles, was du in diesem Dashboard tippst, wird als private Tippspur aufbewahrt. Nur du kannst sie lesen, und nichts davon wird je veröffentlicht, außer du veröffentlichst es selbst. Passwörter, Schlüssel, Einladungen und Anmeldefelder werden nie aufgezeichnet. Du kannst das jederzeit mit dem Tastatur-Chip in der oberen Leiste aus- oder einschalten.',
    textDevice: 'Als Gast bleibt das, was du in diesem Dashboard tippst, nur auf diesem Gerät, damit du einen Tippbericht über deinen eigenen Text anfordern kannst. Auf dem Server wird nichts gespeichert. Passwörter, Schlüssel, Einladungen und Anmeldefelder werden nie aufgezeichnet. Du kannst das jederzeit mit dem Tastatur-Chip in der oberen Leiste aus- oder einschalten.',
    policy: 'Was aufgezeichnet wird',
    close: 'Schließen, ohne zu antworten',
    closeHint: 'Schließen, ohne zu antworten: Die Frage kommt wieder',
    failed: 'Das hat nicht geklappt ({error}). Es wird noch nichts aufgezeichnet.',
    off: 'Ausschalten',
    on: 'Anlassen'
  },
  // ── the header's piece ──
  piece: {
    on: 'Tippspur: zeichnet auf. Tippbereich öffnen',
    off: 'Tippspur: aus. Tippbereich öffnen, um sie einzuschalten',
    waiting: 'Tippspur: wartet auf deine Antwort, es wird nichts aufgezeichnet. Tippbereich öffnen',
    unread: 'Tippspur: zeichnet nicht auf',
    unreadError: 'Tippspur: zeichnet nicht auf ({error})',
    refused: '{count} Tippblock in dieser Sitzung vom Server abgelehnt | {count} Tippblöcke in dieser Sitzung vom Server abgelehnt'
  },
  // ── the panel it opens ──
  stack: {
    label: 'Tippspur',
    title: 'Tippen',
    close: 'Tippbereich schließen',
    stateOn: 'zeichnet auf',
    stateOnHint: 'Alles, was du in diesem Dashboard tippst, wird als private Tippspur aufbewahrt',
    stateOff: 'aus',
    stateOffHint: 'Nichts, was du tippst, wird aufgezeichnet',
    stateWaiting: 'wartet auf deine Antwort',
    stateWaitingHint: 'Nichts wird aufgezeichnet, bis du auf den Hinweis antwortest',
    stateUnread: 'noch nicht gelesen',
    stateUnreadHint: 'Der Status der Aufzeichnung wurde nicht gelesen',
    stateUnreadError: 'Der Status der Aufzeichnung wurde nicht gelesen ({error})',
    switchOff: 'Tippspur: zeichnet auf. Ausschalten',
    switchOn: 'Tippspur: aus. Einschalten',
    switchNotice: 'Den Hinweis lesen und beantworten',
    switchRead: 'Den Status der Aufzeichnung neu lesen',
    onSince: 'die Aufzeichnung ist an (eingeschaltet {when})',
    offSince: 'die Aufzeichnung ist aus (ausgeschaltet {when})',
    kept: '{count} Block auf diesem Gerät aufbewahrt | {count} Blöcke auf diesem Gerät aufbewahrt',
    keptHint: 'abgeschlossene Blöcke, in diesem Browser für einen Bericht aufbewahrt; an den Server wird nichts gesendet',
    queued: '{count} Block wartet aufs Senden | {count} Blöcke warten aufs Senden',
    queuedHint: 'abgeschlossene Tippblöcke auf diesem Gerät, die der Server noch nicht angenommen hat',
    refused: '{count} Block abgelehnt | {count} Blöcke abgelehnt',
    refusedHint: 'Tippblöcke, die der Server in dieser Sitzung endgültig abgelehnt hat: jeder ein Bug der Aufzeichnung oder ein abgelehntes Feld',
    errorHint: 'die letzte Abfrage zum Status der Aufzeichnung ist fehlgeschlagen',
    private: 'nur du kannst es lesen',
    privateHint: 'Eine Tippspur ist privat, bis du sie selbst veröffentlichst',
    unread: 'deine Tipppfade konnten nicht gelesen werden',
    empty: 'noch nichts getippt',
    unbound: 'ohne Zuordnung',
    unboundHint: 'Getipptes, aus dem kein Knoten wurde: Suchfelder, Chatzeilen, nie gespeicherte Entwürfe',
    refresh: 'Neu lesen',
    refreshLabel: 'Die Tipppfade neu lesen',
    grouped: 'aus deinen Blöcken gruppiert',
    groupedNewest: 'aus deinen neuesten {seen} von {total} Blöcken gruppiert',
    groupedHint: 'Die gruppierte Liste wird noch nicht geliefert: Diese hier entsteht aus deinen eigenen Blöcken, ohne Titel, Versionen oder Status',
    reading: 'liest…',
    items: '{count} Eintrag | {count} Einträge',
    unboundCount: '{count} ohne Zuordnung'
  },
  // ── a written item in that panel ──
  item: {
    show: 'Versionen und Blöcke zeigen',
    hide: 'Versionen und Blöcke ausblenden',
    open: 'Die Tippspur von {name} in der Seitenansicht öffnen',
    openVersion: 'Die Tippspur bei Version {number} in der Seitenansicht öffnen',
    none: 'keine Tippspur zu diesem Text',
    missing: 'die Unterpfade lassen sich hier noch nicht lesen',
    locked: 'dieser Text ist für dich gesperrt',
    unread: 'die Unterpfade konnten nicht gelesen werden',
    noneToShow: 'zu diesem Text gibt es keine Tippspur'
  },
  // ── typing that ended in no element ──
  unbound: {
    show: 'Blöcke zeigen',
    hide: 'Blöcke ausblenden',
    surface: 'getippt im Bereich {surface}',
    field: 'Feld {field}',
    unread: 'die Blöcke konnten nicht gelesen werden',
    none: 'keine unter den neuesten {count}',
    older: '{count} ältere',
    olderHint: '{count} ältere Blöcke dieses Feldes sind hier nicht aufgeführt'
  },
  // ── a guest's report, from the blocks kept on the device ──
  device: {
    note: 'Nur auf diesem Gerät aufbewahrt. Fordere einen Bericht an, und der Server gibt diese Blöcke einmal wieder: Er speichert nichts.',
    empty: 'Noch nichts getippt. Schreib einen Beitrag oder Kommentar und komm dann wieder.',
    someField: 'ein Feld',
    report: 'Bericht',
    reportHint: 'Diese Blöcke wiedergeben und den Befund lesen',
    reportAgain: 'Neuer Bericht',
    firstOnly: 'Die ersten {count} Blöcke werden wiedergegeben',
    blocksOf: '{count} Block von {total} | {count} Blöcke von {total}',
    typed: '{count} getippt',
    pasted: '{count} eingefügt',
    deleted: '{count} gelöscht',
    fieldGone: 'das Feld ist nicht mehr auf der Seite, es gibt also keinen Text zum Vergleichen',
    silent: 'Der Server hat nicht geantwortet. Versuche es erneut.',
    failed: 'Der Bericht konnte nicht erstellt werden.',
    errors: {
      40340: 'Dieses Feld wird nie aufgezeichnet, es hat also keinen Bericht.',
      40341: 'Diese Blöcke wurden von einer anderen Identität getippt.',
      41310: 'Einer dieser Blöcke ist zu groß zum Wiedergeben.',
      50710: 'Du hast die Tippberichte für heute aufgebraucht. Morgen gibt es wieder welche.'
    }
  }
}
