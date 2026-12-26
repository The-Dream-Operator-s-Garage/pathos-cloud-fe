<template>
  <!-- THE HEADER'S TYPING CHIP (keylogger wave 2, F4; plan § 4.2, typing.md
       § 9.7 as amended 2026-12-26: "the switch is in the TOP BAR, not the
       footer"). One more chip in the stack strip's run, between the strip's
       head glyph and its tiles:
         ⌨ a     an icon and ONE character: the one just typed (TypingPulseCell)
         ⌨       after a short idle, the icon alone
       It is the recorder's always-visible state, three faces (§ 9.7):
         on       recording                     ink, a lit dot
         off      switched off                  muted, struck through
         waiting  the notice is not answered,   muted, a dotted rim; not
                  or the state is not read yet  recording
       and it carries this session's count of blocks the door refused for good
       (§ 9.6), which the footer chip carried until today.
       A press opens the expanded section (TypingStackPanel) under the rail,
       where the on/off switch is. The first-run notice (§ 9.8) is mounted
       here too: this is the recorder's one mount. With the build flag off
       (quasar.config.js → TYPING_RECORDER) nothing renders.

       The chip itself never re-renders for a keystroke: only the cell inside
       it does, and the cell's width is fixed. `data-typing="off"` keeps the
       recorder out of everything in here. -->
  <template v-if="typing.flag">
    <button
      ref="chipEl"
      type="button"
      class="typing-stack-chip"
      :class="['typing-stack-chip--' + face, { 'is-open': open, 'is-busy': typing.busy }]"
      :data-typing-face="face"
      data-testid="typing-stack-chip"
      data-typing="off"
      aria-haspopup="dialog"
      :aria-expanded="open ? 'true' : 'false'"
      :aria-label="label"
      :title="label"
      @click.stop="toggle"
      @dblclick.stop
    >
      <q-icon name="keyboard" size="12px" class="typing-stack-chip__glyph" />
      <span v-if="face === 'on'" class="typing-stack-chip__dot" aria-hidden="true" />
      <TypingPulseCell :active="typing.recording" />
      <span v-if="typing.dropped > 0" class="typing-stack-chip__drops" data-testid="typing-stack-drops" :title="dropsTitle">{{ typing.dropped }}</span>
    </button>
    <TypingStackPanel v-if="open" :anchor="anchorEl" @close="open = false" />
    <TypingNotice />
  </template>
</template>

<script>
import { defineComponent, ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useTypingStore } from 'src/stores/typing'
import { useWindowsStore } from 'src/stores/windows'
import TypingPulseCell from './TypingPulseCell.vue'
import TypingStackPanel from './TypingStackPanel.vue'
import TypingNotice from 'src/components/typing/recorder/TypingNotice.vue'

export default defineComponent({
  name: 'TypingStackChip',
  components: { TypingPulseCell, TypingStackPanel, TypingNotice },
  setup () {
    const typing = useTypingStore()
    const windows = useWindowsStore()
    const chipEl = ref(null)
    const anchorEl = ref(null)
    const open = ref(false)
    const face = computed(() => typing.face)

    const label = computed(() => {
      const tail = typing.dropped > 0 ? ` · ${dropsTitle.value}` : ''
      if (face.value === 'on') return 'Typing trace: recording. Open the typing section' + tail
      if (face.value === 'off') return 'Typing trace: off. Open the typing section to switch it on' + tail
      if (typing.loaded) return 'Typing trace: waiting for your answer, nothing is recorded. Open the typing section'
      return 'Typing trace: not recording' + (typing.error ? ` (${typing.error})` : '')
    })
    const dropsTitle = computed(() =>
      `${typing.dropped} typing block${typing.dropped === 1 ? '' : 's'} refused by the server this session`)

    const toggle = () => {
      // the piece of the bar this chip stands in: the panel hangs under it
      anchorEl.value = chipEl.value?.closest('.stack-window') || chipEl.value
      open.value = !open.value
    }

    // A phone has no hover and one pane: a press anywhere else parks the
    // sheet (the stack panel's own rule there). On a desktop it stays until
    // the chip, its close key or Escape, so the side viewer can be read
    // beside it.
    const onDocDown = (e) => {
      if (!open.value || !windows.isMobile) return
      const t = e.target
      if (chipEl.value?.contains(t) || t?.closest?.('.typing-stack-panel, .typing-notice')) return
      open.value = false
    }
    const onKey = (e) => { if (open.value && e.key === 'Escape') open.value = false }
    onMounted(() => {
      document.addEventListener('pointerdown', onDocDown, true)
      document.addEventListener('keydown', onKey)
    })
    onBeforeUnmount(() => {
      document.removeEventListener('pointerdown', onDocDown, true)
      document.removeEventListener('keydown', onKey)
    })

    return { typing, chipEl, anchorEl, open, face, label, dropsTitle, toggle }
  }
})
</script>

<style lang="scss" scoped>
// A TILE OF THE STRIP: the parked stops' own face (StackPanel
// `.stack-list.is-parked .side-item__btn--rail`: the lips' flat cream, the
// lips' rule ink, the tiles' 6px corners and their height), a few pixels
// wider for the cell. It stands after the strip's head glyph (`order: -1`,
// DOM order after it) and never grows: the wide tile gives it its room.
.typing-stack-chip {
  position: relative;
  order: -1;
  flex: 0 0 auto;
  align-self: center;
  display: inline-flex;
  align-items: center;
  gap: 1px;
  height: 15px; // the tiles' (the lane's `--side-item-h`, set on the list beside this chip)
  margin: 0 3px 0 1px;
  padding: 0 3px 0 4px;
  box-sizing: border-box;
  border: 1px solid var(--grey-6, #9e9e9e);
  border-radius: 6px;
  background: var(--plaque-flat, #f8f2e4);
  color: var(--grey-9);
  font: inherit;
  line-height: 1;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &:focus-visible { outline: 2px solid var(--grey-9); outline-offset: -1px; }
  &.is-busy { cursor: progress; }
  &.is-open { border-color: var(--grey-9); }
}
.typing-stack-chip__glyph { flex: 0 0 auto; }

// off: muted, the keyboard struck through in the chip's own ink
.typing-stack-chip--off {
  color: var(--grey-7);
  .typing-stack-chip__glyph { opacity: 0.6; }
  &::after {
    content: '';
    position: absolute;
    left: 3px;
    top: 50%;
    width: 14px;
    height: 1.5px;
    background: currentColor;
    transform: rotate(-32deg);
    pointer-events: none;
  }
}
// waiting: muted, a dotted rim
.typing-stack-chip--waiting {
  color: var(--grey-7);
  border-style: dotted;
  .typing-stack-chip__glyph { opacity: 0.5; }
}

// the recording light, on the glyph's corner
.typing-stack-chip__dot {
  position: absolute;
  top: 2px;
  left: 14px;
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: var(--q-negative);
  pointer-events: none;
}

// the door's refusals, inside the chip (the strip is cut to the puzzle
// outline: a badge hung outside the chip would be clipped)
.typing-stack-chip__drops {
  flex: 0 0 auto;
  min-width: 11px;
  height: 11px;
  margin-left: 1px;
  padding: 0 2px;
  box-sizing: border-box;
  border-radius: 5px;
  background: var(--q-negative);
  color: #fff;
  font-size: 8px;
  font-weight: 700;
  line-height: 11px;
  text-align: center;
}
</style>
