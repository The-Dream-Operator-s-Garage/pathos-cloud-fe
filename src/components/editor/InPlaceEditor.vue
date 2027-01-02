<template>
  <!-- AN ELEMENT EDITED WHERE IT IS READ. The card's own body turns into the
       big editor, opened by its owner; what is typed is kept as the element's
       draft, and Save publishes it as the new version the card then shows.
       Leaving without either keeps the draft for the next time. -->
  <div class="in-place" data-testid="in-place" :style="{ '--in-place-ink': kindFor(kind).ink }" @click.stop @keydown.stop>
    <div v-if="loading" class="in-place__wait"><q-spinner size="18px" /></div>
    <div v-else-if="failure && !ready" class="in-place__say is-bad" role="alert">{{ failure() }}</div>
    <MarkdownEditor
      v-if="ready"
      ref="editorRef"
      v-model="text"
      class="in-place__editor"
      :kind="kind"
      height="100%"
      :author-entity-id="ownerId"
      :disable="saving"
      :data-typing-surface="kind === 'posts' ? 'POST' : 'NOTE'"
      :data-typing-field="kind === 'posts' ? 'post-body' : 'note-body'"
      :data-typing-editing="editing || null"
    />
    <div v-if="ready" class="in-place__foot">
      <span class="in-place__say" :class="{ 'is-bad': !!failure }" role="status">{{ status }}</span>
      <button type="button" class="in-place__btn" data-testid="in-place-cancel" :disabled="saving" @click="cancel">{{ $t('common.action.cancel') }}</button>
      <button type="button" class="in-place__btn is-main" data-testid="in-place-save" :disabled="saving || !changed || !text.trim()" @click="save">
        <q-spinner v-if="saving" size="12px" />
        <q-icon v-else name="save" size="13px" />
        {{ $t('shared.editor.saveVersion') }}
      </button>
    </div>
  </div>
</template>

