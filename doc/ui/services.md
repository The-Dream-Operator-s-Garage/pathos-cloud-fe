# Dashboard API client layer

This pack covers `dashboard/src/services`: the one axios client and the 37 service modules that wrap the API's routes. Read it before calling the API from a component or a store, or when a request from the dashboard is refused.

## Files

| Path | Role |
|---|---|
| `dashboard/src/services/api.js` | The shared axios instance (default export): base URL, credentials, geo header, the 401 and 507 handling |
| `dashboard/src/services/access.service.js` | Access status, grants, the pre-publish access tree, access requests |
| `dashboard/src/services/auth.service.js` | Sign-in doors, identity switch, recovery, delegations, storage link, capability keys, device sessions |
| `dashboard/src/services/agentKey.service.js` | The person's own Anthropic API key: read, save, delete |
| `dashboard/src/services/bug.service.js` | The bug dock's two calls |
| `dashboard/src/services/chat.service.js` | Conversations, messages, the channel contract, attention consent |
| `dashboard/src/services/claim.service.js` | Claims: read, topology, vote, retract |
| `dashboard/src/services/conversion.service.js` | Conversion offers and orders for an element |
| `dashboard/src/services/dashboard.service.js` | Dashboards: list, create, read, layout, templates |
| `dashboard/src/services/embed.service.js` | Resolve a URL to an embed descriptor |
| `dashboard/src/services/entity.service.js` | Entity reads, alter-egos, references, origin disclosure |
| `dashboard/src/services/event.service.js` | Event stream token, catch-up list, acknowledgement |
| `dashboard/src/services/extension.service.js` | Browser-history visits of a history skeleton |
| `dashboard/src/services/feed.service.js` | Public feed, mixed element feed, author-kind lens |
| `dashboard/src/services/file.service.js` | The on-disk file tree: folders, locate, decode, proto |
| `dashboard/src/services/label.service.js` | Labels: tree reads, create, update, fork, suggest, inner labels, refactors, label jobs |
| `dashboard/src/services/link.service.js` | Link reads |
| `dashboard/src/services/moment.service.js` | Moment reads and `ensure` |
| `dashboard/src/services/nav.service.js` | Navigation session, trail events, StateHolders, window tray, side-viewer history |
| `dashboard/src/services/node.service.js` | Nodes: create, upload, read, drafts, versions, comments, forks, label suggestions, transcripts |
| `dashboard/src/services/nodeInteraction.service.js` | A node's interactions, forks, origin and votes |
| `dashboard/src/services/obs.service.js` | One observability table, by address or id |
| `dashboard/src/services/org.service.js` | Organizations: membership, invites, structure, sub-organizations |
| `dashboard/src/services/package.service.js` | Export and import of bags and whole-root packages |
| `dashboard/src/services/path.service.js` | Path reads, windowed |
| `dashboard/src/services/pin.service.js` | Pins |
| `dashboard/src/services/poll.service.js` | Poll votes |
| `dashboard/src/services/post.service.js` | Posts through the `/posts` alias of the skeleton routes |
| `dashboard/src/services/ref.service.js` | Reference summary, search, labels, comments, forks, references of any element |
| `dashboard/src/services/secret.service.js` | Secret reads |
| `dashboard/src/services/siteIcon.service.js` | Site icons for a list of hosts |
| `dashboard/src/services/skeleton.service.js` | Skeletons: read, walk, templates, slots, list members, threads, votes |
| `dashboard/src/services/storage.service.js` | Storage usage, signed records, rate card, plans |
| `dashboard/src/services/transformation.service.js` | Apply or decline a proposed transformation |
| `dashboard/src/services/translation.service.js` | Translations: summary, order, one order, its text |
| `dashboard/src/services/trash.service.js` | Trash bins and items |
| `dashboard/src/services/trial.service.js` | Free-trial ghost: mint, feed, budget, lens ask, review, Google keep |
| `dashboard/src/services/upload.service.js` | Verify an uploaded file against its recorded hash |
| `dashboard/src/services/verify.service.js` | Integrity report of an element and its portable bundle |
| `dashboard/src/services/wallet.service.js` | Wallet balance, transfer, test loan |

## The client: `api.js`

Every service imports the default export of `dashboard/src/services/api.js` and calls it with a path relative to the base URL. The base URL is `process.env.API_URL`, else `http://localhost:3000/api`. The timeout is 10 seconds unless a call sets its own.

Request interceptor:

- Adds `Authorization: Bearer <token>` unless the request already carries one. The token is `realToken()` (a login), else `ghostToken()` (a free-trial ghost); both come from `dashboard/src/utils/session.js`. A request sent with the ghost token is marked `_ghost` on its config.
- Adds the `X-Pathos-Geo` header when `localStorage` holds `pathos_geo`.

Response interceptor:

