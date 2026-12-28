<template>
  <!-- THE BAG IMPORT (2026-12-27, free trial T9's dashboard half —
       docs/concepts/packages.md). An invited person brings back what they
       made as a trial guest: choose the bag, CHECK it (a dry run: the server
       verifies every record and writes nothing), read what it holds, import
       it, and optionally put back the windows it carried.

       THE BRIEF (specs/styling.md): a tool section of the identity window;
       orange, the identity family; it wraps the window's own section skin
       (`.identity-dock__section` rows) and nests one MicroChip (the restored
       identity); no frieze; corners `--radius-xs`, inside the dock's; at
       600 px the facts stack; no new token. -->
  <div class="bag-import" data-obs="bag.import" data-testid="bag-import" :data-phase="phase">
    <p class="bag-import__note">
      Made something here as a guest and downloaded your bag? Bring it back: its posts and files return as an identity of yours. A whole account packed with "Take everything" comes back the same way.
    </p>

    <label class="bag-import__pick" data-obs="bag.import.choose">
      <q-icon name="shopping_bag" size="14px" />
      <span>{{ file ? file.name : 'Choose a bag (.zip)' }}</span>
      <input type="file" accept=".zip,application/zip" class="bag-import__file" data-testid="bag-import-file" @change="onFile">
    </label>
    <span v-if="file" class="bag-import__size mono">{{ sizeText }}</span>

    <div v-if="file" class="bag-import__acts">
      <button type="button" class="bag-import__act" :disabled="busy" data-obs="bag.import.check" data-testid="bag-import-check" @click="check">
        <q-spinner v-if="phase === 'checking'" size="11px" />
        <span>{{ phase === 'checking' ? 'Checking…' : 'Check this bag' }}</span>
      </button>
      <button
        type="button"
        class="bag-import__act bag-import__act--go"
        :disabled="busy || !checked"
        :title="checked ? 'Write the bag\'s records into your tree' : 'Check the bag first'"
        data-obs="bag.import.go"
        data-testid="bag-import-go"
        @click="go"
      >
        <q-spinner v-if="phase === 'importing'" size="11px" />
        <span>{{ phase === 'importing' ? 'Importing…' : 'Import it' }}</span>
      </button>
    </div>

    <p v-if="error" class="bag-import__error" role="alert" data-testid="bag-import-error">{{ error }}</p>

    <!-- What the bag holds (the dry run), and after the import what was written. -->
    <div v-if="report" class="bag-import__report" data-testid="bag-import-report">
      <div class="bag-import__who">
        <span class="bag-import__name">{{ report.entity?.display_name || 'a guest' }}</span>
        <span class="bag-import__standing" data-testid="bag-import-standing">{{ standingText }}</span>
      </div>
      <dl class="bag-import__facts">
        <template v-for="f in facts" :key="f.k">
          <dt>{{ f.k }}</dt>
          <dd class="mono" :data-fact="f.id">{{ f.v }}</dd>
        </template>
      </dl>
      <!-- a whole root (free trial T15): every identity it holds, and what each is here -->
      <ul v-if="identities.length > 1" class="bag-import__ids" data-testid="bag-import-identities">
        <li v-for="i in identities" :key="i.address">
          <span class="bag-import__id-name">{{ i.display_name || i.address.slice(9, 17) }}</span>
          <span class="bag-import__standing">{{ idStanding(i.standing) }}</span>
        </li>
      </ul>
      <p v-if="report.vocabulary?.foreign" class="bag-import__hint" data-testid="bag-import-vocabulary">
        Packed on another pathos install. {{ n(report.vocabulary.mapped) }} of its labels and schemas were matched to this one's by name.
      </p>
      <p v-if="report.holds?.unsigned" class="bag-import__hint" data-testid="bag-import-unsigned">
        {{ n(report.holds.unsigned) }} record{{ report.holds.unsigned === 1 ? '' : 's' }} carry no signature (written before records were signed). They come as unsigned records.
      </p>
      <p v-if="report.withheld?.length" class="bag-import__hint">
        {{ report.withheld.length }} identit{{ report.withheld.length === 1 ? 'y was' : 'ies were' }} left out when this was packed: their storage did not answer.
      </p>
      <p v-if="report.tier && !report.tier.fits" class="bag-import__error" data-testid="bag-import-tier">
        Your storage tier has no room for this: it would add {{ n(report.tier.would_add) }} elements and you have {{ n(Math.max(0, report.tier.allowance - report.tier.charged)) }} left.
      </p>
      <p v-if="report.dryRun" class="bag-import__hint">Every record was verified. Nothing is written until you import.</p>
      <template v-else>
        <p class="bag-import__hint" data-testid="bag-import-done">
          {{ report.already ? 'This bag was already imported here.' : 'Imported.' }}
          {{ report.mode === 'husk' ? 'Its content stayed where it was published; you can now read all of it.' : 'Its content is an identity of yours now: switch into it from your identities to act as it.' }}
        </p>
        <MicroChip v-if="report.entity?.address" kind="entity" :id="report.entity.id" :path="report.entity.address" :display="report.entity.display_name || ''" />
        <div v-if="hasSession" class="bag-import__restore">
          <button type="button" class="bag-import__act" :disabled="busy" data-obs="bag.import.restore" data-testid="bag-import-restore" @click="restore">
            Put back its {{ windowCount }} window{{ windowCount === 1 ? '' : 's' }} and viewer history
          </button>
          <span class="bag-import__hint">This replaces the windows and the side viewer history you have open now, and reloads the page.</span>
        </div>
      </template>
    </div>
  </div>
