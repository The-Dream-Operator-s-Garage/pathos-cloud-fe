import api from './api'
import { leaveToAuth } from 'src/utils/leaveToAuth'
import { beginLogout } from 'src/utils/signInReturn'
import { clearGhost, storeGhost, ghostUser, sessionToken, isGhostSession, carriedGhost, noteClaim } from 'src/utils/session'
import { sessionState } from 'src/utils/farewell'
import { errorText, t } from 'src/i18n'

// ── THE VISIT COMES WITH THE PERSON (2026-12-27, free trial T16). A sign-in
// from a browser that holds a ghost claims it: the ghost becomes the
// person's alter-ego with everything it made. `carried` is read BEFORE the
// sign-in (utils/session.js `carriedGhost`); the claim is made with the new
// login already stored, so the request carries the person's token. Never in
// the way of the sign-in: a refusal is told once after the reload.
async function claimCarried (carried, via) {
  if (!carried) return null
  try {
    const { data } = await api.post('/trial/claim', { ghostToken: carried.token, via })
    return data
  } catch (e) {
    return e?.response?.data || { success: false, error: { message: t('common.authService.visitLost') } }
  }
}
function sayClaim (carried, claim) {
  if (!carried || !claim) return
  noteClaim({
    ok: !!claim.success,
    name: claim.alter_ego?.display_name || carried.name,
    reason: claim.error?.reason || null,
    message: claim.success ? null : (claim.error?.message ? errorText(claim) : null)
  })
}
// A NEW account has no windows of its own: it opens on the ones the visit
// left (the same two writes the bag's restore makes). Awaited, capped.
async function carryWindows (kept) {
  if (!kept) return
  const writes = []
  if (Array.isArray(kept.windows) && kept.windows.length) writes.push(api.put('/nav/windows', { windows: kept.windows }))
  if (kept.side?.stops?.length) writes.push(api.put('/nav/side-viewer', { stops: kept.side.stops, cursor: kept.side.cursor ?? kept.side.stops.length - 1 }))
  if (!writes.length) return
  await Promise.race([Promise.allSettled(writes), new Promise((resolve) => setTimeout(resolve, 3000))])
}
// One sign-in's tail, shared by the password, recovery and Google doors.
async function signedIn (data, carried, via) {
  localStorage.setItem('pathos_token', data.token)
  localStorage.setItem('pathos_user', JSON.stringify(data.entity))
  if (carried && via !== 'register') data.claim = await claimCarried(carried, via)
  sayClaim(carried, data.claim)
  clearGhost() // a sign-in takes over from the trial's ghost (utils/session.js)
}

