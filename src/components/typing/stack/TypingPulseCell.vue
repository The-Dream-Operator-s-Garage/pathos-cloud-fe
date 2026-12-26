<template>
  <!-- THE ONE CHARACTER (keylogger wave 2, F4; plan § 4.2). A fixed cell that
       shows the character just typed, at the moment it is typed, replaced by
       the next; a deletion, a paste, a drop, a composition and a change made
       by the page each show their own glyph; whitespace shows ␣ ↵ ⇥. After
       `PULSE_IDLE_MS` with nothing typed it empties: nothing is kept on
       screen.

       It reads the recorder's own signal (`typingPulse`) and nothing else:
       no listener on the document, no look at any field. What the recorder
       never sees (a password, `data-typing="off"`, an auth page, a denied
       field name, anything while it is off) cannot reach it.

       This is the ONLY component that re-renders per keystroke. Its width
       never changes, so nothing around it moves. -->
  <span
    class="typing-pulse"
    :class="{ 'is-live': live, 'is-space': face && face.space, 'is-composed': face && face.composed }"
    data-testid="typing-pulse"
    :data-pulse-kind="face ? face.kind : ''"
    :data-pulse-n="shownN"
    aria-hidden="true"
  ><q-icon v-if="face && face.icon" :name="face.icon" size="10px" /><template v-else-if="face">{{ face.text }}</template></span>
</template>

<script>
import { defineComponent, ref, computed, watch, onBeforeUnmount } from 'vue'
import { typingPulse } from 'src/composables/useTypingRecorder'
import { pulseFace, PULSE_IDLE_MS } from './typingStack'

const FADE_MS = 220

export default defineComponent({
  name: 'TypingPulseCell',
  props: {
    // Off = the cell stays empty whatever arrives (recorder off, or the
    // notice not answered: the chip is its icon alone).
    active: { type: Boolean, default: true }
  },
  setup (props) {
    const shown = ref(null) // the pulse on screen
    const live = ref(false)
    let idle = null
    let clear = null

    const stop = () => {
      clearTimeout(idle)
      clearTimeout(clear)
      idle = clear = null
    }
    const empty = () => {
      stop()
      live.value = false
      shown.value = null
    }

    watch(typingPulse, (p) => {
      if (!props.active || !p) return
      stop()
      shown.value = p
      live.value = true
      idle = setTimeout(() => {
        live.value = false // fades
        clear = setTimeout(() => { shown.value = null }, FADE_MS)
      }, PULSE_IDLE_MS)
    }, { flush: 'sync' })

    watch(() => props.active, (on) => { if (!on) empty() })
    onBeforeUnmount(stop)

    const face = computed(() => pulseFace(shown.value))
    const shownN = computed(() => (shown.value ? shown.value.n : ''))
    return { face, live, shownN }
  }
})
</script>

<style lang="scss" scoped>
// A FIXED cell: one glyph wide whatever it holds, so the chip, the strip and
// the bar never move when the character changes.
.typing-pulse {
  flex: 0 0 11px;
  width: 11px;
  height: 100%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  font-family: 'Space Mono', ui-monospace, monospace;
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
  white-space: pre;
  opacity: 0;
  transition: opacity 0.22s ease;

  &.is-live { opacity: 1; transition: none; }
  // the visible marks of whitespace read lighter than a letter
  &.is-space { font-weight: 400; opacity: 0; }
  &.is-space.is-live { opacity: 0.8; }
  // one composed character: the scrubber's own mark for composed text
  &.is-composed { text-decoration: underline dotted; text-underline-offset: 1px; }
}
</style>
