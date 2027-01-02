# Viewers — the side viewer, the window rail, and how media and embeds are shown

This pack covers every file in `dashboard/src/components/viewer/` (the side viewer beside the feed) and `dashboard/src/components/media/` (the top rail that floating windows park on and dock to), plus the rules for showing media and embedded web content inside a viewer. Read it before changing what opens where, the side viewer's history, the thread and references columns, or the parked-window tabs. The element grammar and the two doors (`openInSideViewer`, `spawn`) are in `dashboard/doc/ui/element-family.md`.

Paths are relative to `dashboard/src/components/` unless they start with `dashboard/`.

## Files

| Path | Role |
|---|---|
| `viewer/SideViewer.vue` | The persistent viewer on the feed page: search head, Back / Forward / History, and a well that shows one element at a time. |
| `viewer/SideElementView.vue` | What the well shows for an element: its card, and beside or under it the thread (comments / forks) and the references. |
| `viewer/SideSearchBoard.vue` | The side viewer's head: a search field with a "what" scope and a "where to open" choice. |
| `viewer/SideMiniList.vue` | The one list used by every column: each element as its mini, with captions, locked rows, votes and a "more" door. |
| `viewer/SideReferences.vue` | The references column: every element the shown element holds, in reading order. |
| `viewer/SideSkeletonFace.vue` | The skeleton face inside the side viewer: the element's grid in place of its card. |
| `viewer/AgentSeat.vue` | The conversion band inside a file's card: offers, quote, accept, progress. |
| `viewer/SideDetails.vue` | The Details tab: proofs, access, versions, edit and export acts, an entity's panels. |
| `viewer/SideEntityFacts.vue` | Who answers under an entity's name, first in its Details. |
| `media/MediaTabsBar.vue` | The top rail: Back / Forward pieces, the planet (home) piece, the chain of parked-window tabs, the rail lips. |
| `media/FlyoutTopDock.vue` | One button on the rail per window docked to it. |

Mounting: `dashboard/src/pages/FeedPage.vue` mounts `SideViewer` beside the feed. `shared/ElementFlyoutHost.vue` mounts `MediaTabsBar`, `FlyoutTopDock` and one `shared/ElementFlyout.vue` per open window; `dashboard/src/layouts/AuthLayout.vue` mounts `MediaTabsBar` alone.

## The side viewer

`SideViewer` has no props. It emits `pins-changed` and exposes one method to its parent, `show(item, slot)`, which the feed page calls when a card's doors are pressed (`slot` is `'comments'` or `'forks'`).

### Stops

The viewer keeps a list of stops and a cursor. A stop is `{ key, kind, address, label, section, item }`; `section` is `comments`, `forks`, `auth`, `typing` or `missing`.

| What arrives | What the well mounts |
|---|---|
| a stop with `section: 'auth'` | `auth/AuthForm.vue` (sign in or join, without its own head) |
| a stop with `section: 'typing'` | `typing/stack/TypingTraceView.vue` for the address |
| a stop with `section: 'missing'` | a note: erased, nothing at this address, or a failed read with a retry |
| any other resolved stop | `SideElementView` with the feed row (`item`) for a post or the `address` for anything else |
| nothing yet | a one-line note |

Rules in `push`:

- Opening the element already on screen does not add a stop. It only changes the section when a different one was asked.
- Opening something new truncates everything ahead of the cursor, appends, and keeps at most `MAX_STOPS` (60).
- A second auth stop replaces the first; a typing stop for the same address replaces the version shown.

Back and Forward move the cursor. The History button shows the previous stop as a dense chip and opens a sheet listing every stop, with a Clear action that keeps only the current one. The three buttons are draggable pieces along the divider (`usePieceDrag`, positions in `dashboard/src/utils/sideMagnets.js`).

### How targets become stops

The viewer installs itself as the sink of the viewers store (`installSideViewerSink`), so every `openInSideViewer(target)` in the app lands in `openTarget`:

