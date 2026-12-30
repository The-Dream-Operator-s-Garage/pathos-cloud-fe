export default {
  untitled: '(sin título)',
  untitledBoard: '(panel sin título)',
  slots: '{count} casilla | {count} casillas',
  depth: 'profundidad {depth}',
  by: 'de {name}',
  instanceOf: 'instancia de {name}',
  cuentista: {
    about: 'cuenta números y cuenta historias',
    ask: 'pregunta sobre este panel…',
    empty: 'Aún no hay nada: pregunta por las tablas de este panel.',
    placeholder: 'Pregunta o di qué cambiar; suelta elementos aquí para dar contexto',
    send: 'Preguntar a Cuentista (le da acceso a las referencias del panel)',
    absent: 'Cuentista no está instalado en este mundo.',
    sendFailed: 'no se pudo enviar'
  },
  board: {
    nameTitle: 'El nombre del panel, guardado en el esqueleto: presiona Enter o sal del campo',
    hint: 'divide una casilla · arrastra el borde de una división · suelta elementos',
    saveTemplate: 'Guardar como plantilla',
    saveTemplateTitle: 'Guardar esta disposición como plantilla: un componente por casilla, con el mismo árbol de divisiones',
    saveTemplateNote: 'El nombre del esquema: un componente por casilla, con esta disposición.',
    unreadable: 'este panel no se puede leer aquí',
    layoutFailed: 'la disposición no se guardó',
    renameFailed: 'no se aceptó el nombre nuevo',
    templateFailed: 'la plantilla no se guardó'
  },
  card: {
    kind: 'Un panel: un tablero de elementos',
    depthTitle: 'hasta dónde llegan las divisiones',
    origin: 'Instancia de',
    arrange: 'Organizar este panel: dividir, cambiar tamaños, llenar casillas',
    arrangeDone: 'Terminar de organizar'
  },
  composer: {
    name: 'ponle nombre a este panel (opcional)',
    templateTitle: 'La plantilla: DASHBOARD es una sola casilla libre; una plantilla enumera sus componentes',
    components: '{count} componente | {count} componentes',
    findKind: {
      entity: 'buscar una entidad para {slot}',
      node: 'buscar un nodo para {slot}',
      post: 'buscar una publicación para {slot}',
      path: 'buscar una ruta para {slot}',
      label: 'buscar una etiqueta para {slot}',
      skeleton: 'buscar un esqueleto para {slot}',
      dashboard: 'buscar un panel para {slot}',
      moment: 'buscar un momento para {slot}',
      secret: 'buscar un secreto para {slot}',
      link: 'buscar un enlace para {slot}',
      element: 'buscar un elemento para {slot}'
    },
    findElement: 'buscar un elemento para {slot}',
    firstSlot: 'LA PRIMERA CASILLA',
    clear: 'vaciar',
    create: 'Crear panel',
    needsFirst: 'un panel necesita su primer elemento, la casilla raíz; divídela cuando ya exista',
    needsOne: 'llena el {count} componente de la plantilla | llena al menos uno de los {count} componentes de la plantilla',
    failed: 'no se pudo crear el panel'
  },
  dock: {
    head: 'Panel',
    minimize: 'Minimizar a la barra de navegación',
    closeTab: 'Cerrar pestaña',
    newBoard: 'Nuevo panel',
    yourBoards: 'Tus paneles',
    share: 'Compartir este panel en una conversación',
    arrange: 'Organizar este panel',
    arrangeDone: 'Terminar de organizar',
    noBoards: '(no hay paneles)',
    empty: 'vacío'
  },
  mini: {
    again: 'este panel, otra vez',
    templateTitle: 'la plantilla de la que este panel es una instancia',
    cycle: 'este panel ya está más arriba: un ciclo no se dibuja más adentro',
    depthSpent: 'hasta aquí llega la profundidad elegida: abre el panel para leerlo'
  },
  slot: {
    splitSide: 'Dividir lado a lado',
    splitStacked: 'Dividir arriba y abajo',
    openWindow: 'Abrir en una ventana',
    clear: 'Vaciar esta casilla',
    drop: 'o suelta un elemento aquí',
    feeds: 'control de feeds de prueba',
    feedsTitle: 'Poner en esta casilla el control de los feeds de la prueba',
    review: 'revisión de contenido fantasma',
    reviewTitle: 'Poner en esta casilla la revisión del contenido hecho por fantasmas (la lee el propio puesto del Garage)',
    emptyNamed: '{slot}: vacía',
    empty: 'casilla vacía',
    template: 'casilla de plantilla {slot}',
    templateTakes: 'casilla de plantilla {slot}: acepta {kind}'
  },
  split: {
    drag: 'Arrastra para cambiar el tamaño',
    dragEven: 'Arrastra para cambiar el tamaño · doble clic para igualar',
    joinSecond: 'Unir: deja esta división en el segundo espacio',
    joinFirst: 'Unir: deja esta división en el primer espacio'
  },
  picker: {
    placeholder: 'busca un elemento (un panel, una publicación, un nodo, una etiqueta…) o pega su dirección',
    address: 'dirección',
    yourBoards: 'tus paneles',
    nothing: 'nada con ese nombre',
    start: 'escribe un nombre o pega una dirección'
  },
  obs: {
    title: 'Tabla de observabilidad',
    window: 'Los días que lee esta tabla',
    edit: 'Abrir el esqueleto de esta tabla para editar sus casillas',
    refresh: 'Volver a leer la tabla',
    fix: 'Abre el esqueleto de la tabla (la ficha de arriba) y corrige la casilla.',
    gridLabel: 'Clics por celda de la pantalla, {cols} columnas por {rows} filas',
    upTo: 'hasta {count}',
    clicks: '{count} clic | {count} clics',
    built: 'calculada {when}',
    builtTitle: 'Cuándo se calculó por última vez el día más reciente de este periodo',
    refusal: {
      admins: 'La leen los admins de la organización de la que trata esta tabla. Cámbiate a tu máscara de admin de esa organización (la ficha de identidad) y actualiza.',
      notShared: 'Esta tabla no está compartida con la identidad con la que actúas.',
      absent: 'La observabilidad no está activa en este servidor, o esta dirección no es una tabla.',
      silent: 'El servidor no respondió. Actualiza para intentarlo de nuevo.',
      other: 'No se pudo leer la tabla ({status}). Actualiza para intentarlo de nuevo.'
    }
  },
  sessions: {
    head: 'Actividad de sesiones',
    active: '{count} activa | {count} activas',
    session: 'Sesión',
    device: 'Dispositivo',
    ip: 'IP',
    none: '(no hay sesiones activas)',
    current: 'este dispositivo',
    signedIn: 'inicio: {when}',
    seen: 'última vez: {when}',
    unknown: 'desconocido',
    mobile: 'celular',
    app: 'app',
    browser: 'navegador'
  }
}
