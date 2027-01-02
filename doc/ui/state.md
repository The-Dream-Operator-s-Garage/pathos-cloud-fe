# Dashboard state: stores and composables

This pack lists every Pinia store in `stores/` and every composable in `composables/`: the state each holds, its actions, who uses it, and what it persists and where. Read it before adding state, before reading or writing `localStorage`, and before touching navigation, windows or pins.

Paths are relative to `dashboard/src/`.

## Files

| Path | Role |
|---|---|
| `stores/index.js` | Creates the Pinia instance for Quasar. |
| `stores/store-flag.d.ts` | Generated Quasar type flag saying a store exists. Not edited by hand. |
| `stores/auth.js` | The session: user, token, grants; login, register, recover, switch identity, logout. |
| `stores/navigation.js` | The navigation cursor (Back / Forward), the trail (stack of stops with their actions), per-route saved state. |
| `stores/windows.js` | Window z-order, the stack and pins panels, footer chip offsets, dock sizes, the phone flag and pane. |
| `stores/flyoutViewers.js` | The open flyout windows and the door functions that open them. |
| `stores/events.js` | The server-sent event stream and the unread count. |
| `stores/identity.js` | The identity window: organizations, badges, API keys, storage link, delegations. |
| `stores/chat.js` | The chat dock: active conversation, per-conversation drafts, the conversation list. |
| `stores/maker.js` | The post maker dock and its drafts. |
| `stores/capture.js` | The capture window: one tab per capture, each with its method and its work in course. |
| `stores/schemaBuilder.js` | The schema builder dock, its drafts, and the populate hand-off. |
| `stores/labelMaker.js` | The label maker dock and its selected label. |
| `stores/bugs.js` | The bug dock, its draft and receipts. |
| `stores/dashboard.js` | The dashboard dock and its tabs. |
| `stores/geo.js` | The viewer's choice about sharing a city-rounded location, and the coordinates. |
| `stores/labelSuggestions.js` | Label suggestions requested for freshly created nodes, per node. |
| `stores/transcripts.js` | Transcript offers and their progress for recorded nodes, per node. |
| `stores/siteIcons.js` | A cache of web site icons by host, fetched in batches. |
| `stores/typing.js` | The typing recorder's switch: who is typing, whether recording is on, the notice. |
| `composables/useStateHolder.js` | Per-route page state that survives Back / Forward, with scroll and return focus. |
| `composables/usePin.js` | Pin state and toggle for one element; the shared pin set. |
| `composables/useTrash.js` | Throw-into-the-bin state and toggle for one element. |
| `composables/useElementCard.js` | The shared logic of every element card: actions, thread stats, composer. |
| `composables/useTranslation.js` | The translation of one element: what it costs, the order, the finished text, which one shows. |
| `composables/useRenderDepth.js` | The nesting budget for embedded previews. |
| `composables/useWindowedFeed.js` | A windowed list: a few mounted blocks, spacers for the rest. |
| `composables/useLinkCatch.js` | Detects links and files pasted while authoring and offers to add them. |
| `composables/useElementSearch.js` | The search engine behind the side viewer's board and every search bar (`dashboard/doc/ui/search.md`). |
| `composables/useClipboardAddress.js` | The element whose address or hash is on the clipboard (`dashboard/doc/ui/search.md`). |
| `composables/useMadeByLens.js` | The feed's author-kind filter and its saved default. |
| `composables/useTypingRecorder.js` | The typing recorder: document listeners, blocks, the send queue. |
| `composables/useTopDock.js` | Measures of the top rail and the docked-window rectangle. |
| `composables/useMediaArena.js` | The default rectangle for a new flyout window. |
| `composables/useMediaWindowGestures.js` | Drag, resize, dock and undock of a flyout window. |
| `composables/useHeaderSlide.js` | The top rail's vertical offset. |
| `composables/useSeamAnchor.js` | The feed container's rail positions, published for the top rail. |
| `composables/usePieceDrag.js` | Pointer and keyboard drag for a piece on the top rail. |
| `composables/usePhonePortrait.js` | A reactive flag for a phone held upright. |
| `composables/useNestedMediaBudget.js` | How much height enclosing mini panels take from a nested media item. |
| `composables/useAurora.js` | Animated colour stops for a gradient; nothing imports it. |

