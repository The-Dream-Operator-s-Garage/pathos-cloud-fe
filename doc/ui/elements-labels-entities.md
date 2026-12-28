# Labels and entities — components

This pack covers every file in `dashboard/src/components/labels/` and `dashboard/src/components/entities/`: what each is for, the contracts other code relies on, and the display rules the code enforces. Read it before changing how a label or an entity (a person, an organization, an agent, an alter-ego) is drawn anywhere. The grammar shared with the other kinds (chip, info, mini, card, window; the card contract; doors) is in `dashboard/doc/ui/element-family.md` and is not repeated here.

Paths are relative to `dashboard/src/components/` unless they start with `dashboard/`.

## Labels

A label is one name in a tree of categories. Its ancestry (root › … › leaf) is called its chain; most label components draw the chain rather than the bare name.

### Files

| Path | Role |
|---|---|
| `labels/LabelMicro.vue` | The label chip with ancestry stepping: chevrons walk the chip up toward the root and back down. |
| `labels/LabelInfo.vue` | Info-tier wrapper over `shared/InfoChip.vue` with `kind="labels"`. |
| `labels/LabelMini.vue` | The label mini: head, a horizontal ancestry slider as body (or the unravel viewer when `unravel` is set), provenance foot. |
| `labels/LabelCard.vue` | The label card: cap with `Child of <parent>`, the label's tree as one plate in the byline, the unravel viewer in the pit. |
| `labels/LabelUnravel.vue` | The unravel viewer: the label as nested squares, with a bar that re-roots the view one parent up. Body of the card and of the filling mini. |
| `labels/LabelSquares.vue` | One square per label, recursive: digging a square carves a pit holding its children as squares. |
| `labels/LabelUsages.vue` | The right-hand panel of the label pages: every element that wears the selected label, grouped by kind, as minis. |
| `labels/LabelBundleRail.vue` | The label rail every card, mini and viewer page mounts: labels grouped into plates by origin. |
| `labels/LabelSlider.vue` | A horizontal scroller of an element's labels (a `LabelBundleRail` with a loading state). Used by the viewer pages and the profile card. |
| `labels/LabelScroll.vue` | A wrapping `LabelBundleRail` for comment rows. |
| `labels/NanoLabelSlider.vue` | Inert vertical stack of label names (`maxHeight` default `64px`). No navigation. Used by the maker's label box. |
| `labels/LabelViewer.vue` | A two-chip slider over one label's chain (parent and child shown, chevrons step the pair). Used by the maker's label box. |
| `labels/LabelChip.vue` | A plain label chip for the label explorer page; with `showAncestors` it reads the chain and prints it. |
| `labels/LabelTree.vue` | A chain-plus-children text tree for one label. Imported by no other file. |
| `labels/LabelTreeMini.vue` | The label picker tree: a search box over the label roots (up to 200), expandable, with "new root". |
| `labels/LabelTreeMiniNode.vue` | One recursive row of `LabelTreeMini`: expand, select, add a child. |
| `labels/LabelMiniMaker.vue` | The small "create a label here" form: create under a parent, fork a foreign tree, or suggest to its owner. |
| `labels/LabelFieldPicker.vue` | A `v-model` field that picks a label through `LabelTreeMini` or creates one through `LabelMiniMaker`. Used by the schema builder. |
| `labels/SuggestionStrip.vue` | The viewer's private row on an element: their private labels and the pending label suggestions, each with accept / discard. |
| `labels/LabelSuggestionTray.vue` | The tray under the uploader and capture docks: one row per fresh upload with the labeling seat's suggestions. |
| `labels/LabelQueueButton.vue` | The navigation bar's labeling-queue button and its popup: jobs, private-tree status, tree-change proposals. |
| `labels/LabelRefactorList.vue` | The list of proposed tree changes inside that popup, each with approve / decline. |

### Contracts

**`LabelBundleRail`** — props `labels` (array of label rows as the API returns them: `{ id, name, chain, system_label, owner, added_by }`), `wrap`, `inert`, `side`. No emits. Grouping is done by `labelBundles` in `dashboard/src/utils/labelBundles.js`:

