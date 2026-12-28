<template>
  <!-- ── THE AUTH FORM (2026-12-27, docs/plans/free-trial.md § Login form,
       thread T4). The landing page's two doors — enter (with recover behind
       its toggle, and Continue with Google) and join by invite secret — as
       ONE component with three hosts: the page (`pages/AuthPage.vue`), the
       side viewer's `auth` stop (`viewer/SideViewer.vue`) and, where no side
       viewer is mounted, a floating window (`shared/ElementFlyout.vue`).
       Opened from anywhere through `openAuthInSideViewer` (stores/
       flyoutViewers.js).

       It NEVER navigates. A sign-in emits `authenticated` and the host
       decides what follows (the page goes to the feed; the viewer drops the
       stop). `redeem-ticket` is the page's alone: only `/#/auth` receives
       Google's `?ticket=`.

       THE LOOK (specs/styling.md): the cream plaque, a 2-row checker under
       the head, the ORANGE family (identity) on wells, lines and ink, and
       the two action colours kept from the landing — mint for enter, ember
       for join. `head` is off where the host already draws a head and a
       frieze (the side viewer's divider, the window's bar).

       `data-typing="off"`: nothing typed here opens a typing stream.
       `data-obs`: stable ids the observability thread (T7) reads. -->
  <div
    class="auth-box"
    :class="{ 'auth-box--bare': !head }"
    data-typing="off"
    data-testid="auth-form"
    data-obs="auth.form"
    :data-reason="reason || null"
  >
    <template v-if="head">
      <header class="auth-box__head">
        <q-icon name="person" size="14px" />
        <span>identity</span>
      </header>
      <FriezeChecker :rows="2" class="auth-box__frieze" />
    </template>

    <!-- THE WALL (reason `quota`): the trial's counter ran out. Static copy
         for now — nothing opens it but the helper. The two doors out of the
         trial: an invite secret, or Google. -->
    <section
      v-if="reason === 'quota'"
      class="auth-wall"
      role="status"
      data-testid="auth-quota-banner"
      data-obs="auth.banner"
      :data-counter="counter || null"
    >
      <div class="auth-wall__title">{{ wallTitle }}</div>
      <div class="auth-wall__doors">
        <button
          type="button"
          class="auth-wall__door"
          data-testid="auth-banner-invite"
          data-obs="auth.banner.invite"
          @click="focusInvite"
        >
          <q-icon name="vpn_key" size="14px" />
          <span>I've got an invite secret</span>
        </button>
        <!-- THE GOOGLE DOOR AT THE WALL (free trial T12). A guest keeps
             the visit: the door opens the consent (GoogleKeep), whose act
             goes to Google. Anyone else signs in with Google as before. -->
        <button
          v-if="googleReady && isGuest && !guestKept"
          type="button"
          class="auth-wall__door"
          :aria-expanded="keeping"
          data-testid="auth-banner-google"
          data-obs="auth.banner.google"
          @click="keeping = !keeping"
        >
          <span class="auth-google__mark" aria-hidden="true"><q-icon :name="BRANDS.google" size="12px" /></span>
          <span>Keep it with Google</span>
        </button>
        <a
          v-else-if="googleReady && !isGuest"
          class="auth-wall__door"
          :href="googleUrl"
          data-testid="auth-banner-google"
          data-obs="auth.banner.google"
        >
          <span class="auth-google__mark" aria-hidden="true"><q-icon :name="BRANDS.google" size="12px" /></span>
          <span>Continue with Google</span>
        </a>
      </div>
      <GoogleKeep v-if="keeping" bare class="auth-wall__keep" />
      <p class="auth-wall__note" data-testid="auth-banner-note">{{ wallNote }}</p>
    </section>

    <!-- THE CALM NOTICES (2026-12-27, free trial T6). `full`: the trial
         could not seat this visitor (mint caps, the pool, a ghost that
         ended and could not be renewed). `join`: a guest pressed a tool its
         grants do not cover. One plain title and one sentence on the
         identity family's orange; the doors are the form itself. -->
    <section
      v-else-if="notice"
      class="auth-notice"
      role="status"
      :data-testid="'auth-notice-' + reason"
      data-obs="auth.notice"
    >
      <div class="auth-notice__title">{{ notice.title }}</div>
      <p class="auth-notice__note">{{ notice.note }}</p>
    </section>

    <div class="auth-box__body">
      <section class="auth-half">
        <div class="auth-half__head">
          <div class="auth-half__title nasalization">{{ recovering ? 'recover' : 'enter' }}</div>
        </div>

        <!-- THE VISIT COMES ALONG (free trial T16): a guest that made
             something is told, before it signs in, that the account takes
             the visit with it. -->
        <p v-if="carrying && !recovering" class="auth-carry" data-testid="auth-carry-enter">
          <q-icon name="card_travel" size="13px" />
          <span>Your visit comes with you: what you made as {{ carrying.name }} becomes an alter-ego of the account you enter.</span>
        </p>
        <q-form v-if="!recovering" class="auth-form" @submit.prevent="handleLogin">
          <q-input v-model="loginForm.username" label="Username" outlined dense
            class="auth-field" label-color="orange-10" color="orange-8"
            data-obs="auth.enter.username"
            :rules="[v => !!v || 'Required']" />
          <q-input v-model="loginForm.password" label="Password" type="password" outlined dense
            class="auth-field" label-color="orange-10" color="orange-8"
            data-obs="auth.enter.password"
            :rules="[v => !!v || 'Required']" />
          <q-btn type="submit" class="auth-cta auth-cta--enter nasalization full-width"
            data-obs="auth.enter.submit"
            :loading="loading" label="Enter the pathchain" unelevated />
          <!-- SIGN IN WITH GOOGLE (plan S4, decision 1, 2026-11-01): a
               linked ROOT's second way through the same door. A plain
               link, not a fetch — the API 302s to Google's consent
               (openid email only) and its callback returns to /#/auth with
               a one-shot ?ticket= the page redeems. Drawn only when the
               server says it is configured (GET /identity/status). -->
          <q-btn v-if="googleReady" type="a" :href="googleUrl"
            class="auth-cta auth-cta--google nasalization full-width"
            data-testid="auth-google" data-obs="auth.google"
            :loading="loading" unelevated no-caps>
            <!-- 2026-11-03: Google's own G in its colours (utils/
                 brandIcons.js) on a white disc, not a letter. -->
            <span class="auth-google__mark" aria-hidden="true"><q-icon :name="BRANDS.google" size="12px" /></span>
            <span>Continue with Google</span>
          </q-btn>
          <button type="button" class="auth-toggle" data-obs="auth.recover.open" @click="recovering = true">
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
              class="auth-field auth-field--secret" label-color="orange-10" color="orange-8"
              data-obs="auth.recover.secret"
              :rules="[v => !!v || 'Required']" />
          </div>
          <q-input v-model="recoverForm.username" label="Username" outlined dense
            class="auth-field" label-color="orange-10" color="orange-8"
            data-obs="auth.recover.username"
            :rules="[v => !!v || 'Required']" />
          <q-input v-model="recoverForm.newPassword" label="New password" type="password" outlined dense
            class="auth-field" label-color="orange-10" color="orange-8"
            data-obs="auth.recover.password"
            :rules="[v => !!v || 'Required', v => v.length >= 8 || 'Min 8 chars']" />
          <q-btn type="submit" class="auth-cta auth-cta--enter nasalization full-width"
            data-obs="auth.recover.submit"
            :loading="loading" label="Recover & enter" unelevated />
          <button type="button" class="auth-toggle" data-obs="auth.recover.back" @click="recovering = false">
            back to log in
          </button>
        </q-form>
      </section>

      <section class="auth-half">
        <div class="auth-half__head">
          <div class="auth-half__title nasalization">join</div>
        </div>
        <p v-if="carrying" class="auth-carry" data-testid="auth-carry-join">
          <q-icon name="card_travel" size="13px" />
          <span>Your visit comes with you: what you made as {{ carrying.name }} becomes yours, as an alter-ego of your new account.</span>
        </p>
        <q-form class="auth-form" @submit.prevent="handleRegister">
          <div class="auth-secret">
            <div class="auth-secret__head nasalization">
              <q-icon name="vpn_key" size="15px" class="q-mr-xs" />
              I've got a secret
            </div>
            <q-input ref="inviteField" v-model="registerForm.secret" label="Invite secret" outlined dense
              class="auth-field auth-field--secret" label-color="orange-10" color="orange-8"
              data-obs="auth.join.secret"
              :rules="[v => !!v || 'Required']" />
          </div>
          <q-input v-model="registerForm.username" label="Choose username" outlined dense
            class="auth-field" label-color="orange-10" color="orange-8"
            data-obs="auth.join.username"
            :rules="[v => !!v || 'Required']" />
          <q-input v-model="registerForm.password" label="Choose password" type="password" outlined dense
            class="auth-field" label-color="orange-10" color="orange-8"
            data-obs="auth.join.password"
            :rules="[v => !!v || 'Required', v => v.length >= 8 || 'Min 8 chars']" />
          <q-btn type="submit" class="auth-cta auth-cta--join nasalization full-width"
            data-obs="auth.join.submit"
            :loading="loading" label="Join the pathchain" unelevated />
        </q-form>
      </section>
    </div>

    <div v-if="errorMsg" class="auth-error" data-obs="auth.error">{{ errorMsg }}</div>
  </div>
