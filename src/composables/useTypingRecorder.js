// The typing recorder (docs/concepts/typing.md § 9).
//
// ONE engine for the page, installed once by boot/typing.js: a capture-phase
// listener set on the document (beforeinput · input · focusout) and one on
// the window (pagehide). No listener per field, no request per keystroke.
// It reads a field's TEXT before and after each input, turns the difference
// into one splice (utils/typingDiff.js), collects splices into blocks, and
// posts each block when it closes (§ 9.5). A block that cannot be sent waits
// in IndexedDB (utils/typingQueue.js, § 9.6).
//
// What a save path uses is `useTypingRecorder()`, at the bottom: streamOf ·
// seal · flush · retire · drop (the five calls of § 9.3) plus setEditing,
// forget, adopt, typingOf / saveFields and registerTypingAdapter.
//
// Nothing is recorded unless `store.recording` is true: the build flag on,
// the acting entity known, its first-run notice answered, its switch on.

import { shallowRef, watch } from 'vue'
import { useTypingStore, setTypingStoreHooks, TYPING_FLAG } from 'src/stores/typing'
import { causeOf, diffSplice, splitSplice, applySplice } from 'src/utils/typingDiff'
import {
  exclusionOf, isPasswordInput, fieldNameOf, surfaceOf, editingAttrOf,
  validNodeRef, routeSegment, STREAM_ID, ENTITY_REF
} from 'src/utils/typingFields'
import {
  sha256hex, newStreamId, blockBody, dispositionOf, queueOrder, headerMaxBytes, eventBytes,
  MAX_EVENTS, MAX_FILE_BYTES, MAX_DT, MAX_SEQ, FOOTER_MAX_BYTES, KEEPALIVE_MAX_BYTES, utf8Length
} from 'src/utils/typingBlock'
import { typingQueue } from 'src/utils/typingQueue'
import { sessionToken } from 'src/utils/session'

const API_URL = process.env.API_URL || 'http://localhost:3000/api'
const SEND_GAP_MS = 500 // no faster than two blocks per second (§ 9.6)
const SEAL_WAIT_MS = 3000
const STREAM_ROW_DAYS = 30
const PURGE_MARK = 'pathos_typing_purge'
const CHANNEL = 'pathos-typing' // the tabs of one browser, about the switch
const SYNC_GAP_MS = 15000

// ── the last event (the header's typing chip; plan § 4.2) ──────────────
// What the recorder has just recorded, for the one surface that shows it
// live: `{ n, kind, char, composed, at }`, replaced by every splice `emit`
// takes and by nothing else. It is fed from the recorder's own event stream,
// so what the recorder never records never reaches it. It carries ONE
// character at most (a single typed or composed character); a paste, a drop,
// a deletion, a longer composition and a change made by the page are a
// `kind` with no text. Nothing reads it back into a block.
//   kind: 'char' | 'delete' | 'paste' | 'drop' | 'compose' | 'program'
export const typingPulse = shallowRef(null)
let pulseN = 0
const graphemes = (s) => {
  try {
    if (typeof Intl !== 'undefined' && Intl.Segmenter) return [...new Intl.Segmenter().segment(s)].map((g) => g.segment)
  } catch (_) { /* fall through */ }
  return Array.from(s)
}
const pulse = (cause, part) => {
  let kind = 'program'
  let char = null
  if (cause === 'p') kind = 'paste'
  else if (cause === 'd') kind = 'drop'
  else if (cause === 't' || cause === 'c') {
    if (!part.ins) kind = 'delete'
    else {
      const g = graphemes(part.ins)
      if (cause === 'c' && g.length !== 1) kind = 'compose'
      else { kind = 'char'; char = g[g.length - 1] }
    }
  }
  typingPulse.value = { n: ++pulseN, kind, char, composed: cause === 'c', at: Date.now() }
}

// ── state ─────────────────────────────────────────────────────────────
let installed = false
let store = null
let router = null

// el → field. A field is the element whose text is one stream: an input, a
// textarea, a contenteditable host, or the host a custom editor registered
// an adapter on.
const fields = new WeakMap()
const adapters = new WeakMap()
let adapterCount = 0
// inputs seen as type=password once are never recorded, whatever their type
// reads later (a "show password" toggle turns them into text inputs)
const everPassword = new WeakSet()
// A text input the page masks with CSS (`-webkit-text-security`) is a
// password field by another road. Looked at once per focus, and only while
// recording.
const maskJudged = new WeakSet()
const masked = (el) => {
  try {
    const v = getComputedStyle(el).webkitTextSecurity
    return !!v && v !== 'none'
  } catch (_) {
    return false
  }
}
// stream id → stream, while the stream is live (strong: a save names it)
const streams = new Map()
// stream id → { id, entity, seq, order, at, attach? }: the IndexedDB rows
const streamRows = new Map()
let rowsLoaded = null
// The run of unbroken recording. It moves when the recorder comes back on
// and when the acting entity changes; a field whose own number is behind it
// was not watched for a while, so its next block starts from the text it
// then holds, with no catch-up splice (§ 9.7).
let epoch = 1

let queue = [] // every entry on this device, all entities
const inFlight = new Set()
const foreign = new Set() // keys the door called another entity's (40341)
const streamHold = new Map() // stream id → not before (ms): an earlier seq is still on its way
const waiters = new Map() // stream id → [resolve]
let sending = false
let pauseUntil = 0
let lastSendAt = 0
let backoff = 0
let pumpTimer = null
let idleTimer = null
let pendingTimer = null
let hiding = false // between pagehide and a pageshow: only keepalive posts leave
let identityGen = 0
let retryTimer = null
let retryMs = 5000
let channel = null
let lastSyncAt = 0
const pendingFields = new Set()