## Browser storage map

Session keys are owned by `utils/session.js` and must be read through it.

| Key | Written by | Holds |
|---|---|---|
| `pathos_token`, `pathos_user` | `utils/session.js` | A real session. |
| `pathos_ghost_token`, `pathos_ghost_user` | `utils/session.js` | A ghost (trial visitor) session. |
| `pathos_signin_return` (`sessionStorage`) | `utils/signInReturn.js` | The page to open after the next sign-in. |
| `pathos_google_return` (`sessionStorage`) | `utils/signInReturn.js` | The `/connect` request a guest left to link Google; taken once, within 10 minutes. |
| `pathos_windows` | `stores/windows.js` | Minimized / maximized flags of the stack and pins panels. |
| `pathos_nav_trail` | `stores/windows.js` | Footer chip offsets plus a grid version. |
| `pathos.winSize` | `stores/windows.js` | Per-dock width, height and melded flag. |
| `pathos_mobile_pane` | `stores/windows.js` | `feed` or `viewer`. |
| `pathos.stackPanel` | `components/layout/StackPanel.vue` | Stack pinned flag and heights. |
| `pathos_feed_geometry` | `pages/FeedPage.vue` | Feed container width and left offset. |
| `pathos_header_y:phone`, `pathos_header_y:desktop` | `composables/useHeaderSlide.js` | The rail offset as a fraction of the window height. |
| `pathos_feed_depth` | `composables/useRenderDepth.js` | The reader's preview nesting depth. |
| `pathos_skeleton_layout` | `components/shared/ElementFlyout.vue` | `vertical` or `horizontal`. |
| `pathos_chat` | `stores/chat.js` | Active chat id and drafts. |
| `pathos_maker_drafts` | `stores/maker.js` | Post drafts and the active one. |
| `pathos_capture` | `stores/capture.js` | The tabs holding a note or an address, and the active one. A `pathos_uploader_drafts` row is folded into it once and removed. |
| `pathos_skeleton_builder` | `stores/schemaBuilder.js` | Schema drafts and the active one. |
| `pathos_bugs` | `stores/bugs.js` | Bug draft and receipts. |
| `pathos_dashboard_tabs` | `stores/dashboard.js` | Open dashboard tabs and the active one. |
| `pathos_identity_badges` | `stores/identity.js` | Which role badges the viewer shows. |
| `pathos_geo_choice`, `pathos_geo` | `stores/geo.js` | `granted` or `denied`; `lat,lon` rounded to one decimal. |
| `pathos_typing_device:<entity>` | `stores/typing.js` | The recorder's on / off for this device, per entity. |
| `pathos_lang` | written by `i18n/index.js` | The interface's language chosen in this browser. |
| `pathos_nav_debug` | read by `stores/navigation.js` | Any value turns on navigation logging in a dev build. |

Kept on the server, not in the browser: the navigation trail and per-route state (`services/nav.service.js`), the open flyout windows (`GET /api/nav/windows`, `PUT /api/nav/windows`), pins, the typing switch (`GET /api/typing/state`).

## Core stores

### `stores/auth.js` (`useAuthStore`)

State: `user`, `token`, `systemStatus`.

| Getter | Value |
|---|---|
| `isAuthenticated` | a token exists |
| `entityId` | `user.id` |
| `isGhost` | `user.ghost` |
| `may(word)` | true for a real session; for a ghost, whether `user.grants` includes the word |
| `rootEntityId` | `user.root_entity_id`, else `user.id` |
| `isActingAsAlterEgo` | the acting entity differs from the root entity |

Actions: `login`, `register`, `recover`, `googleLogin`, `switchIdentity(entityId)`, `logout`, `adoptSession()` (re-reads token and user from storage; called after a ghost is minted or a session changes outside the store), `fetchStatus`. `switchIdentity` and `logout` first let the typing recorder seal what it holds (`beforeIdentityChange`, `beforeLogout`).

### `stores/navigation.js` (`useNavStore`)

