export default {
  band: {
    kind: 'claim',
    endorsements: 'endorsements',
    disputes: 'disputes',
    confidence: 'author\'s stated confidence: {confidence}',
    evidence: 'Evidence ({count})',
    noEvidence: 'This claim cites no evidence.',
    endorsed: 'endorsed',
    endorse: 'endorse',
    disputed: 'disputed',
    dispute: 'dispute',
    retract: 'retract',
    retractTitle: 'Terminal — a retracted claim never comes back',
    retracted: 'retracted by its author — terminal',
    refPlaceholder: 'evidence ref — kind/hash, e.g. nodes/ab12…',
    notePlaceholder: 'why this evidence disputes the claim (optional)',
    disputeSend: 'dispute with this evidence',
    disputeHint: 'a dispute must stand on a resolvable element — it lands as a comment and notifies the author',
    retractAsk: 'Retract this claim?',
    retractAskNote: 'Retraction is terminal — the claim keeps its history but never reopens.',
    voteFailed: 'vote failed',
    retractFailed: 'retract failed'
  },
  status: {
    open: 'open',
    supported: 'supported',
    disputed: 'disputed',
    retracted: 'retracted'
  },
  topology: {
    title: 'Disagreement ({count} edge) | Disagreement ({count} edges)',
    standsAgainst: 'this claim stands against',
    citedBy: 'cited as support by',
    noStatement: '(no statement)',
    disputedBy: 'disputed by',
    supportedBy: 'supported by',
    locked: 'locked claim',
    unresolved: '(evidence unresolved)',
    commentTitle: 'the dispute comment — the edge\'s on-chain carrier',
    comment: 'comment'
  }
}