const now = () => performance.now()
// The session's credential: a real login, else the free trial's ghost token
// (utils/session.js). A ghost's recorder keeps its blocks on the device
// (§ 17.3); it still needs the credential to read its state and ask a report.
const token = () => sessionToken()
const routePath = () => router?.currentRoute?.value?.path || ''

// ── fields ────────────────────────────────────────────────────────────
// The element the recorder treats as the field for an event target.
const hostOf = (target) => {
  let el = target
  if (el && el.nodeType === 3) el = el.parentElement
  if (!el || el.nodeType !== 1) return null
  if (adapterCount) {
    for (let n = el; n; n = n.parentElement) if (adapters.has(n)) return n
  }
  const tag = el.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA') return el
  if (el.isContentEditable) {
    while (el.parentElement && el.parentElement.isContentEditable) el = el.parentElement
    return el
  }
  return null
}

const fieldOf = (host) => {
  let f = fields.get(host)
  if (!f) {
    f = { el: host, text: null, epoch: 0, stream: null, pending: null, deferred: null, editing: null }
    fields.set(host, f)
  }
  return f
}

// The field's text: the adapter's exact save string, else `value`, else
// `textContent` (§ 9.4). null when it cannot be read.
const readField = (f) => {
  try {
    const a = adapters.get(f.el)
    if (a) {
      const v = a.read()
      return typeof v === 'string' ? v : null
    }
    const tag = f.el.tagName
    if (tag === 'INPUT' || tag === 'TEXTAREA') return String(f.el.value ?? '')
    return String(f.el.textContent ?? '')
  } catch (_) {
    return null
  }
}

// The field an event may be recorded on, or null (§ 7).
const recordable = (target) => {
  if (!store.recording) return null
  let el = target
  if (el && el.nodeType === 3) el = el.parentElement
  if (!el || el.nodeType !== 1) return null
  if (isPasswordInput(el)) { everPassword.add(el); return null }
  if (!maskJudged.has(el)) {
    maskJudged.add(el)
    if (masked(el)) everPassword.add(el)
  }
  if (everPassword.has(el)) return null
  const host = hostOf(el)
  if (!host) return null
  if (exclusionOf(el, host, routePath(), adapters.has(host))) return null
  return fieldOf(host)
}

const liveStream = (f) => (f.stream && streams.get(f.stream.id) === f.stream ? f.stream : null)

// The `editing` ref of a field: what a save path set with setEditing /
// retire, for as long as the field's `data-typing-editing` has not changed
// since; else the attribute (§ 9.1).
const editingOf = (f) => {
  const attr = editingAttrOf(f.el)
  if (f.editing) {
    if (f.editing.attr === attr) return f.editing.ref
    f.editing = null
  }
  return validNodeRef(attr)
}

// ── blocks ────────────────────────────────────────────────────────────
const openBlock = (s, f, t) => {
  const head = {
    entity: store.entity,
    state: store.stateRef,
    stream: s.id,
    seq: s.seq,
    surface: surfaceOf(f.el),
    field: fieldNameOf(f.el),
    route: routeSegment(routePath()),
    editing: s.editing,
    started: new Date().toISOString(),
    base_sha256: sha256hex(f.text)
  }
  s.open = { head, events: [], startT: t, lastT: t, sumDt: 0, bytes: headerMaxBytes(head) + FOOTER_MAX_BYTES }
  armIdle()
  return s.open
}

const closeBlock = (s) => {
  const b = s && s.open
  if (!b) return null
  s.open = null
  if (!b.events.length) return null // a block with no events is never posted
  const body = blockBody({ ...b.head, result_sha256: sha256hex(s.field.text), events: b.events })
  s.seq++
  return enqueue(s, body)
}

const streamFor = (f) => {
  let s = liveStream(f)
  if (s && s.seq > MAX_SEQ) { forgetStream(s); s = null }
  if (!s) {
    s = { id: newStreamId(), seq: 0, field: f, open: null, entity: store.entity, editing: editingOf(f), order: Date.now() }
    streams.set(s.id, s)
    f.stream = s
  }
  return s
}

const forgetStream = (s) => {
  closeBlock(s)
  streams.delete(s.id)
  if (s.field.stream === s) s.field.stream = null
}

// One splice of the field's text, with its cause. `f.text` is the text
// before it; it is the text after it when this returns.
const emit = (f, cause, splice, t = now()) => {
  if (!splice) return
  const s = streamFor(f)
  for (const part of splitSplice(splice)) {
    let b = s.open
    // § 9.5.3 — an event 30 s or more after the last one closes the block
    if (b && t - b.lastT >= MAX_DT) { closeBlock(s); b = null }
    if (!b) b = openBlock(s, f, t)
    let dt = b.events.length ? Math.max(0, Math.round(t - b.startT) - b.sumDt) : 0
    let event = [dt, cause, part.pos, part.del, part.ins]
    let bytes = eventBytes(event)
    // § 9.5.4 — the next event would take the file past the limit
    if (b.events.length && b.bytes + bytes > MAX_FILE_BYTES) {
      closeBlock(s)
      b = openBlock(s, f, t)
      dt = 0
      event = [0, cause, part.pos, part.del, part.ins]
      bytes = eventBytes(event)
    }
    b.events.push(event)
    pulse(cause, part)
    b.bytes += bytes
    b.sumDt += dt
    b.lastT = t
    f.text = applySplice(f.text, part.pos, part.del, part.ins)
    if (b.events.length >= MAX_EVENTS) closeBlock(s)
  }
}

