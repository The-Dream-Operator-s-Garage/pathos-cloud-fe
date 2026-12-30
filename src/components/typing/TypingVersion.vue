<template>
  <!-- ONE VERSION OF THE TEXT AND THE TYPING THAT PRODUCED IT (keylogger
       wave 1) — an entry of `versions[]` of GET /api/refs/typing:
         HEAD   v2 │ node pill │ 🕓 created │ ● complete
         then, down a spine: its blocks in TYPING path order (a block card as
         TypingBlockMini, a block locked to this reader as the house
         LockedChip, a thrown or erased block as its stub), the breaks the
         server named, and the replay scrubber when this reader can replay it.
       A version with no blocks is an UNACCOUNTED STEP, said with its reason
       (§ 4.5): the text changed here and no typing explains it.
       A version marked `unchanged` (§ 14: a rename or a re-save minted it,
       the text is the version before's) is neither: one quiet line.
       No frame of its own: the minis keep their corners, and the host's
       container is the only box around them. -->
  <section
    class="typing-version"
    data-testid="typing-version"
    :data-index="index"
    :data-status="version.locked ? 'locked' : (version.status || '')"
  >
    <header class="typing-version__head">
      <span class="typing-version__ord mono" :title="$t('typing.version.ordinal', { number: index + 1 })">v{{ index + 1 }}</span>
      <LockedChip v-if="version.locked" :address="version.ref" class="typing-version__locked" />
      <MicroChip v-else kind="nodes" :path="version.ref" collapsed :verify="verify" :expand="doors" />
      <MicroChip
        v-if="created"
        kind="moments"
        dense
        :display="created"
        :full-address="$t('typing.version.created', { when: whenText(version.created_at) })"
        :expand="false"
        :verify="false"
      />
      <span
        v-if="status"
        class="typing-version__status"
        :class="'is-' + status.tone"
        :title="status.title"
        data-testid="typing-version-status"
      >
        <q-icon :name="status.icon" size="11px" />
        <span>{{ status.word }}</span>
      </span>
    </header>

    <div class="typing-version__spine">
      <!-- the same text as the version before: nothing was typed, nothing is missing -->
      <div v-if="unchanged" class="typing-step is-quiet" data-testid="typing-unchanged" :title="$t('typing.version.unchangedHint')">
        <q-icon name="drag_handle" size="12px" />
        <span class="typing-step__why">{{ $t('typing.version.unchanged') }}</span>
      </div>
      <!-- the unaccounted step -->
      <div v-if="untraced" class="typing-step is-gap" data-testid="typing-untraced" :title="untraced.title">
        <q-icon name="keyboard_hide" size="12px" />
        <span class="typing-step__what">{{ $t('typing.version.unaccounted') }}</span>
        <span class="typing-step__why">{{ untraced.why }}</span>
      </div>

      <template v-for="(b, i) in blocks" :key="i">
        <TypingBlockMini
          v-if="b.type === 'card'"
          :block="b.block"
          :replay="b.replay"
          :verify="verify"
          :doors="doors"
        />
        <!-- thrown or erased by its owner: the § 4.6 stub, for every reader -->
        <div v-else-if="b.type === 'gone'" class="typing-version__stub" data-testid="typing-block-gone">
          <MicroChip
            kind="skeletons"
            :icon="b.block.erased ? 'delete_forever' : 'delete'"
            :type-label="b.block.erased ? $t('typing.version.erasedBlock') : $t('typing.version.binnedBlock')"
            :id="b.block.id"
            :path="b.address"
            :expand="false"
            :verify="false"
          />
        </div>
        <!-- locked to this reader: the house stub, its request door inside -->
        <div v-else class="typing-version__stub" data-testid="typing-block-locked">
          <LockedChip :address="b.address" />
        </div>
      </template>

      <div
        v-for="(br, i) in breakLines"
        :key="'br' + i"
        class="typing-step"
        :class="br.contradiction ? 'is-bad' : 'is-gap'"
        data-testid="typing-break"
        :data-kind="br.kind"
      >
        <q-icon :name="br.contradiction ? 'error' : 'link_off'" size="12px" />
        <span class="typing-step__what">{{ br.text }}</span>
        <span v-if="br.reason" class="typing-step__why">{{ br.reason }}</span>
      </div>

      <TypingReplay v-if="entry && entry.replayable && !unchanged" :entry="entry" />
      <div v-else-if="noReplay" class="typing-step is-quiet" data-testid="typing-no-replay">
        <q-icon name="play_disabled" size="12px" />
        <span class="typing-step__why">{{ noReplay }}</span>
      </div>
    </div>
  </section>
</template>

<script>
import { defineComponent, computed } from 'vue'
import MicroChip from 'src/components/shared/MicroChip.vue'
import LockedChip from 'src/components/shared/LockedChip.vue'
import TypingBlockMini from './TypingBlockMini.vue'
import TypingReplay from './TypingReplay.vue'
import {
  statusMeta, breakLine, fmtStamp, whenText, isStub, isGone, stubAddress, REPLAY_REASON
} from 'src/utils/typingView'
import { t } from 'src/i18n'

export default defineComponent({
  name: 'TypingVersion',
  components: { MicroChip, LockedChip, TypingBlockMini, TypingReplay },
  props: {
    // One entry of `versions[]` (docs/concepts/typing.md § 8.5).
    version: { type: Object, required: true },
    // Its place in the chain, 0 = the oldest.
    index: { type: Number, default: 0 },
    // This reader's replay of it (utils/typingReplay.js), or null.
    entry: { type: Object, default: null },
    verify: { type: Boolean, default: true },
    doors: { type: Boolean, default: true }
  },
  setup (props) {
    const created = computed(() => fmtStamp(props.version.created_at))
    const status = computed(() => (props.version.locked ? null : statusMeta(props.version.status)))

    const blocks = computed(() => (props.version.blocks || []).map((b, i) => {
      if (isGone(b)) return { type: 'gone', block: b, address: stubAddress(b) }
      if (isStub(b)) return { type: 'locked', block: b, address: stubAddress(b) }
      const r = props.entry?.blocks?.[i]
      return { type: 'card', block: b, replay: r && r.kind !== 'unreadable' ? r : null }
    }))

    const breaks = computed(() => (Array.isArray(props.version.breaks) ? props.version.breaks : []))
    // The untraced break is the step itself; the others are listed.
    const unchanged = computed(() => !props.version.locked && props.version.unchanged === true)
    const untraced = computed(() => {
      if (unchanged.value) return null
      const br = breaks.value.find((b) => b.kind === 'untraced')
      const none = !props.version.locked && !(props.version.blocks || []).length
      if (!br && !(none && props.version.status === 'untraced')) return null
      const line = breakLine(br || { kind: 'untraced' })
      return {
        why: line.reason || t('typing.version.noTrace'),
        title: t('typing.version.noTraceHint')
      }
    })
    const breakLines = computed(() => breaks.value
      .filter((b) => b.kind !== 'untraced')
      .map(breakLine))

    // Said only where the reader holds events and still gets no scrubber.
    const noReplay = computed(() => {
      const e = props.entry
      if (!e || e.replayable || unchanged.value) return ''
      const holdsEvents = (props.version.blocks || []).some((b) => !isStub(b) && Array.isArray(b.events))
      return holdsEvents ? (REPLAY_REASON[e.reason] || '') : ''
    })

    return { created, status, whenText, blocks, unchanged, untraced, breakLines, noReplay }
  }
})
</script>

<style lang="scss" scoped>
.typing-version {
  --tvn-rule: var(--mini-rule, rgba(33, 33, 33, 0.22));
  min-width: 0;
}

.typing-version__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 6px;
  min-width: 0;
}

