// THE SEARCH ENGINE behind every search bar: the side viewer's board
// (viewer/SideSearchBoard.vue) and the per-kind bars (components/search/).
//
// One keystroke asks `GET /refs/search` once per kind in scope, plus
// `GET /search` (the words inside nodes) from 3 characters, in parallel and
// debounced. Each answer is drawn as it lands and kept for the session. A hex
// query matches hash prefixes on the server. A whole address is offered as
// itself and as nothing else: fanned out, it made the slow kinds resolve
// their whole candidate lists.
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { refService } from 'src/services/ref.service'
import { kindFor, kindsWord } from 'src/utils/kinds'
import { parseAddressText } from 'src/utils/addressText'
import { t } from 'src/i18n'

export const SEARCH_KINDS = ['posts', 'entities', 'labels', 'nodes', 'paths', 'skeletons', 'moments', 'links']

const DEBOUNCE_MS = 160
const SECRET_RE = /^(?:pathos:)?secrets\/([0-9a-f]{8,})$/i

// A typed or pasted address → `{ kind, address, hash }`, or `{ kind, address,
// id }` for a page link that carries a row id. posts/ reads as skeletons/.
const addressOf = (text) => {
  const secret = SECRET_RE.exec(text)
  const m = secret ? { kind: 'secrets', hash: secret[1].toLowerCase() } : parseAddressText(text)
  if (!m || !m.kind || (m.hash && m.hash.length < 8)) return null
  const kind = m.kind === 'posts' && m.hash ? 'skeletons' : m.kind
  return { ...m, kind, address: `${kind}/${m.hash || m.id}` }
}

// One result row, off a summary (`/refs/search`, `/refs/summary`).
export const rowOf = (r, kind) => ({
  id: r.id,
  kind: r.kind || kind,
  address: r.address || `${r.kind || kind}/${r.hash}`,
  hash: String(r.hash || '').toLowerCase(),
  primary: r.primary || r.label || (kind + ' #' + r.id),
  secondary: typeof r.secondary === 'string' ? r.secondary : ''
})

// One answer per (kind, text, limit), shared by every bar on the page.
const cache = new Map()

// `scope`     ref: 'all' or one of SEARCH_KINDS
// `suggested` ref: a row offered alone while the field is empty (the clipboard's)
// `recent`    function: rows offered while the field is empty and nothing is suggested
export function useElementSearch ({ scope, suggested = ref(null), recent = () => [] }) {
  const q = ref('')
  const open = ref(false)
  const active = ref(0)
  const pending = ref(0)
  const results = ref({}) // kind → rows

  let seq = 0
  let timer = null

  const ask = async (kind, text, my, addr = null) => {
    const limit = scope.value === 'all' ? 4 : 12
    const key = [kind, text, limit].join('\u0000')
    let rows = cache.get(key)
    if (!rows) {
      pending.value++
      try {
        if (kind === 'address') {
          // the pasted address, named by its own summary
          const s = (addr.id != null ? await refService.summaryById(addr.kind, addr.id) : await refService.summary(text))?.summary
          rows = s && s.id != null && !s.locked ? [{ ...rowOf(s, addr.kind), secondary: s.secondary || '' }] : []
        } else if (kind === 'fulltext') {
          const r = await refService.fulltext(text, 6)
          rows = (r?.nodes || []).map((n) => ({
            ...rowOf({
              kind: 'nodes',
              id: n.id,
              hash: String(n.path || '').split('/').pop(),
              address: n.path,
              primary: String(n.snippet || '').replace(/^---[\s\S]*?\n(?:name:\s*)?/, '').split('\n').find((l) => l.trim()) || ('node #' + n.id)
            }, 'nodes'),
            byWords: true
          }))
        } else {
          const r = await refService.search(kind, text, limit)
          rows = (r?.results || []).filter((x) => !x.locked).map((x) => rowOf(x, kind))
        }
        cache.set(key, rows)
      } catch (_) {
        rows = []
      } finally {
        pending.value--
      }
    }
    if (my !== seq) return
    results.value = { ...results.value, [kind]: rows }
  }

  const inScope = (address) => scope.value === 'all' || scope.value === address.kind ||
    (scope.value === 'posts' && address.kind === 'skeletons')

  const run = () => {
    const text = q.value.trim()
    const my = ++seq
    results.value = {}
    active.value = 0
    if (!text) return
    const addr = addressOf(text)
    if (addr) return inScope(addr) ? ask('address', addr.address, my, addr) : undefined
    const kinds = scope.value === 'all' ? SEARCH_KINDS : [scope.value]
    kinds.forEach((k) => ask(k, text, my))
    if (text.length >= 3 && (scope.value === 'all' || scope.value === 'nodes')) ask('fulltext', text, my)
  }

  watch(q, () => {
    if (q.value.trim()) open.value = true
    clearTimeout(timer)
    timer = setTimeout(run, DEBOUNCE_MS)
  })
  watch(scope, run)
  onBeforeUnmount(() => clearTimeout(timer))

  const groups = computed(() => {
    const text = q.value.trim()
    if (!text) {
      if (suggested.value) {
        const k = kindFor(suggested.value.kind)
        return [{ key: 'clipboard', word: t('shared.search.clipboard'), icon: 'content_paste', color: k.color, rows: [suggested.value] }]
      }
      const rows = recent()
      return rows.length ? [{ key: 'recent', word: t('viewer.search.recent'), icon: 'history', color: kindFor('secrets').color, rows }] : []
    }
    const out = []
    const addr = addressOf(text)
    if (addr) {
      if (!inScope(addr)) return out
      // the element's own headline once its summary lands
      const named = (results.value.address || [])[0]
      const kind = kindsWord(addr.kind)
      if (addr.id != null && !named) return out // a row id has no address until it is read
      const face = named?.primary
        ? { id: named.id, address: addr.hash ? addr.address : named.address, hash: addr.hash || named.hash, primary: named.primary, secondary: named.secondary || kind }
        : { primary: t('viewer.search.openAddress'), label: 'Open this address', secondary: kind } // i18n-ok: `label` is saved with the history
      out.push({ key: 'address', word: t('viewer.search.address'), icon: 'link', color: kindFor(addr.kind).color, rows: [{ ...addr, ...face }] })
    }
    const seen = new Set()
    for (const key of SEARCH_KINDS) {
      let rows = (results.value[key] || []).slice()
      if (key === 'nodes') rows = rows.concat(results.value.fulltext || [])
      rows = rows.filter((r) => r.hash && !seen.has(r.address) && seen.add(r.address))
      if (rows.length) out.push({ key, word: t(`viewer.search.kind.${key}`), icon: kindFor(key).icon, color: kindFor(key).color, rows })
    }
    return out
  })
  const flat = computed(() => groups.value.flatMap((g) => g.rows))
  // whether the list has anything to say; an answer still on its way to a
  // field since emptied is not news
  const showing = computed(() => open.value && !!(groups.value.length || q.value.trim()))

  const move = (d) => {
    open.value = true
    const n = flat.value.length
    if (n) active.value = (active.value + d + n) % n
  }

  return { q, open, active, pending, groups, flat, showing, run, move }
}
