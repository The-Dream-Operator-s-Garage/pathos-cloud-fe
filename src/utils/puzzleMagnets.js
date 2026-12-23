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

// ── FENCES, BUNDLES, SPLITS (2026-12-09 — user ask: "adapt the existing
// magnetic behavior … for the items inside the header nav bar so i can not
// overlap them on top of each other; then … if two or more items are
// sticking together and i drag one of them, i can drag the whole sub-bundle
// of sticken buttons. then, to separate them, if i click on the space
// between them, make them separate themselves and put them 1 square away
// from each other. add displacing dynamics so they run properly across the
// bar") ──────────────────────────────────────────────────────────────────
//   · FENCES (`opts.fixed`) are fixed bodies INSIDE the row — the header's
//     Back, Forward, planet and rail grips — that nothing moves and nothing
//     rests on. They cut the row into SEGMENTS (wall · fence · … · wall). A
//     dragged body lives in the segment its centre is in (law 2 again: drag
//     it past a fence's centre and it jumps to the far side), is laid out
//     there by the five laws with the two fences as that segment's walls
//     (fences attract like walls), and a segment that cannot hold it plus
//     everything already in it HOLDS the drag at its last legal layout.
//     A fence's box is widened outward onto the grid's column lines, so a
//     body attached to one still stands on the board.
//   · A BUNDLE (`opts.bundle`) is every movable body ATTACHED, link by link,
//     to the dragged one (walls and fences are never in it): it moves as ONE
//     body — its outer edges the chain's outer edges — and every member
//     keeps its place inside it. A single piece dropped into a bundle's joint
//     still inserts and pushes (law 4), since the far side is its own chain.
//   · A SPLIT (`splitAt`) opens one joint so the two silhouettes' boxes
//     stand ONE CELL apart, displacing whatever stands in the way (push, as
//     in law 4) on the side that has room.

// Every movable body attached, link by link, to `key` — left to right.
export function bundleOf (bodies, key, cell) {
  const row = sortByLeft(bodies)
  const i = row.findIndex((b) => b.key === key)
  if (i < 0) return []
  let a = i
  let z = i
  while (a > 0 && Math.abs(gapBetween(row[a - 1], row[a], cell)) <= EPS) a--
  while (z + 1 < row.length && Math.abs(gapBetween(row[z], row[z + 1], cell)) <= EPS) z++
  return row.slice(a, z + 1)
}

// The row's segments: [{ L, R, lc, rc, soft: { l, r } }] — L / R the walls
// (a fence, a real wall, or a synthetic wall from `bounds`, which does not
// attract), lc / rc their centres (the range a body's centre must be in).
function segmentsOf (opts, grid) {
  const cell = grid.cell
  const walls = opts.walls || {}
  const b = opts.bounds
  const lw = walls.left || (b ? { key: '#l', left: ceilGrid(b.left, grid) - 1, width: 1, edges: { r: 'flat' }, soft: true } : null)
  const rw = walls.right || (b ? { key: '#r', left: floorGrid(b.right, grid), width: 1, edges: { l: 'flat' }, soft: true } : null)
  const fences = sortByLeft((opts.fixed || []).filter((f) => f && f.width > 0).map((f) => fenceOnGrid(f, grid)))
  const chain = [lw, ...fences, rw]
  const segs = []
  for (let i = 0; i + 1 < chain.length; i++) {
    const L = chain[i]
    const R = chain[i + 1]
    segs.push({
      L,
      R,
      lc: L ? L.left + L.width / 2 : -Infinity,
      rc: R ? R.left + R.width / 2 : Infinity,
      attract: { l: !!L && !L.soft, r: !!R && !R.soft }
    })
  }
  segs.cell = cell
  return segs
}
function fenceOnGrid (f, grid) {
  const l = onGrid(f.left, grid) ? f.left : floorGrid(f.left, grid)
  const r = onGrid(f.left + f.width, grid) ? f.left + f.width : ceilGrid(f.left + f.width, grid)
  return { ...f, left: round2(l), width: round2(r - l), fence: true }
}
const segOf = (segs, mid) => segs.findIndex((s) => mid >= s.lc && mid < s.rc)
const inSeg = (s) => (o) => { const m = o.left + o.width / 2; return m >= s.lc && m < s.rc }

