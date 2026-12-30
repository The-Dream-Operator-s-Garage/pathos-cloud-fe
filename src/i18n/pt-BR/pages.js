export default {
  // ConnectPage: an application asks for an account
  connect: {
    head: 'conectar',
    gets: 'O aplicativo recebe',
    name: 'Seu nome',
    work: 'O que você cria lá',
    approve: 'Conectar',
    linkGoogle: 'Vincular o Google',
    otherAccount: 'Usar outra conta',
    over: {
      gone: 'Este pedido não está disponível.',
      framed: 'Abra esta página em uma aba só dela.',
      away: 'O pathos.cloud não respondeu. Recarregue para tentar de novo.'
    },
    obstacle: {
      google: 'Vincule o Google primeiro. Uma cópia do que você cria vai para o seu Drive.',
      seat: 'Esta conta já faz parte da equipe.'
    },
    changed: 'Agora há outra conta conectada.',
    failed: 'Não funcionou. Tente de novo.',
    googleAway: 'O Google não está disponível agora.'
  },
  // ErrorNotFound
  notFound: {
    art: 'Talavero, o polvo de porcelana, guardando um caminho que não existe',
    text: 'Caminho não encontrado na pathchain. O Talavero procurou por toda parte — o que estaria aqui nunca foi criado, ou o endereço foi digitado errado.',
    back: 'Voltar ao feed'
  },
  // FeedPage
  feed: {
    expand: 'Expandir o feed',
    collapse: 'Recolher o feed',
    resize: 'Arraste para redimensionar o feed — a barra é a alça'
  },
  // FileTreePage
  files: {
    title: 'Árvore de arquivos',
    browseAll: 'explorar tudo',
    mine: 'minha subárvore',
    reload: 'recarregar',
    entity: 'entidade #{id}',
    you: 'você',
    all: 'todos os arquivos',
    allHint: 'registros compartilhados + subárvores de cada entidade',
    owner: 'subárvore da entidade',
    loading: 'carregando a árvore…',
    empty: 'Ainda não há pasta de arquivos.',
    loadFailed: 'não foi possível carregar',
    treeFailed: 'não foi possível carregar a árvore'
  },
  // LabelExplorerPage
  labels: {
    title: 'Etiquetas',
    search: 'Buscar etiquetas...',
    results: 'Resultados da busca — clique para ir até a etiqueta',
    system: 'Etiquetas do sistema — entre em um quadrado para ver sua descendência',
    unread: 'Não foi possível carregar as etiquetas: {reason}',
    unknownError: 'erro desconhecido',
    empty: 'Nenhuma etiqueta do sistema ainda. Execute o seeder:'
  },
  // LegalPage: the words round a document in English; round a Spanish one the
  // page speaks Spanish by itself
  legal: {
    nav: 'Documentos legais',
    privacy: 'privacidade',
    terms: 'termos',
    assistance: 'assistência',
    unavailable: 'Esta página não está disponível agora. Escreva para {address}',
    receipt: 'lido ao vivo de uma nota assinada por {author}',
    version: 'versão {hash}',
    appSection: 'esta seção faz parte do próprio aplicativo, não da nota assinada acima'
  },
  // NodeEditPage
  nodeEdit: {
    back: 'Voltar ao visualizador',
    editing: 'Editando',
    notFound: 'Nó não encontrado.',
    notYours: 'Você só pode editar nós que são seus.',
    view: 'Ver nó',
    saved: 'Salvo.',
    saveFailed: 'Não foi possível salvar',
    error: 'Erro'
  },
  // NodeExplorerPage
  nodes: {
    title: 'Nós',
    search: 'Buscar conteúdo...'
  },
  // SkeletonExplorerPage
  skeletons: {
    title: 'Esqueletos',
    filter: 'Filtrar esqueletos...',
    roots: 'Modelos e diretórios — entre em um quadrado para ver suas instâncias',
    empty: 'Nenhum esqueleto ainda. Execute os seeders:'
  },
  // OrgDetailPage
  org: {
    members: '{count} membro | {count} membros',
    subOf: 'suborganização de {name}',
    acting: 'em uso',
    wear: 'Vestir a máscara',
    wearFailed: 'não foi possível trocar',
    nowActing: 'Agora agindo como {name}',
    locked: 'A vida interna de {name} pertence aos seus membros.',
    lockedHint: 'Só se entra por convite — um membro pode enviar um a você pelas conversas ou compartilhar um segredo de entrada.',
    missing: 'Essa organização não existe.',
    tree: 'árvore de decisões',
    subs: 'suborganizações',
    subsEmpty: 'Nenhuma suborganização ainda.',
    subNew: 'Nova suborganização',
    subName: 'Nome da suborganização',
    subLead: 'Liderada por (máscara)',
    subFailed: 'não foi possível criar',
    rules: 'regras',
    rulesEmpty: 'Nenhuma regra encadeada ainda — publique como a organização e depois encadeie o post aqui.',
    resources: 'árvore de recursos',
    resourcesEmpty: 'Nada compartilhado ainda.',
    share: 'compartilhar algo',
    shareHint: 'Escolha um elemento seu — o acesso é concedido à organização e à máscara de cada membro, e ele entra na árvore de recursos.',
    shared: 'Compartilhado — acesso concedido a {count} máscara. | Compartilhado — acesso concedido a {count} máscaras.',
    shareFailed: 'não foi possível compartilhar',
    invite: 'convidar uma entidade',
    inviteFind: 'Buscar uma entidade…',
    inviteRole: 'Cargo (um dado, ex.: “VP de Bruxaria e Propaganda”)',
    inviteReports: 'Responde a (máscara)',
    inviteAdmin: 'Cargo de admin',
    inviteMessage: 'Mensagem (vai na conversa do convite)',
    inviteSend: 'Enviar convite',
    inviteSent: 'Convite enviado — ele chega pelas conversas.',
    inviteSentTo: 'Convite enviado a {name} — ele chega pelas conversas.',
    inviteFailed: 'não foi possível convidar'
  },
  // OrganizationsPage
  orgs: {
    title: 'Organizações',
    // to found (create) one
    found: 'Fundar uma organização',
    foundConfirm: 'Fundar',
    foundFailed: 'não foi possível criar',
    new: 'nova organização',
    name: 'Nome',
    roleTitle: 'Seu cargo',
    about: 'Sobre (opcional)',
    invitations: 'convites',
    inviteRole: 'como “{title}”',
    inviteFrom: 'de {name}',
    accepted: 'Boas-vindas — sua máscara está pronta.',
    acceptFailed: 'não foi possível aceitar',
    mine: 'minhas organizações',
    mineEmpty: 'Você ainda não faz parte de nenhuma organização — funde uma acima ou use um segredo de entrada abaixo.',
    admin: 'admin',
    join: 'entrar com um segredo',
    joinHint: 'Alguém compartilhou com você um segredo de entrada de uma organização? Use-o aqui — sua máscara é criada na hora.',
    joinSecret: 'Segredo de entrada (hash)',
    joinSubmit: 'Entrar',
    joined: 'Você entrou — sua máscara está pronta.',
    joinFailed: 'não foi possível entrar'
  }
}
