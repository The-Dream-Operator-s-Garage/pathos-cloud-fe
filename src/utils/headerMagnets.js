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
//   · `planet` (⭐ 2026-12-23) — the logo's container, home seat + `planetDx`.
// Back, Forward and the grips are FIXED chrome, not pieces: none
// of them moves, so none is a body (the strip at `stackDx = 0` stands locked
// one cell into Back — MediaTabsBar's `snapCream`, its home seat).
// The grid is the header board's: `--media-tabs-check-cell` columns counted
// from the checker's RIGHT edge (where the board is anchored). The row runs
// the whole screen (`bounds`), and each body also has a range of its own —
// the strip cannot leave the viewport — so a layout that would ask it to is
// refused and the drag holds at the last legal step (the never-overlap law
// beats the pointer, as a wall does in the module). ⭐ 2026-12-23: a docked
// WINDOW stops at the viewport's edge but its button goes on without it
// (`dockOff`, the button's distance from its window's centre): three wide
// windows all have their centres mid-screen, and buttons tied to those
// centres could only pile up.
import { ref } from 'vue'
import { useFlyoutViewersStore } from 'src/stores/flyoutViewers'
import { useWindowsStore } from 'src/stores/windows'
import { beginMagnetDrag, isLegal, overlaps, settleRow, splitAt, jointsOf } from 'src/utils/puzzleMagnets'
import { clampDockX, dockedRectOf } from 'src/composables/useTopDock'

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

// ⭐ THE SQUEEZE (2026-12-23): the widest a dock button may be right now.
// `settleHeader` lowers it, step by step, only when the row cannot hold every
// button at its full name — the names ellipsize before anything overlaps —
// and gives the width back as soon as the row has room.
const SQUEEZE = [200, 140, 100, 75, 55]
export const dockCap = ref(SQUEEZE[0])

// THE PLANET'S SLIDE (2026-12-23, user ask: "let me move the container (make it
// draggable horizontally)"): its distance from its home seat beside Forward,
// as `stackDx` is the strip's. MediaTabsBar binds it (`--planet-dx`).
const PLANET_KEY = 'pathos.planetDx'
const readPlanet = () => {
  try { return Number(localStorage.getItem(PLANET_KEY)) || 0 } catch { return 0 }
}
export const planetDx = ref(readPlanet())
export const savePlanetDx = () => {
  try { localStorage.setItem(PLANET_KEY, String(planetDx.value)) } catch { /* private window */ }
}
// The two pieces that are chrome, not windows: each stands at a home seat of
// its own plus a slide.
const SLIDES = { stack: stackDx, planet: planetDx }
const saveSlides = (row) => {
  if (row.bodies.some((b) => b.key === 'stack')) saveStackDx()
  if (row.bodies.some((b) => b.key === 'planet')) savePlanetDx()
}

export function headerGrid () {
  const html = document.documentElement
  const cell = parseFloat(getComputedStyle(html).getPropertyValue('--media-tabs-check-cell')) || 5
  const board = document.querySelector('.media-tabs__checker')
  const origin = board ? board.getBoundingClientRect().right : html.clientWidth
  return { origin, cell }
}

// ⭐ THE FENCES (2026-12-09 — user ask: header items must not overlap one
// another): Back, Forward and the rail grips (the planet too, until it became a piece) are fixed chrome —
// still not pieces (none moves), but now FENCES of the row
// (puzzleMagnets `fixed`): a piece is never laid on one, it attaches to one
// (a magnet like a wall), and dragged past a fence's centre it jumps to the
// far side. A fence is clipped off the parked strip's HOME seat (its box at
// `stackDx = 0`) beyond the one interlock cell allowed: the free seat's strip
// stands over Forward and the planet's rim by design, and its home must stay
// legal (Forward, wholly under it there, is no fence at all).
const FENCE_SELECTORS = ['.media-tabs__back', '.media-tabs__forward', '.media-tabs__grip']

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
    bodies.push({ key: 'dock:' + v.id, id: v.id, left: r.left, width: r.width, top: r.top, bottom: r.bottom, edges: { l: 'jig', r: 'jig' }, natural: Number(el.dataset.w) || r.width, x0: dockedRectOf(v).x, ww: dockedRectOf(v).w, off0: v.dockOff || 0 })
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
  const planet = document.querySelector('.media-tabs__planet')
  if (planet) {
    const r = planet.getBoundingClientRect()
    if (r.width > 0) bodies.push({ key: 'planet', left: r.left, width: r.width, top: r.top, bottom: r.bottom, edges: { l: 'jig', r: 'jig' }, off: planetDx.value })
  }
  const grid = headerGrid()
  return { grid, bodies, fixed: fencesOf(railed, grid, stripBody), bounds: { left: 0, right: window.innerWidth } }
}

