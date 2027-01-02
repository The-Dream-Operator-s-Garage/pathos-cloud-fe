<template>
  <q-page class="bg-base q-pa-md">
    <div class="row justify-center">
      <div class="col-12 col-md-11 col-lg-9">

        <div class="row items-center q-mb-md">
          <q-btn flat dense icon="arrow_back" no-caps class="text-dim"
            @click="$router.push('/nodes/' + nodeId)">
            <span class="q-ml-xs" style="font-size:0.82em;">{{ $t('pages.nodeEdit.back') }}</span>
          </q-btn>
          <q-space />
          <q-chip v-if="node" dense outline color="primary" size="sm" class="q-ma-none">
            <q-icon name="edit" size="11px" class="q-mr-xs" />{{ $t('pages.nodeEdit.editing') }}
          </q-chip>
        </div>

        <div v-if="loading" class="flex flex-center q-py-xl">
          <q-spinner color="primary" size="36px" />
        </div>

        <div v-else-if="!node" class="text-center text-dim q-py-xl">{{ $t('pages.nodeEdit.notFound') }}</div>

        <div v-else-if="!isOwner" class="text-center text-dim q-py-xl">
          <q-icon name="lock" size="40px" style="opacity:.3;" />
          <div class="q-mt-sm">{{ $t('pages.nodeEdit.notYours') }}</div>
          <q-btn flat color="primary" :label="$t('pages.nodeEdit.view')" class="q-mt-md"
            @click="$router.push('/nodes/' + nodeId)" />
        </div>

        <div v-else>
          <div class="text-hash mono q-mb-md" style="font-size:0.72em; opacity:.4;">{{ node.path }}</div>

          <!-- THE TYPING TRACE (docs/concepts/typing.md § 6.2): this editor
               edits `node.path`; the save seals its stream on the exact
               body it sends and names it. -->
          <MarkdownEditor
            ref="editorRef"
            v-model="editContent"
            data-typing-surface="NOTE"
            data-typing-field="note-body"
            :data-typing-editing="node.path"
            :show-save="true"
            :saving="saving"
            kind="nodes"
            height="560px"
            @save="saveNote"
          />

          <div v-if="saveMsg" class="q-mt-sm text-right"
            :class="saveMsg.ok ? 'text-positive' : 'text-negative'"
            style="font-size:0.8em;">
            {{ saveMsg.text() }}
          </div>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script>
import { defineComponent, ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from 'src/stores/auth'
import { useNavStore } from 'src/stores/navigation'
import { nodeService } from 'src/services/node.service'
import MarkdownEditor from 'src/components/editor/MarkdownEditor.vue'
import { bodyOf } from 'src/utils/nodeContent'
import { useTypingRecorder } from 'src/composables/useTypingRecorder'
import { t, errorText } from 'src/i18n'

export default defineComponent({
  name: 'NodeEditPage',
  components: { MarkdownEditor },
  setup () {
    const route = useRoute()
    const router = useRouter()
    const authStore = useAuthStore()
    const navStore = useNavStore()

    const nodeId = computed(() => parseInt(route.params.id))
    const node = ref(null)
    const loading = ref(true)
    const saving = ref(false)
    const saveMsg = ref(null) // { ok, text() }
    const editContent = ref('')
    const editorRef = ref(null)
    const typing = useTypingRecorder()
    let saved = false
    // the editor's own root (its `$el` is not it in a dev build)
    let keptEl = null
    const editorEl = () => { keptEl = editorRef.value?.typingField?.() || keptEl; return keptEl }

    const isOwner = computed(() =>
      !!(node.value && authStore.entityId && node.value.owner_id === authStore.entityId)
    )

    const saveNote = async (content) => {
      saving.value = true
      saveMsg.value = null
      try {
        // seal on the exact body that is sent, then name the stream
        const stream = typing.streamOf(editorEl())
        if (stream) await typing.seal(stream, content)
        const result = await nodeService.update(node.value.id, { content, ...typing.saveFields(stream) })
        if (result.success) {
          if (stream) typing.retire(stream, result.node?.path, content)
          saved = true
          saveMsg.value = { ok: true, text: () => t('pages.nodeEdit.saved') }
          navStore.recordAction('EDIT', {
            targetType: 'node',
            targetId: node.value.id,
            targetRoute: `/nodes/${node.value.id}`,
            targetLabel: `Edited Node #${node.value.id}`, // i18n-ok: saved with the visit
            targetPath: node.value.path
          })
          setTimeout(() => { router.push('/nodes/' + node.value.id) }, 800)
        } else {
          saveMsg.value = { ok: false, text: () => errorText(result, { fallback: t('pages.nodeEdit.saveFailed') }) }
        }
      } catch (e) {
        saveMsg.value = { ok: false, text: () => errorText(e, { fallback: t('pages.nodeEdit.error') }) }
      } finally {
        saving.value = false
      }
    }

    const loadFromRoute = async () => {
      loading.value = true
      node.value = null
      editContent.value = ''
      if (!nodeId.value) { loading.value = false; return }
      const result = await nodeService.get(nodeId.value)
      if (result?.success) {
        node.value = result.node
        // File-backed nodes edit their resolved body text, not the address.
        editContent.value = bodyOf(result.node)
      }
      loading.value = false
    }

    // Leaving without a save is a cancelled edit: the stream is dropped
    // (its typed block still goes to the log), never named by a save.
    const dropTyping = () => {
      const stream = saved ? null : typing.streamOf(editorEl())
      if (stream) typing.drop(stream)
    }
    onBeforeUnmount(dropTyping)

    onMounted(loadFromRoute)
    watch(nodeId, loadFromRoute)

    return { nodeId, node, loading, saving, saveMsg, editContent, editorRef, isOwner, saveNote }
  }
})
</script>
