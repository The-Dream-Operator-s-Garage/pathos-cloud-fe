<template>
  <div class="maker-overlay" @click.self="$emit('close')">
    <div class="maker-dialog" :style="dialogStyle">

      <!-- Header -->
      <div class="row items-center q-mb-md">
        <q-icon :name="headerIcon" size="20px" class="text-accent q-mr-sm" />
        <div class="nasalization text-accent" style="font-size:1em;">{{ headerTitle }}</div>
        <q-space />
        <q-btn flat round dense icon="close" @click="$emit('close')" />
      </div>

      <!-- Fork-only source banner -->
      <div v-if="mode === 'fork' && sourceId" class="text-dim q-mb-md" style="font-size:0.8em;">
        <i18n-t keypath="maker.element.forking" scope="global">
          <template #id><span class="mono" style="color:var(--ink);">#{{ sourceId }}</span></template>
        </i18n-t>
      </div>

      <!-- Author + labels (shared across all targetTypes that need attribution) -->
      <MakerHeader
        v-if="targetType !== 'label' && targetType !== 'skeleton'"
        :target-kind="makerHeaderKind"
        :type-id="form.typeId || 1"
        :canonic-labels="canonicLabels"
        @update:author-entity-id="form.authorEntityId = $event"
        @update:label-ids="form.labelIds = $event"
      />

      <!-- Body — one per targetType -->
      <q-form @submit.prevent="onSubmit" class="q-gutter-md">

        <!-- LABEL: name only (v1 scope) -->
        <template v-if="targetType === 'label'">
          <q-input v-model="form.name" :label="$t('maker.element.labelName')" :dark="false" outlined dense autofocus
            :readonly="mode === 'fork'"
            :rules="nameRules" reactive-rules />
          <q-input v-if="mode === 'make'"
            v-model="parentSearch" data-typing-surface="SEARCH" data-typing-field="label-filter" :label="$t('maker.element.parentLabel')" :dark="false" outlined dense
            :placeholder="$t('maker.element.parentPlaceholder')" @update:model-value="searchParents" clearable>
            <template #append><q-icon name="search" /></template>
          </q-input>
          <div v-if="parentResults.length" class="label-scroll-row q-mb-xs">
            <span v-for="l in parentResults" :key="l.id" class="label-chip"
              :class="{ selected: form.ancestorId === l.id }"
              @click="pickParent(l)">{{ l.name }}</span>
          </div>
          <div v-if="selectedParent" class="text-dim" style="font-size:0.8em;">
            <i18n-t keypath="maker.element.parent" scope="global">
              <template #name><span class="text-accent">{{ selectedParent.name }}</span></template>
            </i18n-t>
          </div>
          <div v-if="mode === 'edit' && sourceIsSystemLabel" class="text-warning" style="font-size:0.8em;">
            {{ $t('maker.element.systemLabel') }}
          </div>
        </template>

        <!-- NODE: typeId picker + content -->
        <template v-else-if="targetType === 'node'">
          <q-select v-model="form.typeId" :options="nodeTypeOptions" :label="$t('maker.element.type')"
            :dark="false" outlined dense emit-value map-options :disable="mode !== 'make'" />
          <!-- THE TYPING TRACE (docs/concepts/typing.md § 6.2): the body is
               the field of an edit of `editingRef`; it stays read-only until
               that ref is known, so no keystroke is typed against nothing. -->
          <NoteEditor v-if="form.typeId === 1"
            ref="bodyRef"
            v-model="form.content" :show-save="false" initial-mode="live" height="280px"
            data-typing-surface="NOTE" data-typing-field="note-body"
            :data-typing-editing="editingRef || null"
            :readonly="mode === 'fork' || !typingReady" />
          <q-input v-else ref="bodyRef" v-model="form.content"
            data-typing-surface="NOTE" data-typing-field="note-body"
            :data-typing-editing="editingRef || null"
            :label="nodeContentLabel" :dark="false" outlined dense autogrow
            :readonly="mode === 'fork' || !typingReady" />
        </template>

        <!-- POST: title + typeId picker + content -->
        <template v-else-if="targetType === 'post'">
          <q-input v-model="form.title" :label="$t('maker.element.titleField')" :dark="false" outlined dense
            data-typing-surface="FIELD" data-typing-field="post-title"
            :readonly="mode === 'fork'" />
          <q-select v-if="mode === 'make'"
            v-model="form.typeId" :options="nodeTypeOptions" :label="$t('maker.element.type')"
            :dark="false" outlined dense emit-value map-options />
          <NoteEditor v-if="form.typeId === 1"
            ref="bodyRef"
            v-model="form.content" :show-save="false" initial-mode="live" height="320px"
            data-typing-surface="POST" data-typing-field="post-body"
            :data-typing-editing="editingRef || null"
            :readonly="mode === 'fork' || !typingReady" />
          <q-input v-else ref="bodyRef" v-model="form.content"
            data-typing-surface="POST" data-typing-field="post-body"
            :data-typing-editing="editingRef || null"
            :label="nodeContentLabel" :dark="false" outlined dense autogrow
            :readonly="mode === 'fork' || !typingReady" />
        </template>

        <!-- SKELETON: name (v1 minimal) -->
        <template v-else-if="targetType === 'skeleton'">
          <q-input v-model="form.name" :label="$t('maker.element.skeletonName')" :dark="false" outlined dense autofocus
            :rules="nameRules" reactive-rules />
          <div class="text-dim" style="font-size:0.8em;">
            {{ $t('maker.element.skeletonNote') }}
          </div>
        </template>

        <!-- Edit-mode draft status strip -->
        <div v-if="mode === 'edit' && (targetType === 'node' || targetType === 'post')"
          class="row items-center q-mt-sm" style="font-size:0.78em;">
          <span class="text-dim">{{ draftStatusLine }}</span>
          <q-space />
          <q-btn v-if="hasDraft" flat dense no-caps size="sm" color="negative"
            :label="$t('maker.element.discardDraft')" :loading="draftBusy" @click="onDiscardDraft" />
        </div>

        <!-- Footer actions -->
        <div class="row justify-end q-gutter-sm q-mt-md">
          <q-btn flat dense no-caps size="sm" :label="$t('common.action.cancel')" @click="$emit('close')" />

          <!-- MAKE -->
          <q-btn v-if="mode === 'make'"
            type="submit" unelevated dense no-caps size="sm" color="primary"
            :icon="submitIcon" :label="submitLabel" :loading="loading"
            :disable="!canSubmitMake" />

          <!-- EDIT (only owner gets here; non-owners hit FORK confirm dialog upstream) -->
          <template v-else-if="mode === 'edit'">
            <q-btn v-if="targetType === 'label'"
              type="submit" unelevated dense no-caps size="sm" color="primary"
              icon="save" :label="$t('common.action.save')" :loading="loading"
              :disable="!form.name?.trim() || sourceIsSystemLabel" />
            <q-btn v-else
              unelevated dense no-caps size="sm" color="primary"
              icon="publish" :label="$t('maker.element.promote')"
              :loading="loading" :disable="!hasDraft"
              @click="onPromote" />
          </template>

          <!-- FORK -->
          <q-btn v-else-if="mode === 'fork'"
            type="submit" unelevated dense no-caps size="sm" color="primary"
            icon="call_split" :label="$t('maker.element.createFork')" :loading="loading" />
        </div>
      </q-form>

      <div v-if="successMsg" class="text-positive text-center q-mt-md" style="font-size:0.85em;">{{ successMsg }}</div>
      <div v-if="errorMsg"   class="text-negative text-center q-mt-md" style="font-size:0.85em;">{{ errorMsg }}</div>
    </div>
  </div>
