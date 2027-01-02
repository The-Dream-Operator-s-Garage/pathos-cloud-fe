# Dashboard utils A: elements, references, content, session

This pack covers 36 of the 52 modules in `dashboard/src/utils`: the ones that name, resolve and describe elements, parse content, and hold the browser session. Read it before writing a helper of your own. The geometry, drag and typing modules are in `dashboard/doc/ui/utils-b.md`.

Every module is plain JavaScript with named exports. "Reactive read" means the function returns a Vue-reactive value and must be called inside a computed or a render.

## Files

| Path | Role |
|---|---|
| `dashboard/src/utils/elementRoute.js` | The element kinds and the reading of an element address |
| `dashboard/src/utils/brandIcons.js` | Colour brand marks for hosts and browsers |
| `dashboard/src/utils/commentSubmit.js` | The one route a comment takes to the API |
| `dashboard/src/utils/overlayWalk.js` | A translation laid over an element's slot rows |
| `dashboard/src/utils/dog.js` | A DOG amount as text |
| `dashboard/src/utils/elementLabels.js` | Batched, cached labels of any element by address |
| `dashboard/src/utils/elementShape.js` | Turn a reference into the per-kind row the viewers draw |
| `dashboard/src/utils/elementSummary.js` | Cached summary of an element, one read per session |
| `dashboard/src/utils/elementTarget.js` | Turn an element into a floating-window target |
| `dashboard/src/utils/bodyTitle.js` | A post's default title from its body's first written line, and the name of its first element |
| `dashboard/src/utils/embedMarkup.js` | Reduce pasted embed markup to its address |
| `dashboard/src/utils/entityDisplay.js` | Cached entity summary and the acting seat's id |
| `dashboard/src/utils/entityDoor.js` | Intercept clicks on entity and moment links |
| `dashboard/src/utils/entityKind.js` | Entity type table: glyph, name, handle |
| `dashboard/src/utils/farewell.js` | When the free-trial farewell banner is offered |
| `dashboard/src/utils/glyphs.js` | SVG paths for glyphs the icon font lacks |
| `dashboard/src/utils/joinDoor.js` | Send a ghost to the auth form for a tool it cannot use |
| `dashboard/src/utils/kinds.js` | The element kinds table and address parsing |
| `dashboard/src/utils/labelBundles.js` | Group an element's labels for a card's label rail |
| `dashboard/src/utils/labelChain.js` | A label's ancestry, and which labels a post shows |
| `dashboard/src/utils/leaveToAuth.js` | End the session with a full page reload |
| `dashboard/src/utils/linkCatch.js` | Find URLs in a note being written |
| `dashboard/src/utils/madeBy.js` | The author-kind lens vocabulary |
| `dashboard/src/utils/markdownBlocks.js` | Split markdown into blocks for the live editor |
| `dashboard/src/utils/mathBlocks.js` | Lift math out of markdown and typeset it |
| `dashboard/src/utils/mediaKind.js` | Which face and icon a media node or window target wears |
| `dashboard/src/utils/miniVotes.js` | Provide/inject switch for votes on mini panels |
| `dashboard/src/utils/navActions.js` | The registry of trail action codes |
| `dashboard/src/utils/nodeContent.js` | Read a node's body, file and excerpt |
| `dashboard/src/utils/obsClient.js` | The observability event buffer |
| `dashboard/src/utils/pathosRefs.js` | The inline reference format |
| `dashboard/src/utils/platonic.js` | The disclosure line of a platonic entity |
| `dashboard/src/utils/roleBadges.js` | Glyph and title of an organization role badge |
| `dashboard/src/utils/savedName.js` | A saved English window or stop name, drawn in the reader's language |
| `dashboard/src/utils/session.js` | The two browser credentials: login and ghost |
| `dashboard/src/utils/signInReturn.js` | The page to open after a sign-in |
| `dashboard/src/utils/showable.js` | Whether a node's preview is the thing itself |
| `dashboard/src/utils/storageWall.js` | Signal that a storage tier refused a write |
| `dashboard/src/utils/threadNav.js` | Navigate to a comment inside its thread |
| `dashboard/src/utils/time.js` | Relative and absolute time text |
| `dashboard/src/utils/treeNav.js` | Reveal an element inside the file tree page |

## Kinds and addresses

