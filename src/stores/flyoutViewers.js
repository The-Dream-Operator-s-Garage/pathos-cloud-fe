// FLYOUT VIEWERS — N simultaneous floating element-viewer windows over the
// arena. Born 2026-08-04 as `mediaViewers.js` (docs/plans/
// floating-media-viewer.md, node previews only); **FUSED 2026-08-17 (user
// ask)** with the feed's element flyout into ONE window family: a viewer's
// TARGET is now any element — an enriched NODE (the media faces), a feed
// POST item (the embedded postcard), or a bare REF still to resolve — and
// every window carries the media family's whole posture (fit-engine spawn,
// drag/resize, park tabs, foot actions) plus the element/skeleton view
// switch. The single-instance skeleton flyout and its `flyouts.js` window
// store died in the fusion: opening a second element pops a SECOND window.
//
// Per-viewer flags live HERE, the family-store precedent (maker/uploader/
// chat keep their own state and only borrow z-order from the windows
// store): windows.js stays the one z authority, reached through the
// key-agnostic `flyout:<id>` keys, so viewers interleave with the docks
// without the store learning a thing.
//
// ⭐ WINDOWS ARE STATE NOW (2026-09-06, user ask). "Nothing is persisted —
// a viewer window is session furniture" was this store's founding line and
// it is retired: a reload emptied the minimize rail, and the user's ask
// puts the tab bar on the same footing as the navigation trail. Two halves,
// each in the place that suits it:
//   · THE TRAY — which windows are open right now, with their geometry —
//     is a document, persisted whole to the reserved `__windows` nav_state
//     row and rehydrated by `hydrate()` on boot. Windows come back as REFS
//     (`nodes/<hash>` / `skeletons/<hash>`) and resolve themselves exactly
//     as a fresh spawn does, so nothing here has to know how to rebuild an
//     enriched node.
//   · THE STORY — opened / minimized / restored / maximized / closed,
//     forever — is a LOG, and goes to the navigation trail's sub-stacks
//     (navStore.recordWindow) plus the on-chain WINDOWS + WINDOW_TRAY path
//     skeletons the API drives off those same events.
//
// An OPEN is also a trail STOP: a floating window is the second way to be
// on an element, and being on it in a window is being on it.
//
// The GEOMETRY FIELDS (`rect`, `natural`, `minimized`, `maximized`) and
// the `setRect` seam keep their mediaViewers names on purpose: the fit
// engine (utils/mediaFit) and the gesture composable
// (useMediaWindowGestures) are written against exactly that shape, and the
// fusion's whole point was to take those behaviors unchanged.
import { defineStore } from 'pinia'
import { useWindowsStore } from './windows'
import { useNavStore } from 'src/stores/navigation'
import { navService } from 'src/services/nav.service'
import { kindFor } from 'src/utils/kinds'
import { entityHandle } from 'src/utils/entityKind'

let seq = 0

// ── What a window IS, for the two systems outside this store ──────────
// `refOf`   the persistable address — what hydrate() re-spawns from.
// `placeOf` the trail's view of it: the route/type/id triple that makes a
//           windowed element the same STOP as the page for that element
//           (you were on node 5 either way — the surface is only how).
const refOf = (target) => {
  if (!target) return null
  if (target.kind === 'node') return target.node?.path || null
  if (target.kind === 'post') return target.item?.skeleton_path || null
  if (target.kind === 'ref') return String(target.ref).replace(/^pathos:/, '')
  // An entity window persists as `entities/<hash>` — the address arrives
  // with the entity read (the face retargets the window with it), so a
  // window spawned off a bare id is persistable the moment it has loaded.
  if (target.kind === 'entity') return target.entity?.path || null
  // THE ELEMENT WINDOW (2026-09-21) persists as its address — it opened on
  // one and resolves the same way on boot.
  if (target.kind === 'element') return target.address || null
  return null
}

