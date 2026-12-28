# Nodes, paths, links, moments, secrets and the file tree — components

This pack covers every file in `dashboard/src/components/` under `nodes/`, `paths/`, `links/`, `moments/`, `secrets/` and `files/`: roles, contracts, the display rules the code enforces, and the traps. Read it before changing how node content (text, media, embeds) is shown, how a path is laid out, or the file-tree page. The shared grammar (chip, info, mini, card, window; the card contract; doors; the render budget) is in `dashboard/doc/ui/element-family.md`. The window chrome and the side viewer are in `dashboard/doc/ui/viewers.md`.

Paths are relative to `dashboard/src/components/` unless they start with `dashboard/`.

## Nodes

A node is one piece of content: a text note, an uploaded file, or a link. A file node carries a `file` object (`kind` = `text`, `image`, `video`, `audio` or `binary`; `ext`, `url`, `address`, `exists`); a link the platform can show inline carries an `embed` descriptor.

### Files

| Path | Role |
|---|---|
| `nodes/NodeMicro.vue` | The node chip (micro wrapper, `kind="nodes"`). |
| `nodes/NodeInfo.vue` | Info-tier wrapper with `kind="nodes"`. |
| `nodes/NodeMini.vue` | The node mini: the way a node appears quoted anywhere, including a `![[pathos:nodes/…]]` embed in a post. |
| `nodes/NodeCard.vue` | The node card: full content in the pit, with edit, share, pin, trash, skeleton and open acts. |
| `nodes/NodeContentViewer.vue` | Renders a node's content in one of three modes (`full`, `excerpt`, `thumb`). |
| `nodes/NodeRefAuto.vue` | A node reference that decides its own size: chip for text, mini for media and embeds. |
| `nodes/NoteEditor.vue` | The platform's markdown editor (live and raw layouts). |
| `nodes/CommentItem.vue` | One comment row on the node page, with votes. |
| `nodes/NodeForkItem.vue` | One fork row in a node's fork tree; expands into that fork's own forks. |
| `nodes/ForkConfirmPanel.vue` | The "fork this?" confirmation panel, shared by node, post and side-viewer fork flows. |
| `nodes/ForkCard.vue` | A small card for one fork (hash link and facts). Imported by no other file. |
| `nodes/OriginPanel.vue` | A panel showing what a node was forked from or is a comment on. Imported by no other file. |

### Contracts

**`NodeMini`** — props `node` (required; the row as the API returns it), `to`, `raw`. The body is the first that applies:

| Condition | Body |
|---|---|
| the node has an `embed` | `shared/EmbedFrame.vue`, no caption, rimmed |
| the file is held on another storage and not reachable | `shared/HeldElsewhere.vue` |
| image file | `<img>` |
| video file | `<video controls preload="metadata">` |
| audio file | `<audio controls>` at 32px |
| binary file | a `.ext file` line |
| `raw` and there is text | the source as monospace text, capped by `--node-source-max-h` |
| there is text | the excerpt through `shared/MarkdownBody.vue` in `plain` mode, 400 characters, references at tier `auto` |
| `content_withheld` | a "body withheld — integrity check failed" notice that opens the integrity report |
| otherwise | `(no content)` |

A foot line appears only for a link or embed: provider and URL, the URL an external link.

The open corner spawns a window with `spawnNode`. A mini whose excerpt contains block embeds and whose render budget allows them drops its `to` route so the nested minis stay clickable.

**`NodeContentViewer`** — props `node` (required), `mode` (`full` default, `excerpt`, `thumb`), `refDisplay` (default `info`), `excerptMax` (default 140). In `full` mode: a markdown file (`ext` `md`) goes through `MarkdownBody`; other text is a `<pre>`; image, video and audio use native elements; a `.keys` file (a typing trace) mounts `typing/TypingReadable.vue` around a download link; any other file is a download link with its size (`formatBytes`). A link node draws its embed, when it has one, above the plain link. A file whose `exists` is false prints a "missing on disk" line under the content.

