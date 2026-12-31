<template>
  <!-- WHAT THE ELEMENT WILL WEAR (2026-12-30, user ask: "use our universal
       label coloring"): the card byline's own two marks, the moment line and
       the label rail, so this row reads the way the published card will. The
       author is not repeated here: the chip above already names them. -->
  <div class="label-box">
    <span class="label-box__moment" :style="momentStyle" :title="$t('maker.labelBox.momentTip')">
      <q-icon name="schedule" size="12px" class="label-box__clock" />
      <span class="label-box__moment-text">{{ $t('maker.labelBox.moment') }}</span>
    </span>
    <LabelBundleRail
      inert wrap
      :labels="rows"
      :removable="userLabels.map((l) => l.id)"
      @remove="$emit('remove-label', $event)"
    />
  </div>
</template>

<script>
import { defineComponent, computed, reactive, watch } from 'vue'
import LabelBundleRail from 'src/components/labels/LabelBundleRail.vue'
import { recoverAncestry } from 'src/utils/labelChain'
import { kindFor } from 'src/utils/kinds'

const momentKind = kindFor('moments')

export default defineComponent({
  name: 'LabelBox',
  components: { LabelBundleRail },
  emits: ['remove-label'],

  props: {
    // The signing identity: a label of someone's own tree is drawn under the
    // face that attaches it.
    author: { type: Object, default: null },
    // Real labels auto-attached by the backend (POST > ORIGINAL etc.)
    canonicLabels: { type: Array, default: () => [] },
    // Labels the user picked (removable)
    userLabels: { type: Array, default: () => [] }
  },

  setup (props) {
    // A leaf row names its parent and grandparent only; the rail wants the
    // whole ancestry, so each label's chain is read once.
    const chains = reactive({})
    const all = computed(() => [...props.canonicLabels, ...props.userLabels])
    watch(all, (list) => {
      for (const l of list) {
        if (!l?.id || l.id in chains) continue
        chains[l.id] = null
        recoverAncestry(l.id).then((c) => { if (c.length) chains[l.id] = c })
      }
    }, { immediate: true })

    // Until its chain lands a label stands on the names its row carries.
    const nearChain = (l) => [
      ...[l.grandparent_name, l.parent_name].filter(Boolean).map((name) => ({ id: 'near:' + name, name })),
      { id: l.id, name: l.name }
    ]
    const rows = computed(() => all.value.map((l) => ({
      ...l,
      chain: chains[l.id] || nearChain(l),
      added_by: l.system_label ? null : props.author
    })))

    const momentStyle = { '--kind-accent': momentKind.color, '--kind-ink': momentKind.ink }
    return { rows, momentStyle }
  }
})
</script>

<style lang="scss" scoped>
.label-box {
  --row-h: 20px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 3px 8px;
  min-width: 0;
  // two rows of plates, then it scrolls: many labels never push the editor down
  max-height: 44px;
  overflow-y: auto;
  scrollbar-width: thin;
  // the rail letters in em off the card's body size
  font-size: 14px;
}
.label-box__moment {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  height: var(--row-h);
  font-family: 'Space Mono', monospace;
  font-size: 0.72em;
  font-weight: 700;
  color: var(--kind-ink);
}
.label-box__clock { color: var(--kind-accent); }
.label-box__moment-text { border-bottom: 1px solid currentColor; line-height: 1.25; }
</style>
