import { defineStore } from 'pinia'
import { watch, effectScope } from 'vue'
import { nodeService } from 'src/services/node.service'
import { useEventsStore } from 'src/stores/events'

// TRANSCRIPTS (2026-12-06) — the client end of the transcription loop
// (api/services/transcriptService.js). A recorder OFFERS a transcript for
// the take it just kept; nothing is asked until the person says yes. An
// accepted offer waits for `transcript.ready` on the push spine (or the
// poll net), then shows the transcript's node and what hearing it cost.
// Session memory only, like the label tray beside it.
const POLL_MS = 6 * 1000
const WAIT_MS = 20 * 60 * 1000

// Detached scope: a watch owned by a component dies with it (the label
// tray's 2026-10-14 lesson).
const pushScope = effectScope(true)

export const useTranscriptsStore = defineStore('transcripts', {
  state: () => ({
    // nodeId → { id, path, icon, state, since, away, error, transcription }
    //   state: offer | waiting | done | failed
    byNode: {},
    order: [], // newest first
    _listening: false,
    _poll: null
  }),

  getters: {
    entriesFor: (state) => (ids) => {
      const want = ids ? new Set(ids.map(Number)) : null
      return state.order.filter((id) => !want || want.has(id)).map((id) => state.byNode[id]).filter(Boolean)
    }
  },

  actions: {
    listen () {
      if (this._listening) return
      this._listening = true
      const events = useEventsStore()
      pushScope.run(() => watch(() => events.lastEvent, (ev) => {
        if (!ev || ev.kind !== 'transcript.ready') return
        const id = Number(ev.meta?.node_id)
        if (this.byNode[id]) this.refresh(id)
      }))
    },

    // A take was kept: offer its transcript. Asks nothing.
    offer (nodes, icon = 'mic') {
      for (const n of nodes || []) {
        const id = Number(n?.id)
        if (!id || this.byNode[id]) continue
        this.byNode[id] = { id, path: n.path, icon, state: 'offer', since: 0, away: false, error: null, transcription: null }
        this.order = [id, ...this.order.filter((x) => x !== id)].slice(0, 24)
      }
    },

    decline (id) {
      delete this.byNode[id]
      this.order = this.order.filter((x) => x !== id)
    },

    async accept (id) {
      const e = this.byNode[id]
      if (!e || e.state === 'waiting') return
      this.listen()
      e.state = 'waiting'
      e.error = null
      e.since = Date.now()
      try {
        const r = await nodeService.requestTranscript(id)
        e.away = r.transcriber === 'away'
        if (r.status === 'done') return this.refresh(id)
      } catch (err) {
        const body = err?.response?.data
        e.state = 'failed'
        e.error = body?.transcriber === 'off' ? 'off' : 'request'
        return
      }
      this._armPoll()
    },

    async refresh (id) {
      const e = this.byNode[id]
      if (!e) return
      try {
        const r = await nodeService.transcript(id)
        e.away = r.transcriber === 'away' && r.status === 'queued'
        if (r.status === 'done' && r.transcription) {
          e.transcription = r.transcription
          e.state = 'done'
        } else if (r.status === 'failed') {
          e.state = 'failed'
          e.error = r.error || 'failed'
        }
      } catch (_) { /* the poll net tries again */ }
      if (e.state === 'waiting' && !e.away && Date.now() - e.since > WAIT_MS) {
        e.state = 'failed'
        e.error = 'timeout'
      }
    },

    _armPoll () {
      if (this._poll) return
      this._poll = setInterval(() => {
        const waiting = this.order.filter((id) => this.byNode[id]?.state === 'waiting')
        if (!waiting.length) { clearInterval(this._poll); this._poll = null; return }
        for (const id of waiting) this.refresh(id)
      }, POLL_MS)
    }
  }
})
