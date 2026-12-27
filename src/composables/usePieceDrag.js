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
//   onDrag(bool)      → optional: a drag began / ended (a `dragging` class)
//
// Wearers: MediaTabsBar's Back / Forward, TypingPiece, SideViewer's three.
// NOT the parked stack strip (StackPanel): it holds buttons of its own, so it
// listens on the window, captures only once the press is a drag, and keeps a
// free slide for a row the magnets refuse. Capturing at the press, as here,
// would take its tiles' clicks.
export function usePieceDrag ({ begin, cell, off = () => false, onDrag = null }) {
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
      if (onDrag) onDrag(true)
      piece.magnet = begin(piece.key, {})
    }
    if (piece.magnet) piece.magnet.moveBy(dx)
  }
  const up = (e) => {
    if (!piece || e.pointerId !== piece.id) return
    if (piece.magnet) piece.magnet.end()
    if (dragged && onDrag) onDrag(false)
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
  // the piece is going away mid-drag (unmount)
  const cancel = () => { if (piece) up({ pointerId: piece.id }) }

  return { down, move, up, key, click, cancel }
}