- A successful `POST` by a ghost to `/posts`, `/posts/:id/comment`, `/posts/:id/fork`, `/nodes` or `/nodes/upload` calls `markGhostMade()`; the first one records the `first-post` door through `obs.door`.
- A 401 from any route except the credential doors (`CREDENTIAL_DOORS`: login, register, recovery reset, Google sign-in) ends the session. For a real login it removes `pathos_token` and `pathos_user` and calls `leaveToAuth` with `comeBack`, so the next sign-in returns to the page. For a ghost request it first asks `trialService.ghostAlive()`: a live ghost stays; an ended one is cleared and the page reloads once per minute at most (`RENEW_KEY`), otherwise it leaves to the auth page with `trial=full`. A ghost kept with Google leaves with `trial=google`.
- A 507 with error code 50710 is a spent budget. With a `storage` object in the error it calls `raiseStorageWall` (an invited root past its tier). Without one it opens the auth form in the side viewer through `openAuthInSideViewer` with `reason: 'quota'` and offers the farewell through `offerFarewell`.
- The rejection is always passed on to the caller.

## Conventions

- A service is one exported object (`chatService`, `nodeService`, …). Each function awaits one request and returns the response body (`data`), which the API shapes as `{ success, … }`. Errors are not caught unless the row below says so; the caller reads `err.response.data.error`.
- Paths in the tables are the mounted routes, with the `/api` prefix the base URL supplies.
- Fire-and-forget writers (`recordEvent`, `saveState`, `saveWindows`, `saveSideViewer`) return nothing and swallow errors.

## Functions and the routes they call

### `access.service.js` — `accessService`

| Function | Request |
|---|---|
| `status`(ref) | GET /api/access/status |
| `grant`(ref, entityId) | POST /api/access/grant |
| `revoke`(ref, entityId) | POST /api/access/revoke |
| `publish`(refs) | POST /api/access/publish |
| `unpublish`(refs, { dryRun }) | POST /api/access/unpublish |
| `mine`({ page, limit }) | GET /api/access/public |
| `tree`({ content = null, ref = null } = {}) | POST /api/access/tree |
| `request`(ref, message) | POST /api/access/request |

### `auth.service.js` — `authService`

| Function | Request |
|---|---|
| `claimCarried` (internal)(carried, via) | POST /api/trial/claim |
| `carryWindows` (internal)(kept) | PUT /api/nav/windows · PUT /api/nav/side-viewer |
| `login`(username, password) | POST /api/identity/login |
| `register`(secret, username, password) | POST /api/identity/register |
| `checkSecret`(secret) | POST /api/identity/check-secret |
| `verify`() | GET /api/identity/verify |
| `generateSecret`() | POST /api/identity/secret/generate |
| `inviteStatus`() | GET /api/identity/invite-status |
| `getStatus`() | GET /api/identity/status |
| `getAuthorables`() | GET /api/identity/authorables |
| `switchIdentity`(entityId) | POST /api/identity/switch |
| `switchToken`(entityId) | POST /api/identity/switch |
| `mintRecoverySecret`(entityId) | POST /api/identity/recovery/mint |
| `resetPassword`(secret, username, newPassword) | POST /api/identity/recovery/reset |
| `delegations`() | GET /api/identity/delegations |
| `delegate`(granteeId, kinds = null) | POST /api/identity/delegations |
| `revokeDelegation`(id) | DELETE /api/identity/delegations/:id |
| `storage`() | GET /api/identity/storage |
| `googleLinkStart`() | GET /api/identity/storage/google/start |
| `googleRedeemLink`(ticket) | POST /api/identity/storage/google/redeem |
| `googleUnlink`() | DELETE /api/identity/storage/google |
| `storageMode`(mode) | PUT /api/identity/storage/mode |
| `storageSync`() | POST /api/identity/storage/sync |
| `keys`() | GET /api/identity/keys |
| `mintCapability`(body, token = null) | POST /api/identity/secret/capability |
| `revokeKey`(id) | POST /api/secrets/:id/revoke |
| `setKeyScopes`(id, body) | POST /api/identity/keys/:id/scopes |
| `googleLoginUrl`() | GET /api/auth/google/start (returned as a URL, not called) |
| `googleLogin`(ticket) | POST /api/auth/google |
| `sessions`() | GET /api/identity/sessions |
| `revokeSession`(id) | POST /api/identity/sessions/:id/revoke |
| `logout`() | POST /api/identity/logout |
| `getUser`() | no request (see notes) |
| `isAuthenticated`() | no request (see notes) |

### `bug.service.js` — `bugService`

| Function | Request |
|---|---|
| `meta`() | GET /api/bugs |
| `file`(payload) | POST /api/bugs |

### `chat.service.js` — `chatService`

