export default {
  action: {
    close: 'Fechar',
    cancel: 'Cancelar',
    cancelEsc: 'Cancelar (Esc)',
    save: 'Salvar',
    saveEnter: 'Salvar (Enter)',
    sendEnter: 'Enviar (Enter)',
    create: 'Criar',
    discard: 'Descartar',
    remove: 'Remover',
    delete: 'Excluir',
    edit: 'Editar',
    rename: 'Renomear',
    copy: 'Copiar',
    copied: 'Copiado',
    refresh: 'Atualizar',
    revoke: 'Revogar',
    undo: 'Desfazer',
    done: 'Pronto',
    notNow: 'Agora não',
    tryAgain: 'Tentar de novo',
    showMore: 'Mostrar mais',
    preview: 'Prévia',
    back: 'Voltar',
    forward: 'Avançar',
    moveUp: 'Subir',
    moveDown: 'Descer',
    accept: 'Aceitar',
    decline: 'Recusar',
    publish: 'Publicar',
    unpublish: 'Despublicar',
    retry: 'tentar de novo'
  },
  word: {
    untitled: 'sem título',
    loading: 'carregando…',
    failed: 'falhou',
    required: 'Obrigatório'
  },
  // sizes, after a number
  unit: { B: 'B', kB: 'kB', KB: 'KB', MB: 'MB', GB: 'GB' },
  count: {
    more: 'mais {count}',
    plusMore: '+{count} | +{count}',
    of: '{used} de {limit}'
  },
  window: {
    minimize: 'Minimizar',
    maximize: 'Maximizar',
    restoreSize: 'Restaurar tamanho'
  },
  time: {
    justNow: 'agora mesmo',
    secondsAgo: 'há {count} s',
    minutesAgo: 'há {count} min',
    hoursAgo: 'há {count} h',
    daysAgo: 'há {count} d',
    future: '{date} (futuro?)'
  },
  error: {
    connection: 'Erro de conexão',
    unknown: 'Algo deu errado'
  },
  // Text of utils/, stores/, composables/ and services/: one group a file,
  // named after it.
  labelBundles: {
    platform: '{root} — as etiquetas da própria plataforma (verificadas)',
    addedBy: 'etiquetas adicionadas por {name}',
    by: '{root} — etiquetas de {name}'
  },
  madeBy: {
    all: 'todos',
    without: {
      original: 'sem originais',
      alterEgo: 'sem alter egos',
      agent: 'sem agentes',
      ghost: 'sem fantasmas',
      other: 'sem outros'
    },
    original: { word: 'original', title: 'Feito por alguém com convite, em nome próprio' },
    alterEgo: { word: 'alter ego', title: 'Feito por um alter ego ou pela máscara de uma organização' },
    agent: { word: 'agente', title: 'Feito por um agente' },
    ghost: { word: 'fantasma', title: 'Feito por um visitante em teste (um fantasma hospedado)' },
    other: { word: 'outro', title: 'Feito por uma organização ou outro tipo de entidade' }
  },
  navActions: {
    // What was done at a stop of the trail, as a completed act.
    act: {
      other: 'Fez algo',
      VISIT: 'Visitou',
      BACK: 'Voltou',
      FORWARD: 'Avançou',
      CHECKPOINT: 'Marcou',
      CHECKPOINT_BACK: 'Voltou à marca',
      CHECKPOINT_FORWARD: 'Avançou à marca',
      INTERACT: 'Seguiu',
      OPEN_WINDOW: 'Abriu janela',
      MINIMIZE_WINDOW: 'Minimizou',
      RESTORE_WINDOW: 'Restaurou',
      MAXIMIZE_WINDOW: 'Maximizou',
      CLOSE_WINDOW: 'Fechou janela',
      SWITCH_VIEW: 'Mudou a visualização',
      OPEN_MAKER: 'Abriu o editor de posts',
      CLOSE_MAKER: 'Fechou o editor de posts',
      OPEN_UPLOADER: 'Abriu os uploads',
      CLOSE_UPLOADER: 'Fechou os uploads',
      OPEN_BUILDER: 'Abriu o editor de esquemas',
      CLOSE_BUILDER: 'Fechou o editor de esquemas',
      OPEN_LABELS: 'Abriu o editor de etiquetas',
      CLOSE_LABELS: 'Fechou o editor de etiquetas',
      OPEN_CAPTURE: 'Abriu a captura',
      CLOSE_CAPTURE: 'Fechou a captura',
      OPEN_BUGS: 'Abriu a janela de bugs',
      CLOSE_BUGS: 'Fechou a janela de bugs',
      FILE_BUG: 'Registrou um bug',
      CREATE_POST: 'Publicou',
      CREATE_NODE: 'Criou um nó',
      COMMENT: 'Comentou',
      FORK: 'Fez um fork',
      EDIT: 'Editou',
      SAVE_DRAFT: 'Salvou rascunho',
      DISCARD_DRAFT: 'Descartou rascunho',
      PROMOTE: 'Publicou rascunho',
      UPLOAD: 'Enviou arquivo',
      UPLOAD_IMAGE: 'Enviou imagem',
      UPLOAD_VIDEO: 'Enviou vídeo',
      UPLOAD_AUDIO: 'Enviou áudio',
      UPLOAD_DOC: 'Enviou documento',
      CREATE_NOTE: 'Escreveu uma nota',
      CREATE_LINK: 'Salvou um link',
      CAPTURE_PHOTO: 'Tirou uma foto',
      CAPTURE_VIDEO: 'Gravou um vídeo',
      CAPTURE_AUDIO: 'Gravou uma nota de voz',
      VERSION_NOTE: 'Salvou versão da nota',
      NOTE_TO_POST: 'Transformou nota em post',
      LINK_TO_POST: 'Transformou link em post',
      NEW_DRAFT: 'Começou um rascunho',
      SKELETON_DRAFT: 'Rascunhou um esqueleto',
      ATTACH: 'Anexou',
      DELETE: 'Excluiu',
      VOTE_UP: 'Votou a favor',
      VOTE_DOWN: 'Votou contra',
      UNVOTE: 'Retirou o voto',
      POLL_VOTE: 'Votou na enquete',
      POLL_REVERSE: 'Reverteu voto na enquete',
      CLAIM: 'Fez uma afirmação',
      CLAIM_VOTE: 'Apoiou uma afirmação',
      CLAIM_RETRACT: 'Retirou a afirmação',
      PIN: 'Fixou',
      UNPIN: 'Desafixou',
      LABEL_ATTACH: 'Etiquetou',
      LABEL_CREATE: 'Criou etiqueta',
      LABEL_FORK: 'Fez fork da etiqueta',
      LABEL_SUGGEST: 'Sugeriu etiqueta',
      LABEL_DELETE: 'Excluiu etiqueta',
      LABEL_RENAME: 'Renomeou etiqueta',
      LABEL_MOVE: 'Moveu etiqueta',
      DASHBOARD_ADD: 'Adicionou ao painel',
      DASHBOARD_REMOVE: 'Tirou do painel',
      SKELETON_CREATE: 'Criou esquema',
      SKELETON_FORK: 'Fez fork do esquema',
      INSTANTIATE: 'Instanciou',
      SLOT_SET: 'Preencheu um campo',
      SLOT_CLEAR: 'Limpou um campo',
      SLOT_DECLARE: 'Declarou um campo',
      AXIS_SET: 'Definiu o eixo',
      ORDER_SET: 'Reordenou',
      SNAPSHOT: 'Fez um snapshot',
      LOCK: 'Bloqueou',
      UNLOCK: 'Desbloqueou',
      GRANT: 'Concedeu acesso',
      REVOKE: 'Revogou acesso',
      PUBLISH: 'Tornou público',
      REQUEST_ACCESS: 'Pediu acesso',
      CHAT_START: 'Começou uma conversa',
      CHAT_SEND: 'Enviou uma mensagem',
      ORG_CREATE: 'Criou uma organização',
      ORG_INVITE: 'Convidou',
      ORG_JOIN: 'Entrou em uma organização',
      TRANSFER: 'Enviou DOG',
      IDENTITY_SWITCH: 'Trocou de identidade'
    }
  },
  platonic: {
    line: 'entidade platônica · aos cuidados de {steward} — lida de links públicos, não escrita por ela',
    lineOf: 'entidade platônica ({kind}) · aos cuidados de {steward} — lida de links públicos, não escrita por ela',
    library: 'DOG Library',
    kind: {
      person: 'pessoa',
      channel: 'canal',
      artist: 'artista',
      band: 'banda',
      character: 'personagem',
      organization: 'organização'
    }
  },
  roleBadges: {
    admin: 'Admin',
    member: 'Membro',
    asAdmin: '{badge} (admin)'
  },
  typingReadable: {
    action: {
      typed: 'digitado',
      composed: 'composto',
      pasted: 'colado',
      dropped: 'solto',
      program: 'programa',
      deleted: 'excluído',
      replaced: 'substituído'
    },
    column: { at: 'em', action: 'ação', text: 'texto' },
    earlier: '+{count} anterior | +{count} anteriores'
  },
  typingView: {
    honesty: 'Um rastro de digitação, nunca um certificado: mostra o que este navegador registrou e o servidor recebeu, não que uma mão humana digitou o texto.',
    status: {
      complete: { word: 'completo', title: 'todas as versões têm rastro, todos os blocos foram reproduzidos e cada reprodução terminou no texto da versão' },
      partial: { word: 'parcial', title: 'parte do texto não tem rastro; nada no rastro se contradiz' },
      broken: { word: 'inconsistente', title: 'as evidências se contradizem' },
      untraced: { word: 'sem rastro', title: 'esta versão não tem rastro de digitação' }
    },
    tag: {
      typed: { word: 'digitado', title: 'digitado no teclado' },
      composed: { word: 'composto', title: 'digitado por composição, correção automática ou ditado' },
      pasted: { word: 'colado', title: 'colado' },
      dropped: { word: 'solto', title: 'arrastado e solto no texto' },
      program: { word: 'programa', title: 'inserido pelo programa (um botão de formatação, um desfazer, uma reescrita)' },
      unaccounted: { word: 'sem origem', title: 'está no texto, mas nenhum evento o colocou ali' },
      earlier: { word: 'anterior', title: 'texto de onde esta versão partiu' }
    },
    break: {
      untraced: 'esta versão não tem rastro de digitação',
      base: 'um bloco não começa no texto anterior a ele',
      body: 'a digitação não termina no texto desta versão',
      erased: 'um bloco foi removido por quem o digitou',
      binned: 'um bloco está na lixeira de quem o digitou',
      erasedForGood: 'um bloco foi apagado por quem o digitou',
      file: 'um arquivo de eventos está faltando ou malformado',
      sequence: 'um bloco contradiz a cadeia ao redor',
      range: 'um evento passa do fim do texto',
      result: 'os eventos não produzem o texto que o bloco declara'
    },
    reason: {
      recorderOff: 'o gravador estava desligado',
      erased: 'o bloco anterior foi apagado',
      noTrace: 'nada foi registrado'
    },
    noReplay: {
      baseLocked: 'você não tem acesso à versão anterior a esta, então esta não pode ser reproduzida',
      baseMissing: 'o texto de onde esta versão partiu não está disponível, então ela não pode ser reproduzida',
      noBlock: 'nenhum bloco desta versão pode ser reproduzido a partir do texto anterior'
    },
    count: {
      typed: '{count} digitado | {count} digitados',
      pasted: '{count} colado | {count} colados',
      program: '{count} do programa | {count} do programa'
    },
    verdict: {
      typed: 'do texto final, digitado no teclado',
      composed: '{typed} digitados, {composed} deles por composição, correção automática ou ditado',
      pasted: 'do texto final, colado ou arrastado',
      program: 'do texto final, inserido pelo programa',
      unaccounted: 'do texto final, sem nenhum evento que o colocasse ali'
    }
  },
  bugs: {
    failure: {
      label: 'Falha',
      title: 'Algo quebrou — o que aconteceu, o que você esperava, como chegar lá',
      verb: 'Registrar bug',
      placeholder: 'O que aconteceu? O que você esperava? Os passos que levaram até aí…',
      tab: 'bug'
    },
    idea: {
      label: 'Ideia',
      title: 'Uma correção ou uma ideia, escrita como você a entregaria à camada de prompts',
      verb: 'Registrar ideia',
      placeholder: 'A mudança, escrita como um prompt: o que fazer, onde fica, como saber que funcionou…',
      tab: 'ideia'
    }
  },
  capture: {
    tab: 'captura',
    recorder: { act: 'Gravar', title: 'Gravar uma nota de voz', tab: 'voz' },
    camera: { act: 'Tirar foto', title: 'Tirar uma foto ou gravar um vídeo', tab: 'câmera' },
    notepad: { act: 'Fazer nota', title: 'Escrever uma nota', tab: 'nota' },
    file: { act: 'Enviar arquivo', title: 'Enviar arquivos', tab: 'arquivos' },
    link: { act: 'Adicionar link', title: 'Adicionar um link', tab: 'link' }
  },
  geo: {
    title: 'Ancorar seus momentos?',
    message: 'O pathos pode marcar o que você cria com o lugar onde você estava: um pequeno alfinete no mapa-múndi do momento. Só a sua cidade aproximada é guardada (as coordenadas são desfocadas em ~11 km antes de sair do navegador).',
    share: 'Compartilhar minha cidade',
    refuse: 'Prefiro não'
  },
  maker: {
    commentOn: 'comentário em {kind} #{id}'
  },
  // Names saved in English, made again for the eye (utils/savedName.js).
  savedName: {
    page: {
      feed: 'Feed',
      nodes: 'Explorador de nós',
      labels: 'Explorador de etiquetas',
      paths: 'Explorador de caminhos',
      skeletons: 'Esqueletos',
      organizations: 'Organizações',
      files: 'Árvore de arquivos'
    },
    editNode: 'Editar nó #{id}'
  },
  entityKind: {
    USER: 'usuário',
    BOT: 'bot',
    ORGANIZATION: 'organização',
    ALTER_EGO: 'alter ego',
    COMMUNITY: 'comunidade',
    ENTITY: 'entidade',
    other: 'tipo {number}'
  },
  schemaBuilder: {
    blank: 'novo'
  },
  typing: {
    unreadable: 'não foi possível ler o estado da digitação',
    notWritten: 'o estado da digitação não foi gravado'
  },
  useElementCard: {
    showElement: {
      entity: 'Mostrar a entidade',
      node: 'Mostrar o nó',
      post: 'Mostrar o post',
      path: 'Mostrar o caminho',
      label: 'Mostrar a etiqueta',
      skeleton: 'Mostrar o esqueleto',
      dashboard: 'Mostrar o painel',
      moment: 'Mostrar o momento',
      secret: 'Mostrar o segredo',
      link: 'Mostrar o link',
      element: 'Mostrar o elemento'
    },
    showSkeleton: {
      entity: 'Mostrar o esqueleto desta entidade',
      node: 'Mostrar o esqueleto deste nó',
      post: 'Mostrar o esqueleto deste post',
      path: 'Mostrar o esqueleto deste caminho',
      label: 'Mostrar o esqueleto desta etiqueta',
      skeleton: 'Mostrar o esqueleto deste esqueleto',
      dashboard: 'Mostrar o esqueleto deste painel',
      moment: 'Mostrar o esqueleto deste momento',
      secret: 'Mostrar o esqueleto deste segredo',
      link: 'Mostrar o esqueleto deste link',
      element: 'Mostrar o esqueleto deste elemento'
    },
    openGrid: 'Abrir a grade deste esqueleto no visualizador flutuante',
    openSkeleton: {
      entity: 'Mostrar o esqueleto desta entidade no visualizador flutuante',
      node: 'Mostrar o esqueleto deste nó no visualizador flutuante',
      post: 'Mostrar o esqueleto deste post no visualizador flutuante',
      path: 'Mostrar o esqueleto deste caminho no visualizador flutuante',
      label: 'Mostrar o esqueleto desta etiqueta no visualizador flutuante',
      skeleton: 'Mostrar o esqueleto deste esqueleto no visualizador flutuante',
      dashboard: 'Mostrar o esqueleto deste painel no visualizador flutuante',
      moment: 'Mostrar o esqueleto deste momento no visualizador flutuante',
      secret: 'Mostrar o esqueleto deste segredo no visualizador flutuante',
      link: 'Mostrar o esqueleto deste link no visualizador flutuante',
      element: 'Mostrar o esqueleto deste elemento no visualizador flutuante'
    },
    share: {
      entity: 'Compartilhar esta entidade em uma conversa',
      node: 'Compartilhar este nó em uma conversa',
      post: 'Compartilhar este post em uma conversa',
      path: 'Compartilhar este caminho em uma conversa',
      label: 'Compartilhar esta etiqueta em uma conversa',
      skeleton: 'Compartilhar este esqueleto em uma conversa',
      dashboard: 'Compartilhar este painel em uma conversa',
      moment: 'Compartilhar este momento em uma conversa',
      secret: 'Compartilhar este segredo em uma conversa',
      link: 'Compartilhar este link em uma conversa',
      element: 'Compartilhar este elemento em uma conversa'
    },
    open: {
      entity: 'Abrir esta entidade no visualizador flutuante',
      node: 'Abrir este nó no visualizador flutuante',
      post: 'Abrir este post no visualizador flutuante',
      path: 'Abrir este caminho no visualizador flutuante',
      label: 'Abrir esta etiqueta no visualizador flutuante',
      skeleton: 'Abrir este esqueleto no visualizador flutuante',
      dashboard: 'Abrir este painel no visualizador flutuante',
      moment: 'Abrir este momento no visualizador flutuante',
      secret: 'Abrir este segredo no visualizador flutuante',
      link: 'Abrir este link no visualizador flutuante',
      element: 'Abrir este elemento no visualizador flutuante'
    },
    comments: '{count} comentário — ver / escrever | {count} comentários — ver / escrever',
    forks: '{count} fork — ver | {count} forks — ver'
  },
  useLinkCatch: {
    tooBig: 'acima do limite de upload de 25 MB',
    linkFailed: 'Não foi possível salvar o link',
    invalid: 'Link inválido',
    fileFailed: 'Não foi possível enviar o arquivo'
  },
  useMadeByLens: {
    keeps: 'Filtro de autoria: este feed mostra {kinds}. Vale para todos os feeds que você lê',
    open: 'Filtro de autoria: mostre ou oculte conteúdo conforme quem o fez (originais, alter egos, agentes, fantasmas em teste)'
  },
  usePin: {
    pin: {
      node: 'Fixar este nó',
      post: 'Fixar este post',
      label: 'Fixar esta etiqueta',
      skeleton: 'Fixar este esqueleto',
      dashboard: 'Fixar este painel',
      element: 'Fixar este elemento'
    },
    unpin: {
      node: 'Desafixar este nó',
      post: 'Desafixar este post',
      label: 'Desafixar esta etiqueta',
      skeleton: 'Desafixar este esqueleto',
      dashboard: 'Desafixar este painel',
      element: 'Desafixar este elemento'
    }
  },
  useTrash: {
    noAnswer: 'a lixeira não respondeu',
    restored: {
      node: 'Restaurado: o nó voltou para onde estava',
      post: 'Restaurado: o post voltou para onde estava',
      path: 'Restaurado: o caminho voltou para onde estava',
      skeleton: 'Restaurado: o esqueleto voltou para onde estava',
      dashboard: 'Restaurado: o painel voltou para onde estava',
      link: 'Restaurado: o link voltou para onde estava',
      element: 'Restaurado: o elemento voltou para onde estava'
    },
    thrown: 'Jogado na lixeira. Nada é apagado.',
    thrownWith: 'Jogado na lixeira (com {count} parte que só ele continha). Nada é apagado. | Jogado na lixeira (com {count} partes que só ele continha). Nada é apagado.',
    restore: {
      node: 'Restaurar este nó da lixeira',
      post: 'Restaurar este post da lixeira',
      path: 'Restaurar este caminho da lixeira',
      skeleton: 'Restaurar este esqueleto da lixeira',
      dashboard: 'Restaurar este painel da lixeira',
      link: 'Restaurar este link da lixeira',
      element: 'Restaurar este elemento da lixeira'
    },
    throw: {
      node: 'Jogar este nó na lixeira (dá para restaurar)',
      post: 'Jogar este post na lixeira (dá para restaurar)',
      path: 'Jogar este caminho na lixeira (dá para restaurar)',
      skeleton: 'Jogar este esqueleto na lixeira (dá para restaurar)',
      dashboard: 'Jogar este painel na lixeira (dá para restaurar)',
      link: 'Jogar este link na lixeira (dá para restaurar)',
      element: 'Jogar este elemento na lixeira (dá para restaurar)'
    }
  },
  authService: {
    visitLost: 'Não foi possível trazer a sua visita.'
  },
  packageService: {
    notABag: 'Este arquivo não é uma sacola do pathos.',
    damaged: 'Esta sacola está danificada ou foi alterada depois de empacotada.',
    damagedAt: 'Esta sacola está danificada ou foi alterada depois de empacotada ({member}).',
    alive: 'Esta sacola pertence a uma identidade que ainda existe aqui. Uma sacola restaura uma identidade que deixou de existir.',
    held: 'Alguém já importou esta sacola.',
    importing: 'Esta sacola está sendo importada agora mesmo. Tente de novo daqui a pouco.',
    conflict: 'Esta sacola entra em conflito com conteúdo que já está aqui.',
    tooLarge: 'Esta sacola é grande demais para ser importada aqui.',
    here: {
      plain: 'Esta sacola cita coisas que esta instalação não tem. Nada foi importado.',
      counted: 'Esta sacola cita coisas que esta instalação não tem ({count} faltando). Nada foi importado. | Esta sacola cita coisas que esta instalação não tem ({count} faltando). Nada foi importado.',
      named: 'Esta sacola cita coisas que esta instalação não tem: {names}. Nada foi importado.',
      namedMore: 'Esta sacola cita coisas que esta instalação não tem: {names} e mais {count}. Nada foi importado. | Esta sacola cita coisas que esta instalação não tem: {names} e mais {count}. Nada foi importado.'
    },
    foreign: {
      plain: 'Esta sacola foi empacotada em outra instalação do pathos e cita coisas que esta não tem. Nada foi importado.',
      counted: 'Esta sacola foi empacotada em outra instalação do pathos e cita coisas que esta não tem ({count} faltando). Nada foi importado. | Esta sacola foi empacotada em outra instalação do pathos e cita coisas que esta não tem ({count} faltando). Nada foi importado.',
      named: 'Esta sacola foi empacotada em outra instalação do pathos e cita coisas que esta não tem: {names}. Nada foi importado.',
      namedMore: 'Esta sacola foi empacotada em outra instalação do pathos e cita coisas que esta não tem: {names} e mais {count}. Nada foi importado. | Esta sacola foi empacotada em outra instalação do pathos e cita coisas que esta não tem: {names} e mais {count}. Nada foi importado.'
    },
    roleThere: '{role} daquela instalação',
    noRoom: 'Seu nível de armazenamento não tem espaço para isto: acrescentaria {count} elemento e você ainda tem {left}. Nada foi importado. | Seu nível de armazenamento não tem espaço para isto: acrescentaria {count} elementos e você ainda tem {left}. Nada foi importado.',
    budget: 'Sua própria cota de armazenamento é pequena demais para esta sacola.',
    storageSilent: 'Parte desta árvore fica em um armazenamento próprio, que não respondeu. Nada se perdeu: tente de novo quando ele responder.',
    secret: 'Algo nesta árvore menciona um segredo, e um pacote nunca leva segredos. Nada foi empacotado.',
    serverFull: 'Este servidor não tem espaço para receber um arquivo deste tamanho agora.',
    packing: 'Já há uma sacola sendo empacotada para você. Tente de novo daqui a pouco.',
    ownLogin: 'Só uma pessoa que entrou com o próprio login pode importar uma sacola.',
    cutShort: 'O download foi interrompido. Tente de novo.',
    silent: 'O servidor não respondeu. Tente de novo.',
    other: 'Não foi possível concluir ({status}).'
  }
}
