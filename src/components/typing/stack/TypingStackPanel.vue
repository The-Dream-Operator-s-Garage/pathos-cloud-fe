<template>
  <!-- THE TYPING SECTION, EXPANDED (keylogger wave 2, F4; plan § 4.2,
       typing.md § 9.7). It hangs under the top rail from the typing
       piece's own left edge (⭐ 2026-12-26, later: the stack strip's until the
       piece left it) and UNRAVELS downward from there (`typing-unravel`, the
       transition TypingPiece wraps it in), so nothing of the header is
       covered and no row is added to it.
         HEAD   ⌨ Typing │ state │ THE SWITCH │ close
         FACTS  since when, what waits to be sent, what the door refused
         LIST   the entity's typing paths, one row per written item, newest
                typed first, paged; an item unfolds its versions and their
                blocks; typing bound to nothing comes last, by surface and
                field
       The switch is the recorder's only one (the footer chip is gone): it
       toggles through PUT /api/typing/state by way of the store.
       `data-typing="off"`: nothing typed in here is ever recorded. -->
  <section
    ref="rootEl"
    class="typing-stack-panel"
    :class="{ 'is-phone': windows.isMobile }"
    :style="seat"
    role="dialog"
    :aria-label="$t('typing.stack.label')"
    data-testid="typing-stack-panel"
    data-typing="off"
    tabindex="-1"
    @keydown.esc.stop="$emit('close')"
  >
    <header class="side-head typing-stack-panel__head">
      <q-icon name="keyboard" size="13px" class="side-head__glyph" />
      <span class="side-head__title nasalization"><span class="side-head__label">{{ $t('typing.stack.title') }}</span></span>
      <span class="typing-pill" :class="'is-face-' + face" data-testid="typing-state" :title="stateTitle">{{ stateWord }}</span>
      <button
        type="button"
        class="typing-switch"
        :class="{ 'is-on': face === 'on', 'is-waiting': face === 'waiting' }"
        role="switch"
        :aria-checked="face === 'on' ? 'true' : 'false'"
        :aria-label="switchLabel"
        :title="switchLabel"
        :disabled="typing.busy"
        data-testid="typing-switch"
        @click="onSwitch"
      >
        <span class="typing-switch__knob" aria-hidden="true" />
      </button>
      <button type="button" class="side-head__open" :title="$t('common.action.close')" :aria-label="$t('typing.stack.close')" data-testid="typing-panel-close" @click="$emit('close')">
        <q-icon name="close" size="13px" />
      </button>
    </header>

    <FriezeChecker :rows="2" class="typing-stack-panel__frieze" />

    <div v-if="facts.length || typing.error" class="typing-stack-panel__facts">
      <MicroChip
        v-if="since"
        kind="moments"
        dense
        :display="since"
        :full-address="face === 'on' ? $t('typing.stack.onSince', { when: whenText(typing.since) }) : $t('typing.stack.offSince', { when: whenText(typing.since) })"
        :verify="false"
        :expand="false"
      />
      <span v-for="f in facts" :key="f.key" class="typing-pill" :class="f.cls" :title="f.title" :data-testid="'typing-fact-' + f.key">
        <q-icon :name="f.icon" size="10px" />{{ f.text }}
      </span>
    </div>

    <!-- A guest's recorder keeps its blocks on the device (typing § 17.3):
         no stored trace to list, a report to ask for. -->
    <TypingDeviceReport v-if="typing.device" class="typing-stack-panel__list" />
    <div v-else ref="listEl" class="typing-stack-panel__list" data-testid="typing-items">
      <span v-if="state === 'loading' && !items.length" class="typing-pill is-quiet"><q-spinner-dots size="12px" /></span>
      <span v-else-if="state === 'error'" class="typing-pill is-quiet" data-testid="typing-items-error">
        <q-icon name="cloud_off" size="10px" />{{ $t('typing.stack.unread') }}
        <button type="button" class="typing-pill__act" @click="reload">{{ $t('common.action.retry') }}</button>
      </span>
      <span v-else-if="state === 'ok' && !items.length && !unbound.length" class="typing-pill is-quiet" data-testid="typing-items-empty">
        <q-icon name="keyboard_hide" size="10px" />{{ $t('typing.stack.empty') }}
      </span>
      <span v-if="partialNote" class="typing-pill is-quiet" data-testid="typing-items-partial" :title="partialNote.title">
        <q-icon name="info" size="10px" />{{ partialNote.text }}
      </span>

      <template v-for="it in items" :key="it.key">
        <div v-if="it.locked" class="typing-row" data-testid="typing-item-locked"><LockedChip :address="it.address" /></div>
        <TypingItemRow v-else :item="it" @opened="onOpened" />
      </template>

      <button v-if="remaining > 0" type="button" class="typing-pill is-more" :disabled="state === 'loading'" data-testid="typing-items-more" @click="more">
        <q-icon name="expand_more" size="12px" />{{ $t('common.count.more', { count: remaining }) }}
      </button>

      <template v-if="unbound.length">
        <div class="typing-stack-panel__group" data-testid="typing-unbound-head">
          <span class="typing-pill is-ord" :title="$t('typing.stack.unboundHint')"><q-icon name="link_off" size="10px" />{{ $t('typing.stack.unbound') }}</span>
        </div>
        <TypingUnboundRow v-for="u in unbound" :key="u.key" :group="u" @opened="onOpened" />
      </template>
    </div>

    <footer v-if="!typing.device" class="typing-stack-panel__foot">
      <span class="typing-stack-panel__meta mono" data-testid="typing-items-count">{{ footWords }}</span>
      <span class="typing-stack-panel__fill" />
      <button type="button" class="side-head__open" :title="$t('typing.stack.refresh')" :aria-label="$t('typing.stack.refreshLabel')" :disabled="state === 'loading'" @click="reload">
        <q-icon name="refresh" size="14px" />
      </button>
    </footer>
  </section>
