export default {
  band: {
    kind: 'tesi',
    endorsements: 'sostegni',
    disputes: 'contestazioni',
    confidence: 'sicurezza dichiarata da chi l’ha proposta: {confidence}',
    evidence: 'Prove ({count})',
    noEvidence: 'Questa tesi non cita prove.',
    endorsed: 'sostenuta',
    endorse: 'sostieni',
    disputed: 'contestata',
    dispute: 'contesta',
    retract: 'ritira',
    retractTitle: 'Definitivo: una tesi ritirata non torna più',
    retracted: 'ritirata da chi l’ha proposta: definitivo',
    refPlaceholder: 'riferimento alla prova: kind/hash, ad es. nodes/ab12…',
    notePlaceholder: 'perché questa prova contesta la tesi (facoltativo)',
    disputeSend: 'contesta con questa prova',
    disputeHint: 'una contestazione deve poggiare su un elemento rintracciabile: arriva come commento e ne avvisa chi ha proposto la tesi',
    retractAsk: 'Ritirare questa tesi?',
    retractAskNote: 'Il ritiro è definitivo: la tesi conserva la sua storia ma non si riapre mai.',
    voteFailed: 'voto non riuscito',
    retractFailed: 'ritiro non riuscito'
  },
  status: {
    open: 'aperta',
    supported: 'sostenuta',
    disputed: 'contestata',
    retracted: 'ritirata'
  },
  topology: {
    title: 'Disaccordo ({count} legame) | Disaccordo ({count} legami)',
    standsAgainst: 'questa tesi si oppone a',
    citedBy: 'citata a sostegno da',
    noStatement: '(nessun enunciato)',
    disputedBy: 'contestata da',
    supportedBy: 'sostenuta da',
    locked: 'tesi preclusa',
    unresolved: '(prova non rintracciata)',
    commentTitle: 'il commento di contestazione: ciò che porta il legame sulla catena'
  }
}
