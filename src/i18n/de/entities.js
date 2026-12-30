export default {
  numbered: 'Entität #{id}',
  alterEgos: {
    title: 'Alter Egos',
    actingAs: 'aktiv als',
    returnToRoot: 'Zurück zur Wurzelidentität',
    subOf: 'Unterentitäten von {name}',
    empty: 'noch keine Alter Egos',
    new: 'Neues Alter Ego…',
    newOf: 'Neues Alter Ego von {name}',
    thisEntity: 'diese Entität',
    name: 'Name',
    bio: 'Bio (optional)',
    inherit: 'von deiner Wurzelidentität übernehmen',
    inheritPhoto: 'Profilfoto (das Gesicht der Wurzel)',
    inheritBio: 'Bio (nur, wenn oben keine steht)',
    disclosure: 'Offenlegung der Herkunft',
    disclosePublic: 'öffentlich: Alle können diese Identität zu dir zurückverfolgen',
    disclosePrivate: 'privat: Für andere verblasst der Faden, bevor er dich erreicht',
    disclosureHint: 'Die Wahl steht im ORIGIN-Eintrag des Profils: eine gewöhnliche Privatsphäre-Einstellung, die du später im Herkunfts-Sternbild umschalten kannst.',
    mint: 'Identität erstellen',
    createdPublic: 'Alter Ego „{name}“ erstellt, Herkunft öffentlich',
    createdPrivate: 'Alter Ego „{name}“ erstellt, Herkunft privat',
    createFailed: 'Erstellen fehlgeschlagen',
    switchFailed: 'Wechsel fehlgeschlagen',
    logInAs: 'Als {name} anmelden'
  },
  mask: {
    nowActing: 'Du handelst jetzt als {name}',
    acting: 'aktiv',
    switchFailed: 'Wechsel fehlgeschlagen',
    putOn: 'Maske aufsetzen'
  },
  card: {
    noBio: '(keine Bio)',
    joined: 'beigetreten',
    organization: 'Organisation',
    members: '{count} Mitglied | {count} Mitglieder',
    origin: 'Herkunft',
    originPioneer: 'der Pionier: die erste Entität dieser Installation',
    joinedWhen: 'beigetreten {when}'
  },
  pioneerName: 'Pionier',
  pioneerMark: 'Pionier',
  anchors: {
    title: 'Anker',
    mintedAt: 'erstellt am',
    noMoment: 'kein Moment verankert',
    profileSkeleton: 'Profilskelett',
    wallet: 'Wallet',
    receipt: 'Quittung',
    invite: {
      title: 'Einladungsgeheimnis',
      hint: 'Teile dieses Geheimnis mit einer Person, die du einladen möchtest. Jedes gilt nur einmal, und mit jeder Einladung verdoppelt sich die Wartezeit bis zur nächsten.',
      number: 'Einladung #{number}',
      unlocked: 'freigeschaltet',
      unlocksIn: 'frei in {wait}',
      inherited: '({count} geerbt von der Person, die dich eingeladen hat) | ({count} geerbt von der Person, die dich eingeladen hat)',
      generate: 'Geheimnis erstellen',
      fresh: 'Geheimnis · unbenutzt',
      freshHint: 'gerade erstellt: klicken zum Ansehen',
      notYet: 'Noch nicht: Einladung #{number} wird in {wait} frei',
      failed: 'Erstellen fehlgeschlagen'
    },
    recovery: {
      title: 'Passwort-Wiederherstellung',
      hint: 'Du hast diese Person eingeladen. Falls sie nicht mehr hineinkommt, erstelle ein Wiederherstellungsgeheimnis und gib es ihr: Es setzt nur ihr Passwort zurück, ein einziges Mal, und gilt nur für sie.',
      mint: 'Wiederherstellungsgeheimnis erstellen',
      failed: 'Erstellen fehlgeschlagen'
    },
    sessions: {
      title: 'Sitzungen',
      empty: 'keine Sitzungen aufgeführt: Tokens aus der Zeit vor der Sitzungserfassung erscheinen erst nach der nächsten Anmeldung',
      unknownDevice: 'unbekanntes Gerät',
      google: 'mit Google angemeldet',
      current: 'dieses Gerät',
      revoke: 'Diese Sitzung widerrufen',
      lastSeen: 'zuletzt gesehen'
    },
    secrets: {
      title: 'deine Geheimnisse',
      empty: 'noch keine Geheimnisse erstellt',
      numbered: 'Geheimnis #{id}',
      reset: 'Zurücksetzung · {status}',
      keyStatus: 'Schlüssel · {status}',
      status: {
        used: 'benutzt',
        unused: 'unbenutzt',
        active: 'aktiv',
        revoked: 'widerrufen'
      },
      key: 'Schlüssel',
      recovered: 'wiederhergestellt',
      recovers: 'stellt wieder her',
      usedBy: 'benutzt von'
    }
  },
  wait: {
    seconds: '{count} s',
    minutes: '{count} min',
    hours: '{count} h',
    days: '{count} T.',
    years: '{count} J.'
  },
  contributions: {
    instances: 'Instanzen',
    plumbing: 'Technisches',
    noInstances: 'Noch keine Skelett-Instanzen.',
    ofSchema: 'von {schema}',
    posts: 'Beiträge',
    noPosts: 'Noch keine Beiträge.',
    postNumbered: 'Beitrag #{id}',
    content: 'Inhalte',
    noContent: 'Noch nichts hochgeladen.'
  },
  loadMore: 'mehr laden',
  members: {
    open: '{name} öffnen',
    sounds: '{count} öffentlicher Sound | {count} öffentliche Sounds',
    founder: 'Gründung',
    member: 'Mitglied',
    formerMember: 'früheres Mitglied',
    since: 'seit {year}',
    until: 'bis {year}',
    title: 'Mitglieder',
    memberOf: 'Mitglied von'
  },
  orgPanel: {
    title: 'Organisation',
    open: 'Seite der Organisation öffnen',
    locked: 'Das Innenleben von {org} gehört den Mitgliedern.',
    lockedHint: 'Mitglied wird man per Einladung: Ein Mitglied kann dir im Chat eine schicken oder ein Beitrittsgeheimnis mit dir teilen.',
    tree: 'Entscheidungsbaum',
    noSeats: 'Noch keine Sitze.',
    subOrgs: 'Unterorganisationen',
    noSubOrgs: 'Noch keine Unterorganisationen.',
    members: '{count} Mitglied | {count} Mitglieder'
  },
  myOrgs: {
    title: 'Meine Organisationen',
    admin: 'Admin',
    subOrgOf: 'Unterorganisation von {org}'
  },
  polls: {
    title: 'Meine Abstimmungen',
    empty: 'Noch keine Zugriffsabstimmungen: Sie erscheinen hier, wenn jemand deine Inhalte sehen möchte oder du die von anderen.',
    youDecide: 'du entscheidest',
    yourRequest: 'deine Anfrage'
  },
  reference: {
    title: 'Verweis'
  },
  references: {
    title: 'Erwähnt in',
    related: 'Verwandt',
    open: '{role}: öffnen',
    published: 'Veröffentlicht',
    made: 'Erstellt',
    madeWithOthers: 'Mit anderen erstellt',
    appearsIn: 'Kommt vor in',
    subjectOf: 'Ist Thema von',
    mentionedIn: 'Genannt in'
  },
  relation: {
    PUBLISHER: 'veröffentlicht',
    AUTHOR: 'verfasst',
    COAUTHOR: 'mitverfasst',
    FEATURED: 'mit dabei',
    SUBJECT: 'Thema',
    MENTIONED: 'erwähnt'
  },
  origin: {
    title: 'Herkunfts-Sternbild',
    fog: 'hier verblasst der Faden',
    fogHint: 'diese Identität hält ihre Herkunft privat',
    thisEntity: 'diese Entität',
    youAreHere: 'du bist hier',
    hidden: 'Herkunft für andere verborgen',
    visible: 'Herkunft für alle sichtbar',
    empty: 'nichts zu entwirren',
    unravelsTo: 'führt zu',
    invitedBy: 'eingeladen von',
    hops: '{count} Schritt entfernt | {count} Schritte entfernt',
    you: 'du',
    thisIsYou: 'Das bist du',
    chain: 'Einladungskette: {names}',
    disclosed: 'Herkunft offengelegt: Der Faden ist für alle sichtbar',
    concealed: 'Herkunft verborgen: Für andere verblasst der Faden',
    changeFailed: 'die Offenlegung konnte nicht geändert werden'
  },
  related: {
    title: 'Verbundene Entitäten: von wem oder über wen das ist'
  }
}
