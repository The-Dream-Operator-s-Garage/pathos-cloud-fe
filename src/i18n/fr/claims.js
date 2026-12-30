export default {
  band: {
    kind: 'affirmation',
    endorsements: 'soutiens',
    disputes: 'contestations',
    confidence: 'confiance déclarée par l’auteur : {confidence}',
    evidence: 'Preuves ({count})',
    noEvidence: 'Cette affirmation ne cite aucune preuve.',
    endorsed: 'soutenue',
    endorse: 'soutenir',
    disputed: 'contestée',
    dispute: 'contester',
    retract: 'rétracter',
    retractTitle: 'Définitif : une affirmation rétractée ne revient jamais',
    retracted: 'rétractée par son auteur : définitif',
    refPlaceholder: 'référence de la preuve : kind/hash, p. ex. nodes/ab12…',
    notePlaceholder: 'pourquoi cette preuve contredit l’affirmation (facultatif)',
    disputeSend: 'contester avec cette preuve',
    disputeHint: 'une contestation doit s’appuyer sur un élément qui existe : elle devient un commentaire et l’auteur en est averti',
    retractAsk: 'Rétracter cette affirmation ?',
    retractAskNote: 'La rétractation est définitive : l’affirmation garde son historique mais ne se rouvre jamais.',
    voteFailed: 'échec du vote',
    retractFailed: 'échec de la rétractation'
  },
  status: {
    open: 'ouverte',
    supported: 'soutenue',
    disputed: 'contestée',
    retracted: 'rétractée'
  },
  topology: {
    title: 'Désaccord ({count} lien) | Désaccord ({count} liens)',
    standsAgainst: 'cette affirmation s’oppose à',
    citedBy: 'citée comme appui par',
    noStatement: '(sans énoncé)',
    disputedBy: 'contestée par',
    supportedBy: 'soutenue par',
    locked: 'affirmation verrouillée',
    unresolved: '(preuve introuvable)',
    commentTitle: 'le commentaire de contestation : ce qui porte ce lien dans la chaîne'
  }
}
