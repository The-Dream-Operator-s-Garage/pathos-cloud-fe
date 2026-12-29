import axios from 'axios'
import { leaveToAuth } from 'src/utils/leaveToAuth'
import { TOKEN_KEY, USER_KEY, realToken, ghostToken, clearGhost, markGhostMade, ghostIsGoogle, lapsedGoogleGhost } from 'src/utils/session'

const api = axios.create({
  baseURL: process.env.API_URL || 'http://localhost:3000/api',
  timeout: 10000
})

// The four doors that take a credential and answer with a session.
const CREDENTIAL_DOORS = ['/identity/login', '/identity/register', '/identity/recovery/reset', '/auth/google']

// ⭐ A GHOST'S 401 IS NOT ALWAYS AN ENDED GHOST (2026-12-27, free trial T6).
// Some routes answer 401 to every ghost (the event stream), so the token is
// checked against `/identity/verify` before anything is dropped. An ended
// ghost is renewed ONCE by a reload (the router guard mints the next one);
// a second ending inside a minute means the trial cannot seat this visitor,
// and the page goes to the turned-away notice instead of looping.
const RENEW_KEY = 'pathos_ghost_renewed_at'
let _checking = null
let _leaving = false // the page is already reloading: later 401s of the same burst say nothing new
function ghostRefused () {
  if (_checking || _leaving) return
  _checking = import('src/services/trial.service')
    .then(({ trialService }) => trialService.ghostAlive())
    .then((alive) => {
      if (alive) return
      _leaving = true
      // A guest kept with Google is not renewed as a new anonymous ghost:
      // it signs in with Google again (free trial T12).
      const kept = ghostIsGoogle()
      clearGhost()
      if (kept) {
        if (!window.location.hash.startsWith('#/auth')) leaveToAuth('trial=google', { comeBack: true })
        return
      }
      const last = Number(sessionStorage.getItem(RENEW_KEY) || 0)
      if (Date.now() - last < 60000) {
        if (!window.location.hash.startsWith('#/auth')) leaveToAuth('trial=full', { comeBack: true })
        return
      }
      sessionStorage.setItem(RENEW_KEY, String(Date.now()))
      window.location.reload()
    })
    .catch(() => {})
    .finally(() => { _checking = null })
}

api.interceptors.request.use((config) => {
  // An EXPLICIT Authorization on the request wins (2026-11-02): the Keys
  // well mints a key AS the Chrome alter-ego with that seat's switch token
  // on one request, and the page's own seat must not overwrite it.
  // A real login wins; the free trial's ghost token rides only when there
  // is none (utils/session.js). `_ghost` tells the answer's handler which
  // credential this request was sent with.
  const real = realToken()
  const token = real || ghostToken()
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`
    if (!real) config._ghost = true
  }
  // City-rounded 'lat,lon' written by stores/geo.js when the user agreed to
  // share their location — the API stamps it onto any moment it mints.
  const geo = localStorage.getItem('pathos_geo')
  if (geo) config.headers['X-Pathos-Geo'] = geo
  return config
})

// ⭐ A GHOST MADE SOMETHING (2026-12-27, free trial T7 / T9): the writes
// that leave content in a ghost's tree. The first one is the funnel's
// `door.first-post`, and from it on the farewell may be offered.
const GHOST_MAKES = /^\/(?:posts(?:\/\d+\/(?:comment|fork))?|nodes(?:\/upload)?)$/
function ghostMade (config) {
  if (!config?._ghost || String(config.method).toLowerCase() !== 'post') return
  if (!GHOST_MAKES.test(String(config.url || '').split('?')[0])) return
  if (markGhostMade()) import('src/utils/obsClient').then((m) => m.obs.door('first-post')).catch(() => {})
}

api.interceptors.response.use(
  (res) => { ghostMade(res.config); return res },
  (err) => {
    // ⭐ 2026-12-27 — A REFUSED CREDENTIAL IS NOT AN ENDED SESSION. The auth
    // form also opens inside the side viewer (components/auth/AuthForm.vue),
    // where someone is already signed in: a wrong password answered 401 must
    // draw its message there, not sign out whoever was looking.
    const url = String(err.config?.url || '')
    const credential = CREDENTIAL_DOORS.some((d) => url.endsWith(d))
    if (err.response?.status === 401 && !credential) {
      if (err.config?._ghost) ghostRefused()
      else if (realToken() || !ghostToken()) {
        // A guest kept with Google whose token ran out while the page was
        // open (free trial T12): the form says to continue with Google.
        const kept = lapsedGoogleGhost()
        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem(USER_KEY)
        // A RELOAD onto /auth (2026-11-08), not a hash change: the session's
        // in-memory state (window tray, trail, docks) must not outlive it.
        if (!window.location.hash.startsWith('#/auth')) leaveToAuth(kept ? 'trial=google' : '', { comeBack: true })
      }
    }
    // ⭐ THE WALL (2026-12-27, free trial T6): the trial's budget ran out
    // (HTTP 507, code 50710, `{ counter, limit, used }`). The auth form
    // opens in the side viewer with the counter named; the caller still
    // gets its rejection and draws nothing more than it would for any
    // refused write.
    // ⭐ THE STORAGE WALL (2026-12-27, free trial T14): the same answer with
    // a `storage` object is an INVITED root past its tier. It is signed in,
    // so no auth form: the identity window opens on its Storage well, where
    // the tier section shows the refusal and sells a plan.
    if (err.response?.status === 507 && Number(err.response.data?.error?.code) === 50710 && err.response.data.error.storage) {
      import('src/utils/storageWall').then((m) => m.raiseStorageWall(err.response.data.error)).catch(() => {})
      return Promise.reject(err)
    }
    if (err.response?.status === 507 && Number(err.response.data?.error?.code) === 50710) {
      const e = err.response.data.error
      import('src/stores/flyoutViewers')
        .then((m) => m.openAuthInSideViewer({ reason: 'quota', counter: e.counter || err.response.data.counter || '' }))
        .catch(() => {})
      // The farewell is ALWAYS offered at the wall (a ghost that made
      // something): the bag still downloads there.
      import('src/utils/farewell').then((m) => m.offerFarewell('wall')).catch(() => {})
    }
    return Promise.reject(err)
  }
)

export default api
