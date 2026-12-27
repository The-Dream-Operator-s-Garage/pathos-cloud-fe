// ── THE OBSERVABILITY CLIENT (2026-12-27, docs/plans/free-trial.md thread
// T7; contract docs/concepts/observability.md) ──────────────────────────────
// One small buffer for the whole page. It sends the closed vocabulary of
// `POST /api/obs/batch` and nothing else:
//
//   visit  once per browser session, with the feed template drawn
//   beat   every 30 s while the tab is visible: CUMULATIVE visible ms
//   click  one delegated listener: the nearest `data-obs` id, the element
//          address when the target sits in a card, mini or chip, and the
//          viewport cell on a 24 × 14 grid
//   view   a feed card (`feed.card`) or the side viewer's card (`side.card`)
//          that was at least half visible for one second, sent when it
//          leaves or the tab is hidden, with the time it stayed
//   wall   never from here: the server records its own 507
//   door   a trial step (`door.mint`, `door.first-post`, `door.package`, …)
//
// WHAT IS NEVER READ: typed text, key presses, the URL, the pointer's
// position finer than the grid cell, any text of the page.
//
// WHO IS RECORDED: a ghost. An invited session stays quiet: asking the API
// "do you record me?" is a 404 in the console while the trial is off, so the
// question is put only in a browser that has seen the trial on
// (`pathos_trial_seen`, written at a ghost's first batch) or where
// `localStorage.pathos_obs = 'on'` says so. The API's `recorded: false,
// reason: "audience"` then silences the session.

import api from 'src/services/api'
import { sessionToken, isGhostSession, GHOST_TEMPLATE_KEY } from 'src/utils/session'

export const GRID_COLS = 24
export const GRID_ROWS = 14
const FLUSH_MS = 20000
const BEAT_MS = 30000
const VIEW_AFTER_MS = 1000
const MAX_EVENTS = 50 // the door's ceiling per call
const MAX_BYTES = 7000 // under the door's 8 KB, with room for the envelope
const MAX_BUFFER = 400 // a tab left open offline does not grow without end

const VISIT_KEY = 'pathos_obs_visit'
const VISITED_KEY = 'pathos_obs_visited' // this session's `visit` was queued
const QUIET_KEY = 'pathos_obs_quiet' // the API said it does not record this session
export const TRIAL_SEEN_KEY = 'pathos_trial_seen'
const FORCE_KEY = 'pathos_obs'

const COMPONENT = /^[a-z0-9]+(?:[.-][a-z0-9]+)*$/
const ADDRESS = /^[a-z][a-z_]{0,15}\/[A-Za-z0-9_-]{1,64}$/
// The feed's own rows: a post square, or the X-Card of any other element.
const VIEW_SELECTOR = 'article.post-square[data-element], .feed-stream__element [data-element]'

const ss = {
  get (k) { try { return sessionStorage.getItem(k) } catch (_) { return null } },
  set (k, v) { try { sessionStorage.setItem(k, v) } catch (_) { /* refused */ } }
}
const ls = {
  get (k) { try { return localStorage.getItem(k) } catch (_) { return null } },
  set (k, v) { try { localStorage.setItem(k, v) } catch (_) { /* refused */ } }
}

// ── pure helpers (exported for the witness) ─────────────────────────────────

// The viewport cell of a point: `row × 24 + column`, 0 to 335.
export function cellOf (x, y, w = window.innerWidth, h = window.innerHeight) {
  if (!(w > 0) || !(h > 0)) return null
  const col = Math.min(GRID_COLS - 1, Math.max(0, Math.floor((x / w) * GRID_COLS)))
  const row = Math.min(GRID_ROWS - 1, Math.max(0, Math.floor((y / h) * GRID_ROWS)))
  return row * GRID_COLS + col
}

