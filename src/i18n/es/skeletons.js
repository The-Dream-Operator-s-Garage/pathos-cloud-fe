export default {
  // The grid of keys and values.
  table: {
    noKeys: '(sin claves)',
    renameKey: 'renombrar {name}: elegir otra etiqueta',
    removeKey: 'quitar la clave {name}',
    renameHead: 'cambiar {name} por una etiqueta existente',
    cancel: 'cancelar',
    addKey: 'clave',
    addKeyHint: 'agregar una clave (una etiqueta existente)',
    addKeyHead: 'agregar una clave: elige una etiqueta existente',
    cellPlaceholder: 'texto, o pega una referencia [[pathos:…]]',
    cycle: 'ya está abierto arriba: un ciclo',
    replace: 'reemplazar esta referencia',
    unfold: 'desplegar este esqueleto',
    dropHere: 'suelta un esqueleto aquí',
    dropToAdd: 'suelta un esqueleto para agregarlo',
    emptyList: '(lista vacía)',
    withheld: 'retenido',
    tapToSet: 'toca para llenar',
    unbound: 'sin valor',
    axisCol: 'col',
    axisRow: 'fila',
    flipToRow: 'claves en la primera columna: pasarlas a la fila de arriba',
    flipToColumn: 'claves en la fila de arriba: pasarlas a la primera columna',
    flipToRowView: 'claves en la primera columna: pasarlas a la fila de arriba (solo en este visor; el eje guardado no cambia)',
    flipToColumnView: 'claves en la fila de arriba: pasarlas a la primera columna (solo en este visor; el eje guardado no cambia)',
    putBack: 'devolver {name}',
    undoRemove: 'deshacer: se quitó {name}',
    accepts: 'acepta {kind}',
    anyContent: 'cualquier contenido',
    keyTools: '⇄ renombrar (elegir otra etiqueta) · × quitar · arrastrar para reordenar'
  },
  layout: {
    vertical: 'Disponer el esqueleto en vertical: claves en la primera columna, listas como columnas',
    horizontal: 'Disponer el esqueleto en horizontal: claves arriba, listas de izquierda a derecha',
    verticalShort: 'Disponer el esqueleto en vertical: claves en la primera columna',
    horizontalShort: 'Disponer el esqueleto en horizontal: claves arriba'
  },
  // Who may write a field, and whether a whole skeleton is locked.
  lock: {
    locked: 'bloqueado: este campo lo escribe la plataforma, no una mano',
    unlocked: 'desbloqueado: este campo lo edita la entidad a la que pertenece',
    chained: 'encadenado a la pathchain ({origin})',
    chainedOk: 'encadenado a la pathchain ({origin}), verificado: el valor es un hecho de la propia cadena',
    chainedViolated: 'encadenado a la pathchain ({origin}), CONTRADICHO: la cadena dice {expected}, el registro tiene {actual}',
    chainedUnbound: 'encadenado a la pathchain ({origin}), aún sin valor; la cadena dice {expected}',
    chainedUnreadable: 'encadenado a la pathchain ({origin}), origen ilegible',
    chainedUnreadableWhy: 'encadenado a la pathchain ({origin}), origen ilegible: {reason}',
    cycle: '{state}; haz clic para pasar de desbloqueado → bloqueado → encadenado',
    unproven: 'Bloqueo sin probar: el nodo LOCK fue alterado; consulta el incidente de integridad',
    sealed: 'Una versión sellada: los sellos no se abren nunca; haz un fork para trabajar en una copia',
    isLocked: 'Bloqueado',
    unlock: 'Bloqueado: haz clic para desbloquearlo',
    lock: 'Desbloqueado: haz clic para bloquearlo (congela claves y celdas)',
    asked: 'Se lo preguntamos a quien administra tu identidad: el cambio se hace cuando apruebe la votación; entonces vuelve a hacer clic.',
    askedInChat: 'Se lo preguntamos a quien administra tu identidad: el cambio se hace cuando se apruebe la votación en su conversación contigo; entonces vuelve a hacer clic.',
    wordLocked: 'bloqueado',
    wordSealed: 'sellado',
    wordSealedVersion: 'versión sellada',
    wordUnproven: 'sin probar',
    wordLockUnproven: 'bloqueo sin probar'
  },
  // Asking which fact of the chain a field is derived from. The words owner,
  // moment, ancestor and the dotted forms are typed as they are.
  chain: {
    title: 'Encadenar {name} a la pathchain',
    message: 'La expresión de origen de la que la plataforma deriva este campo: owner · moment · ancestor, un paso más allá (owner.ancestor, owner.moment) o el elemento de un campo vecino (TARGET.owner, MEMBER.moment).',
    confirm: 'Encadenar'
  },
  integrity: {
    verified: 'prueba verificada: la columna y todos los vínculos de claves vigentes',
    violated: 'integridad alterada: {check}',
    checkOn: '{check} en {element}'
  },
  card: {
    untitled: 'Esqueleto #{id}',
    instanceOf: 'Instancia de',
    keys: '{count} clave | {count} claves',
    withheld: 'claves retenidas',
    withheldWhy: 'claves retenidas: no pasaron la revisión de integridad',
    schemaId: 'esquema #{id}',
    schemaIdLocked: 'esquema #{id} (claves bloqueadas)',
    axis: 'eje {axis}'
  },
  mini: {
    addressCopied: 'dirección copiada',
    copyAddress: 'copiar la dirección completa del esqueleto',
    schemaBadge: 'ESQUEMA',
    schema: 'esquema',
    skeleton: 'esqueleto',
    instanceOf: 'instancia de {name}',
    renameHint: 'doble clic para renombrar'
  },
  // Filling an instance's fields.
  editor: {
    fields: 'Campo ({count}) | Campos ({count})',
    hint: 'haz clic en un valor para editarlo: escribe, o arrastra / elige un elemento a la derecha',
    field: 'Campo',
    accepts: 'Acepta',
    content: 'Contenido',
    any: 'cualquiera',
    editText: 'Editar texto',
    pickDate: 'Elegir una fecha',
    clear: 'Vaciar',
    chainFills: 'sin valor: lo llena la cadena',
    platformFills: 'sin valor: lo llena la plataforma',
    dateHint: 'haz clic para elegir una fecha, o suelta / elige un momento',
    typeHint: 'haz clic para escribir, o suelta / elige un elemento',
    dropHint: {
      entity: 'suelta o elige una entidad',
      node: 'suelta o elige un nodo',
      post: 'suelta o elige una publicación',
      path: 'suelta o elige una ruta',
      label: 'suelta o elige una etiqueta',
      skeleton: 'suelta o elige un esqueleto',
      dashboard: 'suelta o elige un panel',
      moment: 'suelta o elige un momento',
      secret: 'suelta o elige un secreto',
      link: 'suelta o elige un enlace',
      element: 'suelta o elige un elemento'
    },
    populate: 'Llenar',
    upload: 'Subir',
    uploadHint: 'Subir un archivo / guardar un enlace / escribir un nodo',
    buildPost: 'Publicación',
    buildPostHint: 'Escribir una publicación',
    fresh: 'Recién creado: arrástralo a un campo o elígelo',
    selectFirst: 'Elige primero un campo (haz clic en una fila)',
    isChained: '{name} está encadenado a la pathchain ({origin}): se deriva, nunca se llena a mano',
    isLocked: '{name} está bloqueado: lo escribe la plataforma',
    refuses: '{name} acepta {kind}, no {given}'
  },
  instances: {
    none: 'sin instancias',
    dig: 'Entrar en las instancias de esta instancia',
    more: '+ {count} más… | + {count} más…',
    // Ages on a narrow row: as short as the language allows.
    minutes: '{count} min | {count} min',
    hours: '{count} h | {count} h',
    days: '{count} d | {count} d'
  },
  squares: {
    template: 'plantilla / origen'
  },
  // The panel beside the list: what one skeleton holds.
  usages: {
    head: 'Estructura',
    open: 'abrir',
    openHint: 'Abrir la vista completa de la estructura',
    empty: 'Elige un esqueleto para ver lo que contiene.',
    identity: 'identidad',
    slots: 'casillas',
    labels: 'etiquetas',
    unbound: '(sin valor)',
    origin: 'origen / plantilla',
    instanceOf: 'instancia de #{id}'
  },
  error: {
    lockFlip: 'No se pudo cambiar el bloqueo',
    rename: 'No se pudo renombrar',
    axis: 'No se pudo guardar el eje',
    lock: 'No se pudo cambiar el bloqueo',
    changeKey: 'No se pudo cambiar la clave',
    removeKey: 'No se pudo quitar la clave',
    putBack: 'No se pudo devolver la clave',
    reorder: 'No se pudo reordenar',
    save: 'No se pudo guardar',
    addToList: 'No se pudo agregar a la lista',
    remove: 'No se pudo quitar',
    moment: 'No se pudo crear el momento'
  },
  // A merged pull request, drawn as a card.
  pullRequest: {
    noRepo: 'repositorio desconocido',
    untitled: '(pull request sin título)'
  }
}
