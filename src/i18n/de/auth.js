export default {
  form: {
    head: 'Identität',
    minLength: 'Mind. 8 Zeichen'
  },
  enter: {
    title: 'anmelden',
    username: 'Benutzername',
    password: 'Passwort',
    submit: 'Zur Pathchain',
    lost: 'Passwort verloren? Wer dich eingeladen hat, kann dir ein Wiederherstellungsgeheimnis erstellen',
    failed: 'Anmeldung fehlgeschlagen',
    carry: 'Dein Besuch kommt mit: Was du als {name} erstellt hast, wird ein Alter Ego des Kontos, mit dem du dich anmeldest.'
  },
  recover: {
    title: 'wiederherstellen',
    vouch: 'Wer dich eingeladen hat, bürgt für dich',
    secret: 'Wiederherstellungsgeheimnis',
    newPassword: 'Neues Passwort',
    submit: 'Zurücksetzen & anmelden',
    back: 'zurück zur Anmeldung',
    failed: 'Wiederherstellung fehlgeschlagen'
  },
  join: {
    title: 'beitreten',
    gotSecret: 'Ich habe ein Geheimnis',
    secret: 'Einladungsgeheimnis',
    username: 'Benutzernamen wählen',
    password: 'Passwort wählen',
    submit: 'Der Pathchain beitreten',
    failed: 'Registrierung fehlgeschlagen',
    carry: 'Dein Besuch kommt mit: Was du als {name} erstellt hast, gehört dir, als Alter Ego deines neuen Kontos.'
  },
  google: {
    continue: 'Weiter mit Google',
    keep: 'Mit Google behalten',
    failed: 'Anmeldung mit Google fehlgeschlagen',
    failedCode: 'Anmeldung mit Google fehlgeschlagen (Code {code})',
    errors: {
      40107: 'Mit diesem Google-Konto ist keine pathos-Identität verknüpft. Melde dich mit deinem Passwort an und verknüpfe es im Identitätsfenster, oder nutze als Gast „Mit Google behalten“.',
      40108: 'Diese Google-Anmeldung ist abgelaufen oder wurde schon benutzt. Versuche es erneut.',
      40109: 'Google hat die Anmeldung nicht abgeschlossen. Versuche es erneut.',
      40931: 'Dieses Google-Konto hat bereits eine pathos-Identität. Mach mit Google weiter, um dich damit anzumelden.',
      50320: 'Die Anmeldung mit Google ist auf diesem Server nicht eingerichtet.'
    }
  },
  errors: {
    40100: 'Ungültiges Geheimnis',
    40101: 'Dieses Geheimnis wurde schon benutzt',
    40103: 'Benutzername oder Passwort falsch',
    40105: 'Dieses Wiederherstellungsgeheimnis passt nicht zu diesem Benutzernamen',
    40106: 'Dieser Benutzername ist schon vergeben'
  },
  wall: {
    title: 'Dein kostenloser Test hat sein Limit erreicht.',
    titleOf: 'Dein kostenloser Test hat sein Limit erreicht: {counter}.',
    invite: 'Ich habe ein Einladungsgeheimnis',
    noteVisitor: 'Mit Google wird das, was du erstellst, mit deiner Erlaubnis in deinem eigenen Google Drive gespeichert.',
    noteKept: 'Dein Besuch wird mit Google behalten. Vorerst ist es eine Kopie, die Grenzen des Tests bleiben also. Ein Einladungsgeheimnis öffnet ein volles Konto, und dein Besuch kommt mit.',
    noteGuest: 'Wenn du den Besuch mit Google behältst, landet mit deiner Erlaubnis eine Kopie dessen, was du erstellst, in deinem eigenen Google Drive. Die Grenzen des Tests bleiben vorerst. Ein Einladungsgeheimnis öffnet ein volles Konto, und dein Besuch kommt mit.'
  },
  counter: {
    posts: 'Beiträge',
    nodes: 'Knoten',
    labels: 'Labels',
    uploads: 'Uploads',
    operations: 'Operationen',
    storage: 'Speicher',
    elements: 'Elemente',
    comments: 'Kommentare',
    files: 'Dateien',
    fileSize: 'Dateigröße',
    uploadSpace: 'Platz für Uploads',
    typingReports: 'heutige Tippberichte',
    questions: 'Fragen an Talavero',
    transcriptions: 'Transkriptionen',
    recordingLength: 'Aufnahmedauer'
  },
  notice: {
    full: {
      title: 'Der kostenlose Test ist gerade voll.',
      note: 'Gastplätze werden später wieder frei. Du kannst dich weiterhin anmelden oder mit einem Einladungsgeheimnis beitreten.'
    },
    address: {
      title: 'Diese Verbindung hat ihre Testbesuche für heute aufgebraucht.',
      note: 'Innerhalb eines Tages wird wieder einer frei. Du kannst dich weiterhin anmelden oder mit einem Einladungsgeheimnis beitreten.'
    },
    google: {
      title: 'Dein Besuch wird mit Google behalten.',
      note: 'Deine Sitzung hier ist beendet. Mach mit Google weiter, um zu dem zurückzukehren, was du erstellt hast.'
    },
    bound: {
      title: 'Dieses Google-Konto hat bereits eine pathos-Identität.',
      note: 'Mach mit Google weiter, um dich damit anzumelden. Ein eingeladenes Konto nimmt diesen Besuch als Alter Ego mit. Ein mit Google behaltener Besuch tut das nicht: Lade zuerst deine Tasche herunter, falls du diesen mitnehmen willst.'
    },
    join: {
      title: 'Tritt bei, um das zu nutzen.',
      note: 'Als Gast kannst du lesen, posten und hochladen. Dieses Werkzeug braucht ein Konto: Melde dich an oder tritt mit einem Einladungsgeheimnis bei.'
    }
  },
  page: {
    // The slogan stays in English in every language.
    sloganRest: 'Set your mind at rest.',
    sloganBlaze: 'Set your heart ablaze.',
    legal: 'Rechtliches',
    privacy: 'Datenschutz',
    terms: 'Bedingungen',
    assistance: 'Hilfe'
  }
}