| Function | Request |
|---|---|
| `list`() | GET /api/chats |
| `open`(memberIds) | POST /api/chats |
| `feed`(chatId, limit = 100) | GET /api/chats/:id/feed |
| `contract`(chatId) | GET /api/chats/:id/contract |
| `send`(chatId, content, shareRefs = [], typing = null) | POST /api/chats/:id/messages |
| `attention`(chatId) | GET /api/chats/:id/attention |
| `setAttention`(chatId, enabled) | POST /api/chats/:id/attention |
| `accept`(chatId) | POST /api/chats/:id/accept |
| `decline`(chatId) | POST /api/chats/:id/decline |

### `claim.service.js` — `claimService`

| Function | Request |
|---|---|
| `get`(claimId) | GET /api/claims/:id |
| `list`(params = {}) | GET /api/claims |
| `topology`(claimId, params = {}) | GET /api/claims/:id/topology |
| `vote`(claimId, { stance, ref = null, note = '' }) | POST /api/claims/:id/vote |
| `retract`(claimId) | POST /api/claims/:id/retract |
| `create`({ statement, evidence = [], confidence = null, publish = false }) | POST /api/claims |

### `conversion.service.js` — `conversionService`

| Function | Request |
|---|---|
| `offers`(ref) | GET /api/conversions |
| `request`(ref, conversion) | POST /api/conversions |
| `status`(id) | GET /api/conversions/:id |
| `accept`(id, answers = {}) | POST /api/conversions/:id/accept |
| `cancel`(id) | POST /api/conversions/:id/cancel |

### `dashboard.service.js` — `dashboardService`

| Function | Request |
|---|---|
| `listMine`({ ensure = false } = {}) | GET /api/dashboards |
| `create`({ name = null, templateId = null, ref = null, fills = null } = {}) | POST /api/dashboards |
| `get`(id) | GET /api/dashboards/:id |
| `addItem`(id, ref) | POST /api/dashboards/:id/items |
| `removeItem`(id, linkId) | DELETE /api/dashboards/:id/items/:linkId |
| `saveLayout`(id, layout) | PUT /api/dashboards/:id/layout |
| `listTemplates`() | GET /api/dashboards/templates |
| `createTemplate`(payload) | POST /api/dashboards/templates |
| `saveAsTemplate`(id, name) | POST /api/dashboards/:id/template |

### `embed.service.js` — `embedService`

| Function | Request |
|---|---|
| `resolve`(url) | POST /api/embeds/resolve |
| `rules`() | GET /api/embeds/rules |

### `entity.service.js` — `entityService`

| Function | Request |
|---|---|
| `get`(id) | GET /api/entities/:id |
| `alterEgos`(id) | GET /api/entities/:id/alter-egos |
| `createAlterEgo`(id, { name, bio, inherit, discloseOrigin } = {}) | POST /api/entities/:id/alter-egos |
| `references`(id, { role = null, limit = 20, before = null } = {}) | GET /api/entities/:id/references |
| `reference`(id) | GET /api/entities/:id/reference |
| `graph`(id, depth = 1) | GET /api/entities/:id/graph |
| `origin`(id) | GET /api/entities/:id/origin |
| `setOriginDisclosure`(id, disclose) | POST /api/entities/:id/origin-disclosure |
| `listSkeletons`(id, params = {}) | GET /api/entities/:id/skeletons |

### `event.service.js` — `eventService`

| Function | Request |
|---|---|
| `token`() | GET /api/events/token |
| `list`(params = {}) | GET /api/events |
| `ack`(payload = {}) | POST /api/events/ack |

### `extension.service.js` — `extensionService`

| Function | Request |
|---|---|
| `history`(skeletonId, { before = null, limit = 20 } = {}) | GET /api/extensions/history |

### `feed.service.js` — `feedService`

| Function | Request |
|---|---|
| `getPublic`(params = {}) | GET /api/feed |
| `getElements`(params = {}) | GET /api/feed/elements |
| `getMadeBy`() | GET /api/feed/made-by |
| `setMadeBy`(body) | PUT /api/feed/made-by |
| `getLensContext`() | GET /api/feed/lens-context |
| `setLensAgent`(agent) | PUT /api/feed/lens-agent |
| `getMyFeed`(params = {}) | GET /api/feed/me |

### `file.service.js` — `fileService`

| Function | Request |
|---|---|
| `getTree`() | GET /api/files/tree |
| `getTreeOf`(ownerHash) | GET /api/files/tree/:ownerHash |
| `listFolder`(params) | GET /api/files/folder |
| `locate`(address) | GET /api/files/locate |
| `getGlobals`() | GET /api/files/globals |
| `decode`(address) | GET /api/files/decode |
| `getProto`(kind) | GET /api/files/proto/:kind |

### `label.service.js` — `labelService`

