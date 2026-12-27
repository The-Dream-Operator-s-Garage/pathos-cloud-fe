import axios from 'axios'
import { leaveToAuth } from 'src/utils/leaveToAuth'

const api = axios.create({
  baseURL: process.env.API_URL || 'http://localhost:3000/api',
  timeout: 10000
})

// The four doors that take a credential and answer with a session.
const CREDENTIAL_DOORS = ['/identity/login', '/identity/register', '/identity/recovery/reset', '/auth/google']

api.interceptors.request.use((config) => {
  // An EXPLICIT Authorization on the request wins (2026-11-02): the Keys
  // well mints a key AS the Chrome alter-ego with that seat's switch token
  // on one request, and the page's own seat must not overwrite it.
  const token = localStorage.getItem('pathos_token')
  if (token && !config.headers.Authorization) config.headers.Authorization = `Bearer ${token}`
  // City-rounded 'lat,lon' written by stores/geo.js when the user agreed to
  // share their location — the API stamps it onto any moment it mints.
  const geo = localStorage.getItem('pathos_geo')
  if (geo) config.headers['X-Pathos-Geo'] = geo
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    // ⭐ 2026-12-27 — A REFUSED CREDENTIAL IS NOT AN ENDED SESSION. The auth
    // form also opens inside the side viewer (components/auth/AuthForm.vue),
    // where someone is already signed in: a wrong password answered 401 must
    // draw its message there, not sign out whoever was looking.
    const url = String(err.config?.url || '')
    const credential = CREDENTIAL_DOORS.some((d) => url.endsWith(d))
    if (err.response?.status === 401 && !credential) {
      localStorage.removeItem('pathos_token')
      localStorage.removeItem('pathos_user')
      // A RELOAD onto /auth (2026-11-08), not a hash change: the session's
      // in-memory state (window tray, trail, docks) must not outlive it.
      if (!window.location.hash.startsWith('#/auth')) leaveToAuth()
    }
    return Promise.reject(err)
  }
)

export default api
