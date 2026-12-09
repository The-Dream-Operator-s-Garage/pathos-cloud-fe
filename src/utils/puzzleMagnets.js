// ── PUZZLE MAGNETS — one row of jigsaw pieces on a checker grid ──────────────
//
// (2026-12-08, mobile redesign T4 — docs/plans/mobile-redesign.md § T4's
// magnet module.) allegue's ask for the footer's inner pieces: "they can be
// dragged freely and come apart from one another, but move in steps of one
// checker square. When one comes close to another it snaps magnetically onto
// its side. Dropping one between two attached pieces inserts it and pushes
// the side pieces outward. Pieces never overlap." T5 reuses this module for
// the header bar's pieces, so it knows NOTHING about the DOM: the caller
// measures, this module answers with positions, the caller paints.
//
// THE MODEL
//   · A BODY is `{ key, left, width, edges: { l, r } }` in one horizontal px
//     frame (any frame — viewport, bar, band). `edges.l` / `edges.r` are
//     'jig' (a square-wave puzzle side whose teeth fill its own outer
//     column) or 'flat'. A body's box INCLUDES its teeth.
//   · THE GRID is `{ origin, cell }`: every left edge lands on
//     `origin + k · cell`. Widths are expected to be whole cells (the caller
//     snaps them — `snapWidth`), so every edge of every body stays on the
//     board's column lines.
//   · TWO BODIES ARE ATTACHED when the right one's left = the left one's
//     right − `jointOverlap(a, b)`: two jig sides interlock by one cell
//     (the teeth of each fill the other's notches), anything else meets
//     flush. "Never overlap" = no body ever stands closer than that.
//   · WALLS (`walls.left` / `walls.right`) are fixed bodies at the row's two
//     ends — the footer's chat and pins bubbles — which nothing moves and
//     nothing passes. `bounds` ({ left, right } px) may stand in for either.
//   · A DRAG is snapshot-based (`beginMagnetDrag`): every move lays the row
//     out from the pointer-down positions, never from the last frame, so a
//     fast pointer cannot strand or tunnel a body, and a neighbour the drag
//     moves away from goes back to where it stood ("come apart").
//
// THE LAWS OF ONE MOVE (`moveTo(x)` — x = where the pointer would put the
// dragged body's left edge):
//   1. STEP — x snaps to the nearest grid column.
//   2. SIDES — every other body is on the side its centre is of the dragged
//      body's centre (so dragging a body across another flips that one to
//      the far side: the order is the user's to change).
//   3. MAGNET — if the dragged body is within `magnet` px of attaching to its
//      nearest neighbour on ONE side (gap or overlap), it attaches there. If
//      it overlaps its nearest neighbours on BOTH sides it is an INSERT: no
//      magnet, it stays where the pointer put it and law 4 pushes both sides.
//   4. PUSH — each side is laid outward from the dragged body: a body it
//      would overlap is pushed just far enough to attach, and that one pushes
//      the next — so an insert between two attached pieces opens the seam
//      and both sides move outward. A side that runs into its wall holds the
//      dragged body back instead (it can never be pushed through a wall).
//   5. NEVER OVERLAP — the result is checked by `overlaps()`; the drag only
//      ever returns layouts where it is empty (a row too short to hold every
//      body is the one exception, and the caller's to avoid).

// A float tolerance for "on the grid" / "touching" (fractional cells, e.g.
// the footer's 6.25px, accumulate float error).
const EPS = 0.01

// The grid column nearest `x`.
export function snapToGrid (x, grid) {
  if (!grid || !(grid.cell > 0)) return x
  const o = grid.origin || 0
  return round2(o + Math.round((x - o) / grid.cell) * grid.cell)
}

// A width rounded UP to whole cells (a piece never shrinks under its content).
export function snapWidth (w, cell) {
  if (!(cell > 0)) return w
  return round2(Math.ceil(w / cell - EPS) * cell)
}

// How far two neighbours' boxes overlap when attached: one cell when both
// facing sides are jig (`a` on the left, `b` on the right), else 0.
export function jointOverlap (a, b, cell) {
  return a && b && edgeOf(a, 'r') === 'jig' && edgeOf(b, 'l') === 'jig' ? cell : 0
}

