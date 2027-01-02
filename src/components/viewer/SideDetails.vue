<template>
  <!-- THE DETAILS SECTION of the side viewer's column, beside Comments and
       Forks: what an element offers its owner and its reader beyond its card.
       Who can read it, its versions, a schema's instances, a claim's
       argument, an export, an entity's own panels. Every panel decides for
       itself whether this reader sees it. -->
  <div class="side-details">
    <div v-if="loading" class="side-details__note"><q-spinner size="16px" color="primary" /></div>
    <template v-else>
      <div v-if="error" class="side-details__note is-error" role="alert">{{ error }}</div>

      <!-- a post stays pinned to the body it was published with -->
      <div v-if="newerBody && isOwner" class="side-details__row">
        <span class="side-details__fill">{{ $t('viewer.details.newerBody') }}</span>
        <button type="button" class="side-details__act" :disabled="busy" @click="useLatest">
          <q-icon name="update" size="13px" /><span>{{ $t('viewer.details.useLatest') }}</span>
        </button>
      </div>

      <!-- does its chain story hold, and are the file's bytes the sealed ones -->
      <div v-if="provable" class="side-details__row">
        <ProvenanceBadge :ref-path="el.address" />
        <FileContractBadge v-if="file" :key="file.address" :file="file" />
      </div>

      <div v-if="acts.length || editable" class="side-details__row">
        <ElementActions
          v-if="editable"
          :target-type="editable"
          :source-id="el.id"
          :source-owner-id="row.owner_id"
          :source-name="row.name || ''"
          :source-is-system-label="!!row.system_label"
          @updated="load"
          @forked="onForked"
        />
        <button
          v-for="a in acts" :key="a.key"
          type="button" class="side-details__act"
          :title="a.title" :disabled="busy" @click="a.run"
        >
          <q-icon :name="a.icon" size="13px" /><span>{{ a.word }}</span>
        </button>
      </div>

      <ClaimBand v-if="isClaim" :claim-id="el.id" :owner-id="row.owner_id" />

      <!-- fill in an instance of your own: dates, references, a search -->
      <SkeletonInstanceEditor
        v-if="isInstance && isOwner && editable && !isMessage"
        :skeleton-id="el.id" :slots="slots" @changed="edited"
      />

      <AccessContractPanel :address="el.address" />

      <template v-if="el.kind === 'entities' && entity">
        <SideEntityFacts :entity="entity" :labels="entityLabels" :organization="organization" />
        <EntityOrgPanel v-if="entity.type_id === 3" :organization="organization" :access="orgAccess" @switched="load" />
        <!-- a whole tree of identities, one read each: only when asked for -->
        <template v-else-if="!isGhost">
          <div v-if="!egosOpen" class="side-details__row">
            <button type="button" class="side-details__act" @click="egosOpen = true">
              <q-icon name="theater_comedy" size="13px" /><span>{{ $t('viewer.details.showAlterEgos') }}</span>
            </button>
          </div>
          <AlterEgoPanel v-else :entity-id="entity.id" class="side-details__panel" />
        </template>
        <!-- on one's own profile it is the wallet, keys, sessions and secrets -->
        <div v-if="isSelf && !anchorsOpen" class="side-details__row">
          <button type="button" class="side-details__act" @click="anchorsOpen = true">
            <q-icon name="key" size="13px" /><span>{{ $t('viewer.details.showWallet') }}</span>
          </button>
        </div>
        <EntityAnchors v-else :entity="entity" :moment="moment" class="side-details__panel" />
        <template v-if="isSelf">
          <EntityOrganizations />
          <EntityPolls />
        </template>
        <EntityContributions :entity-id="entity.id" />
      </template>

      <LabelUsages v-if="el.kind === 'labels' && row.id" :label="row" />

      <!-- a post's card has no typing trace of its own here; the others' is under their card -->
      <TypingPanel v-if="post" :address="el.address" />

      <section v-if="versions.length" class="side-details__group">
        <h3 class="side-details__head">{{ $t('viewer.details.versions') }} <span>{{ versions.length }}</span></h3>
        <SideMiniList :items="versions" />
      </section>

      <section v-if="isSchema" class="side-details__group">
        <h3 class="side-details__head">{{ $t('viewer.details.instances') }} <span>{{ instancesTotal }}</span></h3>
        <SideMiniList
          :items="instances"
          :empty="$t('viewer.details.noInstances')"
          :more="Math.max(instancesTotal - instances.length, 0)"
          @more="loadInstances(instances.length)"
        />
      </section>
    </template>
  </div>
