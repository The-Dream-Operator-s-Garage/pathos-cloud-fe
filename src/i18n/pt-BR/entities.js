export default {
  numbered: 'entidade #{id}',
  alterEgos: {
    title: 'Alter egos',
    actingAs: 'agindo como',
    returnToRoot: 'Voltar à identidade raiz',
    subOf: 'subentidades de {name}',
    empty: 'nenhum alter ego ainda',
    new: 'Novo alter ego…',
    newOf: 'Novo alter ego de {name}',
    thisEntity: 'esta entidade',
    name: 'Nome',
    bio: 'Bio (opcional)',
    inherit: 'herdar da sua identidade raiz',
    inheritPhoto: 'foto do perfil (o rosto da raiz)',
    inheritBio: 'bio (só se nenhuma for escrita acima)',
    disclosure: 'divulgação da origem',
    disclosePublic: 'pública — qualquer pessoa pode ligar esta identidade a você',
    disclosePrivate: 'privada — as outras pessoas veem o fio sumir antes de chegar a você',
    disclosureHint: 'A escolha fica no registro ORIGIN do perfil — uma configuração comum de privacidade de conteúdo, que você pode mudar depois na constelação de origem.',
    mint: 'Criar identidade',
    createdPublic: 'Alter ego “{name}” criado — origem pública',
    createdPrivate: 'Alter ego “{name}” criado — origem privada',
    createFailed: 'Não foi possível criar',
    switchFailed: 'Não foi possível trocar',
    logInAs: 'Entrar como {name}'
  },
  mask: {
    nowActing: 'Agora agindo como {name}',
    acting: 'em uso',
    switchFailed: 'não foi possível trocar',
    putOn: 'Vestir a máscara'
  },
  card: {
    noBio: '(sem bio)',
    joined: 'entrou',
    organization: 'organização',
    members: '{count} membro | {count} membros',
    origin: 'origem',
    originPioneer: 'o pioneiro — a primeira entidade desta instalação',
    joinedWhen: 'entrou {when}'
  },
  pioneerName: 'Pioneiro',
  pioneerMark: 'pioneiro',
  anchors: {
    title: 'Âncoras',
    mintedAt: 'criada em',
    noMoment: 'nenhum momento ancorado',
    profileSkeleton: 'esqueleto do perfil',
    wallet: 'carteira',
    receipt: 'recibo',
    invite: {
      title: 'segredo de convite',
      hint: 'Compartilhe este segredo com quem você quer convidar. Cada segredo só pode ser usado uma vez — e a espera até o próximo convite dobra a cada convite que você faz.',
      number: 'Convite nº {number}',
      unlocked: 'liberado',
      unlocksIn: 'libera em {wait}',
      inherited: '({count} herdado de quem convidou você) | ({count} herdados de quem convidou você)',
      generate: 'Gerar segredo',
      fresh: 'Segredo · não usado',
      freshHint: 'recém-criado — clique para ver',
      notYet: 'Ainda não — o convite nº {number} libera em {wait}',
      failed: 'Não foi possível gerar'
    },
    recovery: {
      title: 'recuperação de senha',
      hint: 'Foi você quem convidou esta pessoa. Se ela perder o acesso, crie um segredo de recuperação e entregue a ela — ele só redefine a senha dela, uma única vez, e só serve para ela.',
      mint: 'Criar segredo de recuperação',
      failed: 'Não foi possível criar'
    },
    sessions: {
      title: 'sessões',
      empty: 'nenhuma sessão listada — tokens criados antes do registro de sessões só aparecem depois do próximo login',
      unknownDevice: 'dispositivo desconhecido',
      google: 'login feito com o Google',
      current: 'este dispositivo',
      revoke: 'Revogar esta sessão',
      lastSeen: 'vista por último'
    },
    secrets: {
      title: 'seus segredos',
      empty: 'nenhum segredo criado ainda',
      numbered: 'Segredo #{id}',
      reset: 'redefinição · {status}',
      keyStatus: 'chave · {status}',
      status: {
        used: 'usado',
        unused: 'não usado',
        active: 'ativo',
        revoked: 'revogado'
      },
      key: 'chave',
      recovered: 'recuperou',
      recovers: 'recupera',
      usedBy: 'usado por'
    }
  },
  wait: {
    seconds: '{count} s',
    minutes: '{count} min',
    hours: '{count} h',
    days: '{count} d',
    years: '{count} a'
  },
  contributions: {
    instances: 'Instâncias',
    plumbing: 'interno',
    noInstances: 'Nenhuma instância de esqueleto ainda.',
    ofSchema: 'de {schema}',
    posts: 'Posts',
    noPosts: 'Nenhum post ainda.',
    postNumbered: 'post #{id}',
    content: 'Conteúdo',
    noContent: 'Nenhum conteúdo enviado ainda.'
  },
  loadMore: 'carregar mais',
  members: {
    open: 'abrir {name}',
    sounds: '{count} som público | {count} sons públicos',
    founder: 'fundação',
    member: 'membro',
    formerMember: 'ex-membro',
    since: 'desde {year}',
    until: 'até {year}',
    title: 'Membros',
    memberOf: 'Membro de'
  },
  orgPanel: {
    title: 'Organização',
    open: 'Abrir a página da organização',
    locked: 'A vida interna de {org} pertence aos seus membros.',
    lockedHint: 'Só se entra por convite — um membro pode enviar um a você pelas conversas ou compartilhar um segredo de entrada.',
    tree: 'árvore de decisões',
    noSeats: 'Nenhum cargo ainda.',
    subOrgs: 'suborganizações',
    noSubOrgs: 'Nenhuma suborganização ainda.',
    members: '{count} membro | {count} membros'
  },
  myOrgs: {
    title: 'Minhas organizações',
    admin: 'admin',
    subOrgOf: 'suborganização de {org}'
  },
  polls: {
    title: 'Minhas votações',
    empty: 'Nenhuma votação de acesso ainda — elas aparecem aqui quando alguém pede acesso ao seu conteúdo, ou quando você pede acesso ao de outra pessoa.',
    youDecide: 'você decide',
    yourRequest: 'seu pedido'
  },
  reference: {
    title: 'Referência'
  },
  references: {
    title: 'Citada em',
    related: 'Relacionados',
    open: '{role} — abrir',
    published: 'Publicou',
    made: 'Fez',
    madeWithOthers: 'Fez com outros',
    appearsIn: 'Aparece em',
    subjectOf: 'É o assunto de',
    mentionedIn: 'Mencionada em'
  },
  relation: {
    PUBLISHER: 'publicação',
    AUTHOR: 'autoria',
    COAUTHOR: 'coautoria',
    FEATURED: 'participação',
    SUBJECT: 'assunto',
    MENTIONED: 'menção'
  },
  origin: {
    title: 'Constelação de origem',
    fog: 'o fio some aqui',
    fogHint: 'esta identidade mantém sua origem privada',
    thisEntity: 'esta entidade',
    youAreHere: 'você está aqui',
    hidden: 'origem oculta para outras pessoas',
    visible: 'origem visível para todo mundo',
    empty: 'nada a desdobrar',
    unravelsTo: 'leva a',
    invitedBy: 'convite de',
    hops: 'a {count} salto | a {count} saltos',
    you: 'você',
    thisIsYou: 'Esta entidade é você',
    chain: 'Cadeia de convites: {names}',
    disclosed: 'Origem divulgada — o fio fica visível para todo mundo',
    concealed: 'Origem oculta — as outras pessoas veem o fio sumir',
    changeFailed: 'não foi possível mudar a divulgação'
  },
  related: {
    title: 'Entidades relacionadas — quem fez isto ou de quem se trata'
  }
}
