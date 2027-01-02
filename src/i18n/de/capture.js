export default {
  dock: {
    title: 'Erfassen',
    closeTip: 'Schließen (Notizen werden gespeichert, Tabs mit Inhalt warten hier)',
    closeTab: 'Diesen Tab schließen',
    menu: 'Neue Aufnahme',
    discardTitle: 'Diese Aufnahme verwerfen?',
    discardText: '„{name}“ wurde noch nicht gespeichert: Schließt du den Tab, ist es weg.',
    receipts: 'gespeichert',
    savedCount: '{count} in dieser Sitzung gespeichert',
    private: 'privat · deins'
  },
  camera: {
    photoAlt: 'Das gerade aufgenommene Foto',
    asking: 'Kamera wird angefragt…',
    rec: 'REC',
    photo: 'Foto',
    video: 'Video',
    switchCamera: 'Kamera wechseln',
    takePhoto: 'Foto aufnehmen',
    stop: 'Aufnahme stoppen',
    record: 'Video aufnehmen',
    retake: 'Neu aufnehmen',
    reviewHint: '„Behalten“ speichert es in deiner privaten Knotensammlung; „Neu aufnehmen“ wirft es weg.',
    silentHint: 'Kein Mikrofon: Clips werden ohne Ton aufgenommen.',
    noVideoHint: 'Dieser Browser kann kein Video aufnehmen; Fotos gehen trotzdem.',
    hint: 'Fotos werden als JPEG gespeichert, Clips so, wie der Browser sie aufnimmt.'
  },
  recorder: {
    asking: 'Mikrofon wird angefragt…',
    stop: 'Stopp',
    record: 'Aufnehmen',
    reviewHint: '{length} · {size}: „Behalten“ speichert es in deiner privaten Knotensammlung; „Verwerfen“ beginnt von vorn.',
    noAudioHint: 'Dieser Browser kann keinen Ton aufnehmen.',
    hint: 'Drücken, um eine Sprachnotiz aufzunehmen.'
  },
  take: {
    keep: 'Behalten',
    saving: 'Speichert…',
    recordingHint: 'Aufnahme läuft und stoppt von selbst bei {time}.',
    startFailed: 'Die Aufnahme konnte nicht starten: {reason}',
    uploadFailed: 'Upload fehlgeschlagen',
    overCap: '{size} liegt über dem Upload-Limit von {cap}'
  },
  media: {
    unsupported: 'Dieser Browser kann hier keine Aufnahmegeräte öffnen (dafür braucht es https oder localhost).',
    camera: {
      refused: 'Zugriff verweigert: Erlaube dem Browser, die Kamera zu benutzen, und versuche es erneut.',
      missing: 'Auf diesem Gerät wurde keine Kamera gefunden.',
      busy: 'Die Kamera wird gerade von einer anderen App benutzt.',
      failed: 'Die Kamera konnte nicht gestartet werden.'
    },
    microphone: {
      refused: 'Zugriff verweigert: Erlaube dem Browser, das Mikrofon zu benutzen, und versuche es erneut.',
      missing: 'Auf diesem Gerät wurde kein Mikrofon gefunden.',
      busy: 'Das Mikrofon wird gerade von einer anderen App benutzt.',
      failed: 'Das Mikrofon konnte nicht gestartet werden.'
    }
  },
  notepad: {
    titlePlaceholder: 'Titel',
    bodyPlaceholder: 'Schreiben…',
    view: 'Notizansicht',
    markdown: 'Markdown',
    previewEmpty: 'Noch nichts in der Vorschau…',
    toPost: 'Beitrag',
    toPostTip: 'Aus dieser Notiz einen Beitragsentwurf machen und im Beitragsfenster öffnen',
    saveNote: 'Sichern',
    saveVersion: 'Jetzt eine Version speichern',
    backToNotes: 'Zurück zu deinen Notizen',
    versionsTip: 'Versionen dieser Notiz',
    viewing: 'Du siehst Version {index} von {total}',
    restore: 'Als neue Version wiederherstellen',
    backToCurrent: 'Zurück zur aktuellen',
    versionsHead: 'Versionen · der Reihe nach',
    notesHead: 'Deine Notizen',
    current: 'aktuell',
    noVersions: 'Noch keine Versionen: Die erste entsteht, wenn du die Notiz verlässt oder speicherst.',
    noNotes: 'Noch keine Notizen: Fang oben an zu schreiben.',
    readOnly: 'nur lesen',
    unsaved: 'ungespeichert',
    blank: 'neue Notiz',
    saving: 'speichert',
    draftSaved: 'Entwurf gespeichert',
    edited: 'bearbeitet',
    saved: 'gespeichert',
    error: 'Fehler',
    autosaveTip: 'Speichert automatisch, wenn du innehältst; eine Version entsteht, wenn du die Notiz verlässt oder speicherst',
    saveFailed: 'Die Notiz konnte nicht gespeichert werden',
    draftFailed: 'Entwurf nicht gespeichert',
    versionFailed: 'Version nicht gespeichert'
  },
  file: {
    drop: 'Dateien hierher ziehen oder klicken zum Auswählen',
    unstage: 'Aus der Auswahl entfernen',
    done: 'Hochgeladen!',
    overCap: 'über dem Upload-Limit von {size}',
    upload: 'Hochladen',
    uploadCount: '{count} Datei hochladen | {count} Dateien hochladen'
  },
  link: {
    placeholder: 'Adresse einfügen oder eingeben',
    add: 'Link hinzufügen',
    known: 'Schon unter deinen Knoten:',
    as: 'Erkannt als {name}',
    plain: 'Ein Link zu {name}',
    done: 'Link hinzugefügt',
    notYet: 'Das sieht noch nicht nach einer Adresse aus',
    hint: 'Eine Seite, ein Video, ein Lied: gespeichert als dein Knoten'
  },
  transcript: {
    title: 'Transkript',
    yes: 'ja',
    yesTip: 'Diese Aufnahme transkribieren lassen',
    no: 'nein',
    noTip: 'Kein Transkript',
    away: 'wartet · die Transkription ist gerade offline',
    listening: 'hört zu…',
    failOff: 'hier gibt es keine Transkription',
    failRequest: 'Anfrage fehlgeschlagen',
    failTimeout: 'noch keine Antwort',
    failSilence: 'keine Sprache gehört',
    failLength: 'zu lang',
    failed: 'Transkription fehlgeschlagen',
    predicted: 'geschätzt {cost}: die deklarierte Kostenfunktion mit den Zahlen dieses Laufs',
    measured: 'gemessen {wall} Laufzeit · {cpu} CPU · {memory} MB Spitze',
    attestation: 'Attest: {name}'
  }
}