</template>

<script>
import { defineComponent, ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from 'src/stores/auth'
import { carriedGhost } from 'src/utils/session'
import { authService } from 'src/services/auth.service'
import FriezeChecker from 'src/components/layout/FriezeChecker.vue'
import GoogleKeep from 'src/components/trial/GoogleKeep.vue'
import { BRANDS } from 'src/utils/brandIcons'

// The callback's refusals, by code (api/utils/googleOAuth.js + loginTicket.js).
const GOOGLE_ERRORS = {
  40107: 'No pathos identity is linked to that Google account. Enter with your password and link it from the identity window, or, as a guest, use "Keep it with Google".',
  40931: 'That Google account already has a pathos identity. Continue with Google to sign in to it.',
  40108: 'That Google sign-in expired or was already used — try again.',
  40109: 'Google did not complete the sign-in — try again.',
  50320: 'Google sign-in is not configured on this server.'
}

// The wall names the counter that ran out in plain words. A name not listed
// here is shown as it came, underscores as spaces (the budget thread, T5,
// owns the final list).
const COUNTER_WORDS = {
  post: 'posts',
  posts: 'posts',
  node: 'nodes',
  nodes: 'nodes',
  label: 'labels',
  labels: 'labels',
  upload: 'uploads',
  uploads: 'uploads',
  operation: 'operations',
  operations: 'operations',
  storage: 'storage',
  elements: 'elements',
  // The trial plan's own counters (docs/concepts/trial.md § The wall).
  comments: 'comments',
  files: 'files',
  'file-bytes': 'file size',
  'upload-bytes': 'upload space',
  records: 'storage',
  'typing-blocks': "today's typing reports",
  'lens-asks': 'questions to Talavero',
  transcriptions: 'transcriptions',
  'audio-seconds': 'recording length'
}

export default defineComponent({
  name: 'AuthForm',
  components: { FriezeChecker, GoogleKeep },
  props: {
    // Why the form was opened. `quota` draws the wall banner; `full` and
    // `join` draw a calm notice; empty = a plain sign-in.
    reason: { type: String, default: '' },
    // With `quota`: the name of the counter that was reached.
    counter: { type: String, default: '' },
    // The head row and its checker. Off where the host draws its own.
    head: { type: Boolean, default: true },
    // Redeem Google's `?ticket=` / show `?google_error=` on mount — the
    // page's job, since the callback returns to `/#/auth`.
    redeemTicket: { type: Boolean, default: false }
  },
  // `authenticated` `{ method: 'password' | 'register' | 'recover' | 'google' }`
  // — the session is in the auth store. `ticket-spent` — a ticket or a
  // google_error was read from the URL and should leave it.
  emits: ['authenticated', 'ticket-spent'],
  setup (props, { emit }) {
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
    const redeem = async (ticket) => {
      loading.value = true
      errorMsg.value = ''
      try {
        const result = await authStore.googleLogin(ticket)
        if (result.success) { emit('authenticated', { method: 'google' }); return }
        errorMsg.value = GOOGLE_ERRORS[result.error?.code] || result.error?.message || 'Google sign-in failed'
      } catch (err) {
        const code = err.response?.data?.error?.code
        errorMsg.value = GOOGLE_ERRORS[code] || err.response?.data?.error?.message || 'Connection error'
      } finally {
        loading.value = false
        // The ticket is spent either way — the host takes it out of the address bar.
        emit('ticket-spent')
      }
    }
    onMounted(() => {
      authStore.fetchStatus().catch(() => {})
      if (!props.redeemTicket) return
      const q = router.currentRoute.value.query || {}
      if (q.ticket) redeem(String(q.ticket))
      else if (q.google_error) {
        errorMsg.value = GOOGLE_ERRORS[q.google_error] || `Google sign-in failed (code ${q.google_error})`
        emit('ticket-spent')
      }
    })

    const handleLogin = async () => {
      loading.value = true
      errorMsg.value = ''
      try {
        const result = await authStore.login(loginForm.username, loginForm.password)
        if (result.success) emit('authenticated', { method: 'password' })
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
        if (result.success) emit('authenticated', { method: 'register' })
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
        if (result.success) emit('authenticated', { method: 'recover' })
        else errorMsg.value = result.error?.message || 'Recovery failed'
      } catch (err) {
        errorMsg.value = err.response?.data?.error?.message || 'Connection error'
      } finally {
        loading.value = false
      }
    }

    // ── The wall ──
    const counterWord = computed(() => {
      const c = String(props.counter || '').trim()
      if (!c) return ''
      return COUNTER_WORDS[c.toLowerCase()] || c.replace(/_/g, ' ').toLowerCase()
    })
    const wallTitle = computed(() => (counterWord.value
      ? `Your free trial reached its limit of ${counterWord.value}.`
      : 'Your free trial reached its limit.'))
    const NOTICES = {
      full: {
        title: 'The free trial is full right now.',
        note: 'Guest seats open again later. You can still log in, or join with an invite secret.'
      },
      // A guest kept with Google whose session ran out (free trial T12):
      // `/#/auth?trial=google`. Google brings it back.
      google: {
        title: 'Your visit is kept with Google.',
        note: 'Your session here ended. Continue with Google to come back to what you made.'
      },
      // A guest tried to keep its visit with a Google account that already
      // signs in another identity (409 / 40931). Nothing is merged. The
      // identity may be a root (its sign-in claims this guest, free trial
      // T16) or another kept guest (its sign-in drops this one): the notice
      // cannot tell which, so it says both.
      bound: {
        title: 'That Google account already has a pathos identity.',
        note: 'Continue with Google to sign in to it. An invited account takes this visit along, as an alter-ego. A visit kept with Google does not: download your bag first if you want to take this one along.'
      },
      join: {
        title: 'Join to use this.',
        note: 'A guest can read, post and upload. This tool needs an account: log in, or join with an invite secret.'
      }
    }
    const notice = computed(() => NOTICES[props.reason] || null)
    // The wall's Google door, for a guest (free trial T12).
    const isGuest = computed(() => authStore.isGhost)
    const guestKept = computed(() => !!authStore.user?.google)
    const keeping = ref(false)
    const wallNote = computed(() => {
      if (!isGuest.value) return 'With Google, what you make is stored on your own Google Drive, with your permission.'
      if (guestKept.value) return 'Your visit is kept with Google. It is a copy for now, so the trial limits stay. An invite secret opens a full account, and your visit comes with you.'
      return 'Keeping the visit with Google puts a copy of what you make on your own Google Drive, with your permission. The trial limits stay for now. An invite secret opens a full account, and your visit comes with you.'
    })
    const inviteField = ref(null)
    const focusInvite = () => { inviteField.value?.focus() }
    // THE VISIT COMES ALONG (free trial T16): the ghost this browser holds,
    // when it has something to bring (it made something, or is kept with
    // Google). Read while the form is a guest's; the sign-in itself reads
    // it again (services/auth.service.js).
    const carrying = computed(() => (authStore.isGhost ? carriedGhost() : null))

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
      wallTitle,
      wallNote,
      isGuest,
      guestKept,
      keeping,
      notice,
      inviteField,
      focusInvite,
      carrying,
      BRANDS
    }
  }
})
</script>

