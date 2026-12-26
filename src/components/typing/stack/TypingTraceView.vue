<template>
  <!-- A TYPING TRACE IN THE SIDE VIEWER (keylogger wave 2, F4; plan § 4.2):
       what an item or a version of the header's typing section opens. The
       text's own pill (its door to the text's card, here in the viewer),
       then the viewer family's TypingSection for that address, read-only,
       scrolled to the version that was pressed.
       The section draws NOTHING when there is no trace to show (no blocks,
       not readable, not supported): this face then says so in one pill, so
       the viewer is never an empty box. -->
  <div class="typing-trace-view" data-testid="typing-trace-view" :data-ref="address" :data-version="version || ''" :data-state="state">
    <div class="typing-trace-view__head">
      <MicroChip
        :kind="chipKind"
        :hash-str="hash"
        :full-address="address"
        :display="label"
        :verify="false"
      />
      <span v-if="state === 'none'" class="typing-trace-view__note" data-testid="typing-trace-none">
        <q-icon name="keyboard_hide" size="11px" />no typing trace to show for this text
      </span>
    </div>
    <div ref="bodyEl" class="typing-trace-view__body">
      <TypingSection :address="address" @loaded="onLoaded" @state="onState" />
    </div>
  </div>
</template>

<script>
import { defineComponent, ref, computed, nextTick } from 'vue'
import MicroChip from 'src/components/shared/MicroChip.vue'
import TypingSection from 'src/components/typing/TypingSection.vue'

export default defineComponent({
  name: 'TypingTraceView',
  components: { MicroChip, TypingSection },
  props: {
    // `nodes/<hash>`, `posts/<hash>` or a POST instance's `skeletons/<hash>`.
    address: { type: String, required: true },
    // `nodes/<hash>` of the version to land on; null = the top.
    version: { type: String, default: null },
    label: { type: String, default: '' }
  },
  setup (props) {
    const bodyEl = ref(null)
    const state = ref('loading')
    const hash = computed(() => props.address.split('/').pop())
    const chipKind = computed(() => props.address.split('/')[0])

    const onState = (s) => { state.value = s || 'none' }

    // TypingVersion marks each version with its index in `versions[]`.
    const onLoaded = async (res) => {
      if (!props.version || !res) return
      const i = (res.versions || []).findIndex((v) => v && v.ref === props.version)
      if (i < 0) return
      await nextTick()
      const el = bodyEl.value?.querySelector(`[data-testid="typing-version"][data-index="${i}"]`)
      if (!el) return
      el.scrollIntoView({ block: 'start' })
      el.classList.add('is-landed')
    }

    return { bodyEl, state, hash, chipKind, onState, onLoaded }
  }
})
</script>

<style lang="scss" scoped>
.typing-trace-view {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 8px;
  box-sizing: border-box;
}
.typing-trace-view__head {
  flex: 0 0 auto;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.typing-trace-view__note {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 0 6px;
  border: 1px dotted var(--grey-6);
  border-radius: 3px;
  background: var(--plaque-flat, #f8f2e4);
  color: var(--grey-8);
  font-size: 11px;
  line-height: 16px;
}
.typing-trace-view__body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
}
// the version the press named: a rule beside it, so the eye lands there
.typing-trace-view__body :deep(.typing-version.is-landed) {
  box-shadow: -3px 0 0 var(--side-viewer-lip, var(--grey-7));
}
</style>
