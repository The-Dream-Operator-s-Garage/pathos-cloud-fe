<template>
  <!-- CONNECT AN ACCOUNT TO AN APPLICATION (docs/concepts/member-pathos-account.md). An organization's
       application sent its visitor here with a one-time request; they say
       yes or no, and go back.

       THE BRIEF (specs/styling.md § Brief for a new component):
         Name and folder        pages/ConnectPage.vue
         What it shows          a tool: one question and its two answers
         Colour family          orange (identity); mint for the yes, as on
                                the auth form's enter
         Size tier              a page's plaque, in the auth layout
         Family member          `EntityAvatar` for the face
         Frieze                 FriezeChecker rows 2, FriezeBar slim
         Corners                `--radius-sm`, inside `--radius-xs`
         Phone                  the two answers share the row; nothing else changes
         New tokens             none
         Plates                 A1 (palette), A4 (the auth plaque) -->
  <q-page class="connect-page" data-typing="off" :style-fn="() => ({})">
    <div class="connect-wordmark nasalization">pathos.cloud</div>

    <main class="connect" data-testid="connect" :data-state="state">
      <header class="connect__head">
        <q-icon name="link" size="14px" />
        <span>{{ $t('pages.connect.head') }}</span>
      </header>
      <FriezeChecker :rows="2" class="connect__frieze" />

      <div v-if="state === 'loading'" class="connect__body connect__body--still">
        <q-spinner-dots size="28px" />
      </div>

      <div v-else-if="state !== 'ask'" class="connect__body connect__body--still" role="status" data-testid="connect-over">
        {{ $t(OVER[state]) }}
      </div>

      <div v-else class="connect__body">
        <h1 class="connect__app" data-testid="connect-app">{{ asked.application.name }}</h1>
        <div class="connect__host mono" data-testid="connect-host">{{ asked.application.host }}</div>

        <div class="connect__you" data-testid="connect-you">
          <EntityAvatar :id="you.id" :size="30" />
          <span class="connect__name">{{ you.label }}</span>
        </div>

        <p v-if="you.obstacle" class="connect__stop" data-testid="connect-obstacle">{{ OBSTACLES[you.obstacle] ? $t(OBSTACLES[you.obstacle]) : '' }}</p>
        <template v-else>
          <div class="connect__gets">{{ $t('pages.connect.gets') }}</div>
          <ul class="connect__list" data-testid="connect-gets">
            <li><q-icon name="person" size="15px" />{{ $t('pages.connect.name') }}</li>
            <li><q-icon name="edit" size="15px" />{{ $t('pages.connect.work') }}</li>
          </ul>
        </template>

        <div class="connect__acts">
          <button type="button" class="connect__act" :disabled="!!busy" data-testid="connect-cancel" data-obs="connect.cancel" @click="answer('decline')">{{ $t('common.action.cancel') }}</button>
          <button v-if="!you.obstacle" type="button" class="connect__act connect__act--go" :disabled="!!busy" data-testid="connect-approve" data-obs="connect.approve" @click="answer('approve')">
            <q-spinner v-if="busy === 'approve'" size="12px" />
            <span>{{ $t('pages.connect.approve') }}</span>
          </button>
          <button v-else-if="you.obstacle === 'google'" type="button" class="connect__act connect__act--go" :disabled="!!busy" data-testid="connect-google" data-obs="connect.google" @click="linkGoogle">
            <q-spinner v-if="busy === 'google'" size="12px" />
            <span class="connect__mark" aria-hidden="true"><q-icon :name="BRANDS.google" size="12px" /></span>
            <span>{{ $t('pages.connect.linkGoogle') }}</span>
          </button>
        </div>
        <button v-if="you.kind === 'ghost'" type="button" class="connect__other" data-testid="connect-signin" data-obs="connect.signin" @click="signIn">{{ $t('pages.connect.otherAccount') }}</button>
        <p v-if="error" class="connect__error" role="alert" data-testid="connect-error">{{ $t(error) }}</p>
      </div>
      <FriezeBar slim />
    </main>
  </q-page>
</template>

