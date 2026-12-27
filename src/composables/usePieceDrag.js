// ── A PUZZLE PIECE THAT IS ALSO A BUTTON (2026-12-26) ────────────────────────
// The header pair's gesture (MediaTabsBar `pieceDown / Move / Up / Key /
// Click`, 2026-12-23), lifted out so a second bar can wear it: the side
// viewer's Back / Forward / History pieces (SideViewer.vue). 4px of travel
// makes a press a drag, run by the caller's magnets; the click that ends a
// drag is not a press of the button. ← / → walk a focused piece one cell
// (eight with Shift), with no magnet so an attached piece can leave.
//
//   begin(key, opts)  → a magnet session `{ moveBy(dx), end() }` or null
//                       (`utils/headerMagnets.beginHeaderMove`,
//                       `utils/sideMagnets.beginSideMove`)
//   cell()            → the board's cell, px
//   off()             → true where nothing drags (a phone)
//
// The header's own pair, the typing piece and the stack strip still carry
// their copies of this; they move here once their files are free.
export function usePieceDrag ({ begin, cell, off = () => false }) {
  let piece = null
  let dragged = false

  const down = (key, e) => {
    dragged = false
    if (off() || (e.pointerType === 'mouse' && e.button !== 0)) return
    piece = { id: e.pointerId, key, x0: e.clientX, magnet: null }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e) => {
    if (!piece || e.pointerId !== piece.id) return
    const dx = e.clientX - piece.x0
    if (!dragged) {
      if (Math.abs(dx) < 4) return
      dragged = true
      piece.magnet = begin(piece.key, {})
    }
    if (piece.magnet) piece.magnet.moveBy(dx)
  }
  const up = (e) => {
    if (!piece || e.pointerId !== piece.id) return
    if (piece.magnet) piece.magnet.end()
    piece = null
  }
  const key = (k, e) => {
    dragged = false // a key's click is always a press
    if (off() || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return
    e.preventDefault()
    const m = begin(k, { magnet: 0 })
    if (m) { m.moveBy((e.shiftKey ? 8 : 1) * cell() * (e.key === 'ArrowLeft' ? -1 : 1)); m.end() }
  }
  const click = (go) => { if (!dragged) go() }

  return { down, move, up, key, click }
}
