export default {
  // ── said in several places ──
  private: 'privé',
  emptyText: '(vide)',
  lastTyped: 'dernière saisie : {when}',
  // {grant}: one of the words under `grant`
  publicGrant: 'public : {grant}',
  // where it was typed, for {surface}; English shows the label's own name
  surface: { NOTE: 'note', POST: 'publication', COMMENT: 'commentaire', CHAT: 'chat', FIELD: 'formulaire', SEARCH: 'recherche' },
  grant: {
    none: 'rien',
    verdict: 'verdict',
    replay: 'relecture'
  },
  count: {
    blocks: '{count} bloc | {count} blocs',
    versions: '{count} version | {count} versions',
    events: '{count} événement | {count} événements'
  },
  // ── one block of typing ──
  block: {
    chip: 'saisie',
    copyHash: 'copier le hash complet du bloc',
    started: 'commencé : {when} (horloge du client)',
    where: 'saisi sur la surface {surface}, pendant {duration}',
    whereField: 'saisi sur la surface {surface}, champ {field}, pendant {duration}',
    typed: 'saisis',
    typedHint: 'caractères entrés au clavier ou par une méthode de saisie pendant ce bloc',
    pasted: 'collés',
    pastedHint: 'caractères collés ou déposés pendant ce bloc',
    deleted: 'supprimés',
    deletedHint: 'caractères retirés pendant ce bloc',
    program: 'programme',
    programHint: 'caractères insérés par le programme pendant ce bloc',
    replay: {
      base: 'ne part pas du texte qui le précède',
      range: 'un événement dépasse la fin du texte',
      result: 'ne produit pas le texte déclaré',
      file: 'son fichier d’événements n’a pas passé les contrôles',
      sequence: 'ne concorde pas avec la chaîne qui l’entoure'
    },
    seq: 'n° {number}',
    seqHint: 'bloc {number} du flux {stream}',
    edit: 'une modification',
    editHint: 'saisi en modifiant {address}',
    received: 'reçu à {time}',
    receivedHint: 'le serveur a reçu ce bloc : {when}',
    late: 'en retard',
    lateHint: 'plus de deux minutes séparent l’horloge du bloc et sa réception par le serveur',
    publicHint: 'ce que tout le monde peut voir de ce bloc',
    grant: 'accès : {grant}',
    grantReplay: 'vous pouvez lire les événements de ce bloc',
    grantVerdict: 'vous pouvez lire les quantités et les durées de ce bloc, pas son texte',
    erased: 'un bloc effacé par son propriétaire',
    binned: 'un bloc dans la corbeille de son propriétaire',
    open: 'Ouvrir ce bloc de saisie dans la visionneuse latérale ({summary})'
  },
  // ── a page's frame round the trace ──
  panel: {
    open: 'afficher la relecture',
    openHint: 'Lire les événements et afficher la relecture de cette trace'
  },
  // ── who else reads the trace ──
  publish: {
    publish: 'publier',
    sharing: 'partage',
    hint: 'Qui d’autre peut lire cette trace de saisie',
    again: 'publier de nouveau',
    againReplay: 'Les blocs saisis après la dernière publication sont privés. Publier de nouveau la trace, en relecture complète.',
    againVerdict: 'Les blocs saisis après la dernière publication sont privés. Publier de nouveau la trace, en verdict.',
    warning: 'Une relecture complète donne accès aux fichiers d’événements, donc à chaque brouillon abandonné et à chaque mot supprimé : le texte que vous avez saisi puis supprimé est montré.',
    back: 'Retour',
    replayConfirm: 'Publier la relecture complète',
    nowPartial: 'Publiée en partie : ce que vous avez saisi après la dernière publication est encore privé.',
    nowVerdict: 'Tout le monde peut lire le verdict. Le texte reste privé.',
    nowReplay: 'Tout le monde peut rejouer cette trace.',
    nowPrivate: 'Privée : personne d’autre que vous ne peut lire cette trace.',
    verdict: 'Publier le verdict',
    verdictOnly: 'Verdict seulement',
    verdictHint: 'Les quantités, les durées, les hashes et le statut. Le texte saisi et supprimé reste privé.',
    replay: 'Publier la relecture complète…',
    replayHint: 'Le verdict, et les frappes elles-mêmes.',
    noneHint: 'Personne d’autre que vous ne lit plus cette trace.',
    unavailable: 'la publication n’est pas encore disponible sur ce serveur',
    failed: 'la trace n’a pas été publiée'
  },
  // ── a block read back by its owner ──
  readable: {
    title: 'Ce que vous avez saisi',
    copy: 'copier le tableau',
    copyHint: 'Copier les étapes sous forme de tableau Markdown',
    copied: 'copié',
    unreadable: 'Les frappes de ce bloc ne peuvent pas être relues ({reason}).',
    fileMissing: 'le fichier manque',
    after: 'Le texte après ce bloc',
    alreadyThere: '{count} caractères qui étaient déjà dans le texte avant ce bloc',
    wasThere: '{count} caractères qui étaient dans le texte avant ce bloc',
    gapNote: '⋯n⋯ marque du texte déjà présent avant ce bloc ; ses caractères ne font pas partie de ce bloc.',
    // {steps}: stepCount · {events}: eventCount
    steps: 'Pas à pas ({steps}, {events})',
    stepCount: '{count} étape | {count} étapes',
    eventCount: '{count} événement de frappe | {count} événements de frappe',
    colAt: 'à',
    colAction: 'action',
    colText: 'texte',
    more: 'en afficher {count} de plus sur {left}',
    loading: 'lecture des frappes…'
  },
  // ── the scrubber ──
  replay: {
    play: 'lecture',
    pause: 'pause',
    again: 'rejouer depuis le début',
    back: 'un événement en arrière',
    forward: 'un événement en avant',
    end: 'à la fin',
    startText: 'le texte dont cette version est partie',
    beforeFirst: 'avant la première frappe',
    bridge: 'le texte enregistré : ce que les événements n’expliquent pas est inexpliqué',
    // "typed +3 at 120": what happened, the characters in and out, where
    event: '{cause} {change} à {position}'
  },
  // ── the trace under a text ──
  section: {
    title: 'saisie',
    countHint: 'blocs de saisie dans les versions de ce texte',
    unread: 'la trace de saisie n’a pas pu être lue',
    partial: 'publiée en partie',
    partialHint: 'les blocs saisis après la dernière publication sont privés jusqu’à ce que la trace soit publiée de nouveau',
    verdictHint: 'tout le monde peut lire les quantités, les durées et le statut ; le texte saisi et supprimé reste privé',
    replayHint: 'tout le monde peut rejouer cette trace, y compris chaque brouillon abandonné et chaque mot supprimé',
    privateHint: 'personne d’autre que vous ne peut lire cette trace'
  },
  verdict: {
    privateHint: 'une trace de saisie est attachée à ce texte ; son auteur ne vous l’a pas publiée',
    attached: 'trace de saisie attachée',
    active: '{duration} de saisie',
    late: '{count} en retard',
    lateHint: '{count} bloc est arrivé au serveur avec plus de deux minutes d’écart sur sa propre horloge | {count} blocs sont arrivés au serveur avec plus de deux minutes d’écart sur leur propre horloge',
    noCounts: 'aucune quantité n’est montrée pour une trace que vous ne pouvez pas lire',
    firstKey: 'première frappe {when} UTC',
    lastKey: 'dernière frappe {when} UTC',
    length: '{count} caractères dans le texte final'
  },
  version: {
    ordinal: 'version {number} de ce texte',
    created: 'version créée : {when}',
    unchanged: 'texte inchangé (renommé ou réenregistré)',
    unchangedHint: 'cette version a le même texte que la précédente : elle vient d’un changement de nom ou d’un réenregistrement',
    unaccounted: 'étape inexpliquée',
    unaccountedHint: 'le texte a changé ici et aucune saisie ne l’explique',
    noTrace: 'aucune trace de saisie',
    noTraceHint: 'le texte de cette version ne repose sur aucune saisie : il compte comme inexpliqué',
    erasedBlock: 'bloc effacé',
    binnedBlock: 'bloc dans la corbeille'
  },
  // ── the first-run notice ──
  notice: {
    title: 'pathos enregistre ce que vous tapez ici.',
    text: 'Tout ce que vous tapez dans ce tableau de bord est conservé comme trace de saisie privée. Personne d’autre que vous ne peut la lire, et rien de ce qu’elle contient n’est jamais publié, sauf si vous le publiez vous-même. Les mots de passe, les clés, les invitations et les champs de connexion ne sont jamais enregistrés. Vous pouvez désactiver ou réactiver l’enregistrement à tout moment avec la pastille clavier de la barre du haut.',
    textDevice: 'En visite, ce que vous tapez dans ce tableau de bord est conservé sur cet appareil seulement, pour que vous puissiez demander un rapport de saisie sur votre propre texte. Rien n’est conservé sur le serveur. Les mots de passe, les clés, les invitations et les champs de connexion ne sont jamais enregistrés. Vous pouvez désactiver ou réactiver l’enregistrement à tout moment avec la pastille clavier de la barre du haut.',
    policy: 'Ce qui est enregistré',
    close: 'Fermer sans répondre',
    closeHint: 'Fermer sans répondre : la question reviendra',
    failed: 'Cela n’a pas abouti ({error}). Rien n’est encore enregistré.',
    off: 'Désactiver',
    on: 'Laisser activé'
  },
  // ── the header's piece ──
  piece: {
    on: 'Trace de saisie : enregistrement en cours. Ouvrir la section saisie',
    off: 'Trace de saisie : désactivée. Ouvrir la section saisie pour l’activer',
    waiting: 'Trace de saisie : en attente de votre réponse, rien n’est enregistré. Ouvrir la section saisie',
    unread: 'Trace de saisie : pas d’enregistrement',
    unreadError: 'Trace de saisie : pas d’enregistrement ({error})',
    refused: '{count} bloc de saisie refusé par le serveur pendant cette session | {count} blocs de saisie refusés par le serveur pendant cette session'
  },
  // ── the panel it opens ──
  stack: {
    label: 'Trace de saisie',
    title: 'Saisie',
    close: 'Fermer la section saisie',
    stateOn: 'enregistre',
    stateOnHint: 'Tout ce que vous tapez dans ce tableau de bord est conservé comme trace de saisie privée',
    stateOff: 'désactivée',
    stateOffHint: 'Rien de ce que vous tapez n’est enregistré',
    stateWaiting: 'en attente de votre réponse',
    stateWaitingHint: 'Rien n’est enregistré tant que vous n’avez pas répondu à l’avis',
    stateUnread: 'pas encore lu',
    stateUnreadHint: 'L’état de l’enregistreur n’a pas été lu',
    stateUnreadError: 'L’état de l’enregistreur n’a pas été lu ({error})',
    switchOff: 'Trace de saisie : enregistrement en cours. Désactiver',
    switchOn: 'Trace de saisie : désactivée. Activer',
    switchNotice: 'Lire l’avis et y répondre',
    switchRead: 'Relire l’état de l’enregistreur',
    onSince: 'enregistreur activé depuis : {when}',
    offSince: 'enregistreur désactivé depuis : {when}',
    kept: '{count} bloc gardé sur cet appareil | {count} blocs gardés sur cet appareil',
    keptHint: 'blocs terminés gardés dans ce navigateur pour un rapport ; rien n’est envoyé au serveur',
    queued: '{count} bloc en attente d’envoi | {count} blocs en attente d’envoi',
    queuedHint: 'blocs de saisie terminés sur cet appareil que le serveur n’a pas encore pris',
    refused: '{count} bloc refusé | {count} blocs refusés',
    refusedHint: 'blocs de saisie que le serveur a refusés définitivement pendant cette session : chacun est un bug de l’enregistreur ou un champ refusé',
    errorHint: 'le dernier appel sur l’état de l’enregistreur a échoué',
    private: 'lisible par vous seulement',
    privateHint: 'Une trace de saisie est privée tant que vous ne la publiez pas vous-même',
    unread: 'vos chemins de saisie n’ont pas pu être lus',
    empty: 'rien de saisi pour l’instant',
    unbound: 'lié à rien',
    unboundHint: 'saisie qui n’a produit aucun nœud : champs de recherche, lignes de chat, brouillons jamais enregistrés',
    refresh: 'Relire',
    refreshLabel: 'Relire les chemins de saisie',
    grouped: 'regroupés à partir de vos blocs',
    groupedNewest: 'regroupés à partir de vos {seen} blocs les plus récents sur {total}',
    groupedHint: 'La liste regroupée n’est pas encore fournie : celle-ci est faite ici à partir de vos propres blocs, sans titres, versions ni statuts',
    reading: 'lecture…',
    items: '{count} élément | {count} éléments',
    unboundCount: '{count} sans lien'
  },
  // ── a written item in that panel ──
  item: {
    show: 'Afficher ses versions et ses blocs',
    hide: 'Masquer ses versions et ses blocs',
    open: 'Ouvrir la trace de saisie de {name} dans la visionneuse latérale',
    openVersion: 'Ouvrir la trace de saisie à la version {number} dans la visionneuse latérale',
    none: 'aucune trace de saisie sur ce texte',
    missing: 'ses sous-chemins ne peuvent pas encore être lus ici',
    locked: 'vous n’avez pas accès à ce texte',
    unread: 'ses sous-chemins n’ont pas pu être lus',
    noneToShow: 'aucune trace de saisie à afficher pour ce texte'
  },
  // ── typing that ended in no element ──
  unbound: {
    show: 'Afficher ses blocs',
    hide: 'Masquer ses blocs',
    surface: 'saisi sur la surface {surface}',
    field: 'champ {field}',
    unread: 'ses blocs n’ont pas pu être lus',
    none: 'aucun parmi les {count} plus récents',
    older: '{count} plus anciens',
    olderHint: '{count} blocs plus anciens de ce champ ne sont pas listés ici'
  },
  // ── a guest's report, from the blocks kept on the device ──
  device: {
    note: 'Gardé sur cet appareil seulement. Demandez un rapport et le serveur rejoue ces blocs une fois : il ne conserve rien.',
    empty: 'Rien de saisi pour l’instant. Écrivez une publication ou un commentaire, puis revenez.',
    someField: 'un champ',
    report: 'Rapport',
    reportHint: 'Rejouer ces blocs et lire le verdict',
    reportAgain: 'Refaire le rapport',
    firstOnly: 'Les {count} premiers blocs sont rejoués',
    blocksOf: '{count} bloc sur {total} | {count} blocs sur {total}',
    typed: '{count} saisis',
    pasted: '{count} collés',
    deleted: '{count} supprimés',
    fieldGone: 'le champ n’est plus sur la page, il n’y a donc pas de texte à comparer',
    silent: 'Le serveur n’a pas répondu. Réessayez.',
    failed: 'Le rapport n’a pas pu être fait.',
    errors: {
      40340: 'Ce champ n’est jamais enregistré, il n’a donc pas de rapport.',
      40341: 'Ces blocs ont été saisis par une autre identité.',
      41310: 'Un de ces blocs est trop gros pour être rejoué.',
      50710: 'Vous avez utilisé les rapports de saisie du jour. Ils reviennent demain.'
    }
  }
}
