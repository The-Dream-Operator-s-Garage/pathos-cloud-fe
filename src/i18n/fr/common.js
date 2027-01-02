export default {
  action: {
    close: 'Fermer',
    cancel: 'Annuler',
    cancelEsc: 'Annuler (Échap)',
    save: 'Enregistrer',
    saveEnter: 'Enregistrer (Entrée)',
    sendEnter: 'Envoyer (Entrée)',
    create: 'Créer',
    discard: 'Abandonner',
    remove: 'Retirer',
    delete: 'Supprimer',
    edit: 'Modifier',
    rename: 'Renommer',
    copy: 'Copier',
    copied: 'Copié',
    refresh: 'Actualiser',
    revoke: 'Révoquer',
    undo: 'Annuler',
    done: 'Terminé',
    notNow: 'Pas maintenant',
    tryAgain: 'Réessayer',
    showMore: 'Afficher plus',
    preview: 'Aperçu',
    back: 'Retour',
    forward: 'Suivant',
    moveUp: 'Monter',
    moveDown: 'Descendre',
    accept: 'Accepter',
    decline: 'Refuser',
    publish: 'Publier',
    unpublish: 'Dépublier',
    retry: 'réessayer'
  },
  word: {
    untitled: 'sans titre',
    loading: 'chargement…',
    failed: 'échec',
    required: 'Obligatoire'
  },
  // sizes, after a number
  unit: { B: 'o', kB: 'ko', KB: 'Ko', MB: 'Mo', GB: 'Go' },
  count: {
    more: '{count} de plus',
    plusMore: '+{count} autre | +{count} autres',
    of: '{used} sur {limit}'
  },
  window: {
    minimize: 'Réduire',
    maximize: 'Agrandir',
    restoreSize: 'Rétablir la taille'
  },
  time: {
    justNow: 'à l’instant',
    secondsAgo: 'il y a {count} s',
    minutesAgo: 'il y a {count} min',
    hoursAgo: 'il y a {count} h',
    daysAgo: 'il y a {count} j',
    future: '{date} (futur ?)'
  },
  error: {
    connection: 'Erreur de connexion',
    unknown: 'Une erreur est survenue'
  },
  // Text of utils/, stores/, composables/ and services/: one group a file,
  // named after it.
  labelBundles: {
    platform: '{root} : les étiquettes de la plateforme (vérifiées)',
    addedBy: 'étiquettes ajoutées par {name}',
    by: '{root} : étiquettes de {name}'
  },
  madeBy: {
    all: 'tout',
    without: {
      original: 'sans originaux',
      alterEgo: 'sans alter ego',
      agent: 'sans agents',
      ghost: 'sans fantômes',
      other: 'sans autres'
    },
    original: { word: 'original', title: 'Créé par une personne invitée, en son nom propre' },
    alterEgo: { word: 'alter ego', title: 'Créé par un alter ego ou le masque d’une organisation' },
    agent: { word: 'agent', title: 'Créé par un agent' },
    ghost: { word: 'fantôme', title: 'Créé pendant une visite d’essai (un fantôme hébergé)' },
    other: { word: 'autre', title: 'Créé par une organisation ou un autre type d’entité' }
  },
  navActions: {
    // What was done at a stop of the trail, as a completed act.
    act: {
      other: 'Action',
      VISIT: 'Visite',
      BACK: 'Retour en arrière',
      FORWARD: 'Retour en avant',
      CHECKPOINT: 'Repère posé',
      CHECKPOINT_BACK: 'Retour au repère',
      CHECKPOINT_FORWARD: 'Avance au repère',
      INTERACT: 'Lien suivi',
      OPEN_WINDOW: 'Fenêtre ouverte',
      MINIMIZE_WINDOW: 'Fenêtre réduite',
      RESTORE_WINDOW: 'Fenêtre rétablie',
      MAXIMIZE_WINDOW: 'Fenêtre agrandie',
      CLOSE_WINDOW: 'Fenêtre fermée',
      SWITCH_VIEW: 'Vue changée',
      OPEN_MAKER: 'Éditeur de publications ouvert',
      CLOSE_MAKER: 'Éditeur de publications fermé',
      OPEN_UPLOADER: 'Importation ouverte',
      CLOSE_UPLOADER: 'Importation fermée',
      OPEN_BUILDER: 'Éditeur de schémas ouvert',
      CLOSE_BUILDER: 'Éditeur de schémas fermé',
      OPEN_LABELS: 'Éditeur d’étiquettes ouvert',
      CLOSE_LABELS: 'Éditeur d’étiquettes fermé',
      OPEN_CAPTURE: 'Capture ouverte',
      CLOSE_CAPTURE: 'Capture fermée',
      OPEN_BUGS: 'Fenêtre des bugs ouverte',
      CLOSE_BUGS: 'Fenêtre des bugs fermée',
      FILE_BUG: 'Bug signalé',
      CREATE_POST: 'Publication',
      CREATE_NODE: 'Nœud créé',
      COMMENT: 'Commentaire',
      FORK: 'Fork',
      EDIT: 'Modification',
      SAVE_DRAFT: 'Brouillon enregistré',
      DISCARD_DRAFT: 'Brouillon abandonné',
      PROMOTE: 'Brouillon publié',
      UPLOAD: 'Importation',
      UPLOAD_IMAGE: 'Image importée',
      UPLOAD_VIDEO: 'Vidéo importée',
      UPLOAD_AUDIO: 'Audio importé',
      UPLOAD_DOC: 'Document importé',
      CREATE_NOTE: 'Note écrite',
      CREATE_LINK: 'Lien enregistré',
      CAPTURE_PHOTO: 'Photo prise',
      CAPTURE_VIDEO: 'Vidéo filmée',
      CAPTURE_AUDIO: 'Note vocale enregistrée',
      VERSION_NOTE: 'Version de note enregistrée',
      NOTE_TO_POST: 'Note changée en publication',
      LINK_TO_POST: 'Lien changé en publication',
      NEW_DRAFT: 'Brouillon commencé',
      SKELETON_DRAFT: 'Squelette ébauché',
      ATTACH: 'Élément attaché',
      DELETE: 'Suppression',
      VOTE_UP: 'Vote pour',
      VOTE_DOWN: 'Vote contre',
      UNVOTE: 'Vote repris',
      POLL_VOTE: 'Vote au sondage',
      POLL_REVERSE: 'Vote au sondage inversé',
      CLAIM: 'Affirmation posée',
      CLAIM_VOTE: 'Affirmation soutenue',
      CLAIM_RETRACT: 'Affirmation rétractée',
      PIN: 'Épinglé',
      UNPIN: 'Désépinglé',
      LABEL_ATTACH: 'Étiqueté',
      LABEL_CREATE: 'Étiquette créée',
      LABEL_FORK: 'Étiquette forkée',
      LABEL_SUGGEST: 'Étiquette suggérée',
      LABEL_DELETE: 'Étiquette supprimée',
      LABEL_RENAME: 'Étiquette renommée',
      LABEL_MOVE: 'Étiquette déplacée',
      DASHBOARD_ADD: 'Ajout au tableau de bord',
      DASHBOARD_REMOVE: 'Retrait du tableau de bord',
      SKELETON_CREATE: 'Schéma créé',
      SKELETON_FORK: 'Schéma forké',
      INSTANTIATE: 'Instance créée',
      SLOT_SET: 'Champ rempli',
      SLOT_CLEAR: 'Champ vidé',
      SLOT_DECLARE: 'Champ déclaré',
      AXIS_SET: 'Axe défini',
      ORDER_SET: 'Ordre changé',
      SNAPSHOT: 'Instantané pris',
      LOCK: 'Verrouillé',
      UNLOCK: 'Déverrouillé',
      GRANT: 'Accès accordé',
      REVOKE: 'Accès révoqué',
      PUBLISH: 'Rendu public',
      REQUEST_ACCESS: 'Accès demandé',
      CHAT_START: 'Chat commencé',
      CHAT_SEND: 'Message envoyé',
      ORG_CREATE: 'Organisation créée',
      ORG_INVITE: 'Invitation envoyée',
      ORG_JOIN: 'Organisation rejointe',
      TRANSFER: 'DOG envoyés',
      IDENTITY_SWITCH: 'Identité changée'
    }
  },
  platonic: {
    line: 'platonique · sous la garde de {steward} : lu dans des liens publics, pas écrit par cette entité',
    lineOf: '{kind} platonique · sous la garde de {steward} : lu dans des liens publics, pas écrit par cette entité',
    library: 'la bibliothèque DOG',
    kind: {
      person: 'personne',
      channel: 'chaîne',
      artist: 'artiste',
      band: 'groupe',
      character: 'personnage',
      organization: 'organisation'
    }
  },
  roleBadges: {
    admin: 'Admin',
    member: 'Membre',
    asAdmin: '{badge} (admin)'
  },
  typingReadable: {
    action: {
      typed: 'saisi',
      composed: 'composé',
      pasted: 'collé',
      dropped: 'déposé',
      program: 'programme',
      deleted: 'supprimé',
      replaced: 'remplacé'
    },
    column: { at: 'à', action: 'action', text: 'texte' },
    earlier: '+{count} plus tôt | +{count} plus tôt'
  },
  typingView: {
    honesty: 'Une trace de saisie, jamais un certificat : elle montre ce que ce navigateur a enregistré et ce que le serveur a reçu, pas qu’une main humaine l’a tapé.',
    status: {
      complete: { word: 'complète', title: 'chaque version a une trace, chaque bloc a été rejoué, et chaque relecture aboutit au texte de la version' },
      partial: { word: 'partielle', title: 'une partie du texte n’a pas de trace ; rien dans la trace ne se contredit' },
      broken: { word: 'rompue', title: 'les éléments de preuve se contredisent' },
      untraced: { word: 'sans trace', title: 'cette version n’a pas de trace de saisie' }
    },
    tag: {
      typed: { word: 'saisi', title: 'tapé au clavier' },
      composed: { word: 'composé', title: 'saisi par composition, correction automatique ou dictée' },
      pasted: { word: 'collé', title: 'collé' },
      dropped: { word: 'déposé', title: 'déposé par glissement' },
      program: { word: 'programme', title: 'inséré par le programme (un bouton de mise en forme, une annulation, une réécriture)' },
      unaccounted: { word: 'inexpliqué', title: 'présent dans le texte sans événement qui l’y ait mis' },
      earlier: { word: 'antérieur', title: 'texte dont cette version est partie' }
    },
    break: {
      untraced: 'cette version n’a pas de trace de saisie',
      base: 'un bloc ne part pas du texte qui le précède',
      body: 'la saisie n’aboutit pas au texte de cette version',
      erased: 'un bloc a été retiré par son propriétaire',
      binned: 'un bloc est dans la corbeille de son propriétaire',
      erasedForGood: 'un bloc a été effacé par son propriétaire',
      file: 'un fichier d’événements manque ou est mal formé',
      sequence: 'un bloc ne concorde pas avec la chaîne qui l’entoure',
      range: 'un événement dépasse la fin du texte',
      result: 'les événements ne produisent pas le texte que le bloc déclare'
    },
    reason: {
      recorderOff: 'l’enregistreur était désactivé',
      erased: 'le bloc précédent a été effacé',
      noTrace: 'rien n’a été enregistré'
    },
    noReplay: {
      baseLocked: 'vous n’avez pas accès à la version précédente, donc celle-ci ne peut pas être rejouée',
      baseMissing: 'le texte dont cette version est partie n’est pas disponible, elle ne peut donc pas être rejouée',
      noBlock: 'aucun bloc de cette version ne se rejoue à partir du texte qui le précède'
    },
    count: {
      typed: '{count} saisi | {count} saisis',
      pasted: '{count} collé | {count} collés',
      program: '{count} par programme | {count} par programme'
    },
    verdict: {
      typed: 'tapé au clavier, dans le texte final',
      composed: '{typed} saisis, dont {composed} par composition, correction automatique ou dictée',
      pasted: 'collé ou déposé, dans le texte final',
      program: 'inséré par le programme, dans le texte final',
      unaccounted: 'dans le texte final sans événement qui l’y ait mis'
    }
  },
  bugs: {
    failure: {
      label: 'Problème',
      title: 'Quelque chose ne marche plus : ce qui s’est passé, ce que vous attendiez, comment y arriver',
      verb: 'Signaler le bug',
      placeholder: 'Que s’est-il passé ? À quoi vous attendiez-vous ? Les étapes qui y mènent…',
      tab: 'bug'
    },
    idea: {
      label: 'Idée',
      title: 'Une correction ou une idée, écrite comme vous la donneriez à la couche de prompts',
      verb: 'Envoyer l’idée',
      placeholder: 'Le changement, écrit comme un prompt : que faire, où, et comment savoir que ça marche…',
      tab: 'idée'
    }
  },
  capture: {
    tab: 'capture',
    recorder: { act: 'Enregistrer', title: 'Enregistrer une note vocale', tab: 'audio' },
    camera: { act: 'Prendre une photo', title: 'Prendre une photo ou une vidéo', tab: 'caméra' },
    notepad: { act: 'Prendre une note', title: 'Écrire une note', tab: 'note' },
    file: { act: 'Importer un fichier', title: 'Importer des fichiers', tab: 'fichiers' },
    link: { act: 'Ajouter un lien', title: 'Ajouter un lien', tab: 'lien' }
  },
  geo: {
    title: 'Ancrer vos moments ?',
    message: 'pathos peut marquer ce que vous créez de l’endroit où vous étiez : une petite épingle sur la carte de leur moment. Seule votre ville approximative est conservée (les coordonnées sont floutées à environ 11 km avant de quitter votre navigateur).',
    share: 'Partager ma ville',
    refuse: 'Non merci'
  },
  maker: {
    commentOn: 'commentaire sur {kind} #{id}'
  },
  // Names saved in English, made again for the eye (utils/savedName.js).
  savedName: {
    page: {
      feed: 'Feed',
      nodes: 'Explorateur de nœuds',
      labels: 'Explorateur d’étiquettes',
      paths: 'Explorateur de chemins',
      skeletons: 'Squelettes',
      organizations: 'Organisations',
      files: 'Arborescence'
    },
    editNode: 'Modifier le nœud #{id}'
  },
  entityKind: {
    USER: 'utilisateur',
    BOT: 'bot',
    ORGANIZATION: 'organisation',
    ALTER_EGO: 'alter ego',
    COMMUNITY: 'communauté',
    ENTITY: 'entité',
    other: 'type {number}'
  },
  schemaBuilder: {
    blank: 'nouveau'
  },
  typing: {
    unreadable: 'état de la saisie illisible',
    notWritten: 'état de la saisie non enregistré'
  },
  useElementCard: {
    showElement: {
      entity: 'Afficher l’entité',
      node: 'Afficher le nœud',
      post: 'Afficher la publication',
      path: 'Afficher le chemin',
      label: 'Afficher l’étiquette',
      skeleton: 'Afficher le squelette',
      dashboard: 'Afficher le tableau de bord',
      moment: 'Afficher le moment',
      secret: 'Afficher le secret',
      link: 'Afficher le lien',
      element: 'Afficher l’élément'
    },
    showSkeleton: {
      entity: 'Afficher le squelette de cette entité',
      node: 'Afficher le squelette de ce nœud',
      post: 'Afficher le squelette de cette publication',
      path: 'Afficher le squelette de ce chemin',
      label: 'Afficher le squelette de cette étiquette',
      skeleton: 'Afficher le squelette de ce squelette',
      dashboard: 'Afficher le squelette de ce tableau de bord',
      moment: 'Afficher le squelette de ce moment',
      secret: 'Afficher le squelette de ce secret',
      link: 'Afficher le squelette de ce lien',
      element: 'Afficher le squelette de cet élément'
    },
    openGrid: 'Ouvrir la grille de ce squelette dans la visionneuse flottante',
    openSkeleton: {
      entity: 'Afficher le squelette de cette entité dans la visionneuse flottante',
      node: 'Afficher le squelette de ce nœud dans la visionneuse flottante',
      post: 'Afficher le squelette de cette publication dans la visionneuse flottante',
      path: 'Afficher le squelette de ce chemin dans la visionneuse flottante',
      label: 'Afficher le squelette de cette étiquette dans la visionneuse flottante',
      skeleton: 'Afficher le squelette de ce squelette dans la visionneuse flottante',
      dashboard: 'Afficher le squelette de ce tableau de bord dans la visionneuse flottante',
      moment: 'Afficher le squelette de ce moment dans la visionneuse flottante',
      secret: 'Afficher le squelette de ce secret dans la visionneuse flottante',
      link: 'Afficher le squelette de ce lien dans la visionneuse flottante',
      element: 'Afficher le squelette de cet élément dans la visionneuse flottante'
    },
    share: {
      entity: 'Partager cette entité dans une conversation',
      node: 'Partager ce nœud dans une conversation',
      post: 'Partager cette publication dans une conversation',
      path: 'Partager ce chemin dans une conversation',
      label: 'Partager cette étiquette dans une conversation',
      skeleton: 'Partager ce squelette dans une conversation',
      dashboard: 'Partager ce tableau de bord dans une conversation',
      moment: 'Partager ce moment dans une conversation',
      secret: 'Partager ce secret dans une conversation',
      link: 'Partager ce lien dans une conversation',
      element: 'Partager cet élément dans une conversation'
    },
    open: {
      entity: 'Ouvrir cette entité dans la visionneuse flottante',
      node: 'Ouvrir ce nœud dans la visionneuse flottante',
      post: 'Ouvrir cette publication dans la visionneuse flottante',
      path: 'Ouvrir ce chemin dans la visionneuse flottante',
      label: 'Ouvrir cette étiquette dans la visionneuse flottante',
      skeleton: 'Ouvrir ce squelette dans la visionneuse flottante',
      dashboard: 'Ouvrir ce tableau de bord dans la visionneuse flottante',
      moment: 'Ouvrir ce moment dans la visionneuse flottante',
      secret: 'Ouvrir ce secret dans la visionneuse flottante',
      link: 'Ouvrir ce lien dans la visionneuse flottante',
      element: 'Ouvrir cet élément dans la visionneuse flottante'
    },
    comments: '{count} commentaire : afficher / écrire | {count} commentaires : afficher / écrire',
    forks: '{count} fork : afficher | {count} forks : afficher'
  },
  useLinkCatch: {
    tooBig: 'dépasse la limite d’importation de 25 Mo',
    linkFailed: 'Impossible d’enregistrer le lien',
    invalid: 'Lien non valide',
    fileFailed: 'Impossible d’importer le fichier'
  },
  useMadeByLens: {
    keeps: 'Filtre d’auteur : ce feed garde {kinds}. Enregistré pour tous les feeds que vous lisez',
    open: 'Filtre d’auteur : garder ou écarter le contenu selon qui l’a créé (originaux, alter ego, agents, fantômes d’essai)'
  },
  usePin: {
    pin: {
      node: 'Épingler ce nœud',
      post: 'Épingler cette publication',
      label: 'Épingler cette étiquette',
      skeleton: 'Épingler ce squelette',
      dashboard: 'Épingler ce tableau de bord',
      element: 'Épingler cet élément'
    },
    unpin: {
      node: 'Désépingler ce nœud',
      post: 'Désépingler cette publication',
      label: 'Désépingler cette étiquette',
      skeleton: 'Désépingler ce squelette',
      dashboard: 'Désépingler ce tableau de bord',
      element: 'Désépingler cet élément'
    }
  },
  useTrash: {
    noAnswer: 'la corbeille n’a pas répondu',
    restored: {
      node: 'Restauration faite : le nœud a retrouvé sa place',
      post: 'Restauration faite : la publication a retrouvé sa place',
      path: 'Restauration faite : le chemin a retrouvé sa place',
      skeleton: 'Restauration faite : le squelette a retrouvé sa place',
      dashboard: 'Restauration faite : le tableau de bord a retrouvé sa place',
      link: 'Restauration faite : le lien a retrouvé sa place',
      element: 'Restauration faite : l’élément a retrouvé sa place'
    },
    thrown: 'Mis à la corbeille. Rien n’est effacé.',
    thrownWith: 'Mis à la corbeille (avec {count} partie qui n’appartenait qu’à lui). Rien n’est effacé. | Mis à la corbeille (avec {count} parties qui n’appartenaient qu’à lui). Rien n’est effacé.',
    restore: {
      node: 'Restaurer ce nœud depuis la corbeille',
      post: 'Restaurer cette publication depuis la corbeille',
      path: 'Restaurer ce chemin depuis la corbeille',
      skeleton: 'Restaurer ce squelette depuis la corbeille',
      dashboard: 'Restaurer ce tableau de bord depuis la corbeille',
      link: 'Restaurer ce lien depuis la corbeille',
      element: 'Restaurer cet élément depuis la corbeille'
    },
    throw: {
      node: 'Mettre ce nœud à la corbeille (restauration possible)',
      post: 'Mettre cette publication à la corbeille (restauration possible)',
      path: 'Mettre ce chemin à la corbeille (restauration possible)',
      skeleton: 'Mettre ce squelette à la corbeille (restauration possible)',
      dashboard: 'Mettre ce tableau de bord à la corbeille (restauration possible)',
      link: 'Mettre ce lien à la corbeille (restauration possible)',
      element: 'Mettre cet élément à la corbeille (restauration possible)'
    }
  },
  authService: {
    visitLost: 'Votre visite n’a pas pu être emportée.'
  },
  packageService: {
    notABag: 'Ce fichier n’est pas un sac pathos.',
    damaged: 'Ce sac est endommagé ou a été modifié après sa préparation.',
    damagedAt: 'Ce sac est endommagé ou a été modifié après sa préparation ({member}).',
    alive: 'Ce sac appartient à une identité qui existe encore ici. Un sac restaure une identité disparue.',
    held: 'Quelqu’un a déjà importé ce sac.',
    importing: 'Ce sac est en cours d’importation. Réessayez dans un instant.',
    conflict: 'Ce sac est en conflit avec du contenu déjà présent ici.',
    tooLarge: 'Ce sac est trop volumineux pour être importé ici.',
    here: {
      plain: 'Ce sac cite des éléments que cette installation n’a pas. Rien n’a été importé.',
      counted: 'Ce sac cite des éléments que cette installation n’a pas ({count} manquant). Rien n’a été importé. | Ce sac cite des éléments que cette installation n’a pas ({count} manquants). Rien n’a été importé.',
      named: 'Ce sac cite des éléments que cette installation n’a pas : {names}. Rien n’a été importé.',
      namedMore: 'Ce sac cite des éléments que cette installation n’a pas : {names}, et {count} autre. Rien n’a été importé. | Ce sac cite des éléments que cette installation n’a pas : {names}, et {count} autres. Rien n’a été importé.'
    },
    foreign: {
      plain: 'Ce sac a été préparé sur une autre installation de pathos et cite des éléments que celle-ci n’a pas. Rien n’a été importé.',
      counted: 'Ce sac a été préparé sur une autre installation de pathos et cite des éléments que celle-ci n’a pas ({count} manquant). Rien n’a été importé. | Ce sac a été préparé sur une autre installation de pathos et cite des éléments que celle-ci n’a pas ({count} manquants). Rien n’a été importé.',
      named: 'Ce sac a été préparé sur une autre installation de pathos et cite des éléments que celle-ci n’a pas : {names}. Rien n’a été importé.',
      namedMore: 'Ce sac a été préparé sur une autre installation de pathos et cite des éléments que celle-ci n’a pas : {names}, et {count} autre. Rien n’a été importé. | Ce sac a été préparé sur une autre installation de pathos et cite des éléments que celle-ci n’a pas : {names}, et {count} autres. Rien n’a été importé.'
    },
    roleThere: 'l’entité {role} de cette installation-là',
    noRoom: 'Votre palier de stockage n’a pas la place : ceci ajouterait {count} élément et il vous en reste {left}. Rien n’a été importé. | Votre palier de stockage n’a pas la place : ceci ajouterait {count} éléments et il vous en reste {left}. Rien n’a été importé.',
    budget: 'Votre propre budget de stockage est trop petit pour ce sac.',
    storageSilent: 'Une partie de cet arbre est conservée sur son propre stockage, qui n’a pas répondu. Rien n’est perdu : réessayez quand il répondra.',
    secret: 'Quelque chose dans cet arbre nomme un secret, et un sac n’en contient jamais. Rien n’a été préparé.',
    serverFull: 'Ce serveur n’a pas la place de recevoir un fichier de cette taille pour le moment.',
    packing: 'Un sac est déjà en préparation pour vous. Réessayez dans un instant.',
    ownLogin: 'Seule une personne connectée avec son propre identifiant peut importer un sac.',
    cutShort: 'Le téléchargement a été interrompu. Réessayez.',
    silent: 'Le serveur n’a pas répondu. Réessayez.',
    other: 'L’opération n’a pas pu aboutir ({status}).'
  }
}
