<template>
  <!-- THE TYPING PANEL — the frame a page gives a TypingSection (keylogger
       wave 2): the section owns no box, so the viewers (node, post, skeleton)
       mount THIS. It draws nothing at all until the section has something to
       say: a node with no trace, a ref that takes none, a 403 or a 404 leave
       no frame, no title and no gap behind (`v-show` on the frame; the
       section inside is asked without its loading row).
       `caption` names what the trace belongs to when a page shows several
       (the skeleton view: one per node bound in a field). -->
  <section
    v-show="shown"
    class="typing-panel"
    data-testid="typing-panel"
    :data-state="state"
    :data-typing-of="caption || null"
  >
    <div v-if="caption" class="typing-panel__caption mono">{{ caption }}</div>
    <div class="typing-panel__body">
      <TypingSection
        ref="section"
        :address="address"
        :events="events"
        :loading-row="false"
        @state="state = $event"
        @loaded="$emit('loaded', $event)"
        @published="$emit('published', $event)"
      />
    </div>
  </section>
</template>

<script>
import { defineComponent, ref, computed } from 'vue'
import TypingSection from './TypingSection.vue'

export default defineComponent({
  name: 'TypingPanel',
  components: { TypingSection },
  props: {
    // `nodes/<hash>`, `posts/<hash>` or a POST instance's `skeletons/<hash>`
    // (a post resolves to its CONTENT node on the server).
    address: { type: String, default: '' },
    caption: { type: String, default: '' },
    events: { type: Boolean, default: true }
  },
  emits: ['loaded', 'published'],
  setup (props, { expose }) {
    const state = ref('none')
    const section = ref(null)
    const shown = computed(() => !!props.address && state.value !== 'none' && state.value !== 'loading')
    expose({ reload: () => section.value?.reload() })
    return { state, section, shown }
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
  padding: 4px 10px 0;
  font-size: 0.7em;
  letter-spacing: 0.04em;
  color: var(--panel-ink-2);
}
.typing-panel__body {
  min-height: 0;
  overflow-y: auto;
  padding: 8px 10px;
  scrollbar-width: thin;
}
</style>
