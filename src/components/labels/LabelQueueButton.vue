<template>
  <button data-obs="footer.label-queue"
    type="button"
    class="label-queue-btn"
    :class="{ 'is-open': open }"
    :title="title"
    @click.stop
  >
    <!-- ── THE LABELING QUEUE (2026-12-04, user ask: "add a small button that
         lets me see my queued processes and place it next to the chat bubble
         button on the footer nav bar"). The chat strip's SECOND head: the
         same 20px seat as the chat glyph beside it. It opens a read-only
         list of the acting identity's label jobs (GET /label-jobs —
         api/services/labelJobService.js): what waits, what the seat is
         reading, what came back. Restart / cancel / start are a later
         feature; a row only opens its element in the side viewer.

         The count chip is the OPEN jobs (queued + running) — the chat
         head's amber badge, in the strip's cream, since nothing here is
         unread. -->
    <q-icon name="pending_actions" class="label-queue-btn__glyph" />
    <span v-if="openCount + waitingChanges" class="label-queue-btn__count mono" :class="{ 'is-asking': waitingChanges }">{{ openCount + waitingChanges > 99 ? '99+' : openCount + waitingChanges }}</span>
    <q-menu
      v-model="open"
      anchor="top middle" self="bottom middle" :offset="[0, 6]"
      class="label-queue-menu"
      @before-show="load"
    >
      <div class="label-queue" @click.stop>
        <div class="label-queue__head mono">
          <span>{{ $t('labels.queue.head') }}</span>
          <span class="label-queue__seat" :class="`is-${seat}`">{{ seatWord }}</span>
        </div>
        <!-- TREE CHANGES (2026-12-05): refactors an agent proposed for a
             tree of yours — approve or decline. The button's own load
             counts the waiting ones, so the chip shows them before the
             menu is ever opened. FIRST in the menu: what waits on your
             word leads what merely runs. -->
        <LabelRefactorList @waiting="waitingChanges = $event" @changed="load" />
        <div v-if="!jobs.length" class="label-queue__empty">
          {{ loading ? $t('labels.queue.loading') : $t('labels.queue.empty') }}
        </div>
        <button
          v-for="j in jobs"
          :key="j.id"
          type="button"
          class="label-queue__row"
          :class="`is-${j.status}`"
          :title="rowTitle(j)"
          @click="openJob(j)"
        >
          <span class="label-queue__dot" />
          <span class="label-queue__name">{{ j.target.name || `${kindWord(j.target.kind)} #${j.target.id}` }}</span>
          <span class="label-queue__state mono">{{ stateWord(j) }}</span>
        </button>
        <!-- THE INNER TIER'S SWITCH (2026-12-04): private labeling is opt-in.
             Turning it on plants your private label tree; from then on an
             agent's suggestions for your things land there, for you alone. -->
        <div class="label-queue__inner">
          <q-icon :name="inner.enabled ? 'lock' : 'lock_open'" size="12px" />
          <template v-if="inner.enabled">
            <span>{{ inner.paused ? $t('labels.queue.privatePaused') : $t('labels.queue.privateOn') }} · {{ $t('labels.queue.inTree', { count: Math.max(0, inner.labels - 1) }) }}</span>
            <!-- the labeling seat's notes on your vocabulary — yours to read -->
            <button v-if="inner.lexicon" type="button" class="label-queue__link mono" :title="$t('labels.queue.lexiconTip')" @click.stop="openLexicon">{{ $t('labels.queue.lexicon') }}</button>
            <!-- ask the labeling seat to review the tree and PROPOSE merges,
                 renames, moves — nothing changes until you approve it -->
            <button v-if="inner.root?.id" type="button" class="label-queue__link mono" :disabled="tidying" :title="tidyTitle" @click.stop="tidy">{{ tidyWord }}</button>
            <button type="button" class="label-queue__enable mono" :disabled="enabling" :title="inner.paused ? $t('labels.queue.resumeTip') : $t('labels.queue.pauseTip')" @click.stop="togglePause">{{ inner.paused ? $t('labels.queue.resume') : $t('labels.queue.pause') }}</button>
          </template>
          <template v-else>
            <span>{{ $t('labels.queue.privateOff') }}</span>
            <button type="button" class="label-queue__enable mono" :disabled="enabling" :title="$t('labels.queue.turnOnTip')" @click.stop="enableInner">{{ $t('labels.queue.turnOn') }}</button>
          </template>
        </div>
      </div>
    </q-menu>
  </button>
</template>

