export default {
  untitled: '(sem título)',
  untitledBoard: '(painel sem título)',
  slots: '{count} espaço | {count} espaços',
  depth: 'profundidade {depth}',
  by: 'por {name}',
  instanceOf: 'instância de {name}',
  cuentista: {
    about: 'o contador de histórias que faz contas',
    ask: 'pergunte sobre este painel…',
    empty: 'Nada ainda — pergunte sobre as tabelas deste painel.',
    placeholder: 'Pergunte ou diga o que mudar — solte elementos aqui para dar contexto',
    send: 'Perguntar ao Cuentista (concede ao agente as refs do painel)',
    absent: 'O Cuentista não está configurado nesta instalação.',
    sendFailed: 'não foi possível enviar'
  },
  board: {
    nameTitle: 'O nome do painel — um dado do esqueleto; pressione Enter ou saia do campo',
    hint: 'divida um espaço · arraste a alça de uma divisória · solte elementos',
    saveTemplate: 'Salvar como modelo',
    saveTemplateTitle: 'Salvar este arranjo como modelo — um componente por espaço, a árvore com os espaços nas folhas',
    saveTemplateNote: 'O nome do esquema — um componente por espaço, com este arranjo como layout.',
    unreadable: 'este painel não pode ser lido aqui',
    layoutFailed: 'não foi possível salvar o layout',
    renameFailed: 'não foi possível renomear',
    templateFailed: 'não foi possível salvar o modelo'
  },
  card: {
    kind: 'Um painel — um quadro de elementos',
    depthTitle: 'até que profundidade vão as divisões',
    origin: 'Instância de',
    arrange: 'Organizar este painel — dividir, redimensionar, preencher os espaços',
    arrangeDone: 'Terminar de organizar'
  },
  composer: {
    name: 'dê um nome a este painel (opcional)',
    templateTitle: 'O modelo — DASHBOARD é um único espaço livre; um modelo lista seus componentes',
    components: '{count} componente | {count} componentes',
    findKind: {
      entity: 'buscar uma entidade para {slot}',
      node: 'buscar um nó para {slot}',
      post: 'buscar um post para {slot}',
      path: 'buscar um caminho para {slot}',
      label: 'buscar uma etiqueta para {slot}',
      skeleton: 'buscar um esqueleto para {slot}',
      dashboard: 'buscar um painel para {slot}',
      moment: 'buscar um momento para {slot}',
      secret: 'buscar um segredo para {slot}',
      link: 'buscar um link para {slot}',
      element: 'buscar um elemento para {slot}'
    },
    findElement: 'buscar um elemento para {slot}',
    firstSlot: 'O PRIMEIRO ESPAÇO',
    clear: 'limpar',
    create: 'Criar painel',
    needsFirst: 'um painel precisa do primeiro elemento — o espaço raiz; divida-o depois de criado',
    needsOne: 'preencha pelo menos um componente do modelo (ele tem {count}) | preencha pelo menos um dos {count} componentes do modelo',
    failed: 'não foi possível criar o painel'
  },
  dock: {
    head: 'Painel',
    minimize: 'Minimizar para a barra de navegação',
    closeTab: 'Fechar aba',
    newBoard: 'Novo painel',
    yourBoards: 'Seus painéis',
    share: 'Compartilhar este painel em uma conversa',
    arrange: 'Organizar este painel',
    arrangeDone: 'Terminar de organizar',
    noBoards: '(nenhum painel)',
    empty: 'vazio'
  },
  mini: {
    again: 'este painel, de novo',
    templateTitle: 'o modelo que este painel instancia',
    cycle: 'este painel já está acima — um ciclo não é desenhado mais fundo',
    depthSpent: 'o limite de profundidade termina aqui — abra o painel para ler'
  },
  slot: {
    splitSide: 'Dividir lado a lado',
    splitStacked: 'Dividir em cima e embaixo',
    openWindow: 'Abrir em uma janela',
    clear: 'Limpar este espaço',
    drop: 'ou solte um elemento aqui',
    feeds: 'controle dos feeds de teste',
    feedsTitle: 'Colocar o controle dos feeds de teste neste espaço',
    review: 'revisão do conteúdo de fantasmas',
    reviewTitle: 'Colocar neste espaço a revisão do conteúdo feito por fantasmas (só a identidade do próprio Garage a lê)',
    emptyNamed: '{slot} — vazio',
    empty: 'espaço vazio',
    template: 'espaço do modelo {slot}',
    templateTakes: 'espaço do modelo {slot} — aceita {kind}'
  },
  split: {
    drag: 'Arraste para redimensionar',
    dragEven: 'Arraste para redimensionar · clique duplo para igualar',
    joinSecond: 'Juntar — recolher esta divisão na segunda parte',
    joinFirst: 'Juntar — recolher esta divisão na primeira parte'
  },
  picker: {
    placeholder: 'busque um elemento — um painel, um post, um nó, uma etiqueta… ou cole o endereço',
    address: 'endereço',
    yourBoards: 'seus painéis',
    nothing: 'nada com esse nome',
    start: 'digite um nome ou cole um endereço'
  },
  obs: {
    title: 'Tabela de observabilidade',
    window: 'Os dias que esta tabela lê',
    edit: 'Abrir o esqueleto desta tabela para editar os campos',
    refresh: 'Ler a tabela de novo',
    fix: 'Abra o esqueleto da tabela (o chip acima) e corrija o campo.',
    gridLabel: 'Cliques por célula da tela, {cols} colunas por {rows} linhas',
    upTo: 'até {count}',
    clicks: '{count} clique | {count} cliques',
    built: 'gerada {when}',
    builtTitle: 'Quando o dia mais recente deste período foi consolidado pela última vez',
    refusal: {
      admins: 'Só admins da organização a que esta tabela se refere podem lê-la. Troque para a sua máscara de admin (no chip de identidade) e atualize.',
      notShared: 'Esta tabela não está compartilhada com a identidade que você está usando.',
      absent: 'A observabilidade não está ativa neste servidor, ou este endereço não é uma tabela.',
      silent: 'O servidor não respondeu. Atualize para tentar de novo.',
      other: 'Não foi possível ler a tabela ({status}). Atualize para tentar de novo.'
    }
  },
  sessions: {
    head: 'Atividade das sessões',
    active: '{count} ativa | {count} ativas',
    session: 'Sessão',
    device: 'Dispositivo',
    ip: 'IP',
    none: '(nenhuma sessão ativa)',
    current: 'este dispositivo',
    signedIn: 'entrou {when}',
    seen: 'vista {when}',
    unknown: 'desconhecido',
    mobile: 'celular',
    app: 'app',
    browser: 'navegador'
  }
}
