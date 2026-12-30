export default {
  // ── said in several places ──
  private: 'privada',
  emptyText: '(vacío)',
  lastTyped: 'última escritura: {when}',
  // {grant}: one of the words under `grant`
  publicGrant: 'público: {grant}',
  // where it was typed, for {surface}; English shows the label's own name
  surface: { NOTE: 'nota', POST: 'publicación', COMMENT: 'comentario', CHAT: 'chat', FIELD: 'formulario', SEARCH: 'búsqueda' },
  grant: {
    none: 'nada',
    verdict: 'veredicto',
    replay: 'reproducción'
  },
  count: {
    blocks: '{count} bloque | {count} bloques',
    versions: '{count} versión | {count} versiones',
    events: '{count} evento | {count} eventos'
  },
  // ── one block of typing ──
  block: {
    chip: 'escritura',
    copyHash: 'copiar el hash completo del bloque',
    started: 'empezó {when} (según el reloj del dispositivo)',
    where: 'escrito en la superficie {surface}, durante {duration}',
    whereField: 'escrito en la superficie {surface}, campo {field}, durante {duration}',
    typed: 'escritos',
    typedHint: 'caracteres que entraron por el teclado o por un método de entrada durante este bloque',
    pasted: 'pegados',
    pastedHint: 'caracteres pegados o soltados durante este bloque',
    deleted: 'borrados',
    deletedHint: 'caracteres quitados durante este bloque',
    program: 'programa',
    programHint: 'caracteres insertados por el programa durante este bloque',
    replay: {
      base: 'no parte del texto que lo precede',
      range: 'un evento llega más allá del texto',
      result: 'no produce el texto que declara',
      file: 'su archivo de eventos no pasó las comprobaciones',
      sequence: 'no concuerda con la cadena que lo rodea'
    },
    seq: 'n.º {number}',
    seqHint: 'bloque {number} del flujo {stream}',
    edit: 'una edición',
    editHint: 'escrito al editar {address}',
    received: 'recibido {time}',
    receivedHint: 'el servidor recibió este bloque: {when}',
    late: 'tardío',
    lateHint: 'entre el reloj del propio bloque y la recepción del servidor hay más de dos minutos',
    publicHint: 'lo que cualquiera puede ver de este bloque',
    grant: 'permiso: {grant}',
    grantReplay: 'puedes leer los eventos de este bloque',
    grantVerdict: 'puedes leer las cuentas y los tiempos de este bloque, no su texto',
    erased: 'un bloque borrado por la identidad que lo escribió',
    binned: 'un bloque en la papelera de la identidad que lo escribió',
    open: 'Abrir este bloque de escritura en el visor lateral ({summary})'
  },
  // ── a page's frame round the trace ──
  panel: {
    open: 'ver la reproducción',
    openHint: 'Leer los eventos y mostrar la reproducción de esta traza'
  },
  // ── who else reads the trace ──
  publish: {
    publish: 'publicar',
    sharing: 'compartir',
    hint: 'Quién más puede leer esta traza de escritura',
    again: 'volver a publicar',
    againReplay: 'Los bloques escritos después de la última publicación son privados. Vuelve a publicar la traza, como reproducción completa.',
    againVerdict: 'Los bloques escritos después de la última publicación son privados. Vuelve a publicar la traza, como veredicto.',
    warning: 'Una reproducción completa entrega a quien lee los archivos de eventos, es decir, cada borrador abandonado y cada palabra borrada: se muestra el texto que escribiste y luego borraste.',
    back: 'Atrás',
    replayConfirm: 'Publicar la reproducción completa',
    nowPartial: 'Publicada en parte: lo que escribiste después de la última publicación sigue siendo privado.',
    nowVerdict: 'Cualquiera puede leer el veredicto. El texto sigue siendo privado.',
    nowReplay: 'Cualquiera puede reproducir esta traza.',
    nowPrivate: 'Privada: solo tú puedes leer esta traza.',
    verdict: 'Publicar el veredicto',
    verdictOnly: 'Solo el veredicto',
    verdictHint: 'Las cuentas, los tiempos, los hashes y el estado. El texto escrito y el borrado siguen siendo privados.',
    replay: 'Publicar la reproducción completa…',
    replayHint: 'El veredicto y también cada pulsación.',
    noneHint: 'La traza vuelve a ser solo para ti.',
    unavailable: 'en este servidor todavía no se puede publicar',
    failed: 'la traza no se publicó'
  },
  // ── a block read back by its owner ──
  readable: {
    title: 'Lo que escribiste',
    copy: 'copiar tabla',
    copyHint: 'Copiar los pasos como tabla de Markdown',
    copied: 'copiada',
    unreadable: 'No se pueden volver a leer las pulsaciones de este bloque ({reason}).',
    fileMissing: 'falta el archivo',
    after: 'El texto después de este bloque',
    alreadyThere: '{count} caracteres que ya estaban en el texto antes de este bloque',
    wasThere: '{count} caracteres que estaban en el texto antes de este bloque',
    gapNote: '⋯n⋯ marca texto que ya estaba ahí antes de este bloque; sus caracteres no son parte de él.',
    // {steps}: stepCount · {events}: eventCount
    steps: 'Paso a paso ({steps} de {events})',
    stepCount: '{count} paso | {count} pasos',
    eventCount: '{count} evento de teclado | {count} eventos de teclado',
    colAt: 'tiempo',
    colAction: 'acción',
    colText: 'texto',
    more: 'mostrar {count} más de {left}',
    loading: 'leyendo las pulsaciones…'
  },
  // ── the scrubber ──
  replay: {
    play: 'reproducir',
    pause: 'pausar',
    again: 'reproducir desde el inicio',
    back: 'un evento atrás',
    forward: 'un evento adelante',
    end: 'ir al final',
    startText: 'el texto del que partió esta versión',
    beforeFirst: 'antes de la primera tecla',
    bridge: 'el texto guardado: lo que los eventos no explican queda sin explicar',
    // "typed +3 at 120": what happened, the characters in and out, where
    event: '{cause} {change} en {position}'
  },
  // ── the trace under a text ──
  section: {
    title: 'escritura',
    countHint: 'bloques de escritura en las versiones de este texto',
    unread: 'no se pudo leer la traza de escritura',
    partial: 'publicada en parte',
    partialHint: 'los bloques escritos después de la última publicación son privados hasta que la traza se vuelva a publicar',
    verdictHint: 'cualquiera puede leer las cuentas, los tiempos y el estado; el texto escrito y el borrado siguen siendo privados',
    replayHint: 'cualquiera puede reproducir esta traza, con cada borrador abandonado y cada palabra borrada',
    privateHint: 'solo tú puedes leer esta traza'
  },
  verdict: {
    privateHint: 'este texto tiene una traza de escritura; quien lo escribió no la ha publicado para ti',
    attached: 'tiene traza de escritura',
    active: '{duration} de escritura',
    late: '{count} tardíos',
    lateHint: '{count} bloque llegó al servidor con más de dos minutos de diferencia con su propio reloj | {count} bloques llegaron al servidor con más de dos minutos de diferencia con su propio reloj',
    noCounts: 'no se muestran cuentas de una traza que no puedes leer',
    firstKey: 'primera tecla: {when} UTC',
    lastKey: 'última tecla: {when} UTC',
    length: '{count} caracteres en el texto final'
  },
  version: {
    ordinal: 'versión {number} de este texto',
    created: 'esta versión se creó {when}',
    unchanged: 'texto sin cambios (se renombró o se volvió a guardar)',
    unchangedHint: 'esta versión tiene el mismo texto que la anterior: se creó al renombrar o al volver a guardar',
    unaccounted: 'paso sin explicar',
    unaccountedHint: 'el texto cambió aquí y ninguna escritura lo explica',
    noTrace: 'sin traza de escritura',
    noTraceHint: 'el texto de esta versión no tiene escritura que lo respalde: cuenta como sin explicar',
    erasedBlock: 'bloque borrado',
    binnedBlock: 'bloque en la papelera'
  },
  // ── the first-run notice ──
  notice: {
    title: 'pathos registra lo que escribes aquí.',
    text: 'Todo lo que escribes en esta aplicación se guarda como una traza de escritura privada. Solo tú puedes leerla, y nada de ella se publica nunca a menos que lo publiques tú. Las contraseñas, las llaves, las invitaciones y los campos de inicio de sesión no se registran nunca. Puedes apagarlo o encenderlo cuando quieras con la ficha de teclado de la barra superior.',
    textDevice: 'Como visitante, lo que escribes en esta aplicación se guarda solo en este dispositivo, para que puedas pedir un reporte de escritura de tu propio texto. No se guarda nada en el servidor. Las contraseñas, las llaves, las invitaciones y los campos de inicio de sesión no se registran nunca. Puedes apagarlo o encenderlo cuando quieras con la ficha de teclado de la barra superior.',
    policy: 'Qué se registra',
    close: 'Cerrar sin responder',
    closeHint: 'Cerrar sin responder: volverá a preguntar',
    failed: 'No se completó ({error}). Todavía no se registra nada.',
    off: 'Apagarlo',
    on: 'Dejarlo encendido'
  },
  // ── the header's piece ──
  piece: {
    on: 'Traza de escritura: registrando. Abrir la sección de escritura',
    off: 'Traza de escritura: apagada. Abrir la sección de escritura para encenderla',
    waiting: 'Traza de escritura: falta tu respuesta, no se registra nada. Abrir la sección de escritura',
    unread: 'Traza de escritura: no se está registrando',
    unreadError: 'Traza de escritura: no se está registrando ({error})',
    refused: 'el servidor rechazó {count} bloque de escritura en esta sesión | el servidor rechazó {count} bloques de escritura en esta sesión'
  },
  // ── the panel it opens ──
  stack: {
    label: 'Traza de escritura',
    title: 'Escritura',
    close: 'Cerrar la sección de escritura',
    stateOn: 'registrando',
    stateOnHint: 'Todo lo que escribes en esta aplicación se guarda como una traza de escritura privada',
    stateOff: 'apagado',
    stateOffHint: 'No se registra nada de lo que escribes',
    stateWaiting: 'falta tu respuesta',
    stateWaitingHint: 'No se registra nada hasta que respondas al aviso',
    stateUnread: 'aún sin leer',
    stateUnreadHint: 'No se ha leído el estado del registro',
    stateUnreadError: 'No se ha leído el estado del registro ({error})',
    switchOff: 'Traza de escritura: registrando. Apagarla',
    switchOn: 'Traza de escritura: apagada. Encenderla',
    switchNotice: 'Leer el aviso y responderlo',
    switchRead: 'Volver a leer el estado del registro',
    onSince: 'el registro está encendido desde: {when}',
    offSince: 'el registro está apagado desde: {when}',
    kept: '{count} bloque guardado en este dispositivo | {count} bloques guardados en este dispositivo',
    keptHint: 'bloques cerrados que se guardan en este navegador para un reporte; no se envía nada al servidor',
    queued: '{count} bloque en espera de envío | {count} bloques en espera de envío',
    queuedHint: 'bloques de escritura cerrados en este dispositivo que el servidor aún no ha recibido',
    refused: '{count} bloque rechazado | {count} bloques rechazados',
    refusedHint: 'bloques de escritura que el servidor rechazó definitivamente en esta sesión: cada uno es un error del registro o un campo no permitido',
    errorHint: 'falló la última consulta sobre el estado del registro',
    private: 'solo tú puedes leerla',
    privateHint: 'Una traza de escritura es privada hasta que la publicas tú',
    unread: 'no se pudieron leer tus rutas de escritura',
    empty: 'aún no has escrito nada',
    unbound: 'sin elemento',
    unboundHint: 'escritura que no produjo ningún nodo: cajas de búsqueda, líneas de chat, borradores que nunca se guardaron',
    refresh: 'Volver a leer',
    refreshLabel: 'Volver a leer las rutas de escritura',
    grouped: 'agrupado a partir de tus bloques',
    groupedNewest: 'agrupado a partir de tus {seen} bloques más recientes, de {total}',
    groupedHint: 'La lista agrupada todavía no llega del servidor: esta se hace aquí con tus propios bloques, sin títulos, versiones ni estados',
    reading: 'leyendo…',
    items: '{count} elemento | {count} elementos',
    unboundCount: '{count} sin elemento'
  },
  // ── a written item in that panel ──
  item: {
    show: 'Mostrar sus versiones y bloques',
    hide: 'Ocultar sus versiones y bloques',
    open: 'Abrir la traza de escritura de {name} en el visor lateral',
    openVersion: 'Abrir la traza de escritura en la versión {number}, en el visor lateral',
    none: 'este texto no tiene traza de escritura',
    missing: 'sus subrutas todavía no se pueden leer aquí',
    locked: 'no tienes acceso a este texto',
    unread: 'no se pudieron leer sus subrutas',
    noneToShow: 'no hay traza de escritura que mostrar de este texto'
  },
  // ── typing that ended in no element ──
  unbound: {
    show: 'Mostrar sus bloques',
    hide: 'Ocultar sus bloques',
    surface: 'escrito en la superficie {surface}',
    field: 'campo {field}',
    unread: 'no se pudieron leer sus bloques',
    none: 'ninguno entre los {count} más recientes',
    older: '{count} anteriores',
    olderHint: '{count} bloques anteriores de este campo no aparecen aquí'
  },
  // ── a guest's report, from the blocks kept on the device ──
  device: {
    note: 'Se guarda solo en este dispositivo. Pide un reporte y el servidor reproduce estos bloques una vez: no guarda nada.',
    empty: 'Aún no has escrito nada. Escribe una publicación o un comentario y luego vuelve.',
    someField: 'un campo',
    report: 'Reporte',
    reportHint: 'Reproducir estos bloques y leer el veredicto',
    reportAgain: 'Otro reporte',
    firstOnly: 'Se reproducen los primeros {count} bloques',
    blocksOf: '{count} bloque de {total} | {count} bloques de {total}',
    typed: '{count} escritos',
    pasted: '{count} pegados',
    deleted: '{count} borrados',
    fieldGone: 'el campo ya no está en la página, así que no hay texto con el cual comparar',
    silent: 'El servidor no respondió. Inténtalo de nuevo.',
    failed: 'No se pudo hacer el reporte.',
    errors: {
      40340: 'Este campo no se registra nunca, así que no tiene reporte.',
      40341: 'Estos bloques los escribió otra identidad.',
      41310: 'Uno de estos bloques es demasiado grande para reproducirlo.',
      50710: 'Ya usaste los reportes de escritura de hoy. Vuelven mañana.'
    }
  }
}