<style scoped lang="scss">
// ── THE BOX. The module's dials are the ORANGE family (identity), mapped the
// way the docks map theirs: -1/-2 wells, -3 hairlines, -4 strong rims, -8
// contrast, -10 ink. Mint and ember are the two ACTION colours and nothing
// else wears them.
.auth-box {
  --auth-well: var(--orange-1);
  --auth-well-deep: var(--orange-2);
  --auth-rule: var(--orange-3);
  --auth-rule-strong: var(--orange-4);
  --auth-contrast: var(--orange-8);
  --auth-ink: var(--orange-10);
  --auth-mint: linear-gradient(180deg, var(--teal-11) 0%, var(--teal-12) 100%);
  --auth-ember: linear-gradient(94deg, var(--orange-11) 0%, var(--orange-12) 48%, var(--deep-orange-12) 100%);
  // inner corners: one step under any host's (the page plaque's --radius-sm,
  // the side viewer's 9px, the window's card)
  --auth-r: var(--radius-xs);

  // ⭐ ONE FACE (2026-09-26, "use nasalization on all fonts in there"): set
  // once and inherited by the labels, the typed text, the toggle, validation
  // and the error line. Icons keep their own font (Quasar sets it on
  // `.material-icons` explicitly).
  font-family: var(--font-display);
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  background: var(--plaque-coat);
  color: var(--ink);
}