// Where `b`'s left edge stands when attached to the right of `a`.
export function attachRightOf (a, b, cell) {
  return round2(a.left + a.width - jointOverlap(a, b, cell))
}
// Where `a`'s left edge stands when attached to the left of `b`.
export function attachLeftOf (b, a, cell) {
  return round2(b.left - a.width + jointOverlap(a, b, cell))
}

// The gap between two neighbours (`a` left of `b`) relative to attachment:
// 0 = attached, > 0 = apart by that many px, < 0 = overlapping.
export function gapBetween (a, b, cell) {
  return round2(b.left - attachRightOf(a, b, cell))
}

// Every pair (in left-to-right order) that stands closer than attached —
// `[]` is the "never overlap" law holding. Walls included when given.
export function overlaps (bodies, cell, walls = {}) {
  const row = [walls.left, ...sortByLeft(bodies), walls.right].filter(Boolean)
  const out = []
  for (let i = 0; i + 1 < row.length; i++) {
    const g = gapBetween(row[i], row[i + 1], cell)
    if (g < -EPS) out.push({ a: row[i].key, b: row[i + 1].key, by: -g })
  }
  return out
}

// The pairs that are attached (interlocked or flush), left to right.
export function attachments (bodies, cell, walls = {}) {
  const row = [walls.left, ...sortByLeft(bodies), walls.right].filter(Boolean)
  const out = []
  for (let i = 0; i + 1 < row.length; i++) {
    if (Math.abs(gapBetween(row[i], row[i + 1], cell)) <= EPS) out.push([row[i].key, row[i + 1].key])
  }
  return out
}

