<template>
  <div class="nav-btn create-btn create-btn--capture" :class="{ 'is-active': lit }">
    <!-- THE CAPTURE SECTION of the footer: a creation chip like its neighbours
         (grip, glyph, word), with one small button per method inside it. The
         glyph and the word open the window on the tabs it has; a method opens
         it on a new tab of that method. On a phone it is the glyph alone: the
         window's own menu holds the methods. -->
    <span v-if="!phone" class="nav-btn__grip" data-obs="footer.capture.grip" @pointerdown="$emit('grip-down', $event)">
      <q-icon name="drag_indicator" size="15px" />
    </span>
    <span v-if="!phone" class="nav-btn__grip-rule" />
    <button type="button" class="capture-chip__open" data-obs="footer.capture" :title="$t('shell.capture.open')" @click="$emit('open')">
      <q-icon name="adjust" size="17px" class="capture-chip__glyph" />
      <span class="capture-chip__word">{{ $t('shell.capture.word') }}</span>
    </button>
    <template v-if="!phone">
      <span class="nav-btn__grip-rule capture-chip__rule" />
      <span class="capture-chip__methods">
        <button
          v-for="m in METHODS"
          :key="m"
          type="button"
          class="capture-chip__method"
          :data-obs="'footer.capture.' + m"
          :data-method="m"
          :title="$t(`common.capture.${m}.title`)"
          :aria-label="$t(`common.capture.${m}.act`)"
          @click="$emit('open', m)"
        >
          <q-icon :name="ICONS[m]" size="15px" />
        </button>
      </span>
    </template>
  </div>
</template>

<script>
import { defineComponent } from 'vue'
import { METHOD_ICONS } from 'src/stores/capture'

// the order the footer shows them in
const METHODS = ['notepad', 'camera', 'recorder', 'file', 'link']

export default defineComponent({
  name: 'CaptureChip',
  props: {
    // the window stands open: the glyph lights, as its neighbours' do
    lit: { type: Boolean, default: false },
    phone: { type: Boolean, default: false }
  },
  emits: ['open', 'grip-down'],
  setup: () => ({ METHODS, ICONS: METHOD_ICONS })
})
</script>

<style lang="scss" scoped>
// The box, its puzzle sides, its rim and its colours are the creation chips'
// (NavigationBar.vue, `.create-btn`); this is what stands inside.
.create-btn--capture {
  display: inline-flex;
  align-items: center;
  box-sizing: border-box;
  user-select: none;
}
.capture-chip__open,
.capture-chip__method {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  align-self: stretch;
  padding: 0;
  border: 0;
  background: none;
  color: var(--chip-word);
  font: inherit;
  cursor: pointer;
  text-shadow: var(--chip-carve);
  // inside: the chip's outline is a clip path, which would cut an outer ring
  &:focus-visible { outline: 2px solid var(--chip-rim); outline-offset: -3px; }
}
.capture-chip__open { flex: 1 1 auto; gap: 4px; padding: 0 6px; }
// the chips' word, size and tracking (NavigationBar.vue, `.nav-btn__label`)
.capture-chip__word {
  display: none;
  font-family: var(--font-display);
  font-size: 11.5px;
  line-height: 1;
  letter-spacing: 0.05em;
  white-space: nowrap;
  text-shadow: none;
}
@media (min-width: 1024px) { .create-btn--capture[data-fit='full'] .capture-chip__word { display: inline; } }
.create-btn--capture[data-fit='glyph'] {
  .capture-chip__rule, .capture-chip__methods { display: none; }
}
.nav-btn__grip { margin-left: 0 !important; } // the chips' own seat for the handle
.capture-chip__methods { display: inline-flex; align-self: stretch; flex: 0 0 auto; padding-left: 2px; }
.capture-chip__method {
  width: 20px;
  transition: background 0.12s, color 0.12s;
  &:hover { background: var(--chip-rim); color: var(--light-cream); text-shadow: none; }
}
.is-active .capture-chip__glyph {
  color: var(--chip-glow);
  text-shadow:
    0 0 2px color-mix(in srgb, var(--chip-rim) 80%, transparent),
    0 0 6px color-mix(in srgb, var(--chip-glow) 70%, transparent);
}
</style>
