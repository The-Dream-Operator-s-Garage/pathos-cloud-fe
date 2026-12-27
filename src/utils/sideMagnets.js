// ── THE SIDE VIEWER'S MAGNETS (2026-12-26, user ask: the viewer's Back and
// Forward "look like the ones on the nav header bar … draggable/magnetic
// puzzle-piece styling") ─────────────────────────────────────────────────────
// The side viewer's adapter over the DOM-free `utils/puzzleMagnets.js`, as
// `headerMagnets.js` is the header's and `trailSlider.js` the footer's. One
// row: the three pieces on the viewer's checker bar (`[data-piece]` inside
// `.side-viewer__nav`: back, fwd, history). Each stands at a home seat (CSS)
// plus a slide kept here and per browser. The grid is the bar's own board:
// `--side-viewer-cell` columns counted from the bar's LEFT edge, where its
// checker starts. The row's ends are the bar's.
// No bundle: the three stand attached at home, and a bundled drag could never
// part them (the header parts its bundles at a seam; this bar has none). A
// piece dragged off comes away alone and re-attaches within three cells.
// Desktop only: on a phone nothing here drags and the slides are not read.
import { ref } from 'vue'
import { useWindowsStore } from 'src/stores/windows'
import { beginMagnetDrag, overlaps, settleRow } from 'src/utils/puzzleMagnets'

const KEYS = { back: 'pathos.side.backDx', fwd: 'pathos.side.fwdDx', history: 'pathos.side.historyDx' }
const read = (k) => {
  try { return Number(localStorage.getItem(KEYS[k])) || 0 } catch { return 0 }
}
const save = (k) => {
  try { localStorage.setItem(KEYS[k], String(sideSlides[k].value)) } catch { /* private window */ }
}
export const sideSlides = Object.fromEntries(Object.keys(KEYS).map((k) => [k, ref(read(k))]))

const round2 = (n) => Math.round(n * 100) / 100

export function sideCell (nav) {
  return (nav && parseFloat(getComputedStyle(nav).getPropertyValue('--side-viewer-cell'))) || 4
}

function rowOf (nav) {
  const box = nav.getBoundingClientRect()
  const cell = sideCell(nav)
  const bodies = []
  nav.querySelectorAll('[data-piece]').forEach((el) => {
    const r = el.getBoundingClientRect()
    const key = el.dataset.piece
    if (r.width > 0 && sideSlides[key]) bodies.push({ key, left: r.left, width: r.width, edges: { l: 'jig', r: 'jig' }, off: sideSlides[key].value })
  })
  return {
    bodies,
    grid: { origin: box.left, cell },
    bounds: { left: box.left, right: box.left + Math.floor(box.width / cell + 0.01) * cell }
  }
}

function apply (row, positions) {
  for (const b of row.bodies) {
    const to = positions[b.key]
    if (to != null) sideSlides[b.key].value = round2(b.off + to - b.left)
  }
}

let held = 0

// Open a magnet drag of one piece ('back' | 'fwd' | 'history'), or null (a
// phone, a bar not laid out yet, a row that cannot be made legal).
export function beginSideMove (nav, key, { magnet } = {}) {
  if (!nav || useWindowsStore().isMobile) return null
  let row = rowOf(nav)
  if (overlaps(row.bodies, row.grid.cell).length && settleSide(nav)) row = rowOf(nav)
  if (overlaps(row.bodies, row.grid.cell).length) return null
  const session = beginMagnetDrag({ bodies: row.bodies, key, grid: row.grid, bounds: row.bounds, bundle: false, magnet })
  if (!session) return null
  held++
  let open = true
  return {
    moveBy: (dx) => {
      const layout = session.moveBy(dx)
      apply(row, layout.positions)
      return layout
    },
    end: () => {
      if (open) held--
      open = false
      for (const b of row.bodies) save(b.key)
    }
  }
}

// Every piece back onto legal ground: on a column, inside the bar, clear of
// the others. Runs on mount and when the bar's width changes (the feed's rail
// dragged, the window resized). A gap the user left stays. Returns whether
// anything moved.
export function settleSide (nav) {
  if (!nav || held || useWindowsStore().isMobile) return false
  const row = rowOf(nav)
  if (!row.bodies.length || row.bounds.right - row.bounds.left < row.grid.cell) return false
  const positions = settleRow({ bodies: row.bodies, grid: row.grid, bounds: row.bounds, magnet: 0 })
  if (!row.bodies.some((b) => Math.abs(positions[b.key] - b.left) > 0.05)) return false
  apply(row, positions)
  for (const b of row.bodies) save(b.key)
  return true
}
