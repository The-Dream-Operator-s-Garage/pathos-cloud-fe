// WHAT ADDRESS IS THIS TEXT? A person copies an element in many shapes: a
// nano chip's `posts/993fa6…`, a reference `[[pathos:nodes/…|label]]`, a page
// link `https://…/#/posts/3016`, or the hash alone. `parseAddressText` reads
// all of them into `{ kind, hash }`, `{ kind, id }` or null; `kind` is null for
// a bare hash. A secret's address is never read: its hash is a credential.

const KIND_OF = {
  post: 'posts',
  node: 'nodes',
  label: 'labels',
  path: 'paths',
  skeleton: 'skeletons',
  schema: 'skeletons',
  dashboard: 'skeletons',
  entity: 'entities',
  moment: 'moments',
  link: 'links'
}
const KIND_WORDS = Object.keys(KIND_OF).filter((k) => k !== 'entity').map((k) => k + 's?').concat('entity', 'entities').join('|')

const REFERENCE_RE = /^\[\[\s*(?:pathos:)?([^\]|\s]+)\s*(?:\|[^\]]*)?\]\]$/
const ADDRESS_RE = new RegExp(`^(?:pathos:)?(?:(?:files/)?[0-9a-f]{32,}/)?(${KIND_WORDS})/([0-9a-f]{4,}|\\d+)$`, 'i')
const BARE_RE = /^#?([0-9a-f]{6,64})$/i
const MAX_TEXT = 400

const kindOfWord = (word) => {
  const w = word.toLowerCase()
  return w === 'entities' ? 'entities' : KIND_OF[w] || KIND_OF[w.replace(/s$/, '')]
}

// A link counts only when it points at this platform: another site's
// `/posts/3016` is not our post.
const pathOfUrl = (text) => {
  let url
  try { url = new URL(text) } catch (_) { return null }
  if (url.host !== window.location.host && !/(^|\.)pathos\.cloud$/.test(url.hostname)) return null
  const route = url.hash.startsWith('#/') ? url.hash.slice(2) : url.pathname.slice(1)
  return route.replace(/[?#].*$/, '').replace(/\/$/, '')
}

export function parseAddressText (raw) {
  let text = String(raw || '').trim()
  if (!text || text.length > MAX_TEXT) return null
  const reference = REFERENCE_RE.exec(text)
  if (reference) text = reference[1]
  if (/\s/.test(text)) return null
  if (/^https?:\/\//i.test(text)) text = pathOfUrl(text) || ''
  const m = ADDRESS_RE.exec(text)
  if (m) {
    const kind = kindOfWord(m[1])
    // a short run of digits is a row id (`posts/3016`), as in the page links
    return /^\d{1,7}$/.test(m[2]) ? { kind, id: Number(m[2]) } : { kind, hash: m[2].toLowerCase() }
  }
  const bare = BARE_RE.exec(text)
  if (!bare) return null
  const hash = bare[1].toLowerCase()
  // a short one must mix digits and letters, or a date and a word would pass
  if (hash.length < 32 && !(/\d/.test(hash) && /[a-f]/.test(hash))) return null
  return { kind: null, hash }
}
