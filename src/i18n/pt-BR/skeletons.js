export default {
  // The grid of keys and values.
  table: {
    noKeys: '(sem chaves)',
    renameKey: 'renomear {name} — escolher outra etiqueta',
    removeKey: 'remover a chave {name}',
    renameHead: 'renomear {name} para uma etiqueta existente',
    cancel: 'cancelar',
    addKey: 'chave',
    addKeyHint: 'adicionar uma chave (uma etiqueta existente)',
    addKeyHead: 'adicionar uma chave — escolha uma etiqueta existente',
    cellPlaceholder: 'texto, ou cole uma referência [[pathos:…]]',
    cycle: 'já está aberto acima — um ciclo',
    replace: 'substituir esta referência',
    unfold: 'desdobrar este esqueleto',
    dropHere: 'solte um esqueleto aqui',
    dropToAdd: 'solte um esqueleto para adicionar',
    emptyList: '(lista vazia)',
    withheld: 'retido',
    tapToSet: 'toque para definir',
    unbound: 'vazio',
    axisCol: 'col.',
    axisRow: 'linha',
    flipToRow: 'chaves na primeira coluna — mudar para a linha de cima',
    flipToColumn: 'chaves na linha de cima — mudar para a primeira coluna',
    flipToRowView: 'chaves na primeira coluna — mudar para a linha de cima (só no visualizador; o eixo salvo não muda)',
    flipToColumnView: 'chaves na linha de cima — mudar para a primeira coluna (só no visualizador; o eixo salvo não muda)',
    putBack: 'colocar {name} de volta',
    undoRemove: 'desfazer a remoção de {name}',
    accepts: 'aceita {kind}',
    anyContent: 'qualquer conteúdo',
    keyTools: '⇄ renomear (escolher outra etiqueta) · × remover · arrastar para reordenar'
  },
  layout: {
    vertical: 'Dispor o esqueleto na vertical — chaves na primeira coluna, listas em colunas',
    horizontal: 'Dispor o esqueleto na horizontal — chaves em cima, listas da esquerda para a direita',
    verticalShort: 'Dispor o esqueleto na vertical — chaves na primeira coluna',
    horizontalShort: 'Dispor o esqueleto na horizontal — chaves em cima'
  },
  // Who may write a field, and whether a whole skeleton is locked.
  lock: {
    locked: 'bloqueado — é a plataforma que escreve este campo, não uma pessoa',
    unlocked: 'desbloqueado — a entidade dona edita este campo',
    chained: 'encadeado à pathchain ({origin})',
    chainedOk: 'encadeado à pathchain ({origin}) — verificado: o valor é um fato da própria cadeia',
    chainedViolated: 'encadeado à pathchain ({origin}) — CONTRADITO: a cadeia diz {expected}, o registro vincula {actual}',
    chainedUnbound: 'encadeado à pathchain ({origin}) — nada preenchido ainda; a cadeia diz {expected}',
    chainedUnreadable: 'encadeado à pathchain ({origin}) — origem ilegível',
    chainedUnreadableWhy: 'encadeado à pathchain ({origin}) — origem ilegível: {reason}',
    cycle: '{state} — clique para alternar entre desbloqueado → bloqueado → encadeado',
    unproven: 'Bloqueio não comprovado — o nó LOCK está violado; veja o incidente de integridade',
    sealed: 'Uma versão selada — selos nunca se abrem; faça um fork para trabalhar em uma cópia',
    isLocked: 'Bloqueado',
    unlock: 'Bloqueado — clique para desbloquear',
    lock: 'Desbloqueado — clique para bloquear (congela chaves e células)',
    asked: 'Pedido enviado a quem gerencia você — a mudança vale quando a votação for aprovada; clique de novo então.',
    askedInChat: 'Pedido enviado a quem gerencia você — a mudança vale quando a votação na conversa de vocês for aprovada; clique de novo então.',
    wordLocked: 'bloqueado',
    wordSealed: 'selado',
    wordSealedVersion: 'versão selada',
    wordUnproven: 'sem prova',
    wordLockUnproven: 'bloqueio sem prova'
  },
  // Asking which fact of the chain a field is derived from. The words owner,
  // moment, ancestor and the dotted forms are typed as they are.
  chain: {
    title: 'Encadear {name} à pathchain',
    message: 'A expressão de origem da qual a plataforma deriva este campo: owner · moment · ancestor, um passo adiante (owner.ancestor, owner.moment) ou o elemento de um campo vizinho (TARGET.owner, MEMBER.moment).',
    confirm: 'Encadear'
  },
  integrity: {
    verified: 'prova verificada — a espinha e todos os links de chaves ativos',
    violated: 'integridade violada: {check}',
    checkOn: '{check} em {element}'
  },
  card: {
    untitled: 'Esqueleto #{id}',
    instanceOf: 'Instância de',
    keys: '{count} chave | {count} chaves',
    withheld: 'chaves retidas',
    withheldWhy: 'chaves retidas — a verificação de integridade falhou',
    schemaId: 'esquema #{id}',
    schemaIdLocked: 'esquema #{id} (chaves bloqueadas)',
    axis: 'eixo {axis}'
  },
  mini: {
    addressCopied: 'endereço copiado',
    copyAddress: 'copiar o endereço completo do esqueleto',
    schemaBadge: 'ESQUEMA',
    schema: 'esquema',
    skeleton: 'esqueleto',
    instanceOf: 'instância de {name}',
    renameHint: 'clique duplo para renomear'
  },
  // Filling an instance's fields.
  editor: {
    fields: 'Campo ({count}) | Campos ({count})',
    hint: 'clique em um valor para editar — digite, ou arraste / escolha um elemento à direita',
    field: 'Campo',
    accepts: 'Aceita',
    content: 'Conteúdo',
    any: 'qualquer',
    editText: 'Editar texto',
    pickDate: 'Escolher uma data',
    clear: 'Limpar',
    chainFills: 'vazio — a cadeia preenche isto',
    platformFills: 'vazio — a plataforma preenche isto',
    dateHint: 'clique para escolher uma data — ou solte / escolha um momento',
    typeHint: 'clique para digitar — ou solte / escolha um elemento',
    dropHint: {
      entity: 'solte ou escolha uma entidade',
      node: 'solte ou escolha um nó',
      post: 'solte ou escolha um post',
      path: 'solte ou escolha um caminho',
      label: 'solte ou escolha uma etiqueta',
      skeleton: 'solte ou escolha um esqueleto',
      dashboard: 'solte ou escolha um painel',
      moment: 'solte ou escolha um momento',
      secret: 'solte ou escolha um segredo',
      link: 'solte ou escolha um link',
      element: 'solte ou escolha um elemento'
    },
    populate: 'Preencher',
    upload: 'Enviar',
    uploadHint: 'Enviar um arquivo / salvar um link / escrever um nó',
    buildPost: 'Criar post',
    buildPostHint: 'Escrever um post',
    fresh: 'Recém-criado — arraste ou escolha para um campo',
    selectFirst: 'Selecione um campo antes (clique em uma linha)',
    isChained: '{name} está encadeado à pathchain ({origin}) — é derivado, nunca definido à mão',
    isLocked: '{name} está bloqueado — é a plataforma que escreve',
    refuses: '{name} aceita {kind}, não {given}'
  },
  instances: {
    none: 'nenhuma instância',
    dig: 'Entrar nas instâncias desta instância',
    more: '+ {count}… | + {count}…',
    // Ages on a narrow row: as short as the language allows.
    minutes: '{count}min | {count}min',
    hours: '{count}h | {count}h',
    days: '{count}d | {count}d'
  },
  squares: {
    template: 'modelo / origem'
  },
  // The panel beside the list: what one skeleton holds.
  usages: {
    head: 'Estrutura',
    open: 'abrir',
    openHint: 'Abrir a visualização completa da estrutura',
    empty: 'Selecione um esqueleto para ver o que ele contém.',
    identity: 'identidade',
    slots: 'campos',
    labels: 'etiquetas',
    unbound: '(vazio)',
    origin: 'origem / modelo',
    instanceOf: 'instância de #{id}'
  },
  error: {
    lockFlip: 'Não foi possível mudar o bloqueio',
    rename: 'Não foi possível renomear',
    axis: 'Não foi possível salvar o eixo',
    lock: 'Não foi possível mudar o bloqueio',
    changeKey: 'Não foi possível mudar a chave',
    removeKey: 'Não foi possível remover a chave',
    putBack: 'Não foi possível colocar a chave de volta',
    reorder: 'Não foi possível reordenar',
    save: 'Não foi possível salvar',
    addToList: 'Não foi possível adicionar à lista',
    remove: 'Não foi possível remover',
    moment: 'Não foi possível criar o momento'
  },
  // A merged pull request, drawn as a card.
  pullRequest: {
    noRepo: 'repositório desconhecido',
    untitled: '(pull request sem título)'
  }
}