</template>

<script>
import { defineComponent, ref, computed, watch } from 'vue'
import { forgetTranslation } from 'src/composables/useTranslation'
import { useRouter } from 'vue-router'
import ElementActions from 'src/components/maker/ElementActions.vue'
import AccessContractPanel from 'src/components/shared/AccessContractPanel.vue'
import ClaimBand from 'src/components/claims/ClaimBand.vue'
import LabelUsages from 'src/components/labels/LabelUsages.vue'
import EntityOrgPanel from 'src/components/entities/EntityOrgPanel.vue'
import AlterEgoPanel from 'src/components/entities/AlterEgoPanel.vue'
import EntityAnchors from 'src/components/entities/EntityAnchors.vue'
import EntityOrganizations from 'src/components/entities/EntityOrganizations.vue'
import EntityPolls from 'src/components/entities/EntityPolls.vue'
import EntityContributions from 'src/components/entities/EntityContributions.vue'
import TypingPanel from 'src/components/typing/TypingPanel.vue'
import ProvenanceBadge from 'src/components/shared/ProvenanceBadge.vue'
import FileContractBadge from 'src/components/files/FileContractBadge.vue'
import SkeletonInstanceEditor from 'src/components/skeletons/SkeletonInstanceEditor.vue'
import SideEntityFacts from './SideEntityFacts.vue'
import SideMiniList from './SideMiniList.vue'
import { nodeService } from 'src/services/node.service'
import { labelService } from 'src/services/label.service'
import { entityService } from 'src/services/entity.service'
import { skeletonService } from 'src/services/skeleton.service'
import { refService } from 'src/services/ref.service'
import { useAuthStore } from 'src/stores/auth'
import { t, errorText } from 'src/i18n'

const INSTANCE_PAGE = 20
const asRows = (list) => (list || []).filter((x) => x?.path).map((x) => ({ key: x.path, address: x.path }))

