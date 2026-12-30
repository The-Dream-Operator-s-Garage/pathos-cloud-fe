export default {
  band: {
    kind: 'afirmação',
    endorsements: 'apoios',
    disputes: 'contestações',
    confidence: 'confiança declarada na autoria: {confidence}',
    evidence: 'Evidências ({count})',
    noEvidence: 'Esta afirmação não cita evidências.',
    endorsed: 'apoiada',
    endorse: 'apoiar',
    disputed: 'contestada',
    dispute: 'contestar',
    retract: 'retirar',
    retractTitle: 'Definitivo — uma afirmação retirada nunca volta',
    retracted: 'retirada por quem a fez — definitivo',
    refPlaceholder: 'ref da evidência — kind/hash, ex.: nodes/ab12…',
    notePlaceholder: 'por que esta evidência contesta a afirmação (opcional)',
    disputeSend: 'contestar com esta evidência',
    disputeHint: 'uma contestação precisa se apoiar em um elemento que possa ser aberto — ela entra como comentário e avisa quem fez a afirmação',
    retractAsk: 'Retirar esta afirmação?',
    retractAskNote: 'A retirada é definitiva — a afirmação mantém seu histórico, mas nunca é reaberta.',
    voteFailed: 'o voto falhou',
    retractFailed: 'não foi possível retirar'
  },
  status: {
    open: 'aberta',
    supported: 'apoiada',
    disputed: 'contestada',
    retracted: 'retirada'
  },
  topology: {
    title: 'Discordância ({count} aresta) | Discordância ({count} arestas)',
    standsAgainst: 'esta afirmação se opõe a',
    citedBy: 'citada como apoio por',
    noStatement: '(sem enunciado)',
    disputedBy: 'contestada por',
    supportedBy: 'apoiada por',
    locked: 'afirmação bloqueada',
    unresolved: '(evidência não resolvida)',
    commentTitle: 'o comentário da contestação — o que registra a aresta na cadeia'
  }
}
