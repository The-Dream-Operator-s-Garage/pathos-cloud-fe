# Skeletons, posts, the feed, comments and claims — components

This pack covers every file in `dashboard/src/components/` under `skeletons/`, `posts/`, `feed/`, `comments/` and `claims/`: roles, contracts, the display rules the code enforces, and the traps. Read it before changing the skeleton grid, the feed stream and its card, the comment composer, or the claim reader. The shared grammar (chip, info, mini, card, window; the card contract; doors; the render budget) is in `dashboard/doc/ui/element-family.md`.

Paths are relative to `dashboard/src/components/` unless they start with `dashboard/`.

## Skeletons

A skeleton is a structured record: an ordered list of slots, each a key (always a label) and a value (a text note, a reference to any element, or nothing). A schema is a skeleton that only defines keys; an instance is a populated skeleton made from a schema. A post is an instance of the POST schema, which is why posts live at `skeletons/<hash>` addresses.

### Files

| Path | Role |
|---|---|
| `skeletons/SkeletonTable.vue` | The grid: one skeleton drawn as keys × cells, with all editing. The core of every skeleton surface. |
| `skeletons/SkeletonMini.vue` | The skeleton mini: head row (chip, name, lock, layout, labels, pin, trash, open), the grid as body, a schema foot. |
| `skeletons/SkeletonCard.vue` | The skeleton card for non-post skeletons: the grid in the pit, lock and layout as cap acts. |
| `skeletons/SkeletonInstanceEditor.vue` | The populate table on the skeleton page: one row per slot (key, accepted kind, content) with text, date and reference editing. |
| `skeletons/SlotRenderer.vue` | One slot of the skeleton page's read view: picks node content, a mini or an info chip by the slot's kind and name. |
| `skeletons/SkeletonSquares.vue` | One square per origin skeleton on the skeleton explorer; digging shows its instances. |
| `skeletons/SkeletonInstanceList.vue` | The list of instances inside a dug square: one identifying row each, paged. |
| `skeletons/SkeletonUsages.vue` | The explorer's right-hand panel: what the selected skeleton is, holds and leads to. |

### `SkeletonTable`

Props: `skeleton` and `slots` (a pre-walked head and its slot rows; skips the read), or `refOrId` (an id or address to walk), `name`, `depth`, `visited`, `readonly`, `layout`, `enriched`, `grid`. Emits `resolved(head)`, `changed`, `update:layout`.

Without pre-walked data it resolves an address to an id through the reference summary and reads `skeletonService.walk`.

**Axis.** `layout` `horizontal` means keys across the top (axis `row`); `vertical` means keys down the first column (axis `col`). With no `layout` prop the grid uses the skeleton's stored `axis`, and flipping it saves through `skeletonService.setAxis` when the viewer may write. With a `layout` prop the grid is controlled and only emits `update:layout`.

**Special faces.** An instance named `GITHUB_PR` renders `dev/GithubPrCard.vue`; a top-level instance named `CHROME_HISTORY` renders `extensions/ChromeHistoryLane.vue`. Passing `grid` forces the plain grid for both.

**What a cell shows**, first match:

| Cell | Drawn as |
|---|---|
| being edited | an input with save and cancel |
| a skeleton reference already in `visited` | an `InfoChip` (cycle guard) |
| a skeleton reference, nesting allowed | the nested skeleton: `SkeletonMini` when `enriched`, else a nested `SkeletonTable` |
| a skeleton reference, nesting not allowed | an `InfoChip` with an unfold button |
| a list slot (bound to a path, or expecting one) | a `paths/PathMini.vue` of the members, with drop-to-add when editable |
| text | the text |
| any other reference | a dense `InfoChip` |
| nothing | an empty marker |

Nesting is allowed while `depth` is below the nest limit, which is 2 or the surrounding render budget, whichever is smaller; an unfolded reference is remembered per table.

**Who may edit what.**

