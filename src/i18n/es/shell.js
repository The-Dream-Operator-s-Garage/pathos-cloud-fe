export default {
  hub: {
    grip: 'Arrastra a lo largo de la barra',
    open: 'Captura: cámara · grabar · nota · subir',
    camera: 'Cámara: toma una foto o un video',
    recorder: 'Grabar: una nota de voz',
    notepad: 'Nota: escribe una nota privada',
    upload: 'Subir archivos, enlaces o notas'
  },
  menu: {
    show: 'Mostrar el menú',
    feed: 'Feed',
    explore: 'EXPLORAR',
    paths: 'Rutas',
    nodes: 'Nodos',
    labels: 'Etiquetas',
    skeletons: 'Esqueletos',
    files: 'Archivos',
    hide: 'Ocultar el menú'
  },
  // The footer's gear and its panel.
  settings: {
    title: 'Ajustes'
  },
  footer: {
    bugsTitle: 'Reporta un error, o escribe el arreglo como una idea para la capa de prompts (público, se envía por correo a allegue{\'@\'}pathos.cloud)',
    bugsShort: 'Reportar un error',
    post: 'PUBLICAR',
    postTitle: 'Crear una publicación',
    schemas: 'ESQUEMAS',
    schemasTitle: 'Crear esquemas: define plantillas y haz forks de ellas; las instancias se llenan en su propio visor',
    labels: 'ETIQUETAS',
    labelsTitle: 'Editor de etiquetas: haz crecer árboles de etiquetas, haz forks de ellos y reorganízalos',
    dashboardTitle: 'Panel: la ventana que sube desde esta barra'
  },
  pins: {
    unpinThis: 'Desfijar esto',
    pinThis: 'Fijar esto',
    nothingToPin: 'Abre un nodo, una publicación, una etiqueta o un esqueleto para fijarlo',
    stretch: 'Arrastra para alargar la burbuja de fijados',
    close: 'Cerrar: los fijados vuelven a su franja',
    park: 'Guardar en la franja',
    title: 'Fijados',
    openSkeleton: 'Abrir la lista de fijados como esqueleto: cada par, en la ventana flotante',
    empty: 'Aún no hay nada fijado',
    emptyHint: 'Abre un nodo, una publicación, una etiqueta o un esqueleto y toca la tachuela para fijarlo aquí.',
    copied: '¡Copiado!',
    copyRef: 'Copiar la referencia [[pathos:…]] para el editor',
    unpin: 'Desfijar',
    count: '{count} fijado | {count} fijados',
    history: 'Historial de la lista de fijados',
    head: 'Fijados: haz clic para abrir, arrastra para mover',
    pinnedWhen: 'fijado {when}'
  },
  restore: {
    maker: 'Restaurar el editor de publicaciones',
    schemaBuilder: 'Restaurar el editor de esquemas',
    labelMaker: 'Restaurar el editor de etiquetas',
    bugs: 'Restaurar la ventana de errores',
    uploader: 'Restaurar la ventana de subidas',
    capture: 'Restaurar la ventana de captura',
    chat: 'Restaurar la ventana de chat',
    dashboard: 'Restaurar la ventana del panel',
    identity: 'Restaurar la ventana de identidad'
  },
  tab: {
    chats: 'chats',
    dashboard: 'panel',
    identity: 'identidad',
    labels: 'etiquetas'
  },
  panel: {
    restoreHeight: 'Restaurar altura',
    fullHeight: 'Altura completa',
    by: 'de {name}'
  },
  stack: {
    title: 'Pila de navegación',
    openSkeleton: 'Abrir la pila como esqueleto: cada parada y su subpila, en la ventana flotante',
    empty: 'Aún no hay visitas.',
    close: 'Cerrar la pila',
    resize: 'Arrastra para cambiar el tamaño; doble clic para la altura completa',
    count: '{count} parada | {count} paradas',
    height: 'Altura de la pila',
    history: 'Historial de la pila de navegación',
    here: 'estás aquí'
  },
  visit: {
    came: 'Tu visita vino contigo. {name} ahora es tu alter ego, con todo lo que creó: cámbiate a esa identidad desde la ventana de identidad.',
    yourGuest: 'Tu visitante',
    refused: 'No se pudo traer tu visita.',
    kept: 'Tu visita se conserva con Google ({account}). Una copia de lo que creas va a la carpeta pathos.cloud de tu Drive. Los límites de tu prueba siguen por ahora.',
    noPermission: 'Google no concedió el permiso de Drive. Inténtalo de nuevo y deja la casilla marcada.',
    expired: 'Ese intento caducó o ya se usó. Inténtalo de nuevo.',
    noFolder: 'Google Drive se negó a crear la carpeta.',
    otherDrive: 'Tus cosas están en el Drive de otra cuenta de Google. Vuelve a conservar la visita con esa cuenta.',
    keepFailed: 'No se pudo conservar la visita con Google (código {code}).'
  },
  google: {
    yourAccount: 'tu cuenta',
    failed: 'No se pudo completar el vínculo con Google',
    signInToo: 'Ahora también puedes iniciar sesión con Google.',
    signInElsewhere: '(Esa cuenta de Google ya inicia sesión en otra cuenta de pathos: aquí solo sirve de almacenamiento.)',
    linked: 'Google Drive vinculado: {account} · carpeta {folder}.',
    noPermission: 'Google no concedió el permiso de Drive: inténtalo de nuevo y deja la casilla marcada',
    expired: 'Ese intento de vincular caducó o ya se usó: inténtalo de nuevo',
    policy: 'La política de almacenamiento de tu organización fija dónde guardan sus máscaras',
    noFolder: 'Google Drive se negó a crear la carpeta',
    otherDrive: 'Tu árbol está en el Drive de otra cuenta de Google: vuelve a vincular esa cuenta o trae antes el árbol de regreso',
    linkFailed: 'No se pudo vincular con Google (código {code})'
  }
}