// Before a field's text is compared with anything: is this still the edit
// its stream was opened for, and has the recorder watched it without a
// break? `text` is what the field holds now.
const settle = (f, text) => {
  const s = liveStream(f)
  if (s && s.entity !== store.entity) { forgetStream(s); f.text = null }
  const live = liveStream(f)
  if (live && live.editing !== editingOf(f)) {
    // the field was handed another version to edit: not the same stream
    forgetStream(live)
    f.text = null
  }
  if (f.text == null || f.epoch !== epoch) {
    // new to the recorder, or unwatched for a while (§ 9.7): the next block
    // starts from what the field holds, and nothing explains the difference
    const open = liveStream(f)
    if (open) closeBlock(open)
    f.text = text
    f.epoch = epoch
    return false
  }
  return true
}

// ── the three listeners ───────────────────────────────────────────────
const clearPendings = () => {
  pendingTimer = null
  for (const f of pendingFields) f.pending = null
  pendingFields.clear()
}

const onBeforeInput = (e) => {
  const f = recordable(e.target)
  if (!f) return
  if (f.deferred) commitDeferred(f)
  const text = readField(f)
  if (text == null) return
  // the catch-up splice (§ 9.4): the text is not what the recorder last saw
  if (settle(f, text) && text !== f.text) emit(f, 'x', diffSplice(f.text, text))
  f.pending = { cause: causeOf(e.inputType, e.isTrusted), t: now() }
  // an `input` follows in this same task or not at all (a cancelled
  // beforeinput): the note must not outlive the task
  pendingFields.add(f)
  if (!pendingTimer) pendingTimer = setTimeout(clearPendings, 0)
}

const commit = (f, cause, t) => {
  const text = readField(f)
  if (text == null) return
  if (!settle(f, text)) return // first sight of this field: nothing to compare with
  emit(f, cause, diffSplice(f.text, text), t)
}

const commitDeferred = (f) => {
  const d = f.deferred
  if (!d) return
  f.deferred = null
  clearTimeout(d.timer)
  if (store.recording) commit(f, d.cause, d.t)
}

const onInput = (e) => {
  const f = recordable(e.target)
  if (!f) return
  const p = f.pending
  f.pending = null
  // no `beforeinput` announced it (or the event is a script's): programmatic
  const cause = p && e.isTrusted ? p.cause : 'x'
  const t = now()
  if (adapters.has(f.el)) {
    // The editor's own handler runs after this capture listener, so its
    // model still holds the old text. The read waits for the adapter's
    // `changed()` call, or for the end of this task.
    if (f.deferred) commitDeferred(f)
    f.deferred = { cause, t, timer: setTimeout(() => commitDeferred(f), 0) }
    return
  }
  commit(f, cause, t)
}

// A password input is remembered from the moment it is focused, so that a
// "show password" toggle (which turns it into a text input) changes nothing.
const onFocusIn = (e) => {
  if (isPasswordInput(e.target)) everPassword.add(e.target)
  else if (e.target && e.target.nodeType === 1) maskJudged.delete(e.target) // its masking is looked at again
}

// The same toggle pressed BEFORE the input was ever focused: the input is
// already a text input at its first event. An observer on `type` alone
// remembers every input that stops being a password input, focused or not.
// It runs for a `type` attribute change and nothing else.
let typeWatch = null
const watchPasswordTypes = () => {
  if (typeWatch || typeof MutationObserver === 'undefined') return
  typeWatch = new MutationObserver((list) => {
    for (const m of list) {
      const el = m.target
      if (el && el.tagName === 'INPUT' && String(m.oldValue || '').trim().toLowerCase() === 'password') everPassword.add(el)
    }
  })
  typeWatch.observe(document, { subtree: true, attributes: true, attributeFilter: ['type'], attributeOldValue: true })
}

const onFocusOut = (e) => {
  if (isPasswordInput(e.target)) everPassword.add(e.target)
  if (!installed || !streams.size) return
  const host = hostOf(e.target)
  const f = host && fields.get(host)
  const s = f && liveStream(f)
  if (!s || !s.open) return
  // § 9.5.2 — blur of the field. A custom editor moves focus between its
  // own elements; that is not leaving the field.
  setTimeout(() => {
    const active = document.activeElement
    if (active && f.el.isConnected && (active === f.el || f.el.contains(active))) return
    if (f.deferred) commitDeferred(f)
    closeBlock(s)
  }, 0)
}

const closeAll = () => {
  for (const s of streams.values()) {
    if (s.field.deferred) commitDeferred(s.field)
    closeBlock(s)
  }
}

// § 9.5.5 — the open blocks are posted with a keepalive fetch; a body over
// 64 KiB cannot go that way and waits in the queue.
const onPageHide = () => {
  if (!installed) return
  hiding = true
  closeAll()
  if (!store.entity || !token()) return
  let budget = KEEPALIVE_MAX_BYTES
  const seen = new Set()
  for (const e of sendable()) {
    if (seen.has(e.stream)) continue // one per stream: a later seq must not overtake it
    seen.add(e.stream)
    const size = utf8Length(JSON.stringify(e.body))
    if (size > budget) continue
    budget -= size
    send(e)
  }
}