export const authService = {
  async login (username, password) {
    const carried = carriedGhost()
    const { data } = await api.post('/identity/login', { username, password })
    if (data.success) await signedIn(data, carried, 'login')
    return data
  },

  async register (secret, username, password) {
    // The invite and the visit go in one call: the API creates the root
    // under the inviter and the root claims the ghost (`claim` in the answer).
    const carried = carriedGhost()
    const kept = carried ? sessionState() : null
    const body = { secret, username, password }
    if (carried) body.ghostToken = carried.token
    const { data } = await api.post('/identity/register', body)
    if (data.success) {
      await signedIn(data, carried, 'register')
      if (data.claim?.success) await carryWindows(kept)
    }
    return data
  },

  async checkSecret (secret) {
    const { data } = await api.post('/identity/check-secret', { secret })
    return data
  },

  async verify () {
    const { data } = await api.get('/identity/verify')
    return data
  },

  async generateSecret () {
    const { data } = await api.post('/identity/secret/generate')
    return data
  },

  // Where the caller stands on the doubling-wait invitation curve:
  // { invite: { invitation_number, wait_s, next_allowed_at, can_invite_now,
  //   retry_after_s, inherited_handicap, minted, curve } }
  async inviteStatus () {
    const { data } = await api.get('/identity/invite-status')
    return data
  },

  async getStatus () {
    const { data } = await api.get('/identity/status')
    return data
  },

  // Returns entities the user can author as: their full identity tree
  // (self + alter-egos, flattened depth-first with depth/parent_id) + orgs.
  // `acting` marks the identity the current JWT acts as.
  // `cards` adds each row's face and organization seats, a slower read.
  async getAuthorables ({ cards = false } = {}) {
    const { data } = await api.get('/identity/authorables', { params: cards ? { cards: 1 } : {} })
    return data
  },

  // Internal log-in: re-issue the JWT acting as another identity in the
  // user's own subtree (root identity or any alter-ego of it).
  async switchIdentity (entityId) {
    const { data } = await api.post('/identity/switch', { entityId })
    if (data.success) {
      localStorage.setItem('pathos_token', data.token)
      localStorage.setItem('pathos_user', JSON.stringify(data.entity))
      clearGhost() // a sign-in takes over from the trial's ghost (utils/session.js)
    }
    return data
  },

  // A token for another seat of the tree WITHOUT switching the page to it
  // (2026-11-02 — the Keys well's New key mints AS the Chrome alter-ego on
  // one request; the page's localStorage seat never moves).
  async switchToken (entityId) {
    const { data } = await api.post('/identity/switch', { entityId })
    return data
  },

  // ── Password recovery via the invite chain (Thread H) ────────────────
  // Inviter-only: mint a one-time reset secret bound to an invitee's entity.
  async mintRecoverySecret (entityId) {
    const { data } = await api.post('/identity/recovery/mint', { entityId })
    return data
  },

  // Unauthenticated redeem — a success logs this device in.
  async resetPassword (secret, username, newPassword) {
    const carried = carriedGhost()
    const { data } = await api.post('/identity/recovery/reset', { secret, username, newPassword })
    if (data.success) await signedIn(data, carried, 'login')
    return data
  },

  // ── Delegated reads (S3, 2026-10-31) ─────────────────────────────────
  // Who may read everything the ACTING seat may read — both directions.
  // → { given: [row], received: [row] }, row = { id, grantor, grantee,
  //   kinds, mandated_by_org, moment, revocable }. Seat-strict: switch into
  //   an alter-ego to list or give its own.
  async delegations () {
    const { data } = await api.get('/identity/delegations')
    return data
  },

  // The acting seat delegates its reads to another entity (201 created /
  // 200 already). `kinds` optional: 'all' | ['nodes', 'skeletons', …].
  async delegate (granteeId, kinds = null) {
    const { data } = await api.post('/identity/delegations', { granteeId, kinds })
    return data
  },

  // Revoke one delegation — the grantor's or the grantee's seat act. A
  // mandated record refuses the mask while a member (403 code 40330).
  async revokeDelegation (id) {
    const { data } = await api.delete(`/identity/delegations/${id}`)
    return data
  },

  // ── Storage + THE GOOGLE LINK (S4, 2026-11-01) ───────────────────────
  // docs/concepts/storage.md § Who stores. The acting seat's storage facts
  // as the identity window's Storage well draws them: { backend, mode,
  // residency, packed, source, inherited_from, google: { linked, own, email,
  // folder_id, state, last_sync_at, quota }, usage, policy, configured,
  // is_root, login: { google_linked, google_email }, can_link, cache }.
  async storage () {
    const { data } = await api.get('/identity/storage')
    return data
  },

  // The LINK dance starts here: { url } is Google's consent page for the
  // acting seat (openid email + drive.file) — the browser is sent there,
  // Google lands on the API's callback, and the API redirects back to
  // /#/feed?gticket=… with a one-shot ticket (no JWT in any URL).
  async googleLinkStart () {
    const { data } = await api.get('/identity/storage/google/start')
    return data
  },

  // Redeem the link ticket once → { linked, result: { email, folder_name,
  // login_enabled, login_conflict }, storage }.
  async googleRedeemLink (ticket) {
    const { data } = await api.post('/identity/storage/google/redeem', { ticket })
    return data
  },

  // Unlink: revoke at Google, back to this server, the login door closed.
  async googleUnlink () {
    const { data } = await api.delete('/identity/storage/google')
    return data
  },

  // THE MODE (free trial T13): 'outsourced' moves the tree to its Drive and
  // deletes this server's copy piece by piece, each after it is proven
  // there; 'mirror' brings it all back. → { mode, pass | pulled, storage },
  // or { accepted: true } (HTTP 202) while the pass runs on.
  async storageMode (mode) {
    const { data } = await api.put('/identity/storage/mode', { mode })
    return data
  },

  // One mirror pass now → { uploaded, updated, unchanged, failed, segments }.
  async storageSync () {
    const { data } = await api.post('/identity/storage/sync')
    return data
  },

  // ── Capability keys (2026-11-02 — docs/concepts/auth.md § Capability
  // secrets): the keys of the acting seat and its alter-egos; a mint AS a
  // seat — `token` (the alter-ego's switch token) rides ONE request so the
  // page's own seat never moves; a revoke by the owner or an identity of it.
  async keys () {
    const { data } = await api.get('/identity/keys')
    return data
  },

  async mintCapability (body, token = null) {
    const { data } = await api.post('/identity/secret/capability', body, token ? { headers: { Authorization: `Bearer ${token}` } } : undefined)
    return data
  },

  async revokeKey (id) {
    const { data } = await api.post(`/secrets/${id}/revoke`)
    return data
  },

  // { add?: [], remove?: [] } — the Keys well's Pins toggle (2026-11-02)
  async setKeyScopes (id, body) {
    const { data } = await api.post(`/identity/keys/${id}/scopes`, body)
    return data
  },

  // ── Sign in with Google (decision 1: a linked ROOT's second door) ────
  // A plain navigation, not a fetch: the API answers 302 to Google's consent
  // (openid email only) and its callback returns to /#/auth?ticket=….
  googleLoginUrl () {
    return `${api.defaults.baseURL}/auth/google/start`
  },

  // Redeem the login ticket once → the /login shape { token, entity }.
  // A GUEST KEPT WITH GOOGLE (free trial T12) answers `kind: 'ghost'` with a
  // ghost token in the mint's shape: it is stored as the ghost it is, never
  // as a login.
  async googleLogin (ticket) {
    const carried = carriedGhost()
    const { data } = await api.post('/auth/google', { ticket })
    if (data.success && data.kind === 'ghost') {
      clearGhost() // the anonymous ghost this browser held gives way
      storeGhost(data)
      return data
    }
    if (data.success) await signedIn(data, carried, 'login')
    return data
  },

  // ── Device sessions (Thread H) ───────────────────────────────────────
  async sessions () {
    // Device sessions belong to a login; a hosted ghost has none (the API
    // answers 403), so the list is empty without asking.
    if (isGhostSession()) return { success: true, sessions: [] }
    const { data } = await api.get('/identity/sessions')
    return data
  },

  async revokeSession (id) {
    const { data } = await api.post(`/identity/sessions/${id}/revoke`)
    return data
  },

  // Ends the session AND the page (2026-11-08 — utils/leaveToAuth.js says
  // why): revoke, drop the token, reboot the app on /auth. Callers do not
  // route anywhere after it — the reload is the navigation.
  async logout () {
    beginLogout() // the page being left is not one to come back to
    // Server-side revoke of THIS session before dropping the token — a
    // sid-less (legacy/driver) token is a server no-op. AWAITED now, since
    // the reload below would abort a request still in flight; capped, so a
    // slow API never holds anyone on a page they asked to leave. The header
    // is explicit because the interceptor reads localStorage at send time.
    const token = localStorage.getItem('pathos_token')
    if (token) {
      await Promise.race([
        api.post('/identity/logout', {}, { headers: { Authorization: `Bearer ${token}` } }).catch(() => {}),
        new Promise((resolve) => setTimeout(resolve, 2000))
      ])
    }
    localStorage.removeItem('pathos_token')
    localStorage.removeItem('pathos_user')
    leaveToAuth()
  },

  getUser () {
    // A real login's entity, else the trial's ghost (utils/session.js).
    const user = localStorage.getItem('pathos_user')
    return user ? JSON.parse(user) : (sessionToken() ? ghostUser() : null)
  },

  isAuthenticated () {
    return !!sessionToken()
  }
}
