export default {
  // The grid of keys and values.
  table: {
    noKeys: '(no keys)',
    renameKey: 'rename {name} — pick another label',
    removeKey: 'remove key {name}',
    renameHead: 'rename {name} to an existing label',
    cancel: 'cancel',
    addKey: 'key',
    addKeyHint: 'add a key (an existing label)',
    addKeyHead: 'add a key — pick an existing label',
    cellPlaceholder: 'text, or paste a [[pathos:…]] reference',
    cycle: 'already open above — a cycle',
    replace: 'replace this reference',
    unfold: 'unfold this skeleton',
    dropHere: 'drop a skeleton here',
    dropToAdd: 'drop a skeleton to add',
    emptyList: '(empty list)',
    withheld: 'withheld',
    tapToSet: 'tap to set',
    unbound: 'unbound',
    axisCol: 'col',
    axisRow: 'row',
    flipToRow: 'keys down the first column — flip to a top row',
    flipToColumn: 'keys across the top row — flip to a first column',
    flipToRowView: "keys down the first column — flip to a top row (the viewer's layout; the stored axis is untouched)",
    flipToColumnView: "keys across the top row — flip to a first column (the viewer's layout; the stored axis is untouched)",
    putBack: 'put {name} back',
    undoRemove: 'undo remove {name}',
    accepts: 'accepts {kind}',
    anyContent: 'any content',
    keyTools: '⇄ rename (pick another label) · × remove · drag to reorder'
  },
  layout: {
    vertical: 'Lay the skeleton out vertically — keys down the first column, lists as columns',
    horizontal: 'Lay the skeleton out horizontally — keys across the top, lists flowing left to right',
    verticalShort: 'Lay the skeleton out vertically — keys down the first column',
    horizontalShort: 'Lay the skeleton out horizontally — keys across the top'
  },
  // Who may write a field, and whether a whole skeleton is locked.
  lock: {
    locked: 'locked — the platform writes this field, not a hand',
    unlocked: 'unlocked — the owner edits this field',
    chained: 'chained to the pathchain ({origin})',
    chainedOk: "chained to the pathchain ({origin}) — verified: the value is the chain's own fact",
    chainedViolated: 'chained to the pathchain ({origin}) — CONTRADICTED: the chain says {expected}, the record binds {actual}',
    chainedUnbound: 'chained to the pathchain ({origin}) — nothing bound yet; the chain says {expected}',
    chainedUnreadable: 'chained to the pathchain ({origin}) — origin unreadable',
    chainedUnreadableWhy: 'chained to the pathchain ({origin}) — origin unreadable: {reason}',
    cycle: '{state} — click to cycle unlocked → locked → chained',
    unproven: 'Lock unproven — the LOCK node is violated; see the integrity incident',
    sealed: 'A sealed version — seals never open; fork it to work on a copy',
    isLocked: 'Locked',
    unlock: 'Locked — click to unlock',
    lock: 'Unlocked — click to lock (freezes keys and cells)',
    asked: 'Asked your manager — the flip lands once the poll is approved; click again then.',
    askedInChat: 'Asked your manager — the flip lands once the poll in your conversation is approved; click again then.',
    wordLocked: 'locked',
    wordSealed: 'sealed',
    wordSealedVersion: 'sealed version',
    wordUnproven: 'unproven',
    wordLockUnproven: 'lock unproven'
  },
  // Asking which fact of the chain a field is derived from. The words owner,
  // moment, ancestor and the dotted forms are typed as they are.
  chain: {
    title: 'Chain {name} to the pathchain',
    message: "The origin expression the platform derives this field from: owner · moment · ancestor, a step further (owner.ancestor, owner.moment), or a sibling field's element (TARGET.owner, MEMBER.moment).",
    confirm: 'Chain'
  },
  integrity: {
    verified: 'proof verified — the spine and every live key link',
    violated: 'integrity violated: {check}',
    checkOn: '{check} on {element}'
  },
  card: {
    untitled: 'Skeleton #{id}',
    instanceOf: 'Instance of',
    keys: '{count} key | {count} keys',
    withheld: 'keys withheld',
    withheldWhy: 'keys withheld — integrity check failed',
    schemaId: 'schema #{id}',
    schemaIdLocked: 'schema #{id} (keys locked)',
    axis: 'axis {axis}'
  },
  mini: {
    addressCopied: 'address copied',
    copyAddress: 'copy the full skeleton address',
    schemaBadge: 'SCHEMA',
    schema: 'schema',
    skeleton: 'skeleton',
    instanceOf: 'instance of {name}',
    renameHint: 'double-click to rename'
  },
  // Filling an instance's fields.
  editor: {
    fields: 'Fields ({count}) | Fields ({count})',
    hint: 'click a value to edit — type, or drag / pick an element on the right',
    field: 'Field',
    accepts: 'Accepts',
    content: 'Content',
    any: 'any',
    editText: 'Edit text',
    pickDate: 'Pick a date',
    clear: 'Clear',
    chainFills: 'unbound — the chain fills this',
    platformFills: 'unbound — the platform fills this',
    dateHint: 'click to pick a date — or drop / pick a moment',
    typeHint: 'click to type — or drop / pick an element',
    dropHint: {
      entity: 'drop or pick a entities',
      node: 'drop or pick a nodes',
      post: 'drop or pick a posts',
      path: 'drop or pick a paths',
      label: 'drop or pick a labels',
      skeleton: 'drop or pick a skeletons',
      dashboard: 'drop or pick a dashboards',
      moment: 'drop or pick a moments',
      secret: 'drop or pick a secrets',
      link: 'drop or pick a links',
      element: 'drop or pick a element'
    },
    populate: 'Populate',
    upload: 'Upload',
    uploadHint: 'Upload a file / save a link / write a node',
    buildPost: 'Build post',
    buildPostHint: 'Write a post',
    fresh: 'Just created — drag or pick into a field',
    selectFirst: 'Select a field first (click a row)',
    isChained: '{name} is chained to the pathchain ({origin}) — derived, never set by hand',
    isLocked: '{name} is locked — the platform writes it',
    refuses: '{name} accepts {kind}, not {given}'
  },
  instances: {
    none: 'no instantiations',
    dig: "Dig into this instantiation's own instances",
    more: '+ {count} more… | + {count} more…',
    // Ages on a narrow row: as short as the language allows.
    minutes: '{count}m | {count}m',
    hours: '{count}h | {count}h',
    days: '{count}d | {count}d'
  },
  squares: {
    template: 'template / origin'
  },
  // The panel beside the list: what one skeleton holds.
  usages: {
    head: 'Structure',
    open: 'open',
    openHint: 'Open the full structure view',
    empty: 'Select a skeleton to see what it holds.',
    identity: 'identity',
    slots: 'slots',
    labels: 'labels',
    unbound: '(unbound)',
    origin: 'origin / template',
    instanceOf: 'instantiated from #{id}'
  },
  error: {
    lockFlip: 'Lock flip failed',
    rename: 'Could not rename',
    axis: 'Could not save the axis',
    lock: 'Could not change the lock',
    changeKey: 'Could not change the key',
    removeKey: 'Could not remove the key',
    putBack: 'Could not put the key back',
    reorder: 'Could not reorder',
    save: 'Could not save',
    addToList: 'Could not add to the list',
    remove: 'Could not remove',
    moment: 'Could not mint the moment'
  },
  // A merged pull request, drawn as a card.
  pullRequest: {
    noRepo: 'unknown repo',
    untitled: '(untitled pull request)'
  }
}
