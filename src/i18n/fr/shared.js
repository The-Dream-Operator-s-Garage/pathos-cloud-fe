export default {
  // The per-kind search bars, and the copied element every search bar offers.
  search: {
    clipboard: 'Dans votre presse-papiers',
    find: {
      posts: 'Trouver une publication…',
      entities: 'Trouver quelqu’un…',
      labels: 'Trouver une étiquette…',
      nodes: 'Trouver un nœud…',
      paths: 'Trouver un chemin…',
      skeletons: 'Trouver un schéma…',
      moments: 'Trouver un moment…',
      links: 'Trouver un lien…'
    }
  },
  // One fact on a card's foot or beside a grant.
  fact: {
    by: 'par {name}'
  },
  // The words before the thing an element came out of: "Comment on <chip>".
  origin: {
    commentOn: 'Commente',
    forkOf: 'Fork de'
  },
  // Who can read an element.
  access: {
    who: 'qui peut lire ceci',
    public: 'public : le monde entier est sur le chemin',
    history: 'historique des accès : le chemin ACCESS dans la chaîne',
    world: 'le monde entier',
    unpublish: 'Dépublier : retirer le monde entier du chemin',
    revoke: 'Révoquer {name}',
    revokeGrant: 'Révoquer cet accès',
    onlyYou: 'Rien que vous : aucun accès enregistré sur cet élément.'
  },
  // A private element, and asking its owner for access.
  locked: {
    address: 'élément privé',
    title: 'Élément privé',
    guard: 'Talavero, le poulpe de porcelaine, garde un élément privé',
    guardThis: 'Talavero, le poulpe de porcelaine, garde cet élément privé',
    text: 'Vous n’avez pas accès à cet élément. Demandez l’autorisation à son propriétaire si vous voulez vraiment voir ce contenu.',
    note: 'Vous pouvez voir le hash de cet élément, mais son contenu appartient à quelqu’un d’autre. Demandez l’accès à son propriétaire.',
    request: 'Demander l’accès',
    why: 'Pourquoi avez-vous besoin de l’accès ? (message facultatif)',
    send: 'Demander l’autorisation',
    sent: 'Demande envoyée : le propriétaire a reçu votre message et un sondage d’accès.',
    pending: 'Accès déjà demandé : le propriétaire a votre message et un sondage en attente.',
    noChannel: 'Les demandes passeront par le chat : pour l’instant, adressez-vous directement au propriétaire.',
    failed: 'Échec de la demande'
  },
  // Who, for whom and when, under a card's head.
  byline: {
    openProfile: '{name} : ouvrir le profil',
    openTheProfile: '{name} : ouvrir le profil',
    openOrganization: '{name} : ouvrir l’organisation',
    openSeatOrganization: '{name} : publié à ce poste, ouvrir l’organisation',
    openMoment: '{when} : ouvrir le moment'
  },
  foot: {
    copyAddress: 'Copier l’adresse pathchain',
    addressCopied: 'Adresse copiée'
  },
  // An element's address, recomputed and read out.
  inspection: {
    recomputes: 'l’adresse recalculée donne',
    recomputation: 'recalcul',
    binds: 'l’adresse engage',
    excludes: 'elle n’engage PAS',
    notDerivable: 'non dérivable, par conception : {reason}',
    covers: 'la signature couvre',
    fields: 'champs signés',
    signature: 'signature',
    holds: 'valable : l’adresse correspond à son moment et à son auteur',
    contradicted: 'CONTREDITE : l’adresse ne correspond pas',
    noProtobuf: 'non disponible (pas de protobuf pour refaire le calcul)',
    valid: 'valide',
    invalid: 'NON VALIDE',
    invalidWhy: 'NON VALIDE : {reason}',
    unsigned: 'non signé (élément antérieur aux signatures : seul le serveur s’en porte garant)',
    unavailable: 'non disponible'
  },
  // A file whose author keeps it on their own storage.
  held: {
    title: 'Conservé ailleurs',
    revoked: 'Son auteur le conserve sur son propre stockage et a retiré l’accès à ce serveur. Il s’affichera de nouveau si le stockage est réassocié.',
    unreachable: 'Son auteur le conserve sur son propre stockage, qui ne répond pas pour le moment.',
    checksum: 'Son auteur le conserve sur son propre stockage, et ce qui s’y trouve maintenant n’est pas ce qui avait été enregistré. Il n’est pas affiché.',
    missing: 'Son auteur le conserve sur son propre stockage, et il n’y est plus.',
    unlinked: 'Son auteur le conservait sur son propre stockage, qui n’est plus associé.',
    unread: 'Son auteur le conserve sur son propre stockage. Il n’a pas pu être lu à l’instant.'
  },
  // A pasted address or file the editor offers to add as an element.
  catch: {
    use: 'L’utiliser',
    useHint: 'Mettre ici la mini-vue du nœud #{id} : rien de nouveau n’est créé',
    addLink: 'Ajouter le lien',
    addFile: 'Ajouter le fichier',
    keepText: 'Le garder en texte simple',
    leaveFile: 'Laisser le fichier de côté',
    existing: 'déjà dans votre pathchain · nœud #{id}',
    existingWhat: '{what} : déjà dans votre pathchain · nœud #{id}',
    link: 'l’ajouter avec sa mini-vue ?',
    linkWhat: '{what} : l’ajouter avec sa mini-vue ?',
    file: '{what} : l’ajouter à votre pathchain ?',
    // {kind}: the word for the element found (vocab.kind)
    undo: 'Annuler',
    embed: 'Intégrer',
    found: '{kind} : l’intégrer avec sa mini-vue ?',
    embedded: '{kind} : intégré'
  },
  // The markdown editors (components/editor).
  editor: {
    bar: 'Mise en forme',
    write: 'Écrire',
    preview: 'Aperçu',
    refControls: 'Affichage de cette référence',
    asMini: 'Mini-vue',
    asPill: 'Pastille',
    refRemove: 'Retirer cette référence',
    lost: 'Une référence dont l’élément n’existe plus a été retirée de ce texte | {count} références dont les éléments n’existent plus ont été retirées de ce texte',
    saveVersion: 'Enregistrer la nouvelle version',
    saving: 'Enregistrement…',
    draftKept: 'Brouillon conservé',
    draftTooLong: 'Trop long pour être gardé en brouillon : enregistrez avant de quitter',
    loadFailed: 'Impossible d’ouvrir le texte',
    saveFailed: 'Impossible d’enregistrer la nouvelle version'
  },
  // The verdict light on a chip.
  integrity: {
    chained: 'chaîné à la pathchain ({origin}) : la valeur est un fait de la chaîne elle-même, redérivé et vérifié',
    contradicted: 'contredit par la chaîne ({origin}) : la chaîne dit {expected}, l’enregistrement contient {actual}',
    nothing: 'rien',
    verified: 'preuve vérifiée',
    verifiedFile: 'preuve vérifiée : fichier de chaîne présent et décodable (ce type n’est pas signé)',
    check: 'intégrité',
    violatedReport: 'intégrité rompue : {check}. Cliquez pour voir le rapport de Talavero',
    violatedNoReport: 'intégrité rompue : {check}. Rapport non disponible'
  },
  chip: {
    locked: 'Élément privé : cliquez pour demander l’accès',
    claim: 'affirmation · {status}',
    openWindow: {
      entity: 'ouvrir cette entité dans une fenêtre flottante',
      node: 'ouvrir ce nœud dans une fenêtre flottante',
      post: 'ouvrir cette publication dans une fenêtre flottante',
      path: 'ouvrir ce chemin dans une fenêtre flottante',
      label: 'ouvrir cette étiquette dans une fenêtre flottante',
      skeleton: 'ouvrir ce squelette dans une fenêtre flottante',
      dashboard: 'ouvrir ce tableau de bord dans une fenêtre flottante',
      moment: 'ouvrir ce moment dans une fenêtre flottante',
      pioneer: 'ouvrir ce pionnier dans une fenêtre flottante',
      secret: 'ouvrir ce secret dans une fenêtre flottante',
      link: 'ouvrir ce lien dans une fenêtre flottante',
      action: 'ouvrir cette action dans une fenêtre flottante',
      element: 'ouvrir cet élément dans une fenêtre flottante'
    }
  },
  // A mini's head.
  mini: {
    hashCopied: 'hash copié',
    copyHash: {
      entity: 'copier le hash complet de l’entité',
      node: 'copier le hash complet du nœud',
      post: 'copier le hash complet de la publication',
      path: 'copier le hash complet du chemin',
      label: 'copier le hash complet de l’étiquette',
      skeleton: 'copier le hash complet du squelette',
      dashboard: 'copier le hash complet du tableau de bord',
      moment: 'copier le hash complet du moment',
      pioneer: 'copier le hash complet du pionnier',
      secret: 'copier le hash complet du secret',
      link: 'copier le hash complet du lien',
      action: 'copier le hash complet de l’action',
      element: 'copier le hash complet de l’élément'
    },
    showLabels: 'afficher l’étiquette ({count}) | afficher les étiquettes ({count})',
    hideLabels: 'masquer les étiquettes',
    openWindow: 'ouvrir dans une fenêtre flottante'
  },
  votes: {
    upVotes: 'votes pour',
    downVotes: 'votes contre',
    thumbUp: 'Pouce en l’air',
    thumbDown: 'Pouce vers le bas',
    takeBackThumbUp: 'Retirer votre pouce en l’air',
    takeBackThumbDown: 'Retirer votre pouce vers le bas',
    voteUp: 'Voter pour',
    voteDown: 'Voter contre',
    takeBackUp: 'Retirer votre vote pour',
    takeBackDown: 'Retirer votre vote contre',
    up: '{count} pour | {count} pour',
    down: '{count} contre | {count} contre',
    youUp: 'vous avez voté pour',
    youDown: 'vous avez voté contre'
  },
  // Does an element's story on the chain hold?
  provenance: {
    verifying: 'vérification',
    verified: 'chaîne vérifiée',
    broken: 'chaîne rompue',
    unsigned: 'non signé',
    verifiedTitle: 'Signé avec la clé de son auteur, et tous les recoupements concordent : cliquez pour télécharger le dossier et le vérifier vous-même, hors ligne',
    missingFile: 'fichier de chaîne manquant ou illisible',
    crossCheck: 'un recoupement a échoué',
    brokenTitle: 'L’histoire de cet élément dans la chaîne ne tient pas ({why})',
    unsignedTitle: 'Créé avant les signatures : cohérent, mais seul le serveur s’en porte garant'
  },
  refs: {
    structure: 'Ouvrir la structure (visionneuse de squelettes)',
    content: 'Ouvrir le contenu (visionneuse de publications)'
  },
  toggle: {
    manual: 'manuel',
    on: '{name} : activé',
    off: '{name} : désactivé'
  },
  // A web page or a player shown inside a node.
  embed: {
    back: 'retour',
    forward: 'suivant',
    unavailable: 'page non disponible',
    openTab: 'l’ouvrir dans un onglet',
    failed: 'échec du déplacement'
  },
  // The floating window of one element.
  window: {
    minimize: 'Réduire dans la bande du haut',
    fullScreen: 'Plein écran',
    openSide: {
      entity: 'Ouvrir cette entité dans la visionneuse latérale',
      node: 'Ouvrir ce nœud dans la visionneuse latérale',
      post: 'Ouvrir cette publication dans la visionneuse latérale',
      path: 'Ouvrir ce chemin dans la visionneuse latérale',
      label: 'Ouvrir cette étiquette dans la visionneuse latérale',
      skeleton: 'Ouvrir ce squelette dans la visionneuse latérale',
      dashboard: 'Ouvrir ce tableau de bord dans la visionneuse latérale',
      moment: 'Ouvrir ce moment dans la visionneuse latérale',
      secret: 'Ouvrir ce secret dans la visionneuse latérale',
      link: 'Ouvrir ce lien dans la visionneuse latérale',
      element: 'Ouvrir cet élément dans la visionneuse latérale'
    },
    copyLink: 'Copier le lien',
    linkCopied: 'Lien copié',
    copyPath: 'Copier le chemin pathchain',
    pathCopied: 'Chemin copié',
    unpin: 'Désépingler',
    commentSkeleton: 'Commenter ce squelette',
    fork: 'Forker : une copie de travail avec vos propres clés',
    forking: 'Fork en cours…',
    share: 'Partager dans une conversation',
    shareSeal: 'Partager dans une conversation : scelle d’abord un instantané',
    seal: 'Sceller une version : un instantané figé, listé dans les versions',
    sealing: 'Scellement…',
    versions: 'Versions : les instantanés scellés de ce squelette',
    versionsHead: 'versions scellées',
    versionsNone: '(aucune version scellée)',
    openVersion: 'ouvrir {address}',
    keepGoing: 'Continuer',
    signIn: 'Se connecter',
    skeleton: 'Squelette',
    skeletonOf: 'Squelette de {name}',
    showProfileSkeleton: 'Afficher le squelette du profil',
    showSkeleton: 'Afficher le squelette',
    showPost: 'Afficher la publication',
    showVisits: 'Afficher les visites',
    showEntity: 'Afficher l’entité',
    showElement: 'Afficher l’élément'
  }
}
