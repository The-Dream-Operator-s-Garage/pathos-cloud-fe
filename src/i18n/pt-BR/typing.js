export default {
  // ── said in several places ──
  private: 'privado',
  emptyText: '(vazio)',
  lastTyped: 'última digitação {when}',
  // {grant}: one of the words under `grant`
  publicGrant: 'público: {grant}',
  // where it was typed, for {surface}; English shows the label's own name
  surface: { NOTE: 'nota', POST: 'post', COMMENT: 'comentário', CHAT: 'chat', FIELD: 'formulário', SEARCH: 'busca' },
  grant: {
    none: 'nada',
    verdict: 'veredito',
    replay: 'reprodução'
  },
  count: {
    blocks: '{count} bloco | {count} blocos',
    versions: '{count} versão | {count} versões',
    events: '{count} evento | {count} eventos'
  },
  // ── one block of typing ──
  block: {
    chip: 'digitação',
    copyHash: 'copiar o hash completo do bloco',
    started: 'começou {when} (pelo relógio do cliente)',
    where: 'digitado na superfície {surface}, durante {duration}',
    whereField: 'digitado na superfície {surface}, campo {field}, durante {duration}',
    typed: 'digitados',
    typedHint: 'caracteres inseridos pelo teclado ou por um método de entrada durante este bloco',
    pasted: 'colados',
    pastedHint: 'caracteres colados ou soltos durante este bloco',
    deleted: 'excluídos',
    deletedHint: 'caracteres removidos durante este bloco',
    program: 'programa',
    programHint: 'caracteres inseridos pelo programa durante este bloco',
    replay: {
      base: 'não começa no texto anterior a ele',
      range: 'um evento passa do fim do texto',
      result: 'não produz o texto que declara',
      file: 'o arquivo de eventos não passou nas verificações',
      sequence: 'contradiz a cadeia ao redor'
    },
    seq: 'seq. {number}',
    seqHint: 'bloco {number} do fluxo {stream}',
    edit: 'uma edição',
    editHint: 'digitado durante a edição de {address}',
    received: 'recebido {time}',
    receivedHint: 'o servidor recebeu este bloco em {when}',
    late: 'atrasado',
    lateHint: 'o relógio do bloco e o recebimento no servidor diferem em mais de dois minutos',
    publicHint: 'o que todo mundo pode ver deste bloco',
    grant: 'acesso: {grant}',
    grantReplay: 'você pode ler os eventos deste bloco',
    grantVerdict: 'você pode ler as contagens e os tempos deste bloco, não o texto',
    erased: 'um bloco apagado por quem o digitou',
    binned: 'um bloco na lixeira de quem o digitou',
    open: 'Abrir este bloco de digitação no visualizador lateral ({summary})'
  },
  // ── a page's frame round the trace ──
  panel: {
    open: 'mostrar a reprodução',
    openHint: 'Ler os eventos e mostrar a reprodução deste rastro'
  },
  // ── who else reads the trace ──
  publish: {
    publish: 'publicar',
    sharing: 'compartilhamento',
    hint: 'Quem mais pode ler este rastro de digitação',
    again: 'publicar de novo',
    againReplay: 'Os blocos digitados depois da última publicação são privados. Publique o rastro de novo, como reprodução completa.',
    againVerdict: 'Os blocos digitados depois da última publicação são privados. Publique o rastro de novo, como veredito.',
    warning: 'Uma reprodução completa dá a quem lê os arquivos de eventos, ou seja, cada rascunho abandonado e cada palavra excluída: o texto que você digitou e depois excluiu é mostrado.',
    back: 'Voltar',
    replayConfirm: 'Publicar a reprodução completa',
    nowPartial: 'Publicado em parte: o que você digitou depois da última publicação continua privado.',
    nowVerdict: 'Todo mundo pode ler o veredito. O texto continua privado.',
    nowReplay: 'Todo mundo pode reproduzir este rastro.',
    nowPrivate: 'Privado: só você pode ler este rastro.',
    verdict: 'Publicar o veredito',
    verdictOnly: 'Só o veredito',
    verdictHint: 'As contagens, os tempos, os hashes e o status. O texto digitado e o excluído continuam privados.',
    replay: 'Publicar a reprodução completa…',
    replayHint: 'O veredito e as próprias teclas digitadas.',
    noneHint: 'Só você volta a ler este rastro.',
    unavailable: 'publicar ainda não está disponível neste servidor',
    failed: 'o rastro não foi publicado'
  },
  // ── a block read back by its owner ──
  readable: {
    title: 'O que você digitou',
    copy: 'copiar tabela',
    copyHint: 'Copiar os passos como tabela Markdown',
    copied: 'copiado',
    unreadable: 'Não é possível ler de volta as teclas deste bloco ({reason}).',
    fileMissing: 'o arquivo está faltando',
    after: 'O texto depois deste bloco',
    alreadyThere: '{count} caracteres que já estavam no texto antes deste bloco',
    wasThere: '{count} caracteres que estavam no texto antes deste bloco',
    gapNote: '⋯n⋯ marca texto que já estava ali antes deste bloco; esses caracteres não fazem parte dele.',
    // {steps}: stepCount · {events}: eventCount
    steps: 'Passo a passo ({steps} a partir de {events})',
    stepCount: '{count} passo | {count} passos',
    eventCount: '{count} evento de tecla | {count} eventos de tecla',
    colAt: 'em',
    colAction: 'ação',
    colText: 'texto',
    more: 'mostrar mais {count} de {left}',
    loading: 'lendo as teclas…'
  },
  // ── the scrubber ──
  replay: {
    play: 'reproduzir',
    pause: 'pausar',
    again: 'reproduzir do começo',
    back: 'um evento para trás',
    forward: 'um evento para a frente',
    end: 'ir para o fim',
    startText: 'o texto de onde esta versão partiu',
    beforeFirst: 'antes da primeira tecla',
    bridge: 'o texto salvo: o que os eventos não explicam fica sem origem',
    // "typed +3 at 120": what happened, the characters in and out, where
    event: '{cause} {change} em {position}'
  },
  // ── the trace under a text ──
  section: {
    title: 'digitação',
    countHint: 'blocos de digitação nas versões deste texto',
    unread: 'não foi possível ler o rastro de digitação',
    partial: 'publicado em parte',
    partialHint: 'os blocos digitados depois da última publicação são privados até o rastro ser publicado de novo',
    verdictHint: 'todo mundo pode ler as contagens, os tempos e o status; o texto digitado e o excluído continuam privados',
    replayHint: 'todo mundo pode reproduzir este rastro, com cada rascunho abandonado e cada palavra excluída',
    privateHint: 'só você pode ler este rastro'
  },
  verdict: {
    privateHint: 'há um rastro de digitação ligado a este texto; quem o escreveu não o publicou para você',
    attached: 'com rastro de digitação',
    active: '{duration} de digitação',
    late: '{count} com atraso',
    lateHint: '{count} bloco chegou ao servidor com mais de dois minutos de diferença do próprio relógio | {count} blocos chegaram ao servidor com mais de dois minutos de diferença do próprio relógio',
    noCounts: 'não se mostram contagens de um rastro que você não pode ler',
    firstKey: 'primeira tecla {when} UTC',
    lastKey: 'última tecla {when} UTC',
    length: '{count} caracteres no texto final'
  },
  version: {
    ordinal: 'versão {number} deste texto',
    created: 'esta versão foi criada {when}',
    unchanged: 'texto sem mudança (renomeado ou salvo de novo)',
    unchangedHint: 'esta versão tem o mesmo texto que a anterior: foi criada ao renomear ou salvar de novo',
    unaccounted: 'passo sem origem',
    unaccountedHint: 'o texto mudou aqui e nenhuma digitação explica a mudança',
    noTrace: 'sem rastro de digitação',
    noTraceHint: 'o texto desta versão não tem digitação por trás: conta como sem origem',
    erasedBlock: 'bloco apagado',
    binnedBlock: 'bloco na lixeira'
  },
  // ── the first-run notice ──
  notice: {
    title: 'O pathos registra o que você digita aqui.',
    text: 'Tudo o que você digita neste painel é guardado como um rastro de digitação privado. Só você pode lê-lo, e nada dele é publicado a menos que você publique. Senhas, chaves, convites e campos de login nunca são registrados. Você pode desligar ou ligar quando quiser, no chip de teclado da barra superior.',
    textDevice: 'Como visitante, o que você digita neste painel fica guardado só neste dispositivo, para que você possa pedir um relatório de digitação do seu próprio texto. Nada é armazenado no servidor. Senhas, chaves, convites e campos de login nunca são registrados. Você pode desligar ou ligar quando quiser, no chip de teclado da barra superior.',
    policy: 'O que é registrado',
    close: 'Fechar sem responder',
    closeHint: 'Fechar sem responder — a pergunta volta depois',
    failed: 'Não funcionou ({error}). Nada está sendo registrado ainda.',
    off: 'Desligar',
    on: 'Manter ligado'
  },
  // ── the header's piece ──
  piece: {
    on: 'Rastro de digitação: gravando. Abrir a seção de digitação',
    off: 'Rastro de digitação: desligado. Abrir a seção de digitação para ligar',
    waiting: 'Rastro de digitação: esperando sua resposta, nada é registrado. Abrir a seção de digitação',
    unread: 'Rastro de digitação: sem gravar',
    unreadError: 'Rastro de digitação: sem gravar ({error})',
    refused: '{count} bloco de digitação recusado pelo servidor nesta sessão | {count} blocos de digitação recusados pelo servidor nesta sessão'
  },
  // ── the panel it opens ──
  stack: {
    label: 'Rastro de digitação',
    title: 'Digitação',
    close: 'Fechar a seção de digitação',
    stateOn: 'gravando',
    stateOnHint: 'Tudo o que você digita neste painel é guardado como um rastro de digitação privado',
    stateOff: 'desligado',
    stateOffHint: 'Nada do que você digita é registrado',
    stateWaiting: 'esperando sua resposta',
    stateWaitingHint: 'Nada é registrado até você responder ao aviso',
    stateUnread: 'ainda não lido',
    stateUnreadHint: 'O estado do gravador ainda não foi lido',
    stateUnreadError: 'O estado do gravador ainda não foi lido ({error})',
    switchOff: 'Rastro de digitação: gravando. Desligar',
    switchOn: 'Rastro de digitação: desligado. Ligar',
    switchNotice: 'Ler o aviso e responder',
    switchRead: 'Ler de novo o estado do gravador',
    onSince: 'o gravador está ligado desde {when}',
    offSince: 'o gravador está desligado desde {when}',
    kept: '{count} bloco guardado neste dispositivo | {count} blocos guardados neste dispositivo',
    keptHint: 'blocos fechados, guardados neste navegador para um relatório; nada é enviado ao servidor',
    queued: '{count} bloco esperando envio | {count} blocos esperando envio',
    queuedHint: 'blocos de digitação fechados neste dispositivo que o servidor ainda não recebeu',
    refused: '{count} bloco recusado | {count} blocos recusados',
    refusedHint: 'blocos de digitação que o servidor recusou de vez nesta sessão: cada um é um bug do gravador ou um campo recusado',
    errorHint: 'a última chamada sobre o estado do gravador falhou',
    private: 'só você pode ler',
    privateHint: 'Um rastro de digitação é privado até você decidir publicá-lo',
    unread: 'não foi possível ler seus caminhos de digitação',
    empty: 'nada digitado ainda',
    unbound: 'sem elemento',
    unboundHint: 'digitação que não gerou nenhum nó: campos de busca, mensagens de conversa, rascunhos nunca salvos',
    refresh: 'Ler de novo',
    refreshLabel: 'Ler de novo os caminhos de digitação',
    grouped: 'agrupados a partir dos seus blocos',
    groupedNewest: 'agrupados a partir dos seus {seen} blocos mais novos, de {total}',
    groupedHint: 'A lista agrupada ainda não é fornecida pelo servidor: esta é feita aqui com os seus próprios blocos, sem títulos, versões nem status',
    reading: 'lendo…',
    items: '{count} item | {count} itens',
    unboundCount: '{count} sem elemento'
  },
  // ── a written item in that panel ──
  item: {
    show: 'Mostrar versões e blocos',
    hide: 'Ocultar versões e blocos',
    open: 'Abrir o rastro de digitação de {name} no visualizador lateral',
    openVersion: 'Abrir o rastro de digitação na versão {number} no visualizador lateral',
    none: 'nenhum rastro de digitação neste texto',
    missing: 'os subcaminhos ainda não podem ser lidos aqui',
    locked: 'você não tem acesso a este texto',
    unread: 'não foi possível ler os subcaminhos',
    noneToShow: 'nenhum rastro de digitação para mostrar deste texto'
  },
  // ── typing that ended in no element ──
  unbound: {
    show: 'Mostrar os blocos',
    hide: 'Ocultar os blocos',
    surface: 'digitado na superfície {surface}',
    field: 'campo {field}',
    unread: 'não foi possível ler os blocos',
    none: 'nenhum entre os {count} mais novos',
    older: '{count} anteriores',
    olderHint: 'Blocos mais antigos deste campo que não estão listados aqui: {count}'
  },
  // ── a guest's report, from the blocks kept on the device ──
  device: {
    note: 'Guardado só neste dispositivo. Peça um relatório e o servidor reproduz estes blocos uma vez: ele não armazena nada.',
    empty: 'Nada digitado ainda. Escreva um post ou um comentário e volte aqui.',
    someField: 'um campo',
    report: 'Relatório',
    reportHint: 'Reproduzir estes blocos e ler o veredito',
    reportAgain: 'Novo relatório',
    firstOnly: 'Só os primeiros {count} blocos são reproduzidos',
    blocksOf: '{count} bloco de {total} | {count} blocos de {total}',
    typed: '{count} digitados',
    pasted: '{count} colados',
    deleted: '{count} excluídos',
    fieldGone: 'o campo não está mais na página, então não há texto para comparar',
    silent: 'O servidor não respondeu. Tente de novo.',
    failed: 'Não foi possível fazer o relatório.',
    errors: {
      40340: 'Este campo nunca é registrado, então não tem relatório.',
      40341: 'Estes blocos foram digitados por outra identidade.',
      41310: 'Um destes blocos é grande demais para ser reproduzido.',
      50710: 'Você já usou os relatórios de digitação de hoje. Eles voltam amanhã.'
    }
  }
}