- a platform label (`system_label`) goes on a plate per root, headed by the `verified` glyph, items shown without the root name;
- a label with an `added_by` card goes on a plate per attacher, headed by that entity's face (`entities/EntityAvatar.vue`, 12px), items shown as full chains;
- other labels go on a plate per tree and tree owner.

`labelPaths` folds a chain that is a prefix of another chain on the same element into the longer one, and sorts the `PATHCHAIN` plumbing root last. With `side` set, a plain click on a label or a face opens the side viewer (`openInSideViewer`) while modified clicks keep the link behaviour; with `inert` set nothing is clickable. Without either, a label is a `router-link` to `/labels/:id`.

**`LabelMicro`** — the micro wrapper props plus `nav` (default true). The first press on the left chevron calls `recoverAncestry` (`dashboard/src/utils/labelChain.js`) once; after that the chip shows the label at the cursor, so its hash and its door follow the cursor.

**`LabelMini`** — props `label` (required), `to`, `unravel`. `shared/ElementMini.vue` passes `unravel` when it is asked to `fill` its host, which is how a label fills a window or the side viewer's face.

**`LabelCard`** — props `label` (required) plus `CARD_PROPS`. It is one of the two "filling" kinds: `shared/ElementCard.vue` reports `fills: true` for it.

**`LabelSquares`** — props `label` (required), `depth`, `selectedId`, `expandIds` (a root → target chain of ids to open on mount), `glass`. Emits `select(label)`. Children are read lazily with `labelService.getChildren`. It injects `labelDigState` when a host provides it (the label explorer page does) to report which squares are open.

**`LabelUnravel`** — prop `label` (required). Recovers the ancestry on mount and mounts `LabelSquares` on the current root.

**`LabelUsages`** — prop `label`. One read, `labelService.getUsages`, then lists entities, nodes and paths as `entities/EntityMini.vue`, `nodes/NodeMini.vue`, `paths/PathMini.vue`, and skeletons as a head-only mini row (chip, name, open corner).

**`LabelTreeMini`** — props `selectedId`, `placeholder`, `refreshKey` (bump to reload), `appendable`. Emits `select(label)`, `created(label)`, `append-foreign(label)`. Reads `labelService.listRoots` and `labelService.search`; creates with `labelService.create`.

**`LabelMiniMaker`** — props `parent`, `canSuggest`. Emits `created`, `forked`, `suggest`. Calls `labelService.create` and `labelService.fork`.

**`LabelFieldPicker`** — props `modelValue` (a label object or null), `placeholder`. Emits `update:modelValue`.

**`SuggestionStrip`** — prop `address`; emits `decided({ accept, suggestion })`. It renders nothing unless the viewer has private labels or pending suggestions on that element. All state comes from `dashboard/src/utils/elementLabels.js` (`requestLabels`, `suggestionsOf`, `decideSuggestion`, `innerOf`, `promoteInner`, `detachInner`). The row is led by a lock glyph: it is the viewer's own and nobody else sees it.

**`LabelSuggestionTray`** — prop `nodeIds` (null = every tracked upload). Reads `useLabelSuggestionsStore` (`dashboard/src/stores/labelSuggestions.js`) and calls its `listen` on setup. Each suggestion is a tiny nested-squares figure; clicking it steps how many ancestors are shown.

**`LabelQueueButton`** — no props. Loads `labelService.jobs`, `labelService.innerStatus` and `labelService.refactors`; turns the private tree on or pauses it with `labelService.enableInner`; asks for a review of the private tree with `labelService.reviewTree`. The lexicon link opens in the side viewer.

**`LabelRefactorList`** — no props; emits `waiting(n)` and `changed`. Reads `GET /api/labels/refactors` through `labelService.refactors` and decides with `labelService.approveRefactor` / `labelService.declineRefactor`.

### Display rules

- Labels are drawn as chains, leaf last; the leaf step carries the class `is-leaf`.
- Label colour is the kind's (`kindFor('labels')`); the rail's own classes are `label-rail`, `element-card__bundle` and `element-card__label`, shared with the card byline so every surface draws the same plate.
- A platform plate is marked `is-platform`, an entity plate `is-entity`, an attacher plate additionally `is-by`.
- `SuggestionStrip` marks a private label `is-inner` and a published one `is-published`.

