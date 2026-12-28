# Dashboard pages

One row per file in `pages/`: the route that mounts it, what it shows, the data it reads and the components it is built from. Read it to find which page owns a URL, or before changing a page.

Paths are relative to `dashboard/src/`. The route table itself, the guard and the layouts are in `dashboard/doc/ui/shell.md`; the shared components named here are in `dashboard/doc/ui/shared-a.md` and `dashboard/doc/ui/shared-b.md`; `useStateHolder` and the stores are in `dashboard/doc/ui/state.md`.

Every route below is a hash route (`/#/feed`). Unless marked, a page mounts inside `layouts/MainLayout.vue`.

## Files

| Path | Route | Shows |
|---|---|---|
| `pages/AuthPage.vue` | `/auth` (auth layout) | The landing: wordmark, slogan and the sign-in / join / recover form. |
| `pages/FeedPage.vue` | `/feed` | The feed container and the side viewer. The home page. |
| `pages/FeedPageLegacy.vue` | none | An earlier feed page; no route imports it. |
| `pages/NodeExplorerPage.vue` | `/nodes` | A searchable list of nodes as cards. |
| `pages/NodeDetailPage.vue` | `/nodes/:id`, `/nodes/path/:path` | One node: body, labels, versions, forks, comments, votes, access. |
| `pages/NodeEditPage.vue` | `/nodes/:id/edit` | The note editor for one node. |
| `pages/LabelExplorerPage.vue` | `/labels` | The label trees as dig-in squares, with search and a usages panel. |
| `pages/LabelDetailPage.vue` | `/labels/:id` | One label: ancestry, children, usages, surround. |
| `pages/PathViewerPage.vue` | `/paths/:id` | One path: its links in order, block by block. |
| `pages/MomentViewerPage.vue` | `/moments/:id` | One moment. |
| `pages/SecretViewerPage.vue` | `/secrets/:id` | One secret's public facts. |
| `pages/LinkViewerPage.vue` | `/links/:id` | One link: target, parent path, neighbours. |
| `pages/PostViewerPage.vue` | `/posts/:id` | One post, content first: body, thread, forks, versions, votes. |
| `pages/SkeletonPage.vue` | `/skeletons`, `/skeletons/:id` | The skeleton explorer (no id) or one skeleton's structure (with id). |
| `pages/FileTreePage.vue` | `/files`, `/files/:ownerHash` | The on-disk pathchain tree of the viewer or of another entity. |
| `pages/EntityProfilePage.vue` | `/entities/:id` | One entity's profile. |
| `pages/OrganizationsPage.vue` | `/organizations` | The viewer's organizations and invites. |
| `pages/OrgDetailPage.vue` | `/organizations/:id` | One organization: members, structure, sharing. |
| `pages/LegalPage.vue` | `/privacy`, `/terms`, `/assistance` (auth layout) | A legal or help document read from the API. |
| `pages/MercuryPlaygroundPage.vue` | `/mercury-playground` | A design sandbox for the wave frieze. No API calls. |
| `pages/TypingFixturesPage.vue` | `/dev/typing` (dev builds only) | The typing trace components drawn from static fixtures. |
| `pages/ErrorNotFound.vue` | catch-all (no layout); also the placeholder component of `/tomato` | The 404 surface. |

## Page contracts

### `pages/AuthPage.vue`

Mounts `AuthForm` (`components/auth/AuthForm.vue`) under a `FriezeBar`. Reads `?trial=`: `full` and `google` are passed to the form as its `reason`. The root carries `data-typing="off"`, which keeps the typing recorder out of the page. The whole page is set in one typeface, the display font, by a rule on `.auth-page`.

### `pages/FeedPage.vue`

Emits `pins-changed` (the layout listens on `<router-view>`).

Structure: `.feed-track` holds `.feed-container` (left rail `FriezeBarVertical`, body `FeedStream` from `components/posts/FeedStream.vue`, right rail `FriezeBarVerticalB`) followed by `SideViewer` (`components/viewer/SideViewer.vue`).