| Target | Becomes |
|---|---|
| `{ kind: 'post', item }` | a post stop on that feed row |
| `{ kind: 'node', node }` | a stop on the node's address |
| `{ kind: 'entity', entity }` | a stop on the entity's address, resolved by id when needed |
| `{ kind: 'element', address }` | a stop on that address |
| `{ kind: 'ref', ref }` | a stop on the address; a post address is resolved to its feed row first so the well can draw the feed card |
| `{ kind: 'auth' }`, `{ kind: 'typing', ref }` | the auth and typing stops |

A `ref` the viewer cannot resolve is opened as a floating window instead.

It also installs a router guard: a navigation to an element page (`/posts/…`, `/skeletons/…`, `/nodes/…`, `/labels/…`, `/paths/…`, `/links/…`, `/secrets/…`, `/moments/…`, `/entities/…`) is cancelled and opened as a stop, and the page stays. Back, Forward and a typed address are let through, because the browser has already moved: the guard recognises them by the router history's location being the target already.

### Element links

No element has a page of its own. An element address mounts the feed page, and `openRoute` reads the address (`parseElementRoute`, `utils/elementRoute.js`), asks `GET /api/refs/summary` for the element and lands it as the newest stop. While the address names the stop on screen the two stay together; when the reader moves to another stop `letGo` replaces the address with `/feed`.

### Persistence and first load

- The stop list and cursor are saved with `navService.saveSideViewer` (`PUT /api/nav/side-viewer`), debounced 150 ms and flushed on page hide and unmount. They are restored with `navService.getSideViewer`; when that read fails nothing is saved for the visit, so the kept list is not replaced. For a ghost (trial) session both go to the browser's storage.
- Restored post stops are marked pending until their feed row is read again.
- With nothing to restore, the viewer picks one random post from the feed (the trial feed for a ghost). When the trial feed names a side post (`side.address`), a ghost's viewer opens on that instead.
- The viewer publishes the shown element's kind as `viewerKind` on the windows store; the rail uses it to tint the phone pane switch.

### `SideSearchBoard`

Prop: `recent` (recent stops, offered before typing). Emits `open({ address, label })` and `open-window({ address })`.

- Scope ("what"): everything, posts, people and agents, labels, nodes, paths, schemas and skeletons, moments, links.
- Target ("where"): open in the side viewer or as a window.
- Typing searches after a 160 ms pause: `refService.search` per kind (4 results per kind under "everything", 12 for one kind), and `refService.fulltext` for node bodies once the text has 3 characters and the scope is everything or nodes.
- A pasted address (any shape `parseAddressText` reads, at least 8 hex characters) is resolved directly through the reference summary.
- On focus with an empty field, an element whose address or hash is on the clipboard is offered as the only row, unless it is the one already shown. Else the recent stops are listed.
- The engine, the list and the clipboard reading are shared with the per-kind bars: `dashboard/doc/ui/search.md`.

## `SideElementView`

Props: `item` (a feed row; the face is the feed card), `address` (any other element; the face is `shared/ElementCard.vue`), `initialSection` (`comments` default, or `forks`; an entity opens on Details). Emits `select`, `pins-changed`.

### Layout

Three boxes: the face, the thread, the references. In the wide layout the face is on the left and a side column holds the thread over the references. When the view's own width is 620px or less (a container query on `side-element`) everything stacks, and References becomes a third tab beside Comments and Forks.

Two draggable dividers set the shares (face / side column, thread / references). Shares are stored per axis under `pathos_side_split` and clamped by the pixel floors in `SPLIT_MIN`. Double-click resets a divider; arrow keys move it.

### The face

- A post is `posts/FeedStream.vue` in embed mode with `thread-host`, so its comment and fork doors switch the thread tab here.
- Any other element is `ElementCard` with `thread-host`, the totals passed in as `thread`, and `fill`.
- The view provides `cardSkeletonFace`, so the card's skeleton door flips the face to `SideSkeletonFace` in place instead of opening a window.
- It provides `cardAgentSeat`, which makes `shared/CardPanel.vue` mount `AgentSeat` inside the card.
- For a `skeletons/` address it also mounts `typing/TypingReadable.vue`, and for a node, skeleton or post address `typing/TypingPanel.vue`, under the card.

