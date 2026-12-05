// ELEMENT LABELS — any element's labels, batched and cached (2026-10-18, the
// mini family's label strip: "a new section under the mini viewer header
// where the item labels are displayed").
//
// Every Mini asks for its element's labels by ADDRESS. A Mini is mounted
// from whatever row its host had (a path walk's node, a body ref's post, a
// lane's entity) and most rows carry none, so the read is lazy — and a feed
// or a path lane mounts dozens of panels in one frame, so the asks made in
// one tick ride ONE `GET /refs/labels` (≤60 addresses a call; the server
// answers each kind's junction in one query).
//
// The cache is REACTIVE and session-wide: `labelsOf(address)` is read in a
// computed, so a panel re-draws when its rows land, and every panel showing
// the same element draws the same rows. `seedLabels` lets a Mini whose row
// already carries attributed labels (a node read, a feed row) draw them at
// once — first word wins, so a stale seed never overwrites a fresh read.
// `refreshLabels` re-asks (Talavero's accepted suggestion lands on a node
// that is already on screen).
//
// Values: undefined = not asked yet / in flight · null = unreadable or
// unresolvable (the server's gate) · [] = no labels · rows.
//
// ⭐ 2026-12-04 — THE SAME READ CARRIES THE PENDING SUGGESTIONS of the
// elements the viewer's identity owns (`suggestions`, the second labeling
// section — SuggestionStrip.vue). So a SEEDED element is still asked once:
// the seed draws the labels at once, the read brings what only the server
// knows. `decideSuggestion` accepts or discards one and re-reads the labels.
// It also carries the element's RELATED ENTITIES (`entities`, phase 4).
import { reactive } from 'vue'
import { refService } from 'src/services/ref.service'

const MAX_PER_CALL = 60
const BATCH_MS = 40
const ALIAS = { posts: 'skeletons', files: 'entities' }

const cache = reactive(new Map()) // address → rows | null
const suggestions = reactive(new Map()) // address → pending suggestions (owner only)
const inner = reactive(new Map()) // address → the owner's PRIVATE labels on it (owner only)
const entities = reactive(new Map()) // address → related entities ([{ role, entity }]) — public record
const asked = new Set() // addresses the server has answered for
const inflight = new Set()
let queue = new Set()
let timer = null

// '<kind>/<hash>' off any spelling (pathos:-prefixed, owner-scoped,
// `posts/` and `files/` aliases) — the cache key and what the server reads.
export function labelAddress (addr) {
  const parts = String(addr || '').trim().replace(/^pathos:/, '').split('/').filter(Boolean)
  if (parts.length < 2) return ''
  const kind = parts[parts.length - 2]
  return `${ALIAS[kind] || kind}/${parts[parts.length - 1]}`
}

const flush = async () => {
  timer = null
  const all = [...queue]
  queue = new Set()
  for (let i = 0; i < all.length; i += MAX_PER_CALL) {
    const batch = all.slice(i, i + MAX_PER_CALL)
    try {
      const r = await refService.labels(batch)
      for (const a of batch) {
        cache.set(a, r?.success ? (r.labels?.[a] ?? null) : null)
        asked.add(a)
        const s = r?.success ? r.suggestions?.[a] : null
        if (Array.isArray(s) && s.length) suggestions.set(a, s)
        else suggestions.delete(a)
        const p = r?.success ? r.inner?.[a] : null
        if (Array.isArray(p) && p.length) inner.set(a, p)
        else inner.delete(a)
        const e = r?.success ? r.entities?.[a] : null
        if (Array.isArray(e) && e.length) entities.set(a, e)
        else entities.delete(a)
      }
    } catch (_) {
      // A failed read is not cached — the next mount asks again.
    }
    for (const a of batch) inflight.delete(a)
  }
}

export function requestLabels (addr) {
  const a = labelAddress(addr)
  if (!a || asked.has(a) || inflight.has(a)) return
  inflight.add(a)
  queue.add(a)
  // 40ms, not 0 (2026-12-04): a feed mounts its blocks over several ticks
  // and every seeded element now asks once — one window gathers them into
  // one or two calls instead of a dozen.
  if (!timer) timer = setTimeout(flush, BATCH_MS)
}

// Reactive read — call inside a computed / render.
export function labelsOf (addr) {
  const a = labelAddress(addr)
  return a ? cache.get(a) : undefined
}

export function seedLabels (addr, rows) {
  const a = labelAddress(addr)
  if (a && Array.isArray(rows) && !cache.has(a)) cache.set(a, rows)
}

export function refreshLabels (addr) {
  const a = labelAddress(addr)
  if (!a) return
  inflight.delete(a)
  cache.delete(a)
  asked.delete(a)
  requestLabels(a)
}

// Reactive read — the element's pending suggestions ([] for anyone but
// its owner, and before the read lands).
export function suggestionsOf (addr) {
  const a = labelAddress(addr)
  return (a && suggestions.get(a)) || []
}

// ✓ / × on one suggestion. The row leaves the strip at once; an accept
// re-reads the element's labels so every panel showing it draws the plate.
export async function decideSuggestion (addr, sid, accept) {
  const a = labelAddress(addr)
  const r = await refService.decideLabelSuggestion(sid, accept)
  if (!r?.success) return r
  const left = (suggestions.get(a) || []).filter((s) => s.id !== sid)
  if (left.length) suggestions.set(a, left)
  else suggestions.delete(a)
  if (accept) refreshLabels(a)
  return r
}

// Reactive read — who the element is by or about (RelatedEntitiesStrip):
// [{ role, entity: { id, path, display_name, photo, platonic } }]. Public
// record: every reader of the element gets the same rows.
export function entitiesOf (addr) {
  const a = labelAddress(addr)
  return (a && entities.get(a)) || []
}

// Reactive read — the owner's PRIVATE labels on the element (the inner
// tier). [] for everyone else: the server never sends them another's.
export function innerOf (addr) {
  const a = labelAddress(addr)
  return (a && inner.get(a)) || []
}

// Move one private label on this element to its official field — its
// public twin joins the label rail for every reader.
export async function promoteInner (addr, labelId) {
  const a = labelAddress(addr)
  const r = await refService.promoteInnerLabel(a, labelId)
  if (r?.success) refreshLabels(a)
  return r
}

export async function detachInner (addr, labelId) {
  const a = labelAddress(addr)
  const r = await refService.detachInnerLabel(a, labelId)
  if (r?.success) refreshLabels(a)
  return r
}

// ── THE STRIP'S HIDE SWITCH ("as this occupies space, add a button … that
// serves to hide the new label scroll section"): remembered PER ELEMENT and
// per browser, so an element hidden once stays hidden wherever it is shown
// again (the feed's ring re-mounts its blocks; the same element can stand
// on the feed and in a window at once). The newest `HIDDEN_MAX` choices are
// kept — the list never grows without bound.
const HIDDEN_KEY = 'pathos_mini_labels_hidden'
const HIDDEN_MAX = 400
const readHidden = () => {
  try {
    const v = JSON.parse(localStorage.getItem(HIDDEN_KEY) || '[]')
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []
  } catch (_) { return [] }
}
const hidden = reactive(new Set(readHidden()))

export function labelsHidden (addr) {
  const a = labelAddress(addr)
  return !!a && hidden.has(a)
}

export function setLabelsHidden (addr, on) {
  const a = labelAddress(addr)
  if (!a) return
  hidden.delete(a)
  if (on) hidden.add(a)
  const keep = [...hidden].slice(-HIDDEN_MAX)
  try { localStorage.setItem(HIDDEN_KEY, JSON.stringify(keep)) } catch (_) { /* preference only */ }
}