- Keys (add, rename, remove, reorder by drag, change a key's lock): the owner of the schema (or a viewer with `can_write` on it), when the schema and the skeleton are not locked, `readonly` is off, and the skeleton is not platform plumbing. Plumbing is any skeleton named `ELEMENT:…` or whose name or schema name is in the fixed `PLUMBING` set (POST, CHAT, MESSAGE, POLL, PINS, NAVIGATION and the like). A key is always an existing label, picked through `maker/LabelPicker.vue`. Removing a key offers an undo.
- Cells: an instance (not a schema) that is not locked, by its owner or a viewer with `can_write`, same plumbing and `readonly` conditions, and only for slots whose lock is `unlocked`.

**Slot locks.** Each slot is `unlocked` (the owner edits it), `locked` (the platform writes it) or `chained` (the value is derived from the chain and verified). On a schema the owner cycles a key through the three with `skeletonService.setSlotLock`. A chained cell passes its `chain` verdict to the chip, which shows it as the chip's light.

**Writing a cell.** Typing a value that is exactly a reference (`[[pathos:kind/hash]]`, with or without sigil, or a bare `kind/hash`) binds the reference; any other text is saved as a text note. Both go through `skeletonService.setSlot`. Dropping onto a cell reads the drag payload `application/x-pathos-ref` (JSON with `address` or `ref`), falling back to plain text that matches the same patterns. Text edits are recorded by the typing recorder.

### `SkeletonMini`

Props: `skeleton` + `slots` or `refOrId`, `name`, `depth`, `visited`, `layout`, `readonly`, `enriched` (default true). Emits `resolved({ id, name, path, is_schema })`, `changed`, `update:layout`.

- A `GITHUB_PR` instance renders the bare `SkeletonTable` (the native card) with no mini chrome.
- The layout switch is shown only at `depth` 0. The choice is stored under `pathos_skeleton_layout`, shared with the card, the window and the side viewer's skeleton face.
- The name zone: a click opens the side viewer; a double-click renames, for an owner of an unlocked, non-`ELEMENT:` skeleton (`skeletonService.rename`). The single click waits 260 ms so a double-click can cancel it.
- The lock zone is a button for the owner (`skeletonService.lock` / `skeletonService.unlock`) and a static mark for others when locked.
- Trash is offered for instances only, never for schemas and never in `readonly`.
- When the walk reports `slots_withheld`, the body is a "keys withheld — integrity check failed" notice that opens the integrity report.

### `SkeletonCard`

Props: `skeleton`, `slots`, `refOrId`, `name`, plus `CARD_PROPS`. Cap acts: lock, layout, share, pin, trash, skeleton door, open. Reads labels with `skeletonService.labels`.

### The skeleton page parts

- **`SkeletonInstanceEditor`** — props `skeletonId` (required), `slots`; emits `changed`. A date slot (`expectedKind` `moments`) is edited with a date picker and bound to a moment through `momentService.ensure`; a text slot is edited inline; any slot accepts a reference dragged or picked from `maker/SlotRefPicker.vue`. Only `unlocked` slots can be edited or cleared. Elements created from its tools appear in a "just created" tray and are draggable onto a slot as `application/x-pathos-ref`.
- **`SlotRenderer`** — prop `entry` (required; one slot row). A `CONTENT` slot bound to a node renders `nodes/NodeContentViewer.vue`; a `CONTENT` slot bound to a path, and any other resolved reference, renders `shared/ElementMini.vue`.
- **`SkeletonSquares`** — props `skeleton` (required), `depth`, `selectedId`; emits `select`. **`SkeletonInstanceList`** — props `parentId` (required), `depth`, `selectedId`; emits `select`, `total`. Reads `skeletonService.listInstances` 30 at a time.
- **`SkeletonUsages`** — prop `skeleton`. Reads `skeletonService.walk`, `skeletonService.labels` and `skeletonService.resolveRef`.

## Posts and the feed

### Files

| Path | Role |
|---|---|
| `posts/FeedStream.vue` | The feed: the head box, the windowed stream, and the post card itself (`.post-square`). Also the post card in embed mode. |
| `posts/LensAgentPicker.vue` | The small menu in Talavero's room that picks which agent answers, with each one's health. |
| `posts/FeedHeadBox.vue` | The feed's movable head: title bar, the ask line to the feed's seat, the lens chips, the control slots. |
| `feed/FeedElement.vue` | A non-post element in a feed container: wraps `shared/ElementCard.vue` under the feed's contract. |
| `posts/PostCard.vue` | The post as a card for the dispatcher: the feed card when a feed row exists, a family-grammar fallback otherwise. |
| `posts/PostMini.vue` | The post mini: title in the head, a plain excerpt as body, author / age / fork mark in the foot. |
| `posts/PostMicro.vue` | The post chip. Adds `icon`, `typeLabel`, `typeIcon`, `linked` to the micro wrapper props. |
| `posts/PostCommentItem.vue` | One comment row on the post and node pages: votes, reply, fork, nested replies. |
| `posts/FeedPostPanel.vue` | A detail panel for one feed item. Imported only by `dashboard/src/pages/FeedPageLegacy.vue`, a page no route mounts. |
| `posts/AttachedSection.vue` | A post's attachments list (`postService.getAttachments`). Imported by no other file. |
| `posts/VersionsSection.vue` | A post's version history (`postService.getVersions`). Imported by no other file. |
| `posts/VersionPath.vue` | The version chain as a path. Imported by no other file. |

### `FeedStream`

Props: `openIds` (skeleton ids to mark open), `embedItem` (a feed row: draw only that card, no head, no fetching), `threadOn`, `threadHost`. Emits `select(item)`, `pins-changed`, `thread(item, slot)`.

Mounted in feed mode by `dashboard/src/pages/FeedPage.vue`, and in embed mode by `posts/PostCard.vue`, `shared/ElementFlyout.vue` and `viewer/SideElementView.vue`. The embed is the same template, so the card looks the same everywhere.

**Fetching.** The stream is windowed by `useWindowedFeed` (`dashboard/src/composables/useWindowedFeed.js`): blocks of `FEED_BLOCK_SIZE` (10) items, at most `FEED_LIVE_BLOCKS` (4) blocks mounted, spacers standing in for the rest. A block is read by one of three sources:

| Condition | Source |
|---|---|
| a ghost (trial visitor) session | `trialService.getFeed`, or the public feed restricted to a chosen trial ask |
| a kinds lens is set | `feedService.getElements` (`GET /api/feed/elements`) — a mixed stream of element kinds |
| otherwise | `feedService.getPublic` with the lens parameters |

Rows with a `skeleton_id` are posts and render the post card; rows without one render `FeedElement`.

**Lenses** (all change the query and reload the window):

| Control | State | Notes |
|---|---|---|
| kinds | `kindsLens` | posts (default), everything, or one kind; setting it clears the asked lens and the single-post focus |
| trust | `maxHops` | only authors within N invite-chain hops |
| made by | `useMadeByLens` | author-kind filter, saved per account |
| date window | `dateWin` | presets or a custom range, resolved in the browser's time zone |
| time of day | `todWin` | from / to with the browser's zone offset |
| who | `pickedEntities` | authors picked through a search |
| label | `labelFilter` | mirrored in the route's `label` query |
| sort | `sortOrder` | newest (default), oldest, heat; heat needs weighted labels in the lens |
| depth | render budget | 0 to 4 layers of minis, stored under `pathos_feed_depth` |

The asked lens: the ask line sends the text as a chat message to the feed's seat (`chatService.open`, `chatService.send`). The answer arrives as a `feed.lens` event on the events store; a `filtered` answer carries a validated spec that `applySpec` turns into chips and query parameters, a `song` answer is shown as a line, anything else as a failure line. If no answer arrives in 30 seconds the head shows a resting notice.

**The post card.** Structure, top to bottom: cap (`.post-square__cap`: origin clauses, kind marks, title, acts), byline (author, moment, label plates), the viewer's related-entities and suggestion rows, the pit (`.post-square__pit`: the body through `MarkdownBody` with `ref-display="auto"`), the foot (`.post-square__foot`: references door, the post chip with copy, the comment and fork doors, vote tallies), and the inline comment composer when open.

- The title is a door. In the feed it focuses the stream on that one post (a hash lens) and again to release it; under a `threadHost` it emits `thread(item, 'comments')`; in embed mode it does nothing.
- The comment door toggles the inline `comments/CommentMaker.vue`; the fork door and the references door emit `select(item)`. Under a `threadHost` both thread doors emit `thread`.
- Edit is offered to the owner (`owner_id` equals the acting entity) and opens the post's window on its skeleton face.
- The body is `item.body` when the row carries it, else the excerpt.
- Card height is capped by `--post-ceiling` (scaled by `--post-ceiling-scale`); media inside it by `--media-max-h`, derived from the ceiling. Corner and spacing tokens on the card: `--pit-r`, `--pit-embrace`, `--card-gutter`, `--row-h`.

**State.** Scroll position and the head's offset are kept through `useStateHolder` (feed mode only). The window's memory key is the JSON of every lens value, so changing a lens starts a fresh window.

### `FeedHeadBox`

Props: `trial`, `offset`, `seat`, `agents`, `agent`, `answered`, `thinking`, `live`, `line`, `manual`, `spoken`, `lensLive`. Emits `update:offset`, `update:height`, `ask(text, typingFields)`, `open-chat`, `sweep`, `update:manual`, `join`, `trial-lens`, `pick-agent`, `refresh-agents`. Slots: `count`, `sort`, `depth`, `labels`, `controls`, `trash`.

The ask line is `viewer/SideSearchBoard.vue`'s board in the feed's colours: a cream room (6px corners on top, 3px at the foot) round one 24px field, with the filter button beside the field in the room. The two components share their measures, so a change to one goes to the other. Talavero's crowned face (`assets/talavero/talavero-face.svg`, one cell to the pixel, painted through a mask) stands in the field and links to the seat's profile; it breathes while `thinking` and carries a dot while `live`. The field holds one of three texts (the textarea, the passing `line`, the standing lens) and grows only for a long reply or lens.

The box is dragged vertically by its own bar only (pointer or arrow keys) and reports its offset and height so the stream can pad itself (`--fhead-h`). With `trial` set it shows the trial head (title, join button, `trial/TrialLensAsk.vue`) in place of the seat's ask line.

### `LensAgentPicker`

Props: `agents` (rows of `GET /api/feed/lens-context`), `agent` (the picked key), `answered` (who answered the last ask, in words). Emits `pick(key)` and `refresh` (on open). It stands between the ask line and the filter button and is not drawn when the seat is a stub. The dot is green only for `ready`, grey for `offline`, red for the rest. `FeedStream` owns both requests and rolls the pick back when saving fails.

### `FeedElement`

Props: `address`, `row`, `item`, `label`, plus `CARD_PROPS` with `thread` defaulting to false (no thread doors in a feed list). Emits `CARD_EMITS` and `resolved`. It always mounts `ElementCard` as a `window-host` with `fill`, and spawns the window itself unless its own host is a `windowHost`. It stamps `data-kind` and `data-element` on its root.

### `PostCard`, `PostMini`

- **`PostCard`** — props `item` (a feed row), `post` (a row from the post read), plus `CARD_PROPS`. With `item` it mounts `FeedStream` in embed mode and re-emits its doors in the card dialect; with only `post` it builds the card from the family chrome. Cap acts in the fallback: share, pin, trash, skeleton door, open.
- **`PostMini`** — props `post` (required), `labels`, `to`. The excerpt goes through `MarkdownBody` in `plain` mode, so references inside a quoted post keep their chips and obey the render budget.

### `PostCommentItem`

Props: `child` (required; the comment's skeleton row), `depth`, `unravelPath`. Emits `reply-posted`. Votes with `skeletonService.vote` / `unvote`, replies through `CommentMaker`, forks through `nodes/ForkConfirmPanel.vue` and `skeletonService.forkOf`, children through `skeletonService.listChildren`. It injects `expandBottomPane` / `releaseBottomPane`, provided by the post and node pages, to grow the page's bottom pane while composing.

## Comments

| Path | Role |
|---|---|
| `comments/CommentMaker.vue` | The one comment composer, embedded wherever a comment is written. |

Props: `parent` (required: `{ kind, id, hash, address, label }`), `variant` (`inline` default, `fill`, `attach`), `hideTarget`, `autofocus` (default true). Emits `posted(created)`, `cancel`.

- Submission goes through `submitComment` in `dashboard/src/utils/commentSubmit.js`, which routes by the parent's kind: a node to `nodeService.commentOnNode`, the skeleton family (post, comment, skeleton) to `skeletonService.commentOn`, any other kind to `refService.commentOn` by address (`POST /api/refs/comment`). On success it tells the maker store (`notePosted`) and records a `COMMENT` navigation action.
- The draft is kept per parent in local storage under `pathos.commentDraft.` + the parent's address, and its typing stream under `pathos.commentStream.` + the same key, so a half-written comment survives closing the composer.
- `inline` auto-sizes the field up to 240px; `fill` takes the host's height.
- It has a write / preview toggle; the preview renders through `MarkdownBody` with micro references. An author picker (`maker/AuthorPicker.vue`) chooses which of the viewer's identities signs it. Cmd/Ctrl + Enter sends.

## Claims

A claim is a skeleton instance holding a statement, the author's confidence and evidence references; other entities endorse or dispute it.

| Path | Role |
|---|---|
| `claims/ClaimBand.vue` | The claim reader on the skeleton page: statement and status, confidence, the evidence tree, tallies, and the stance controls. |
| `claims/ClaimEvidenceNode.vue` | One evidence row; evidence that is itself a claim expands into its own evidence. |
| `claims/ClaimTopology.vue` | The disagreement view around one claim: what stands against it, what it stands against, what cites it. |
| `claims/ClaimTopologyNode.vue` | One row of that tree, expandable into its own disputers and supporters. |

Contracts:

- **`ClaimBand`** — props `claimId` (required), `ownerId`; emits `changed`. Reads `claimService.get`; votes with `claimService.vote`; retracts with `claimService.retract`. Endorse and dispute are offered to everyone but the author while the claim is not retracted; a dispute opens a form that asks for an evidence reference. Retract is offered to the author only and is labelled terminal.
- **`ClaimEvidenceNode`** — props `refAddress` (required), `depth`. Resolves through the reference summary; expands only `skeletons/` addresses and only to `MAX_DEPTH` (3).
- **`ClaimTopology`** — prop `claimId` (required). One read, `claimService.topology` (`GET /api/claims/:id/topology`).
- **`ClaimTopologyNode`** — props `edge`, `graph` (both required), `depth`, `visited`. Stops at `MAX_DEPTH` (3) and at any claim already in `visited`; a locked claim is a leaf.

## Traps

- `SkeletonTable` and `SkeletonMini` import each other; the table loads the mini (and `PathMini`) as async components. Keep it that way.
- Passing `layout` to the grid, the mini or the card makes the layout controlled: nothing is saved to the skeleton or the browser, the component only emits `update:layout`.
- A grid inside a mini inside a post consumes render budget at each mini; at budget 0 a nested skeleton is an unfold chip even at `depth` 0.
- `FeedStream` in embed mode skips fetching, the head box, the state holder and the title door. Code added to the card must check `embedItem` before touching `win` or `holder`.
- Feed rows are mutated in place for optimistic updates (`comment_count`, `labels`). A row object shared between the stream and an embed therefore updates both.
- Thread doors on a feed-listed non-post element are off by design (`thread: false` in `FeedElement`); a host that wants them must pass `thread`.
- `CommentMaker`'s `parent.kind` decides the route. A wrong kind with a correct `address` still posts through the by-address route; a wrong kind of `node` or `post` with the wrong `id` posts to the wrong parent.