**`kinds.js`.** `KINDS` is keyed by the on-disk plural prefix: `files`, `entities`, `nodes`, `posts`, `paths`, `labels`, `skeletons`, `dashboards`, `pioneer`, `moments`, `secrets`, `links`, `actions`, `unknown`. Each entry holds `kind` (the singular slug, used as a CSS class), `icon`, `color`, `ink` and `route` (a function of the row id, or null).

| Export | Contract |
|---|---|
| `kindFor(prefixOrKind)` | The entry for a prefix (`nodes`) or a slug (`node`); the `unknown` entry otherwise |
| `windowInk(prefixOrKind)` | The kind's dark ink colour, for text inside a docked window |
| `prefixFor(prefixOrKind)` | The plural prefix for a slug or prefix. Use it instead of appending an "s" |
| `parseAddress(addr)` | A full address split into ordered segments, each with its kind entry |
| `isHash(s)` | True for a 64-character lowercase hex string |
| `parseRef(value)` | A decoded field value as a navigable reference, or null |
| `hashOf(pathOrHash)` | The part after the last slash; the input when it has none |
| `shortHash(pathOrHash, len = 12)` | The first `len` characters of the hash |

**`pathosRefs.js`.** `PATHOS_REF_RE` matches the inline reference token: `[[pathos:kind/hash]]`, the same with `|label`, a leading `!` for a block embed and a leading `-` for a forced micro chip.

| Export | Contract |
|---|---|
| `extractPathosRefs(markdown)` | The references a body carries, in order |
| `stripPathosRefs(markdown)` | Plain text: a labelled reference becomes its label, an unlabelled one `kind/short hash` |
| `safeCut(markdown, max)` | Cut at `max` characters without splitting a reference token |
| `plainExcerptWithRefs(markdown, max = 400)` | `{ html, refs }`: escaped excerpt HTML with a placeholder per reference, and the references to mount there |


## Resolving elements

| Export | Module | Contract |
|---|---|---|
| `elementSummary({ prefix, id, hash })` | `elementSummary.js` | Promise of the summary (`kind`, `id`, `hash`, `primary`, `secondary`, `route`, and `integrity` when present) or null. One request per element per page load; a failure is not cached |
| `entitySummary({ id, hash })` | `entityDisplay.js` | The same cache, for the `entities` prefix |
| `seatEntityId()` | `entityDisplay.js` | The id of the entity this browser acts as |
| `normAddress(addr)` | `elementShape.js` | `{ prefix, hash }` from the last two segments of an address, or null |
| `fetchPostShape(id)` | `elementShape.js` | A post read trimmed to what a quoted post shows |
| `shapeFromElement(el)` | `elementShape.js` | A pre-resolved target (`{ kind, node }`, `{ kind, label }`, …) as its shape |
| `shapeFromAddress(addr)` | `elementShape.js` | An address as its shape, one read per kind; accepts the `posts/` and `files/` aliases |
| `resolveElementShape({ address, element })` | `elementShape.js` | The single entry point. A pre-resolved element wins over an address. An address that resolves to nothing is checked once for being locked |
| `elementTarget({ kind, id, path })` | `elementTarget.js` | The target object the flyout store opens for that element |

**`elementLabels.js`.** Labels are requested by address and batched: reads asked within a short window ride one `refService.labels` call.

| Export | Contract |
|---|---|
| `labelAddress(addr)` | `kind/hash` from any spelling of an address; the cache key |
| `requestLabels(addr)` | Queue a read (no-op when cached) |
| `labelsOf(addr)` | Reactive read of the element's public labels |
| `seedLabels(addr, rows)` | Fill the cache from rows a parent already has |
| `refreshLabels(addr)` | Drop the cache entry and read again |
| `suggestionsOf(addr)` | Reactive read of pending label suggestions (owner only) |
| `decideSuggestion(addr, sid, accept)` | Accept or discard one suggestion; an accept re-reads the labels |
| `entitiesOf(addr)` | Reactive read of the entities the element is by or about |
| `innerOf(addr)` | Reactive read of the owner's private labels |
| `promoteInner(addr, labelId)`, `detachInner(addr, labelId)` | Publish or remove one private label |
| `labelsHidden(addr)`, `setLabelsHidden(addr, on)` | Per-element switch for the label strip |

**`labelBundles.js`.** `labelPaths(labels)` drops any label that is an ancestor of another in the list and returns rows `{ id, address, names, path, rootId, system, owner, addedBy }`, with `PATHCHAIN` roots sorted last. `labelBundles(labels)` groups those rows by who added them, else by root and owner, into `{ key, root, platform, by, owner, items }`. `bundleOrigin(b, nameOf)` is the caption of a group.

