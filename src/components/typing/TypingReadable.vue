<template>
  <!-- ONE TYPING BLOCK, READABLE (2026-12-26, allegue: "as a human that
       owned that, i want to see what i typed in order"). What a `.keys`
       events file and a TYPING_BLOCK draw for their owner in place of the
       sealed bytes: the text the block ended with, then every step in the
       order it happened, runs of keystrokes joined into the words they made.
       The door (GET /typing/blocks/read) answers the owner's own seat only;
       for anything else this draws its slot (the host's plain face). -->
  <div v-if="state === 'ready'" class="typing-readable" data-typing="off" data-testid="typing-readable" :data-ref="address">
    <div class="typing-readable__head">
      <q-icon name="keyboard" size="13px" />
      <span class="typing-readable__title">{{ $t('typing.readable.title') }}</span>
      <span class="typing-readable__meta">{{ metaLine }}</span>
      <button type="button" class="typing-readable__copy" :title="copied ? $t('common.action.copied') : $t('typing.readable.copyHint')" data-testid="typing-readable-copy" @click="copy">
        <q-icon :name="copied ? 'check' : 'content_copy'" size="11px" />{{ copied ? $t('typing.readable.copied') : $t('typing.readable.copy') }}
      </button>
    </div>

    <div v-if="!readable" class="typing-readable__note" data-testid="typing-readable-unreadable">
      {{ $t('typing.readable.unreadable', { reason: reason || $t('typing.readable.fileMissing') }) }}
    </div>

    <template v-else>
      <div class="typing-readable__label">{{ $t('typing.readable.after') }}</div>
      <!-- eslint-disable-next-line vue/singleline-html-element-content-newline -->
      <div class="typing-readable__text" data-testid="typing-readable-text"><template v-for="(run, i) in view.text" :key="i"><span v-if="run.tag === 'gap'" class="typing-readable__gap" :title="$t('typing.readable.alreadyThere', { count: run.n })">⋯{{ run.n }}⋯</span><span v-else :class="`typing-readable__run typing-tag--${run.tag}`" :title="tagTitle(run.tag)">{{ run.s }}</span></template><span v-if="!view.text.length" class="typing-readable__empty">{{ $t('typing.emptyText') }}</span></div>
      <div v-if="!view.totals.known" class="typing-readable__hint">
        {{ $t('typing.readable.gapNote') }}
      </div>

      <div class="typing-readable__label">{{ $t('typing.readable.steps', { steps: $t('typing.readable.stepCount', { count: view.steps.length }, view.steps.length), events: $t('typing.readable.eventCount', { count: view.totals.events }, view.totals.events) }) }}</div>
      <div class="typing-readable__scroll">
        <table class="typing-readable__table" data-testid="typing-readable-table">
          <thead>
            <tr><th>#</th><th>{{ $t('typing.readable.colAt') }}</th><th>{{ $t('typing.readable.colAction') }}</th><th>{{ $t('typing.readable.colText') }}</th></tr>
          </thead>
          <tbody>
            <tr v-for="st in shown" :key="st.n" :class="`is-${st.action}`" data-testid="typing-readable-step">
              <td class="typing-readable__num">{{ st.n }}</td>
              <td class="typing-readable__at" :title="stamp(st.at)">{{ offset(st.at) }}</td>
              <td><span :class="`typing-readable__act typing-tag--${st.cause}`">{{ actionWord(st.action) }}</span></td>
              <td class="typing-readable__what">
                <del v-if="st.removed.text || st.removed.unknown" class="typing-readable__gone">{{ show(st.removed.text) }}<span v-if="st.removed.unknown" class="typing-readable__gap" :title="$t('typing.readable.wasThere', { count: st.removed.unknown })">⋯{{ st.removed.unknown }}⋯</span></del>
                <span v-if="(st.removed.text || st.removed.unknown) && st.ins" class="typing-readable__arrow">→</span>
                <span v-if="st.ins" class="typing-readable__ins">{{ show(st.ins) }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <button v-if="view.steps.length > limit" type="button" class="typing-readable__more" data-testid="typing-readable-more" @click="limit += PAGE">
        {{ $t('typing.readable.more', { count: Math.min(PAGE, view.steps.length - limit), left: view.steps.length - limit }) }}
      </button>
    </template>
  </div>
  <div v-else-if="state === 'loading'" class="typing-readable__note" data-testid="typing-readable-loading">{{ $t('typing.readable.loading') }}</div>
  <slot v-else />
</template>

<script>
import { defineComponent, ref, computed, watch } from 'vue'
import { copyToClipboard } from 'quasar'
import api from 'src/services/api'
import { isGhostSession } from 'src/utils/session'
import { readableBlock, fmtOffset, showText, stepsMarkdown, actionWord } from 'src/utils/typingReadable'
import { TYPING_TAGS, fmtDuration, fmtStamp, surfaceWord } from 'src/utils/typingView'

const PAGE = 200

export default defineComponent({
  name: 'TypingReadable',
  props: {
    // The block (`skeletons/<hash>`) or its events file (`nodes/<hash>`).
    address: { type: String, required: true }
  },
  emits: ['state'],
  setup (props, { emit }) {
    const state = ref('loading') // loading | ready | none
    const block = ref(null)
    const readable = ref(false)
    const reason = ref('')
    const view = ref({ steps: [], text: [], totals: { events: 0, ms: 0, known: true } })
    const started = ref(null)
    const limit = ref(PAGE)
    const copied = ref(false)

    const set = (s) => { state.value = s; emit('state', s) }

    const load = async () => {
      const address = props.address
      set('loading')
      limit.value = PAGE
      if (!/^(skeletons|nodes)\/[0-9a-f]{64}$/.test(address || '')) return set('none')
      // The trace belongs to a person: a hosted ghost is refused (40342), so
      // it is not asked (free trial T6).
      if (isGhostSession()) return set('none')
      try {
        const { data } = await api.get('/typing/blocks/read', { params: { ref: address } })
        if (props.address !== address) return
        if (!data?.success || !data.found) return set('none')
        block.value = data.block
        readable.value = !!data.readable
        reason.value = data.reason || ''
        started.value = data.header?.started || data.block?.started_at || null
        view.value = readableBlock(data.events || [], data.base_text)
        set('ready')
      } catch (e) {
        // not a person's session, or no session: the host's plain face
        if (props.address === address) set('none')
      }
    }
    watch(() => props.address, load, { immediate: true })

    const shown = computed(() => view.value.steps.slice(0, limit.value))
    const metaLine = computed(() => {
      const b = block.value || {}
      const parts = []
      if (b.surface) {
        const word = surfaceWord(b.surface) // English shows the label's name, in small letters
        parts.push((word === b.surface ? word.toLowerCase() : word) + (b.field ? ` · ${b.field}` : ''))
      }
      if (started.value) parts.push(fmtStamp(started.value))
      if (b.duration_ms != null) parts.push(fmtDuration(b.duration_ms))
      return parts.join(' · ')
    })

    const stamp = (ms) => (started.value ? new Date(new Date(started.value).getTime() + ms).toISOString() : '')
    const tagTitle = (tag) => TYPING_TAGS[tag]?.title || ''

    const copy = async () => {
      try {
        await copyToClipboard(stepsMarkdown(view.value.steps))
        copied.value = true
        setTimeout(() => { copied.value = false }, 1600)
      } catch (e) { /* the clipboard said no */ }
    }

    return { state, readable, reason, view, shown, limit, PAGE, metaLine, copied, copy, stamp, tagTitle, actionWord, offset: fmtOffset, show: showText }
  }
})
</script>

<style lang="scss" scoped>
@import './_typingTags';

.typing-readable {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  font-size: 12px;
  color: var(--grey-10, #1d1d1d);
}
.typing-readable__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.typing-readable__title { font-weight: 700; }
.typing-readable__meta { color: var(--grey-8); font-size: 11px; min-width: 0; }
.typing-readable__copy,
.typing-readable__more {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 0 6px;
  border: 1px solid var(--grey-6);
  border-radius: 3px;
  background: var(--plaque-flat, #f8f2e4);
  color: var(--grey-9);
  font: inherit;
  font-size: 11px;
  line-height: 16px;
  cursor: pointer;
  &:hover, &:focus-visible { border-color: var(--grey-9); outline: none; }
}
.typing-readable__copy { margin-left: auto; }
.typing-readable__more { align-self: center; }
.typing-readable__label {
  margin-top: 2px;
  color: var(--grey-8);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
.typing-readable__note,
.typing-readable__hint {
  color: var(--grey-8);
  font-size: 11px;
}
.typing-readable__text {
  max-height: 220px;
  overflow-y: auto;
  padding: 6px 8px;
  border: 1px solid var(--grey-5);
  border-radius: 3px;
  background: var(--grey-1, #fafafa);
  font-family: 'Space Mono', ui-monospace, monospace;
  font-size: 12px;
  line-height: 1.5;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.typing-readable__run { color: var(--tag-ink, inherit); }
.typing-readable__run.typing-tag--t,
.typing-readable__run.typing-tag--c { color: var(--grey-10, #1d1d1d); } // what the hand wrote reads as plain text
.typing-readable__gap {
  padding: 0 2px;
  border-radius: 2px;
  background: var(--grey-3);
  color: var(--grey-7);
  font-size: 10px;
  text-decoration: none;
}
.typing-readable__empty { color: var(--grey-7); }
.typing-readable__scroll {
  max-width: 100%;
  overflow-x: auto;
  border: 1px solid var(--grey-5);
  border-radius: 3px;
}
.typing-readable__table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
  th, td {
    padding: 2px 8px;
    border-bottom: 1px solid var(--grey-4);
    text-align: left;
    vertical-align: top;
  }
  th {
    background: var(--grey-2);
    color: var(--grey-8);
    font-size: 10px;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }
  tbody tr:last-child td { border-bottom: 0; }
}
.typing-readable__num,
.typing-readable__at {
  width: 1%;
  white-space: nowrap;
  color: var(--grey-7);
  font-family: 'Space Mono', ui-monospace, monospace;
  font-size: 11px;
}
.typing-readable__table td:nth-child(3) { width: 1%; }
.typing-readable__act {
  white-space: nowrap;
  color: var(--tag-ink, var(--grey-9));
  font-weight: 700;
}
tr.is-deleted .typing-readable__act,
tr.is-replaced .typing-readable__act { color: #c62828; }
.typing-readable__what {
  font-family: 'Space Mono', ui-monospace, monospace;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.typing-readable__gone { color: #c62828; }
.typing-readable__arrow { padding: 0 4px; color: var(--grey-7); }
</style>
