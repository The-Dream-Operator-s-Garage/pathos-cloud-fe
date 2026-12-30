// The translate key on an element's card, its panel, and the line that says
// a text is a translation. {language} is a language's name in the reader's
// own language; {agent} is Haiku or Sonnet and is never translated.
export default {
  key: {
    idle: 'Translate',
    ready: 'Translate: already done, free',
    working: 'Translating into {language}',
    shown: 'Translated into {language}',
    failed: 'Translate: the last one failed'
  },
  panel: {
    title: 'Translate',
    label: 'Translate this text',
    close: 'Close',
    language: 'Into',
    agent: 'By',
    loading: 'Checking the text…',
    price: '{amount} DOG',
    balance: 'You have {amount} DOG',
    yourKey: 'Your API key',
    yourKeyEnd: 'ends in {last4}',
    payKey: 'Use my API key instead',
    payDog: 'Pay with DOG instead',
    free: 'Free',
    freeHint: 'Already translated',
    working: '{agent} is translating…',
    workingHint: 'You can close this and keep reading.'
  },
  // One per agent: what each is good at, for a translation.
  note: {
    haiku: 'fast',
    sonnet: 'more careful'
  },
  state: {
    ready: 'ready',
    offline: 'offline',
    limited: 'at its limit',
    failing: 'had a problem'
  },
  act: {
    translate: 'Translate',
    show: 'Show translation',
    original: 'Show original',
    again: 'Try again',
    stop: 'Stop waiting',
    dismiss: 'Dismiss',
    saveKey: 'Add an API key',
    signIn: 'Sign in'
  },
  line: {
    from: 'Translated from {language} by {agent}',
    by: 'Translated by {agent}',
    original: 'Original text',
    originalIn: 'Original text in {language}',
    same: 'This text is already in {language}'
  },
  // Read out by a screen reader when it happens.
  say: {
    working: 'Translating into {language}.',
    done: 'Translation into {language} shown.',
    original: 'Original text shown.'
  },
  problem: {
    // Added after the reason when the run would have been paid in DOG.
    noCharge: 'No DOG was charged.',
    offline: '{agent} is offline right now. Try the other agent, or come back later.',
    offlineAll: 'Both agents are offline right now. Come back later.',
    limited: '{agent} has reached its usage limit.',
    timeout: '{agent} did not answer in time.',
    unusable: "{agent}'s translation could not be used.",
    funds: 'Not enough DOG to pay for this translation.',
    fundsHave: 'Not enough DOG: you have {balance}.',
    keyRefused: 'Anthropic refused your API key.',
    keyLimit: 'Your API key has reached its limit at Anthropic.',
    keyCeiling: 'Your monthly limit for translations is reached.',
    empty: 'There is no text to translate here.',
    tooLong: 'Too long: {chars} characters. The most is {max}.',
    tooMany: 'Too many text fields to translate at once.',
    noWay: 'You need your own Anthropic API key to translate.',
    // Where this server takes no keys: nothing to be done about it here.
    closed: 'You cannot translate with this account yet.',
    signIn: 'Sign in to translate.',
    often: 'Too many translations in a minute. Wait a little.',
    gone: 'This text cannot be read any more.',
    changed: 'The text was edited while it was being translated. Translate it again.',
    network: 'No connection. Try again.',
    failed: 'The translation failed.'
  }
}