// In a host that scrolls it (the side viewer's well, a window's card).
.auth-box--bare {
  align-self: stretch;
  overflow-y: auto;
  scrollbar-width: thin;
}

.auth-box__head {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  color: var(--auth-ink);
  font-size: 0.72em;
  letter-spacing: 0.22em;
  text-transform: uppercase;
}

.auth-box__frieze {
  --frieze-check-ink: var(--auth-ink);
  border-top: 1px solid var(--grey-6);
  border-bottom: 1px solid var(--auth-contrast);
}

// ── THE TWO HALVES. A grid whose 1px gaps show the rule colour under it, so
// the divide is vertical when they stand side by side and horizontal when a
// narrow host stacks them — no breakpoint, the host's width decides.
.auth-box__body {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr));
  gap: 1px;
  background: var(--auth-rule);
}

.auth-half {
  min-width: 0;
  padding: 20px 26px 22px;
  background: var(--plaque-coat);
}

.auth-half__head { margin-bottom: 14px; }

.auth-half__title {
  font-size: 1.16em;
  letter-spacing: 0.22em;
  color: var(--auth-ink);
}

.auth-form { display: flex; flex-direction: column; gap: 4px; }

// ── FIELDS — pale orange wells on the cream, the focus ring in the family's
// contrast (Quasar `color="orange-8"`).
.auth-field {
  :deep(.q-field__control) {
    background: var(--auth-well);
    border-radius: var(--auth-r);
  }
  :deep(.q-field__control::before) { border-color: var(--auth-rule); }
  :deep(.q-field__native),
  :deep(input) { color: var(--ink); }
  :deep(.q-field__control:hover::before) { border-color: var(--auth-rule-strong); }
  :deep(.q-field__messages) { color: var(--auth-contrast); }
}

