# Dashboard pages

One row per file in `pages/`: the route that mounts it, what it shows, the data it reads and the components it is built from. Read it to find which page owns a URL, or before changing a page.

Paths are relative to `dashboard/src/`. The route table itself, the guard and the layouts are in `dashboard/doc/ui/shell.md`; the shared components named here are in `dashboard/doc/ui/shared-a.md` and `dashboard/doc/ui/shared-b.md`; `useStateHolder` and the stores are in `dashboard/doc/ui/state.md`.

Every route below is a hash route (`/#/feed`). Unless marked, a page mounts inside `layouts/MainLayout.vue`.

## Files

| Path | Route | Shows |
|---|---|---|
| `pages/AuthPage.vue` | `/auth` (auth layout) | The landing: wordmark, slogan and the sign-in / join / recover form. |
| `pages/ConnectPage.vue` | `/connect` (auth layout) | An organization's application asks for the visitor's account: connect or cancel. |
| `pages/FeedPage.vue` | `/feed`, and every element address: `/<kind>/:id` | The feed container and the side viewer. The home page, and where every element link lands. |
| `pages/FeedPageLegacy.vue` | none | An earlier feed page; no route imports it. |
| `pages/NodeExplorerPage.vue` | `/nodes` | A searchable list of nodes as cards. |
| `pages/NodeEditPage.vue` | `/nodes/:id/edit` | The note editor for one node. |
| `pages/LabelExplorerPage.vue` | `/labels` | The label trees as dig-in squares, with search and a usages panel. |
| `pages/SkeletonExplorerPage.vue` | `/skeletons` | Schemas and directories as dig-in squares, with a filter and a usages panel. |
| `pages/FileTreePage.vue` | `/files`, `/files/:ownerHash` | The on-disk pathchain tree of the viewer or of another entity. |
| `pages/OrganizationsPage.vue` | `/organizations` | The viewer's organizations and invites. |
| `pages/OrgDetailPage.vue` | `/organizations/:id` | One organization: members, structure, sharing. |
| `pages/LegalPage.vue` | `/privacy`, `/terms`, `/assistance` (auth layout) | A legal or help document read from the API. |
| `pages/MercuryPlaygroundPage.vue` | `/mercury-playground` | A design sandbox for the wave frieze. No API calls. |
| `pages/TypingFixturesPage.vue` | `/dev/typing` (dev builds only) | The typing trace components drawn from static fixtures. |
| `pages/ErrorNotFound.vue` | catch-all (no layout); also the placeholder component of `/tomato` | The 404 surface. |

## Page contracts

### `pages/AuthPage.vue`

Mounts `AuthForm` (`components/auth/AuthForm.vue`) under a `FriezeBar`, and `LanguageSwitch` under the plaque. Reads `?trial=`: `full`, `google` and `bound` are passed to the form as its `reason`. After a sign-in it goes to `signInReturn()`, the address the visitor was sent here from, else `/feed`. A guest kept with Google whose address is for persons only (`meta.person`) goes to `/feed`. The root carries `data-typing="off"`, which keeps the typing recorder out of the page. The whole page is set in one typeface, the display font, by a rule on `.auth-page`.

### `pages/ConnectPage.vue`

`?request=` is the one-time word of the request; it is sent in the body only (`orgService.connectRequest`, `connectApprove`, `connectDecline`) and kept nowhere but, for a guest on the way to sign in or to Google, `sessionStorage`. States (`data-state`): `loading`, `ask`, `gone` (spent, expired, or switched off), `framed`, `away`. Inside another site's frame it asks nothing and shows no buttons. `you.obstacle` replaces the connect button: `google` offers to link Google, `seat` leaves only cancel. A guest can also sign in to another account. An answer leaves with `location.replace`, so Back does not return to it. When another account signed in meanwhile the page shows that one and asks again. The root carries `data-typing="off"`.

### `pages/FeedPage.vue`

Emits `pins-changed` (the layout listens on `<router-view>`).

Structure: `.feed-track` holds `.feed-container` (left rail `FriezeBarVertical`, body `FeedStream` from `components/posts/FeedStream.vue`, right rail `FriezeBarVerticalB`) followed by `SideViewer` (`components/viewer/SideViewer.vue`).

