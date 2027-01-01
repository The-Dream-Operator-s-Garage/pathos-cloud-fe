<template>
  <!-- KEEP A VISIT WITH GOOGLE (2026-12-27, docs/plans/free-trial.md § Thread
       T12 as built). A guest (a hosted ghost) links Google and is kept: a
       copy of what it makes goes to its own Drive, Google signs it back in
       from any browser, and the idle sweep no longer erases it.

       TWO FACES, one component:
         not kept   THE CONSENT, in plain words, before the browser leaves
                    for Google: what is stored on their Drive and why, what
                    we read of their account, and what does not change yet.
                    Then one act, "Continue to Google".
         kept       the account, when the last copy was made, "Copy now",
                    the folder's door, and "Stop keeping".

       THE BRIEF (specs/styling.md § Brief for a new component):
         Name and folder        trial/GoogleKeep.vue
         What it shows          a tool: a consent and its one act
         Colour family          orange (identity)
         Size tier              a section of a window (the identity window,
                                the farewell banner, the auth form's wall)
         Family member          none wrapped: it is a well, like BudgetMeter
         Slots it fills         a title, a list, the acts, a status line
         What it nests          nothing
         Frieze                 none
         Corners                `--radius-xs`, inside every host's
         Phone                  the acts wrap; nothing else changes
         New tokens             none
         Plates                 A1 (palette), A4 (the auth plaque) -->
  <section v-if="status" class="gkeep" :class="{ 'gkeep--bare': bare }" data-obs="trial.google" data-testid="google-keep" :data-kept="kept ? '1' : '0'">
    <template v-if="!status.google.configured">
      <p class="gkeep__line" data-testid="google-keep-off">{{ $t('trial.keep.off') }}</p>
    </template>

    <template v-else-if="!kept">
      <div class="gkeep__title">
        <span class="gkeep__mark" aria-hidden="true"><q-icon :name="BRANDS.google" size="12px" /></span>
        <span>{{ $t('trial.keep.title') }}</span>
      </div>
      <ul class="gkeep__consent" data-testid="google-keep-consent">
        <li>{{ $t('trial.keep.consent.access') }}</li>
        <i18n-t keypath="trial.keep.consent.folder" tag="li" scope="global">
          <template #folder><b>pathos.cloud</b></template>
        </i18n-t>
        <li>{{ $t('trial.keep.consent.sealed') }}</li>
        <li>{{ $t('trial.keep.consent.account') }}</li>
        <li v-if="moves" data-testid="google-keep-moves">{{ $t('trial.keep.consent.moves') }}</li>
        <li v-else>{{ $t('trial.keep.consent.copies') }}</li>
      </ul>
      <div class="gkeep__acts">
        <button type="button" class="gkeep__act gkeep__act--go" :disabled="busy || !status.google.can_link" data-obs="trial.google.start" data-testid="google-keep-start" @click="start">
          <q-spinner v-if="busy" size="11px" />
          <span>{{ $t('trial.keep.start') }}</span>
        </button>
      </div>
    </template>

    <template v-else>
      <div class="gkeep__title">
        <span class="gkeep__mark" aria-hidden="true"><q-icon :name="BRANDS.googleDrive" size="12px" /></span>
        <span>{{ $t('trial.keep.kept') }}</span>
      </div>
      <p class="gkeep__line" data-testid="google-keep-account">
        <span class="mono">{{ status.google.email || $t('trial.keep.someAccount') }}</span>
        <span v-if="status.google.linked"> · {{ copyText }}</span>
      </p>
      <p class="gkeep__line">
        <i18n-t keypath="trial.keep.comeBack" scope="global"><template #action><b>{{ $t('auth.google.continue') }}</b></template></i18n-t> {{ limitsText }}
      </p>
      <div class="gkeep__acts">
        <button v-if="status.google.linked" type="button" class="gkeep__act" :disabled="busy" data-obs="trial.google.sync" data-testid="google-keep-sync" @click="sync">
          <q-spinner v-if="busy === 'sync'" size="11px" />
          <span>{{ $t('trial.keep.copyNow') }}</span>
        </button>
        <a v-if="status.google.folder_url" class="gkeep__act" :href="status.google.folder_url" target="_blank" rel="noopener" data-obs="trial.google.folder">{{ $t('trial.keep.folder') }}</a>
        <button v-if="!confirming" type="button" class="gkeep__act" :disabled="busy" data-obs="trial.google.unlink" data-testid="google-keep-unlink" @click="confirming = true">{{ $t('trial.keep.stop') }}</button>
      </div>
      <div v-if="confirming" class="gkeep__confirm" role="alertdialog" :aria-label="$t('trial.keep.stopTitle')">
        <p class="gkeep__line">
          <template v-if="status.google.mode === 'outsourced'">{{ $t('trial.keep.stopReturns') + ' ' }}</template>{{ $t('trial.keep.stopWarning') }}
        </p>
        <div class="gkeep__acts">
          <button type="button" class="gkeep__act gkeep__act--go" :disabled="busy" data-testid="google-keep-unlink-yes" @click="unlink">{{ $t('trial.keep.stopConfirm') }}</button>
          <button type="button" class="gkeep__act" :disabled="busy" @click="confirming = false">{{ $t('common.action.cancel') }}</button>
        </div>
      </div>
    </template>

    <p v-if="error" class="gkeep__error" role="alert" data-testid="google-keep-error">{{ error }}</p>
  </section>
</template>

<script>
import { defineComponent, ref, computed, onMounted } from 'vue'
import { trialService } from 'src/services/trial.service'
import { useAuthStore } from 'src/stores/auth'
import { isGhostSession, noteGhostGoogle } from 'src/utils/session'
import { BRANDS } from 'src/utils/brandIcons'
import { t, has, errorOf, errorText, formatDate } from 'src/i18n'

export default defineComponent({
  name: 'GoogleKeep',
  props: {
    // No rim and no fill: the host already draws a well (the farewell, the wall).
    bare: { type: Boolean, default: false }
  },
  // `changed` (the API's status): the ghost was kept, copied or released.
  emits: ['changed'],
  setup (props, { emit }) {
    const status = ref(null)
    const busy = ref(false)
    const failure = ref(null) // what went wrong, as a function that says it
    const error = computed(() => (failure.value ? failure.value() : ''))
    const confirming = ref(false)

    const kept = computed(() => !!status.value?.google?.login)
    const say = (e) => {
      // These codes have their own words here, English included.
      const own = `trial.keep.errors.${errorOf(e)?.code}`
      failure.value = () => (has(own) ? t(own) : errorText(e, { fallback: t('trial.keep.failed') }))
    }
    const take = (r) => {
      status.value = r
      noteGhostGoogle(r)
      try { useAuthStore().adoptSession() } catch (_) { /* no store yet */ }
      emit('changed', r)
    }
    const load = async () => {
      if (!isGhostSession()) return
      try {
        const r = await trialService.googleStatus()
        if (r?.success) take(r)
      } catch (_) { /* the trial is off, or the API is away: draw nothing */ }
    }
    onMounted(load)

    // Does this server move a kept visit's things to the Drive (free trial
    // T13), or only copy them? `offload-off` = it only copies.
    const moves = computed(() => status.value?.limits?.reason !== 'offload-off')
    const copyText = computed(() => {
      const g = status.value?.google || {}
      if (g.sync) return t('trial.keep.copying')
      if (g.mode === 'outsourced' && (!g.state || g.state === 'ok')) return t('trial.keep.moved')
      if (g.state && g.state !== 'ok') return g.state === 'revoked' ? t('trial.keep.revoked') : (g.state === 'unreachable' ? t('trial.keep.unreachable') : t('trial.keep.unfinished'))
      if (!g.last_sync_at) return t('trial.keep.firstCopy')
      return t('trial.keep.copied', { when: formatDate(g.last_sync_at, { dateStyle: 'medium', timeStyle: 'short' }) })
    })
    const limitsText = computed(() => {
      const l = status.value?.limits || {}
      if (l.storage === 'lifted') return t('trial.keep.limitsLifted')
      if (l.reason === 'mirror') return t('trial.keep.limitsMoving')
      return t('trial.keep.limitsStay')
    })

    // The browser leaves for Google; the dance ends on /#/feed?gticket=…
    const start = async () => {
      if (busy.value) return
      busy.value = 'start'
      failure.value = null
      try {
        const r = await trialService.googleStart()
        if (r?.success && r.url) { window.location.assign(r.url); return }
        say(r)
      } catch (e) { say(e) }
      busy.value = false
    }
    const sync = async () => {
      if (busy.value) return
      busy.value = 'sync'
      failure.value = null
      try {
        const r = await trialService.googleSync()
        if (!r?.success) say(r)
        await load()
      } catch (e) { say(e) }
      busy.value = false
    }
    const unlink = async () => {
      if (busy.value) return
      busy.value = 'unlink'
      failure.value = null
      try {
        const r = await trialService.googleUnlink()
        if (r?.success) { confirming.value = false; take(r) } else say(r)
      } catch (e) { say(e) }
      busy.value = false
    }

    return { status, kept, busy, error, confirming, copyText, limitsText, moves, start, sync, unlink, BRANDS }
  }
})
</script>

<style lang="scss" scoped>
// The identity family's well, as the budget meter wears it.
.gkeep {
  margin: 0 0 8px;
  padding: 6px 8px 8px;
  border: 1px solid var(--orange-3);
  border-radius: var(--dock-inner-r, var(--radius-xs));
  background: var(--orange-1);
  color: var(--orange-10);
  text-align: left;
}

.gkeep--bare {
  margin: 8px 0 0;
  padding: 6px 0 0;
  border: 0;
  border-top: 1px solid var(--orange-3);
  border-radius: 0;
  background: transparent;
}

.gkeep__title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-family: var(--font-display);
  font-size: 0.74em;
  font-weight: 600;
}

