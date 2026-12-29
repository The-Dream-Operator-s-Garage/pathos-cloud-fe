import api from './api'

// Access doctrine (2026-07): content is private by default; public = the
// pioneer on the element's ACCESS path. See docs/concepts/access.md.
export const accessService = {
  // → { gated, public, canRead, owner_id, canManage, entries[] }
  async status (ref) {
    const { data } = await api.get('/access/status', { params: { ref } })
    return data
  },

  // Owner-only: append `entityId` to the element's ACCESS path.
  async grant (ref, entityId) {
    const { data } = await api.post('/access/grant', { ref, entityId })
    return data
  },

  // Owner-only: remove `entityId` from the element's audience (mirror
  // rows only — the on-chain ACCESS link stays as history).
  async revoke (ref, entityId) {
    const { data } = await api.post('/access/revoke', { ref, entityId })
    return data
  },

  // Grant-the-pioneer batch → the elements become public.
  async publish (refs) {
    const { data } = await api.post('/access/publish', { refs })
    return data
  },

  // The twin of publish: each element, every version of its own words, and
  // the notes and files nothing else public shows. `dryRun` writes nothing.
  // → { results: [{ ref, success, unpublished, closed[], kept[] }] };
  // publishing [ref, ...closed] puts it all back.
  async unpublish (refs, { dryRun = false } = {}) {
    const { data } = await api.post('/access/unpublish', { refs, dryRun })
    return data
  },

  // The caller's own posts a stranger can read (a root: its identities' too).
  // → { items: [{ id, address, title, excerpt, owner_id, owner, comment, created_at }], total }
  async mine (params = {}) {
    const { data } = await api.get('/access/public', { params })
    return data
  },

  // The pre-publish reference tree of a draft body (or an existing ref).
  // → { tree: [{ address, kind, hash, id, summary, owned, public, gated, children[] }] }
  async tree ({ content = null, ref = null } = {}) {
    const { data } = await api.post('/access/tree', content != null ? { content } : { ref })
    return data
  },

  // Ask the element's owner for access (lands as a chat message + poll —
  // the request channel ships with the chat layer).
  async request (ref, message) {
    const { data } = await api.post('/access/request', { ref, message })
    return data
  }
}
