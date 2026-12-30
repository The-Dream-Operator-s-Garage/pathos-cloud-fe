// The translate key on an element's card, its panel, and the line that says
// a text is a translation. {language} is a language's name in the reader's
// own language; {agent} is Haiku or Sonnet and is never translated.
export default {
  key: {
    idle: 'Übersetzen',
    ready: 'Übersetzen: schon fertig, kostenlos',
    working: 'Wird übersetzt: {language}',
    shown: 'Übersetzt: {language}',
    failed: 'Übersetzen: der letzte Versuch schlug fehl'
  },
  panel: {
    title: 'Übersetzen',
    label: 'Diesen Text übersetzen',
    close: 'Schließen',
    language: 'In',
    agent: 'Von',
    loading: 'Der Text wird geprüft…',
    price: '{amount} DOG',
    balance: 'Du hast {amount} DOG',
    yourKey: 'Dein API-Schlüssel',
    yourKeyEnd: 'endet auf {last4}',
    payKey: 'Lieber mit meinem API-Schlüssel',
    payDog: 'Lieber mit DOG bezahlen',
    free: 'Kostenlos',
    freeHint: 'Schon übersetzt',
    working: '{agent} übersetzt…',
    workingHint: 'Du kannst das schließen und weiterlesen.'
  },
  // One per agent: what each is good at, for a translation.
  note: {
    haiku: 'schnell',
    sonnet: 'sorgfältiger'
  },
  state: {
    ready: 'bereit',
    offline: 'offline',
    limited: 'am Limit',
    failing: 'hatte ein Problem'
  },
  act: {
    translate: 'Übersetzen',
    show: 'Übersetzung zeigen',
    original: 'Original zeigen',
    again: 'Erneut versuchen',
    stop: 'Nicht mehr warten',
    dismiss: 'Ausblenden',
    saveKey: 'API-Schlüssel angeben',
    signIn: 'Anmelden'
  },
  line: {
    from: 'Von {agent} übersetzt, Original: {language}',
    by: 'Von {agent} übersetzt',
    original: 'Originaltext',
    originalIn: 'Originaltext: {language}',
    same: 'Dieser Text ist schon in dieser Sprache: {language}'
  },
  // Read out by a screen reader when it happens.
  say: {
    working: 'Wird übersetzt. Zielsprache: {language}.',
    done: 'Übersetzung wird angezeigt. Sprache: {language}.',
    original: 'Originaltext wird angezeigt.'
  },
  problem: {
    // Added after the reason when the run would have been paid in DOG.
    noCharge: 'Es wurden keine DOG berechnet.',
    offline: '{agent} ist gerade offline. Versuche es mit dem anderen Agenten oder komm später wieder.',
    offlineAll: 'Beide Agenten sind gerade offline. Komm später wieder.',
    limited: '{agent} hat das Nutzungslimit erreicht.',
    timeout: '{agent} hat nicht rechtzeitig geantwortet.',
    unusable: 'Die Übersetzung von {agent} war nicht brauchbar.',
    funds: 'Nicht genug DOG, um diese Übersetzung zu bezahlen.',
    fundsHave: 'Nicht genug DOG: Du hast {balance}.',
    keyRefused: 'Anthropic hat deinen API-Schlüssel abgelehnt.',
    keyLimit: 'Dein API-Schlüssel hat sein Limit bei Anthropic erreicht.',
    keyCeiling: 'Dein Monatslimit für Übersetzungen ist erreicht.',
    empty: 'Hier gibt es keinen Text zum Übersetzen.',
    tooLong: 'Zu lang: {chars} Zeichen. Höchstens {max} sind möglich.',
    tooMany: 'Zu viele Textfelder, um sie auf einmal zu übersetzen.',
    noWay: 'Zum Übersetzen brauchst du einen eigenen Anthropic-API-Schlüssel.',
    // Where this server takes no keys: nothing to be done about it here.
    closed: 'Mit diesem Konto kannst du noch nicht übersetzen.',
    signIn: 'Melde dich an, um zu übersetzen.',
    often: 'Zu viele Übersetzungen in einer Minute. Warte ein wenig.',
    gone: 'Dieser Text ist nicht mehr lesbar.',
    changed: 'Der Text wurde während der Übersetzung bearbeitet. Übersetze ihn noch einmal.',
    network: 'Keine Verbindung. Versuche es erneut.',
    failed: 'Die Übersetzung ist fehlgeschlagen.'
  }
}