</template>

<script>
import { defineComponent, ref, computed } from 'vue'
import MicroChip from 'src/components/shared/MicroChip.vue'
import { packageService, packageErrorText } from 'src/services/package.service'
import { navService } from 'src/services/nav.service'

const size = (bytes) => (bytes >= 1048576 ? (bytes / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(bytes / 1024)) + ' KB')
const n = (v) => Number(v || 0).toLocaleString()

export default defineComponent({
  name: 'PackageImport',
  components: { MicroChip },
  emits: ['imported'],
  setup (_, { emit }) {
    const file = ref(null)
    const phase = ref('idle') // idle | checking | checked | importing | imported
    const report = ref(null)
    const error = ref('')

    const busy = computed(() => phase.value === 'checking' || phase.value === 'importing')
    const checked = computed(() => !!report.value && !error.value)
    const sizeText = computed(() => (file.value ? size(file.value.size) : ''))

    const onFile = (e) => {
      file.value = e.target.files?.[0] || null
      report.value = null
      error.value = ''
      phase.value = 'idle'
    }

    const run = async (dryRun) => {
      if (!file.value || busy.value) return
      error.value = ''
      phase.value = dryRun ? 'checking' : 'importing'
      const r = await packageService.importBag(file.value, { dryRun })
      if (!r.ok) {
        error.value = packageErrorText(r.error)
        if (dryRun) report.value = null
        phase.value = report.value ? 'checked' : 'idle'
        return
      }
      report.value = r
      phase.value = dryRun ? 'checked' : 'imported'
      if (!dryRun) emit('imported', r)
    }
    const check = () => run(true)
    const go = () => run(false)

    // a whole-root package names every identity it holds
    const identities = computed(() => (Array.isArray(report.value?.identities) ? report.value.identities : []))
    const idStanding = (st) => ({ absent: 'will be restored', mine: 'already yours: what is new is added', husk: 'published here: you will read it', already: 'already imported' }[st] || st || '')

    const standingText = computed(() => {
      const r = report.value
      if (!r) return ''
      if (identities.value.length > 1) return `a whole root: ${identities.value.length} identities`
      if (!r.dryRun) return r.mode === 'husk' ? 'read by you' : 'restored'
      return { absent: 'not here yet: it will be restored', mine: 'already yours', husk: 'partly published here: you will read it' }[r.standing] || ''
    })
    const facts = computed(() => {
      const r = report.value
      if (!r) return []
      const h = r.holds || {}
      const wrote = r.dryRun ? r.would_write : r.written
      const rows = [
        { id: 'records', k: 'chain records', v: n(h.records) },
        { id: 'skeletons', k: 'posts and other skeletons', v: n(h.skeletons) },
        { id: 'nodes', k: 'notes and file records', v: n(h.nodes) },
        { id: 'files', k: 'files', v: h.files ? `${n(h.files)} (${size(h.file_bytes || 0)})` : '0' }
      ]
      if (wrote) rows.push({ id: 'write', k: r.dryRun ? 'would be written' : 'written', v: n(wrote.records) + ' records' })
      if (r.created_at) rows.push({ id: 'packed', k: 'packed', v: new Date(r.created_at).toLocaleString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) })
      return rows
    })

    // The browser-kept session the bag carried (utils/farewell.js
    // `sessionState`): the open windows and the side viewer's history.
    const session = computed(() => (report.value?.session && typeof report.value.session === 'object' ? report.value.session : null))
    const windowCount = computed(() => (Array.isArray(session.value?.windows) ? session.value.windows.length : 0))
    const hasSession = computed(() => !!session.value && (windowCount.value > 0 || (session.value.side?.stops || []).length > 0))
    const restore = async () => {
      const s = session.value
      if (!s) return
      if (Array.isArray(s.windows)) await navService.saveWindows(s.windows)
      if (s.side?.stops) await navService.saveSideViewer({ stops: s.side.stops, cursor: s.side.cursor ?? s.side.stops.length - 1 })
      // The shell reads both when it boots.
      setTimeout(() => window.location.reload(), 600)
    }

    return { file, phase, report, error, busy, checked, sizeText, onFile, check, go, standingText, facts, hasSession, windowCount, restore, identities, idStanding, n }
  }
})
</script>

