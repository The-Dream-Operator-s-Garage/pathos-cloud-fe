<template>
  <!-- THE KEYBOARD CHIP (typing.md § 9.7). Three faces:
         on       recording                      solid keyboard, a lit dot
         off      switched off                   the keyboard struck through
         waiting  the notice is not answered,    the keyboard dimmed, a
                  or the switch is not read yet  dotted rim; not recording
       A press toggles on ⇄ off through PUT /typing/state; on the waiting
       face it brings the notice back. The count is this session's blocks
       the door refused for good (§ 9.6): each is a recorder bug or a
       refused field, so it is shown, never hidden. -->
  <button
    type="button"
    class="typing-chip"
    :class="['typing-chip--' + face, { 'is-busy': typing.busy }]"
    :data-typing-face="face"
    :aria-label="label"
    :aria-pressed="face === 'on'"
    :disabled="typing.busy"
    data-typing="off"
    @click="press"
  >
    <q-icon name="keyboard" size="15px" class="typing-chip__glyph" />
    <span v-if="face === 'on'" class="typing-chip__dot" aria-hidden="true" />
    <span v-if="typing.dropped > 0" class="typing-chip__drops" :title="dropsTitle">{{ typing.dropped }}</span>
    <q-tooltip :delay="300">{{ label }}<template v-if="typing.dropped > 0"> · {{ dropsTitle }}</template></q-tooltip>
  </button>
</template>

<script>
import { defineComponent, computed } from 'vue'
import { useTypingStore } from 'src/stores/typing'

export default defineComponent({
  name: 'TypingChip',
  setup () {
    const typing = useTypingStore()
    const face = computed(() => typing.face)

    const label = computed(() => {
      if (face.value === 'on') return 'Typing trace: recording. Press to switch it off'
      if (face.value === 'off') return 'Typing trace: off. Press to switch it on'
      if (typing.loaded) return 'Typing trace: waiting for your answer, nothing is recorded. Press to read the notice'
      return 'Typing trace: not recording' + (typing.error ? ` (${typing.error})` : '')
    })

    const dropsTitle = computed(() =>
      `${typing.dropped} typing block${typing.dropped === 1 ? '' : 's'} refused by the server this session`)

    const press = () => {
      if (face.value === 'waiting') {
        // the answer is the notice's to take; an unread switch is asked again
        if (typing.loaded) typing.reopenNotice()
        else typing.load()
        return
      }
      typing.toggle()
    }

    return { typing, face, label, dropsTitle, press }
  }
})
</script>

<style lang="scss" scoped>
// A looker, not a puzzle piece: no grip, no offset, nothing the footer's
// slider measures. It stands in the centre run after the bugs chip, on the
// chips' one centre line, 22px tall on the 37px bar.
.typing-chip {
  position: relative;
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 22px;
  margin-left: 6px;
  padding: 0;
  border: 1.5px solid var(--brown-10);
  border-radius: 3px;
  background: var(--light-cream);
  color: var(--brown-10);
  cursor: pointer;
  line-height: 1;
  -webkit-tap-highlight-color: transparent;

  &:focus-visible { outline: 2px solid var(--brown-10); outline-offset: 1px; }
  &.is-busy { cursor: progress; }
}

.typing-chip--on {
  background: var(--brown-10);
  color: var(--light-cream);
}

.typing-chip--off {
  .typing-chip__glyph { opacity: 0.55; }
  // the strike: one diagonal through the glyph, in the chip's own ink
  &::after {
    content: '';
    position: absolute;
    left: 3px;
    right: 3px;
    top: 50%;
    height: 1.5px;
    background: currentColor;
    transform: rotate(-32deg);
    pointer-events: none;
  }
}

.typing-chip--waiting {
  border-style: dotted;
  .typing-chip__glyph { opacity: 0.45; }
}

// the recording light
.typing-chip__dot {
  position: absolute;
  top: 2px;
  right: 2px;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--q-negative);
}

.typing-chip__drops {
  position: absolute;
  top: -6px;
  right: -7px;
  min-width: 13px;
  height: 13px;
  padding: 0 3px;
  border-radius: 7px;
  background: var(--q-negative);
  color: #fff;
  font-size: 9px;
  font-weight: 700;
  line-height: 13px;
  text-align: center;
}
</style>
