# The element family — one grammar for every kind

This pack covers the display grammar shared by every pathchain element kind in the dashboard (chip, info line, mini panel, card, window) and how a `[[pathos:kind/hash]]` reference in a text becomes one of those components. Read it before adding a surface that shows an element, a new kind, or a new tier; the per-kind packs (`dashboard/doc/ui/elements-labels-entities.md`, `dashboard/doc/ui/elements-nodes-links-paths.md`, `dashboard/doc/ui/elements-skeletons-posts.md`, `dashboard/doc/ui/viewers.md`) only add what is particular to each folder.

All component paths below are relative to `dashboard/src/components/` unless they start with `dashboard/`.

## Files

| Path | Role |
|---|---|
| `dashboard/src/utils/kinds.js` | The kind table `KINDS` (prefix → kind word, icon, colour, ink, route) and the address helpers `kindFor`, `prefixFor`, `parseRef`, `parseAddress`, `hashOf`, `shortHash`, `isHash`, `windowInk`. |
| `dashboard/src/utils/pathosRefs.js` | The reference syntax: `PATHOS_REF_RE`, `extractPathosRefs`, `stripPathosRefs`, `safeCut`, `plainExcerptWithRefs`. |
| `dashboard/src/utils/elementShape.js` | `resolveElementShape`: one address or pre-resolved row → the "shape" both dispatchers render (`shapeFromAddress`, `shapeFromElement`, `fetchPostShape`, `normAddress`). |
| `dashboard/src/utils/elementTarget.js` | `elementTarget`: `{ kind, id, path }` → the window target every door hands to the viewers. |
| `dashboard/src/utils/elementSummary.js` | `elementSummary`: cached read of an element's summary by prefix + id or hash (chips use it for the integrity light and for id → hash). |
| `dashboard/src/composables/useElementCard.js` | The behaviour every card shares: `CARD_PROPS`, `CARD_EMITS`, `useElementCard`. |
| `dashboard/src/composables/useRenderDepth.js` | The nesting budget: `provideRenderDepth`, `useRenderBudget`, `consumeRenderLayer`, `budgetExhausted`. |
| `shared/MicroChip.vue` | Tier 1, the nano pill. Every per-kind `XMicro` wraps it. |
| `shared/RefMicro.vue` | A micro chip that resolves itself from an address (used for references in text). |
| `shared/InfoChip.vue` | Tier 2, one or two resolved human lines. Every per-kind `XInfo` wraps it. |
| `shared/LockedChip.vue` | What any tier shows for an element the viewer may not read. |
| `shared/MiniPanel.vue`, `shared/MiniHead.vue`, `shared/MiniFoot.vue` | Tier 3 chrome: the panel, its header row, its provenance line. Every `XMini` is built from them. |
| `shared/ElementMini.vue` | Tier 3 dispatcher: any address → the right `XMini`. |
| `shared/CardPanel.vue`, `shared/CardCap.vue`, `shared/CardByline.vue`, `shared/CardFoot.vue` | Tier 4 chrome: the card, its cap strip, its byline block, its foot. Every `XCard` is built from them. |
| `shared/ElementCard.vue` | Tier 4 dispatcher: any address, row or feed item → the right `XCard`. |
| `shared/ElementFlyout.vue`, `shared/ElementFlyoutHost.vue` | Tier 5, the floating window and its host. |
| `shared/MarkdownBody.vue` | The one markdown renderer; it seats the reference components into rendered text. |

## Kinds

An element address is `<prefix>/<hash>`. `KINDS` in `dashboard/src/utils/kinds.js` is the single table of prefixes; components read colour and glyph from it and never hard-code them.

| Prefix | Kind word | Glyph | Page route |
|---|---|---|---|
| `nodes` | node | `adjust` | `/nodes/:id` |
| `posts` | post | `sym_o_post` | `/posts/:id` |
| `skeletons` | skeleton | `sym_o_mitre` | `/skeletons/:id` |
| `dashboards` | dashboard | `dashboard` | `/skeletons/:id` |
| `labels` | label | `label` | `/labels/:id` |
| `entities` | entity | `person` | `/entities/:id` |
| `paths` | path | `route` | `/paths/:id` |
| `moments` | moment | `schedule` | `/moments/:id` |
| `links` | link | `link` | `/links/:id` |
| `secrets` | secret | `key` | `/secrets/:id` |

