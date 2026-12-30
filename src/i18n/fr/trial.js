export default {
  // A guest's budget, in the identity window.
  budget: {
    title: 'Votre essai',
    refresh: 'Relire',
    unread: 'Le budget de l’essai n’a pas pu être lu.',
    counter: {
      posts: 'publications',
      comments: 'commentaires',
      files: 'fichiers',
      uploads: 'importations',
      questions: 'questions à Talavero',
      typingReports: 'rapports de saisie du jour',
      transcriptions: 'transcriptions',
      dog: 'DOG',
      records: 'place dans votre arbre'
    },
    left: 'reste {left} sur {limit}',
    percent: '{percent} % utilisés',
    capBoth: 'Un fichier peut faire jusqu’à {size}, un enregistrement jusqu’à {minutes} minutes.',
    capFile: 'Un fichier peut faire jusqu’à {size}.',
    capRecording: 'Un enregistrement peut faire jusqu’à {minutes} minutes.',
    lifted: 'Vos éléments sont sur votre Drive : aucune limite à ce que vous stockez. Le reste de l’essai est comme ci-dessus.',
    walled: 'Limite atteinte : {counters}. La lecture reste ouverte, et votre sac peut toujours être téléchargé.'
  },
  // The banner a guest sees before leaving.
  farewell: {
    title: 'Avant de partir',
    art: 'Talavero, le poulpe de porcelaine, tient un sac transparent avec vos affaires dedans',
    lead: 'Talavero a emballé ce que vous avez créé.',
    noteKept: 'Cette visite est gardée avec Google, donc rien n’est effacé à votre départ. Vous pouvez quand même emporter le sac, et un secret d’invitation fait que tout est à vous pour de bon.',
    note: 'Vous êtes en visite : vos publications et vos fichiers sont donc effacés après la visite. Emportez le sac, gardez la visite avec Google, ou rejoignez avec un secret d’invitation : votre visite vous accompagne.',
    download: 'Télécharger mon sac',
    downloadAgain: 'Le télécharger de nouveau',
    packing: 'Préparation…',
    google: 'La garder avec Google',
    invite: 'J’ai un secret d’invitation',
    wall: 'Votre essai a atteint sa limite. Le sac peut toujours être téléchargé.',
    packingWhat: 'Préparation de vos publications, fichiers et fenêtres ouvertes…',
    saved: '{file} enregistré ({size}). Gardez le fichier : une visite gardée avec Google, ou un compte ouvert sur invitation, l’importe depuis la fenêtre d’identité pour retrouver les publications et les fenêtres. Rejoindre avec un secret d’invitation depuis cette visite ne demande pas de sac : la visite vous accompagne.'
  },
  // The notice on arrival.
  guest: {
    title: 'Vous êtes en visite',
    text: 'Nous mesurons l’utilisation de l’essai, et votre travail est effacé après un jour d’inactivité, sauf si vous le gardez.',
    privacy: 'Confidentialité',
    ok: 'Compris'
  },
  // Keeping a visit with Google.
  keep: {
    off: 'Garder une visite avec Google n’est pas configuré sur ce serveur.',
    title: 'Garder cette visite avec Google',
    consent: {
      access: 'Google vous demandera de laisser pathos.cloud créer et ouvrir ses propres fichiers dans votre Google Drive. pathos.cloud ne peut rien y voir ni modifier d’autre.',
      folder: 'Nous mettons une copie de ce que vous créez dans un dossier nommé {folder} sur votre Drive : votre travail se trouve ainsi dans votre propre compte et n’est pas effacé après la visite.',
      sealed: 'Les fichiers sont scellés. Pour lire vos éléments vous-même, téléchargez votre sac.',
      account: 'Nous lisons l’identifiant et l’adresse e-mail de votre compte Google, uniquement pour vous reconnecter depuis n’importe quel navigateur.',
      moves: 'Vos éléments passent ensuite sur votre Drive : ce serveur supprime sa copie de chacun une fois qu’il y est en sécurité, et les limites de stockage de l’essai ne s’appliquent plus. Les publications, les questions et les DOG restent limités. Si vous retirez notre accès chez Google, vos éléments s’affichent comme conservés ailleurs jusqu’à ce que vous gardiez de nouveau la visite.',
      copies: 'Pour l’instant, c’est une copie : vos éléments restent aussi sur ce serveur, et vos limites d’essai ne changent pas.'
    },
    start: 'Continuer vers Google',
    kept: 'Gardée avec Google',
    someAccount: 'votre compte Google',
    // {action}: the sign-in button's own words, auth.google.continue
    comeBack: 'Revenez depuis n’importe quel navigateur avec {action}.',
    copyNow: 'Copier maintenant',
    folder: 'Ouvrir le dossier',
    stop: 'Ne plus garder',
    stopTitle: 'Ne plus garder avec Google',
    stopReturns: 'Vos éléments reviennent d’abord de votre Drive vers ce serveur, et les limites de stockage de l’essai s’appliquent de nouveau.',
    stopWarning: 'Votre visite redevient une simple visite et est effacée après celle-ci. Le dossier reste sur votre Drive : supprimez-le là-bas si vous voulez qu’il disparaisse.',
    stopConfirm: 'Ne plus garder',
    copying: 'copie en cours…',
    moved: 'déplacée sur votre Drive',
    revoked: 'Google ne nous laisse plus entrer : gardez de nouveau la visite avec le même compte',
    unreachable: 'Google Drive ne répond pas',
    unfinished: 'la dernière copie ne s’est pas terminée',
    firstCopy: 'la première copie est en route',
    copied: 'copiée le {when}',
    limitsLifted: 'Vos éléments sont sur votre Drive : les limites de stockage de l’essai ne s’appliquent plus.',
    limitsMoving: 'Vos éléments sont en route vers votre Drive. Les limites de stockage seront levées quand ils y seront tous.',
    limitsStay: 'C’est une copie pour l’instant : vos limites d’essai restent.',
    failed: 'Cela n’a pas fonctionné. Réessayez.',
    errors: {
      40110: 'Google ne nous laisse plus écrire sur votre Drive. Cessez de garder la visite, puis gardez-la de nouveau.',
      40330: 'L’organisation qui héberge les visites ne permet pas d’y choisir le stockage.',
      40351: 'Ceci est réservé aux visites. Associez Google depuis votre fenêtre d’identité.',
      40400: 'Rien n’est associé à cette visite.',
      40930: 'Vos éléments sont sur votre Drive et n’ont pas tous pu être rapatriés : rien n’a donc changé. Si Google ne nous laisse plus entrer, gardez d’abord de nouveau la visite avec le même compte.',
      40972: 'Vos éléments sont sur le Drive d’un autre compte Google. Gardez de nouveau la visite avec ce compte, ou cessez d’abord de la garder.',
      50320: 'Garder une visite avec Google n’est pas configuré sur ce serveur.',
      50322: 'Google Drive n’a pas répondu. Réessayez dans un instant.',
      50711: 'Ce serveur n’a pas la place d’accueillir le retour de vos éléments pour le moment. Ils restent sur votre Drive.'
    }
  },
  // Importing a downloaded bag.
  bag: {
    note: 'Vous avez créé quelque chose ici pendant une visite et téléchargé votre sac ? Ramenez-le : ses publications et ses fichiers reviennent sous la forme d’une identité à vous. Un compte entier préparé avec « Tout emporter » revient de la même façon.',
    choose: 'Choisir un sac (.zip)',
    check: 'Vérifier ce sac',
    checking: 'Vérification…',
    checkFirst: 'Vérifiez d’abord le sac',
    import: 'L’importer',
    importing: 'Importation…',
    importHint: 'Écrire les enregistrements du sac dans votre arbre',
    guest: 'une visite',
    foreign: 'Préparé sur une autre installation de pathos. {count} de ses étiquettes et schémas ont été associés par leur nom à ceux d’ici.',
    unsigned: '{count} enregistrement n’a pas de signature (écrit avant que les enregistrements soient signés). Il arrive comme enregistrement non signé. | {count} enregistrements n’ont pas de signature (écrits avant que les enregistrements soient signés). Ils arrivent comme enregistrements non signés.',
    withheld: '{count} identité a été laissée de côté à la préparation : son stockage n’a pas répondu. | {count} identités ont été laissées de côté à la préparation : leur stockage n’a pas répondu.',
    noRoom: 'Votre palier de stockage n’a pas la place : ceci ajouterait {add} éléments et il vous en reste {left}.',
    verified: 'Chaque enregistrement a été vérifié. Rien n’est écrit tant que vous n’importez pas.',
    already: 'Ce sac a déjà été importé ici.',
    done: 'Importation terminée.',
    doneRead: 'Son contenu est resté là où il était publié ; vous pouvez maintenant le lire en entier.',
    doneIdentity: 'Son contenu est maintenant une identité à vous : passez-y depuis vos identités pour agir en son nom.',
    restore: 'Remettre sa fenêtre ({count}) et l’historique de la visionneuse | Remettre ses {count} fenêtres et l’historique de la visionneuse',
    restoreHint: 'Ceci remplace les fenêtres et l’historique de la visionneuse latérale que vous avez ouverts maintenant, et recharge la page.',
    // what the whole bag is on this server
    standing: {
      root: 'un compte racine entier : {count} identités',
      absent: 'pas encore ici : il sera restauré',
      mine: 'déjà à vous',
      husk: 'publié en partie ici : vous le lirez',
      read: 'lu par vous',
      restored: 'restauré'
    },
    // what one identity of the bag is on this server
    identity: {
      absent: 'sera restaurée',
      mine: 'déjà à vous : ce qui est nouveau est ajouté',
      husk: 'publiée ici : vous la lirez',
      already: 'déjà importée'
    },
    facts: {
      records: 'enregistrements de la chaîne',
      skeletons: 'publications et autres squelettes',
      nodes: 'notes et fiches de fichiers',
      files: 'fichiers',
      wouldWrite: 'à écrire',
      written: 'écrits',
      recordCount: '{count} enregistrements',
      packed: 'préparé'
    }
  },
  // A guest's question to Talavero.
  ask: {
    hint: 'Demandez à Talavero de trouver quelque chose parmi les publications publiques',
    field: 'Une question pour Talavero',
    send: 'demander',
    back: 'retour',
    backHint: 'Quitter le filtre et relire le feed choisi',
    reading: 'Talavero lit votre question…',
    away: 'Talavero n’est pas à son poste. Votre question l’attend, jusqu’à dix minutes.',
    answered: 'Talavero a posé un filtre.',
    sung: 'Talavero a chanté au lieu de répondre.',
    unanswered: 'Talavero n’a pas répondu à celle-ci. La question a quand même compté.',
    timedOut: 'Talavero n’a pas répondu en dix minutes. La question a quand même compté.',
    spent: 'Vous avez posé vos cinq questions pour cette visite.',
    day: 'Talavero a répondu à toutes les questions d’essai qu’il pouvait aujourd’hui. Réessayez demain.',
    tooMany: 'Trop de demandes à la fois. Attendez un instant et redemandez.',
    failed: 'La question n’a pas pu être envoyée.',
    // the lens he set, in short chips
    lens: {
      title: 'titre « {title} »',
      labels: '{count} étiquette | {count} étiquettes',
      by: 'de {who}',
      byDate: 'par date',
      chosen: '{count} au choix',
      curated: 'un feed choisi'
    }
  },
  // The owner's control of the trial feeds.
  feeds: {
    title: 'Feeds d’essai',
    count: '{drawn} affichés sur {total}',
    openSet: 'Ouvrir le squelette de l’ensemble',
    openFeed: 'Ouvrir le squelette de ce feed',
    openPost: 'Ouvrir cette publication',
    new: 'Nouveau feed',
    refresh: 'Relire l’ensemble',
    none: 'L’identité que vous utilisez ne possède aucun ensemble de feeds d’essai. L’ensemble appartient à l’identité racine de son propriétaire : revenez à celle-ci pour organiser les feeds.',
    unread: 'L’ensemble n’a pas pu être lu. Actualisez pour réessayer.',
    side: {
      opensOn: 'La visionneuse latérale s’ouvre sur',
      notPublic: 'non publique',
      any: 'une publication du feed',
      search: 'cherchez une publication par titre, ou collez son adresse',
      keep: 'Laisser comme avant',
      change: 'Choisir une autre',
      choose: 'Choisir',
      closed: 'Non publique : en visite, la visionneuse latérale s’ouvre plutôt sur une publication du feed.'
    },
    fold: 'Replier ce feed',
    unfold: 'Afficher les publications de ce feed',
    untitled: 'feed sans titre',
    thisFeed: 'ce feed',
    posts: '{count} publications',
    warned: '{count} membre(s) invisible(s) en visite',
    words: 'Textes',
    wordsHint: 'Changer le titre et la ligne en dessous',
    drawn: 'affiché',
    drawnHint: 'Affiché en visite. Appuyez pour ne plus l’afficher',
    off: 'masqué',
    offHint: 'Non affiché. Appuyez pour l’afficher en visite',
    empty: 'Aucune publication. Ajoutez-en une ci-dessous.',
    drag: 'Faites glisser pour réordonner',
    removeHint: 'Retirer cette publication du feed (la publication elle-même reste)',
    publish: 'Rendre publique',
    publishAll: 'Oui, tout rendre public',
    add: 'ajoutez une publication : cherchez par titre, ou collez son adresse',
    memberGone: 'Ce membre n’existe plus.',
    memberKind: 'Pas une publication : un feed n’affiche que des publications.',
    memberClosed: 'Non publique : cette publication ne sera pas visible en visite. Rendez-la publique, ou retirez-la.',
    memberTwice: 'Listée deux fois : elle n’est affichée qu’une fois.',
    memberOpens: 'Cette publication montre {count} élément privé à vous. Rendre publics la publication et cet élément ? | Cette publication montre {count} éléments privés à vous. Rendre publics la publication et ces éléments ?',
    errorMoved: 'La liste a changé ailleurs. Elle a été relue ; refaites le déplacement.',
    errorLocked: 'Cette liste est verrouillée.',
    errorOwner: 'Seul le propriétaire de l’ensemble peut le modifier.',
    failed: {
      active: 'L’affichage n’a pas pu être changé.',
      side: 'La publication de la visionneuse latérale n’a pas pu être changée.',
      create: 'Le feed n’a pas pu être créé.',
      words: 'Les textes n’ont pas pu être enregistrés.',
      publish: 'La publication n’a pas pu être rendue publique.',
      add: 'La publication n’a pas pu être ajoutée.',
      remove: 'La publication n’a pas pu être retirée.',
      order: 'L’ordre n’a pas pu être enregistré.'
    }
  },
  // The form for a feed's title and line.
  words: {
    title: 'Titre',
    titleHint: 'Le titre, tel qu’on le lit en visite',
    line: 'Ligne sous le titre',
    lineHint: 'Une ligne en dessous'
  },
  // The owner's public posts that are in no feed.
  shelf: {
    title: 'Publiques, dans aucun feed',
    unread: 'Vos publications publiques n’ont pas pu être lues. Actualisez pour réessayer.',
    empty: 'Toutes vos publications publiques sont dans un feed.',
    openPost: 'Ouvrir cette publication',
    by: 'par {name}',
    add: 'Ajouter à {feed}',
    addHint: 'Mettre cette publication à la fin de {feed}',
    close: 'Rendre privée',
    closeHint: 'Personne d’autre que vous ne la lira',
    closeAll: 'Tout rendre privé',
    closeCount: 'En rendre {count} privées',
    ask: '{count} publication ne sera lisible que par vous. Rien n’est supprimé. | {count} publications ne seront lisibles que par vous. Rien n’est supprimé.',
    // {parts}: askParts
    askWith: '{count} publication et {parts} ne seront lisibles que par vous. Rien n’est supprimé. | {count} publications et {parts} ne seront lisibles que par vous. Rien n’est supprimé.',
    askParts: '{count} image ou note qui n’apparaît nulle part ailleurs | {count} images ou notes qui n’apparaissent nulle part ailleurs',
    closed: '{count} publication est maintenant privée. | {count} publications sont maintenant privées.',
    closedFailed: '{count} n’ont pas pu être changées.',
    failed: 'Cela n’a pas abouti. Rien d’autre n’a été changé.',
    undoFailed: '{count} élément n’a pas pu être rendu public de nouveau. | {count} éléments n’ont pas pu être rendus publics de nouveau.'
  },
  // The Garage's review of what guests made.
  review: {
    title: 'Contenu fantôme',
    tabs: 'Quelles pièces',
    tab: {
      pending: 'en attente',
      published: 'publiées',
      all: 'toutes'
    },
    refresh: 'Relire la liste',
    none: 'Aucun fantôme n’a encore rien créé.',
    nonePending: 'Rien n’attend d’être examiné.',
    nonePublished: 'Rien de ce qu’un fantôme a créé n’est publié.',
    ghost: 'fantôme',
    ghostEntity: 'Entité fantôme #{id}',
    kind: {
      file: 'fichier',
      note: 'note',
      post: 'publication'
    },
    state: {
      pending: 'en attente',
      published: 'publiée',
      publishedOn: 'publiée le {when}'
    },
    publishHint: 'Publier : le Garage devient codétenteur de cette pièce et tout le monde peut la lire',
    publishFailed: 'Cette pièce n’a pas pu être publiée.',
    unpublishHint: 'Annuler la publication : seuls le fantôme et le Garage la lisent de nouveau',
    unpublishFailed: 'La publication n’a pas pu être annulée.',
    count: '{shown} sur {total}',
    refusedSeat: 'Seul le Dream Operator’s Garage lui-même examine le contenu fantôme. Un admin du Garage passe à l’identité propre du Garage (la pastille d’identité), pas à son masque d’admin.',
    refusedOff: 'L’essai gratuit n’est pas actif sur ce serveur : il n’y a donc aucun contenu fantôme à examiner.',
    refusedSilent: 'Le serveur n’a pas répondu. Actualisez pour réessayer.',
    refusedStatus: 'La liste n’a pas pu être lue ({status}). Actualisez pour réessayer.'
  }
}
