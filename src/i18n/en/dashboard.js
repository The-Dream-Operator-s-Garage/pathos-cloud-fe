export default {
  untitled: '(untitled)',
  untitledBoard: '(untitled board)',
  slots: '{count} slot | {count} slots',
  depth: 'depth {depth}',
  by: 'by {name}',
  instanceOf: 'instance of {name}',
  cuentista: {
    about: 'the counting storyteller',
    ask: 'ask about this board…',
    empty: 'Nothing yet — ask about the tables on this board.',
    placeholder: 'Ask, or say what to change — drop elements here for context',
    send: 'Ask Cuentista (grants the board\'s refs to the seat)',
    absent: 'Cuentista is not seeded on this world.',
    sendFailed: 'could not send'
  },
  board: {
    nameTitle: 'The board\'s name — data on the skeleton; press Enter or leave the field',
    hint: 'split a slot · drag a divider\'s grip · drop elements in',
    saveTemplate: 'Save as template',
    saveTemplateTitle: 'Save this arrangement as a template — one component per slot, the tree with slot leaves',
    saveTemplateNote: 'The schema\'s name — one component per slot, this arrangement as its layout.',
    unreadable: 'this board is not readable here',
    layoutFailed: 'the layout did not save',
    renameFailed: 'rename refused',
    templateFailed: 'the template did not save'
  },
  card: {
    kind: 'A dashboard — a board of elements',
    depthTitle: 'how deep the splits go',
    origin: 'Instance of',
    arrange: 'Arrange this board — split, resize, fill its slots',
    arrangeDone: 'Done arranging'
  },
  composer: {
    name: 'name this board (optional)',
    templateTitle: 'The template — DASHBOARD is one free slot; a template lists its components',
    components: '{count} components | {count} components',
    findKind: {
      entity: 'find a entities for {slot}',
      node: 'find a nodes for {slot}',
      post: 'find a posts for {slot}',
      path: 'find a paths for {slot}',
      label: 'find a labels for {slot}',
      skeleton: 'find a skeletons for {slot}',
      dashboard: 'find a dashboards for {slot}',
      moment: 'find a moments for {slot}',
      secret: 'find a secrets for {slot}',
      link: 'find a links for {slot}',
      element: 'find a element for {slot}'
    },
    findElement: 'find a element for {slot}',
    firstSlot: 'THE FIRST SLOT',
    clear: 'clear',
    create: 'Create board',
    needsFirst: 'a board needs its first element — the root slot; split it once it exists',
    needsOne: 'fill at least one of the template\'s {count} components | fill at least one of the template\'s {count} components',
    failed: 'the board did not mint'
  },
  dock: {
    head: 'Dashboard',
    minimize: 'Minimize to the nav bar',
    closeTab: 'Close tab',
    newBoard: 'New dashboard',
    yourBoards: 'Your boards',
    share: 'Share this board to a conversation',
    arrange: 'Arrange this board',
    arrangeDone: 'Done arranging',
    noBoards: '(no boards)',
    empty: 'empty'
  },
  mini: {
    again: 'this board, again',
    templateTitle: 'the template this board instantiates',
    cycle: 'this board stands above — a cycle draws no deeper',
    depthSpent: 'the depth dial is spent here — open the board to read it'
  },
  slot: {
    splitSide: 'Split side by side',
    splitStacked: 'Split top and bottom',
    openWindow: 'Open in a window',
    clear: 'Clear this slot',
    drop: 'or drop an element here',
    feeds: 'trial feeds control',
    feedsTitle: 'Place the trial feeds control in this slot',
    review: 'ghost content review',
    reviewTitle: 'Place the review of ghost-made content in this slot (the Garage\'s own seat reads it)',
    emptyNamed: '{slot} — empty',
    empty: 'empty slot',
    template: 'template slot {slot}',
    templateTakes: 'template slot {slot} — takes {kind}'
  },
  split: {
    drag: 'Drag to resize',
    dragEven: 'Drag to resize · double-click to even out',
    joinSecond: 'Join — fold this split into the second pane',
    joinFirst: 'Join — fold this split into the first pane'
  },
  picker: {
    placeholder: 'find an element — a board, a post, a node, a label… or paste its address',
    address: 'address',
    yourBoards: 'your boards',
    nothing: 'nothing by that name',
    start: 'type a name, or paste an address'
  },
  obs: {
    title: 'Observability table',
    window: 'The days this table reads',
    edit: 'Open this table\'s skeleton to edit its slots',
    refresh: 'Read the table again',
    fix: 'Open the table\'s skeleton (the chip above) and correct the slot.',
    gridLabel: 'Clicks by screen cell, {cols} columns by {rows} rows',
    upTo: 'up to {count}',
    clicks: '{count} clicks | {count} clicks',
    built: 'built {when}',
    builtTitle: 'When the newest day of this window was last rolled up',
    refusal: {
      admins: 'Admins of the organization this table is about read it. Switch into your admin mask of it (the identity chip), then refresh.',
      notShared: 'This table is not shared with the identity you are acting as.',
      absent: 'Observability is not running on this server, or this address is not a table.',
      silent: 'The server did not answer. Refresh to try again.',
      other: 'The table could not be read ({status}). Refresh to try again.'
    }
  },
  sessions: {
    head: 'Session activity',
    active: '{count} active | {count} active',
    session: 'Session',
    device: 'Device',
    ip: 'IP',
    none: '(no active sessions)',
    current: 'this device',
    signedIn: 'in {when}',
    seen: 'seen {when}',
    unknown: 'unknown',
    mobile: 'mobile',
    app: 'app',
    browser: 'browser'
  }
}
