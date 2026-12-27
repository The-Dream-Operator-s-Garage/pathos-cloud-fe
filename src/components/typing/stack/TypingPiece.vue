<template>
  <!-- THE HEADER'S TYPING PIECE (keylogger wave 2, F4; plan § 4.2, typing.md
       § 9.7 as amended 2026-12-26: "the switch is in the TOP BAR, not the
       footer"). ⭐ 2026-12-26, later — A PUZZLE BLOCK OF ITS OWN (user ask:
       "separating the typing section into its own puzzle block, putting the
       individually typed letters inside their own bubble. also separate the
       extended version of the component and unravel it when clicking"): it was
       a chip inside the stack strip for its first hours. Now it is a piece of
       the header's magnets like Back, the strip and the planet
       (utils/headerMagnets `typing`), its home locked one cell into the
       strip's right end (MediaTabsBar `snapCream` → `--typing-l`):
         ⠿ ⌨ (a)   dots, icon, and ONE character in its bubble: the one just
                   typed (TypingPulseCell)
         ⠿ ⌨ ( )   after a short idle the bubble is empty
       It is the recorder's always-visible state, three faces (§ 9.7):
         on       recording                     ink, a lit dot
         off      switched off                  muted, struck through
         waiting  the notice is not answered,   muted, a dotted bubble; not
                  or the state is not read yet  recording
       and it carries this session's count of blocks the door refused for good
       (§ 9.6), on the icon's corner in the lit dot's place.
       A press unravels the section (TypingStackPanel) from under this piece;
       4px of travel is a drag instead. Desktop only: a phone's row is fixed,
       the piece between the strip and the planet. The first-run notice (§ 9.8)
       is mounted here too: this is the recorder's one mount. With the build
       flag off (quasar.config.js → TYPING_RECORDER) nothing renders.

       The piece itself never re-renders for a keystroke: only the cell inside
       it does, and the bubble's width is fixed. `data-typing="off"` keeps the
       recorder out of everything in here. -->
  <template v-if="typing.flag">
    <button
      ref="pieceEl"
      type="button"
      class="typing-piece"
      :class="['typing-piece--' + face, { 'is-open': open, 'is-busy': typing.busy, 'is-dragging': dragging }]"
      :style="{ '--typing-dx': typingDx + 'px' }"
      :data-typing-face="face"
      data-testid="typing-stack-chip"
      data-typing="off"
      aria-haspopup="dialog"
      :aria-expanded="open ? 'true' : 'false'"
      :aria-label="label"
      :title="label"
      @pointerdown="onDown"
      @pointermove="onMove"
      @pointerup="onUp"
      @pointercancel="onUp"
      @keydown="onPieceKey"
      @click="onClick"
      @dblclick="goHome"
    >
      <span class="typing-piece__edge" aria-hidden="true" />
      <q-icon v-if="!windows.isMobile" name="drag_indicator" size="13px" class="typing-piece__grip" aria-hidden="true" />
      <span class="typing-piece__glyph">
        <q-icon name="keyboard" size="14px" />
        <span v-if="typing.dropped > 0" class="typing-piece__drops" data-testid="typing-stack-drops" :title="dropsTitle">{{ typing.dropped }}</span>
        <span v-else-if="face === 'on'" class="typing-piece__dot" aria-hidden="true" />
      </span>
      <span class="typing-piece__bubble" data-testid="typing-bubble"><TypingPulseCell :active="face === 'on'" /></span>
    </button>
    <Teleport to="body">
      <Transition name="typing-unravel">
        <TypingStackPanel v-if="open" :anchor="pieceEl" @close="open = false" />
      </Transition>
    </Teleport>
    <TypingNotice />
  </template>
</template>

<script>
import { defineComponent, ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useTypingStore } from 'src/stores/typing'
import { useWindowsStore } from 'src/stores/windows'
import { typingDx, saveTypingDx, beginHeaderMove, settleHeaderSoon } from 'src/utils/headerMagnets'
import TypingPulseCell from './TypingPulseCell.vue'
import TypingStackPanel from './TypingStackPanel.vue'
import TypingNotice from 'src/components/typing/recorder/TypingNotice.vue'

