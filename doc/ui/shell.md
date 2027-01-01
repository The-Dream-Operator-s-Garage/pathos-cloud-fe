# Dashboard shell: boot, router, layouts, bars and hosted windows

This pack covers how the dashboard starts, which route mounts what, and everything `layouts/MainLayout.vue` keeps on screen around a page (top rail, footer bar, stack, pins, docks, flyout windows). Read it before touching `App.vue`, the router, a layout, or anything in `components/layout`.

All paths are relative to `dashboard/src/` unless they start with `dashboard/`.

## Files

| Path | Role |
|---|---|
| `dashboard/quasar.config.js` | Build and dev-server config: boot files, global css, hash router mode, build-time env, the :8080 dev server and its `/api` proxy, Quasar plugins. |
| `App.vue` | Root component: one `<router-view />`; verifies a cached session on mount and watches for a logout in another tab. |
| `boot/i18n.js` | Installs vue-i18n and loads the reader's language before anything is drawn (`dashboard/doc/ui/i18n.md`). |
| `boot/axios.js` | Exposes the shared axios instance (`services/api.js`) as `$api` on every component; re-exports `api`. |
| `boot/typing.js` | Calls `installTypingRecorder` once with the router, Pinia and the auth store. |
| `boot/obs.js` | Calls `installObsClient` once (the observability click / visibility / pagehide listeners). |
| `router/index.js` | Creates the hash router, the `beforeEach` session guard and the `afterEach` hook that feeds the navigation store. |
| `router/routes.js` | The route table. |
| `layouts/MainLayout.vue` | The signed-in shell: flyout host, page container, footer bar, pins, stack, typing piece, every dock, the farewell banner; runs the mount sequence. |
| `layouts/AuthLayout.vue` | The bare shell for `/auth`, `/connect` and the legal pages: the top rail and a page container. |
| `components/layout/NavigationBar.vue` | The footer bar (`q-footer`): identity chip, chat strip, label queue, creation buttons, capture hub, pin tack, dashboard button, and the strip of parked dock tabs. |
| `components/layout/NavHub.vue` | The capture hub on the footer: a core button that opens four petals (camera, recorder, notepad, upload). |
| `components/layout/StackPanel.vue` | The navigation stack: a parked strip of recent stops on the top rail and the expanded panel listing the whole trail. |
| `components/layout/PinsDrawer.vue` | The pins window on the footer: parked strip or expanded list of the viewer's pins. |
| `components/layout/SidePanelItem.vue` | One row of the stack or the pins list, in a collapsed (rail button) or expanded (chip + title + meta) form. |
| `components/layout/navTypeIcons.js` | Maps a navigation entry type to its icon (`TYPE_ICONS`, `typeIcon`) and to a chip kind (`CHIP_KINDS`, `chipKind`). |
| `components/layout/FriezeBar.vue` | Horizontal decorative band of two masked wave layers; flows as a block inside any box. |
| `components/layout/FriezeBarVertical.vue` | Vertical wave band, variant A (used on a box's left edge). |
| `components/layout/FriezeBarVerticalB.vue` | Vertical wave band, variant B: A with the wave pattern mirrored (used on the right edge). |
| `components/layout/FriezeChecker.vue` | Decorative checkerboard band, two or three rows of square cells. |
| `components/layout/WindowHead.vue` | The head of the grey windows (identity, dashboard, navigation stack): lights at the left, name in the middle, the default slot at the right. |
| `components/layout/RgbHairline.vue` | Decorative three-line divider (grey rule, gradient band, grey rule). |

## Boot

`dashboard/quasar.config.js` fixes the order: boot files `i18n`, `axios`, `typing`, `obs`; one global stylesheet, `css/app.scss`; router mode `hash` (every URL is `/#/…`).

Build-time env, read in code as `process.env.*`:

| Name | Set from | Value |
|---|---|---|
| `API_URL` | `PATHOS_API_URL` (origin only) | the origin plus `/api`. Unset: `http://localhost:3000/api` in dev, `https://api.pathos.cloud/api` in a production build. |
| `TYPING_RECORDER` | `PATHOS_TYPING_RECORDER` (`on` or `off`) | `on` unless the variable says `off`. With `off`, `installTypingRecorder` installs nothing. It gates recording only. |

The dev server listens on port 8080 and proxies `/api` to `http://localhost:3000`. Quasar runs in dark mode with the `Notify`, `Dialog` and `Loading` plugins. Icon sets loaded: `material-icons` and `material-symbols-outlined` (names prefixed `sym_o_`).

`App.vue` on mount: if `sessionToken()` (`utils/session.js`) returns a token it calls `authService.verify()`; a 401 is handled by the axios interceptor. It also installs `watchSessionEnd()` (`utils/leaveToAuth.js`) and removes it on unmount.

`stores/index.js` creates the Pinia instance. Stores are described in `dashboard/doc/ui/state.md`.

## Router

### Guard (`beforeEach` in `router/index.js`)

A session is either real (a token under `pathos_token`) or a ghost (a hosted trial visitor, token under `pathos_ghost_token`). The guard runs in this order:

1. `realToken()` present: `/auth` redirects to `signInReturn()`; everything else passes.
2. Route without `meta.requiresAuth`: passes.
3. `isGhostSession()`: a route with `meta.person` redirects to `/auth`; everything else passes.
4. `lapsedGoogleGhost()`: redirects to `/auth?trial=google`.
5. A route with `meta.connect`: `/auth`. It takes an account, so no ghost is minted for it.
6. Otherwise `fetchPageCode(to)` starts the download of the route's components, so it overlaps the mint, and `trialService.ensureGhost()` is awaited. Outcome `minted` or `real`: the auth store calls `adoptSession()` and the navigation continues (a freshly minted ghost on a `meta.person` route goes to `/auth`). Outcome `full`: `/auth?trial=address` when the refusal is this connection's own daily cap (code 42920), else `/auth?trial=full`. Any other outcome: `/auth`.

Every branch that sends someone to `/auth` first calls `rememberReturn(to.fullPath)`, so the sign-in ends on the page they asked for (`utils/signInReturn.js`). With nothing remembered it ends on `/feed`.

### After each navigation

`afterEach` calls `useNavStore().push(to)` unless the path is `/auth`, the route has `meta.legal` or `meta.connect` (its address holds a one-time request), or there is no session token. This is the only place page visits enter the navigation trail. The same visits call `forgetReturn()`: a page that opened with a session ends the wait.

### Route table (`router/routes.js`)

Children of `/` mount inside `layouts/MainLayout.vue` and carry `meta.requiresAuth`.

| Path | Page | Meta |
|---|---|---|
| `/auth` | `pages/AuthPage.vue` in `layouts/AuthLayout.vue` | |
| `/connect` | `pages/ConnectPage.vue` in `layouts/AuthLayout.vue` | `connect` |
| `/` | redirect to `/feed` | |
| `/feed` | `pages/FeedPage.vue` | `feed` |
| `/mercury-playground` | `pages/MercuryPlaygroundPage.vue` | `hideDrawer` |
| `/dev/typing` | `pages/TypingFixturesPage.vue`, registered only when `process.env.DEV` is true | `hideDrawer` |
| `/nodes` | `pages/NodeExplorerPage.vue` | |
| `/nodes/:id/edit` | `pages/NodeEditPage.vue` | |
| `/labels` | `pages/LabelExplorerPage.vue` | |
| `/paths` | redirect to `/files` | |
| `/skeletons` | `pages/SkeletonExplorerPage.vue` | |
| `/nodes/path/:path` | redirect to `/nodes/<hash>` | |
| `/<kind>/:id` for `posts`, `nodes`, `labels`, `skeletons`, `paths`, `links`, `moments`, `secrets`, `entities` | `pages/FeedPage.vue`, the element in the side viewer | `feed`, `element` = the kind |
| `/files`, `/files/:ownerHash` | `pages/FileTreePage.vue` | |
| `/organizations` | `pages/OrganizationsPage.vue` | `person` |
| `/organizations/:id` | `pages/OrgDetailPage.vue` | `person` |
| `/tomato` | `beforeEnter` replaces the location with the static `/tomato/` and cancels | |
| `/privacy`, `/terms`, `/assistance` | `pages/LegalPage.vue` in `layouts/AuthLayout.vue` | `legal` = `privacy`, `terms`, `assistance` |
| anything else | `pages/ErrorNotFound.vue`, outside any layout | |

For every kind `:id` is a row id or an element hash (`ELEMENT_KEY` in `utils/elementRoute.js`). `/nodes/:id/edit` stays above the element records. `meta.feed` is what the chrome asks to know that the feed and the side viewer are on screen.

## Layouts

### `layouts/AuthLayout.vue`

`MediaTabsBar` (`components/media/MediaTabsBar.vue`, the top rail) and a `q-page-container` padded by `--media-tabs-h`. Nothing else: no footer, no docks, no flyout host.

### `layouts/MainLayout.vue`

Render order, top to bottom of the template:

| Mount | What it is |
|---|---|
| `ElementFlyoutHost` | The top rail, the top dock and every flyout window (see below). |
| `q-drawer` | Left menu. Not rendered: `drawerEnabled` is the constant `false`. |
| `q-page-container` + `<router-view />` | The page. Top padding is `--top-chrome-h` (fallback `--media-tabs-h`). |
| `NavigationBar` | The footer bar. |
| `PinsDrawer` | The pins window. |
| `StackPanel` | The navigation stack. |
| `TypingPiece` | `components/typing/stack/TypingPiece.vue`, the typing piece on the top rail. |
| `MakerDock`, `UploaderDock`, `CaptureDock`, `SchemaBuilderDock`, `LabelMakerDock`, `BugDock`, `ChatDock`, `DashboardDock`, `IdentityDock` | The dock windows. Each is always mounted and shows itself from its own store's `isOpen` / `isMinimized`. |
| `FarewellBanner` | `components/trial/FarewellBanner.vue`. |
| `GuestNotice` | `components/trial/GuestNotice.vue`. |

The layout owns one counter, `pinsRefreshKey`. A `pins-changed` event from the flyout host, the page or the footer bar increments it; so does a change of `pinsEpoch` (`composables/usePin.js`). Each increment calls `reloadPins()`. `NavigationBar` and `PinsDrawer` receive the counter as a prop and re-read the pins when it moves.

Footer events and what the layout does with them:

| Event from `NavigationBar` | Action |
|---|---|
| `open-maker` | `makerStore.open()` |
| `open-uploader` | `uploaderStore.open()` |
| `open-capture` (mode) | `captureStore.open(mode)` |
| `open-schema-builder` | `joinDoor('skeleton.write')`, else `schemaBuilderStore.open()` |
| `open-label-maker` | `joinDoor('label.write')`, else `labelMakerStore.open()` |
| `open-bugs` | `joinDoor('bug.report')`, else `bugsStore.open()` |
| `pins-changed` | increments `pinsRefreshKey` |
| `toggle-drawer` | flips the (unrendered) drawer |

`joinDoor(word)` (`utils/joinDoor.js`) returns true when it has stopped a ghost session that lacks the grant and opened the sign-in window instead.

What the docks hand back:

| Event | Handler | Effect |
|---|---|---|
| `MakerDock` `created` | `onPostCreated` | If the schema builder is populating a slot, `deliverFresh('posts', …)` consumes the post. Otherwise the new post opens through `openInSideViewer({ kind: 'ref', ref })`. |
| `UploaderDock` `created` | `onUploaded` | Offers each node to `deliverFresh('nodes', …)` while `populate` is set. If none is consumed and exactly one node was uploaded, routes to `/nodes/<id>`. |
| `CaptureDock` `created` | `onCaptured` | Offers each node to `deliverFresh('nodes', …)` while `populate` is set. Never navigates. |

### Mount sequence (`onMounted` in `MainLayout`)

1. `windows.initViewportWatch()`: starts the phone media query watch.
2. `await navStore.restore()`, then `navStore.push(currentRoute)`. The push must come after the restore, because `push` is skipped while `restoring` is true.
3. `useFlyoutViewersStore().hydrate()`: reopens the saved flyout windows.
4. `useGeoStore().maybeAsk()`, skipped for a ghost session.
5. `useEventsStore().connect()`: the server-sent event stream.
6. `takeClaimNotice()`: shows the one-time notice left by a sign-up that brought a ghost visit along.
7. If the URL carries `?gticket=` or `?google_error=` (the return from a Google link): a ghost session redeems through `trialService.googleRedeem`, a real session through `identity.redeemGoogleLink`; error codes map to a notice; then the query is stripped with `router.replace` and the identity window opens. A guest who left from `/connect` goes back there instead (`takeGoogleReturn()`); when the Google account belongs to another identity (`40931`) it goes to `/auth?trial=bound` first.

## The top rail and the flyout host

`components/shared/ElementFlyoutHost.vue` is the single mount for everything that hangs from the top of the window:

- `MediaTabsBar` (`components/media/MediaTabsBar.vue`): the top rail with Back, Forward and the tabs of minimized windows. Back and Forward call `router.back()` and `router.forward()`.
- `FlyoutTopDock` (`components/media/FlyoutTopDock.vue`): the buttons of windows docked to the rail.
- One `ElementFlyout` per entry of `useFlyoutViewersStore().viewers`, hidden with `v-show` while `minimized`, so a parked window keeps its DOM (a playing video or a drafted comment survives).

The host also installs two document-level click doors from `utils/entityDoor.js`: `installEntityLinkDoor` (an entity link opens `spawnEntity`) and `installMomentLinkDoor` (a `#/moments/…` link opens the moment's window by address; an id costs one `momentService.get` to learn the hash). Both are removed on unmount.

It arms `armTopDock()` once and calls `measureDock()` after each route change (twice, 60 ms and 600 ms later) because the side viewer's foot, which sets the docked windows' default height, appears and disappears with the feed page.

The rail's height is `--media-tabs-h`. The rail can slide down the window: its offset is `--header-y`, and `--top-chrome-h` is the sum of both. Anything anchored under the rail uses `--top-chrome-h` with `--media-tabs-h` as fallback.

## The footer bar (`components/layout/NavigationBar.vue`)

Props: `pinsRefreshKey` (Number), `showBurger` (Boolean). Emits: the eight events in the table above.

The bar is a `q-footer.nav-footer` containing `.nav-bar`, in five zones:

| Zone | Content |
|---|---|
| `.nav-left` | `IdentityChip`, `ChatStrip`, `LabelQueueButton` (desktop) |
| `.nav-center` | the bug button and `SettingsButton` (desktop) |
| centre | `NavHub`, seat `bar` on desktop |
| `.nav-right` | the creation buttons POST, SCHEMAS, LABELS; on a phone also the bug button, `SettingsButton` and `NavHub` with seat `row`; the pin tack |
| `.nav-end` | the dashboard button |

`SettingsButton` (`dashboard/src/components/settings/SettingsButton.vue`) is the gear beside the bug button. It opens a small panel over the bar, not a dock window; its one section is the language (`LanguageSwitch`). Another setting is one more `.settings__section` there. In a row saved without an offset for it, it takes the bug button's.

Under the footer, `.minitab-strip` lists `parkedTabs`: one tab per dock that is open and minimized (`maker`, `schemaBuilder`, `labelMaker`, `bugs`, `uploader`, `capture`, `chat`, `dashboard`, `identity`). Clicking a tab calls that store's `restore()`.

Rules the bar enforces:

- Chips are draggable along the bar on desktop only. The draggable keys are `TRAIL_CHIPS` in `stores/windows.js`; offsets live in `windows.trailOffsets` and are read through `trailShiftOf(key)`, which returns 0 on a phone. The drag itself is `utils/trailSlider.js`.
- The bar is laid on a grid of `FOOTER_ROWS` rows of square cells (`--nav-cell`); chip widths are snapped with `snapWidth` and packed with `packRow` (`utils/puzzleMagnets.js`).
- The band behind an expanded creation window is painted by `bandPaint`: an SVG of cells in the open dock's ink.
- The pin tack (`showTack`) appears only while the pins panel is closed (`windows.panels.pins.open` false). It pins the current route's element through `pinService`; it is enabled only when the route path is `/nodes/<id>`, `/posts/<id>`, `/labels/<id>` or `/skeletons/<id>` with a numeric id.
- On mount the bar installs `installDockDrag`, `installDockSize` and `installPuzzleSeams` (`utils/dockDrag.js`, `utils/dockSize.js`, `utils/puzzleSeams.js`), which give every dock window its drag, edge resize and seam behaviour.
- Chat, schema builder, label maker and bug buttons pass through `joinDoor` first.

### `NavHub`

Props: `lit` (Boolean, the capture dock is expanded), `seat` (`bar` or `row`), `draggableBase` (Boolean, shows the grip). Emits `open-capture` with `camera`, `recorder` or `notepad`, `open-uploader`, and `grip-down` (the pointer event, for the bar's chip drag).

## The navigation stack (`components/layout/StackPanel.vue`)

No props. Reads `useNavStore()` (`trail`, `history`, `historyIndex`, `checkpointIndices`) and `windows.panels.stack`.

- Two roots: `.stack-window` (always present while the panel is open: the parked strip of the most recent stops) and `.stack-panel` (the full list, present while not minimized).
- Hover over the strip restores the panel after 150 ms; leaving minimizes it unless it is pinned open. A click on the strip outside a row toggles the pin.
- A row click calls `navStore.jumpToStop(stop, router)` and, unless pinned, closes the panel.
- The head's skeleton button reads `navService.getNavigationSkeleton()` and opens the result with `flyouts.spawnRef`.
- The strip can be dragged sideways; the offset is `--stack-dx`, shared through `utils/headerMagnets.js` (`stackDx`, `saveStackDx`).
- Persists `{ pinned, h, lastH }` in `localStorage` under `pathos.stackPanel`.
- On a phone the green dot calls `windows.toggleMaximizePanel('stack')`.
- The panel is a grey window (§ The grey windows) with round bottom corners. Its head has the green light alone; its foot keeps the count, the height grip and the history button.

## The grey windows

The identity window, the dashboard and the stack panel share `.dock-window--grey` (`css/_components.scss`), `WindowHead` and the `.dock-window__frieze` band with its double lips.

- One contrast, `--dock-ink` (`--grey-9`), for names, glyphs, selected states and the band's squares; `--dock-ink-mute` for quiet words. Elements shown inside (chips, cards, kind tiles) keep their kind's colours.
- The window turns at `--window-r`; everything in it at `--dock-inner-r` (`--window-inner-r`, 6px). A component that also stands elsewhere writes `var(--dock-inner-r, <its own radius>)`, and `var(--dock-ink, <its own ink>)`.
- The class re-points the `--orange-*` ramp to greys, so the storage, budget and bag sections turn grey in these windows alone.
- `WindowHead` props: `title`, `titleClass`, `icon`, `obs`, `lights` (among `close`, `minimize`, `maximize`), `maximized`, `tips`. Emits `close`, `minimize`, `maximize`.

Test: `dashboard/test/grey-windows.mjs`, through the driver.

## The pins window (`components/layout/PinsDrawer.vue`)

Props: `refreshKey` (Number). Emits `changed` after a pin or unpin.

- Root `.pins-window.dock-window`, anchored to the footer; `is-parked` while `windows.panels.pins.minimized`.
- Loads `pinService.list()` and, per pin, `refService.summary(target_ref)` for the title and author.
- Hover restores, leaving or clicking outside parks. Both red and yellow dots park the window; pins has no closed state reachable from its own chrome.
- Row actions: copy a `[[pathos:…]]` reference, unpin. Activating a row routes to the pinned element's page with `router.push` and parks the window.
- The head's skeleton button reads `pinService.skeleton()` and opens it with `flyouts.spawnRef`.

### `SidePanelItem`

Props: `kind`, `icon`, `hash`, `display`, `title`, `railIconSize`, `wideCurrent`, `subLabel`, `subIcon`, `inline`, `time`, `author`, `current`, `collapsed`, `tooltip`. Emits `activate`. Slots: `badges`, `actions`, `tile`. With `collapsed` it renders one rail button; otherwise a row whose head is a `MicroChip`. Row height is `--side-item-h`.

## Dock windows

A dock is a window that rises from the footer. The nine docks live outside this pack's folders (`components/maker`, `components/capture`, `components/bugs`, `components/chat`, `components/dashboard`, `components/identity`), but the shell fixes their common contract:

- Each has a Pinia store with `isOpen`, `isMinimized`, `isMaximized` and `open`, `close`, `minimize`, `restore`, `toggleMaximize`.
- `open` and `restore` call `useWindowsStore().focus(key)`; `close` and `minimize` call `release(key)`. The key is the store id (`maker`, `uploader`, `capture`, `schemaBuilder`, `labelMaker`, `bugs`, `chat`, `dashboard`, `identity`). `zOf(key)` gives the window its z-index.
- Maker, uploader, capture, schema builder, label maker and bugs also call `useNavStore().recordDock(key, 'open' | 'close')`, which writes the act into the current stop of the trail.
- Shared chrome classes are global, in `css/_components.scss`: `.dock-window`, `.dock-bar`, `.traffic` and `.traffic__dot`, `.dock-tabs`, `.dock-side-head`, `.side-head`.
- Width, height and horizontal drag on desktop come from `windows.winDragStyle(key)` (custom properties `--win-dx`, `--win-w`, `--win-h`) and `windows.winSizeClass(key)`.
- The six resizable docks (`.dock-window--sizable`) have the side viewer's round top corners (`--window-r`). Both go square while the window is melded with the header (`is-melded`); one goes square while its side touches the screen's edge. That second rule is CSS alone: `--dock-room-l` and `--dock-room-r` hold the space left at each side, and the corner is a `clamp()` of it.

## The frieze family

All four are decorative: no events, no slots, `pointer-events: none` or `aria-hidden`.

| Component | Props | Dials a host may set |
|---|---|---|
| `FriezeBar` | `slim` (half height, one wave layer), `flip` (mirror around the vertical axis), `vflip` (upside down), `counter` (layer one alone wears the mirrored mask, so the two waves run against each other) | `--frieze-bar-base`, `--frieze-bar-wave-one`, `--frieze-bar-wave-two`, and the image forms `--frieze-bar-wave-one-paint`, `--frieze-bar-wave-two-paint` |
| `FriezeBarVertical`, `FriezeBarVerticalB` | `lip` (`left` or `right`: which side carries the 1px lip), `slim` | `--frieze-bar-v-pad` |
| `FriezeChecker` | `rows` (2 or 3) | `--frieze-check-ink`, `--frieze-check-lip`, `--frieze-check-cell`, `--frieze-check-lip-w` |
| `RgbHairline` | none | `--rgb-hairline-edge`, `--rgb-hairline-edge-h` |

The wave bands take their thickness from `--frieze-h`. Flips are done by swapping mask images, never by a CSS transform. The checker's height is `rows` times `--frieze-check-cell`, a whole-pixel value, so it stays crisp. A host sets a dial on the element it mounts the band on.

## Traps

- Never read `localStorage` for the session directly; use `utils/session.js`. A ghost's token is not under `pathos_token`.
- A new signed-in route must be a child of `/` to inherit `requiresAuth` and the shell. A page mounted outside a layout (like the catch-all) cannot use `q-page`.
- `meta.person` is the only thing that keeps a ghost off a route.
- A new dock needs four things: a store following the dock contract, a mount in `MainLayout`, a button in `NavigationBar`, and a `parkedTabs` entry for its minimized tab.
- Anything fixed under the rail must offset by `--top-chrome-h`, not by a pixel value: the rail slides.
- `navStore.push` ignores calls while `isNavigating` or `restoring` is true. Code that navigates on behalf of the stack must go through the store (`jumpTo`, `jumpToStop`), not a bare `router.push`, or the cursor and the trail disagree.
- `ElementFlyoutHost` must stay mounted exactly once; its children are all `position: fixed` and the host itself is `display: contents`.
