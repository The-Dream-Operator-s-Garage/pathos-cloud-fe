<template>
  <!-- TYPING BOUND TO NOTHING (keylogger wave 2, F4; plan § 4.2): the blocks
       that produced no node (a search box, a chat line, an abandoned draft),
       one row per surface and field:
         ▸ │ 🏷 SEARCH │ feed-head │ ⌨ 12 blocks │ 🕓 4m ago
       The row unfolds its blocks
       (GET /api/typing/blocks?unbound=1&surface=&field=), newest first; a block opens that TYPING_BLOCK in the side viewer. -->
  <div class="typing-item typing-item--unbound" data-testid="typing-unbound" :data-surface="group.surface" :data-field="group.field || ''" :class="{ 'is-open': open }">
    <div class="typing-row">
      <button
        type="button"
        class="typing-row__caret"
        :aria-expanded="open ? 'true' : 'false'"
        :aria-label="open ? $t('typing.unbound.hide') : $t('typing.unbound.show')"
        @click="toggle"
      >
        <q-icon :name="open ? 'expand_more' : 'chevron_right'" size="14px" />
      </button>
      <button type="button" class="typing-row__body" :title="open ? $t('typing.unbound.hide') : $t('typing.unbound.show')" @click="toggle">
        <MicroChip kind="labels" dense :display="group.surface" :full-address="$t('typing.unbound.surface', { surface: surfaceWord(group.surface) })" :verify="false" :expand="false" />
        <span v-if="group.field" class="typing-pill is-ord mono" :title="$t('typing.unbound.field', { field: group.field })">{{ group.field }}</span>
        <MicroChip kind="skeletons" icon="keyboard" dense :display="countWords" :verify="false" :expand="false" />
        <MicroChip v-if="ago" kind="moments" dense :display="ago" :full-address="$t('typing.lastTyped', { when: whenText(group.last) })" :verify="false" :expand="false" />
      </button>
    </div>

    <div v-if="open" class="typing-item__sub">
      <span v-if="state === 'loading'" class="typing-pill is-quiet"><q-spinner-dots size="12px" /></span>
      <span v-else-if="state === 'error'" class="typing-pill is-quiet">
        <q-icon name="cloud_off" size="10px" />{{ $t('typing.unbound.unread') }}
        <button type="button" class="typing-pill__act" @click="load">{{ $t('common.action.retry') }}</button>
      </span>
      <div class="typing-ver__blocks">
        <TypingBlockRow v-for="b in blocks" :key="b.ref || b.id" :block="b" @opened="$emit('opened')" />
        <span v-if="state === 'ok' && !blocks.length" class="typing-pill is-quiet"><q-icon name="keyboard_hide" size="10px" />{{ $t('typing.unbound.none', { count: seen }) }}</span>
        <span v-if="more" class="typing-pill is-quiet" :title="$t('typing.unbound.olderHint', { count: more })">{{ $t('typing.unbound.older', { count: more }) }}</span>
      </div>
    </div>
  </div>
</template>

<script>
import { defineComponent, ref, computed } from 'vue'
import MicroChip from 'src/components/shared/MicroChip.vue'
import TypingBlockRow from './TypingBlockRow.vue'
import { timeAgo } from 'src/utils/time'
import { surfaceWord, whenText } from 'src/utils/typingView'
import { t } from 'src/i18n'
import { fetchBlocks } from './typingStack'

const PAGE = 50

export default defineComponent({
  name: 'TypingUnboundRow',
  components: { MicroChip, TypingBlockRow },
  props: {
    // `{ surface, field, blocks, last }` (typingStack.js `normalizeUnbound`).
    group: { type: Object, required: true }
  },
  emits: ['opened'],
  setup (props) {
    const open = ref(false)
    const state = ref('idle')
    const blocks = ref([])
    const seen = ref(0)
    const total = ref(0)

    const countWords = computed(() => t('typing.count.blocks', { count: props.group.blocks }, props.group.blocks))
    const ago = computed(() => (props.group.last ? timeAgo(props.group.last) : ''))

    const load = async () => {
      state.value = 'loading'
      try {
        // the door filters by surface and by field (an empty `field=` asks
        // for the blocks with no field, § 8.3); the filter below only matters
        // against a door older than `field=`
        const r = await fetchBlocks({ unbound: 1, surface: props.group.surface, field: props.group.field || '', limit: PAGE, offset: 0 })
        seen.value = r.items.length
        total.value = r.total
        blocks.value = r.items.filter((b) => (b.field || null) === (props.group.field || null))
        state.value = 'ok'
      } catch (_) {
        state.value = 'error'
      }
    }
    const toggle = () => {
      open.value = !open.value
      if (open.value && (state.value === 'idle' || state.value === 'error')) load()
    }
    const more = computed(() => (state.value === 'ok' && total.value > seen.value ? total.value - seen.value : 0))

    return { open, state, whenText, blocks, seen, more, countWords, ago, load, toggle, surfaceWord }
  }
})
</script>
