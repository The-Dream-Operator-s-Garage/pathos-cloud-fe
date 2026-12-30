// ── THE SESSION'S TWO CREDENTIALS (2026-12-27, docs/plans/free-trial.md,
// thread T6) ────────────────────────────────────────────────────────────────
// A browser holds at most one of each:
//   · `pathos_token` / `pathos_user`: a real login (password, invite,
//     recovery, Google, an identity switch);
//   · `pathos_ghost_token` / `pathos_ghost_user`: the free trial's hosted
//     ghost (`POST /api/trial/ghost`, a `pgh_` token valid 24 hours).
// THE REAL LOGIN ALWAYS WINS. Every reader goes through `sessionToken()`, so
// a ghost can never replace an invited user's session, and a sign-in from a
// ghost session takes over by being written (the ghost pair is dropped with
// it, `clearGhost`).
//
// No Pinia here on purpose: the router guard and the axios interceptors run
// before any store exists.

export const TOKEN_KEY = 'pathos_token'
export const USER_KEY = 'pathos_user'
export const GHOST_TOKEN_KEY = 'pathos_ghost_token'
export const GHOST_USER_KEY = 'pathos_ghost_user'
// The feed template this ghost drew (`GET /api/trial/feed` names it; the
// client echoes it back as `?template=`). Dropped with the ghost.
export const GHOST_TEMPLATE_KEY = 'pathos_ghost_template'
// A ghost's navigation (trail, StateHolders, window tray, side-viewer
// history), kept in the browser only (services/nav.service.js).
export const GHOST_NAV_KEY = 'pathos_ghost_nav'

// Set once this ghost has made something (a post, a comment, a fork, an
// upload). The farewell is offered only to a ghost that holds it, and its
// first writing is the funnel's `door.first-post`. Dropped with the ghost.
export const GHOST_MADE_KEY = 'pathos_ghost_made'

// The guest who has closed the landing notice, by entity address: a new guest
// is told again. Dropped with the ghost.
const GHOST_NOTICE_KEY = 'pathos_ghost_notice'

const read = (k) => { try { return localStorage.getItem(k) } catch (_) { return null } }
const parse = (s) => { try { return s ? JSON.parse(s) : null } catch (_) { return null } }

export const realToken = () => read(TOKEN_KEY) || null

export function ghostUser () {
  return parse(read(GHOST_USER_KEY))
}

// The ghost token while it is still good. An expired one reads as absent, so
// the guard mints a fresh ghost instead of sending a dead credential.
export function ghostToken () {
  const t = read(GHOST_TOKEN_KEY)
  if (!t) return null
  const until = Date.parse(ghostUser()?.expires_at || '')
  if (Number.isFinite(until) && until <= Date.now()) return null
  return t
}

export const sessionToken = () => realToken() || ghostToken()

// True while this browser acts as a ghost: no real login, a live ghost token.
export const isGhostSession = () => !realToken() && !!ghostToken()

// The mint's answer → the two keys. The stored user has the shape the rest of
// the dashboard reads off a login's entity (`id`, `path`, `display_name`),
// plus `ghost: true`.
export function storeGhost (mint) {
  const g = mint?.ghost || {}
  const user = {
    id: g.entity?.id ?? null,
    path: g.entity?.path || null,
    username: null,
    display_name: g.display_name || 'guest',
    ghost: true,
    organization: g.organization || null,
    grants: Array.isArray(mint?.grants) ? mint.grants : [],
    expires_at: mint?.expires_at || null,
    // A Google sign-in's answer names the account (free trial T12): this
    // ghost is kept with Google and comes back through it.
    google: mint?.google ? { email: mint.google.email || null } : null,
    minted_at: new Date().toISOString()
  }
  localStorage.setItem(GHOST_USER_KEY, JSON.stringify(user))
  localStorage.setItem(GHOST_TOKEN_KEY, mint.token)
  return user
}

// ── A GHOST KEPT WITH GOOGLE (2026-12-27, free trial T12). The ghost linked
// Google: it is still a ghost (the same token, the same grants plus the
// import), but it is no longer erased after the visit and it signs back in
// with Google. `GET /api/trial/google` is the truth; the stored user carries
// a copy so the guard and the farewell can read it before any request.
export const ghostIsGoogle = () => !!ghostUser()?.google

