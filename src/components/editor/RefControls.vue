<template>
  <!-- The selector every reference carries while its text is edited: mini
       viewer or pill, and remove. mousedown is held so that pressing one
       never takes the focus from the field being written in. -->
  <span class="ref-controls" role="group" :aria-label="$t('shared.editor.refControls')" @mousedown.prevent.stop @click.stop>
    <button
      v-for="x in TIERS" :key="x.tier"
      type="button" class="ref-controls__btn"
      :class="{ 'is-on': tier === x.tier }"
      :aria-pressed="tier === x.tier ? 'true' : 'false'"
      :title="$t(x.say)" :aria-label="$t(x.say)" :data-tier="x.tier"
      @click="tier !== x.tier && $emit('tier', x.tier)"
    ><q-icon :name="x.icon" size="13px" /></button>
    <button
      type="button" class="ref-controls__btn ref-controls__btn--x"
      :title="$t('shared.editor.refRemove')" :aria-label="$t('shared.editor.refRemove')"
      @click="$emit('remove')"
    ><q-icon name="close" size="13px" /></button>
  </span>
</template>

<script>
import { defineComponent } from 'vue'

const TIERS = [
  { tier: 'mini', icon: 'web_asset', say: 'shared.editor.asMini' },
  { tier: 'pill', icon: 'sym_o_pill', say: 'shared.editor.asPill' }
]

export default defineComponent({
  name: 'RefControls',
  props: { tier: { type: String, default: 'pill' } }, // mini | pill
  emits: ['tier', 'remove'],
  setup: () => ({ TIERS })
})
</script>

<style lang="scss" scoped>
// `--ref-tone` is the element's own ink, set by the container.
.ref-controls {
  display: inline-flex;
  flex: 0 0 auto;
  height: 18px;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--ref-tone, var(--ink)) 45%, var(--light-cream));
  border-radius: 4px;
  background: var(--light-cream);
}
.ref-controls__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--ref-tone, var(--ink));
  cursor: pointer;
  &:hover { background: color-mix(in srgb, var(--ref-tone, var(--ink)) 14%, transparent); }
  &.is-on { background: var(--ref-tone, var(--ink)); color: var(--light-cream); cursor: default; }
  &:focus-visible { outline: 2px solid var(--ref-tone, var(--ink)); outline-offset: -2px; }
}
.ref-controls__btn + .ref-controls__btn { border-inline-start: 1px solid color-mix(in srgb, var(--ref-tone, var(--ink)) 30%, var(--light-cream)); }
@media (pointer: coarse) {
  .ref-controls { height: 26px; }
  .ref-controls__btn { width: 30px; }
}
</style>