</template>

<script>
import { defineComponent, ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useTypingStore } from 'src/stores/typing'
import { useWindowsStore } from 'src/stores/windows'
import MicroChip from 'src/components/shared/MicroChip.vue'
import LockedChip from 'src/components/shared/LockedChip.vue'
import FriezeChecker from 'src/components/layout/FriezeChecker.vue'
import TypingItemRow from './TypingItemRow.vue'
import TypingDeviceReport from './TypingDeviceReport.vue'
import TypingUnboundRow from './TypingUnboundRow.vue'
import { fmtStamp, whenText } from 'src/utils/typingView'
import { t } from 'src/i18n'
import { fetchItems, ITEMS_PAGE } from './typingStack'

const MIN_W = 340

export default defineComponent({
  name: 'TypingStackPanel',
  components: { MicroChip, LockedChip, FriezeChecker, TypingItemRow, TypingUnboundRow, TypingDeviceReport },
  props: {
    // The piece of the bar the panel hangs under (the typing piece): its left
    // edge is the panel's, wherever the piece is dragged.
    anchor: { type: Object, default: null }
  },
  emits: ['close'],
  setup (props, { emit }) {
    const typing = useTypingStore()
    const windows = useWindowsStore()
    const rootEl = ref(null)
    const listEl = ref(null)

    // ── the seat ────────────────────────────────────────────────────────
    const seat = ref({})
    const place = () => {
      if (windows.isMobile || !props.anchor) { seat.value = {}; return }
      const r = props.anchor.getBoundingClientRect()
      const w = Math.min(Math.max(Math.round(r.width), MIN_W), window.innerWidth)
      const left = Math.max(0, Math.min(Math.round(r.left), window.innerWidth - w))
      seat.value = { left: left + 'px', width: w + 'px' }
    }
    let ro = null
    let mo = null
    onMounted(() => {
      place()
      window.addEventListener('resize', place)
      if (props.anchor) {
        if (typeof ResizeObserver === 'function') { ro = new ResizeObserver(place); ro.observe(props.anchor) }
        // the piece slides by an inline `--typing-dx`; its home is on <html>
        if (typeof MutationObserver === 'function') {
          mo = new MutationObserver(() => requestAnimationFrame(place))
          mo.observe(props.anchor, { attributes: true, attributeFilter: ['style'] })
          mo.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class'] })
        }
      }
      props.anchor?.addEventListener('transitionend', place) // a split joint glides the piece
      nextTick(() => rootEl.value?.focus({ preventScroll: true }))
    })
    onBeforeUnmount(() => {
      window.removeEventListener('resize', place)
      props.anchor?.removeEventListener('transitionend', place)
      if (ro) ro.disconnect()
      if (mo) mo.disconnect()
    })

    // ── the head: state and switch ──────────────────────────────────────
    const face = computed(() => typing.face)
    const stateWord = computed(() => {
      if (face.value === 'on') return t('typing.stack.stateOn')
      if (face.value === 'off') return t('typing.stack.stateOff')
      return typing.loaded ? t('typing.stack.stateWaiting') : t('typing.stack.stateUnread')
    })
    const stateTitle = computed(() => {
      if (face.value === 'on') return t('typing.stack.stateOnHint')
      if (face.value === 'off') return t('typing.stack.stateOffHint')
      if (typing.loaded) return t('typing.stack.stateWaitingHint')
      return typing.error ? t('typing.stack.stateUnreadError', { error: typing.error }) : t('typing.stack.stateUnreadHint')
    })
    const switchLabel = computed(() => {
      if (face.value === 'on') return t('typing.stack.switchOff')
      if (face.value === 'off') return t('typing.stack.switchOn')
      return typing.loaded ? t('typing.stack.switchNotice') : t('typing.stack.switchRead')
    })
    const onSwitch = () => {
      if (face.value === 'waiting') {
        // the first answer is the notice's to take (§ 9.8)
        if (typing.loaded) typing.reopenNotice()
        else typing.load()
        return
      }
      typing.toggle()
    }
    const since = computed(() => (typing.noticed && typing.since ? fmtStamp(typing.since) : ''))
    const facts = computed(() => {
      const out = []
      // A device-kept recorder never sends a block (§ 17.3): it keeps them.
      if (typing.queued > 0 && typing.device) out.push({ key: 'queued', icon: 'smartphone', cls: 'is-quiet', text: t('typing.stack.kept', { count: typing.queued }, typing.queued), title: t('typing.stack.keptHint') })
      else if (typing.queued > 0) out.push({ key: 'queued', icon: 'schedule_send', cls: 'is-quiet', text: t('typing.stack.queued', { count: typing.queued }, typing.queued), title: t('typing.stack.queuedHint') })
      if (typing.dropped > 0) out.push({ key: 'dropped', icon: 'report', cls: 'is-bad', text: t('typing.stack.refused', { count: typing.dropped }, typing.dropped), title: t('typing.stack.refusedHint') })
      if (typing.error) out.push({ key: 'error', icon: 'cloud_off', cls: 'is-bad', text: typing.error, title: t('typing.stack.errorHint') })
      if (!out.length && since.value) out.push({ key: 'private', icon: 'lock', cls: 'is-quiet', text: t('typing.stack.private'), title: t('typing.stack.privateHint') })
      return out
    })

    // ── the list ────────────────────────────────────────────────────────
    const state = ref('idle')
    const items = ref([])
    const unbound = ref([])
    const total = ref(0)
    const fetched = ref(0) // rows the door has handed over, stubs included
    const source = ref('items')
    const partial = ref(null)
    let gen = 0

    const read = async (offset) => {
      const mine = ++gen
      state.value = 'loading'
      try {
        const r = await fetchItems({ offset, limit: ITEMS_PAGE })
        if (mine !== gen) return
        source.value = r.source
        partial.value = r.partial || null
        total.value = r.total
        if (offset === 0) {
          items.value = r.items
          unbound.value = r.unbound
          fetched.value = r.count
        } else {
          const seen = new Set(items.value.map((i) => i.key))
          items.value = items.value.concat(r.items.filter((i) => !seen.has(i.key)))
          fetched.value += r.count
          // a door that answers nothing more has nothing more
          if (!r.count) total.value = fetched.value
        }
        state.value = 'ok'
      } catch (_) {
        if (mine !== gen) return
        state.value = 'error'
      }
    }
    const reload = () => read(0)
    const more = () => read(fetched.value)
    const remaining = computed(() => (source.value === 'items' ? Math.max(0, total.value - fetched.value) : 0))
    // A device-kept recorder has no stored paths to read (§ 17.3).
    onMounted(() => { if (!typing.device) reload() })

    const partialNote = computed(() => {
      if (source.value !== 'blocks' || state.value !== 'ok') return null
      return {
        text: partial.value ? t('typing.stack.groupedNewest', { seen: partial.value.seen, total: partial.value.total }) : t('typing.stack.grouped'),
        title: t('typing.stack.groupedHint')
      }
    })
    const footWords = computed(() => {
      if (state.value === 'loading' && !items.value.length) return t('typing.stack.reading')
      const n = source.value === 'items' ? Math.max(total.value, items.value.length) : items.value.length
      return [t('typing.stack.items', { count: n }, n), unbound.value.length ? t('typing.stack.unboundCount', { count: unbound.value.length }) : ''].filter(Boolean).join(' · ')
    })

    // A phone has one pane: what was opened is behind this sheet.
    const onOpened = () => { if (windows.isMobile) emit('close') }

    return {
      whenText,
      typing,
      windows,
      rootEl,
      listEl,
      seat,
      face,
      stateWord,
      stateTitle,
      switchLabel,
      onSwitch,
      since,
      facts,
      state,
      items,
      unbound,
      remaining,
      partialNote,
      footWords,
      reload,
      more,
      onOpened
    }
  }
})
</script>