// The ordinal: a tab on the spine, the mini coat's material.
.typing-version__ord {
  flex: none;
  padding: 0 5px;
  border: 1px solid var(--tvn-rule);
  border-radius: 3px;
  background: var(--mini-coat, rgba(33, 33, 33, 0.08));
  color: var(--panel-ink-1, #1f2a38);
  font-size: 0.72em;
  font-weight: 700;
  line-height: 1.5;
}

.typing-version__locked { margin-left: 7px; }

.typing-version__status {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 0 6px;
  border-radius: 3px;
  border: 1px solid currentColor;
  font-size: 0.72em;
  line-height: 1.5;
  white-space: nowrap;

  &.is-ok { color: #2e7d32; }
  &.is-gap { color: #b26a00; }
  &.is-bad { color: #c62828; }
}

// What the version holds hangs off one line down its left side.
.typing-version__spine {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 4px 0 0 9px;
  padding: 0 0 0 9px;
  border-left: 1px solid var(--tvn-rule);
  min-width: 0;
}

// The lock bubble hangs 7px off the chip's left edge: give it the room.
.typing-version__stub { padding-left: 7px; }

// A step the trace says something about: one dashed row, the locked chip's
// own grammar (a thing that is not there, stated in its place).
.typing-step {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px 6px;
  padding: 2px 8px;
  border: 1px dashed currentColor;
  border-radius: 3px;
  font-size: 0.76em;
  line-height: 1.5;
  min-width: 0;

  &.is-gap { color: #b26a00; background: rgba(178, 106, 0, 0.06); }
  &.is-bad { color: #c62828; background: rgba(198, 40, 40, 0.06); }
  &.is-quiet { color: var(--panel-ink-2, #5b6c82); background: rgba(var(--ink-rgb, 44, 61, 78), 0.04); }
}
.typing-step__what { font-weight: 600; }
.typing-step__why { color: var(--panel-ink-2, #5b6c82); }
</style>