<script>
import { defineComponent, computed, ref, watch, onMounted } from 'vue'
import { useAuthStore } from 'src/stores/auth'
import { useEventsStore } from 'src/stores/events'
import { openInSideViewer } from 'src/stores/flyoutViewers'
import { labelService } from 'src/services/label.service'
import { formatDate, kindWord, t } from 'src/i18n'
import LabelRefactorList from 'src/components/labels/LabelRefactorList.vue'

// The pushes that move a job: the seat answered, or an upload asked.
const JOB_KINDS = ['labels.suggested', 'labels.refactor']
const SEAT_KEYS = { ready: 'labels.queue.seatReady', away: 'labels.queue.seatAway', failing: 'labels.queue.seatFailing', off: 'labels.queue.seatOff' }
const STATUS_KEYS = { queued: 'labels.queue.queued', running: 'labels.queue.running', done: 'labels.queue.done', failed: 'labels.queue.failed' }
const STAGE_KEYS = { entities: 'labels.queue.stagePeople', evolve: 'labels.queue.stageReview' }
// A code this file knows, in the reader's words; any other as it came.
const word = (keys, code) => (keys[code] ? t(keys[code]) : code)

export default defineComponent({
  name: 'LabelQueueButton',
  components: { LabelRefactorList },
  setup () {
    const auth = useAuthStore()
    const events = useEventsStore()
    const open = ref(false)
    const loading = ref(false)
    const jobs = ref([])
    const counts = ref({})
    const seat = ref('ready')
    const inner = ref({ enabled: false, labels: 0 })
    const enabling = ref(false)

    const openCount = computed(() => (counts.value.queued || 0) + (counts.value.running || 0))
    const seatWord = computed(() => word(SEAT_KEYS, seat.value))
    const title = computed(() => (openCount.value
      ? t('labels.queue.titleOpen', { count: openCount.value })
      : t('labels.queue.title')))

    const load = async () => {
      if (!auth.entityId) return
      loading.value = true
      try {
        labelService.innerStatus().then((i) => { if (i?.success) inner.value = i }).catch(() => {})
        labelService.refactors({ status: 'proposed', limit: 20 }).then((r) => { if (r?.success) waitingChanges.value = r.waiting || 0 }).catch(() => {})
        const r = await labelService.jobs({ limit: 30 })
        if (r?.success) {
          jobs.value = r.jobs || []
          counts.value = r.counts || {}
          seat.value = r.seat || 'ready'
        }
      } catch (_) { /* the bar never fails on its queue */ } finally {
        loading.value = false
      }
    }

    const enableInner = async () => {
      enabling.value = true
      try {
        const i = await labelService.enableInner()
        if (i?.success) inner.value = i
      } catch (_) { /* stays off; the next press tries again */ } finally {
        enabling.value = false
      }
    }

    const togglePause = async () => {
      enabling.value = true
      try {
        const i = await labelService.enableInner({ paused: !inner.value.paused })
        if (i?.success) inner.value = i
      } catch (_) { /* unchanged; the next press tries again */ } finally {
        enabling.value = false
      }
    }
    // TREE CHANGES: proposals waiting for this identity's word, and the
    // ask that brings one (the seat reviews the private tree).
    const waitingChanges = ref(0)
    const tidying = ref(false)
    const tidyState = ref(null) // null | 'asked' | 'away'
    const tidyWord = computed(() => (tidyState.value === 'asked' ? t('labels.queue.asked') : t('labels.queue.tidy')))
    const tidyTitle = computed(() => (tidyState.value === 'away'
      ? t('labels.queue.awayTip')
      : t('labels.queue.tidyTip')))
    const tidy = async () => {
      if (!inner.value.root?.id) return
      tidying.value = true
      try {
        const r = await labelService.reviewTree(inner.value.root.id)
        tidyState.value = r?.dispatched ? 'asked' : 'away'
        load()
      } catch (_) { tidyState.value = null } finally {
        tidying.value = false
      }
    }
    const openLexicon = () => {
      if (!inner.value.lexicon) return
      open.value = false
      openInSideViewer({ kind: 'ref', ref: inner.value.lexicon })
    }

    const stateWord = (j) => {
      if (j.status === 'done') return j.result || t('labels.queue.done')
      if (j.status === 'failed') return j.error || t('labels.queue.failed')
      if (j.status === 'running') return j.tries > 1 ? t('labels.queue.readingTry', { count: j.tries }) : t('labels.queue.reading')
      return word(STATUS_KEYS, j.status)
    }
    // `entities` (2026-12-05) = who appears in a link; the other stages
    // name themselves.
    const stageName = (s) => word(STAGE_KEYS, s)
    const rowTitle = (j) => `${stageName(j.stage)} · ${word(STATUS_KEYS, j.status)} · ${t('labels.queue.askedAt', { when: formatDate(j.created_at) })}`
    const openJob = (j) => {
      if (!j.target.path) return
      open.value = false
      openInSideViewer({ kind: 'ref', ref: j.target.path })
    }

    onMounted(load)
    watch(() => events.lastEvent, (e) => { if (e && JOB_KINDS.includes(e.kind)) load() })
    watch(() => auth.entityId, load)

    return { open, loading, kindWord, jobs, seat, seatWord, openCount, title, load, stateWord, rowTitle, openJob, inner, enabling, enableInner, togglePause, openLexicon, waitingChanges, tidying, tidyWord, tidyTitle, tidy }
  }
})
</script>