### Traps

- `LabelSuggestionTray` takes `nodeIds`. The file also defines a small inner render component, `TinySquares`, whose props are `chain` and `out`; those are not the tray's props.
- `labelBundles` needs `chain` on each row to group by tree. A bare `{ id, name }` still draws, as a one-step chain.
- `LabelMicro` with `nav` on changes which label the chip points at as the user steps; pass `nav: false` where the chip must keep pointing at one label.
- `LabelChip`, `LabelMicro`, `LabelMini`, `LabelCard`, `LabelViewer` and `LabelUnravel` each recover the chain themselves. Many of them in one list means many chain reads; prefer `LabelBundleRail` with rows that already carry `chain`.

## Entities

An entity is anything that can own or author elements: a user, a bot, an organization, an alter-ego (a sub-identity), a community. `ENTITY_TYPES` and `ENTITY_TYPE_GLYPH` in `dashboard/src/utils/entityKind.js` map `type_id` 1 to 5 to those words and glyphs. The pioneer (the first entity) is drawn in carved gold with a star wherever it appears. A platonic entity is a person or organization that exists on the platform as a reference only, with nobody logging in as it.

### Files

| Path | Role |
|---|---|
| `entities/EntityMicro.vue` | The entity chip. Shows a resolved name in place of the hash (the `username` prop, else the summary's primary line). |
| `entities/EntityInfo.vue` | Info-tier wrapper with `kind="entities"`; adds `pioneer`. |
| `entities/EntityMini.vue` | The entity mini: face beside the bio, provenance foot. |
| `entities/EntityCard.vue` | The entity card: kind glyph and name in the cap, the entity's own identity in the byline, origin sky in the pit when it fills. |
| `entities/EntityAvatar.vue` | An entity's face as a rounded-square tile. |
| `entities/EntityName.vue` | Inline name (never a bare id or hash), gold with a star for the pioneer. No routing. |
| `entities/EntityProfileCard.vue` | The profile page's main card: identity, profile-skeleton fields, labels, organization badge, platonic notes, backlinks, members. |
| `entities/EntityAnchors.vue` | The profile page's side column: minting moment and profile skeleton; on one's own profile the wallet, invite minter, device sessions and secrets ledger. |
| `entities/EntityContributions.vue` | The profile page's contributions band: the entity's skeletons, public posts and uploads. |
| `entities/EntityOrganizations.vue` | Own-profile band: memberships, each with its mask (the org alter-ego) and the switch to act as it. |
| `entities/EntityOrgPanel.vue` | For an organization entity: its member tree and sub-organizations, as far as the server grants. |
| `entities/EntityPolls.vue` | Own-profile band: the access polls the viewer sits in, drawn with `chat/PollCard.vue`. |
| `entities/EntityMembers.vue` | Who belongs to whom: a band's members or a person's bands, from one graph read. |
| `entities/EntityReference.vue` | For a platonic entity: the encyclopedia page that backs it (excerpt and link). |
| `entities/EntityReferences.vue` | Backlinks: nodes and posts that relate to this entity and that the reader may read. |
| `entities/RelatedEntitiesStrip.vue` | A row on an element: the entities it is by or about, each with its role. |
| `entities/AlterEgoPanel.vue` | The alter-ego tree of the viewer's own identity, with create and switch. |
| `entities/AlterEgoTreeNode.vue` | One recursive row of that tree. |
| `entities/OriginSky.vue` | The origin constellation: who invited whom, drawn as stars and a thread. |
| `entities/OriginTree.vue` | The dialog that hosts `OriginSky` for the profile page's button. |

### Contracts

**`EntityAvatar`** — props `entity` (a row or card; may carry `photo`), `id`, `size` (default 34). It uses what the caller already has and falls back to `entitySummary` (`dashboard/src/utils/entityDisplay.js`, a cached summary read) only when it has just an id. Render order: the photo if it loads, a star for the pioneer, else a monogram. The tile's corner is `border-radius: 26%` at every size. Classes: `entity-avatar`, `entity-avatar--pioneer`, `entity-avatar--photo`.

**`EntityName`** — props `entity`, `id`, `showIcon` (default true), `icon` (default `person`), `bold` (default true). Resolves through `entitySummary` when only an id is given.

**`EntityMicro`** — the micro wrapper props plus `username` and `pioneer`. A chip with an `id` opens an entity target (`{ kind: 'entity', entity }`), not a `ref` target.

**`EntityMini`** — props `entity` (required), `to`.

**`EntityCard`** — props `entity` (required), `moment`, `labels`, `organization`, plus `CARD_PROPS`. Glyph and type word come from `entityGlyph` and `entityTypeLabel`; the handle from `entityHandle`.

**`EntityProfileCard`** — props `entity` (required), `moment`, `labels`, `decoded`, `organization`, `orgAccess`, `seat`. `seat` marks the feed's guardian seat and forces the non-human note. Mounted by `dashboard/src/pages/EntityProfilePage.vue`.

**`EntityAnchors`** — props `entity` (required), `moment`. The account sections (wallet through `walletService.get`, invite status through `authService.inviteStatus`, minting through `authService.generateSecret`, sessions through `authService.sessions` and `authService.revokeSession`, the ledger through `secretService.mine`) load only when the profile is the signed-in user's own and the session is not a ghost. On an invitee's profile the inviter sees the recovery mint (`authService.mintRecoverySecret`).

**`EntityContributions`** — prop `entityId` (required). Reads `entityService.listSkeletons`, `feedService.getPublic` and `nodeService.listUploads`. Its root `.contrib-host` is a size container: the band lays out by the width of whatever holds it, not by the viewport.

**`EntityOrgPanel`** — props `organization`, `access` (default `'locked'`); emits `switched`. `access` is the server's word; the panel shows the tree only as far as it allows. Reads `orgService.members` and `orgService.structure`.

**`EntityMembers`** — props `entityId` (required), `sky`. One read, `entityService.graph`.

**`EntityReference`** / **`EntityReferences`** — prop `entityId` (required). Read `entityService.reference` and `entityService.references`. Both render nothing when there is nothing to show. A backlink row opens its element in the side viewer.

**`RelatedEntitiesStrip`** — prop `address`. Reads from the same per-address store as the label strip (`requestLabels`, `entitiesOf`). Each item is a `router-link` to `/entities/:id`; a platonic entity carries the `account_balance` mark (`PLATONIC_ICON`).

**`AlterEgoPanel`** — prop `entityId` (required). Reads `entityService.alterEgos`, creates with `entityService.createAlterEgo`. `AlterEgoTreeNode` props `node` (required), `actingId`; emits `switch`.

**`OriginSky`** — props `entityId` (required), `inline`; emits `close`. Reads `entityService.origin`; the owner can change what the sky discloses with `entityService.setOriginDisclosure`. **`OriginTree`** — props `entityId` (required), `modelValue`; emits `update:modelValue`. The dialog mounts its content on show, so the sky reloads each time it opens.

### Display rules

- An entity is never shown as a bare id or hash where a name can be resolved: use `EntityName` or `EntityAvatar`, both of which resolve by id.
- The pioneer's treatment (gold, star) is decided by the row's `pioneer` flag, in `EntityAvatar`, `EntityName`, `EntityMicro` and `InfoChip` alike.
- The kind glyph follows the entity type (`person`, `smart_toy`, `corporate_fare`, `theater_comedy`, `groups`), read through `entityGlyph`.
- Organization masks never appear in the personal alter-ego tree; they surface only in `EntityOrganizations`.

### Traps

- The profile photo is not a column on the entity. It is a node reference in the entity's profile skeleton, resolved by the server into `photo` on the cards it returns. Pass the whole author object to `EntityAvatar` when you have it; passing only `id` costs a summary read.
- `EntityAnchors` decides "own profile" by comparing the profile's entity to the signed-in user, not to the acting alter-ego.
- `RelatedEntitiesStrip` and `SuggestionStrip` are mounted by `shared/MiniPanel.vue`, `shared/CardByline.vue` and `posts/FeedStream.vue`. A component built on those bases already has both rows; mounting them again doubles them.
