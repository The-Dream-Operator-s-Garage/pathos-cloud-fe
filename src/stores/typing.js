import { defineStore } from 'pinia'
import api from 'src/services/api'
import { ENTITY_REF } from 'src/utils/typingFields'
import { errorText, t } from 'src/i18n'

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
// `tell(on)` passes a switch to the other tabs of this browser.
const hooks = { beforeOff: null, afterOn: null, tell: null }
export const setTypingStoreHooks = (h) => Object.assign(hooks, h)

// § 17.3 — a device-kept recorder's own answer to the notice and the switch,
// per entity (a ghost's entity ends with the ghost; the key is then stale
// and harmless).
const DEVICE_KEY = 'pathos_typing_device:'
const deviceState = (entity) => {
  try { return JSON.parse(localStorage.getItem(DEVICE_KEY + entity) || 'null') || {} } catch (_) { return {} }
}

export const useTypingStore = defineStore('typing', {
  state: () => ({
    flag: TYPING_FLAG,
    // the acting entity as the door names it, `entities/<hash>`; null until
    // the boot (or a switch) has asked who is acting
    entity: null,
    // every identity of the signed-in account, as refs (the queue's boot rule)
    identities: [],
    loaded: false, // GET /typing/state has answered for `entity`
    // § 17.3 — `store: "device"` (a hosted ghost): the notice and the switch
    // are the browser's own, closed blocks stay in the queue and are never
    // posted; the typing piece asks POST /typing/report for a verdict.
    device: false,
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
    recording: (s) => s.flag && !!s.entity && s.loaded && s.noticed && s.on && (!!s.stateRef || s.device),
    // The chip's three faces (§ 9.7).
    face: (s) => (!s.loaded || !s.noticed ? 'waiting' : s.on ? 'on' : 'off'),
    showNotice: (s) => s.flag && !!s.entity && s.loaded && !s.noticed && !s.noticeDismissed
  },

  actions: {
    _apply (data) {
      this.device = data.store === 'device'
      if (this.device) {
        // The answer to the notice and the switch live in this browser.
        const kept = deviceState(this.entity)
        this.on = kept.on !== false
        this.noticed = !!kept.noticed
        this.stateRef = null
        this.since = kept.since || null
        this.loaded = true
        this.error = null
        return
      }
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
        if (!data?.success) throw new Error(t('common.typing.unreadable'))
        this._apply(data)
        return true
      } catch (e) {
        if (this.entity === entity) {
          this.loaded = false
          this.error = errorText(e, { fallback: e?.message || t('common.typing.unreadable') })
        }
        return false
      }
    },

    // PUT /typing/state. The entity's first one mints its log, which is the
    // record that the notice was answered. Switching off closes and posts
    // the open blocks first: they were typed while on, under the state_ref
    // they name.
    // OFF IS IMMEDIATE (§ 9.7): the store stops recording at the press, not
    // when the PUT answers, and the other tabs of this browser are told at
    // once. If the PUT fails the server still holds `on`: the state is read
    // again, and until it has been nothing is recorded.
    // § 17.3 — the device's own switch: no request, nothing minted.
    _setOnDevice (on) {
      const was = this.recording
      if (!on && was && hooks.beforeOff) hooks.beforeOff()
      const kept = { on: !!on, noticed: true, since: new Date().toISOString() }
      try { localStorage.setItem(DEVICE_KEY + this.entity, JSON.stringify(kept)) } catch (_) { /* refused: it holds for this page */ }
      this.on = kept.on
      this.noticed = true
      this.since = kept.since
      this.error = null
      if (!was && this.recording && hooks.afterOn) hooks.afterOn()
      if (hooks.tell) hooks.tell(this.on)
      return true
    },

    async set (on) {
      if (!this.flag || !this.entity || this.busy) return false
      if (this.device) return this._setOnDevice(on)
      const entity = this.entity
      this.busy = true
      try {
        if (!on) {
          if (this.recording && hooks.beforeOff) hooks.beforeOff()
          this.on = false
          if (hooks.tell) hooks.tell(false)
        }
        const was = this.recording
        const { data } = await api.put('/typing/state', { on: !!on })
        if (this.entity !== entity) return false
        if (!data?.success) throw new Error(t('common.typing.notWritten'))
        this._apply(data)
        if (!was && this.recording && hooks.afterOn) hooks.afterOn()
        if (hooks.tell) hooks.tell(this.on)
        return true
      } catch (e) {
        const message = errorText(e, { fallback: e?.message || t('common.typing.notWritten') })
        if (!on && this.entity === entity) {
          this.loaded = false
          await this.load()
          // back on by the server's word: what was typed meanwhile was not
          // watched, and no catch-up splice may explain it (§ 9.7)
          if (this.recording && hooks.afterOn) hooks.afterOn()
        }
        this.error = message
        return false
      } finally {
        this.busy = false
      }
    },

    // Another tab of this browser moved the switch (or answered the notice),
    // or this tab came back to the front: the state is read again. `on` is
    // what the other tab said; an off is taken at once, before the read.
    async sync (on) {
      if (!this.flag || !this.entity) return false
      if (on === false) {
        if (this.recording && hooks.beforeOff) hooks.beforeOff()
        this.on = false
      }
      if (this.busy) return false
      const was = this.recording
      const ok = await this.load()
      if (ok && !was && this.recording && hooks.afterOn) hooks.afterOn()
      return ok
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