- `FeedStream` `select` opens the post in a flyout window (`flyouts.spawnPost`). `FeedStream` `thread` hands the item to `sideViewer.show(item, slot)`. The feed is always the thread host (`thread-host` is true).
- `?flyout=<address>` opens that address in a flyout window (`flyouts.spawnRef`). Integrity chips link here with that query to open a report.
- The two rails are drag handles: left and right resize, the seam grip moves the container. Width and left offset are stored as fractions of the track in `localStorage` under `pathos_feed_geometry`. The minimum width is 25% of the window.
- On desktop the container's edges snap to the top rail's cell grid (`--media-tabs-check-cell`). In phone portrait (`phonePortrait`) the stored geometry is ignored and the rails do not drag.
- The page publishes the rails' positions through `anchorSeam` (`composables/useSeamAnchor.js`) so the top rail can align to them, and calls `releaseSeam` when it leaves.

### `pages/NodeExplorerPage.vue`

`nodeService.list` with a search box; results as `NodeCard`.

### `pages/NodeDetailPage.vue`

Loads by id (`nodeService.get`) or by address (`nodeService.getByPath`). States, in order: spinner, `AccessDeniedBanner` when the read is refused, `IntegrityBanner` when the API withholds the body, then the node.

Built from `NodeContentViewer`, `LabelSlider`, `MomentInfo`, `ElementActions`, `ProvenanceBadge`, `FileContractBadge`, `AccessContractPanel`, `TypingPanel`, and a `BottomSplitter` whose panes list comments (`CommentItem`, `PostCommentItem`, `CommentMaker`) and forks (`NodeForkItem`, `ForkConfirmPanel`). Reads versions (`nodeService.getVersions`), children, origin, forks and interactions through `nodeService` and `nodeInteractionService`; votes with `nodeInteractionService.vote` / `unvote`.

`?unravel=<ids>` is a comma-separated chain of comment skeleton ids; the page expands replies along it (`parseUnravel` in `utils/threadNav.js`). State holder: `useStateHolder({}, { targetType: 'node' })`.

### `pages/NodeEditPage.vue`

`nodeService.get`, then `NoteEditor` (`components/nodes/NoteEditor.vue`), saved with `nodeService.update`. Reads the body through `bodyOf` (`utils/nodeContent.js`).

### `pages/LabelExplorerPage.vue`

`labelService.listRoots` and `labelService.search`. `LabelSquares` on the left, `LabelUsages` for the selected label. The state holder keeps `expanded`, `selectedId` and `selected`, so returning to the page reopens the same squares.

### `pages/LabelDetailPage.vue`

`labelService.get`, ancestry through `recoverAncestry` (`utils/labelChain.js`). `ElementActions`, `LabelSquares`, `LabelUsages`, and `ElementSurround` fed by `useElementSurround`.

### `pages/PathViewerPage.vue`

`pathService.byId`. The links are read in blocks of `PATH_BLOCK` through `useWindowedFeed`, so a long path mounts only a few blocks at a time. Each step renders the mini or micro of its target kind. `AccessDeniedBanner` on a refused read; `ElementSurround` for the band.

### `pages/MomentViewerPage.vue`

A page-sized wrapper around `MomentFace` (`components/moments/MomentFace.vue`), which reads the route param (id or hash) itself. The same face is what a moment's flyout window shows.

### `pages/SecretViewerPage.vue`

`secretService.get` or `secretService.getByHash` depending on the param. `EntityInfo`, `MomentInfo`, `InfoChip`, `LabelSlider`.

### `pages/LinkViewerPage.vue`

`linkService.get` or `linkService.getByHash`. `MicroChip`, `InfoChip`, `PathInfo`, `MomentInfo`, `LabelSlider`, `ElementSurround`; the target renders as the mini of its kind. `AccessDeniedBanner` on a refused read.

### `pages/PostViewerPage.vue`

`:id` is the skeleton id of a post. Reads `postService.get` and the skeleton walk (`skeletonService.walk`), labels, children, forks, versions and votes through `skeletonService`.

