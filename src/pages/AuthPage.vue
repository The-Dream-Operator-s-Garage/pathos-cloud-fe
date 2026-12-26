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
      <div class="auth-slogan">
        <span class="auth-slogan__rest">Set your mind at rest.</span>
        <span class="auth-slogan__blaze">Set your heart ablaze.</span>
      </div>
    </div>

    <!-- ── THE PLAQUE — one carved brown module (the docks' coat) framed by
         mercury friezes, holding BOTH doors side by side: enter | join. -->
    <div class="auth-plaque">
      <FriezeBar />

      <div class="auth-plaque__body">
        <section class="auth-half">
          <div class="auth-half__head">
            <div class="auth-half__title nasalization">{{ recovering ? 'recover' : 'enter' }}</div>
          </div>

          <q-form v-if="!recovering" class="auth-form" @submit.prevent="handleLogin">
            <q-input v-model="loginForm.username" label="Username" outlined dense
              class="auth-field" label-color="brown-8" color="teal-10"
              :rules="[v => !!v || 'Required']" />
            <q-input v-model="loginForm.password" label="Password" type="password" outlined dense
              class="auth-field" label-color="brown-8" color="teal-10"
              :rules="[v => !!v || 'Required']" />
            <q-btn type="submit" class="auth-cta auth-cta--enter nasalization full-width"
              :loading="loading" label="Enter the pathchain" unelevated />
            <!-- SIGN IN WITH GOOGLE (plan S4, decision 1, 2026-11-01): a
                 linked ROOT's second way through the same door. A plain
                 link, not a fetch — the API 302s to Google's consent
                 (openid email only) and its callback returns here with a
                 one-shot ?ticket= the page redeems below. Drawn only when
                 the server says it is configured (GET /identity/status). -->
            <q-btn v-if="googleReady" type="a" :href="googleUrl"
              class="auth-cta auth-cta--google nasalization full-width"
              data-testid="auth-google" :loading="loading" unelevated no-caps>
              <!-- 2026-11-03: Google's own G in its colours (utils/
                   brandIcons.js) on a white disc, not a letter. -->
              <span class="auth-google__mark" aria-hidden="true"><q-icon :name="BRANDS.google" size="12px" /></span>
              <span>Continue with Google</span>
            </q-btn>
            <button type="button" class="auth-toggle" @click="recovering = true">
              lost your password? your inviter can mint you a recovery secret
            </button>
          </q-form>

          <!-- Recovery (Thread H): redeem a reset secret minted by YOUR
               inviter — the invite chain is the recovery infrastructure. -->
          <q-form v-else class="auth-form" @submit.prevent="handleRecover">
            <div class="auth-secret">
              <div class="auth-secret__head nasalization">
                <q-icon name="restart_alt" size="15px" class="q-mr-xs" />
                A vouch from your inviter
              </div>
              <q-input v-model="recoverForm.secret" label="Recovery secret" outlined dense
                class="auth-field auth-field--secret" label-color="brown-8" color="teal-10"
                  :rules="[v => !!v || 'Required']" />
            </div>
            <q-input v-model="recoverForm.username" label="Username" outlined dense
              class="auth-field" label-color="brown-8" color="teal-10"
              :rules="[v => !!v || 'Required']" />
            <q-input v-model="recoverForm.newPassword" label="New password" type="password" outlined dense
              class="auth-field" label-color="brown-8" color="teal-10"
              :rules="[v => !!v || 'Required', v => v.length >= 8 || 'Min 8 chars']" />
            <q-btn type="submit" class="auth-cta auth-cta--enter nasalization full-width"
              :loading="loading" label="Recover & enter" unelevated />
            <button type="button" class="auth-toggle" @click="recovering = false">
              back to log in
            </button>
          </q-form>
        </section>

        <div class="auth-plaque__divide" aria-hidden="true" />

        <section class="auth-half">
          <div class="auth-half__head">
            <div class="auth-half__title nasalization">join</div>
          </div>
          <q-form class="auth-form" @submit.prevent="handleRegister">
            <div class="auth-secret">
              <div class="auth-secret__head nasalization">
                <q-icon name="vpn_key" size="15px" class="q-mr-xs" />
                I've got a secret
              </div>
              <q-input v-model="registerForm.secret" label="Invite secret" outlined dense
                class="auth-field auth-field--secret" label-color="brown-8" color="teal-10"
                  :rules="[v => !!v || 'Required']" />
            </div>
            <q-input v-model="registerForm.username" label="Choose username" outlined dense
              class="auth-field" label-color="brown-8" color="teal-10"
              :rules="[v => !!v || 'Required']" />
            <q-input v-model="registerForm.password" label="Choose password" type="password" outlined dense
              class="auth-field" label-color="brown-8" color="teal-10"
              :rules="[v => !!v || 'Required', v => v.length >= 8 || 'Min 8 chars']" />
            <q-btn type="submit" class="auth-cta auth-cta--join nasalization full-width"
              :loading="loading" label="Join the pathchain" unelevated />
          </q-form>
        </section>
      </div>

      <div v-if="errorMsg" class="auth-error">{{ errorMsg }}</div>

      <FriezeBar slim />
    </div>

    <!-- ── THE LEGAL DOORS (2026-10-31) — doors, not help text (the
         no-floating-text rule keeps doors): Google's OAuth review requires
         the homepage to link the privacy policy, and these hrefs are the
         exact clean URLs its consent screen names (public/privacy/ +
         public/terms/ forward to LegalPage). 2026-11-02: + assistance, the
         support URL the extension's store listing names. -->
    <nav class="auth-legal" aria-label="Legal">
      <a href="/privacy/">privacy</a>
      <a href="/terms/">terms</a>
      <a href="/assistance/">assistance</a>
    </nav>
  </q-page>
