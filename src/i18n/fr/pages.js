export default {
  // ConnectPage: an application asks for an account
  connect: {
    head: 'connexion',
    gets: 'L’application reçoit',
    name: 'Votre nom',
    work: 'Ce que vous y créez',
    approve: 'Connecter',
    linkGoogle: 'Associer Google',
    otherAccount: 'Utiliser un autre compte',
    over: {
      gone: 'Cette demande n’est pas disponible.',
      framed: 'Ouvrez cette page dans son propre onglet.',
      away: 'pathos.cloud n’a pas répondu. Rechargez pour réessayer.'
    },
    obstacle: {
      google: 'Associez d’abord Google. Une copie de ce que vous créez va sur votre Drive.',
      seat: 'Ce compte fait déjà partie de son équipe.'
    },
    changed: 'Un autre compte est maintenant connecté.',
    failed: 'Cela n’a pas fonctionné. Réessayez.',
    googleAway: 'Google n’est pas disponible pour le moment.'
  },
  // ErrorNotFound
  notFound: {
    art: 'Talavero, le poulpe de porcelaine, garde un chemin qui n’existe pas',
    text: 'Chemin introuvable dans la pathchain. Talavero a cherché partout : ce qui devait être ici n’a jamais été créé, ou l’adresse est mal tapée.',
    back: 'Retour au feed'
  },
  // FeedPage
  feed: {
    expand: 'Déplier le feed',
    collapse: 'Replier le feed',
    resize: 'Faites glisser pour redimensionner le feed : la barre sert de poignée'
  },
  // FileTreePage
  files: {
    title: 'Arborescence',
    browseAll: 'tout parcourir',
    mine: 'mon sous-arbre',
    reload: 'recharger',
    entity: 'entité #{id}',
    you: 'vous',
    all: 'tous les fichiers',
    allHint: 'registres partagés + sous-arbres par propriétaire',
    owner: 'sous-arbre du propriétaire',
    loading: 'chargement de l’arbre…',
    empty: 'Pas encore de dossier de fichiers.',
    loadFailed: 'échec du chargement',
    treeFailed: 'échec du chargement de l’arbre'
  },
  // LabelExplorerPage
  labels: {
    title: 'Étiquettes',
    search: 'Chercher une étiquette…',
    results: 'Résultats : cliquez pour creuser jusqu’à l’un d’eux',
    system: 'Étiquettes système : creusez dans un carré pour découvrir sa descendance',
    unread: 'Impossible de charger les étiquettes : {reason}',
    unknownError: 'erreur inconnue',
    empty: 'Aucune étiquette système. Lancez le script d’initialisation :'
  },
  // LegalPage: the words round a document in English; round a Spanish one the
  // page speaks Spanish by itself
  legal: {
    nav: 'Documents légaux',
    privacy: 'confidentialité',
    terms: 'conditions',
    assistance: 'assistance',
    unavailable: 'Cette page n’est pas disponible pour le moment. Écrivez à {address}',
    receipt: 'lu en direct depuis une note signée par {author}',
    version: 'version {hash}',
    appSection: 'cette section fait partie de l’application elle-même, pas de la note signée ci-dessus'
  },
  // NodeEditPage
  nodeEdit: {
    back: 'Retour à la visionneuse',
    editing: 'Modification',
    notFound: 'Nœud introuvable.',
    notYours: 'Vous ne pouvez modifier que vos propres nœuds.',
    view: 'Voir le nœud',
    saved: 'Enregistré.',
    saveFailed: 'Échec de l’enregistrement',
    error: 'Erreur'
  },
  // NodeExplorerPage
  nodes: {
    title: 'Nœuds',
    search: 'Chercher un contenu…'
  },
  // SkeletonExplorerPage
  skeletons: {
    title: 'Squelettes',
    filter: 'Filtrer les squelettes…',
    roots: 'Modèles et répertoires : creusez dans un carré pour découvrir ses instances',
    empty: 'Aucun squelette. Lancez les scripts d’initialisation :'
  },
  // OrgDetailPage
  org: {
    members: '{count} membre | {count} membres',
    subOf: 'sous-org. de {name}',
    acting: 'actif',
    wear: 'Mettre le masque',
    wearFailed: 'échec du changement',
    nowActing: 'Identité active : {name}',
    locked: 'La vie interne de {name} est réservée à ses membres.',
    lockedHint: 'On devient membre sur invitation : un membre peut vous en envoyer une par chat, ou vous donner un secret d’adhésion.',
    missing: 'Cette organisation n’existe pas.',
    tree: 'arbre de décision',
    subs: 'sous-organisations',
    subsEmpty: 'Aucune sous-organisation.',
    subNew: 'Nouvelle sous-organisation',
    subName: 'Nom de la sous-organisation',
    subLead: 'Dirigée par (masque)',
    subFailed: 'échec de la création',
    rules: 'règles',
    rulesEmpty: 'Aucune règle chaînée : publiez en tant qu’organisation, puis chaînez la publication ici.',
    resources: 'arbre des ressources',
    resourcesEmpty: 'Rien de partagé pour l’instant.',
    share: 'partager quelque chose',
    shareHint: 'Choisissez un élément qui vous appartient : l’organisation et chaque masque de membre y reçoivent accès, et il rejoint l’arbre des ressources.',
    shared: 'Partagé : accès accordé à {count} masque. | Partagé : accès accordé à {count} masques.',
    shareFailed: 'échec du partage',
    invite: 'inviter une entité',
    inviteFind: 'Trouver une entité…',
    inviteRole: 'Fonction (une donnée, p. ex. « VP Sorcellerie et Propagande »)',
    inviteReports: 'Dépend de (masque)',
    inviteAdmin: 'Poste d’admin',
    inviteMessage: 'Message (accompagne l’invitation dans le chat)',
    inviteSend: 'Envoyer l’invitation',
    inviteSent: 'Invitation envoyée : elle arrive par chat.',
    inviteSentTo: 'Invitation envoyée à {name} : elle arrive par chat.',
    inviteFailed: 'échec de l’invitation'
  },
  // OrganizationsPage
  orgs: {
    title: 'Organisations',
    // to found (create) one
    found: 'Fonder une organisation',
    foundConfirm: 'Fonder',
    foundFailed: 'échec de la création',
    new: 'nouvelle organisation',
    name: 'Nom',
    roleTitle: 'Votre fonction',
    about: 'À propos (facultatif)',
    invitations: 'invitations',
    inviteRole: 'en tant que « {title} »',
    inviteFrom: 'de {name}',
    accepted: 'Bienvenue : votre masque est prêt.',
    acceptFailed: 'l’acceptation a échoué',
    mine: 'mes organisations',
    mineEmpty: 'Vous n’appartenez à aucune organisation : fondez-en une ci-dessus, ou utilisez un secret d’adhésion ci-dessous.',
    admin: 'admin',
    join: 'rejoindre avec un secret',
    joinHint: 'Quelqu’un vous a donné le secret d’adhésion d’une organisation ? Utilisez-le ici : votre masque est créé aussitôt.',
    joinSecret: 'Secret d’adhésion (hash)',
    joinSubmit: 'Rejoindre',
    joined: 'C’est fait : votre masque est prêt.',
    joinFailed: 'échec de l’adhésion'
  }
}
