export default {
  // The side viewer's own history: Back, Forward and the sheet of every item.
  history: {
    viewer: 'Viewer',
    label: 'Viewer history',
    head: 'History',
    backTo: 'Back to {name}',
    backToPrevious: 'Back to the previous item',
    nothingBehind: 'Nothing behind',
    forwardTo: 'Forward to {name}',
    forwardToNext: 'Forward to the next item',
    nothingAhead: 'Nothing ahead',
    items: '{count} item | {count} items',
    last: 'last: {name}',
    noneBehind: 'nothing behind',
    empty: 'Nothing viewed yet',
    clear: 'Clear',
    clearHint: 'Forget every item but the one on screen',
    // Names of the stops that have none of their own.
    post: 'Post #{id}',
    private: 'Private {kind}',
    typingTrace: 'Typing trace',
    notFound: 'Not found',
    // A link that names nothing here.
    unread: 'This {kind} could not be read right now.',
    erased: 'This {kind} was erased.',
    noSuch: 'There is no {kind} at this address.'
  },
  empty: {
    noPosts: 'No posts to show yet.',
    feedDown: 'The feed is not answering.',
    opening: 'Opening…',
    openingName: 'Opening {name}…',
    openingLast: 'Opening the last item…',
    openingYours: 'Opening your last item…',
    looking: 'Looking for a post…'
  },
  element: {
    unread: 'This element could not be read right now.',
    around: 'Around this element',
    resizeStacked: 'Resize the element and the section under it',
    resizeSide: 'Resize the element and the column beside it',
    resizeThread: 'Resize the comments and the references',
    resizeHint: 'Drag to resize · double-click to reset'
  },
  // The tabs beside an element. On a phone four of them share one row.
  thread: {
    label: 'Comments and forks',
    labelStacked: 'References, comments and forks',
    comments: 'Comments',
    forks: 'Forks',
    details: 'Details',
    references: 'References',
    comment: 'Comment',
    commentHint: 'Write a comment',
    fork: 'Fork',
    noComments: 'No comments yet.',
    noForks: 'No forks yet.',
    elementTakesNoComments: 'This element does not take comments.',
    elementTakesNoForks: 'This element does not take forks.',
    kindTakesNoComments: 'A {kind} does not take comments.',
    kindTakesNoForks: 'A {kind} does not take forks.',
    failed: 'The thread could not be read',
    nextFailed: 'The next page could not be read',
    forkRefused: 'The fork was refused',
    forkFailed: 'The fork failed'
  },
  list: {
    loading: 'loading…',
    more: '+{count} more | +{count} more'
  },
  // What an element holds, and where in it each one stands.
  references: {
    noneElement: 'This element holds no references.',
    noneKind: 'A {kind} holds no references.',
    empty: 'Nothing referenced inside.',
    failed: 'The references could not be read',
    inText: 'in the text',
    onBoard: 'on the board',
    step: 'step {number}',
    pointsAt: 'points at',
    inContent: 'in the content'
  },
  details: {
    newerBody: "A newer version of this post's body exists.",
    useLatest: 'Use latest',
    showAlterEgos: 'Show alter-egos',
    showWallet: 'Show wallet, keys and sessions',
    versions: 'Versions',
    instances: 'Instances',
    noInstances: 'Nothing has been made from this schema yet.',
    newInstance: 'New instance',
    newInstanceHint: 'Make an instance of this schema',
    export: 'Export',
    exportHint: 'Download it with its chain evidence, three layers deep',
    exportRows: 'Export rows',
    exportRowsHint: 'Download its instances as a table',
    failed: 'The details could not be read',
    instancesFailed: 'The instances could not be read',
    bodyFailed: 'The body could not be updated',
    instanceFailed: 'The instance could not be made',
    exportFailed: 'The export failed'
  },
  // Who answers under an entity's name.
  facts: {
    platonic: 'A platonic {kind} — nobody logs in as this. The platform read it off public links; what it owns here was published for it, not written by it. Stewarded by {steward} until its rightful owner is invited.',
    platonicReference: 'A platonic {kind} — nobody logs in as this. It stands for someone a public link named, identified by the encyclopedia page below; nothing here was written by them. Stewarded by {steward} until its rightful owner is invited.',
    nonHuman: 'A non-human seat — an agent answers under this name. Its origin constellation names who stands behind it.',
    alterEgo: 'An alter-ego — an identity a person operates. The origin constellation unravels it to its root when that is disclosed.',
    sameAs: 'the same as entity #{id}',
    members: 'members',
    partOf: 'part of',
    founded: 'founded',
    founder: 'founder',
    website: 'website',
    openOrganization: 'Open the organization page'
  },
  // The search board over the viewer. `kind` is a menu row, `short` the pill
  // beside the field, `ask` the field's own hint.
  search: {
    scope: 'Search in: {scope}',
    field: 'Search {scope}',
    finder: '{name} finds things for you',
    opensHere: 'Hits open here, in the side viewer',
    opensWindow: 'Hits open as floating windows',
    openViewer: 'Open in the side viewer',
    openWindow: 'Open as a window',
    recent: 'Recent',
    recentHint: 'Recently viewed here',
    address: 'Address',
    openAddress: 'Open this address',
    wordsMatch: 'words match',
    looking: '{name} is looking…',
    nothing: 'Nothing answers to “{query}”.',
    kind: {
      all: 'Everything',
      posts: 'Posts',
      entities: 'People & agents',
      labels: 'Labels',
      nodes: 'Nodes',
      paths: 'Paths',
      skeletons: 'Schemas & skeletons',
      moments: 'Moments',
      links: 'Links'
    },
    short: {
      all: 'All',
      posts: 'Posts',
      entities: 'People',
      labels: 'Labels',
      nodes: 'Nodes',
      paths: 'Paths',
      skeletons: 'Schemas',
      moments: 'Moments',
      links: 'Links'
    },
    ask: {
      all: 'Ask {name} to find anything…',
      posts: 'Ask {name} to find a post…',
      entities: 'Ask {name} to find someone…',
      labels: 'Ask {name} to find a label…',
      nodes: 'Ask {name} to find a node…',
      paths: 'Ask {name} to find a path…',
      skeletons: 'Ask {name} to find a skeleton…',
      moments: 'Ask {name} to find a moment…',
      links: 'Ask {name} to find a link…'
    }
  },
  // The agent that converts a file, its quote and its payment in DOG.
  agent: {
    label: 'Agent seat: conversions',
    none: 'no agent',
    noSeat: 'No agent holds the conversion seat on this install',
    seat: '{name}: the agent on this seat. It only performs the conversions listed here, once accepted and paid.',
    seatRunBy: '{name}: the agent on this seat, run by {operator} (who is paid). It only performs the conversions listed here, once accepted and paid.',
    theAgent: 'The agent',
    state: {
      ready: 'ready',
      away: 'away',
      off: 'no seat'
    },
    balance: 'Your DOG balance',
    checking: 'checking the file and pricing {conversion}…',
    inLine: 'in line: the agent is away',
    cancel: 'cancel',
    cannot: '{name} cannot do this: {reason}',
    expired: 'the quote expired unanswered',
    stopped: 'stopped: {reason}',
    charged: '{charged} DOG charged',
    chargedReturned: '{charged} DOG charged, {returned} returned',
    // {conversion} is drawn in bold.
    offer: '{name} can do {conversion} in {count} step. Accept the chain and pay to start: | {name} can do {conversion} in {count} steps. Accept the chain and pay to start:',
    whichLanguage: 'Which language is spoken?',
    otherLanguage: 'Another language',
    another: 'another…',
    detect: 'not sure, detect it',
    detectHint: 'Let the recognizer guess. Unreliable on a few seconds of speech.',
    held: 'Total held: {amount}',
    rate: 'at 1 DOG per {rate} GFLOP (provisional). Each step is charged its actual cost, never more than quoted; the rest returns.',
    accept: 'Accept and pay {amount} DOG',
    decline: 'Decline',
    short: '{amount} DOG short',
    borrow: 'Borrow {amount} DOG (test loan)',
    loanHint: "A test loan from the treasury: an ordinary signed transfer, memo 'test loan'",
    working: 'working…',
    waiting: 'waiting',
    posted: 'posted in the comments',
    failed: 'failed',
    notPriced: 'not priced',
    cost: '{name}: {cost} GFLOP predicted ({basis}), attestation {attestation}',
    costMeasured: '{name}: {cost} GFLOP predicted ({basis}), {seconds} s measured, attestation {attestation}',
    asserted: 'asserted',
    // How a step's cost was arrived at.
    basis: {
      proved: 'proved',
      declared: 'declared',
      unpriced: 'unpriced',
      provedTitle: 'Cost function with machine-checked algebra: {name}',
      provedByTitle: 'Cost function with machine-checked algebra ({checker}): {name}',
      declaredTitle: 'A linear bound with published, calibrated constants. Declared, not proved: {name}',
      unpricedTitle: 'No cost function can be declared (a provider-hosted model). Its usage is disclosed as evidence; 0 DOG is charged.'
    }
  }
}
