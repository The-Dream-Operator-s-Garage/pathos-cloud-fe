<template>
  <!-- ONE BLOCK OF TYPING in the header's typing panel (keylogger wave 2,
       F4): the family's block pill and its start, on a row that opens that
       TYPING_BLOCK in the side viewer. A block locked to this reader is the
       house LockedChip (its own door: ask for access); a block its owner
       threw away or erased is its § 4.6 stub, which opens nothing. -->
  <LockedChip v-if="locked" :address="address" data-testid="typing-block-locked" />
  <span v-else-if="gone" class="typing-pill is-gap" data-testid="typing-block-gone" :title="address">
    <q-icon name="delete_outline" size="10px" />{{ block.erased ? 'a block erased by its owner' : 'a block in its owner\'s bin' }}
  </span>
  <button
    v-else
    type="button"
    class="typing-row__body typing-block-row"
    data-typing-open="block"
    :data-block="block.ref"
    :title="`Open this typing block in the side viewer (${words})`"
    @click="open"
  >
    <TypingBlockMicro :block="block" :verify="false" :expand="false" />
    <MicroChip v-if="started" kind="moments" dense :display="started" :full-address="`started ${block.started_at} (the client's clock)`" :verify="false" :expand="false" />
    <span v-if="block.late" class="typing-pill is-gap" title="the block's own clock and the server's receipt are more than two minutes apart">late</span>
  </button>
</template>

<script>
import { defineComponent, computed } from 'vue'
import MicroChip from 'src/components/shared/MicroChip.vue'
import LockedChip from 'src/components/shared/LockedChip.vue'
import TypingBlockMicro from 'src/components/typing/TypingBlockMicro.vue'
import { isStub, isGone, stubAddress, blockSummary, fmtStamp } from 'src/utils/typingView'
import { openTypingBlock } from './typingStack'

export default defineComponent({
  name: 'TypingBlockRow',
  components: { MicroChip, LockedChip, TypingBlockMicro },
  props: {
    // A block card of docs/concepts/typing.md § 8, or one of its stubs.
    block: { type: Object, required: true }
  },
  emits: ['opened'],
  setup (props, { emit }) {
    const gone = computed(() => isGone(props.block))
    const locked = computed(() => isStub(props.block) && !gone.value)
    const address = computed(() => stubAddress(props.block))
    const words = computed(() => blockSummary(props.block))
    const started = computed(() => fmtStamp(props.block.started_at))
    const open = () => { if (openTypingBlock(props.block.ref)) emit('opened') }
    return { gone, locked, address, words, started, open }
  }
})
</script>