<style lang="scss" scoped>
.bag-import {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  color: var(--orange-10);
}

.bag-import__note,
.bag-import__hint {
  margin: 0;
  font-size: 0.74em;
  line-height: 1.4;
  color: var(--ink-soft);
}

.bag-import__pick {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 100%;
  min-height: 24px;
  padding: 0 10px;
  border: 1px dashed var(--orange-8);
  border-radius: var(--radius-xs);
  background: var(--orange-1);
  font-size: 0.74em;
  cursor: pointer;

  span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  &:focus-within { outline: 1px solid var(--orange-10); outline-offset: 1px; }
}

// The input stays in the tab order; only its box is taken away.
.bag-import__file {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
}

.bag-import__size { font-size: 0.66em; color: var(--orange-8); }

.bag-import__acts,
.bag-import__restore {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.bag-import__act {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 22px;
  padding: 0 10px;
  border: 1px solid var(--orange-8);
  border-radius: var(--radius-xs);
  background: var(--light-cream);
  color: var(--orange-10);
  font-family: var(--font-display);
  font-size: 0.66em;
  cursor: pointer;

  &--go { background: var(--orange-8); color: var(--light-cream); }
  &:hover:not(:disabled),
  &:focus-visible { background: var(--orange-10); color: var(--light-cream); outline: none; }
  &:disabled { opacity: 0.5; cursor: default; }
}

.bag-import__error {
  margin: 0;
  padding: 4px 8px;
  border: 1px solid var(--red-4);
  border-radius: var(--radius-xs);
  background: var(--red-1);
  font-size: 0.74em;
  line-height: 1.4;
  color: var(--red-10);
}

.bag-import__report {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  width: 100%;
  padding: 6px 8px;
  border: 1px solid var(--orange-3);
  border-radius: var(--radius-xs);
  background: var(--light-cream);
}

.bag-import__who { display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px; }
.bag-import__name { font-family: var(--font-display); font-size: 0.8em; font-weight: 600; }
.bag-import__standing { font-size: 0.7em; color: var(--orange-8); }

.bag-import__ids {
  display: flex;
  flex-direction: column;
  gap: 1px;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 0.72em;

  li { display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px; }
}
.bag-import__id-name { font-weight: 600; color: var(--ink); }

.bag-import__facts {
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr);
  gap: 1px 12px;
  margin: 0;
  font-size: 0.72em;

  dt { color: var(--ink-soft); }
  dd { margin: 0; color: var(--ink); }
}

@media (max-width: 600px) {
  .bag-import__facts { grid-template-columns: minmax(0, 1fr); }
  .bag-import__facts dd { padding-bottom: 3px; }
}
</style>
