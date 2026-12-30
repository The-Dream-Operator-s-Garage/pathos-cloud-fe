export default {
  numbered: 'entity #{id}',
  alterEgos: {
    title: 'Alter-egos',
    actingAs: 'acting as',
    returnToRoot: 'Return to root identity',
    subOf: 'sub-entities of {name}',
    empty: 'no alter-egos yet',
    new: 'New alter-ego…',
    newOf: 'New alter-ego of {name}',
    thisEntity: 'this entity',
    name: 'Name',
    bio: 'Bio (optional)',
    inherit: 'inherit from your root identity',
    inheritPhoto: 'profile photo (the root\'s face)',
    inheritBio: 'bio (only if none written above)',
    disclosure: 'origin disclosure',
    disclosePublic: 'public — anyone can trace this identity to you',
    disclosePrivate: 'private — others see the thread fade before it reaches you',
    disclosureHint: 'The choice lives as the profile\'s ORIGIN record — an ordinary content-privacy setting you can flip later from the origin constellation.',
    mint: 'Mint identity',
    createdPublic: 'Alter-ego "{name}" created — origin public',
    createdPrivate: 'Alter-ego "{name}" created — origin private',
    createFailed: 'Creation failed',
    switchFailed: 'Switch failed',
    logInAs: 'Log in as {name}'
  },
  mask: {
    nowActing: 'Now acting as {name}',
    acting: 'acting',
    switchFailed: 'switch failed',
    putOn: 'Put on the mask'
  },
  card: {
    noBio: '(no bio)',
    joined: 'joined',
    organization: 'organization',
    members: '{count} members | {count} members',
    origin: 'origin',
    originPioneer: 'the pioneer — the first entity of this install',
    joinedWhen: 'joined {when}'
  },
  pioneerName: 'Pioneer',
  pioneerMark: 'pioneer',
  anchors: {
    title: 'Anchors',
    mintedAt: 'minted at',
    noMoment: 'no moment anchored',
    profileSkeleton: 'profile skeleton',
    wallet: 'wallet',
    receipt: 'receipt',
    invite: {
      title: 'invite secret',
      hint: 'Share this secret with someone you want to invite. Each secret is one-time use — and the wait before your next invitation doubles every time you extend one.',
      number: 'Invitation #{number}',
      unlocked: 'unlocked',
      unlocksIn: 'unlocks in {wait}',
      inherited: '({count} inherited from your inviter) | ({count} inherited from your inviter)',
      generate: 'Generate secret',
      fresh: 'Secret · unused',
      freshHint: 'freshly minted — click to view',
      notYet: 'Not yet — invitation #{number} unlocks in {wait}',
      failed: 'Generation failed'
    },
    recovery: {
      title: 'password recovery',
      hint: 'You invited this person. If they\'re locked out, mint a recovery secret and hand it to them — it resets only their password, one time, and only for them.',
      mint: 'Mint recovery secret',
      failed: 'Mint failed'
    },
    sessions: {
      title: 'sessions',
      empty: 'no listed sessions — tokens minted before session tracking aren\'t listed until their next login',
      unknownDevice: 'unknown device',
      google: 'signed in with Google',
      current: 'this device',
      revoke: 'Revoke this session',
      lastSeen: 'last seen'
    },
    secrets: {
      title: 'your secrets',
      empty: 'no secrets minted yet',
      numbered: 'Secret #{id}',
      reset: 'reset · {status}',
      keyStatus: 'key · {status}',
      status: {
        used: 'used',
        unused: 'unused',
        active: 'active',
        revoked: 'revoked'
      },
      key: 'key',
      recovered: 'recovered',
      recovers: 'recovers',
      usedBy: 'used by'
    }
  },
  wait: {
    seconds: '{count}s',
    minutes: '{count}m',
    hours: '{count}h',
    days: '{count}d',
    years: '{count}y'
  },
  contributions: {
    instances: 'Instantiations',
    plumbing: 'plumbing',
    noInstances: 'No skeleton instances yet.',
    ofSchema: 'of {schema}',
    posts: 'Posts',
    noPosts: 'No posts yet.',
    postNumbered: 'post #{id}',
    content: 'Content',
    noContent: 'No uploaded content yet.'
  },
  loadMore: 'load more',
  members: {
    open: 'open {name}',
    sounds: '{count} public sound | {count} public sounds',
    founder: 'founder',
    member: 'member',
    formerMember: 'former member',
    since: 'since {year}',
    until: 'until {year}',
    title: 'Members',
    memberOf: 'Member of'
  },
  orgPanel: {
    title: 'Organization',
    open: 'Open the organization page',
    locked: 'The inner life of {org} belongs to its members.',
    lockedHint: 'Membership travels by invitation — a member can send you one through chat, or share a join secret.',
    tree: 'decision-making tree',
    noSeats: 'No seats yet.',
    subOrgs: 'sub-organizations',
    noSubOrgs: 'No sub-organizations yet.',
    members: '{count} member | {count} members'
  },
  myOrgs: {
    title: 'My organizations',
    admin: 'admin',
    subOrgOf: 'sub-org of {org}'
  },
  polls: {
    title: 'My polls',
    empty: 'No access polls yet — they appear here when someone asks for your content, or you ask for someone else\'s.',
    youDecide: 'you decide',
    yourRequest: 'your request'
  },
  reference: {
    title: 'Reference'
  },
  references: {
    title: 'Referenced in',
    related: 'Related',
    open: '{role} — open',
    published: 'Published',
    made: 'Made',
    madeWithOthers: 'Made with others',
    appearsIn: 'Appears in',
    subjectOf: 'Is the subject of',
    mentionedIn: 'Mentioned in'
  },
  relation: {
    PUBLISHER: 'publisher',
    AUTHOR: 'author',
    COAUTHOR: 'coauthor',
    FEATURED: 'featured',
    SUBJECT: 'subject',
    MENTIONED: 'mentioned'
  },
  origin: {
    title: 'Origin constellation',
    fog: 'the thread fades here',
    fogHint: 'this identity keeps its origin private',
    thisEntity: 'this entity',
    youAreHere: 'you are here',
    hidden: 'origin hidden from others',
    visible: 'origin visible to everyone',
    empty: 'nothing to unravel',
    unravelsTo: 'unravels to',
    invitedBy: 'invited by',
    hops: '{count} hop away | {count} hops away',
    you: 'you',
    thisIsYou: 'This is you',
    chain: 'Invite chain: {names}',
    disclosed: 'Origin disclosed — the thread is visible to everyone',
    concealed: 'Origin hidden — others see the thread fade',
    changeFailed: 'could not change disclosure'
  },
  related: {
    title: 'Related entities — who this is by or about'
  }
}
