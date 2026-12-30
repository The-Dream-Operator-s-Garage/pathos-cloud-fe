export default {
  // A guest's budget, in the identity window.
  budget: {
    title: 'Seu teste',
    refresh: 'Ler de novo',
    unread: 'Não foi possível ler os limites do teste.',
    counter: {
      posts: 'posts',
      comments: 'comentários',
      files: 'arquivos',
      uploads: 'uploads',
      questions: 'perguntas ao Talavero',
      typingReports: 'relatórios de digitação hoje',
      transcriptions: 'transcrições',
      dog: 'DOG',
      records: 'espaço na sua árvore'
    },
    left: 'restam {left} de {limit}',
    percent: '{percent}% usado',
    capBoth: 'Um arquivo pode ter até {size}; uma gravação, até {minutes} minutos.',
    capFile: 'Um arquivo pode ter até {size}.',
    capRecording: 'Uma gravação de até {minutes} minutos.',
    lifted: 'Suas coisas ficam no seu Drive: não há limite para o que você armazena. O resto do teste é como acima.',
    walled: 'Você chegou ao limite de {counters}. A leitura continua aberta, e sua sacola ainda pode ser baixada.'
  },
  // The banner a guest sees before leaving.
  farewell: {
    title: 'Antes de ir',
    art: 'Talavero, o polvo de porcelana, segurando uma sacola transparente com as suas coisas dentro',
    lead: 'O Talavero empacotou o que você fez.',
    noteKept: 'Esta visita está guardada com o Google, então nada é apagado quando você sai. A sacola continua sua para levar, e um segredo de convite torna tudo seu de vez.',
    note: 'Você está como visitante, então seus posts e arquivos são apagados depois da visita. Leve a sacola com você, guarde a visita com o Google ou participe com um segredo de convite: sua visita vem com você.',
    download: 'Baixar minha sacola',
    downloadAgain: 'Baixar de novo',
    packing: 'Empacotando…',
    google: 'Guardar com o Google',
    invite: 'Tenho um segredo de convite',
    wall: 'Seu teste chegou ao limite. A sacola ainda pode ser baixada.',
    packingWhat: 'Empacotando seus posts, arquivos e janelas abertas…',
    saved: '{file} salvo ({size}). Guarde o arquivo: um visitante guardado com o Google, ou uma conta convidada, pode importá-lo na janela de identidade para ter os posts e as janelas de volta. Participar com um segredo de convite a partir desta visita não precisa de sacola: a visita vem com você.'
  },
  // The notice on arrival.
  guest: {
    title: 'Você está como visitante',
    text: 'Medimos como o teste é usado, e o seu trabalho é apagado depois de um dia sem atividade, a menos que você o guarde.',
    privacy: 'Privacidade',
    ok: 'Entendi'
  },
  // Keeping a visit with Google.
  keep: {
    off: 'Guardar uma visita com o Google não está configurado neste servidor.',
    title: 'Guardar esta visita com o Google',
    consent: {
      access: 'O Google vai pedir que você permita ao pathos.cloud criar e abrir os próprios arquivos no seu Google Drive. Ele não pode ver nem alterar mais nada lá.',
      folder: 'Colocamos uma cópia do que você cria em uma pasta chamada {folder} no seu Drive, para que o seu trabalho fique na sua própria conta e não seja apagado depois da visita.',
      sealed: 'Os arquivos são selados. Para ler suas coisas por conta própria, baixe sua sacola.',
      account: 'Lemos o id e o e-mail da sua conta do Google, só para você poder entrar de novo de qualquer navegador.',
      moves: 'Depois, suas coisas são movidas para o seu Drive: este servidor exclui a cópia dele de cada uma quando ela já está em segurança lá, e os limites de armazenamento do teste deixam de valer. Posts, perguntas e DOG continuam limitados. Se você retirar nosso acesso no Google, suas coisas aparecem como guardadas em outro lugar até você guardar de novo.',
      copies: 'Por enquanto é uma cópia: suas coisas também ficam neste servidor, e os limites do seu teste continuam os mesmos.'
    },
    start: 'Continuar para o Google',
    kept: 'Guardada com o Google',
    someAccount: 'sua conta do Google',
    // {action}: the sign-in button's own words, auth.google.continue
    comeBack: 'Volte de qualquer navegador com “{action}”.',
    copyNow: 'Copiar agora',
    folder: 'Abrir a pasta',
    stop: 'Parar de guardar',
    stopTitle: 'Parar de guardar com o Google',
    stopReturns: 'Primeiro suas coisas voltam do seu Drive para este servidor, e os limites de armazenamento do teste valem de novo.',
    stopWarning: 'Sua visita volta a ser uma visita comum e é apagada depois dela. A pasta fica no seu Drive: exclua-a lá se não a quiser mais.',
    stopConfirm: 'Parar de guardar',
    copying: 'copiando agora…',
    moved: 'movida para o seu Drive',
    revoked: 'o Google não nos deixa mais entrar: guarde de novo com a mesma conta',
    unreachable: 'o Google Drive não está respondendo',
    unfinished: 'a última cópia não terminou',
    firstCopy: 'a primeira cópia está a caminho',
    copied: 'copiada {when}',
    limitsLifted: 'Suas coisas ficam no seu Drive, então os limites de armazenamento do teste não valem mais.',
    limitsMoving: 'Suas coisas estão a caminho do seu Drive. Os limites de armazenamento deixam de valer quando todas estiverem lá.',
    limitsStay: 'Por enquanto é uma cópia, então os limites do seu teste continuam.',
    failed: 'Não funcionou. Tente de novo.',
    errors: {
      40110: 'O Google não nos deixa mais escrever no seu Drive. Pare de guardar e depois guarde de novo.',
      40330: 'A organização que hospeda os visitantes não permite que eles escolham o armazenamento.',
      40351: 'Esta entrada é só para visitantes. Vincule o Google na sua janela de identidade.',
      40400: 'Nada está vinculado a esta visita.',
      40930: 'Suas coisas estão no seu Drive e não foi possível trazer todas de volta, então nada mudou. Se o Google não nos deixa mais entrar, guarde primeiro de novo com a mesma conta.',
      40972: 'Suas coisas estão no Drive de outra conta do Google. Guarde de novo com aquela conta ou pare de guardar antes.',
      50320: 'Guardar uma visita com o Google não está configurado neste servidor.',
      50322: 'O Google Drive não respondeu. Tente de novo daqui a pouco.',
      50711: 'Não há espaço neste servidor para suas coisas voltarem agora. Elas ficam no seu Drive.'
    }
  },
  // Importing a downloaded bag.
  bag: {
    note: 'Fez algo aqui como visitante e baixou sua sacola? Traga-a de volta: os posts e arquivos voltam como uma identidade sua. Uma conta inteira empacotada com “Levar tudo” volta do mesmo jeito.',
    choose: 'Escolher uma sacola (.zip)',
    check: 'Verificar esta sacola',
    checking: 'Verificando…',
    checkFirst: 'Verifique a sacola primeiro',
    import: 'Importar',
    importing: 'Importando…',
    importHint: 'Gravar os registros da sacola na sua árvore',
    guest: 'um visitante',
    foreign: 'Empacotada em outra instalação do pathos. {count} das etiquetas e esquemas dela foram associados pelo nome aos desta.',
    unsigned: '{count} registro não tem assinatura (escrito antes de os registros serem assinados). Entra como registro não assinado. | {count} registros não têm assinatura (escritos antes de os registros serem assinados). Entram como registros não assinados.',
    withheld: '{count} identidade ficou de fora quando isto foi empacotado: o armazenamento dela não respondeu. | {count} identidades ficaram de fora quando isto foi empacotado: o armazenamento delas não respondeu.',
    noRoom: 'Seu nível de armazenamento não tem espaço para isto: acrescentaria {add} elementos e você ainda tem {left}.',
    verified: 'Todos os registros foram verificados. Nada é gravado até você importar.',
    already: 'Esta sacola já foi importada aqui.',
    done: 'Importada.',
    doneRead: 'O conteúdo ficou onde foi publicado; agora você pode ler tudo.',
    doneIdentity: 'O conteúdo agora é uma identidade sua: troque para ela nas suas identidades para agir como ela.',
    restore: 'Recolocar {count} janela e o histórico do visualizador | Recolocar {count} janelas e o histórico do visualizador',
    restoreHint: 'Isto substitui as janelas e o histórico do visualizador lateral que você tem abertos agora e recarrega a página.',
    // what the whole bag is on this server
    standing: {
      root: 'uma raiz inteira: {count} identidades',
      absent: 'ainda não está aqui: será restaurada',
      mine: 'já é sua',
      husk: 'publicada em parte aqui: você vai poder ler',
      read: 'lida por você',
      restored: 'restaurada'
    },
    // what one identity of the bag is on this server
    identity: {
      absent: 'será restaurada',
      mine: 'já é sua: o que for novo é acrescentado',
      husk: 'publicada aqui: você vai poder ler',
      already: 'já importada'
    },
    facts: {
      records: 'registros da cadeia',
      skeletons: 'posts e outros esqueletos',
      nodes: 'notas e registros de arquivos',
      files: 'arquivos',
      wouldWrite: 'seriam gravados',
      written: 'gravados',
      recordCount: '{count} registros',
      packed: 'empacotada'
    }
  },
  // A guest's question to Talavero.
  ask: {
    hint: 'Peça ao Talavero para achar algo entre os posts públicos',
    field: 'Uma pergunta para o Talavero',
    send: 'perguntar',
    back: 'voltar',
    backHint: 'Sair do filtro e voltar a ler o feed com curadoria',
    reading: 'O Talavero está lendo sua pergunta…',
    away: 'O Talavero não está no posto dele. Sua pergunta espera por ele, por até dez minutos.',
    answered: 'O Talavero aplicou um filtro.',
    sung: 'O Talavero cantou em vez de responder.',
    unanswered: 'O Talavero não respondeu a esta. A pergunta contou mesmo assim.',
    timedOut: 'O Talavero não respondeu em dez minutos. A pergunta contou mesmo assim.',
    spent: 'Você já fez as cinco perguntas desta visita.',
    day: 'O Talavero já respondeu a todas as perguntas do teste que podia hoje. Tente de novo amanhã.',
    tooMany: 'Solicitações demais de uma vez. Espere um momento e pergunte de novo.',
    failed: 'Não foi possível enviar a pergunta.',
    // the lens he set, in short chips
    lens: {
      title: 'título “{title}”',
      labels: '{count} etiqueta | {count} etiquetas',
      by: 'de {who}',
      byDate: 'por data',
      chosen: '{count} escolhidos',
      curated: 'um feed com curadoria'
    }
  },
  // The owner's control of the trial feeds.
  feeds: {
    title: 'Feeds de teste',
    count: '{drawn} de {total} no sorteio',
    openSet: 'Abrir o esqueleto do conjunto',
    openFeed: 'Abrir o esqueleto deste feed',
    openPost: 'Abrir este post',
    new: 'Novo feed',
    refresh: 'Ler o conjunto de novo',
    none: 'A identidade que você está usando não tem nenhum conjunto de feeds de teste. O conjunto pertence à identidade raiz da entidade dona: volte a ela para organizar os feeds.',
    unread: 'Não foi possível ler o conjunto. Atualize para tentar de novo.',
    side: {
      opensOn: 'O visualizador lateral abre em',
      notPublic: 'não público',
      any: 'um post do feed',
      search: 'busque um post pelo título ou cole o endereço',
      keep: 'Deixar como estava',
      change: 'Escolher outro post',
      choose: 'Escolher',
      closed: 'Não é público: o visualizador lateral de quem visita abre em um post do feed.'
    },
    fold: 'Recolher este feed',
    unfold: 'Mostrar os posts deste feed',
    untitled: 'feed sem título',
    thisFeed: 'este feed',
    posts: '{count} posts',
    warned: '{count} item(ns) que quem visita não verá',
    words: 'Editar textos',
    wordsHint: 'Mudar o título e a linha abaixo dele',
    drawn: 'no sorteio',
    drawnHint: 'Pode ser sorteado para quem visita. Pressione para tirar do sorteio',
    off: 'fora',
    offHint: 'Fora do sorteio. Pressione para que possa ser sorteado para quem visita',
    empty: 'Nenhum post ainda. Adicione um abaixo.',
    drag: 'Arraste para reordenar',
    removeHint: 'Tirar este post do feed (o post em si permanece)',
    publish: 'Tornar público',
    publishAll: 'Sim, tornar públicos',
    add: 'adicionar um post: busque pelo título ou cole o endereço',
    memberGone: 'Este item não existe mais.',
    memberKind: 'Não é um post: um feed só mostra posts.',
    memberClosed: 'Não é público: quem visita não verá este post. Torne-o público ou remova-o.',
    memberTwice: 'Está na lista duas vezes: aparece uma só.',
    memberOpens: 'Este post mostra {count} coisa privada sua. Tornar públicos o post e ela? | Este post mostra {count} coisas privadas suas. Tornar públicos o post e elas?',
    errorMoved: 'A lista mudou em outro lugar. Ela foi lida de novo; repita a mudança.',
    errorLocked: 'Esta lista está bloqueada.',
    errorOwner: 'Só a entidade dona do conjunto pode alterá-lo.',
    failed: {
      active: 'Não foi possível mudar o estado do feed.',
      side: 'Não foi possível mudar o post do visualizador lateral.',
      create: 'Não foi possível criar o feed.',
      words: 'Não foi possível salvar os textos.',
      publish: 'Não foi possível tornar o post público.',
      add: 'Não foi possível adicionar o post.',
      remove: 'Não foi possível remover o post.',
      order: 'Não foi possível salvar a ordem.'
    }
  },
  // The form for a feed's title and line.
  words: {
    title: 'Título',
    titleHint: 'O título, como quem visita o lê',
    line: 'Linha abaixo do título',
    lineHint: 'Uma linha abaixo dele'
  },
  // The owner's public posts that are in no feed.
  shelf: {
    title: 'Públicos, em nenhum feed',
    unread: 'Não foi possível ler seus posts públicos. Atualize para tentar de novo.',
    empty: 'Todos os seus posts públicos estão em algum feed.',
    openPost: 'Abrir este post',
    by: 'por {name}',
    add: 'Adicionar a {feed}',
    addHint: 'Colocar este post no fim de {feed}',
    close: 'Tornar privado',
    closeHint: 'Só você vai poder ler',
    closeAll: 'Tornar todos privados',
    closeCount: 'Tornar {count} privados',
    ask: '{count} post só poderá ser lido por você. Nada é excluído. | {count} posts só poderão ser lidos por você. Nada é excluído.',
    // {parts}: askParts
    askWith: '{count} post e {parts} só poderão ser lidos por você. Nada é excluído. | {count} posts e {parts} só poderão ser lidos por você. Nada é excluído.',
    askParts: '{count} imagem ou nota que só eles mostram | {count} imagens ou notas que só eles mostram',
    closed: '{count} post agora é privado. | {count} posts agora são privados.',
    closedFailed: 'Não foi possível alterar {count}.',
    failed: 'Não funcionou. Nada mais foi alterado.',
    undoFailed: 'Não foi possível tornar {count} item público de novo. | Não foi possível tornar {count} itens públicos de novo.'
  },
  // The Garage's review of what guests made.
  review: {
    title: 'Conteúdo de fantasmas',
    tabs: 'Quais peças',
    tab: {
      pending: 'pendentes',
      published: 'publicadas',
      all: 'todas'
    },
    refresh: 'Ler a lista de novo',
    none: 'Nenhum fantasma fez nada ainda.',
    nonePending: 'Nada espera revisão.',
    nonePublished: 'Nada feito por um fantasma está publicado.',
    ghost: 'fantasma',
    ghostEntity: 'Entidade fantasma #{id}',
    kind: {
      file: 'arquivo',
      note: 'nota',
      post: 'post'
    },
    state: {
      pending: 'pendente',
      published: 'publicada',
      publishedOn: 'publicada {when}'
    },
    publishHint: 'Publicar: o Garage passa a ser codetentor desta peça e todo mundo pode lê-la',
    publishFailed: 'Não foi possível publicar esta peça.',
    unpublishHint: 'Desfazer a publicação: só o fantasma e o Garage voltam a lê-la',
    unpublishFailed: 'Não foi possível desfazer a publicação.',
    count: '{shown} de {total}',
    refusedSeat: 'Só o próprio Dream Operator\'s Garage revisa o conteúdo de fantasmas. Um admin do Garage troca para a identidade do próprio Garage (no chip de identidade), não para a sua máscara de admin.',
    refusedOff: 'O teste gratuito não está ativo neste servidor, então não há conteúdo de fantasmas para revisar.',
    refusedSilent: 'O servidor não respondeu. Atualize para tentar de novo.',
    refusedStatus: 'Não foi possível ler a lista ({status}). Atualize para tentar de novo.'
  }
}