| Function | Request |
|---|---|
| `innerStatus`() | GET /api/labels/inner |
| `enableInner`(payload = {}) | POST /api/labels/inner |
| `refactors`(params = {}) | GET /api/labels/refactors |
| `approveRefactor`(id) | POST /api/labels/refactors/:rid/approve |
| `declineRefactor`(id) | POST /api/labels/refactors/:rid/decline |
| `reviewTree`(labelId) | POST /api/labels/:id/review |
| `jobs`(params = {}) | GET /api/label-jobs |
| `create`(payload) | POST /api/labels |
| `update`(id, payload) | PUT /api/labels/:id |
| `fork`(id, payload = {}) | POST /api/labels/:id/fork |
| `suggest`(id, payload) | POST /api/labels/:id/suggest |
| `remove`(id) | DELETE /api/labels/:id |
| `get`(id) | GET /api/labels/:id |
| `getChain`(id) | GET /api/labels/:id/chain |
| `getChildren`(id) | GET /api/labels/:id/children |
| `listRoots`(params = {}) | GET /api/labels/roots |
| `search`(q, limit = 20) | GET /api/labels/search |
| `getTree`(id) | GET /api/labels/:id/tree |
| `getUsages`(id, limit = 12) | GET /api/labels/:id/usages |
| `getEntityLabels`(entityId) | GET /api/labels/entity/:id |
| `listLeaves`() | GET /api/labels/leaves |

### `link.service.js` — `linkService`

| Function | Request |
|---|---|
| `get`(id) | GET /api/links/:id |
| `getByHash`(hash) | GET /api/links/by-hash/:hash |

### `moment.service.js` — `momentService`

| Function | Request |
|---|---|
| `get`(id) | GET /api/moments/:id |
| `getByHash`(hash) | GET /api/moments/by-hash/:hash |
| `items`(id) | GET /api/moments/:id/items |
| `ensure`(when) | POST /api/moments/ensure |

### `nav.service.js` — `navService`

| Function | Request |
|---|---|
| `startSession`() | POST /api/nav/session |
| `restoreSession`() | GET /api/nav/restore |
| `recordEvent`(payload) | POST /api/nav/event |
| `getCheckpoints`() | GET /api/nav/checkpoints |
| `saveState`(payload) | POST /api/nav/state |
| `getStates`() | GET /api/nav/state |
| `getNavigationSkeleton`() | GET /api/nav/skeleton |
| `getWindowStackSkeleton`() | GET /api/nav/window-stack |
| `getWindows`() | GET /api/nav/windows |
| `saveWindows`(windows) | PUT /api/nav/windows |
| `getSideViewer`() | GET /api/nav/side-viewer |
| `saveSideViewer`({ stops, cursor }) | PUT /api/nav/side-viewer |
| `keepTrail`({ history = [], historyIndex = -1, checkpointIndices = [], trail = [] } = {}) | no request (see notes) |

### `node.service.js` — `nodeService`

| Function | Request |
|---|---|
| `create`(payload) | POST /api/nodes |
| `upload`(formData) | POST /api/nodes/upload |
| `get`(id) | GET /api/nodes/:id |
| `list`(params = {}) | GET /api/nodes |
| `listUploads`(params = {}) | GET /api/nodes/uploads |
| `update`(id, payload) | PUT /api/nodes/:id |
| `getByPath`(path) | GET /api/nodes/by-path/:path |
| `getPage`(path) | GET /api/nodes/by-path/:path/page |
| `visitFromPage`(path, url, title = null) | POST /api/nodes/by-path/:path/visit |
| `addLabel`(nodeId, labelId) | POST /api/nodes/:id/labels |
| `labelSuggestions`(nodeId) | GET /api/nodes/:id/label-suggestions |
| `acceptLabelSuggestion`(nodeId, sid) | POST /api/nodes/:id/label-suggestions/:sid/accept |
| `discardLabelSuggestion`(nodeId, sid) | POST /api/nodes/:id/label-suggestions/:sid/discard |
| `lookupLink`(url, entityId = null) | POST /api/nodes/links/lookup |
| `lookupFile`({ sha256, size }, entityId = null) | POST /api/nodes/files/lookup |
| `requestLabelSuggestions`(nodeId) | POST /api/nodes/:id/label-suggestions/request |
| `requestTranscript`(nodeId, app = 'pathos.cloud') | POST /api/nodes/:id/transcript/request |
| `transcript`(nodeId) | GET /api/nodes/:id/transcript |
| `commentOnNode`(id, payload) | POST /api/nodes/:id/comment |
| `forkOfNode`(id, payload = {}) | POST /api/nodes/:id/fork |
| `listChildrenOfNode`(id) | GET /api/nodes/:id/children |
| `getVersions`(id) | GET /api/nodes/:id/versions |
| `getDraft`(id) | GET /api/nodes/:id/draft |
| `saveDraft`(id, payload) | PUT /api/nodes/:id/draft |
| `discardDraft`(id) | DELETE /api/nodes/:id/draft |
| `promote`(id, payload = {}) | POST /api/nodes/:id/promote |

