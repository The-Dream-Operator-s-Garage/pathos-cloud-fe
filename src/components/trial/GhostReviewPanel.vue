<template>
  <!-- THE GARAGE'S REVIEW OF GHOST-MADE CONTENT (2026-12-27, free trial T11
       — docs/concepts/trial.md § Review and publish). Nothing a trial ghost
       makes is public (ruling R3). A Garage ADMIN, switched into the
       Garage's own entity, reads it here and may PUBLISH a piece (the Garage
       then co-holds it, so it outlives the ghost) or take a publication
       back. One seat only: everyone else gets a calm line saying which.

       THE BRIEF (specs/styling.md § Brief for a new component):
         Name and folder        trial/GhostReviewPanel.vue
         What it shows          a tool: ghost-made posts, comments, forks,
                                notes and files, with their review state
         Colour family          orange (identity): -1 wells, -3 hairlines,
                                -8 contrast, -10 ink
         Size tier              a board cell (`virtual: 'ghost-review'`)
         Family member          the board's flush cell skin; ElementMini for
                                the piece; MadeByChip for its kind
         Slots it fills         head (title, state tabs, refresh) · body
                                (one row per piece) · foot (count, more)
         What it nests          one ElementMini per piece
         Frieze                 none
         Corners                square and flush in its slot; pills for the
                                state and the two acts
         Phone                  a row's acts move under its mini
         New tokens             none
         Plates                 C1, A1 -->
  <div class="ghost-review" data-obs="trial.review" data-testid="ghost-review" :data-state="state">
    <div class="ghost-review__head">
      <q-icon name="fact_check" size="13px" class="ghost-review__mark" />
      <span class="ghost-review__title nasalization">Ghost content</span>
      <span class="ghost-review__fill" />
      <div class="ghost-review__tabs" role="tablist" aria-label="Which pieces">
        <button
          v-for="t in TABS"
          :key="t.v"
          type="button"
          role="tab"
          class="ghost-review__tab"
          :class="{ 'is-on': tab === t.v }"
          :aria-selected="tab === t.v ? 'true' : 'false'"
          :data-obs="'trial.review.tab.' + t.v"
          :data-testid="'ghost-review-tab-' + t.v"
          @click="setTab(t.v)"
        >
          {{ t.label }}
        </button>
      </div>
      <button type="button" class="ghost-review__btn" :disabled="loading" title="Read the list again" aria-label="Refresh" data-obs="trial.review.refresh" data-testid="ghost-review-refresh" @click="reload">
        <q-icon name="refresh" size="13px" />
      </button>
    </div>

    <div class="ghost-review__body">
      <div v-if="state === 'loading'" class="ghost-review__quiet"><q-spinner size="14px" color="orange-8" /></div>
      <div v-else-if="state === 'refused'" class="ghost-review__quiet" data-testid="ghost-review-refused">
        <q-icon :name="refusal.icon" size="15px" />
        <span>{{ refusal.text }}</span>
      </div>
      <div v-else-if="!items.length" class="ghost-review__quiet" data-testid="ghost-review-empty">
        <q-icon name="inbox" size="15px" />
        <span>{{ tab === 'published' ? 'Nothing a ghost made is published.' : tab === 'pending' ? 'Nothing is waiting for review.' : 'No ghost has made anything yet.' }}</span>
      </div>

      <template v-else>
        <div v-if="notice" class="ghost-review__notice" role="status">{{ notice }}</div>
        <ol class="ghost-review__list">
          <li
            v-for="it in items"
            :key="it.address"
            class="ghost-review__row"
            :class="{ 'is-published': it.review.state === 'published' }"
            :data-address="it.address"
            :data-review="it.review.state"
            data-testid="ghost-review-row"
          >
            <div class="ghost-review__meta">
              <span class="ghost-review__ghost" :title="'Ghost entity #' + it.ghost.entity_id">{{ it.ghost.display_name || 'ghost' }}</span>
              <MadeByChip kind="ghost" />
              <span class="ghost-review__what mono">{{ whatOf(it) }}</span>
              <span class="ghost-review__fill" />
              <span class="ghost-review__state" :class="'is-' + it.review.state" data-testid="ghost-review-state">
                {{ it.review.state === 'published' ? 'published' + whenOf(it) : 'pending' }}
              </span>
              <button
                v-if="it.review.state !== 'published'"
                type="button"
                class="ghost-review__act ghost-review__act--publish"
                :disabled="busy === it.address"
                title="Publish: the Garage co-holds this piece and everyone can read it"
                data-obs="trial.review.publish"
                data-testid="ghost-review-publish"
                @click="publish(it)"
              >
                Publish
              </button>
              <button
                v-else
                type="button"
                class="ghost-review__act"
                :disabled="busy === it.address"
                title="Take the publication back: only the ghost and the Garage read it again"
                data-obs="trial.review.unpublish"
                data-testid="ghost-review-unpublish"
                @click="unpublish(it)"
              >
                Unpublish
              </button>
            </div>
            <div class="ghost-review__mini">
              <ElementMini :key="'review:' + it.address" :address="it.address" />
            </div>
          </li>
        </ol>
      </template>
    </div>

    <div v-if="state === 'ready' && total" class="ghost-review__foot">
      <span class="mono" data-testid="ghost-review-count">{{ items.length }} of {{ total }}</span>
      <span class="ghost-review__fill" />
      <button v-if="items.length < total" type="button" class="ghost-review__act" :disabled="loading" data-obs="trial.review.more" data-testid="ghost-review-more" @click="more">Show more</button>
    </div>
  </div>
