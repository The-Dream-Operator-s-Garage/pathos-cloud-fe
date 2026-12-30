// The translate key on an element's card, its panel, and the line that says
// a text is a translation. {language} is a language's name in the reader's
// own language; {agent} is Haiku or Sonnet and is never translated.
export default {
  key: {
    idle: 'Traduci',
    ready: 'Traduci: già fatto, gratis',
    working: 'Traduzione in {language} in corso',
    shown: 'Tradotto in {language}',
    failed: 'Traduci: l’ultima volta non è riuscita'
  },
  panel: {
    title: 'Traduci',
    label: 'Traduci questo testo',
    close: 'Chiudi',
    language: 'In',
    agent: 'Con',
    loading: 'Verifica del testo…',
    price: '{amount} DOG',
    balance: 'Hai {amount} DOG',
    yourKey: 'La tua chiave API',
    yourKeyEnd: 'termina con {last4}',
    payKey: 'Usa invece la mia chiave API',
    payDog: 'Paga invece in DOG',
    free: 'Gratis',
    freeHint: 'Già tradotto',
    working: '{agent} sta traducendo…',
    workingHint: 'Puoi chiudere e continuare a leggere.'
  },
  // One per agent: what each is good at, for a translation.
  note: {
    haiku: 'veloce',
    sonnet: 'più accurato'
  },
  state: {
    ready: 'pronto',
    offline: 'offline',
    limited: 'al limite',
    failing: 'ha avuto un problema'
  },
  act: {
    translate: 'Traduci',
    show: 'Mostra traduzione',
    original: 'Mostra originale',
    again: 'Riprova',
    stop: 'Non aspettare più',
    dismiss: 'Ignora',
    saveKey: 'Aggiungi chiave API',
    signIn: 'Accedi'
  },
  line: {
    from: 'Tradotto da {agent}, originale in {language}',
    by: 'Tradotto da {agent}',
    original: 'Testo originale',
    originalIn: 'Testo originale in {language}',
    same: 'Questo testo è già in {language}'
  },
  // Read out by a screen reader when it happens.
  say: {
    working: 'Traduzione in {language} in corso.',
    done: 'Traduzione in {language} visualizzata.',
    original: 'Testo originale visualizzato.'
  },
  problem: {
    // Added after the reason when the run would have been paid in DOG.
    noCharge: 'Non è stato addebitato alcun DOG.',
    offline: '{agent} ora è offline. Prova con l’altro agente o torna più tardi.',
    offlineAll: 'Entrambi gli agenti ora sono offline. Torna più tardi.',
    limited: '{agent} ha raggiunto il suo limite di utilizzo.',
    timeout: '{agent} non ha risposto in tempo.',
    unusable: 'Non è stato possibile usare la traduzione di {agent}.',
    funds: 'Non hai abbastanza DOG per pagare questa traduzione.',
    fundsHave: 'Non hai abbastanza DOG: ne hai {balance}.',
    keyRefused: 'Anthropic ha rifiutato la tua chiave API.',
    keyLimit: 'La tua chiave API ha raggiunto il suo limite presso Anthropic.',
    keyCeiling: 'Hai raggiunto il tuo limite mensile per le traduzioni.',
    empty: 'Qui non c’è testo da tradurre.',
    tooLong: 'Troppo lungo: {chars} caratteri. Il massimo è {max}.',
    tooMany: 'Troppi campi di testo da tradurre in una volta.',
    noWay: 'Per tradurre ti serve una tua chiave API di Anthropic.',
    // Where this server takes no keys: nothing to be done about it here.
    closed: 'Con questo account non puoi ancora tradurre.',
    signIn: 'Accedi per tradurre.',
    often: 'Troppe traduzioni in un minuto. Aspetta un po’.',
    gone: 'Questo testo non si può più leggere.',
    changed: 'Il testo è stato modificato durante la traduzione. Traducilo di nuovo.',
    network: 'Nessuna connessione. Riprova.',
    failed: 'La traduzione non è riuscita.'
  }
}