// ── THE DRAG ───────────────────────────────────────────────────────────────
// opts: { bodies, key, grid: { origin, cell }, walls?: { left, right },
//         bounds?: { left, right }, fixed?: [fence bodies], bundle?: bool,
//         magnet?: px (default 3 cells) }
// Returns null when `key` is not among `bodies`. Else a session:
//   moveTo(x) → layout   — x = the dragged UNIT's raw left edge
//   moveBy(dx) → layout  — dx off its pointer-down left
//   layout = { positions: { key: left } (every body), x, dx,
//              attached: { left, right }, insert, members: [keys] }
//   last() → the last layout (or null before the first move)
export function beginMagnetDrag (opts) {
  const { bodies, key, grid } = opts
  const cell = grid.cell
  const me = bodies.find((b) => b.key === key)
  if (!me) return null
  const magnet = opts.magnet != null ? opts.magnet : 3 * cell
  const members = opts.bundle ? bundleOf(bodies, key, cell) : [me]
  const first = members[0]
  const last = members[members.length - 1]
  const unit = members.length === 1
    ? me
    : { key, left: first.left, width: round2(last.left + last.width - first.left), edges: { l: edgeOf(first, 'l'), r: edgeOf(last, 'r') } }
  const inside = members.map((m) => ({ key: m.key, d: round2(m.left - unit.left) }))
  const rest = bodies.filter((b) => !members.includes(b))
  const segs = segmentsOf(opts, grid)
  const cores = segs.map((s) => coreDrag(unit, rest.filter(inSeg(s)), s, grid, magnet))
  const start = unit.left
  let at = segOf(segs, start + unit.width / 2) // the segment it stands in
  let lastLayout = null

  const layoutAt = (xRaw) => {
    // a pointer past the row's end asks for the end (⭐ 2026-12-23: a fast one
    // used to strand the piece at the last place it was sampled)
    const mid = Math.min(Math.max(xRaw + unit.width / 2, segs[0].lc), segs[segs.length - 1].rc - EPS)
    const i = segOf(segs, mid)
    // a segment that cannot hold it leaves it where it was — pressed as far
    // that way as its own segment goes, not at the last place a fast pointer
    // happened to be sampled
    let l = i >= 0 ? cores[i](xRaw) : null
    if (l) at = i
    else if (at >= 0) l = cores[at](xRaw)
    if (!l) return lastLayout || stay()
    const positions = {}
    for (const b of rest) positions[b.key] = b.left
    Object.assign(positions, l.positions)
    for (const m of inside) positions[m.key] = round2(l.x + m.d)
    lastLayout = { ...l, positions, dx: round2(l.x - start), members: inside.map((m) => m.key) }
    return lastLayout
  }
  const stay = () => {
    const positions = {}
    for (const b of bodies) positions[b.key] = b.left
    return { positions, x: start, dx: 0, attached: { left: null, right: null }, insert: false, members: inside.map((m) => m.key) }
  }

  return {
    moveTo: layoutAt,
    moveBy: (dx) => layoutAt(start + dx),
    last: () => lastLayout,
    members: inside.map((m) => m.key)
  }
}

