<template>
  <!-- THE TRANSCRIPT OFFER (2026-12-06, user ask: "Right when i'm done, ask
       for a transcript and if accepted, let the agent publish it and share
       it with me as a node"). One row per voice take kept this sitting:
       the take's nano chip, then the offer (yes / no) → listening… → the
       transcript's own chip (the node the transcriber shared) and what
       hearing it cost. Nothing is sent until yes. -->
  <div v-if="entries.length" class="tsc" data-test="transcript-tray">
    <div v-for="e in entries" :key="e.id" class="tsc__row" :data-state="e.state">
      <MicroChip kind="nodes" :id="e.id" :path="e.path" :type-icon="e.icon" collapsed />
      <span class="tsc__who"><q-icon name="notes" size="11px" /> {{ $t('capture.transcript.title') }}</span>

      <template v-if="e.state === 'offer'">
        <button type="button" class="tsc__act tsc__act--yes" :title="$t('capture.transcript.yesTip')"
          data-test="transcript-yes" @click.stop="store.accept(e.id)">
          <q-icon name="check" size="11px" /> {{ $t('capture.transcript.yes') }}
        </button>
        <button type="button" class="tsc__act" :title="$t('capture.transcript.noTip')"
          data-test="transcript-no" @click.stop="store.decline(e.id)">
          <q-icon name="close" size="11px" /> {{ $t('capture.transcript.no') }}
        </button>
      </template>

      <span v-else-if="e.state === 'waiting'" class="tsc__wait">
        <q-spinner-dots size="12px" />
        {{ e.away ? $t('capture.transcript.away') : $t('capture.transcript.listening') }}
      </span>

      <span v-else-if="e.state === 'failed'" class="tsc__wait tsc__wait--failed">
        <q-icon name="error_outline" size="12px" />
        {{ failText(e.error) }}
        <button v-if="e.error !== 'off'" type="button" class="tsc__retry" @click.stop="store.accept(e.id)">{{ $t('common.action.retry') }}</button>
      </span>

      <template v-else-if="e.state === 'done' && e.transcription">
        <MicroChip kind="nodes" :path="e.transcription.text" type-icon="notes" collapsed />
        <MicroChip kind="skeletons" :id="e.transcription.id" :path="e.transcription.path" collapsed />
        <span v-if="e.transcription.operation" class="tsc__cost mono" :title="costTitle(e.transcription.operation)" data-test="transcript-cost">
          {{ gflop(e.transcription.operation.predicted_gflop) }}
          <span class="tsc__cost-sep">·</span>
          {{ secs(e.transcription.operation.wall_ms) }}
        </span>
      </template>
    </div>
  </div>
</template>

<script>
import { defineComponent, computed } from 'vue'
import MicroChip from 'src/components/shared/MicroChip.vue'
import { useTranscriptsStore } from 'src/stores/transcripts'
import { formatFixed, formatNumber, t } from 'src/i18n'

// The seat's reasons, as it sends them.
const FAIL_KEYS = {
  off: 'capture.transcript.failOff',
  request: 'capture.transcript.failRequest',
  timeout: 'capture.transcript.failTimeout',
  'no speech heard': 'capture.transcript.failSilence', // i18n-ok
  'too large for this seat': 'capture.transcript.failLength' // i18n-ok
}

export default defineComponent({
  name: 'TranscriptTray',
  components: { MicroChip },
  props: {
    nodeIds: { type: Array, default: null }
  },
  setup (props) {
    const store = useTranscriptsStore()
    const entries = computed(() => store.entriesFor(props.nodeIds))
    const gflop = (n) => (n == null ? '—' : `${formatNumber(Math.round(n))} GFLOP`)
    const secs = (ms) => (ms == null ? '—' : `${formatFixed(ms / 1000)} s`)
    const costTitle = (o) => [
      t('capture.transcript.predicted', { cost: gflop(o.predicted_gflop) }),
      t('capture.transcript.measured', { wall: secs(o.wall_ms), cpu: secs(o.cpu_ms), memory: o.peak_mb ?? '—' }),
      o.energy_j != null ? `${o.energy_j} J (${o.energy_basis})` : null,
      o.hardware,
      t('capture.transcript.attestation', { name: String(o.attestation) })
    ].filter(Boolean).join('\n')
    return { store, entries, gflop, secs, costTitle, failText: (c) => t(FAIL_KEYS[c] || 'capture.transcript.failed') }
  }
})
</script>

<style lang="scss" scoped>
// The label tray's row grammar (LabelSuggestionTray.vue), in the dock's
// own ink: the offer is the window's, not an agent's colour.
.tsc {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 6px 14px;
  border-bottom: 1px solid var(--dock-rule, rgba(var(--ink-rgb), 0.15));
  max-height: 110px;
  overflow-y: auto;
  flex-shrink: 0;
}
.tsc__row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px;
  min-width: 0;
}
.tsc__who {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-size: 0.62em;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--dock-ink, var(--teal-9));
}
.tsc__act {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  height: 18px;
  padding: 0 6px;
  border: 1px solid var(--dock-rule, rgba(var(--ink-rgb), 0.25));
  border-radius: 3px;
  background: #fff;
  font: inherit;
  font-size: 0.68em;
  color: rgba(var(--ink-rgb), 0.7);
  cursor: pointer;
  &:hover { background: rgba(var(--ink-rgb), 0.05); }
}
.tsc__act--yes {
  border-color: var(--dock-ink, var(--teal-9));
  color: var(--dock-ink, var(--teal-9));
  &:hover { background: var(--dock-well, var(--teal-1)); }
}
.tsc__wait {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.68em;
  color: var(--dock-ink-mute, rgba(var(--ink-rgb), 0.55));
}
.tsc__wait--failed { color: var(--red-9); }
.tsc__retry {
  border: 1px solid var(--red-3);
  border-radius: 3px;
  background: #fff;
  padding: 0 5px;
  font: inherit;
  color: var(--red-9);
  cursor: pointer;
  &:hover { background: var(--red-1); }
}
.tsc__cost {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 18px;
  padding: 0 6px;
  border: 1px solid var(--dock-rule, rgba(var(--ink-rgb), 0.2));
  border-radius: 3px;
  background: rgba(var(--ink-rgb), 0.03);
  font-size: 0.62em;
  color: rgba(var(--ink-rgb), 0.7);
  cursor: help;
}
.tsc__cost-sep { opacity: 0.4; }
</style>