<style lang="scss">
// Not scoped: the rows (TypingItemRow · TypingUnboundRow · TypingBlockRow)
// only ever stand inside this panel and wear its classes.

// ── THE PANEL — the stack panel's own dress (the bar's coat, the lips' rule
// ink, square corners: it hangs from the rail's square lip) on the typing
// piece's seat. Above the stack's panel (3650), under the rail's lips (3700).
.typing-stack-panel {
  position: fixed;
  z-index: 3660;
  top: var(--top-chrome-h, var(--media-tabs-h, 0px));
  left: var(--media-tabs-back-w, 26px);
  width: 340px;
  --typing-panel-max: calc(100vh - var(--top-chrome-h, var(--media-tabs-h, 0px)) - var(--nav-footer-h, 0px) - 14px);
  height: var(--typing-panel-max);
  max-height: var(--typing-panel-max);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--plaque-coat);
  border: 1px solid var(--grey-6);
  border-top: none; // the rail's lip closes it
  border-radius: 0;
  box-shadow:
    0 10px 24px rgba(var(--ink-rgb-deep), 0.18),
    5px 0 12px rgba(var(--ink-rgb-deep), 0.16);
  color: var(--grey-9);
  outline: none;

  // the phone window's one footprint (_components.scss § THE PHONE WINDOW)
  &.is-phone {
    left: 0;
    right: var(--phone-win-r);
    top: var(--phone-run-top, var(--top-chrome-h, var(--media-tabs-h, 0px)));
    width: auto;
    height: var(--phone-win-h);
    max-height: none;
  }
}

