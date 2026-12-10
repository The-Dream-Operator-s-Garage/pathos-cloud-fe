// ── THE HEADER'S MAGNETS (2026-12-08, mobile redesign T5 — user ask: bring
// the footer's magnetic behaviour to the header bar's puzzle pieces: "they
// snap when brought close, dropping one between two attached pieces inserts
// it and pushes the side pieces outward, and pieces never overlap") ────────
// The header's adapter over T4's DOM-free `utils/puzzleMagnets.js` — the
// footer's `utils/trailSlider.js` pattern, for the rail's two kinds of piece
// that a user DRAGS (desktop only — nothing drags along the rail on a phone):
//   · `dock:<id>` — a top-dock button (FlyoutTopDock), whose place IS its
//     docked window's centre: moving the piece moves the WINDOW
//     (`flyoutViewers.setRect`), the button follows by its own `placeOf`;
//   · `stack` — the PARKED navigation-stack strip (StackPanel), whose place
//     is its seat plus `stackDx` (the `translate` the strip wears).
// Back, Forward, the planet and the grips are FIXED chrome, not pieces: none
// of them moves, so none is a body (the strip at `stackDx = 0` stands locked
// one cell into Back — MediaTabsBar's `snapCream`, its home seat).
// The grid is the header board's: `--media-tabs-check-cell` columns counted
// from the checker's RIGHT edge (where the board is anchored). The row runs
// the whole screen (`bounds`), and each body also has a range of its own —
// a docked window cannot leave the viewport (`clampDockX`), nor the strip —
// so a layout that would ask a pushed piece to go where it cannot is refused
// and the drag holds at the last legal step (the never-overlap law beats the
// pointer, as a wall does in the module).
import { ref } from 'vue'
import { useFlyoutViewersStore } from 'src/stores/flyoutViewers'
import { useWindowsStore } from 'src/stores/windows'
import { beginMagnetDrag, overlaps, settleRow, splitAt, jointsOf } from 'src/utils/puzzleMagnets'
import { dockedRectOf } from 'src/composables/useTopDock'

// THE STRIP'S SLIDE, shared: StackPanel binds it (`--stack-dx`) and its own
// fallback drag writes it; the magnet drag below writes it too. Persisted
// per browser under the key the 2026-11-18 slide used.
const DX_KEY = 'pathos.stackDx'
const readDx = () => {
  try { return Number(localStorage.getItem(DX_KEY)) || 0 } catch { return 0 }
}
export const stackDx = ref(readDx())
export const saveStackDx = () => {
  try { localStorage.setItem(DX_KEY, String(stackDx.value)) } catch { /* private window */ }
}

export function headerGrid () {
  const html = document.documentElement
  const cell = parseFloat(getComputedStyle(html).getPropertyValue('--media-tabs-check-cell')) || 5
  const board = document.querySelector('.media-tabs__checker')
  const origin = board ? board.getBoundingClientRect().right : html.clientWidth
  return { origin, cell }
}

// ⭐ THE FENCES (2026-12-09 — user ask: header items must not overlap one
// another): Back, Forward, the planet and the rail grips are fixed chrome —
// still not pieces (none moves), but now FENCES of the row
// (puzzleMagnets `fixed`): a piece is never laid on one, it attaches to one
// (a magnet like a wall), and dragged past a fence's centre it jumps to the
// far side. A fence is clipped off the parked strip's HOME seat (its box at
// `stackDx = 0`) beyond the one interlock cell allowed: the free seat's strip
// stands over Forward and the planet's rim by design, and its home must stay
// legal (Forward, wholly under it there, is no fence at all).
const FENCE_SELECTORS = ['.media-tabs__back', '.media-tabs__forward', '.media-tabs__planet', '.media-tabs__grip']

