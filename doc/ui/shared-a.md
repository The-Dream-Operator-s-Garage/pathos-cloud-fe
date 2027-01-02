# Shared components A: markdown, chips and the mini family

This pack covers the pieces of `components/shared` that render a reference to an element at small sizes: `MarkdownBody`, the chips (`MicroChip`, `InfoChip`, `RefMicro`, `LockedChip`, `HashLink` and friends) and the base of the mini panels (`MiniPanel`, `MiniHead`, `MiniFoot`, `ElementMini`). Read it before rendering markdown, an element reference or a preview panel anywhere. Cards, flyout windows, embeds and the access and integrity surfaces are in `dashboard/doc/ui/shared-b.md`.

Paths are relative to `dashboard/src/`.

Vocabulary used below:

- **Element**: anything with a pathchain address. Kinds: node, post, skeleton, label, path, link, moment, secret, entity, dashboard.
- **Address**: `<prefix>/<hash>`, for example `nodes/<64 hex>`. The prefix is the plural kind folder.
- **Kind metadata**: `kindFor(prefixOrKind)` in `utils/kinds.js` returns `{ kind, icon, color, ink, route }`. Every component here colours itself from `color` (the accent) and `ink` (the deep tone) and never hard-codes a kind colour.
- **Tiers**: an element reference renders at one of three sizes. Micro is a one-line chip, info is a two-line chip, mini is a preview panel. The card (full size) is in pack B.

## Files

| Path | Role |
|---|---|
| `components/shared/MarkdownBody.vue` | The only markdown renderer: marked, sanitized, math typeset, pathos references replaced by live chips or minis. |
| `components/shared/MicroChip.vue` | The one-line element chip: kind icon, type word, hash, integrity dot, open-in-window button. |
| `components/shared/InfoChip.vue` | The two-line chip: resolves an address to a title and a secondary line. |
| `components/shared/RefMicro.vue` | A `MicroChip` for a bare address: resolves the summary first, falls back to `LockedChip`. |
| `components/shared/LockedChip.vue` | The chip of an element the viewer may not read; opens the request-access panel. |
| `components/shared/HashLink.vue` | A short mono hash that routes to the element's page when it knows the row id. |
| `components/shared/SkeletonRefLinks.vue` | Two text links for a skeleton id: its structure page and its post page. |
| `components/shared/MadeByChip.vue` | A small mark saying who made a piece of content when it is not an original (alter ego, agent, ghost). |
| `components/shared/SiteIcon.vue` | A web site's icon for a host or URL, with a brand glyph and a globe as fallbacks. |
| `components/shared/MiniPanel.vue` | The frame every mini panel is built on: head, label strip, body well, foot; opens the side viewer on press. |
| `components/shared/MiniHead.vue` | The one-row head of a mini: chip, copy, name, switches, labels toggle, pin, trash, open. |
| `components/shared/MiniFoot.vue` | The foot line of a mini: kind glyph, a dotted list of facts, optional votes. |
| `components/shared/MiniLabelStrip.vue` | The scrolling strip of label bundles under a mini's head. |
| `components/shared/MiniVotes.vue` | Thumbs up / down with counts for a skeleton id. |
| `components/shared/MiniVotesScope.vue` | A renderless wrapper that switches votes on for every `MiniFoot` below it. |
| `components/shared/ElementMini.vue` | The dispatcher: given an address or an element object, mounts the mini of the right kind. |

## `MarkdownBody`

The project rule is that markdown renders only through this component.

| Prop | Type, default | Meaning |
|---|---|---|
| `text` | String, `''` | The markdown source. |
| `refDisplay` | `info` (default), `mini`, `micro`, `auto` | The tier for a reference whose author stated no preference. |
| `breaks` | Boolean, true | Single newlines become line breaks. |
| `plainRefs` | Boolean, false | Leave reference syntax as literal text (no chips). |
| `plain` | Boolean, false | Render a plain-text excerpt instead of markdown, keeping references as chips. |
| `editableRefs` | Boolean, false | Each reference carries the editor's controls (mini, pill, remove). |
| `maxChars` | Number, 0 | With `plain`: the excerpt length. |

No events, no slots.

Pipeline, in order:

