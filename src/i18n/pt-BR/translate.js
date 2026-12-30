// The translate key on an element's card, its panel, and the line that says
// a text is a translation. {language} is a language's name in the reader's
// own language; {agent} is Haiku or Sonnet and is never translated.
export default {
  key: {
    idle: 'Traduzir',
    ready: 'Traduzir: já está pronta, grátis',
    working: 'Traduzindo para o {language}',
    shown: 'Traduzido para o {language}',
    failed: 'Traduzir: a última falhou'
  },
  panel: {
    title: 'Traduzir',
    label: 'Traduzir este texto',
    close: 'Fechar',
    language: 'Para',
    agent: 'Por',
    loading: 'Verificando o texto…',
    price: '{amount} DOG',
    balance: 'Você tem {amount} DOG',
    yourKey: 'Sua chave de API',
    yourKeyEnd: 'final {last4}',
    payKey: 'Usar minha chave de API',
    payDog: 'Pagar com DOG',
    free: 'Grátis',
    freeHint: 'Já traduzido',
    working: '{agent} está traduzindo…',
    workingHint: 'Você pode fechar isto e continuar lendo.'
  },
  // One per agent: what each is good at, for a translation.
  note: {
    haiku: 'mais rápido',
    sonnet: 'mais cuidadoso'
  },
  state: {
    ready: 'pronto',
    offline: 'offline',
    limited: 'no limite',
    failing: 'teve um problema'
  },
  act: {
    translate: 'Traduzir',
    show: 'Ver tradução',
    original: 'Ver original',
    again: 'Tentar de novo',
    stop: 'Parar de esperar',
    dismiss: 'Dispensar',
    saveKey: 'Adicionar chave de API',
    signIn: 'Entrar'
  },
  line: {
    from: 'Traduzido do {language} por {agent}',
    by: 'Traduzido por {agent}',
    original: 'Texto original',
    originalIn: 'Texto original em {language}',
    same: 'Este texto já está em {language}'
  },
  // Read out by a screen reader when it happens.
  say: {
    working: 'Traduzindo para o {language}.',
    done: 'Mostrando a tradução para o {language}.',
    original: 'Mostrando o texto original.'
  },
  problem: {
    // Added after the reason when the run would have been paid in DOG.
    noCharge: 'Nenhum DOG foi cobrado.',
    offline: '{agent} está offline agora. Tente o outro agente ou volte mais tarde.',
    offlineAll: 'Os dois agentes estão offline agora. Volte mais tarde.',
    limited: '{agent} chegou ao limite de uso.',
    timeout: '{agent} não respondeu a tempo.',
    unusable: 'Não foi possível usar a tradução de {agent}.',
    funds: 'DOG insuficiente para pagar esta tradução.',
    fundsHave: 'DOG insuficiente: você tem {balance}.',
    keyRefused: 'A Anthropic recusou sua chave de API.',
    keyLimit: 'Sua chave de API chegou ao limite na Anthropic.',
    keyCeiling: 'Você chegou ao seu limite mensal de traduções.',
    empty: 'Não há texto para traduzir aqui.',
    tooLong: 'Longo demais: {chars} caracteres. O máximo é {max}.',
    tooMany: 'Campos de texto demais para traduzir de uma vez.',
    noWay: 'Você precisa da sua própria chave de API da Anthropic para traduzir.',
    // Where this server takes no keys: nothing to be done about it here.
    closed: 'Você ainda não pode traduzir com esta conta.',
    signIn: 'Entre para traduzir.',
    often: 'Traduções demais em um minuto. Espere um pouco.',
    gone: 'Este texto não pode mais ser lido.',
    changed: 'O texto foi editado enquanto era traduzido. Traduza de novo.',
    network: 'Sem conexão. Tente de novo.',
    failed: 'A tradução falhou.'
  }
}