function fencesOf (railed, grid, strip) {
  const cell = grid.cell
  // a clipped edge snaps INWARD onto a column (the module widens a fence's
  // edges outward, which would lay it back over the strip's home)
  const up = (x) => grid.origin + Math.ceil((x - grid.origin) / cell - 0.01) * cell
  const down = (x) => grid.origin + Math.floor((x - grid.origin) / cell + 0.01) * cell
  const home = strip ? { l: strip.left - stackDx.value, r: strip.left - stackDx.value + strip.width } : null
  const out = []
  for (const sel of FENCE_SELECTORS) {
    document.querySelectorAll(sel).forEach((el, i) => {
      const cs = getComputedStyle(el)
      if (cs.display === 'none' || cs.visibility === 'hidden') return
      const r = el.getBoundingClientRect()
      if (!(r.width > 0) || r.bottom < 0) return
      const jig = railed && (sel === '.media-tabs__back' || sel === '.media-tabs__forward')
      let l = r.left
      let rr = r.right
      if (home) {
        const allow = jig && strip.edges.l === 'jig' ? cell : 0
        const lap = Math.min(rr, home.r) - Math.max(l, home.l)
        if (lap > allow + 0.5) {
          if (l >= home.l - 0.5 && rr <= home.r + 0.5) return // wholly under the strip's home
          if (rr > home.r) l = up(home.r)
          else rr = down(home.l)
        }
      }
      if (rr - l < 1) return
      out.push({ key: sel.slice(13) + (i || ''), left: l, width: rr - l, edges: jig ? { l: 'jig', r: 'jig' } : { l: 'flat', r: 'flat' }, fence: true })
    })
  }
  return out
}

function rowOf () {
  const store = useFlyoutViewersStore()
  const railed = document.documentElement.classList.contains('is-feed-railed')
  const bodies = []
  document.querySelectorAll('.flyout-top-dock__btn.is-snapped').forEach((el) => {
    const v = store.byId(el.dataset.id)
    if (!v || !v.rect) return
    const r = el.getBoundingClientRect()
    if (!(r.width > 0)) return
    bodies.push({ key: 'dock:' + v.id, id: v.id, left: r.left, width: r.width, top: r.top, bottom: r.bottom, edges: { l: 'jig', r: 'jig' }, off: dockedRectOf(v).x, ww: dockedRectOf(v).w })
  })
  const strip = document.querySelector('.stack-window.is-parked')
  let stripBody = null
  if (strip) {
    const r = strip.getBoundingClientRect()
    // the strip is a jigsaw piece on the feed's rails only (its cut is the
    // railed seat's); off them it is a plain plate — flat sides
    const e = railed ? 'jig' : 'flat'
    if (r.width > 0) {
      stripBody = { key: 'stack', left: r.left, width: r.width, top: r.top, bottom: r.bottom, edges: { l: e, r: e }, off: stackDx.value }
      bodies.push(stripBody)
    }
  }
  const grid = headerGrid()
  return { grid, bodies, fixed: fencesOf(railed, grid, stripBody), bounds: { left: 0, right: window.innerWidth } }
}

// Where a layout puts each body's own handle — the window's x, the strip's
// dx — and whether every one of them can stand there.
function resolve (row, positions) {
  const vw = window.innerWidth
  const out = []
  for (const b of row.bodies) {
    const to = positions[b.key]
    if (to == null) continue
    const shift = to - b.left
    if (b.key === 'stack') {
      if (to < -0.5 || to + b.width > vw + 0.5) return null
      out.push({ b, dx: Math.round((b.off + shift) * 100) / 100 })
    } else {
      const x = Math.round(b.off + shift)
      if (x < 0 || x > Math.max(0, vw - b.ww)) return null
      out.push({ b, x })
    }
  }
  return out
}

function apply (store, plan) {
  for (const p of plan) {
    if (p.b.key === 'stack') { stackDx.value = p.dx; continue }
    const v = store.byId(p.b.id)
    if (v && v.rect && Math.round(v.rect.x) !== p.x) store.setRect(v.id, { ...v.rect, x: p.x })
  }
}