export default defineComponent({
  name: 'TypingPiece',
  components: { TypingPulseCell, TypingStackPanel, TypingNotice },
  setup () {
    const typing = useTypingStore()
    const windows = useWindowsStore()
    const pieceEl = ref(null)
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

    // ── a piece of the row (the pair's own gesture, MediaTabsBar): 4px of
    // travel makes the press a drag, and the click that ends one is no press
    const dragging = ref(false)
    let drag = null
    let travelled = false
    const onDown = (e) => {
      travelled = false
      if (windows.isMobile || (e.pointerType === 'mouse' && e.button !== 0)) return
      drag = { id: e.pointerId, x0: e.clientX, magnet: null }
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    const onMove = (e) => {
      if (!drag || e.pointerId !== drag.id) return
      const dx = e.clientX - drag.x0
      if (!travelled) {
        if (Math.abs(dx) < 4) return
        travelled = true
        dragging.value = true
        drag.magnet = beginHeaderMove('typing')
      }
      if (drag.magnet) drag.magnet.moveBy(dx)
    }
    const endDrag = () => {
      if (drag?.magnet) drag.magnet.end()
      drag = null
      dragging.value = false
    }
    const onUp = (e) => { if (drag && e.pointerId === drag.id) endDrag() }
    const onClick = () => { if (!travelled) open.value = !open.value }
    const onPieceKey = (e) => {
      travelled = false // a key's click is always a press
      if (windows.isMobile || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return
      e.preventDefault()
      const cell = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--media-tabs-check-cell')) || 6
      const m = beginHeaderMove('typing', { magnet: 0 })
      if (m) { m.moveBy((e.shiftKey ? 8 : 1) * cell * (e.key === 'ArrowLeft' ? -1 : 1)); m.end() }
    }
    // a double-click puts it back beside the strip, as the other pieces do
    const goHome = () => {
      if (windows.isMobile || !typingDx.value) return
      typingDx.value = 0
      saveTypingDx()
      settleHeaderSoon()
    }

    // A phone has no hover and one pane: a press anywhere else parks the
    // sheet (the stack panel's own rule there). On a desktop it stays until
    // the piece, its close key or Escape, so the side viewer can be read
    // beside it.
    const onDocDown = (e) => {
      if (!open.value || !windows.isMobile) return
      const t = e.target
      if (pieceEl.value?.contains(t) || t?.closest?.('.typing-stack-panel, .typing-notice')) return
      open.value = false
    }
    const onKey = (e) => { if (open.value && e.key === 'Escape') open.value = false }
    onMounted(() => {
      // the row gives the piece its room only while there is one (_tokens.scss `--typing-piece-w`)
      if (typing.flag) document.documentElement.classList.add('has-typing-piece')
      document.addEventListener('pointerdown', onDocDown, true)
      document.addEventListener('keydown', onKey)
    })
    onBeforeUnmount(() => {
      document.documentElement.classList.remove('has-typing-piece')
      endDrag()
      document.removeEventListener('pointerdown', onDocDown, true)
      document.removeEventListener('keydown', onKey)
    })

    return { typing, windows, pieceEl, open, face, label, dropsTitle, typingDx, dragging, onDown, onMove, onUp, onClick, onPieceKey, goHome }
  }
})
</script>

<style lang="scss" scoped>
// A PIECE OF THE RAIL: the stack strip's own dress (StackPanel
// `.stack-window.is-parked`): the frieze's inner span between the lips, the
// bar's cream coat, the four-row jigsaw cut and its coin edge.
.typing-piece {
  position: fixed;
  z-index: 3130; // the strip's: over the rail, under every flyout and the lips
  top: calc(var(--header-y, 0px) + var(--media-tabs-lead) + 1px);
  height: calc(var(--media-tabs-frieze-h) - 2px);
  // `--typing-l`: the home seat, on the board (MediaTabsBar `snapCream`); the
  // fallback is the strip's free right end, for the first frame
  left: var(--typing-l, calc(var(--stack-free-r) - var(--typing-piece-join)));
  translate: var(--typing-dx, 0px) 0;
  width: var(--typing-piece-w);
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 1px;
  margin: 0;
  padding: 0 var(--jig-d);
  border: 0;
  border-radius: 0;
  background: var(--plaque-coat);
  color: var(--grey-9);
  font: inherit;
  line-height: 1;
  cursor: grab;
  touch-action: none;
  user-select: none;
  outline: none;
  clip-path: var(--jig-shape-4);
  -webkit-tap-highlight-color: transparent;

  &::before,
  &::after,
  .typing-piece__edge::before {
    content: '';
    position: absolute;
    z-index: 1;
    inset: 0;
    pointer-events: none;
  }
  &::after { background: var(--grey-7, #757575); clip-path: var(--jig-band-4-outer); }
  &::before { background: var(--grey-5, #bdbdbd); clip-path: var(--jig-band-4-mid); }
  .typing-piece__edge::before { background: rgba(255, 255, 255, 0.75); clip-path: var(--jig-band-4-inner); }

  &:focus-visible::after { background: var(--indigo-6, #3f51b5); }
  &.is-dragging { cursor: grabbing; }
  &.is-busy { cursor: progress; }
}
.typing-piece__edge {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.typing-piece__grip { flex: 0 0 auto; color: var(--grey-7); }
.typing-piece__glyph {
  position: relative;
  flex: 0 0 auto;
  display: inline-flex;
  color: var(--grey-8);
}
// held open: the icon in the deep ink, the strip's own sign
.typing-piece.is-open .typing-piece__glyph { color: var(--grey-10, #212121); }

// THE LETTER'S BUBBLE: the strip's tile (its height, its flat cream, its 6px
// corners, the lips' rule ink) round the one character. A fixed width: a
// letter that comes or goes moves nothing.
.typing-piece__bubble {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 15px;
  margin-left: 3px;
  box-sizing: border-box;
  border: 1px solid var(--grey-6, #9e9e9e);
  border-radius: 6px;
  background: var(--plaque-flat, #f8f2e4);
}

// off: muted, the keyboard struck through in the piece's own ink
.typing-piece--off {
  color: var(--grey-7);
  .typing-piece__glyph { opacity: 0.6; }
  .typing-piece__glyph::after {
    content: '';
    position: absolute;
    left: -1px;
    top: 50%;
    width: 16px;
    height: 1.5px;
    background: currentColor;
    transform: rotate(-32deg);
    pointer-events: none;
  }
  .typing-piece__bubble { opacity: 0.6; }
}
// waiting: muted, a dotted bubble
.typing-piece--waiting {
  color: var(--grey-7);
  .typing-piece__glyph { opacity: 0.5; }
  .typing-piece__bubble { border-style: dotted; }
}

// the recording light, on the glyph's corner
.typing-piece__dot {
  position: absolute;
  top: 1px;
  right: -1px;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--q-negative);
  pointer-events: none;
}
// the door's refusals, in the light's place (inside the piece: it is cut to
// the puzzle outline, and a badge hung outside would be clipped)
.typing-piece__drops {
  position: absolute;
  top: -3px;
  right: -4px;
  min-width: 9px;
  height: 9px;
  padding: 0 2px;
  box-sizing: border-box;
  border-radius: 5px;
  background: var(--q-negative);
  color: #fff;
  font-size: 7px;
  font-weight: 700;
  line-height: 9px;
  text-align: center;
}

// THE PHONE'S FIXED ROW: between the strip and the planet, locked into both
// (_components.scss `--phone-planet-l`). It does not slide, and has no dots.
@media (max-width: 600px) {
  .typing-piece {
    left: calc(var(--phone-planet-l) + var(--media-tabs-check-cell) - var(--typing-piece-w));
    translate: none;
    cursor: pointer;
    touch-action: manipulation;
  }
}
</style>