</template>

<script>
import { defineComponent, ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from 'src/stores/auth'
import { authService } from 'src/services/auth.service'
import FriezeBar from 'src/components/layout/FriezeBar.vue'
import { BRANDS } from 'src/utils/brandIcons'

// The callback's refusals, by code (api/utils/googleOAuth.js + loginTicket.js).
const GOOGLE_ERRORS = {
  40107: 'No pathos account is linked to that Google account — enter with your password, then link it from the identity window.',
  40108: 'That Google sign-in expired or was already used — try again.',
  40109: 'Google did not complete the sign-in — try again.',
  50320: 'Google sign-in is not configured on this server.'
}

export default defineComponent({
  name: 'AuthPage',
  components: { FriezeBar },
  setup () {
    const router = useRouter()
    const authStore = useAuthStore()

    const loading = ref(false)
    const errorMsg = ref('')

    const loginForm = reactive({ username: '', password: '' })
    const registerForm = reactive({ secret: '', username: '', password: '' })
    const recovering = ref(false)
    const recoverForm = reactive({ secret: '', username: '', newPassword: '' })

    // ── Sign in with Google (S4) ──
    const googleReady = computed(() => !!authStore.systemStatus?.google_login)
    const googleUrl = authService.googleLoginUrl()
    const redeemTicket = async (ticket) => {
      loading.value = true
      errorMsg.value = ''
      try {
        const result = await authStore.googleLogin(ticket)
        if (result.success) { router.replace('/feed'); return }
        errorMsg.value = GOOGLE_ERRORS[result.error?.code] || result.error?.message || 'Google sign-in failed'
      } catch (err) {
        const code = err.response?.data?.error?.code
        errorMsg.value = GOOGLE_ERRORS[code] || err.response?.data?.error?.message || 'Connection error'
      } finally {
        loading.value = false
        // The ticket is spent either way — take it out of the address bar.
        router.replace('/auth')
      }
    }
    onMounted(() => {
      authStore.fetchStatus().catch(() => {})
      const q = router.currentRoute.value.query || {}
      if (q.ticket) redeemTicket(String(q.ticket))
      else if (q.google_error) {
        errorMsg.value = GOOGLE_ERRORS[q.google_error] || `Google sign-in failed (code ${q.google_error})`
        router.replace('/auth')
      }
    })

    const handleLogin = async () => {
      loading.value = true
      errorMsg.value = ''
      try {
        const result = await authStore.login(loginForm.username, loginForm.password)
        if (result.success) router.push('/feed')
        else errorMsg.value = result.error?.message || 'Login failed'
      } catch (err) {
        errorMsg.value = err.response?.data?.error?.message || 'Connection error'
      } finally {
        loading.value = false
      }
    }

    const handleRegister = async () => {
      loading.value = true
      errorMsg.value = ''
      try {
        const result = await authStore.register(
          registerForm.secret, registerForm.username, registerForm.password
        )
        if (result.success) router.push('/feed')
        else errorMsg.value = result.error?.message || 'Registration failed'
      } catch (err) {
        errorMsg.value = err.response?.data?.error?.message || 'Connection error'
      } finally {
        loading.value = false
      }
    }

    const handleRecover = async () => {
      loading.value = true
      errorMsg.value = ''
      try {
        const result = await authStore.recover(
          recoverForm.secret, recoverForm.username, recoverForm.newPassword
        )
        if (result.success) router.push('/feed')
        else errorMsg.value = result.error?.message || 'Recovery failed'
      } catch (err) {
        errorMsg.value = err.response?.data?.error?.message || 'Connection error'
      } finally {
        loading.value = false
      }
    }

    return {
      loading,
      errorMsg,
      googleReady,
      googleUrl,
      loginForm,
      registerForm,
      recovering,
      recoverForm,
      handleLogin,
      handleRegister,
      handleRecover,
      BRANDS
    }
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

// ── PLAQUE — the docks' brown-1 module coat with the uneven-border device
// (1px box, heavier foot) and both friezes flush to its edges. The halo is
// the one deliberately psychedelic edge: cold mint above, warm ember below.
.auth-plaque {
  width: min(940px, 96vw);
  background: var(--brown-1);
  border: 1px solid var(--brown-4);
  border-bottom-width: 3px;
  border-radius: 10px;
  overflow: hidden;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.85),
    0 4px 10px rgba(0, 0, 0, 0.42),
    0 -16px 60px -22px rgba(100, 255, 218, 0.28),
    0 26px 70px -26px rgba(255, 110, 64, 0.30);
}

.auth-plaque__body {
  display: flex;
  flex-wrap: wrap;
  align-items: stretch;
}

.auth-half {
  flex: 1 1 340px;
  min-width: 0;
  padding: 24px 30px 26px;
}

.auth-half__head { margin-bottom: 16px; }

.auth-half__title {
  font-size: 1.16em;
  letter-spacing: 0.22em;
  color: var(--brown-8);
}

// (`.auth-half__sub` — the 0.78em brown-4 line under each half's title —
// DELETED 2026-09-26 with the no-floating-text ask.)

// The divide reads vertical between the halves and becomes a horizontal
// hairline when the flex wrap stacks them.
.auth-plaque__divide {
  flex: 0 0 1px;
  background: var(--brown-3);
  margin: 20px 0;
}

@media (max-width: 767px) {
  .auth-plaque__divide {
    flex-basis: 100%;
    height: 1px;
    margin: 0 26px;
  }
}

.auth-form { display: flex; flex-direction: column; gap: 4px; }

// ── FIELDS — light wells on the warm plaque: brown-2 floors, brown-8 ink,
// the focus ring in the platform's accent teal.
.auth-field {
  :deep(.q-field__control) {
    background: var(--brown-2);
    border-radius: 6px;
  }
  :deep(.q-field__control::before) { border-color: var(--brown-4); }
  :deep(.q-field__native),
  :deep(input) { color: var(--brown-10); }
  :deep(.q-field__control:hover::before) { border-color: var(--brown-8); }
  :deep(.q-field__messages) { color: var(--brown-4); }
}

// ── "I'VE GOT A SECRET" — the invite well: a darker inset with a mint
// aurora rising from its corner. The one place the plaque admits the glow
// INSIDE its body.
.auth-secret {
  position: relative;
  overflow: hidden;
  background: var(--brown-2);
  border: 1px solid var(--brown-4);
  border-radius: 8px;
  padding: 11px 13px 2px;
  margin-bottom: 14px;

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    background:
      radial-gradient(120% 90% at 108% -18%, rgba(100, 255, 218, 0.34), transparent 55%),
      radial-gradient(90% 70% at -12% 118%, rgba(255, 171, 64, 0.20), transparent 60%);
  }

  .auth-field--secret :deep(.q-field__control) { background: var(--brown-1); }
}

.auth-secret__head {
  position: relative;
  font-size: 0.8em;
  letter-spacing: 0.14em;
  color: var(--brown-10);
  margin-bottom: 9px;
  display: flex;
  align-items: center;
}

// ── CTAs — mint door in, ember door in. Both ink in the deep brown.
.auth-cta {
  margin-top: 8px;
  letter-spacing: 0.12em;
  font-size: 0.82em;
  color: var(--brown-10);
  border-radius: 7px;
  transition: box-shadow 0.22s ease, filter 0.22s ease;
}

.auth-cta--enter {
  background: linear-gradient(180deg, #a7ffeb 0%, #64ffda 100%);
  &:hover { box-shadow: 0 0 22px rgba(100, 255, 218, 0.5); filter: saturate(1.25); }
}

.auth-cta--join {
  background: linear-gradient(94deg, #ffd180 0%, #ffab40 48%, #ff6e40 100%);
  &:hover { box-shadow: 0 0 22px rgba(255, 110, 64, 0.5); filter: saturate(1.25); }
}

// Continue with Google — the enter door's quieter twin: the plaque's own
// brown-2 floor with a brown-4 rule, the mint door's ink; the "G" is a
// typographic mark, not Google's logo (no brand asset shipped).
.auth-cta--google {
  background: var(--brown-2);
  border: 1px solid var(--brown-4);
  &:hover { box-shadow: 0 0 18px rgba(100, 255, 218, 0.28); border-color: var(--brown-8); }
  :deep(.q-btn__content) { gap: 10px; }
}
.auth-google__mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #fff;   // Google's G is drawn on white
  box-shadow: 0 0 0 1px var(--brown-4);
  line-height: 1;
}

.auth-error {
  text-align: center;
  padding: 0 20px 14px;
  font-size: 0.84em;
  color: #b71c1c;
}

// Quiet mode toggle under the CTA — a text control, not a button plaque.
.auth-toggle {
  margin-top: 10px;
  background: none;
  border: none;
  padding: 0;
  text-align: left;
  cursor: pointer;
  font-size: 0.72em;
  letter-spacing: 0.02em;
  color: var(--brown-4);
  text-decoration: underline dotted;

  &:hover { color: var(--brown-8); }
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