1. `extractMath` (`utils/mathBlocks.js`) lifts formulas out: `$$ … $$` and fenced `math` blocks are display math, `$ … $` is inline. KaTeX is imported only when a body contains math.
2. `extractPathosRefs` (`utils/pathosRefs.js`) replaces each reference with an inert placeholder carrying `data-pathos-ref`.
3. `marked.parse` with GitHub-flavoured markdown.
4. `DOMPurify.sanitize`.
5. `renderMath` fills the math placeholders.
7. After the HTML is in the DOM, each placeholder gets a component through a `teleport`.

Reference syntax (`PATHOS_REF_RE`):

```
[[pathos:<prefix>/<hash>]]            a reference, display left to the surface
[[pathos:<prefix>/<hash>|Label]]      the same with a custom label
![[pathos:<prefix>/<hash>]]           always a mini panel (block embed)
-[[pathos:<prefix>/<hash>]]           always a micro chip
```

The prefix must be a key of `KINDS`; the hash is 32 to 64 hex characters. A reference inside inline code or a fenced block stays literal. So does math inside code.

Which component a placeholder gets (`tierOf`):

| Condition, first match wins | Component |
|---|---|
| The render budget is exhausted | `RefMicro` |
| `plain` and no budget was provided by an ancestor | `RefMicro` |
| The author wrote `!` | `ElementMini` |
| The author wrote `-` | `RefMicro` |
| `refDisplay` is `mini` | `ElementMini` |
| `refDisplay` is `auto` and the prefix is `nodes` | `NodeRefAuto` (`components/nodes/NodeRefAuto.vue`): starts as a chip and upgrades itself to a mini when the node is an embeddable link or a media file |
| `refDisplay` is `auto` (other kinds) or `micro` | `RefMicro` |
| otherwise (`info`) | `InfoChip`, dense |

The render budget is the nesting limit described in `dashboard/doc/ui/state.md` (`composables/useRenderDepth.js`). It is what stops a post that embeds a post that embeds a post from recursing: at depth zero every reference is a micro chip.

Root classes: `.markdown-body`, plus `has-mini-refs` when `refDisplay` is `mini` and `markdown-body--plain` with `plain`.

## The chips

### `MicroChip`

The smallest element reference. It is one object: a `span` that acts as a button.

| Prop | Default | Meaning |
|---|---|---|
| `kind` | `unknown` | A kind or prefix; picks icon and colours. |
| `id` | null | The row id, when known. |
| `path` | `''` | The address; the hash is taken from it. |
| `hashStr` | `''` | The hash alone, when there is no address. |
| `display` | `''` | Text shown instead of the hash (a name). |
| `collapsed` | false | Icon plus the first six hash digits; no type word. |
| `dense` | false | Tighter, no separator, no open button. |
| `showType`, `typeLabel`, `typeIcon` | true, `''`, `''` | The type word: shown or not, replaced by a word or by an icon. |
| `icon`, `iconSize` | null, `10px` | Override the kind icon and its size. |
| `to` | null | A route; only sets `data-nav-focus` for return focus. |
| `fullAddress` | `''` | The address for the tooltip when `path` is not it. |
| `pioneer` | false | Gold pioneer styling; the chip is treated as an entity. |
| `claimStatus` | null | Adds a status dot and a tooltip line. |
| `integrity` | null | An integrity card `{ status, check, report, proof }`. Without it the chip resolves one itself. |
| `chain` | null | A chain verdict `{ status, origin, expected, actual }` for a value bound to the pathchain. |
| `verify` | true | False stops the chip from resolving integrity on its own. |
| `expand` | true | False removes every door (no click, no open button). |
| `openOnClick` | true | False keeps the open button but makes the body inert. |

No events, no slots.

Behaviour:

- A click (or Enter) opens the element in the side viewer through `openInSideViewer`. The small open button opens a floating window instead (`spawn(target, { flyout: true })`). Both resolve the target the same way: an entity by id; anything else by address, reading the hash from `elementSummary` (`utils/elementSummary.js`) when only an id is known. A `posts` prefix is opened under `skeletons`.
- The chip never navigates the page by itself.
- Integrity dot states: `ok`, `violated`, and `chained` (the chain verdict is ok and the integrity card is not violated). A violated dot with a report routes to `/feed?flyout=<report>`.
- Colours arrive as `--kind-accent` and `--kind-ink` on the root.

### `InfoChip`

Two lines: a primary (title) and a secondary. Renders as a `router-link` when it has a route, otherwise a `span`.

Props: `kind`, `id`, `hashStr`, `address`, `primary`, `label`, `secondary`, `icon`, `to`, `dense`, `pioneer`, `chain`.

