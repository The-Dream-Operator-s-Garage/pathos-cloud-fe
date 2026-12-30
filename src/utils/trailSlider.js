// ── THE FOOTER TRAIL AS A SLIDER — its geometry, in ONE place ─────────────
//
// (2026-08-30, user ask: "transform the frieze bar … into a horizontal
// sliding bar … grab a button and move it horizontally across the footer.
// When I'm blocked by another button, then I shouldn't be able to move
// forward"; ⭐ 2026-09-26, user ask: the stack and pins strips too — "on
// desktop mode, add them the '::' icon and make them draggable across the
// footer bar, like the creation buttons there".)
//
// Until 2026-09-26 all of this lived in NavigationBar.vue, which owns the
// five chips and clamped them against two FIXED flanks: the parked stack
// strip at the left run, the parked pins strip at the right. The strips are
// MOVABLE BODIES of the same slider now. They are mounted by MainLayout, not
// by the bar, and their grips stand in their own templates, so the
// measuring, the clamping and the reconciling moved out here where all three
// components that carry a grip can reach them. The STATE — one px offset per
// movable — stays in the windows store (`trailOffsets`, `trailShiftOf`,
// `setTrailOffset`, `persistTrail`), where every dock already reads its own
// key into `--trail-shift` so the window a chip opens rides along.
//
// THE MODEL, unchanged from the slider pass:
//   · a movable is `translate`d off its FLOW SEAT — the grid never reflows,
//     the neighbours never move;
//   · a gesture is clamped against the two walls only; ⭐ since 2026-10-12
//     bodies PASS THROUGH each other — the others re-seat around the dragged
//     one (see `startTrailDrag`), so the order is the user's to change;
//     ⭐ since 2026-10-31 a RELEASE never leaves one body resting on another
//     — the dragged body settles beside the neighbour it rode over (`settle`
//     in `beginTrailMove`);
//   · the WALLS are the bar's two end cells — the identity section's closing
//     hairline and the dashboard block's opening one — the only things on
//     the bar that never move (the strips were walls too until this day);
//   · a body already overlapping another (a stale persisted state) is no
//     wall: the drag is exactly how the user frees it, and `reconcileTrail`
//     shoves the rest back to legality after mount / resize / a strip
//     changing size.
// ⭐⭐ 2026-12-08 — THE PUZZLE PIECES (mobile redesign T4, user ask: the
// inner pieces "can be dragged freely and come apart from one another, but
// move in steps of one checker square. When one comes close to another it
// snaps magnetically onto its side. Dropping one between two attached
// pieces inserts it and pushes the side pieces outward. Pieces never
// overlap"). The geometry above (pass-through re-seating, the release that
// settles) is REPLACED by `utils/puzzleMagnets.js`, a DOM-free module the
// header's pieces reuse (T5): this file is now its footer ADAPTER — it
// measures the bodies, hands them to the module in viewport px, and writes
// the answer back as offsets. What moved:
//   · the movables are the five INNER pieces (BUGS · POST · SCHEMAS · LABELS
//     · the hub) — chat and pins LEFT the slider: they are glued to the
//     identity and dashboard sections now and are the row's two WALLS, each
//     with one jig side facing in;
//   · the GRID is the footer band's checker: one cell = the band's interior
//     / FOOTER_ROWS (6px since 2026-12-10, five rows), anchored at the chat bubble's left edge (= the identity
//     section's right), where NavigationBar's `bandPaint` anchors its board
//     too — so every step, every tooth and every notch lands on a square;
//   · offsets are no longer whole px (`setTrailOffset` keeps 2 decimals).
// ⭐ 2026-12-21 — THE BUBBLES COME OFF (user ask: "make the chat and pinned
// sections be decoupable from the identity and dashboard sections"): chat and
// pins are movable bodies too, and the identity / dashboard sections are the
// row's walls. A bubble standing in its section (offset 0) is DOCKED, and a
// docked bubble nobody is holding still plays the wall (`rowOf`): pulling a
// piece off it, or pushing one into it, leaves it where it is. Its own drag,
// or a click on its joint with the section, is what takes it out.
import { ref } from 'vue'
import { useWindowsStore } from 'src/stores/windows'
import { beginMagnetDrag, settleRow, splitAt, jointsOf } from 'src/utils/puzzleMagnets'

