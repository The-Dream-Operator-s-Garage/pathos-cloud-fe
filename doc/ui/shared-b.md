# Shared components B: cards, flyout windows, embeds, access and integrity

This pack covers the rest of `components/shared`: the card frame every element card is built from, the floating window (`ElementFlyout`) and its host, the one iframe component, and the surfaces for refused reads, provenance and integrity. Read it before building a card, opening or changing a window, embedding external content, or handling a refused read. Markdown, chips and minis are in `dashboard/doc/ui/shared-a.md`, which also defines element, address and kind metadata.

Paths are relative to `dashboard/src/`.

## Files

| Path | Role |
|---|---|
| `components/shared/ElementCard.vue` | The dispatcher: given an address, an element object or a feed item, mounts the card of the right kind. |
| `components/shared/CardPanel.vue` | The frame of every card: cap, byline, pit, hairline, foot, storey; provides the share dialog. |
| `components/shared/CardCap.vue` | The card's top band: origin chips, the title pill, a row of action buttons. |
| `components/shared/CardByline.vue` | The card's labeling section: author and organization seats, the moment, the label rail. |
| `components/shared/CardFoot.vue` | The card's bottom band: lead actions, the address chip with copy, stats, an end slot. |
| `components/shared/ElementFlyout.vue` | One floating window showing one target: drag, resize, dock, minimize, maximize, the element and skeleton faces. |
| `components/shared/ElementFlyoutHost.vue` | Mounts the top rail, the top dock and one `ElementFlyout` per open viewer. |
| `components/shared/EmbedFrame.vue` | The platform's only `iframe`: renders an embed descriptor. |
| `components/shared/TranslateKey.vue` | The translate button of one element, with its panel. |
| `components/shared/TranslatePanel.vue` | What a press opens: target language, agent, price, one act. |
| `components/shared/TranslateLine.vue` | The line over a translated text: from what, by whom, and the way back. |
| `components/shared/TranslateGlyph.vue` | The two-letter drawing of all three. |
| `components/shared/HeldElsewhere.vue` | The note shown in place of a body kept on its author's own storage and not readable. |
| `components/shared/LinkCatchList.vue` | The list of links and files caught while authoring, with add / use / dismiss actions. |
| `components/shared/AccessDeniedBanner.vue` | The full-size surface shown instead of an element the viewer may not read. |
| `components/shared/RequestAccessPanel.vue` | The small form that sends an access request to an element's owner. |
| `components/shared/AccessContractPanel.vue` | The owner's list of who has access to an element, with revoke. |
| `components/shared/ProvenanceBadge.vue` | The signature verdict badge for an address. |
| `components/shared/HashInspection.vue` | The explanation of what an element's hash proves, shown by the provenance badge. |
| `components/shared/TalaveraToggle.vue` | A vertical toggle switch styled as a ceramic handle. |

## The card family

A card is the full-size face of an element. Each kind has its own card component in its own folder (`PostCard`, `NodeCard`, `PathCard`, `LabelCard`, `EntityCard`, `MomentCard`, `LinkCard`, `SecretCard`, `SkeletonCard`, `DashboardCard`). Each is a `CardPanel` filled with `CardCap`, `CardByline` and `CardFoot`, with its logic from `useElementCard` (`composables/useElementCard.js`, described in `dashboard/doc/ui/state.md`).

### `ElementCard` (the dispatcher)

| Prop | Default | Meaning |
|---|---|---|
| `address` | `''` | The element's address. |
| `element` | null | An already-loaded element object. |
| `item` | null | A feed item. Given, the card is a post card and nothing is fetched. |
| `label` | `''` | A display name override. |
| `stretch` | false | With `fill`, lets a kind that does not normally fill take the host's height. |
| `threadOn`, `threadHost`, `thread`, `windowHost`, `fill` | | `CARD_PROPS`, passed through to the kind's card. |

Emits `CARD_EMITS` (`select`, `thread`, `pins-changed`) and `resolved` with `{ kind, fills }` once the shape is known.

- Resolves with `resolveElementShape`. For a post reached by address it also reads the feed row (`feedService.getPublic` with the hash) so the post card gets the same item the feed gives it.
- Label and dashboard cards are the filling kinds (`fills` true).
- It provides a render budget (`provideRenderDepth`) of `DEPTH_DEFAULT` when no ancestor provided one.
- A `locked` shape renders `LockedChip`; an unknown one `InfoChip`.

`CARD_PROPS`:

