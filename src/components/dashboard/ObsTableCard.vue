<template>
  <!-- THE OBSERVABILITY TABLE CELL (2026-12-27, free trial T7 —
       docs/concepts/observability.md § Tables). The board's second VIRTUAL
       cell kind: `{ virtual: 'obs-table:skeletons/<hash>' }`. The address is
       an OBS_TABLE skeleton instance; the server renders it from the daily
       rollups each time it is read (`GET /api/obs/table/:id`), so nothing is
       stored per refresh and editing a slot changes the table.

       THE BRIEF (specs/styling.md § Brief for a new component):
         Name and folder        dashboard/ObsTableCard.vue
         What it shows          a tool: one rendered table
         Colour family          brown, through SkeletonTable's `--skel-table-*`
                                dials (the session card's skin, so a host that
                                re-tones one re-tones all three)
         Size tier              a board cell
         Family member          SessionActivityCard's table skin (the virtual
                                cell precedent); MarkdownBody for the rows
         Slots it fills         head (title, window, refresh, door) · body ·
                                foot (note, built time)
         What it nests          the MicroChips MarkdownBody draws for
                                `[[pathos:…]]` cells; the table's own chip
         Frieze                 none
         Corners                square: flush in its slot, which clips it to
                                the board's own corners
         Phone                  the body scrolls both ways inside the cell
         New tokens             none
         Plates                 C1 (nested containers)

       THE SCREEN HEATMAP (`shape: grid`) is drawn from `grid.lines` in the
       mono face, one glyph per cell of the 24 × 14 viewport grid, instead of
       the 25-column markdown table: shade glyphs read as a picture of the
       screen only when every cell has the same advance. -->
  <div class="obs-table" :class="{ 'is-grid': isGrid }" data-obs="obs.table" data-testid="obs-table" :data-state="state">
    <div class="obs-table__head">
      <q-icon :name="isGrid ? 'grid_on' : 'table_chart'" size="13px" class="obs-table__mark" />
      <span class="obs-table__title nasalization" data-testid="obs-table-title">{{ title }}</span>
      <span v-if="windowText" class="obs-table__window mono" :title="'The days this table reads'">{{ windowText }}</span>
      <span class="obs-table__fill" />
      <!-- THE DOOR: the table is a skeleton, and its slots are the spec. A
           mask that may write them gets the table's own chip, which opens the
           skeleton in the side viewer where slots are edited. -->
      <MicroChip
        v-if="canWrite && address"
        class="obs-table__door"
        kind="skeleton"
        :id="data.table.id"
        :path="address"
        collapsed
        dense
        title="Open this table's skeleton to edit its slots"
        data-obs="obs.table.edit"
        data-testid="obs-table-edit"
      />
      <button
        type="button"
        class="obs-table__refresh"
        :class="{ 'is-busy': loading }"
        :disabled="loading"
        title="Read the table again"
        aria-label="Refresh"
        data-obs="obs.table.refresh"
        data-testid="obs-table-refresh"
        @click="load"
      >
        <q-icon name="refresh" size="13px" />
      </button>
    </div>

    <div class="obs-table__body">
      <div v-if="state === 'loading' && !data" class="obs-table__quiet">
        <q-spinner size="14px" color="brown-6" />
      </div>

      <!-- A refusal, said calmly: who can read this, and what to do. -->
      <div v-else-if="state === 'refused'" class="obs-table__quiet" data-testid="obs-table-refused">
        <q-icon :name="refusal.icon" size="15px" />
        <span>{{ refusal.text }}</span>
      </div>

      <template v-else-if="data">
        <!-- A spec that does not read: the reason, and the door to fix it. -->
        <div v-if="data.problem" class="obs-table__problem" data-testid="obs-table-problem">
          <q-icon name="build" size="13px" />
          <span>{{ data.problem.message }}</span>
          <span v-if="canWrite" class="obs-table__problem-hint">Open the table's skeleton (the chip above) and correct the slot.</span>
        </div>

        <div v-else-if="isGrid" class="obs-table__screen" data-testid="obs-table-grid">
          <!-- A grid of fixed cells, not a <pre>: the mono face lacks the
               shade glyphs, so a fallback font draws them at another
               advance and a text block would lose its columns. -->
          <div class="obs-table__glyphs mono" role="img" :aria-label="gridLabel">
            <div class="obs-table__gline obs-table__gline--ruler" aria-hidden="true">
              <span class="obs-table__gnum" />
              <span v-for="c in gridCols" :key="'c' + c" class="obs-table__gcell">{{ (c - 1) % 4 === 0 ? c - 1 : '' }}</span>
            </div>
            <div v-for="(line, r) in gridRows" :key="'r' + r" class="obs-table__gline" aria-hidden="true">
              <span class="obs-table__gnum">{{ r }}</span>
              <span v-for="(ch, c) in line" :key="c" class="obs-table__gcell" :class="{ 'is-zero': ch === '·' }">{{ ch }}</span>
            </div>
          </div>
          <div class="obs-table__legend mono">
            <span>· 0</span><span>░ ▒ ▓ █ up to {{ gridMax }}</span><span>{{ gridTotal }} clicks</span>
          </div>
        </div>

        <MarkdownBody
          v-else
          class="obs-table__md"
          :text="data.markdown || ''"
          ref-display="micro"
          :breaks="false"
        />
      </template>
    </div>

    <div v-if="note || builtText" class="obs-table__foot">
      <span v-if="note" class="obs-table__note" data-testid="obs-table-note">{{ note }}</span>
      <span v-if="builtText" class="obs-table__built mono" :title="'When the newest day of this window was last rolled up'">{{ builtText }}</span>
    </div>
  </div>