const armIdle = () => {
  if (idleTimer) return
  idleTimer = setInterval(() => {
    const t = now()
    let open = 0
    for (const s of streams.values()) {
      if (!s.open) continue
      if (t - s.open.lastT >= MAX_DT) closeBlock(s) // § 9.5.3
      else open++
    }
    pruneStreams()
    if (!open) { clearInterval(idleTimer); idleTimer = null }
  }, 1000)
}

// A live stream holds its element. One whose element left the page and has
// had nothing to send for ten minutes will not be named by a save any more.
const pruneStreams = () => {
  const t = Date.now()
  for (const s of streams.values()) {
    if (s.open || s.field.el.isConnected) { s.seenAt = t; continue }
    if (t - (s.seenAt || s.order) > 600000) forgetStream(s)
  }
}

// ── the queue ─────────────────────────────────────────────────────────
const countQueued = () => {
  store.queued = queue.reduce((n, e) => n + (e.entity === store.entity ? 1 : 0), 0)
}

const saveRow = (row) => {
  streamRows.set(row.id, row)
  typingQueue.putStream({ ...row })
}

const DEVICE_QUEUE_MAX = 300
const enqueue = (s, body) => {
  const entry = {
    key: typingQueue.blockKey(body.stream, body.seq),
    entity: body.entity,
    stream: body.stream,
    seq: body.seq,
    order: s.order,
    at: Date.now(),
    body
  }
  queue.push(entry)
  typingQueue.putBlock(entry)
  // A device-kept queue is never emptied by the door, so it is bounded: past
  // DEVICE_QUEUE_MAX the oldest blocks of the entity give way.
  if (store.device) {
    const mine = queue.filter((e) => e.entity === body.entity)
    if (mine.length > DEVICE_QUEUE_MAX) remove(mine.sort((a, b) => a.at - b.at).slice(0, mine.length - DEVICE_QUEUE_MAX).map((e) => e.key))
  }
  const row = streamRows.get(s.id)
  saveRow({ ...(row || {}), id: s.id, entity: body.entity, seq: s.seq, order: s.order, at: entry.at })
  countQueued()
  pump()
  return entry
}

const remove = (keys) => {
  if (!keys.length) return
  const gone = new Set(keys)
  queue = queue.filter((e) => !gone.has(e.key))
  typingQueue.deleteBlocks(keys)
  countQueued()
}

const pendingOf = (stream) => queue.some((e) => e.stream === stream)

const settleWaiters = (stream) => {
  if (pendingOf(stream)) return
  const list = waiters.get(stream)
  if (list) {
    waiters.delete(stream)
    for (const resolve of list) resolve()
  }
  attachLate(stream)
}

// § 9.3 — a save that did not wait for its blocks: once they have landed,
// the ones the save did not bind are attached by hand.
const attachLate = async (stream) => {
  const row = streamRows.get(stream)
  if (!row || !row.attach || row.attaching || row.entity !== store.entity || store.device) return
  row.attaching = true
  try {
    const list = await call('GET', `/typing/blocks?stream=${encodeURIComponent(stream)}&unbound=1&limit=100`)
    const refs = (list.data?.items || []).map((b) => b.ref).filter(Boolean).reverse() // oldest first
    if (list.status === 200 && refs.length) await call('POST', '/typing/attach', { ref: row.attach, blocks: refs })
    if (list.status === 200) {
      streamRows.delete(stream)
      typingQueue.deleteStreams([stream])
    }
  } finally {
    row.attaching = false
  }
}

// Entries this session may send: the acting entity's own, in order.
const sendable = () => {
  const t = Date.now()
  return queue
    .filter((e) => e.entity === store.entity && !inFlight.has(e.key) && !foreign.has(e.key) && !((streamHold.get(e.stream) || 0) > t))
    .sort(queueOrder)
    // inside a stream nothing overtakes a block that is still on its way
    .filter((e) => !queue.some((o) => o.stream === e.stream && o.seq < e.seq && inFlight.has(o.key)))
}

// A block is posted with `keepalive` whenever it fits (a beacon cannot carry
// the session header, § 9.5.5), so a post that is on its way when the page
// goes is not cut off. One block is in flight at a time, which keeps the
// browser's 64 KiB keepalive allowance for it.
const call = async (method, path, body, keepalive = false) => {
  const text = body ? JSON.stringify(body) : null
  const alive = keepalive && text != null && utf8Length(text) <= KEEPALIVE_MAX_BYTES
  const ctl = alive ? null : new AbortController()
  const timer = ctl ? setTimeout(() => ctl.abort(), 15000) : null
  try {
    const res = await fetch(API_URL + path, {
      method,
      headers: { Authorization: `Bearer ${token()}`, ...(text != null ? { 'Content-Type': 'application/json' } : {}) },
      ...(text != null ? { body: text } : {}),
      ...(alive ? { keepalive: true } : { signal: ctl.signal })
    })
    let data = null
    try { data = await res.json() } catch (_) { /* not the house envelope */ }
    return { status: res.status, data, retryAfter: Number(res.headers.get('Retry-After')) || 0 }
  } catch (_) {
    return { status: 0, data: null, retryAfter: 0 }
  } finally {
    if (timer) clearTimeout(timer)
  }
}

const schedule = (ms) => {
  if (pumpTimer) clearTimeout(pumpTimer)
  pumpTimer = setTimeout(() => { pumpTimer = null; pump() }, Math.max(0, ms))
}

