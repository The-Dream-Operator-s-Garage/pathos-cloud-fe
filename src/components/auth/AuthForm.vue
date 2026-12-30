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
        <span>{{ $t('auth.form.head') }}</span>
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
          <span>{{ $t('auth.wall.invite') }}</span>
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
          <span>{{ $t('auth.google.keep') }}</span>
        </button>
        <a
          v-else-if="googleReady && !isGuest"
          class="auth-wall__door"
          :href="googleUrl"
          data-testid="auth-banner-google"
          data-obs="auth.banner.google"
        >
          <span class="auth-google__mark" aria-hidden="true"><q-icon :name="BRANDS.google" size="12px" /></span>
          <span>{{ $t('auth.google.continue') }}</span>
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
          <div class="auth-half__title nasalization">{{ recovering ? $t('auth.recover.title') : $t('auth.enter.title') }}</div>
        </div>

        <!-- THE VISIT COMES ALONG (free trial T16): a guest that made
             something is told, before it signs in, that the account takes
             the visit with it. -->
        <p v-if="carrying && !recovering" class="auth-carry" data-testid="auth-carry-enter">
          <q-icon name="card_travel" size="13px" />
          <span>{{ $t('auth.enter.carry', { name: carrying.name }) }}</span>
        </p>
        <q-form v-if="!recovering" class="auth-form" @submit.prevent="handleLogin">
          <q-input v-model="loginForm.username" :label="$t('auth.enter.username')" outlined dense
            class="auth-field" label-color="orange-10" color="orange-8"
            data-obs="auth.enter.username"
            :rules="rules.required" reactive-rules />
          <q-input v-model="loginForm.password" :label="$t('auth.enter.password')" type="password" outlined dense
            class="auth-field" label-color="orange-10" color="orange-8"
            data-obs="auth.enter.password"
            :rules="rules.required" reactive-rules />
          <q-btn type="submit" class="auth-cta auth-cta--enter nasalization full-width"
            data-obs="auth.enter.submit"
            :loading="loading" :label="$t('auth.enter.submit')" unelevated />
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
            <span>{{ $t('auth.google.continue') }}</span>
          </q-btn>
          <button type="button" class="auth-toggle" data-obs="auth.recover.open" @click="recovering = true">
            {{ $t('auth.enter.lost') }}
          </button>
        </q-form>

        <!-- Recovery (Thread H): redeem a reset secret minted by YOUR
             inviter — the invite chain is the recovery infrastructure. -->
        <q-form v-else class="auth-form" @submit.prevent="handleRecover">
          <div class="auth-secret">
            <div class="auth-secret__head nasalization">
              <q-icon name="restart_alt" size="15px" class="q-mr-xs" />
              {{ $t('auth.recover.vouch') }}
            </div>
            <q-input v-model="recoverForm.secret" :label="$t('auth.recover.secret')" outlined dense
              class="auth-field auth-field--secret" label-color="orange-10" color="orange-8"
              data-obs="auth.recover.secret"
              :rules="rules.required" reactive-rules />
          </div>
          <q-input v-model="recoverForm.username" :label="$t('auth.enter.username')" outlined dense
            class="auth-field" label-color="orange-10" color="orange-8"
            data-obs="auth.recover.username"
            :rules="rules.required" reactive-rules />
          <q-input v-model="recoverForm.newPassword" :label="$t('auth.recover.newPassword')" type="password" outlined dense
            class="auth-field" label-color="orange-10" color="orange-8"
            data-obs="auth.recover.password"
            :rules="rules.newPassword" reactive-rules />
          <q-btn type="submit" class="auth-cta auth-cta--enter nasalization full-width"
            data-obs="auth.recover.submit"
            :loading="loading" :label="$t('auth.recover.submit')" unelevated />
          <button type="button" class="auth-toggle" data-obs="auth.recover.back" @click="recovering = false">
            {{ $t('auth.recover.back') }}
          </button>
        </q-form>
      </section>

      <section class="auth-half">
        <div class="auth-half__head">
          <div class="auth-half__title nasalization">{{ $t('auth.join.title') }}</div>
        </div>
        <p v-if="carrying" class="auth-carry" data-testid="auth-carry-join">
          <q-icon name="card_travel" size="13px" />
          <span>{{ $t('auth.join.carry', { name: carrying.name }) }}</span>
        </p>
        <q-form class="auth-form" @submit.prevent="handleRegister">
          <div class="auth-secret">
            <div class="auth-secret__head nasalization">
              <q-icon name="vpn_key" size="15px" class="q-mr-xs" />
              {{ $t('auth.join.gotSecret') }}
            </div>
            <q-input ref="inviteField" v-model="registerForm.secret" :label="$t('auth.join.secret')" outlined dense
              class="auth-field auth-field--secret" label-color="orange-10" color="orange-8"
              data-obs="auth.join.secret"
              :rules="rules.required" reactive-rules />
          </div>
          <q-input v-model="registerForm.username" :label="$t('auth.join.username')" outlined dense
            class="auth-field" label-color="orange-10" color="orange-8"
            data-obs="auth.join.username"
            :rules="rules.required" reactive-rules />
          <q-input v-model="registerForm.password" :label="$t('auth.join.password')" type="password" outlined dense
            class="auth-field" label-color="orange-10" color="orange-8"
            data-obs="auth.join.password"
            :rules="rules.newPassword" reactive-rules />
          <q-btn type="submit" class="auth-cta auth-cta--join nasalization full-width"
            data-obs="auth.join.submit"
            :loading="loading" :label="$t('auth.join.submit')" unelevated />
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
import { errorOf, errorText, has, t } from 'src/i18n'

