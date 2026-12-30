export default {
  // ConnectPage: an application asks for an account
  connect: {
    head: 'connect',
    gets: 'It gets',
    name: 'Your name',
    work: 'What you make there',
    approve: 'Connect',
    linkGoogle: 'Link Google',
    otherAccount: 'Use another account',
    over: {
      gone: 'This request is not available.',
      framed: 'Open this page in a tab of its own.',
      away: 'pathos.cloud did not answer. Reload to try again.'
    },
    obstacle: {
      google: 'Link Google first. A copy of what you make goes to your Drive.',
      seat: 'This account is already on its team.'
    },
    changed: 'Another account is signed in now.',
    failed: 'That did not work. Try again.',
    googleAway: 'Google is not available now.'
  },
  // ErrorNotFound
  notFound: {
    art: 'Talavero, the porcelain octopus, guarding a path that does not exist',
    text: 'Path not found in the pathchain. Talavero has looked everywhere — whatever stood here was never minted, or its address is mistyped.',
    back: 'Back to feed'
  },
  // FeedPage
  feed: {
    expand: 'Expand the feed',
    collapse: 'Collapse the feed',
    resize: 'Drag to resize the feed — the bar is the handle'
  },
  // FileTreePage
  files: {
    title: 'File tree',
    browseAll: 'browse all',
    mine: 'my subtree',
    reload: 'reload',
    entity: 'entity #{id}',
    you: 'you',
    all: 'all files',
    allHint: 'shared registries + per-owner subtrees',
    owner: 'owner subtree',
    loading: 'loading tree…',
    empty: 'No files directory yet.',
    loadFailed: 'load failed',
    treeFailed: 'failed to load tree'
  },
  // LabelExplorerPage
  labels: {
    title: 'Labels',
    search: 'Search labels...',
    results: 'Search results — click to dig to it',
    system: 'System labels — dig into a square to carve out its descendance',
    unread: 'Could not load labels: {reason}',
    unknownError: 'unknown error',
    empty: 'No system labels yet. Run the seeder:'
  },
  // LegalPage: the words round a document in English; round a Spanish one the
  // page speaks Spanish by itself
  legal: {
    nav: 'Legal documents',
    privacy: 'privacy',
    terms: 'terms',
    assistance: 'assistance',
    unavailable: 'This page is unavailable right now. Write to {address}',
    receipt: 'read live from a signed note by {author}',
    version: 'version {hash}',
    appSection: 'this section is part of the app itself, not of the signed note above'
  },
  // NodeEditPage
  nodeEdit: {
    back: 'Back to viewer',
    editing: 'Editing',
    notFound: 'Node not found.',
    notYours: 'You can only edit nodes you own.',
    view: 'View node',
    saved: 'Saved.',
    saveFailed: 'Save failed',
    error: 'Error'
  },
  // NodeExplorerPage
  nodes: {
    title: 'Nodes',
    search: 'Search content...'
  },
  // SkeletonExplorerPage
  skeletons: {
    title: 'Skeletons',
    filter: 'Filter skeletons...',
    roots: 'Templates & directories — dig into a square to carve out its instances',
    empty: 'No skeletons yet. Run the seeders:'
  },
  // OrgDetailPage
  org: {
    members: '{count} member | {count} members',
    subOf: 'sub-org of {name}',
    acting: 'acting',
    wear: 'Put on the mask',
    wearFailed: 'switch failed',
    nowActing: 'Now acting as {name}',
    locked: 'The inner life of {name} belongs to its members.',
    lockedHint: 'Membership travels by invitation — a member can send you one through chat, or share a join secret.',
    missing: 'No such organization.',
    tree: 'decision-making tree',
    subs: 'sub-organizations',
    subsEmpty: 'No sub-organizations yet.',
    subNew: 'New sub-organization',
    subName: 'Sub-organization name',
    subLead: 'Led by (mask)',
    subFailed: 'creation failed',
    rules: 'rules',
    rulesEmpty: 'No rules chained yet — publish as the org, then chain the post here.',
    resources: 'resource tree',
    resourcesEmpty: 'Nothing shared yet.',
    share: 'share something',
    shareHint: 'Pick an element you own — it is granted to the organization and every member mask, and lands on the resource tree.',
    shared: 'Shared — granted to {count} mask. | Shared — granted to {count} masks.',
    shareFailed: 'share failed',
    invite: 'invite an entity',
    inviteFind: 'Find an entity…',
    inviteRole: 'Role title (data, e.g. “VP of Witchcraft and Propaganda”)',
    inviteReports: 'Reports to (mask)',
    inviteAdmin: 'Admin seat',
    inviteMessage: 'Message (rides the invite chat)',
    inviteSend: 'Send invitation',
    inviteSent: 'Invitation sent — it rides their chat.',
    inviteSentTo: 'Invitation sent to {name} — it rides their chat.',
    inviteFailed: 'invite failed'
  },
  // OrganizationsPage
  orgs: {
    title: 'Organizations',
    // to found (create) one
    found: 'Found an organization',
    foundConfirm: 'Found it',
    foundFailed: 'creation failed',
    new: 'new organization',
    name: 'Name',
    roleTitle: 'Your role title',
    about: 'About (optional)',
    invitations: 'invitations',
    inviteRole: 'as “{title}”',
    inviteFrom: 'from {name}',
    accept: 'Accept',
    accepted: 'Welcome in — your mask is ready.',
    acceptFailed: 'accept failed',
    decline: 'Decline',
    mine: 'my organizations',
    mineEmpty: 'You belong to no organization yet — found one above, or redeem a join secret below.',
    admin: 'admin',
    join: 'join with a secret',
    joinHint: 'Someone shared an organization join secret with you? Redeem it here — your mask is minted on the spot.',
    joinSecret: 'Join secret (hash)',
    joinSubmit: 'Join',
    joined: 'Joined — your mask is ready.',
    joinFailed: 'join failed'
  }
}
