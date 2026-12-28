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
      <p class="gkeep__line" data-testid="google-keep-off">Keeping a visit with Google is not set up on this server.</p>
    </template>

    <template v-else-if="!kept">
      <div class="gkeep__title">
        <span class="gkeep__mark" aria-hidden="true"><q-icon :name="BRANDS.google" size="12px" /></span>
        <span>Keep this visit with Google</span>
      </div>
      <ul class="gkeep__consent" data-testid="google-keep-consent">
        <li>Google will ask you to let pathos.cloud create and open its own files in your Google Drive. It cannot see or change anything else there.</li>
        <li>We put a copy of what you make in a folder named <b>pathos.cloud</b> in your Drive, so your work lives in your own account and is not erased after the visit.</li>
        <li>The files are sealed. To read your things yourself, download your bag.</li>
        <li>We read your Google account's id and email address, only to sign you back in from any browser.</li>
        <li v-if="moves" data-testid="google-keep-moves">Your things then move to your Drive: this server deletes its copy of each one once it is safely there, and the trial's storage limits no longer apply. Posts, questions and DOG stay limited. If you take our access away at Google, your things show as held elsewhere until you keep again.</li>
        <li v-else>For now it is a copy: your things also stay on this server, and your trial limits stay the same.</li>
      </ul>
      <div class="gkeep__acts">
        <button type="button" class="gkeep__act gkeep__act--go" :disabled="busy || !status.google.can_link" data-obs="trial.google.start" data-testid="google-keep-start" @click="start">
          <q-spinner v-if="busy" size="11px" />
          <span>Continue to Google</span>
        </button>
      </div>
    </template>

    <template v-else>
      <div class="gkeep__title">
        <span class="gkeep__mark" aria-hidden="true"><q-icon :name="BRANDS.googleDrive" size="12px" /></span>
        <span>Kept with Google</span>
      </div>
      <p class="gkeep__line" data-testid="google-keep-account">
        <span class="mono">{{ status.google.email || 'your Google account' }}</span>
        <span v-if="status.google.linked"> · {{ copyText }}</span>
      </p>
      <p class="gkeep__line">
        Come back from any browser with <b>Continue with Google</b>. {{ limitsText }}
      </p>
      <div class="gkeep__acts">
        <button v-if="status.google.linked" type="button" class="gkeep__act" :disabled="busy" data-obs="trial.google.sync" data-testid="google-keep-sync" @click="sync">
          <q-spinner v-if="busy === 'sync'" size="11px" />
          <span>Copy now</span>
        </button>
        <a v-if="status.google.folder_url" class="gkeep__act" :href="status.google.folder_url" target="_blank" rel="noopener" data-obs="trial.google.folder">Open the folder</a>
        <button v-if="!confirming" type="button" class="gkeep__act" :disabled="busy" data-obs="trial.google.unlink" data-testid="google-keep-unlink" @click="confirming = true">Stop keeping</button>
      </div>
      <div v-if="confirming" class="gkeep__confirm" role="alertdialog" aria-label="Stop keeping with Google">
        <p class="gkeep__line">
          <template v-if="status.google.mode === 'outsourced'">Your things come back from your Drive to this server first, and the trial's storage limits apply again. </template>Your visit becomes a guest visit again and is erased after it. The folder stays in your Drive: delete it there if you want it gone.
        </p>
        <div class="gkeep__acts">
          <button type="button" class="gkeep__act gkeep__act--go" :disabled="busy" data-testid="google-keep-unlink-yes" @click="unlink">Stop keeping</button>
          <button type="button" class="gkeep__act" :disabled="busy" @click="confirming = false">Cancel</button>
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

const ERRORS = {
  40330: 'The organization that hosts guests does not let them choose their storage.',
  40351: 'This is a guest\'s door. Link Google from your identity window.',
  40400: 'Nothing is linked for this visit.',
  40930: 'Your things are on your Drive and could not all be brought back, so nothing changed. If Google no longer lets us in, keep with the same account again first.',
  40972: 'Your things are on another Google account\'s Drive. Keep with that account again, or stop keeping first.',
  50711: 'There is no room on this server for your things to come back to right now. They stay on your Drive.',
  50320: 'Keeping a visit with Google is not set up on this server.',
  50322: 'Google Drive did not answer. Try again in a moment.',
  40110: 'Google no longer lets us write to your Drive. Stop keeping, then keep again.'
}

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
    const error = ref('')
    const confirming = ref(false)

    const kept = computed(() => !!status.value?.google?.login)
    const say = (e) => {
      const err = e?.response?.data?.error || e?.error || {}
      error.value = ERRORS[err.code] || err.message || 'That did not work. Try again.'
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
      if (g.sync) return 'copying now…'
      if (g.mode === 'outsourced' && (!g.state || g.state === 'ok')) return 'moved to your Drive'
      if (g.state && g.state !== 'ok') return g.state === 'revoked' ? 'Google no longer lets us in: keep with the same account again' : (g.state === 'unreachable' ? 'Google Drive is not answering' : 'the last copy did not finish')
      if (!g.last_sync_at) return 'the first copy is on its way'
      return `copied ${new Date(g.last_sync_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}`
    })
    const limitsText = computed(() => {
      const l = status.value?.limits || {}
      if (l.storage === 'lifted') return 'Your things live on your Drive, so the trial\'s storage limits no longer apply.'
      if (l.reason === 'mirror') return 'Your things are on their way to your Drive. The storage limits lift when they are all there.'
      return 'It is a copy for now, so your trial limits stay.'
    })

    // The browser leaves for Google; the dance ends on /#/feed?gticket=…
    const start = async () => {
      if (busy.value) return
      busy.value = 'start'
      error.value = ''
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
      error.value = ''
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
      error.value = ''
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
  border-radius: var(--radius-xs);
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
  border-radius: var(--radius-xs);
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
  border-radius: var(--radius-xs);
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
