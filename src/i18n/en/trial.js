export default {
  // A guest's budget, in the identity window.
  budget: {
    title: 'Your trial',
    refresh: 'Read it again',
    unread: 'The trial budget could not be read.',
    counter: {
      posts: 'posts',
      comments: 'comments',
      files: 'files',
      uploads: 'uploads',
      questions: 'questions to Talavero',
      typingReports: 'typing reports today',
      transcriptions: 'transcriptions',
      dog: 'DOG',
      records: 'room in your tree'
    },
    spent: '{used} of {limit}',
    left: '{left} of {limit} left',
    percent: '{percent}% used',
    capBoth: 'A file can be up to {size}, a recording up to {minutes} minutes.',
    capFile: 'A file can be up to {size}.',
    capRecording: 'A recording up to {minutes} minutes.',
    lifted: 'Your things live on your Drive: no limit on what you store. The rest of the trial is as above.',
    walled: 'You have reached the limit of {counters}. Reading stays open, and your bag still downloads.'
  },
  // The banner a guest sees before leaving.
  farewell: {
    title: 'Before you go',
    art: 'Talavero, the porcelain octopus, holding a clear bag with your things in it',
    lead: 'Talavero packed what you made.',
    noteKept: 'This visit is kept with Google, so nothing is erased when you leave. The bag is still yours to take, and an invite secret makes all of it yours for good.',
    note: 'You are visiting as a guest, so your posts and files are erased after the visit. Take the bag with you, keep the visit with Google, or join with an invite secret: your visit comes with you.',
    download: 'Download my bag',
    downloadAgain: 'Download it again',
    packing: 'Packing…',
    google: 'Keep it with Google',
    invite: 'I\'ve got an invite secret',
    wall: 'Your trial reached its limit. The bag still downloads.',
    packingWhat: 'Packing your posts, files and open windows…',
    saved: 'Saved {file} ({size}). Keep the file: a guest kept with Google, or an invited account, imports it from the identity window to get the posts and windows back. Joining with an invite secret from this visit needs no bag: the visit comes with you.'
  },
  // The notice on arrival.
  guest: {
    title: 'You\'re visiting as a guest',
    text: 'We measure how the trial is used, and your work is erased after a day of inactivity unless you keep it.',
    privacy: 'Privacy',
    ok: 'Got it'
  },
  // Keeping a visit with Google.
  keep: {
    off: 'Keeping a visit with Google is not set up on this server.',
    title: 'Keep this visit with Google',
    consent: {
      access: 'Google will ask you to let pathos.cloud create and open its own files in your Google Drive. It cannot see or change anything else there.',
      folder: 'We put a copy of what you make in a folder named {folder} in your Drive, so your work lives in your own account and is not erased after the visit.',
      sealed: 'The files are sealed. To read your things yourself, download your bag.',
      account: 'We read your Google account\'s id and email address, only to sign you back in from any browser.',
      moves: 'Your things then move to your Drive: this server deletes its copy of each one once it is safely there, and the trial\'s storage limits no longer apply. Posts, questions and DOG stay limited. If you take our access away at Google, your things show as held elsewhere until you keep again.',
      copies: 'For now it is a copy: your things also stay on this server, and your trial limits stay the same.'
    },
    start: 'Continue to Google',
    kept: 'Kept with Google',
    someAccount: 'your Google account',
    // {action}: the sign-in button's own words, auth.google.continue
    comeBack: 'Come back from any browser with {action}.',
    copyNow: 'Copy now',
    folder: 'Open the folder',
    stop: 'Stop keeping',
    stopTitle: 'Stop keeping with Google',
    stopReturns: 'Your things come back from your Drive to this server first, and the trial\'s storage limits apply again.',
    stopWarning: 'Your visit becomes a guest visit again and is erased after it. The folder stays in your Drive: delete it there if you want it gone.',
    stopConfirm: 'Stop keeping',
    copying: 'copying now…',
    moved: 'moved to your Drive',
    revoked: 'Google no longer lets us in: keep with the same account again',
    unreachable: 'Google Drive is not answering',
    unfinished: 'the last copy did not finish',
    firstCopy: 'the first copy is on its way',
    copied: 'copied {when}',
    limitsLifted: 'Your things live on your Drive, so the trial\'s storage limits no longer apply.',
    limitsMoving: 'Your things are on their way to your Drive. The storage limits lift when they are all there.',
    limitsStay: 'It is a copy for now, so your trial limits stay.',
    failed: 'That did not work. Try again.',
    errors: {
      40110: 'Google no longer lets us write to your Drive. Stop keeping, then keep again.',
      40330: 'The organization that hosts guests does not let them choose their storage.',
      40351: 'This is a guest\'s door. Link Google from your identity window.',
      40400: 'Nothing is linked for this visit.',
      40930: 'Your things are on your Drive and could not all be brought back, so nothing changed. If Google no longer lets us in, keep with the same account again first.',
      40972: 'Your things are on another Google account\'s Drive. Keep with that account again, or stop keeping first.',
      50320: 'Keeping a visit with Google is not set up on this server.',
      50322: 'Google Drive did not answer. Try again in a moment.',
      50711: 'There is no room on this server for your things to come back to right now. They stay on your Drive.'
    }
  },
  // Importing a downloaded bag.
  bag: {
    note: 'Made something here as a guest and downloaded your bag? Bring it back: its posts and files return as an identity of yours. A whole account packed with "Take everything" comes back the same way.',
    choose: 'Choose a bag (.zip)',
    check: 'Check this bag',
    checking: 'Checking…',
    checkFirst: 'Check the bag first',
    import: 'Import it',
    importing: 'Importing…',
    importHint: 'Write the bag\'s records into your tree',
    guest: 'a guest',
    foreign: 'Packed on another pathos install. {count} of its labels and schemas were matched to this one\'s by name.',
    unsigned: '{count} record carry no signature (written before records were signed). They come as unsigned records. | {count} records carry no signature (written before records were signed). They come as unsigned records.',
    withheld: '{count} identity was left out when this was packed: their storage did not answer. | {count} identities were left out when this was packed: their storage did not answer.',
    noRoom: 'Your storage tier has no room for this: it would add {add} elements and you have {left} left.',
    verified: 'Every record was verified. Nothing is written until you import.',
    already: 'This bag was already imported here.',
    done: 'Imported.',
    doneRead: 'Its content stayed where it was published; you can now read all of it.',
    doneIdentity: 'Its content is an identity of yours now: switch into it from your identities to act as it.',
    restore: 'Put back its {count} window and viewer history | Put back its {count} windows and viewer history',
    restoreHint: 'This replaces the windows and the side viewer history you have open now, and reloads the page.',
    // what the whole bag is on this server
    standing: {
      root: 'a whole root: {count} identities',
      absent: 'not here yet: it will be restored',
      mine: 'already yours',
      husk: 'partly published here: you will read it',
      read: 'read by you',
      restored: 'restored'
    },
    // what one identity of the bag is on this server
    identity: {
      absent: 'will be restored',
      mine: 'already yours: what is new is added',
      husk: 'published here: you will read it',
      already: 'already imported'
    },
    facts: {
      records: 'chain records',
      skeletons: 'posts and other skeletons',
      nodes: 'notes and file records',
      files: 'files',
      wouldWrite: 'would be written',
      written: 'written',
      recordCount: '{count} records',
      packed: 'packed'
    }
  },
  // A guest's question to Talavero.
  ask: {
    hint: 'Ask Talavero to find something among the public posts',
    field: 'A question for Talavero',
    send: 'ask',
    back: 'back',
    backHint: 'Leave the lens and read the curated feed again',
    reading: 'Talavero is reading your question…',
    away: 'Talavero is away from his seat. Your question waits for him, up to ten minutes.',
    answered: 'Talavero set a lens.',
    sung: 'Talavero sang instead of answering.',
    unanswered: 'Talavero did not answer this one. The question still counted.',
    timedOut: 'Talavero did not answer in ten minutes. The question still counted.',
    spent: 'You have asked your five questions for this visit.',
    day: 'Talavero has answered all the trial questions he can today. Try again tomorrow.',
    tooMany: 'Too many requests at once. Wait a moment and ask again.',
    failed: 'The question could not be sent.',
    // the lens he set, in short chips
    lens: {
      title: 'title "{title}"',
      labels: '{count} label | {count} labels',
      by: 'by {who}',
      byDate: 'by date',
      chosen: '{count} chosen',
      curated: 'a curated feed'
    }
  },
  // The owner's control of the trial feeds.
  feeds: {
    title: 'Trial feeds',
    count: '{drawn} of {total} drawn',
    openSet: 'Open the set\'s skeleton',
    openFeed: 'Open this feed\'s skeleton',
    openPost: 'Open this post',
    new: 'New feed',
    refresh: 'Read the set again',
    none: 'The identity you are acting as owns no trial feed set. The set belongs to its owner\'s root identity: switch back to it to arrange the feeds.',
    unread: 'The set could not be read. Refresh to try again.',
    side: {
      opensOn: 'Side viewer opens on',
      notPublic: 'not public',
      any: 'a post of the feed',
      search: 'search a post by title, or paste its address',
      keep: 'Keep it as it was',
      change: 'Choose another post',
      choose: 'Choose',
      closed: 'Not public: a visitor\'s side viewer opens on a post of the feed instead.'
    },
    fold: 'Fold this feed',
    unfold: 'Show this feed\'s posts',
    untitled: 'untitled feed',
    thisFeed: 'this feed',
    posts: '{count} posts',
    warned: '{count} member(s) a visitor will not see',
    words: 'Edit words',
    wordsHint: 'Change the title and the line under it',
    drawn: 'drawn',
    drawnHint: 'Drawn for visitors. Press to stop drawing it',
    off: 'off',
    offHint: 'Not drawn. Press to let visitors draw it',
    empty: 'No post yet. Add one below.',
    drag: 'Drag to reorder',
    removeHint: 'Take this post out of the feed (the post itself stays)',
    publish: 'Make public',
    publishAll: 'Yes, make them public',
    add: 'add a post: search by title, or paste its address',
    memberGone: 'This member no longer exists.',
    memberKind: 'Not a post: a feed draws posts only.',
    memberClosed: 'Not public: visitors will not see this post. Make it public, or remove it.',
    memberTwice: 'Listed twice: it is drawn once.',
    memberOpens: 'This post shows {count} private thing of yours. Make the post and it public? | This post shows {count} private things of yours. Make the post and them public?',
    errorMoved: 'The list changed somewhere else. It was read again; repeat the move.',
    errorLocked: 'This list is locked.',
    errorOwner: 'Only the owner of the set can change it.',
    failed: {
      active: 'The switch could not be changed.',
      side: 'The side viewer\'s post could not be changed.',
      create: 'The feed could not be created.',
      words: 'The words could not be saved.',
      publish: 'The post could not be made public.',
      add: 'The post could not be added.',
      remove: 'The post could not be removed.',
      order: 'The order could not be saved.'
    }
  },
  // The form for a feed's title and line.
  words: {
    title: 'Title',
    titleHint: 'Title, as a visitor reads it',
    line: 'Line under the title',
    lineHint: 'One line under it'
  },
  // The owner's public posts that are in no feed.
  shelf: {
    title: 'Public, in no feed',
    unread: 'Your public posts could not be read. Refresh to try again.',
    empty: 'Every public post of yours is in a feed.',
    openPost: 'Open this post',
    comment: 'comment',
    untitled: 'untitled',
    by: 'by {name}',
    add: 'Add to {feed}',
    addHint: 'Put this post at the end of {feed}',
    close: 'Make private',
    closeHint: 'Only you will read it',
    closeAll: 'Make all private',
    closeCount: 'Make {count} private',
    ask: '{count} post will be readable by you alone. Nothing is deleted. | {count} posts will be readable by you alone. Nothing is deleted.',
    // {parts}: askParts
    askWith: '{count} post and {parts} will be readable by you alone. Nothing is deleted. | {count} posts and {parts} will be readable by you alone. Nothing is deleted.',
    askParts: '{count} picture or note only they show | {count} pictures or notes only they show',
    closed: '{count} post is private now. | {count} posts are private now.',
    closedFailed: '{count} could not be changed.',
    failed: 'That did not go through. Nothing else was changed.',
    undoFailed: '{count} item could not be made public again. | {count} items could not be made public again.'
  },
  // The Garage's review of what guests made.
  review: {
    title: 'Ghost content',
    tabs: 'Which pieces',
    tab: {
      pending: 'pending',
      published: 'published',
      all: 'all'
    },
    refresh: 'Read the list again',
    none: 'No ghost has made anything yet.',
    nonePending: 'Nothing is waiting for review.',
    nonePublished: 'Nothing a ghost made is published.',
    ghost: 'ghost',
    ghostEntity: 'Ghost entity #{id}',
    kind: {
      file: 'file',
      note: 'note',
      comment: 'comment',
      fork: 'fork',
      post: 'post'
    },
    state: {
      pending: 'pending',
      published: 'published',
      publishedOn: 'published {when}'
    },
    publish: 'Publish',
    publishHint: 'Publish: the Garage co-holds this piece and everyone can read it',
    publishFailed: 'This piece could not be published.',
    unpublish: 'Unpublish',
    unpublishHint: 'Take the publication back: only the ghost and the Garage read it again',
    unpublishFailed: 'The publication could not be taken back.',
    count: '{shown} of {total}',
    refusedSeat: 'Only the Dream Operator\'s Garage itself reviews ghost content. A Garage admin switches into the Garage\'s own identity (the identity chip), not into their admin mask.',
    refusedOff: 'The free trial is not running on this server, so there is no ghost content to review.',
    refusedSilent: 'The server did not answer. Refresh to try again.',
    refusedStatus: 'The list could not be read ({status}). Refresh to try again.'
  }
}
