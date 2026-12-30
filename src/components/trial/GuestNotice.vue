<template>
  <!-- THE GUEST'S NOTICE: what a visit without an account means, said once
       per guest on the landing. A small plaque that blocks nothing: no
       scrim, no focus trap; its button, the light or Escape closes it. The
       words are allegue's approved text; the full version is the policy's
       "Guests" section, one click away.

       It stands at the bar's right end (the typing notice has the left) and
       steps aside while the farewell is open there. On a phone it hangs
       under the header, and the typing notice waits until it is closed
       (utils/guestNotice.js). -->
  <section
    v-if="state.open && !farewell.open"
    class="guest-notice"
    role="region"
    aria-labelledby="guest-notice-title"
    data-typing="off"
    data-obs="guest-notice"
    data-testid="guest-notice"
    @keydown.esc="close"
  >
    <header class="guest-notice__head">
      <button type="button" class="traffic__dot traffic__dot--red guest-notice__close" :title="$t('common.action.close')" :aria-label="$t('common.action.close')" data-obs="guest-notice.close" @click="close" />
      <h2 id="guest-notice-title" class="guest-notice__title nasalization">{{ $t('trial.guest.title') }}</h2>
    </header>
    <FriezeChecker :rows="2" class="guest-notice__frieze" />
    <p class="guest-notice__text">
      {{ $t('trial.guest.text') }}
      <a class="guest-notice__link" href="/#/privacy" target="_blank" rel="noopener" data-obs="guest-notice.privacy">{{ $t('trial.guest.privacy') }}</a>
    </p>
    <button type="button" class="guest-notice__act" data-obs="guest-notice.ok" data-testid="guest-notice-ok" @click="close">{{ $t('trial.guest.ok') }}</button>
  </section>
</template>

<script>
import { defineComponent } from 'vue'
import FriezeChecker from 'src/components/layout/FriezeChecker.vue'
import { farewell } from 'src/utils/farewell'
import { guestNotice } from 'src/utils/guestNotice'
import { guestNoticeDue, noteGuestNotice } from 'src/utils/session'

export default defineComponent({
  name: 'GuestNotice',
  components: { FriezeChecker },
  setup () {
    // A session change reloads the page, so once at mount is enough. No reset
    // on unmount: when the layout is swapped the new copy is set up first, and
    // the old one's cleanup would close it.
    guestNotice.open = guestNoticeDue()
    const close = () => { guestNotice.open = false; noteGuestNotice() }
    return { state: guestNotice, farewell, close }
  }
})
</script>

<style lang="scss" scoped>
.guest-notice {
  position: fixed;
  right: 16px;
  bottom: calc(var(--nav-bar-h, 37px) + 16px);
  z-index: 3200; // over the footer and the docks, under Quasar's dialogs
  width: min(340px, calc(100vw - 16px));
  background: var(--plaque-coat);
  border: 2px solid var(--grey-6);
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow-raised);
  color: var(--ink);
  overflow: hidden;
}

.guest-notice__head {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 24px;
  padding: 0 8px;
}

.guest-notice__close { flex: none; width: var(--traffic-d); height: var(--traffic-d); }

.guest-notice__title {
  margin: 0;
  font-size: 0.8em;
  font-weight: 600;
  line-height: 1;
  color: var(--orange-10);
}

.guest-notice__frieze {
  --frieze-check-ink: var(--orange-10);
  --frieze-check-lip: var(--light-cream);
}

.guest-notice__text {
  margin: 0;
  padding: 8px 12px;
  font-size: 0.8em;
  line-height: 1.45;
}

.guest-notice__link { color: var(--orange-10); font-weight: 600; text-decoration: underline; }

.guest-notice__act {
  display: block;
  height: 26px;
  margin: 0 12px 10px auto;
  padding: 0 12px;
  border: 1px solid var(--orange-8);
  border-radius: var(--radius-xs);
  background: var(--light-cream);
  color: var(--orange-10);
  font-family: var(--font-display);
  font-size: 0.7em;
  cursor: pointer;

  &:hover,
  &:focus-visible { background: var(--orange-10); color: var(--light-cream); outline: none; }
}

@media (max-width: 600px) {
  .guest-notice {
    top: 76px; // under the phone header's two rows
    right: 8px;
    bottom: auto;
    left: 8px;
    width: auto;
  }
  .guest-notice__close { width: 20px; height: 20px; }
}
</style>
