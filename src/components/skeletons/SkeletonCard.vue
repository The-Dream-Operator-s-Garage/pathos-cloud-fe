<template>
  <!-- THE SKELETON CARD (2026-10-08, the card family) — a non-POST skeleton
       (a schema, or a populated instance) as a CARD: the post card's
       grammar around THE GRID. Where SkeletonMini is the embeddable table
       (a chip row over the grid), this is the full reading surface: the cap
       states what it is (`schema` for a schema, the `sym_o_mitre` for a
       populated skeleton) and what it is an instance of (`Instance of
       <schema chip> ::`), the byline who owns it, when it was minted and
       the labels attached to it (`GET /skeletons/:id/labels`), the pit the
       grid itself (SkeletonTable, enriched — nested skeletons as minis), the
       foot its key count and lock.
       Acts: lock (owner) · layout · share · pin (skeletons take pins) ·
       open; comments and forks offered (the holder rule, 2026-10-07).
       Self-resolving like the Mini: a walked head + slots, or `refOrId`. -->
  <div v-if="loading && !head.id" class="skeleton-card__loading"><q-spinner size="14px" color="primary" /></div>
  <InfoChip v-else-if="failed" kind="skeletons" :address="addressOf" :label="name" />
  <CardPanel v-else kind="skeletons" :address="head.path" :open="isOpen" :fill="fill" pit-fit :translate="hasText">
    <template #cap>
      <CardCap
        kind="skeletons"
        :icons="[head.is_schema ? 'schema' : 'sym_o_mitre']"
        :icons-title="head.is_schema ? 'A schema — a shape other skeletons instantiate' : 'A populated skeleton'"
        :origins="origins"
        :title="shownHeadline"
        :title-tip="head.path || shownHeadline"
        :acts="[lockAct, layoutAct, translateAct, shareAct, pinAct, trashAct, skeletonAct, openAct]"
      />
    </template>

    <template #byline>
      <CardByline :author="author" :when="when" :labels="labels" />
    </template>

    <template #pit>
      <div v-if="editError" class="skeleton-card__error">{{ editError }}</div>
      <div
        v-if="withheld"
        class="skeleton-card__withheld"
        role="button"
        :title="integrityTitle || $t('skeletons.card.withheldWhy')"
        @click.stop.prevent="openIntegrityReport"
      >
        <q-icon name="report" size="12px" />
        <span>{{ $t('skeletons.card.withheldWhy') }}{{ integrityReport ? ' · ' + $t('nodes.body.openReport') : '' }}</span>
      </div>
      <div v-else class="skeleton-card__scroll">
        <SkeletonTable
          :skeleton="head"
          :slots="slotRows"
          :depth="0"
          :visited="[head.path]"
          :layout="effectiveLayout"
          :enriched="true"
          :translated="translated"
          @changed="refresh"
          @update:layout="setLayout"
        />
      </div>
    </template>

    <template #foot>
      <CardFoot kind="skeletons" :id="head.id" :path="head.path" :stats="threadStats" @stat="onStat">
        <template #end>
          <span class="element-card__stat mono" :title="footTitle">
            <q-icon :name="head.is_schema ? 'schema' : 'sym_o_mitre'" size="11px" />{{ withheld ? $t('skeletons.card.withheld') : $t('skeletons.card.keys', { count: slotRows.length }, slotRows.length) }}
          </span>
          <span v-if="head.locked" class="element-card__stat" :title="lockTitle">
            <q-icon :name="lockGlyph" size="11px" />{{ head.lock_state === 'unproven' ? $t('skeletons.lock.wordUnproven') : (sealed ? $t('skeletons.lock.wordSealed') : $t('skeletons.lock.wordLocked')) }}
          </span>
        </template>
      </CardFoot>
    </template>

    <template v-if="composing && commentParent" #storey>
      <CommentMaker variant="inline" :parent="commentParent" @cancel="closeComposer" @posted="onCommented" />
    </template>
  </CardPanel>
</template>

