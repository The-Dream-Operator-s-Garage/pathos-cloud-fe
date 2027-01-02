export default {
  action: {
    close: 'Cerrar',
    cancel: 'Cancelar',
    cancelEsc: 'Cancelar (Esc)',
    save: 'Guardar',
    saveEnter: 'Guardar (Enter)',
    sendEnter: 'Enviar (Enter)',
    create: 'Crear',
    discard: 'Descartar',
    remove: 'Quitar',
    delete: 'Eliminar',
    edit: 'Editar',
    rename: 'Renombrar',
    copy: 'Copiar',
    copied: 'Copiado',
    refresh: 'Actualizar',
    revoke: 'Revocar',
    undo: 'Deshacer',
    done: 'Listo',
    notNow: 'Ahora no',
    tryAgain: 'Reintentar',
    showMore: 'Mostrar más',
    preview: 'Vista previa',
    back: 'Atrás',
    forward: 'Adelante',
    moveUp: 'Subir',
    moveDown: 'Bajar',
    accept: 'Aceptar',
    decline: 'Rechazar',
    publish: 'Publicar',
    unpublish: 'Dejar de publicar',
    retry: 'reintentar'
  },
  word: {
    untitled: 'sin título',
    loading: 'cargando…',
    failed: 'falló',
    required: 'Obligatorio'
  },
  // sizes, after a number
  unit: { B: 'B', kB: 'kB', KB: 'KB', MB: 'MB', GB: 'GB' },
  count: {
    more: '{count} más',
    plusMore: '+{count} más | +{count} más',
    of: '{used} de {limit}'
  },
  window: {
    minimize: 'Minimizar',
    maximize: 'Maximizar',
    restoreSize: 'Restaurar tamaño'
  },
  time: {
    justNow: 'hace un momento',
    secondsAgo: 'hace {count} s',
    minutesAgo: 'hace {count} min',
    hoursAgo: 'hace {count} h',
    daysAgo: 'hace {count} d',
    future: '{date} (¿futuro?)'
  },
  error: {
    connection: 'Error de conexión',
    unknown: 'Algo salió mal'
  },
  // Text of utils/, stores/, composables/ and services/: one group a file,
  // named after it.
  labelBundles: {
    platform: '{root}: etiquetas propias de la plataforma (verificadas)',
    addedBy: 'etiquetas agregadas por {name}',
    by: '{root}: etiquetas de {name}'
  },
  madeBy: {
    all: 'todo',
    without: {
      original: 'sin originales',
      alterEgo: 'sin alter egos',
      agent: 'sin agentes',
      ghost: 'sin fantasmas',
      other: 'sin otros'
    },
    original: { word: 'original', title: 'De una persona invitada, con su propia identidad' },
    alterEgo: { word: 'alter ego', title: 'De un alter ego o de una máscara de organización' },
    agent: { word: 'agente', title: 'De un agente' },
    ghost: { word: 'fantasma', title: 'De una visita de prueba (un fantasma alojado aquí)' },
    other: { word: 'otro', title: 'De una organización u otro tipo de entidad' }
  },
  navActions: {
    // What was done at a stop of the trail, as a completed act.
    act: {
      other: 'Acción',
      VISIT: 'Visitado',
      BACK: 'Vuelta atrás',
      FORWARD: 'Paso adelante',
      CHECKPOINT: 'Marcado',
      CHECKPOINT_BACK: 'Vuelta a la marca',
      CHECKPOINT_FORWARD: 'Paso a la marca siguiente',
      INTERACT: 'Enlace seguido',
      OPEN_WINDOW: 'Ventana abierta',
      MINIMIZE_WINDOW: 'Minimizada',
      RESTORE_WINDOW: 'Restaurada',
      MAXIMIZE_WINDOW: 'Maximizada',
      CLOSE_WINDOW: 'Ventana cerrada',
      SWITCH_VIEW: 'Cambio de vista',
      OPEN_MAKER: 'Editor de publicaciones abierto',
      CLOSE_MAKER: 'Editor de publicaciones cerrado',
      OPEN_UPLOADER: 'Ventana de subidas abierta',
      CLOSE_UPLOADER: 'Ventana de subidas cerrada',
      OPEN_BUILDER: 'Editor de esquemas abierto',
      CLOSE_BUILDER: 'Editor de esquemas cerrado',
      OPEN_LABELS: 'Editor de etiquetas abierto',
      CLOSE_LABELS: 'Editor de etiquetas cerrado',
      OPEN_CAPTURE: 'Captura abierta',
      CLOSE_CAPTURE: 'Captura cerrada',
      OPEN_BUGS: 'Ventana de errores abierta',
      CLOSE_BUGS: 'Ventana de errores cerrada',
      FILE_BUG: 'Error reportado',
      CREATE_POST: 'Publicado',
      CREATE_NODE: 'Nodo creado',
      COMMENT: 'Comentado',
      FORK: 'Fork hecho',
      EDIT: 'Editado',
      SAVE_DRAFT: 'Borrador guardado',
      DISCARD_DRAFT: 'Borrador descartado',
      PROMOTE: 'Borrador publicado',
      UPLOAD: 'Subido',
      UPLOAD_IMAGE: 'Imagen subida',
      UPLOAD_VIDEO: 'Video subido',
      UPLOAD_AUDIO: 'Audio subido',
      UPLOAD_DOC: 'Documento subido',
      CREATE_NOTE: 'Nota escrita',
      CREATE_LINK: 'Enlace guardado',
      CAPTURE_PHOTO: 'Foto tomada',
      CAPTURE_VIDEO: 'Video grabado',
      CAPTURE_AUDIO: 'Nota de voz grabada',
      VERSION_NOTE: 'Versión de la nota guardada',
      NOTE_TO_POST: 'Nota convertida en publicación',
      LINK_TO_POST: 'Enlace convertido en publicación',
      NEW_DRAFT: 'Borrador iniciado',
      SKELETON_DRAFT: 'Borrador de esqueleto',
      ATTACH: 'Adjuntado',
      DELETE: 'Eliminado',
      VOTE_UP: 'Voto a favor',
      VOTE_DOWN: 'Voto en contra',
      UNVOTE: 'Voto retirado',
      POLL_VOTE: 'Voto en una votación',
      POLL_REVERSE: 'Voto de votación revertido',
      CLAIM: 'Afirmación hecha',
      CLAIM_VOTE: 'Afirmación respaldada',
      CLAIM_RETRACT: 'Afirmación retirada',
      PIN: 'Fijado',
      UNPIN: 'Desfijado',
      LABEL_ATTACH: 'Etiquetado',
      LABEL_CREATE: 'Etiqueta creada',
      LABEL_FORK: 'Fork de etiqueta',
      LABEL_SUGGEST: 'Etiqueta sugerida',
      LABEL_DELETE: 'Etiqueta eliminada',
      LABEL_RENAME: 'Etiqueta renombrada',
      LABEL_MOVE: 'Etiqueta reubicada',
      DASHBOARD_ADD: 'Agregado al panel',
      DASHBOARD_REMOVE: 'Quitado del panel',
      SKELETON_CREATE: 'Esquema creado',
      SKELETON_FORK: 'Fork de esquema',
      INSTANTIATE: 'Instancia creada',
      SLOT_SET: 'Casilla llenada',
      SLOT_CLEAR: 'Casilla vaciada',
      SLOT_DECLARE: 'Casilla declarada',
      AXIS_SET: 'Eje definido',
      ORDER_SET: 'Reordenado',
      SNAPSHOT: 'Instantánea creada',
      LOCK: 'Bloqueado',
      UNLOCK: 'Desbloqueado',
      GRANT: 'Acceso concedido',
      REVOKE: 'Acceso revocado',
      PUBLISH: 'Hecho público',
      REQUEST_ACCESS: 'Acceso solicitado',
      CHAT_START: 'Chat iniciado',
      CHAT_SEND: 'Mensaje enviado',
      ORG_CREATE: 'Organización creada',
      ORG_INVITE: 'Invitación enviada',
      ORG_JOIN: 'Ingreso a una organización',
      TRANSFER: 'DOG enviados',
      IDENTITY_SWITCH: 'Cambio de identidad'
    }
  },
  platonic: {
    line: 'entidad platónica · a cargo de {steward}; se leyó de enlaces públicos, no escribe por sí misma',
    lineOf: 'entidad platónica ({kind}) · a cargo de {steward}; se leyó de enlaces públicos, no escribe por sí misma',
    library: 'la biblioteca de DOG',
    kind: {
      person: 'persona',
      channel: 'canal',
      artist: 'artista',
      band: 'banda',
      character: 'personaje',
      organization: 'organización'
    }
  },
  roleBadges: {
    admin: 'Admin',
    member: 'Miembro',
    asAdmin: '{badge} (admin)'
  },
  typingReadable: {
    action: {
      typed: 'escrito',
      composed: 'compuesto',
      pasted: 'pegado',
      dropped: 'soltado',
      program: 'programa',
      deleted: 'borrado',
      replaced: 'reemplazado'
    },
    column: { at: 'tiempo', action: 'acción', text: 'texto' },
    earlier: '+{count} anterior | +{count} anteriores'
  },
  typingView: {
    honesty: 'Una traza de escritura, nunca un certificado: muestra lo que este navegador registró y lo que el servidor recibió, no que lo haya escrito una mano humana.',
    status: {
      complete: { word: 'completa', title: 'cada versión tiene su traza, cada bloque se reprodujo y cada reproducción terminó en el texto de la versión' },
      partial: { word: 'parcial', title: 'una parte del texto no tiene traza; nada en la traza se contradice' },
      broken: { word: 'rota', title: 'las pruebas se contradicen entre sí' },
      untraced: { word: 'sin traza', title: 'esta versión no tiene traza de escritura' }
    },
    tag: {
      typed: { word: 'escrito', title: 'escrito con el teclado' },
      composed: { word: 'compuesto', title: 'escrito mediante composición, autocorrección o dictado' },
      pasted: { word: 'pegado', title: 'pegado' },
      dropped: { word: 'soltado', title: 'arrastrado y soltado aquí' },
      program: { word: 'programa', title: 'insertado por el programa (un botón de formato, un deshacer, una reescritura)' },
      unaccounted: { word: 'sin explicar', title: 'está en el texto sin ningún evento que lo haya puesto ahí' },
      earlier: { word: 'anterior', title: 'texto del que partió esta versión' }
    },
    break: {
      untraced: 'esta versión no tiene traza de escritura',
      base: 'un bloque no parte del texto que lo precede',
      body: 'la escritura no termina en el texto de esta versión',
      erased: 'un bloque fue retirado por la identidad que lo escribió',
      binned: 'un bloque está en la papelera de la identidad que lo escribió',
      erasedForGood: 'un bloque fue borrado por la identidad que lo escribió',
      file: 'falta un archivo de eventos o está mal formado',
      sequence: 'un bloque no concuerda con la cadena que lo rodea',
      range: 'un evento llega más allá del final del texto',
      result: 'los eventos no producen el texto que declara el bloque'
    },
    reason: {
      recorderOff: 'el registro estaba apagado',
      erased: 'el bloque anterior fue borrado',
      noTrace: 'no se registró nada'
    },
    noReplay: {
      baseLocked: 'no tienes acceso a la versión anterior a esta, así que esta no se puede reproducir',
      baseMissing: 'el texto del que partió esta versión no está disponible, así que no se puede reproducir',
      noBlock: 'ningún bloque de esta versión se reproduce a partir del texto que lo precede'
    },
    count: {
      typed: '{count} escrito | {count} escritos',
      pasted: '{count} pegado | {count} pegados',
      program: '{count} del programa | {count} del programa'
    },
    verdict: {
      typed: 'del texto final, escritos con el teclado',
      composed: '{typed} escritos, {composed} de ellos mediante composición, autocorrección o dictado',
      pasted: 'del texto final, pegados o soltados',
      program: 'del texto final, insertados por el programa',
      unaccounted: 'del texto final, sin ningún evento que los haya puesto ahí'
    }
  },
  bugs: {
    failure: {
      label: 'Falla',
      title: 'Algo se rompió: qué pasó, qué esperabas y cómo se llega ahí',
      verb: 'Reportar',
      placeholder: '¿Qué pasó? ¿Qué esperabas en su lugar? Los pasos que te llevaron ahí…',
      tab: 'error'
    },
    idea: {
      label: 'Idea',
      title: 'Un arreglo o una idea, escrita como se la darías a la capa de prompts',
      verb: 'Enviar idea',
      placeholder: 'El cambio, escrito como un prompt: qué hacer, dónde va, cómo sabremos que funcionó…',
      tab: 'idea'
    }
  },
  capture: {
    tab: 'captura',
    recorder: { act: 'Grabar', title: 'Grabar una nota de voz', tab: 'voz' },
    camera: { act: 'Tomar foto', title: 'Tomar una foto o un video', tab: 'cámara' },
    notepad: { act: 'Tomar nota', title: 'Escribir una nota', tab: 'nota' },
    file: { act: 'Subir archivo', title: 'Subir archivos', tab: 'archivos' },
    link: { act: 'Agregar enlace', title: 'Agregar un enlace', tab: 'enlace' }
  },
  geo: {
    title: '¿Ubicar tus momentos?',
    message: 'pathos puede marcar lo que creas con el lugar donde estabas: un pequeño punto en el mapa de su momento. Solo se guarda tu ciudad aproximada (las coordenadas se difuminan a unos 11 km antes de salir de tu navegador).',
    share: 'Compartir mi ciudad',
    refuse: 'No, gracias'
  },
  maker: {
    commentOn: 'comentario en {kind} #{id}'
  },
  // Names saved in English, made again for the eye (utils/savedName.js).
  savedName: {
    page: {
      feed: 'Feed',
      nodes: 'Explorador de nodos',
      labels: 'Explorador de etiquetas',
      paths: 'Explorador de rutas',
      skeletons: 'Esqueletos',
      organizations: 'Organizaciones',
      files: 'Árbol de archivos'
    },
    editNode: 'Editar nodo #{id}'
  },
  entityKind: {
    USER: 'usuario',
    BOT: 'bot',
    ORGANIZATION: 'organización',
    ALTER_EGO: 'alter ego',
    COMMUNITY: 'comunidad',
    ENTITY: 'entidad',
    other: 'tipo {number}'
  },
  schemaBuilder: {
    blank: 'nuevo'
  },
  typing: {
    unreadable: 'no se pudo leer el estado del registro',
    notWritten: 'no se pudo guardar el estado del registro'
  },
  useElementCard: {
    showElement: {
      entity: 'Mostrar la entidad',
      node: 'Mostrar el nodo',
      post: 'Mostrar la publicación',
      path: 'Mostrar la ruta',
      label: 'Mostrar la etiqueta',
      skeleton: 'Mostrar el esqueleto',
      dashboard: 'Mostrar el panel',
      moment: 'Mostrar el momento',
      secret: 'Mostrar el secreto',
      link: 'Mostrar el enlace',
      element: 'Mostrar el elemento'
    },
    showSkeleton: {
      entity: 'Mostrar el esqueleto de esta entidad',
      node: 'Mostrar el esqueleto de este nodo',
      post: 'Mostrar el esqueleto de esta publicación',
      path: 'Mostrar el esqueleto de esta ruta',
      label: 'Mostrar el esqueleto de esta etiqueta',
      skeleton: 'Mostrar el esqueleto de este esqueleto',
      dashboard: 'Mostrar el esqueleto de este panel',
      moment: 'Mostrar el esqueleto de este momento',
      secret: 'Mostrar el esqueleto de este secreto',
      link: 'Mostrar el esqueleto de este enlace',
      element: 'Mostrar el esqueleto de este elemento'
    },
    openGrid: 'Abrir la cuadrícula de este esqueleto en la ventana flotante',
    openSkeleton: {
      entity: 'Mostrar el esqueleto de esta entidad en la ventana flotante',
      node: 'Mostrar el esqueleto de este nodo en la ventana flotante',
      post: 'Mostrar el esqueleto de esta publicación en la ventana flotante',
      path: 'Mostrar el esqueleto de esta ruta en la ventana flotante',
      label: 'Mostrar el esqueleto de esta etiqueta en la ventana flotante',
      skeleton: 'Mostrar el esqueleto de este esqueleto en la ventana flotante',
      dashboard: 'Mostrar el esqueleto de este panel en la ventana flotante',
      moment: 'Mostrar el esqueleto de este momento en la ventana flotante',
      secret: 'Mostrar el esqueleto de este secreto en la ventana flotante',
      link: 'Mostrar el esqueleto de este enlace en la ventana flotante',
      element: 'Mostrar el esqueleto de este elemento en la ventana flotante'
    },
    share: {
      entity: 'Compartir esta entidad en una conversación',
      node: 'Compartir este nodo en una conversación',
      post: 'Compartir esta publicación en una conversación',
      path: 'Compartir esta ruta en una conversación',
      label: 'Compartir esta etiqueta en una conversación',
      skeleton: 'Compartir este esqueleto en una conversación',
      dashboard: 'Compartir este panel en una conversación',
      moment: 'Compartir este momento en una conversación',
      secret: 'Compartir este secreto en una conversación',
      link: 'Compartir este enlace en una conversación',
      element: 'Compartir este elemento en una conversación'
    },
    open: {
      entity: 'Abrir esta entidad en la ventana flotante',
      node: 'Abrir este nodo en la ventana flotante',
      post: 'Abrir esta publicación en la ventana flotante',
      path: 'Abrir esta ruta en la ventana flotante',
      label: 'Abrir esta etiqueta en la ventana flotante',
      skeleton: 'Abrir este esqueleto en la ventana flotante',
      dashboard: 'Abrir este panel en la ventana flotante',
      moment: 'Abrir este momento en la ventana flotante',
      secret: 'Abrir este secreto en la ventana flotante',
      link: 'Abrir este enlace en la ventana flotante',
      element: 'Abrir este elemento en la ventana flotante'
    },
    comments: '{count} comentario: ver / escribir | {count} comentarios: ver / escribir',
    forks: '{count} fork: ver | {count} forks: ver'
  },
  useLinkCatch: {
    tooBig: 'supera el límite de subida de 25 MB',
    linkFailed: 'No se pudo guardar el enlace',
    invalid: 'Enlace no válido',
    fileFailed: 'No se pudo subir el archivo'
  },
  useMadeByLens: {
    keeps: 'Lente de autoría: este feed conserva {kinds}. Se guarda para todos los feeds que lees',
    open: 'Lente de autoría: conserva o quita contenido según de quién viene (originales, alter egos, agentes, fantasmas de prueba)'
  },
  usePin: {
    pin: {
      node: 'Fijar este nodo',
      post: 'Fijar esta publicación',
      label: 'Fijar esta etiqueta',
      skeleton: 'Fijar este esqueleto',
      dashboard: 'Fijar este panel',
      element: 'Fijar este elemento'
    },
    unpin: {
      node: 'Desfijar este nodo',
      post: 'Desfijar esta publicación',
      label: 'Desfijar esta etiqueta',
      skeleton: 'Desfijar este esqueleto',
      dashboard: 'Desfijar este panel',
      element: 'Desfijar este elemento'
    }
  },
  useTrash: {
    noAnswer: 'la papelera no respondió',
    restored: {
      node: 'Se restauró el nodo: está de nuevo donde estaba',
      post: 'Se restauró la publicación: está de nuevo donde estaba',
      path: 'Se restauró la ruta: está de nuevo donde estaba',
      skeleton: 'Se restauró el esqueleto: está de nuevo donde estaba',
      dashboard: 'Se restauró el panel: está de nuevo donde estaba',
      link: 'Se restauró el enlace: está de nuevo donde estaba',
      element: 'Se restauró el elemento: está de nuevo donde estaba'
    },
    thrown: 'Está en la papelera. No se borró nada.',
    thrownWith: 'Está en la papelera (con {count} parte que solo existía ahí). No se borró nada. | Está en la papelera (con {count} partes que solo existían ahí). No se borró nada.',
    restore: {
      node: 'Restaurar este nodo de la papelera',
      post: 'Restaurar esta publicación de la papelera',
      path: 'Restaurar esta ruta de la papelera',
      skeleton: 'Restaurar este esqueleto de la papelera',
      dashboard: 'Restaurar este panel de la papelera',
      link: 'Restaurar este enlace de la papelera',
      element: 'Restaurar este elemento de la papelera'
    },
    throw: {
      node: 'Tirar este nodo a la papelera (se puede restaurar)',
      post: 'Tirar esta publicación a la papelera (se puede restaurar)',
      path: 'Tirar esta ruta a la papelera (se puede restaurar)',
      skeleton: 'Tirar este esqueleto a la papelera (se puede restaurar)',
      dashboard: 'Tirar este panel a la papelera (se puede restaurar)',
      link: 'Tirar este enlace a la papelera (se puede restaurar)',
      element: 'Tirar este elemento a la papelera (se puede restaurar)'
    }
  },
  authService: {
    visitLost: 'No se pudo traer tu visita.'
  },
  packageService: {
    notABag: 'Este archivo no es una bolsa de pathos.',
    damaged: 'Esta bolsa está dañada o se modificó después de empacarla.',
    damagedAt: 'Esta bolsa está dañada o se modificó después de empacarla ({member}).',
    alive: 'Esta bolsa pertenece a una identidad que todavía existe aquí. Una bolsa restaura una que ya no está.',
    held: 'Alguien ya importó esta bolsa.',
    importing: 'Esta bolsa se está importando en este momento. Inténtalo de nuevo en un momento.',
    conflict: 'Esta bolsa entra en conflicto con contenido que ya está aquí.',
    tooLarge: 'Esta bolsa es demasiado grande para importarla aquí.',
    here: {
      plain: 'Esta bolsa cita cosas que esta instalación no tiene. No se importó nada.',
      counted: 'Esta bolsa cita cosas que esta instalación no tiene (falta {count}). No se importó nada. | Esta bolsa cita cosas que esta instalación no tiene (faltan {count}). No se importó nada.',
      named: 'Esta bolsa cita cosas que esta instalación no tiene: {names}. No se importó nada.',
      namedMore: 'Esta bolsa cita cosas que esta instalación no tiene: {names}, y {count} más. No se importó nada. | Esta bolsa cita cosas que esta instalación no tiene: {names}, y {count} más. No se importó nada.'
    },
    foreign: {
      plain: 'Esto se empacó en otra instalación de pathos y cita cosas que esta no tiene. No se importó nada.',
      counted: 'Esto se empacó en otra instalación de pathos y cita cosas que esta no tiene (falta {count}). No se importó nada. | Esto se empacó en otra instalación de pathos y cita cosas que esta no tiene (faltan {count}). No se importó nada.',
      named: 'Esto se empacó en otra instalación de pathos y cita cosas que esta no tiene: {names}. No se importó nada.',
      namedMore: 'Esto se empacó en otra instalación de pathos y cita cosas que esta no tiene: {names}, y {count} más. No se importó nada. | Esto se empacó en otra instalación de pathos y cita cosas que esta no tiene: {names}, y {count} más. No se importó nada.'
    },
    roleThere: '“{role}” de esa instalación',
    noRoom: 'Tu nivel de almacenamiento no tiene espacio para esto: agregaría {count} elemento y te quedan {left}. No se importó nada. | Tu nivel de almacenamiento no tiene espacio para esto: agregaría {count} elementos y te quedan {left}. No se importó nada.',
    budget: 'Tu propio cupo de almacenamiento es demasiado pequeño para esta bolsa.',
    storageSilent: 'Parte de este árbol se guarda en su propio almacenamiento, que no respondió. No se perdió nada: inténtalo de nuevo cuando responda.',
    secret: 'Algo en este árbol nombra un secreto, y un paquete nunca lleva uno. No se empacó nada.',
    serverFull: 'Este servidor no tiene espacio para recibir un archivo de este tamaño en este momento.',
    packing: 'Ya se está empacando una bolsa para ti. Inténtalo de nuevo en un momento.',
    ownLogin: 'Solo una persona que inició sesión con su propia cuenta puede importar una bolsa.',
    cutShort: 'La descarga se interrumpió. Inténtalo de nuevo.',
    silent: 'El servidor no respondió. Inténtalo de nuevo.',
    other: 'No se pudo hacer ({status}).'
  }
}
