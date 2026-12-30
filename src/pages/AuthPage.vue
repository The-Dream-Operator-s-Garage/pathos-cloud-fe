<template>
  <q-page class="auth-page" data-typing="off" :style-fn="() => ({})">
    <!-- ── ⭐ NO FLOATING TEXT, ONE FACE (2026-09-26, user ask: "for the very
         landing page, please make sure we use nasalization on all fonts in
         there and also remove any help additional extra boxes with text. we
         do not want text there floating"). GONE: the tagline under the
         slogan, the two subtitles under enter/join, the italic epigraph
         under the enter CTA, and both secret fields' `hint` lines — every
         piece of text that explained rather than did. KEPT: the wordmark and
         the slogan (the brand, not help), the field labels, the CTAs, the
         "lost your password?" control (a door to recovery, not a note) and
         validation messages. The FONT is one rule on `.auth-page` — see the
         style block. -->
    <div class="auth-hero">
      <div class="auth-wordmark nasalization">pathos.cloud</div>
      <div class="auth-slogan" lang="en">
        <span class="auth-slogan__rest">{{ $t('auth.page.sloganRest') }}</span>
        <span class="auth-slogan__blaze">{{ $t('auth.page.sloganBlaze') }}</span>
      </div>
    </div>

    <!-- ── THE PLAQUE (restyled 2026-12-27, free-trial thread T4): the cream
         chrome plaque framed by the mercury friezes (plate A4), holding THE
         AUTH FORM — `components/auth/AuthForm.vue`, the same component the
         side viewer's `auth` stop and its window mount. The form never
         navigates; this page does, on its two events. -->
    <div class="auth-plaque">
      <FriezeBar />
      <AuthForm redeem-ticket :reason="reason" @authenticated="onAuthenticated" @ticket-spent="onTicketSpent" />
      <FriezeBar slim />
    </div>

    <!-- THE LANGUAGE (doc/ui/i18n.md): a tile of its own on the canvas, in
         the plaque's cream. The page changes in place. -->
    <LanguageSwitch class="auth-language" />

    <!-- ── THE LEGAL DOORS (2026-10-31) — doors, not help text (the
         no-floating-text rule keeps doors): Google's OAuth review requires
         the homepage to link the privacy policy, and these hrefs are the
         exact clean URLs its consent screen names (public/privacy/ +
         public/terms/ forward to LegalPage). 2026-11-02: + assistance, the
         support URL the extension's store listing names. -->
    <nav class="auth-legal" :aria-label="$t('auth.page.legal')">
      <a href="/privacy/">{{ $t('auth.page.privacy') }}</a>
      <a href="/terms/">{{ $t('auth.page.terms') }}</a>
      <a href="/assistance/">{{ $t('auth.page.assistance') }}</a>
    </nav>
  </q-page>
</template>

<script>
import { defineComponent, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import FriezeBar from 'src/components/layout/FriezeBar.vue'
import AuthForm from 'src/components/auth/AuthForm.vue'
import LanguageSwitch from 'src/components/identity/LanguageSwitch.vue'
import { signInReturn } from 'src/utils/signInReturn'
import { isGhostSession } from 'src/utils/session'

export default defineComponent({
  name: 'AuthPage',
  components: { FriezeBar, AuthForm, LanguageSwitch },
  setup () {
    const router = useRouter()
    const route = useRoute()
    // `/#/auth?trial=full` (free trial T6): the visitor could not be seated
    // as a guest. The form says so, calmly, above its two doors.
    // `?trial=address`: this connection used its visits of the day.
    // `?trial=google` (T12): a guest kept with Google whose session ran out.
    // `?trial=bound`: a guest answering an application's request picked a
    // Google account that has an identity already.
    const reason = computed(() => (['full', 'address', 'google', 'bound'].includes(route.query.trial) ? route.query.trial : ''))
    // A Google ticket REPLACES the entry (the ticket must not stay in the
    // history); the three forms push, as they always did.
    // Both go to the page the visitor was on their way to, else the feed. A
    // guest kept with Google is still a guest: a page for persons would send
    // them straight back here.
    const destination = () => {
      const to = router.resolve(signInReturn())
      return isGhostSession() && to.meta.person ? '/feed' : to.fullPath
    }
    let entered = false
    const onAuthenticated = ({ method } = {}) => {
      entered = true
      if (method === 'google') router.replace(destination())
      else router.push(destination())
    }
    // The ticket (or the google_error) is spent either way — take it out of
    // the address bar. After a success the guard sends /auth on to the same page.
    // A GUEST KEPT WITH GOOGLE (free trial T12) is a ghost session, and the
    // guard leaves a ghost on /auth (it is a guest's way in): after its
    // sign-in this must not pull the page back.
    const onTicketSpent = () => {
      if (entered) return
      router.replace({ path: '/auth', query: reason.value ? { trial: reason.value } : {} })
    }
    return { reason, onAuthenticated, onTicketSpent }
  }
})
</script>

<style scoped lang="scss">
// ── The auth surface: dark starfield canvas (body--dark), one warm plaque.
.auth-page {
  // ── ⭐ ONE FACE (2026-09-26, user ask: "use nasalization on all fonts in
  // there"). Set once on the page and INHERITED by everything under it —
  // the slogan, the field labels and typed text (normalize gives inputs and
  // buttons `font-family: inherit`), the toggle, validation messages, the
  // error line. The `.nasalization` utility stays on the pieces that already
  // wore it (their tracking is theirs); this only makes the rest match. The
  // icons keep their own font — Quasar sets `font-family` on `.material-icons`
  // explicitly, so the ligatures never see this.
  font-family: var(--font-display);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 30px;
  padding: 46px 14px 40px;
}

// ── HERO — wordmark + slogan over the canvas, not on the plaque.
.auth-hero {
  text-align: center;
  max-width: 92vw;
}

// Metallic wordmark: the brown plaque family CLIPPED INTO the letters, with
// a faint mint halo — warm metal catching cold light.
.auth-wordmark {
  font-size: clamp(2.1em, 6vw, 3.2em);
  letter-spacing: 0.14em;
  background: linear-gradient(172deg,
    var(--brown-1) 8%, var(--brown-3) 38%, var(--brown-1) 52%,
    var(--brown-4) 78%, var(--brown-2) 96%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 0 14px rgba(100, 255, 218, 0.16));
}

// The slogan carries the page's two temperatures: mint rest, ember blaze.
.auth-slogan {
  margin-top: 10px;
  font-size: clamp(0.98em, 2.4vw, 1.18em);
  letter-spacing: 0.04em;
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 4px 14px;
}

.auth-slogan__rest {
  color: var(--teal-12);
  text-shadow: 0 0 16px rgba(100, 255, 218, 0.35);
}

.auth-slogan__blaze {
  background: linear-gradient(94deg, #ffd180 4%, #ffab40 36%, #ff6e40 72%, #ff3d00 98%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 0 12px rgba(255, 110, 64, 0.38));
}

// (`.auth-tagline` — "cryptographically-secured knowledge paths", 0.74em
// brown-3 under the slogan — DELETED 2026-09-26 with the no-floating-text
// ask; the template note at the hero has the list.)

// ── PLAQUE — the chrome's cream plaque with the 2px grey rim, both friezes
// flush to its edges. The form inside pays its own coat and lines
// (AuthForm.vue); nothing in it turns a corner rounder than this one.
// (Until 2026-12-27: the docks' brown-1 coat with a mint and ember halo. The
// halo went with the restyle: chrome does not glow.)
.auth-plaque {
  width: min(940px, 96vw);
  background: var(--plaque-coat);
  border: 2px solid var(--grey-6);
  border-radius: var(--radius-sm);
  overflow: hidden;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.42);
}

// The language tile: narrower than the plaque, on the canvas under it.
.auth-language {
  width: min(660px, 96vw);
  margin-top: -14px;
}

// The legal doors under the plaque — the toggle's quiet type, on the canvas.
.auth-legal {
  display: flex;
  gap: 22px;
  margin-top: -12px;
  font-size: 0.7em;
  letter-spacing: 0.16em;

  a {
    color: var(--brown-3);
    text-decoration: underline dotted;
    text-underline-offset: 3px;
    &:hover { color: var(--teal-12); }
  }
}

// (`.auth-epigraph` — the italic thesis line that filled the enter half's
// slack under its CTA — DELETED 2026-09-26 with the no-floating-text ask; the
// slack stands empty, which is the ask.)
</style>
