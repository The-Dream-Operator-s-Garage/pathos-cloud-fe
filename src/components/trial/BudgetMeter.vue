<template>
  <!-- THE TRIAL BUDGET METER (2026-12-27, free trial T5's face —
       docs/concepts/trial.md). A guest's signed plan, counter by counter:
       what the trial gives and how much of it is used. Read from
       `GET /api/trial/budget` each time the identity window opens.

       THE BRIEF (specs/styling.md): a section of the identity window's
       ghost face; orange, the identity family (-1 well, -3 hairline, -8
       fill, -10 ink); one row per counter with a 4px bar; no frieze;
       square bars inside the section's `--radius-xs`; the rows are one
       column at any width; no new token. -->
  <div v-if="rows.length || state === 'error'" class="budget" data-obs="trial.budget" data-testid="trial-budget" :data-state="state">
    <div class="budget__head nasalization">
      <q-icon name="data_usage" size="13px" />
      <span>{{ $t('trial.budget.title') }}</span>
      <span class="budget__fill" />
      <button type="button" class="budget__refresh" :title="$t('trial.budget.refresh')" :aria-label="$t('common.action.refresh')" data-obs="trial.budget.refresh" @click="load">
        <q-icon name="refresh" size="12px" />
      </button>
    </div>
    <p v-if="state === 'error'" class="budget__note">{{ $t('trial.budget.unread') }}</p>
    <ul v-else class="budget__list">
      <li
        v-for="r in rows"
        :key="r.counter"
        class="budget__row"
        :class="{ 'is-full': r.full, 'is-near': r.near }"
        :data-counter="r.counter"
        :data-used="r.used"
        :data-limit="r.limit"
        data-testid="trial-budget-row"
      >
        <span class="budget__name">{{ r.name }}</span>
        <span class="budget__num mono">{{ r.text }}</span>
        <span class="budget__bar" role="progressbar" :aria-valuemin="0" :aria-valuemax="r.limit" :aria-valuenow="Math.min(r.used, r.limit)" :aria-label="r.name">
          <span class="budget__bar-fill" :style="{ width: r.pct + '%' }" />
        </span>
      </li>
    </ul>
    <p v-if="lifted" class="budget__note" data-testid="trial-budget-lifted">{{ lifted }}</p>
    <p v-if="caps" class="budget__note" data-testid="trial-budget-caps">{{ caps }}</p>
    <p v-if="walled.length" class="budget__note budget__note--wall" data-testid="trial-budget-walled">
      {{ $t('trial.budget.walled', { counters: walled.join(', ') }) }}
    </p>
  </div>
</template>

<script>
import { defineComponent, ref, computed, onMounted } from 'vue'
import { trialService } from 'src/services/trial.service'
import { t, sizeText } from 'src/i18n'
import { fmtDog } from 'src/utils/dog'

const mb = (b) => sizeText(b / 1048576, b / 1048576 >= 10 ? 0 : 1, 'MB')
// The counters a guest spends, in the order the plan states them. `records`
// is the chain's own ceiling: said plainly, it is "room".
const NAMES = {
  posts: 'trial.budget.counter.posts',
  comments: 'trial.budget.counter.comments',
  files: 'trial.budget.counter.files',
  'upload-bytes': 'trial.budget.counter.uploads',
  'lens-asks': 'trial.budget.counter.questions',
  'typing-blocks': 'trial.budget.counter.typingReports',
  transcriptions: 'trial.budget.counter.transcriptions',
  dog: 'trial.budget.counter.dog',
  records: 'trial.budget.counter.records'
}
const ORDER = Object.keys(NAMES)