const send = async (e) => {
  inFlight.add(e.key)
  const sentAs = store.entity
  const res = await call('POST', '/typing/blocks', e.body, true)
  inFlight.delete(e.key)
  const err = res.data?.error || {}
  let what = dispositionOf({ status: res.status, code: err.code ?? null, expectedSeq: err.expected_seq ?? null, seq: e.seq })
  // § 9.6 — "an earlier block of the stream is still waiting" only holds
  // while one is: in this queue or on its way. Otherwise the earlier block
  // was dropped and this one can never land.
  if (what === 'wait' && !queue.some((o) => o.stream === e.stream && o.seq < e.seq)) what = 'drop-stream'
  // A block dropped for good takes the rest of its stream with it: the door
  // answers every later `seq` 40940 from then on.
  if (what === 'drop') what = 'drop-stream'
  if (what === 'done') {
    backoff = 0
    remove([e.key])
  } else if (what === 'retry') {
    // network, 5xx, 429 (after Retry-After), 401: kept and tried again
    backoff = Math.min(backoff ? backoff * 2 : 2000, 60000)
    const wait = res.status === 429 ? Math.max(res.retryAfter * 1000, 1000) : res.status === 401 ? 30000 : backoff
    pauseUntil = Date.now() + wait
  } else if (what === 'wait') {
    streamHold.set(e.stream, Date.now() + 2000)
  } else if (what === 'notice') {
    // the door says the notice was never answered: ask it again and stop
    if (sentAs === store.entity) { pauseUntil = Date.now() + 30000; store.load() }
  } else if (what === 'foreign') {
    foreign.add(e.key)
  } else {
    // drop-stream. The open block goes too (closing it queues it, so it is
    // counted), and the field's next event opens a new stream.
    const s = streams.get(e.stream)
    if (s) forgetStream(s)
    const keys = queue.filter((o) => o.stream === e.stream && o.seq >= e.seq && !inFlight.has(o.key)).map((o) => o.key)
    if (!keys.includes(e.key)) keys.push(e.key)
    store.dropped += keys.length
    remove(keys)
    streamHold.delete(e.stream)
    // a save that is still owed an attach keeps its row: what did land is
    // attached by settleWaiters below, which then deletes the row
    if (!streamRows.get(e.stream)?.attach) {
      streamRows.delete(e.stream)
      typingQueue.deleteStreams([e.stream])
    }
  }
  settleWaiters(e.stream)
  return what
}

const pump = async () => {
  if (!installed || sending || hiding || !store.entity || !token()) return
  // § 17.3 — a device-kept recorder (a hosted ghost) never posts a block:
  // the door would answer 403 40342. The blocks wait in the queue for the
  // report (`typingDeviceBlocks`).
  if (store.device) return
  const t = Date.now()
  const wait = Math.max(pauseUntil - t, lastSendAt + SEND_GAP_MS - t)
  if (wait > 0) return schedule(wait)
  const next = sendable()[0]
  if (!next) {
    // something may be held behind an earlier seq: look again when it is due
    const held = [...streamHold.values()].filter((until) => until > t)
    if (held.length && queue.some((e) => e.entity === store.entity)) schedule(Math.min(...held) - t)
    return
  }
  sending = true
  lastSendAt = t
  try {
    await send(next)
  } finally {
    sending = false
    pump()
  }
}

// What is on the device when the page boots (§ 9.6): entries of an entity
// that is not one of the signed-in account's identities are deleted.
const loadQueue = async () => {
  const [blocks, rows] = await Promise.all([typingQueue.allBlocks(), typingQueue.allStreams()])
  const mine = new Set(store.identities)
  const strangers = blocks.filter((e) => !mine.has(e.entity)).map((e) => e.key)
  if (strangers.length) typingQueue.deleteBlocks(strangers)
  queue = queue.filter((e) => mine.has(e.entity))
  const known = new Set(queue.map((e) => e.key))
  for (const e of blocks) if (mine.has(e.entity) && !known.has(e.key)) queue.push(e)
  const old = Date.now() - STREAM_ROW_DAYS * 86400000
  const stale = []
  for (const r of rows) {
    if (!mine.has(r.entity) || (r.at < old && !blocks.some((e) => e.stream === r.id))) stale.push(r.id)
    else if (!streamRows.has(r.id)) streamRows.set(r.id, r)
  }
  if (stale.length) typingQueue.deleteStreams(stale)
  countQueued()
}

// ── identity ──────────────────────────────────────────────────────────
// § 9.5.7 / § 9.6 — the acting entity is about to change: the open blocks
// close under the entity that typed them, and the queue of the entity being
// left gets up to three seconds.
const drain = (ms) => new Promise((resolve) => {
  const entity = store.entity
  const started = Date.now()
  const look = () => {
    if (!queue.some((e) => e.entity === entity && !foreign.has(e.key)) || Date.now() - started >= ms) return resolve()
    setTimeout(look, 100)
  }
  pauseUntil = 0
  pump()
  look()
})

const beforeIdentityChange = async () => {
  if (!installed) return
  closeAll()
  await drain(SEAL_WAIT_MS)
}

const leaveIdentity = () => {
  identityGen++
  if (retryTimer) { clearTimeout(retryTimer); retryTimer = null }
  retryMs = 5000
  closeAll()
  for (const s of [...streams.values()]) forgetStream(s)
  // 40341 holds an entry back for this session's acting entity only: the
  // entity it belongs to may be the next one (§ 9.6)
  foreign.clear()
  streamHold.clear()
  epoch++
  store.forget()
}

