export default {
  numbered: 'entidad #{id}',
  alterEgos: {
    title: 'Alter egos',
    actingAs: 'actúas como',
    returnToRoot: 'Volver a la identidad raíz',
    subOf: 'subentidades de {name}',
    empty: 'aún no hay alter egos',
    new: 'Nuevo alter ego…',
    newOf: 'Nuevo alter ego de {name}',
    thisEntity: 'esta entidad',
    name: 'Nombre',
    bio: 'Biografía (opcional)',
    inherit: 'heredar de tu identidad raíz',
    inheritPhoto: 'foto de perfil (la cara de la raíz)',
    inheritBio: 'biografía (solo si no escribes una arriba)',
    disclosure: 'visibilidad del origen',
    disclosePublic: 'público: cualquiera puede seguir esta identidad hasta ti',
    disclosePrivate: 'privado: los demás ven que el hilo se desvanece antes de llegar a ti',
    disclosureHint: 'La elección se guarda como el registro ORIGIN del perfil: un ajuste normal de privacidad que puedes cambiar después desde la constelación de origen.',
    mint: 'Crear identidad',
    createdPublic: 'Se creó el alter ego “{name}”, con origen público',
    createdPrivate: 'Se creó el alter ego “{name}”, con origen privado',
    createFailed: 'No se pudo crear',
    switchFailed: 'No se pudo cambiar',
    logInAs: 'Entrar como {name}'
  },
  mask: {
    nowActing: 'Ahora actúas como {name}',
    acting: 'en uso',
    switchFailed: 'no se pudo cambiar',
    putOn: 'Ponerme la máscara'
  },
  card: {
    noBio: '(sin biografía)',
    joined: 'ingreso',
    organization: 'organización',
    members: '{count} miembro | {count} miembros',
    origin: 'origen',
    originPioneer: 'la entidad pionera: la primera de esta instalación',
    joinedWhen: 'ingreso: {when}'
  },
  pioneerName: 'Entidad pionera',
  pioneerMark: 'entidad pionera',
  anchors: {
    title: 'Anclas',
    mintedAt: 'creación',
    noMoment: 'sin momento anclado',
    profileSkeleton: 'esqueleto del perfil',
    wallet: 'billetera',
    receipt: 'recibo',
    invite: {
      title: 'secreto de invitación',
      hint: 'Comparte este secreto con quien quieras invitar. Cada secreto sirve una sola vez, y la espera hasta tu próxima invitación se duplica cada vez que haces una.',
      number: 'Invitación #{number}',
      unlocked: 'disponible',
      unlocksIn: 'disponible en {wait}',
      inherited: '({count} heredada de quien te invitó) | ({count} heredadas de quien te invitó)',
      generate: 'Generar secreto',
      fresh: 'Secreto · sin usar',
      freshHint: 'recién creado: haz clic para verlo',
      notYet: 'Todavía no: la invitación #{number} estará disponible en {wait}',
      failed: 'No se pudo generar'
    },
    recovery: {
      title: 'recuperación de contraseña',
      hint: 'Tú invitaste a esta persona. Si no puede entrar, crea un secreto de recuperación y entrégaselo: solo restablece su contraseña, una vez, y solo le sirve a ella.',
      mint: 'Crear secreto de recuperación',
      failed: 'No se pudo crear'
    },
    sessions: {
      title: 'sesiones',
      empty: 'no hay sesiones en la lista: los tokens creados antes del registro de sesiones no aparecen hasta su próximo inicio de sesión',
      unknownDevice: 'dispositivo desconocido',
      google: 'inició sesión con Google',
      current: 'este dispositivo',
      revoke: 'Revocar esta sesión',
      lastSeen: 'última actividad'
    },
    secrets: {
      title: 'tus secretos',
      empty: 'aún no hay secretos',
      numbered: 'Secreto #{id}',
      reset: 'recuperación · {status}',
      keyStatus: 'llave · {status}',
      status: {
        used: 'usado',
        unused: 'sin usar',
        active: 'activa',
        revoked: 'revocada'
      },
      key: 'llave',
      recovered: 'recuperó',
      recovers: 'recupera',
      usedBy: 'usado por'
    }
  },
  wait: {
    seconds: '{count} s',
    minutes: '{count} min',
    hours: '{count} h',
    days: '{count} d',
    years: '{count} años'
  },
  contributions: {
    instances: 'Instancias',
    plumbing: 'internas',
    noInstances: 'Aún no hay instancias de esqueletos.',
    ofSchema: 'de {schema}',
    posts: 'Publicaciones',
    noPosts: 'Aún no hay publicaciones.',
    postNumbered: 'publicación #{id}',
    content: 'Contenido',
    noContent: 'Aún no hay contenido subido.'
  },
  loadMore: 'cargar más',
  members: {
    open: 'abrir {name}',
    sounds: '{count} sonido público | {count} sonidos públicos',
    founder: 'fundación',
    member: 'miembro',
    formerMember: 'exmiembro',
    since: 'desde {year}',
    until: 'hasta {year}',
    title: 'Miembros',
    memberOf: 'Miembro de'
  },
  orgPanel: {
    title: 'Organización',
    open: 'Abrir la página de la organización',
    locked: 'La vida interna de {org} pertenece a sus miembros.',
    lockedHint: 'Se entra por invitación: un miembro puede enviarte una por chat o compartirte un secreto de ingreso.',
    tree: 'árbol de decisiones',
    noSeats: 'Aún no hay puestos.',
    subOrgs: 'suborganizaciones',
    noSubOrgs: 'Aún no hay suborganizaciones.',
    members: '{count} miembro | {count} miembros'
  },
  myOrgs: {
    title: 'Mis organizaciones',
    admin: 'admin',
    subOrgOf: 'suborganización de {org}'
  },
  polls: {
    title: 'Mis votaciones',
    empty: 'Aún no hay votaciones de acceso: aparecen aquí cuando alguien pide ver tu contenido o tú pides ver el de alguien más.',
    youDecide: 'tú decides',
    yourRequest: 'tu solicitud'
  },
  reference: {
    title: 'Referencia'
  },
  references: {
    title: 'Dónde aparece',
    related: 'Relación',
    open: '{role}: abrir',
    published: 'Publicó',
    made: 'Hizo',
    madeWithOthers: 'Hizo con otros',
    appearsIn: 'Aparece en',
    subjectOf: 'Es el tema de',
    mentionedIn: 'Se menciona en'
  },
  relation: {
    PUBLISHER: 'publica',
    AUTHOR: 'autoría',
    COAUTHOR: 'coautoría',
    FEATURED: 'participa',
    SUBJECT: 'tema',
    MENTIONED: 'mención'
  },
  origin: {
    title: 'Constelación de origen',
    fog: 'el hilo se desvanece aquí',
    fogHint: 'esta identidad mantiene su origen en privado',
    thisEntity: 'esta entidad',
    youAreHere: 'estás aquí',
    hidden: 'origen oculto para los demás',
    visible: 'origen visible para todos',
    empty: 'nada que desenredar',
    unravelsTo: 'se desenreda hasta',
    invitedBy: 'con invitación de',
    hops: 'a {count} salto | a {count} saltos',
    you: 'tú',
    thisIsYou: 'Eres tú',
    chain: 'Cadena de invitaciones: {names}',
    disclosed: 'Origen a la vista: todos pueden ver el hilo',
    concealed: 'Origen oculto: los demás ven que el hilo se desvanece',
    changeFailed: 'no se pudo cambiar la visibilidad'
  },
  related: {
    title: 'Entidades relacionadas: de quién es o de quién trata'
  }
}
