export default {
  // The per-kind search bars, and the copied element every search bar offers.
  search: {
    clipboard: 'En tu portapapeles',
    find: {
      posts: 'Busca una publicación…',
      entities: 'Busca a alguien…',
      labels: 'Busca una etiqueta…',
      nodes: 'Busca un nodo…',
      paths: 'Busca una ruta…',
      skeletons: 'Busca un esquema…',
      moments: 'Busca un momento…',
      links: 'Busca un enlace…'
    }
  },
  // One fact on a card's foot or beside a grant.
  fact: {
    by: 'de {name}'
  },
  // The words before the thing an element came out of: "Comment on <chip>".
  origin: {
    commentOn: 'Comentario en',
    forkOf: 'Fork de'
  },
  // Who can read an element.
  access: {
    who: 'quién puede leer esto',
    public: 'público: el mundo está en la ruta',
    history: 'historial de permisos: la ruta ACCESS en la cadena',
    world: 'el mundo',
    unpublish: 'Dejar de publicar: quitar al mundo de la ruta',
    revoke: 'Revocar a {name}',
    revokeGrant: 'Revocar este permiso',
    onlyYou: 'Solo tú: este elemento no tiene permisos registrados.'
  },
  // A private element, and asking its owner for access.
  locked: {
    address: 'elemento privado',
    title: 'Elemento privado',
    guard: 'Talavero, el pulpo de porcelana, cuida un elemento privado',
    guardThis: 'Talavero, el pulpo de porcelana, cuida este elemento privado',
    text: 'No tienes acceso a este elemento. Si de verdad quieres ver su contenido, pide permiso a quien le pertenece.',
    note: 'Puedes ver el hash de este elemento, pero su contenido no es tuyo. Pide acceso a quien le pertenece.',
    request: 'Pedir acceso',
    why: '¿Por qué necesitas acceso? (mensaje opcional)',
    send: 'Pedir permiso',
    sent: 'Solicitud enviada: tu mensaje llegó junto con una votación de acceso.',
    pending: 'Ya pediste acceso: tu mensaje llegó y la votación está pendiente.',
    noChannel: 'Las solicitudes llegarán con los chats: por ahora, pide acceso directamente a quien le pertenece.',
    failed: 'No se pudo enviar la solicitud'
  },
  // Who, for whom and when, under a card's head.
  byline: {
    openProfile: '{name}: abrir perfil',
    openTheProfile: '{name}: abrir el perfil',
    openOrganization: '{name}: abrir la organización',
    openSeatOrganization: '{name}: se publicó desde este puesto; abrir la organización',
    openMoment: '{when}: abrir el momento'
  },
  foot: {
    copyAddress: 'Copiar la dirección en la pathchain',
    addressCopied: 'Dirección copiada'
  },
  // An element's address, recomputed and read out.
  inspection: {
    recomputes: 'la dirección recalculada es',
    recomputation: 'recálculo',
    binds: 'la dirección compromete',
    excludes: 'NO compromete',
    notDerivable: 'no se puede derivar, por diseño: {reason}',
    covers: 'la firma cubre',
    fields: 'campos firmados',
    signature: 'firma',
    holds: 'se sostiene: la dirección coincide con su momento y su autoría',
    contradicted: 'CONTRADICHA: la dirección no coincide',
    noProtobuf: 'no disponible (no hay protobuf para recalcular)',
    valid: 'válida',
    invalid: 'NO VÁLIDA',
    invalidWhy: 'NO VÁLIDA: {reason}',
    unsigned: 'sin firma (elemento anterior a las firmas: solo el servidor responde por él)',
    unavailable: 'no disponible'
  },
  // A file whose author keeps it on their own storage.
  held: {
    title: 'Guardado en otro lugar',
    revoked: 'Quien lo creó lo guarda en su propio almacenamiento y le quitó el acceso a este servidor. Se verá de nuevo si lo vuelve a vincular.',
    unreachable: 'Quien lo creó lo guarda en su propio almacenamiento, que no responde en este momento.',
    checksum: 'Quien lo creó lo guarda en su propio almacenamiento, y lo que hay ahí ahora no es lo que se registró. No se muestra.',
    missing: 'Quien lo creó lo guarda en su propio almacenamiento, y ya no está ahí.',
    unlinked: 'Quien lo creó lo guardaba en su propio almacenamiento, que ya no está vinculado.',
    unread: 'Quien lo creó lo guarda en su propio almacenamiento. No se pudo leer en este momento.'
  },
  // A pasted address or file the editor offers to add as an element.
  catch: {
    use: 'Usarlo',
    useHint: 'Poner aquí el minivisor del nodo #{id}: no se crea nada nuevo',
    addLink: 'Agregar enlace',
    addFile: 'Agregar archivo',
    keepText: 'Dejarlo como texto simple',
    leaveFile: 'No incluir el archivo',
    existing: 'ya está en tu pathchain · nodo #{id}',
    existingWhat: '{what}: ya está en tu pathchain · nodo #{id}',
    link: '¿agregarlo con su minivisor?',
    linkWhat: '{what}: ¿agregarlo con su minivisor?',
    file: '{what}: ¿agregarlo a tu pathchain?',
    // {kind}: the word for the element found (vocab.kind)
    undo: 'Deshacer',
    embed: 'Insertar',
    found: '{kind}: ¿insertarlo con su minivisor?',
    embedded: '{kind}: insertado'
  },
  // The markdown editors (components/editor).
  editor: {
    bar: 'Formato del texto',
    write: 'Escribir',
    preview: 'Vista previa',
    refControls: 'Cómo se muestra esta referencia',
    asMini: 'Minivisor',
    asPill: 'Ficha',
    refRemove: 'Quitar esta referencia',
    lost: 'Se quitó de este texto una referencia cuyo elemento ya no existe | Se quitaron de este texto {count} referencias cuyos elementos ya no existen',
    saveVersion: 'Guardar nueva versión',
    saving: 'Guardando…',
    draftKept: 'Borrador guardado',
    draftTooLong: 'Demasiado largo para guardarse como borrador: guárdalo antes de salir',
    loadFailed: 'No se pudo abrir el texto',
    saveFailed: 'No se pudo guardar la nueva versión'
  },
  // The verdict light on a chip.
  integrity: {
    chained: 'encadenado a la pathchain ({origin}): el valor es un hecho de la propia cadena, derivado de nuevo y verificado',
    contradicted: 'cadena contradicha ({origin}): la cadena dice {expected}, el registro tiene {actual}',
    nothing: 'nada',
    verified: 'prueba verificada',
    verifiedFile: 'prueba verificada: el archivo de la cadena existe y se puede decodificar (este tipo no se firma)',
    check: 'integridad',
    violatedReport: 'integridad alterada: {check}; haz clic para ver el reporte de Talavero',
    violatedNoReport: 'integridad alterada: {check}; reporte no disponible'
  },
  chip: {
    locked: 'Elemento privado: haz clic para pedir acceso',
    claim: 'afirmación · {status}',
    openWindow: {
      entity: 'abrir esta entidad en una ventana flotante',
      node: 'abrir este nodo en una ventana flotante',
      post: 'abrir esta publicación en una ventana flotante',
      path: 'abrir esta ruta en una ventana flotante',
      label: 'abrir esta etiqueta en una ventana flotante',
      skeleton: 'abrir este esqueleto en una ventana flotante',
      dashboard: 'abrir este panel en una ventana flotante',
      moment: 'abrir este momento en una ventana flotante',
      pioneer: 'abrir este pionero en una ventana flotante',
      secret: 'abrir este secreto en una ventana flotante',
      link: 'abrir este enlace en una ventana flotante',
      action: 'abrir esta acción en una ventana flotante',
      element: 'abrir este elemento en una ventana flotante'
    }
  },
  // A mini's head.
  mini: {
    hashCopied: 'hash copiado',
    copyHash: {
      entity: 'copiar el hash completo de la entidad',
      node: 'copiar el hash completo del nodo',
      post: 'copiar el hash completo de la publicación',
      path: 'copiar el hash completo de la ruta',
      label: 'copiar el hash completo de la etiqueta',
      skeleton: 'copiar el hash completo del esqueleto',
      dashboard: 'copiar el hash completo del panel',
      moment: 'copiar el hash completo del momento',
      pioneer: 'copiar el hash completo del pionero',
      secret: 'copiar el hash completo del secreto',
      link: 'copiar el hash completo del enlace',
      action: 'copiar el hash completo de la acción',
      element: 'copiar el hash completo del elemento'
    },
    showLabels: 'mostrar la etiqueta ({count}) | mostrar las etiquetas ({count})',
    hideLabels: 'ocultar las etiquetas',
    openWindow: 'abrir en una ventana flotante'
  },
  votes: {
    upVotes: 'votos a favor',
    downVotes: 'votos en contra',
    thumbUp: 'Pulgar arriba',
    thumbDown: 'Pulgar abajo',
    takeBackThumbUp: 'Quitar tu pulgar arriba',
    takeBackThumbDown: 'Quitar tu pulgar abajo',
    voteUp: 'Votar a favor',
    voteDown: 'Votar en contra',
    takeBackUp: 'Retirar tu voto a favor',
    takeBackDown: 'Retirar tu voto en contra',
    up: '{count} a favor | {count} a favor',
    down: '{count} en contra | {count} en contra',
    youUp: 'votaste a favor',
    youDown: 'votaste en contra'
  },
  // Does an element's story on the chain hold?
  provenance: {
    verifying: 'verificando',
    verified: 'cadena verificada',
    broken: 'cadena rota',
    unsigned: 'sin firma',
    verifiedTitle: 'Tiene la firma de quien lo creó y todas las comprobaciones cruzadas se sostienen: haz clic para descargar el paquete y verificarlo por tu cuenta, sin conexión',
    missingFile: 'el archivo de la cadena falta o no se puede leer',
    crossCheck: 'falló una comprobación cruzada',
    brokenTitle: 'La historia de este elemento en la cadena no se sostiene ({why})',
    unsignedTitle: 'Se creó antes de que hubiera firmas: es coherente, pero solo el servidor responde por él'
  },
  refs: {
    structure: 'Abrir la estructura (visor de esqueletos)',
    content: 'Abrir el contenido (visor de publicaciones)'
  },
  toggle: {
    manual: 'manual',
    on: '{name}: encendido',
    off: '{name}: apagado'
  },
  // A web page or a player shown inside a node.
  embed: {
    back: 'atrás',
    forward: 'adelante',
    unavailable: 'página no disponible',
    openTab: 'abrirla en otra pestaña',
    failed: 'no se pudo avanzar'
  },
  // The floating window of one element.
  window: {
    minimize: 'Minimizar a la franja superior',
    fullScreen: 'Pantalla completa',
    openSide: {
      entity: 'Abrir esta entidad en el visor lateral',
      node: 'Abrir este nodo en el visor lateral',
      post: 'Abrir esta publicación en el visor lateral',
      path: 'Abrir esta ruta en el visor lateral',
      label: 'Abrir esta etiqueta en el visor lateral',
      skeleton: 'Abrir este esqueleto en el visor lateral',
      dashboard: 'Abrir este panel en el visor lateral',
      moment: 'Abrir este momento en el visor lateral',
      secret: 'Abrir este secreto en el visor lateral',
      link: 'Abrir este enlace en el visor lateral',
      element: 'Abrir este elemento en el visor lateral'
    },
    copyLink: 'Copiar enlace',
    linkCopied: 'Enlace copiado',
    copyPath: 'Copiar la ruta en la pathchain',
    pathCopied: 'Ruta copiada',
    unpin: 'Desfijar',
    commentSkeleton: 'Comentar este esqueleto',
    fork: 'Fork: una copia de trabajo con tus propias claves',
    forking: 'Haciendo el fork…',
    share: 'Compartir en una conversación',
    shareSeal: 'Compartir en una conversación: antes sella una instantánea',
    seal: 'Sellar una versión: una instantánea congelada que aparece entre las versiones',
    sealing: 'Sellando…',
    versions: 'Versiones: instantáneas selladas de este esqueleto',
    versionsHead: 'versiones selladas',
    versionsNone: '(ninguna sellada todavía)',
    openVersion: 'abrir {address}',
    keepGoing: 'Seguir adelante',
    signIn: 'Iniciar sesión',
    skeleton: 'Esqueleto',
    skeletonOf: 'Esqueleto de {name}',
    showProfileSkeleton: 'Mostrar el esqueleto del perfil',
    showSkeleton: 'Mostrar el esqueleto',
    showPost: 'Mostrar la publicación',
    showVisits: 'Mostrar las visitas',
    showEntity: 'Mostrar la entidad',
    showElement: 'Mostrar el elemento'
  }
}
