<template>
  <!-- THE TYPING BLOCK MINI (keylogger wave 1) — one sitting of typing, on
       the mini family's basis (MiniPanel · MiniHead · MiniFoot), in the
       skeleton's colours because a block IS a skeleton instance:
         HEAD  ⌨ 5a78b5… copy │ POST · 6.2s │ open
         BODY  🕓 25 Dec 2026 · 18:03:11   40 typed · 0 pasted · 5 deleted
         FOOT  ⌨ · 19 events · seq 0 · received 18:03:18 · public: verdict
       The start is the moment chip's pill stating the client's clock (a block
       card carries instants, not moment addresses, so the pill is no door).
       Counts are the block's ACTIVITY (§ 2.4), not what survived in the
       text: the verdict line says that. -->
  <!-- (the wrapper carries the hooks: MiniPanel hands no attrs down) -->
  <div class="typing-block-mini" data-testid="typing-block-mini" :data-block="block.ref">
  <MiniPanel kind="skeletons">
    <template #head>
      <MiniHead
        kind="skeletons"
        block="typing-block-mini"
        :id="block.id"
        :path="block.ref || ''"
        :owner-id="block.grant === 'owner' ? null : 0"
        :name="headline"
        :name-title="nameTitle"
        :openable="doors"
        :copy-title="$t('typing.block.copyHash')"
      >
        <template #chip>
          <TypingBlockMicro :block="block" collapsed :verify="verify" :expand="doors" />
        </template>
      </MiniHead>
    </template>

    <template #body>
      <div class="typing-block-mini__row">
        <MicroChip
          kind="moments"
          dense
          :display="started"
          :full-address="$t('typing.block.started', { when: whenText(block.started_at) })"
          :expand="false"
          :verify="false"
          class="typing-block-mini__start"
        />
        <span class="typing-block-mini__counts">
          <span
            v-for="c in counts"
            :key="c.key"
            class="typing-block-mini__count"
            :class="'is-' + c.key"
            :title="c.title"
          ><span class="typing-block-mini__n mono">{{ c.n }}</span> {{ c.word }}</span>
        </span>
      </div>
    </template>

    <template #foot>
      <MiniFoot icon="keyboard" :facts="footFacts" />
    </template>
  </MiniPanel>
  </div>
</template>

<script>
import { defineComponent, computed } from 'vue'
import MiniPanel from 'src/components/shared/MiniPanel.vue'
import MiniHead from 'src/components/shared/MiniHead.vue'
import MiniFoot from 'src/components/shared/MiniFoot.vue'
import MicroChip from 'src/components/shared/MicroChip.vue'
import TypingBlockMicro from './TypingBlockMicro.vue'
import { fmtDuration, fmtStamp, surfaceWord, whenText } from 'src/utils/typingView'
import { t, has } from 'src/i18n'

// How a block fails to replay, by utils/typingReplay.js `kind`.
const REPLAY_WORD = {
  base: 'typing.block.replay.base',
  range: 'typing.block.replay.range',
  result: 'typing.block.replay.result',
  file: 'typing.block.replay.file',
  sequence: 'typing.block.replay.sequence'
}
// A grant's word (none, verdict, replay); one it does not know stays as it is.
const grantWord = (grant) => (has(`typing.grant.${grant}`) ? t(`typing.grant.${grant}`) : grant)

export default defineComponent({
  name: 'TypingBlockMini',
  components: { MiniPanel, MiniHead, MiniFoot, MicroChip, TypingBlockMicro },
  props: {
    // A block card of docs/concepts/typing.md § 8 (never a stub).
    block: { type: Object, required: true },
    // What became of the block in the reader's own replay
    // (utils/typingReplay.js `blocks[]`), when one ran: a block that did not
    // replay says so in the foot.
    replay: { type: Object, default: null },
    // Resolve the chain verdict on the pill, and offer the block's own doors
    // (the open corner, the pill's side door). Off on a surface with no
    // chain behind it (the fixtures page).
    verify: { type: Boolean, default: true },
    doors: { type: Boolean, default: true }
  },
  setup (props) {
    const duration = computed(() => fmtDuration(props.block.duration_ms))
    const headline = computed(() =>
      [surfaceWord(props.block.surface), props.block.field, duration.value].filter(Boolean).join(' · '))
    const nameTitle = computed(() => (props.block.field
      ? t('typing.block.whereField', { surface: surfaceWord(props.block.surface), field: props.block.field, duration: duration.value })
      : t('typing.block.where', { surface: surfaceWord(props.block.surface), duration: duration.value })))
    const started = computed(() => fmtStamp(props.block.started_at))

    const counts = computed(() => {
      const c = props.block.counts || {}
      return [
        { key: 'typed', n: c.typed ?? 0, word: t('typing.block.typed'), title: t('typing.block.typedHint') },
        { key: 'pasted', n: c.pasted ?? 0, word: t('typing.block.pasted'), title: t('typing.block.pastedHint') },
        { key: 'deleted', n: c.deleted ?? 0, word: t('typing.block.deleted'), title: t('typing.block.deletedHint') },
        ...(c.other ? [{ key: 'other', n: c.other, word: t('typing.block.program'), title: t('typing.block.programHint') }] : [])
      ]
    })

    const footFacts = computed(() => {
      const b = props.block
      const received = fmtStamp(b.received_at)
      return [
        t('typing.count.events', { count: b.counts?.events ?? 0 }, b.counts?.events ?? 0),
        { text: t('typing.block.seq', { number: b.seq }), mono: true, title: t('typing.block.seqHint', { number: b.seq, stream: b.stream }) },
        b.editing ? { text: t('typing.block.edit'), title: t('typing.block.editHint', { address: b.editing }) } : '',
        received && { text: t('typing.block.received', { time: new Date(b.received_at).toISOString().slice(11, 19) }), title: t('typing.block.receivedHint', { when: whenText(b.received_at) }) },
        b.late ? { text: t('typing.block.late'), warn: true, title: t('typing.block.lateHint') } : '',
        props.replay && !props.replay.ok && REPLAY_WORD[props.replay.kind]
          ? { text: t(REPLAY_WORD[props.replay.kind]), warn: true }
          : '',
        b.grant === 'owner'
          ? { text: t('typing.publicGrant', { grant: grantWord(b.public || 'none') }), title: t('typing.block.publicHint') }
          : (b.grant ? { text: t('typing.block.grant', { grant: grantWord(b.grant) }), title: b.can_replay ? t('typing.block.grantReplay') : t('typing.block.grantVerdict') } : '')
      ].filter(Boolean)
    })

    return { headline, whenText, nameTitle, started, counts, footFacts }
  }
})
</script>

<style lang="scss" scoped>
.typing-block-mini__row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 4px 10px;
  min-width: 0;
}

.typing-block-mini__start { flex: 0 1 auto; min-width: 0; }

.typing-block-mini__counts {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px 10px;
  font-size: 0.74em;
  color: var(--panel-ink-2, #5b6c82);
}

.typing-block-mini__count { white-space: nowrap; }
.typing-block-mini__n {
  font-weight: 700;
  color: var(--mini-ink, var(--panel-ink-1, #1f2a38));
}
</style>