**`labelChain.js`.** `recoverAncestry(labelOrId)` resolves the chain from root to label through `labelService.getChain`, walking parents one by one when that call fails. `isRootLabel(label)` tests for a root. `displayLabels(labels)` filters out identity leaves so a post surface shows only classification.

## Entities

**`entityKind.js`.** `ENTITY_TYPES` maps type ids 1 to 5 to `USER`, `BOT`, `ORGANIZATION`, `ALTER_EGO`, `COMMUNITY`; `ENTITY_TYPE_GLYPH` maps them to icon names. The functions accept any entity shape (a full row, a feed author card, a summary card, a bare id):

| Export | Returns |
|---|---|
| `isPioneerEntity(e)` | True for the origin entity; never for an alter-ego, whose row may come without its parent |
| `entityTypeWord(e)`, `entityGlyph(e)` | The type's word in the reader's language, and its icon; the pioneer's star wins |
| `entityDisplayName(e)` | The best display name the shape holds |
| `entityUsername(e)` | The handle without its sigil, or null |
| `entityHandle(e)` | `@handle` when there is one, else the display name |
| `isNonHuman(e, labels)` | True for a bot row or a row wearing the `AGENT` label |

**`entityDoor.js`.** `installEntityLinkDoor(open)` adds one delegated click listener: a plain left click on a link to an entity route calls `open(id, anchor)` instead of navigating. It returns the remover. `installMomentLinkDoor(open)` does the same for moment routes. `entityIdFromHref(href)` and `momentKeyFromHref(href)` are the parsers.

**`platonic.js`.** A platonic entity is one nobody logs into. `platonicLine(platonic)` is the one disclosure sentence, `platonicAccount(platonic)` the account phrase, `PLATONIC_ICON` the mark.

**`roleBadges.js`.** `roleBadgeGlyph(badge)` and `roleBadgeTitle(org, badge)` for the role badge an organization gives a seat.

**`brandIcons.js`.** `BRANDS` is the table of brand marks. `brandOfHost(host)` returns the mark for a hostname or null. `browserBrand(ua)` returns the mark for a user-agent string or null.

## Node content and media

**`nodeContent.js`.** A file-backed node holds an `uploads/…` address in `content` and a `file` descriptor from the API. Read through these helpers, never `node.content` directly.

| Export | Returns |
|---|---|
| `isFileNode(node)` | True when the node has a `file` descriptor |
| `bodyOf(node)` | The readable body: file text for a file node, `content` otherwise |
| `heldOf(node)` | The `held` descriptor when the bytes live on the author's own storage, else null |
| `fileUrl(node)`, `fileKind(node)` | The descriptor's `url` and `kind`, or null |
| `excerptOf(node, max = 140)` | A one-line excerpt that never shows a raw upload address |
| `plainExcerpt(markdown, max = 400)` | A markdown body as one plain run |
| `formatBytes(n)` | A byte count as text |

**`mediaKind.js`.** `faceOf(node)` returns the renderer name: `embed`, `text`, `image`, `video`, `audio`, or `card` (the download card). `KIND_ICON` maps file kinds to icons. `iconFor(node)` and `titleOf(node)` describe a node; `iconForTarget(target)` and `titleOfTarget(target)` describe a floating-window target.

**`showable.js`.** `isShowableNode(node)` is true when the node has an embed descriptor or is a media file (`MEDIA_FILE_KINDS`: image, video, audio).

**`bodyTitle.js`.** `titleFromBody(body)` returns the first line with words of its own, without markdown, cut at 120 characters; blank lines, rules, embeds and bare links are passed over. `firstRefLabel(body)` returns the label of the first pathos reference.

**`embedMarkup.js`.** `srcFromEmbedMarkup(text)` returns the one URL a pasted embed snippet carries, or null.

**`linkCatch.js`.** `findLinks(text)` lists the URLs in a text. `findBareLinks(text)` lists only those not already inside markdown syntax, HTML attributes or code. `indexOfLink(text, url)` is the position of a whole URL, or -1. `isLinkFinished(text, url)` is true once whitespace follows the URL.

