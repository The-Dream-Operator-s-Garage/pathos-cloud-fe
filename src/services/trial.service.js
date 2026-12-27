import axios from 'axios'
import api from './api'
import { obs } from 'src/utils/obsClient'
import { storeGhost, clearGhost, realToken, ghostToken, GHOST_TOKEN_KEY, GHOST_TEMPLATE_KEY } from 'src/utils/session'

// ── THE FREE TRIAL'S DOORS (2026-12-27, docs/plans/free-trial.md, thread T6).
// `ensureGhost` is the boot's one call: a visitor with no credential asks for
// a hosted ghost. Its four outcomes are the router guard's four branches:
//   minted  a `pgh_` token is stored; the shell boots as a ghost
//   off     the API has no trial (404): today's landing, `/#/auth`
//   full    the mint was refused (caps, pool): the turned-away notice
//   error   the API did not answer: `/#/auth`, nothing claimed
let _firstDraw = null
let _minting = null
let _off = false // a 404 holds for this page load: one probe, not one per route

async function mint () {
  if (_off) return { outcome: 'off' }
  try {
    // Bare axios: no Authorization (there is none to send) and no 401 handling.
    const { data } = await axios.post(`${api.defaults.baseURL}/trial/ghost`, {}, { timeout: 20000 })
    if (data?.success && data.token) {
      storeGhost(data)
      obs.door('mint')
      return { outcome: 'minted' }
    }
    return { outcome: 'error' }
  } catch (e) {
    const status = e?.response?.status
    if (status === 404) { _off = true; return { outcome: 'off' } }
    if (status) return { outcome: 'full', error: e.response.data?.error || null }
    return { outcome: 'error' }
  }
}

export const trialService = {
  // Single flight: the guard can run twice before the first mint answers.
  ensureGhost () {
    if (realToken()) return Promise.resolve({ outcome: 'real' })
    if (ghostToken()) return Promise.resolve({ outcome: 'minted' })
    if (!_minting) _minting = mint().finally(() => { _minting = null })
    return _minting
  },

  // Is the stored ghost token still accepted? Asked only after a 401, to tell
  // an ended ghost from a route that answers 401 to every ghost (the event
  // stream does). Bare axios again: this must not re-enter the interceptor.
  async ghostAlive () {
    const token = localStorage.getItem(GHOST_TOKEN_KEY)
    if (!token) return false
    try {
      const { data } = await axios.get(`${api.defaults.baseURL}/identity/verify`, {
        headers: { Authorization: `Bearer ${token}` }, timeout: 10000
      })
      return !!data?.success
    } catch (e) {
      // Only a 401 says the ghost ended. A network failure says nothing.
      return e?.response?.status !== 401
    }
  },

  // The curated feed, STICKY BY ECHO: the server keeps nothing per visitor.
  // The first answer names the template it drew (`template.address`); it is
  // stored with the ghost and sent back as `?template=` on every later call,
  // so the feed's pages, the side viewer's opening post and a reload all
  // read one template. Two callers can ask before the first answer lands
  // (the stream and the side viewer mount together): the second waits for
  // the first draw instead of drawing its own.
  async getFeed (params = {}) {
    let kept = localStorage.getItem(GHOST_TEMPLATE_KEY)
    if (!kept && _firstDraw) {
      await _firstDraw.catch(() => {})
      kept = localStorage.getItem(GHOST_TEMPLATE_KEY)
    }
    const call = api.get('/trial/feed', { params: kept ? { ...params, template: kept } : params })
      .then(({ data }) => {
        if (data?.template?.address) localStorage.setItem(GHOST_TEMPLATE_KEY, data.template.address)
        return data
      })
    if (!kept) _firstDraw = call
    return call
  },

  // Every counter with its limit (thread T5). Not drawn yet.
  async getBudget () {
    const { data } = await api.get('/trial/budget')
    return data
  },

  // ── A ghost's question to Talavero (thread T18). 202 { ask: { id,
  // status: 'asked' }, seat: 'asked' | 'away', poll }. Then the row is read
  // every few seconds until it is `answered` (spec, say), `sung` (say is the
  // verse) or `failed`. The lens then runs as `GET /feed?ask=<id>`.
  async askLens (prompt) {
    const { data } = await api.post('/trial/lens', { prompt })
    return data
  },
  async getLensAsk (id) {
    const { data } = await api.get(`/trial/lens/${id}`)
    return data
  },

  // ── The Garage's review of ghost-made content (thread T11). ONE seat: a
  // Garage ADMIN switched into the Garage's own entity (403 / 40348 else).
  async review (params = {}) {
    const { data } = await api.get('/trial/review', { params })
    return data
  },
  async publish (ref) {
    const { data } = await api.post('/trial/publish', { ref })
    return data
  },
  async unpublish (ref) {
    const { data } = await api.post('/trial/unpublish', { ref })
    return data
  },

  // ── GOOGLE FOR A GUEST (thread T12). A ghost links Google and is kept:
  // a copy of its tree goes to its own Drive, and Google sign-in brings it
  // back from any browser. → { google: { configured, linked, login, email,
  // state, last_sync_at, sync, mode, can_link }, limits: { storage }, grants }
  async googleStatus () {
    const { data } = await api.get('/trial/google')
    return data
  },
  // { url }: Google's consent page for this ghost. The dance ends on
  // /#/feed?gticket=… (or ?google_error=…), which MainLayout reads.
  async googleStart () {
    const { data } = await api.get('/trial/google/start')
    return data
  },
  async googleRedeem (ticket) {
    const { data } = await api.post('/trial/google/redeem', { ticket })
    return data
  },
  async googleUnlink () {
    const { data } = await api.delete('/trial/google')
    return data
  },
  async googleSync () {
    const { data } = await api.post('/trial/google/sync')
    return data
  },

  clearGhost
}
