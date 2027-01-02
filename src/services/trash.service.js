import api from './api'

// Trash bins (2026-12-14) — api/services/trashService.js, docs/concepts/trash.md.
// Nothing is erased here: an element is THROWN into a bin, hidden from then
// on, and restored or moved from the Trash section of the identity window.
// A throw or a restore writes a receipt, a moment and a history entry before
// it answers: slower than a read, so these wait longer than the client's 10 s.
const SLOW = { timeout: 30000 }

export const trashService = {
  // { bins: [{ id, name, path, parent, root, items }], bin, items: [...], total }
  async list (params = {}) {
    const { data } = await api.get('/trash', { params })
    return data
  },
  // ref: 'kind/hash' or { kind, id } → { trashed, erased?, item? } — `item`
  // only for its owner
  async state (ref) {
    const { data } = await api.get('/trash/state', { params: { ref } })
    return data
  },
  // target: 'kind/hash' or { kind, id } → { thrown, item, also }
  async throwAway (target, { bin = null, via = 'dashboard' } = {}) {
    const { data } = await api.post('/trash', { target, bin, via }, SLOW)
    return data
  },
  async move (item, bin) {
    const { data } = await api.post('/trash/move', { item, bin }, SLOW)
    return data
  },
  async restore (item) {
    const { data } = await api.post('/trash/restore', { item }, SLOW)
    return data
  },
  // Erase for good, from inside a bin (data.erase). → { erased, elements, bytes, tombstones }
  async erase (item) {
    const { data } = await api.delete(`/trash/items/${item}`)
    return data
  },
  // Everything in a bin and the bins inside it. → { erased, elements, bytes, refused }
  async eraseBin (id) {
    const { data } = await api.delete(`/trash/bins/${id}`)
    return data
  },
  async createBin (name, parent = null) {
    const { data } = await api.post('/trash/bins', { name, parent }, SLOW)
    return data
  },
  async updateBin (id, patch) {
    const { data } = await api.put(`/trash/bins/${id}`, patch)
    return data
  }
}
