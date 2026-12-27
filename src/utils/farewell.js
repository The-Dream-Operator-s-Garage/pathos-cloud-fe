// ── THE FAREWELL (2026-12-27, docs/plans/free-trial.md § The farewell,
// thread T9's dashboard half) ────────────────────────────────────────────────
// Before a ghost with content leaves, Talavero offers to keep its work. A
// browser cannot tell that someone is leaving, so the banner opens on the
// signals that exist:
//   leave   the pointer leaves the window through its top edge
//   return  the tab was hidden and is shown again
//   idle    ten minutes with no pointer, key or scroll
//   wall    the trial budget ran out (always)
//   chip    the permanent door in the identity window (always)
// RULES: never for a session that is not a ghost; never for a ghost that
// made nothing; at most ONCE PER BROWSER SESSION for leave / return / idle.
// The wall and the chip always open it.
//
// Module state, not a Pinia store: the axios client calls `offerFarewell`
// from its 507 handler, before any store is sure to exist.
import { reactive } from 'vue'
import { isGhostSession, ghostMade, ghostIsGoogle, GHOST_NAV_KEY, GHOST_TEMPLATE_KEY } from 'src/utils/session'

export const IDLE_MS = 10 * 60 * 1000
const SHOWN_KEY = 'pathos_farewell_shown'
const SESSION_MAX = 240 * 1024 // under the export door's 256 KB for `session`

export const farewell = reactive({
  open: false,
  signal: '' // which signal opened it
})

const shown = () => { try { return sessionStorage.getItem(SHOWN_KEY) === '1' } catch (_) { return false } }
const markShown = () => { try { sessionStorage.setItem(SHOWN_KEY, '1') } catch (_) { /* refused */ } }

// May the banner be offered at all? (A ghost, and one that made something.)
export const farewellApplies = () => isGhostSession() && ghostMade()

export function offerFarewell (signal) {
  if (farewell.open || !farewellApplies()) return false
  const always = signal === 'wall' || signal === 'chip'
  if (!always && shown()) return false
  // A guest kept with Google loses nothing by leaving: it is asked only at
  // the wall and from its own door (free trial T12).
  if (!always && ghostIsGoogle()) return false
  markShown()
  farewell.signal = signal
  farewell.open = true
  return true
}

export function closeFarewell () {
  farewell.open = false
}

// The browser-kept session a package carries (ruling R12): the open
// windows, the side viewer's history, the trail and the drawn template. The
// API never reads it and hands it back untouched at import.
export function sessionState () {
  let nav = {}
  try { nav = JSON.parse(localStorage.getItem(GHOST_NAV_KEY) || 'null') || {} } catch (_) { nav = {} }
  let template = null
  try { template = localStorage.getItem(GHOST_TEMPLATE_KEY) || null } catch (_) { template = null }
  const state = {
    v: 1,
    kept_at: new Date().toISOString(),
    template,
    windows: Array.isArray(nav.windows) ? nav.windows : [],
    side: nav.side && typeof nav.side === 'object' ? nav.side : null,
    trail: nav.trail ?? null,
    states: nav.states ?? null
  }
  // Too large for the door: the per-stop states go first, then the trail.
  // The windows and the side history are what "restore" puts back.
  for (const drop of ['states', 'trail']) {
    if (JSON.stringify(state).length <= SESSION_MAX) break
    state[drop] = null
  }
  return JSON.stringify(state).length <= SESSION_MAX ? state : { v: 1, kept_at: state.kept_at, template }
}

let installed = false
export function installFarewellSignals () {
  if (installed || typeof window === 'undefined') return () => {}
  installed = true
  let idleTimer = 0
  let wasHidden = false
  let lastMove = 0

  const armIdle = () => {
    clearTimeout(idleTimer)
    idleTimer = setTimeout(() => offerFarewell('idle'), IDLE_MS)
  }
  const onActive = () => armIdle()
  const onMove = () => {
    const now = Date.now()
    if (now - lastMove < 5000) return
    lastMove = now
    armIdle()
  }
  // The pointer left the WINDOW (no element took it) through the top edge,
  // where the tab strip and the address bar are.
  const onOut = (e) => {
    if (e.relatedTarget || e.clientY > 0) return
    offerFarewell('leave')
  }
  const onVisibility = () => {
    if (document.visibilityState === 'hidden') { wasHidden = true; return }
    if (wasHidden) { wasHidden = false; offerFarewell('return') }
  }

  document.addEventListener('mouseout', onOut)
  document.addEventListener('visibilitychange', onVisibility)
  document.addEventListener('pointerdown', onActive, { passive: true })
  document.addEventListener('keydown', onActive, { passive: true })
  document.addEventListener('scroll', onActive, { passive: true, capture: true })
  document.addEventListener('pointermove', onMove, { passive: true })
  armIdle()

  return () => {
    installed = false
    clearTimeout(idleTimer)
    document.removeEventListener('mouseout', onOut)
    document.removeEventListener('visibilitychange', onVisibility)
    document.removeEventListener('pointerdown', onActive)
    document.removeEventListener('keydown', onActive)
    document.removeEventListener('scroll', onActive, { capture: true })
    document.removeEventListener('pointermove', onMove)
  }
}