- If `primary` is not given and one of `address`, `id`, `hashStr` is, the chip fetches a summary: `refService.summary(address)` or `refService.summaryById(prefix, id)`. That is `GET /api/refs/summary`.
- Line one is `label`, else `primary`, else the resolved primary, else a short hash.
- The route is `to`, else the summary's `route`, else `kindFor(kind).route(id)`.
- A summary with `locked: true` turns the chip into a locked chip: no route, a lock glyph, and a menu holding `RequestAccessPanel`.
- Integrity and claim state come from the summary; the dot behaves as on `MicroChip`.

### `RefMicro`

Props: `address`, `label`. Fetches `refService.summary(address)`, then renders `MicroChip` with the resolved route, pioneer flag, claim status and integrity, or `LockedChip` when the summary is locked. A summary flagged as a dashboard renders with the `dashboards` kind.

### `LockedChip`

Props: `address` (required). A button showing a lock, the kind and the first ten hash digits. Its menu holds `RequestAccessPanel`.

### `HashLink`

Props: `path`, `id`, `kindOverride`, `truncate` (14), `showIcon` (true), `to`. Shows the last segment of `path`, truncated. It is a link only when it has `to`, or both a kind with a route and an `id`; then a click calls `router.push`. Unlike `MicroChip` it navigates the page.

### `SkeletonRefLinks`

Props: `id` (required), `post` (true), `stacked` (false). Two `router-link`s: `/skeletons/<id>` and, with `post`, `/posts/<id>`.

### `MadeByChip`

Props: `kind`. Renders nothing for an empty kind or `original`; otherwise the mark from `MADE_BY` (`utils/madeBy.js`). Carries `data-testid="made-by"`.

### `SiteIcon`

Props: `href`, `host`, `size` (`14px`). Asks `useSiteIconsStore().want(host)` and shows, in order of availability: the site's own icon, a brand glyph from `brandOfHost` (`utils/brandIcons.js`), a globe. `data-state` on the root is `site`, `brand`, `loading` or `none`.

## The mini family base

A mini is the preview panel of one element. Each kind has its own component in its own folder (`NodeMini`, `PostMini`, `LabelMini`, `PathMini`, `EntityMini`, `MomentMini`, `LinkMini`, `SecretMini`, `SkeletonMini`, `DashboardMini`, `TypingBlockMini`); all of them are a `MiniPanel` with a `MiniHead` in the `head` slot and usually a `MiniFoot` in the `foot` slot.

### `ElementMini` (the dispatcher)

Use this, not a kind's mini, whenever the kind is not known in advance.

| Prop | Default | Meaning |
|---|---|---|
| `address` | `''` | The element's address. |
| `element` | null | An already-loaded element object, instead of an address. |
| `label` | `''` | A display name override. |
| `depth`, `visited` | 0, `[]` | Recursion guards passed to `PathMini` and `SkeletonMini`. |
| `fill` | false | Lets a label mini take its host's whole height. |

It calls `resolveElementShape({ address, element })` (`utils/elementShape.js`) and mounts the mini matching `shape.kind`. A `locked` shape renders `LockedChip`; an unknown shape renders `InfoChip`. It also calls `consumeRenderLayer()`: every `ElementMini` spends one level of the render budget for everything inside it.

### `MiniPanel`

| Prop | Default | Meaning |
|---|---|---|
| `to` | null | A route. Makes the whole panel a door (`is-door`, hover state, `data-nav-focus`). |
| `kind` | `''` | Tints the panel: sets `--mini-accent` and `--mini-ink` and the classes `mini-panel--family` and `mini-panel--<kind>`. |
| `element` | null | `{ kind, id, path }` of what the panel shows. Normally left out: `MiniHead` registers it. |
| `labels` | null | Label rows already loaded by the host, to seed the strip. |
| `bodyFit` | false | The body grows with its content instead of capping its height and scrolling. |
| `bare` | false | The body has no well: no background, border or padding (for a single media object). |

Slots: `head` (receives `{ labelCount, labelsHidden, toggleLabels, openSide }`), `body`, `foot`. Without a `head` slot the panel builds a head from `title`, `chips`, `labels` and `hash` slots.

Contract:

- The panel provides `miniPanel` to its descendants: `{ labelCount, labelsHidden, toggleLabels, openSide, register }`. `MiniHead` injects it and calls `register` with the element's identity.
- With an identity, the panel loads the element's labels itself (`requestLabels` / `labelsOf` in `utils/elementLabels.js`) and shows `MiniLabelStrip`, plus `RelatedEntitiesStrip` and `SuggestionStrip`. Whether the strip is hidden is remembered per address (`labelsHidden`, `setLabelsHidden`).
- A press anywhere on a panel with `to` opens the element in the side viewer (`elementTarget` then `openInSideViewer`); it falls back to `router.push(to)` only when no target resolves. The press is ignored when it lands on an inner control (links, buttons, inputs, media, a nested `.mini-panel`), when the event was already prevented, or when the reader is selecting text.
- `inheritAttrs` is false: attributes land on the inner `article.mini-panel`, not on the outer link wrapper.

Design rules in the component's styles:

- The coat is `--mini-coat` with a `--mini-rule` border and `--mini-blur`.
- The body is a well: an inset box with margin `--mini-well-gap`, border `--mini-well-rule` and top radius `--mini-well-r-top`.
- The default body caps its height and scrolls. Use `bodyFit` for content that must show whole.

### `MiniHead`

Renders several sibling elements (no single root), so it must be the direct content of the panel's `head` slot.

| Prop | Default | Meaning |
|---|---|---|
| `kind` | required | Kind or prefix. |
| `id`, `path` | null, `''` | The element's row id and address. |
| `ownerId` | null | The owner's entity id; decides whether the trash key shows. |
| `name`, `nameTitle`, `nameClass` | | The name zone's text, tooltip and extra classes. |
| `label` | `''` | The name a pin, the bin or a window saves, in English, when `name` is drawn in the reader's language; `''` saves `name`. |
| `integrity` | null | Passed to the chip. |
| `copy` | true | True copies the hash from `path`; a string copies that string; false hides the button. |
| `copyTitle` | `''` | Tooltip of the copy button. |
| `switches` | `[]` | Extra buttons: `{ key, icon, title, onClick, cls, disabled, size }`. |
| `openable`, `openTitle`, `onOpen` | true, `''`, null | The open-in-window button; an empty `openTitle` shows the standard tooltip; `onOpen` replaces the default action. |
| `block` | `''` | The BEM block for the second class set; default `<kind>-mini`. |

Slots: `chip` (default: a collapsed `MicroChip`), `name`.

Zones, left to right: chip and copy, name, the host's `switches`, labels toggle (only when the panel has labels), pin (only for pinnable kinds, see `usePin`), trash (only for throwable kinds the viewer owns, see `useTrash`; carries `data-testid="trash-key"`), open.

- Every zone carries two class sets: `mini-head__zone mini-head__zone--<name>` and `<block>__zone <block>__zone--<name>`, so a kind can style its own head without touching the base.
- Clicking the name opens the side viewer; the open button opens a floating window (`spawn(target, { flyout: true })`).

### `MiniFoot`

Props: `kind`, `icon`, `facts` (strings or `{ text, mono, warn, title }`), `title`, `voteId`, `votes`. Empty facts are dropped. `MiniVotes` shows only when `voteId` is set and an ancestor `MiniVotesScope` switched votes on (`useMiniVotes` in `utils/miniVotes.js`).

### `MiniVotes`

Props: `id` (a skeleton id, required), `votes` (`{ up, down, viewer_vote }`, optional). Without `votes` it reads `skeletonService.getVotes(id)`. A click votes optimistically through `skeletonService.vote` / `unvote` and rolls back on failure. Clicks never reach the panel.

### `MiniLabelStrip`

Props: `labels`. A horizontally scrolling `LabelBundleRail`; the classes `has-more-left` and `has-more-right` mark hidden overflow.

## Traps

- Do not build an element link by hand. Use `MicroChip` (opens windows), `InfoChip` (routes), or `ElementMini` (preview). They carry integrity, locking and return focus; a bare `router-link` carries none.
- `MicroChip` opens the side viewer, `HashLink` and `InfoChip` navigate the page. Pick by what the click should do.
- A chip given only an `id` costs one summary request to learn its hash. Pass `path` when you have it.
- Passing `integrity` to a chip stops its own lookup; a list that already has the integrity cards should pass them, and one that does not care should pass `verify` false.
- `MiniPanel` is a flex column. A child that must fill the body needs a definite height from the body, not from the panel.
- A mini inside a mini inside a mini is bounded by the render budget, not by the components. A new surface that hosts minis and wants its own limit must call `provideRenderDepth`.
- `MarkdownBody` output is mounted with `v-html` after sanitizing.