// ── "I'VE GOT A SECRET" — the invite well: one step deeper than a field,
// its own field back on the pale floor.
.auth-secret {
  background: var(--auth-well-deep);
  border: 1px solid var(--auth-rule-strong);
  border-radius: var(--auth-r);
  padding: 11px 13px 2px;
  margin-bottom: 14px;

  .auth-field--secret :deep(.q-field__control) { background: var(--auth-well); }
}

// THE VISIT COMES ALONG (free trial T16): one plain line over a half's
// form, in the well's own ink. Not a banner: the doors are the form.
.auth-carry {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  margin: 0 0 12px;
  padding: 7px 9px;
  border: 1px solid var(--auth-rule-strong);
  border-radius: var(--auth-r);
  background: var(--auth-well);
  color: var(--auth-ink);
  font-size: 0.78em;
  line-height: 1.35;

  .q-icon { flex: none; margin-top: 2px; }
}

.auth-secret__head {
  font-size: 0.8em;
  letter-spacing: 0.14em;
  color: var(--auth-ink);
  margin-bottom: 9px;
  display: flex;
  align-items: center;
}

// ── CTAs — mint door in, ember door in. Flat: the hover is a line and a
// little saturation, never a glow.
.auth-cta {
  margin-top: 8px;
  letter-spacing: 0.12em;
  font-size: 0.82em;
  color: var(--grey-10);
  border-radius: var(--auth-r);
  transition: box-shadow 0.16s ease, filter 0.16s ease;
  &:hover { box-shadow: inset 0 0 0 1px var(--grey-9); filter: saturate(1.2); }
}

