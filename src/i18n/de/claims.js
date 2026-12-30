export default {
  band: {
    kind: 'These',
    endorsements: 'Zustimmungen',
    disputes: 'Anfechtungen',
    confidence: 'selbst angegebene Sicherheit: {confidence}',
    evidence: 'Belege ({count})',
    noEvidence: 'Diese These nennt keine Belege.',
    endorsed: 'zugestimmt',
    endorse: 'zustimmen',
    disputed: 'angefochten',
    dispute: 'anfechten',
    retract: 'zurückziehen',
    retractTitle: 'Endgültig: Eine zurückgezogene These kommt nie wieder',
    retracted: 'zurückgezogen von der Identität, die sie aufgestellt hat: endgültig',
    refPlaceholder: 'Beleg als Verweis: kind/hash, z. B. nodes/ab12…',
    notePlaceholder: 'warum dieser Beleg die These anficht (optional)',
    disputeSend: 'mit diesem Beleg anfechten',
    disputeHint: 'eine Anfechtung braucht ein auffindbares Element; sie erscheint als Kommentar, und wer die These aufgestellt hat, wird benachrichtigt',
    retractAsk: 'Diese These zurückziehen?',
    retractAskNote: 'Zurückziehen ist endgültig: Die These behält ihren Verlauf, wird aber nie wieder geöffnet.',
    voteFailed: 'Abstimmen fehlgeschlagen',
    retractFailed: 'Zurückziehen fehlgeschlagen'
  },
  status: {
    open: 'offen',
    supported: 'gestützt',
    disputed: 'angefochten',
    retracted: 'zurückgezogen'
  },
  topology: {
    title: 'Widerspruch ({count} Kante) | Widerspruch ({count} Kanten)',
    standsAgainst: 'diese These steht gegen',
    citedBy: 'als Stütze zitiert von',
    noStatement: '(keine Aussage)',
    disputedBy: 'angefochten von',
    supportedBy: 'gestützt von',
    locked: 'gesperrte These',
    unresolved: '(Beleg nicht auffindbar)',
    commentTitle: 'der Kommentar zur Anfechtung: trägt die Kante in der Kette'
  }
}