.gkeep__mark {
  display: grid;
  place-items: center;
  flex: none;
  width: 16px;
  height: 16px;
  border-radius: var(--dock-inner-r, var(--radius-xs));
  background: var(--light-cream);
}

.gkeep__consent {
  margin: 6px 0 0;
  padding: 0 0 0 16px;
  font-family: var(--font-body);
  font-size: 0.76em;
  line-height: 1.4;
  color: var(--ink);

  li + li { margin-top: 3px; }
}

.gkeep__line {
  margin: 4px 0 0;
  font-family: var(--font-body);
  font-size: 0.76em;
  line-height: 1.4;
  color: var(--ink);
  overflow-wrap: anywhere;
}

.gkeep__acts {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 8px 0 0;
}

.gkeep__act {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 24px;
  padding: 0 9px;
  border: 1px solid var(--orange-8);
  border-radius: var(--dock-inner-r, var(--radius-xs));
  background: var(--light-cream);
  color: var(--orange-10);
  font-family: var(--font-display);
  font-size: 0.68em;
  text-decoration: none;
  cursor: pointer;

  &--go { background: var(--orange-8); color: var(--light-cream); }
  &:hover:not(:disabled),
  &:focus-visible { background: var(--orange-10); color: var(--light-cream); outline: none; }
  &:disabled { opacity: 0.6; cursor: default; }
}

.gkeep__confirm {
  margin: 8px 0 0;
  padding: 6px 0 0;
  border-top: 1px solid var(--orange-3);
}

.gkeep__error {
  margin: 6px 0 0;
  font-family: var(--font-body);
  font-size: 0.74em;
  line-height: 1.35;
  color: var(--red-10);
}
</style>
