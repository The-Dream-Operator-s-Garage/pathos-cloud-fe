<template>
  <!-- THE REPLAY SCRUBBER (keylogger wave 1) — one version's typing, replayed
       in the browser from the events of GET /api/refs/typing?events=1 by
       utils/typingReplay.js (the contract's algorithm and its position unit,
       UTF-16 code units). The text pane shows the text AT the scrub point,
       each run marked by where it came from:
         typed        plain ink              pasted / dropped   amber wash
         composed     dotted underline       program            violet wash
         unaccounted  red hatch              earlier text       grey
       A block that does not replay contributes nothing (§ 3.3) and is not on
       the scrubber. When the events do not end on the version's text, the
       last position is the bridge of § 4.1: the stored text, the unexplained
       stretch marked unaccounted.
       `data-typing="off"`: nothing in here is ever recorded. -->
  <div class="typing-replay" data-typing="off" data-testid="typing-replay">
    <div class="typing-replay__bar">
      <button
        type="button"
        class="typing-replay__key"
        :title="playing ? $t('typing.replay.pause') : (atEnd ? $t('typing.replay.again') : $t('typing.replay.play'))"
        data-testid="typing-replay-play"
        @click.stop.prevent="toggle"
      >
        <q-icon :name="playing ? 'pause' : (atEnd ? 'replay' : 'play_arrow')" size="13px" />
      </button>
      <button type="button" class="typing-replay__key" :title="$t('typing.replay.back')" :disabled="pos <= 0" data-testid="typing-replay-back" @click.stop.prevent="step(-1)">
        <q-icon name="chevron_left" size="13px" />
      </button>
      <q-slider
        class="typing-replay__slider"
        :model-value="pos"
        :min="0"
        :max="max"
        :step="1"
        dense
        color="grey-8"
        data-testid="typing-replay-slider"
        @update:model-value="seek"
      />
      <button type="button" class="typing-replay__key" :title="$t('typing.replay.forward')" :disabled="atEnd" data-testid="typing-replay-forward" @click.stop.prevent="step(1)">
        <q-icon name="chevron_right" size="13px" />
      </button>
      <button type="button" class="typing-replay__key" :title="$t('typing.replay.end')" :disabled="atEnd" data-testid="typing-replay-end" @click.stop.prevent="seek(max)">
        <q-icon name="last_page" size="13px" />
      </button>
      <span class="typing-replay__pos mono" data-testid="typing-replay-pos">{{ pos }}/{{ max }}</span>
    </div>

    <!-- one line, no whitespace between the runs: the pane's textContent IS
         the text at the scrub point -->
    <div class="typing-replay__text" data-testid="typing-replay-text"><span v-for="(r, i) in runs" :key="i" class="typing-run" :class="'typing-tag--' + r.tag" :data-tag="r.tag" :title="tagTitle(r.tag)">{{ r.text }}</span><span v-if="!frame.text" class="typing-replay__empty">{{ $t('typing.emptyText') }}</span></div>

    <div class="typing-replay__foot">
      <span class="typing-replay__now" data-testid="typing-replay-now">{{ now }}</span>
      <span class="typing-replay__legend">
        <span v-for="t in legend" :key="t.tag" class="typing-replay__lg" :title="t.title">
          <span class="typing-run typing-replay__sample" :class="'typing-tag--' + t.tag">{{ t.word }}</span>
        </span>
      </span>
    </div>
  </div>
</template>

<script>
import { defineComponent, computed, ref, watch, onBeforeUnmount } from 'vue'
import { frameAt, runsOf } from 'src/utils/typingReplay'
import { TYPING_TAGS, TYPING_LEGEND, fmtDuration } from 'src/utils/typingView'
import { t } from 'src/i18n'

// Playback: the block's own rhythm, a long pause cut short.
const MAX_PAUSE = 600
const MIN_PAUSE = 16

export default defineComponent({
  name: 'TypingReplay',
  props: {
    // One replayed version: an entry of utils/typingReplay.js `replayChain`.
    entry: { type: Object, required: true },
    // Where the scrubber stands when it mounts: 'end' (the version's text)
    // or 'start' (the text it began from).
    start: { type: String, default: 'end' },
    // Playback speed, a multiple of the recorded rhythm.
    speed: { type: Number, default: 1 }
  },
  emits: ['update:position'],
  setup (props, { emit }) {
    const max = computed(() => props.entry.steps.length)
    const pos = ref(props.start === 'start' ? 0 : max.value)
    const playing = ref(false)
    let timer = null

    const stop = () => {
      playing.value = false
      if (timer) { clearTimeout(timer); timer = null }
    }
    const seek = (k) => {
      const n = Math.max(0, Math.min(max.value, Math.round(Number(k)) || 0))
      if (n === pos.value) return
      pos.value = n
      emit('update:position', n)
    }
    const step = (d) => { stop(); seek(pos.value + d) }

    const tick = () => {
      if (pos.value >= max.value) { stop(); return }
      const next = props.entry.steps[pos.value]
      const dt = next.kind === 'event' && next.index > 0 ? next.event[0] : 0
      const wait = Math.max(MIN_PAUSE, Math.min(MAX_PAUSE, dt) / (props.speed > 0 ? props.speed : 1))
      timer = setTimeout(() => {
        seek(pos.value + 1)
        if (playing.value) tick()
      }, wait)
    }
    const toggle = () => {
      if (playing.value) { stop(); return }
      if (pos.value >= max.value) seek(0)
      playing.value = true
      tick()
    }

    // Another version handed in: stand where a fresh mount would.
    watch(() => props.entry, () => {
      stop()
      pos.value = props.start === 'start' ? 0 : max.value
    })
    onBeforeUnmount(stop)

    const atEnd = computed(() => pos.value >= max.value)
    const frame = computed(() => frameAt(props.entry, pos.value))
    const runs = computed(() => runsOf(frame.value.text, frame.value.tags))

    const now = computed(() => {
      const s = frame.value.step
      if (!s) return props.entry.base ? t('typing.replay.startText') : t('typing.replay.beforeFirst')
      if (s.kind === 'bridge') return t('typing.replay.bridge')
      const [, cause, at, del, ins] = s.event
      const what = [
        ins.length ? `+${ins.length}` : '',
        del ? `−${del}` : ''
      ].filter(Boolean).join(' ')
      return `${t('typing.replay.event', { cause: TYPING_TAGS[cause]?.word || cause, change: what, position: at })} · ${fmtDuration(s.at)}`
    })

    const present = computed(() => {
      const seen = new Set((props.entry.tags || '') + (props.entry.baseTags || ''))
      for (const s of props.entry.steps) if (s.kind === 'event') seen.add(s.event[1])
      return seen
    })
    const legend = computed(() => TYPING_LEGEND
      .filter((t) => present.value.has(t))
      .map((t) => ({ tag: t, ...TYPING_TAGS[t] })))
    const tagTitle = (t) => TYPING_TAGS[t]?.title || ''

    return { max, pos, playing, atEnd, frame, runs, now, legend, tagTitle, seek, step, toggle }
  }
})
</script>