// The link's result, or a later status read → the stored ghost. `status`
// is the API's answer `{ google: { login, email }, grants, expires_at }`.
export function noteGhostGoogle (status) {
  const user = ghostUser()
  if (!user) return null
  const kept = !!status?.google?.login
  user.google = kept ? { email: status.google.email || null } : null
  if (Array.isArray(status?.grants)) user.grants = status.grants
  if (status?.expires_at) user.expires_at = status.expires_at
  try { localStorage.setItem(GHOST_USER_KEY, JSON.stringify(user)) } catch (_) { return null }
  return user
}

// A Google ghost whose token ran out. It is NOT replaced by a fresh
// anonymous ghost (that would look like its work was lost): the visitor is
// sent to sign in with Google. True once; the stored ghost is dropped.
export function lapsedGoogleGhost () {
  if (realToken() || ghostToken() || !ghostIsGoogle()) return false
  clearGhost()
  return true
}

export function clearGhost () {
  try {
    localStorage.removeItem(GHOST_TOKEN_KEY)
    localStorage.removeItem(GHOST_USER_KEY)
    localStorage.removeItem(GHOST_TEMPLATE_KEY)
    localStorage.removeItem(GHOST_NAV_KEY)
    localStorage.removeItem(GHOST_MADE_KEY)
    localStorage.removeItem(GHOST_NOTICE_KEY)
  } catch (_) { /* storage refused: nothing to drop */ }
}

// Does this ghost hold a grant word (`element.create`, `desk.write`, …)? A
// real login answers true: its limits are the API's to state.
export function ghostMay (word) {
  if (!isGhostSession()) return true
  return (ghostUser()?.grants || []).includes(word)
}

// Has this ghost made anything yet? `markGhostMade` answers true the FIRST
// time only, so its caller can record the step once.
export const ghostMade = () => isGhostSession() && read(GHOST_MADE_KEY) === '1'
export function markGhostMade () {
  if (!isGhostSession() || read(GHOST_MADE_KEY) === '1') return false
  try { localStorage.setItem(GHOST_MADE_KEY, '1') } catch (_) { return false }
  return true
}

// Is the landing notice (trial/GuestNotice.vue) still to be shown?
const guestMark = () => String(ghostUser()?.path || ghostUser()?.id || '')
export const guestNoticeDue = () => isGhostSession() && read(GHOST_NOTICE_KEY) !== guestMark()
export function noteGuestNotice () {
  try { localStorage.setItem(GHOST_NOTICE_KEY, guestMark()) } catch (_) { /* refused: it is shown again next time */ }
}

// ── THE VISIT THAT COMES ALONG (2026-12-27, free trial T16, ruling R10).
// A person who joins with an invite secret, or signs in, from a browser
// that holds a ghost takes the ghost with them: the API makes it their
// alter-ego, with everything it made (`POST /api/trial/claim`, and
// `ghostToken` on `/identity/register`). The proof is the ghost's own live
// token, so it is read HERE, before the sign-in drops the ghost pair.
// Carried: a ghost that made something, or one kept with Google. A ghost
// that made nothing is left to expire.
export function carriedGhost () {
  if (!isGhostSession()) return null
  const user = ghostUser()
  if (!user || (read(GHOST_MADE_KEY) !== '1' && !user.google)) return null
  return { token: ghostToken(), name: user.display_name || 'guest', google: !!user.google }
}

// What the claim answered, kept for the ONE page load after the sign-in
// (every host reloads on it): the shell says it once (MainLayout).
const CLAIM_NOTICE_KEY = 'pathos_claim_notice'
export function noteClaim (notice) {
  try { sessionStorage.setItem(CLAIM_NOTICE_KEY, JSON.stringify(notice)) } catch (_) { /* refused: nothing is said */ }
}
export function takeClaimNotice () {
  try {
    const n = parse(sessionStorage.getItem(CLAIM_NOTICE_KEY))
    sessionStorage.removeItem(CLAIM_NOTICE_KEY)
    return n
  } catch (_) { return null }
}