**`NodeCard`** — props `node` (required) plus `CARD_PROPS`. The pit uses `NodeContentViewer` for figures and links and `MarkdownBody` (`ref-display="auto"`) for text. The foot shows up and down vote tallies when the row carries `votes`.

**`NodeRefAuto`** — props `address`, `label`; emits `upgrade` when it switches from chip to mini (the host then widens the slot). The test is `isShowableNode` in `dashboard/src/utils/showable.js`: an `embed`, or a file whose kind is in `MEDIA_FILE_KINDS`.

**`NoteEditor`** — props `modelValue`, `showSave` (default true), `saving`, `initialMode` (default `live`), `height` (default `520px`). Emits `update:modelValue`, `save`, `insert-skeleton`. Parents call its `insertText(text)` method through a template ref to drop a reference token at the caret.

- Two layouts. `live` renders the document block by block through `MarkdownBody` and opens one block at a time as an editable source; `raw` is a plain textarea over the whole source. The choice is stored under `pathos_note_layout`.
- The document is cut into blocks and re-joined by `splitBlocks` / `joinBlocks` in `dashboard/src/utils/markdownBlocks.js`; the value emitted is always the full markdown string.
- It registers itself with the typing recorder (`registerTypingAdapter`), so keystrokes in either layout are attributed to one stream.

**`ForkConfirmPanel`** — props `kind` (default `'post'`, used in the wording), `loading`. Emits `cancel`, `confirm`.

**`CommentItem`** — prop `comment` (required). Votes through `nodeInteractionService.vote` / `unvote`. **`NodeForkItem`** — props `fork` (required), `depth`; children through `nodeInteractionService.getForks`.

### Display rules for node content

- Read a node's text with `bodyOf` (and `excerptOf`, `heldOf`) from `dashboard/src/utils/nodeContent.js`, never from `node.content` directly: for a file node `content` holds an address, not the text.
- Media height is budgeted by the surface, not by the medium. The surface sets `--media-max-h`; a medium inside a mini that is itself inside another mini subtracts `--media-nest-h`, which `useNestedMediaBudget` measures from the surrounding `.mini-panel` chrome. The image and video rule is `max-height: max(60px, calc(var(--media-max-h, 180px) - var(--media-nest-h, 0px)))`.
- A mini holding an embed, image, video or audio is "bare": `shared/MiniPanel.vue` drops the inner well so the medium sits directly in the panel.
- Every iframe on the platform is drawn by `shared/EmbedFrame.vue` from the node's `embed` descriptor. No node component builds an embed URL.
- Video and audio wrappers stop the click (`@click.stop.prevent`) so using the player does not open the side viewer.

## Paths and links

A path is an ordered chain of links; each link points at one target element and at the next link. Walking a path yields `steps`, each `{ link, target }`.

### Files

| Path | Role |
|---|---|
| `paths/PathMicro.vue` | The path chip. |
| `paths/PathInfo.vue` | Info-tier wrapper with `kind="paths"`. |
| `paths/PathMini.vue` | The path mini: head with mode and layout switches, the lane as body, a members foot. |
| `paths/PathCard.vue` | The path card: the lane at the pit's height, mode and layout as cap acts. |
| `paths/PathLane.vue` | The lane itself: bond · member · bond · member along one axis. |
| `paths/PathLinkConnector.vue` | The connector the path page draws between two members: the link's hash and its prev / next references. |
| `links/LinkMicro.vue` | The link chip. |
| `links/LinkInfo.vue` | Info-tier wrapper with `kind="links"`. Imported by no other file. |
| `links/LinkMini.vue` | The link mini: `link #N → kind #M`, the target as a chip, the chain position in the foot. |
| `links/LinkCard.vue` | The link card: the neighbours (prev ← this → next), the path it belongs to, the target drawn as its mini. |

### Contracts

