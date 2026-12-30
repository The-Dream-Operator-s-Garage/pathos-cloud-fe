export default {
  // Asking before a fork. {copy} is drawn in bold: ownedPath or ownedCopy.
  fork: {
    title: {
      node: 'Hacer un fork de este nodo',
      post: 'Hacer un fork de esta publicación',
      comment: 'Hacer un fork de este comentario',
      fork: 'Hacer un fork de este fork',
      path: 'Hacer un fork de esta ruta',
      label: 'Hacer un fork de esta etiqueta',
      skeleton: 'Hacer un fork de este esqueleto',
      link: 'Hacer un fork de este enlace',
      moment: 'Hacer un fork de este momento',
      secret: 'Hacer un fork de este secreto',
      entity: 'Hacer un fork de esta entidad',
      element: 'Hacer un fork de este elemento'
    },
    ownedPath: 'ruta tuya',
    ownedCopy: 'copia tuya',
    pathText: 'Se creará una nueva {copy}: el título se copia como punto de partida y se comparte la cadena de enlaces de base, así que ves los mismos pasos. Los comentarios, los votos y los adjuntos de tu fork son independientes del original.',
    pathHint: 'Al confirmar llegas a tu fork. Puedes renombrarlo, adjuntarle cosas o comentarlo sin afectar la ruta de origen.',
    text: 'Se creará una nueva {copy}: hereda el contenido actual como punto de partida. Los comentarios y los subforks vienen con ella, marcados como heredados. Los votos empiezan en cero.',
    hint: 'Al confirmar llegas a tu fork. Edita ahí su contenido: cada vez que guardas se crea una versión nueva, encadenada al nodo heredado.',
    cancel: 'cancelar',
    confirm: 'Hacer fork',
    busy: 'haciendo el fork…'
  },
  card: {
    kind: 'Un nodo de tipo {type}',
    edit: 'Editar este nodo'
  },
  mini: {
    untitled: 'Nodo #{id}',
    embed: 'Contenido incrustado'
  },
  body: {
    empty: '(sin contenido)',
    withheld: 'texto retenido: no pasó la revisión de integridad',
    openReport: 'abrir el reporte de Talavero'
  },
  file: {
    name: 'archivo .{ext}',
    image: 'imagen .{ext}',
    imageAlt: 'imagen del nodo .{ext}',
    missing: 'El archivo de este nodo no está en el disco ({address}).'
  },
  editor: {
    live: 'En vivo',
    raw: 'Código',
    words: '{count} palabra | {count} palabras',
    chars: '{count} carácter | {count} caracteres',
    placeholder: 'Escribe en markdown…',
    bold: 'Negrita',
    italic: 'Cursiva',
    inlineCode: 'Código en línea',
    codeBlock: 'Bloque de código',
    bullets: 'Lista con viñetas',
    numbers: 'Lista numerada',
    quote: 'Cita',
    link: 'Enlace',
    divider: 'Separador',
    table: 'Tabla / esqueleto: las claves son etiquetas, las celdas son contenido'
  },
  // What a node came out of.
  origin: {
    head: 'Origen',
    original: 'Creado desde cero',
    forkedFrom: 'fork de',
    commentOn: 'comentario en',
    openSource: 'Abrir el nodo de origen',
    openPost: 'Abrir la publicación comentada',
    openNode: 'Abrir el nodo comentado'
  }
}
