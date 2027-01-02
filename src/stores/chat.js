import { defineStore } from 'pinia'
import { useWindowsStore } from 'src/stores/windows'
import { useAuthStore } from 'src/stores/auth'
import { useEventsStore } from 'src/stores/events'
import { chatService } from 'src/services/chat.service'
import { eventService } from 'src/services/event.service'

// The chat dock's state: window flags (maker-pattern — flags live here,
// z-order in stores/windows.js), the open conversation, and one in-flight
// composer draft per acting seat and conversation (session + localStorage
// persisted so a half-typed message survives minimize/reload). Two identities
// of one person can sit in the same conversation: what one of them was writing
// is never offered to the other.
//
// ⭐ AND THE CONVERSATION LIST (2026-10-31) — `GET /chats`, latest first,
// with each chat's `message_count` + `unread`. It lived in ChatDock alone
// until the footer's chat strip (components/chat/ChatStrip.vue) began
// drawing the most recent faces with their counts while the window is shut,
// so the two surfaces read ONE list and a read in the window clears the
// strip's chip at once (`markRead`).

const STORAGE_KEY = 'pathos_chat'

// ── a conversation's feed, page by page ──
// A read answers the newest page. The pages above it that the reader loaded
// stay when the two still touch; when they do not, something lies between them
// that nobody read, and only the newest page is kept. `readTo` is the newest
// link of the last page READ (0 = none): a message of one's own, added to the
// list as it is sent, says nothing about what came before it.
const oldestLink = (items) => items.find((i) => i.link_id)?.link_id || null
export const newestLink = (items) => items.reduce((top, i) => Math.max(top, i.link_id || 0), 0)

export const feedTouches = (readTo, page) =>
  !readTo || !page.length || oldestLink(page) <= readTo

export function mergeFeed (held, heldMore, page, pageMore, readTo) {
  const edge = oldestLink(page)
  if (!pageMore || !edge || !readTo || !feedTouches(readTo, page)) return { items: page, hasMore: !!pageMore }
  const older = held.filter((i) => i.link_id && i.link_id < edge)
  return { items: [...older, ...page], hasMore: older.length ? heldMore : true }
}

// What one seat left in one conversation, a draft or unseen messages:
// `<seat>:<conversation>`; null while nobody is acting.
const draftKey = (chatId, seat = useAuthStore().entityId) => (seat && chatId != null ? `${seat}:${chatId}` : null)
const DRAFT_KEY_RE = /^\d+:\d+$/

// `loadChats`' one flight + whether a call landed during it.
let chatsFlight = null
let chatsAgain = false