export default defineComponent({
  name: 'SideDetails',
  components: { ElementActions, AccessContractPanel, ClaimBand, LabelUsages, EntityOrgPanel, AlterEgoPanel, EntityAnchors, EntityOrganizations, EntityPolls, EntityContributions, TypingPanel, ProvenanceBadge, FileContractBadge, SkeletonInstanceEditor, SideEntityFacts, SideMiniList },
  props: {
    // the resolved element: { kind, id, hash, address }
    el: { type: Object, required: true },
    // its face is a post card
    post: { type: Boolean, default: false }
  },
  setup (props) {
    const router = useRouter()
    const auth = useAuthStore()
    const loading = ref(true)
    const busy = ref(false)
    const failure = ref(null) // { e, fallbackKey }
    const error = computed(() => {
      const f = failure.value
      return f ? errorText(f.e, { area: 'viewer', fallback: f.e?.message || t(f.fallbackKey) }) : ''
    })
    const row = ref({}) // the element's own row: a node, label or skeleton
    const slots = ref([])
    const file = ref(null)
    const versions = ref([])
    const instances = ref([])
    const instancesTotal = ref(0)
    const newerBody = ref(null)
    const egosOpen = ref(false)
    const anchorsOpen = ref(false)
    const entity = ref(null)
    const entityLabels = ref([])
    const moment = ref(null)
    const organization = ref(null)
    const orgAccess = ref('locked')

    const isOwner = computed(() => auth.entityId != null && row.value.owner_id === auth.entityId)
    // A hosted ghost looking at itself is a reader: it has no organizations
    // or polls, and the API refuses both.
    const isSelf = computed(() => !!entity.value && auth.entityId === entity.value.id && !auth.isGhost)
    const isGhost = computed(() => auth.isGhost) // the API refuses it the alter-egos
    const isSkeleton = computed(() => props.el.kind === 'skeletons' && !!row.value.id)
    const isSchema = computed(() => isSkeleton.value && !!row.value.is_schema)
    const isInstance = computed(() => isSkeleton.value && !isSchema.value && row.value.ancestor_id != null && row.value.ancestor_id !== row.value.id)
    // a message is edited in its conversation; the slot routes refuse its fields
    const isMessage = computed(() => isInstance.value && row.value.name === 'MESSAGE')
    const isClaim = computed(() => isInstance.value && row.value.name === 'CLAIM')
    const provable = computed(() => ['nodes', 'paths', 'links'].includes(props.el.kind))
    // a node is edited from its card and a post from its own
    const editable = computed(() => {
      if (props.post || !row.value.id) return null
      if (props.el.kind === 'labels') return 'label'
      return isSkeleton.value && row.value.name !== 'POST' ? 'skeleton' : null
    })

    const say = (e, fallbackKey) => { failure.value = { e, fallbackKey } }
    const refused = (r) => Object.assign(new Error(''), { error: r.error })

    const loadInstances = async (offset = 0) => {
      try {
        const r = await skeletonService.listInstances(props.el.id, { limit: INSTANCE_PAGE, offset })
        instances.value = offset ? instances.value.concat(asRows(r.instances)) : asRows(r.instances)
        instancesTotal.value = r.total || instances.value.length
      } catch (e) { say(e, 'viewer.details.instancesFailed') }
    }

    // A post's CONTENT names one version of its body; has a newer one been saved?
    const readNewerBody = async (rows) => {
      const at = rows.find((s) => s.slotName === 'CONTENT')?.ref
      if (typeof at !== 'string' || !at.startsWith('nodes/')) return
      const r = await refService.summary(at)
      if (r?.summary?.id == null) return
      const v = await nodeService.getVersions(r.summary.id)
      if (v?.has_newer) newerBody.value = v.newer?.[0] || null
    }

    const readers = {
      nodes: async (id) => {
        const [v, own] = await Promise.all([nodeService.getVersions(id), nodeService.get(id).catch(() => null)])
        file.value = own?.node?.file || null
        // oldest first, the node on screen left out
        versions.value = asRows([...(v?.older || [])].reverse().concat([...(v?.newer || [])].reverse()))
      },
      labels: async (id) => { row.value = (await labelService.get(id))?.label || {} },
      skeletons: async (id) => {
        const w = await skeletonService.walk(id)
        row.value = w?.skeleton || {}
        slots.value = w?.slots || []
        const v = await skeletonService.listVersions(id).catch(() => null)
        versions.value = asRows(v?.versions)
        if (isSchema.value) await loadInstances()
        if (props.post) await readNewerBody(slots.value).catch(() => {})
      },
      entities: async (id) => {
        const r = await entityService.get(id)
        moment.value = r.moment || null
        organization.value = r.organization || null
        orgAccess.value = r.org_access || 'locked'
        entityLabels.value = r.labels || []
        entity.value = r.entity || null
      }
    }

    let seq = 0
    // `quiet` keeps what is on screen while it reads again after a save
    const load = async (quiet = false) => {
      const my = ++seq
      failure.value = null
      if (quiet !== true) {
        loading.value = true
        row.value = {}
        slots.value = []
        file.value = null
        versions.value = []
        newerBody.value = null
      }
      try {
        await readers[props.el.kind]?.(props.el.id)
      } catch (e) { say(e, 'viewer.details.failed') }
      if (my === seq) loading.value = false
    }
    watch(() => props.el.address, () => { egosOpen.value = anchorsOpen.value = false; load() }, { immediate: true })

    const run = (fn, fallbackKey) => async () => {
      if (busy.value) return
      busy.value = true
      failure.value = null
      try { await fn() } catch (e) { say(e, fallbackKey) }
      busy.value = false
    }
    const useLatest = run(async () => {
      const r = await skeletonService.setSlot(props.el.id, 'CONTENT', newerBody.value.path)
      if (!r.success) throw refused(r)
      await load()
    }, 'viewer.details.bodyFailed')
    const instantiate = run(async () => {
      const r = await skeletonService.instantiateById(props.el.id, {})
      if (!r.success) throw refused(r)
      router.push('/skeletons/' + r.skeleton.id)
    }, 'viewer.details.instanceFailed')
    // The element leaves as a JSON file: three layers with their chain
    // evidence (`bundle`), or the instances as a table (`rows`).
    const download = (format) => run(async () => {
      const r = await skeletonService.exportDeep(props.el.id, { format, depth: 3 })
      if (!r.success) throw refused(r)
      const name = (row.value.name || 'skeleton').toLowerCase().replace(/[^a-z0-9]+/g, '-')
      const a = document.createElement('a')
      a.href = URL.createObjectURL(new Blob([JSON.stringify(r.export, null, 2)], { type: 'application/json' }))
      a.download = `pathos-${name}-${props.el.id}-${format}.json`
      a.click()
      URL.revokeObjectURL(a.href)
    }, 'viewer.details.exportFailed')

    const acts = computed(() => {
      if (!isSkeleton.value) return []
      const out = []
      if (isSchema.value) out.push({ key: 'new', icon: 'add', word: t('viewer.details.newInstance'), title: t('viewer.details.newInstanceHint'), run: instantiate })
      out.push({ key: 'bundle', icon: 'download', word: t('viewer.details.export'), title: t('viewer.details.exportHint'), run: download('bundle') })
      out.push({ key: 'rows', icon: 'table_rows', word: t('viewer.details.exportRows'), title: t('viewer.details.exportRowsHint'), run: download('rows') })
      return out
    })
    const onForked = (made) => { if (made?.id) router.push(`/${props.el.kind}/${made.id}`) }

    // a translation was of the text before this edit
    const edited = () => { forgetTranslation(props.el?.address); load(true) }

    return { edited, loading, busy, error, row, slots, file, provable, isInstance, versions, instances, instancesTotal, newerBody, egosOpen, anchorsOpen, entity, entityLabels, moment, organization, orgAccess, isOwner, isSelf, isGhost, isSchema, isClaim, isMessage, editable, acts, load, loadInstances, useLatest, onForked }
  }
})
</script>