</template>

<script>
import { defineComponent, ref, computed, onMounted, watch } from 'vue'
import MarkdownBody from 'src/components/shared/MarkdownBody.vue'
import MicroChip from 'src/components/shared/MicroChip.vue'
import { obsService } from 'src/services/obs.service'

export default defineComponent({
  name: 'ObsTableCard',
  components: { MarkdownBody, MicroChip },
  props: {
    // The OBS_TABLE instance: `skeletons/<64 hex>`.
    address: { type: String, required: true }
  },
  setup (props) {
    const data = ref(null)
    const loading = ref(false)
    const state = ref('loading') // loading | ready | problem | refused
    const refused = ref({ status: 0, code: 0 })

    const load = async () => {
      if (loading.value) return
      loading.value = true
      if (!data.value) state.value = 'loading'
      try {
        const r = await obsService.table(props.address)
        data.value = r
        state.value = r.problem ? 'problem' : 'ready'
      } catch (e) {
        data.value = null
        refused.value = { status: e?.response?.status || 0, code: Number(e?.response?.data?.error?.code) || 0 }
        state.value = 'refused'
      }
      loading.value = false
    }
    onMounted(load)
    watch(() => props.address, () => { data.value = null; load() })

    // The four ways a read is turned away, each with what to do about it.
    const refusal = computed(() => {
      const { status, code } = refused.value
      if (code === 40311) return { icon: 'masks', text: 'Admins of the organization this table is about read it. Switch into your admin mask of it (the identity chip), then refresh.' }
      if (status === 403) return { icon: 'lock', text: 'This table is not shared with the identity you are acting as.' }
      if (status === 404) return { icon: 'visibility_off', text: 'Observability is not running on this server, or this address is not a table.' }
      if (!status) return { icon: 'cloud_off', text: 'The server did not answer. Refresh to try again.' }
      return { icon: 'error_outline', text: 'The table could not be read (' + status + '). Refresh to try again.' }
    })

    const title = computed(() => data.value?.table?.title || 'Observability table')
    const note = computed(() => data.value?.table?.note || '')
    const canWrite = computed(() => !!data.value?.table?.can_write)
    const isGrid = computed(() => data.value?.shape === 'grid' && Array.isArray(data.value?.grid?.lines))
    const windowText = computed(() => {
      const w = data.value?.spec?.window
      if (!w?.from || !w?.to) return ''
      return w.from === w.to ? w.from : `${w.from.slice(5)} → ${w.to.slice(5)}`
    })
    const builtText = computed(() => {
      const d = data.value?.built_at ? new Date(data.value.built_at) : null
      if (!d || Number.isNaN(d.getTime())) return ''
      return 'built ' + d.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
    })

    // 14 lines of 24 glyphs → rows of cells under a column ruler.
    const gridRows = computed(() => (data.value?.grid?.lines || []).map((line) => [...line]))
    const gridCols = computed(() => data.value?.grid?.cols || 24)
    const gridLabel = computed(() => `Clicks by screen cell, ${gridCols.value} columns by ${gridRows.value.length} rows`)
    const gridMax = computed(() => Number(data.value?.grid?.max || 0).toLocaleString())
    const gridTotal = computed(() => Number(data.value?.grid?.total || 0).toLocaleString())

    return { data, loading, state, load, refusal, title, note, canWrite, isGrid, windowText, builtText, gridRows, gridCols, gridLabel, gridMax, gridTotal }
  }
})
</script>

<style lang="scss" scoped>
// SkeletonTable's skin through the same dials as the session card, so the
// board's tables re-tone together. Keep the three style blocks in step.
.obs-table {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
  // FLUSH in its slot (the flush board, 2026-10-20): no rim and no corner
  // of its own; the slot clips it to the board's corners.
  background: var(--skel-table-coat, var(--grey-3));
  overflow: hidden;
  color: var(--skel-table-ink, var(--brown-8));
}

.obs-table__head {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 3px 4px 3px 8px;
  min-height: 24px;
  border-bottom: 1px solid var(--skel-table-rule-strong, var(--grey-5));
}

.obs-table__mark { flex: none; color: var(--skel-table-ink-mute, var(--brown-4)); }