| Prop | Meaning |
|---|---|
| `threadOn` | Which thread tab is lit: `comments`, `forks` or null. |
| `threadHost` | True when the host shows the thread itself; a stat click then emits `thread` instead of opening a composer or window. |
| `thread` | Totals `{ comments, forks }` the host already has; `false` hides the stats; null lets the card read them. |
| `windowHost` | True inside a window: opening the element emits `select` instead of spawning another window. |
| `fill` | The card takes its host's full height. |

### `CardPanel`

Props: `kind` (required), `address`, `open` (lit: the element's window is open), `pitFit` (the pit grows with its content), `fill`, `translate` (the card has a translate key: a `TranslateLine` is mounted between byline and pit). Slots, top to bottom: `cap`, `byline`, `pit` (the content), `foot`, `storey` (an extra floor under the foot).

- Root: `article.element-card` with `element-card--<kind>`, `is-open`, `is-fill`, and `data-element` set to the address. Colours arrive as `--card-accent` and `--card-ink`.
- Provides `cardShare(address)`: opens the `ConversationPicker` dialog to share that address to a conversation. `useElementCard` injects it.
- When an ancestor provides `cardAgentSeat` and the address is a node, an `AgentSeat` row is mounted above the hairline.
- `inheritAttrs` is false.

### `CardCap`

| Prop | Meaning |
|---|---|
| `kind` | Required. Colours and default icon. |
| `origins` | Rows `{ word, relation, kind, id, path, display }` (`relation: true` marks a comment's parent or a fork's source) drawn before the title as "word chip ::" (for example a comment's parent). |
| `icons`, `iconsTitle` | Icons inside the title pill; default is the kind icon. |
| `title`, `titleTip`, `titleClass` | The title pill's text, tooltip, classes. |
| `titleDoor` | True makes the pill a button that emits `title`. |
| `titleOn` | The pill's lit state. |
| `acts` | Action buttons `{ key, icon, title, on, disabled, hidden, cls, onClick }`, or `{ key, is, props, hidden }` for an act that is a component of its own (`translateAct`). |

Emits `title`. Slot: `main-end`. The action objects come ready-made from `useElementCard` (`openAct`, `shareAct`, `skeletonAct`, `pinAct`, `trashAct`, `translateAct`).

### `CardByline`

Props: `author` (the entity object, with `affiliations`), `madeBy`, `when` (the moment), `labels`, `address`. Slots: `who`, `when`, `row1-end`, `rail`, `rail-end`.

A two-by-two grid: the author pill (face, name, one seat per organization with its role badges) spans both rows on the left; the moment sits top right; the label rail (`LabelBundleRail`, plus `RelatedEntitiesStrip` and `SuggestionStrip` for the address) bottom right. A role badge opens the member's skeleton (`orgService.memberSkeleton` then `spawnRef`), or the organization's entity window when that fails.

### `CardFoot`

Props: `kind` (required), `id`, `path`, `address`, `lead` (action objects, drawn first), `stats` (`{ key, icon, n, title, door, on, hidden }`), `endClass`. Emits `stat` with the key of a clicked door stat. Slots: `chip` (default: a `MicroChip` for the element), `end`. The copy button copies `address`, else `path`.

## Flyout windows

A flyout window (also "viewer") is a floating window showing one element. All of them are entries of `useFlyoutViewersStore().viewers`; nothing mounts an `ElementFlyout` directly.

### Opening one

| Call | Opens |
|---|---|
| `openInSideViewer(target)` | The side viewer on the feed page when one is mounted; otherwise a floating window. The default door for a click on an element. |
| `store.spawn(target, opts)` | A floating window, unless the click came from inside the side viewer (then it navigates the side viewer). Pass `{ flyout: true }` to force a window. |
| `store.spawnRef(address, opts)` | The same for an address. |
| `store.spawnNode(node)`, `store.spawnPost(item)`, `store.spawnEntity(entity)`, `store.spawnElement(address, summary)` | The same for an object already in hand. |
| `openAuthInSideViewer({ reason, counter })` | The sign-in window. |

Targets: `{ kind: 'ref', ref }`, `{ kind: 'node', node }`, `{ kind: 'post', item }`, `{ kind: 'entity', entity }`, `{ kind: 'element', address, summary }`, `{ kind: 'auth', reason, counter }`. Spawning a target that is already open focuses (and un-minimizes) the existing window instead of adding one. The store is detailed in `dashboard/doc/ui/state.md`.

### `ElementFlyout`

Props: `viewerId` (required). Emits `pins-changed`.

Anatomy: `.element-flyout` holds the bar (`.dock-bar`, with the red / yellow / green `.traffic` dots: close, minimize to the top rail, maximize), a slim `FriezeBar`, the well, optional typing and comment sections, and the foot.

What the well shows (`showing`):

| Value | When | Content |
|---|---|---|
| `auth` | the target kind is `auth` | `AuthForm` |
| `post` | element face of a post target | `FeedStream` with `embed-item` |
| `node`, `entity`, `element` | element face of those targets | `ElementCard` with `fill`, `stretch`, `window-host` (a dashboard target mounts `DashboardCard` directly) |
| `lane` | element face of a browsing-history skeleton | `SkeletonTable` |
| `skeleton` | the skeleton face, or a target with no element face | `SkeletonTable`, enriched |

The view (`element` or `skeleton`) is stored per viewer (`setView`). The swap button in the bar switches faces when the target has both. In the skeleton face a `TranslateKey` stands before the layout button when the grid holds text, and a layout button switches the grid between vertical and horizontal; the choice is kept in `localStorage` under `pathos_skeleton_layout`.

Foot actions, each shown only when it applies: open the element's page, copy a link, copy the pathchain path, pin, throw into the bin (`data-testid="trash-key"`), and for a skeleton target: comment, fork, share to a conversation, seal a version, list sealed versions. Votes show for node, post and skeleton targets.

Geometry:

- Free windows are dragged by the bar and resized by eight handles (`HANDLES`); the logic is `useMediaWindowGestures`. The rectangle is kept in the store (`setRect`) and clamped to the viewport.
- On desktop, dragging the bar onto the top rail docks the window: it hangs from the rail with five handles (`DOCKED_HANDLES`), its rectangle comes from `dockedRectOf` (`composables/useTopDock.js`), and pulling its bar more than `UNDOCK_PX` below the rail frees it. Docking is disabled on a phone.
- The initial rectangle is the arena from `useMediaArena`: the right half of the window on desktop; on a phone a sheet as wide as the window minus `--phone-feed-reserve`.
- Z-order comes from `useWindowsStore().zOf('flyout:<id>')`; a pointer down anywhere on the window focuses it.
- A typing trace section appears under the well for node, skeleton and post addresses that have one.

### `ElementFlyoutHost`

Emits `pins-changed`. Mounted once by `layouts/MainLayout.vue`; see `dashboard/doc/ui/shell.md` for what else it installs.

## `EmbedFrame`

Props: `embed` (required descriptor), `caption` (true), `rimmed` (false). Emits `unavailable`. Slot: `cap-end`.

The descriptor is produced by the API (on a node as `node.embed`, or from `POST /api/embeds/resolve`). No component builds an embed URL. Fields read: `src`, `title`, `allow`, `aspect` (default `16 / 9`), `provider`, `icon`, `url`, `mode`, `kind`, `doc`, `height`, `heights`, `radius`, `width`.

| Shape | Condition | Rendering |
|---|---|---|
| plain | default | an `iframe` at `src` in a box of the descriptor's aspect |
| page | `mode` is `page` | a taller, page-like box |
| card | `mode` is `card` and the descriptor lists `heights` (or one `height`) | the provider's card at one of those fixed heights; in a tight host the frame is zoomed down, by at most a fifth (`CARD_SHRINK_FLOOR`) |
| fit | `mode` is `fit`, with the same height list as a starting size | the box takes the size the provider's page reports in a window message |
| html | `kind` is `html` and `doc` is set | a stored copy of a web page: the HTML is read with `nodeService.getPage(doc)` and mounted through `srcdoc` in a sandboxed `iframe`, with its own back / forward bar; a link clicked inside is fetched with `nodeService.visitFromPage` |

- The root stops and prevents clicks, because minis around it are doors and a click on a player must not open the panel.
- `rimmed` draws a thin rule and shadow (`--embed-rule`, `--embed-rule-w`, `--embed-shadow`).
- A provider that draws its own rounded corner declares `radius`; the frame then clips to it.

## Translation

A reader asks one of the two agents for a post, a text node or a populated skeleton in another language. The state is `useTranslation` (`dashboard/doc/ui/state.md`): one per address, so a card, the side viewer and a window of the same element always agree. The API is `api/doc/api/translation.md`.

| Where | The key | The line |
|---|---|---|
| Post card (`FeedStream`, feed and embed) | cap, after edit and before share | over the pit |
| `NodeCard`, `SkeletonCard`, `PostCard` | `translateAct` in the cap | `CardPanel` with `translate` |
| Side viewer's skeleton face | the card's cap above it | top of `SideSkeletonFace` |
| Window's skeleton face | the bar, before the layout button | top of the grid |

Minis, micros and nanos have none. A schema, a file, a link and a node's surround have none.

- **`TranslateKey`** — props `address` (required), `kind`, `bar` (sits in a window's bar), `obs`. `data-look` is `idle`, `ready`, `working`, `shown` or `failed`. A press shows a finished translation at once, free; without one it opens the panel. Every later press opens the panel. Nothing is requested before the first press. The key holds the live region that says the result; `aria-expanded` follows the panel, and closing it gives the focus back.
- **`TranslatePanel`** — `data-view` is the `view` of `useTranslation`. It names one way to pay, DOG with the balance or the person's own key; when both exist a link swaps them. Where nothing can pay, the act opens the identity window at the key well (`identity.openAt('agent-key')`), if the server takes keys.
- **`TranslateLine`** — props `address`, `kind`. Draws nothing until this reader has a translation, a failed run or a text that was already in the language. Showing the original and the translation again makes no request.

The translated text is laid over the drawing only. `translatedOf(address)` answers `{ fields, lang }` or null, and a card draws `translated?.fields.CONTENT ?? body` through the component it always uses, with `lang` on it. Rows, stores, copy, share, pin, fork and window targets keep the original. The edit door calls `showOriginal(address)` first, and a grid cannot be edited while it shows a translation.

With translations off on the server, the first press hides every key for the session.

`node test/translate-key.mjs` witnesses all of it in a browser with the API's answers played by the script; `node test/overlay-walk.mjs` covers the overlay.

## Authoring and layout helpers

### `LinkCatchList`

Props: `catches` (rows from `useLinkCatch`). Emits `add`, `use`, `dismiss` with the row. A new link or file glows in neon teal and offers to add it; one the author already has glows too and offers to use the existing node; an element recognised by its address glows in the neon of its kind (`neonFor` in `dashboard/src/utils/kinds.js`).

### `HeldElsewhere`

Props: `held` (`{ reason }`), `retry`. Emits `retry`. Reasons with their own sentence: `revoked`, `unreachable`, `checksum`, `missing`, `unlinked`. Test ids: `held-elsewhere`, `held-elsewhere-retry`.

### `TalaveraToggle`

Props: `modelValue` (Boolean), `label` (default `manual`), `title`. Emits `update:modelValue`.

## Access

Elements are private unless shared. A summary read says `locked` for an element the reader may not open, and the side viewer shows the banner.

| Component | Props / emits | Use |
|---|---|---|
| `AccessDeniedBanner` | `address`; emits `sent` | In place of the element. It checks `accessService.status(address)` so a viewer who already asked sees that, not the button again. |
| `RequestAccessPanel` | `address` (required); emits `sent` | The form itself: an optional message, sent with `accessService.request`. Used by the banner and inside the menus of `LockedChip` and a locked `InfoChip`. |
| `AccessContractPanel` | `address` (required); emits `changed` | For the owner: lists the entries from `accessService.status` and revokes one with `accessService.revoke`. |

## Provenance and integrity

- `ProvenanceBadge` (prop `refPath`): calls `verifyService.verify(refPath)` and shows `verifying`, `verified`, `unsigned` or `invalid`; it hides itself for an address that cannot be verified or has no verdict. Clicking a verified badge downloads the proof bundle (`verifyService.downloadBundle`). It shows `HashInspection` for the reasoning.
- `HashInspection` (props `inspection`, `checks`, `hash`): a summary sentence, then, for a derivable hash, the recomputation and whether it held.

## Traps

- Open elements through the store functions above. A second mount of `ElementFlyout` or a hand-rolled window escapes persistence, z-order and the navigation trail.
- A component inside a window must not spawn a window for its own element: check `windowHost` and emit `select`.
- Never add another `iframe`. Extend the embed descriptor on the API side and let `EmbedFrame` render it.
- A card host that shows the thread itself must pass `thread-host`; otherwise a click on the comment stat opens an inline composer and a click on the fork stat opens a window.
- `CardPanel` and `MiniPanel` set `inheritAttrs` false: a class put on the kind's card lands where that card binds `$attrs`, not automatically on the root.
- Corners nest: an inner box is never rounder than its container. Take radii from the tokens the frame publishes rather than a literal.