### The thread

- Tabs: Comments and Forks, each with its total, and Details (`SideDetails`). Lists are read with `refService.comments` / `refService.forks`, `THREAD_PAGE` (20) at a time, and drawn by `SideMiniList`.
- A kind the server reports as unsupported shows a note in place of the list.
- "Comment" opens `comments/CommentMaker.vue` in the `fill` variant over the list. The list reloads after a post, and also when the maker store reports a comment posted on this element from elsewhere.
- "Fork" is offered for skeletons (posts included), nodes and labels. It confirms through `nodes/ForkConfirmPanel.vue`, then calls `skeletonService.forkOf`, `nodeService.forkOfNode` or `labelService.fork`, and opens the new element as a window.

### `SideDetails`

Props: `el` (the resolved element), `post`. What an element offers beyond its card, each part shown only to a reader it applies to: the proof badges (`ProvenanceBadge`, `FileContractBadge`), edit / fork (`ElementActions`), new instance and export, `SkeletonInstanceEditor` for an instance of one's own (not for a chat message: its text is edited in the chat window), `ClaimBand`, `AccessContractPanel`, `LabelUsages`, versions, a schema's instances, a post's typing trace and its "use latest" act. For an entity: `SideEntityFacts`, then `EntityOrgPanel` or, on a press, `AlterEgoPanel` (one read per identity), `EntityAnchors` (on one's own profile, on a press), one's own organizations and polls, and `EntityContributions`.

### `SideEntityFacts`

Props: `entity` (required), `labels`, `organization`. Says what answers under the name (a platonic entity, a non-human seat, an alter-ego), with the public account, reference page and backlinks; an organization shows its facts and the link to its management page.

### `SideMiniList`

Props: `items` (each `{ address | element, via, locked }`), `loading`, `error`, `empty`, `more` (how many remain). Emits `more`. Each row is `shared/ElementMini.vue`; a locked row is `shared/LockedChip.vue`; `via` is a caption over the row. The list is wrapped in `shared/MiniVotesScope.vue`, which turns on the thumbs in every mini foot inside it.

### `SideReferences`

Props: `address` (required), `kindWord`, `headless` (no bar; used when References is a tab). Emits `total`. Reads `refService.references` (`GET /api/refs/references`) 12 at a time. Each entry's caption names the edge that holds it (the body, a slot's name, a path position, a link's target).

### `SideSkeletonFace`

Props: `item`, `address`. A post or a skeleton address draws its own grid with `skeletons/SkeletonTable.vue`; any other element draws its surround walk, read with `refService.surround` (`GET /api/refs/surround`). The layout preference is the shared `pathos_skeleton_layout`. A translation of the element is drawn in its own grid, with a `TranslateLine` on top; the key is in the card's cap, which stays above the grid.

### `AgentSeat`

Prop: `address` (required). Emits `changed`. It renders nothing unless the conversion service lists at least one offer for the file.

The flow is closed and explicit: `conversionService.offers` lists what can be done; pressing one calls `conversionService.request`, which returns a quote listing each step and its cost; nothing runs until `conversionService.accept`; an open order is polled with `conversionService.status` and can be cancelled with `conversionService.cancel`. There is no free-text input. When steps or status change it emits `changed`, and the host reloads the thread, where the steps are published as comments.

## The window rail

`MediaTabsBar` is always mounted, with or without windows. Its chain of parked windows is teleported to the end of `body`, fixed under the rail, so it can stand over a dock that touches the header (`windows.chainZ`) without lifting the rail. Prop: `slide` (default true; whether the header can slide on a phone).

