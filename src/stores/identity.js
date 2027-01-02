import { defineStore } from 'pinia'
import { isGhostSession } from 'src/utils/session'
import { useWindowsStore } from './windows'
import { useAuthStore } from './auth'
import { orgService } from 'src/services/org.service'
import { authService } from 'src/services/auth.service'
import { entityService } from 'src/services/entity.service'

// The identity window — the profile/organizations features RELOCATED OUT OF
// THE LEFT DRAWER (2026-08-31, user ask; the drawer itself is hidden the same
// day). Two surfaces read this store:
//   · IdentityChip — the full-bar-height section at the footer bar's very
//     left end (before the stack strip): face + name + acting-org line +
//     the badges the user chose to show. Clicking it toggles the window.
//   · IdentityDock — the expandable window rising from that seat, in the
//     platform's dock chrome on the QUASAR ORANGE colorway: profile card,
//     acting-as band, organizations list (with the put-on-the-mask switch),
//     and the badge wardrobe.
//
// The ORG DATA lives here rather than in either component because BOTH need
// it (the chip shows the acting org + shown badges; the window lists all),
// and one load should serve the pair. `load()` re-fetches on identity
// switches — the caller passes force after auth.switchIdentity resolves.
//
// BADGES are org-assigned role titles (`role_title` on the membership row —
// DATA, never labels). "Displayed if I want": `shownBadgeIds` is the set of
// membership ids whose badge the user wears on the bar chip, persisted per
// ROOT entity (masks share the root's wardrobe — the person chooses, not the
// seat) under `pathos_identity_badges`.
const BADGES_KEY = 'pathos_identity_badges'

function loadBadgePrefs () {
  try {
    const raw = JSON.parse(localStorage.getItem(BADGES_KEY))
    return raw && typeof raw === 'object' ? raw : {}
  } catch (_) { return {} }
}