### `nodeInteraction.service.js` — `nodeInteractionService`

| Function | Request |
|---|---|
| `getInteractions`(nodeId) | GET /api/nodes/:id/interactions |
| `getForks`(nodeId) | GET /api/nodes/:id/forks |
| `getOrigin`(nodeId) | GET /api/nodes/:id/origin |
| `vote`(nodeId, direction) | POST /api/nodes/:id/vote |
| `unvote`(nodeId) | DELETE /api/nodes/:id/vote |

### `obs.service.js` — `obsService`

| Function | Request |
|---|---|
| `table`(ref) | GET /api/obs/table/:id |

### `org.service.js` — `orgService`

| Function | Request |
|---|---|
| `mine`() | GET /api/organizations |
| `connectRequest`(request) | POST /api/organizations/pathos/request |
| `connectApprove`(request, as) | POST /api/organizations/pathos/approve |
| `connectDecline`(request) | POST /api/organizations/pathos/decline |
| `create`({ name, bio, ceoTitle, maskDisplayName } = {}) | POST /api/organizations |
| `get`(id) | GET /api/organizations/:id |
| `members`(id) | GET /api/organizations/:id/members |
| `structure`(id) | GET /api/organizations/:id/structure |
| `invite`(id, { entityId, role, roleTitle, reportsToMaskId, message } = {}) | POST /api/organizations/:id/invites |
| `myInvites`() | GET /api/organizations/invites/mine |
| `acceptInvite`(inviteId, { maskDisplayName } = {}) | POST /api/organizations/invites/:id/accept |
| `declineInvite`(inviteId) | POST /api/organizations/invites/:id/decline |
| `join`({ secret, maskDisplayName } = {}) | POST /api/organizations/join |
| `createSubOrganization`(id, { name, leadMaskId, bio } = {}) | POST /api/organizations/:id/sub-organizations |
| `attachMember`(id, { maskId, role, roleTitle, reportsToMemberId } = {}) | POST /api/organizations/:id/members |
| `share`(id, ref) | POST /api/organizations/:id/share |
| `addRule`(id, ref) | POST /api/organizations/:id/rules |
| `memberSkeleton`(id, memberId) | GET /api/organizations/:id/members/:memberId/skeleton |

### `package.service.js` — `packageService`

| Function | Request |
|---|---|
| `exportBag`(session = null, { hash = '' } = {}) | POST /api/packages/export |
| `rootPlan`({ withhold = false } = {}) | GET /api/packages/root/plan |
| `exportRoot`({ session = null, withhold = false, hash = '' } = {}) | POST /api/packages/root/export |
| `save`(blob, filename) | no request (see notes) |
| `importBag`(file, { dryRun = false } = {}) | POST /api/packages/import |
| `imports`() | GET /api/packages/imports |

### `path.service.js` — `pathService`

| Function | Request |
|---|---|
| `byId`(id, direction = 'reverse', win = {}) | GET /api/paths/:id |
| `byHash`(hashOrRef, direction = 'reverse', win = {}) | GET /api/paths/by-hash/:hash |

### `pin.service.js` — `pinService`

| Function | Request |
|---|---|
| `list`() | GET /api/pins |
| `pin`(targetType, targetId) | POST /api/pins |
| `unpin`(targetType, targetId) | DELETE /api/pins |
| `check`(targetType, targetId) | GET /api/pins/check |
| `skeleton`() | GET /api/pins/skeleton |

### `poll.service.js` — `pollService`

| Function | Request |
|---|---|
| `vote`(pollId, answer) | POST /api/polls/:id/vote |
| `reverse`(pollId) | POST /api/polls/:id/reverse |
| `mine`() | GET /api/polls/mine |

### `post.service.js` — `postService`

| Function | Request |
|---|---|
| `create`(payload) | POST /api/posts |
| `list`(params = {}) | GET /api/posts |
| `get`(id) | GET /api/posts/:id |
| `commentOn`(parentPostId, payload) | POST /api/posts/:id/comment |
| `forkOf`(parentPostId, payload = {}) | POST /api/posts/:id/fork |
| `getDraft`(id) | GET /api/posts/:id/draft |
| `saveDraft`(id, payload) | PUT /api/posts/:id/draft |
| `discardDraft`(id) | DELETE /api/posts/:id/draft |
| `promote`(id, payload = {}) | POST /api/posts/:id/promote |
| `getForks`(id) | GET /api/posts/:id/forks |
| `getVersions`(id) | GET /api/posts/:id/versions |
| `getAttachments`(id) | GET /api/posts/:id/attachments |
| `addAttachment`(id, payload) | POST /api/posts/:id/attachments |
| `getVotes`(id) | GET /api/posts/:id/votes |
| `vote`(id, direction) | POST /api/posts/:id/vote |
| `unvote`(id) | DELETE /api/posts/:id/vote |

