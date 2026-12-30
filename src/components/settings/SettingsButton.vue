<template>
  <!-- THE SETTINGS PIECE (doc/ui/shell.md § NavigationBar). The footer's
       gear: its button and the small panel it opens over the bar, on the
       labeling queue's pattern (labels/LabelQueueButton.vue). One section
       today, the language; a new setting is one more `.settings__section`.
       The panel stays open after a choice, so the change is seen from it. -->
  <button
    data-obs="footer.settings"
    data-testid="settings-button"
    type="button"
    class="settings-btn"
    :class="{ 'is-open': open }"
    :title="$t('shell.settings.title')"
    :aria-label="$t('shell.settings.title')"
    aria-haspopup="dialog"
    :aria-expanded="open"
    @click.stop
  >
    <q-icon name="settings" class="settings-btn__glyph" />
    <q-menu
      v-model="open"
      anchor="top middle" self="bottom middle" :offset="[0, 6]"
      class="settings-menu"
    >
      <div class="settings" role="dialog" :aria-label="$t('shell.settings.title')" data-testid="settings-panel" @click.stop>
        <div class="settings__head">{{ $t('shell.settings.title') }}</div>
        <section class="settings__section">
          <h3 class="settings__name">{{ $t('identity.language.title') }}</h3>
          <LanguageSwitch />
        </section>
      </div>
    </q-menu>
  </button>
</template>

<script>
import { defineComponent, ref } from 'vue'
import LanguageSwitch from 'src/components/identity/LanguageSwitch.vue'

export default defineComponent({
  name: 'SettingsButton',
  components: { LanguageSwitch },
  setup () {
    return { open: ref(false) }
  }
})
</script>

<style lang="scss" scoped>
// The queue button's seat, number for number.
.settings-btn {
  flex: 1 1 auto;
  min-width: 0;
  align-self: stretch;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--grey-9);
  cursor: pointer;

  &:hover { background: var(--grey-3); }
  &.is-open { background: var(--grey-4); color: var(--grey-10); }
  &:focus-visible { outline: 2px solid var(--orange-8); outline-offset: -4px; }
}
.settings-btn__glyph { font-size: 17px; }

.settings {
  width: 300px;
  max-width: calc(100vw - 16px);
  background: var(--light-cream);
  color: var(--ink-1);
}
.settings__head {
  padding: 6px 10px;
  background: var(--grey-3);
  border-bottom: 1px solid var(--grey-6);
  font-family: var(--font-display);
  font-size: 12px;
}
.settings__section { padding: 8px 10px 10px; }
.settings__name {
  margin: 0 0 6px;
  font-family: var(--font-display);
  font-size: 11px;
  font-weight: 400;
  line-height: 1.3;
  color: var(--grey-9);
}
</style>