// One segment's five laws for one dragged body `me` among `others`, between
// the segment's walls. Returns a layout fn → { positions (me + others), x,
// attached, insert, order } or null when no legal layout exists there.
function coreDrag (me, others, seg, grid, magnet) {
  const cell = grid.cell
  const key = me.key
  const w = me.width
  const wl = seg.L
  const wr = seg.R
  const lo = wl ? attachRightOf(wl, me, cell) : -Infinity
  const hi = wr ? attachLeftOf(wr, me, cell) : Infinity

  // How far the dragged body can go on one side before that side's chain,
  // packed attached against its wall, would have to pass through the wall:
  // the minimum x (left side) or maximum x (right side).
  const room = (chain, wall, side) => {
    if (!wall) return side === 'left' ? -Infinity : Infinity
    let prev = wall
    if (side === 'left') {
      for (const o of [...chain].reverse()) prev = { ...o, left: attachRightOf(prev, o, cell) }
      return attachRightOf(prev, me, cell)
    }
    for (const o of [...chain].reverse()) prev = { ...o, left: attachLeftOf(prev, o, cell) }
    return attachLeftOf(prev, me, cell)
  }

  return (xRaw) => {
    if (lo > hi + EPS) return null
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
      // A wall (or a fence) attracts like a neighbour.
      if (!L && seg.attract.l && Math.abs(x - lo) <= magnet) cands.push({ to: lo, d: Math.abs(x - lo) })
      if (!R && seg.attract.r && Math.abs(hi - x) <= magnet) cands.push({ to: hi, d: Math.abs(hi - x) })
      cands.sort((a, b) => a.d - b.d)
      if (cands.length) x = clamp(cands[0].to, lo, hi)
    }
    // LAW 4 — push each side outward; a side that meets its wall holds the
    // dragged body back by what it could not take.
    const leftRoom = room(lefts, wl, 'left')
    const rightRoom = room(rights, wr, 'right')
    if (leftRoom > rightRoom + EPS) return null // the segment cannot hold them all
    x = clamp(x, leftRoom, rightRoom)
    const positions = { [key]: round2(x) }
    const placedList = [{ ...me, left: x }]
    let prev = { key, left: x, width: w, edges: me.edges }
    for (const o of lefts) {
      const at = Math.min(o.left, attachLeftOf(prev, o, cell))
      positions[o.key] = round2(at)
      prev = { ...o, left: at }
      placedList.push(prev)
    }
    prev = { key, left: x, width: w, edges: me.edges }
    for (const o of rights) {
      const at = Math.max(o.left, attachRightOf(prev, o, cell))
      positions[o.key] = round2(at)
      prev = { ...o, left: at }
      placedList.push(prev)
    }
    // LAW 5 — never overlap (each other, the walls, the fences).
    if (overlaps(placedList, cell, { left: wl, right: wr }).length) return null
    const placed = (k) => placedList.find((p) => p.key === k)
    const attached = {
      left: L && Math.abs(gapBetween(placed(L.key), placed(key), cell)) <= EPS ? L.key : (!L && wl && !wl.soft && Math.abs(x - lo) <= EPS ? wl.key : null),
      right: R && Math.abs(gapBetween(placed(key), placed(R.key), cell)) <= EPS ? R.key : (!R && wr && !wr.soft && Math.abs(hi - x) <= EPS ? wr.key : null)
    }
    return { positions, x: round2(x), attached, insert, order: [...lefts.map((o) => o.key).reverse(), key, ...rights.map((o) => o.key)] }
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
// ⭐ 2026-12-09: with FENCES (`opts.fixed`) each segment settles on its own
// between its two fences; a segment that cannot hold the bodies whose
// centres fell in it hands the one nearest a fence over to the neighbouring
// segment (placed against that fence), until every segment holds.
export function settleRow (opts) {
  if (!(opts.fixed || []).length) return settleOne(opts)
  const { grid } = opts
  const cell = grid.cell
  const segs = segmentsOf(opts, grid)
  const home = new Map(opts.bodies.map((b) => [b.key, { ...b }]))
  const assign = new Map()
  for (const b of opts.bodies) {
    let i = segOf(segs, b.left + b.width / 2)
    if (i < 0) i = b.left + b.width / 2 < segs[0].lc ? 0 : segs.length - 1
    assign.set(b.key, i)
  }
  const out = {}
  for (let guard = 0; guard < opts.bodies.length * segs.length + 2; guard++) {
    let moved = false
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i]
      const list = [...home.values()].filter((b) => assign.get(b.key) === i)
      if (!list.length) continue
      const pos = settleOne({ bodies: list, grid, walls: { left: s.L, right: s.R }, magnet: opts.magnet })
      const placed = list.map((b) => ({ ...b, left: pos[b.key] }))
      if (!overlaps(placed, cell, { left: s.L, right: s.R }).length) {
        for (const b of placed) out[b.key] = b.left
        continue
      }
      // evict the body nearest a fence that has a segment beyond it
      const cand = []
      for (const b of list) {
        const m = b.left + b.width / 2
        if (i > 0) cand.push({ b, to: i - 1, d: m - s.lc })
        if (i + 1 < segs.length) cand.push({ b, to: i + 1, d: s.rc - m })
      }
      cand.sort((a, c) => a.d - c.d)
      if (!cand.length) { for (const b of placed) out[b.key] = b.left; continue }
      const { b, to } = cand[0]
      const t = segs[to]
      const nb = home.get(b.key)
      nb.left = to < i ? attachLeftOf(t.R, nb, cell) : attachRightOf(t.L, nb, cell)
      assign.set(b.key, to)
      moved = true
      break
    }
    if (!moved) break
  }
  for (const b of opts.bodies) if (out[b.key] == null) out[b.key] = round2(b.left)
  // ⭐ 2026-12-23: evictions can chase one body back and forth between two
  // full segments and give up with an overlap standing, while another
  // assignment would have held everyone — so an illegal answer is retried by
  // `fitRow` before it is accepted.
  return isLegal(opts, out) ? out : (fitRow(opts) || out)
}