Two structures with different jobs:

- `history` + `historyIndex`: the cursor. A linear list of page visits; Back and Forward move the index; a new visit truncates everything after it.
- `trail`: the ledger. An append-only list of stops. A stop is `{ key, route, title, type, id, hash, surface, firstAt, lastAt, visits, actions }`; `surface` is `page` or `window`; `actions` keeps the last 24 acts made at that stop.

Other state: `trailTotal`, `checkpointIndices`, `isNavigating`, `restoring`, `restored`, `sessionId`, `sessionPath`, `states` (per-route saved state), `lastReturn`.

| Action | Effect |
|---|---|
| `push(route)` | Called by the router after every navigation. If the route equals the previous or next cursor entry it is recorded as BACK or FORWARD and the index moves; a repeat of the current entry is ignored; anything else is a VISIT appended to both structures. Skipped while `isNavigating` or `restoring`. |
| `jumpTo(idx, router)`, `jumpToStop(stop, router)` | Move the cursor to an entry and route there. |
| `restore()` | Once per page load: reads the session, cursor, trail and saved states from the server. For a session kept in the browser (`navService.keepsInBrowser()`) it also subscribes and saves the trail locally after each change. |
| `saveState(key, snapshot, meta)` / `flushState(key)` / `stateFor(key)` | Per-route state, debounced 900 ms before it is sent. Used through `useStateHolder`. |
| `consumeReturn(key)` | Returns, once, the route the reader just came back from when arriving at `key`. |
| `decorate(key, { title, hash, type, id })` | Renames matching cursor entries and stops. |
| `recordAction(code, opts)` | Appends an act to the current stop and sends the event. |
| `recordDock(dockKey, verb)` | `recordAction` for a dock open or close, from `DOCK_WINDOWS` in `utils/navActions.js`. |
| `recordWindow(code, opts)` | For flyout windows: `OPEN_WINDOW` also appends a stop with surface `window`. |
| `recordSilent(code, opts)` | Sends an event without touching the trail. |
| `refineStop(fromRoute, place)`, `renameStop(route, title)` | Rewrite a stop once a window learns what it really shows; merges it into an identical neighbour. |
| `recordInteraction(key, interaction, meta)` | Sends one interaction for a route's state record. |

Users: the router, `layouts/MainLayout.vue`, `components/layout/StackPanel.vue`, `useStateHolder`, `usePin`, the dock stores, `stores/flyoutViewers.js`, the feed and capture components.

### `stores/windows.js` (`useWindowsStore`)

| State | Meaning |
|---|---|
| `order` | Focus order of window keys, last is on top. |
| `panels` | `{ stack, pins }`, each `{ open, minimized, maximized }`. |
| `trailOffsets`, `trailGridded` | Footer chip offsets by key. |
| `winDrag`, `winSize`, `sizing` | Per-dock horizontal drag, saved size, the dock being resized. |
| `isMobile` | The viewport matches `(max-width: 600px)`. |
| `mobilePane` | `feed` or `viewer`; painted on `<html>` as `is-pane-feed` / `is-pane-viewer`. |
| `split`, `viewerKind` | A left / right pair of docks; the kind shown in the side viewer. |

