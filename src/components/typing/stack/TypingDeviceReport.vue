<template>
  <!-- A GUEST'S TYPING REPORT (2026-12-27, free trial T18's dashboard half —
       docs/concepts/typing.md § 17). A hosted ghost has no stored trace: its
       recorder keeps its closed blocks in this browser, and this section
       asks `POST /api/typing/report` for the verdict of one field's blocks.
       Nothing is stored by the question; the answer has the shape of a
       stored trace's verdict, so `TypingVerdictLine` draws it.

       THE BRIEF (specs/styling.md): a section of the typing panel, in the
       panel's own skin (its `typing-pill`s and list); one row per sitting in a
       field; no frieze of its own; corners the panel's; unchanged on a
       phone; no new token. -->
  <div class="typing-device" data-testid="typing-device" data-obs="typing.device">
    <p class="typing-device__note">
      {{ $t('typing.device.note') }}
    </p>

    <span v-if="!fields.length" class="typing-pill is-quiet" data-testid="typing-device-empty">
      {{ $t('typing.device.empty') }}
    </span>

    <div v-for="f in fields" :key="f.key" class="typing-device__field" :data-field="f.key" data-testid="typing-device-field">
      <div class="typing-device__row">
        <q-icon name="keyboard" size="12px" />
        <span class="typing-device__name">{{ f.label }}</span>
        <span class="typing-pill is-quiet mono" data-testid="typing-device-blocks">{{ $t('typing.count.blocks', { count: f.blocks.length }, f.blocks.length) }}</span>
        <span class="typing-device__when mono">{{ fmtStamp(f.last) }}</span>
        <span class="typing-device__fill" />
        <button
          type="button"
          class="typing-pill is-more"
          :disabled="busy === f.key"
          :title="f.blocks.length > MAX ? $t('typing.device.firstOnly', { count: MAX }) : $t('typing.device.reportHint')"
          data-obs="typing.device.report"
          data-testid="typing-device-ask"
          @click="ask(f)"
        >
          <q-spinner-dots v-if="busy === f.key" size="12px" />
          <span v-else>{{ results[f.key] ? $t('typing.device.reportAgain') : $t('typing.device.report') }}</span>
        </button>
      </div>

      <template v-if="results[f.key]">
        <p v-if="results[f.key].error" class="typing-device__error" role="alert" data-testid="typing-device-error">{{ results[f.key].error() }}</p>
        <template v-else>
          <TypingVerdictLine v-if="results[f.key].verdict" :verdict="results[f.key].verdict" :total-blocks="results[f.key].sent" data-testid="typing-device-verdict" />
          <p class="typing-device__counts mono" data-testid="typing-device-counts">
            {{ countsOf(results[f.key]) }}{{ results[f.key].verdict ? '' : ' · ' + $t('typing.device.fieldGone') }}
          </p>
        </template>
      </template>
    </div>
  </div>
</template>

<script>
import { defineComponent, ref, computed, watch, onMounted } from 'vue'
import api from 'src/services/api'
import TypingVerdictLine from 'src/components/typing/TypingVerdictLine.vue'
import { typingDeviceBlocks, typingStreamText } from 'src/composables/useTypingRecorder'
import { useTypingStore } from 'src/stores/typing'
import { fmtStamp } from 'src/utils/typingView'
import { t, has, errorText } from 'src/i18n'

const MAX = 30 // the report door's ceiling, and a guest's blocks for the day

export default defineComponent({
  name: 'TypingDeviceReport',
  components: { TypingVerdictLine },
  setup () {
    const typing = useTypingStore()
    const blocks = ref([])
    const busy = ref('')
    const results = ref({})

    const read = () => { blocks.value = typingDeviceBlocks() }
    onMounted(read)
    // The press that opens this panel also blurs the field, which closes its
    // block a tick later: the list follows the queue's count.
    watch(() => typing.queued, read)

    // One row per STREAM: one sitting in one field. A report replays its
    // blocks from the empty text, so two texts typed in the same named field
    // (two posts written in the maker) must not be replayed as one.
    const fields = computed(() => {
      const by = new Map()
      for (const b of blocks.value) {
        const key = b.body.stream
        if (!by.has(key)) by.set(key, { key, surface: b.body.surface, field: b.body.field || '', blocks: [], last: 0 })
        const f = by.get(key)
        f.blocks.push(b)
        f.last = Math.max(f.last, b.at)
      }
      return [...by.values()]
        .map((f) => ({ ...f, blocks: f.blocks.sort((x, y) => x.body.seq - y.body.seq), last: new Date(f.last).toISOString(), label: [String(f.surface || '').toLowerCase(), f.field].filter(Boolean).join(' · ') || t('typing.device.someField') }))
        .sort((a, b) => (a.last < b.last ? 1 : -1))
    })

    // The field's text as it stands, while the field is still on the page:
    // the recorder reads it as it does for its own diffs.
    const textOf = (f) => typingStreamText(f.key)

    const why = (e) => {
      // These codes have their own words here, English included.
      const own = `typing.device.errors.${e?.response?.data?.error?.code}`
      if (has(own)) return t(own)
      if (!e?.response) return t('typing.device.silent')
      return errorText(e, { fallback: t('typing.device.failed') })
    }
    const countsOf = (r) => [
      r.total > r.sent
        ? t('typing.device.blocksOf', { count: r.sent, total: r.total }, r.sent)
        : t('typing.count.blocks', { count: r.sent }, r.sent),
      t('typing.device.typed', { count: r.typed }),
      t('typing.device.pasted', { count: r.pasted }),
      t('typing.device.deleted', { count: r.deleted })
    ].join(' · ')

    const ask = async (f) => {
      if (busy.value) return
      busy.value = f.key
      const sent = f.blocks.slice(0, MAX)
      // § 17.1: a § 8.1 body without `state` (a device has no log).
      const bodies = sent.map((b) => { const { state, ...rest } = b.body; return rest })
      const text = textOf(f)
      try {
        const { data } = await api.post('/typing/report', text == null ? { blocks: bodies } : { blocks: bodies, text }, { timeout: 30000 })
        const sum = (k) => (data.blocks || []).reduce((n, b) => n + (Number(b[k]) || 0), 0)
        results.value = {
          ...results.value,
          [f.key]: {
            verdict: data.verdict || null,
            sent: sent.length,
            total: f.blocks.length,
            typed: sum('typed'),
            pasted: sum('pasted'),
            deleted: sum('deleted')
          }
        }
      } catch (e) {
        results.value = { ...results.value, [f.key]: { error: () => why(e) } }
      }
      busy.value = ''
    }

    return { typing, fields, busy, results, ask, countsOf, MAX, fmtStamp }
  }
})
</script>

<style lang="scss" scoped>
.typing-device {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 6px 8px 8px;
  min-height: 0;
  overflow: auto;
  scrollbar-width: thin;
}

.typing-device__note,
.typing-device__counts,
.typing-device__error {
  margin: 0;
  font-size: 0.72em;
  line-height: 1.4;
  color: var(--ink-soft);
}

.typing-device__error { color: var(--red-10); }

.typing-device__field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-top: 6px;
  border-top: 1px solid var(--grey-5);
}

.typing-device__row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: 0.78em;
  color: var(--grey-9);
}

.typing-device__name { font-family: var(--font-display); }
.typing-device__when { font-size: 0.86em; color: var(--ink-soft); }
.typing-device__fill { flex: 1 1 auto; }
</style>