// ── THE DRAG ───────────────────────────────────────────────────────────────
// opts: { bodies, key, grid: { origin, cell }, walls?: { left, right },
//         bounds?: { left, right }, magnet?: px (default 3 cells) }
// Returns null when `key` is not among `bodies`. Else a session:
//   moveTo(x) → layout   — x = the dragged body's raw left edge
//   moveBy(dx) → layout  — dx off its pointer-down left
//   layout = { positions: { key: left }, x, attached: { left, right }, insert }
//   last() → the last layout (or null before the first move)
export function beginMagnetDrag (opts) {
  const { bodies, key, grid } = opts
  const cell = grid.cell
  const me = bodies.find((b) => b.key === key)
  if (!me) return null
  const magnet = opts.magnet != null ? opts.magnet : 3 * cell
  const walls = opts.walls || {}
  const others = bodies.filter((b) => b.key !== key).map((b) => ({ ...b }))
  const start = me.left
  const w = me.width

  // The dragged body's reach: off a wall, the wall's attach point; off a
  // numeric bound, the bound itself (snapped inward).
  const lo = walls.left ? attachRightOf(walls.left, me, cell) : (opts.bounds ? ceilGrid(opts.bounds.left, grid) : -Infinity)
  const hi = walls.right ? attachLeftOf(walls.right, me, cell) : (opts.bounds ? floorGrid(opts.bounds.right - w, grid) : Infinity)
  const leftWall = walls.left || (opts.bounds ? { key: '#l', left: opts.bounds.left - 1, width: 1, edges: { r: 'flat' } } : null)
  const rightWall = walls.right || (opts.bounds ? { key: '#r', left: opts.bounds.right, width: 1, edges: { l: 'flat' } } : null)

  let lastLayout = null

  const layoutAt = (xRaw) => {
    let x = clamp(snapToGrid(xRaw, grid), lo, hi)
    const mid = x + w / 2
    // LAW 2 — sides by centre, nearest first.
    const lefts = others.filter((o) => o.left + o.width / 2 < mid).sort((a, b) => b.left - a.left)
    const rights = others.filter((o) => o.left + o.width / 2 >= mid).sort((a, b) => a.left - b.left)
    const L = lefts[0]
    const R = rights[0]
    // LAW 3 — the magnet (one side), or an insert (both sides overlapped).
    const gl = L ? x - attachRightOf(L, me, cell) : Infinity // > 0 apart, < 0 overlapping
    const gr = R ? attachLeftOf(R, me, cell) - x : Infinity
    const insert = gl < -EPS && gr < -EPS
    if (!insert) {
      const cands = []
      if (L && Math.abs(gl) <= magnet) cands.push({ to: attachRightOf(L, me, cell), d: Math.abs(gl) })
      if (R && Math.abs(gr) <= magnet) cands.push({ to: attachLeftOf(R, me, cell), d: Math.abs(gr) })
      // A wall attracts like a neighbour.
      if (!L && walls.left && Math.abs(x - lo) <= magnet) cands.push({ to: lo, d: Math.abs(x - lo) })
      if (!R && walls.right && Math.abs(hi - x) <= magnet) cands.push({ to: hi, d: Math.abs(hi - x) })
      cands.sort((a, b) => a.d - b.d)
      if (cands.length) x = clamp(cands[0].to, lo, hi)
    }
    // LAW 4 — push each side outward; a side that meets its wall holds the
    // dragged body back by what it could not take.
    const leftRoom = room(lefts, leftWall, 'left')
    const rightRoom = room(rights, rightWall, 'right')
    x = clamp(x, leftRoom, rightRoom)
    const positions = { [key]: round2(x) }
    let prev = { key, left: x, width: w, edges: me.edges }
    for (const o of lefts) {
      const at = Math.min(o.left, attachLeftOf(prev, o, cell))
      positions[o.key] = round2(at)
      prev = { ...o, left: at }
    }
    prev = { key, left: x, width: w, edges: me.edges }
    for (const o of rights) {
      const at = Math.max(o.left, attachRightOf(prev, o, cell))
      positions[o.key] = round2(at)
      prev = { ...o, left: at }
    }
    const placed = (k) => ({ ...(k === key ? me : others.find((o) => o.key === k)), left: positions[k] })
    const attached = {
      left: L && Math.abs(gapBetween(placed(L.key), placed(key), cell)) <= EPS ? L.key : (!L && walls.left && Math.abs(x - lo) <= EPS ? walls.left.key : null),
      right: R && Math.abs(gapBetween(placed(key), placed(R.key), cell)) <= EPS ? R.key : (!R && walls.right && Math.abs(hi - x) <= EPS ? walls.right.key : null)
    }
    lastLayout = { positions, x: round2(x), dx: round2(x - start), attached, insert, order: [...lefts.map((o) => o.key).reverse(), key, ...rights.map((o) => o.key)] }
    return lastLayout
  }

  // How far the dragged body can go on one side before that side's chain,
  // packed attached against its wall, would have to pass through the wall:
  // the minimum x (left side) or maximum x (right side).
  function room (chain, wall, side) {
    if (!wall) return side === 'left' ? -Infinity : Infinity
    if (side === 'left') {
      // pack the chain from the wall rightward, farthest first
      let prev = wall
      for (const o of [...chain].reverse()) prev = { ...o, left: attachRightOf(prev, o, cell) }
      return attachRightOf(prev, me, cell)
    }
    let prev = wall
    for (const o of [...chain].reverse()) prev = { ...o, left: attachLeftOf(prev, o, cell) }
    return attachLeftOf(prev, me, cell)
  }

  return {
    moveTo: layoutAt,
    moveBy: (dx) => layoutAt(start + dx),
    last: () => lastLayout
  }
}

