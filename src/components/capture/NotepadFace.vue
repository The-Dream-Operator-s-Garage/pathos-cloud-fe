<template>
  <!-- THE NOTEPAD, as a tab of the capture window: a title, a markdown box
       with its preview, and under them the owner's notes, or the versions of
       the open one.

       THE LIFECYCLE, on the platform's own version machinery (docs/concepts/
       versioning.md, the node-level chain):
         · a pause after the first keystroke mints the ORIGIN: POST
           /nodes/upload of `<title>.md` with `capture=notepad` (a private
           FILE node wearing the tab's labels; with no title the file is named
           by the note's first line);
         · every later pause → PUT /nodes/:id/draft, the node's private
           in-place draft;
         · LEFT or SAVED (another note opened, the tab closed, the window
           minimized or closed, Save note) → PUT /nodes/:id { content,
           filename }: a FRESH node chained to the prior. One version per
           sitting, never per keystroke: each is an immutable file on disk.
       Switching to another tab is not leaving: the face stays mounted.
       The grid lists the notes as chain HEADS (GET /nodes/uploads
       ?capture=notepad&heads=1&ownerId=me); history lists the open note's
       chain, oldest first. A version opens READ-ONLY; "Restore" writes it
       back as a new version. Post hands the text to the post window. -->
  <div class="pad" :class="{ 'is-history': history, 'is-viewing': !!viewing }">
    <div class="pad__head">
      <input
        v-model="title"
        class="pad__title nasalization"
        data-typing-surface="FIELD"
        data-typing-field="note-title"
        :placeholder="$t('capture.notepad.titlePlaceholder')"
        maxlength="140"
        :readonly="!!viewing"
        @input="onEdit"
      >
      <span class="pad__state mono" :title="stateTitle">{{ stateText }}</span>
      <div class="pad__mode" role="group" :aria-label="$t('capture.notepad.view')">
        <button type="button" class="pad__mode-btn" :class="{ 'is-on': !preview }" :title="$t('capture.notepad.markdown')" @click="preview = false">
          <q-icon name="edit" size="12px" />
        </button>
        <button type="button" class="pad__mode-btn" :class="{ 'is-on': preview }" :title="$t('common.action.preview')" @click="preview = true">
          <q-icon name="visibility" size="12px" />
        </button>
      </div>
      <button type="button" class="pad__tool pad__tool--history" :class="{ 'is-on': history }" :disabled="!note.nodeId" :title="history ? $t('capture.notepad.backToNotes') : $t('capture.notepad.versionsTip')" @click="toggleHistory">
        <q-icon name="history" size="16px" />
      </button>
    </div>

    <div class="pad__well">
      <textarea
        v-show="!preview"
        ref="bodyEl"
        v-model="body"
        class="pad__body"
        data-typing-surface="NOTE"
        data-typing-field="note-body"
        :data-typing-editing="note.nodePath || null"
        :placeholder="viewing ? '' : $t('capture.notepad.bodyPlaceholder')"
        :readonly="!!viewing"
        spellcheck="true"
        @input="onEdit"
        @paste="onPaste"
        @dragover="onDragOver"
        @drop="onDrop"
      />
      <div v-if="preview" class="pad__body pad__preview">
        <MarkdownBody v-if="body.trim()" class="md-rendered" :text="body" />
        <span v-else class="pad__preview-empty">{{ $t('capture.notepad.previewEmpty') }}</span>
      </div>
      <div v-if="!viewing" class="pad__plates">
        <q-btn data-obs="dock.capture.to-post"
          unelevated dense no-caps size="sm" icon="post_add" class="pad__plate"
          :label="$t('capture.notepad.toPost')" :title="$t('capture.notepad.toPostTip')"
          :disable="!body.trim() || catcher.pending.value || posting" @click="toPost"
        />
        <q-btn data-obs="dock.capture.save-note"
          unelevated dense no-caps size="sm" icon="save" class="pad__plate"
          :label="$t('capture.notepad.saveNote')" :title="$t('capture.notepad.saveVersion')"
          :disable="!dirty || !hasWork" @click="run(() => version())"
        />
      </div>
    </div>

    <!-- THE AUTHORING CATCH (`useLinkCatch`): a new link or a pasted or
         dropped file glows with Add; one already in the owner's pathchain
         shows calm with Use it. Either becomes the node's nano pill in the
         note. Not while a version is open. -->
    <LinkCatchList
      v-if="!viewing"
      :catches="catcher.catches.value"
      @add="catcher.add" @use="catcher.use" @dismiss="catcher.dismiss"
    />

    <div v-if="viewing" class="pad__viewing">
      <q-icon name="history" size="13px" />
      <span>{{ $t('capture.notepad.viewing', { index: viewingIndex, total: versions.length }) }}</span>
      <button type="button" class="pad__link" @click="restoreVersion">{{ $t('capture.notepad.restore') }}</button>
      <button type="button" class="pad__link" @click="leaveVersion">{{ $t('capture.notepad.backToCurrent') }}</button>
    </div>

    <div class="pad__grid-head">
      <span class="pad__grid-label">{{ history ? $t('capture.notepad.versionsHead') : $t('capture.notepad.notesHead') }}</span>
      <span class="pad__grid-count mono">{{ history ? versions.length : total }}</span>
    </div>
    <div ref="gridEl" class="pad__grid" @scroll.passive="onScroll">
      <template v-if="history">
        <button
          v-for="(v, i) in versions"
          :key="v.id"
          type="button"
          class="pad__cell pad__cell--version"
          :class="{ 'is-current': v.id === note.nodeId, 'is-viewing': viewing?.id === v.id }"
          @click="viewVersion(v, i)"
        >
          <span class="pad__cell-n mono">v{{ i + 1 }}{{ v.id === note.nodeId ? ' · ' + $t('capture.notepad.current') : '' }}</span>
          <span class="pad__cell-title">{{ titleOf(v) }}</span>
          <span class="pad__cell-excerpt">{{ excerptOf(v) }}</span>
          <span class="pad__cell-when mono">{{ whenOf(v) }}</span>
        </button>
        <p v-if="!versions.length && !loading" class="pad__empty">{{ $t('capture.notepad.noVersions') }}</p>
      </template>
      <template v-else>
        <button
          v-for="n in notes"
          :key="n.id"
          type="button"
          class="pad__cell"
          :class="{ 'is-current': n.id === note.nodeId }"
          @click="openNote(n)"
        >
          <span class="pad__cell-title">{{ titleOf(n) }}</span>
          <span class="pad__cell-excerpt">{{ excerptOf(n) }}</span>
          <span class="pad__cell-when mono">{{ whenOf(n) }}</span>
        </button>
        <p v-if="!notes.length && !loading" class="pad__empty">{{ $t('capture.notepad.noNotes') }}</p>
      </template>
      <q-spinner v-if="loading" size="16px" class="pad__spin" />
    </div>
  </div>
</template>

<script>
import { defineComponent, ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useCaptureStore, noteIsDirty } from 'src/stores/capture'
import { useMakerStore } from 'src/stores/maker'
import { useAuthStore } from 'src/stores/auth'
import { useNavStore } from 'src/stores/navigation'
import { nodeService } from 'src/services/node.service'
import { uploadCapture } from './captureMedia'
import { errorText, t } from 'src/i18n'
import { useLinkCatch } from 'src/composables/useLinkCatch'
import LinkCatchList from 'src/components/shared/LinkCatchList.vue'
import MarkdownBody from 'src/components/shared/MarkdownBody.vue'
import { extractPathosRefs, stripPathosRefs } from 'src/utils/pathosRefs'
import { useTypingRecorder } from 'src/composables/useTypingRecorder'

const AUTOSAVE_MS = 1200
const PAGE = 24

export default defineComponent({
  name: 'NotepadFace',
  components: { LinkCatchList, MarkdownBody },
  props: {
    tab: { type: Object, required: true },
    active: { type: Boolean, default: false },
    // called, not emitted: the last version lands after this face is gone
    report: { type: Function, required: true }
  },
  setup (props) {
    const store = useCaptureStore()
    const auth = useAuthStore()
    const tab = props.tab // one face per tab, for the tab's whole life
    const note = computed(() => tab.note)
    const dirty = computed(() => noteIsDirty(tab.note))
    const hasWork = computed(() => !!((tab.note.title || '').trim() || (tab.note.body || '').trim()))
    const preview = ref(false)
    const posting = ref(false)

    const bodyEl = ref(null)
    const gridEl = ref(null)
    const title = ref(tab.note.title || '')
    const body = ref(tab.note.body || '')
    const state = ref(tab.note.nodeId ? 'saved' : 'new') // new | typing | saving | draft | saved | error
    // Why the state reads "error", as a function that says it: the tooltip
    // follows a change of language while it stands.
    const failure = ref(null)
    const failWith = (error, key) => {
      failure.value = () => errorText(error, { fallback: error?.message || t(key) })
    }
    const history = ref(false)
    const notes = ref([])
    const total = ref(0)
    const page = ref(1)
    const hasMore = ref(false)
    const loading = ref(false)
    const versions = ref([])
    const viewing = ref(null)
    const viewingIndex = ref(0)

    // THE TYPING TRACE (docs/concepts/typing.md § 6.2, § 9.3). The body is
    // one field: new text until the origin mints, then an edit of the head
    // version (`tab.note.nodePath`, bound as data-typing-editing). The
    // origin upload and every version seal the stream on the exact body
    // they send and name it; the autosaved draft mints nothing and binds
    // nothing. The stream id is kept beside the device's copy of the note,
    // so a note written across two page loads is one stream.
    const typing = useTypingRecorder()
    // The version minted on the way OUT of the face runs after the unmount,
    // when the template ref is gone: the element itself is kept.
    let keptBodyEl = null
    const bodyField = () => bodyEl.value || keptBodyEl
    const liveStream = () => typing.streamOf(bodyField())
    // The field is handed another document (a new note, another note): its
    // stream is dropped — never named by a save — and it starts over.
    const forgetTyping = () => { typing.forget(bodyField()) }

    let timer = null
    let chain = Promise.resolve()
    let lastDraftBody = tab.note.savedBody || ''

    // Every write to the server goes through one lane, in order: an
    // autosave in flight never races the version that follows it.
    const run = (fn) => { chain = chain.then(fn, fn); return chain }

    const fileNameOf = (n) => {
      const line = (n.title || '').trim() || stripPathosRefs(n.body || '').split('\n').map(s => s.replace(/^#+\s*/, '').trim()).find(Boolean)
      const clean = String(line || '').replace(/[\\/:*?"<>|\n\r]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120)
      return (clean || 'Untitled note') + '.md' // a file's name, saved: i18n-ok
    }
    const titleOf = (n) => (n?.name || n?.file?.name || '').replace(/\.md$/i, '') || 'Untitled note' // becomes the saved title: i18n-ok
    const excerptOf = (n) => {
      const t = (n?.file?.text || '').replace(/\s+/g, ' ').trim()
      return t.length > 140 ? t.slice(0, 139) + '…' : t
    }
    const whenOf = (n) => {
      const d = n?.created_at ? new Date(n.created_at) : null
      if (!d || isNaN(d)) return ''
      const p = (x) => String(x).padStart(2, '0')
      return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
    }

    const stateText = computed(() => {
      if (viewing.value) return t('capture.notepad.readOnly')
      switch (state.value) {
        case 'new': return hasWork.value ? t('capture.notepad.unsaved') : t('capture.notepad.blank')
        case 'typing': return '…'
        case 'saving': return t('capture.notepad.saving')
        case 'draft': return t('capture.notepad.draftSaved')
        case 'saved': return dirty.value ? t('capture.notepad.edited') : t('capture.notepad.saved')
        case 'error': return t('capture.notepad.error')
        default: return ''
      }
    })
    const stateTitle = computed(() => (failure.value ? failure.value() : t('capture.notepad.autosaveTip')))

    const recordAct = (code, node, label) => {
      try {
        useNavStore().recordAction(code, { targetType: 'node', targetId: node?.id ?? null, targetLabel: label, targetPath: node?.path || null })
      } catch (_) { /* a note must never fail because its log did */ }
    }

    // THE LABELS. The origin is minted wearing the tab's; one chosen later is
    // put on the node then, and a new version (a fresh node) is given them
    // again. Taking a chip off the header only keeps it off the next version.
    let worn = new Set(tab.note.nodeId ? tab.labelIds : [])
    const wear = async (nodeId) => {
      for (const id of tab.labelIds) {
        if (worn.has(id)) continue
        worn.add(id)
        try { await nodeService.addLabel(nodeId, id) } catch (_) { worn.delete(id) }
      }
    }
    watch(() => tab.labelIds, () => run(async () => { if (tab.note.nodeId) await wear(tab.note.nodeId) }))

    // ── the grid ─────────────────────────────────────────────
    const loadNotes = async (reset = false) => {
      if (loading.value) return
      if (reset) { page.value = 1; notes.value = []; hasMore.value = false }
      loading.value = true
      try {
        const r = await nodeService.listUploads({
          capture: 'notepad', heads: 1, ownerId: auth.entityId, page: page.value, limit: PAGE
        })
        if (r.success) {
          notes.value = reset || page.value === 1 ? r.nodes : [...notes.value, ...r.nodes]
          total.value = r.total || 0
          hasMore.value = !!r.hasMore
        }
      } catch (_) { /* the grid stays as it was */ } finally { loading.value = false }
    }
    const onScroll = () => {
      const el = gridEl.value
      if (!el || history.value || !hasMore.value || loading.value) return
      if (el.scrollTop + el.clientHeight >= el.scrollHeight - 80) { page.value++; loadNotes() }
    }

    const loadVersions = async () => {
      const id = tab.note.nodeId
      if (!id) { versions.value = []; return }
      loading.value = true
      try {
        const r = await nodeService.getVersions(id)
        if (r.success) {
          // `older` walks back toward the origin, nearest first; reversed it
          // reads oldest → newest, and the head closes the succession.
          versions.value = [...(r.older || []).slice().reverse(), r.head].filter(Boolean)
        }
      } catch (_) { versions.value = [] } finally { loading.value = false }
    }

    const toggleHistory = async () => {
      if (!history.value) {
        // Entering history closes the sitting: the chain shows what is
        // actually on it.
        await run(version)
        history.value = true
        await loadVersions()
      } else {
        history.value = false
        leaveVersion()
        loadNotes(true)
      }
    }

    // ── the lifecycle ────────────────────────────────────────
    const schedule = () => {
      clearTimeout(timer)
      timer = setTimeout(() => run(autosave), AUTOSAVE_MS)
    }
    const onEdit = () => {
      if (viewing.value) return
      store.patchNote(tab, { title: title.value, body: body.value, stream: liveStream() })
      state.value = 'typing'
      schedule()
    }

    // THE AUTHORING CATCH (2026-10-31). One scope per SITTING with a note
    // (a new note, an opened one, a restore — each a fresh baseline: the
    // links already in it are not new); an open version is its own,
    // read-only scope. The owner authors here, so the duplicate check asks
    // as the acting entity.
    const sitting = ref(0)
    const padScope = () => (viewing.value ? `v${viewing.value.id}` : `s${sitting.value}`)
    const insertAtBodyCaret = (t) => {
      const el = bodyEl.value
      const v = body.value || ''
      const s = el ? el.selectionStart : v.length
      const e = el ? el.selectionEnd : v.length
      body.value = v.slice(0, s) + t + v.slice(e)
      onEdit()
      nextTick(() => { if (el) { const at = s + t.length; el.setSelectionRange(at, at) } })
    }
    const catcher = useLinkCatch({
      scope: padScope,
      text: () => body.value || '',
      setText: (next, k, caret) => {
        if (k !== padScope() || viewing.value) return
        body.value = next
        onEdit()
        nextTick(() => { const el = bodyEl.value; if (el && caret != null) { el.focus(); el.setSelectionRange(caret, caret) } })
      },
      author: () => tab.authorEntityId || auth.entityId || null,
      labelIds: () => tab.labelIds,
      insertAtCaret: insertAtBodyCaret
    })
    const onPaste = (e) => { if (!viewing.value) catcher.onPaste(e) }
    const carriesFiles = (e) => [...(e.dataTransfer?.types || [])].includes('Files')
    const onDragOver = (e) => { if (carriesFiles(e)) e.preventDefault() }
    const onDrop = (e) => {
      if (!carriesFiles(e)) return
      e.preventDefault()
      if (viewing.value) return
      catcher.catchFiles(e.dataTransfer.files, e.target.value.slice(0, e.target.selectionStart ?? 0))
    }

    const mintOrigin = async () => {
      const n = tab.note
      if (!hasWork.value || n.nodeId) return null
      state.value = 'saving'
      const sent = n.body || ''
      const stream = liveStream()
      if (stream) {
        await typing.seal(stream, sent)
        // typed on while the blocks went out: this pause was not the end,
        // and the autosave its keystrokes re-armed takes the mint
        if (tab.note !== n || (n.body || '') !== sent) { state.value = 'typing'; return null }
      }
      const sentLabels = [...tab.labelIds]
      const r = await uploadCapture(new Blob([sent], { type: 'text/markdown' }), fileNameOf(n), 'notepad', { tab, ...typing.saveFields(stream) })
      const node = r.nodes?.[0]
      if (!r.success || !node) {
        state.value = 'error'
        failWith(r.error || r.errors?.[0], 'capture.notepad.saveFailed')
        return null
      }
      if (stream) typing.retire(stream, node.path, sent)
      // the body sent is what the version holds — text typed while the
      // upload was in flight is still unsaved
      store.patchNote(tab, { nodeId: node.id, nodePath: node.path || null, savedTitle: n.title, savedBody: sent, stream: null })
      lastDraftBody = sent
      worn = new Set(sentLabels)
      await wear(node.id)
      state.value = 'saved'
      failure.value = null
      recordAct('CREATE_NOTE', node, fileNameOf(n))
      props.report([node], 'edit_note', !!r.labeling)
      loadNotes(true)
      return node
    }

    const autosave = async () => {
      if (viewing.value) return
      const n = tab.note
      if (!n.nodeId) { await mintOrigin(); return }
      if (n.body === lastDraftBody) { state.value = 'saved'; return }
      state.value = 'saving'
      try {
        const r = await nodeService.saveDraft(n.nodeId, { content: n.body })
        if (r.success) { lastDraftBody = n.body; state.value = 'draft'; failure.value = null } else { state.value = 'error'; failWith(r, 'capture.notepad.draftFailed') }
      } catch (e) {
        state.value = 'error'
        failWith(e, 'capture.notepad.draftFailed')
      }
    }

    // A VERSION: the sitting's result, minted once. No-op unless the note
    // moved since the last version (the server would happily mint an
    // identical file otherwise).
    const version = async () => {
      clearTimeout(timer)
      const n = tab.note
      if (!n.nodeId) { await mintOrigin(); return }
      if (!dirty.value) return
      state.value = 'saving'
      try {
        const sent = n.body
        const sentTitle = n.title
        const sentName = fileNameOf(n)
        const stream = liveStream()
        if (stream) await typing.seal(stream, sent)
        const r = await nodeService.update(n.nodeId, { content: sent, filename: sentName, ...typing.saveFields(stream) })
        if (r.success && r.node) {
          if (stream) typing.retire(stream, r.node.path, sent)
          store.patchNote(tab, { nodeId: r.node.id, nodePath: r.node.path || null, savedTitle: sentTitle, savedBody: sent, stream: null })
          lastDraftBody = sent
          worn = new Set()
          await wear(r.node.id)
          state.value = 'saved'
          failure.value = null
          recordAct('VERSION_NOTE', r.node, sentName)
          props.report([r.node], 'history')
          if (history.value) loadVersions()
          else loadNotes(true)
        } else {
          state.value = 'error'
          failWith(r, 'capture.notepad.versionFailed')
        }
      } catch (e) {
        state.value = 'error'
        failWith(e, 'capture.notepad.versionFailed')
      }
    }

    // POST: the text moves into a fresh draft of the post window, with its
    // references and the author and labels chosen here. A note already saved
    // stays among the notes; one never saved leaves with its typing stream.
    const toPost = async () => {
      if (!body.value.trim() || posting.value) return
      posting.value = true
      clearTimeout(timer)
      await chain // a save in flight finishes first
      if (tab.note.nodeId) await run(version)
      if (tab.note.nodeId && dirty.value) { posting.value = false; return } // it did not save
      const text = tab.note.body
      const title = tab.note.title.trim()
      const seen = new Set()
      const references = []
      for (const r of extractPathosRefs(text).refs) {
        if (seen.has(r.address)) continue
        seen.add(r.address)
        references.push({
          address: r.address,
          primary: r.label || `${r.prefix}/${r.hash.slice(0, 8)}…`,
          // the draft's display stamps are auto|micro|mini; the parser calls
          // the '!' sigil 'embed'
          display: r.display === 'embed' ? 'mini' : r.display
        })
      }
      const field = bodyField()
      const stream = tab.note.nodeId ? null : (liveStream() || tab.note.stream || null)
      const maker = useMakerStore()
      maker.load()
      const d = maker.addDraft()
      maker.patchDraft(d.id, {
        typingStream: stream,
        content: title ? `# ${title}\n\n${text}` : text,
        authorEntityId: tab.authorEntityId,
        labelIds: [...tab.labelIds],
        labels: tab.labels.map(l => ({ ...l })),
        references
      })
      // the emptied box lets go of the stream once the draft's editor has
      // had its chance to take it
      if (stream) setTimeout(() => { if (typing.streamOf(field) === stream) typing.forget(field) }, 1500)
      try {
        useNavStore().recordAction('NOTE_TO_POST', {
          targetType: 'window', targetId: null, targetLabel: (title || stripPathosRefs(text).trim().split('\n')[0] || 'note').slice(0, 60)
        })
      } catch (_) { /* cosmetic */ }
      store.resetNote(tab)
      store.removeTab(tab.id)
      if (store.isOpen) store.minimize()
      maker.open()
    }

    const openNote = async (n) => {
      if (!n?.id || n.id === tab.note.nodeId) return
      const there = store.tabs.find(x => x.note.nodeId === n.id)
      if (there) { store.setActive(there.id); return }
      await run(version)
      if (dirty.value) return // it did not save: the note on screen stays
      leaveVersion()
      let node = n
      try {
        const r = await nodeService.get(n.id)
        if (r.success && r.node) node = r.node
      } catch (_) { /* the row's excerpt is the fallback */ }
      const t = titleOf(node)
      const b = node.file?.text || ''
      // The head may carry an in-flight draft from an earlier sitting — the
      // body the owner last typed, not yet versioned.
      let draftBody = null
      try {
        const d = await nodeService.getDraft(node.id)
        if (d.success && d.draft && typeof d.draft.content === 'string') draftBody = d.draft.content
      } catch (_) { /* no draft */ }
      // typed while the other note was on its way: that text is kept first
      if (dirty.value) await run(version)
      if (dirty.value) return
      forgetTyping()
      store.resetNote(tab)
      store.patchNote(tab, { nodeId: node.id, nodePath: node.path || null, title: t, body: draftBody ?? b, savedTitle: t, savedBody: b })
      title.value = t
      body.value = draftBody ?? b
      sitting.value++
      lastDraftBody = draftBody ?? b
      // another note: the header starts over, without this one's labels
      store.patchTab(tab, { labels: [], labelIds: [], seed: tab.seed + 1 })
      worn = new Set()
      preview.value = false
      state.value = 'saved'
      failure.value = null
      history.value = false
    }

    const viewVersion = (v, i) => {
      if (!v) return
      if (v.id === tab.note.nodeId) { leaveVersion(); return }
      viewing.value = v
      viewingIndex.value = i + 1
      title.value = titleOf(v)
      body.value = v.file?.text || ''
    }
    const leaveVersion = () => {
      if (!viewing.value) return
      viewing.value = null
      title.value = tab.note.title
      body.value = tab.note.body
    }
    const restoreVersion = async () => {
      const v = viewing.value
      if (!v) return
      const t = titleOf(v)
      const b = v.file?.text || ''
      viewing.value = null
      store.patchNote(tab, { title: t, body: b })
      title.value = t
      body.value = b
      sitting.value++
      await run(version)
    }

    // Leaving the face (the tab or the window closed, the window minimized)
    // ends the sitting: the version mints on the way out. The tab keeps the
    // note, so the face comes back on it.
    onMounted(async () => {
      keptBodyEl = bodyEl.value
      loadNotes(true)
      if (!tab.note.nodeId && hasWork.value) schedule()
      // a note kept on this device from before its head's address was kept
      // beside it: the edit needs the version it edits
      if (tab.note.nodeId && !tab.note.nodePath) {
        try {
          const id = tab.note.nodeId
          const r = await nodeService.get(id)
          if (r.success && r.node?.path && tab.note.nodeId === id) store.patchNote(tab, { nodePath: r.node.path })
        } catch (_) { /* the edit goes untraced rather than misnamed */ }
        await nextTick()
      }
      // the device's draft gets its stream back (§ 9.3)
      if (tab.note.stream && bodyEl.value) typing.adopt(bodyEl.value, tab.note.stream)
    })
    onBeforeUnmount(() => {
      clearTimeout(timer)
      run(version)
    })

    watch(() => tab.note.nodeId, (id) => { if (!id) history.value = false })
    // another tab may have saved a note meanwhile
    watch(() => props.active, (on) => { if (on && !history.value) loadNotes(true) })

    return {
      note,
      dirty,
      hasWork,
      preview,
      posting,
      run,
      toPost,
      onDragOver,
      onDrop,
      bodyEl,
      gridEl,
      title,
      body,
      stateText,
      stateTitle,
      history,
      notes,
      total,
      loading,
      versions,
      viewing,
      viewingIndex,
      onEdit,
      onPaste,
      catcher,
      version,
      toggleHistory,
      openNote,
      viewVersion,
      leaveVersion,
      restoreVersion,
      onScroll,
      titleOf,
      excerptOf,
      whenOf
    }
  }
})
</script>

<style lang="scss" scoped>
.pad {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 0;
  flex: 1;
}
.pad__head {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}
.pad__title {
  flex: 1;
  min-width: 0;
  height: 30px;
  padding: 0 10px;
  border: 1px solid var(--dock-rule, var(--teal-7));
  border-radius: 4px;
  background: var(--paper-card);
  color: var(--ink-1);
  font-size: 0.8em;
  letter-spacing: 0.04em;
  outline: none;
  &:focus { border-color: var(--dock-rule-strong, var(--teal-9)); }
  &:read-only { background: var(--dock-well, var(--teal-1)); }
}
.pad__state {
  font-size: 0.62em;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--dock-ink-mute, var(--teal-4));
  white-space: nowrap;
}
.pad__tool {
  width: 30px;
  height: 30px;
  padding: 0;
  border-radius: 4px;
  border: 1px solid var(--dock-rule, var(--teal-7));
  background: var(--dock-well, var(--teal-1));
  color: var(--dock-ink, var(--teal-7));
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.12s, color 0.12s;
  &:hover:not(:disabled) { background: var(--paper-card); }
  &:disabled { opacity: 0.35; cursor: default; }
  &.is-on { background: var(--dock-ink, var(--teal-7)); color: #fff; }
}
.pad__mode {
  display: inline-flex;
  height: 30px;
  border: 1px solid var(--dock-rule, var(--teal-7));
  border-radius: 4px;
  overflow: hidden;
  flex-shrink: 0;
}
.pad__mode-btn {
  display: inline-flex;
  align-items: center;
  padding: 0 8px;
  border: 0;
  background: var(--dock-well, var(--teal-1));
  color: var(--dock-ink, var(--teal-7));
  cursor: pointer;
  &.is-on { background: var(--dock-ink, var(--teal-7)); color: #fff; }
}
// the box (or its preview) fills the well, and its two plates stand in the
// bottom-right corner
.pad__well {
  position: relative;
  flex: 3 1 0;
  min-height: 120px;
  display: flex;
}
.pad__plates {
  position: absolute;
  right: 8px;
  bottom: 8px;
  display: flex;
  gap: 6px;
  max-width: calc(100% - 16px);
}
.pad__plate {
  padding: 2px 10px;
  min-height: 0;
  border: 1px solid var(--dock-ink, var(--teal-7));
  border-radius: 4px;
  background: var(--dock-ink, var(--teal-7));
  color: #fff;
  font-family: var(--font-display);
  font-size: 0.66em;
  font-weight: 400;
  white-space: nowrap;
  transition: background 0.12s, color 0.12s;
  &:hover { background: #fff; color: var(--dock-ink, var(--teal-7)); }
  :deep(.q-icon) { font-size: 13px; }
}
.pad__preview {
  overflow-y: auto;
  :deep(h1) { font-size: 1.45em; margin: 0 0 0.35em; }
  :deep(h2) { font-size: 1.28em; margin: 0.5em 0 0.3em; }
  :deep(h3) { font-size: 1.12em; margin: 0.45em 0 0.25em; }
  :deep(h4), :deep(h5), :deep(h6) { font-size: 1em; margin: 0.4em 0 0.2em; }
  :deep(p) { margin: 0 0 0.6em; }
  :deep(ul), :deep(ol) { margin: 0 0 0.6em; padding-left: 1.4em; }
}
.pad__preview-empty { color: var(--dock-ink-mute, var(--teal-4)); }
.pad__body {
  flex: 1;
  min-width: 0;
  min-height: 0;
  width: 100%;
  resize: none;
  padding: 10px 12px 40px; // the last line scrolls clear of the plates
  border: 1px solid var(--dock-rule, var(--teal-7));
  border-radius: var(--radius-md);
  background: var(--paper-card);
  color: var(--ink-1);
  font-size: 0.8em;
  line-height: 1.5;
  outline: none;
  &:focus { border-color: var(--dock-rule-strong, var(--teal-9)); }
  &:read-only:not(.pad__preview) { background: var(--dock-well, var(--teal-1)); }
}
.pad__viewing {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  font-size: 0.7em;
  color: var(--dock-ink, var(--teal-7));
}
.pad__link {
  padding: 0;
  border: 0;
  background: none;
  color: var(--dock-rule-strong, var(--teal-9));
  text-decoration: underline;
  cursor: pointer;
  font: inherit;
}
.pad__grid-head {
  display: flex;
  align-items: baseline;
  gap: 8px;
  flex-shrink: 0;
}
.pad__grid-label {
  font-size: 0.66em;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--dock-ink, var(--teal-7));
}
.pad__grid-count {
  font-size: 0.62em;
  color: var(--dock-ink-mute, var(--teal-4));
}
// THE GRID — the owner's notes as tiles; in HISTORY it CHANGES COLOUR (the
// ask): the pale well deepens to the family's teal-2 wash and the tiles'
// rims follow, so the same grid plainly shows a different list.
.pad__grid {
  flex: 2 1 0;
  min-height: 90px;
  overflow-y: auto;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  grid-auto-rows: max-content;
  gap: 8px;
  padding: 8px;
  border-radius: var(--radius-md);
  border: 1px solid var(--dock-rule, var(--teal-7));
  background: var(--dock-well, var(--teal-1));
  transition: background 0.2s, border-color 0.2s;
  position: relative;
}
.is-history .pad__grid {
  background: color-mix(in srgb, var(--teal-4, #4db6ac) 38%, var(--dock-well, var(--teal-1)));
  border-color: var(--dock-rule-strong, var(--teal-9));
}
.pad__cell {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 8px 9px;
  min-height: 74px;
  text-align: left;
  border: 1px solid var(--dock-rule, var(--teal-7));
  border-radius: 6px;
  background: var(--paper-card);
  color: var(--ink-1);
  cursor: pointer;
  transition: background 0.12s, border-color 0.12s, box-shadow 0.12s;
  &:hover { border-color: var(--dock-rule-strong, var(--teal-9)); }
  &.is-current { box-shadow: inset 0 2px 0 var(--dock-ink, var(--teal-7)); }
  &.is-viewing { background: var(--teal-1); border-color: var(--dock-rule-strong, var(--teal-9)); }
}
.pad__cell-n {
  font-size: 0.6em;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--dock-rule-strong, var(--teal-9));
}
.pad__cell-title {
  font-size: 0.76em;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pad__cell-excerpt {
  font-size: 0.68em;
  line-height: 1.35;
  color: var(--ink-soft);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.pad__cell-when {
  margin-top: auto;
  font-size: 0.6em;
  color: var(--dock-ink-mute, var(--teal-4));
}
.pad__empty {
  grid-column: 1 / -1;
  margin: 0;
  padding: 10px;
  font-size: 0.72em;
  color: var(--dock-ink-mute, var(--teal-4));
}
.pad__spin {
  grid-column: 1 / -1;
  justify-self: center;
  color: var(--dock-ink, var(--teal-7));
}
</style>