// Whether `positions` leaves every body clear of the others, the fences and
// the row's ends ("never overlap", over the whole row).
export function isLegal (opts, positions) {
  const placed = opts.bodies.map((b) => ({ ...b, left: positions[b.key] ?? b.left }))
  const segs = segmentsOf(opts, opts.grid)
  if (placed.some((b) => segOf(segs, b.left + b.width / 2) < 0)) return false
  // an EMPTY segment is never asked: two fences may touch or overlap there
  // (Back's box, widened to the grid, passes the screen's own edge)
  return segs.every((s) => {
    const list = placed.filter(inSeg(s))
    return !list.length || !overlaps(list, opts.grid.cell, { left: s.L, right: s.R }).length
  })
}

// First fit: the widest body first, each into the segment nearest its own
// centre that still holds it with everything already there. Null when some
// body fits nowhere (the row is too full at these widths).
function fitRow (opts) {
  const { grid } = opts
  const segs = segmentsOf(opts, grid)
  const held = segs.map(() => ({ list: [], pos: {} }))
  for (const b of [...opts.bodies].sort((a, c) => c.width - a.width || a.left - c.left)) {
    const mid = b.left + b.width / 2
    const away = (s) => Math.max(s.lc - mid, mid - s.rc, 0)
    const order = segs.map((s, i) => i).sort((i, j) => away(segs[i]) - away(segs[j]))
    const home = order.find((i) => {
      const s = segs[i]
      const list = [...held[i].list, b]
      const pos = settleOne({ bodies: list, grid, walls: { left: s.L, right: s.R }, magnet: 0 })
      if (overlaps(list.map((x) => ({ ...x, left: pos[x.key] })), grid.cell, { left: s.L, right: s.R }).length) return false
      held[i] = { list, pos }
      return true
    })
    if (home == null) return null
  }
  return Object.assign({}, ...held.map((h) => h.pos))
}

function settleOne (opts) {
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
      if (b.left < at - EPS || (b.loose && !(prev.soft) && b.left - at <= magnet)) b.left = at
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
      else if (next === walls.right && !next.soft && b.loose && at - b.left <= magnet) b.left = at
    } else if (opts.bounds && b.left + b.width > opts.bounds.right) {
      b.left = floorGrid(opts.bounds.right - b.width, grid)
    }
    next = b
  }
  const out = {}
  for (const b of row) out[b.key] = round2(b.left)
  return out
}

