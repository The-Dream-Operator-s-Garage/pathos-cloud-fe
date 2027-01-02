import api from './api'

// Conversations (chat feature, 2026-07): CHAT skeletons + MESSAGE
// instances, access-doctrine native. See docs/concepts/chat.md.
export const chatService = {
  // → { chats: [{ id, path, members[], last, message_count, unread }] } —
  // latest activity first. The two counts feed the footer's chat strip.
  async list () {
    const { data } = await api.get('/chats')
    return data
  },

  // Find-or-create the conversation with these other entities.
  async open (memberIds) {
    const { data } = await api.post('/chats', { memberIds })
    return data
  },

  // → { chat, members[], items[], has_more, send_gate } oldest → newest: the
  // newest `limit` items, or with `before` (an item's link_id) the newest
  // `limit` of those older than it. `has_more`: older ones exist.
  // Reading tells the others "seen"; `mark: false` reads without saying so.
  async feed (chatId, limit = 100, before = null, { mark = true } = {}) {
    const { data } = await api.get(`/chats/${chatId}/feed`, { params: { limit, ...(before ? { before } : {}), ...(mark ? {} : { mark: 0 }) } })
    return data
  },

  // → { chat, members[], shares[] } — the channel contract (Thread K):
  // who-sees-what derived from recorded state, never prose.
  async contract (chatId) {
    const { data } = await api.get(`/chats/${chatId}/contract`)
    return data
  },

  // Send; `shareRefs` = refs the sender shares with the conversation.
  // `typing` ({ stream }) names the composer's typing stream; the door takes
  // the field and binds nothing — chat typing stays in the sender's log
  // (docs/concepts/typing.md § 6.1). `parent` = the address of the message
  // answered, `skeletons/<hash>`, one of this conversation.
  async send (chatId, content, shareRefs = [], typing = null, { parent = null } = {}) {
    const { data } = await api.post(`/chats/${chatId}/messages`, {
      content,
      shareRefs,
      ...(typing?.stream ? { typing: { stream: typing.stream } } : {}),
      ...(parent ? { parent } : {})
    })
    return data
  },

  // Rewrite a message of the acting seat's own → { message }. `shareRefs` as
  // in `send`; who already had the message goes on having it.
  async edit (chatId, messageId, content, shareRefs = []) {
    const { data } = await api.patch(`/chats/${chatId}/messages/${messageId}`, { content, shareRefs })
    return data
  },

  // Attention receipts (Thread G stage 2, 2026-07-31): consent states +
  // (only while EVERY seat consents) who attended each shared ref since
  // the mutual window opened. Symmetric, per-chat, revocable.
  async attention (chatId) {
    const { data } = await api.get(`/chats/${chatId}/attention`)
    return data
  },

  async setAttention (chatId, enabled) {
    const { data } = await api.post(`/chats/${chatId}/attention`, { enabled })
    return data
  },

  // Consent gate (2026-07): answer your own seat. A reply also accepts.
  async accept (chatId) {
    const { data } = await api.post(`/chats/${chatId}/accept`)
    return data
  },

  async decline (chatId) {
    const { data } = await api.post(`/chats/${chatId}/decline`)
    return data
  }
}