</template>

<script>
import { defineComponent, defineAsyncComponent, ref, computed, onMounted } from 'vue'
import MadeByChip from 'src/components/shared/MadeByChip.vue'
import { trialService } from 'src/services/trial.service'

const PAGE = 20
const TABS = [
  { v: 'pending', label: 'pending' },
  { v: 'published', label: 'published' },
  { v: 'all', label: 'all' }
]

export default defineComponent({
  name: 'GhostReviewPanel',
  components: {
    MadeByChip,
    // Async for the board's import ring (DashboardSlot explains it).
    ElementMini: defineAsyncComponent(() => import('src/components/shared/ElementMini.vue'))
  },
  setup () {
    const state = ref('loading') // loading | ready | refused
    const loading = ref(false)
    const busy = ref('')
    const notice = ref('')
    const tab = ref('pending')
    const items = ref([])
    const total = ref(0)
    const page = ref(1)
    const refused = ref({ status: 0, code: 0 })

    const refusal = computed(() => {
      const { status, code } = refused.value
      if (code === 40348 || status === 403) return { icon: 'masks', text: "Only the Dream Operator's Garage itself reviews ghost content. A Garage admin switches into the Garage's own identity (the identity chip), not into their admin mask." }
      if (status === 404) return { icon: 'visibility_off', text: 'The free trial is not running on this server, so there is no ghost content to review.' }
      if (!status) return { icon: 'cloud_off', text: 'The server did not answer. Refresh to try again.' }
      return { icon: 'error_outline', text: 'The list could not be read (' + status + '). Refresh to try again.' }
    })

    const fetchPage = async (n) => {
      loading.value = true
      try {
        const r = await trialService.review({ state: tab.value, of: 'posts,nodes', page: n, limit: PAGE })
        const rows = (r.items || []).filter((it) => it.address)
        items.value = n === 1 ? rows : [...items.value, ...rows.filter((x) => !items.value.some((y) => y.address === x.address))]
        total.value = r.total || 0
        page.value = n
        state.value = 'ready'
      } catch (e) {
        refused.value = { status: e?.response?.status || 0, code: Number(e?.response?.data?.error?.code) || 0 }
        items.value = []
        state.value = 'refused'
      }
      loading.value = false
    }
    const reload = () => { if (!loading.value) { if (!items.value.length) state.value = 'loading'; return fetchPage(1) } }
    const more = () => { if (!loading.value) return fetchPage(page.value + 1) }
    const setTab = (v) => { if (tab.value !== v) { tab.value = v; items.value = []; state.value = 'loading'; fetchPage(1) } }
    onMounted(() => fetchPage(1))

    const whatOf = (it) => {
      if (it.kind === 'node') return it.file ? 'file' : 'note'
      if (it.is_comment || it.comment_of || it.parent) return 'comment'
      if (it.forked_from_id || it.fork_of) return 'fork'
      return 'post'
    }
    const whenOf = (it) => {
      const d = it.review?.published_at ? new Date(it.review.published_at) : null
      if (!d || Number.isNaN(d.getTime())) return ''
      return ' ' + d.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
    }

    // Both acts are idempotent on the server; the row takes the answer.
    const turn = async (it, fn, fallback) => {
      if (busy.value) return
      busy.value = it.address
      notice.value = ''
      try {
        const r = await fn(it.address)
        it.review = { ...it.review, state: r.published ? 'published' : 'pending', held: r.held, public: r.public, published_by: r.published_by, published_at: r.published_at }
        // A piece that left the tab it was listed under is dropped from it.
        if (tab.value !== 'all' && it.review.state !== tab.value) {
          items.value = items.value.filter((x) => x.address !== it.address)
          total.value = Math.max(0, total.value - 1)
        }
      } catch (e) {
        notice.value = e?.response?.data?.error?.message || fallback
      }
      busy.value = ''
    }
    const publish = (it) => turn(it, trialService.publish, 'This piece could not be published.')
    const unpublish = (it) => turn(it, trialService.unpublish, 'The publication could not be taken back.')

    return { TABS, state, loading, busy, notice, tab, items, total, refusal, reload, more, setTab, whatOf, whenOf, publish, unpublish }
  }
})
</script>

