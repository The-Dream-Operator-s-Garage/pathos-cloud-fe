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
//     / 4 (6.25px), anchored at the chat bubble's left edge (= the identity
//     section's right), where NavigationBar's `bandPaint` anchors its board
//     too — so every step, every tooth and every notch lands on a square;
//   · offsets are no longer whole px (`setTrailOffset` keeps 2 decimals).
import { useWindowsStore } from 'src/stores/windows'
import { beginMagnetDrag, settleRow, splitAt, jointsOf } from 'src/utils/puzzleMagnets'

const chipEls = {}

// Every body the slider moves, in the bar's flow order (desktop).
export const TRAIL_MOVABLES = ['bugs', 'maker', 'schemaBuilder', 'labelMaker', 'hub']

// The two walls: the chat bubble (its RIGHT side a puzzle edge) and the
// parked pins strip (its LEFT side a puzzle edge).
const WALL_SELECTORS = { chat: '.nav-bar .chat-strip', pins: '.pins-window.is-parked' }

// A body's box beyond its element: the hub's slider element is its mount,
// and its two puzzle ears hang one cell outside it on each side.
const OUTSET_CELLS = { hub: 1 }

export function setTrailChip (key, el) { chipEls[key] = el || null }

export function trailEl (key) {
  if (key in WALL_SELECTORS) return document.querySelector(WALL_SELECTORS[key])
  return chipEls[key] || null
}

// The footer's checker grid, measured live: `cell` = the band's interior
// height / 4; `origin` = the chat bubble's left edge (else the identity
// section's right). Viewport px.
export function footerGrid () {
  const bar = document.querySelector('.nav-bar')
  let cell = 6.25
  if (bar) {
    const h = parseFloat(getComputedStyle(bar, '::before').height) - 2
    if (h > 0) cell = h / 4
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
  const edges = key === 'chat' ? { l: 'flat', r: 'jig' } : key === 'pins' ? { l: 'jig', r: 'flat' } : { l: 'jig', r: 'jig' }
  // `off` = the offset this box was painted at: a layout's new left minus
  // the snapshot's left is added to IT (never to the live offset, which the
  // drag itself keeps moving).
  return { key, left: r.left - out, width: r.width + 2 * out, top: r.top, bottom: r.bottom, edges, off: useWindowsStore().trailShiftOf(key) }
}

// The row as the module sees it: the five pieces + the two walls. A missing
// wall falls back to a numeric bound (the identity section's right / the
// dashboard block's left).
function rowOf () {
  const grid = footerGrid()
  const bodies = TRAIL_MOVABLES.map((k) => bodyOf(k, grid.cell)).filter(Boolean)
  const bounds = trailBounds()
  // ⚠ THE WALLS ARE PLACED, NOT MEASURED, along the bar: chat starts at the
  // grid's anchor, pins ends at the dashboard block's left edge. The pins
  // strip EASES its `right` (the docks' transition), so a settle that
  // measured it mid-slide — right after the board's remainder moved —
  // chained every piece to a wall still on its way (2026-12-08: a reload
  // left the row ~0.6px off its columns). Only their widths are read.
  const chat = bodyOf('chat', grid.cell)
  const pins = bodyOf('pins', grid.cell)
  const walls = {
    left: chat ? { ...chat, left: grid.origin } : null,
    right: pins ? { ...pins, left: bounds.right - pins.width } : null
  }
  return { grid, bodies, walls, bounds }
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
    windows.setTrailOffset(b.key, b.off + (to - b.left))
  }
}

// ⭐ A DRAG SESSION — a piece's grip AND its window's head bar walk the same
// body (dockDrag.js). `beginTrailMove(key)` snapshots the row; `moveBy(dx)`
// lays it out for the dragged piece `dx` px off its pointer-down seat (the
// module's five laws) and returns the dx it actually took (stepped,
// magnet-pulled, held by a wall); `end()` persists. Null on a phone or for a
// key that is not a piece (chat and pins are walls now).
// ⭐ 2026-12-09 — `bundle`: the pieces attached to this one, link by link,
// move with it as one (a grip's drag); a window's head-bar drag keeps
// moving its own piece alone (dockDrag.js — the way to pull one free).
export function beginTrailMove (key, { bundle = false } = {}) {
  const windows = useWindowsStore()
  if (windows.isMobile || !TRAIL_MOVABLES.includes(key)) return null
  const row = rowOf()
  const session = beginMagnetDrag({ bodies: row.bodies, key, grid: row.grid, walls: row.walls, bounds: row.bounds, bundle })
  if (!session) return null
  return {
    moveBy: (dx) => {
      const layout = session.moveBy(dx)
      apply(windows, row, layout.positions)
      return layout.dx
    },
    end: () => { windows.persistTrail() },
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
  const row = rowOf()
  const all = [...row.bodies, row.walls.left, row.walls.right].filter(Boolean)
  if (!row.bodies.length) return []
  const top = Math.min(...all.map((b) => b.top))
  const bottom = Math.max(...all.map((b) => b.bottom))
  return jointsOf({ bodies: row.bodies, grid: row.grid, walls: row.walls })
    .map((j) => ({ ...j, top, bottom, bar: 'footer' }))
}

export function splitFooter (a, b) {
  const windows = useWindowsStore()
  const row = rowOf()
  const positions = splitAt({ bodies: row.bodies, grid: row.grid, walls: row.walls, a, b })
  if (!positions) return false
  apply(windows, row, positions)
  windows.persistTrail()
  return true
}