<script>
import { defineComponent, ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import FriezeBar from 'src/components/layout/FriezeBar.vue'
import FriezeChecker from 'src/components/layout/FriezeChecker.vue'
import EntityAvatar from 'src/components/entities/EntityAvatar.vue'
import { orgService } from 'src/services/org.service'
import { trialService } from 'src/services/trial.service'
import { rememberReturn, rememberGoogleReturn } from 'src/utils/signInReturn'
import { BRANDS } from 'src/utils/brandIcons'

// Catalog keys, read where they are drawn.
const OVER = {
  gone: 'pages.connect.over.gone',
  framed: 'pages.connect.over.framed',
  away: 'pages.connect.over.away'
}
const OBSTACLES = {
  google: 'pages.connect.obstacle.google',
  seat: 'pages.connect.obstacle.seat'
}
// the switch is off or the address was taken back · spent, expired, unknown
const GONE = [40400, 40108]

export default defineComponent({
  name: 'ConnectPage',
  components: { FriezeBar, FriezeChecker, EntityAvatar },
  setup () {
    const route = useRoute()
    const router = useRouter()
    const request = computed(() => String(route.query.request || ''))
    const state = ref('loading') // loading · ask · gone · framed · away
    const asked = ref(null)
    const busy = ref('')
    const error = ref('') // a catalog key
    const you = computed(() => asked.value?.you || {})

    const refused = (e) => {
      const err = e?.response?.data?.error
      if (GONE.includes(err?.code)) state.value = 'gone'
      return err
    }
    const load = async () => {
      // Another site must not put this question under its own page.
      if (window.top !== window.self) { state.value = 'framed'; return }
      try {
        asked.value = await orgService.connectRequest(request.value)
        state.value = 'ask'
      } catch (e) {
        // a 401 leaves for the sign-in by itself (services/api.js)
        if (e?.response?.status !== 401 && !GONE.includes(refused(e)?.code)) state.value = 'away'
      }
    }
    onMounted(load)
    // a second link in the same tab changes the address, not the page
    watch(request, (r) => { if (!r) return; state.value = 'loading'; error.value = ''; load() })

    const answer = async (what) => {
      if (busy.value) return
      busy.value = what
      error.value = ''
      try {
        const r = what === 'approve'
          ? await orgService.connectApprove(request.value, you.value.id)
          : await orgService.connectDecline(request.value)
        // Back must not return to a question that was answered.
        window.location.replace(r.redirect)
      } catch (e) {
        const err = refused(e)
        busy.value = ''
        if (err?.reason === 'changed' || err?.reason === 'seat') await load()
        if (err?.reason === 'changed') error.value = 'pages.connect.changed'
        else if (err?.reason !== 'seat') error.value = 'pages.connect.failed'
      }
    }
    const linkGoogle = async () => {
      if (busy.value) return
      busy.value = 'google'
      error.value = ''
      try {
        const r = await trialService.googleStart()
        rememberGoogleReturn(route.fullPath)
        window.location.assign(r.url)
      } catch (_) {
        busy.value = ''
        error.value = 'pages.connect.googleAway'
      }
    }
    const signIn = () => {
      rememberReturn(route.fullPath)
      router.push('/auth')
    }

    return { OVER, OBSTACLES, BRANDS, state, asked, you, busy, error, answer, linkGoogle, signIn }
  }
})
</script>

<style scoped lang="scss">
// The auth form's dials (components/auth/AuthForm.vue): the orange family on
// wells and lines, mint for the act that goes on.
.connect-page {
  font-family: var(--font-display);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 26px;
  padding: 40px 14px;
}

.connect-wordmark {
  font-size: clamp(1.6em, 4.6vw, 2.2em);
  letter-spacing: 0.14em;
  color: var(--brown-3);
}

.connect {
  width: min(380px, 100%);
  box-sizing: border-box;
  overflow: hidden;
  background: var(--plaque-coat);
  border: 2px solid var(--grey-6);
  border-radius: var(--radius-sm);
  color: var(--ink);
}

.connect__head {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  color: var(--orange-10);
  font-size: 0.72em;
  letter-spacing: 0.22em;
  text-transform: uppercase;
}

.connect__frieze {
  --frieze-check-ink: var(--orange-10);
  border-top: 1px solid var(--grey-6);
  border-bottom: 1px solid var(--orange-8);
}

.connect__body { padding: 22px 24px 20px; }

.connect__body--still {
  display: flex;
  justify-content: center;
  padding: 44px 24px;
  color: var(--orange-10);
  text-align: center;
}

.connect__app {
  margin: 0;
  font-size: 1.5em;
  font-weight: 400;
  line-height: 1.25;
  letter-spacing: 0.04em;
  overflow-wrap: anywhere;
}

.connect__host {
  margin-top: 2px;
  font-size: 0.8em;
  color: var(--ink-soft);
  overflow-wrap: anywhere;
}

.connect__you {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 18px;
  padding: 8px 10px;
  background: var(--orange-1);
  border: 1px solid var(--orange-3);
  border-radius: var(--radius-xs);
}

.connect__name { min-width: 0; overflow-wrap: anywhere; }

.connect__gets {
  margin-top: 18px;
  font-size: 0.78em;
  letter-spacing: 0.08em;
  color: var(--orange-10);
}

.connect__list {
  margin: 6px 0 0;
  padding: 0;
  list-style: none;
  font-size: 0.9em;

  li {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 4px 0;
  }

  .q-icon { color: var(--orange-8); }
}

.connect__stop {
  margin: 18px 0 0;
  font-size: 0.9em;
  line-height: 1.45;
}

.connect__acts {
  display: flex;
  gap: 8px;
  margin-top: 22px;
}

.connect__act {
  flex: 1 1 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  padding: 6px 12px;
  border: 1px solid var(--orange-4);
  border-radius: var(--radius-xs);
  background: var(--orange-1);
  color: var(--grey-10);
  font: inherit;
  font-size: 0.88em;
  letter-spacing: 0.08em;
  cursor: pointer;

  &:hover:not(:disabled) { border-color: var(--orange-8); }
  &:focus-visible { outline: 2px solid var(--orange-8); outline-offset: 2px; }
  &:disabled { opacity: 0.6; cursor: default; }
}

.connect__act--go {
  border-color: var(--grey-9);
  background: linear-gradient(180deg, var(--teal-11) 0%, var(--teal-12) 100%);
}

// Google's G is drawn on white
.connect__mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #fff;
  line-height: 1;
}

.connect__other {
  display: block;
  margin: 10px auto 0;
  padding: 8px;
  background: none;
  border: none;
  font: inherit;
  font-size: 0.8em;
  color: var(--orange-10);
  text-decoration: underline dotted;
  cursor: pointer;
}

.connect__error {
  margin: 12px 0 0;
  font-size: 0.84em;
  text-align: center;
  color: var(--red-10);
}
</style>
