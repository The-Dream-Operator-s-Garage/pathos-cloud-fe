<template>
  <!-- WHAT ELSE A STRANGER CAN READ: the owner's public posts that are in no
       trial feed. Each goes into the open feed or is made private, one by
       one or all at once. The list is GET /access/public, so it is what a
       visitor's own feed would hold.
       THE BRIEF: the panel's flush cell skin, indigo; rows square; a post is
       its nano pill, its words and its two acts; no new token. -->
  <section class="shelf" data-testid="public-shelf" :data-state="state">
    <header class="shelf__head">
      <button type="button" class="shelf__fold" :aria-expanded="open ? 'true' : 'false'" data-obs="trial.shelf.fold" data-testid="public-shelf-fold" @click="open = !open">
        <q-icon :name="open ? 'expand_more' : 'chevron_right'" size="15px" />
        <span class="shelf__title nasalization">{{ $t('trial.shelf.title') }}</span>
      </button>
      <span v-if="state === 'ready'" class="shelf__n mono" data-testid="public-shelf-count">{{ rows.length }}</span>
      <span class="shelf__fill" />
      <button
        v-if="open && rows.length"
        type="button"
        class="shelf__act"
        :disabled="working"
        data-obs="trial.shelf.private-all"
        data-testid="public-shelf-all"
        @click="ask"
      >
        {{ $t('trial.shelf.closeAll') }}
      </button>
    </header>

    <div v-if="undo" class="shelf__line" role="status" data-testid="public-shelf-undo">
      <span>{{ undo.text() }}</span>
      <button v-if="undo.refs.length" type="button" class="shelf__act" :disabled="working" data-obs="trial.shelf.undo" data-testid="public-shelf-undo-btn" @click="putBack">{{ $t('common.action.undo') }}</button>
    </div>

    <template v-if="open">
      <div v-if="plan" class="shelf__line is-ask" role="alertdialog" data-testid="public-shelf-confirm">
        <span>{{ plan.text() }}</span>
        <button type="button" class="shelf__act is-main" :disabled="working" data-obs="trial.shelf.private-all.yes" data-testid="public-shelf-yes" @click="close(plan.refs)">{{ $t('trial.shelf.closeCount', { count: plan.refs.length }) }}</button>
        <button type="button" class="shelf__act" :disabled="working" data-testid="public-shelf-no" @click="plan = null">{{ $t('common.action.cancel') }}</button>
      </div>

      <div v-if="state === 'loading'" class="shelf__quiet"><q-spinner size="12px" color="indigo-8" /></div>
      <div v-else-if="state === 'error'" class="shelf__quiet">{{ $t('trial.shelf.unread') }}</div>
      <div v-else-if="!rows.length" class="shelf__quiet" data-testid="public-shelf-empty">{{ $t('trial.shelf.empty') }}</div>
      <ul v-else class="shelf__list">
        <li v-for="r in rows" :key="r.address" class="shelf__row" :data-address="r.address" data-testid="public-shelf-row">
          <MicroChip kind="skeleton" :id="r.id" :path="r.address" collapsed dense :title="$t('trial.shelf.openPost')" />
          <span class="shelf__words" :title="r.excerpt || ''">
            <b>{{ r.title || (r.comment ? $t('vocab.kind.comment', 1) : $t('common.word.untitled')) }}</b>
            <span v-if="r.owner_id !== me" class="shelf__by">{{ $t('trial.shelf.by', { name: r.owner || '#' + r.owner_id }) }}</span>
            <span class="shelf__excerpt">{{ gist(r) }}</span>
          </span>
          <button
            v-if="target && !r.comment"
            type="button"
            class="shelf__act"
            :disabled="working || busy"
            :title="$t('trial.shelf.addHint', { feed: target })"
            data-obs="trial.shelf.add"
            data-testid="public-shelf-add"
            @click="$emit('add', r.address)"
          >
            {{ $t('trial.shelf.add', { feed: target }) }}
          </button>
          <button type="button" class="shelf__act" :disabled="working" :title="$t('trial.shelf.closeHint')" data-obs="trial.shelf.private" data-testid="public-shelf-private" @click="close([r.address])">{{ $t('trial.shelf.close') }}</button>
        </li>
      </ul>
    </template>
  </section>
</template>

<script>
import { defineComponent, ref, computed, onMounted } from 'vue'
import MicroChip from 'src/components/shared/MicroChip.vue'
import { accessService } from 'src/services/access.service'
import { useAuthStore } from 'src/stores/auth'
import { t, errorText } from 'src/i18n'

const MAX = 100 // the most one unpublish call takes

