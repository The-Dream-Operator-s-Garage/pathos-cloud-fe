<template>
  <!-- THE FAREWELL (2026-12-27, docs/plans/free-trial.md § The farewell):
       Talavero holding a bag of the ghost's items, with two ways to keep
       them. It floats over the shell and never blocks it: no scrim, no
       focus trap, Escape or the light closes it. When it opens and why is
       `utils/farewell.js`.

       THE ART is allegue's own drawing (assets/talavero/talavero-bag.webp,
       1152 × 864, transparent). It is shown whole at its own 4:3, never
       cropped, recoloured or redrawn: `object-fit: contain` in a 4:3 box.

       THE BRIEF (specs/styling.md § Brief for a new component):
         Name and folder        trial/FarewellBanner.vue
         What it shows          a layout piece: one floating notice with
                                two acts
         Colour family          orange (identity): the acts and the rim ink;
                                the surface is the chrome plaque
         Size tier              a floating plaque: the art at 480 × 360 (the
                                plan's size) over the words; on a window
                                under 760 px tall, or a phone, the art
                                stands beside the words, smaller
         Family member          the chrome plaque: `--plaque-coat`, a 2px
                                `--grey-6` rim, the head's light, a
                                FriezeChecker under the head
         Slots it fills         head (light, title) · frieze · body (art,
                                words, acts, status)
         What it nests          nothing
         Frieze                 FriezeChecker rows 2
         Corners                outer `--radius-sm`; the acts `--radius-xs`
         Phone                  full width less 8px a side, above the
                                footer bar; the art's box shrinks with it
         New tokens             none
         Plates                 B5 (mascot), A2 (checker bands), A4 (plaque) -->
  <transition name="farewell">
    <section
      v-if="state.open"
      class="farewell"
      role="dialog"
      aria-labelledby="farewell-title"
      :data-signal="state.signal"
      data-obs="farewell"
      data-testid="farewell"
      @keydown.esc="close"
    >
      <header class="farewell__head">
        <button type="button" class="traffic__dot traffic__dot--red farewell__close" :title="$t('common.action.notNow')" :aria-label="$t('common.action.close')" data-obs="farewell.close" data-testid="farewell-close" @click="close" />
        <h2 id="farewell-title" class="farewell__title nasalization">{{ $t('trial.farewell.title') }}</h2>
      </header>
      <FriezeChecker :rows="2" class="farewell__frieze" />

      <div class="farewell__body">
        <!-- While the Google consent is open the art steps aside: the words need the room. -->
        <div v-if="phase !== 'google'" class="farewell__art">
          <img :src="bag" width="1152" height="864" :alt="$t('trial.farewell.art')" data-testid="farewell-art">
        </div>
        <div class="farewell__words">
          <p class="farewell__lead">{{ $t('trial.farewell.lead') }}</p>
          <p v-if="kept" class="farewell__note" data-testid="farewell-kept">
            {{ $t('trial.farewell.noteKept') }}
          </p>
          <p v-else class="farewell__note" data-testid="farewell-note">
            {{ $t('trial.farewell.note') }}
          </p>

          <div class="farewell__acts">
            <button
              ref="firstAct"
              type="button"
              class="farewell__act farewell__act--bag"
              :disabled="phase === 'packing'"
              data-obs="farewell.download"
              data-testid="farewell-download"
              @click="download"
            >
              <q-spinner v-if="phase === 'packing'" size="12px" />
              <q-icon v-else name="shopping_bag" size="14px" />
              <span>{{ phase === 'packing' ? $t('trial.farewell.packing') : phase === 'done' ? $t('trial.farewell.downloadAgain') : $t('trial.farewell.download') }}</span>
            </button>
            <button v-if="!kept" type="button" class="farewell__act" :aria-expanded="phase === 'google'" data-obs="farewell.google" data-testid="farewell-google" @click="google">
              <span class="farewell__gmark" aria-hidden="true"><q-icon :name="BRANDS.google" size="12px" /></span>
              <span>{{ $t('trial.farewell.google') }}</span>
            </button>
            <!-- THE INVITE DOOR (free trial T16): joining with an invite
                 secret, or entering an account, from this visit takes the
                 visit along as an alter-ego. The act opens the form. -->
            <button type="button" class="farewell__act" data-obs="farewell.invite" data-testid="farewell-invite" @click="invite">
              <q-icon name="vpn_key" size="13px" />
              <span>{{ $t('trial.farewell.invite') }}</span>
            </button>
          </div>

          <!-- THE GOOGLE DOOR (free trial T12): the consent in plain
               words, then the browser leaves for Google. -->
          <GoogleKeep v-if="phase === 'google'" bare />

          <p v-if="status" class="farewell__status" :class="'is-' + phase" role="status" data-testid="farewell-status">{{ status }}</p>
        </div>
      </div>
    </section>
  </transition>
</template>

<script>
import { defineComponent, ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import FriezeChecker from 'src/components/layout/FriezeChecker.vue'
import { farewell, closeFarewell, installFarewellSignals, sessionState } from 'src/utils/farewell'
import { packageService, packageErrorText } from 'src/services/package.service'
import GoogleKeep from 'src/components/trial/GoogleKeep.vue'
import { useAuthStore } from 'src/stores/auth'
import { obs } from 'src/utils/obsClient'
import { ghostUser as sessionUser } from 'src/utils/session'
import { BRANDS } from 'src/utils/brandIcons'
import { openAuthInSideViewer } from 'src/stores/flyoutViewers'
import bag from 'src/assets/talavero/talavero-bag.webp'
import { t, sizeText } from 'src/i18n'

const size = (bytes) => (bytes >= 1048576 ? sizeText(bytes / 1048576, 1, 'MB') : sizeText(Math.max(1, Math.round(bytes / 1024)), 0, 'KB'))

export default defineComponent({
  name: 'FarewellBanner',
  components: { FriezeChecker, GoogleKeep },
  setup () {
    const auth = useAuthStore()
    // A guest kept with Google (free trial T12): nothing is erased, so the
    // banner offers the bag alone.
    const kept = computed(() => !!auth.user?.google)
    const phase = ref('idle') // idle | packing | done | error | google
    // The line under the acts, as a function that says it: it follows a
    // change of language while it stands.
    const said = ref(null)
    const status = computed(() => (said.value ? said.value() : ''))
    const firstAct = ref(null)
    let uninstall = null

    onMounted(() => { uninstall = installFarewellSignals() })
    onBeforeUnmount(() => { if (uninstall) uninstall() })

    // Opened from the chip, the person asked for it: the first act takes
    // the focus. On a signal it does not steal the focus from what they do.
    watch(() => farewell.open, async (open) => {
      if (!open) return
      phase.value = 'idle'
      said.value = farewell.signal === 'wall' ? () => t('trial.farewell.wall') : null
      if (farewell.signal === 'chip') { await nextTick(); firstAct.value?.focus() }
    })

    const close = () => closeFarewell()

    const download = async () => {
      if (phase.value === 'packing') return
      phase.value = 'packing'
      said.value = () => t('trial.farewell.packingWhat')
      const r = await packageService.exportBag(sessionState(), { hash: String(sessionUser()?.path || '').split('/').pop() })
      if (!r.ok) {
        phase.value = 'error'
        said.value = () => packageErrorText(r.error)
        return
      }
      packageService.save(r.blob, r.filename)
      obs.door('package')
      phase.value = 'done'
      said.value = () => t('trial.farewell.saved', { file: r.filename, size: size(r.bytes) })
    }

    // THE GOOGLE DOOR (free trial T12): the act opens the consent
    // (GoogleKeep), and its own act sends the browser to Google. The funnel's
    // `door.google` is recorded when the link lands (MainLayout), not here.
    const google = () => {
      phase.value = phase.value === 'google' ? 'idle' : 'google'
      said.value = null
    }

    // THE INVITE DOOR (free trial T16): the form, where the join half says
    // the visit comes along. The banner steps aside for it.
    // The funnel's `door.invite` is recorded by the API when the invite is
    // redeemed with the visit in hand, not when this act is pressed.
    const invite = () => {
      closeFarewell()
      openAuthInSideViewer({ reason: 'carry' })
    }

    return { state: farewell, phase, status, kept, firstAct, close, download, google, invite, bag, BRANDS }
  }
})
</script>

<style lang="scss" scoped>
.farewell {
  position: fixed;
  right: 16px;
  bottom: calc(var(--nav-bar-h, 37px) + 16px);
  z-index: 5200;
  // 480 for the art and the rim's 2px a side.
  width: 484px;
  max-width: calc(100vw - 16px);
  background: var(--plaque-coat);
  border: 2px solid var(--grey-6);
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow-raised);
  color: var(--ink);
  overflow: hidden;
}

.farewell__head {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 24px;
  padding: 0 8px;
}

.farewell__close { flex: none; width: var(--traffic-d); height: var(--traffic-d); }

.farewell__title {
  margin: 0;
  font-size: 0.8em;
  font-weight: 600;
  line-height: 1;
  color: var(--orange-10);
}

.farewell__frieze {
  --frieze-check-ink: var(--orange-10);
  --frieze-check-lip: var(--light-cream);
}

.farewell__body { display: block; }

// The art at the size the plan gives it, 480 × 360: its own 4:3, whole. The
// box is sized and the picture is contained, never cropped.
.farewell__art {
  width: 480px;
  max-width: 100%;
  aspect-ratio: 4 / 3;
  min-width: 0;

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
}

.farewell__words { min-width: 0; padding: 6px 12px 12px; }

.farewell__lead {
  margin: 0 0 4px;
  font-family: var(--font-display);
  font-size: 0.86em;
  line-height: 1.25;
  color: var(--ink);
}

.farewell__note,
.farewell__status {
  margin: 0;
  font-size: 0.76em;
  line-height: 1.4;
  color: var(--ink-soft);
}

.farewell__acts {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 10px 0 0;
}

.farewell__act {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 26px;
  padding: 0 10px;
  border: 1px solid var(--orange-8);
  border-radius: var(--radius-xs);
  background: var(--light-cream);
  color: var(--orange-10);
  font-family: var(--font-display);
  font-size: 0.7em;
  cursor: pointer;

  &--bag { background: var(--orange-8); color: var(--light-cream); }
  &:hover:not(:disabled),
  &:focus-visible { background: var(--orange-10); color: var(--light-cream); outline: none; }
  &:disabled { opacity: 0.7; cursor: default; }
}

.farewell__gmark {
  display: grid;
  place-items: center;
  width: 16px;
  height: 16px;
  border-radius: var(--radius-xs);
  background: var(--light-cream);
}

.farewell__status {
  margin-top: 8px;
  padding-top: 6px;
  border-top: 1px solid var(--grey-5);

  &.is-error { color: var(--red-10); }
  &.is-done { color: var(--ink); }
}

// It rises from the footer bar. With reduced motion it simply appears.
.farewell-enter-active,
.farewell-leave-active { transition: transform 0.22s ease, opacity 0.22s ease; }
.farewell-enter-from,
.farewell-leave-to { transform: translateY(16px); opacity: 0; }

@media (prefers-reduced-motion: reduce) {
  .farewell-enter-active,
  .farewell-leave-active { transition: none; }
  .farewell-enter-from,
  .farewell-leave-to { transform: none; }
}

// A SHORT WINDOW cannot hold the art at 480 × 360 over the words: there the
// art stands beside them, smaller, still whole.
@media (max-height: 759px), (max-width: 600px) {
  .farewell__body {
    display: grid;
    grid-template-columns: 200px minmax(0, 1fr);
    gap: 10px;
    align-items: center;
    padding: 10px 12px 12px 8px;
  }
  .farewell__art { width: auto; }
  .farewell__words { padding: 0; }
}

@media (max-width: 600px) {
  .farewell {
    right: 8px;
    left: 8px;
    width: auto;
    bottom: calc(var(--nav-bar-h, 37px) + 8px);
  }
  .farewell__body { grid-template-columns: 132px minmax(0, 1fr); padding-left: 6px; }
  .farewell__close { width: 20px; height: 20px; }
}
</style>
