export default {
  // The grid of keys and values.
  table: {
    noKeys: '(aucune clé)',
    renameKey: 'renommer {name} : choisir une autre étiquette',
    removeKey: 'retirer la clé {name}',
    renameHead: 'renommer {name} avec une étiquette existante',
    cancel: 'annuler',
    addKey: 'clé',
    addKeyHint: 'ajouter une clé (une étiquette existante)',
    addKeyHead: 'ajouter une clé : choisissez une étiquette existante',
    cellPlaceholder: 'du texte, ou collez une référence [[pathos:…]]',
    cycle: 'déjà ouvert plus haut : un cycle',
    replace: 'remplacer cette référence',
    unfold: 'déplier ce squelette',
    dropHere: 'déposez un squelette ici',
    dropToAdd: 'déposez un squelette pour l’ajouter',
    emptyList: '(liste vide)',
    withheld: 'retenu',
    tapToSet: 'à remplir',
    unbound: 'non rempli',
    axisCol: 'col.',
    axisRow: 'ligne',
    flipToRow: 'clés dans la première colonne : passer à une ligne en haut',
    flipToColumn: 'clés sur la ligne du haut : passer à une première colonne',
    flipToRowView: 'clés dans la première colonne : passer à une ligne en haut (disposition de la visionneuse ; l’axe enregistré ne change pas)',
    flipToColumnView: 'clés sur la ligne du haut : passer à une première colonne (disposition de la visionneuse ; l’axe enregistré ne change pas)',
    putBack: 'remettre {name}',
    undoRemove: 'annuler le retrait de {name}',
    accepts: 'accepte des {kind}',
    anyContent: 'tout contenu',
    keyTools: '⇄ renommer (choisir une autre étiquette) · × retirer · faire glisser pour réordonner'
  },
  layout: {
    vertical: 'Disposer le squelette à la verticale : clés dans la première colonne, listes en colonnes',
    horizontal: 'Disposer le squelette à l’horizontale : clés en haut, listes de gauche à droite',
    verticalShort: 'Disposer le squelette à la verticale : clés dans la première colonne',
    horizontalShort: 'Disposer le squelette à l’horizontale : clés en haut'
  },
  // Who may write a field, and whether a whole skeleton is locked.
  lock: {
    locked: 'verrouillé : ce champ est écrit par la plateforme, pas à la main',
    unlocked: 'déverrouillé : le propriétaire modifie ce champ',
    chained: 'chaîné à la pathchain ({origin})',
    chainedOk: 'chaîné à la pathchain ({origin}), vérifié : la valeur est un fait de la chaîne elle-même',
    chainedViolated: 'chaîné à la pathchain ({origin}), CONTREDIT : la chaîne dit {expected}, l’enregistrement contient {actual}',
    chainedUnbound: 'chaîné à la pathchain ({origin}), pas encore rempli ; la chaîne dit {expected}',
    chainedUnreadable: 'chaîné à la pathchain ({origin}), origine illisible',
    chainedUnreadableWhy: 'chaîné à la pathchain ({origin}), origine illisible : {reason}',
    cycle: '{state}. Cliquez pour passer de déverrouillé → verrouillé → chaîné',
    unproven: 'Verrou non prouvé : le nœud LOCK est altéré ; voir l’incident d’intégrité',
    sealed: 'Une version scellée : un sceau ne s’ouvre jamais ; forkez-la pour travailler sur une copie',
    isLocked: 'Verrouillé',
    unlock: 'Verrouillé : cliquez pour déverrouiller',
    lock: 'Déverrouillé : cliquez pour verrouiller (fige les clés et les cellules)',
    asked: 'Demande envoyée à votre responsable : le changement sera possible une fois le sondage approuvé ; cliquez alors de nouveau.',
    askedInChat: 'Demande envoyée à votre responsable : le changement sera possible une fois approuvé le sondage de votre conversation ; cliquez alors de nouveau.',
    wordLocked: 'verrouillé',
    wordSealed: 'scellé',
    wordSealedVersion: 'version scellée',
    wordUnproven: 'non prouvé',
    wordLockUnproven: 'verrou non prouvé'
  },
  // Asking which fact of the chain a field is derived from. The words owner,
  // moment, ancestor and the dotted forms are typed as they are.
  chain: {
    title: 'Chaîner {name} à la pathchain',
    message: 'L’expression d’origine d’où la plateforme dérive ce champ : owner · moment · ancestor, un pas plus loin (owner.ancestor, owner.moment), ou l’élément d’un champ voisin (TARGET.owner, MEMBER.moment).',
    confirm: 'Chaîner'
  },
  integrity: {
    verified: 'preuve vérifiée : la colonne vertébrale et chaque lien de clé actif',
    violated: 'intégrité rompue : {check}',
    checkOn: '{check} sur {element}'
  },
  card: {
    untitled: 'Squelette #{id}',
    instanceOf: 'Instance de',
    keys: '{count} clé | {count} clés',
    withheld: 'clés retenues',
    withheldWhy: 'clés retenues : échec du contrôle d’intégrité',
    schemaId: 'schéma #{id}',
    schemaIdLocked: 'schéma #{id} (clés verrouillées)',
    axis: 'axe {axis}'
  },
  mini: {
    addressCopied: 'adresse copiée',
    copyAddress: 'copier l’adresse complète du squelette',
    schemaBadge: 'SCHÉMA',
    schema: 'schéma',
    skeleton: 'squelette',
    instanceOf: 'instance de {name}',
    renameHint: 'double-cliquez pour renommer'
  },
  // Filling an instance's fields.
  editor: {
    fields: 'Champs ({count}) | Champs ({count})',
    hint: 'cliquez sur une valeur pour la modifier : tapez, ou faites glisser / choisissez un élément à droite',
    field: 'Champ',
    accepts: 'Accepte',
    content: 'Contenu',
    any: 'tout',
    editText: 'Modifier le texte',
    pickDate: 'Choisir une date',
    clear: 'Vider',
    chainFills: 'non rempli : la chaîne s’en charge',
    platformFills: 'non rempli : la plateforme s’en charge',
    dateHint: 'cliquez pour choisir une date, ou déposez / choisissez un moment',
    typeHint: 'cliquez pour taper, ou déposez / choisissez un élément',
    dropHint: {
      entity: 'déposez ou choisissez une entité',
      node: 'déposez ou choisissez un nœud',
      post: 'déposez ou choisissez une publication',
      path: 'déposez ou choisissez un chemin',
      label: 'déposez ou choisissez une étiquette',
      skeleton: 'déposez ou choisissez un squelette',
      dashboard: 'déposez ou choisissez un tableau de bord',
      moment: 'déposez ou choisissez un moment',
      secret: 'déposez ou choisissez un secret',
      link: 'déposez ou choisissez un lien',
      element: 'déposez ou choisissez un élément'
    },
    populate: 'Remplir',
    upload: 'Importer',
    uploadHint: 'Importer un fichier / enregistrer un lien / écrire un nœud',
    buildPost: 'Rédiger',
    buildPostHint: 'Écrire une publication',
    fresh: 'Tout juste créé : faites-le glisser ou choisissez-le pour un champ',
    selectFirst: 'Sélectionnez d’abord un champ (cliquez sur une ligne)',
    isChained: '{name} est chaîné à la pathchain ({origin}) : dérivé, jamais rempli à la main',
    isLocked: '{name} est verrouillé : c’est la plateforme qui l’écrit',
    refuses: '{name} accepte des {kind}, pas des {given}'
  },
  instances: {
    none: 'aucune instance',
    dig: 'Creuser dans les instances de cette instance',
    more: '+ {count} autre… | + {count} autres…',
    // Ages on a narrow row: as short as the language allows.
    minutes: '{count} min | {count} min',
    hours: '{count} h | {count} h',
    days: '{count} j | {count} j'
  },
  squares: {
    template: 'modèle / origine'
  },
  // The panel beside the list: what one skeleton holds.
  usages: {
    head: 'Structure',
    open: 'ouvrir',
    openHint: 'Ouvrir la vue complète de la structure',
    empty: 'Sélectionnez un squelette pour voir ce qu’il contient.',
    identity: 'identité',
    slots: 'champs',
    labels: 'étiquettes',
    unbound: '(non rempli)',
    origin: 'origine / modèle',
    instanceOf: 'instance de #{id}'
  },
  error: {
    lockFlip: 'Échec du changement de verrou',
    rename: 'Impossible de renommer',
    axis: 'Impossible d’enregistrer l’axe',
    lock: 'Impossible de changer le verrou',
    changeKey: 'Impossible de changer la clé',
    removeKey: 'Impossible de retirer la clé',
    putBack: 'Impossible de remettre la clé',
    reorder: 'Impossible de réordonner',
    save: 'Impossible d’enregistrer',
    addToList: 'Impossible d’ajouter à la liste',
    remove: 'Impossible de retirer',
    moment: 'Impossible de créer le moment'
  },
  // A merged pull request, drawn as a card.
  pullRequest: {
    noRepo: 'dépôt inconnu',
    untitled: '(pull request sans titre)'
  }
}