</template>

<script>
import { defineComponent, ref, reactive, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import MakerHeader from './MakerHeader.vue'
import NoteEditor from 'src/components/nodes/NoteEditor.vue'
import { labelService } from 'src/services/label.service'
import { nodeService } from 'src/services/node.service'
import { postService } from 'src/services/post.service'
import { useTypingRecorder } from 'src/composables/useTypingRecorder'
import { errorText, t } from 'src/i18n'

const TYPE_TO_LABEL_NAME = { 1: 'NOTE', 2: 'FILE', 3: 'LINK', 4: 'LINK' }
const NODE_TYPE_OPTIONS = [
  { labelKey: 'maker.element.typeNote', value: 1 },
  { labelKey: 'maker.element.typeFile', value: 2 },
  { labelKey: 'maker.element.typeLink', value: 3 },
  { labelKey: 'maker.element.typeReference', value: 4 }
]

// Debounce util — no lodash dependency.
// The dialog's title and its make button, by mode and element kind.
const HEAD_KEYS = {
  make: { label: 'maker.element.makeLabel', node: 'maker.element.makeNode', post: 'maker.element.makePost', skeleton: 'maker.element.makeSkeleton' },
  edit: { label: 'maker.element.editLabel', node: 'maker.element.editNode', post: 'maker.element.editPost', skeleton: 'maker.element.editSkeleton' },
  fork: { label: 'maker.element.forkLabel', node: 'maker.element.forkNode', post: 'maker.element.forkPost', skeleton: 'maker.element.forkSkeleton' }
}
const SUBMIT_KEYS = {
  label: 'maker.element.submitLabel',
  node: 'maker.element.submitNode',
  post: 'maker.element.submitPost',
  skeleton: 'maker.element.submitSkeleton'
}
const CONTENT_KEYS = { 2: 'maker.element.filePath', 3: 'maker.element.url', 4: 'maker.element.referencePath' }

const debounce = (fn, ms) => {
  let t = null
  return (...args) => {
    clearTimeout(t)
    t = setTimeout(() => fn(...args), ms)
  }
}

export default defineComponent({
  name: 'ElementMaker',
  components: { MakerHeader, NoteEditor },
  emits: ['close', 'created', 'updated', 'forked'],

  props: {
    targetType: {
      type: String,
      required: true,
      validator: v => ['label', 'node', 'post', 'skeleton'].includes(v)
    },
    mode: {
      type: String,
      default: 'make',
      validator: v => ['make', 'edit', 'fork'].includes(v)
    },
    sourceId: { type: Number, default: null },
    // For edit/fork: caller pre-resolves these so ElementMaker doesn't
    // duplicate per-page fetch logic. For make, they're ignored.
    sourceContent: { type: String, default: '' },
    sourceTitle: { type: String, default: '' },
    sourceTypeId: { type: Number, default: 1 },
    sourceName: { type: String, default: '' },
    sourceIsSystemLabel: { type: Boolean, default: false }
  },

  setup (props, { emit }) {
    const loading = ref(false)
    const draftBusy = ref(false)
    // What went wrong, as a function that says it: the line follows a change of
    // language while it stands.
    const failure = ref(null)
    const errorMsg = computed(() => (failure.value ? failure.value() : ''))
    const failWith = (error, key) => {
      failure.value = () => errorText(error, { fallback: error?.message || t(key) })
    }
    const successMsg = ref('')
    const hasDraft = ref(false)
    const lastSavedAt = ref(null)

    const form = reactive({
      name: props.sourceName || '',
      title: props.sourceTitle || '',
      content: props.sourceContent || '',
      typeId: props.sourceTypeId || 1,
      ancestorId: null,
      authorEntityId: null,
      labelIds: []
    })

    const dialogStyle = computed(() => {
      if (props.targetType === 'label' || props.targetType === 'skeleton') return 'width: min(520px, 96vw);'
      if (props.targetType === 'node') return 'width: min(720px, 96vw);'
      return 'width: min(880px, 96vw);'
    })

    const headerIcon = computed(() => {
      if (props.mode === 'fork') return 'call_split'
      if (props.mode === 'edit') return 'edit'
      return { label: 'label', node: 'article', post: 'article', skeleton: 'view_module' }[props.targetType] // i18n-ok
    })

    const headerTitle = computed(() => {
      return t(HEAD_KEYS[props.mode][props.targetType])
    })

    const makerHeaderKind = computed(() => {
      if (props.mode === 'fork') return 'fork'
      return props.targetType
    })

    const submitIcon = computed(() => ({
      label: 'add', node: 'add', post: 'add', skeleton: 'add' // i18n-ok
    }[props.targetType]))

    const submitLabel = computed(() => t(SUBMIT_KEYS[props.targetType]))

    const nodeTypeOptions = computed(() => NODE_TYPE_OPTIONS.map((o) => ({ label: t(o.labelKey), value: o.value })))
    const nameRules = computed(() => {
      const required = t('common.word.required')
      return [v => !!v?.trim() || required]
    })

    const nodeContentLabel = computed(() => t(CONTENT_KEYS[form.typeId] || 'maker.element.content'))

    // ── Canonic labels (display-only system chips in MakerHeader) ──
    const allLeaves = ref([])
    const canonicLabels = computed(() => {
      if (!allLeaves.value.length) return []
      const out = []
      const typeName = TYPE_TO_LABEL_NAME[form.typeId]
      if (typeName) {
        const typeLeaf = allLeaves.value.find(l => l.name === typeName && l.parent_name === 'NODE')
        if (typeLeaf) out.push(typeLeaf)
      }
      if (props.mode === 'fork') {
        const forkLeaf = allLeaves.value.find(l => l.name === 'FORK' && l.parent_name === 'PROVENANCE')
        if (forkLeaf) out.push(forkLeaf)
      }
      return out
    })

    // ── Label parent picker (make-only) ──
    const parentSearch = ref('')
    const parentResults = ref([])
    const selectedParent = ref(null)
    const searchParents = async (q) => {
      if (!q || q.length < 2) { parentResults.value = []; return }
      const r = await labelService.search(q)
      if (r.success) parentResults.value = r.labels
    }
    const pickParent = (l) => {
      selectedParent.value = l
      form.ancestorId = l.id
      parentResults.value = []
      parentSearch.value = l.name
    }

    // ── THE TYPING TRACE (docs/concepts/typing.md § 6.2, § 9.3) ──
    // Edit mode types against the version being edited: `editingRef` is the
    // node's own address, or for a post its CONTENT node's. The drafts are
    // auto-saved (they bind nothing); the PROMOTE is the save: it seals the
    // body's stream on the draft it publishes and names it.
    const typing = useTypingRecorder()
    const isContentEdit = props.mode === 'edit' && (props.targetType === 'node' || props.targetType === 'post')
    const bodyRef = ref(null)
    const editingRef = ref(null)
    const typingReady = ref(!isContentEdit)
    let keptBodyEl = null
    // the editor's own root (a NoteEditor's `$el` is not it in a dev build)
    const bodyEl = () => {
      const c = bodyRef.value
      keptBodyEl = c?.typingField?.() || c?.nativeEl || c?.$el || keptBodyEl
      return keptBodyEl
    }
    const loadEditingRef = async () => {
      try {
        if (props.targetType === 'node') {
          const r = await nodeService.get(props.sourceId)
          editingRef.value = r?.node?.path || null
        } else {
          const r = await postService.get(props.sourceId)
          editingRef.value = r?.post?.node?.path || null
        }
      } catch (_) { /* unknown: the edit then reads untraced, never wrong */ }
    }
    // the draft the server holds is behind the field (a debounce is pending)
    let draftDirty = false
    const draftPayload = () => (props.targetType === 'node'
      ? { content: form.content, typeId: form.typeId }
      : { content: form.content })

    onMounted(async () => {
      if (isContentEdit) await loadEditingRef()
      try {
        const r = await labelService.listLeaves()
        if (r.success) allLeaves.value = r.leaves
      } catch (_) { /* leaves empty */ }

      // Edit mode: load existing draft (if any) so the editor reflects
      // owner's in-progress state.
      if (props.mode === 'edit' && (props.targetType === 'node' || props.targetType === 'post')) {
        const svc = props.targetType === 'node' ? nodeService : postService
        try {
          const r = await svc.getDraft(props.sourceId)
          if (r.success && r.draft) {
            form.content = r.draft.content || form.content
            if (r.draft.type_id) form.typeId = r.draft.type_id
            hasDraft.value = true
          }
        } catch (_) { /* no draft */ }
      }
      typingReady.value = true
    })

    // Closing the dialog without a promote: the open block is posted and the
    // stream let go (the next sitting chains to it by hash, § 6.2 rule 3),
    // and a draft still waiting on its debounce is saved so that sitting
    // starts from the text this one ended on.
    onBeforeUnmount(() => {
      if (!isContentEdit) return
      const stream = typing.streamOf(bodyEl())
      if (stream) typing.drop(stream)
      if (draftDirty && props.sourceId) {
        draftDirty = false
        const svc = props.targetType === 'node' ? nodeService : postService
        svc.saveDraft(props.sourceId, draftPayload()).catch(() => {})
      }
    })

    // ── Auto-save for edit mode (debounced) ──
    const autoSave = debounce(async () => {
      if (props.mode !== 'edit') return
      if (props.targetType !== 'node' && props.targetType !== 'post') return
      if (!props.sourceId) return
      draftBusy.value = true
      failure.value = null
      try {
        const svc = props.targetType === 'node' ? nodeService : postService
        draftDirty = false
        const r = await svc.saveDraft(props.sourceId, draftPayload())
        if (r.success) {
          hasDraft.value = true
          lastSavedAt.value = new Date()
        } else {
          failWith(r, 'maker.element.autoSaveFailed')
        }
      } catch (e) {
        failWith(e, 'maker.element.autoSaveFailed')
      } finally { draftBusy.value = false }
    }, 600)

    watch(() => form.content, () => {
      if (props.mode === 'edit' && (props.targetType === 'node' || props.targetType === 'post')) {
        if (!typingReady.value) return // the stored draft being loaded, not an edit
        draftDirty = true
        autoSave()
      }
    })
    watch(() => form.typeId, () => {
      if (props.mode === 'edit' && props.targetType === 'node') {
        autoSave()
      }
    })

    const draftStatusLine = computed(() => {
      if (draftBusy.value) return t('maker.element.autoSaving')
      if (hasDraft.value && lastSavedAt.value) {
        const at = lastSavedAt.value
        const hh = String(at.getHours()).padStart(2, '0')
        const mm = String(at.getMinutes()).padStart(2, '0')
        return t('maker.element.autoSaved', { time: `${hh}:${mm}` })
      }
      if (hasDraft.value) return t('maker.element.workingDraft')
      return t('maker.element.editing')
    })

    const onDiscardDraft = async () => {
      if (!confirm(t('maker.element.discardConfirm'))) return
      draftBusy.value = true
      try {
        const svc = props.targetType === 'node' ? nodeService : postService
        // a discarded edit binds nothing: its stream is dropped (§ 6.2 rule 5)
        const stream = typing.streamOf(bodyEl())
        if (stream) typing.drop(stream)
        draftDirty = false
        await svc.discardDraft(props.sourceId)
        hasDraft.value = false
        form.content = props.sourceContent || ''
        form.typeId = props.sourceTypeId || 1
        successMsg.value = t('maker.element.draftDiscarded')
        setTimeout(() => (successMsg.value = ''), 1200)
      } catch (e) { fail(e) } finally { draftBusy.value = false }
    }

    const onPromote = async () => {
      if (!hasDraft.value) {
        failure.value = () => t('maker.element.nothingToPromote')
        return
      }
      loading.value = true
      failure.value = null
      try {
        const svc = props.targetType === 'node' ? nodeService : postService
        // The promote publishes the server's draft: make that draft the text
        // the field holds now (a debounced auto-save may still be waiting),
        // then seal the stream on that exact string and name it.
        const body = form.content
        const stream = typing.streamOf(bodyEl())
        if (draftDirty || stream) {
          draftDirty = false
          const d = await svc.saveDraft(props.sourceId, draftPayload())
          if (!d.success) { failWith(d, 'maker.element.autoSaveFailed'); return }
        }
        if (stream) await typing.seal(stream, body)
        const r = await svc.promote(props.sourceId, typing.saveFields(stream))
        if (r.success) {
          const promoted = props.targetType === 'node' ? (r.promoted || r.node) : r.skeleton
          if (stream) typing.retire(stream, (r.promoted || r.node || r.contentNode)?.path || null, body)
          successMsg.value = t('maker.element.promoted')
          emit('updated', promoted)
          setTimeout(() => emit('close'), 900)
        } else {
          failWith(r, 'maker.element.promoteFailed')
        }
      } catch (e) { fail(e) } finally { loading.value = false }
    }

    // ── Submit dispatch ──
    const canSubmitMake = computed(() => {
      if (props.targetType === 'label') return !!form.name?.trim()
      if (props.targetType === 'skeleton') return !!form.name?.trim()
      return !!form.content?.trim()
    })

    const fail = (err) => {
      failWith(err, 'common.error.unknown')
    }

    const onSubmit = async () => {
      failure.value = null
      if (props.mode === 'make') return submitMake()
      if (props.mode === 'fork') return submitFork()
      if (props.mode === 'edit' && props.targetType === 'label') return submitLabelEdit()
      // edit for node/post is handled via [Promote to current] button, not form submit.
    }

    const submitMake = async () => {
      loading.value = true
      try {
        let r
        if (props.targetType === 'label') {
          r = await labelService.create({ name: form.name, ancestorId: form.ancestorId })
          if (r.success) emit('created', r.label)
        } else if (props.targetType === 'node' || props.targetType === 'post') {
          // Creation moved to the dedicated maker family: UploaderDock
          // (files/links/notes) and MakerDock. ElementMaker keeps only the
          // edit/fork lifecycle for these kinds.
          failure.value = () => t('maker.element.useButtons')
          loading.value = false
          return
        } else if (props.targetType === 'skeleton') {
          // skeleton make goes through the generic POST /skeletons endpoint
          const api = (await import('src/services/api')).default
          const { data } = await api.post('/skeletons', { name: form.name })
          r = data
          if (r.success) emit('created', r.skeleton)
        }
        if (r?.success) {
          successMsg.value = t('maker.element.created')
          setTimeout(() => emit('close'), 800)
        } else {
          failWith(r, 'maker.element.failed')
        }
      } catch (e) { fail(e) } finally { loading.value = false }
    }

    const submitFork = async () => {
      if (props.targetType !== 'node' && props.targetType !== 'post') {
        failure.value = () => t('maker.element.forkUnsupported')
        return
      }
      loading.value = true
      try {
        const svc = props.targetType === 'node' ? nodeService : postService
        const r = props.targetType === 'node'
          ? await svc.forkOfNode(props.sourceId, {
            authorEntityId: form.authorEntityId, labelIds: form.labelIds
          })
          : await svc.forkOf(props.sourceId, {
            authorEntityId: form.authorEntityId, labelIds: form.labelIds
          })
        if (r.success) {
          successMsg.value = t('maker.element.forkCreated')
          const forked = props.targetType === 'node' ? r.node : r.skeleton
          emit('forked', forked)
          setTimeout(() => emit('close'), 800)
        } else {
          failWith(r, 'maker.element.forkFailed')
        }
      } catch (e) { fail(e) } finally { loading.value = false }
    }

    const submitLabelEdit = async () => {
      loading.value = true
      try {
        const r = await labelService.update(props.sourceId, { name: form.name })
        if (r.success) {
          successMsg.value = t('maker.element.labelUpdated')
          emit('updated', r.label)
          setTimeout(() => emit('close'), 800)
        } else {
          failWith(r, 'maker.element.updateFailed')
        }
      } catch (e) { fail(e) } finally { loading.value = false }
    }

    return {
      form,
      bodyRef,
      editingRef,
      typingReady,
      loading,
      draftBusy,
      errorMsg,
      successMsg,
      hasDraft,
      dialogStyle,
      headerIcon,
      headerTitle,
      makerHeaderKind,
      submitIcon,
      submitLabel,
      canSubmitMake,
      nodeTypeOptions,
      nameRules,
      nodeContentLabel,
      canonicLabels,
      parentSearch,
      parentResults,
      selectedParent,
      searchParents,
      pickParent,
      draftStatusLine,
      onDiscardDraft,
      onPromote,
      onSubmit
    }
  }
})
</script>

<style lang="scss" scoped>
.maker-dialog {
  background: var(--canvas);
  padding: 18px 20px;
  border-radius: 6px;
  border: 1px solid var(--rule);
}
.label-scroll-row {
  display: flex; gap: 6px; overflow-x: auto; padding-bottom: 4px;
}
.label-chip {
  padding: 3px 8px; font-size: 0.78em; border: 1px solid var(--rule);
  border-radius: 12px; cursor: pointer; white-space: nowrap;
  &.selected { border-color: var(--accent); color: var(--accent); }
}
.text-warning { color: #d4a64a; }
</style>
