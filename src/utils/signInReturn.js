// THE PAGE SOMEONE WAS ON THEIR WAY TO when they were sent to sign in. The
// router guard and an expired session (utils/leaveToAuth.js) write it; the
// guard and AuthPage read it after the sign-in; the first page that opens
// with a session drops it (router/index.js `afterEach`).
//
// sessionStorage, because the Google sign-in leaves the site and comes back
// on a fresh page load, and because each tab waits for its own link.
const RETURN_KEY = 'pathos_signin_return'
const HOME = '/feed'

// A logout revokes the session before the page leaves, so a request still in
// flight can answer 401 and look like an expired session. Nothing is
// remembered once a logout has begun.
let loggingOut = false

// Only a path of this app, and never the sign-in page itself.
const usable = (path) => typeof path === 'string' && /^\/(?![/\\])/.test(path) && !/^\/auth(?:[/?#]|$)/.test(path)

export function rememberReturn (path) {
  if (loggingOut || !usable(path)) return
  try { sessionStorage.setItem(RETURN_KEY, path) } catch (_) { /* refused: the feed it is */ }
}

export function signInReturn () {
  try {
    const path = sessionStorage.getItem(RETURN_KEY)
    return usable(path) ? path : HOME
  } catch (_) { return HOME }
}

export function forgetReturn () {
  try { sessionStorage.removeItem(RETURN_KEY) } catch (_) { /* refused: nothing was kept */ }
}

export function beginLogout () {
  loggingOut = true
  forgetReturn()
}

// The same wait for a guest who links Google on the way (pages/ConnectPage.vue):
// that trip ends on the feed, where MainLayout takes the path up once. It
// lives as long as what waits there.
const GOOGLE_KEY = 'pathos_google_return'
const GOOGLE_MS = 10 * 60 * 1000

export function rememberGoogleReturn (path) {
  if (!usable(path)) return
  try { sessionStorage.setItem(GOOGLE_KEY, JSON.stringify({ path, at: Date.now() })) } catch (_) { /* refused: the feed it is */ }
}

export function takeGoogleReturn () {
  try {
    const { path, at } = JSON.parse(sessionStorage.getItem(GOOGLE_KEY) || '{}')
    sessionStorage.removeItem(GOOGLE_KEY)
    return usable(path) && Date.now() - at < GOOGLE_MS ? path : null
  } catch (_) { return null }
}
