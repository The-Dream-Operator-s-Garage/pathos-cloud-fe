// Drag + proportional resize for one floating media viewer
// (docs/plans/floating-media-viewer.md). ONE Pointer-Events listener set
// covers mouse and touch: pointerdown on the bar (move) or on a rim
// handle (resize) captures the pointer, every move writes the clamped
// rect straight through the store — a single reactive object per frame,
// so the geometry keeps one source of truth and Vue stays comfortably
// ahead of the pointer — and release / cancel / unmount all funnel into
// one teardown. The hygiene is BottomSplitter's, restated for Pointer
// Events: body userSelect + cursor parked for the gesture and restored
// after, listeners removed on release AND onBeforeUnmount, and the
// gesture-state classes the shell wears kill its CSS transitions so the
// window tracks the pointer 1:1 instead of rubber-banding after it.
import { ref, nextTick, onBeforeUnmount } from 'vue'
import { clampRect, minSize, chromeOf, MIN_W } from 'src/utils/mediaFit'
import { dockedRectOf, measureDock, overRail, clampDockX, UNDOCK_PX, DOCK_MIN_H } from 'src/composables/useTopDock'
import { beginHeaderMove, pushFromDock, settleHeaderSoon } from 'src/utils/headerMagnets'

// ── THE TOP DOCK's three gestures (2026-11-03, composables/useTopDock) ──
// · ATTACH — a free window's bar drag whose POINTER reaches the top rail
//   docks the window there and then: it drops into its docked box (the
//   rail's lip to the side viewer's foot) and the same gesture goes on as a
//   slide along the rail.
// · SLIDE — a docked window's bar drag moves it horizontally only.
// · DETACH — pulling a docked window's bar `UNDOCK_PX` below where the
//   gesture stood on the rail lets it go: it takes its free size back under
//   the pointer, grabbed where it was grabbed, and the drag carries on free.
// Resizing a docked window is FREE (not the media ratio — its height is the
// rail's to give): east / west move its sides, south writes `dockH`. The
// north rims are not offered (the top is the rail's lip).
export const DOCKED_HANDLES = ['s', 'e', 'w', 'se', 'sw']

// The eight rim handles — edges first, then corners. The letters are
// compass directions: they double as the shell's class suffixes, and the
// anchor arithmetic below reads them for which edges move.
export const HANDLES = ['n', 's', 'e', 'w', 'nw', 'ne', 'sw', 'se']

// The shortest a FREE window may be pulled by its n / s edge (2026-12-08):
// the bar, the frieze, the foot and a sliver of face.
export const FREE_MIN_H = 120

// Directional cursors per handle — the hover affordance (CSS mirrors
// these) and the body cursor held for the whole gesture, so the arrow
// survives the pointer outrunning the thin strip mid-drag.
const CURSORS = {
  n: 'ns-resize',
  s: 'ns-resize',
  e: 'ew-resize',
  w: 'ew-resize',
  nw: 'nwse-resize',
  se: 'nwse-resize',
  ne: 'nesw-resize',
  sw: 'nesw-resize'
}