// The acting entity is known (again): who it is, its switch, its queue.
const retryLater = (work) => {
  if (retryTimer) clearTimeout(retryTimer)
  retryTimer = setTimeout(() => { retryTimer = null; work() }, retryMs)
  retryMs = Math.min(retryMs * 2, 60000)
}

// The switch could not be read (offline, or an API without the typing
// routes): nothing is recorded until it can, and it is asked again.
const loadState = async () => {
  const gen = identityGen
  const ok = await store.load()
  if (gen !== identityGen) return
  if (!ok) return retryLater(loadState)
  retryMs = 5000
  countQueued()
  pump()
  for (const row of [...streamRows.values()]) if (row.attach) settleWaiters(row.id)
}

// The switch may have moved elsewhere: read it again. If it cannot be read,
// nothing is recorded until it can, and it is asked again.
const resync = async (on) => {
  const gen = identityGen
  const ok = await store.sync(on)
  if (!ok && gen === identityGen && store.entity && !store.loaded && !store.busy) retryLater(loadState)
}

// The acting entity's hash as the stored user object carries it. Every
// login and switch writes that object beside the token; a token put there
// by other means (the dev driver) has none, and the server is asked.
const hintedEntity = () => {
  try {
    const path = JSON.parse(localStorage.getItem('pathos_user') || localStorage.getItem('pathos_ghost_user') || 'null')?.path
    return typeof path === 'string' && ENTITY_REF.test(path) ? path : null
  } catch (_) {
    return null
  }
}

const enterIdentity = async () => {
  if (!installed || !token()) return
  const gen = ++identityGen
  const hint = hintedEntity()
  if (hint) {
    store.adoptEntity(hint)
    loadState() // the switch is read without waiting for the identity list
  }
  try {
    await store.identify()
  } catch (_) {
    if (gen === identityGen) retryLater(enterIdentity)
    return
  }
  if (gen !== identityGen || !store.entity) return
  await loadQueue()
  if (gen !== identityGen) return
  if (store.loaded) { countQueued(); pump() } else if (store.entity !== hint) await loadState()
}

// § 9.6 — a logout: the same wait, then the whole queue goes, every
// entity's entries. The mark makes the next boot finish the job when the
// page was reloaded before the deletion ran.
// It is called once, by the auth store's `logout` (stores/auth.js), which
// waits for it before the token goes. From the end of the wait the recorder
// records nothing: what is typed while the session is being revoked would
// otherwise be queued on a device whose session has ended.
let loggingOut = null
const beforeLogout = () => {
  if (!installed) return Promise.resolve()
  if (loggingOut) return loggingOut
  loggingOut = (async () => {
    try { localStorage.setItem(PURGE_MARK, '1') } catch (_) { /* storage refused */ }
    closeAll()
    await drain(SEAL_WAIT_MS)
    leaveIdentity()
    await purge()
  })().finally(() => { loggingOut = null })
  return loggingOut
}

const purge = async () => {
  queue = []
  streamRows.clear()
  await typingQueue.clear()
  try { localStorage.removeItem(PURGE_MARK) } catch (_) { /* storage refused */ }
  if (store) countQueued()
}

// ── install (boot/typing.js) ──────────────────────────────────────────
export const installTypingRecorder = ({ router: r, pinia, authStore }) => {
  // § 9.8 — with the flag off: no listener, no chip, no notice, no request,
  // and nothing emptied.
  if (installed || !TYPING_FLAG || typeof document === 'undefined') return false
  store = useTypingStore(pinia)
  router = r
  installed = true

  setTypingStoreHooks({
    // § 9.5.6 — the recorder being switched off closes the open blocks
    beforeOff: closeAll,
    // § 9.7 — back on: every field starts from the text it then holds
    afterOn: () => { epoch++; pump() },
    // the switch moved here: the other tabs of this browser are told
    tell: (on) => { try { channel?.postMessage({ entity: store.entity, on: !!on }) } catch (_) { /* a closed channel */ } }
  })

  // § 9.7 — whenever recording starts again, by whatever road (the switch,
  // another tab, a state that could not be read for a while), every field
  // starts from the text it then holds: what changed meanwhile was not
  // watched, and no catch-up splice may explain it.
  watch(() => store.recording, (on, was) => { if (on && !was) { epoch++; pump() } }, { flush: 'sync' })

  document.addEventListener('beforeinput', onBeforeInput, true)
  document.addEventListener('input', onInput, true)
  document.addEventListener('focusin', onFocusIn, true)
  document.addEventListener('focusout', onFocusOut, true)
  window.addEventListener('pagehide', onPageHide, true)
  window.addEventListener('pageshow', () => { hiding = false; pump() }, true)
  window.addEventListener('online', () => { pauseUntil = 0; pump() })

  const start = async () => {
    // A logout whose reload came before its deletion, or a boot with no
    // session at all (the token expired or was revoked and the page came
    // back signed out): unsent keystrokes do not stay on a device after its
    // session ended (§ 9.6).
    if (localStorage.getItem(PURGE_MARK) || !token()) await purge()
    rowsLoaded = enterIdentity()
  }

  // A hosted ghost is minted by the router guard, after this install: its
  // first page has no credential when the recorder starts. The identity is
  // entered once the credential exists.
  if (r?.afterEach) r.afterEach(() => { if (installed && !store.entity && token()) enterIdentity() })

  if (authStore) {
    authStore.$onAction(({ name, after }) => {
      // `logout` is not handled here: the auth store calls `beforeLogout`
      // itself and waits for it (one run, before the token goes).
      if (name === 'switchIdentity') {
        // The switch is not ours to delay from here: the blocks close under
        // the entity that typed them and go out at once; what is still
        // queued when the token changes waits for that entity's next turn.
        closeAll()
        pauseUntil = 0
        pump()
        after((result) => { if (result?.success) { leaveIdentity(); enterIdentity() } })
      } else if (['login', 'register', 'recover', 'googleLogin'].includes(name)) {
        after((result) => { if (result?.success) { leaveIdentity(); enterIdentity() } })
      }
    })
  }
  // another tab ended or changed the session. Ended: the queue goes with it,
  // as at a logout in this tab.
  window.addEventListener('storage', (e) => {
    if (e.key !== 'pathos_token') return
    leaveIdentity()
    if (e.newValue) enterIdentity()
    else purge()
  })

  // § 9.7 — the switch is one per entity, not one per tab. A tab that moved
  // it tells the others, which stop at once and read the state again; a tab
  // that comes back to the front reads it again too (another browser or
  // device may have moved it), at most once in fifteen seconds.
  if (typeof BroadcastChannel !== 'undefined') {
    try {
      channel = new BroadcastChannel(CHANNEL)
      channel.onmessage = (e) => {
        const m = e?.data
        if (!m || m.entity !== store.entity) return
        lastSyncAt = Date.now()
        resync(m.on === false ? false : undefined)
      }
    } catch (_) { channel = null }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || !store.entity || !token()) return
    if (Date.now() - lastSyncAt < SYNC_GAP_MS) return
    lastSyncAt = Date.now()
    resync()
  })
  watchPasswordTypes()

  // dev builds only: the handle the witnesses drive (seal, retire, drop …)
  if (process.env.DEV) window.__typingRecorder = { ...recorder, debug: typingRecorderDebug }

  start()
  return true
}