.auth-cta--enter { background: var(--auth-mint); }
.auth-cta--join { background: var(--auth-ember); }

// Continue with Google — the enter door's quieter twin: a well with the
// family's rule.
.auth-cta--google {
  background: var(--auth-well);
  border: 1px solid var(--auth-rule-strong);
  &:hover { box-shadow: none; border-color: var(--auth-contrast); }
  :deep(.q-btn__content) { gap: 10px; }
}
.auth-google__mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #fff;   // Google's G is drawn on white (carried over from the landing page)
  box-shadow: 0 0 0 1px var(--auth-rule-strong);
  line-height: 1;
}

.auth-error {
  text-align: center;
  padding: 10px 20px 14px;
  font-size: 0.84em;
  color: var(--red-10);
  border-top: 1px solid var(--auth-rule);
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
  color: var(--auth-contrast);
  text-decoration: underline dotted;

  &:hover { color: var(--auth-ink); }
}

// ── THE WALL — the quota banner. Large, in the two action colours: mint
// drifting slowly into ember and back. Flat inks on top, cream doors.
.auth-wall {
  margin: 12px;
  padding: 18px 20px 16px;
  border-radius: var(--auth-r);
  border: 1px solid var(--grey-9);
  color: var(--grey-10);
  background: linear-gradient(100deg,
    var(--teal-11) 0%, var(--teal-12) 30%,
    var(--orange-11) 55%, var(--orange-12) 78%, var(--deep-orange-12) 100%);
  background-size: 220% 100%;
  background-position: 0% 50%;
  animation: auth-wall-drift 18s ease-in-out infinite alternate;
}

@keyframes auth-wall-drift {
  from { background-position: 0% 50%; }
  to { background-position: 100% 50%; }
}

@media (prefers-reduced-motion: reduce) {
  // still, and standing where both colours show
  .auth-wall { animation: none; background-position: 50% 50%; }
}

// The calm notice: no drift, no gradient. Identity's orange at rest.
.auth-notice {
  margin: 12px;
  padding: 14px 16px 12px;
  border-radius: var(--auth-r);
  border: 1px solid var(--orange-4);
  background: var(--orange-1);
  color: var(--auth-ink);
}

.auth-notice__title {
  font-size: clamp(1em, 2cqw + 0.6em, 1.3em);
  line-height: 1.25;
  letter-spacing: 0.04em;
}

.auth-notice__note {
  margin: 8px 0 0;
  font-size: 0.78em;
  line-height: 1.45;
  letter-spacing: 0.02em;
}

.auth-wall__title {
  font-size: clamp(1.15em, 3.2cqw + 0.6em, 1.7em);
  line-height: 1.25;
  letter-spacing: 0.04em;
}

.auth-wall__doors {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 14px;
}

.auth-wall__door {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 34px;
  padding: 6px 12px;
  border: 1px solid var(--grey-9);
  border-radius: var(--auth-r);
  background: var(--plaque-flat);
  color: var(--auth-ink);
  font: inherit;
  font-size: 0.8em;
  letter-spacing: 0.08em;
  text-decoration: none;
  cursor: pointer;
  &:hover { background: var(--light-cream); box-shadow: inset 0 0 0 1px var(--grey-9); }
}

.auth-wall__note {
  margin: 12px 0 0;
  font-size: 0.78em;
  line-height: 1.45;
  letter-spacing: 0.02em;
}

// The box is the banner title's measure (`cqw` above).
.auth-box { container-type: inline-size; }

// A phone, or any host under 600px: tighter gutters.
@container (max-width: 600px) {
  .auth-half { padding: 16px 14px 18px; }
  .auth-wall { margin: 8px; padding: 14px 14px 12px; }
  .auth-notice { margin: 8px; padding: 12px 12px 10px; }
}
</style>
