// THE COPIED ELEMENT: when the clipboard holds an element's address or hash,
// the search bars offer that element before anything is typed.
//
// WHAT LEAVES THE BROWSER: nothing, unless the text reads as an address
// (utils/addressText.js). Even then only the first PREFIX characters of the
// hash are sent and the rest is compared here: a bare run of hex may be a key
// the person copied for something else.
//
// WHERE IT WORKS: browsers that let a site keep the clipboard permission
// (Chromium). They ask once. Firefox and Safari show a paste button on every
// read, so there the clipboard is left alone and pasting does the same job.
import { ref } from 'vue'
import { refService } from 'src/services/ref.service'
import { parseAddressText } from 'src/utils/addressText'
import { SEARCH_KINDS, rowOf } from 'src/composables/useElementSearch'

const PREFIX = 12
// a post is a skeleton: either word may name it
const SKELETAL = ['posts', 'skeletons']

let declined = false // the browser's question was dismissed: not asked again on this page

async function readClipboard () {
  const clip = navigator.clipboard
  if (declined || !clip || !clip.readText || !navigator.permissions) return ''
  let state
  try {
    state = (await navigator.permissions.query({ name: 'clipboard-read' })).state
  } catch (_) { return '' }
  if (state === 'denied') return ''
  // never raise the browser's question without a press behind it
  if (state === 'prompt' && navigator.userActivation && !navigator.userActivation.isActive) return ''
  try {
    return await clip.readText()
  } catch (_) {
    if (state === 'prompt') declined = true
    return ''
  }
}

const byHash = async (kind, hash) => {
  const r = await refService.search(kind, `${kind}/${hash.slice(0, PREFIX)}`, 4)
  const found = (r?.results || []).filter((x) => !x.locked && String(x.hash || '').toLowerCase().startsWith(hash))
  return found.length === 1 ? rowOf(found[0], kind) : null
}

const byId = async (kind, id) => {
  const s = (await refService.summaryById(kind, id))?.summary
  if (!s || s.id == null || s.locked) return null
  if (kind === 'posts' && !String(s.route || '').startsWith('/posts/')) return null
  return rowOf(s, kind)
}

// The element `text` names, when it is one of `kinds`; else null.
export async function resolveAddressText (text, kinds = SEARCH_KINDS) {
  const parsed = parseAddressText(text)
  if (!parsed) return null
  const named = SKELETAL.includes(parsed.kind) ? SKELETAL : [parsed.kind]
  const among = parsed.kind ? named.filter((k) => kinds.includes(k)) : kinds
  const rows = await Promise.all(among.map((k) =>
    (parsed.hash ? byHash(k, parsed.hash) : byId(k, parsed.id)).catch(() => null)))
  return rows.find(Boolean) || null
}

// `kinds` is a function returning the kinds in scope. `hit` holds the row to
// offer; `look()` reads the clipboard again.
export function useClipboardAddress (kinds) {
  const hit = ref(null)
  let seq = 0
  const look = async () => {
    const my = ++seq
    const row = await resolveAddressText(await readClipboard(), kinds())
    if (my === seq) hit.value = row
    return my === seq ? row : null
  }
  const forget = () => { seq++; hit.value = null }
  return { hit, look, forget }
}