const chipEls = {}

// Every body the slider moves, in the bar's flow order (desktop).
// `queue` (2026-12-10) = the labeling queue's piece, first: its flow seat is
// against the chat bubble.
export const TRAIL_MOVABLES = ['queue', 'bugs', 'settings', 'maker', 'schemaBuilder', 'labelMaker', 'hub', 'chat', 'pins']

// The piece in the hand (null between drags) — the band's paint leans from it.
export const trailGrabbed = ref(null)

// The two bubbles, read off the DOM (pins only while parked).
const BUBBLE_SELECTORS = { chat: '.nav-bar .chat-strip', pins: '.pins-window.is-parked' }

// A body's box beyond its element: the hub's slider element is its mount,
// and its two puzzle ears hang one cell outside it on each side.
const OUTSET_CELLS = { hub: 1 }

export function setTrailChip (key, el) { chipEls[key] = el || null }

export function trailEl (key) {
  if (key in BUBBLE_SELECTORS) return document.querySelector(BUBBLE_SELECTORS[key])
  return chipEls[key] || null
}

// How many checker rows the footer band holds (5 since 2026-12-10; 4 before).
export const FOOTER_ROWS = 5

// The footer's checker grid, measured live: `cell` = the band's interior
// height / FOOTER_ROWS; `origin` = the chat bubble's left edge (else the identity
// section's right). Viewport px.
export function footerGrid () {
  const bar = document.querySelector('.nav-bar')
  let cell = 6
  if (bar) {
    const h = parseFloat(getComputedStyle(bar, '::before').height) - 2
    if (h > 0) cell = h / FOOTER_ROWS
  }
  const id = document.querySelector('.nav-bar .identity-slot')
  const origin = id ? id.getBoundingClientRect().right : 0
  return { origin, cell }
}

// A body's PAINTED box (translate included) as a magnet body, or null when
// it is not one right now (unmounted, zero-width, a hover-expanded strip).
function bodyOf (key, cell) {
  const el = trailEl(key)
  if (!el) return null
  const r = el.getBoundingClientRect()
  if (!(r.width > 0)) return null
  const out = (OUTSET_CELLS[key] || 0) * cell
  // every body is a puzzle piece both sides since 2026-12-10 (chat and pins
  // interlock with the identity / dashboard sections' inner sides)
  const edges = { l: 'jig', r: 'jig' }
  // `off` = the offset this box was painted at: a layout's new left minus
  // the snapshot's left is added to IT (never to the live offset, which the
  // drag itself keeps moving).
  return { key, left: r.left - out, width: r.width + 2 * out, top: r.top, bottom: r.bottom, edges, off: useWindowsStore().trailShiftOf(key) }
}

// The row as the module sees it: the pieces between two walls — the identity
// section and the dashboard block, or the bubble DOCKED in one. `held` = the
// piece being dragged (a docked bubble in the hand is a body, not a wall);
// `free` = every bubble a body (the joints, a split, a stretch).
// ⚠ THE BUBBLES ARE PLACED, NOT MEASURED, along the bar: chat's seat is one
// cell into the identity section, pins' right end one cell into the dashboard
// block, plus their offsets. The pins strip EASES its `right` (the docks'
// transition), so a settle that measured it mid-slide chained every piece to
// a wall still on its way (2026-12-08). Only their widths are read.
function rowOf ({ held = null, free = false } = {}) {
  const grid = footerGrid()
  const bounds = trailBounds()
  const { cell } = grid
  const bodies = TRAIL_MOVABLES.map((k) => bodyOf(k, cell)).filter(Boolean)
  for (const b of bodies) {
    if (b.key === 'chat') b.left = grid.origin - cell + b.off
    if (b.key === 'pins') b.left = bounds.right + cell - b.width + b.off
  }
  const docked = (k) => (free || held === k ? null : bodies.find((b) => b.key === k && b.off === 0) || null)
  const chat = docked('chat')
  const pins = docked('pins')
  const walls = {
    left: chat || { key: '#identity', left: grid.origin - 10 * cell, width: 10 * cell, edges: { l: 'flat', r: 'jig' } },
    right: pins || { key: '#dashboard', left: bounds.right, width: 10 * cell, edges: { l: 'jig', r: 'flat' } }
  }
  return { grid, bodies: bodies.filter((b) => b !== chat && b !== pins), walls, bounds }
}

