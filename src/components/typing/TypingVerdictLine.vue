<template>
  <!-- THE VERDICT LINE (keylogger wave 1) — docs/concepts/typing.md § 4 in
       one row of hairline-split zones, the mini head's grammar:
         ● complete │ 54 typed │ 0 pasted │ 0 unaccounted │ 2 versions · 2 blocks · 9.1s
       and, in the same box, the one-line limit of § 11: a trace, never a
       certificate. The numbers are counted over the FINAL text.
       With no verdict (the reader holds no grant on some block) the row says
       only that a trace is attached and private: § 8.5 gives no counts then,
       and none are derived here. -->
  <div
    class="typing-verdict"
    :class="'is-' + tone"
    data-testid="typing-verdict"
    :data-status="verdict ? verdict.status : 'private'"
  >
    <div class="typing-verdict__row">
      <span class="typing-verdict__zone typing-verdict__status" :title="statusTitle" data-testid="typing-verdict-status">
        <q-icon :name="statusIcon" size="12px" />
        <span class="typing-verdict__word nasalization">{{ statusWord }}</span>
      </span>
      <template v-if="verdict">
        <span
          v-for="c in counts"
          :key="c.key"
          class="typing-verdict__zone typing-verdict__count"
          :class="'is-' + c.key"
          :title="c.title"
          :data-testid="'typing-verdict-' + c.key"
        >
          <span class="typing-verdict__swatch" :class="'typing-tag--' + c.tag" />
          <span class="typing-verdict__n mono">{{ c.n }}</span>
          <span class="typing-verdict__unit">{{ c.word }}</span>
        </span>
      </template>
      <span class="typing-verdict__zone typing-verdict__facts" :title="factsTitle" data-testid="typing-verdict-facts">{{ facts }}</span>
    </div>
    <!-- a slim bar: the final text by where it came from -->
    <div v-if="verdict && verdict.length" class="typing-verdict__bar" aria-hidden="true">
      <span
        v-for="c in bar"
        :key="c.key"
        class="typing-verdict__seg"
        :class="'typing-tag--' + c.tag"
        :style="{ flexGrow: c.n }"
      />
    </div>
    <div v-if="verdict" class="typing-verdict__honesty" data-testid="typing-honesty">{{ honesty }}</div>
  </div>
</template>

<script>
import { defineComponent, computed } from 'vue'
import {
  TYPING_HONESTY, statusMeta, verdictCounts, fmtDuration, fmtStamp
} from 'src/utils/typingView'
import { t } from 'src/i18n'

export default defineComponent({
  name: 'TypingVerdictLine',
  props: {
    // The `verdict` of GET /api/refs/typing, or null when the reader gets none.
    verdict: { type: Object, default: null },
    // Said when there is no verdict: how many blocks the chain holds.
    totalBlocks: { type: Number, default: 0 },
    // 'mixed' = some blocks readable, some locked; else all of it is private.
    state: { type: String, default: '' }
  },
  setup (props) {
    const meta = computed(() => (props.verdict ? statusMeta(props.verdict.status) : null))
    const tone = computed(() => meta.value?.tone || 'private')
    const statusIcon = computed(() => meta.value?.icon || 'lock')
    const statusWord = computed(() => meta.value?.word || t('typing.private'))
    const statusTitle = computed(() => meta.value?.title ||
      t('typing.verdict.privateHint'))

    const counts = computed(() => verdictCounts(props.verdict))
    const bar = computed(() => counts.value.filter((c) => c.n > 0))

    const facts = computed(() => {
      const v = props.verdict
      if (!v) {
        return [
          t('typing.verdict.attached'),
          t('typing.count.blocks', { count: props.totalBlocks }, props.totalBlocks),
          props.state === 'mixed' ? t('typing.section.partial') : ''
        ].filter(Boolean).join(' · ')
      }
      return [
        t('typing.count.versions', { count: v.versions }, Number(v.versions)),
        t('typing.count.blocks', { count: v.blocks }, Number(v.blocks)),
        t('typing.verdict.active', { duration: fmtDuration(v.active_ms) }),
        v.late_blocks ? t('typing.verdict.late', { count: v.late_blocks }) : ''
      ].filter(Boolean).join(' · ')
    })
    const factsTitle = computed(() => {
      const v = props.verdict
      if (!v) return t('typing.verdict.noCounts')
      return [
        v.first_started_at ? t('typing.verdict.firstKey', { when: fmtStamp(v.first_started_at) }) : '',
        v.last_ended_at ? t('typing.verdict.lastKey', { when: fmtStamp(v.last_ended_at) }) : '',
        t('typing.verdict.length', { count: v.length }),
        v.late_blocks ? t('typing.verdict.lateHint', { count: v.late_blocks }, Number(v.late_blocks)) : ''
      ].filter(Boolean).join('\n')
    })

    return { tone, statusIcon, statusWord, statusTitle, counts, bar, facts, factsTitle, honesty: TYPING_HONESTY }
  }
})
</script>

<style lang="scss" scoped>
@import './typingTags';

// The mini family's glass and lines, restated on its tokens: this box stands
// beside the block minis and must read as the same material.
.typing-verdict {
  --tv-rule: var(--mini-rule, rgba(33, 33, 33, 0.22));
  --tv-ink: var(--panel-ink-1, #1f2a38);
  --tv-ink-2: var(--panel-ink-2, #5b6c82);
  --tv-tone: #5b6c82;

  border: 1px solid var(--tv-rule);
  border-radius: var(--pit-r, 6.34px);
  background: var(--mini-coat, rgba(33, 33, 33, 0.08));
  color: var(--tv-ink);
  overflow: hidden;
  font-size: 0.8em;

  &.is-ok { --tv-tone: #2e7d32; }
  &.is-gap { --tv-tone: #b26a00; }
  &.is-bad { --tv-tone: #c62828; }
}

.typing-verdict__row {
  display: flex;
  flex-wrap: wrap;
  align-items: stretch;
}

.typing-verdict__zone {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  min-width: 0;
  white-space: nowrap;
  border-right: 1px solid var(--tv-rule);
}

.typing-verdict__status { color: var(--tv-tone); }
.typing-verdict__word {
  font-size: 0.92em;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.typing-verdict__swatch {
  width: 7px;
  height: 7px;
  border-radius: 2px;
  flex: none;
  background: var(--tag-ink);
}
.typing-verdict__n { font-weight: 700; }
.typing-verdict__unit { color: var(--tv-ink-2); }

.typing-verdict__facts {
  flex: 1 1 auto;
  border-right: 0;
  color: var(--tv-ink-2);
  overflow: hidden;
  text-overflow: ellipsis;
  display: block;
  line-height: 1.7;
}

.typing-verdict__bar {
  display: flex;
  height: 3px;
  border-top: 1px solid var(--tv-rule);
}
.typing-verdict__seg {
  flex: 0 0 0;
  min-width: 1px;
  background: var(--tag-ink);
}

// The floor of the same box: the limit, said once, whole (it wraps before it
// is ever cut).
.typing-verdict__honesty {
  padding: 3px 8px 4px;
  border-top: 1px solid var(--tv-rule);
  background: var(--pit-coat, var(--grey-1, #fafafa));
  color: var(--tv-ink-2);
  font-size: 0.9em;
  line-height: 1.35;
}
</style>
