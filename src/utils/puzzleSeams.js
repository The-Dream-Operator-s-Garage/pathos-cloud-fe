// ── THE SEAMS — click between two stuck pieces to part them ───────────────
//
// (2026-12-09, user ask, for both bars' puzzle pieces — the header's dock
// buttons + parked stack strip, the footer's five inner pieces, NOT the
// parked tabs under the header: "if i click on the space between them, make
// them separate themselves and put them 1 square away from each other. add
// displacing dynamics so they run properly across the bar".)
//
// One delegated listener for both bars, in the CAPTURE phase on `window`, so
// it answers before any piece's own pointerdown (a dock button's toggle, a
// chip's grip, Back's navigation): a press inside a JOINT — the interlock
// column of two jig sides, a few px either side of a flush meeting — is a
// split, never a press on either piece. Each bar's adapter lists its joints
// (`headerSeams` / `footerSeams`, from puzzleMagnets `jointsOf`) and parts
// one (`splitHeader` / `splitFooter`, from puzzleMagnets `splitAt`: the two
// boxes one checker cell apart, the shorter side moving, anything in its way
// pushed along — a docked window riding its button, a footer window its
// piece). While the parting runs, `<html>` wears `is-puzzle-gliding` and the
// pieces (and their windows) ease to their new seats instead of jumping.
// Hovering a joint with a mouse wears `is-puzzle-seam` (a col-resize cursor)
// so the target is findable. Desktop only — the adapters list no joint on a
// phone.
import { headerSeams, splitHeader } from 'src/utils/headerMagnets'
import { footerSeams, splitFooter, startWallStretch } from 'src/utils/trailSlider'

// How far past a joint's own span a press still counts (px a side).
const SLOP = 3
// How long the pieces glide (keep in step with `is-puzzle-gliding` in
// css/_components.scss).
const GLIDE_MS = 260
// Bands worth measuring at all: the header's top rows, the footer's bottom.
const HEADER_BAND = 44
const FOOTER_BAND = 72

function seamAt (x, y) {
  let list = []
  if (y <= HEADER_BAND) list = headerSeams()
  else if (y >= window.innerHeight - FOOTER_BAND) list = footerSeams()
  else return null
  return list.find((s) => y >= s.top && y <= s.bottom && x >= s.x0 - SLOP && x <= s.x1 + SLOP) || null
}

let glideTimer = null
function glide () {
  const html = document.documentElement
  html.classList.add('is-puzzle-gliding')
  clearTimeout(glideTimer)
  glideTimer = setTimeout(() => html.classList.remove('is-puzzle-gliding'), GLIDE_MS + 40)
}

function swallowNext (type) {
  const stop = (ev) => { ev.stopImmediatePropagation(); ev.preventDefault() }
  window.addEventListener(type, stop, { capture: true, once: true })
  setTimeout(() => window.removeEventListener(type, stop, { capture: true }), 400)
}

function onDown (e) {
  if (e.button !== 0 || e.pointerType === 'touch') return
  const seam = seamAt(e.clientX, e.clientY)
  if (!seam) return
  e.preventDefault()
  e.stopImmediatePropagation()
  swallowNext('mousedown')
  swallowNext('click')
  // ⭐ THE WALLS' EDGES STRETCH, NOT SPLIT (2026-12-10, user ask: "if i
  // click on the right edge of the chats section, i should be able to extend
  // the length of the chat section … Apply this same last behavior on the
  // dashboard-pinned_items scenario too"): the joint of the chat bubble's
  // right side (or the pins bubble's left side) with an attached piece IS
  // that edge's column, so a press there drags the edge
  // (trailSlider `startWallStretch`), the stuck piece riding it.
  // ⭐ 2026-12-21: a press that never travels is still a CLICK, and a click on
  // a joint parts it — the bubbles leave their sections now, and a bubble in
  // the open would otherwise never come off the piece it stuck to. Against an
  // end section (`#identity` / `#dashboard`) there is nothing to stretch into.
  const ends = seam.a[0] === '#' || seam.b[0] === '#'
  if (seam.bar === 'footer' && !ends && (seam.a === 'chat' || seam.b === 'pins')) {
    const wall = seam.a === 'chat' ? 'chat' : 'pins'
    let travelled = false
    const move = (ev) => { if (Math.abs(ev.clientX - e.clientX) > SLOP) travelled = true }
    const up = (ev) => {
      window.removeEventListener('pointermove', move, true)
      window.removeEventListener('pointerup', up, true)
      window.removeEventListener('pointercancel', up, true)
      if (!travelled && ev.type === 'pointerup') part(seam)
    }
    window.addEventListener('pointermove', move, true)
    window.addEventListener('pointerup', up, true)
    window.addEventListener('pointercancel', up, true)
    startWallStretch(wall, e, document.querySelector(wall === 'chat' ? '.nav-bar .chat-strip__stretch' : '.pins-stretch'))
    return
  }
  part(seam)
}

function part (seam) {
  glide()
  // the glide class must be on before the new seats are painted
  requestAnimationFrame(() => {
    const ok = seam.bar === 'header' ? splitHeader(seam.a, seam.b) : splitFooter(seam.a, seam.b)
    if (!ok) document.documentElement.classList.remove('is-puzzle-gliding')
  })
}

let hoverRaf = 0
let lastMove = null
function onMove (e) {
  if (e.pointerType !== 'mouse' || e.buttons) return
  lastMove = e
  if (hoverRaf) return
  hoverRaf = requestAnimationFrame(() => {
    hoverRaf = 0
    const ev = lastMove
    const on = !!seamAt(ev.clientX, ev.clientY)
    document.documentElement.classList.toggle('is-puzzle-seam', on)
  })
}

let installed = false
export function installPuzzleSeams () {
  if (installed) return
  installed = true
  window.addEventListener('pointerdown', onDown, true)
  window.addEventListener('pointermove', onMove, { passive: true })
}
