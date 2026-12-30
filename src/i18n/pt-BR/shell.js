export default {
  hub: {
    grip: 'Arraste ao longo da barra',
    open: 'Captura — câmera · gravação · nota · upload',
    camera: 'Câmera — tirar uma foto ou gravar um vídeo',
    recorder: 'Gravar — uma nota de voz',
    notepad: 'Nota — escrever uma nota privada',
    upload: 'Enviar arquivos, links ou notas'
  },
  menu: {
    show: 'Mostrar o menu',
    feed: 'Feed',
    explore: 'EXPLORAR',
    paths: 'Caminhos',
    nodes: 'Nós',
    labels: 'Etiquetas',
    skeletons: 'Esqueletos',
    files: 'Arquivos',
    hide: 'Ocultar o menu'
  },
  // The footer's gear and its panel.
  settings: {
    title: 'Configurações'
  },
  footer: {
    bugsTitle: 'Relatar um bug — ou escrever a correção como uma ideia para a camada de prompts (público, enviado por e-mail a allegue{\'@\'}pathos.cloud)',
    bugsShort: 'Relatar um bug',
    post: 'POST',
    postTitle: 'Criar post',
    schemas: 'ESQUEMAS',
    schemasTitle: 'Criar esquemas — defina modelos e faça forks deles; as instâncias são preenchidas no próprio visualizador',
    labels: 'ETIQUETAS',
    labelsTitle: 'Editor de etiquetas — cultive, reorganize e faça forks de árvores de etiquetas',
    dashboardTitle: 'Painel — o painel que sobe desta barra'
  },
  pins: {
    unpinThis: 'Desafixar isto',
    pinThis: 'Fixar isto',
    nothingToPin: 'Abra um nó, post, etiqueta ou esqueleto para fixar',
    stretch: 'Arraste para alongar a bolha dos fixados',
    close: 'Fechar — os fixados voltam para a faixa',
    park: 'Guardar na faixa',
    title: 'Fixados',
    openSkeleton: 'Abrir a lista de fixados como esqueleto — cada par fixado, no visualizador flutuante',
    empty: 'Nada fixado ainda',
    emptyHint: 'Abra um nó, post, etiqueta ou esqueleto e toque na tachinha para fixar aqui.',
    copied: 'Copiado!',
    copyRef: 'Copiar a referência [[pathos:…]] para o editor',
    unpin: 'Desafixar',
    count: '{count} fixado | {count} fixados',
    history: 'Histórico dos fixados',
    head: 'Fixados — clique para abrir, arraste para mover',
    pinnedWhen: 'fixado {when}'
  },
  restore: {
    maker: 'Restaurar o editor de posts',
    schemaBuilder: 'Restaurar o editor de esquemas',
    labelMaker: 'Restaurar o editor de etiquetas',
    bugs: 'Restaurar a janela de bugs',
    uploader: 'Restaurar a janela de uploads',
    capture: 'Restaurar a janela de captura',
    chat: 'Restaurar a janela de conversas',
    dashboard: 'Restaurar o painel',
    identity: 'Restaurar a janela de identidade'
  },
  tab: {
    chats: 'conversas',
    dashboard: 'painel',
    identity: 'identidade',
    labels: 'etiquetas'
  },
  panel: {
    restoreHeight: 'Restaurar altura',
    fullHeight: 'Altura total',
    by: 'por {name}'
  },
  stack: {
    title: 'Pilha de navegação',
    openSkeleton: 'Abrir a pilha como esqueleto — cada parada e sua subpilha, no visualizador flutuante',
    empty: 'Nenhuma visita ainda.',
    close: 'Fechar a pilha',
    resize: 'Arraste para redimensionar — clique duplo para altura total',
    count: '{count} parada | {count} paradas',
    height: 'Altura da pilha',
    history: 'Histórico da pilha de navegação',
    here: 'você está aqui'
  },
  visit: {
    came: 'Sua visita veio com você. {name} agora é seu alter ego, com tudo o que criou: troque para ele na janela de identidade.',
    yourGuest: 'Seu visitante',
    refused: 'Não foi possível trazer a sua visita.',
    kept: 'Sua visita está guardada com o Google ({account}). Uma cópia do que você cria vai para a pasta pathos.cloud no seu Drive. Por enquanto, os limites do teste continuam.',
    noPermission: 'O Google não concedeu a permissão do Drive. Tente de novo e deixe a caixa marcada.',
    expired: 'Essa tentativa expirou ou já foi usada. Tente de novo.',
    noFolder: 'O Google Drive se recusou a criar a pasta.',
    otherDrive: 'Suas coisas estão no Drive de outra conta do Google. Guarde de novo com aquela conta.',
    keepFailed: 'Não foi possível guardar a visita com o Google (código {code}).'
  },
  google: {
    yourAccount: 'sua conta',
    failed: 'Não foi possível concluir o vínculo com o Google',
    signInToo: 'Agora você também pode entrar com o Google.',
    signInElsewhere: '(Essa conta do Google já dá acesso a outra conta do pathos — só armazenamento.)',
    linked: 'Google Drive vinculado — {account} · pasta {folder}.',
    noPermission: 'O Google não concedeu a permissão do Drive — tente de novo e deixe a caixa marcada',
    expired: 'Essa tentativa de vínculo expirou ou já foi usada — tente de novo',
    policy: 'A política de armazenamento da sua organização fixa o local de armazenamento das máscaras dela',
    noFolder: 'O Google Drive se recusou a criar a pasta',
    otherDrive: 'Sua árvore está no Drive de outra conta do Google — vincule aquela conta de novo ou traga a árvore de volta antes',
    linkFailed: 'O vínculo com o Google falhou (código {code})'
  }
}