export const useChatStore = defineStore('chat', {
  state: () => ({
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    activeChatId: null,
    // '<seat>:<chatId>' → composer text (draftFor / setDraft / clearDraft)
    drafts: {},
    // The window's reader stands at the end of the open conversation.
    readingEnd: true,
    // '<seat>:<chatId>' → true: messages arrived there below the reader, who
    // has not reached them since. Their events stay unread until then.
    unseen: {},
    loaded: false,
    // GET /chats, latest activity first (see the note above).
    chats: [],
    chatsLoaded: false
  }),

  getters: {
    // The window is up and showing a conversation — with its reader at the
    // end, the one chat whose unread is 0 whatever the last list said
    // (the server's watermark write lands just after the feed read).
    standing: (s) => s.isOpen && !s.isMinimized
  },

  actions: {
    load () {
      if (this.loaded) return
      this.loaded = true
      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
        if (saved && typeof saved === 'object') {
          this.activeChatId = saved.activeChatId ?? null
          // a draft that does not say whose it is belongs to nobody
          this.drafts = Object.fromEntries(Object.entries(saved.drafts || {})
            .filter(([key, text]) => DRAFT_KEY_RE.test(key) && typeof text === 'string'))
        }
      } catch (_) { /* fresh state */ }
    },

    persist () {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          activeChatId: this.activeChatId,
          drafts: this.drafts
        }))
      } catch (_) { /* storage blocked */ }
    },

    open () {
      this.load()
      this.isOpen = true
      this.isMinimized = false
      useWindowsStore().focus('chat')
    },

    close () {
      this.isOpen = false
      this.isMinimized = false
      this.isMaximized = false
      useWindowsStore().release('chat')
    },

    minimize () {
      this.isMinimized = true
      useWindowsStore().release('chat')
    },

    restore () {
      this.isMinimized = false
      useWindowsStore().focus('chat')
    },

    toggleMaximize () { this.isMaximized = !this.isMaximized },

    // Each of these writes the whole saved state, so it is read first: a face
    // on the strip can name a conversation before the window ever opened.
    setActive (chatId) {
      this.load()
      this.activeChatId = chatId
      this.persist()
    },

    // ONE flight at a time: a call landing mid-flight asks for exactly one
    // more pass after it, so the dock's refresh and the strip's never stack
    // up requests and the last word is always the newest list. A list asked
    // for by another identity is not this one's: it is asked for again.
    async loadChats () {
      if (chatsFlight) { chatsAgain = true; return chatsFlight }
      chatsFlight = (async () => {
        do {
          chatsAgain = false
          const seat = useAuthStore().entityId
          try {
            const r = await chatService.list()
            if (useAuthStore().entityId !== seat) chatsAgain = true
            else if (r.success) {
              this.chats = (r.chats || []).map((c) => (
                this.standing && this.readingEnd && c.id === this.activeChatId ? { ...c, unread: 0 } : c))
            }
          } catch (_) { if (useAuthStore().entityId !== seat) chatsAgain = true /* else keep the last list */ }
        } while (chatsAgain)
        this.chatsLoaded = true
        chatsFlight = null
      })()
      return chatsFlight
    },

    // A conversation just read in the window — its chip clears now, not on
    // the next list.
    markRead (chatId) {
      const c = this.chats.find((x) => x.id === chatId)
      if (c && c.unread) c.unread = 0
    },

    leaveUnseen (chatId) {
      const key = draftKey(chatId)
      if (key) this.unseen[key] = true
    },

    // The reader reached the end: the events of what they had left below.
    reachUnseen (chatId) {
      const key = draftKey(chatId)
      if (!this.unseen[key]) return
      delete this.unseen[key]
      this.ackWhere((e) => e.kind === 'chat.message' && e.meta?.chat_id === chatId)
    },

    // The window was raised: every unread event counts as seen, except the
    // messages somebody left below them in a conversation.
    async ackRaised () {
      const held = Object.keys(this.unseen).map((key) => Number(key.split(':')[1]))
      if (!held.length) return useEventsStore().ackAll()
      return this.ackWhere((e) => !(e.kind === 'chat.message' && held.includes(e.meta?.chat_id)))
    },

    // The door lists the newest 200 at most; a full list is followed by
    // another, unless the last answer moved nothing.
    async ackWhere (test) {
      try {
        for (let last = null; ;) {
          const r = await eventService.list({ unread: 1, limit: 200 })
          const ids = (r.events || []).filter(test).map((e) => e.id)
          if (!ids.length || ids[0] === last) return
          last = ids[0]
          await useEventsStore().ack(ids)
          if (r.events.length < 200) return
        }
      } catch (_) { /* stays unread */ }
    },

    // The acting seat's draft, unless another seat is named.
    draftFor (chatId, seat) {
      return this.drafts[draftKey(chatId, seat)] || ''
    },

    setDraft (chatId, text, seat) {
      const key = draftKey(chatId, seat)
      if (!key) return
      this.load()
      this.drafts[key] = text
      this.persist()
    },

    clearDraft (chatId, seat) {
      this.load()
      delete this.drafts[draftKey(chatId, seat)]
      this.persist()
    }
  }
})