Built from `AddressChain`, `MarkdownBody`, `HeldElsewhere` (when the body is on the author's own storage and cannot be read), `LabelSlider`, `MomentInfo`, `TypingPanel`, and a `BottomSplitter` with the comment thread (`PostCommentItem`, `CommentMaker`) and forks (`ForkConfirmPanel`). `AccessDeniedBanner` on a refused read. Honors `?unravel=` like the node page. The state holder tracks the content scroller with `trackContainer(contentEl, 'content')`.

### `pages/SkeletonPage.vue`

Two modes on one component:

- List mode (no id): `SkeletonSquares` and `SkeletonUsages`, from `skeletonService.list`, `listInstances` and `items`. The state holder keeps `selected` and `query`.
- Detail mode: the walk (`skeletonService.walk`) rendered slot by slot with `SlotRenderer`; `SkeletonInstanceEditor` for an instance the viewer can fill; `ElementActions`, `SkeletonRefLinks`, `ClaimBand`, `GithubPrCard`, `AccessContractPanel`, `TypingReadable`, `TypingPanel`. Fork, instantiate and deep export go through `skeletonService.forkOf`, `instantiateById` and `exportDeep`. It can hand a skeleton to the schema builder store.

### `pages/FileTreePage.vue`

`fileService.getTree` (own tree) or `fileService.getTreeOf` (`:ownerHash`). Renders `FileTreeNode` recursively; navigation inside the tree is `createTreeNav` (`utils/treeNav.js`). `?reveal=<address>` opens the tree down to that element; without it the page reopens the last revealed element kept in the state holder (`lastReveal`). The holder is created with `trackScroll: false`.

### `pages/EntityProfilePage.vue`

`entityService.get`. Sections: `EntityProfileCard`, `OriginTree`, `EntityOrgPanel`, `AlterEgoPanel`, `EntityAnchors`, `EntityOrganizations`, `EntityPolls`, `EntityContributions`. There is no separate "my profile" page: the viewer's profile is this page with their own id.

### `pages/OrganizationsPage.vue`

`orgService.mine` and `orgService.myInvites`; create, join, accept and decline through `orgService`. Route meta `person`: a ghost session is sent to `/auth` instead.

### `pages/OrgDetailPage.vue`

`:id` is the organization row id. `orgService.get`, `members`, `structure`; invite, share and sub-organization creation through `orgService`. Members as `OrgMemberTreeNode`; shared elements as `ElementMini`; `SlotRefPicker` with `refService.search` to pick what to share. Route meta `person`.

### `pages/LegalPage.vue`

`meta.legal` picks the document (`privacy`, `terms`, `assistance`); `?lang=` picks the language. The text is read from `GET /api/legal/:doc` and rendered with `MarkdownBody`. Mounted in the auth layout, with no session required.

### `pages/TypingFixturesPage.vue`

Draws `TypingSection` from `components/typing/fixtures/responses.json` and `components/typing/fixtures/chains.json`. With `?ref=<address>` it also draws that live address.

### `pages/ErrorNotFound.vue`

A plain `div`, not a `q-page`, because the catch-all mounts outside any layout.

## Shared page behaviour

- **State across navigation.** A page that wants its state back on Back / Forward creates a holder with `useStateHolder(defaults, opts)`, puts its restorable fields in `holder.state`, and calls `holder.restore()` after its data has rendered. Pages that use it: node detail, label explorer, label detail, post viewer, skeleton, file tree.
- **Return focus.** Any link that leaves a page should carry `data-nav-focus="<target route>"`. On return, `restore()` scrolls the element whose attribute equals the route the reader came back from into view and gives it the `nav-return-halo` class for a few seconds. `MicroChip`, `InfoChip`, `HashLink` and `MiniPanel` set the attribute themselves.
- **Naming the stop.** A page calls `holder.describe({ title, hash, targetType, targetId })` once it knows what it shows; the navigation stack displays that title instead of the generic "Node #12".
- **Refused reads.** Viewer pages turn a refused read into `{ address }` with `lockedInfoFromError` (`utils/access.js`) and show `AccessDeniedBanner`.
- **Bodies.** A node body is read with `bodyOf` (`utils/nodeContent.js`), never from `node.content`, and rendered only through `MarkdownBody`.

## Traps

- `/posts/:id` and `/skeletons/:id` take the same id: a post is a skeleton. The post page shows content, the skeleton page shows structure.
- A route param change on the same page component (node 5 to node 6) does not remount the page. The state holder rekeys itself on `route.fullPath`; the page must reload its data from a watcher on the param.
- `/paths` has no index page; it redirects to `/files`.
- Search inputs on the explorer pages carry `data-typing-surface` and `data-typing-field`; keep them when editing those inputs, the typing recorder classifies fields by them.