### `ref.service.js` — `refService`

| Function | Request |
|---|---|
| `summary`(address) | GET /api/refs/summary |
| `summaryById`(kind, id) | GET /api/refs/summary |
| `search`(kind, q = '', limit = 8) | GET /api/refs/search |
| `fulltext`(q, limit = 6) | GET /api/search |
| `surround`(ref, limit = 10) | GET /api/refs/surround |
| `labels`(addresses) | GET /api/refs/labels |
| `promoteInnerLabel`(ref, labelId) | POST /api/refs/inner-labels/promote |
| `detachInnerLabel`(ref, labelId) | POST /api/refs/inner-labels/detach |
| `decideLabelSuggestion`(sid, accept) | POST /api/refs/label-suggestions/:sid/accept · POST /api/refs/label-suggestions/:sid/discard |
| `comments`(ref, { limit = 20, offset = 0 } = {}) | GET /api/refs/comments |
| `forks`(ref, { limit = 20, offset = 0 } = {}) | GET /api/refs/forks |
| `references`(ref, { limit = 20, offset = 0 } = {}) | GET /api/refs/references |
| `commentOn`(ref, payload) | POST /api/refs/comment |

### `secret.service.js` — `secretService`

| Function | Request |
|---|---|
| `get`(id) | GET /api/secrets/:id |
| `getByHash`(hash) | GET /api/secrets/by-hash/:hash |
| `mine`() | GET /api/secrets/mine |

### `siteIcon.service.js` — `siteIconService`

| Function | Request |
|---|---|
| `icons`(hosts) | POST /api/site-icons |

### `skeleton.service.js` — `skeletonService`

| Function | Request |
|---|---|
| `list`(params = {}) | GET /api/skeletons |
| `listInstances`(id, params = {}) | GET /api/skeletons/:id/instances |
| `get`(id) | GET /api/skeletons/:id |
| `items`(id) | GET /api/skeletons/:id/items |
| `walk`(id) | GET /api/skeletons/:id/walk |
| `walkBatch`(payload) | POST /api/skeletons/walk-batch |
| `exportDeep`(id, { depth = 3, format = 'bundle', limit } = {}) | GET /api/skeletons/:id/export |
| `templateHead`(name) | GET /api/skeletons/templates/:name |
| `listTemplates`(q = '') | GET /api/skeletons/templates |
| `createTemplate`(name, slots) | POST /api/skeletons/templates |
| `forkTemplate`(id, payload) | POST /api/skeletons/templates/:id/fork |
| `addSlots`(id, slots) | POST /api/skeletons/:id/slots |
| `instantiate`(templateName, initialValues = {}) | POST /api/skeletons/templates/:name/instantiate |
| `instantiateById`(templateId, initialValues = {}) | POST /api/skeletons/:id/instantiate |
| `history`(id, params = {}) | GET /api/skeletons/:id/history |
| `renameSlot`(headId, slotName, labelId) | PUT /api/skeletons/:id/slots/:slotName |
| `removeSlot`(headId, slotName) | DELETE /api/skeletons/:id/slots/:slotName |
| `setSlotLock`(headId, slotName, { lock, origin = null }) | PUT /api/skeletons/:id/slots/:slotName/lock |
| `setAxis`(id, axis) | PUT /api/skeletons/:id/axis |
| `setOrder`(id, labelIds) | PUT /api/skeletons/:id/order |
| `snapshot`(id) | POST /api/skeletons/:id/snapshot |
| `rename`(id, name) | PUT /api/skeletons/:id/name |
| `setCells`(id, cells) | PUT /api/skeletons/:id/cells |
| `addSlotMember`(id, slotName, ref) | POST /api/skeletons/:id/slot/:slotName/members |
| `orderSlotMembers`(id, slotName, linkIds) | PUT /api/skeletons/:id/slot/:slotName/members/order |
| `removeSlotMember`(id, slotName, linkId) | DELETE /api/skeletons/:id/slot/:slotName/members/:linkId |
| `setSlot`(id, slotName, value) | PUT /api/skeletons/:id/slot/:slotName |
| `lock`(id) | POST /api/skeletons/:id/lock |
| `unlock`(id) | POST /api/skeletons/:id/unlock |
| `resolveRef`(ref) | GET /api/skeletons/resolve |
| `labels`(id) | GET /api/skeletons/:id/labels |
| `byLabel`({ rootName, parentName, leafName }) | GET /api/skeletons/by-label |
| `byContentName`(name) | GET /api/skeletons/by-content-name |
| `createPost`(title, content) | POST /api/skeletons/posts |
| `commentOn`(parentId, payload) | POST /api/skeletons/:id/comment |
| `forkOf`(parentId, payload = {}) | POST /api/skeletons/:id/fork |
| `editContent`(id, content) | PUT /api/skeletons/:id/content |
| `listChildren`(id, { limit = 20, offset = 0 } = {}) | GET /api/skeletons/:id/children |
| `thread`(id) | GET /api/skeletons/:id/thread |
| `listForks`(id, { limit = 20, offset = 0 } = {}) | GET /api/skeletons/:id/forks |
| `listVersions`(id) | GET /api/skeletons/:id/versions |
| `listAttachments`(id) | GET /api/skeletons/:id/attachments |
| `addAttachment`(id, { targetType, targetId, label }) | POST /api/skeletons/:id/attachments |
| `getVotes`(id) | GET /api/skeletons/:id/votes |
| `vote`(id, direction) | POST /api/skeletons/:id/vote |
| `unvote`(id) | DELETE /api/skeletons/:id/vote |

