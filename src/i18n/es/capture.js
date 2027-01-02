export default {
  dock: {
    title: 'Capturar',
    closeTip: 'Cerrar (las notas se guardan y las pestañas con contenido te esperan aquí)',
    closeTab: 'Cerrar esta pestaña',
    menu: 'Nueva captura',
    discardTitle: '¿Descartar esta captura?',
    discardText: '“{name}” no se ha guardado: si cierras su pestaña, se pierde.',
    receipts: 'guardado',
    savedCount: '{count} en esta sesión',
    private: 'privado · tuyo'
  },
  camera: {
    photoAlt: 'La foto recién tomada',
    asking: 'Pidiendo acceso a la cámara…',
    rec: 'REC',
    photo: 'foto',
    video: 'video',
    switchCamera: 'Cambiar de cámara',
    takePhoto: 'Tomar una foto',
    stop: 'Detener la grabación',
    record: 'Grabar un video',
    retake: 'Repetir',
    reviewHint: 'Conservar la guarda en tu colección privada de nodos; Repetir la desecha.',
    silentHint: 'Sin micrófono: los videos se graban sin sonido.',
    noVideoHint: 'Este navegador no puede grabar video; las fotos sí funcionan.',
    hint: 'Las fotos se guardan en JPEG; los videos, como los grabe el navegador.'
  },
  recorder: {
    asking: 'Pidiendo acceso al micrófono…',
    stop: 'Detener',
    record: 'Grabar',
    reviewHint: '{length} · {size}. Conservar la guarda en tu colección privada de nodos; Descartar empieza de nuevo.',
    noAudioHint: 'Este navegador no puede grabar audio.',
    hint: 'Presiona para grabar una nota de voz.'
  },
  take: {
    keep: 'Conservar',
    saving: 'Guardando…',
    recordingHint: 'Grabando: se detiene sola a los {time}.',
    startFailed: 'No se pudo empezar a grabar: {reason}',
    uploadFailed: 'No se pudo subir',
    overCap: '{size} supera el límite de subida de {cap}'
  },
  media: {
    unsupported: 'Este navegador no puede usar la cámara ni el micrófono aquí (necesita https o localhost).',
    camera: {
      refused: 'Permiso denegado: permite que el navegador use la cámara e inténtalo de nuevo.',
      missing: 'No se encontró ninguna cámara en este equipo.',
      busy: 'Otra aplicación está usando la cámara.',
      failed: 'No se pudo encender la cámara.'
    },
    microphone: {
      refused: 'Permiso denegado: permite que el navegador use el micrófono e inténtalo de nuevo.',
      missing: 'No se encontró ningún micrófono en este equipo.',
      busy: 'Otra aplicación está usando el micrófono.',
      failed: 'No se pudo encender el micrófono.'
    }
  },
  notepad: {
    titlePlaceholder: 'Título',
    bodyPlaceholder: 'Escribe…',
    view: 'Vista de la nota',
    markdown: 'Markdown',
    previewEmpty: 'Aún no hay nada que mostrar…',
    toPost: 'Borrador',
    toPostTip: 'Convertir esta nota en un borrador de publicación y abrirlo en su ventana',
    saveNote: 'Guardar',
    saveVersion: 'Guardar una versión ahora',
    backToNotes: 'Volver a tus notas',
    versionsTip: 'Versiones de esta nota',
    viewing: 'Estás viendo la versión {index} de {total}',
    restore: 'Restaurar como versión nueva',
    backToCurrent: 'Volver a la actual',
    versionsHead: 'Versiones · en orden de sucesión',
    notesHead: 'Tus notas',
    current: 'actual',
    noVersions: 'Aún no hay versiones: la primera se crea cuando sales de esta nota o la guardas.',
    noNotes: 'Aún no hay notas: empieza a escribir arriba.',
    readOnly: 'solo lectura',
    unsaved: 'sin guardar',
    blank: 'nueva nota',
    saving: 'guardando',
    draftSaved: 'borrador guardado',
    edited: 'editada',
    saved: 'guardada',
    error: 'error',
    autosaveTip: 'Se guarda sola cuando haces una pausa; al salir de la nota o guardarla se crea una versión',
    saveFailed: 'No se pudo guardar la nota',
    draftFailed: 'El borrador no se guardó',
    versionFailed: 'La versión no se guardó'
  },
  file: {
    drop: 'Arrastra archivos aquí o haz clic para buscarlos',
    unstage: 'Quitar de la lista',
    done: '¡Subido!',
    overCap: 'supera el límite de subida de {size}',
    upload: 'Subir',
    uploadCount: 'Subir {count} archivo | Subir {count} archivos'
  },
  link: {
    placeholder: 'Pega o escribe una dirección',
    add: 'Agregar enlace',
    known: 'Ya está entre tus nodos:',
    as: 'Reconocido como {name}',
    plain: 'Un enlace a {name}',
    done: 'Enlace agregado',
    notYet: 'Esto aún no parece una dirección',
    hint: 'Una página, un video, una canción: se guarda como un nodo tuyo'
  },
  transcript: {
    title: 'transcripción',
    yes: 'sí',
    yesTip: 'Pedir que se transcriba esta toma',
    no: 'no',
    noTip: 'Sin transcripción',
    away: 'en cola · el agente está ausente',
    listening: 'escuchando…',
    failOff: 'aquí no hay transcripción',
    failRequest: 'no se pudo pedir',
    failTimeout: 'aún sin respuesta',
    failSilence: 'no se oyó ninguna voz',
    failLength: 'demasiado larga',
    failed: 'no se pudo transcribir',
    predicted: 'previsto {cost}: la función de costo declarada con las cuentas de esta ejecución',
    measured: 'medido {wall} de reloj · {cpu} de cpu · {memory} MB como máximo',
    attestation: 'atestación: {name}'
  }
}