`files` is an alias of `entities` (an entity's folder on disk). `pioneer`, `actions` and `unknown` are display-only entries with no route. `kindFor` accepts either a prefix or a kind word; `prefixFor` returns the prefix and never returns `files`.

A post is a skeleton: its address is written `skeletons/<hash>`, and `posts/<hash>` is accepted as an alias on input. Every helper that builds a window target rewrites `posts` (and `dashboards`) to `skeletons`.

## The five tiers

| Tier | Base component | What it shows | Size |
|---|---|---|---|
| Micro ("nano pill") | `shared/MicroChip.vue` | glyph, optional kind word, hash, integrity light, open mark | inline, one line |
| Info | `shared/InfoChip.vue` | one or two resolved human lines with the kind's tint | inline or a short block |
| Mini | `shared/MiniPanel.vue` + `shared/MiniHead.vue` + `shared/MiniFoot.vue` | a quick visual summary: header row, body, provenance foot | a small panel, `max-width: 480px` unless it holds media |
| Card | `shared/CardPanel.vue` + cap, byline, foot | the full reading surface with acts and thread doors | fills its column |
| Window | `shared/ElementFlyout.vue` | a floating, draggable window whose face is the card | free |

A tier never re-implements the one below it: a mini's header carries a collapsed micro chip, a card's foot carries the kind chip, a window's face is the card.

### Which component plays each role

| Kind | Micro | Info | Mini | Card |
|---|---|---|---|---|
| node | `nodes/NodeMicro.vue` | `nodes/NodeInfo.vue` | `nodes/NodeMini.vue` | `nodes/NodeCard.vue` |
| post | `posts/PostMicro.vue` | `shared/InfoChip.vue` | `posts/PostMini.vue` | `posts/PostCard.vue` |
| skeleton | `shared/MicroChip.vue` with `kind="skeletons"` | `shared/InfoChip.vue` | `skeletons/SkeletonMini.vue` | `skeletons/SkeletonCard.vue` |
| dashboard | `shared/MicroChip.vue` with `kind="dashboards"` | `shared/InfoChip.vue` | `dashboard/DashboardMini.vue` | `dashboard/DashboardCard.vue` |
| label | `labels/LabelMicro.vue` | `labels/LabelInfo.vue` | `labels/LabelMini.vue` | `labels/LabelCard.vue` |
| entity | `entities/EntityMicro.vue` | `entities/EntityInfo.vue` | `entities/EntityMini.vue` | `entities/EntityCard.vue` |
| path | `paths/PathMicro.vue` | `paths/PathInfo.vue` | `paths/PathMini.vue` | `paths/PathCard.vue` |
| moment | `moments/MomentMicro.vue` | `moments/MomentInfo.vue` | `moments/MomentMini.vue` | `moments/MomentCard.vue` |
| link | `links/LinkMicro.vue` | `links/LinkInfo.vue` | `links/LinkMini.vue` | `links/LinkCard.vue` |
| secret | `secrets/SecretMicro.vue` | `secrets/SecretInfo.vue` | `secrets/SecretMini.vue` | `secrets/SecretCard.vue` |

The window is the same component for every kind (`shared/ElementFlyout.vue`). Its face is `shared/ElementCard.vue` for an element, `posts/FeedStream.vue` in embed mode for a post opened from a feed row, and `dashboard/DashboardCard.vue` for a board. Its second face, the skeleton view, is `skeletons/SkeletonTable.vue`.

## Tier 1 — the micro chip

Every `XMicro` is a thin wrapper that fixes `kind` and passes the rest through to `shared/MicroChip.vue`.

Props common to the wrappers: `id`, `path`, `hashStr`, `showType` (default true), `iconSize` (default `'10px'`), `fullAddress`, `integrity`, `verify` (default true), `expand` (default true), `collapsed` (default false). `MicroChip` itself adds `kind`, `dense`, `display` (text shown in place of the hash), `to`, `linked`, `pioneer`, `claimStatus`, `chain`, `typeLabel`, `typeIcon`, `icon`, `openOnClick` (default true).

Rules the chip enforces:

- Two states. Extended is the reference form (glyph, kind word, hash, light, open mark). `collapsed` is the header form: no kind word, the hash cut to `COLLAPSED_DIGITS` (6) characters followed by an ellipsis.
- Colour comes from the kind: the chip sets `--kind-accent` and `--kind-ink` from `kindFor`.
- The integrity light. If `integrity` is passed it wins; otherwise, when `verify` is true, the chip reads the element's summary through `elementSummary` and shows its verdict (`ok` or `violated`). A `chain` prop with status `ok` turns the state into "chained"; `violated` on either wins. Clicking a violated light that carries a report routes to `/feed` with the report address in the `flyout` query.
- A click on the chip opens the element in the side viewer (`openInSideViewer`). The open mark at the chip's end opens a floating window instead (`spawn` with `flyout: true`). Both are off when `expand` is false; the click alone is off when `openOnClick` is false.
- For an entity chip with an `id` the target is `{ kind: 'entity', entity }`; for everything else it is `{ kind: 'ref', ref: '<prefix>/<hash>' }`, with the hash looked up through `elementSummary` when only an id is known.

`shared/RefMicro.vue` is the self-resolving form: given only `address` (and an optional `label`), it reads the summary, shows `shared/LockedChip.vue` when the summary says `locked`, switches to the `dashboards` kind when the summary carries a `dashboard`, and passes route, pioneer mark, claim status and integrity to the chip.

## Tier 2 — the info chip

`shared/InfoChip.vue` props: `kind`, `id`, `hashStr`, `address`, `primary`, `secondary`, `label`, `icon`, `to`, `dense`, `pioneer`, `chain`. Given only an `address` (or `kind` + `id`) it resolves its lines through the reference summary; given `primary`/`secondary` it draws them as they are. It renders as a `router-link` when it has a route and as a plain span when it does not, and shows the access-request panel for a locked element.

The per-kind wrappers (`XInfo`) take `id`, `hashStr`, `address`, `primary`, `secondary`, `to`, `dense`. `entities/EntityInfo.vue` adds `pioneer`. `moments/MomentInfo.vue` is different: it takes the row (`moment`, `human`, or `momentId`) and formats the lines itself.

## Tier 3 — the mini

Every mini has the same three parts, so they read as one family:

| Part | Component | Content |
|---|---|---|
| head | `shared/MiniHead.vue` | zones split by hairlines: collapsed chip + copy button, the name, optional switches, pin and trash keys where the kind takes them, the open-in-window corner |
| body | the mini's own | the thing itself (a picture, an excerpt, a lane, a grid, a map) |
| foot | `shared/MiniFoot.vue` | one centred provenance line: the kind's glyph and a list of `facts`; thumbs when a `shared/MiniVotesScope.vue` ancestor turns votes on |

`shared/MiniPanel.vue` props: `to`, `bodyFit`, `bare`, `kind`, `element`, `labels`. Slots: `head`, `title`, `chips`, `labels`, `hash`, `body`, `foot`. It sets `--mini-accent` and `--mini-ink` from the kind, draws the label strip under the head (`shared/MiniLabelStrip.vue`) together with the viewer's private suggestion row and the related-entities row, and provides `miniPanel` so the head can ask it to open the side viewer. A click on the panel body opens the element in the side viewer; if no target can be built it falls back to routing to `to`.

`shared/MiniHead.vue` props worth knowing: `kind` (required), `id`, `path`, `integrity`, `name`, `ownerId`, `copy`, `switches` (an array of `{ key, icon, title, cls, onClick }`), `openable`, `onOpen`. The open corner calls `onOpen` when given, else spawns a window for the element.

`shared/ElementMini.vue` is the dispatcher. Props: `address`, `element` (a pre-resolved `{ kind, <row> }`), `label`, `depth`, `visited`, `fill`. It resolves a shape (below) and renders the matching mini; an unresolvable reference degrades to an `InfoChip`, a locked one to a `LockedChip`.

## Tier 4 — the card

`shared/CardPanel.vue` props: `kind` (required), `address`, `open`, `pitFit`, `fill`. Slots: `cap`, `byline`, `pit`, `foot`, `storey`. It sets `--card-accent` and `--card-ink` from the kind, provides `cardShare` (opens the conversation picker for an address) and mounts the agent seat when a host provides `cardAgentSeat`.

| Slot | Component | Content |
|---|---|---|
| `cap` | `shared/CardCap.vue` | origin clauses (`Comment on <chip> ::`), the kind's marks, the title, then the acts |
| `byline` | `shared/CardByline.vue` | who (face, name, seats), when (the moment plate), and the label rail |
| `pit` | the card's own | the content |
| `foot` | `shared/CardFoot.vue` | lead acts, the kind chip with copy, the thread doors (`stats`), end tallies |
| `storey` | `comments/CommentMaker.vue` | the inline comment composer, when open |

### The card contract (`useElementCard`)

Every `XCard` spreads `CARD_PROPS` into its props and declares `CARD_EMITS`.

| Prop | Meaning |
|---|---|
| `threadOn` | which thread section the host is showing: `'comments'`, `'forks'` or null |
| `threadHost` | the host shows threads itself, so the foot doors emit `thread` instead of acting |
| `thread` | the totals from the host `{ comments, forks, supported }`; null = the card reads them; false = no doors |
| `windowHost` | the host spawns windows itself, so the open door emits `select` instead of acting |
| `fill` | the card takes the host's whole height |

Emits: `select(target)`, `thread(slot)`, `pins-changed`.

`useElementCard(props, emit, spec)` takes a getter returning `{ kind, address, id, label, ownerId, target }` and returns the ready-made acts for the cap (`shareAct`, `pinAct`, `trashAct`, `skeletonAct`, `openAct`), the foot's `threadStats` and `onStat`, the composer state (`composing`, `commentParent`, `closeComposer`, `onCommented`) and `isOwner`, `isOpen`.

Rules it enforces:

- Open: emits `select` under `windowHost`, else calls the viewers store's `spawn`.
- The skeleton door opens the element's window on its skeleton face (`view: 'skeleton'`). Under a host that provides `cardSkeletonFace` (the side viewer) it flips the host's face instead. The composable re-provides `cardSkeletonFace` as null, so a card nested inside another never flips its ancestor.
- Pin exists only for kinds in `PIN_TYPE` (`nodes`, `labels`, `skeletons`, `posts`, `dashboards`); trash only where `useTrash` says the element is throwable. A missing act is null and the cap skips it.
- Thread totals come from `GET /api/refs/comments` and `GET /api/refs/forks` (limit 1) unless the host passes them. A kind the server reports as unsupported loses that door.
- Without a `threadHost`, the comment door toggles the inline composer and the fork door opens the window.

`shared/ElementCard.vue` is the dispatcher. Props: `address`, `element`, `item` (a feed row: renders the post card directly), `label`, `stretch`, plus `CARD_PROPS`. It emits `CARD_EMITS` and `resolved({ kind, fills })`; `fills` is true for kinds that want the host's whole height (label and dashboard). It provides a render depth of `DEPTH_DEFAULT` when no ancestor provides one.

## Shape resolution

Both dispatchers call `resolveElementShape({ address, element })` in `dashboard/src/utils/elementShape.js`, so a kind one tier reaches the other reaches too.

| Address prefix | Read | Shape `kind` |
|---|---|---|
| `nodes` | `nodeService.getByPath` | `node` |
| `paths` | `pathService.byHash`, first `PATH_PREVIEW` steps | `path` |
| `posts`, `skeletons`, `dashboards` | the reference summary, then by its answer | `locked`, `post` (route starts `/posts/`), `dashboard` (summary carries one), else `skeleton` |
| `labels` | summary for the id, then `labelService.get` | `label` |
| `entities`, `files` | summary for the id, then `entityService.get` | `entity` |
| `moments` | `momentService.getByHash` | `moment` |
| `links`, `secrets` | the kind's service by hash | `link`, `secret` |

A failed read returns `{ kind: null }` and the dispatcher draws an `InfoChip`.

## From a reference in text to a component

The syntax (`dashboard/src/utils/pathosRefs.js`):

```
[[pathos:<prefix>/<hash>]]             a reference; the surface decides its size
[[pathos:<prefix>/<hash>|Label]]       the same, with a display label
![[pathos:<prefix>/<hash>]]            block embed: always the mini
-[[pathos:<prefix>/<hash>]]            forced micro: always the chip
```

`PATHOS_REF_RE` accepts a lowercase prefix, a hash of 32 to 64 hex characters and a label of up to 120 characters. References inside inline code or fenced code stay literal.

The pipeline in `shared/MarkdownBody.vue`:

1. `extractPathosRefs` masks code, replaces each reference whose prefix is in `KINDS` with an empty `<span class="pathos-ref-slot" data-pathos-ref="N">` and returns the list of references, each with `display` = `embed`, `micro` or `auto`.
2. The text is parsed by marked and sanitized by DOMPurify.
3. After render, each slot is found in the DOM and a component is teleported into it, so the component keeps the app's router and stores.
4. `tierOf` picks the component:

| Condition, in order | Component |
|---|---|
| the render budget is exhausted | `shared/RefMicro.vue` |
| author wrote `![[…]]` | `shared/ElementMini.vue` |
| author wrote `-[[…]]` | `shared/RefMicro.vue` |
| surface tier `mini` | `shared/ElementMini.vue` |
| surface tier `auto`, a `nodes` reference | `nodes/NodeRefAuto.vue` |
| surface tier `auto` (other kinds) or `micro` | `shared/RefMicro.vue` |
| surface tier `info` (the default) | `shared/InfoChip.vue` |

The surface tier is the `refDisplay` prop: `info`, `mini`, `micro` or `auto`. Feed cards, post cards and node cards pass `auto`.

`nodes/NodeRefAuto.vue` mounts the chip at once, reads the node, and replaces the chip with the mini when `isShowableNode` says the node carries an embed descriptor or an image, video or audio file. A text node stays a chip.

Other `MarkdownBody` props: `plain` (the excerpt tier: one plain run cut at `maxChars` in which references keep their slots), `plainRefs` (the chip stage off, references stay literal text), `breaks`, `transformHtml`. Math (`$$…$$`, a `math` fence, inline `$…$`) is typeset with KaTeX, loaded on first use, and is not available in the `plain` and `plainRefs` tiers.

To cut a body that may contain references, use `safeCut`; a plain `slice` can split a token and leave literal brackets on the card.

## The render budget

Minis can nest (a post quoting a node quoting a path). `dashboard/src/composables/useRenderDepth.js` bounds it:

- A surface calls `provideRenderDepth` with a ref holding the number of mini layers it allows (`DEPTH_DEFAULT` is 2, range `DEPTH_MIN` 0 to `DEPTH_MAX` 4). The feed's depth dial stores the reader's choice under `pathos_feed_depth`.
- `shared/ElementMini.vue` calls `consumeRenderLayer`, which re-provides the budget minus one for everything inside it.
- A consumer asks `budgetExhausted(useRenderBudget())`. When true: `MarkdownBody` draws every reference as a micro chip (the author's `![[…]]` included), `paths/PathLane.vue` draws members as chips, `skeletons/SkeletonTable.vue` stops unfolding nested grids.
- No provider above means no cap: the rules apply as written.

Recursive viewers also carry `depth` and `visited` props (an array of ancestor addresses). A member whose address is already in `visited` is drawn as an `InfoChip`, never opened again.

## Doors: what opening an element means

There are two viewers. The side viewer (`viewer/SideViewer.vue`) is the persistent panel beside the feed; the flyout windows (`shared/ElementFlyout.vue`) float above everything. `dashboard/src/stores/flyoutViewers.js` owns both doors.

| Call | Effect |
|---|---|
| `openInSideViewer(target)` | hands the target to the side viewer when one is mounted; otherwise spawns a window |
| `spawn(target)` | opens or refocuses a window, unless the click that led here started inside the side viewer, in which case the side viewer takes it |
| `spawn(target, { flyout: true })` | always a window |
| `spawnNode`, `spawnPost`, `spawnRef`, `spawnEntity`, `spawnElement` | shorthands that build the target |

Target shapes: `{ kind: 'ref', ref }`, `{ kind: 'post', item }`, `{ kind: 'node', node }`, `{ kind: 'entity', entity }`, `{ kind: 'element', address, summary }`, `{ kind: 'auth', reason, counter }`, and for the side viewer only `{ kind: 'typing', ref }`. Windows are deduplicated by identity and by address: spawning a target that is already open refocuses it.

The side viewer "arms" on any click or Enter/Space inside its root (`installSideViewerSink`); `consumeSideArm` reports whether a navigation happened within 2.5 seconds of that click. This is how a chip clicked inside the side viewer navigates the side viewer instead of opening a window, without each chip knowing where it sits.

Use `elementTarget({ kind, id, path })` to build a target from a row. It returns an entity target for entities with an id, and a `ref` target on the `skeletons/` address for posts and dashboards.

## Traps

- Build colour from `kindFor(...).color` / `.ink` and the panel variables (`--mini-accent`, `--card-accent`, `--kind-accent`), not from literals: a mini or card recolours itself by kind.
- A post's address prefix is `skeletons`, not `posts`. Comparing addresses by string without normalising the prefix misses matches; compare hashes with `hashOf`.
- `ElementMini` and `ElementCard` each fetch. Passing a pre-resolved `element` avoids the read; passing a feed row as `item` to `ElementCard` avoids both the read and the post lookup.
- A mini's body click is a door. Interactive content inside a body (a video, an audio player, a link) stops the click itself (`@click.stop`), otherwise pressing play opens the side viewer.
- A component inside a card that wants the host's skeleton face must inject `cardSkeletonFace` before calling `useElementCard`, because the composable closes that injection for descendants.
- `MarkdownBody` teleports components into rendered HTML. Anything that rewrites that HTML after render (through `transformHtml` or direct DOM edits) must keep the `data-pathos-ref` spans or the references vanish.
