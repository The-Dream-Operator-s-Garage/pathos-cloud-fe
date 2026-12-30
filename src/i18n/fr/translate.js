// The translate key on an element's card, its panel, and the line that says
// a text is a translation. {language} is a language's name in the reader's
// own language; {agent} is Haiku or Sonnet and is never translated.
export default {
  key: {
    idle: 'Traduire',
    ready: 'Traduire : déjà fait, gratuit',
    working: 'Traduction en cours ({language})',
    shown: 'Traduction affichée ({language})',
    failed: 'Traduire : la dernière a échoué'
  },
  panel: {
    title: 'Traduire',
    label: 'Traduire ce texte',
    close: 'Fermer',
    language: 'Vers',
    agent: 'Par',
    loading: 'Vérification du texte…',
    price: '{amount} DOG',
    balance: 'Vous avez {amount} DOG',
    yourKey: 'Votre clé API',
    yourKeyEnd: 'se termine par {last4}',
    payKey: 'Utiliser plutôt ma clé API',
    payDog: 'Payer plutôt en DOG',
    free: 'Gratuit',
    freeHint: 'Déjà traduit',
    working: '{agent} traduit…',
    workingHint: 'Vous pouvez fermer ceci et continuer à lire.'
  },
  // One per agent: what each is good at, for a translation.
  note: {
    haiku: 'rapide',
    sonnet: 'plus soigné'
  },
  state: {
    ready: 'disponible',
    offline: 'hors ligne',
    limited: 'à sa limite',
    failing: 'a eu un problème'
  },
  act: {
    translate: 'Traduire',
    show: 'Voir la traduction',
    original: 'Voir l’original',
    again: 'Réessayer',
    stop: 'Ne plus attendre',
    dismiss: 'Ignorer',
    saveKey: 'Ajouter une clé API',
    signIn: 'Se connecter'
  },
  line: {
    from: 'Traduit par {agent} (langue d’origine : {language})',
    by: 'Traduit par {agent}',
    original: 'Texte original',
    originalIn: 'Texte original ({language})',
    same: 'Ce texte est déjà dans cette langue ({language})'
  },
  // Read out by a screen reader when it happens.
  say: {
    working: 'Traduction en cours ({language}).',
    done: 'Traduction affichée ({language}).',
    original: 'Texte original affiché.'
  },
  problem: {
    // Added after the reason when the run would have been paid in DOG.
    noCharge: 'Aucun DOG n’a été débité.',
    offline: '{agent} est hors ligne pour le moment. Essayez l’autre agent, ou revenez plus tard.',
    offlineAll: 'Les deux agents sont hors ligne pour le moment. Revenez plus tard.',
    limited: '{agent} a atteint sa limite d’utilisation.',
    timeout: '{agent} n’a pas répondu à temps.',
    unusable: 'La traduction de {agent} n’a pas pu être utilisée.',
    funds: 'Pas assez de DOG pour payer cette traduction.',
    fundsHave: 'Pas assez de DOG : vous en avez {balance}.',
    keyRefused: 'Anthropic a refusé votre clé API.',
    keyLimit: 'Votre clé API a atteint sa limite chez Anthropic.',
    keyCeiling: 'Votre limite mensuelle de traductions est atteinte.',
    empty: 'Il n’y a pas de texte à traduire ici.',
    tooLong: 'Trop long : {chars} caractères. Le maximum est de {max}.',
    tooMany: 'Trop de champs de texte à traduire en une fois.',
    noWay: 'Il vous faut votre propre clé API Anthropic pour traduire.',
    // Where this server takes no keys: nothing to be done about it here.
    closed: 'Vous ne pouvez pas encore traduire avec ce compte.',
    signIn: 'Connectez-vous pour traduire.',
    often: 'Trop de traductions en une minute. Attendez un peu.',
    gone: 'Ce texte n’est plus lisible.',
    changed: 'Le texte a été modifié pendant la traduction. Traduisez-le à nouveau.',
    network: 'Pas de connexion. Réessayez.',
    failed: 'La traduction a échoué.'
  }
}
