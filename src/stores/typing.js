import { defineStore } from 'pinia'
import api from 'src/services/api'
import { ENTITY_REF } from 'src/utils/typingFields'

// The typing recorder's state (docs/concepts/typing.md § 8.2, § 9.7, § 9.8).
//
// Nothing here is kept on the device: whether the acting entity has been
// told (`noticed`), whether its recorder is on and the `state_ref` every
// block is posted under all come from GET /typing/state at boot and after
// every identity switch. The recorder itself (composables/
// useTypingRecorder.js) reads `recording` and `stateRef`; the header's typing
// chip and its panel (components/typing/stack/) and the first-run notice
// (components/typing/recorder/) read the rest.

// TYPING_RECORDER is build-time config (quasar.config.js): 'on' or 'off'.
// A build that does not define it does not record.
export const TYPING_FLAG = process.env.TYPING_RECORDER === 'on'

// What the recorder has to do around a switch; set by the composable so
// this store does not import it.
const hooks = { beforeOff: null, afterOn: null }
export const setTypingStoreHooks = (h) => Object.assign(hooks, h)

export const useTypingStore = defineStore('typing', {
  state: () => ({
    flag: TYPING_FLAG,
    // the acting entity as the door names it, `entities/<hash>`; null until
    // the boot (or a switch) has asked who is acting
    entity: null,
    // every identity of the signed-in account, as refs (the queue's boot rule)
    identities: [],
    loaded: false, // GET /typing/state has answered for `entity`
    on: true,
    noticed: false,
    stateRef: null,
    since: null,
    busy: false, // a PUT is in flight
    error: null,
    noticeDismissed: false, // closed without an answer: back at the next boot
    queued: 0, // closed blocks of the acting entity waiting for the door
    dropped: 0 // blocks the door refused for good, this session
  }),

  getters: {
    // Recording happens only with all of this true (§ 7 rule 6).
    recording: (s) => s.flag && !!s.entity && s.loaded && s.noticed && s.on && !!s.stateRef,
    // The chip's three faces (§ 9.7).
    face: (s) => (!s.loaded || !s.noticed ? 'waiting' : s.on ? 'on' : 'off'),
    showNotice: (s) => s.flag && !!s.entity && s.loaded && !s.noticed && !s.noticeDismissed
  },

  actions: {
    _apply (data) {
      this.on = data.on !== false
      this.noticed = !!data.noticed
      this.stateRef = data.state_ref || null
      this.since = data.since || null
      this.loaded = true
      this.error = null
    },

    // Who is acting, by its hash. `hint` is the `path` of the stored user
    // object, written beside the token by every login and switch: when it is
    // there the recorder does not wait for the request below. The request
    // still runs, for every identity of the account (the queue's boot rule),
    // and its `acting` row wins over the hint.
    adoptEntity (ref) {
      if (!ENTITY_REF.test(ref || '') || this.entity === ref) return
      this.entity = ref
      this.loaded = false
    },

    async identify () {
      const { data } = await api.get('/identity/authorables')
      const rows = Array.isArray(data?.authorables) ? data.authorables : []
      this.identities = rows.map((r) => r.path).filter((p) => typeof p === 'string' && ENTITY_REF.test(p))
      const acting = rows.find((r) => r.acting)
      const ref = acting && ENTITY_REF.test(acting.path || '') ? acting.path : null
      if (ref !== this.entity) {
        this.entity = ref
        this.loaded = false
      }
      return this.entity
    },

    // GET never writes and never mints the log (§ 8.2).
    async load () {
      if (!this.flag || !this.entity) return false
      const entity = this.entity
      try {
        const { data } = await api.get('/typing/state')
        if (this.entity !== entity) return false // switched while asking
        if (!data?.success) throw new Error('typing state unreadable')
        this._apply(data)
        return true
      } catch (e) {
        if (this.entity === entity) {
          this.loaded = false
          this.error = e?.response?.data?.error?.message || e?.message || 'typing state unreadable'
        }
        return false
      }
    },

    // PUT /typing/state. The entity's first one mints its log, which is the
    // record that the notice was answered. Switching off closes and posts
    // the open blocks first: they were typed while on, under the state_ref
    // they name.
    async set (on) {
      if (!this.flag || !this.entity || this.busy) return false
      const entity = this.entity
      this.busy = true
      try {
        if (!on && this.recording && hooks.beforeOff) hooks.beforeOff()
        const { data } = await api.put('/typing/state', { on: !!on })
        if (this.entity !== entity) return false
        if (!data?.success) throw new Error('typing state not written')
        const was = this.recording
        this._apply(data)
        if (!was && this.recording && hooks.afterOn) hooks.afterOn()
        return true
      } catch (e) {
        this.error = e?.response?.data?.error?.message || e?.message || 'typing state not written'
        return false
      } finally {
        this.busy = false
      }
    },

    toggle () { return this.set(!this.on) },

    // The notice's two buttons (§ 9.8).
    answer (on) { return this.set(on) },
    dismissNotice () { this.noticeDismissed = true },
    reopenNotice () { this.noticeDismissed = false },

    // The acting entity is about to change, or the session to end.
    forget () {
      this.entity = null
      this.loaded = false
      this.noticed = false
      this.stateRef = null
      this.since = null
      this.noticeDismissed = false
      this.queued = 0
    }
  }
})