// The two bounds without walls: the identity section's right and the
// dashboard block's left (kept for callers that want the bare run).
export function trailBounds () {
  let left = 42
  const idSection = document.querySelector('.nav-bar .identity-slot')
  if (idSection) {
    const r = idSection.getBoundingClientRect()
    if (r.width > 0) left = Math.max(left, r.right)
  }
  let right = window.innerWidth
  const end = document.querySelector('.nav-bar .nav-end')
  if (end && end.getBoundingClientRect().width > 0) right = end.getBoundingClientRect().left
  return { left, right }
}

// Write a layout's positions (viewport lefts) back as offsets.
function apply (windows, row, positions) {
  for (const b of row.bodies) {
    const to = positions[b.key]
    if (to == null) continue
    const off = b.off + (to - b.left)
    // a bubble back in its section is docked: exactly 0, no float residue
    windows.setTrailOffset(b.key, b.key in BUBBLE_SELECTORS && Math.abs(off) < 0.5 ? 0 : off)
  }
}

// ⭐ A DRAG SESSION — a piece's grip AND its window's head bar walk the same
// body (dockDrag.js). `beginTrailMove(key)` snapshots the row; `moveBy(dx)`
// lays it out for the dragged piece `dx` px off its pointer-down seat (the
// module's five laws) and returns the dx it actually took (stepped,
// magnet-pulled, held by a wall); `end()` persists. Null on a phone or for a
// key that is not a piece.
// ⭐ 2026-12-09 — `bundle`: the pieces attached to this one, link by link,
// move with it as one (a grip's drag); a window's head-bar drag keeps
// moving its own piece alone (dockDrag.js — the way to pull one free).
export function beginTrailMove (key, { bundle = false } = {}) {
  const windows = useWindowsStore()
  if (windows.isMobile || !TRAIL_MOVABLES.includes(key)) return null
  const row = rowOf({ held: key })
  const session = beginMagnetDrag({ bodies: row.bodies, key, grid: row.grid, walls: row.walls, bounds: row.bounds, bundle })
  if (!session) return null
  trailGrabbed.value = key
  return {
    moveBy: (dx) => {
      const layout = session.moveBy(dx)
      apply(windows, row, layout.positions)
      return layout.dx
    },
    end: () => { trailGrabbed.value = null; windows.persistTrail() },
    last: session.last
  }
}

// Start dragging one piece by its grip. `e` is the grip's pointerdown; the
// grip is `e.currentTarget`. Returns false when there is nothing to drag.
export function startTrailDrag (key, e) {
  const session = beginTrailMove(key, { bundle: true })
  if (!session) return false
  e.preventDefault()
  e.stopPropagation()
  const grip = e.currentTarget
  // Capture retargets every later pointer event — and the trailing click —
  // onto the grip, whose @click.stop swallows it: releasing a drag over the
  // body must not toggle its window.
  try { grip.setPointerCapture(e.pointerId) } catch (_) { /* older engines — the listeners below still work */ }
  const startX = e.clientX
  const move = (ev) => { session.moveBy(ev.clientX - startX) }
  const up = () => {
    grip.removeEventListener('pointermove', move)
    grip.removeEventListener('pointerup', up)
    grip.removeEventListener('pointercancel', up)
    session.end()
  }
  grip.addEventListener('pointermove', move)
  grip.addEventListener('pointerup', up)
  grip.addEventListener('pointercancel', up)
  return true
}

