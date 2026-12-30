export default {
  form: {
    head: 'identidad',
    minLength: 'Mín. 8 caracteres'
  },
  enter: {
    title: 'entrar',
    username: 'Nombre de usuario',
    password: 'Contraseña',
    submit: 'Entrar en la pathchain',
    lost: '¿perdiste tu contraseña? quien te invitó puede crear un secreto de recuperación para ti',
    failed: 'No se pudo iniciar sesión',
    carry: 'Tu visita viene contigo: lo que creaste como {name} pasa a ser un alter ego de la cuenta con la que entras.'
  },
  recover: {
    title: 'recuperar',
    vouch: 'El aval de quien te invitó',
    secret: 'Secreto de recuperación',
    newPassword: 'Contraseña nueva',
    submit: 'Recuperar y entrar',
    back: 'volver a iniciar sesión',
    failed: 'No se pudo recuperar la cuenta'
  },
  join: {
    title: 'unirse',
    gotSecret: 'Tengo un secreto',
    secret: 'Secreto de invitación',
    username: 'Elige un nombre de usuario',
    password: 'Elige una contraseña',
    submit: 'Unirse a la pathchain',
    failed: 'No se pudo completar el registro',
    carry: 'Tu visita viene contigo: lo que creaste como {name} pasa a ser tuyo, como un alter ego de tu cuenta nueva.'
  },
  google: {
    continue: 'Continuar con Google',
    keep: 'Conservarla con Google',
    failed: 'No se pudo iniciar sesión con Google',
    failedCode: 'No se pudo iniciar sesión con Google (código {code})',
    errors: {
      40107: 'Ninguna identidad de pathos está vinculada a esa cuenta de Google. Entra con tu contraseña y vincúlala desde la ventana de identidad o, si estás de visita, usa “Conservarla con Google”.',
      40108: 'Ese inicio de sesión con Google caducó o ya se usó. Inténtalo de nuevo.',
      40109: 'Google no completó el inicio de sesión. Inténtalo de nuevo.',
      40931: 'Esa cuenta de Google ya tiene una identidad de pathos. Continúa con Google para entrar en ella.',
      50320: 'El inicio de sesión con Google no está configurado en este servidor.'
    }
  },
  errors: {
    40100: 'Secreto no válido',
    40101: 'Ese secreto ya se usó',
    40103: 'Usuario o contraseña incorrectos',
    40105: 'El secreto de recuperación no corresponde a ese usuario',
    40106: 'Ese nombre de usuario ya está en uso'
  },
  wall: {
    title: 'Tu prueba gratuita llegó a su límite.',
    titleOf: 'Tu prueba gratuita llegó a su límite de {counter}.',
    invite: 'Tengo un secreto de invitación',
    noteVisitor: 'Con Google, lo que creas se guarda en tu propio Google Drive, con tu permiso.',
    noteKept: 'Tu visita se conserva con Google. Por ahora es una copia, así que los límites de la prueba siguen. Un secreto de invitación abre una cuenta completa y tu visita viene contigo.',
    noteGuest: 'Conservar la visita con Google pone una copia de lo que creas en tu propio Google Drive, con tu permiso. Los límites de la prueba siguen por ahora. Un secreto de invitación abre una cuenta completa y tu visita viene contigo.'
  },
  counter: {
    posts: 'publicaciones',
    nodes: 'nodos',
    labels: 'etiquetas',
    uploads: 'archivos subidos',
    operations: 'operaciones',
    storage: 'almacenamiento',
    elements: 'elementos',
    comments: 'comentarios',
    files: 'archivos',
    fileSize: 'tamaño de archivo',
    uploadSpace: 'espacio para subir archivos',
    typingReports: 'reportes de escritura de hoy',
    questions: 'preguntas a Talavero',
    transcriptions: 'transcripciones',
    recordingLength: 'duración de la grabación'
  },
  notice: {
    full: {
      title: 'La prueba gratuita está llena en este momento.',
      note: 'Más tarde se vuelven a abrir lugares para visitas. Aún puedes iniciar sesión o unirte con un secreto de invitación.'
    },
    address: {
      title: 'Esta conexión ya usó sus visitas de prueba de hoy.',
      note: 'Se abre otra en menos de un día. Aún puedes iniciar sesión o unirte con un secreto de invitación.'
    },
    google: {
      title: 'Tu visita se conserva con Google.',
      note: 'Tu sesión aquí terminó. Continúa con Google para volver a lo que creaste.'
    },
    bound: {
      title: 'Esa cuenta de Google ya tiene una identidad de pathos.',
      note: 'Continúa con Google para entrar en ella. Una cuenta con invitación se lleva esta visita, como un alter ego. Una visita conservada con Google no: si quieres llevarte esta, descarga antes tu bolsa.'
    },
    join: {
      title: 'Únete para usar esto.',
      note: 'Como visitante puedes leer, publicar y subir archivos. Esta herramienta necesita una cuenta: inicia sesión o únete con un secreto de invitación.'
    }
  },
  page: {
    // The slogan stays in English in every language.
    sloganRest: 'Set your mind at rest.',
    sloganBlaze: 'Set your heart ablaze.',
    legal: 'Legal',
    privacy: 'privacidad',
    terms: 'términos',
    assistance: 'asistencia'
  }
}