<style lang="scss" scoped>
// The chat head's seat, number for number (ChatStrip `.chat-strip__head`):
// 20px of the strip's full row, transparent on the coat, grey-3 under the
// pointer, the pressed face while its list is up.
.label-queue-btn {
  position: relative;
  flex: 0 0 20px;
  align-self: stretch;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--ink-1);
  cursor: pointer;

  &:hover { background: var(--grey-3); }
  &.is-open {
    background: var(--grey-4);
    color: var(--grey-10);
  }
}
.label-queue-btn__glyph { font-size: 15px; }

// The open-jobs chip — the strip's count chip (ChatStrip `.chat-strip__count`).
.label-queue-btn__count {
  position: absolute;
  top: 3px;
  right: -1px;
  min-width: 11px;
  height: 10px;
  padding: 0 2px;
  border-radius: 999px;
  border: 1px solid var(--grey-6);
  background: var(--light-cream);
  color: var(--grey-9);
  font-size: 7px;
  font-weight: 700;
  line-height: 8px;
  letter-spacing: 0;
  text-align: center;
  pointer-events: none;

  // A tree change waits for YOUR word — the one count here that asks.
  &.is-asking { background: var(--amber-4, #ffca28); color: var(--ink-1); }
}

.label-queue {
  width: 280px;
  max-height: 320px;
  overflow-y: auto;
  background: var(--light-cream);
  color: var(--ink-1);
  font-size: 12px;
}
.label-queue__head {
  position: sticky;
  top: 0;
  display: flex;
  justify-content: space-between;
  gap: 8px;
  padding: 5px 8px;
  background: var(--grey-3);
  border-bottom: 1px solid var(--grey-6);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.06em;
}
.label-queue__seat {
  font-weight: 400;
  color: var(--grey-9);
  &.is-failing { color: var(--negative, #b3261e); }
}
.label-queue__empty {
  padding: 12px 8px;
  color: var(--grey-9);
}
.label-queue__row {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  padding: 4px 8px;
  border: 0;
  border-bottom: 1px solid var(--grey-4);
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;

  &:hover { background: var(--grey-2); }
}
.label-queue__inner {
  position: sticky;
  bottom: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 8px;
  background: var(--grey-3);
  border-top: 1px solid var(--grey-6);
  font-size: 10px;
  color: var(--grey-10);
}
.label-queue__link {
  margin-left: auto;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--grey-10);
  font-size: 8px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-decoration: underline;
  cursor: pointer;
  & + .label-queue__enable { margin-left: 0; }
}
.label-queue__enable {
  margin-left: auto;
  padding: 1px 6px;
  border: 1px solid var(--grey-8);
  border-radius: 3px;
  background: var(--light-cream);
  color: var(--ink-1);
  font-size: 8px;
  font-weight: 700;
  letter-spacing: 0.06em;
  cursor: pointer;
  &:disabled { opacity: 0.5; cursor: default; }
}
.label-queue__dot {
  flex: 0 0 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--grey-6);
  .is-running & { background: #ff8f00; }
  .is-done & { background: var(--positive, #2e7d32); }
  .is-failed & { background: var(--negative, #b3261e); }
}
.label-queue__name {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.label-queue__state {
  flex: 0 0 auto;
  font-size: 9px;
  color: var(--grey-9);
}

// A phone's strip is the chat head alone (ChatStrip's ≤600px block mirrors
// the pins strip's width) — the queue has no seat there yet.
@media (max-width: 600px) {
  .label-queue-btn { display: none; }
}
</style>
