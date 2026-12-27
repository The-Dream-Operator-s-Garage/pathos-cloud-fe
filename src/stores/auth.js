import { defineStore } from 'pinia'
import { authService } from 'src/services/auth.service'
import { useTypingRecorder } from 'src/composables/useTypingRecorder'
import { sessionToken } from 'src/utils/session'

// The typing recorder's two hooks (docs/concepts/typing.md § 9.5.7, § 9.6):
// the open blocks close under the entity that typed them and its queue gets
// up to three seconds BEFORE the session changes hands. Neither may stop a
// switch or a logout.
const typingHook = async (name) => {
  try { await useTypingRecorder()[name]() } catch (_) { /* never in the way */ }
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: authService.getUser(),
    token: sessionToken(),
    systemStatus: null
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
    entityId: (state) => state.user?.id || null,
    // The free trial's hosted ghost (2026-12-27, utils/session.js): a
    // temporary visitor with a closed grant set and no login.
    isGhost: (state) => !!state.user?.ghost,
    // Does the session hold a grant word? A real login answers true (its
    // limits are the API's to state); a ghost answers from its mint.
    may: (state) => (word) => !state.user?.ghost || (state.user.grants || []).includes(word),
    // The login identity — never changes across identity switches.
    rootEntityId: (state) => state.user?.root_entity_id || state.user?.id || null,
    // True while acting as an alter-ego rather than the root identity.
    isActingAsAlterEgo: (state) =>
      !!state.user?.root_entity_id && state.user.id !== state.user.root_entity_id
  },

  actions: {
    async login (username, password) {
      const result = await authService.login(username, password)
      if (result.success) {
        this.token = result.token
        this.user = result.entity
      }
      return result
    },

    async register (secret, username, password) {
      const result = await authService.register(secret, username, password)
      if (result.success) {
        this.token = result.token
        this.user = result.entity
      }
      return result
    },

    // Password recovery via the invite chain (Thread H): redeem a reset
    // secret minted by your inviter — a success logs this device in.
    async recover (secret, username, newPassword) {
      const result = await authService.resetPassword(secret, username, newPassword)
      if (result.success) {
        this.token = result.token
        this.user = result.entity
      }
      return result
    },

    // Sign in with Google (S4, 2026-11-01): the auth page redeems the
    // one-shot ticket the API's callback put in the URL — a success logs
    // this device in exactly like a password login (session method google).
    async googleLogin (ticket) {
      const result = await authService.googleLogin(ticket)
      if (result.success && result.kind === 'ghost') this.adoptSession() // a guest kept with Google (free trial T12)
      else if (result.success) {
        this.token = result.token
        this.user = result.entity
      }
      return result
    },

    // Internal log-in: act as an alter-ego (or return to the root identity).
    // The API re-issues the JWT; everything downstream (makers, feeds,
    // profile links) reads the new acting identity from this store.
    async switchIdentity (entityId) {
      await typingHook('beforeIdentityChange')
      const result = await authService.switchIdentity(entityId)
      if (result.success) {
        this.token = result.token
        this.user = result.entity
      }
      return result
    },

    // The state is NOT nulled here any more (2026-11-08): the service ends
    // in a reload, which discards it whole — nulling it first would only
    // re-render the still-mounted shell against a missing user for the
    // moment the revoke takes.
    // The recorder goes first: its wait, then the whole typing queue is
    // deleted (unsent keystrokes do not outlive the session).
    async logout () {
      await typingHook('beforeLogout')
      return authService.logout()
    },

    // The router guard minted a hosted ghost AFTER this store was created
    // (a boot file reads it first): take the session it stored.
    adoptSession () {
      this.token = sessionToken()
      this.user = authService.getUser()
    },

    async fetchStatus () {
      const result = await authService.getStatus()
      this.systemStatus = result.status
      return result
    }
  }
})
