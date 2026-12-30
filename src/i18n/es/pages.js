export default {
  // ConnectPage: an application asks for an account
  connect: {
    head: 'conectar',
    gets: 'Recibe',
    name: 'Tu nombre',
    work: 'Lo que creas ahí',
    approve: 'Conectar',
    linkGoogle: 'Vincular Google',
    otherAccount: 'Usar otra cuenta',
    over: {
      gone: 'Esta solicitud no está disponible.',
      framed: 'Abre esta página en su propia pestaña.',
      away: 'pathos.cloud no respondió. Recarga la página para intentarlo de nuevo.'
    },
    obstacle: {
      google: 'Vincula Google primero. Una copia de lo que creas va a tu Drive.',
      seat: 'Esta cuenta ya está en su equipo.'
    },
    changed: 'Ahora hay otra cuenta con la sesión iniciada.',
    failed: 'No funcionó. Inténtalo de nuevo.',
    googleAway: 'Google no está disponible en este momento.'
  },
  // ErrorNotFound
  notFound: {
    art: 'Talavero, el pulpo de porcelana, cuida una ruta que no existe',
    text: 'Esa ruta no está en la pathchain. Talavero buscó por todas partes: lo que buscas nunca se creó, o su dirección está mal escrita.',
    back: 'Volver al feed'
  },
  // FeedPage
  feed: {
    expand: 'Desplegar el feed',
    collapse: 'Plegar el feed',
    resize: 'Arrastra para cambiar el tamaño del feed: la barra es la manija'
  },
  // FileTreePage
  files: {
    title: 'Árbol de archivos',
    browseAll: 'ver todo',
    mine: 'mi subárbol',
    reload: 'recargar',
    entity: 'entidad #{id}',
    you: 'tú',
    all: 'todos los archivos',
    allHint: 'registros compartidos + un subárbol por entidad',
    owner: 'subárbol de una entidad',
    loading: 'cargando el árbol…',
    empty: 'Aún no hay carpeta de archivos.',
    loadFailed: 'no se pudo cargar',
    treeFailed: 'no se pudo cargar el árbol'
  },
  // LabelExplorerPage
  labels: {
    title: 'Etiquetas',
    search: 'Buscar etiquetas...',
    results: 'Resultados: haz clic para llegar a la etiqueta',
    system: 'Etiquetas del sistema: entra en un cuadro para ver su descendencia',
    unread: 'No se pudieron cargar las etiquetas: {reason}',
    unknownError: 'error desconocido',
    empty: 'Aún no hay etiquetas del sistema. Ejecuta el script de datos iniciales:'
  },
  // LegalPage: the words round a document in English; round a Spanish one the
  // page speaks Spanish by itself
  legal: {
    nav: 'Documentos legales',
    privacy: 'privacidad',
    terms: 'términos',
    assistance: 'asistencia',
    unavailable: 'Esta página no está disponible por ahora. Escribe a {address}',
    receipt: 'leído en vivo de una nota firmada por {author}',
    version: 'versión {hash}',
    appSection: 'esta sección es parte de la aplicación, no de la nota firmada de arriba'
  },
  // NodeEditPage
  nodeEdit: {
    back: 'Volver al visor',
    editing: 'Edición',
    notFound: 'No se encontró el nodo.',
    notYours: 'Solo puedes editar nodos tuyos.',
    view: 'Ver nodo',
    saved: 'Guardado.',
    saveFailed: 'No se pudo guardar',
    error: 'Error'
  },
  // NodeExplorerPage
  nodes: {
    title: 'Nodos',
    search: 'Buscar contenido...'
  },
  // SkeletonExplorerPage
  skeletons: {
    title: 'Esqueletos',
    filter: 'Filtrar esqueletos...',
    roots: 'Plantillas y directorios: entra en un cuadro para ver sus instancias',
    empty: 'Aún no hay esqueletos. Ejecuta los scripts de datos iniciales:'
  },
  // OrgDetailPage
  org: {
    members: '{count} miembro | {count} miembros',
    subOf: 'suborganización de {name}',
    acting: 'en uso',
    wear: 'Ponerme la máscara',
    wearFailed: 'no se pudo cambiar',
    nowActing: 'Ahora actúas como {name}',
    locked: 'La vida interna de {name} pertenece a sus miembros.',
    lockedHint: 'Se entra por invitación: un miembro puede enviarte una por chat o compartirte un secreto de ingreso.',
    missing: 'No existe esa organización.',
    tree: 'árbol de decisiones',
    subs: 'suborganizaciones',
    subsEmpty: 'Aún no hay suborganizaciones.',
    subNew: 'Nueva suborganización',
    subName: 'Nombre de la suborganización',
    subLead: 'A cargo de (máscara)',
    subFailed: 'no se pudo crear',
    rules: 'reglas',
    rulesEmpty: 'Aún no hay reglas encadenadas: publica como la organización y luego encadena aquí la publicación.',
    resources: 'árbol de recursos',
    resourcesEmpty: 'Aún no se ha compartido nada.',
    share: 'compartir algo',
    shareHint: 'Elige un elemento tuyo: se da acceso a la organización y a la máscara de cada miembro, y queda en el árbol de recursos.',
    shared: 'Compartido: {count} máscara tiene acceso. | Compartido: {count} máscaras tienen acceso.',
    shareFailed: 'no se pudo compartir',
    invite: 'invitar a una entidad',
    inviteFind: 'Buscar una entidad…',
    inviteRole: 'Título del rol (libre, p. ej. “VP de Brujería y Propaganda”)',
    inviteReports: 'Responde a (máscara)',
    inviteAdmin: 'Puesto de admin',
    inviteMessage: 'Mensaje (va en el chat de la invitación)',
    inviteSend: 'Enviar invitación',
    inviteSent: 'Invitación enviada: la verá en su chat.',
    inviteSentTo: 'Invitación enviada a {name}: la verá en su chat.',
    inviteFailed: 'no se pudo invitar'
  },
  // OrganizationsPage
  orgs: {
    title: 'Organizaciones',
    // to found (create) one
    found: 'Fundar una organización',
    foundConfirm: 'Fundarla',
    foundFailed: 'no se pudo crear',
    new: 'nueva organización',
    name: 'Nombre',
    roleTitle: 'Título de tu rol',
    about: 'Descripción (opcional)',
    invitations: 'invitaciones',
    inviteRole: 'como “{title}”',
    inviteFrom: 'de {name}',
    accepted: 'Ya estás dentro: tu máscara está lista.',
    acceptFailed: 'no se pudo aceptar',
    mine: 'mis organizaciones',
    mineEmpty: 'Aún no perteneces a ninguna organización: funda una arriba o usa abajo un secreto de ingreso.',
    admin: 'admin',
    join: 'unirme con un secreto',
    joinHint: '¿Te compartieron el secreto de ingreso de una organización? Úsalo aquí: tu máscara se crea al instante.',
    joinSecret: 'Secreto de ingreso (hash)',
    joinSubmit: 'Unirme',
    joined: 'Ya eres miembro: tu máscara está lista.',
    joinFailed: 'no se pudo entrar'
  }
}