**`markdownBlocks.js`.** `splitBlocks(src)` returns `[{ text, tail, type }]`; `joinBlocks(blocks)` restores the source exactly. `isHiddenBlock(b)` marks a block that renders nothing. `defsOf(blocks)` collects link definitions to append to each block's render. `locateOffset(blocks, off)` and `offsetOf(blocks, i)` convert between a source offset and a block position.

**`mathBlocks.js`.** `extractMath(markdown)` lifts display math (double dollar signs or a fenced block tagged `math`) and inline math (single dollar signs, pandoc's rule) out of the text and leaves placeholders. `renderMath(html, math, katex)` puts the typeset formulas back into the sanitized HTML. Math inside code stays literal.

**`glyphs.js`.** `GLOBE_CLOCK` and `ROACH` are SVG path data for inline icons.

**`overlayWalk.js`.** `overlayWalk(walk, fields)` answers a new walk with the translated text in the slots named by `fields`; the walk given is never changed.

**`dog.js`.** `fmtDog(x)` writes a DOG amount grouped, with at most four decimals (`DOG_DECIMALS`) and no trailing zeros: `99.9`, `1,234.5`. Every DOG amount on screen goes through it, because a subtraction in the browser can answer `0.09999999999999964`.

**`time.js`.** `timeAgo(createdAt, moment)` returns `just now`, seconds, minutes, hours or days ago, and a short absolute date after 30 days; an empty string for no input. `absoluteTime(createdAt, moment)` is the full form for tooltips. A moment object is preferred over the timestamp when given. `momentText(datetime)` draws the API's moment text: unchanged in English, the same hour in another language's form otherwise; a bare ISO instant is treated the same way, in UTC. All speak the chosen language (`relativeTime` and `formatDate` in `dashboard/src/i18n/index.js`).

## Session and the free trial

**`session.js`.** A browser holds at most one login and one ghost.

| Storage key constant | Holds |
|---|---|
| `TOKEN_KEY`, `USER_KEY` | A real login's token and entity |
| `GHOST_TOKEN_KEY`, `GHOST_USER_KEY` | A free-trial ghost's token and user |
| `GHOST_TEMPLATE_KEY` | The feed template the ghost drew |
| `GHOST_NAV_KEY` | The ghost's navigation, kept in the browser |
| `GHOST_MADE_KEY` | Set once the ghost has made something |

| Export | Contract |
|---|---|
| `realToken()` | The login token or null |
| `ghostToken()` | The ghost token while unexpired, else null |
| `sessionToken()` | The login token, else the ghost token |
| `isGhostSession()` | True with no login and a live ghost token |
| `ghostUser()` | The stored ghost user or null |
| `storeGhost(mint)` | Store the mint answer under the two ghost keys |
| `clearGhost()` | Remove every ghost key |
| `ghostIsGoogle()`, `noteGhostGoogle(status)`, `lapsedGoogleGhost()` | State of a ghost kept with Google |
| `ghostMay(word)` | Whether the ghost holds a grant word; true for a real login |
| `ghostMade()`, `markGhostMade()` | Whether the ghost made anything; `markGhostMade` returns true the first time only |
| `carriedGhost()` | The ghost a sign-in would bring along, read before the sign-in |
| `noteClaim(notice)`, `takeClaimNotice()` | Leave and collect the one-time message about a claimed visit |

**`leaveToAuth.js`.** `leaveToAuth(query, { comeBack })` reloads the page onto the auth route so no in-memory store outlives the session. `comeBack: true` (a session that ran out) remembers the page for the next sign-in; without it (a logout) nothing is remembered. `watchSessionEnd()` does the same in this tab when another tab removes the token.

**`joinDoor.js`.** `joinDoor(word)` returns true, and opens the auth form with the join notice, when a ghost lacks the grant `word`. A caller returns early on true.

**`farewell.js`.** `farewell` is the reactive banner state. `farewellApplies()` is true for a ghost that made something. `offerFarewell(signal)` opens the banner, `closeFarewell()` closes it, `installFarewellSignals()` wires the browser signals (idle for `IDLE_MS`, ten minutes, among them). `sessionState()` returns the browser-kept session a package carries: open windows, side-viewer history, trail and template.

**`storageWall.js`.** `storageWall` is reactive `{ at, error }`; `raiseStorageWall(error)` sets it and opens the identity window when it is closed.

**`madeBy.js`.** `MADE_BY_KINDS` lists the five author kinds: `original`, `alter_ego`, `agent`, `ghost`, `other`. `MADE_BY` holds their words, read in the chosen language. `keptKinds(def)` turns a stored default into the kept set, `bodyFor(kept)` into the smallest request body, `markFor(kept)` into the short English mark the feed's menu compares, `markText(kept)` into the same mark in the chosen language.

**`obsClient.js`.** One buffer per page that posts batches to `POST /api/obs/batch`. `installObsClient()` starts it. It records visits, heartbeats of visible time, clicks (the nearest `data-obs` id, the element address, and a cell on a `GRID_COLS` by `GRID_ROWS` grid) and card views. It never reads typed text, URLs or page text. It records a ghost; an invited session stays silent unless the browser holds `TRIAL_SEEN_KEY` (written at a ghost's first batch) or the `pathos_obs` key set to `on`. `obs.door(name)` records a trial step, `obs.flush()` sends the buffer, `obs.pending()` and `obs.watching()` expose it for tests. `cellOf(x, y)`, `addressOf(el)` and `componentOf(el)` are the click's three readings.

## Navigation vocabulary and threads

**`navActions.js`.** `ACTIONS` maps each action code to `icon` and `group`; `ACTION_GROUPS` names the seven groups (`nav`, `window`, `author`, `judge`, `curate`, `build`, `social`). `NAV_CODES` is the set of codes that become a trail stop instead of a sub-item; it mirrors the set of the same name in `api/services/navService.js`. `actionMeta(code)` never throws: an unknown code gets a neutral entry. `actionLabel(code)` is the act's line in the chosen language, `actionName(code)` the same line in English, which is what the server records. `actionIcon`, `actionGroup` and `isNavCode` are shorthands. `DOCK_WINDOWS` maps a dock key (`maker`, `uploader`, `schemaBuilder`, `labelMaker`, `capture`, `bugs`) to its open and close codes; `uploader` stays so the older stops of a trail keep their name. `uploadCodeFor(files)` picks the upload verb for a batch of files.

**`commentSubmit.js`.** `submitComment(parent, { content, authorEntityId, labelIds, typing })` posts a comment. The parent is `{ kind, id, hash, address }`: a `node` goes to the node comment route, `post`, `comment` and `skeleton` to the skeleton comment route, any other kind to `POST /api/refs/comment` by address. On success it signals the maker store and records the act on the trail. `parentAddress(p)` is the parent's address.

**`threadNav.js`.** `gotoCommentThread(router, commentId)` opens the root of a comment's thread; the side viewer lists the comments beside it.

**`signInReturn.js`.** The page someone was on their way to when they were sent to sign in, in `sessionStorage` under `pathos_signin_return` (it survives the Google round trip, and each tab has its own). `rememberReturn(path)` keeps only a path of this app, never `/auth`. `signInReturn()` answers it, or `/feed`. `forgetReturn()` drops it. `beginLogout()` drops it and refuses any later one until the page reloads, because the revoked session can still answer 401 to a request in flight. `rememberGoogleReturn(path)` and `takeGoogleReturn()` are the same wait for a guest who links Google from `/connect`; `MainLayout` takes it.

**`elementRoute.js`.** `ELEMENT_KINDS`, `ELEMENT_KEY` (a row id, or a hash of 32 or more hex characters) and `parseElementRoute(path)`, which returns `{ kind, key, id, hash }` or null. The router builds its records from the same two constants.

**`treeNav.js`.** `createTreeNav()` returns the file tree page's controller: `openIds`, `revealKey`, `revealTick`, `buildIndex`, `registerEl`, `registerFolder` and `reveal`. `reveal` locates an element through `fileService.locate`, opens its folder, pages leaves until it is loaded, and resolves `{ found, key }`. `folderKeyFor(owner, kind)` is the folder registry key.

**`miniVotes.js`.** `provideMiniVotes(on)` in a host and `useMiniVotes()` in a mini panel decide whether the panel's foot shows votes. The default is off.

## Traps

- `prefixFor` exists because naive pluralizing breaks: `entity` is `entities`.
- `elementSummary` caches promises for the page's lifetime. After changing an element's name, a chip still shows the old summary until reload.
- `labelsOf`, `suggestionsOf`, `innerOf` and `entitiesOf` only return data after `requestLabels` ran for that address.
- `ghostToken()` treats an expired token as absent, so code must not read the storage key directly.
- `safeCut` is the only correct way to shorten a body that may hold references; a plain slice can leave half a token as visible text.