Getters: `zOf(key)` (the z-index of a window; flyout keys `flyout:<id>` always sit above docks), `chainZ` (the z-index of the parked-window chain: the rail's, or that of the topmost dock melded with the header), `flyoutUp`, `trailShiftOf(key)`, `winDragStyle(key)`, `winSizeClass(key)`, `splitSideOf(key)`, and `railWidth`, `dockRight`, `footerPanelInset`, `railKeys`, which return 0 or an empty list.

Actions: `focus(key)`, `release(key)`; `openPanel`, `closePanel`, `minimizePanel`, `restorePanel`, `toggleMaximizePanel`, `togglePanel` for `stack` and `pins`; `setTrailOffset`, `persistTrail`; `setWinDrag`, `clearWinDrag`, `setWinSize`, `persistWinSize`; `initViewportWatch()`; `setMobilePane`, `toggleMobilePane`; `enterSplit`, `exitSplit`.

Exports: `TRAIL_CHIPS` (the draggable footer keys), `TRAIL_STRIPS`, `TRAIL_BUBBLES`, `MOBILE_PANES`.

Rule: read `isMobile` from this store instead of creating a media query, and get a window's z-index from `zOf`, never from a literal.

### `stores/flyoutViewers.js` (`useFlyoutViewersStore`)

State: `viewers`, `restoredAt`. A viewer is `{ id, target, rect, natural, minimized, maximized, label, icon, view, docked, dockH, dockOff, sig, collapsing, parkedAt }`.

Getters: `byId(id)`, `parked` and `parkedByRecency` (minimized, not docked on desktop), `dockedViewers`, `openPostIds`, `editPostIds`.

| Action | Effect |
|---|---|
| `spawn(target, opts)` | Opens a window or focuses the one already showing that target. `opts`: `flyout`, `view`, `rect`, `minimized`, `maximized`, `docked`, `label`, `icon`. |
| `spawnRef`, `spawnNode`, `spawnPost`, `spawnEntity`, `spawnElement` | `spawn` for each target shape. |
| `close`, `minimize`, `restore`, `toggleMaximize`, `focus` | Window lifecycle; each records a window act in the trail. |
| `collapseOpen()` | Minimizes every open window after a short collapse animation (`COLLAPSE_MS`). |
| `setRect`, `setNatural`, `setView`, `setSig`, `describe(id, label, icon)`, `retarget(id, target)` | Geometry, face, title, and replacing a target once resolved. |
| `dock`, `undock`, `setDockPlace`, `setDockH` | Docking to the top rail. |
| `hydrate()` | Once, when no window is open: reopens the saved windows as `ref` targets. |

Every change is saved 600 ms later with `navService.saveWindows`, one row per distinct address. A window with no address (the sign-in window) is not saved.

Module-level functions: `openInSideViewer(target)`, `openAuthInSideViewer(opts)`, `installSideViewerSink(root, open)` (called by the side viewer to register itself; returns the uninstaller), `consumeSideArm()`. A click or Enter inside the registered root arms the sink for 2.5 seconds, so a `spawn` that follows from that click navigates the side viewer instead of opening a window, unless it passes `flyout: true`.

### `stores/events.js` (`useEventsStore`)

State: `connected`, `standby`, `unreadCount`, `lastEvent`, `lastEventId`.

`connect()` asks `eventService.token()` for a stream token and opens an `EventSource` on `GET /api/events/stream`, resuming from `lastEventId`. It does nothing without a `pathos_token`, so a ghost session has no stream. Each message sets `lastEvent`; components watch that field. On a `yield` event from the server, or an error while the tab is hidden, the store stands by: it closes the stream and polls the unread count every 30 seconds until the tab is visible or focused again. Otherwise it reconnects with a doubling delay from 4 to 60 seconds. Other actions: `disconnect`, `refreshUnread`, `ack(ids)`, `ackAll`.

## Dock stores

All share `isOpen`, `isMinimized`, `isMaximized` and `open`, `close`, `minimize`, `restore`, `toggleMaximize` (the contract is in `dashboard/doc/ui/shell.md`). What each adds:

| Store | Extra state | Extra actions and exports |
|---|---|---|
| `stores/maker.js` (`useMakerStore`) | `drafts`, `activeId`, `lastPosted`, `lastEdited` | `addDraft`, `setActive`, `removeDraft`, `patchDraft`, `parkDraft`, `openCommentDraft(parent)` (finds or creates the draft replying to that parent), `notePosted(parent, created)`, `noteEdited` (an edit made in place was saved: the feed and the minis that show the element read it again); getters `activeDraft`, `draftCount`; export `draftLabel`. |
| `stores/capture.js` (`useCaptureStore`) | `tabs`, `activeId`, `receipts` | `open(method)` (a new tab; without a method, the tabs it has), `addTab`, `setActive`, `removeTab`, `discardTab`, `patchTab(tab, …)`, `patchNote(tab, …)`, `resetNote(tab)`, `pushReceipt`; getters `activeTab`, `tabCount`, `isBusy`; exports `CAPTURE_METHODS`, `METHOD_ICONS`, `blankNote`, `noteIsDirty`, `tabHasWork`, `captureLabel`. |
| `stores/schemaBuilder.js` (`useSchemaBuilderStore`) | `drafts`, `activeId`, `populate` | `addDraft`, `setActive`, `removeDraft`, `patchDraft`, `openFromWalk(walk, viewerEntityId)`, `openForkDraft(walk)`, `beginPopulate(skeletonId)`, `endPopulate()`, `deliverFresh(kind, address, primary)`; export `builderLabel`. |
| `stores/labelMaker.js` (`useLabelMakerStore`) | `selected` | `openAt(label)`, `select(label)`. |
| `stores/bugs.js` (`useBugsStore`) | `kind`, `draft`, `meta`, `receipts` | `open(kind)`, `toggle`, `setKind`, `patch`, `addRef`, `removeRef`, `pushShot`, `settleShot`, `removeShot`, `resetDraft`, `pushReceipt`; getter `hasWork`; exports `BUG_KINDS`, `KIND_META`, `bugLabel`. |
| `stores/chat.js` (`useChatStore`) | `activeChatId`, `drafts`, `chats`, `chatsLoaded` | `setActive`, `loadChats` (one request in flight at a time), `markRead`, `draftFor`, `setDraft`, `clearDraft`; getter `standing` (open and not minimized). |
| `stores/dashboard.js` (`useDashboardStore`) | `isEditing`, `tabs`, `activeId` | `openTab({ skeletonId, name, path })`, `closeTab`, `select`, `nameTab`, `setEditing`; getter `activeTab`. |
| `stores/identity.js` (`useIdentityStore`) | `organizations`, `delegations`, `storage`, `keys`, `keyTranslate`, `keyAsk`, `badgePrefs`, loaded flags | `toggle`, `openAt(spot)` (open on one section; that section scrolls itself into view and clears `spot`), `load(force)`, `loadKeys`, `revokeKey`, `setKeyPins`, `newChromeKey`, `newPublishKey`, `newTranslateKey`, `newAskKey`, `loadStorage`, `linkGoogle`, `redeemGoogleLink`, `unlinkGoogle`, `setStorageMode`, `syncStorage`, `loadDelegations`, `revokeDelegation`, `toggleBadge`; getters `actingOrg`, `badges`, `shownBadgeIds`, `shownBadges`. |

The populate hand-off: while a skeleton instance is being filled, `beginPopulate` sets `populate`. A post, upload or capture created meanwhile is offered to `deliverFresh`, which returns true when it took the element (the instance editor then lists it as a fresh candidate) and false when nothing is being populated.

Stores with drafts call `load()` lazily and `persist()` after each change; a draft survives a reload.

## Small stores

| Store | State | Behaviour |
|---|---|---|
| `stores/geo.js` (`useGeoStore`) | `choice`, `coords` | `maybeAsk()` asks once with a dialog, then `capture()` reads the browser position and rounds it to one decimal before storing. A denied choice is never asked again. |
| `stores/labelSuggestions.js` (`useLabelSuggestionsStore`) | `byNode`, `order`, `now` | `track(nodes, icon)` requests suggestions for new nodes; `listen()` watches the event stream and polls every 10 seconds; an entry waits at most 3 minutes; `decide(nodeId, sid, accept)` accepts or discards one; `retry(id)`; getter `entriesFor`. |
| `stores/transcripts.js` (`useTranscriptsStore`) | `byNode`, `order` | `offer(nodes, icon)` lists recordings that can be transcribed; `accept(id)` requests the transcript, `decline(id)` drops the offer; `listen()` watches events and polls every 6 seconds for up to 20 minutes; getter `entriesFor`. |
| `stores/siteIcons.js` (`useSiteIconsStore`) | `byHost` | `want(host)` queues a host; requests are batched 40 ms apart, at most 40 hosts each; a host the server reports as pending is retried twice. `byHost[host]` is an icon entry, or null when there is none. |
| `stores/typing.js` (`useTypingStore`) | `flag`, `entity`, `identities`, `loaded`, `device`, `on`, `noticed`, `stateRef`, `since`, `busy`, `error`, `noticeDismissed`, `queued`, `dropped` | The recorder's switch. `flag` is the build flag `TYPING_FLAG`. Getters: `recording` (everything needed to record is true), `face` (`waiting`, `on`, `off`), `showNotice`. Actions: `identify`, `load`, `set(on)`, `sync(on)`, `toggle`, `answer(on)`, `dismissNotice`, `reopenNotice`, `forget`, `adoptEntity`. |

## Composables

### `useStateHolder(defaults, opts)`

Gives a page state that returns with Back / Forward.

```js
const holder = useStateHolder({ selectedId: null }, { targetType: 'label' })
holder.state.selectedId = 7
await loadData()
holder.restore()
```

- `opts`: `key` (default `route.fullPath`), `targetType`, `targetId`, `trackScroll` (default true).
- Returns `{ key, state, restore, trackContainer, describe, recordInteraction, flush }`.
- `state` is reactive; every change is saved through `navStore.saveState`. Values must survive JSON.
- `restore()` reapplies the window scroll (scaled if the page height changed), each scroller registered with `trackContainer(elRef, name)`, and the return focus: the element whose `data-nav-focus` equals the route the reader came back from is scrolled into view and gets the class `nav-return-halo`.
- Reserved keys inside `state`: `__scroll`, `__title`, `__hash`, and `__c_<name>` per tracked container.
- When the route changes but the same page component stays mounted, the holder flushes and rekeys itself, unless a fixed `key` was given.

### `usePin(spec, { onChanged })`

`spec` is a function returning `{ kind, id, address, label }`. Returns `{ pinType, pinnable, pinned, pinBusy, pinTitle, togglePin }`. Pinnable prefixes are the keys of `PIN_TYPE`: nodes, labels, skeletons, posts and dashboards (the last three pin as `skeleton`). The pin set is loaded once for the whole app (`loadPins`); `togglePin` updates it optimistically, records a `PIN` or `UNPIN` act, and bumps `pinsEpoch`. `reloadPins()` refetches.

### `useTrash(spec)`

`spec` returns `{ kind, id, label, ownerId }`. Returns `{ trashType, throwable, thrown, trashBusy, trashTitle, trashIcon, toggleTrash }`. Throwable prefixes are the keys of `TRASH_TYPE`: nodes, skeletons, posts, dashboards, paths, links. `throwable` also requires the viewer (or their root entity) to own the element; an unknown owner counts as owned. Throwing shows a notice with Undo. Module functions: `throwElement`, `restoreElement`, `toggleElement`, `isThrown`, `forgetThrownItem`; `trashEpoch` bumps on every change. The set of thrown items lives in memory for the page's lifetime.

An unclear answer (none, a 5xx other than 507, or 40901 on a throw and 40400 on a restore) is checked against `GET /api/trash/state` before anything is said: the server may have finished the work after the client stopped waiting. Only a confirmed state is marked; otherwise the act is reported as failed. One act at a time per element.

### `useElementCard(props, emit, spec)`

Called by every kind's card. `spec` returns `{ kind, id, address, label, ownerId, target, text }`; `text` says the card draws text that can be translated. Exports `CARD_PROPS` and `CARD_EMITS`, which every card spreads into its own props and emits.

Returns ready-made action objects for `CardCap` (`openAct`, `shareAct`, `skeletonAct`, `pinAct`, `trashAct`, `translateAct`), `translated` (`{ fields, lang }` or null), plus `isOwner`, `isOpen` (a window showing this element is open), `openWindow`, `openSkeleton`, `share`, `totals` and `threadStats` (comment and fork counts, read with `refService.comments` / `refService.forks` unless the host passed `thread`), `onStat`, and the inline composer state (`composing`, `commentParent`, `closeComposer`, `onCommented`).

It injects `cardShare` from `CardPanel` and `cardSkeletonFace` from a host that can flip to the skeleton face in place; without the latter, the skeleton action opens a window with `view: 'skeleton'`.

### `useTranslation.js`

`useTranslation(address)` gives a component the shared state of one address: `state`, `view` (`loading`, `idle`, `ready`, `working`, `have`, `same`, `problem`, `empty`, `too_long`, `no_way`, `offline`, `funds`), `reason`, the picks (`lang`, `agent`, `way`) and the acts (`press`, `pickLang`, `pickAgent`, `pickWay`, `order`, `show`, `toggle`, `stopWaiting`, `retry`, `dismiss`).

- Nothing is requested until `press`. The default language is the interface's.
- An open order is read again after 1 second, then 1.4 times slower each time up to 6 seconds; reading stops while the page is hidden or nobody draws the address, and goes on when it is seen.
- `sessionStorage` `pathos_translate` keeps ids and choices per address, never text, for the signed-in owner; a reload takes an open order up again (one whose id had not arrived is looked up in the summary) and shows a shown translation again. The keys are drawn only when the boot check (`GET /identity/verify` → `translate`, asked by `startTranslations` in `App.vue` and again on an identity change) says this person can order; a 404 from the routes takes them away again.
- A 404 means either "off" or "no such element"; a summary request without `ref` tells them apart (404 or 400).
- `pay` is always sent, so what the panel said is what is charged.
- Module functions for whoever only draws: `translatedOf(address)`, `showOriginal(address)`, `forgetTranslation(address)` (after an edit), `translatableAddress(address)`, `translationsOff`.

### `useRenderDepth.js`

A preview can contain previews. The budget is a number provided down the component tree:

- `provideRenderDepth(ref)` sets it; `useRenderBudget()` reads it (null when nobody provided one); `consumeRenderLayer()` provides one less to descendants; `budgetExhausted(budget)` is true at zero.
- Constants: `DEPTH_DEFAULT` 2, `DEPTH_MIN` 0, `DEPTH_MAX` 4. `readStoredDepth()` / `storeDepth(n)` keep the reader's choice under `DEPTH_STORE_KEY`.

### `useWindowedFeed(options)`

Reads a list as blocks of `FEED_BLOCK_SIZE` (10) items and keeps at most `FEED_LIVE_BLOCKS` (4) consecutive blocks mounted. Blocks above and below are replaced by two spacers sized from measured heights, so the scrollbar represents the whole list and any block can be jumped to. The host supplies `fetchBlock(index)` returning `{ items, total, filtered }`; a block shorter than the block size is the end. Used by `components/posts/FeedStream.vue`.

### `useLinkCatch(options)`

Watches authored text for finished bare links and pasted files. For each catch it asks what the link is (`embedService.resolve`) and whether the author already has it (`nodeService.lookupLink`, `nodeService.lookupFile` by hash and size). Returns `{ catches, pending, catchUrls, catchFiles, onPaste, scan, reset, add, use, dismiss }`. It also recognises an address of an existing element in any written form, looks it up and writes its reference as a mini viewer; a bare run of hex is never looked up, as it may be a key. A new link or file, and one the author already has, each wait for an accept and are then written as a mini. A file above `CATCH_FILE_CAP` (25 MB) is listed with an error instead of an add action. Rendered by `LinkCatchList`.

### `useMadeByLens({ onChange })`

The feed's filter by who made the content. Returns `{ shown, kept, on, mark, markText, title, saving, save, toggle, KINDS, WORDS }`. Reads and saves the viewer's default through `feedService.getMadeBy` / `setMadeBy`. `shown` is false for a ghost session.

### `useTypingRecorder.js`

`installTypingRecorder({ router, pinia, authStore })` is called once from `boot/typing.js`; with the build flag off it installs nothing. It listens on the document (capture phase) for `beforeinput`, `input`, `focusin`, `focusout`, cuts what is typed into blocks and sends them from a queue. `useTypingRecorder()` returns the recorder for the code paths that must seal a stream at a known moment (`beforeLogout`, `beforeIdentityChange`, and the submit paths of the docks). Other exports: `registerTypingAdapter(el, { read })` for an editor whose text is not a plain input, `typingPulse`, `typingDeviceBlocks`, `typingStreamText`, `typingRecorderDebug`. Fields are classified by the attributes `data-typing-surface` and `data-typing-field`; `data-typing="off"` excludes a subtree.

### Geometry composables

| Composable | Exports | Meaning |
|---|---|---|
| `composables/useHeaderSlide.js` | `headerY`, `slideTo(px)`, `rememberSlide()`, `maxSlide()`, `phonePaneY(pane)`, `engageHeaderSlide()`, `releaseHeaderSlide()`, `settleHeaderSlide()`, `PHONE_Q`, `MIN_FEED` | The rail's offset from the top, published as `--header-y` on `<html>`. Engaged by reference count; when the last user releases, the offset returns to 0. On a phone the offset follows `windows.mobilePane`. |
| `composables/useTopDock.js` | `railTop`, `railBottom`, `dockFloor`, `measureDock()`, `armTopDock()`, `overRail(y)`, `dockedRectOf(viewer)`, `clampDockX(x, w)`, `DOCK_MIN_H`, `UNDOCK_PX` | Where the rail is and how tall a docked window is by default (down to the side viewer's foot, else to the footer). |
| `composables/useMediaArena.js` | `useMediaArena()` returning `{ arena, roam, measure, friezeH, crownBottom, footerH }` | `arena` is where a new window opens; `roam` is where a window may be dragged (the whole viewport). |
| `composables/useMediaWindowGestures.js` | `useMediaWindowGestures({ viewer, store, roam, measure, friezeH, canDock })`, `HANDLES`, `DOCKED_HANDLES`, `FREE_MIN_H` | Returns `{ HANDLES, dragging, resizing, onBarPointerDown, onHandlePointerDown }` for `ElementFlyout`. |
| `composables/useSeamAnchor.js` | `seamAnchor`, `seamEdge`, `seamRails`, `seamHeld`, `seamStub`, `anchorSeam(x, handle, edge, rails)`, `releaseSeam()`, `shiftSeam(e)`, `chainStart(rails, winW)` | One writer (the feed page), many readers. `seamStub` is the folded feed's right edge. `anchorSeam` also paints `--feed-rail-ll`, `--feed-rail-lr`, `--feed-rail-rl`, `--feed-rail-rr` and the class `is-feed-railed` on `<html>`. |
| `composables/usePieceDrag.js` | `usePieceDrag({ begin, cell, off, onDrag })` returning `{ down, move, up, key, click, cancel }` | A drag starts after 4 px of travel; arrow keys move a piece one cell, eight with Shift; `click(go)` runs `go` only if no drag happened. |
| `composables/usePhonePortrait.js` | `phonePortrait`, `PHONE_PORTRAIT_Q` | True when the viewport is at most 600 px wide and upright. |
| `composables/useNestedMediaBudget.js` | `useNestedMediaBudget(elRef)` | A ref with the pixels the enclosing `.mini-panel` chain spends on heads and feet, so nested media can shrink by that much. A `data-media-budget` ancestor ends the chain. |
| `composables/useAurora.js` | `AURORA_WHEEL`, `resolveWheel`, `makeAuroraStops`, `makeAuroraPainter`, `useAurora` | Builds drifting gradient stops from a wheel of tones. |

## Traps

- State that must survive Back / Forward goes in a state holder, not in a store or `localStorage`: the holder is keyed by route, so two visits to different elements do not share it.
- State that must survive a reload on this device only (drafts, geometry) goes in `localStorage` under a `pathos_` key, written by the store that owns it. Add the key to the map above.
- Do not open an `EventSource` yourself; watch `useEventsStore().lastEvent`. The store is the one place that honours the server's `yield` event and stands by in hidden tabs.
- After changing pins outside `usePin`, bump the layout's refresh (emit `pins-changed`) or call `reloadPins()`, or the footer tack and the pins window go stale.
- `navStore.push` decides Back versus Forward by comparing the route with the neighbouring cursor entries; two adjacent entries with the same route cannot be told apart.
- `spawn` without `flyout: true` may be captured by the side viewer when the click came from inside it. Code that must open a floating window passes the flag.
- A ghost session has `auth.may(word)` false for anything outside its grants; gate write doors with `joinDoor(word)` rather than hiding buttons.
- `useStateHolder` relies on being called in `setup`; it registers route-leave and unmount hooks.