// The region every gesture is clamped to is `roam` — the WHOLE viewport
// (useMediaArena), not the spawn arena. A window is composed into the
// docks' half when it is born and free to be dragged anywhere after,
// which is why this composable never sees the arena at all.
export function useMediaWindowGestures ({ viewer, store, roam, measure, friezeH, canDock = () => false }) {
  const dragging = ref(false) // bar drag in progress
  const resizing = ref(null) // the active handle letter while a resize runs
  // The gesture's posture — re-based mid-drag when the window attaches to
  // or lets go of the top rail.
  let docked = false

  // Gesture scratch — plain locals, not refs: nothing renders off these,
  // they only carry state from pointerdown to pointerup.
  let pid = null // the captured pointerId
  let capEl = null // the capturing element (bar or handle)
  let origin = null // pointer position at gesture start
  let base = null // window rect at gesture start, pre-clamped
  let magnet = null // { session, dx0 } — a docked window's slide, run by the header's magnets
  let mode = null // 'move' | a HANDLES letter
  let mins = null // proportional shrink floor for this gesture
  let ratio = 16 / 9

  // The proportional law: window HEIGHT is an affine function of window
  // WIDTH — the media keeps `ratio` while the chrome adds constants on
  // both axes. Derived from the one point mediaFit exports (minSize)
  // plus the slope, instead of restating its chrome arithmetic here: a
  // rewrite of the fit engine's internals moves the point and these two
  // maps follow for free.
  const hOf = (w) => Math.round(mins.h + (w - mins.w) / ratio)
  const wOf = (h) => Math.round(mins.w + (h - mins.h) * ratio)

  const begin = (e, m) => {
    if (pid != null) return false // one gesture at a time (second touch)
    const v = viewer.value
    if (!v || !v.rect || v.maximized) return false
    if (e.button != null && e.button !== 0) return false // primary only
    // Re-measure the bands and pull a stale rect back inside BEFORE any
    // anchor is read off it — the viewport may have shrunk since the last
    // gesture (orientation flip, a plain window resize).
    measure()
    docked = !!v.docked && canDock()
    if (docked) {
      // A docked window's box is derived (useTopDock) — the gesture works
      // on what the user SEES, not on the free rect sleeping in the store.
      measureDock()
      base = dockedRectOf(v)
    } else {
      base = clampRect(v.rect, roam.value)
      if (base.x !== v.rect.x || base.y !== v.rect.y ||
        base.w !== v.rect.w || base.h !== v.rect.h) store.setRect(v.id, base)
    }
    ratio = (v.natural?.w > 0 && v.natural?.h > 0)
      ? v.natural.w / v.natural.h
      : 16 / 9
    mins = minSize(v.natural, chromeOf(friezeH.value))
    mode = m
    origin = { x: e.clientX, y: e.clientY }
    pid = e.pointerId
    capEl = e.currentTarget
    try { capEl.setPointerCapture(pid) } catch (err) { /* capture is best-effort */ }
    capEl.addEventListener('pointermove', onMove)
    capEl.addEventListener('pointerup', end)
    capEl.addEventListener('pointercancel', end)
    document.body.style.userSelect = 'none'
    document.body.style.cursor = m === 'move' ? 'grabbing' : CURSORS[m]
    e.preventDefault()
    return true
  }

  // Proportional resize: the handle's opposite edge/corner is the ANCHOR
  // (it stays put), the pointer drives one axis — the edge's own axis,
  // or whichever delta dominates on a corner — and the other axis
  // follows the media ratio. Ceilings are anchor-relative: each axis may
  // only grow until its moving edge meets the region, so a drag past the
  // boundary pins at the farthest legal size; the floor is minSize (the
  // header-shrink limit). clampRect stays the final gate for the ±1px
  // the rounding can leak. The region is `roam` for the same reason drag
  // uses it — and not only for symmetry: an arena-clamped resize of a
  // window parked OUTSIDE the arena would compute a negative ceiling and
  // clampRect would then teleport the window back into the right half.
  //
  // ⭐ THE EDGES ARE FREE (2026-12-08, docs/plans/mobile-redesign.md T3 —
  // user ask: the open window's HEIGHT resizable too, not just its width).
  // Under the proportional law alone a window's height was never the user's:
  // every rim drove the width and the height followed the media. Now an EDGE
  // moves only its own axis — n / s the height, e / w the width — and the
  // CORNERS keep the proportional law, the one-gesture "bigger / smaller" of
  // a media window. Floors: MIN_W (the bar's lights + a name sliver) and
  // FREE_MIN_H (bar + frieze + foot + a sliver of face).
  const resized = (dx, dy, a) => {
    if (mode.length === 1) return resizedEdge(dx, dy, a)
    const north = mode.includes('n')
    const south = mode.includes('s')
    const east = mode.includes('e')
    const west = mode.includes('w')
    const right = base.x + base.w
    const bottom = base.y + base.h
    const wCand = east ? base.w + dx : west ? base.w - dx : null
    const hCand = south ? base.h + dy : north ? base.h - dy : null
    let w
    if (wCand != null && hCand != null) {
      w = Math.abs(dx) >= Math.abs(dy) ? wCand : wOf(hCand)
    } else {
      w = wCand != null ? wCand : wOf(hCand)
    }
    const maxW = west ? right - a.x : a.x + a.w - base.x
    const maxH = north ? bottom - a.y : a.y + a.h - base.y
    w = Math.max(mins.w, Math.min(w, maxW, wOf(maxH)))
    const h = hOf(w)
    return clampRect({
      x: west ? right - w : base.x,
      y: north ? bottom - h : base.y,
      w,
      h
    }, a)
  }

  const resizedEdge = (dx, dy, a) => {
    const right = base.x + base.w
    const bottom = base.y + base.h
    let { x, y, w, h } = base
    if (mode === 'e') w = Math.max(MIN_W, Math.min(base.w + dx, a.x + a.w - base.x))
    if (mode === 'w') { w = Math.max(MIN_W, Math.min(base.w - dx, right - a.x)); x = right - w }
    if (mode === 's') h = Math.max(FREE_MIN_H, Math.min(base.h + dy, a.y + a.h - base.y))
    if (mode === 'n') { h = Math.max(FREE_MIN_H, Math.min(base.h - dy, bottom - a.y)); y = bottom - h }
    return clampRect({ x, y, w, h }, a)
  }

  // A docked window's rims: free, not proportional (see the note up top).
  const resizedDocked = (dx, dy, a) => {
    const east = mode.includes('e')
    const west = mode.includes('w')
    const right = base.x + base.w
    let x = base.x
    let w = base.w
    if (east) w = Math.max(MIN_W, Math.min(base.w + dx, a.x + a.w - base.x))
    if (west) {
      w = Math.max(MIN_W, Math.min(base.w - dx, right - a.x))
      x = right - w
    }
    const h = mode.includes('s')
      ? Math.max(DOCK_MIN_H, Math.min(base.h + dy, a.y + a.h - base.y))
      : null
    return { x, w, h }
  }

  const onMove = (e) => {
    if (e.pointerId !== pid) return
    const v = viewer.value
    // The green light can flip mid-gesture (a second pointer): a
    // maximized window has no rect to drag, so the gesture aborts.
    if (!v || v.maximized) { end(e); return }
    const a = roam.value
    const dx = e.clientX - origin.x
    const dy = e.clientY - origin.y
    if (mode === 'move' && docked) {
      if (dy > UNDOCK_PX) {
        // DETACH: the free size comes back under the pointer, held at the
        // same point of the bar it was grabbed by (x scaled if the free
        // width differs; y capped to the bar so the pointer stays on it).
        const free = v.rect
        const w = Math.round(free.w)
        const h = Math.round(free.h)
        const gx = (origin.x - base.x) * (w / Math.max(1, base.w))
        const gy = Math.max(4, Math.min(origin.y - base.y, 24))
        const next = clampRect({ x: e.clientX - gx, y: e.clientY - gy, w, h }, a)
        dropMagnet()
        store.undock(v.id, next)
        docked = false
        base = { ...next }
        origin = { x: e.clientX, y: e.clientY }
        return
      }
      // SLIDE along the rail — horizontal only. ⭐ 2026-12-23: its button is
      // a puzzle piece, so the slide goes through the header's magnets as the
      // button's own drag does (steps, snaps, pushes, never overlaps); freely
      // only until the button is measured (a window attached this instant).
      if (!magnet && dx) {
        const session = beginHeaderMove('dock:' + v.id)
        if (session) magnet = { session, dx0: Math.abs(dx) > 8 ? dx : 0 }
      }
      if (magnet) { magnet.session.moveBy(dx - magnet.dx0); return }
      store.setRect(v.id, { ...v.rect, x: clampDockX(base.x + dx, base.w) })
      return
    }
    if (mode === 'move') {
      store.setRect(v.id, clampRect(
        { x: base.x + dx, y: base.y + dy, w: base.w, h: base.h }, a))
      // ATTACH: the pointer reached the rail. The free y/h stay in the
      // store as the posture to come back to; from here the gesture slides.
      // (A press that has not MOVED is a focus, not a drag — a bar already
      // standing over the rail must not attach on a click.)
      if (canDock() && Math.abs(dx) + Math.abs(dy) > 2) {
        measureDock()
        if (overRail(e.clientY)) {
          // The free y the window comes back to is where it was picked up,
          // not the rail it was pressed against.
          store.setRect(v.id, { ...v.rect, y: base.y })
          store.dock(v.id)
          docked = true
          base = dockedRectOf(v)
          origin = { x: e.clientX, y: e.clientY }
        }
      }
      return
    }
    if (docked) {
      const r = resizedDocked(dx, dy, a)
      store.setRect(v.id, { ...v.rect, x: r.x, w: r.w })
      if (r.h != null) store.setDockH(v.id, r.h)
      const id = v.id
      nextTick(() => pushFromDock(id)) // its button walked with its centre: the neighbours make way
      return
    }
    store.setRect(v.id, resized(dx, dy, a))
  }

  const dropMagnet = () => {
    if (magnet) magnet.session.end()
    magnet = null
  }

  const end = (e) => {
    if (e && pid != null && e.pointerId !== pid) return
    teardown()
  }

  // Release AND unmount funnel here — a window can die mid-gesture (the
  // red light takes a second pointer, a route change unmounts the host)
  // and the document must come back exactly as found. Idempotent.
  const teardown = () => {
    if (capEl) {
      capEl.removeEventListener('pointermove', onMove)
      capEl.removeEventListener('pointerup', end)
      capEl.removeEventListener('pointercancel', end)
      try { capEl.releasePointerCapture(pid) } catch (err) { /* pointer already gone */ }
    }
    dropMagnet()
    if (docked) settleHeaderSoon()
    capEl = null
    pid = null
    mode = null
    docked = false
    dragging.value = false
    resizing.value = null
    document.body.style.userSelect = ''
    document.body.style.cursor = ''
  }

  onBeforeUnmount(teardown)

  // The bar: its free areas move the window; the lights and the share
  // button own their taps (closest(), so a press landing on the q-icon
  // inside a button counts as the button).
  const onBarPointerDown = (e) => {
    if (e.target.closest('button')) return
    if (begin(e, 'move')) dragging.value = true
  }

  const onHandlePointerDown = (e, h) => {
    if (begin(e, h)) resizing.value = h
  }

  return { HANDLES, dragging, resizing, onBarPointerDown, onHandlePointerDown }
}
