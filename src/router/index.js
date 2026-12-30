import { route } from 'quasar/wrappers'
import { createRouter, createWebHashHistory } from 'vue-router'
import routes from './routes'
import { useNavStore } from 'src/stores/navigation'
import { useAuthStore } from 'src/stores/auth'
import { realToken, sessionToken, isGhostSession, lapsedGoogleGhost } from 'src/utils/session'
import { rememberReturn, signInReturn, forgetReturn } from 'src/utils/signInReturn'
import { trialService } from 'src/services/trial.service'

const fetchPageCode = (to) => {
  for (const record of to.matched) {
    for (const load of Object.values(record.components || {})) {
      if (typeof load === 'function') Promise.resolve(load()).catch(() => {})
    }
  }
}

export default route(function () {
  const router = createRouter({
    history: createWebHashHistory(),
    routes
  })

  // ⭐ THE LANDING IS THE PLATFORM (2026-12-27, docs/plans/free-trial.md,
  // thread T6). A visitor with no credential asks for a hosted ghost before
  // the shell mounts (`trialService.ensureGhost`), and lands where they were
  // going. With the trial off the mint answers 404 and this is the guard it
  // always was: everyone without a token goes to /auth. A real login is
  // never replaced, and /auth stays open to a ghost (it is their way in).
  // Whoever is sent to /auth comes back to the page they asked for
  // (utils/signInReturn.js).
  router.beforeEach(async (to) => {
    if (realToken()) return to.path === '/auth' ? signInReturn() : true
    if (!to.meta.requiresAuth) return true
    const signIn = (query = {}) => {
      rememberReturn(to.fullPath)
      return { path: '/auth', query }
    }
    if (isGhostSession()) return to.meta.person ? signIn() : true
    // A guest kept with Google whose session ran out signs in with Google
    // again; a fresh anonymous ghost would look like lost work (T12).
    if (lapsedGoogleGhost()) return signIn({ trial: 'google' })
    if (to.meta.connect) return signIn() // it takes an account: a new guest could not answer
    // The page's code comes down WHILE the guest is made. vue-router asks for
    // it only once this guard answers, so a first visit used to wait for the
    // one and then for the other. A failed import is the router's to report:
    // it asks again.
    fetchPageCode(to)
    const r = await trialService.ensureGhost()
    if (r.outcome === 'minted' || r.outcome === 'real') {
      // A store created before the mint still holds "nobody".
      try { useAuthStore().adoptSession() } catch (_) { /* Pinia not up yet: the store reads storage itself */ }
      return to.meta.person && r.outcome === 'minted' ? signIn() : true
    }
    // 42920 is this connection's own daily cap: the trial itself still has room.
    if (r.outcome === 'full') return signIn({ trial: r.error?.code === 42920 ? 'address' : 'full' })
    return signIn()
  })

  // Sync push into nav store on every authenticated navigation.
  // Must run synchronously so isNavigating guard works correctly when
  // the bar itself drove the navigation (Back/Forward/Checkpoint*).
  router.afterEach((to) => {
    if (to.path === '/auth') return
    if (to.meta.legal) return // the public legal pages sit outside the trail
    if (!sessionToken()) return
    forgetReturn() // a page opened with a session: the wait is over
    if (to.meta.connect) return // its address holds a one-time request

    try {
      const navStore = useNavStore()
      navStore.push(to)
    } catch (e) {
      // Pinia may not be active during the very first navigation; ignore.
    }
  })

  return router
})