<style lang="scss" scoped>
// The board's flush cell skin, in the identity family's orange.
.ghost-review {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
  background: var(--grey-3);
  color: var(--orange-10);
  overflow: hidden;
}

.ghost-review__head,
.ghost-review__foot,
.ghost-review__meta {
  display: flex;
  align-items: center;
  gap: 6px;
}

.ghost-review__head { min-height: 24px; padding: 3px 4px 3px 8px; border-bottom: 1px solid var(--grey-5); }
.ghost-review__foot { padding: 3px 8px; border-top: 1px solid var(--grey-5); font-size: 0.66em; color: var(--orange-8); }
.ghost-review__mark { flex: none; color: var(--orange-8); }
.ghost-review__title { font-size: 0.72em; font-weight: 600; white-space: nowrap; }
.ghost-review__fill { flex: 1 1 auto; }

.ghost-review__tabs {
  flex: none;
  display: flex;
  border: 1px solid var(--orange-3);
  border-radius: var(--radius-pill);
  overflow: hidden;
}

.ghost-review__tab {
  padding: 0 8px;
  height: 16px;
  border: none;
  border-left: 1px solid var(--orange-3);
  background: transparent;
  color: var(--orange-10);
  font-family: var(--font-display);
  font-size: 0.58em;
  cursor: pointer;

  &:first-child { border-left: none; }
  &.is-on { background: var(--orange-8); color: var(--orange-1); }
  &:focus-visible { outline: 1px solid var(--orange-10); outline-offset: -2px; }
}

.ghost-review__btn {
  flex: none;
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: var(--radius-xs);
  background: transparent;
  color: var(--orange-8);
  cursor: pointer;

  &:hover:not(:disabled),
  &:focus-visible { border-color: var(--orange-3); color: var(--orange-10); outline: none; }
}

.ghost-review__body {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  scrollbar-width: thin;
}

.ghost-review__quiet {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  padding: 10px;
  font-size: 0.74em;
  line-height: 1.4;
  color: var(--orange-10);

  .q-icon { flex: none; margin-top: 1px; color: var(--orange-8); }
}

.ghost-review__notice {
  padding: 5px 8px;
  font-size: 0.72em;
  background: var(--orange-1);
  border-bottom: 1px solid var(--orange-3);
}

.ghost-review__list { margin: 0; padding: 0; list-style: none; }

.ghost-review__row {
  padding: 4px 6px 6px;
  border-bottom: 1px solid var(--grey-4);

  &.is-published { background: var(--orange-1); }
}

.ghost-review__meta { flex-wrap: wrap; padding: 0 2px 4px; font-size: 0.72em; }
.ghost-review__ghost { font-family: var(--font-display); font-weight: 600; }
.ghost-review__what { font-size: 0.9em; color: var(--orange-8); }

.ghost-review__state {
  padding: 0 6px;
  border: 1px solid var(--grey-5);
  border-radius: var(--radius-pill);
  font-size: 0.86em;
  color: var(--grey-9);
  background: var(--grey-2);

  &.is-published { border-color: var(--orange-8); color: var(--orange-10); background: var(--light-cream); }
}

.ghost-review__act {
  flex: none;
  height: 18px;
  padding: 0 9px;
  border: 1px solid var(--orange-8);
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--orange-10);
  font-family: var(--font-display);
  font-size: 0.86em;
  cursor: pointer;

  &--publish { background: var(--orange-8); color: var(--orange-1); }
  &:hover:not(:disabled),
  &:focus-visible { background: var(--orange-10); color: var(--orange-1); outline: none; }
  &:disabled { opacity: 0.5; cursor: default; }
}

.ghost-review__foot .ghost-review__act { font-size: 1em; }

@media (max-width: 600px) {
  .ghost-review__tabs { order: 3; }
  .ghost-review__head { flex-wrap: wrap; }
  .ghost-review__meta .ghost-review__fill { flex-basis: 100%; height: 0; }
}
</style>