// Drag a piece that has NO grip — its whole face is the handle (the labeling
// queue's icon-only piece, 2026-12-10). The pointer becomes a drag only past
// `threshold` px; under it the press stays a click (the piece's own button
// opens its menu). A real drag swallows the click that follows its release.
export function startTrailDragLazy (key, e, threshold = 4) {
  if (e.button != null && e.button !== 0) return false
  const host = e.currentTarget
  const startX = e.clientX
  const pointerId = e.pointerId
  let session = null
  const move = (ev) => {
    if (ev.pointerId !== pointerId) return
    if (!session) {
      if (Math.abs(ev.clientX - startX) < threshold) return
      session = beginTrailMove(key, { bundle: true })
      if (!session) { done(); return }
      try { host.setPointerCapture(pointerId) } catch (_) { /* listeners still work */ }
    }
    session.moveBy(ev.clientX - startX)
  }
  const swallow = (ev) => { ev.stopPropagation(); ev.preventDefault() }
  const done = (ev) => {
    if (ev && ev.pointerId !== pointerId) return
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', done)
    window.removeEventListener('pointercancel', done)
    if (session) {
      session.end()
      host.addEventListener('click', swallow, { capture: true, once: true })
      setTimeout(() => host.removeEventListener('click', swallow, { capture: true }), 0)
    }
  }
  // on `window`, not the piece (2026-12-21): until the capture lands, a flick
  // whose first move is already off a small piece would never be heard
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', done)
  window.addEventListener('pointercancel', done)
  return true
}

// ── ⭐ THE WALLS STRETCH (2026-12-10, user ask: "if the identity section is
// sticking to the chats section by their puzzle sides, then, if i click on
// the right edge of the chats section, i should be able to extend the
// length of the chat section, square by square as long as i keep dragging
// the edge. if i stop at another button, it sticks to it too and i start
// dragging everything together and so on. Apply this same last behavior on
// the dashboard-pinned_items scenario too … Make sure to set the limits so
// the buttons never overlap"). The chat bubble's RIGHT edge and the pins
// bubble's LEFT edge drag in whole cells; the extra cells are
// `--nav-chat-extra` / `--nav-pins-extra` on <html> (read by
// `--chat-strip-w` / `--pins-strip-w`), saved under `pathos_nav_walls`.
//   · GROWING, the edge pushes the first piece it reaches; that piece
//     attaches (one cell of interlock) and the chain it heads is pushed on;
//     a step that would drive the chain past the far end section is refused
//     (a bubble out of its dock is pushed like any piece, 2026-12-21).
//   · SHRINKING, every piece attached to the edge (link by link) comes back
//     with it — what it stuck to stays stuck. Never under the default width.
// The model is kept in viewport px and re-applied through a FRESH row each
// step: the chat bubble is in flow, so its width moves the queue's flow
// seat (and the pins width moves `.nav-right`'s pad) under the offsets.
const WALLS_KEY = 'pathos_nav_walls'
const wallExtra = { chat: 0, pins: 0 }
function writeWalls () {
  const root = document.documentElement.style
  root.setProperty('--nav-chat-extra', String(wallExtra.chat))
  root.setProperty('--nav-pins-extra', String(wallExtra.pins))
}
export function initWallStretch () {
  try {
    const saved = JSON.parse(localStorage.getItem(WALLS_KEY))
    for (const k of ['chat', 'pins']) {
      const v = saved && saved[k]
      if (Number.isInteger(v) && v >= 0) wallExtra[k] = v
    }
  } catch (_) { /* unreadable — default widths */ }
  writeWalls()
}
export function wallExtraOf (wall) { return wallExtra[wall] || 0 }

