// ── THE CREATION WINDOWS RESIZE BY THEIR EDGES (2026-12-28) ───────────────
//
// (User ask: "update the creation windows so that i can modify the windows
// width and height on desktop mode … if im modifying the height of the window
// and touch the header nav bar bottom lip, make the top lip of the window
// disappear so the window looks like it has melded with the header bar".)
//
// ONE delegated listener, utils/dockDrag's sibling. A dock opts in with the
// class `dock-window--sizable` beside its `data-dock-key`, and spreads
// `windows.winDragStyle(key)` / `windows.winSizeClass(key)` into its style and
// class. The size lands in the store (`winSize`, persisted) and the CSS reads
// it as `--win-w` / `--win-h` (_components.scss `.dock-window--sizable`).
//
// · LEFT, RIGHT, TOP and the two top corners. The bottom is the footer bar.
// · The edge that is not held stays put: a window is centred on its button,
//   so a new width is paid for with the head-bar offset (`--win-dx`).
// · MELD: the top edge within SNAP of the header's lower lip locks onto it
//   (`winSize.meld`): no top lip, no daylight. Pulling it down frees it.
// · A double click on an edge gives that axis its default back.
// · Not on a phone, not maximized, not split. Under 901px the window has no
//   seat to be centred on, so only its height moves.
import { useWindowsStore } from 'src/stores/windows'

const EDGE = 6 // px of the window, from its outer edge in, that hold a grip
const CORNER = 12 // …and how far along an edge its corner's grip reaches: the round cap takes the tip away
const SNAP = 10
const MIN_W = 380
const MIN_H = 260
const WIDE = 901
const PINNED = ['is-max', 'is-split-left', 'is-split-right']
const CURSOR = { n: 'ns-resize', w: 'ew-resize', e: 'ew-resize', nw: 'nwse-resize', ne: 'nesw-resize' }

function gripOf (e) {
  const win = e.target && e.target.closest && e.target.closest('.dock-window--sizable[data-dock-key]')
  if (!win || PINNED.some((c) => win.classList.contains(c)) || useWindowsStore().isMobile) return null
  const r = win.getBoundingClientRect()
  const wide = window.innerWidth >= WIDE
  const top = e.clientY - r.top
  const left = e.clientX - r.left
  const right = r.right - e.clientX
  const side = top < EDGE ? CORNER : EDGE
  const x = !wide ? '' : left < side ? 'w' : right <= side ? 'e' : ''
  const n = top < (x ? CORNER : EDGE) ? 'n' : ''
  return n || x ? { win, key: win.dataset.dockKey, dir: n + x, rect: r } : null
}

let shown = ''
function showCursor (dir) {
  if (dir === shown) return
  shown = dir
  const root = document.documentElement
  root.classList.toggle('is-dock-edge', !!dir)
  if (dir) root.style.setProperty('--dock-edge-cursor', CURSOR[dir])
  else root.style.removeProperty('--dock-edge-cursor')
}

let live = false
function onHover (e) {
  if (live || e.pointerType === 'touch' || e.buttons) return
  const g = gripOf(e)
  showCursor(g ? g.dir : '')
}

function onDown (e) {
  if (e.button !== 0) return
  const grip = gripOf(e)
  if (!grip) return
  // the press is the edge's: not the head bar's drag, not a control under it
  e.preventDefault()
  e.stopPropagation()
  const { win, key, dir, rect } = grip
  const windows = useWindowsStore()
  windows.focus(key)
  const sx = e.clientX
  const sy = e.clientY
  const floor = rect.bottom
  // the header's lower lip: the rail's own bottom edge, wherever it has slid
  const bar = document.querySelector('.media-tabs')
  const chrome = Math.max(0, bar ? bar.getBoundingClientRect().bottom : 0)
  const maxR = window.innerWidth - (windows.dockRight || 0)
  const minW = Math.min(MIN_W, rect.width)
  const minH = Math.min(MIN_H, rect.height)
  let moved = false
  live = true
  showCursor(dir)
  win.classList.add('is-sizing') // now, for the first measure; the store keeps it through re-renders
  windows.sizing = key

  const move = (ev) => {
    const dx = ev.clientX - sx
    const dy = ev.clientY - sy
    if (!moved && Math.abs(dx) < 3 && Math.abs(dy) < 3) return
    moved = true
    if (dir.includes('n')) {
      const top = Math.min(rect.top + dy, floor - minH)
      const meld = top - chrome <= SNAP
      windows.setWinSize(key, { h: Math.round(floor - Math.max(top, chrome)), meld })
    }
    if (dir.includes('w') || dir.includes('e')) {
      let l = rect.left
      let r = rect.right
      if (dir.includes('w')) l = Math.min(Math.max(l + dx, Math.min(0, rect.left)), r - minW)
      else r = Math.max(Math.min(r + dx, Math.max(maxR, rect.right)), l + minW)
      const w = Math.round(r - l)
      // The seat this width would take, read off the element itself (the CSS
      // clamps it): `offsetLeft` leaves the `translate` out. `.is-sizing` has
      // no transition, so the answer is this frame's.
      win.style.setProperty('--win-w', w + 'px')
      windows.setWinSize(key, { w })
      windows.setWinDrag(key, l - win.offsetLeft)
    }
  }
  const up = () => {
    live = false
    document.removeEventListener('pointermove', move)
    document.removeEventListener('pointerup', up)
    document.removeEventListener('pointercancel', up)
    windows.sizing = null
    win.classList.remove('is-sizing')
    showCursor('')
    if (!moved) return
    windows.persistWinSize()
    const swallow = (c) => { c.stopPropagation(); c.preventDefault() }
    document.addEventListener('click', swallow, { capture: true, once: true })
    setTimeout(() => document.removeEventListener('click', swallow, { capture: true }), 0)
  }
  document.addEventListener('pointermove', move)
  document.addEventListener('pointerup', up)
  document.addEventListener('pointercancel', up)
}

function onDouble (e) {
  const grip = gripOf(e)
  if (!grip) return
  e.stopPropagation()
  const windows = useWindowsStore()
  if (grip.dir.includes('n')) windows.setWinSize(grip.key, { h: null, meld: false })
  if (/[we]/.test(grip.dir)) { windows.setWinSize(grip.key, { w: null }); windows.clearWinDrag(grip.key) }
  windows.persistWinSize()
}

let installed = false
export function installDockSize () {
  if (installed) return
  installed = true
  document.addEventListener('pointermove', onHover, { passive: true })
  document.addEventListener('pointerdown', onDown, true)
  document.addEventListener('dblclick', onDouble, true)
}
