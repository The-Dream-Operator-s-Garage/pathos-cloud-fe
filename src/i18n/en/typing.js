export default {
  // ── said in several places ──
  private: 'private',
  emptyText: '(empty)',
  lastTyped: 'last typed {when}',
  // {grant}: one of the words under `grant`
  publicGrant: 'public: {grant}',
  // where it was typed, for {surface}; English shows the label's own name
  surface: { NOTE: 'NOTE', POST: 'POST', COMMENT: 'COMMENT', CHAT: 'CHAT', FIELD: 'FIELD', SEARCH: 'SEARCH' },
  grant: {
    none: 'none',
    verdict: 'verdict',
    replay: 'replay'
  },
  count: {
    blocks: '{count} block | {count} blocks',
    versions: '{count} version | {count} versions',
    events: '{count} event | {count} events'
  },
  // ── one block of typing ──
  block: {
    chip: 'typing',
    copyHash: 'copy the full block hash',
    started: 'started {when} (the client\'s clock)',
    where: 'typed on the {surface} surface, over {duration}',
    whereField: 'typed on the {surface} surface, field {field}, over {duration}',
    typed: 'typed',
    typedHint: 'characters entered on the keyboard or through an input method during this block',
    pasted: 'pasted',
    pastedHint: 'characters pasted or dropped during this block',
    deleted: 'deleted',
    deletedHint: 'characters removed during this block',
    program: 'program',
    programHint: 'characters inserted by the program during this block',
    replay: {
      base: 'does not start from the text before it',
      range: 'an event reaches past the text',
      result: 'does not produce its stated text',
      file: 'its events file did not pass the checks',
      sequence: 'disagrees with the chain around it'
    },
    seq: 'seq {number}',
    seqHint: 'block {number} of stream {stream}',
    edit: 'an edit',
    editHint: 'typed while editing {address}',
    received: 'received {time}',
    receivedHint: 'the server received this block at {when}',
    late: 'late',
    lateHint: 'the block\'s own clock and the server\'s receipt are more than two minutes apart',
    publicHint: 'what everybody holds on this block',
    grant: '{grant} grant',
    grantReplay: 'you may read this block\'s events',
    grantVerdict: 'you may read this block\'s counts and timing, not its text',
    erased: 'a block erased by its owner',
    binned: 'a block in its owner\'s bin',
    open: 'Open this typing block in the side viewer ({summary})'
  },
  // ── a page's frame round the trace ──
  panel: {
    open: 'show the replay',
    openHint: 'Read the events and show the replay of this trace'
  },
  // ── who else reads the trace ──
  publish: {
    publish: 'publish',
    sharing: 'sharing',
    hint: 'Who else may read this typing trace',
    again: 'publish again',
    againReplay: 'Blocks typed after the last publish are private. Publish the trace again, as a full replay.',
    againVerdict: 'Blocks typed after the last publish are private. Publish the trace again, as a verdict.',
    warning: 'A full replay gives the reader the events files, so every abandoned draft and deleted word: text you typed and then deleted is shown.',
    back: 'Back',
    replayConfirm: 'Publish the full replay',
    nowPartial: 'Published in part: what you typed after the last publish is still private.',
    nowVerdict: 'Everybody may read the verdict. The text stays private.',
    nowReplay: 'Everybody may replay this trace.',
    nowPrivate: 'Private: only you can read this trace.',
    verdict: 'Publish the verdict',
    verdictOnly: 'Verdict only',
    verdictHint: 'The counts, the timing, the hashes and the status. The typed and deleted text stays private.',
    replay: 'Publish the full replay…',
    replayHint: 'The verdict, and the keystrokes themselves.',
    noneHint: 'Only you read this trace again.',
    unavailable: 'publishing is not available on this server yet',
    failed: 'the trace was not published'
  },
  // ── a block read back by its owner ──
  readable: {
    title: 'What you typed',
    copy: 'copy table',
    copyHint: 'Copy the steps as a Markdown table',
    copied: 'copied',
    unreadable: 'The keystrokes of this block cannot be read back ({reason}).',
    fileMissing: 'the file is missing',
    after: 'The text after this block',
    alreadyThere: '{count} characters that were already in the text before this block',
    wasThere: '{count} characters that were in the text before this block',
    gapNote: '⋯n⋯ marks text that was already there before this block; its characters are not part of this block.',
    // {steps}: stepCount · {events}: eventCount
    steps: 'Step by step ({steps} from {events})',
    stepCount: '{count} step | {count} steps',
    eventCount: '{count} keystroke event | {count} keystroke events',
    colAt: 'at',
    colAction: 'action',
    colText: 'text',
    more: 'show {count} more of {left}',
    loading: 'reading the keystrokes…'
  },
  // ── the scrubber ──
  replay: {
    play: 'play',
    pause: 'pause',
    again: 'replay from the start',
    back: 'one event back',
    forward: 'one event forward',
    end: 'to the end',
    startText: 'the text this version started from',
    beforeFirst: 'before the first key',
    bridge: 'the stored text: what the events do not explain is unaccounted',
    // "typed +3 at 120": what happened, the characters in and out, where
    event: '{cause} {change} at {position}'
  },
  // ── the trace under a text ──
  section: {
    title: 'typing',
    countHint: 'blocks of typing on this text\'s versions',
    unread: 'the typing trace could not be read',
    partial: 'published in part',
    partialHint: 'blocks typed after the last publish are private until the trace is published again',
    verdictHint: 'everybody may read the counts, the timing and the status; the typed and deleted text stays private',
    replayHint: 'everybody may replay this trace, every abandoned draft and deleted word included',
    privateHint: 'only you can read this trace'
  },
  verdict: {
    privateHint: 'a typing trace is attached to this text; its author has not published it to you',
    attached: 'typing trace attached',
    active: '{duration} of typing',
    late: '{count} late',
    lateHint: '{count} block reached the server more than two minutes off their own clock | {count} blocks reached the server more than two minutes off their own clock',
    noCounts: 'no counts are shown for a trace you may not read',
    firstKey: 'first key {when} UTC',
    lastKey: 'last key {when} UTC',
    length: '{count} characters in the final text'
  },
  version: {
    ordinal: 'version {number} of this text',
    created: 'this version was created {when}',
    unchanged: 'text unchanged (renamed or re-saved)',
    unchangedHint: 'this version has the same text as the one before it: a rename or a re-save minted it',
    unaccounted: 'unaccounted step',
    unaccountedHint: 'the text changed here and no typing explains it',
    noTrace: 'no typing trace',
    noTraceHint: 'this version\'s text has no typing behind it: it counts as unaccounted',
    erasedBlock: 'erased block',
    binnedBlock: 'block in the bin'
  },
  // ── the first-run notice ──
  notice: {
    title: 'pathos records what you type here.',
    text: 'Everything you type in this dashboard is kept as a private typing trace. Only you can read it, and nothing in it is ever published unless you publish it yourself. Passwords, keys, invites and sign-in fields are never recorded. You can switch it off or on at any time with the keyboard chip in the top bar.',
    textDevice: 'As a guest, what you type in this dashboard is kept on this device only, so you can ask for a typing report of your own text. Nothing is stored on the server. Passwords, keys, invites and sign-in fields are never recorded. You can switch it off or on at any time with the keyboard chip in the top bar.',
    policy: 'What is recorded',
    close: 'Close without answering',
    closeHint: 'Close without answering — it will ask again',
    failed: 'That did not go through ({error}). Nothing is recorded yet.',
    off: 'Turn it off',
    on: 'Keep it on'
  },
  // ── the header's piece ──
  piece: {
    on: 'Typing trace: recording. Open the typing section',
    off: 'Typing trace: off. Open the typing section to switch it on',
    waiting: 'Typing trace: waiting for your answer, nothing is recorded. Open the typing section',
    unread: 'Typing trace: not recording',
    unreadError: 'Typing trace: not recording ({error})',
    refused: '{count} typing block refused by the server this session | {count} typing blocks refused by the server this session'
  },
  // ── the panel it opens ──
  stack: {
    label: 'Typing trace',
    title: 'Typing',
    close: 'Close the typing section',
    stateOn: 'recording',
    stateOnHint: 'Everything you type in this dashboard is kept as a private typing trace',
    stateOff: 'off',
    stateOffHint: 'Nothing you type is recorded',
    stateWaiting: 'waiting for your answer',
    stateWaitingHint: 'Nothing is recorded until you answer the notice',
    stateUnread: 'not read yet',
    stateUnreadHint: 'The recorder\'s state has not been read',
    stateUnreadError: 'The recorder\'s state has not been read ({error})',
    switchOff: 'Typing trace: recording. Switch it off',
    switchOn: 'Typing trace: off. Switch it on',
    switchNotice: 'Read the notice and answer it',
    switchRead: 'Read the recorder\'s state again',
    onSince: 'the recorder has been on since {when}',
    offSince: 'the recorder has been off since {when}',
    kept: '{count} block kept on this device | {count} blocks kept on this device',
    keptHint: 'closed blocks kept in this browser for a report; nothing is sent to the server',
    queued: '{count} block waiting to be sent | {count} blocks waiting to be sent',
    queuedHint: 'closed blocks of typing on this device that the server has not taken yet',
    refused: '{count} block refused | {count} blocks refused',
    refusedHint: 'blocks of typing the server refused for good this session: each is a recorder bug or a refused field',
    errorHint: 'the last call about the recorder\'s state failed',
    private: 'only you can read it',
    privateHint: 'A typing trace is private until you publish it yourself',
    unread: 'your typing paths could not be read',
    empty: 'nothing typed yet',
    unbound: 'bound to nothing',
    unboundHint: 'typing that produced no node: search boxes, chat lines, drafts never saved',
    refresh: 'Read again',
    refreshLabel: 'Read the typing paths again',
    grouped: 'grouped from your blocks',
    groupedNewest: 'grouped from your newest {seen} of {total} blocks',
    groupedHint: 'The grouped list is not served yet: this one is made here from your own blocks, without titles, versions or statuses',
    reading: 'reading…',
    items: '{count} item | {count} items',
    unboundCount: '{count} unbound'
  },
  // ── a written item in that panel ──
  item: {
    show: 'Show its versions and blocks',
    hide: 'Hide its versions and blocks',
    open: 'Open the typing trace of {name} in the side viewer',
    openVersion: 'Open the typing trace at version {number} in the side viewer',
    none: 'no typing trace on this text',
    missing: 'its sub-paths cannot be read here yet',
    locked: 'this text is locked to you',
    unread: 'its sub-paths could not be read',
    noneToShow: 'no typing trace to show for this text'
  },
  // ── typing that ended in no element ──
  unbound: {
    show: 'Show its blocks',
    hide: 'Hide its blocks',
    surface: 'typed on the {surface} surface',
    field: 'field {field}',
    unread: 'its blocks could not be read',
    none: 'none in the newest {count}',
    older: '{count} older',
    olderHint: '{count} older blocks of this field are not listed here'
  },
  // ── a guest's report, from the blocks kept on the device ──
  device: {
    note: 'Kept on this device only. Ask for a report and the server replays these blocks once: it stores nothing.',
    empty: 'Nothing typed yet. Write a post or a comment, then come back.',
    someField: 'a field',
    report: 'Report',
    reportHint: 'Replay these blocks and read the verdict',
    reportAgain: 'Report again',
    firstOnly: 'The first {count} blocks are replayed',
    blocksOf: '{count} block of {total} | {count} blocks of {total}',
    typed: '{count} typed',
    pasted: '{count} pasted',
    deleted: '{count} deleted',
    fieldGone: 'the field is no longer on the page, so there is no text to compare with',
    silent: 'The server did not answer. Try again.',
    failed: 'The report could not be made.',
    errors: {
      40340: 'This field is never recorded, so it has no report.',
      40341: 'These blocks were typed by another identity.',
      41310: 'One of these blocks is too large to replay.',
      50710: 'You have used today\'s typing reports. They come back tomorrow.'
    }
  }
}
