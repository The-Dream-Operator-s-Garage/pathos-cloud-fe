<template>
  <!-- THE TYPING BLOCK MICRO (keylogger wave 1) — one TYPING_BLOCK as the
       family's nano pill. A block is a skeleton instance, so the pill is the
       stock skeleton MicroChip wearing the keyboard glyph:
         extended   `⌨ typing / 6.2s · 40 typed ⤢`   the block in a few words
         collapsed  `⌨ 5a78b5…`                       a panel's header pill
       Nothing is restyled; the address stays on the tooltip. -->
  <MicroChip
    kind="skeletons"
    icon="keyboard"
    :type-label="$t('typing.block.chip')"
    :id="block.id"
    :path="block.ref || ''"
    :full-address="block.ref || ''"
    :display="collapsed || !summary ? '' : words"
    :collapsed="collapsed"
    :verify="verify"
    :expand="expand"
    :icon-size="iconSize"
    data-testid="typing-block-micro"
  />
</template>

<script>
import { defineComponent, computed } from 'vue'
import MicroChip from 'src/components/shared/MicroChip.vue'
import { blockSummary } from 'src/utils/typingView'

export default defineComponent({
  name: 'TypingBlockMicro',
  components: { MicroChip },
  props: {
    // A block card of docs/concepts/typing.md § 8.
    block: { type: Object, required: true },
    // The panel-header pill: the hash cut to six digits, no door.
    collapsed: { type: Boolean, default: false },
    // Extended only: print the block's duration and counts in the hash slot
    // (off = the hash, as on every other chip).
    summary: { type: Boolean, default: true },
    // Through to MicroChip: resolve the chain verdict, draw the door.
    verify: { type: Boolean, default: true },
    expand: { type: Boolean, default: true },
    iconSize: { type: String, default: '10px' }
  },
  setup (props) {
    const words = computed(() => blockSummary(props.block))
    return { words }
  }
})
</script>