<style lang="scss" scoped>
@import './typingTags';

.typing-replay {
  --tr-rule: var(--mini-rule, rgba(33, 33, 33, 0.22));
  --tr-ink-2: var(--panel-ink-2, #5b6c82);

  border: 1px solid var(--tr-rule);
  // square on top (it hangs under the version's blocks), the pit's corner below
  border-radius: 2px 2px var(--pit-r, 6.34px) var(--pit-r, 6.34px);
  background: var(--mini-coat, rgba(33, 33, 33, 0.08));
  overflow: hidden;
  font-size: 0.8em;
}

.typing-replay__bar {
  display: flex;
  align-items: stretch;
  border-bottom: 1px solid var(--tr-rule);
}

.typing-replay__key {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  padding: 2px 0;
  border: 0;
  border-right: 1px solid var(--tr-rule);
  background: transparent;
  color: var(--panel-ink-1, #1f2a38);
  cursor: pointer;

  &:hover:not(:disabled) { background: rgba(var(--ink-rgb, 44, 61, 78), 0.08); }
  &:disabled { opacity: 0.35; cursor: default; }
}

.typing-replay__slider {
  flex: 1 1 auto;
  min-width: 60px;
  margin: 0 10px;
  align-self: center;
}
// The slider's right neighbour draws the seam the slider itself has none of.
.typing-replay__slider + .typing-replay__key { border-left: 1px solid var(--tr-rule); }

.typing-replay__pos {
  display: inline-flex;
  align-items: center;
  padding: 0 8px;
  color: var(--tr-ink-2);
  font-size: 0.9em;
  white-space: nowrap;
}

// The reading area: the pit's floor, as a mini's well.
.typing-replay__text {
  padding: 6px 9px;
  min-height: 2.6em;
  max-height: 220px;
  overflow-y: auto;
  background: var(--pit-coat, var(--grey-1, #fafafa));
  color: var(--panel-ink-1, #1f2a38);
  font-family: var(--font-mono);
  font-size: 0.95em;
  line-height: 1.5;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  text-align: left;
}
.typing-replay__empty { color: var(--panel-ink-mute, #8995a8); font-style: italic; }

// ── the runs ──────────────────────────────────────────────────────────
// Typed text is the plain case and reads as plain text. Everything else
// carries a mark that survives without colour: a dotted line (composed), a
// wash with a solid or dashed line (pasted, dropped), a wash in italics
// (program), a hatch (unaccounted), grey (the text it started from).
.typing-run { border-radius: 2px; }
.typing-run.typing-tag--c { border-bottom: 1px dotted var(--tag-ink); }
.typing-run.typing-tag--p {
  background: rgba(178, 106, 0, 0.18);
  border-bottom: 1px solid var(--tag-ink);
}
.typing-run.typing-tag--d {
  background: rgba(230, 81, 0, 0.16);
  border-bottom: 1px dashed var(--tag-ink);
}
.typing-run.typing-tag--x {
  background: rgba(94, 53, 177, 0.14);
  font-style: italic;
  color: var(--tag-ink);
}
.typing-run.typing-tag--u {
  background: repeating-linear-gradient(135deg, rgba(198, 40, 40, 0.20) 0 3px, rgba(198, 40, 40, 0.07) 3px 6px);
  color: #8e1c1c;
}
.typing-run.typing-tag--b { color: var(--tag-ink); }

.typing-replay__foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 2px 12px;
  padding: 3px 8px;
  border-top: 1px solid var(--tr-rule);
  color: var(--tr-ink-2);
  font-size: 0.9em;
}
.typing-replay__now { min-width: 0; }
.typing-replay__legend { display: inline-flex; flex-wrap: wrap; gap: 2px 8px; }
.typing-replay__sample { padding: 0 3px; font-family: var(--font-mono); }
.typing-replay__sample.typing-tag--t { color: var(--panel-ink-1, #1f2a38); }
</style>
