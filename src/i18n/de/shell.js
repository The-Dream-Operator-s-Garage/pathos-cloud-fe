export default {
  hub: {
    grip: 'Entlang der Leiste ziehen',
    open: 'Aufnahme: Kamera · Audio · Notiz · Upload',
    camera: 'Kamera: ein Foto oder Video aufnehmen',
    recorder: 'Audio: eine Sprachnotiz aufnehmen',
    notepad: 'Notiz: eine private Notiz schreiben',
    upload: 'Dateien, Links oder Notizen hochladen'
  },
  menu: {
    show: 'Menü einblenden',
    feed: 'Feed',
    explore: 'ENTDECKEN',
    paths: 'Pfade',
    nodes: 'Knoten',
    labels: 'Labels',
    skeletons: 'Skelette',
    files: 'Dateien',
    hide: 'Menü ausblenden'
  },
  // The footer's gear and its panel.
  settings: {
    title: 'Einstellungen'
  },
  footer: {
    bugsTitle: 'Einen Bug melden, oder die Korrektur als Idee für die Prompt-Ebene schreiben (öffentlich, geht per Mail an allegue{\'@\'}pathos.cloud)',
    bugsShort: 'Einen Bug melden',
    post: 'POSTEN',
    postTitle: 'Beitrag erstellen',
    schemas: 'SCHEMAS',
    schemasTitle: 'Schemas bauen: Vorlagen definieren und forken; Instanzen werden in ihrer eigenen Ansicht ausgefüllt',
    labels: 'LABELS',
    labelsTitle: 'Label-Editor: Label-Bäume erweitern, forken und umordnen',
    dashboardTitle: 'Dashboard: das Panel, das aus dieser Leiste aufsteigt'
  },
  pins: {
    unpinThis: 'Diesen Pin lösen',
    pinThis: 'Das hier anpinnen',
    nothingToPin: 'Öffne einen Knoten, einen Beitrag, ein Label oder ein Skelett, um es anzupinnen',
    stretch: 'Ziehen, um die Pin-Blase zu verlängern',
    close: 'Schließen: Die Pins parken in ihrem Streifen',
    park: 'Im Streifen parken',
    title: 'Angepinnt',
    openSkeleton: 'Die Pin-Liste als Skelett öffnen: jedes Pin-Paar, im Schwebefenster',
    empty: 'Noch keine Pins',
    emptyHint: 'Öffne einen Knoten, einen Beitrag, ein Label oder ein Skelett und tippe auf die Nadel, um es hier anzupinnen.',
    copied: 'Kopiert!',
    copyRef: '[[pathos:…]]-Verweis für den Editor kopieren',
    unpin: 'Lösen',
    count: '{count} Pin | {count} Pins',
    history: 'Verlauf der Pin-Liste',
    head: 'Angepinnt: klicken zum Öffnen, ziehen zum Verschieben',
    pinnedWhen: 'angepinnt {when}'
  },
  restore: {
    maker: 'Beitragseditor wiederherstellen',
    schemaBuilder: 'Schema-Editor wiederherstellen',
    labelMaker: 'Label-Editor wiederherstellen',
    bugs: 'Bug-Fenster wiederherstellen',
    uploader: 'Uploader wiederherstellen',
    capture: 'Aufnahmefenster wiederherstellen',
    chat: 'Chatfenster wiederherstellen',
    dashboard: 'Dashboard-Panel wiederherstellen',
    identity: 'Identitätsfenster wiederherstellen'
  },
  tab: {
    chats: 'Chats',
    dashboard: 'Dashboard',
    identity: 'Identität',
    labels: 'Labels'
  },
  panel: {
    restoreHeight: 'Höhe wiederherstellen',
    fullHeight: 'Volle Höhe',
    by: 'von {name}'
  },
  stack: {
    title: 'Navigationsstapel',
    openSkeleton: 'Den Stapel als Skelett öffnen: jeder Halt mit seinem Unterstapel, im Schwebefenster',
    empty: 'Noch keine Besuche.',
    close: 'Stapel schließen',
    resize: 'Ziehen, um die Größe zu ändern; Doppelklick für volle Höhe',
    count: '{count} Halt | {count} Halte',
    height: 'Höhe des Stapel-Panels',
    history: 'Verlauf des Navigationsstapels',
    here: 'du bist hier'
  },
  visit: {
    came: 'Dein Besuch ist mitgekommen. {name} ist jetzt dein Alter Ego, mit allem, was dort entstanden ist: Wechsle im Identitätsfenster dorthin.',
    yourGuest: 'Dein Gast',
    refused: 'Dein Besuch konnte nicht mitgenommen werden.',
    kept: 'Dein Besuch wird mit Google behalten ({account}). Eine Kopie dessen, was du erstellst, kommt in den Ordner pathos.cloud in deinem Drive. Die Grenzen des Tests bleiben vorerst.',
    noPermission: 'Google hat die Drive-Berechtigung nicht erteilt. Versuche es erneut und lass das Häkchen gesetzt.',
    expired: 'Dieser Versuch ist abgelaufen oder wurde schon benutzt. Versuche es erneut.',
    noFolder: 'Google Drive hat das Erstellen des Ordners verweigert.',
    otherDrive: 'Deine Sachen liegen im Drive eines anderen Google-Kontos. Behalte den Besuch wieder mit jenem Konto.',
    keepFailed: 'Der Besuch konnte nicht mit Google behalten werden (Code {code}).'
  },
  google: {
    yourAccount: 'dein Konto',
    failed: 'Die Verknüpfung mit Google konnte nicht abgeschlossen werden',
    signInToo: 'Du kannst dich jetzt auch mit Google anmelden.',
    signInElsewhere: '(Dieses Google-Konto dient bereits der Anmeldung bei einem anderen pathos-Konto: nur Speicher.)',
    linked: 'Google Drive verknüpft: {account} · Ordner {folder}.',
    noPermission: 'Google hat die Drive-Berechtigung nicht erteilt: Versuche es erneut und lass das Häkchen gesetzt',
    expired: 'Dieser Verknüpfungsversuch ist abgelaufen oder wurde schon benutzt: Versuche es erneut',
    policy: 'Die Speicherrichtlinie deiner Organisation legt den Speicherort für ihre Masken fest',
    noFolder: 'Google Drive hat das Erstellen des Ordners verweigert',
    otherDrive: 'Dein Baum liegt im Drive eines anderen Google-Kontos: Verknüpfe jenes Konto wieder oder hol den Baum zuerst zurück',
    linkFailed: 'Die Verknüpfung mit Google ist fehlgeschlagen (Code {code})'
  }
}
