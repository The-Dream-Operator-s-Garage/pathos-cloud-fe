export default {
  // Asking before a fork. {copy} is drawn in bold: ownedPath or ownedCopy.
  fork: {
    title: {
      node: 'Forker ce nœud',
      post: 'Forker cette publication',
      comment: 'Forker ce commentaire',
      fork: 'Forker ce fork',
      path: 'Forker ce chemin',
      label: 'Forker cette étiquette',
      skeleton: 'Forker ce squelette',
      link: 'Forker ce lien',
      moment: 'Forker ce moment',
      secret: 'Forker ce secret',
      entity: 'Forker cette entité',
      element: 'Forker cet élément'
    },
    ownedPath: 'chemin dont vous êtes propriétaire',
    ownedCopy: 'copie dont vous êtes propriétaire',
    pathText: 'Un nouveau {copy} sera créé pour vous : le titre est copié comme point de départ et la chaîne de liens est partagée, donc vous voyez les mêmes étapes. Les commentaires, les votes et les pièces jointes de votre fork sont indépendants de l’original.',
    pathHint: 'Après confirmation, vous arriverez sur votre fork. Renommez-le, attachez-y des éléments ou discutez-en sans toucher au chemin source.',
    text: 'Une nouvelle {copy} sera créée pour vous : le contenu actuel est repris comme point de départ. Les commentaires et les sous-forks suivent, marqués comme hérités. Les votes repartent de zéro.',
    hint: 'Après confirmation, vous arriverez sur votre fork. Modifiez son contenu à partir de là : chaque enregistrement crée une nouvelle version chaînée au nœud d’origine.',
    cancel: 'annuler',
    confirm: 'Confirmer le fork',
    busy: 'fork en cours…'
  },
  card: {
    kind: 'Un nœud {type}',
    edit: 'Modifier ce nœud'
  },
  mini: {
    untitled: 'Nœud #{id}',
    embed: 'Contenu intégré'
  },
  body: {
    empty: '(aucun contenu)',
    withheld: 'corps retenu : échec du contrôle d’intégrité',
    openReport: 'ouvrir le rapport de Talavero'
  },
  file: {
    name: 'fichier .{ext}',
    image: 'image .{ext}',
    imageAlt: 'image du nœud .{ext}',
    missing: 'Le fichier de ce nœud est introuvable sur le disque ({address}).'
  },
  editor: {
    live: 'Rendu',
    raw: 'Brut',
    words: '{count} mot | {count} mots',
    chars: '{count} caractère | {count} caractères',
    placeholder: 'Écrivez en markdown…',
    bold: 'Gras',
    italic: 'Italique',
    inlineCode: 'Code en ligne',
    codeBlock: 'Bloc de code',
    bullets: 'Liste à puces',
    numbers: 'Liste numérotée',
    quote: 'Citation',
    link: 'Lien',
    divider: 'Séparateur',
    table: 'Tableau / squelette : les clés sont des étiquettes, les cellules du contenu'
  },
  // What a node came out of.
  origin: {
    head: 'Origine',
    original: 'Créé de zéro',
    forkedFrom: 'fork de',
    commentOn: 'commentaire sur',
    openSource: 'Ouvrir le nœud source',
    openPost: 'Ouvrir la publication commentée',
    openNode: 'Ouvrir le nœud commenté'
  }
}
