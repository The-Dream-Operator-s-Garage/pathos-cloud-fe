// ELEMENT ROUTES — `/nodes/12`, `/posts/7`, `/moments/<64-hex>` … the links
// that name one element. They have no page of their own: each one mounts the
// feed page with the feed folded and the element in the side viewer
// (router/routes.js, components/viewer/SideViewer.vue). `key` is a row id or
// an element hash.
export const ELEMENT_KINDS = ['posts', 'skeletons', 'nodes', 'labels', 'paths', 'links', 'secrets', 'moments', 'entities']
export const ELEMENT_KEY = '\\d+|[a-f0-9]{32,}'

const ELEMENT_ROUTE_RE = new RegExp(`^/(${ELEMENT_KINDS.join('|')})/(${ELEMENT_KEY})/?$`)

// → { kind, key, id, hash } or null. A key of 32+ characters is a hash, so an
// all-digit prefix is never read as a row id.
export function parseElementRoute (path) {
  const m = ELEMENT_ROUTE_RE.exec(String(path || '').split('?')[0])
  if (!m) return null
  const isRow = m[2].length < 32
  return { kind: m[1], key: m[2], id: isRow ? parseInt(m[2], 10) : null, hash: isRow ? null : m[2] }
}
