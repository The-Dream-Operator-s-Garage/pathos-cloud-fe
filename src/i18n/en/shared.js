export default {
  // The per-kind search bars, and the copied element every search bar offers.
  search: {
    clipboard: 'On your clipboard',
    find: {
      posts: 'Find a post…',
      entities: 'Find a person…',
      labels: 'Find a label…',
      nodes: 'Find a node…',
      paths: 'Find a path…',
      skeletons: 'Find a schema…',
      moments: 'Find a moment…',
      links: 'Find a link…'
    }
  },
  // One fact on a card's foot or beside a grant.
  fact: {
    by: 'by {name}'
  },
  // The words before the thing an element came out of: "Comment on <chip>".
  origin: {
    commentOn: 'Comment on',
    forkOf: 'Fork of'
  },
  // Who can read an element.
  access: {
    who: 'who can read this',
    public: 'public — the world is on the path',
    history: 'grant history — the on-chain ACCESS path',
    world: 'the world',
    unpublish: 'Unpublish — take the world off the path',
    revoke: 'Revoke {name}',
    revokeGrant: 'Revoke this grant',
    onlyYou: 'Only you — no grants recorded on this element.'
  },
  // A private element, and asking its owner for access.
  locked: {
    address: 'private element',
    title: 'Private element',
    guard: 'Talavero, the porcelain octopus, guarding a private element',
    guardThis: 'Talavero, the porcelain octopus, guarding this private element',
    text: 'You do not have access to this item. Please request permission to the owner if you really want to see this content.',
    note: "You can see this element's hashname, but its content belongs to someone else. Ask its owner to grant you access.",
    request: 'Request Access',
    why: 'Why do you need access? (optional message)',
    send: 'Request permission',
    sent: 'Request sent — the owner received your message and an access poll.',
    pending: 'Access already requested — the owner has your message and a pending poll.',
    noChannel: 'The request channel ships with chats — ask the owner directly for now.',
    failed: 'Request failed'
  },
  // Who, for whom and when, under a card's head.
  byline: {
    openProfile: '{name} — open profile',
    openTheProfile: '{name} — open the profile',
    openOrganization: '{name} — open organization',
    openSeatOrganization: '{name} — published under this seat — open organization',
    openMoment: '{when} — open moment'
  },
  foot: {
    copyAddress: 'Copy the pathchain address',
    addressCopied: 'Address copied'
  },
  // An element's address, recomputed and read out.
  inspection: {
    recomputes: 'address recomputes as',
    recomputation: 'recomputation',
    binds: 'the address binds',
    excludes: 'it does NOT bind',
    notDerivable: 'not derivable, by design — {reason}',
    covers: 'signature covers',
    fields: 'signed fields',
    signature: 'signature',
    holds: 'holds — the address matches its moment and author',
    contradicted: 'CONTRADICTED — the address does not match',
    noProtobuf: 'not available (no protobuf to recompute from)',
    valid: 'valid',
    invalid: 'INVALID',
    invalidWhy: 'INVALID — {reason}',
    unsigned: 'unsigned (pre-truth-spine element — only the server vouches)',
    unavailable: 'not available'
  },
  // A file whose author keeps it on their own storage.
  held: {
    title: 'Held elsewhere',
    revoked: "Its author keeps this on their own storage and has taken this server's access away. It shows again if they link it again.",
    unreachable: 'Its author keeps this on their own storage, which is not answering right now.',
    checksum: 'Its author keeps this on their own storage, and what is there now is not what was recorded. It is not shown.',
    missing: 'Its author keeps this on their own storage, and it is no longer there.',
    unlinked: 'Its author kept this on their own storage, which is no longer linked.',
    unread: 'Its author keeps this on their own storage. It could not be read just now.'
  },
  // A pasted address or file the editor offers to add as an element.
  catch: {
    use: 'Use it',
    useHint: "Put node #{id}'s mini viewer here — nothing new is minted",
    addLink: 'Add link',
    addFile: 'Add file',
    keepText: 'Keep it as plain text',
    leaveFile: 'Leave the file out',
    existing: 'already in your pathchain · node #{id}',
    existingWhat: '{what} — already in your pathchain · node #{id}',
    link: 'add it with its mini viewer?',
    linkWhat: '{what} — add it with its mini viewer?',
    file: '{what} — add it to your pathchain?',
    // {kind}: the word for the element found (vocab.kind)
    undo: 'Undo',
    embed: 'Embed',
    found: '{kind} — embed it with its mini viewer?',
    embedded: '{kind} — embedded'
  },
  // The markdown editors (components/editor).
  editor: {
    bar: 'Text format',
    write: 'Write',
    preview: 'Preview',
    refControls: 'How this reference is shown',
    asMini: 'Mini viewer',
    asPill: 'Pill',
    refRemove: 'Remove this reference',
    lost: 'A reference whose element no longer exists was removed from this text | {count} references whose elements no longer exist were removed from this text',
    saveVersion: 'Save new version',
    saving: 'Saving…',
    draftKept: 'Draft kept',
    draftTooLong: 'Too long to keep as a draft: save it before leaving',
    loadFailed: 'The text could not be opened',
    saveFailed: 'The new version could not be saved'
  },
  // The verdict light on a chip.
  integrity: {
    chained: "chained to the pathchain ({origin}) — the value is the chain's own fact, re-derived and verified",
    contradicted: 'chain contradicted ({origin}): the chain says {expected}, the record binds {actual}',
    nothing: 'nothing',
    verified: 'proof verified',
    verifiedFile: 'proof verified — chain file present and decodable (this kind is not signed)',
    check: 'integrity',
    violatedReport: "integrity violated: {check} — click for Talavero's report",
    violatedNoReport: 'integrity violated: {check} — report unavailable'
  },
  chip: {
    locked: 'Private element — click to request access',
    claim: 'claim · {status}',
    openWindow: {
      entity: 'open this entity in a flyout window',
      node: 'open this node in a flyout window',
      post: 'open this post in a flyout window',
      path: 'open this path in a flyout window',
      label: 'open this label in a flyout window',
      skeleton: 'open this skeleton in a flyout window',
      dashboard: 'open this dashboard in a flyout window',
      moment: 'open this moment in a flyout window',
      pioneer: 'open this pioneer in a flyout window',
      secret: 'open this secret in a flyout window',
      link: 'open this link in a flyout window',
      action: 'open this action in a flyout window',
      element: 'open this element in a flyout window'
    }
  },
  // A mini's head.
  mini: {
    hashCopied: 'hash copied',
    copyHash: {
      entity: 'copy the full entity hash',
      node: 'copy the full node hash',
      post: 'copy the full post hash',
      path: 'copy the full path hash',
      label: 'copy the full label hash',
      skeleton: 'copy the full skeleton hash',
      dashboard: 'copy the full dashboard hash',
      moment: 'copy the full moment hash',
      pioneer: 'copy the full pioneer hash',
      secret: 'copy the full secret hash',
      link: 'copy the full link hash',
      action: 'copy the full action hash',
      element: 'copy the full element hash'
    },
    showLabels: 'show the labels ({count}) | show the labels ({count})',
    hideLabels: 'hide the labels',
    openWindow: 'open in a flyout window'
  },
  votes: {
    upVotes: 'up-votes',
    downVotes: 'down-votes',
    thumbUp: 'Thumbs up',
    thumbDown: 'Thumbs down',
    takeBackThumbUp: 'Take back your thumbs up',
    takeBackThumbDown: 'Take back your thumbs down',
    voteUp: 'Vote up',
    voteDown: 'Vote down',
    takeBackUp: 'Take back your up vote',
    takeBackDown: 'Take back your down vote',
    up: '{count} up | {count} up',
    down: '{count} down | {count} down',
    youUp: 'you voted up',
    youDown: 'you voted down'
  },
  // Does an element's story on the chain hold?
  provenance: {
    verifying: 'verifying',
    verified: 'chain verified',
    broken: 'chain broken',
    unsigned: 'unsigned',
    verifiedTitle: 'Signed by its author’s key and every cross-check holds — click to download the bundle and verify it yourself, offline',
    missingFile: 'chain file missing or unreadable',
    crossCheck: 'a cross-check failed',
    brokenTitle: 'This element’s chain story does not hold ({why})',
    unsignedTitle: 'Minted before the truth spine — consistent, but only the server vouches for it'
  },
  refs: {
    structure: 'Open structure (skeleton viewer)',
    content: 'Open content (post viewer)'
  },
  toggle: {
    manual: 'manual',
    on: '{name} — on',
    off: '{name} — off'
  },
  // A web page or a player shown inside a node.
  embed: {
    back: 'back',
    forward: 'forward',
    unavailable: 'page unavailable',
    openTab: 'open it in a tab',
    failed: 'step failed'
  },
  // The floating window of one element.
  window: {
    minimize: 'Minimize to the top strip',
    fullScreen: 'Full screen',
    openSide: {
      entity: 'Open this entity in the side viewer',
      node: 'Open this node in the side viewer',
      post: 'Open this post in the side viewer',
      path: 'Open this path in the side viewer',
      label: 'Open this label in the side viewer',
      skeleton: 'Open this skeleton in the side viewer',
      dashboard: 'Open this dashboard in the side viewer',
      moment: 'Open this moment in the side viewer',
      secret: 'Open this secret in the side viewer',
      link: 'Open this link in the side viewer',
      element: 'Open this element in the side viewer'
    },
    copyLink: 'Copy link',
    linkCopied: 'Link copied',
    copyPath: 'Copy the pathchain path',
    pathCopied: 'Path copied',
    unpin: 'Unpin',
    commentSkeleton: 'Comment on this skeleton',
    fork: 'Fork — a working copy with your own keys',
    forking: 'Forking…',
    share: 'Share to a conversation',
    shareSeal: 'Share to a conversation — seals a snapshot first',
    seal: 'Seal a version — a frozen snapshot listed under versions',
    sealing: 'Sealing…',
    versions: 'Versions — sealed snapshots of this skeleton',
    versionsHead: 'sealed versions',
    versionsNone: '(none sealed yet)',
    openVersion: 'open {address}',
    keepGoing: 'Keep going',
    signIn: 'Sign in',
    skeleton: 'Skeleton',
    skeletonOf: '{name} Skeleton',
    showProfileSkeleton: 'Show the profile skeleton',
    showSkeleton: 'Show the skeleton',
    showPost: 'Show the post',
    showVisits: 'Show the visits',
    showEntity: 'Show the entity',
    showElement: 'Show the element'
  }
}
