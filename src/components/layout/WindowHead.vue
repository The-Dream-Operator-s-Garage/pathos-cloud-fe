<template>
  <!-- THE HEAD OF A GREY WINDOW (identity, dashboard, navigation stack): the
       lights at the left, the name in the middle of the window, everything
       else (the default slot) at the right. -->
  <header class="window-head">
    <div class="traffic window-head__lights">
      <button v-for="l in shown" :key="l.act" :data-obs="obs + '.' + l.act" type="button"
        class="traffic__dot" :class="'traffic__dot--' + l.tone" :title="l.tip" @click.stop="$emit(l.act)">
        <q-icon :name="l.icon" />
      </button>
    </div>
    <div class="window-head__name">
      <q-icon v-if="icon" :name="icon" size="14px" class="window-head__icon" />
      <span class="window-head__title dock-bar__title nasalization" :class="titleClass" :title="title">{{ title }}</span>
    </div>
    <div class="window-head__info"><slot /></div>
  </header>
</template>

<script>
import { defineComponent, computed } from 'vue'
import { t } from 'src/i18n'

export default defineComponent({
  name: 'WindowHead',
  props: {
    title: { type: String, required: true },
    titleClass: { type: String, default: '' },
    icon: { type: String, default: '' },
    // the window's `data-obs` id; each light adds its own word
    obs: { type: String, required: true },
    // the lights this window has, among close · minimize · maximize
    lights: { type: Array, default: () => ['close', 'minimize', 'maximize'] },
    maximized: { type: Boolean, default: false },
    // a light's own words, by act, where the house ones do not fit
    tips: { type: Object, default: () => ({}) }
  },
  emits: ['close', 'minimize', 'maximize'],
  setup (props) {
    const shown = computed(() => [
      { act: 'close', tone: 'red', icon: 'close', tip: props.tips.close || t('common.action.close') },
      { act: 'minimize', tone: 'yellow', icon: 'remove', tip: props.tips.minimize || t('common.window.minimize') },
      {
        act: 'maximize',
        tone: 'green',
        icon: props.maximized ? 'close_fullscreen' : 'open_in_full',
        tip: props.tips.maximize || (props.maximized ? t('common.window.restoreSize') : t('common.window.maximize'))
      }
    ].filter((l) => props.lights.includes(l.act)))
    return { shown }
  }
})
</script>

<style scoped lang="scss">
// Doubled class: outranks the `.dock-bar` rules of the footprints it sits in.
// No line under it: the band's outer lip is that line.
.window-head.window-head {
  flex: 0 0 auto;
  display: grid;
  // Two equal sides keep the name in the middle of the WINDOW; a long name
  // takes from both and then ends in an ellipsis.
  grid-template-columns: minmax(max-content, 1fr) minmax(0, max-content) minmax(48px, 1fr);
  align-items: center;
  gap: 8px;
  height: var(--dock-bar-h);
  padding: 0 8px;
  box-sizing: border-box;
  background: var(--plaque-coat);
  border-bottom: 0;
  user-select: none;
}

.window-head .window-head__lights { position: static; }

.window-head__name {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: 0;
  color: var(--dock-ink);
}
.window-head__icon { flex: 0 0 auto; }
.window-head .window-head__title {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: inherit;
  font-size: 0.72em;
  letter-spacing: 0.06em;
}

.window-head__info {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
  min-width: 0;
  overflow: hidden;
  font-size: 0.64em;
  color: var(--dock-ink-mute);
  :slotted(.mono) { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
}
</style>
