import api from './api'

// The person's own Anthropic API key (api/doc/api/agentKey.md). The key is an
// argument of `save` and nothing here keeps it. An axios error carries the
// request body, so a caller must never store the error of `save`: `plain`
// takes out the only parts worth keeping.
const plain = (e) => ({ status: e?.response?.status || 0, code: Number(e?.response?.data?.error?.code) || 0 })

let _open = null // is saving open here? asked at most once a page load

export const agentKeyService = {
  async get () {
    const { data } = await api.get('/identity/agent-key')
    return data.key
  },

  // → { key: state } or { error: { status, code } }
  async save (body) {
    try {
      const { data } = await api.put('/identity/agent-key', body, { timeout: 30000 }) // Anthropic is asked first
      return { key: data.key }
    } catch (e) { return { error: plain(e) } }
  },

  async remove () {
    const { data } = await api.delete('/identity/agent-key')
    return data.key
  },

  // Reading works whether or not the server takes new keys, so it cannot
  // tell. An empty PUT can, and stores nothing: 404 while saving is closed,
  // 400 (neither field) while it is open.
  async savingOpen () {
    if (_open === null) {
      const { error } = await this.save({})
      if (!error || error.status === 400) _open = true
      else if (error.status === 404 || error.status === 403) _open = false
      else return false // no answer: ask again next time
    }
    return _open
  }
}