// The wall names the counter that ran out in plain words: the counter's name
// → its key under `auth.counter`. A name not listed here is shown as it came,
// underscores as spaces.
const COUNTER_KEYS = {
  post: 'posts',
  posts: 'posts',
  node: 'nodes',
  nodes: 'nodes',
  label: 'labels', // i18n-ok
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
  'file-bytes': 'fileSize',
  'upload-bytes': 'uploadSpace',
  records: 'storage',
  'typing-blocks': 'typingReports',
  'lens-asks': 'questions',
  transcriptions: 'transcriptions',
  'audio-seconds': 'recordingLength'
}

// The calm notices, by reason; the texts are `auth.notice.<reason>`.
//   full    the trial could not seat this visitor
//   address this connection used its guest visits of the day (42920)
//   google  a guest kept with Google whose session ran out (free trial T12):
//           `/#/auth?trial=google`. Google brings it back.
//   bound   a guest tried to keep its visit with a Google account that
//           already signs in another identity (409 / 40931). Nothing is
//           merged. The identity may be a root (its sign-in claims this
//           guest, free trial T16) or another kept guest (its sign-in drops
//           this one): the notice cannot tell which, so it says both.
//   join    a guest pressed a tool its grants do not cover
const NOTICES = ['full', 'address', 'google', 'bound', 'join']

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
    // What went wrong, as a function that says it: the line follows a change
    // of language while it stands.
    const failure = ref(null)
    const errorMsg = computed(() => (failure.value ? failure.value() : ''))
    const failWith = (error, key) => {
      failure.value = () => errorText(error, { area: 'auth', fallback: t(key) })
    }
    // The callback's refusals have their own words, by code
    // (api/utils/googleOAuth.js + loginTicket.js), English included.
    const failGoogle = (error, key) => {
      const own = `auth.google.errors.${errorOf(error)?.code}`
      if (has(own)) failure.value = () => t(own)
      else failWith(error, key)
    }
    // Rebuilt when the language changes, so a message already drawn under a
    // field is written again (`reactive-rules`).
    const rules = computed(() => {
      const required = t('common.word.required')
      const minLength = t('auth.form.minLength')
      return {
        required: [v => !!v || required],
        newPassword: [v => !!v || required, v => v.length >= 8 || minLength]
      }
    })

    const loginForm = reactive({ username: '', password: '' })
    const registerForm = reactive({ secret: '', username: '', password: '' })
    const recovering = ref(false)
    const recoverForm = reactive({ secret: '', username: '', newPassword: '' })

    // ── Sign in with Google (S4) ──
    const googleReady = computed(() => !!authStore.systemStatus?.google_login)
    const googleUrl = authService.googleLoginUrl()
    const redeem = async (ticket) => {
      loading.value = true
      failure.value = null
      try {
        const result = await authStore.googleLogin(ticket)
        if (result.success) { emit('authenticated', { method: 'google' }); return }
        failGoogle(result, 'auth.google.failed')
      } catch (err) {
        failGoogle(err, 'common.error.connection')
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
        const own = `auth.google.errors.${q.google_error}`
        failure.value = () => (has(own) ? t(own) : t('auth.google.failedCode', { code: q.google_error }))
        emit('ticket-spent')
      }
    })

    const handleLogin = async () => {
      loading.value = true
      failure.value = null
      try {
        const result = await authStore.login(loginForm.username, loginForm.password)
        if (result.success) emit('authenticated', { method: 'password' })
        else failWith(result, 'auth.enter.failed')
      } catch (err) {
        failWith(err, 'common.error.connection')
      } finally {
        loading.value = false
      }
    }

    const handleRegister = async () => {
      loading.value = true
      failure.value = null
      try {
        const result = await authStore.register(
          registerForm.secret, registerForm.username, registerForm.password
        )
        if (result.success) emit('authenticated', { method: 'register' })
        else failWith(result, 'auth.join.failed')
      } catch (err) {
        failWith(err, 'common.error.connection')
      } finally {
        loading.value = false
      }
    }

    const handleRecover = async () => {
      loading.value = true
      failure.value = null
      try {
        const result = await authStore.recover(
          recoverForm.secret, recoverForm.username, recoverForm.newPassword
        )
        if (result.success) emit('authenticated', { method: 'recover' })
        else failWith(result, 'auth.recover.failed')
      } catch (err) {
        failWith(err, 'common.error.connection')
      } finally {
        loading.value = false
      }
    }

    // ── The wall ──
    const counterWord = computed(() => {
      const c = String(props.counter || '').trim()
      if (!c) return ''
      const key = COUNTER_KEYS[c.toLowerCase()]
      return key ? t(`auth.counter.${key}`) : c.replace(/_/g, ' ').toLowerCase()
    })
    const wallTitle = computed(() => (counterWord.value
      ? t('auth.wall.titleOf', { counter: counterWord.value })
      : t('auth.wall.title')))
    const notice = computed(() => (NOTICES.includes(props.reason)
      ? { title: t(`auth.notice.${props.reason}.title`), note: t(`auth.notice.${props.reason}.note`) }
      : null))
    // The wall's Google door, for a guest (free trial T12).
    const isGuest = computed(() => authStore.isGhost)
    const guestKept = computed(() => !!authStore.user?.google)
    const keeping = ref(false)
    const wallNote = computed(() => {
      if (!isGuest.value) return t('auth.wall.noteVisitor')
      if (guestKept.value) return t('auth.wall.noteKept')
      return t('auth.wall.noteGuest')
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
      rules,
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
