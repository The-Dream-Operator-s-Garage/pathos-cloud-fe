export default {
  untitled: '(sans titre)',
  untitledBoard: '(tableau sans titre)',
  slots: '{count} emplacement | {count} emplacements',
  depth: 'profondeur {depth}',
  by: 'par {name}',
  instanceOf: 'instance de {name}',
  cuentista: {
    about: 'l’agent conteur qui compte',
    ask: 'une question sur ce tableau…',
    empty: 'Rien pour l’instant : posez une question sur les tables de ce tableau.',
    placeholder: 'Demandez, ou dites ce qu’il faut changer. Déposez des éléments ici pour le contexte',
    send: 'Demander à Cuentista (lui donne accès aux références du tableau)',
    absent: 'Cuentista n’est pas installé ici.',
    sendFailed: 'envoi impossible'
  },
  board: {
    nameTitle: 'Le nom du tableau, une donnée du squelette ; appuyez sur Entrée ou quittez le champ',
    hint: 'divisez un emplacement · tirez la poignée d’un séparateur · déposez des éléments',
    saveTemplate: 'Enregistrer comme modèle',
    saveTemplateTitle: 'Enregistrer cette disposition comme modèle : un composant par emplacement, l’arbre avec des emplacements pour feuilles',
    saveTemplateNote: 'Le nom du schéma : un composant par emplacement, avec cette disposition.',
    unreadable: 'ce tableau n’est pas lisible ici',
    layoutFailed: 'la disposition n’a pas été enregistrée',
    renameFailed: 'le changement de nom a été refusé',
    templateFailed: 'le modèle n’a pas été enregistré'
  },
  card: {
    kind: 'Un tableau de bord : un tableau d’éléments',
    depthTitle: 'nombre de niveaux de division',
    origin: 'Instance de',
    arrange: 'Organiser ce tableau : diviser, redimensionner, remplir ses emplacements',
    arrangeDone: 'Terminer'
  },
  composer: {
    name: 'nommer ce tableau (facultatif)',
    templateTitle: 'Le modèle : DASHBOARD est un seul emplacement libre ; un modèle liste ses composants',
    components: '{count} composant | {count} composants',
    findKind: {
      entity: 'trouver une entité pour {slot}',
      node: 'trouver un nœud pour {slot}',
      post: 'trouver une publication pour {slot}',
      path: 'trouver un chemin pour {slot}',
      label: 'trouver une étiquette pour {slot}',
      skeleton: 'trouver un squelette pour {slot}',
      dashboard: 'trouver un tableau de bord pour {slot}',
      moment: 'trouver un moment pour {slot}',
      secret: 'trouver un secret pour {slot}',
      link: 'trouver un lien pour {slot}',
      element: 'trouver un élément pour {slot}'
    },
    findElement: 'trouver un élément pour {slot}',
    firstSlot: 'LE PREMIER EMPLACEMENT',
    clear: 'vider',
    create: 'Créer le tableau',
    needsFirst: 'un tableau a besoin d’un premier élément, dans l’emplacement racine ; divisez-le une fois créé',
    needsOne: 'remplissez au moins un composant du modèle, sur {count} | remplissez au moins un composant du modèle, sur {count}',
    failed: 'le tableau n’a pas été créé'
  },
  dock: {
    head: 'Tableau de bord',
    minimize: 'Réduire dans la barre de navigation',
    closeTab: 'Fermer l’onglet',
    newBoard: 'Nouveau tableau de bord',
    yourBoards: 'Vos tableaux',
    share: 'Partager ce tableau dans une conversation',
    arrange: 'Organiser ce tableau',
    arrangeDone: 'Terminer',
    noBoards: '(aucun tableau)',
    empty: 'vide'
  },
  mini: {
    again: 'ce tableau, encore',
    templateTitle: 'le modèle dont ce tableau est une instance',
    cycle: 'ce tableau est déjà ouvert plus haut : un cycle ne va pas plus loin',
    depthSpent: 'la profondeur d’affichage s’arrête ici : ouvrez le tableau pour le lire'
  },
  slot: {
    splitSide: 'Diviser côte à côte',
    splitStacked: 'Diviser en haut et en bas',
    openWindow: 'Ouvrir dans une fenêtre',
    clear: 'Vider cet emplacement',
    drop: 'ou déposez un élément ici',
    feeds: 'gestion des feeds d’essai',
    feedsTitle: 'Placer la gestion des feeds d’essai dans cet emplacement',
    review: 'examen du contenu fantôme',
    reviewTitle: 'Placer l’examen du contenu créé par des fantômes dans cet emplacement (seule l’identité du Garage peut le lire)',
    emptyNamed: '{slot} : vide',
    empty: 'emplacement vide',
    template: 'emplacement de modèle {slot}',
    templateTakes: 'emplacement de modèle {slot} : accepte des {kind}'
  },
  split: {
    drag: 'Faites glisser pour redimensionner',
    dragEven: 'Faites glisser pour redimensionner · double-cliquez pour égaliser',
    joinSecond: 'Fusionner : replier cette division dans le second volet',
    joinFirst: 'Fusionner : replier cette division dans le premier volet'
  },
  picker: {
    placeholder: 'trouver un élément : un tableau, une publication, un nœud, une étiquette… ou collez son adresse',
    address: 'adresse',
    yourBoards: 'vos tableaux',
    nothing: 'rien à ce nom',
    start: 'tapez un nom ou collez une adresse'
  },
  obs: {
    title: 'Table d’observabilité',
    window: 'Les jours que cette table lit',
    edit: 'Ouvrir le squelette de cette table pour modifier ses champs',
    refresh: 'Relire la table',
    fix: 'Ouvrez le squelette de la table (la pastille ci-dessus) et corrigez le champ.',
    gridLabel: 'Clics par cellule d’écran, {cols} colonnes sur {rows} lignes',
    upTo: 'jusqu’à {count}',
    clicks: '{count} clic | {count} clics',
    built: 'calculé {when}',
    builtTitle: 'Quand le jour le plus récent de cette période a été calculé pour la dernière fois',
    refusal: {
      admins: 'Cette table est lue par les admins de l’organisation dont elle parle. Mettez votre masque d’admin de cette organisation (la pastille d’identité), puis actualisez.',
      notShared: 'Cette table n’est pas partagée avec l’identité que vous utilisez.',
      absent: 'L’observabilité n’est pas active sur ce serveur, ou cette adresse n’est pas une table.',
      silent: 'Le serveur n’a pas répondu. Actualisez pour réessayer.',
      other: 'La table n’a pas pu être lue ({status}). Actualisez pour réessayer.'
    }
  },
  sessions: {
    head: 'Activité des sessions',
    active: '{count} active | {count} actives',
    session: 'Session',
    device: 'Appareil',
    ip: 'IP',
    none: '(aucune session active)',
    current: 'cet appareil',
    signedIn: 'ouverte {when}',
    seen: 'vue {when}',
    unknown: 'inconnu',
    mobile: 'mobile',
    app: 'appli',
    browser: 'navigateur'
  }
}