- `FeedStream` `select` opens the post in a flyout window (`flyouts.spawnPost`). `FeedStream` `thread` hands the item to `sideViewer.show(item, slot)`. The feed is always the thread host (`thread-host` is true).
- `?flyout=<address>` opens that address in a flyout window (`flyouts.spawnRef`). Integrity chips link here with that query to open a report.
- The two rails are drag handles: left and right resize, the seam grip moves the container. Width and left offset are stored as fractions of the track in `localStorage` under `pathos_feed_geometry`. The minimum width is 25% of the window.
- On desktop the container's edges snap to the top rail's cell grid (`--media-tabs-check-cell`). In phone portrait (`phonePortrait`) the stored geometry is ignored and the rails do not drag.
- **The fold.** The button hanging outside the right rail (`.feed-container__fold`) collapses the feed: the two rails stand together at the left edge of the screen and the side viewer takes the rest. A press on a rail opens it again. The body stays mounted at its open width (`--feed-body-w`) and is `inert`, so the windowed feed neither re-measures nor loses its place. The reader's choice is kept as `folded` in `pathos_feed_geometry`. On a phone (600 px or less) nothing folds: the feed and the viewer are panes.
- **An element address** (`/nodes/12`, `/entities/<hash>`) mounts this same page with the feed folded and the element in the side viewer. That fold (`linked`) belongs to the visit and is never saved. When the reader moves on inside the viewer the address becomes `/feed` with `state.feedFolded`, and the fold stays as it stands.
- The page publishes the rails' positions through `anchorSeam` (`composables/useSeamAnchor.js`) so the top rail can align to them (folded, it publishes only `seamStub`, the bars' right edge, where the parked-window chain starts), and calls `releaseSeam` when it leaves.

### `pages/NodeExplorerPage.vue`

`nodeService.list` with a search box; results as `NodeCard`.

### `pages/NodeEditPage.vue`

`nodeService.get`, then `MarkdownEditor` (`components/editor/MarkdownEditor.vue`), saved with `nodeService.update`. Reads the body through `bodyOf` (`utils/nodeContent.js`).

### `pages/LabelExplorerPage.vue`

`labelService.listRoots` and `labelService.search`. `LabelSquares` on the left, `LabelUsages` for the selected label. The state holder keeps `expanded`, `selectedId` and `selected`, so returning to the page reopens the same squares.

### `pages/SkeletonExplorerPage.vue`

`skeletonService.list` for the squares (`SkeletonSquares`) and `SkeletonUsages` for the selected one. The state holder keeps `selected` and `query`. One skeleton opens in the side viewer.

### `pages/FileTreePage.vue`

`fileService.getTree` (own tree) or `fileService.getTreeOf` (`:ownerHash`). Renders `FileTreeNode` recursively; navigation inside the tree is `createTreeNav` (`utils/treeNav.js`). `?reveal=<address>` opens the tree down to that element; without it the page reopens the last revealed element kept in the state holder (`lastReveal`). The holder is created with `trackScroll: false`.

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

- **State across navigation.** A page that wants its state back on Back / Forward creates a holder with `useStateHolder(defaults, opts)`, puts its restorable fields in `holder.state`, and calls `holder.restore()` after its data has rendered. Pages that use it: label explorer, skeleton explorer, file tree.
- **Return focus.** Any link that leaves a page should carry `data-nav-focus="<target route>"`. On return, `restore()` scrolls the element whose attribute equals the route the reader came back from into view and gives it the `nav-return-halo` class for a few seconds. `MicroChip`, `InfoChip`, `HashLink` and `MiniPanel` set the attribute themselves.
- **Naming the stop.** A page calls `holder.describe({ title, hash, targetType, targetId })` once it knows what it shows; the navigation stack displays that title instead of the generic "Node #12".
- **Refused reads.** The side viewer shows `AccessDeniedBanner` for an element the reader may not open, and a plain note for an address that names nothing.
- **Bodies.** A node body is read with `bodyOf` (`utils/nodeContent.js`), never from `node.content`, and rendered only through `MarkdownBody`.

## Traps

- `/posts/:id` and `/skeletons/:id` take the same id: a post is a skeleton. Both open the same element.
- `/feed` and the element addresses share one lazy component, so moving between them does not remount the feed. A state holder inside it must use the fixed key `/feed`, not the route.
- `/paths` has no index page; it redirects to `/files`.
- Search inputs on the explorer pages carry `data-typing-surface` and `data-typing-field`; keep them when editing those inputs, the typing recorder classifies fields by them.