| Piece | Behaviour |
|---|---|
| Back / Forward | browser history (`router.back`, `router.forward`); draggable along the rail on desktop |
| planet | desktop: a draggable logo piece whose position is stored under `pathos_header_logo_x`; phone: the home button (routes to `/feed`) |
| pane switch | phone, feed page only: flips between the feed and the side viewer (`toggleMobilePane` on the windows store), collapsing open windows first |
| chain | one tab per parked (minimized, not docked) window, newest parked first; a click restores the window; arrows page the chain and a counter shows the visible range |
| rail lips | the two fixed lips (`.rail-lips`) drawn above the page content |

Tab icon and name come from `iconForTarget` and `titleOfTarget` in `dashboard/src/utils/mediaKind.js`; tab ink from `windowInk`.

`FlyoutTopDock` has no props. It draws one button per entry of the store's `dockedViewers` getter, centred over its window, snapped to the rail's checker cell (`--media-tabs-check-cell`). A press toggles the window between expanded and parked; a horizontal drag moves the docked window along the rail. Docking does not exist on a phone: `dockedViewers` is empty there and docked windows count as parked.

The window itself is `shared/ElementFlyout.vue`. Facts a viewer author needs:

- A window has two faces: the element (the card) and the skeleton (the grid). `spawn(target, { view: 'skeleton' })` opens it on the second.
- Windows are deduplicated; opening an element that already has a window refocuses it and un-parks it.
- A window for a media node sizes itself from the medium's natural size (`probeNaturalSize`, `fitRect` in `dashboard/src/utils/mediaFit.js`) inside the free area reported by `useMediaArena`.

## Showing media and embeds

There is one implementation of each, used by every viewer:

| Content | Component | Notes |
|---|---|---|
| a node's text, image, video, audio, file | `nodes/NodeContentViewer.vue` (cards, windows) and `nodes/NodeMini.vue` (minis) | see `dashboard/doc/ui/elements-nodes-links-paths.md` |
| embedded web content | `shared/EmbedFrame.vue` | the only place an `<iframe>` is created |
| a file held on another storage | `shared/HeldElsewhere.vue` | shown in place of the medium |

`EmbedFrame` props: `embed` (required; the descriptor the API attaches to a node: `src`, `url`, `provider`, `icon`, `aspect`, `mode`, `kind`, `doc`), `caption` (default true), `rimmed`. Emits `unavailable`. Slot `cap-end`.

| Descriptor | Display |
|---|---|
| no `mode` | a player box at the descriptor's `aspect` (default 16 / 9) |
| `mode: 'card'` | a provider card at one of the descriptor's fixed heights, shrunk to fit the budget |
| `mode: 'fit'` | the box follows the size the embedded page reports by message, within fixed bounds |
| `mode: 'page'`, or `kind: 'html'` with a `doc` | a saved page read with `nodeService.getPage`; following a link inside it goes through `nodeService.visitFromPage` and builds a back / forward stack |

If the first page of an html embed cannot be read the frame emits `unavailable` and the host falls back to the plain link. Every mode sizes itself against the same budget as other media: `--media-max-h` minus `--media-nest-h`.

## Traps

- The side viewer exists only on the feed page, which every element address mounts. Elsewhere `openInSideViewer` opens a window, and a `typing` target is rewritten to a `ref` on the skeleton address. Do not assume the side viewer is there.
- Anything inside the side viewer that must open a window has to say so (`spawn(target, { flyout: true })`); a plain `spawn` after a click inside the viewer is swallowed into a stop.
- `SideElementView` is keyed by stop, so switching stops remounts it. State that must survive belongs on the stop, not in the view.
- The thread lists are read by address. For a post the address is `skeletons/<hash>`; passing a `posts/` address reads nothing.
- New rail pieces must settle through the header magnets helpers (`dashboard/src/utils/headerMagnets.js`), or they overlap the chain after a resize.
- `MediaTabsBar` writes layout variables on the document root for the rest of the chrome; it must stay mounted exactly once per layout.