// Open a magnet drag of one header piece ('stack' or 'dock:<id>'), or null
// (a phone, a piece not on the grid yet). `moveBy(dx)` lays the row out from
// the pointer-down snapshot and paints it; `end()` persists.
export function beginHeaderMove (key, { bundle = true } = {}) {
  if (useWindowsStore().isMobile) return null
  const store = useFlyoutViewersStore()
  // ⭐ 2026-12-09: a row that overlaps at pointer-down (windows docked at
  // another screen width, a strip that grew) is SETTLED first — until today
  // that drag fell back to the free slide, the one way two header pieces
  // still came to rest on each other.
  let row = rowOf()
  if (overlaps(row.bodies, row.grid.cell).length && settleHeader()) row = rowOf()
  if (overlaps(row.bodies, row.grid.cell).length) return null
  // ⭐ THE BUNDLE (2026-12-09): a piece attached to others drags them all.
  const session = beginMagnetDrag({ bodies: row.bodies, key, grid: row.grid, bounds: row.bounds, fixed: row.fixed, bundle })
  if (!session) return null
  const cell = row.grid.cell
  let okDx = 0
  return {
    moveBy: (dx) => {
      // try the pointer's step; if a pushed piece cannot stand where the
      // layout puts it, walk back toward the last legal step one cell at a time
      const dir = dx > okDx ? 1 : -1
      for (let t = dx; dir > 0 ? t >= okDx : t <= okDx; t -= dir * cell) {
        const layout = session.moveBy(t)
        const plan = resolve(row, layout.positions)
        if (plan) {
          okDx = t
          apply(store, plan)
          return layout
        }
      }
      return session.moveBy(okDx) // nothing legal past it: the layout already painted stands
    },
    end: () => { if (row.bodies.some((b) => b.key === 'stack')) saveStackDx() },
    last: session.last
  }
}

// ── ⭐ SETTLING THE HEADER (2026-12-09): after a window docks, the screen
// resizes or the parked strip changes width, every piece is laid back onto
// legal ground — off the fences, off each other (puzzleMagnets `settleRow`,
// no magnet: a gap the user left stays). A layout a docked window cannot
// follow (it would leave the viewport) is refused. Returns whether anything
// moved.
export function settleHeader () {
  if (useWindowsStore().isMobile) return false
  const row = rowOf()
  if (!row.bodies.length) return false
  const positions = settleRow({ bodies: row.bodies, grid: row.grid, bounds: row.bounds, fixed: row.fixed, magnet: 0 })
  if (!row.bodies.some((b) => Math.abs(positions[b.key] - b.left) > 0.05)) return false
  const plan = resolve(row, positions)
  if (!plan) return false
  apply(useFlyoutViewersStore(), plan)
  if (row.bodies.some((b) => b.key === 'stack')) saveStackDx()
  return true
}

let settleTimer = null
export function settleHeaderSoon (ms = 120) {
  clearTimeout(settleTimer)
  settleTimer = setTimeout(() => { settleTimer = null; settleHeader() }, ms)
}

// ── ⭐ THE SEAMS (2026-12-09): every joint of the header's row (two pieces —
// or a piece and a fence — attached) as a click target, and the split.
export function headerSeams () {
  if (useWindowsStore().isMobile) return []
  const row = rowOf()
  if (!row.bodies.length) return []
  const top = Math.min(...row.bodies.map((b) => b.top))
  const bottom = Math.max(...row.bodies.map((b) => b.bottom))
  return jointsOf({ bodies: row.bodies, grid: row.grid, bounds: row.bounds, fixed: row.fixed })
    .map((j) => ({ ...j, top, bottom, bar: 'header' }))
}

export function splitHeader (a, b) {
  const row = rowOf()
  const positions = splitAt({ bodies: row.bodies, grid: row.grid, bounds: row.bounds, fixed: row.fixed, a, b })
  if (!positions) return false
  const plan = resolve(row, positions)
  if (!plan) return false
  apply(useFlyoutViewersStore(), plan)
  if (row.bodies.some((b) => b.key === 'stack')) saveStackDx()
  return true
}
