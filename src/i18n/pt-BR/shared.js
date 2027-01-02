export default {
  // The per-kind search bars, and the copied element every search bar offers.
  search: {
    clipboard: 'Na sua área de transferência',
    find: {
      posts: 'Busque um post…',
      entities: 'Busque alguém…',
      labels: 'Busque uma etiqueta…',
      nodes: 'Busque um nó…',
      paths: 'Busque um caminho…',
      skeletons: 'Busque um esquema…',
      moments: 'Busque um momento…',
      links: 'Busque um link…'
    }
  },
  // One fact on a card's foot or beside a grant.
  fact: {
    by: 'por {name}'
  },
  // The words before the thing an element came out of: "Comment on <chip>".
  origin: {
    commentOn: 'Comenta',
    forkOf: 'Fork de'
  },
  // Who can read an element.
  access: {
    who: 'quem pode ler isto',
    public: 'público — o mundo está no caminho',
    history: 'histórico de concessões — o caminho ACCESS na cadeia',
    world: 'o mundo',
    unpublish: 'Despublicar — tirar o mundo do caminho',
    revoke: 'Revogar {name}',
    revokeGrant: 'Revogar esta concessão',
    onlyYou: 'Só você — nenhuma concessão registrada neste elemento.'
  },
  // A private element, and asking its owner for access.
  locked: {
    address: 'elemento privado',
    title: 'Elemento privado',
    guard: 'Talavero, o polvo de porcelana, guardando um elemento privado',
    guardThis: 'Talavero, o polvo de porcelana, guardando este elemento privado',
    text: 'Você não tem acesso a este item. Se quiser mesmo ver o conteúdo, peça permissão à entidade dona.',
    note: 'Você pode ver o nome em hash deste elemento, mas o conteúdo pertence a outra pessoa. Peça acesso à entidade dona.',
    request: 'Pedir acesso',
    why: 'Por que você precisa de acesso? (mensagem opcional)',
    send: 'Pedir permissão',
    sent: 'Pedido enviado — a entidade dona recebeu sua mensagem e uma votação de acesso.',
    pending: 'Acesso já pedido — a entidade dona tem sua mensagem e uma votação pendente.',
    noChannel: 'O canal de pedidos vem com as conversas — por enquanto, peça diretamente à entidade dona.',
    failed: 'Não foi possível enviar o pedido'
  },
  // Who, for whom and when, under a card's head.
  byline: {
    openProfile: '{name} — abrir perfil',
    openTheProfile: '{name} — abrir o perfil',
    openOrganization: '{name} — abrir organização',
    openSeatOrganization: '{name} — publicado neste cargo — abrir organização',
    openMoment: '{when} — abrir momento'
  },
  foot: {
    copyAddress: 'Copiar o endereço na pathchain',
    addressCopied: 'Endereço copiado'
  },
  // An element's address, recomputed and read out.
  inspection: {
    recomputes: 'o endereço recalculado é',
    recomputation: 'recálculo',
    binds: 'o endereço vincula',
    excludes: 'ele NÃO vincula',
    notDerivable: 'não derivável, de propósito — {reason}',
    covers: 'a assinatura cobre',
    fields: 'campos assinados',
    signature: 'assinatura',
    holds: 'confere — o endereço corresponde ao momento e à autoria',
    contradicted: 'CONTRADITO — o endereço não corresponde',
    noProtobuf: 'não disponível (sem protobuf para recalcular)',
    valid: 'válida',
    invalid: 'INVÁLIDA',
    invalidWhy: 'INVÁLIDA — {reason}',
    unsigned: 'não assinado (elemento anterior à espinha da verdade — só o servidor responde por ele)',
    unavailable: 'não disponível'
  },
  // A file whose author keeps it on their own storage.
  held: {
    title: 'Guardado em outro lugar',
    revoked: 'Quem criou isto o guarda no próprio armazenamento e retirou o acesso deste servidor. Volta a aparecer se o vínculo for refeito.',
    unreachable: 'Quem criou isto o guarda no próprio armazenamento, que não está respondendo agora.',
    checksum: 'Quem criou isto o guarda no próprio armazenamento, e o que está lá agora não é o que foi registrado. Não é mostrado.',
    missing: 'Quem criou isto o guarda no próprio armazenamento, e ele não está mais lá.',
    unlinked: 'Quem criou isto o guardava no próprio armazenamento, que não está mais vinculado.',
    unread: 'Quem criou isto o guarda no próprio armazenamento. Não foi possível ler agora.'
  },
  // A pasted address or file the editor offers to add as an element.
  catch: {
    use: 'Usar',
    useHint: 'Colocar aqui o minivisualizador do nó #{id} — nada novo é criado',
    addLink: 'Adicionar link',
    addFile: 'Adicionar arquivo',
    keepText: 'Manter como texto simples',
    leaveFile: 'Deixar o arquivo de fora',
    existing: 'já está na sua pathchain · nó #{id}',
    existingWhat: '{what} — já está na sua pathchain · nó #{id}',
    link: 'adicionar com o minivisualizador?',
    linkWhat: '{what} — adicionar com o minivisualizador?',
    file: '{what} — adicionar à sua pathchain?',
    // {kind}: the word for the element found (vocab.kind)
    undo: 'Desfazer',
    embed: 'Incorporar',
    found: '{kind} — incorporar com o minivisualizador?',
    embedded: '{kind} — incorporado'
  },
  // The markdown editors (components/editor).
  editor: {
    bar: 'Formato do texto',
    write: 'Escrever',
    preview: 'Prévia',
    refControls: 'Como esta referência aparece',
    asMini: 'Minivisualizador',
    asPill: 'Pílula',
    refRemove: 'Remover esta referência',
    lost: 'Uma referência cujo elemento não existe mais foi removida deste texto | {count} referências cujos elementos não existem mais foram removidas deste texto',
    saveVersion: 'Salvar nova versão',
    saving: 'Salvando…',
    draftKept: 'Rascunho guardado',
    draftTooLong: 'Longo demais para guardar como rascunho: salve antes de sair',
    loadFailed: 'Não foi possível abrir o texto',
    saveFailed: 'Não foi possível salvar a nova versão'
  },
  // The verdict light on a chip.
  integrity: {
    chained: 'encadeado à pathchain ({origin}) — o valor é um fato da própria cadeia, derivado de novo e verificado',
    contradicted: 'cadeia contradita ({origin}): a cadeia diz {expected}, o registro vincula {actual}',
    nothing: 'nada',
    verified: 'prova verificada',
    verifiedFile: 'prova verificada — arquivo da cadeia presente e decodificável (este tipo não é assinado)',
    check: 'integridade',
    violatedReport: 'integridade violada: {check} — clique para ver o relatório do Talavero',
    violatedNoReport: 'integridade violada: {check} — relatório indisponível'
  },
  chip: {
    locked: 'Elemento privado — clique para pedir acesso',
    claim: 'afirmação · {status}',
    openWindow: {
      entity: 'abrir esta entidade em uma janela flutuante',
      node: 'abrir este nó em uma janela flutuante',
      post: 'abrir este post em uma janela flutuante',
      path: 'abrir este caminho em uma janela flutuante',
      label: 'abrir esta etiqueta em uma janela flutuante',
      skeleton: 'abrir este esqueleto em uma janela flutuante',
      dashboard: 'abrir este painel em uma janela flutuante',
      moment: 'abrir este momento em uma janela flutuante',
      pioneer: 'abrir este pioneiro em uma janela flutuante',
      secret: 'abrir este segredo em uma janela flutuante',
      link: 'abrir este link em uma janela flutuante',
      action: 'abrir esta ação em uma janela flutuante',
      element: 'abrir este elemento em uma janela flutuante'
    }
  },
  // A mini's head.
  mini: {
    hashCopied: 'hash copiado',
    copyHash: {
      entity: 'copiar o hash completo da entidade',
      node: 'copiar o hash completo do nó',
      post: 'copiar o hash completo do post',
      path: 'copiar o hash completo do caminho',
      label: 'copiar o hash completo da etiqueta',
      skeleton: 'copiar o hash completo do esqueleto',
      dashboard: 'copiar o hash completo do painel',
      moment: 'copiar o hash completo do momento',
      pioneer: 'copiar o hash completo do pioneiro',
      secret: 'copiar o hash completo do segredo',
      link: 'copiar o hash completo do link',
      action: 'copiar o hash completo da ação',
      element: 'copiar o hash completo do elemento'
    },
    showLabels: 'mostrar as etiquetas ({count}) | mostrar as etiquetas ({count})',
    hideLabels: 'ocultar as etiquetas',
    openWindow: 'abrir em uma janela flutuante'
  },
  votes: {
    upVotes: 'votos a favor',
    downVotes: 'votos contra',
    thumbUp: 'Gostei',
    thumbDown: 'Não gostei',
    takeBackThumbUp: 'Retirar seu “gostei”',
    takeBackThumbDown: 'Retirar seu “não gostei”',
    voteUp: 'Votar a favor',
    voteDown: 'Votar contra',
    takeBackUp: 'Retirar seu voto a favor',
    takeBackDown: 'Retirar seu voto contra',
    up: '{count} a favor | {count} a favor',
    down: '{count} contra | {count} contra',
    youUp: 'você votou a favor',
    youDown: 'você votou contra'
  },
  // Does an element's story on the chain hold?
  provenance: {
    verifying: 'verificando',
    verified: 'cadeia verificada',
    broken: 'cadeia rompida',
    unsigned: 'não assinado',
    verifiedTitle: 'Assinado com a chave de quem o criou, e todas as verificações cruzadas conferem — clique para baixar o pacote e verificar por conta própria, offline',
    missingFile: 'arquivo da cadeia ausente ou ilegível',
    crossCheck: 'uma verificação cruzada falhou',
    brokenTitle: 'A história deste elemento na cadeia não se sustenta ({why})',
    unsignedTitle: 'Criado antes da espinha da verdade — consistente, mas só o servidor responde por ele'
  },
  refs: {
    structure: 'Abrir a estrutura (visualizador de esqueletos)',
    content: 'Abrir o conteúdo (visualizador de posts)'
  },
  toggle: {
    manual: 'manual',
    on: '{name} — ligado',
    off: '{name} — desligado'
  },
  // A web page or a player shown inside a node.
  embed: {
    back: 'voltar',
    forward: 'avançar',
    unavailable: 'página indisponível',
    openTab: 'abrir em uma aba',
    failed: 'não foi possível navegar'
  },
  // The floating window of one element.
  window: {
    minimize: 'Minimizar para a faixa de cima',
    fullScreen: 'Tela cheia',
    openSide: {
      entity: 'Abrir esta entidade no visualizador lateral',
      node: 'Abrir este nó no visualizador lateral',
      post: 'Abrir este post no visualizador lateral',
      path: 'Abrir este caminho no visualizador lateral',
      label: 'Abrir esta etiqueta no visualizador lateral',
      skeleton: 'Abrir este esqueleto no visualizador lateral',
      dashboard: 'Abrir este painel no visualizador lateral',
      moment: 'Abrir este momento no visualizador lateral',
      secret: 'Abrir este segredo no visualizador lateral',
      link: 'Abrir este link no visualizador lateral',
      element: 'Abrir este elemento no visualizador lateral'
    },
    copyLink: 'Copiar link',
    linkCopied: 'Link copiado',
    copyPath: 'Copiar o caminho na pathchain',
    pathCopied: 'Caminho copiado',
    unpin: 'Desafixar',
    commentSkeleton: 'Comentar este esqueleto',
    fork: 'Fork — uma cópia de trabalho com as suas próprias chaves',
    forking: 'Fazendo o fork…',
    share: 'Compartilhar em uma conversa',
    shareSeal: 'Compartilhar em uma conversa — antes, sela um snapshot',
    seal: 'Selar uma versão — um snapshot congelado, listado em versões',
    sealing: 'Selando…',
    versions: 'Versões — snapshots selados deste esqueleto',
    versionsHead: 'versões seladas',
    versionsNone: '(nenhuma selada ainda)',
    openVersion: 'abrir {address}',
    keepGoing: 'Continuar',
    signIn: 'Entrar',
    skeleton: 'Esqueleto',
    skeletonOf: 'Esqueleto de {name}',
    showProfileSkeleton: 'Mostrar o esqueleto do perfil',
    showSkeleton: 'Mostrar o esqueleto',
    showPost: 'Mostrar o post',
    showVisits: 'Mostrar as visitas',
    showEntity: 'Mostrar a entidade',
    showElement: 'Mostrar o elemento'
  }
}