export function startWallStretch (wall, e, hostEl = null) {
  const windows = useWindowsStore()
  if (windows.isMobile || (e.button != null && e.button !== 0)) return false
  const row0 = rowOf({ free: true })
  const { cell } = row0.grid
  // the model: every piece's box, left to right, the stretched bubble among them
  const model = row0.bodies.map((b) => ({ key: b.key, l: b.left, w: b.width })).sort((a, b) => a.l - b.l)
  const at = model.findIndex((p) => p.key === wall)
  if (at < 0) return false
  e.preventDefault()
  e.stopPropagation()
  // the edge's own element (the seam router passes it: its event's
  // currentTarget is `window`)
  const host = hostEl || e.currentTarget
  try { host.setPointerCapture(e.pointerId) } catch (_) { /* listeners still work */ }
  const startX = e.clientX
  const EPS = 0.05
  const me = model[at]
  // `side` = the way this edge grows: chat's right (+1), pins' left (−1).
  // The pieces that way, nearest first, and the end section they may reach.
  const side = wall === 'chat' ? 1 : -1
  const ahead = side > 0 ? model.slice(at + 1) : model.slice(0, at).reverse()
  const limit = side > 0 ? row0.bounds.right + cell : row0.grid.origin - cell
  const front = (p) => (side > 0 ? p.l + p.w : p.l) // the edge facing the growth
  const back = (p) => (side > 0 ? p.l : p.l + p.w)
  // one cell outward (+1) or back (−1); false when refused
  const step = (dir) => {
    if (dir > 0) {
      let edge = front(me) + side * cell
      const moved = []
      for (const p of ahead) {
        const by = (edge - side * cell - back(p)) * side // how far it must go
        if (by <= EPS) break
        moved.push([p, by])
        edge = front(p) + side * by
      }
      if ((edge - limit) * side > EPS) return false // the chain would ride past the end section
      for (const [p, by] of moved) p.l += side * by
    } else {
      if (wallExtra[wall] <= 0) return false
      let edge = front(me)
      for (const p of ahead) {
        if (Math.abs(back(p) - (edge - side * cell)) > EPS) break
        if (Math.abs(front(p) - limit) <= EPS) break // locked in the end section: it stays
        edge = front(p)
        p.l -= side * cell
      }
    }
    me.w += dir * cell
    if (side < 0) me.l -= dir * cell
    wallExtra[wall] += dir
    return true
  }
  const base = wallExtra[wall]
  const move = (ev) => {
    const dx = ev.clientX - startX
    const want = Math.max(0, base + Math.round((wall === 'chat' ? dx : -dx) / cell))
    let changed = false
    while (wallExtra[wall] !== want) {
      if (!step(want > wallExtra[wall] ? 1 : -1)) break
      changed = true
    }
    if (!changed) return
    writeWalls()
    const fresh = rowOf({ free: true }) // reads layout: the new width and the flow seats it moved
    // (the bubble itself keeps its offset: only its far edge moved)
    apply(windows, fresh, Object.fromEntries(ahead.map((p) => [p.key, p.l])))
  }
  const up = () => {
    host.removeEventListener('pointermove', move)
    host.removeEventListener('pointerup', up)
    host.removeEventListener('pointercancel', up)
    try { localStorage.setItem(WALLS_KEY, JSON.stringify(wallExtra)) } catch (_) { /* full storage — the session keeps it */ }
    windows.persistTrail()
  }
  host.addEventListener('pointermove', move)
  host.addEventListener('pointerup', up)
  host.addEventListener('pointercancel', up)
  return true
}

// Mount / resize / a stale saved state: every piece onto the grid, the
// nearly-attached attached, the overlapping shoved apart, nothing past a
// wall (`settleRow`). Returns whether anything moved.
export function reconcileTrail () {
  const windows = useWindowsStore()
  if (windows.isMobile) return false
  const row = rowOf()
  if (!row.bodies.length) return false
  // the magnet pulls only on a row not yet laid on the grid (a fresh bar,
  // a pre-grid save): a gridded row keeps every gap the user left
  const positions = settleRow({ bodies: row.bodies, grid: row.grid, walls: row.walls, bounds: row.bounds, magnet: windows.trailGridded ? 0 : undefined })
  let moved = false
  for (const b of row.bodies) if (Math.abs((positions[b.key] ?? b.left) - b.left) > 0.005) moved = true
  if (moved) {
    apply(windows, row, positions)
    windows.persistTrail()
  }
  return moved
}

// ── ⭐ THE SEAMS (2026-12-09 — user ask: "if i click on the space between
// them, make them separate themselves and put them 1 square away from each
// other"): every joint of the footer's row — two pieces, or a piece and the
// chat / pins wall, attached — and the split (puzzleMagnets `splitAt`: the
// two boxes one checker cell apart, the pieces beyond pushed as needed).
export function footerSeams () {
  if (useWindowsStore().isMobile) return []
  const row = rowOf({ free: true })
  const all = row.bodies
  if (!all.length) return []
  const top = Math.min(...all.map((b) => b.top))
  const bottom = Math.max(...all.map((b) => b.bottom))
  return jointsOf({ bodies: row.bodies, grid: row.grid, walls: row.walls })
    .map((j) => ({ ...j, top, bottom, bar: 'footer' }))
}

export function splitFooter (a, b) {
  const windows = useWindowsStore()
  const row = rowOf({ free: true })
  const positions = splitAt({ bodies: row.bodies, grid: row.grid, walls: row.walls, a, b })
  if (!positions) return false
  apply(windows, row, positions)
  windows.persistTrail()
  return true
}
