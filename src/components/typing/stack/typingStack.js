// THE HEADER'S TYPING SECTION, ITS PLAIN PARTS (keylogger wave 2, F4;
// docs/plans/keylogger-plan.md § 4.2, docs/concepts/typing.md § 9.7).
// No component state here: what the collapsed chip draws for one event of
// the recorder, the two doors into the side viewer, and the reads of the
// expanded panel.

import api from 'src/services/api'
import { isGhostSession } from 'src/utils/session'
import { openInSideViewer } from 'src/stores/flyoutViewers'
import { isStub } from 'src/utils/typingView'

// ── the collapsed chip ─────────────────────────────────────────────────
// How long one character stays before the chip goes back to its icon.
export const PULSE_IDLE_MS = 1400

// A whitespace character has no ink of its own: it shows a visible mark.
const SPACE_MARK = { ' ': '␣', '\n': '↵', '\r': '↵', '\t': '⇥' }

// One pulse of the recorder (composables/useTypingRecorder.js `typingPulse`)
// as the cell draws it: a character, or the small glyph of what happened.
//   char     the character just typed; whitespace as ␣ ↵ ⇥
//   delete   text was removed
//   paste    a paste              drop     a drop
//   compose  composition, autocorrect or dictation that put more than one
//            character at once (one composed character shows as itself,
//            `composed: true`: phone keyboards type that way)
//   program  the page changed the text itself
// `title` is a name for tests and readers of the code: nothing draws it.
const FACES = {
  delete: { icon: 'backspace', title: 'deleted' }, // i18n-ok
  paste: { icon: 'content_paste', title: 'pasted' }, // i18n-ok
  drop: { icon: 'download', title: 'dropped in' }, // i18n-ok
  compose: { icon: 'translate', title: 'composed (an input method, autocorrect or dictation)' }, // i18n-ok
  program: { icon: 'bolt', title: 'changed by the page' } // i18n-ok
}

export function pulseFace (pulse) {
  if (!pulse) return null
  if (pulse.kind === 'char' && typeof pulse.char === 'string' && pulse.char) {
    const ch = pulse.char
    const mark = SPACE_MARK[ch] || (/^\s$/u.test(ch) ? '␣' : '')
    return {
      kind: 'char',
      text: mark || ch,
      icon: '',
      space: !!mark,
      composed: !!pulse.composed,
      title: mark ? 'whitespace' : (pulse.composed ? 'typed through an input method' : 'typed') // i18n-ok
    }
  }
  const f = FACES[pulse.kind]
  return f ? { kind: pulse.kind, text: '', icon: f.icon, space: false, composed: false, title: f.title } : null
}

// ── the doors: always the side viewer, never the route ─────────────────
const NODE_REF = /^nodes\/[0-9a-f]{64}$/
const TRACE_REF = /^(nodes|posts|skeletons)\/[0-9a-f]{64}$/

// An item or a version → that node's typing trace (TypingSection), scrolled
// to the version. Where no side viewer is mounted the store opens the node
// as a floating window instead (stores/flyoutViewers.js `openInSideViewer`).
export function openTypingTrace (ref, { version = null, label = '' } = {}) {
  if (!TRACE_REF.test(ref || '')) return false
  openInSideViewer({ kind: 'typing', ref, version: NODE_REF.test(version || '') ? version : null, label: label || '' })
  return true
}

// A block → that TYPING_BLOCK, a skeleton instance like any other.
export function openTypingBlock (ref) {
  if (!/^skeletons\/[0-9a-f]{64}$/.test(ref || '')) return false
  openInSideViewer({ kind: 'ref', ref })
  return true
}

// ── the expanded panel's reads ─────────────────────────────────────────
export const ITEMS_PAGE = 20

const statusOf = (e) => e?.response?.status || 0
const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0)
const later = (a, b) => (!a ? b : !b ? a : (a > b ? a : b))

// An item of GET /api/typing/items, with every optional field given a
// value. A locked stub stays a stub.
export function normalizeItem (it) {
  if (!it || typeof it !== 'object') return null
  if (isStub(it)) {
    const address = it.ref || (it.hash ? `${it.kind || 'nodes'}/${it.hash}` : '')
    return address ? { locked: true, key: 'locked:' + address, address } : null
  }
  const ref = typeof it.ref === 'string' ? it.ref : ''
  if (!TRACE_REF.test(ref)) return null
  const post = typeof it.post === 'string' && it.post ? it.post : null
  return {
    locked: false,
    key: ref,
    ref,
    post,
    title: typeof it.title === 'string' ? it.title : '',
    kind: typeof it.kind === 'string' ? it.kind : '',
    isPost: !!post || /post/i.test(it.kind || ''),
    blocks: num(it.blocks),
    versions: it.versions == null ? null : num(it.versions),
    first: it.first_typed_at || null,
    last: it.last_typed_at || null,
    status: typeof it.status === 'string' ? it.status : ''
  }
}

