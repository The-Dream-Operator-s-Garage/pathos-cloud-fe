export default {
  band: {
    kind: 'afirmación',
    endorsements: 'respaldos',
    disputes: 'objeciones',
    confidence: 'confianza que declara quien la hizo: {confidence}',
    evidence: 'Evidencia ({count})',
    noEvidence: 'Esta afirmación no cita evidencia.',
    endorsed: 'respaldada',
    endorse: 'respaldar',
    disputed: 'objetada',
    dispute: 'objetar',
    retract: 'retirar',
    retractTitle: 'Definitivo: una afirmación retirada no vuelve nunca',
    retracted: 'retirada por quien la hizo; es definitivo',
    refPlaceholder: 'referencia de la evidencia: kind/hash, p. ej. nodes/ab12…',
    notePlaceholder: 'por qué esta evidencia contradice la afirmación (opcional)',
    disputeSend: 'objetar con esta evidencia',
    disputeHint: 'una objeción debe apoyarse en un elemento que se pueda encontrar; queda como comentario y se avisa a quien hizo la afirmación',
    retractAsk: '¿Retirar esta afirmación?',
    retractAskNote: 'Retirarla es definitivo: la afirmación conserva su historial, pero no se vuelve a abrir nunca.',
    voteFailed: 'no se pudo votar',
    retractFailed: 'no se pudo retirar'
  },
  status: {
    open: 'abierta',
    supported: 'respaldada',
    disputed: 'objetada',
    retracted: 'retirada'
  },
  topology: {
    title: 'Desacuerdo ({count} conexión) | Desacuerdo ({count} conexiones)',
    standsAgainst: 'esta afirmación se opone a',
    citedBy: 'citada como apoyo por',
    noStatement: '(sin enunciado)',
    disputedBy: 'objetada por',
    supportedBy: 'respaldada por',
    locked: 'afirmación bloqueada',
    unresolved: '(evidencia no encontrada)',
    commentTitle: 'el comentario de la objeción: lo que sostiene esta conexión en la cadena'
  }
}