// ── THE UNRAVEL (2026-12-26, user ask: "unravel it when clicking"): the sheet
// is let down from the rail's lip and drawn back up. Its layout is whole from
// the first frame, only the cut moves; the negative insets keep the cast.
.typing-unravel-enter-active { transition: clip-path 0.3s cubic-bezier(0.2, 0.8, 0.2, 1); }
.typing-unravel-leave-active { transition: clip-path 0.13s ease-in; pointer-events: none; }
.typing-unravel-enter-from,
.typing-unravel-leave-to { clip-path: inset(0 -20px 100% -20px); }
.typing-unravel-enter-to,
.typing-unravel-leave-from { clip-path: inset(0 -20px -40px -20px); }
@media (prefers-reduced-motion: reduce) {
  .typing-unravel-enter-active,
  .typing-unravel-leave-active { transition: none; }
}

.typing-stack-panel__head { gap: 6px; }
.typing-stack-panel__head .side-head__title { justify-content: flex-start; }
.typing-stack-panel__frieze { flex: 0 0 auto; }

.typing-stack-panel__facts {
  flex: 0 0 auto;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  padding: 5px 8px;
  border-bottom: 1px solid var(--grey-5);
}

// the well: the panel's one recess, the stack list's grey
.typing-stack-panel__list {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
  padding: 6px 6px 10px;
  background: var(--grey-4);
}

.typing-stack-panel__group {
  align-self: stretch;
  display: flex;
  margin-top: 8px;
  padding-top: 6px;
  border-top: 1px solid var(--grey-6);
}

.typing-stack-panel__foot {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 8px;
  height: 24px;
  padding: 0 5px 0 8px;
  border-top: 1px solid var(--grey-6);
  background: var(--plaque-coat);
}
.typing-stack-panel__meta {
  font-size: 0.64em;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--grey-7);
}
.typing-stack-panel__fill { flex: 1 1 auto; }