export function normalizeUnbound (u) {
  if (!u || typeof u !== 'object') return null
  const surface = typeof u.surface === 'string' && u.surface ? u.surface : 'FIELD'
  const field = typeof u.field === 'string' && u.field ? u.field : null
  return { key: surface + '|' + (field || ''), surface, field, blocks: num(u.blocks), last: u.last_typed_at || null }
}

// GET /api/typing/blocks, the acting entity's own blocks.
export async function fetchBlocks (params) {
  const { data } = await api.get('/typing/blocks', { params })
  return { total: num(data?.total), items: Array.isArray(data?.items) ? data.items.filter((b) => b && !isStub(b)) : [] }
}

// The grouped list. `source` says where it came from:
//   'items'   GET /api/typing/items (the door of plan § 4.2)
//   'blocks'  that door is not there (404): the same grouping made here from
//             the newest 100 of GET /api/typing/blocks. Titles, versions and
//             statuses are not known that way, and older blocks are not
//             counted; the panel says so.
export async function fetchItems ({ offset = 0, limit = ITEMS_PAGE } = {}) {
  // The trace belongs to a person: a hosted ghost has none and is refused
  // (403), so its list is empty without asking (free trial T6).
  if (isGhostSession()) return { source: 'items', total: 0, offset, limit, count: 0, items: [], unbound: [] }
  try {
    const { data } = await api.get('/typing/items', { params: { limit, offset } })
    if (!data || data.success === false) throw new Error('typing items unreadable')
    const items = (Array.isArray(data.items) ? data.items : []).map(normalizeItem).filter(Boolean)
    return {
      source: 'items',
      total: data.total == null ? offset + items.length : num(data.total),
      offset: num(data.offset ?? offset),
      limit: num(data.limit ?? limit) || limit,
      count: Array.isArray(data.items) ? data.items.length : 0,
      items,
      unbound: (Array.isArray(data.unbound) ? data.unbound : []).map(normalizeUnbound).filter(Boolean)
    }
  } catch (e) {
    if (statusOf(e) !== 404) throw e
  }
  if (offset > 0) return { source: 'blocks', total: 0, offset, limit, count: 0, items: [], unbound: [] }
  const { items: blocks, total } = await fetchBlocks({ limit: 100, offset: 0 })
  const byTarget = new Map()
  const loose = new Map()
  for (const b of blocks) {
    const at = b.ended_at || b.started_at || b.received_at || null
    if (b.target) {
      let it = byTarget.get(b.target)
      if (!it) {
        it = { locked: false, key: b.target, ref: b.target, post: b.post || null, title: '', kind: b.post ? 'POST' : 'NOTE', isPost: !!b.post, blocks: 0, versions: null, first: at, last: at, status: '' }
        byTarget.set(b.target, it)
      }
      it.blocks++
      it.last = later(it.last, at)
      if (at && (!it.first || at < it.first)) it.first = at
    } else {
      const u = normalizeUnbound({ surface: b.surface, field: b.field, blocks: 0, last_typed_at: at })
      const had = loose.get(u.key)
      if (had) { had.blocks++; had.last = later(had.last, at) } else { u.blocks = 1; loose.set(u.key, u) }
    }
  }
  const newest = (a, b) => String(b.last || '').localeCompare(String(a.last || ''))
  const items = [...byTarget.values()].sort(newest)
  return {
    source: 'blocks',
    total: items.length,
    offset: 0,
    limit: items.length,
    count: items.length,
    items,
    unbound: [...loose.values()].sort(newest),
    partial: total > blocks.length ? { seen: blocks.length, total } : null
  }
}

// The sub-paths of one item: GET /api/refs/typing?ref=, without the events.
// Answers `{ state, versions }` where state is
//   'ok' | 'none' (no trace, or not supported) | 'missing' (the door is not
//   there yet) | 'locked' (403) | 'error'
export async function fetchSubPaths (ref) {
  try {
    const { data } = await api.get('/refs/typing', { params: { ref } })
    if (!data || data.success === false) return { state: 'error', versions: [] }
    if (data.supported === false || !data.attached) return { state: 'none', versions: [] }
    return { state: 'ok', head: data.head || data.ref || ref, versions: Array.isArray(data.versions) ? data.versions : [] }
  } catch (e) {
    const s = statusOf(e)
    return { state: s === 404 ? 'missing' : s === 403 ? 'locked' : 'error', versions: [] }
  }
}
