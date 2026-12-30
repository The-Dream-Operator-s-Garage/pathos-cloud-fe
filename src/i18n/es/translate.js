// The translate key on an element's card, its panel, and the line that says
// a text is a translation. {language} is a language's name in the reader's
// own language; {agent} is Haiku or Sonnet and is never translated.
export default {
  key: {
    idle: 'Traducir',
    ready: 'Traducir: ya está hecha, gratis',
    working: 'Traduciendo al {language}',
    shown: 'Traducido al {language}',
    failed: 'Traducir: la última falló'
  },
  panel: {
    title: 'Traducir',
    label: 'Traducir este texto',
    close: 'Cerrar',
    language: 'Al',
    agent: 'Con',
    loading: 'Revisando el texto…',
    price: '{amount} DOG',
    balance: 'Tienes {amount} DOG',
    yourKey: 'Tu llave de API',
    yourKeyEnd: 'termina en {last4}',
    payKey: 'Usar mi llave de API',
    payDog: 'Pagar con DOG',
    free: 'Gratis',
    freeHint: 'Ya está traducido',
    working: '{agent} está traduciendo…',
    workingHint: 'Puedes cerrar esto y seguir leyendo.'
  },
  // One per agent: what each is good at, for a translation.
  note: {
    haiku: 'rápido',
    sonnet: 'más cuidadoso'
  },
  state: {
    ready: 'listo',
    offline: 'desconectado',
    limited: 'en su límite',
    failing: 'tuvo un problema'
  },
  act: {
    translate: 'Traducir',
    show: 'Ver traducción',
    original: 'Ver original',
    again: 'Reintentar',
    stop: 'Dejar de esperar',
    dismiss: 'Descartar',
    saveKey: 'Agregar una llave de API',
    signIn: 'Iniciar sesión'
  },
  line: {
    from: 'Traducido del {language} por {agent}',
    by: 'Traducido por {agent}',
    original: 'Texto original',
    originalIn: 'Texto original en {language}',
    same: 'Este texto ya está en {language}'
  },
  // Read out by a screen reader when it happens.
  say: {
    working: 'Traduciendo al {language}.',
    done: 'Se muestra la traducción al {language}.',
    original: 'Se muestra el texto original.'
  },
  problem: {
    // Added after the reason when the run would have been paid in DOG.
    noCharge: 'No se cobraron DOG.',
    offline: '{agent} está desconectado en este momento. Prueba con el otro agente o vuelve más tarde.',
    offlineAll: 'Los dos agentes están desconectados en este momento. Vuelve más tarde.',
    limited: '{agent} llegó a su límite de uso.',
    timeout: '{agent} no respondió a tiempo.',
    unusable: 'No se pudo usar la traducción de {agent}.',
    funds: 'No te alcanzan los DOG para pagar esta traducción.',
    fundsHave: 'No te alcanzan los DOG: tienes {balance}.',
    keyRefused: 'Anthropic rechazó tu llave de API.',
    keyLimit: 'Tu llave de API llegó a su límite en Anthropic.',
    keyCeiling: 'Llegaste a tu límite mensual de traducciones.',
    empty: 'Aquí no hay texto que traducir.',
    tooLong: 'Demasiado largo: {chars} caracteres. El máximo es {max}.',
    tooMany: 'Demasiados campos de texto para traducir a la vez.',
    noWay: 'Necesitas tu propia llave de API de Anthropic para traducir.',
    // Where this server takes no keys: nothing to be done about it here.
    closed: 'Todavía no puedes traducir con esta cuenta.',
    signIn: 'Inicia sesión para traducir.',
    often: 'Demasiadas traducciones en un minuto. Espera un poco.',
    gone: 'Este texto ya no se puede leer.',
    changed: 'El texto se editó mientras se traducía. Tradúcelo de nuevo.',
    network: 'Sin conexión. Inténtalo de nuevo.',
    failed: 'No se pudo traducir.'
  }
}