<script>
import { defineComponent, ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import CardPanel from 'src/components/shared/CardPanel.vue'
import CardCap from 'src/components/shared/CardCap.vue'
import CardByline from 'src/components/shared/CardByline.vue'
import CardFoot from 'src/components/shared/CardFoot.vue'
import InfoChip from 'src/components/shared/InfoChip.vue'
import SkeletonTable from './SkeletonTable.vue'
import CommentMaker from 'src/components/comments/CommentMaker.vue'
import { skeletonService } from 'src/services/skeleton.service'
import { refService } from 'src/services/ref.service'
import { entitySummary } from 'src/utils/entityDisplay'
import { absoluteTime } from 'src/utils/time'
import { useElementCard, CARD_PROPS, CARD_EMITS } from 'src/composables/useElementCard'
import { t, errorText } from 'src/i18n'

// The flyout's / the Mini's layout key — one setting, every surface.
const LAYOUT_KEY = 'pathos_skeleton_layout'

export default defineComponent({
  name: 'SkeletonCard',
  components: { CardPanel, CardCap, CardByline, CardFoot, InfoChip, SkeletonTable, CommentMaker },
  props: {
    // Pre-walked: the head + its slot rows.
    skeleton: { type: Object, default: null },
    slots: { type: Array, default: null },
    // Self-resolving: a numeric id or 'skeletons/<hash>'.
    refOrId: { type: [String, Number], default: null },
    name: { type: String, default: '' },
    ...CARD_PROPS
  },
  emits: CARD_EMITS,
  setup (props, { emit }) {
    const router = useRouter()
    const loading = ref(false)
    const failed = ref(false)
    const walked = ref(null)
    const walkedSlots = ref([])
    const labels = ref([])

    const preWalked = computed(() => Array.isArray(props.slots))
    const addressOf = computed(() => (typeof props.refOrId === 'string' && props.refOrId.includes('/') ? props.refOrId : ''))
    const head = computed(() => (preWalked.value ? props.skeleton : walked.value) || {})
    const slotRows = computed(() => (preWalked.value ? props.slots : walkedSlots.value) || [])

    const loadLabels = async () => {
      labels.value = []
      if (head.value.id == null) return
      try {
        const r = await skeletonService.labels(head.value.id)
        labels.value = r?.labels || []
      } catch (_) { labels.value = [] }
    }
    const load = async () => {
      if (preWalked.value) { loadLabels(); return }
      if (props.refOrId == null) { failed.value = true; return }
      loading.value = walked.value == null
      failed.value = false
      try {
        let id = Number(props.refOrId)
        if (!Number.isFinite(id) || String(props.refOrId).includes('/')) {
          const s = await refService.summary(String(props.refOrId))
          id = s.success ? s.summary?.id : null
        }
        if (id == null) throw new Error('unresolvable')
        const r = await skeletonService.walk(id)
        if (!r.success) throw new Error('walk failed')
        walked.value = r.skeleton
        walkedSlots.value = r.slots || []
        loadLabels()
      } catch (_) {
        failed.value = true
        walked.value = null
        walkedSlots.value = []
      }
      loading.value = false
    }
    watch(() => [props.refOrId, props.skeleton?.id], load, { immediate: true })
    const refresh = async () => { if (!preWalked.value) await load() }

    // `headline` is the name a pin or a window saves, `shownHeadline` the one drawn.
    const ownName = () => props.name || head.value.name
    const headline = computed(() => ownName() || ('Skeleton #' + head.value.id)) // i18n-ok: saved
    const shownHeadline = computed(() => ownName() || t('skeletons.card.untitled', { id: head.value.id }))
    const origins = computed(() => (head.value.schema && !head.value.is_schema
      ? [{ word: t('skeletons.card.instanceOf'), kind: 'skeletons', id: head.value.schema.id, path: head.value.schema.path || '', display: head.value.schema.name || '' }]
      : []))

    // WHO — the owner through the summary cache.
    const author = ref(null)
    watch(() => head.value.owner_id, async (id) => {
      author.value = null
      if (id == null) return
      const s = await entitySummary({ id })
      author.value = s ? { id, display_name: s.primary || '', pioneer: s.pioneer === true } : { id }
    }, { immediate: true })
    const when = computed(() => {
      const ts = head.value.created_at || head.value.createdAt
      return ts ? { datetime: absoluteTime(ts) } : null
    })

    // ── the verdict (the Mini's) ───────────────────────────────────────
    const integrityReport = computed(() => head.value.integrity?.report || null)
    const withheld = computed(() => head.value.slots_withheld === true)
    const integrityTitle = computed(() => {
      const s = head.value.integrity?.status
      if (s === 'ok') return t('skeletons.integrity.verified')
      if (s !== 'violated') return null
      const i = head.value.integrity || {}
      return t(integrityReport.value ? 'shared.integrity.violatedReport' : 'skeletons.integrity.violated', { check: i.check || t('shared.integrity.check') })
    })
    const openIntegrityReport = () => {
      if (integrityReport.value) router.push({ path: '/feed', query: { flyout: integrityReport.value } })
    }

    // ── the layout, as an act ─────────────────────────────────────────
    const loadLayout = () => {
      try {
        const v = localStorage.getItem(LAYOUT_KEY)
        return v === 'horizontal' || v === 'vertical' ? v : null
      } catch (_) { return null }
    }
    const localLayout = ref(loadLayout())
    const effectiveLayout = computed(() => localLayout.value)
    const shownLayout = computed(() => effectiveLayout.value || (head.value.axis === 'row' ? 'horizontal' : 'vertical'))
    const setLayout = (v) => {
      localLayout.value = v === 'horizontal' ? 'horizontal' : 'vertical'
      try { localStorage.setItem(LAYOUT_KEY, localLayout.value) } catch (_) { /* preference only */ }
    }
    const layoutAct = computed(() => ({
      key: 'layout',
      icon: shownLayout.value === 'horizontal' ? 'swap_vert' : 'swap_horiz',
      title: shownLayout.value === 'horizontal'
        ? t('skeletons.layout.verticalShort')
        : t('skeletons.layout.horizontalShort'),
      on: shownLayout.value === 'horizontal',
      hidden: withheld.value,
      onClick: () => setLayout(shownLayout.value === 'horizontal' ? 'vertical' : 'horizontal')
    }))

    // ── the lock, as an act (the Mini's rules) ────────────────────────
    // A populated grid that holds a written note; a schema has only keys.
    const hasText = computed(() => !withheld.value && !head.value.is_schema && slotRows.value.some((r) => r.refKind === 'nodes'))
    const card = useElementCard(props, emit, () => ({
      kind: 'skeletons',
      address: head.value.path || '',
      id: head.value.id,
      label: headline.value,
      ownerId: head.value.owner_id ?? null,
      text: hasText.value
    }))
    const canWrite = computed(() => card.isOwner.value || !!head.value.can_write)
    const editError = ref('')
    const flashError = (m) => {
      editError.value = m || ''
      if (m) setTimeout(() => { editError.value = '' }, 4000)
    }
    const lockBusy = ref(false)
    const sealed = computed(() => head.value.lock_state === 'sealed')
    const lockGlyph = computed(() => {
      if (head.value.lock_state === 'unproven') return 'gpp_maybe'
      if (sealed.value) return 'verified'
      return head.value.locked ? 'lock' : 'lock_open'
    })
    const lockTitle = computed(() => {
      if (head.value.lock_state === 'unproven') return t('skeletons.lock.unproven')
      if (sealed.value) return t('skeletons.lock.sealed')
      if (head.value.locked) return canWrite.value ? t('skeletons.lock.unlock') : t('skeletons.lock.isLocked')
      return t('skeletons.lock.lock')
    })
    const toggleLock = async () => {
      if (sealed.value || !canWrite.value || lockBusy.value) return
      lockBusy.value = true
      try {
        const r = head.value.locked ? await skeletonService.unlock(head.value.id) : await skeletonService.lock(head.value.id)
        if (!r.success) flashError(errorText(r, { area: 'skeletons', fallback: t('skeletons.error.lockFlip') }))
        else if (r.pending) flashError(t('skeletons.lock.asked'))
        await refresh()
      } catch (e) {
        flashError(errorText(e, { area: 'skeletons', fallback: t('skeletons.error.lockFlip') }))
      }
      lockBusy.value = false
    }
    const lockAct = computed(() => ({
      key: 'lock',
      icon: lockGlyph.value,
      title: lockTitle.value,
      on: !!head.value.locked,
      hidden: !canWrite.value && !head.value.locked,
      disabled: lockBusy.value || sealed.value || !canWrite.value,
      onClick: toggleLock
    }))

    const footTitle = computed(() => {
      const h = head.value
      const bits = [h.path]
      if (h.schema) bits.push(t('skeletons.card.schemaId', { id: h.schema.id }))
      if (h.axis) bits.push(t('skeletons.card.axis', { axis: h.axis }))
      return bits.filter(Boolean).join(' · ')
    })

    return {
      loading,
      failed,
      addressOf,
      head,
      slotRows,
      labels,
      shownHeadline,
      origins,
      author,
      when,
      integrityReport,
      integrityTitle,
      withheld,
      hasText,
      openIntegrityReport,
      effectiveLayout,
      setLayout,
      layoutAct,
      editError,
      refresh,
      sealed,
      lockGlyph,
      lockTitle,
      lockAct,
      footTitle,
      ...card
    }
  }
})
</script>

<style lang="scss" scoped>
.skeleton-card__loading { padding: 6px 0; }
.skeleton-card__scroll {
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  overflow: auto;
  padding: 6px;
  scrollbar-width: thin;
}
.skeleton-card__error {
  padding: 4px 8px;
  font-size: 0.78em;
  color: #a03d3d;
}
.skeleton-card__withheld {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px;
  font-size: 0.78em;
  color: #a03d3d;
  cursor: pointer;
}
</style>