**`PathLane`** — props `steps`, `layout` (`vertical` default, or `horizontal`), `mode` (`enriched` default, or `reference`), `depth`, `visited`, `self` (this path's own address, added to `visited` for children), `readonly`, `removable`, `restAtEnd`. Emits `remove(step)`. Slot `tail` (after the last member).

For each step it draws a bond (a rail with the link's collapsed chip riding it) and then the member:

| Condition, in order | Member is drawn as |
|---|---|
| the target is locked | `shared/LockedChip.vue` |
| the member's address is in `visited` | a dense `shared/InfoChip.vue` ("already open above") |
| `enriched` mode, a resolved row, among the last `ENRICH_MAX` (24) shown, budget not exhausted | its mini: `PathMini` for a path, `skeletons/SkeletonMini.vue` for a non-post skeleton, `shared/ElementMini.vue` otherwise |
| otherwise | its `shared/MicroChip.vue` |

It shows at most `SHOW_MAX` (200) steps and a "+N more" button that reveals the next 200. With `restAtEnd` and a horizontal layout the lane scrolls itself to its end and keeps it there while members finish loading.

**`PathMini`** — props `path` (a row), `steps` (pre-walked; skips the read), `refOrId` (an address, hash or id to resolve), `labels`, `to`, `layout`, `mode`, `depth`, `visited`, `readonly`, `removable`, `restAtEnd`. Emits `remove`, `resolved(row)`. Slot `tail`.

- Without `steps` it walks the path itself (`pathService.byHash` or `pathService.byId`, forward) in windows of `PATH_PREVIEW` (24) and loads the next window on demand.
- The two switches are stored per browser: `pathos_path_layout` and `pathos_path_mode`. They are read and written only by a top-level mini (`depth` 0) whose host did not pass `layout` / `mode`; a nested mini starts vertical and in `reference` mode.
- The open corner spawns a window with `spawnRef`.

**`PathCard`** — props `path` (required), `steps`, plus `CARD_PROPS`. It reads and writes the same two preference keys as the mini.

**`LinkMini`** — props `link` (required), `target`, `parentPath`, `to`. Chain position is derived from `prev_id` / `next_id`: sole link, chain head, chain tail or mid-chain. **`LinkCard`** — props `link` (required), `target`, `parentPath`, `prev`, `next`, `owner`, `moment`, plus `CARD_PROPS`.

**`PathLinkConnector`** — prop `link`. Hashes whose kind has a viewer are links (`shared/HashLink.vue`); others are plain monospace text.

### Display rules

- Lane colours come from `--path-lane-bond`, `--path-lane-ink` and `--path-lane-rule`, each falling back to `--path-bond`, `--path-ink`, `--path-rule`. `PathMini` maps `--path-mini-bond` and `--path-mini-max-h` onto the lane's variables.
- A top-level vertical lane is capped at `--path-lane-max-h` (default 360px) and scrolls; a nested lane (`is-nested`) has no cap and no scroller of its own.
- In a horizontal lane an enriched member is `--path-lane-item-w` wide (default 300px, at most 82% of the lane).
- A post target's address prefix is `skeletons`: the lane's prefix map sends both `skeleton` and `post` there.

### Traps

- Pass `self` (the path's address) to a lane you mount yourself; without it a path that contains itself is not caught on the first level.
- Passing `layout` or `mode` to `PathMini` makes it controlled: the switches still flip the view, but nothing is saved to the browser.
- `PathLane` loads `PathMini`, `ElementMini` and `SkeletonMini` as async components because they import each other; importing them statically creates a circular import.

## Moments

A moment is a timestamp minted on the chain, optionally with a place (latitude, longitude, city, country). All client-side moment formatting is in UTC.

| Path | Role |
|---|---|
| `moments/MomentMicro.vue` | The moment chip. |
| `moments/MomentInfo.vue` | The moment info line: formats date, time and place from a row (`moment`, `human`) or resolves by `momentId`. |
| `moments/MomentMini.vue` | The moment mini: date and time as the name, the world map (or the raw UTC stamp when there is no place) as body, place and age in the foot. |
| `moments/MomentCard.vue` | The moment card: the map at figure size, the facts, and the elements minted at this moment as chips. |
| `moments/MomentFace.vue` | The moment page's whole face, mounted by `dashboard/src/pages/MomentViewerPage.vue`. |
| `moments/MomentWorldMap.vue` | The dotted world map with one pin. |
| `moments/worldDots.js` | The generated land grid the map draws: 120 columns by 60 rows of 3° cells, `#` for land. Exports the rows and `COLS`, `ROWS`. |

Contracts:

- **`MomentMini`** — props `moment` (required), `human`, `to`. **`MomentCard`** — props `moment` (required), `human`, plus `CARD_PROPS`; reads the minted elements with `momentService.items` (`GET /api/moments/:id/items`). A moment card's cap acts are share, the skeleton door and open.
- **`MomentFace`** — prop `id` (a database id or a hash; it picks `momentService.get` or `momentService.getByHash`). Emits `loaded` with the read. Its two-column layout switches on the width of its own box (a container query), not the viewport.
- **`MomentWorldMap`** — props `lat`, `lon`, `city`, `country`, `place`. The pin is placed by a plain equirectangular projection; coordinates that are not finite, or exactly 0,0, draw no pin. The caption prefers `city, country`.

## Secrets

A secret here is an invite secret: minted by an owner, consumed by the entity that registered with it. The components only ever receive the sanitized row (no hash of the secret's password).

| Path | Role |
|---|---|
| `secrets/SecretMicro.vue` | The secret chip. |
| `secrets/SecretInfo.vue` | Info-tier wrapper with `kind="secrets"`. |
| `secrets/SecretMini.vue` | The secret mini: state (`open invitation` or `consumed`, by `used_at`), owner → receiver, minted / consumed ages in the foot. |
| `secrets/SecretCard.vue` | The secret card: the same facts in full; cap acts are share, the skeleton door and open. |

`SecretMini` props: `secret` (required), `owner`, `receiver`, `to`. `SecretCard` props: `secret` (required), `owner`, `receiver`, plus `CARD_PROPS`.

## The file tree

The file-tree page (`dashboard/src/pages/FileTreePage.vue`) shows the on-disk pathchain as folders per kind with one leaf per element.

| Path | Role |
|---|---|
| `files/FileTreeNode.vue` | One recursive row: a folder (lazy children) or an element leaf with two inline dropdowns, the mini preview and the decoded content. |
| `files/DecodedContentInline.vue` | The decoded view under a leaf: the element's decoded JSON beside its protobuf schema, height-capped. |
| `files/JsonView.vue` | Root wrapper of the JSON renderer. |
| `files/JsonNode.vue` | Recursive JSON value renderer with collapse; a string that parses as an element address becomes a `RefChip`. |
| `files/RefChip.vue` | A micro chip that, when clicked, reveals the referenced element inside the tree instead of opening a viewer. |
| `files/FileContractBadge.vue` | The contract badge on the node page: asks the API to verify the sealed container behind a file node. |

Contracts:

- **`FileTreeNode`** — props `node` (required; a folder has a `children` array), `depth`. Folder contents come from `fileService.listFolder`; a leaf's mini is resolved through the kind's own service. It injects `treeNav`, which the page provides, for scroll-to and auto-expand.
- **`DecodedContentInline`** — prop `node` (required). Reads `fileService.decode` and `fileService.getProto`.
- **`JsonView`** — prop `value`. **`JsonNode`** — props `value`, `depth`. Address detection uses `parseRef`.
- **`RefChip`** — prop `address` (required). It mounts `shared/MicroChip.vue` with its own click handling and calls into `treeNav`; outside a tree that provides `treeNav` the click does nothing useful.
- **`FileContractBadge`** — prop `file` (required). Calls `uploadService.verify`. A transport failure hides the badge: no verdict is shown rather than a wrong one.
