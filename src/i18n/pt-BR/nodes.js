export default {
  // Asking before a fork. {copy} is drawn in bold: ownedPath or ownedCopy.
  fork: {
    title: {
      node: 'Fork deste nó',
      post: 'Fork deste post',
      comment: 'Fork deste comentário',
      fork: 'Fork deste fork',
      path: 'Fork deste caminho',
      label: 'Fork desta etiqueta',
      skeleton: 'Fork deste esqueleto',
      link: 'Fork deste link',
      moment: 'Fork deste momento',
      secret: 'Fork deste segredo',
      entity: 'Fork desta entidade',
      element: 'Fork deste elemento'
    },
    ownedPath: 'caminho só seu',
    ownedCopy: 'cópia só sua',
    pathText: 'Será criado para você um {copy} — o título é copiado como ponto de partida e a cadeia de links por baixo é compartilhada, então você vê os mesmos passos. Os comentários, votos e anexos do seu fork são independentes do original.',
    pathHint: 'Ao confirmar, você vai para o seu fork. Renomeie, anexe coisas ou converse sobre ele sem afetar o caminho de origem.',
    text: 'Será criada para você uma {copy} — o conteúdo atual é herdado como ponto de partida. Comentários e subforks vêm junto, marcados como herdados. Os votos começam em zero.',
    hint: 'Ao confirmar, você vai para o seu fork. Edite o conteúdo por lá — cada vez que você salva, cria uma nova versão encadeada ao nó herdado.',
    cancel: 'cancelar',
    confirm: 'Confirmar fork',
    busy: 'fazendo o fork…'
  },
  card: {
    kind: 'Um nó do tipo {type}',
    edit: 'Editar este nó'
  },
  mini: {
    untitled: 'Nó #{id}',
    embed: 'Incorporado'
  },
  body: {
    empty: '(sem conteúdo)',
    withheld: 'corpo retido — a verificação de integridade falhou',
    openReport: 'abrir o relatório do Talavero'
  },
  file: {
    name: 'arquivo .{ext}',
    image: 'imagem .{ext}',
    imageAlt: 'imagem do nó .{ext}',
    missing: 'O arquivo por trás deste nó não está no disco ({address}).'
  },
  editor: {
    live: 'Visual',
    raw: 'Código',
    words: '{count} palavra | {count} palavras',
    chars: '{count} caractere | {count} caracteres',
    placeholder: 'Escreva em markdown…',
    bold: 'Negrito',
    italic: 'Itálico',
    inlineCode: 'Código no texto',
    codeBlock: 'Bloco de código',
    bullets: 'Lista com marcadores',
    numbers: 'Lista numerada',
    quote: 'Citação',
    link: 'Link',
    divider: 'Divisória',
    table: 'Tabela / esqueleto — as chaves são etiquetas, as células são conteúdo'
  },
  // What a node came out of.
  origin: {
    head: 'Origem',
    original: 'Criado do zero',
    forkedFrom: 'fork de',
    commentOn: 'comentário em',
    openSource: 'Abrir o nó de origem',
    openPost: 'Abrir o post comentado',
    openNode: 'Abrir o nó comentado'
  }
}