// ── adapters (§ 9.4) ──────────────────────────────────────────────────
// A contenteditable host or a custom editor names the exact string its save
// will send. `el` is the element every input of the editor happens inside.
// The handle's `changed()` tells the recorder the model has just changed:
// called from the editor's own change path it makes each splice exact, and
// called after a programmatic edit (a format button) it records that edit
// as an `x` splice at once instead of at the next keystroke.
export const registerTypingAdapter = (el, { read }) => {
  if (!el || typeof read !== 'function') return { changed () {}, unregister () {} }
  if (!adapters.has(el)) adapterCount++
  adapters.set(el, { read })
  return {
    changed () {
      if (!installed || !store.recording) return
      const f = fields.get(el)
      if (!f) return
      if (f.deferred) return commitDeferred(f)
      if (f.pending) return // a beforeinput is open: its input will read the text
      if (recordable(el) === f) commit(f, 'x', now())
    },
    unregister () {
      if (adapters.get(el)?.read === read) { adapters.delete(el); adapterCount-- }
    }
  }
}

// ── the save paths' calls (§ 9.3) ─────────────────────────────────────
// A save path may hand over the field element itself, anything inside an
// adapter's host, a component instance (its `nativeEl` or `$el`), or a
// wrapper that holds exactly the one field.
const hostAt = (el) => {
  const node = el && (el.nativeEl || el.$el || el)
  if (!node || node.nodeType !== 1) return null
  return hostOf(node) ||
    hostOf(node.querySelector?.('textarea, input, [contenteditable=""], [contenteditable="true"], [contenteditable="plaintext-only"]'))
}

const fieldAt = (el) => {
  if (!installed) return null
  const host = hostAt(el)
  return host ? fields.get(host) || null : null
}

// The field's current stream id, or null: nothing was recorded there, and
// the save then sends no `typing` field.
const streamOf = (el) => {
  const f = fieldAt(el)
  const s = f && liveStream(f)
  return s ? s.id : null
}

// Settles when every closed block of the stream has been taken by the door
// (or refused for good: a dropped block will not land later).
const flush = (stream) => new Promise((resolve) => {
  if (!installed || !pendingOf(stream)) return resolve()
  if (!waiters.has(stream)) waiters.set(stream, [])
  waiters.get(stream).push(resolve)
  pump()
})

// Makes the stream end on `body`, the exact string the save is about to
// send, closes and posts its open block, and waits up to 3 s for the door.
const seal = async (stream, body) => {
  const s = installed ? streams.get(stream) : null
  if (!s) return { stream, flushed: true }
  const f = s.field
  if (f.deferred) commitDeferred(f)
  if (store.recording && s.entity === store.entity && typeof body === 'string') {
    if (f.epoch !== epoch || f.text == null) {
      // unwatched since the recorder was last off: the closing block starts
      // from what the field holds now, when it can still be read
      const text = f.el.isConnected ? readField(f) : null
      if (text != null) { f.text = text; f.epoch = epoch } else f.text = null
    }
    if (f.text != null && body !== f.text) emit(f, 'x', diffSplice(f.text, body))
  }
  closeBlock(s)
  // The door asked the recorder to wait longer than a save may (a 429 with a
  // long Retry-After: the daily limit): the save goes ahead at once, and its
  // blocks are attached when they land (§ 9.3).
  if (pendingOf(stream) && pauseUntil - Date.now() > SEAL_WAIT_MS) return { stream, flushed: false }
  let timer = null
  const flushed = await Promise.race([
    flush(stream).then(() => true),
    new Promise((resolve) => { timer = setTimeout(() => resolve(false), SEAL_WAIT_MS) })
  ])
  clearTimeout(timer)
  return { stream, flushed }
}