export default defineComponent({
  name: 'PublicPostsShelf',
  components: { MicroChip },
  props: {
    listed: { type: Array, default: () => [] }, // addresses already in a feed
    target: { type: String, default: '' }, // the open feed's title
    busy: { type: Boolean, default: false }
  },
  emits: ['add'],
  setup (props) {
    const auth = useAuthStore()
    const state = ref('loading') // loading | ready | error
    const open = ref(false)
    const all = ref([])
    const working = ref(false)
    const plan = ref(null) // { refs, text() }: the question before "all"
    const undo = ref(null) // { refs, text() }: what was just closed

    const rows = computed(() => {
      const inFeed = new Set(props.listed)
      return all.value.filter((r) => !inFeed.has(r.address))
    })
    const me = computed(() => auth.entityId)
    // The excerpt opens with the title's own heading: not said twice.
    const gist = (r) => {
      const words = String(r.excerpt || '').replace(/^#+\s*/, '')
      return r.title && words.startsWith(r.title) ? words.slice(r.title.length) : words
    }

    const load = async () => {
      try {
        const out = []
        for (let page = 1; page <= 10; page++) {
          const r = await accessService.mine({ page, limit: 100 })
          out.push(...r.items)
          if (r.items.length < 100) break
        }
        all.value = out
        state.value = 'ready'
      } catch (_) { state.value = 'error' }
    }
    onMounted(load)

    const run = async (fn) => {
      if (working.value) return
      working.value = true
      try { await fn() } catch (e) {
        undo.value = { refs: [], text: () => errorText(e, { fallback: t('trial.shelf.failed') }) }
        await load()
      }
      working.value = false
    }

    // The server says first what would close: the numbers in the question
    // are its own.
    const ask = () => run(async () => {
      const refs = rows.value.slice(0, MAX).map((r) => r.address)
      const r = await accessService.unpublish(refs, { dryRun: true })
      const ok = r.results.filter((x) => x.success)
      const parts = ok.reduce((n, x) => n + x.closed.length, 0)
      plan.value = {
        refs: ok.map((x) => x.ref),
        text: () => (parts
          ? t('trial.shelf.askWith', { count: ok.length, parts: t('trial.shelf.askParts', { count: parts }, parts) }, ok.length)
          : t('trial.shelf.ask', { count: ok.length }, ok.length))
      }
    })

    const close = (refs) => run(async () => {
      const r = await accessService.unpublish(refs)
      const done = r.results.filter((x) => x.success)
      const failed = r.results.length - done.length
      const gone = new Set(done.map((x) => x.ref))
      all.value = all.value.filter((x) => !gone.has(x.address))
      plan.value = null
      undo.value = {
        refs: done.filter((x) => x.unpublished).flatMap((x) => [x.ref, ...x.closed]),
        text: () => t('trial.shelf.closed', { count: done.length }, done.length) + (failed ? ' ' + t('trial.shelf.closedFailed', { count: failed }) : '')
      }
    })

    const putBack = () => run(async () => {
      const r = await accessService.publish(undo.value.refs)
      const bad = (r.results || []).filter((x) => !x.success).length
      undo.value = bad ? { refs: [], text: () => t('trial.shelf.undoFailed', { count: bad }, bad) } : null
      await load()
    })

    return { state, open, rows, me, gist, working, plan, undo, load, ask, close, putBack }
  }
})
</script>

<style lang="scss" scoped>
.shelf { border-bottom: 1px solid var(--grey-5); }

.shelf__head {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 26px;
  padding: 3px 8px 3px 4px;
  background: var(--grey-4);
}

.shelf__fold {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 0;
  border: none;
  background: transparent;
  color: inherit;
  cursor: pointer;

  &:focus-visible { outline: 1px solid var(--indigo-8); outline-offset: 1px; }
}

.shelf__title { font-size: 0.76em; font-weight: 600; }
.shelf__n { font-size: 0.62em; color: var(--indigo-8); }
.shelf__fill { flex: 1 1 auto; }

.shelf__act {
  flex: none;
  max-width: 160px;
  height: 20px;
  padding: 0 7px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  border: 1px solid var(--indigo-3);
  border-radius: 0;
  background: transparent;
  color: var(--indigo-10);
  font-family: var(--font-display);
  font-size: 0.62em;
  cursor: pointer;

  &.is-main { background: var(--indigo-8); border-color: var(--indigo-8); color: var(--indigo-1); }
  &:hover:not(:disabled) { border-color: var(--indigo-8); }
  &:focus-visible { outline: 1px solid var(--indigo-10); outline-offset: 1px; }
  &:disabled { opacity: 0.5; cursor: default; }
}

.shelf__line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  padding: 5px 8px;
  font-size: 0.74em;
  line-height: 1.4;
  background: var(--indigo-1);
  border-bottom: 1px solid var(--indigo-3);

  > span { flex: 1 1 200px; }
  .shelf__act { font-size: 0.84em; }
  &.is-ask { background: var(--orange-1); border-color: var(--orange-8); }
}

.shelf__quiet { padding: 10px; font-size: 0.74em; color: var(--indigo-8); }

.shelf__list { margin: 0; padding: 0; list-style: none; }

.shelf__row {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 28px;
  padding: 3px 8px;
  border-top: 1px solid var(--grey-4);

  > :first-child { flex: none; }
}

.shelf__words {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.74em;
}

.shelf__by { margin-left: 4px; color: var(--indigo-8); }
.shelf__excerpt { margin-left: 6px; color: var(--ink-soft); }

@media (max-width: 600px) {
  .shelf__row { flex-wrap: wrap; }
  .shelf__words { flex-basis: calc(100% - 90px); }
}
</style>