export const useIdentityStore = defineStore('identity', {
  state: () => ({
    isOpen: false,
    // The window's yellow and green lights (2026-11-03) — parked as a tab on
    // the identity section / stretched from the rail to the bar. Session
    // state like `isOpen`, the creation docks' pair.
    isMinimized: false,
    isMaximized: false,
    spot: '',
    organizations: [],
    // DELEGATED READS (S3, 2026-10-31 — docs/concepts/access.md § Delegated
    // reads): the acting seat's live delegations, both directions. `given`
    // = whose reads this seat handed out (the window's "who can read
    // everything I own" list, with revoke); `received` = whose reads this
    // seat holds (an alter-ego delegates to its root at mint). Seat-strict
    // like the API: the lists move with every identity switch.
    delegations: { given: [], received: [] },
    delegationsLoaded: false,
    // STORAGE (S4, 2026-11-01 — docs/concepts/storage.md § Who stores): the
    // acting seat's storage facts for the window's Storage well — backend,
    // mode, the linked Google account, the usage line, the inherited-from
    // line, the org lock. Seat-strict like the API (an alter-ego shows its
    // own row or its root's); re-read on every open (a mirror pass moves
    // `last_sync_at` out-of-band).
    storage: null,
    storageLoaded: false,
    // KEYS (2026-11-02 — docs/plans/chrome-history-extension.md Part 7):
    // the capability keys of the acting seat and its alter-egos (the root
    // sees its Chrome alter-ego's), revoked ones included. Re-read on
    // every open — a key's `last_used_at` moves out-of-band.
    keys: [],
    keysLoaded: false,
    keyTranslate: false, // a `translate` key of this person would reach the agents
    keyAsk: false, // an `ask` key of this person would reach the agent inside an application
    loaded: false,
    loading: false,
    // { [rootEntityId]: [member_id, …] } — see BADGES_KEY above.
    badgePrefs: loadBadgePrefs()
  }),

  getters: {
    // The org whose seat the user currently occupies: a worn mask
    // (mask.acting) or — the ADMIN case — acting as the org entity itself.
    actingOrg (s) {
      const auth = useAuthStore()
      return s.organizations.find(
        (o) => o.mask?.acting || (auth.entityId && o.entity_id === auth.entityId)
      ) || null
    },

    // Every badge the orgs have given this root: one per membership that
    // carries a role title. `shown` rides along so the wardrobe renders in
    // one pass.
    // ⭐ 2026-09-22 PM: EVERY seat is a badge now (a seat with no title still
    // has a role — the glyph says which; `utils/roleBadges.js`), the row
    // carries `role` / `is_admin` / the org's `entity_id` so the chip can
    // draw the feed card's SEAT idiom (org face + role glyph), and an UNSET
    // wardrobe wears everything (user ask: "display the username and the
    // badges on the tiny square") — the eye toggles are opt-outs from a full
    // set, not opt-ins to an empty one.
    badges (s) {
      const ids = this.shownBadgeIds
      const shown = ids ? new Set(ids) : null
      return s.organizations
        .map((o) => ({
          id: o.member_id,
          title: o.role_title || null,
          role_title: o.role_title || null, // the shape `utils/roleBadges.js` reads (glyph + tooltip)
          role: o.role,
          is_admin: !!o.is_admin,
          org: { id: o.id, entity_id: o.entity_id, name: o.name, logo: o.logo },
          shown: shown ? shown.has(o.member_id) : true
        }))
    },

    // null = no preference saved for this root (everything is worn);
    // an array = exactly those membership ids.
    shownBadgeIds (s) {
      const auth = useAuthStore()
      const ids = s.badgePrefs[auth.rootEntityId]
      return Array.isArray(ids) ? ids : null
    },

    shownBadges () {
      return this.badges.filter((b) => b.shown)
    }
  },

  actions: {
    open () {
      this.isOpen = true
      this.isMinimized = false
      useWindowsStore().focus('identity')
      this.load()
      // Delegations move out-of-band (an alter-ego minted elsewhere delegates
      // to this seat at birth), so every open re-reads them even when the
      // orgs were loaded at mount and load() returns early.
      if (this.loaded) { this.loadDelegations(); this.loadStorage(); this.loadKeys() }
    },

    // Open on one section: its component scrolls itself into view when it is
    // drawn and clears `spot` (AgentKeyWell).
    openAt (spot) {
      this.spot = spot
      this.open()
    },

    close () {
      this.isOpen = false
      this.isMinimized = false
      this.isMaximized = false
      useWindowsStore().release('identity')
    },

    // The chip's three-step toggle (the creation docks'): shut → open,
    // parked → restore, standing → close.
    toggle () {
      if (!this.isOpen) this.open()
      else if (this.isMinimized) this.restore()
      else this.close()
    },

    minimize () {
      this.isMinimized = true
      useWindowsStore().release('identity')
    },
    restore () {
      this.isMinimized = false
      useWindowsStore().focus('identity')
    },
    toggleMaximize () { this.isMaximized = !this.isMaximized },

    // One fetch serves chip + window; force re-reads (identity switches,
    // membership changes). Fail-soft — an unauthenticated or offline chip
    // simply shows the face and name it already has.
    async load (force = false) {
      if (this.loading || (this.loaded && !force)) return
      // A hosted ghost has no organizations, keys, delegations or storage
      // choices to read (its grants refuse all four): nothing to load.
      if (isGhostSession()) { this.loaded = true; return }
      this.loading = true
      try {
        const r = await orgService.mine()
        if (r.success) this.organizations = r.organizations || []
        this.loaded = true
      } catch (_) { /* keep whatever we had */ }
      this.loading = false
      this.loadDelegations()
      this.loadStorage()
      this.loadKeys()
    },

    // ── Keys (capability secrets, 2026-11-02) ──────────────────────────
    async loadKeys () {
      if (isGhostSession()) return // refused to a hosted ghost; nothing to read
      try {
        const r = await authService.keys()
        if (r.success) { this.keys = r.keys || []; this.keyTranslate = !!r.translate; this.keyAsk = !!r.ask; this.keysLoaded = true }
      } catch (_) { /* a mask / agent seat answers 403 — the well says so */ }
    },

    async revokeKey (id) {
      const r = await authService.revokeKey(id)
      if (r.success) {
        this.keys = this.keys.map((k) => (k.id === id ? { ...k, revoked_at: r.revoked_at } : k))
      }
      return r
    },

    // THE PINS TOGGLE (2026-11-02): grant / take back a live key's `pin`
    // scope — the extension popup's Pin button pins pages onto THIS root's
    // pins only while its key carries it (keys minted before it lack it).
    async setKeyPins (id, on) {
      const r = await authService.setKeyScopes(id, on ? { add: ['pin'] } : { remove: ['pin'] })
      if (r.success) {
        this.keys = this.keys.map((k) => (k.id === id ? { ...k, scopes: r.key.scopes } : k))
      }
      return r
    },

    // NEW KEY → CHROME HISTORY (plan Part 7): the ROOT's alter-ego named
    // "Chrome" is found or minted (S3 writes its delegation to the root at
    // mint; it is born packed under a packed root and mirrored with the
    // root's Drive — E0), the switch mints a token for THAT seat, and the
    // key is minted with it on one request — the page keeps its own seat.
    // → { success, token (once), secret, skeleton, grant, alterEgo, created }
    async newChromeKey ({ label, profile = 'Default' } = {}) {
      const auth = useAuthStore()
      const root = auth.rootEntityId || auth.entityId
      const list = await entityService.alterEgos(root)
      // the ROOT's direct alter-egos (GET /entities/:id/alter-egos → { tree: { children } })
      let chrome = (list?.tree?.children || []).find((e) => e.type_id === 4 && e.display_name === 'Chrome')
      let created = false
      if (!chrome) {
        const made = await entityService.createAlterEgo(root, {
          name: 'Chrome',
          bio: 'Records the pages I visit in Chrome — the Garage extension\'s history upload.' // i18n-ok: saved on the entity
        })
        if (!made.success) return made
        chrome = made.entity
        created = true
      }
      const sw = await authService.switchToken(chrome.id)
      if (!sw.success || !sw.token) return sw
      const r = await authService.mintCapability({ purpose: 'chrome-history', label, profile }, sw.token)
      if (r.success) await this.loadKeys()
      return { ...r, alterEgo: { id: chrome.id, display_name: chrome.display_name || 'Chrome' }, created }
    },
    // An APP PUBLISH key (2026-11-16): minted as the CURRENT seat — no
    // switch token — so the app publishes onto this profile. Its one door is
    // POST /api/publish (one media file + a post embedding it).
    // → { success, token (once), secret, grant }
    async newPublishKey ({ label } = {}) {
      const r = await authService.mintCapability({ purpose: 'publish', label })
      if (r.success) await this.loadKeys()
      return r
    },
    // A TRANSLATE key: another install asks this one's agents for a text in
    // another language, paid from this person's DOG. Same shape as above.
    async newTranslateKey ({ label } = {}) {
      const r = await authService.mintCapability({ purpose: 'translate', label })
      if (r.success) await this.loadKeys()
      return r
    },
    // An ASK key: an application asks its agent here for this person. Same shape.
    async newAskKey ({ label } = {}) {
      const r = await authService.mintCapability({ purpose: 'ask', label })
      if (r.success) await this.loadKeys()
      return r
    },
    async loadStorage () {
      if (isGhostSession()) return // refused to a hosted ghost; nothing to read
      try {
        const r = await authService.storage()
        if (r.success) { this.storage = r.storage; this.storageLoaded = true }
      } catch (_) { /* keep whatever we had */ }
    },

    // Link Google Drive: the API mints the consent URL for THIS seat and the
    // browser goes there — the dance ends on /#/feed?gticket=…, which
    // MainLayout redeems (redeemGoogleLink) and reopens this window.
    async linkGoogle () {
      const r = await authService.googleLinkStart()
      if (r.success && r.url) window.location.assign(r.url)
      return r
    },

    async redeemGoogleLink (ticket) {
      const r = await authService.googleRedeemLink(ticket)
      if (r.success && r.storage) { this.storage = r.storage; this.storageLoaded = true }
      return r
    },

    async unlinkGoogle () {
      const r = await authService.googleUnlink()
      if (r.success && r.storage) this.storage = r.storage
      return r
    },

    // mirror ⇄ outsourced (free trial T13): the answer carries the new facts
    // when the pass ended within the door's wait
    async setStorageMode (mode) {
      const r = await authService.storageMode(mode)
      if (r.success && r.storage) this.storage = r.storage
      return r
    },

    async syncStorage () {
      const r = await authService.storageSync()
      if (r.success) await this.loadStorage()
      return r
    },

    // The delegations ride the same load (one open serves the window); a
    // failed read leaves the lists as they were — the well then says so.
    async loadDelegations () {
      if (isGhostSession()) return // refused to a hosted ghost; nothing to read
      try {
        const r = await authService.delegations()
        if (r.success) {
          this.delegations = { given: r.given || [], received: r.received || [] }
          this.delegationsLoaded = true
        }
      } catch (_) { /* keep whatever we had */ }
    },

    // Revoke = the row leaves the list on the server's word; the error
    // (a mandated record while a member) is the caller's to show.
    async revokeDelegation (id) {
      const r = await authService.revokeDelegation(id)
      if (r.success) {
        this.delegations = {
          given: this.delegations.given.filter((d) => d.id !== id),
          received: this.delegations.received.filter((d) => d.id !== id)
        }
      }
      return r
    },

    toggleBadge (memberId) {
      const auth = useAuthStore()
      const root = auth.rootEntityId
      if (!root) return
      // An unset wardrobe means "all worn": the first toggle starts from the
      // full set, so hiding one badge does not hide the rest.
      const saved = this.badgePrefs[root]
      const ids = new Set(Array.isArray(saved) ? saved : this.badges.map((b) => b.id))
      if (ids.has(memberId)) ids.delete(memberId)
      else ids.add(memberId)
      this.badgePrefs = { ...this.badgePrefs, [root]: [...ids] }
      try {
        localStorage.setItem(BADGES_KEY, JSON.stringify(this.badgePrefs))
      } catch (_) { /* storage blocked — the wardrobe won't survive reload */ }
    }
  }
})