const placeOf = (target, label = '') => {
  if (!target) return null
  if (target.kind === 'node') {
    const n = target.node
    if (!n?.id) return null
    return {
      targetRoute: `/nodes/${n.id}`,
      targetType: 'node',
      targetId: n.id,
      targetLabel: label || `Node #${n.id}`,
      targetPath: n.path || null
    }
  }
  if (target.kind === 'post') {
    const it = target.item
    if (it?.skeleton_id == null) return null
    return {
      targetRoute: `/posts/${it.skeleton_id}`,
      targetType: 'post',
      targetId: it.skeleton_id,
      targetLabel: label || it.title || `Post #${it.skeleton_id}`,
      targetPath: it.skeleton_path || null
    }
  }
  // An ENTITY window (2026-09-11) is the second way to be on a profile —
  // the same stop the `/entities/:id` page opens, so the trail reads "you
  // were on talavero" whichever surface you were on it through.
  if (target.kind === 'entity') {
    const e = target.entity
    if (!e?.id) return null
    return {
      targetRoute: `/entities/${e.id}`,
      targetType: 'entity',
      targetId: e.id,
      targetLabel: label || entityHandle(e),
      targetPath: e.path || null
    }
  }
  // An ELEMENT window (2026-09-21 — labels, moments, paths, links, secrets:
  // the fifth target, the kind's Mini in a box) is the same stop as that
  // element's page; the summary it resolved carries the route and the id.
  if (target.kind === 'element') {
    const addr = String(target.address || '')
    const prefix = addr.split('/').slice(-2)[0]
    const sum = target.summary || null
    const route = sum?.route || `/${addr}`
    return {
      targetRoute: route,
      targetType: kindFor(prefix).kind,
      targetId: sum?.id ?? null,
      targetLabel: label || sum?.primary || addr.split('/').pop()?.slice(0, 10) || 'Element',
      targetPath: addr
    }
  }
  // A bare ref has no id until it resolves — it still deserves a stop, keyed
  // by the address itself, and `retarget` upgrades it the moment it knows.
  if (target.kind === 'ref') {
    const addr = String(target.ref).replace(/^pathos:/, '')
    const prefix = addr.split('/').slice(-2)[0]
    return {
      targetRoute: `/${addr}`,
      targetType: kindFor(prefix).kind,
      targetId: null,
      targetLabel: label || addr.split('/').pop()?.slice(0, 10) || 'Element',
      targetPath: addr
    }
  }
  return null
}

// The tray is written on every open / park / close. Debounced because a
// drag-resize ends in a burst and a window's geometry is never worth
// blocking on.
// ── THE SIDE VIEWER'S SINK (2026-10-07 eve, user ask: "if i click on a
// referenced item inside the item im viewing from the side viewer, I should
// be redirected inside it to the referenced item … make sure this works for
// all components"). Every door on the platform — chips, minis, the entity
// and moment link doors — ends in `spawn` below, so the rule is stated HERE
// once rather than in forty components: a press that STARTED inside the
// side viewer arms the sink, and the next spawn inside the window
// (`SIDE_ARM_MS`, long enough for a door that reads first, like the moment
// door) is handed to the viewer instead of opening a floating window. One
// press, one diversion — the arm is consumed. `opts.flyout` is the escape
// hatch for the viewer's own "open it as a window" doors.
const SIDE_ARM_MS = 2500
let _sideSink = null
let _sideArmedAt = 0

// Installed by SideViewer on mount; returns the remover. `root` is the
// viewer's box, `open(target)` its navigator. The listener sits on WINDOW in
// the capture phase so it runs before the entity door (a document capture
// listener that spawns synchronously).
export function installSideViewerSink (root, open) {
  const arm = (e) => {
    _sideArmedAt = root && e.target && root.contains(e.target) ? performance.now() : 0
  }
  const armKey = (e) => {
    if (e.key === 'Enter' || e.key === ' ') arm(e)
  }
  window.addEventListener('click', arm, true)
  window.addEventListener('keydown', armKey, true)
  _sideSink = { root, open }
  return () => {
    window.removeEventListener('click', arm, true)
    window.removeEventListener('keydown', armKey, true)
    if (_sideSink && _sideSink.root === root) _sideSink = null
    _sideArmedAt = 0
  }
}

