<template>
  <!-- THE TYPING PANEL — the frame a page gives a TypingSection (keylogger
       wave 2): the section owns no box, so the viewers (node, post, skeleton)
       mount THIS. It draws nothing at all until the section has something to
       say: a node with no trace, a ref that takes none, a 403 or a 404 leave
       no frame, no title and no gap behind (`v-show` on the frame; the
       section inside is asked without its loading row).
       `caption` names what the trace belongs to when a page shows several
       (the skeleton view: one per node bound in a field).
       LAZY: a page that shows several panels does not ask for every trace's
       events and bodies at once. A lazy panel (the default for a captioned
       one) asks GET /api/refs/typing WITHOUT `events`, shows the verdict and
       the block cards, and asks again with `events=1` when its reader opens
       the replay. -->
  <section
    v-show="shown"
    class="typing-panel"
    data-testid="typing-panel"
    :data-state="state"
    :data-typing-of="caption || null"
  >
    <div v-if="caption || canOpen" class="typing-panel__caption mono">
      <span v-if="caption">{{ caption }}</span>
      <span class="typing-panel__fill" />
      <button
        v-if="canOpen"
        type="button"
        class="typing-panel__open"
        title="Read the events and show the replay of this trace"
        data-testid="typing-panel-open"
        @click="opened = true"
      ><q-icon name="play_arrow" size="12px" />show the replay</button>
    </div>
    <div class="typing-panel__body">
      <TypingSection
        ref="section"
        :address="address"
        :events="withEvents"
        :loading-row="false"
        @state="state = $event"
        @loaded="onLoaded"
        @published="$emit('published', $event)"
      />
    </div>
  </section>
</template>

<script>
import { defineComponent, ref, computed, watch } from 'vue'
import TypingSection from './TypingSection.vue'

export default defineComponent({
  name: 'TypingPanel',
  components: { TypingSection },
  props: {
    // `nodes/<hash>`, `posts/<hash>` or a POST instance's `skeletons/<hash>`
    // (a post resolves to its CONTENT node on the server).
    address: { type: String, default: '' },
    caption: { type: String, default: '' },
    events: { type: Boolean, default: true },
    // null = lazy when the panel carries a caption (one of several on a page)
    lazy: { type: Boolean, default: null }
  },
  emits: ['loaded', 'published'],
  setup (props, { emit, expose }) {
    const state = ref('none')
    const section = ref(null)
    const opened = ref(false)
    const replayable = ref(false)
    const shown = computed(() => !!props.address && state.value !== 'none' && state.value !== 'loading')
    const isLazy = computed(() => (props.lazy == null ? !!props.caption : props.lazy))
    const withEvents = computed(() => props.events && (!isLazy.value || opened.value))
    // the door to the events: only for a reader who may replay the trace
    const canOpen = computed(() => props.events && isLazy.value && !opened.value && replayable.value)
    const onLoaded = (response) => {
      replayable.value = !!response?.can_replay
      emit('loaded', response)
    }
    // another trace in the same frame starts closed again
    watch(() => props.address, () => { opened.value = false; replayable.value = false })
    expose({ reload: () => section.value?.reload() })
    return { state, section, shown, opened, withEvents, canOpen, onLoaded }
  }
})
</script>

<style lang="scss" scoped>
// The viewers' side-panel family (`.versions-panel`): white body, hairline
// rule. The tokens are stated here so the panel reads the same on a page
// that defines none of them.
.typing-panel {
  --panel-body: #ffffff;
  --panel-rule: #e2e6ed;
  --panel-ink: #2c3d4e;
  --panel-ink-2: #5b6c82;
  flex: 0 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  background: var(--panel-body);
  border: 1px solid var(--panel-rule);
  border-radius: var(--radius-md, 4px);
  color: var(--panel-ink);
  overflow: hidden;
}
.typing-panel__caption {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px 0;
  font-size: 0.7em;
  letter-spacing: 0.04em;
  color: var(--panel-ink-2);
}
.typing-panel__fill { flex: 1 1 auto; }
.typing-panel__open {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 0 6px;
  border: 1px solid var(--panel-rule);
  border-radius: 3px;
  background: transparent;
  color: var(--panel-ink-2);
  font: inherit;
  line-height: 1.6;
  cursor: pointer;
  &:hover, &:focus-visible { color: var(--panel-ink); border-color: var(--panel-ink-2); }
}
.typing-panel__body {
  min-height: 0;
  overflow-y: auto;
  padding: 8px 10px;
  scrollbar-width: thin;
}
</style>