// ── SETTLING A ROW (mount, resize, a stale saved state) ─────────────────────
// Every body onto the grid; overlaps shoved apart left to right, then
// anything past the right wall shoved back leftward. THE MAGNET ONLY PULLS
// BODIES THAT ARRIVE OFF THE GRID — a flow seat, a row saved before the grid
// existed (its 6px gaps) — so a fresh bar comes up interlocked, while a body
// already on a column (the user dropped it there, and every drop lands on a
// column) keeps its gap exactly, through every reload. `magnet` (px,
// default 3 cells) is that pull's reach. Returns { key: left }.
export function settleRow (opts) {
  const { bodies, grid } = opts
  const cell = grid.cell
  const walls = opts.walls || {}
  const magnet = opts.magnet != null ? opts.magnet : 3 * cell
  const row = sortByLeft(bodies).map((b) => {
    const left = snapToGrid(b.left, grid)
    return { ...b, left, loose: Math.abs(left - b.left) > EPS }
  })
  // left to right: attach the near, push the overlapping
  let prev = walls.left || null
  for (const b of row) {
    if (prev) {
      const at = attachRightOf(prev, b, cell)
      if (b.left < at - EPS || (b.loose && b.left - at <= magnet)) b.left = at
    } else if (opts.bounds && b.left < opts.bounds.left) {
      b.left = ceilGrid(opts.bounds.left, grid)
    }
    prev = b
  }
  // right to left: nothing past the right wall
  let next = walls.right || null
  for (let i = row.length - 1; i >= 0; i--) {
    const b = row[i]
    if (next) {
      const at = attachLeftOf(next, b, cell)
      if (b.left > at + EPS) b.left = at
      else if (next === walls.right && b.loose && at - b.left <= magnet) b.left = at
    } else if (opts.bounds && b.left + b.width > opts.bounds.right) {
      b.left = floorGrid(opts.bounds.right - b.width, grid)
    }
    next = b
  }
  const out = {}
  for (const b of row) out[b.key] = round2(b.left)
  return out
}

// ── PACKING A ROW EXACTLY (the phone: every piece attached, wall to wall) ──
// opts: { keys: [...] (left to right), widths: { key: px } fixed widths
// (whole cells), flex: [...keys] that share the rest, from, to (px — the run,
// usually two walls' attach points), cell, edges: { key: { l, r } },
// wallEdges?: { l, r } (the walls' facing edges, for the two end joints),
// order?: [...] which flex keys take an extra cell first }.
// Returns { widths: { key: px }, lefts: { key: px }, cells } — every flex
// piece the same number of cells ± 1, the row filling [from, to] exactly
// when `to − from` is a whole number of cells.
export function packRow (opts) {
  const { keys, cell, from, to } = opts
  const fixed = opts.widths || {}
  const edges = opts.edges || {}
  const flex = (opts.flex || []).filter((k) => keys.includes(k))
  const total = Math.round((to - from) / cell)
  // joints inside the run, plus the two ends against the walls
  const seq = [{ key: '#l', edges: { r: (opts.wallEdges || {}).l || 'flat' } }, ...keys.map((k) => ({ key: k, edges: edges[k] || {} })), { key: '#r', edges: { l: (opts.wallEdges || {}).r || 'flat' } }]
  let overlapCells = 0
  for (let i = 0; i + 1 < seq.length; i++) overlapCells += jointOverlap(seq[i], seq[i + 1], 1)
  const fixedCells = keys.filter((k) => !flex.includes(k)).reduce((s, k) => s + Math.round((fixed[k] || 0) / cell), 0)
  const spare = Math.max(0, total + overlapCells - fixedCells)
  const each = flex.length ? Math.floor(spare / flex.length) : 0
  let extra = flex.length ? spare - each * flex.length : 0
  const widths = {}
  for (const k of keys) widths[k] = flex.includes(k) ? each * cell : Math.round((fixed[k] || 0) / cell) * cell
  for (const k of (opts.order || flex)) {
    if (extra <= 0) break
    if (!flex.includes(k)) continue
    widths[k] += cell
    extra--
  }
  const lefts = {}
  let prev = { key: '#l', left: from, width: 0, edges: seq[0].edges }
  for (const k of keys) {
    const b = { key: k, width: widths[k], edges: edges[k] || {} }
    b.left = round2(prev.left + prev.width - jointOverlap(prev, b, cell))
    lefts[k] = b.left
    widths[k] = round2(widths[k])
    prev = b
  }
  return { widths, lefts, cells: total }
}

// ── helpers ──
function edgeOf (b, side) { return (b.edges && b.edges[side]) || 'flat' }
function sortByLeft (list) { return [...list].sort((a, b) => a.left - b.left) }
function clamp (x, lo, hi) { return lo > hi ? lo : Math.min(Math.max(x, lo), hi) }
function round2 (x) { return Math.round(x * 100) / 100 }
function ceilGrid (x, grid) { const o = grid.origin || 0; return round2(o + Math.ceil((x - o) / grid.cell - EPS) * grid.cell) }
function floorGrid (x, grid) { const o = grid.origin || 0; return round2(o + Math.floor((x - o) / grid.cell + EPS) * grid.cell) }