// A route the family writes on its doors (`/posts/<hash>`) → an address.
function addressOfRoute (route) {
  const s = String(route || '').replace(/^#?\//, '').split('?')[0]
  return ADDRESS.test(s) ? s : null
}

// The element a DOM node sits in: a card (`data-element`), else the nearest
// chip or mini door (`data-nav-focus`), else a feed post (`data-post`).
export function addressOf (el) {
  if (!el?.closest) return null
  const card = el.closest('[data-element]')
  const door = el.closest('[data-nav-focus]')
  // The nearer of the two wins: a chip inside a card is the chip's element.
  if (door && (!card || card.contains(door))) {
    const a = addressOfRoute(door.getAttribute('data-nav-focus'))
    if (a) return a
  }
  if (card) {
    const a = String(card.getAttribute('data-element') || '')
    if (ADDRESS.test(a)) return a
  }
  const post = el.closest('[data-post]')
  const id = post?.getAttribute('data-post')
  return id && /^\d+$/.test(id) ? `posts/${id}` : null
}

export function componentOf (el) {
  const id = el?.closest?.('[data-obs]')?.getAttribute('data-obs')
  return id && id.length <= 64 && COMPONENT.test(id) ? id : null
}

function newVisitId () {
  const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  const bytes = new Uint8Array(22)
  crypto.getRandomValues(bytes)
  let out = ''
  for (const b of bytes) out += abc[b % abc.length]
  return out
}

// ── state ───────────────────────────────────────────────────────────────────
const state = {
  installed: false,
  queue: [],
  visibleMs: 0, // visible time before the current visible stretch
  shownAt: 0, // when the current visible stretch began (0 while hidden)
  timers: [],
  sending: false,
  views: new Map(), // element → { address, timer, since, pos }
  io: null,
  mo: null
}

function visitId () {
  let v = ss.get(VISIT_KEY)
  if (!v) { v = newVisitId(); ss.set(VISIT_KEY, v) }
  return v
}

// Should this session speak at all, right now? Read per event: a ghost that
// signs in becomes an invited session without a reload of this module.
function speaking () {
  if (!sessionToken()) return false
  if (isGhostSession()) return true
  if (ss.get(QUIET_KEY) === '1') return false
  return ls.get(FORCE_KEY) === 'on' || ls.get(TRIAL_SEEN_KEY) === '1'
}

function visibleTotal () {
  return Math.round(state.visibleMs + (state.shownAt ? performance.now() - state.shownAt : 0))
}

function push (event) {
  if (!speaking()) return
  if (state.queue.length >= MAX_BUFFER) state.queue.shift()
  state.queue.push(event)
}

// ── the envelope ────────────────────────────────────────────────────────────
function template () {
  const t = ls.get(GHOST_TEMPLATE_KEY)
  return t && ADDRESS.test(t) ? t : undefined
}

// Take as many queued events as fit one call (50 events, about 7 KB).
function take () {
  const events = []
  let bytes = 0
  while (state.queue.length && events.length < MAX_EVENTS) {
    const size = JSON.stringify(state.queue[0]).length + 1
    if (events.length && bytes + size > MAX_BYTES) break
    bytes += size
    events.push(state.queue.shift())
  }
  return events
}

async function flush () {
  if (state.sending || !speaking()) return
  // The session's first call carries its `visit`: while a ghost's visit is
  // still waiting for the template to be drawn, nothing is sent ahead of it.
  visit()
  if (isGhostSession() && ss.get(VISITED_KEY) !== '1') return
  if (!state.queue.length) return
  state.sending = true
  const events = take()
  try {
    const { data } = await api.post('/obs/batch', { visit: visitId(), template: template(), events },
      { headers: { 'X-Obs-Visit': visitId() } })
    if (isGhostSession()) ls.set(TRIAL_SEEN_KEY, '1')
    if (data?.recorded === false && data.reason === 'audience') {
      ss.set(QUIET_KEY, '1')
      state.queue.length = 0
    }
  } catch (e) {
    const status = e?.response?.status
    // 404: no trial on this API. 401 / 403: this credential may not speak.
    // Either way the session goes quiet; a network failure keeps the events.
    if (status === 404 || status === 401 || status === 403) {
      ss.set(QUIET_KEY, '1')
      state.queue.length = 0
    } else if (!status || status === 429 || status >= 500) {
      state.queue.unshift(...events)
      if (state.queue.length > MAX_BUFFER) state.queue.length = MAX_BUFFER
    } // 400 / 413: this batch was malformed; drop it, keep going
  } finally {
    state.sending = false
  }
}

// The closing page's last word. `sendBeacon` cannot set a header, so the
// credential rides inside the JSON (never in the URL) as text/plain.
function flushBeacon () {
  if (!speaking()) return
  closeViews()
  beat()
  if (!state.queue.length || !navigator.sendBeacon) return
  const token = sessionToken()
  while (state.queue.length) {
    const events = take()
    const body = JSON.stringify({ visit: visitId(), template: template(), token, events })
    if (!navigator.sendBeacon(`${api.defaults.baseURL}/obs/batch`, body)) break
  }
}

// ── the events ──────────────────────────────────────────────────────────────
function beat () {
  const value = visibleTotal()
  if (value > 0) push({ type: 'beat', value })
}

let _visitTries = 0
function visit () {
  if (ss.get(VISITED_KEY) === '1' || !speaking()) return
  // A ghost's visit names the template it drew; give the feed a few tries
  // (about 10 s) to draw one before sending the visit without it.
  if (isGhostSession() && !template() && _visitTries++ < 4) return
  ss.set(VISITED_KEY, '1')
  // First in line: whatever was buffered before it (the mint's door) follows.
  state.queue.unshift({
    type: 'visit',
    meta: {
      w: window.innerWidth,
      h: window.innerHeight,
      touch: (navigator.maxTouchPoints || 0) > 0
    }
  })
}

function onClick (e) {
  if (!speaking() || !e.isTrusted) return
  const component = componentOf(e.target)
  if (!component) return
  const event = { type: 'click', component }
  const target = addressOf(e.target)
  if (target) {
    event.target = target
    event.meta = { kind: target.split('/')[0] }
  }
  const cell = cellOf(e.clientX, e.clientY)
  if (cell != null) event.cell = cell
  push(event)
}

function onVisibility () {
  if (document.visibilityState === 'visible') {
    if (!state.shownAt) state.shownAt = performance.now()
  } else if (state.shownAt) {
    state.visibleMs += performance.now() - state.shownAt
    state.shownAt = 0
    closeViews()
    beat()
    flush()
  }
}

// ── feed card views ─────────────────────────────────────────────────────────
function closeView (el) {
  const v = state.views.get(el)
  if (!v) return
  clearTimeout(v.timer)
  if (v.since) {
    const event = { type: 'view', target: v.address, component: v.component, value: Math.round(performance.now() - v.since) }
    event.meta = { kind: v.address.split('/')[0] }
    if (v.pos != null) event.meta.pos = v.pos
    push(event)
  }
  state.views.delete(el)
}

function closeViews () {
  for (const el of [...state.views.keys()]) closeView(el)
}

function onIntersect (entries) {
  for (const entry of entries) {
    const el = entry.target
    const half = entry.isIntersecting && entry.intersectionRatio >= 0.5
    // A card taller than twice the viewport can never be half visible: for
    // it, filling half the VIEWPORT counts.
    const fills = entry.isIntersecting && entry.rootBounds &&
      entry.intersectionRect.height >= entry.rootBounds.height * 0.5
    if (half || fills) {
      if (state.views.has(el)) continue
      const address = addressOf(el)
      if (!address) continue
      // The side viewer draws its element with the feed's own card: that
      // is an OPENED element, told apart from a row of the feed.
      const side = !!el.closest('.side-viewer')
      const v = { address, since: 0, timer: 0, pos: side ? null : positionOf(el), component: side ? 'side.card' : 'feed.card' }
      v.timer = setTimeout(() => { v.since = performance.now() - VIEW_AFTER_MS }, VIEW_AFTER_MS)
      state.views.set(el, v)
    } else {
      closeView(el)
    }
  }
}

// The card's place among the cards mounted with it (the windowed feed keeps
// at most four blocks, so this is a place on screen, not in the whole feed).
function positionOf (el) {
  const all = document.querySelectorAll(VIEW_SELECTOR)
  for (let i = 0; i < all.length && i < 10000; i++) if (all[i] === el) return i
  return null
}

let _scan = 0
function scan () {
  cancelAnimationFrame(_scan)
  _scan = requestAnimationFrame(() => {
    if (!state.io) return
    const seen = new Set(document.querySelectorAll(VIEW_SELECTOR))
    for (const el of seen) if (!el.__obsWatched) { el.__obsWatched = true; state.io.observe(el) }
    for (const el of [...state.views.keys()]) if (!el.isConnected) closeView(el)
  })
}

// ── the public face ─────────────────────────────────────────────────────────
export const obs = {
  // A trial step: `mint`, `first-post`, `google`, `invite`, `package`.
  door (name) {
    const component = `door.${name}`
    if (COMPONENT.test(component)) push({ type: 'door', component })
  },
  flush,
  visitId,
  // For the witness: what waits in the buffer.
  pending: () => state.queue.slice(),
  // …and which feed rows are being watched as in view right now.
  watching: () => [...state.views.values()].map((v) => ({ address: v.address, counted: v.since > 0 })),
  visibleMs: visibleTotal
}

export function installObsClient () {
  if (state.installed || typeof window === 'undefined') return
  state.installed = true
  state.shownAt = document.visibilityState === 'visible' ? performance.now() : 0

  // CAPTURE phase: chips and minis stop their own clicks from bubbling.
  document.addEventListener('click', onClick, { capture: true, passive: true })
  document.addEventListener('visibilitychange', onVisibility)
  window.addEventListener('pagehide', flushBeacon)

  if ('IntersectionObserver' in window) {
    // Twenty steps, not two: a card taller than the viewport never reaches
    // half of itself, and the observer only speaks when a threshold is
    // crossed. The steps keep it speaking while such a card scrolls by.
    state.io = new IntersectionObserver(onIntersect, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) })
    state.mo = new MutationObserver(scan)
    state.mo.observe(document.body, { childList: true, subtree: true })
    scan()
  }

  state.timers.push(setInterval(() => { visit(); flush() }, FLUSH_MS))
  state.timers.push(setInterval(() => { if (state.shownAt) beat() }, BEAT_MS))
  // The session's credential is settled by the router guard, after boot.
  for (const ms of [2500, 5000, 7500, 10000]) setTimeout(() => { visit(); flush() }, ms)

  if (process.env.DEV || ls.get(FORCE_KEY) === 'debug') window.__pathosObs = obs
}
