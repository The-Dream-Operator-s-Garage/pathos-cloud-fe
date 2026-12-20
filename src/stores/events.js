import { defineStore } from 'pinia'
import api from 'src/services/api'
import { eventService } from 'src/services/event.service'

// The push spine's client end (Thread A, 2026-07-29): ONE EventSource for
// the whole app, owned here. MainLayout connects it after login; surfaces
// react by watching `lastEvent` (ChatDock live-appends its open
// conversation) and `unreadCount` (the NavigationBar badge).
//
// Reconnection is OURS, not EventSource's: the stream URL carries a
// short-lived token, so the browser's automatic retry would replay an
// expired credential forever. On error we close, wait, mint a fresh token
// and reconnect — passing the last seen event id so the server replays
// what the gap missed (same contract as the browser's Last-Event-ID).
//
// A stream is a connection the server can only afford a few of
// (api/services/eventStreamGate.js, 2026-12-20): a login keeps its two
// newest, and the server tells an older tab's stream to `yield`. A
// yielded tab STANDS BY: it keeps the badge fresh by polling and takes a
// stream again only when it is looked at (visible or focused), which in
// turn makes another tab yield. A tab nobody is looking at never
// reconnects by itself, so tabs do not fight over the places.
const RECONNECT_MS = 4000
const RECONNECT_MAX_MS = 60000
const STANDBY_POLL_MS = 30000

export const useEventsStore = defineStore('events', {
  state: () => ({
    connected: false,
    // true while this tab has given its stream up and waits to be looked at
    standby: false,
    unreadCount: 0,
    // The most recent PUSHED event — a signal surface, not a log: every
    // arrival replaces it, and watchers react to the change.
    lastEvent: null,
    lastEventId: null,
    _source: null,
    _retryTimer: null,
    _retryMs: RECONNECT_MS,
    _pollTimer: null,
    _wake: null
  }),

  actions: {
    async connect () {
      if (this._source || !localStorage.getItem('pathos_token')) return
      this._watchAttention()
      let token = null
      try {
        const r = await eventService.token()
        token = r.token
      } catch (_) {
        this._scheduleReconnect()
        return
      }
      if (this._source) return

      const base = api.defaults.baseURL.replace(/\/$/, '')
      let url = `${base}/events/stream?t=${encodeURIComponent(token)}`
      if (this.lastEventId != null) url += `&lastEventId=${this.lastEventId}`

      const source = new EventSource(url)
      this._source = source
      source.onopen = () => {
        this.connected = true
        this.standby = false
        this._retryMs = RECONNECT_MS
        this._poll(false)
      }
      source.onmessage = (e) => {
        try {
          const payload = JSON.parse(e.data)
          this.lastEventId = payload.id
          if (!payload.read_at) this.unreadCount += 1
          this.lastEvent = payload
        } catch (_) { /* heartbeats and comments never reach onmessage */ }
      }
      // a newer tab of this login took the place: stand by until looked at
      source.addEventListener('yield', () => this._standBy())
      source.onerror = () => {
        this._drop()
        // a hidden tab does not queue for a place it is not using
        if (typeof document !== 'undefined' && document.hidden) this._standBy()
        else this._scheduleReconnect()
      }

      this.refreshUnread()
    },

    // Close the stream but keep the cursor, so the next one replays the gap.
    _drop () {
      clearTimeout(this._retryTimer)
      this._retryTimer = null
      if (this._source) this._source.close()
      this._source = null
      this.connected = false
    },

    _standBy () {
      this._drop()
      this.standby = true
      this._poll(true)
    },

    // The badge's net while no stream is open.
    _poll (on) {
      clearInterval(this._pollTimer)
      this._pollTimer = on ? setInterval(() => this.refreshUnread(), STANDBY_POLL_MS) : null
    },

    // The server refuses when its places are full (503): ask less and less
    // often, and keep the badge fresh meanwhile.
    _scheduleReconnect () {
      clearTimeout(this._retryTimer)
      this._retryTimer = setTimeout(() => this.connect(), this._retryMs)
      this._retryMs = Math.min(this._retryMs * 2, RECONNECT_MAX_MS)
      if (!this._pollTimer) this._poll(true)
    },

    // Being looked at is what earns a stream back.
    _watchAttention () {
      if (this._wake || typeof window === 'undefined') return
      this._wake = () => {
        if (document.hidden || this._source || !this.standby) return
        this.standby = false
        this._retryMs = RECONNECT_MS
        this.connect()
      }
      document.addEventListener('visibilitychange', this._wake)
      window.addEventListener('focus', this._wake)
    },

    disconnect ({ keepCursor = false } = {}) {
      this._drop()
      this._poll(false)
      this.standby = false
      this._retryMs = RECONNECT_MS
      if (this._wake) {
        document.removeEventListener('visibilitychange', this._wake)
        window.removeEventListener('focus', this._wake)
        this._wake = null
      }
      if (!keepCursor) this.lastEventId = null
    },

    async refreshUnread () {
      try {
        const r = await eventService.list({ unread: 1, limit: 1 })
        if (r.success) this.unreadCount = r.unread_count
      } catch (_) { /* badge keeps its last count */ }
    },

    // Ack specific events (the targeted form ChatDock uses for the open
    // conversation's arrivals).
    async ack (ids) {
      if (!ids?.length) return
      try {
        const r = await eventService.ack({ ids })
        if (r.success) await this.refreshUnread()
      } catch (_) { /* stays unread */ }
    },

    // Ack EVERYTHING unread — the badge's coarse v1 semantics: opening the
    // chat dock marks the queue seen (every current kind lands in a chat
    // surface or a poll band the dock shows).
    async ackAll () {
      try {
        const r = await eventService.ack({})
        if (r.success) this.unreadCount = 0
      } catch (_) { /* stays unread */ }
    }
  }
})
