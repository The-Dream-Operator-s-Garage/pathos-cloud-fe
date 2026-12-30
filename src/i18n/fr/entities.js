export default {
  numbered: 'entité #{id}',
  alterEgos: {
    title: 'Alter ego',
    actingAs: 'en tant que',
    returnToRoot: 'Revenir à l’identité racine',
    subOf: 'sous-entités de {name}',
    empty: 'aucun alter ego',
    new: 'Nouvel alter ego…',
    newOf: 'Nouvel alter ego de {name}',
    thisEntity: 'cette entité',
    name: 'Nom',
    bio: 'Bio (facultatif)',
    inherit: 'hériter de votre identité racine',
    inheritPhoto: 'photo de profil (le visage de la racine)',
    inheritBio: 'bio (seulement si rien n’est écrit ci-dessus)',
    disclosure: 'visibilité de l’origine',
    disclosePublic: 'publique : tout le monde peut remonter de cette identité jusqu’à vous',
    disclosePrivate: 'privée : pour les autres, le fil s’efface avant de vous atteindre',
    disclosureHint: 'Ce choix est conservé dans l’enregistrement ORIGIN du profil : un réglage ordinaire de confidentialité, que vous pourrez changer plus tard depuis la constellation d’origine.',
    mint: 'Créer l’identité',
    createdPublic: 'Alter ego « {name} » créé : origine publique',
    createdPrivate: 'Alter ego « {name} » créé : origine privée',
    createFailed: 'Échec de la création',
    switchFailed: 'Échec du changement',
    logInAs: 'Se connecter en tant que {name}'
  },
  mask: {
    nowActing: 'Identité active : {name}',
    acting: 'actif',
    switchFailed: 'échec du changement',
    putOn: 'Mettre le masque'
  },
  card: {
    noBio: '(pas de bio)',
    joined: 'arrivée',
    organization: 'organisation',
    members: '{count} membre | {count} membres',
    origin: 'origine',
    originPioneer: 'le pionnier : la première entité de cette installation',
    joinedWhen: 'arrivée {when}'
  },
  pioneerName: 'Pionnier',
  pioneerMark: 'pionnier',
  anchors: {
    title: 'Ancrages',
    mintedAt: 'créé au moment',
    noMoment: 'aucun moment ancré',
    profileSkeleton: 'squelette du profil',
    wallet: 'portefeuille',
    receipt: 'reçu',
    invite: {
      title: 'secret d’invitation',
      hint: 'Partagez ce secret avec la personne que vous voulez inviter. Chaque secret ne sert qu’une fois, et l’attente avant votre prochaine invitation double à chaque invitation envoyée.',
      number: 'Invitation n° {number}',
      unlocked: 'disponible',
      unlocksIn: 'disponible dans {wait}',
      inherited: '({count} héritée de la personne à l’origine de votre invitation) | ({count} héritées de la personne à l’origine de votre invitation)',
      generate: 'Générer un secret',
      fresh: 'Secret · inutilisé',
      freshHint: 'tout juste créé : cliquez pour le voir',
      notYet: 'Pas encore : l’invitation n° {number} sera disponible dans {wait}',
      failed: 'Échec de la génération'
    },
    recovery: {
      title: 'récupération du mot de passe',
      hint: 'Cette personne est arrivée par votre invitation. Si elle n’a plus accès à son compte, créez un secret de récupération et donnez-le-lui : il réinitialise seulement son mot de passe, une seule fois, et seulement pour elle.',
      mint: 'Créer un secret de récupération',
      failed: 'Échec de la création'
    },
    sessions: {
      title: 'sessions',
      empty: 'aucune session listée : les jetons créés avant le suivi des sessions n’apparaissent qu’à la prochaine connexion',
      unknownDevice: 'appareil inconnu',
      google: 'connexion avec Google',
      current: 'cet appareil',
      revoke: 'Révoquer cette session',
      lastSeen: 'dernière activité'
    },
    secrets: {
      title: 'vos secrets',
      empty: 'aucun secret créé',
      numbered: 'Secret #{id}',
      reset: 'réinitialisation · {status}',
      keyStatus: 'clé · {status}',
      status: {
        used: 'utilisé',
        unused: 'inutilisé',
        active: 'active',
        revoked: 'révoquée'
      },
      key: 'clé',
      recovered: 'compte récupéré',
      recovers: 'récupère le compte',
      usedBy: 'utilisé par'
    }
  },
  wait: {
    seconds: '{count} s',
    minutes: '{count} min',
    hours: '{count} h',
    days: '{count} j',
    years: '{count} ans'
  },
  contributions: {
    instances: 'Instances',
    plumbing: 'mécanique interne',
    noInstances: 'Aucune instance de squelette.',
    ofSchema: 'de {schema}',
    posts: 'Publications',
    noPosts: 'Aucune publication.',
    postNumbered: 'publication #{id}',
    content: 'Contenu',
    noContent: 'Aucun contenu importé.'
  },
  loadMore: 'charger plus',
  members: {
    open: 'ouvrir {name}',
    sounds: '{count} son public | {count} sons publics',
    founder: 'membre fondateur',
    member: 'membre',
    formerMember: 'ancien membre',
    since: 'depuis {year}',
    until: 'jusqu’en {year}',
    title: 'Membres',
    memberOf: 'Membre de'
  },
  orgPanel: {
    title: 'Organisation',
    open: 'Ouvrir la page de l’organisation',
    locked: 'La vie interne de {org} est réservée à ses membres.',
    lockedHint: 'On devient membre sur invitation : un membre peut vous en envoyer une par chat, ou vous donner un secret d’adhésion.',
    tree: 'arbre de décision',
    noSeats: 'Aucun poste.',
    subOrgs: 'sous-organisations',
    noSubOrgs: 'Aucune sous-organisation.',
    members: '{count} membre | {count} membres'
  },
  myOrgs: {
    title: 'Mes organisations',
    admin: 'admin',
    subOrgOf: 'sous-org. de {org}'
  },
  polls: {
    title: 'Mes sondages',
    empty: 'Aucun sondage d’accès : ils apparaissent ici quand quelqu’un demande votre contenu, ou quand vous demandez celui de quelqu’un d’autre.',
    youDecide: 'à vous de décider',
    yourRequest: 'votre demande'
  },
  reference: {
    title: 'Référence'
  },
  references: {
    title: 'Référencé dans',
    related: 'En lien',
    open: '{role} : ouvrir',
    published: 'A publié',
    made: 'A créé',
    madeWithOthers: 'A créé avec d’autres',
    appearsIn: 'Apparaît dans',
    subjectOf: 'Est le sujet de',
    mentionedIn: 'Mentions'
  },
  relation: {
    PUBLISHER: 'publication',
    AUTHOR: 'auteur',
    COAUTHOR: 'coauteur',
    FEATURED: 'participation',
    SUBJECT: 'sujet',
    MENTIONED: 'mention'
  },
  origin: {
    title: 'Constellation d’origine',
    fog: 'le fil s’efface ici',
    fogHint: 'cette identité garde son origine privée',
    thisEntity: 'cette entité',
    youAreHere: 'vous êtes ici',
    hidden: 'origine masquée aux autres',
    visible: 'origine visible par tout le monde',
    empty: 'rien à dérouler',
    unravelsTo: 'remonte à',
    invitedBy: 'sur invitation de',
    hops: 'à {count} degré | à {count} degrés',
    you: 'vous',
    thisIsYou: 'C’est vous',
    chain: 'Chaîne d’invitations : {names}',
    disclosed: 'Origine dévoilée : le fil est visible par tout le monde',
    concealed: 'Origine masquée : les autres voient le fil s’effacer',
    changeFailed: 'impossible de changer la visibilité'
  },
  related: {
    title: 'Entités en lien : de qui, ou de quoi, il s’agit'
  }
}