<script>
import { defineComponent, ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import MarkdownEditor from './MarkdownEditor.vue'
import { postService } from 'src/services/post.service'
import { nodeService } from 'src/services/node.service'
import { useMakerStore } from 'src/stores/maker'
import { useTypingRecorder } from 'src/composables/useTypingRecorder'
import { dropLostRefs } from 'src/utils/lostRefs'
import { kindFor } from 'src/utils/kinds'
import { bodyOf } from 'src/utils/nodeContent'
import { t, errorText } from 'src/i18n'

// A draft is a database row, its text column holds 65,535 bytes.
const DRAFT_MAX = 60000
const DRAFT_WAIT = 900
const bytes = (s) => new TextEncoder().encode(s).length

export default defineComponent({
  name: 'InPlaceEditor',
  components: { MarkdownEditor },
  props: {
    kind: { type: String, required: true }, // posts | nodes
    id: { type: Number, required: true },
    address: { type: String, default: '' },
    ownerId: { type: Number, default: null }
  },
  // `saved` ({ content, node }): `node` is the new version's row
  emits: ['saved', 'close'],
  setup (props, { emit }) {
    const svc = props.kind === 'posts' ? postService : nodeService
    const maker = useMakerStore()
    const typing = useTypingRecorder()
    const editorRef = ref(null)
    const loading = ref(true)
    const ready = ref(false)
    const saving = ref(false)
    const failure = ref(null) // () => the line, so it follows the language
    const text = ref('')
    const published = ref('')
    const editing = ref('') // the version being edited, for the typing trace
    const lost = ref(0)
    const kept = ref(false)
    const changed = computed(() => text.value !== published.value)
    const tooLong = computed(() => text.value.length > DRAFT_MAX / 4 && bytes(text.value) > DRAFT_MAX)

    const status = computed(() => {
      if (failure.value) return failure.value()
      if (saving.value) return t('shared.editor.saving')
      if (changed.value && tooLong.value) return t('shared.editor.draftTooLong')
      if (lost.value) return t('shared.editor.lost', { count: lost.value }, lost.value)
      return kept.value && changed.value ? t('shared.editor.draftKept') : ''
    })

    let keptEl = null
    const field = () => { keptEl = editorRef.value?.typingField?.() || keptEl; return keptEl }

    // ── the draft ──
    let timer = null
    let behind = false // the server's draft is older than the text
    let done = false // saved or cancelled: nothing more is kept
    let writing = Promise.resolve()
    const keepDraft = () => {
      clearTimeout(timer)
      if (!behind || done || tooLong.value || !text.value.trim()) return writing
      behind = false
      const content = text.value
      writing = writing.then(() => svc.saveDraft(props.id, { content })).then(
        (r) => { kept.value = !!r?.success; if (!r?.success) behind = true },
        () => { kept.value = false; behind = true }) // Save sends the whole text anyway
      return writing
    }
    watch(text, () => {
      if (!ready.value || done) return
      failure.value = null
      behind = true
      kept.value = false
      clearTimeout(timer)
      timer = setTimeout(keepDraft, DRAFT_WAIT)
    })

    onMounted(async () => {
      try {
        const [r, d] = await Promise.all([svc.get(props.id), svc.getDraft(props.id).catch(() => null)])
        const node = props.kind === 'posts' ? r?.post?.node : r?.node
        if (!node) throw Object.assign(new Error(''), { error: r?.error })
        editing.value = node.path || ''
        published.value = bodyOf(node)
        const stored = d?.draft?.content
        const own = await dropLostRefs(stored || published.value)
        lost.value = own.count
        kept.value = !!stored
        text.value = own.text
        ready.value = true
      } catch (e) {
        failure.value = () => errorText(e, { fallback: t('shared.editor.loadFailed') })
      }
      loading.value = false
    })

    const save = async () => {
      if (saving.value || !changed.value || !text.value.trim()) return
      saving.value = true
      failure.value = null
      clearTimeout(timer)
      await writing
      const content = text.value
      const stream = typing.streamOf(field())
      try {
        if (stream) await typing.seal(stream, content)
        const r = props.kind === 'posts'
          ? await postService.saveContent(props.id, { content, ...typing.saveFields(stream) })
          : await nodeService.update(props.id, { content, audience: 'same', ...typing.saveFields(stream) })
        if (!r?.success) throw Object.assign(new Error(''), { error: r?.error })
        const node = r.newContentNode || r.node || null
        done = true
        if (stream) typing.retire(stream, node?.path || null, content)
        maker.noteEdited({ kind: props.kind, id: props.id, address: props.address, content, node })
        emit('saved', { content, node })
      } catch (e) {
        failure.value = () => errorText(e, { fallback: t('shared.editor.saveFailed') })
      }
      saving.value = false
    }

    const cancel = async () => {
      if (changed.value && !confirm(t('maker.element.discardConfirm'))) return
      done = true
      clearTimeout(timer)
      const stream = typing.streamOf(field())
      if (stream) typing.drop(stream)
      await writing
      svc.discardDraft(props.id).catch(() => {})
      emit('close')
    }

    onBeforeUnmount(() => {
      if (done || !ready.value) { clearTimeout(timer); return }
      const stream = typing.streamOf(field())
      if (stream) typing.drop(stream)
      if (changed.value) keepDraft()
      else clearTimeout(timer)
    })

    return { editorRef, loading, ready, saving, failure, text, editing, changed, status, save, cancel, kindFor }
  }
})
</script>

<style lang="scss" scoped>
.in-place {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: min(300px, 50vh);
  height: 100%;
  font-size: 1rem;
  text-align: left;
}
.in-place__editor { flex: 1 1 0; min-height: 0; }
.in-place__wait { display: flex; justify-content: center; padding: 24px; color: var(--ink); }
.in-place__foot { display: flex; align-items: center; gap: 4px; flex: 0 0 auto; padding-top: 4px; }
.in-place__say { flex: 1 1 auto; min-width: 0; font-size: 11px; line-height: 1.3; color: var(--ink); opacity: 0.75; }
.in-place__say.is-bad { color: var(--red-10); opacity: 1; }
.in-place__btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex: 0 0 auto;
  height: 24px;
  padding: 0 8px;
  border: 1px solid var(--grey-5);
  border-radius: 4px;
  background: var(--light-cream);
  color: var(--ink);
  font-size: 11px;
  cursor: pointer;
  &:hover:not(:disabled) { background: var(--grey-3); }
  &:disabled { opacity: 0.5; cursor: default; }
  &.is-main { border-color: var(--in-place-ink, var(--ink)); color: var(--in-place-ink, var(--ink)); font-weight: 600; }
}
</style>
