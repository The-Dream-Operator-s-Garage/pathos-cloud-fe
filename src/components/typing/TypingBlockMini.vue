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
        copy-title="copy the full block hash"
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
          :full-address="`started ${block.started_at} (the client's clock)`"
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
import { fmtDuration, fmtStamp, plural } from 'src/utils/typingView'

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
      [props.block.surface, props.block.field, duration.value].filter(Boolean).join(' · '))
    const nameTitle = computed(() =>
      `typed on the ${props.block.surface} surface${props.block.field ? `, field ${props.block.field}` : ''}, over ${duration.value}`)
    const started = computed(() => fmtStamp(props.block.started_at))

    const counts = computed(() => {
      const c = props.block.counts || {}
      return [
        { key: 'typed', n: c.typed ?? 0, word: 'typed', title: 'characters entered on the keyboard or through an input method during this block' },
        { key: 'pasted', n: c.pasted ?? 0, word: 'pasted', title: 'characters pasted or dropped during this block' },
        { key: 'deleted', n: c.deleted ?? 0, word: 'deleted', title: 'characters removed during this block' },
        ...(c.other ? [{ key: 'other', n: c.other, word: 'program', title: 'characters inserted by the program during this block' }] : [])
      ]
    })

    const REPLAY_WORD = {
      base: 'does not start from the text before it',
      range: 'an event reaches past the text',
      result: 'does not produce its stated text',
      file: 'its events file did not pass the checks',
      sequence: 'disagrees with the chain around it'
    }
    const footFacts = computed(() => {
      const b = props.block
      const received = fmtStamp(b.received_at)
      return [
        plural(b.counts?.events ?? 0, 'event'),
        { text: `seq ${b.seq}`, mono: true, title: `block ${b.seq} of stream ${b.stream}` },
        b.editing ? { text: 'an edit', title: `typed while editing ${b.editing}` } : '',
        received && { text: `received ${received.split(' · ')[1]}`, title: `the server received this block at ${b.received_at}` },
        b.late ? { text: 'late', warn: true, title: 'the block\'s own clock and the server\'s receipt are more than two minutes apart' } : '',
        props.replay && !props.replay.ok && REPLAY_WORD[props.replay.kind]
          ? { text: REPLAY_WORD[props.replay.kind], warn: true }
          : '',
        b.grant === 'owner'
          ? { text: `public: ${b.public || 'none'}`, title: 'what everybody holds on this block' }
          : (b.grant ? { text: `${b.grant} grant`, title: b.can_replay ? 'you may read this block\'s events' : 'you may read this block\'s counts and timing, not its text' } : '')
      ].filter(Boolean)
    })

    return { headline, nameTitle, started, counts, footFacts }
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
