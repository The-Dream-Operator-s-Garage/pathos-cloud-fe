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
import { beginMagnetDrag, overlaps } from 'src/utils/puzzleMagnets'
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

function rowOf () {
  const store = useFlyoutViewersStore()
  const railed = document.documentElement.classList.contains('is-feed-railed')
  const bodies = []
  document.querySelectorAll('.flyout-top-dock__btn.is-snapped').forEach((el) => {
    const v = store.byId(el.dataset.id)
    if (!v || !v.rect) return
    const r = el.getBoundingClientRect()
    if (!(r.width > 0)) return
    bodies.push({ key: 'dock:' + v.id, id: v.id, left: r.left, width: r.width, edges: { l: 'jig', r: 'jig' }, off: dockedRectOf(v).x, ww: dockedRectOf(v).w })
  })
  const strip = document.querySelector('.stack-window.is-parked')
  if (strip) {
    const r = strip.getBoundingClientRect()
    // the strip is a jigsaw piece on the feed's rails only (its cut is the
    // railed seat's); off them it is a plain plate — flat sides
    const e = railed ? 'jig' : 'flat'
    if (r.width > 0) bodies.push({ key: 'stack', left: r.left, width: r.width, edges: { l: e, r: e }, off: stackDx.value })
  }
  return { grid: headerGrid(), bodies, bounds: { left: 0, right: window.innerWidth } }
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
export function beginHeaderMove (key) {
  if (useWindowsStore().isMobile) return null
  const store = useFlyoutViewersStore()
  const row = rowOf()
  // A row that ALREADY overlaps at pointer-down (windows docked at another
  // screen width and hydrated here) has no legal layout to keep: a push could
  // ask a window pinned at the viewport's edge to move, and every step would
  // be refused. That drag is left to the caller's free slide (null).
  if (overlaps(row.bodies, row.grid.cell).length) return null
  const session = beginMagnetDrag({ bodies: row.bodies, key, grid: row.grid, bounds: row.bounds })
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