export default defineComponent({
  name: 'BudgetMeter',
  setup () {
    const state = ref('loading')
    const counters = ref([])
    const walledRaw = ref([])

    const load = async () => {
      try {
        const r = await trialService.getBudget()
        counters.value = Array.isArray(r?.counters) ? r.counters : []
        walledRaw.value = Array.isArray(r?.walled) ? r.walled : []
        state.value = 'ready'
      } catch (_) {
        state.value = 'error'
      }
    }
    onMounted(load)

    const rows = computed(() => counters.value
      .filter((c) => (c.kind === 'count' || c.kind === 'purse') && NAMES[c.counter] && Number(c.limit) > 0)
      .sort((a, b) => ORDER.indexOf(a.counter) - ORDER.indexOf(b.counter))
      .map((c) => {
        const used = Number(c.used) || 0
        const limit = Number(c.limit)
        const purse = c.kind === 'purse'
        const bytes = c.counter === 'upload-bytes'
        const pct = Math.max(0, Math.min(100, Math.round((used / limit) * 100)))
        return {
          counter: c.counter,
          name: t(NAMES[c.counter]),
          used,
          limit,
          pct,
          full: used >= limit,
          near: used < limit && pct >= 80,
          text: bytes ? t('common.count.of', { used: mb(used), limit: mb(limit) }) : purse ? t('trial.budget.left', { left: fmtDog(limit - used), limit: fmtDog(limit) }) : c.counter === 'records' ? t('trial.budget.percent', { percent: pct }) : t('common.count.of', { used, limit })
        }
      }))

    // The two per-item ceilings are not spent, they are stated.
    const caps = computed(() => {
      const cap = (n) => counters.value.find((c) => c.counter === n && c.kind === 'cap')
      // a ceiling with no limit (lifted, free trial T13) is not stated as a number
      const has = (n) => cap(n) && cap(n).limit != null
      const size = has('file-bytes') ? mb(cap('file-bytes').limit) : ''
      const minutes = has('audio-seconds') ? Math.round(cap('audio-seconds').limit / 60) : null
      if (size && minutes != null) return t('trial.budget.capBoth', { size, minutes })
      if (size) return t('trial.budget.capFile', { size })
      return minutes != null ? t('trial.budget.capRecording', { minutes }) : ''
    })
    // A counter whose limit is NONE draws no bar (there is nothing to fill).
    // When the storage counters are the ones with no limit, the visit's
    // things live on its own Drive (free trial T13), and that is said.
    const lifted = computed(() => {
      const none = counters.value.filter((c) => ['records', 'files', 'upload-bytes'].includes(c.counter) && c.limit == null)
      return none.length ? t('trial.budget.lifted') : ''
    })
    const walled = computed(() => walledRaw.value.map((w) => NAMES[w] ? t(NAMES[w]) : String(w).replace(/-/g, ' ')))

    return { state, rows, caps, lifted, walled, load }
  }
})
</script>

<style lang="scss" scoped>
.budget {
  margin: 0 0 8px;
  padding: 6px 8px 8px;
  border: 1px solid var(--orange-3);
  border-radius: var(--dock-inner-r, var(--radius-xs));
  background: var(--orange-1);
  color: var(--orange-10);
}

.budget__head {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 0.72em;
  font-weight: 600;
}

.budget__fill { flex: 1 1 auto; }

.budget__refresh {
  display: grid;
  place-items: center;
  width: 18px;
  height: 18px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: var(--dock-inner-r, var(--radius-xs));
  background: transparent;
  color: var(--orange-8);
  cursor: pointer;

  &:hover,
  &:focus-visible { border-color: var(--orange-3); color: var(--orange-10); outline: none; }
}

.budget__list {
  margin: 4px 0 0;
  padding: 0;
  list-style: none;
}

.budget__row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) max-content;
  column-gap: 8px;
  padding: 3px 0 0;
  font-size: 0.74em;
  color: var(--ink);
}

.budget__num { font-size: 0.92em; color: var(--ink-soft); }

.budget__bar {
  grid-column: 1 / -1;
  height: 4px;
  margin-top: 2px;
  background: var(--orange-3);
  overflow: hidden;
}

.budget__bar-fill {
  display: block;
  height: 100%;
  background: var(--orange-8);

  .is-near & { background: var(--orange-10); }
  .is-full & { background: var(--red-10); }
}

.budget__row.is-full .budget__num { color: var(--red-10); }

.budget__note {
  margin: 6px 0 0;
  font-size: 0.7em;
  line-height: 1.4;
  color: var(--ink-soft);

  &--wall { color: var(--red-10); }
}
</style>