// True (and spent) when the current press began inside the side viewer —
// the router guard's question for plain links to element pages.
export function consumeSideArm () {
  if (!_sideSink || !_sideArmedAt || performance.now() - _sideArmedAt > SIDE_ARM_MS) return false
  _sideArmedAt = 0
  return true
}

// ── THE SIDE DOOR (2026-10-18, user ask: "for the mini viewer family, if i
// click on the item (its title), it currently takes me to its individual
// page. Instead, make the item be opened on the side viewer. we don't want
// to use the individual page by now"). The sink above diverts presses that
// START inside the side viewer; this is the door that sends an element
// there from ANYWHERE — a Mini on the feed, in a window, in a dashboard
// cell. Where no side viewer is mounted (a phone's other pages, the
// dashboard page) the element opens as a floating window: the individual
// page is never the fallback. Called after `defineStore` below runs, so
// the store is in scope by the time anyone presses.
export function openInSideViewer (target) {
  if (!target) return
  // A press inside the viewer armed the sink; this door already went there,
  // so spend the arm — a later, unrelated spawn must not be diverted.
  _sideArmedAt = 0
  if (_sideSink) { _sideSink.open(target); return }
  // ⭐ 2026-12-26: a typing trace (`{ kind: 'typing', ref, version, label }`,
  // the header's typing section) is a face of the SIDE viewer only. Where
  // none is mounted it opens the text itself as a window, whose own TYPING
  // section carries the trace.
  if (target.kind === 'typing') target = { kind: 'ref', ref: String(target.ref).replace(/^posts\//, 'skeletons/') }
  useFlyoutViewersStore().spawn(target, { flyout: true })
}

// ── THE AUTH DOOR (2026-12-27, docs/plans/free-trial.md § Login form, T4):
// the login / signup form (components/auth/AuthForm.vue) as a stop of the
// side viewer — `{ kind: 'auth', reason, counter }`, a component face like
// the typing trace. `reason: 'quota'` draws the wall banner and `counter`
// names the budget counter that ran out (the 507 / 50710 answer's). Where no
// side viewer is mounted it opens as a floating window with the same form.
// One auth stop and one auth window at most: a second call re-reasons the
// one that stands. Never persisted (it has no address) and never on the
// navigation trail.
export function openAuthInSideViewer ({ reason = '', counter = '' } = {}) {
  openInSideViewer({ kind: 'auth', reason: String(reason || ''), counter: String(counter || '') })
}

let _saveTimer = null
const SAVE_DEBOUNCE_MS = 600
// How long a phone window takes to shrink back into the rail before it parks
// (`collapseOpen`) — ElementFlyout's `flyout-phone-collapse` keyframes run
// exactly this long; move the two together.
export const COLLAPSE_MS = 180

// One identity per element, whatever the door: re-triggering the same
// element restores + fronts the window it already has instead of stacking
// a twin — N windows for N elements, never two for one.
const identityOf = (target) => {
  if (!target) return null
  if (target.kind === 'node') return 'node:' + target.node?.id
  if (target.kind === 'post') return 'post:' + target.item?.skeleton_id
  if (target.kind === 'ref') return 'ref:' + String(target.ref)
  if (target.kind === 'entity') return 'entity:' + target.entity?.id
  if (target.kind === 'element') return 'element:' + target.address
  // the auth form (2026-12-27): one window, whatever the reason
  if (target.kind === 'auth') return 'auth'
  return null
}

export const useFlyoutViewersStore = defineStore('flyoutViewers', {
  state: () => ({
    // { id, target: {kind:'node',node} | {kind:'post',item} | {kind:'ref',ref}
    //               | {kind:'entity',entity} (2026-09-11 — the entity window)
    //               | {kind:'element',address,summary} (2026-09-21 — labels /
    //                 moments / paths / links / secrets: the kind's Mini panel
    //                 as the element face, the surround walk as the skeleton),
    //   rect: {x,y,w,h}|null, natural: {w,h}|null, minimized, maximized,
    //   label, icon, view }
    // `view` (2026-09-23, the feed card's EDIT door) is the FACE the window
    // was asked for or last switched to — 'element' | 'skeleton' — and null
    // while nobody has chosen, which means the kind's own default (posts,
    // nodes, entities and elements on the element; a bare ref on the
    // skeleton). It lives HERE rather than in the window because a door has
    // to be able to ask for a face before the window exists (the edit button
    // spawns a post straight onto its skeleton) and the feed has to be able
    // to read which posts stand on it (the edit button's lit state).
    // `node`/`item` arrive ENRICHED from their triggers (NodeMini's card,
    // the feed's item) — the viewer never re-fetches what it was handed.
    // `rect` stays null until the fit engine places the window (the shell
    // hides it for that frame so nothing flashes at a wrong size).
    // `label`/`icon` are what the parked tab draws — written back by the
    // window as its header resolves, so a tab and the window it restores
    // are never two different names.
    // `docked` / `dockH` (2026-11-03) — THE TOP DOCK: a window ATTACHED to
    // the top rail (composables/useTopDock). Docked, its `rect.x` / `rect.w`
    // are its place along the rail and `rect.y` / `rect.h` sleep as its free
    // posture; its top is the rail's lip and its foot the side viewer's
    // bottom edge, unless the south rim wrote `dockH`. A docked window
    // parks as a BUTTON on the rail (components/media/FlyoutTopDock), never
    // as a tab in the row below — see `parked`. Desktop only: on a phone
    // (`windows.isMobile`) the flags are kept but read as free.
    viewers: [],
    // When the boot put docked windows back (performance.now(), 0 = it did
    // not) — the header leaves that row alone while its names land.
    restoredAt: 0
  }),

  getters: {
    // A docked window parks on the RAIL as its own button, not in the tab
    // row (2026-11-03) — except on a phone, where nothing docks.
    parked: (s) => {
      const desk = !useWindowsStore().isMobile
      return s.viewers.filter(v => v.minimized && !(desk && v.docked))
    },
    // The parked windows NEWEST-PARKED FIRST (2026-10-13, user ask, the
    // phone's tab wall: "order them by most recently minimized so I first see
    // what I've just minimized"). `parked` keeps the spawn order for the
    // desktop row.
    parkedByRecency: (s) => {
      const desk = !useWindowsStore().isMobile
      return s.viewers.filter(v => v.minimized && !(desk && v.docked)).sort((a, b) => (b.parkedAt || 0) - (a.parkedAt || 0))
    },
    // THE TOP DOCK's windows, open or parked — the rail's buttons. Empty on
    // a phone (the flags sleep there).
    dockedViewers: (s) => (useWindowsStore().isMobile ? [] : s.viewers.filter(v => v.docked && v.rect)),
    byId: (s) => (id) => s.viewers.find(v => v.id === id) || null,
    // The feed cards light their triggers off this: which POST elements
    // hold an OPEN (not parked) window right now.
    openPostIds: (s) => s.viewers
      .filter(v => !v.minimized && v.target.kind === 'post')
      .map(v => String(v.target.item.skeleton_id)),
    // …and which of those stand on the SKELETON face — the posts being
    // EDITED (2026-09-23): the cap's edit button lights off this the way
    // its flyout button lights off `openPostIds`.
    editPostIds: (s) => s.viewers
      .filter(v => !v.minimized && v.target.kind === 'post' && v.view === 'skeleton')
      .map(v => String(v.target.item.skeleton_id))
  },

  actions: {
    // The auth door as an action (`openAuthInSideViewer` below the sink):
    // for callers that hold the store and not the module.
    openAuth (opts = {}) { openAuthInSideViewer(opts) },

    spawn (target, opts = {}) {
      const identity = identityOf(target)
      if (!identity) return null
      // A press inside the side viewer navigates the VIEWER (see the sink).
      if (!opts.rehydrating && !opts.flyout && consumeSideArm()) {
        _sideSink.open(target)
        return null
      }
      // ONE WINDOW PER ELEMENT, WHATEVER THE DOOR (2026-09-21 PM): a chip
      // opens by ADDRESS (`spawnRef`) while a card or a mini opens by the
      // enriched row (`spawnPost` / `spawnNode`), and those are different
      // identities until the ref window resolves — so a second window would
      // open for the same post. The persistable address is the same on both
      // sides (`refOf`), so a match on it is a match on the element.
      const ref = refOf(target)
      const existing = this.viewers.find(v => identityOf(v.target) === identity || (ref && refOf(v.target) === ref))
      if (existing) {
        // ⚠ A REHYDRATION THAT LANDS HERE IS A DUPLICATE, NOT A RESTORE.
        // The tray can hold two rows for one element — a ref-door window
        // and an element-door window have different identities until the
        // ref one retargets, and after that they are the same element in
        // two windows, which this store's founding rule forbids. Boot is
        // where that collapses: keep the first, drop the second, and
        // record NOTHING (a reload must never mint window events, or the
        // trail becomes a boot log).
        if (opts.rehydrating) return existing.id
        // Re-triggering a PARKED window is a restore, and reads as one in
        // the trail; re-triggering an open one is just a focus and is not
        // an event at all (it would spam the sub-stack with noise).
        const wasParked = existing.minimized
        existing.minimized = false
        // A door that names a FACE turns the window to it (2026-09-23 — the
        // card's edit button on a post whose window is already up on the
        // postcard): fronting it on whatever face it happened to show would
        // answer a different press than the one made.
        if (opts.view) existing.view = opts.view
        // The auth window takes the newest reason (the wall, after a plain
        // sign-in door opened it).
        if (target.kind === 'auth') existing.target = target
        this.focus(existing.id)
        if (wasParked) this._record('RESTORE_WINDOW', existing)
        this._persist()
        return existing.id
      }
      const id = 'fv' + (++seq)
      const viewer = {
        id,
        target,
        rect: opts.rect || null,
        natural: null,
        minimized: !!opts.minimized,
        maximized: !!opts.maximized,
        label: opts.label || '',
        icon: opts.icon || '',
        view: opts.view || null,
        // THE TOP DOCK (2026-11-03) — a boot row comes back attached.
        docked: !!opts.docked,
        dockH: Number.isFinite(opts.dockH) ? opts.dockH : null,
        // Its button's distance from the window's centre (2026-12-23) — 0
        // unless the window met the viewport's edge and the button went on.
        dockOff: Number.isFinite(opts.dockOff) ? opts.dockOff : 0,
        // THE SIGNATURE (2026-12-08, T3) — the kinds.js prefix the window
        // is SHOWING (ElementFlyout's `sigKind`, written through `setSig`),
        // so the parked tab and the top dock's button letter in its ink
        // (`windowInk`). Derived, never persisted: every window stays
        // mounted while parked (`v-show`), so it re-signs itself on boot.
        sig: null,
        // THE PHONE COLLAPSE (2026-12-08, T3) — true for the COLLAPSE_MS
        // the window spends shrinking back into the rail before it parks
        // (`collapseOpen`). Never persisted.
        collapsing: false,
        // WHEN it parked (2026-10-13) — the phone's tab wall reads the
        // newest-parked first (`parkedByRecency`). A boot row carries the
        // stamp it was saved with; an old row without one gets its tray
        // index, which keeps the old relative order and loses to any real
        // minimize from here on.
        parkedAt: opts.minimized ? (opts.parkedAt || Date.now()) : 0
      }
      this.viewers.push(viewer)
      if (!viewer.minimized) this.focus(id)
      // A rehydrated window is not a new opening — it is the same window
      // the user left open, so it must not mint a second OPEN_WINDOW on
      // every reload (which would turn the trail into a boot log).
      if (!opts.rehydrating) this._record('OPEN_WINDOW', viewer)
      this._persist()
      return id
    },

    // ── The trail seam ──────────────────────────────────────────
    // One window event onto the navigation trail: OPEN_WINDOW opens (or
    // extends) a stop for the element, the rest land in that stop's
    // sub-stack. Never throws into a click — a window that cannot be
    // logged still opens.
    _record (code, viewer) {
      try {
        const place = placeOf(viewer?.target, viewer?.label)
        if (!place) return
        useNavStore().recordWindow(code, place)
      } catch (_) { /* logging is never the reason a window fails */ }
    },

    // ── The tray seam ───────────────────────────────────────────
    // The open set as a document: address, geometry, posture, and the
    // label/icon the parked tab draws (so a rehydrated tab letters itself
    // before its window has resolved anything). Windows with no resolvable
    // address are skipped — there would be nothing to re-spawn from.
    _persist () {
      if (_saveTimer) clearTimeout(_saveTimer)
      _saveTimer = setTimeout(() => {
        _saveTimer = null
        try {
          // One row per ADDRESS. Two windows can be open on one element
          // (see the rehydration note in `spawn`) and the tray is a set —
          // persisting both would re-create the duplicate on every boot.
          const seen = new Set()
          const rows = []
          for (const v of this.viewers) {
            const ref = refOf(v.target)
            if (!ref || seen.has(ref)) continue
            seen.add(ref)
            rows.push({
              ref,
              rect: v.rect,
              minimized: !!v.minimized,
              maximized: !!v.maximized,
              label: v.label || '',
              icon: v.icon || '',
              parkedAt: v.parkedAt || 0,
              // The face it was left on (2026-09-23) — a window parked
              // mid-edit comes back on the grid, not on the postcard.
              view: v.view || null,
              // Attached to the rail (2026-11-03) — a reload keeps it there.
              docked: !!v.docked,
              dockH: v.dockH ?? null,
              dockOff: v.dockOff || 0
            })
          }
          navService.saveWindows(rows)
        } catch (_) { /* the tray is an enhancement, never fatal */ }
      }, SAVE_DEBOUNCE_MS)
    },

    // ── Boot ────────────────────────────────────────────────────
    // Put the tab bar back. Every window returns as a REF and resolves
    // itself the way a fresh spawn does — a node window re-enriches, a post
    // window re-fetches its item — which is why nothing here needs to know
    // how to rebuild an enriched payload. Idempotent: a second call while
    // windows already stand is a no-op.
    async hydrate () {
      if (this.viewers.length) return
      try {
        const r = await navService.getWindows()
        if (!r?.success || !Array.isArray(r.windows)) return
        if (r.windows.some((w) => w?.docked)) this.restoredAt = performance.now()
        for (const [i, w] of r.windows.entries()) {
          if (!w?.ref) continue
          this.spawn({ kind: 'ref', ref: String(w.ref) }, {
            rect: w.rect || null,
            minimized: !!w.minimized,
            maximized: !!w.maximized,
            label: w.label || '',
            icon: w.icon || '',
            view: w.view || null,
            docked: !!w.docked,
            dockH: w.dockH ?? null,
            dockOff: w.dockOff || 0,
            parkedAt: w.parkedAt || i + 1,
            rehydrating: true
          })
        }
      } catch (_) { /* an empty tab bar is the old behaviour, never fatal */ }
    },

    // The three doors, one per element shape the platform hands over.
    // `opts` rides through to `spawn` (2026-10-18: a WINDOW door passes
    // `{ flyout: true }` — the open_in_new glyphs always open a window,
    // even when pressed inside the side viewer).
    spawnNode (node, opts = {}) {
      if (!node || !node.id) return null
      return this.spawn({ kind: 'node', node }, opts)
    },
    // `opts.view` (2026-09-23): the face to open on — the card cap's EDIT
    // button asks for 'skeleton' (the post read as its slots); the flyout
    // button asks for nothing, the kind's default, the postcard.
    spawnPost (item, opts = {}) {
      if (!item || item.skeleton_id == null) return null
      return this.spawn({ kind: 'post', item }, { view: opts.view || null, flyout: !!opts.flyout })
    },
    spawnRef (ref, opts = {}) {
      if (ref == null || ref === '') return null
      return this.spawn({ kind: 'ref', ref: String(ref) }, opts)
    },
    // THE ENTITY DOOR (2026-09-11): `{ id }` is enough — the face reads the
    // entity itself and retargets the window with the full row (path,
    // handle, kind) as it lands. Whatever the trigger already knew
    // (a feed author's name + face, the identity chip's user) rides along
    // as the seed so the window opens lettered rather than as "entity #n".
    spawnEntity (entity, opts = {}) {
      const id = parseInt(entity?.id, 10)
      if (!id) return null
      return this.spawn({ kind: 'entity', entity: { ...entity, id } }, opts)
    },
    // THE ELEMENT DOOR (2026-09-21): any address the ref door does not
    // already own a window shape for. `summary` is the seed the window
    // letters itself with; the face re-reads the element as its Mini.
    spawnElement (address, summary = null) {
      if (!address) return null
      return this.spawn({ kind: 'element', address: String(address).replace(/^pathos:/, ''), summary })
    },

    // A REF window that resolved into a real element becomes that element
    // — same window, same rect, new target — so its title, tab, faces and
    // foot all speak for what it actually holds. The window drives this
    // as its resolution lands.
    retarget (id, target) {
      const v = this.byId(id)
      if (!v || !target) return
      const before = placeOf(v.target, v.label)
      v.target = target
      // The stop this window opened was keyed by the REF it opened on —
      // rewrite it to the element that ref turned out to name, in place.
      // Opening a second stop here would double every ref-door window in
      // the trail and leave the first one pointing at an unroutable
      // `/nodes/<hash>`.
      try {
        const after = placeOf(target, v.label)
        if (before?.targetRoute && after?.targetRoute && before.targetRoute !== after.targetRoute) {
          const nav = useNavStore()
          nav.refineStop(before.targetRoute, after)
          // ⚠ AND TELL THE CHAIN. The OPEN_WINDOW this window emitted
          // carried a ref with no element id, so the WINDOWS history path
          // and the WINDOW_TRAY membership got nothing — they link by row
          // id. This is the id arriving. Silent by construction: it must
          // not appear in the trail (see navService.SILENT_CODES).
          if (after.targetId != null) nav.recordSilent('WINDOW_RESOLVED', after)
        }
      } catch (_) { /* the window is fine either way */ }
      // The window now knows what it holds — re-persist so the tray stores
      // the resolved address rather than whatever ref opened it.
      this._persist()
    },

    // The window mirrors its resolved header down for the parked tab.
    describe (id, label, icon) {
      const v = this.byId(id)
      if (!v) return
      if (label) v.label = label
      if (icon) v.icon = icon
      // The header the window resolved is the best name anyone has for
      // this element — give it to the trail stop too, so the strip's wide
      // tile letters it instead of the hash the window opened on.
      if (label) {
        try {
          const place = placeOf(v.target, label)
          if (place?.targetRoute) useNavStore().renameStop(place.targetRoute, label)
        } catch (_) { /* cosmetic */ }
      }
      this._persist()
    },

    // The window's VIEW SWITCH writes through here (2026-09-23): the face
    // is store state now (see `view` in the state note), so the feed's edit
    // button can read it and the tray can keep it.
    setView (id, view) {
      const v = this.byId(id)
      if (!v) return
      v.view = view === 'skeleton' ? 'skeleton' : 'element'
      this._persist()
    },

    focus (id) {
      useWindowsStore().focus('flyout:' + id)
    },

    close (id) {
      const i = this.viewers.findIndex(v => v.id === id)
      if (i >= 0) {
        this._record('CLOSE_WINDOW', this.viewers[i])
        this.viewers.splice(i, 1)
      }
      useWindowsStore().release('flyout:' + id)
      this._persist()
    },

    minimize (id) {
      const v = this.byId(id)
      if (!v) return
      v.minimized = true
      v.parkedAt = Date.now()
      useWindowsStore().release('flyout:' + id)
      this._record('MINIMIZE_WINDOW', v)
      this._persist()
    },

    restore (id) {
      const v = this.byId(id)
      if (!v) return
      v.minimized = false
      this.focus(id)
      this._record('RESTORE_WINDOW', v)
      this._persist()
    },

    toggleMaximize (id) {
      const v = this.byId(id)
      if (!v) return
      v.maximized = !v.maximized
      // Only the growing half is an event — "maximized" is the act; coming
      // back down is the window returning to where it already was.
      if (v.maximized) this._record('MAXIMIZE_WINDOW', v)
      this._persist()
    },

    setRect (id, rect) {
      const v = this.byId(id)
      if (!v) return
      v.rect = { ...rect }
      // Geometry rides the same debounce as everything else, so a drag
      // costs one write on release rather than one per pointermove.
      this._persist()
    },

    setNatural (id, natural) {
      const v = this.byId(id)
      if (v) v.natural = natural ? { ...natural } : null
    },

    // ── THE TOP DOCK (2026-11-03) ─────────────────────────────────
    // Posture, not story: attaching and detaching are geometry, like a drag,
    // so neither mints a trail event (the trail's codes are the window's
    // open / park / restore / maximize / close). They persist, so a reload
    // finds the window on the rail where it was left.
    dock (id) {
      const v = this.byId(id)
      if (!v || v.docked) return
      v.docked = true
      v.dockOff = 0
      this._persist()
    },

    // Where the header's magnets put a docked window along the rail, and how
    // far its button stands from its centre (utils/headerMagnets).
    setDockPlace (id, x, off) {
      const v = this.byId(id)
      if (!v || !v.rect) return
      if (Math.round(v.rect.x) === x && (v.dockOff || 0) === off) return
      v.rect = { ...v.rect, x }
      v.dockOff = off
      this._persist()
    },

    // Off the rail, into `rect` — the free posture the window comes back to
    // (the gesture places it under the pointer). `dockH` is forgotten: the
    // next attach drops to the side viewer's foot again.
    undock (id, rect) {
      const v = this.byId(id)
      if (!v) return
      v.docked = false
      v.dockH = null
      v.dockOff = 0
      if (rect) v.rect = { ...rect }
      this._persist()
    },

    // The south rim of a docked window — null puts the foot back on the side
    // viewer's bottom edge.
    // ── THE PHONE COLLAPSE (2026-12-08, docs/plans/mobile-redesign.md T3 —
    // user ask: "tapping the arrow collapses the open window, then shows the
    // pane asked for"). Every standing window shrinks back into the rail it
    // grew from (ElementFlyout `.is-collapsing`, COLLAPSE_MS long) and then
    // parks on the tab wall; the promise settles once they have, so the
    // caller flips the pane onto an empty stage. Nothing open → resolves at
    // once.
    collapseOpen () {
      const open = this.viewers.filter(v => !v.minimized)
      if (!open.length) return Promise.resolve(false)
      for (const v of open) v.collapsing = true
      return new Promise((resolve) => {
        setTimeout(() => {
          for (const v of open) {
            v.collapsing = false
            if (this.byId(v.id) && !v.minimized) this.minimize(v.id)
          }
          resolve(true)
        }, COLLAPSE_MS)
      })
    },

    setSig (id, sig) {
      const v = this.byId(id)
      if (v && v.sig !== (sig || null)) v.sig = sig || null
    },

    setDockH (id, h) {
      const v = this.byId(id)
      if (!v) return
      v.dockH = h == null ? null : Math.round(h)
      this._persist()
    }
  }
})