// ── SPLITTING A JOINT ───────────────────────────────────────────────────────
// opts: { bodies, grid, walls?, bounds?, fixed?, a, b } — `a` / `b` the keys
// of the two attached neighbours (left, right); either may be a wall's or a
// fence's key (that side does not move). Opens the joint until the two
// boxes stand exactly one cell apart: the side whose attached chain is the
// shorter moves first (the bundle on it moving whole, a body beyond it
// pushed only as far as it must be); a side that would run into its wall
// leaves the opening to the other. Returns { key: left } for EVERY body, or
// null when neither side has the room (or the two are not neighbours).
export function splitAt (opts) {
  const { bodies, grid } = opts
  const cell = grid.cell
  const segs = segmentsOf(opts, grid)
  const byKey = (k) => bodies.find((x) => x.key === k)
  const A = byKey(opts.a)
  const B = byKey(opts.b)
  const pivot = A || B
  if (!pivot) return null
  const i = segOf(segs, pivot.left + pivot.width / 2)
  if (i < 0) return null
  const s = segs[i]
  const row = sortByLeft(bodies.filter(inSeg(s)))
  const ia = A ? row.indexOf(A) : -1
  const ib = B ? row.indexOf(B) : row.length
  if (ib - ia !== 1) return null
  const left = ia >= 0 ? row[ia] : s.L
  const right = ib < row.length ? row[ib] : s.R
  if (!left || !right) return null
  // the two boxes one cell apart: right.left = left's right + cell
  const want = round2(left.left + left.width + cell - right.left)
  if (want <= EPS) return null // already apart
  const tryRight = () => {
    if (ib >= row.length) return null
    const placed = row.map((x) => ({ ...x }))
    placed[ib].left = round2(placed[ib].left + want)
    for (let j = ib + 1; j < placed.length; j++) placed[j].left = Math.max(placed[j].left, attachRightOf(placed[j - 1], placed[j], cell))
    return overlaps(placed, cell, { left: s.L, right: s.R }).length ? null : placed
  }
  const tryLeft = () => {
    if (ia < 0) return null
    const placed = row.map((x) => ({ ...x }))
    placed[ia].left = round2(placed[ia].left - want)
    for (let j = ia - 1; j >= 0; j--) placed[j].left = Math.min(placed[j].left, attachLeftOf(placed[j + 1], placed[j], cell))
    return overlaps(placed, cell, { left: s.L, right: s.R }).length ? null : placed
  }
  const chainLen = (from, dir) => {
    let n = 0
    for (let j = from; j >= 0 && j < row.length; j += dir) {
      n++
      const k = j + dir
      if (k < 0 || k >= row.length) break
      const [p, q] = dir > 0 ? [row[j], row[k]] : [row[k], row[j]]
      if (Math.abs(gapBetween(p, q, cell)) > EPS) break
    }
    return n
  }
  const rightFirst = ia < 0 || (ib < row.length && chainLen(ib, 1) <= chainLen(ia, -1))
  const placed = rightFirst ? (tryRight() || tryLeft()) : (tryLeft() || tryRight())
  if (!placed) return null
  const out = {}
  for (const x of bodies) out[x.key] = round2(x.left)
  for (const x of placed) out[x.key] = round2(x.left)
  return out
}

// Every joint of the row — two neighbours attached — as
// { a, b, x0, x1 }: the px span of the joint (the interlock column of two
// jig sides, a hairline for a flush meeting). Fences and walls included as
// either side (bodies' order by left; a fence or wall only pairs with a body).
export function jointsOf (opts) {
  const { bodies, grid } = opts
  const cell = grid.cell
  const segs = segmentsOf(opts, grid)
  const out = []
  for (const s of segs) {
    const row = [s.L && !s.L.soft ? s.L : null, ...sortByLeft(bodies.filter(inSeg(s))), s.R && !s.R.soft ? s.R : null].filter(Boolean)
    for (let j = 0; j + 1 < row.length; j++) {
      const a = row[j]
      const b = row[j + 1]
      if ((a.fence || a === s.L) && (b.fence || b === s.R)) continue
      if (Math.abs(gapBetween(a, b, cell)) > EPS) continue
      const ov = jointOverlap(a, b, cell)
      out.push({ a: a.key, b: b.key, x0: round2(b.left), x1: round2(b.left + ov) })
    }
  }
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
function onGrid (x, grid) { const o = grid.origin || 0; const k = (x - o) / grid.cell; return Math.abs(k - Math.round(k)) * grid.cell <= EPS }
function ceilGrid (x, grid) { const o = grid.origin || 0; return round2(o + Math.ceil((x - o) / grid.cell - EPS) * grid.cell) }
function floorGrid (x, grid) { const o = grid.origin || 0; return round2(o + Math.floor((x - o) / grid.cell + EPS) * grid.cell) }
