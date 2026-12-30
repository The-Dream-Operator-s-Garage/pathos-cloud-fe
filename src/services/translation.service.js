import api from './api'

// Translations of an element's text (api/doc/api/translation.md). The shared
// state, the polling and the errors live in composables/useTranslation.js:
// nothing else should call these four.
export const translationService = {
  // What there is and what one would cost; orders nothing.
  async summary ({ ref, lang, agent }) {
    const { data } = await api.get('/translations', { params: { ref, lang, ...(agent ? { agent } : {}) } })
    return data
  },

  // 200 with a finished one (free), 202 with an open order.
  async order ({ ref, lang, agent, pay }) {
    const { data } = await api.post('/translations', { ref, lang, agent, pay })
    return data
  },

  // One's own order.
  async one (id) {
    const { data } = await api.get(`/translations/${id}`)
    return data
  },

  // A finished one, for any reader of the very same text.
  async text (id) {
    const { data } = await api.get(`/translations/${id}/text`)
    return data
  }
}