// Where a layout puts each body's own handle — the window's x and its
// button's offset, the strip's dx — and whether the strip can stand there.
// A piece the layout leaves in place keeps its handle exactly as it was; a
// moved button takes its window along, centred under it, as far as the
// viewport lets the window go. `pinned`: the one window that must not move
// (its rim is under the pointer) — only its button does.
function resolve (row, positions, pinned = null) {
  const vw = window.innerWidth
  const out = []
  for (const b of row.bodies) {
    const to = positions[b.key]
    if (to == null) continue
    const shift = to - b.left
    if (SLIDES[b.key]) {
      if (to < -0.5 || to + b.width > vw + 0.5) return null
      out.push({ b, dx: Math.round((b.off + shift) * 100) / 100 })
    } else {
      if (Math.abs(shift) < 0.05 && !b.resized) { out.push({ b, x: b.x0, off: b.off0 }); continue }
      const mid = to + b.width / 2
      const x = b.key === pinned ? b.x0 : clampDockX(mid - b.ww / 2, b.ww)
      out.push({ b, x, off: Math.round((mid - x - b.ww / 2) * 100) / 100 })
    }
  }
  return out
}

function apply (store, plan) {
  for (const p of plan) {
    if (SLIDES[p.b.key]) { SLIDES[p.b.key].value = p.dx; continue }
    store.setDockPlace(p.b.id, p.x, p.off)
  }
}

// Open a magnet drag of one header piece ('stack' or 'dock:<id>'), or null
// (a phone, a piece not on the grid yet). `moveBy(dx)` lays the row out from
// the pointer-down snapshot and paints it; `end()` persists.
// `magnet: 0` for the arrow keys: a one-cell step is inside the magnet's
// three, so a stuck piece could never leave by keyboard (2026-12-23).
export function beginHeaderMove (key, { bundle = true, magnet } = {}) {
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
  const session = beginMagnetDrag({ bodies: row.bodies, key, grid: row.grid, bounds: row.bounds, fixed: row.fixed, bundle, magnet })
  if (!session) return null
  const cell = row.grid.cell
  let okDx = 0
  held++
  let open = true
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
    end: () => {
      if (open) held--
      open = false
      saveSlides(row)
    },
    last: session.last
  }
}

// ── ⭐ SETTLING THE HEADER (2026-12-09): after a window docks, the screen
// resizes or the parked strip changes width, every piece is laid back onto
// legal ground — off the fences, off each other (puzzleMagnets `settleRow`,
// no magnet: a gap the user left stays). Returns whether anything moved.
// ⭐ 2026-12-23: also after everything ELSE that moves a piece or a fence —
// the feed sliding under the row (live, while it is held), a page change, a
// docked window's rim, the strip's double-click home or its parking. The row
// is tried at each width of THE SQUEEZE, widest first, until one is legal.
// Never while a piece is held (the drag's own laws run), nor on the feed page
// before its rails are published (the fences still stand at the free seat).
let held = 0 // open magnet sessions

const trimmed = (b, cap, grid) => {
  if (b.natural == null) return b
  const width = Math.min(b.natural, Math.floor(cap / grid.cell) * grid.cell)
  if (Math.abs(width - b.width) < 0.05) return b
  const left = grid.origin + Math.round((b.left + (b.width - width) / 2 - grid.origin) / grid.cell) * grid.cell
  return { ...b, left, width, resized: true }
}

export function settleHeader () {
  if (useWindowsStore().isMobile || held) return false
  if (!document.documentElement.classList.contains('is-feed-railed') && document.querySelector('.feed-container__rail--r')) return false
  const measured = rowOf()
  if (!measured.bodies.length) return false
  let row, positions
  for (const cap of SQUEEZE) {
    row = { ...measured, bodies: measured.bodies.map((b) => trimmed(b, cap, measured.grid)) }
    const opts = { bodies: row.bodies, grid: row.grid, bounds: row.bounds, fixed: row.fixed, magnet: 0 }
    positions = settleRow(opts)
    dockCap.value = cap
    if (isLegal(opts, positions)) break
  }
  if (!row.bodies.some((b) => b.resized || Math.abs(positions[b.key] - b.left) > 0.05)) return false
  const plan = resolve(row, positions)
  if (!plan) return false
  apply(useFlyoutViewersStore(), plan)
  saveSlides(row)
  return true
}

// While a page boots, a button's name is measured before its font and its
// resolved title have landed. A settle on that passing width pushes the
// neighbours a cell over, and nothing brings them back — so the restored row
// is left alone until it has stood still for a moment (2026-12-23).
let quietUntil = 0
export function quietHeader (ms) { quietUntil = performance.now() + ms }

let settleTimer = null
export function settleHeaderSoon (ms = 120) {
  clearTimeout(settleTimer)
  settleTimer = setTimeout(() => { settleTimer = null; settleHeader() }, Math.max(ms, quietUntil - performance.now()))
}

// A docked window's rim is being dragged, so its button walks with its centre:
// the button keeps that place and pushes its neighbours outward (law 4). Its
// own window is under the pointer and is never moved from here.
export function pushFromDock (id) {
  if (useWindowsStore().isMobile || held) return
  const row = rowOf()
  const key = 'dock:' + id
  const session = beginMagnetDrag({ bodies: row.bodies, key, grid: row.grid, bounds: row.bounds, fixed: row.fixed, magnet: 0 })
  if (!session) return
  const plan = resolve(row, session.moveBy(0).positions, key)
  if (plan) apply(useFlyoutViewersStore(), plan)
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
  saveSlides(row)
  return true
}
