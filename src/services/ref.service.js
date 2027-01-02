import api from './api'

// Resolves any pathchain reference into the 1–2 human lines an InfoChip
// renders: { kind, id, hash, primary, secondary, route }.
export const refService = {
  // `latest`: a node's newest readable version answers (`version_of` = the one named)
  async summary (address, { latest = false } = {}) {
    const { data } = await api.get('/refs/summary', { params: { address, ...(latest ? { latest: 1 } : {}) } })
    return data
  },

  async summaryById (kind, id) {
    const { data } = await api.get('/refs/summary', { params: { kind, id } })
    return data
  },

  // Kind-scoped free-text search for the maker's reference browser.
  // kind ∈ posts|nodes|labels|paths|skeletons. Returns summary rows with
  // an extra `address` field ('<prefix>/<hash>').
  async search (kind, q = '', limit = 8) {
    const { data } = await api.get('/refs/search', { params: { kind, q, limit } })
    return data
  },

  // FULLTEXT over node bodies (GET /search — the node_text shadow, every
  // hit access-filtered) — the side viewer's search board rides it for
  // nodes whose NAME does not match but whose words do.
  async fulltext (q, limit = 6) {
    const { data } = await api.get('/search', { params: { q, limit } })
    return data
  },

  // The ONE surround read every element viewer uses: the element's
  // skeleton walk + render-ready sections (author, createdAt, labels,
  // versions/forks/comments as {total, items, pathRef}, scores as
  // {up, down, mine}; entities add posts/uploads/instantiations).
  async surround (ref, limit = 10) {
    const { data } = await api.get('/refs/surround', { params: { ref, limit } })
    return data
  },

  // MANY elements' labels in one read (2026-10-18, the mini family's label
  // strip) — `{ labels: { [address]: rows | null } }`, keyed by the
  // addresses as sent; ≤60 per call. Callers go through
  // `utils/elementLabels.js`, which batches and caches.
  async labels (addresses) {
    const { data } = await api.get('/refs/labels', { params: { addresses: addresses.join(',') } })
    return data
  },
  // The second labeling section's verdict (2026-12-04): a suggestion id
  // names its element (a node or a post). Owner identity only.
  // THE INNER TIER (2026-12-04): move one private label on one element to
  // its official field (its public twin is attached), or take it off.
  async promoteInnerLabel (ref, labelId) {
    const { data } = await api.post('/refs/inner-labels/promote', { ref, labelId })
    return data
  },
  async detachInnerLabel (ref, labelId) {
    const { data } = await api.post('/refs/inner-labels/detach', { ref, labelId })
    return data
  },
  async decideLabelSuggestion (sid, accept) {
    const { data } = await api.post(`/refs/label-suggestions/${sid}/${accept ? 'accept' : 'discard'}`)
    return data
  },

  // THREADS (2026-10-07) — comments + forks of ANY element, read off the
  // one chain path the server's holder rule picks (threadService). Paged:
  // { total, offset, limit, order, supported, items }. Comment items are
  // comment cards (`kind: 'skeletons'`);
  // fork items are cards for skeleton forks, ref summaries for node and
  // label forks.
  async comments (ref, { limit = 20, offset = 0 } = {}) {
    const { data } = await api.get('/refs/comments', { params: { ref, limit, offset } })
    return data
  },

  async forks (ref, { limit = 20, offset = 0 } = {}) {
    const { data } = await api.get('/refs/forks', { params: { ref, limit, offset } })
    return data
  },

  // WHAT AN ELEMENT HOLDS (2026-11-02) — the elements referenced INSIDE
  // one element (a post's body refs and media, a board's leaves, a path's
  // members, a link's target), paged: { supported, total, offset, limit,
  // truncated, items: [summary + address + via (+ slot, position)] }.
  // Unreadable entries are locked stubs.
  async references (ref, { limit = 20, offset = 0 } = {}) {
    const { data } = await api.get('/refs/references', { params: { ref, limit, offset } })
    return data
  },

  // A comment on any element that takes them (posts, comments, nodes,
  // skeletons, paths, labels, links) — 400 40007 for kinds that do not.
  async commentOn (ref, payload) {
    const { data } = await api.post('/refs/comment', { ref, ...payload })
    return data
  }
}