// ── THE SWITCH — a track and a knob in the bar's inks; on = the recording
// red the old footer chip lit its dot with.
.typing-switch {
  position: relative;
  flex: 0 0 auto;
  width: 28px;
  height: 14px;
  padding: 0;
  border: 1px solid var(--grey-7);
  border-radius: 7px;
  background: var(--grey-5);
  cursor: pointer;
  transition: background 0.14s ease;
  -webkit-tap-highlight-color: transparent;

  &:disabled { cursor: progress; opacity: 0.6; }
  &:focus-visible { outline: 2px solid var(--grey-9); outline-offset: 1px; }
  &.is-on { background: var(--q-negative); border-color: var(--grey-9); }
  &.is-waiting { border-style: dotted; }
}
.typing-switch__knob {
  position: absolute;
  top: 1px;
  left: 1px;
  width: 10px;
  height: 10px;
  border-radius: 50%; // inside a 7px-cornered track: concentric
  background: var(--light-cream);
  border: 1px solid var(--grey-8);
  box-sizing: border-box;
  transition: translate 0.14s ease;
}
.typing-switch.is-on .typing-switch__knob { translate: 14px 0; }

// ── THE ROWS ────────────────────────────────────────────────────────────
.typing-stack-panel {
  .typing-item {
    align-self: stretch;
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-width: 0;
  }
  .typing-item.is-open { padding-bottom: 4px; }

  .typing-row {
    display: flex;
    align-items: center;
    gap: 3px;
    min-width: 0;
  }

  // the unfold key
  .typing-row__caret {
    flex: 0 0 auto;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 18px;
    height: 20px;
    padding: 0;
    border: 1px solid transparent;
    border-radius: 3px;
    background: none;
    color: var(--grey-8);
    cursor: pointer;
    &:hover, &:focus-visible { border-color: var(--grey-6); color: var(--grey-10, #212121); outline: none; }
  }

  // The row's one click surface: a run of the family's chips on a bare
  // button. The chips are faces here, not doors.
  .typing-row__body {
    flex: 0 1 auto;
    min-width: 0;
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 3px;
    padding: 2px 3px;
    border: 1px solid transparent;
    border-radius: 4px;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;

    > * { pointer-events: none; }
    &:hover, &:focus-visible { border-color: var(--grey-6); background: var(--plaque-flat, #f8f2e4); outline: none; }
  }
  .typing-row__name { max-width: 100%; }
  .typing-row__name .micro-chip__hash {
    max-width: 22ch;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  // sub-paths hang off a spine, a step in
  .typing-item__sub {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 3px;
    margin-left: 8px;
    padding-left: 9px;
    border-left: 1px solid var(--grey-6);
  }
  .typing-ver { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
  .typing-ver__blocks {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
    margin-left: 10px;
    padding-left: 9px;
    border-left: 1px dotted var(--grey-6);
  }

  // ── A WORD IS A PILL: nothing in the panel is bare text. The nano chips'
  // box (15px, 3px corners, a 1px rim) for what has no element behind it:
  // a status, a count, a note.
  .typing-pill {
    flex: 0 0 auto;
    display: inline-flex;
    align-items: center;
    gap: 3px;
    min-height: 15px;
    max-width: 100%;
    padding: 0 5px;
    box-sizing: border-box;
    border: 1px solid var(--grey-6);
    border-radius: 3px;
    background: var(--plaque-flat, #f8f2e4);
    color: var(--grey-9);
    font-size: 10px;
    line-height: 13px;
    white-space: nowrap;

    &.is-quiet { color: var(--grey-8); border-style: dotted; white-space: normal; }
    &.is-ord { color: var(--grey-8); }
    &.is-ok { color: var(--q-positive); border-color: currentColor; }
    &.is-gap { color: #9a6700; border-color: currentColor; }
    &.is-bad { color: var(--q-negative); border-color: currentColor; white-space: normal; }
    &.is-face-on { color: var(--q-negative); border-color: currentColor; }
    &.is-face-off { color: var(--grey-8); }
    &.is-face-waiting { color: var(--grey-8); border-style: dotted; }
  }
  button.typing-pill { cursor: pointer; font-family: inherit; }
  .typing-pill.is-more {
    align-self: center;
    margin-top: 2px;
    &:hover, &:focus-visible { border-color: var(--grey-9); outline: none; }
    &:disabled { opacity: 0.5; cursor: progress; }
  }
  .typing-pill__act {
    margin-left: 3px;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    font-weight: 700;
    text-decoration: underline;
    cursor: pointer;
  }
}
</style>