// Ends the stream after a successful save. `savedRef` is the node version
// the save minted (`nodes/<hash>`): the field's next stream edits it, and
// starts from `body`.
const retire = (stream, savedRef, body) => {
  const s = installed ? streams.get(stream) : null
  if (!s) return
  const f = s.field
  forgetStream(s)
  f.text = typeof body === 'string' ? body : null
  f.epoch = epoch
  const ref = validNodeRef(savedRef)
  if (ref) f.editing = { ref, attr: editingAttrOf(f.el) }
  const row = streamRows.get(stream)
  if (pendingOf(stream) && typeof savedRef === 'string' && savedRef) {
    // blocks still on their way: attach them when they have landed
    saveRow({ ...(row || { id: stream, entity: s.entity, seq: s.seq, order: s.order }), at: Date.now(), attach: savedRef })
  } else if (row) {
    streamRows.delete(stream)
    typingQueue.deleteStreams([stream])
  }
}

// A cancelled edit, a discarded draft, a cleared composer: the open block is
// closed and posted (it was typed), the stream forgotten, and the field's
// next keystroke starts from the text it then holds.
const drop = (stream) => {
  const s = installed ? streams.get(stream) : null
  if (!s) return
  const f = s.field
  forgetStream(s)
  f.text = null
  streamRows.delete(stream)
  typingQueue.deleteStreams([stream])
}

// The field goes back to new text: its stream is dropped and it edits
// nothing (a composer after its send, an editor handed a blank document).
const forget = (el) => {
  const f = fieldAt(el)
  if (!f) return
  const s = liveStream(f)
  if (s) drop(s.id)
  f.text = null
  f.editing = null
}

// The version the field edits, for a host that cannot bind
// `data-typing-editing`. `ref` is `nodes/<hash>` of a node the acting entity
// owns, or null for new text. It holds until the field's own
// `data-typing-editing` attribute changes.
const setEditing = (el, ref) => {
  if (!installed) return
  const host = hostAt(el)
  if (!host) return
  const f = fieldOf(host)
  f.editing = { ref: validNodeRef(ref), attr: editingAttrOf(host) }
}

// A draft kept on the device keeps its stream id beside it (§ 9.3): give
// the field that stream back after a reload. True when the stream is known
// on this device for the acting entity; false leaves the field to open a
// new stream at its next keystroke.
const adopt = async (el, stream) => {
  if (!installed || typeof stream !== 'string' || !STREAM_ID.test(stream)) return false
  if (rowsLoaded) await rowsLoaded
  const host = hostAt(el)
  if (!host) return false
  // The stream is still live on another field of this page (a draft that
  // moved to another tab's box, a note handed to the post maker): the new
  // field takes it over, so one draft stays one stream. The open block is
  // closed on the text the old field held; the next one starts from what the
  // new field holds, which links by hash when the draft came over whole.
  const live = streams.get(stream)
  if (live) {
    if (live.entity !== store.entity) return false
    const to = fieldOf(host)
    if (live.field === to) return true
    if (liveStream(to)) return false
    if (live.field.deferred && live.field.el?.isConnected) commitDeferred(live.field)
    closeBlock(live)
    if (live.field.stream === live) live.field.stream = null
    live.field = to
    live.editing = editingOf(to)
    to.stream = live
    to.text = null
    return true
  }
  const row = streamRows.get(stream)
  if (!row || row.entity !== store.entity || row.attach) return false
  const f = fieldOf(host)
  if (liveStream(f)) return false
  const s = { id: stream, seq: row.seq, field: f, open: null, entity: row.entity, editing: editingOf(f), order: row.order }
  streams.set(stream, s)
  f.stream = s
  f.text = null // its next block starts from the draft the field was given
  return true
}

const typingOf = (el) => {
  const stream = streamOf(el)
  return stream ? { stream } : null
}
const saveFields = (stream) => (stream ? { typing: { stream } } : {})

const recorder = {
  streamOf,
  seal,
  flush,
  retire,
  drop,
  forget,
  setEditing,
  adopt,
  typingOf,
  saveFields,
  registerAdapter: registerTypingAdapter,
  beforeIdentityChange,
  beforeLogout
}

// § 17.3 — the acting entity's closed blocks kept on this device, oldest
// first: what the typing piece sends to POST /typing/report.
export const typingDeviceBlocks = () => queue
  .filter((e) => e.entity === store.entity)
  .slice()
  .sort((a, b) => (a.at - b.at) || (a.seq - b.seq))
  .map((e) => ({ key: e.key, at: e.at, body: e.body }))

// § 17.3 — the text, as it stands now, of the field a stream was typed in,
// read the way the recorder reads it (the adapter's save string, else the
// value). null once that field has left the page.
export const typingStreamText = (streamId) => {
  const f = streams.get(streamId)?.field
  if (!f || !f.el || !f.el.isConnected) return null
  return readField(f)
}

export const useTypingRecorder = () => recorder

// For witnesses only: what the recorder holds, without its text.
export const typingRecorderDebug = () => ({
  installed,
  epoch,
  streams: [...streams.values()].map((s) => ({ id: s.id, seq: s.seq, open: s.open ? s.open.events.length : 0, editing: s.editing })),
  queue: queue.map((e) => ({ key: e.key, entity: e.entity, events: e.body.events.length }))
})