### `storage.service.js` — `storageService`

| Function | Request |
|---|---|
| `usage`() | GET /api/storage/usage |
| `segments`() | GET /api/storage/usage/segments |
| `records`(limit = 30) | GET /api/storage/usage/records |
| `verify`(day) | GET /api/storage/usage/verify |
| `rateCard`() | GET /api/storage/rate-card |
| `buyPlan`({ units = 1, periods = 1 } = {}) | POST /api/storage/plans |

### `transformation.service.js` — `transformationService`

| Function | Request |
|---|---|
| `apply`(id) | POST /api/transformations/:id/apply |
| `decline`(id) | POST /api/transformations/:id/decline |

### `trash.service.js` — `trashService`

The four POSTs wait 30 s instead of the client's usual 10. `state` takes `kind/hash` or `{ kind, id }`.

| Function | Request |
|---|---|
| `list`(params = {}) | GET /api/trash |
| `state`(ref) | GET /api/trash/state |
| `throwAway`(target, { bin = null, via = 'dashboard' } = {}) | POST /api/trash |
| `move`(item, bin) | POST /api/trash/move |
| `restore`(item) | POST /api/trash/restore |
| `erase`(item) | DELETE /api/trash/items/:id |
| `eraseBin`(id) | DELETE /api/trash/bins/:id |
| `createBin`(name, parent = null) | POST /api/trash/bins |
| `updateBin`(id, patch) | PUT /api/trash/bins/:id |

### `trial.service.js` — `trialService`

| Function | Request |
|---|---|
| `mint`() (internal) | POST /api/trial/ghost |
| `ensureGhost`() | no request (see notes) |
| `ghostAlive`() | GET /api/identity/verify |
| `getFeed`(params = {}) | GET /api/trial/feed |
| `getBudget`() | GET /api/trial/budget |
| `askLens`(prompt) | POST /api/trial/lens |
| `getLensAsk`(id) | GET /api/trial/lens/:id |
| `review`(params = {}) | GET /api/trial/review |
| `publish`(ref) | POST /api/trial/publish |
| `unpublish`(ref) | POST /api/trial/unpublish |
| `googleStatus`() | GET /api/trial/google |
| `googleStart`() | GET /api/trial/google/start |
| `googleRedeem`(ticket) | POST /api/trial/google/redeem |
| `googleUnlink`() | DELETE /api/trial/google |
| `googleSync`() | POST /api/trial/google/sync |

### `upload.service.js` — `uploadService`

| Function | Request |
|---|---|
| `verify`(address) | GET /api/uploads/verify/:owner/:ext/:file |

### `verify.service.js` — `verifyService`

| Function | Request |
|---|---|
| `verify`(ref) | GET /api/verify/:kind/:hash |
| `downloadBundle`(ref) | GET /api/verify/export/:kind/:hash |

### `wallet.service.js` — `walletService`

| Function | Request |
|---|---|
| `get`(page = 1, limit = 20) | GET /api/wallet |
| `transfer`({ toEntityId, amount, memo, forRef }) | POST /api/wallet/transfer |
| `testLoan`(amount) | POST /api/wallet/test-loan |

Amounts and balances are plain numbers with at most four decimals. A transfer is at least 0.1; a test loan is a whole number. Draw them with `fmtDog` (`dashboard/src/utils/dog.js`).

## Notes per service

**`auth.service.js`.** `login`, `register`, `resetPassword` and `googleLogin` read `carriedGhost()` before the request. On success they store `pathos_token` and `pathos_user`, claim the carried ghost (`claimCarried`; `register` sends `ghostToken` in its own body instead), record the outcome with `noteClaim` and call `clearGhost`. After a `register` whose claim succeeded, `carryWindows` writes the visit's open windows and side-viewer history to the new account, capped at 3 seconds. `googleLogin` has a second outcome: an answer with `kind: 'ghost'` (a guest kept with Google) is stored with `storeGhost` instead of as a login. `switchIdentity` stores the token it receives and clears any ghost; `switchToken` makes the same request and only returns the token. `mintCapability` accepts a second argument, a token sent as an explicit `Authorization` header for that one request. `logout` revokes the server session (capped at 2 seconds), removes both keys and calls `leaveToAuth`. `getUser` returns the stored login entity, else the ghost user; `isAuthenticated` is `sessionToken()` as a boolean. `googleLoginUrl` builds a URL for a full-page navigation and sends nothing.