<style scoped lang="scss">
.side-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  color: var(--ink);
  font-size: 0.92em;
}
// the borrowed panels are sized by a page column: here they take their content
.side-details > * { flex: 0 0 auto; min-width: 0; }
.side-details__panel {
  --entity-anchors-max-h: 260px;
  --panel-rule: var(--grey-5, #bdbdbd);
  display: flex;
  flex-direction: column;
  max-height: 340px;
  background: #fff;
  border: 1px solid var(--grey-5, #bdbdbd);
  border-radius: 4px;
  box-shadow: none;
  overflow: hidden;
}
// one column here: the fields, then the search that fills them
.side-details :deep(.inst-editor) { grid-template-columns: minmax(0, 1fr); gap: 8px; }
.side-details :deep(.inst-table__hint),
.side-details :deep(.inst-table .col-constraint) { display: none; }
.side-details__note {
  padding: 8px;
  color: var(--ink-soft);
  &.is-error { color: var(--red-10, #b71c1c); }
}
.side-details__row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
}
.side-details__fill { flex: 1 1 160px; }
.side-details__act {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 7px;
  font: inherit;
  font-family: var(--font-display);
  font-size: 0.8em;
  color: rgba(var(--ink-rgb), 0.72);
  background: var(--grey-1, #fafafa);
  border: 1px solid var(--grey-5, #bdbdbd);
  border-radius: 4px;
  cursor: pointer;
  &:hover:not(:disabled) { color: var(--ink); background: rgba(var(--ink-rgb), 0.06); }
  &:disabled { opacity: 0.5; cursor: default; }
}
.side-details__head {
  margin: 0 0 4px;
  font-family: var(--font-display);
  font-size: 0.8em;
  font-weight: 400;
  line-height: 1.4;
  color: var(--ink-soft);
  span { font-variant-numeric: tabular-nums; opacity: 0.8; }
}
</style>
