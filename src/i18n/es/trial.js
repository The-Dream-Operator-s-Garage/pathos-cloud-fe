export default {
  // A guest's budget, in the identity window.
  budget: {
    title: 'Tu prueba',
    refresh: 'Volver a leerlo',
    unread: 'No se pudo leer lo que te queda de la prueba.',
    counter: {
      posts: 'publicaciones',
      comments: 'comentarios',
      files: 'archivos',
      uploads: 'subidas',
      questions: 'preguntas a Talavero',
      typingReports: 'reportes de escritura de hoy',
      transcriptions: 'transcripciones',
      dog: 'DOG',
      records: 'espacio en tu árbol'
    },
    left: 'quedan {left} de {limit}',
    percent: '{percent}% usado',
    capBoth: 'Un archivo puede tener hasta {size}; una grabación, hasta {minutes} minutos.',
    capFile: 'Un archivo puede tener hasta {size}.',
    capRecording: 'Una grabación puede durar hasta {minutes} minutos.',
    lifted: 'Tus cosas viven en tu Drive: no hay límite en lo que guardas. El resto de la prueba sigue como se ve arriba.',
    walled: 'Llegaste al límite de {counters}. Puedes seguir leyendo, y tu bolsa todavía se puede descargar.'
  },
  // The banner a guest sees before leaving.
  farewell: {
    title: 'Antes de irte',
    art: 'Talavero, el pulpo de porcelana, sostiene una bolsa transparente con tus cosas',
    lead: 'Talavero empacó lo que creaste.',
    noteKept: 'Esta visita se conserva con Google, así que nada se borra cuando te vas. La bolsa sigue siendo tuya si quieres llevártela, y un secreto de invitación hace que todo sea tuyo para siempre.',
    note: 'Estás aquí como visitante, así que tus publicaciones y archivos se borran después de la visita. Llévate la bolsa, conserva la visita con Google o únete con un secreto de invitación: tu visita viene contigo.',
    download: 'Descargar mi bolsa',
    downloadAgain: 'Descargarla otra vez',
    packing: 'Empacando…',
    google: 'Conservarla con Google',
    invite: 'Tengo un secreto de invitación',
    wall: 'Tu prueba llegó a su límite. La bolsa todavía se puede descargar.',
    packingWhat: 'Empacando tus publicaciones, archivos y ventanas abiertas…',
    saved: 'Se guardó {file} ({size}). Conserva el archivo: con una visita conservada con Google, o con una cuenta con invitación, se importa desde la ventana de identidad para recuperar las publicaciones y las ventanas. Si te unes desde esta visita con un secreto de invitación, no hace falta la bolsa: la visita viene contigo.'
  },
  // The notice on arrival.
  guest: {
    title: 'Estás aquí como visitante',
    text: 'Medimos cómo se usa la prueba, y tu trabajo se borra después de un día de inactividad si no lo conservas.',
    privacy: 'Privacidad',
    ok: 'Entendido'
  },
  // Keeping a visit with Google.
  keep: {
    off: 'En este servidor no está configurada la opción de conservar una visita con Google.',
    title: 'Conservar esta visita con Google',
    consent: {
      access: 'Google te pedirá que permitas a pathos.cloud crear y abrir sus propios archivos en tu Google Drive. No puede ver ni cambiar nada más ahí.',
      folder: 'Ponemos una copia de lo que creas en una carpeta llamada {folder} en tu Drive, así tu trabajo vive en tu propia cuenta y no se borra después de la visita.',
      sealed: 'Los archivos están sellados. Para leer tus cosas por tu cuenta, descarga tu bolsa.',
      account: 'Leemos el id y el correo electrónico de tu cuenta de Google, solo para volver a iniciar tu sesión desde cualquier navegador.',
      moves: 'Después, tus cosas se mudan a tu Drive: este servidor borra su copia de cada una cuando ya está a salvo ahí, y los límites de almacenamiento de la prueba dejan de aplicarse. Las publicaciones, las preguntas y los DOG siguen limitados. Si nos quitas el acceso en Google, tus cosas aparecen como guardadas en otro lugar hasta que vuelvas a conservarlas.',
      copies: 'Por ahora es una copia: tus cosas también se quedan en este servidor, y los límites de tu prueba no cambian.'
    },
    start: 'Continuar a Google',
    kept: 'Conservada con Google',
    someAccount: 'tu cuenta de Google',
    // {action}: the sign-in button's own words, auth.google.continue
    comeBack: 'Vuelve desde cualquier navegador con {action}.',
    copyNow: 'Copiar ahora',
    folder: 'Abrir la carpeta',
    stop: 'Dejar de conservar',
    stopTitle: 'Dejar de conservar con Google',
    stopReturns: 'Tus cosas vuelven primero de tu Drive a este servidor, y los límites de almacenamiento de la prueba se aplican otra vez.',
    stopWarning: 'Tu visita vuelve a ser una visita sin conservar y se borra cuando termina. La carpeta se queda en tu Drive: elimínala ahí si no la quieres.',
    stopConfirm: 'Dejar de conservar',
    copying: 'copiando ahora…',
    moved: 'en tu Drive',
    revoked: 'Google ya no nos deja entrar: vuelve a conservar la visita con la misma cuenta',
    unreachable: 'Google Drive no responde',
    unfinished: 'la última copia no terminó',
    firstCopy: 'la primera copia está en camino',
    copied: 'copiado {when}',
    limitsLifted: 'Tus cosas viven en tu Drive, así que los límites de almacenamiento de la prueba ya no se aplican.',
    limitsMoving: 'Tus cosas van en camino a tu Drive. Los límites de almacenamiento se quitan cuando estén todas ahí.',
    limitsStay: 'Por ahora es una copia, así que los límites de tu prueba siguen.',
    failed: 'No funcionó. Inténtalo de nuevo.',
    errors: {
      40110: 'Google ya no nos deja escribir en tu Drive. Deja de conservar la visita y vuelve a conservarla.',
      40330: 'La organización que aloja las visitas no les permite elegir dónde guardar.',
      40351: 'Esta entrada es para visitas. Vincula Google desde tu ventana de identidad.',
      40400: 'No hay nada vinculado a esta visita.',
      40930: 'Tus cosas están en tu Drive y no se pudieron traer todas de vuelta, así que nada cambió. Si Google ya no nos deja entrar, primero vuelve a conservar la visita con la misma cuenta.',
      40972: 'Tus cosas están en el Drive de otra cuenta de Google. Vuelve a conservar la visita con esa cuenta, o primero deja de conservarla.',
      50320: 'En este servidor no está configurada la opción de conservar una visita con Google.',
      50322: 'Google Drive no respondió. Inténtalo de nuevo en un momento.',
      50711: 'En este momento no hay espacio en este servidor para que tus cosas vuelvan. Se quedan en tu Drive.'
    }
  },
  // Importing a downloaded bag.
  bag: {
    note: '¿Creaste algo aquí como visitante y descargaste tu bolsa? Tráela de vuelta: sus publicaciones y archivos regresan como una identidad tuya. Una cuenta completa empacada con “Llevarte todo” regresa de la misma manera.',
    choose: 'Elegir una bolsa (.zip)',
    check: 'Revisar esta bolsa',
    checking: 'Revisando…',
    checkFirst: 'Primero revisa la bolsa',
    import: 'Importarla',
    importing: 'Importando…',
    importHint: 'Escribir los registros de la bolsa en tu árbol',
    guest: 'visitante',
    foreign: 'Se empacó en otra instalación de pathos. {count} de sus etiquetas y esquemas se emparejaron por nombre con los de esta.',
    unsigned: '{count} registro no tiene firma (se escribió antes de que los registros se firmaran). Llega como registro sin firma. | {count} registros no tienen firma (se escribieron antes de que los registros se firmaran). Llegan como registros sin firma.',
    withheld: '{count} identidad quedó fuera al empacar esto: su almacenamiento no respondió. | {count} identidades quedaron fuera al empacar esto: su almacenamiento no respondió.',
    noRoom: 'Tu nivel de almacenamiento no tiene espacio para esto: agregaría {add} elementos y te quedan {left}.',
    verified: 'Se verificaron todos los registros. No se escribe nada hasta que importes.',
    already: 'Esta bolsa ya se importó aquí.',
    done: 'Importada.',
    doneRead: 'Su contenido se quedó donde estaba publicado; ahora puedes leerlo todo.',
    doneIdentity: 'Su contenido ahora es una identidad tuya: cámbiate a ella desde tus identidades para actuar como ella.',
    restore: 'Recuperar su ventana ({count}) y el historial del visor | Recuperar sus {count} ventanas y el historial del visor',
    restoreHint: 'Esto reemplaza las ventanas y el historial del visor lateral que tienes abiertos ahora, y recarga la página.',
    // what the whole bag is on this server
    standing: {
      root: 'una raíz completa: {count} identidades',
      absent: 'aún no está aquí: se restaurará',
      mine: 'ya es tuya',
      husk: 'publicada aquí en parte: podrás leerla',
      read: 'la puedes leer',
      restored: 'restaurada'
    },
    // what one identity of the bag is on this server
    identity: {
      absent: 'se restaurará',
      mine: 'ya es tuya: se agrega lo nuevo',
      husk: 'publicada aquí: podrás leerla',
      already: 'ya se importó'
    },
    facts: {
      records: 'registros de la cadena',
      skeletons: 'publicaciones y otros esqueletos',
      nodes: 'notas y registros de archivos',
      files: 'archivos',
      wouldWrite: 'se escribirían',
      written: 'escritos',
      recordCount: '{count} registros',
      packed: 'empacada'
    }
  },
  // A guest's question to Talavero.
  ask: {
    hint: 'Pídele a Talavero que busque algo entre las publicaciones públicas',
    field: 'Una pregunta para Talavero',
    send: 'preguntar',
    back: 'volver',
    backHint: 'Dejar el lente y volver a leer el feed curado',
    reading: 'Talavero está leyendo tu pregunta…',
    away: 'Talavero no está en su puesto. Tu pregunta lo espera, hasta diez minutos.',
    answered: 'Talavero puso un lente.',
    sung: 'Talavero cantó en vez de responder.',
    unanswered: 'Talavero no respondió esta. La pregunta contó de todos modos.',
    timedOut: 'Talavero no respondió en diez minutos. La pregunta contó de todos modos.',
    spent: 'Ya hiciste las cinco preguntas de esta visita.',
    day: 'Talavero ya respondió todas las preguntas de prueba que puede hoy. Inténtalo de nuevo mañana.',
    tooMany: 'Demasiadas solicitudes a la vez. Espera un momento y pregunta de nuevo.',
    failed: 'No se pudo enviar la pregunta.',
    // the lens he set, in short chips
    lens: {
      title: 'título “{title}”',
      labels: '{count} etiqueta | {count} etiquetas',
      by: 'de {who}',
      byDate: 'por fecha',
      chosen: '{count} elegidas',
      curated: 'un feed curado'
    }
  },
  // The owner's control of the trial feeds.
  feeds: {
    title: 'Feeds de la prueba',
    count: '{drawn} de {total} en uso',
    openSet: 'Abrir el esqueleto del conjunto',
    openFeed: 'Abrir el esqueleto de este feed',
    openPost: 'Abrir esta publicación',
    new: 'Nuevo feed',
    refresh: 'Volver a leer el conjunto',
    none: 'La identidad con la que actúas no tiene un conjunto de feeds de la prueba. El conjunto pertenece a la identidad raíz de quien lo creó: vuelve a ella para organizar los feeds.',
    unread: 'No se pudo leer el conjunto. Actualiza para intentarlo de nuevo.',
    side: {
      opensOn: 'El visor lateral se abre en',
      notPublic: 'no es pública',
      any: 'una publicación del feed',
      search: 'busca una publicación por título o pega su dirección',
      keep: 'Dejarla como estaba',
      change: 'Elegir otra publicación',
      choose: 'Elegir',
      closed: 'No es pública: a quien visita, el visor lateral se le abre en una publicación del feed.'
    },
    fold: 'Plegar este feed',
    unfold: 'Mostrar las publicaciones de este feed',
    untitled: 'feed sin título',
    thisFeed: 'este feed',
    posts: '{count} publicaciones',
    warned: '{count} que las visitas no verán',
    words: 'Editar textos',
    wordsHint: 'Cambiar el título y la línea de abajo',
    drawn: 'en uso',
    drawnHint: 'Le puede tocar a una visita. Presiona para que deje de salir',
    off: 'apagado',
    offHint: 'No le toca a nadie. Presiona para que le pueda tocar a una visita',
    empty: 'Aún no hay publicaciones. Agrega una abajo.',
    drag: 'Arrastra para reordenar',
    removeHint: 'Quitar esta publicación del feed (la publicación sigue existiendo)',
    publish: 'Hacer pública',
    publishAll: 'Sí, hacer todo público',
    add: 'agrega una publicación: busca por título o pega su dirección',
    memberGone: 'Este miembro ya no existe.',
    memberKind: 'No es una publicación: un feed solo muestra publicaciones.',
    memberClosed: 'No es pública: las visitas no verán esta publicación. Hazla pública o quítala.',
    memberTwice: 'Está dos veces en la lista: se muestra una sola vez.',
    memberOpens: 'Esta publicación muestra {count} cosa privada tuya. ¿Hacer públicas la publicación y esa cosa? | Esta publicación muestra {count} cosas privadas tuyas. ¿Hacer públicas la publicación y esas cosas?',
    errorMoved: 'La lista cambió en otro lugar. Se leyó de nuevo; repite el movimiento.',
    errorLocked: 'Esta lista está bloqueada.',
    errorOwner: 'Solo la identidad a la que pertenece el conjunto puede cambiarlo.',
    failed: {
      active: 'No se pudo cambiar el interruptor.',
      side: 'No se pudo cambiar la publicación del visor lateral.',
      create: 'No se pudo crear el feed.',
      words: 'No se pudieron guardar los textos.',
      publish: 'No se pudo hacer pública la publicación.',
      add: 'No se pudo agregar la publicación.',
      remove: 'No se pudo quitar la publicación.',
      order: 'No se pudo guardar el orden.'
    }
  },
  // The form for a feed's title and line.
  words: {
    title: 'Título',
    titleHint: 'Título, como lo leerán las visitas',
    line: 'Línea debajo del título',
    lineHint: 'Una línea debajo'
  },
  // The owner's public posts that are in no feed.
  shelf: {
    title: 'Públicas, en ningún feed',
    unread: 'No se pudieron leer tus publicaciones públicas. Actualiza para intentarlo de nuevo.',
    empty: 'Todas tus publicaciones públicas están en un feed.',
    openPost: 'Abrir esta publicación',
    by: 'de {name}',
    add: 'Agregar a {feed}',
    addHint: 'Poner esta publicación al final de {feed}',
    close: 'Hacer privada',
    closeHint: 'Solo tú la leerás',
    closeAll: 'Hacer todas privadas',
    closeCount: 'Hacer privadas {count}',
    ask: 'Solo tú podrás leer {count} publicación. No se elimina nada. | Solo tú podrás leer {count} publicaciones. No se elimina nada.',
    // {parts}: askParts
    askWith: 'Solo tú podrás leer {count} publicación y {parts}. No se elimina nada. | Solo tú podrás leer {count} publicaciones y {parts}. No se elimina nada.',
    askParts: '{count} imagen o nota que solo aparece ahí | {count} imágenes o notas que solo aparecen ahí',
    closed: '{count} publicación ahora es privada. | {count} publicaciones ahora son privadas.',
    closedFailed: '{count} no se pudieron cambiar.',
    failed: 'No se completó. No se cambió nada más.',
    undoFailed: '{count} elemento no se pudo volver a hacer público. | {count} elementos no se pudieron volver a hacer públicos.'
  },
  // The Garage's review of what guests made.
  review: {
    title: 'Contenido fantasma',
    tabs: 'Qué piezas',
    tab: {
      pending: 'pendientes',
      published: 'publicadas',
      all: 'todas'
    },
    refresh: 'Volver a leer la lista',
    none: 'Ningún fantasma ha creado nada todavía.',
    nonePending: 'No hay nada en espera de revisión.',
    nonePublished: 'No hay nada publicado que haya creado un fantasma.',
    ghost: 'fantasma',
    ghostEntity: 'Entidad fantasma #{id}',
    kind: {
      file: 'archivo',
      note: 'nota',
      post: 'publicación'
    },
    state: {
      pending: 'pendiente',
      published: 'publicada',
      publishedOn: 'publicada {when}'
    },
    publishHint: 'Publicar: el Garage pasa a ser cotitular de esta pieza y cualquiera puede leerla',
    publishFailed: 'No se pudo publicar esta pieza.',
    unpublishHint: 'Retirar la publicación: vuelven a leerla solo el fantasma y el Garage',
    unpublishFailed: 'No se pudo retirar la publicación.',
    count: '{shown} de {total}',
    refusedSeat: 'Solo el propio Dream Operator\'s Garage revisa el contenido fantasma. Quienes son admins del Garage se cambian a la identidad propia del Garage (la ficha de identidad), no a su máscara de admin.',
    refusedOff: 'La prueba gratuita no está activa en este servidor, así que no hay contenido fantasma que revisar.',
    refusedSilent: 'El servidor no respondió. Actualiza para intentarlo de nuevo.',
    refusedStatus: 'No se pudo leer la lista ({status}). Actualiza para intentarlo de nuevo.'
  }
}
