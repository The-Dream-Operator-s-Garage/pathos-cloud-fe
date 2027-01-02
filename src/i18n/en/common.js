export default {
  action: {
    close: 'Close',
    cancel: 'Cancel',
    cancelEsc: 'Cancel (Esc)',
    save: 'Save',
    saveEnter: 'Save (Enter)',
    sendEnter: 'Send (Enter)',
    create: 'Create',
    discard: 'Discard',
    remove: 'Remove',
    delete: 'Delete',
    edit: 'Edit',
    rename: 'Rename',
    copy: 'Copy',
    copied: 'Copied',
    refresh: 'Refresh',
    revoke: 'Revoke',
    undo: 'Undo',
    done: 'Done',
    notNow: 'Not now',
    tryAgain: 'Try again',
    showMore: 'Show more',
    preview: 'Preview',
    back: 'Back',
    forward: 'Forward',
    moveUp: 'Move up',
    moveDown: 'Move down',
    accept: 'Accept',
    decline: 'Decline',
    publish: 'Publish',
    unpublish: 'Unpublish',
    retry: 'retry'
  },
  word: {
    untitled: 'untitled',
    loading: 'loading…',
    failed: 'failed',
    required: 'Required'
  },
  // sizes, after a number
  unit: { B: 'B', kB: 'kB', KB: 'KB', MB: 'MB', GB: 'GB' },
  count: {
    more: '{count} more',
    plusMore: '+{count} more | +{count} more',
    of: '{used} of {limit}'
  },
  window: {
    minimize: 'Minimize',
    maximize: 'Maximize',
    restoreSize: 'Restore size'
  },
  time: {
    justNow: 'just now',
    secondsAgo: '{count}s ago',
    minutesAgo: '{count}m ago',
    hoursAgo: '{count}h ago',
    daysAgo: '{count}d ago',
    future: '{date} (future?)'
  },
  error: {
    connection: 'Connection error',
    unknown: 'Something went wrong'
  },
  // Text of utils/, stores/, composables/ and services/: one group a file,
  // named after it.
  labelBundles: {
    platform: '{root} — the platform\'s own labels (verified)',
    addedBy: 'labels added by {name}',
    by: '{root} — labels by {name}'
  },
  madeBy: {
    all: 'all',
    without: {
      original: 'no original',
      alterEgo: 'no alter ego',
      agent: 'no agent',
      ghost: 'no ghost',
      other: 'no other'
    },
    original: { word: 'original', title: 'Made by an invited person, as themselves' },
    alterEgo: { word: 'alter ego', title: 'Made by an alter ego or an organization mask' },
    agent: { word: 'agent', title: 'Made by an agent' },
    ghost: { word: 'ghost', title: 'Made by a trial visitor (a hosted ghost)' },
    other: { word: 'other', title: 'Made by an organization or another kind of entity' }
  },
  navActions: {
    // What was done at a stop of the trail, as a completed act.
    act: {
      other: 'Acted',
      VISIT: 'Visited',
      BACK: 'Went back',
      FORWARD: 'Went forward',
      CHECKPOINT: 'Flagged',
      CHECKPOINT_BACK: 'Back to flag',
      CHECKPOINT_FORWARD: 'On to flag',
      INTERACT: 'Followed',
      OPEN_WINDOW: 'Opened window',
      MINIMIZE_WINDOW: 'Minimized',
      RESTORE_WINDOW: 'Restored',
      MAXIMIZE_WINDOW: 'Maximized',
      CLOSE_WINDOW: 'Closed window',
      SWITCH_VIEW: 'Switched view',
      OPEN_MAKER: 'Opened post maker',
      CLOSE_MAKER: 'Closed post maker',
      OPEN_UPLOADER: 'Opened uploader',
      CLOSE_UPLOADER: 'Closed uploader',
      OPEN_BUILDER: 'Opened schema builder',
      CLOSE_BUILDER: 'Closed schema builder',
      OPEN_LABELS: 'Opened label maker',
      CLOSE_LABELS: 'Closed label maker',
      OPEN_CAPTURE: 'Opened capture',
      CLOSE_CAPTURE: 'Closed capture',
      OPEN_BUGS: 'Opened bug dock',
      CLOSE_BUGS: 'Closed bug dock',
      FILE_BUG: 'Filed a bug',
      CREATE_POST: 'Posted',
      CREATE_NODE: 'Created node',
      COMMENT: 'Commented',
      FORK: 'Forked',
      EDIT: 'Edited',
      SAVE_DRAFT: 'Saved draft',
      DISCARD_DRAFT: 'Discarded draft',
      PROMOTE: 'Published draft',
      UPLOAD: 'Uploaded',
      UPLOAD_IMAGE: 'Uploaded image',
      UPLOAD_VIDEO: 'Uploaded video',
      UPLOAD_AUDIO: 'Uploaded audio',
      UPLOAD_DOC: 'Uploaded document',
      CREATE_NOTE: 'Wrote a note',
      CREATE_LINK: 'Saved a link',
      CAPTURE_PHOTO: 'Took a photo',
      CAPTURE_VIDEO: 'Recorded a video',
      CAPTURE_AUDIO: 'Recorded a voice note',
      VERSION_NOTE: 'Saved a note version',
      NOTE_TO_POST: 'Turned note into post',
      LINK_TO_POST: 'Turned link into post',
      NEW_DRAFT: 'Started a draft',
      SKELETON_DRAFT: 'Drafted a skeleton',
      ATTACH: 'Attached',
      DELETE: 'Deleted',
      VOTE_UP: 'Upvoted',
      VOTE_DOWN: 'Downvoted',
      UNVOTE: 'Took vote back',
      POLL_VOTE: 'Voted in poll',
      POLL_REVERSE: 'Reversed poll vote',
      CLAIM: 'Made a claim',
      CLAIM_VOTE: 'Backed a claim',
      CLAIM_RETRACT: 'Retracted claim',
      PIN: 'Pinned',
      UNPIN: 'Unpinned',
      LABEL_ATTACH: 'Labelled',
      LABEL_CREATE: 'Created label',
      LABEL_FORK: 'Forked label',
      LABEL_SUGGEST: 'Suggested label',
      LABEL_DELETE: 'Deleted label',
      LABEL_RENAME: 'Renamed label',
      LABEL_MOVE: 'Re-hung label',
      DASHBOARD_ADD: 'Added to dashboard',
      DASHBOARD_REMOVE: 'Off the dashboard',
      SKELETON_CREATE: 'Created schema',
      SKELETON_FORK: 'Forked schema',
      INSTANTIATE: 'Instantiated',
      SLOT_SET: 'Bound a slot',
      SLOT_CLEAR: 'Cleared a slot',
      SLOT_DECLARE: 'Declared a slot',
      AXIS_SET: 'Set the axis',
      ORDER_SET: 'Reordered',
      SNAPSHOT: 'Snapshotted',
      LOCK: 'Locked',
      UNLOCK: 'Unlocked',
      GRANT: 'Granted access',
      REVOKE: 'Revoked access',
      PUBLISH: 'Made public',
      REQUEST_ACCESS: 'Asked for access',
      CHAT_START: 'Started a chat',
      CHAT_SEND: 'Sent a message',
      ORG_CREATE: 'Created an org',
      ORG_INVITE: 'Invited',
      ORG_JOIN: 'Joined an org',
      TRANSFER: 'Sent DOG',
      IDENTITY_SWITCH: 'Switched identity'
    }
  },
  platonic: {
    line: 'platonic · stewarded by {steward} — read from public links, not written by them',
    lineOf: 'platonic {kind} · stewarded by {steward} — read from public links, not written by them',
    library: 'the DOG Library',
    kind: {
      person: 'person',
      channel: 'channel',
      artist: 'artist',
      band: 'band',
      character: 'character',
      organization: 'organization'
    }
  },
  roleBadges: {
    admin: 'Admin',
    member: 'Member',
    asAdmin: '{badge} (admin)'
  },
  typingReadable: {
    action: {
      typed: 'typed',
      composed: 'composed',
      pasted: 'pasted',
      dropped: 'dropped',
      program: 'program',
      deleted: 'deleted',
      replaced: 'replaced'
    },
    column: { at: 'at', action: 'action', text: 'text' },
    earlier: '+{count} earlier | +{count} earlier'
  },
  typingView: {
    honesty: 'A typing trace, never a certificate: it shows what this browser recorded and the server received, not that a human hand typed it.',
    status: {
      complete: { word: 'complete', title: 'every version has a trace, every block replayed, and each replay ended on the version\'s text' },
      partial: { word: 'partial', title: 'part of the text has no trace; nothing in the trace contradicts itself' },
      broken: { word: 'broken', title: 'the evidence disagrees with itself' },
      untraced: { word: 'untraced', title: 'this version has no typing trace' }
    },
    tag: {
      typed: { word: 'typed', title: 'typed on the keyboard' },
      composed: { word: 'composed', title: 'typed through composition, autocorrect or dictation' },
      pasted: { word: 'pasted', title: 'pasted' },
      dropped: { word: 'dropped', title: 'dropped in' },
      program: { word: 'program', title: 'inserted by the program (a format button, an undo, a rewrite)' },
      unaccounted: { word: 'unaccounted', title: 'in the text with no event that put it there' },
      earlier: { word: 'earlier', title: 'text this version started from' }
    },
    break: {
      untraced: 'this version has no typing trace',
      base: 'a block does not start from the text before it',
      body: 'the typing does not end on this version\'s text',
      erased: 'a block was removed by its owner',
      binned: 'a block is in its owner\'s bin',
      erasedForGood: 'a block was erased by its owner',
      file: 'an events file is missing or malformed',
      sequence: 'a block disagrees with the chain around it',
      range: 'an event reaches past the end of the text',
      result: 'the events do not produce the text the block states'
    },
    reason: {
      recorderOff: 'the recorder was off',
      erased: 'the block before it was erased',
      noTrace: 'nothing was recorded'
    },
    noReplay: {
      baseLocked: 'the version before this one is locked to you, so this one cannot be replayed',
      baseMissing: 'the text this version started from is not available, so it cannot be replayed',
      noBlock: 'no block of this version replays from the text before it'
    },
    count: {
      typed: '{count} typed | {count} typed',
      pasted: '{count} pasted | {count} pasted',
      program: '{count} program | {count} program'
    },
    verdict: {
      typed: 'typed on the keyboard, of the final text',
      composed: '{typed} typed, {composed} of them through composition, autocorrect or dictation',
      pasted: 'pasted or dropped, of the final text',
      program: 'inserted by the program, of the final text',
      unaccounted: 'in the final text with no event that put it there'
    }
  },
  bugs: {
    failure: {
      label: 'Failure',
      title: 'Something broke — what happened, what you expected, how to get there',
      verb: 'File bug',
      placeholder: 'What happened? What did you expect instead? The steps that got you there…',
      tab: 'bug'
    },
    idea: {
      label: 'Idea',
      title: 'A fix or an idea, written as you would hand it to the prompt layer',
      verb: 'File idea',
      placeholder: 'The change, written as a prompt: what to do, where it lives, how we know it worked…',
      tab: 'idea'
    }
  },
  capture: {
    tab: 'capture',
    recorder: { act: 'Record', title: 'Record a voice note', tab: 'voice' },
    camera: { act: 'Take a photo', title: 'Take a photo or a video', tab: 'camera' },
    notepad: { act: 'Take a note', title: 'Write a note', tab: 'note' },
    file: { act: 'Upload a file', title: 'Upload files', tab: 'files' },
    link: { act: 'Add a link', title: 'Add a link', tab: 'link' }
  },
  geo: {
    title: 'Anchor your moments?',
    message: 'pathos can stamp the things you create with where you were — a tiny world pin on their moment. Only your approximate city is kept (coordinates are blurred to ~11 km before leaving your browser).',
    share: 'Share my city',
    refuse: 'No thanks'
  },
  maker: {
    commentOn: 'comment on {kind} #{id}'
  },
  // Names saved in English, made again for the eye (utils/savedName.js).
  savedName: {
    page: {
      feed: 'Feed',
      nodes: 'Node Explorer',
      labels: 'Label Explorer',
      paths: 'Path Explorer',
      skeletons: 'Skeletons',
      organizations: 'Organizations',
      files: 'File Tree'
    },
    editNode: 'Edit Node #{id}'
  },
  entityKind: {
    USER: 'user',
    BOT: 'bot',
    ORGANIZATION: 'organization',
    ALTER_EGO: 'alter_ego',
    COMMUNITY: 'community',
    ENTITY: 'entity',
    other: 'type {number}'
  },
  schemaBuilder: {
    blank: 'new'
  },
  typing: {
    unreadable: 'typing state unreadable',
    notWritten: 'typing state not written'
  },
  useElementCard: {
    showElement: {
      entity: 'Show the entity',
      node: 'Show the node',
      post: 'Show the post',
      path: 'Show the path',
      label: 'Show the label',
      skeleton: 'Show the skeleton',
      dashboard: 'Show the dashboard',
      moment: 'Show the moment',
      secret: 'Show the secret',
      link: 'Show the link',
      element: 'Show the element'
    },
    showSkeleton: {
      entity: "Show this entity's skeleton",
      node: "Show this node's skeleton",
      post: "Show this post's skeleton",
      path: "Show this path's skeleton",
      label: "Show this label's skeleton",
      skeleton: "Show this skeleton's skeleton",
      dashboard: "Show this dashboard's skeleton",
      moment: "Show this moment's skeleton",
      secret: "Show this secret's skeleton",
      link: "Show this link's skeleton",
      element: "Show this element's skeleton"
    },
    openGrid: 'Open this skeleton\'s grid in the flyout viewer',
    openSkeleton: {
      entity: "Show this entity's skeleton in the flyout viewer",
      node: "Show this node's skeleton in the flyout viewer",
      post: "Show this post's skeleton in the flyout viewer",
      path: "Show this path's skeleton in the flyout viewer",
      label: "Show this label's skeleton in the flyout viewer",
      skeleton: "Show this skeleton's skeleton in the flyout viewer",
      dashboard: "Show this dashboard's skeleton in the flyout viewer",
      moment: "Show this moment's skeleton in the flyout viewer",
      secret: "Show this secret's skeleton in the flyout viewer",
      link: "Show this link's skeleton in the flyout viewer",
      element: "Show this element's skeleton in the flyout viewer"
    },
    share: {
      entity: 'Share this entity to a conversation',
      node: 'Share this node to a conversation',
      post: 'Share this post to a conversation',
      path: 'Share this path to a conversation',
      label: 'Share this label to a conversation',
      skeleton: 'Share this skeleton to a conversation',
      dashboard: 'Share this dashboard to a conversation',
      moment: 'Share this moment to a conversation',
      secret: 'Share this secret to a conversation',
      link: 'Share this link to a conversation',
      element: 'Share this element to a conversation'
    },
    open: {
      entity: 'Open this entity in the flyout viewer',
      node: 'Open this node in the flyout viewer',
      post: 'Open this post in the flyout viewer',
      path: 'Open this path in the flyout viewer',
      label: 'Open this label in the flyout viewer',
      skeleton: 'Open this skeleton in the flyout viewer',
      dashboard: 'Open this dashboard in the flyout viewer',
      moment: 'Open this moment in the flyout viewer',
      secret: 'Open this secret in the flyout viewer',
      link: 'Open this link in the flyout viewer',
      element: 'Open this element in the flyout viewer'
    },
    comments: '{count} comments — show / write | {count} comments — show / write',
    forks: '{count} forks — show | {count} forks — show'
  },
  useLinkCatch: {
    tooBig: 'over the 25 MB upload cap',
    linkFailed: 'Could not save the link',
    invalid: 'Invalid link',
    fileFailed: 'Could not upload the file'
  },
  useMadeByLens: {
    keeps: 'Author lens: this feed keeps {kinds}. Saved for every feed you read',
    open: 'Author lens: keep or drop content by who made it (originals, alter egos, agents, trial ghosts)'
  },
  usePin: {
    pin: {
      node: 'Pin this node',
      post: 'Pin this post',
      label: 'Pin this label',
      skeleton: 'Pin this skeleton',
      dashboard: 'Pin this dashboard',
      element: 'Pin this element'
    },
    unpin: {
      node: 'Unpin this node',
      post: 'Unpin this post',
      label: 'Unpin this label',
      skeleton: 'Unpin this skeleton',
      dashboard: 'Unpin this dashboard',
      element: 'Unpin this element'
    }
  },
  useTrash: {
    noAnswer: 'the trash did not answer',
    restored: {
      node: 'Restored: the node is back where it stood',
      post: 'Restored: the post is back where it stood',
      path: 'Restored: the path is back where it stood',
      skeleton: 'Restored: the skeleton is back where it stood',
      dashboard: 'Restored: the dashboard is back where it stood',
      link: 'Restored: the link is back where it stood',
      element: 'Restored: the element is back where it stood'
    },
    thrown: 'Thrown into the bin. Nothing is erased.',
    thrownWith: 'Thrown into the bin (with {count} part it alone held). Nothing is erased. | Thrown into the bin (with {count} parts it alone held). Nothing is erased.',
    restore: {
      node: 'Restore this node from the bin',
      post: 'Restore this post from the bin',
      path: 'Restore this path from the bin',
      skeleton: 'Restore this skeleton from the bin',
      dashboard: 'Restore this dashboard from the bin',
      link: 'Restore this link from the bin',
      element: 'Restore this element from the bin'
    },
    throw: {
      node: 'Throw this node into the bin (it can be restored)',
      post: 'Throw this post into the bin (it can be restored)',
      path: 'Throw this path into the bin (it can be restored)',
      skeleton: 'Throw this skeleton into the bin (it can be restored)',
      dashboard: 'Throw this dashboard into the bin (it can be restored)',
      link: 'Throw this link into the bin (it can be restored)',
      element: 'Throw this element into the bin (it can be restored)'
    }
  },
  authService: {
    visitLost: 'Your visit could not be brought along.'
  },
  packageService: {
    notABag: 'This file is not a pathos bag.',
    damaged: 'This bag is damaged or was changed after it was packed.',
    damagedAt: 'This bag is damaged or was changed after it was packed ({member}).',
    alive: 'This bag belongs to an identity that still exists here. A bag restores one that is gone.',
    held: 'Someone has already imported this bag.',
    importing: 'This bag is being imported right now. Try again in a moment.',
    conflict: 'This bag conflicts with content that is already here.',
    tooLarge: 'This bag is too large to import here.',
    here: {
      plain: 'This bag cites things this install does not have. Nothing was imported.',
      counted: 'This bag cites things this install does not have ({count} missing). Nothing was imported. | This bag cites things this install does not have ({count} missing). Nothing was imported.',
      named: 'This bag cites things this install does not have: {names}. Nothing was imported.',
      namedMore: 'This bag cites things this install does not have: {names}, and {count} more. Nothing was imported. | This bag cites things this install does not have: {names}, and {count} more. Nothing was imported.'
    },
    foreign: {
      plain: 'This was packed on another pathos install and cites things this one does not have. Nothing was imported.',
      counted: 'This was packed on another pathos install and cites things this one does not have ({count} missing). Nothing was imported. | This was packed on another pathos install and cites things this one does not have ({count} missing). Nothing was imported.',
      named: 'This was packed on another pathos install and cites things this one does not have: {names}. Nothing was imported.',
      namedMore: 'This was packed on another pathos install and cites things this one does not have: {names}, and {count} more. Nothing was imported. | This was packed on another pathos install and cites things this one does not have: {names}, and {count} more. Nothing was imported.'
    },
    roleThere: 'the {role} of that install',
    noRoom: 'Your storage tier has no room for this: it would add {count} elements and you have {left} left. Nothing was imported. | Your storage tier has no room for this: it would add {count} elements and you have {left} left. Nothing was imported.',
    budget: 'Your own storage budget is too small for this bag.',
    storageSilent: 'Part of this tree is kept on its own storage, which did not answer. Nothing is lost: try again when it does.',
    secret: 'Something in this tree names a secret, and a package never carries one. Nothing was packed.',
    serverFull: 'This server has no room to receive a file of this size right now.',
    packing: 'A bag is already being packed for you. Try again in a moment.',
    ownLogin: 'Only a person signed in with their own login can import a bag.',
    cutShort: 'The download was cut short. Try again.',
    silent: 'The server did not answer. Try again.',
    other: 'It could not be done ({status}).'
  }
}
