<template>
  <!-- THE AUTHOR-KIND MARK (2026-12-27, free trial T11 — docs/concepts/
       labels.md § The author-kind lens). Every feed row carries `made_by`:
       ghost | original | alter_ego | agent | other. An ORIGINAL draws
       nothing (that is the unmarked case, and most of the feed); the other
       four get one quiet nano mark beside the author's name.

       THE BRIEF (specs/styling.md): a marker, not a reference, so it is not
       a MicroChip (nothing opens). Family: the entity kind's slate, from
       kinds.js, because it says something about WHO. Tier: nano. Corners:
       the pill radius. Frieze: none. Phone: unchanged. New tokens: none. -->
  <span
    v-if="mark"
    class="made-by"
    :class="'made-by--' + kind"
    :style="tone"
    :title="mark.title"
    :data-made-by="kind"
    data-testid="made-by"
  >
    <q-icon :name="mark.icon" size="10px" />
    <span class="made-by__word">{{ mark.word }}</span>
  </span>
</template>

<script>
import { defineComponent, computed } from 'vue'
import { kindFor } from 'src/utils/kinds'
import { MADE_BY } from 'src/utils/madeBy'

export default defineComponent({
  name: 'MadeByChip',
  props: {
    kind: { type: String, default: '' }
  },
  setup (props) {
    const mark = computed(() => (props.kind && props.kind !== 'original' ? MADE_BY[props.kind] || null : null))
    const entity = kindFor('entity')
    const tone = { '--made-by-ink': entity.ink, '--made-by-accent': entity.color }
    return { mark, tone }
  }
})
</script>

<style lang="scss" scoped>
.made-by {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  height: 13px;
  padding: 0 5px 0 3px;
  border: 1px solid var(--grey-5);
  border-radius: var(--radius-pill);
  background: var(--grey-2);
  color: var(--made-by-ink);
  font-family: var(--font-mono);
  font-size: 9px;
  line-height: 1;
  white-space: nowrap;
  vertical-align: middle;

  .q-icon { color: var(--made-by-accent); }
}
</style>