.obs-table__title {
  min-width: 0;
  font-size: 0.72em;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.obs-table__window {
  flex: none;
  font-size: 0.62em;
  color: var(--skel-table-ink-mute, var(--brown-4));
  white-space: nowrap;
}

.obs-table__fill { flex: 1 1 auto; }

.obs-table__door { flex: none; }

.obs-table__refresh {
  flex: none;
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: var(--radius-xs);
  background: transparent;
  color: var(--skel-table-ink-mute, var(--brown-4));
  cursor: pointer;

  &:hover,
  &:focus-visible { border-color: var(--skel-table-rule-strong, var(--grey-5)); color: var(--skel-table-ink, var(--brown-8)); outline: none; }
  &.is-busy .q-icon { animation: obs-table-turn 0.9s linear infinite; }
}

@keyframes obs-table-turn { to { transform: rotate(360deg); } }

@media (prefers-reduced-motion: reduce) {
  .obs-table__refresh.is-busy .q-icon { animation: none; opacity: 0.5; }
}

.obs-table__body {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  scrollbar-width: thin;
}

.obs-table__quiet,
.obs-table__problem {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  padding: 10px;
  font-size: 0.74em;
  line-height: 1.4;
  color: var(--skel-table-ink-mute, var(--brown-4));

  .q-icon { flex: none; margin-top: 1px; }
}

.obs-table__problem {
  flex-wrap: wrap;
  color: var(--skel-table-ink, var(--brown-8));
  background: var(--brown-1);
  border-bottom: 1px solid var(--skel-table-rule, var(--grey-4));
}

.obs-table__problem-hint { flex-basis: 100%; padding-left: 19px; color: var(--skel-table-ink-mute, var(--brown-4)); }

// The rows: MarkdownBody's table, re-skinned to the session card's grid.
.obs-table__md {
  font-size: 0.74em;

  :deep(table) {
    width: 100%;
    border-collapse: collapse;
    margin: 0;
  }

  :deep(th) {
    position: sticky;
    top: 0;
    z-index: 1;
    padding: 4px 8px;
    font-size: 0.82em;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    white-space: nowrap;
    color: var(--skel-table-ink-mute, var(--brown-4));
    background: var(--skel-table-coat, var(--grey-3));
    border: none;
    border-bottom: 1px solid var(--skel-table-rule, var(--grey-4));
  }

  :deep(td) {
    padding: 3px 8px;
    vertical-align: middle;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
    border: none;
    border-bottom: 1px solid var(--skel-table-rule, var(--grey-4));
  }

  // A ref cell is a chip with a whole address in it: hold it short, so the
  // numbers beside it stay in view in a narrow cell.
  :deep(td .micro-chip) { max-width: 24ch; vertical-align: middle; }

  :deep(tr:last-child td) { border-bottom: none; }
  :deep(tbody tr:hover td) { background: var(--grey-2); }
  :deep(code) { font-family: var(--font-mono); font-size: 0.95em; }
  :deep(p) { margin: 0; padding: 8px; }
}

// The screen: one mono glyph per viewport cell.
.obs-table__screen {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  padding: 8px;
  min-width: max-content;
}

.obs-table__glyphs {
  padding: 6px 8px;
  font-family: var(--font-mono);
  font-size: 11px;
  line-height: 1;
  color: var(--skel-table-ink, var(--brown-8));
  background: var(--grey-1);
  border: 1px solid var(--skel-table-rule, var(--grey-4));
}

.obs-table__gline { display: flex; }

// One screen cell: a fixed box, wider than tall like the cell it stands for
// (a 24 × 14 grid on a 16:9 screen has cells about 1.2 : 1).
.obs-table__gcell,
.obs-table__gnum {
  flex: none;
  width: 17px;
  height: 14px;
  display: grid;
  place-items: center;
  overflow: hidden;
}

.obs-table__gcell.is-zero { color: var(--grey-6); }

.obs-table__gnum,
.obs-table__gline--ruler .obs-table__gcell {
  justify-items: end;
  padding-right: 3px;
  font-size: 9px;
  color: var(--skel-table-ink-mute, var(--brown-4));
}

.obs-table__legend {
  display: flex;
  gap: 12px;
  font-size: 0.62em;
  color: var(--skel-table-ink-mute, var(--brown-4));
}

.obs-table__foot {
  display: flex;
  align-items: baseline;
  gap: 8px;
  padding: 3px 8px;
  border-top: 1px solid var(--skel-table-rule, var(--grey-4));
  font-size: 0.66em;
  line-height: 1.35;
  color: var(--skel-table-ink-mute, var(--brown-4));
}

.obs-table__note { flex: 1 1 auto; min-width: 0; }
.obs-table__built { flex: none; white-space: nowrap; }

@media (max-width: 600px) {
  .obs-table__window { display: none; }
  .obs-table__foot { flex-direction: column; gap: 0; }
  .obs-table__gcell,
  .obs-table__gnum { width: 14px; height: 12px; }
}
</style>