**`nav.service.js`.** For a ghost session (`isGhostSession()`), no nav route is called: the session answers come from one `localStorage` record under `GHOST_NAV_KEY`, with `kept: 'browser'` in the answer. `keepTrail` writes the trail part of that record (last `TRAIL_KEEP` stops) and does nothing for a real login. For a ghost, `recordEvent` sends nothing and `saveState` writes the element's state into the same record.

**`trial.service.js`.** `ensureGhost` resolves `{ outcome }` with one of `real` (a login exists), `minted`, `off` (the API answered 404; remembered for the page load), `full` (the mint was refused, `error` attached) or `error` (no answer). It is single-flight. `mint` and `ghostAlive` use bare axios so they bypass the interceptors. `getFeed` echoes the template address stored under `GHOST_TEMPLATE_KEY` as `template` and stores the one the answer names.

**`package.service.js`.** Its functions never throw. They resolve `{ ok: true, … }` or `{ ok: false, error }`, where `error` carries `status`, `code` and the API's fields; `packageErrorText(error)` (a named export) turns one into a sentence. `exportBag` and `exportRoot` request a blob with long timeouts (`LONG` 3 minutes, `LONGER` 15 minutes) and resolve `{ blob, filename, bytes }`. `save(blob, filename)` triggers the browser download. `importBag(file, { dryRun })` posts the raw file as `application/zip`; a file over 96 MB adds the `X-Pathos-Package` header and the longer timeout.

**`path.service.js`.** `byId` and `byHash` take a direction (default `'reverse'`) and an optional window `{ offset, limit }`; without `limit` every step is read. `byHash` accepts a bare hash or a `paths/<hash>` ref. `PATH_PREVIEW` (24) and `PATH_BLOCK` (25) are the first-read and block sizes other components pass as `limit`.

**`obs.service.js`.** `table(ref)` accepts a numeric id or a `skeletons/<hash>` address. An address is resolved once through `refService.summary` and cached in the module. An address that resolves to nothing rejects with an error shaped like a 404 response.

**`skeleton.service.js`.** Slot names are label names and are passed through `encodeURIComponent`. `setSlot(id, slotName, value)` sends a ref string as `{ ref }` and an object with a `text` string as literal text. `commentOn` accepts a string or a payload object. `exportDeep` defaults to `depth` 3 and `format` `bundle`.

**`ref.service.js`.** `summary(address)` and `summaryById(kind, id)` call the same route with different query parameters. `fulltext` calls the search route, not a `/refs` route. `decideLabelSuggestion(sid, accept)` posts to the accept or the discard route. `labels(addresses)` joins the addresses with commas into one query parameter.

**`verify.service.js` and `upload.service.js`.** `verify(ref)` and `downloadBundle(ref)` take `'<kind>/<hash>'` and place it in the path, so the two segments fill `:kind/:hash`. `downloadBundle` saves the JSON as a file download and returns nothing. `uploadService.verify(address)` splits an `uploads/…` address into owner, extension and file; an address with the wrong shape resolves `verified: false` with reason `bad_address` and sends no request.

**`node.service.js`.** `upload(formData)` sends multipart form data; the fields the callers set are `files`, `labelIds` (a JSON array as text), `authorEntityId`, `capture` and `typing`. `getByPath`, `getPage` and `visitFromPage` encode the node path into one path segment.

**`pin.service.js`.** `unpin` sends its body on a `DELETE` request (`{ data: { targetType, targetId } }`).

**`event.service.js`.** These calls mint the stream token and read or acknowledge events. The `EventSource` itself is opened by the events store, not here.

**`agentKey.service.js`.** `save` never throws and answers `{ key }` or `{ error: { status, code } }`: an axios error holds the request's body, which here is the key. `savingOpen()` sends one empty `PUT` per page load; the API answers 404 where it takes no keys and 400 where it does, and stores nothing either way.

## Traps

- Never build a URL with `fetch` for an authenticated route: only the shared client adds the credential and handles 401 and 507.
- A component rendered for a ghost must expect 401 on routes its grant set does not cover; the interceptor verifies the ghost before ending anything, so the caller only sees the rejection.
- The default 10 second timeout applies to uploads through `nodeService.upload`; large exports and imports set their own.
- A `PUT` or `DELETE` on a slot uses two different path words: `slots` for a schema's keys (`renameSlot`, `removeSlot`, `setSlotLock`, `addSlots`) and `slot` for an instance's values and list members (`setSlot`, `addSlotMember`, `orderSlotMembers`, `removeSlotMember`).
