<template>
  <!-- The post maker's editor surface — ONE component rendered both by
       MakerDock (inside its tab chrome) and embedded in the comment panes
       of the post/node viewers. Reads/writes the maker store draft, so an
       embed and the dock tab are the same in-progress work: closing the
       embed parks the draft as a footer tab, restoring the dock resumes it. -->
  <div v-if="draft" class="maker-surface" :class="{ 'is-embed': embed }">

    <!-- Comment-target banner — shown whenever this draft belongs to a
         parent element. The chip navigates to the parent; when the parent
         is itself a comment it opens the ROOT post and unravels the
         thread down to it. -->
    <div v-if="draft.parent" class="maker-surface__parent">
      <q-icon name="reply" size="14px" class="maker-surface__parent-icon" />
      <span>
        <i18n-t keypath="maker.surface.asComment" scope="global">
          <template #act><strong>{{ $t('maker.surface.commentOn') }}</strong></template>
        </i18n-t>
      </span>
      <button type="button" class="parent-chip" :title="parentTitle" @click="openParent">
        <q-icon :name="parentIcon" size="12px" class="q-mr-xs" />
        <span class="parent-chip__label">{{ parentLabel }}</span>
        <span class="parent-chip__hash mono">{{ shortParentHash }}</span>
      </button>
      <span class="maker-surface__parent-note">
        {{ $t('maker.surface.replyNote') }}
      </span>
    </div>

    <div class="maker-surface__body" :class="{ 'no-refs': !!draft.parent }">
      <section class="maker-surface__editor">
        <MakerHeader
          :key="draft.id"
          :type-id="2"
          :canonic-labels="canonicLabels"
          :compact="embed"
          :dense="!embed"
          :initial-author-id="draft.authorEntityId"
          :initial-labels="draft.labels"
          @update:author-entity-id="patch({ authorEntityId: $event })"
          @update:label-ids="patch({ labelIds: $event })"
          @update:user-labels="patch({ labels: $event })"
        >
          <template v-if="!draft.parent" #title>
            <!-- A placeholder, not a floating label: Quasar's label floats
                 inside the control and forces it to 40px. -->
            <q-input
              :model-value="titleShown" :dark="false" outlined dense
              :class="{ 'is-auto-title': titleShown && !draft.title }"
              data-typing-surface="FIELD"
              data-typing-field="post-title"
              :placeholder="$t('maker.surface.titlePlaceholder')"
              :aria-label="$t('maker.header.title')"
              @update:model-value="onTitle"
              @blur="titleTyping = false"
            />
          </template>
        </MakerHeader>

        <!-- THE EDITOR IS ONE PANE SINCE 2026-09-26 (user ask): the `live`
             layout renders the draft block by block and opens the block
             under the caret as its source, the `raw` layout is the bare
             source — the writer's standing choice (localStorage), so no
             `initial-mode` is stated here; embeds and phones no longer need
             the 'edit' fallback a split pane forced on them. -->
        <!-- THE TYPING TRACE (docs/concepts/typing.md § 9.3): ONE editor
             element per draft (`:key`), so each draft's body is its own
             field and its own stream; the stream id is kept beside the
             draft on the device and handed back to the field after a
             reload (`adoptStream`). New text: no data-typing-editing. -->
        <NoteEditor
          :key="draft.id"
          ref="editorRef"
          class="maker-surface__note"
          :data-typing-surface="draft.parent ? 'COMMENT' : 'POST'"
          :data-typing-field="draft.parent ? 'comment-body' : 'post-body'"
          :model-value="draft.content"
          :show-save="false"
          :height="embed ? '200px' : '100%'"
          @update:model-value="onBody"
          @insert-skeleton="addDraftGrid"
          @paste.capture="onEditorPaste"
        />

        <!-- ⭐ THE AUTHORING CATCH (2026-10-31, user asks: the uploader's
             teal link frame "when they're either writing a note or a post
             … visible and glowing only when a new link is recognized" +
             "if i paste a picture or a file on a post, it should recognize
             it and help me prompt the addition of it into my pathchain (if
             it is not duplicated)"). `LinkCatchList` + `useLinkCatch`: a
             NEW link (pasted, or typed and finished) or a pasted file
             glows with Add; one the draft's AUTHOR already holds shows
             calm with Use it — asked as the author the header picked. The
             URL, or the file's `⟪…⟫` mark at the caret, becomes the node's
             nano pill in the body. -->
        <LinkCatchList
          :catches="catcher.catches.value"
          @add="catcher.add" @use="catcher.use" @dismiss="catcher.dismiss"
        />

        <!-- Skeletons-to-be (skeletons plan phase 3, D10): the grids the
             Table/skeleton button dropped in, editable right here, each
             minting the moment every key is set — then the body's
             placeholder token becomes the live mini ref and the grid
             leaves this band for the preview. -->
        <div v-if="draftGrids.length" class="maker-surface__grids">
          <div class="maker-surface__grids-label">
            {{ $t('maker.surface.skeletons') }}
            <span class="mono">{{ draftGrids.length }}</span>
            <span class="maker-surface__grids-hint">{{ $t('maker.surface.skeletonsHint') }}</span>
          </div>
          <DraftSkeletonGrid
            v-for="g in draftGrids"
            :key="g.id"
            :grid="g"
            :title-hint="autoTitle"
            @update:grid="patchGrid"
            @minted="onMinted"
            @discard="discardGrid(g.id)"
          />
        </div>

        <footer class="maker-surface__foot">
          <!-- One line of hint, the full doctrine behind the help glyph —
               the instructions must never crowd the writing room (#675). -->
          <span class="maker-surface__hint" :class="{ 'is-blocking': hasUnminted }">
            {{ hasUnminted
              ? $t('maker.surface.unsetKeys')
              : (draft.parent
                ? $t('maker.surface.commentHint')
                : $t('maker.surface.postHint')) }}
          </span>
          <q-icon v-if="!draft.parent" name="help_outline" size="14px" class="maker-surface__help">
            <q-tooltip class="maker-surface__help-tip" max-width="340px" :delay="150">
              {{ $t('maker.surface.help') }}
            </q-tooltip>
          </q-icon>
          <q-space />
          <span v-if="errorMsg" class="maker-surface__msg text-negative">{{ errorMsg }}</span>
          <span v-if="successMsg" class="maker-surface__msg text-positive">{{ successMsg }}</span>
          <q-btn
            v-if="embed"
            flat dense no-caps size="sm" :label="$t('common.action.close')"
            :title="$t('maker.surface.closeTip')"
            @click="$emit('close')"
          />
          <!-- THE POST BUTTON (2026-08-26, user ask) — it wears the FEED
               CARD'S OWN POST PLATE now, `.post-square__foot
               .post-square__chip`: MicroChip chrome (hairline rim, 4px
               corners, a 4% ink wash) lettered in the display face. It was
               a filled `color="primary"` button, i.e. the runtime brand
               violet, which is the one saturated object in a window whose
               every other surface is cream, paper and hairline — and the
               control that PUBLISHES a post now states itself in the
               language the published post will be read in. No `color`
               prop: the plate paints itself, and Quasar's `bg-primary`
               carries an `!important` that a class cannot outrank. -->
          <q-btn
            unelevated dense no-caps size="sm"
            class="maker-surface__post"
            :icon="draft.parent ? 'send' : 'add'"
            :label="draft.parent ? $t('maker.surface.postComment') : $t('maker.surface.post')"
            :loading="posting"
            :disable="!draft.content || !draft.content.trim() || hasUnminted"
            @click="submit"
          />
        </footer>
      </section>

      <!-- Comment drafts carry no staged-reference panel: a comment's
           ancestry lives on its skeleton (PARENT slot + the parent's
           COMMENTS path), and nothing may surface reference rows in the
           comment pane before the comment exists. -->
      <aside v-if="!draft.parent" class="maker-surface__refs">
        <RefBrowser
          :references="draft.references"
          @update:references="patch({ references: $event })"
          @invoke="invokeRef"
        />
      </aside>
    </div>

    <!-- Access doctrine: fresh posts pass through the access tree before
         publishing (comments inherit their parent's audience instead). -->
    <AccessTreeDialog
      v-model="accessOpen"
      :content="pendingBody"
      :title="autoTitle"
      @confirm="doPost"
      @cancel="posting = false"
    />
  </div>
</template>

<script>
import { defineComponent, ref, computed, onMounted, watch } from 'vue'
import { isGhostSession } from 'src/utils/session'
import { useRouter } from 'vue-router'
import MakerHeader from './MakerHeader.vue'
import RefBrowser from './RefBrowser.vue'
import AccessTreeDialog from './AccessTreeDialog.vue'
import NoteEditor from 'src/components/nodes/NoteEditor.vue'
import DraftSkeletonGrid from './DraftSkeletonGrid.vue'
import LinkCatchList from 'src/components/shared/LinkCatchList.vue'
import { useLinkCatch } from 'src/composables/useLinkCatch'
import { useMakerStore, draftTitle } from 'src/stores/maker'
import { useNavStore } from 'src/stores/navigation'
import { postService } from 'src/services/post.service'
import { nodeService } from 'src/services/node.service'
import { skeletonService } from 'src/services/skeleton.service'
import { labelService } from 'src/services/label.service'
import { refService } from 'src/services/ref.service'
import { gotoCommentThread } from 'src/utils/threadNav'
import { useTypingRecorder } from 'src/composables/useTypingRecorder'
import { errorText, kindWord, t } from 'src/i18n'

const PARENT_ICONS = { post: 'article', comment: 'chat_bubble_outline', node: 'adjust', skeleton: 'sym_o_mitre', path: 'route', label: 'label', link: 'link' } // i18n-ok

export default defineComponent({
  name: 'PostMakerSurface',
  components: { MakerHeader, RefBrowser, AccessTreeDialog, NoteEditor, DraftSkeletonGrid, LinkCatchList },
  props: {
    draftId: { type: String, default: null },
    // Embedded density: compact header, fixed-height editor, Close button.
    embed: { type: Boolean, default: false }
  },
  emits: ['posted', 'close'],

  setup (props, { emit }) {
    const router = useRouter()
    const store = useMakerStore()
    store.load()

    const editorRef = ref(null)
    const posting = ref(false)
    // What went wrong, as a function that says it: the line follows a change of
    // language while it stands.
    const failure = ref(null)
    const errorMsg = computed(() => (failure.value ? failure.value() : ''))
    const failWith = (error, key) => {
      failure.value = () => errorText(error, { fallback: error?.message || t(key) })
    }
    const successMsg = ref('')

    const draft = computed(() => store.drafts.find(d => d.id === props.draftId) || null)

    const patch = (p) => {
      if (draft.value) store.patchDraft(draft.value.id, p)
    }

    // ── THE TYPING TRACE ─────────────────────────────────────────
    // The body's stream id rides the draft (`typingStream`), written with
    // every keystroke's patch; a remounted editor (a reload, a tab switch)
    // asks the recorder for that stream back. A stream the recorder no
    // longer knows simply opens anew at the next keystroke.
    const typing = useTypingRecorder()
    // the editor's own root (its `$el` is not it in a dev build)
    const editorEl = () => editorRef.value?.typingField?.() || null
    const onBody = (v) => {
      const stream = typing.streamOf(editorEl())
      patch(stream && stream !== draft.value?.typingStream ? { content: v, typingStream: stream } : { content: v })
    }
    watch(editorRef, () => {
      const el = editorEl()
      const kept = draft.value?.typingStream
      if (el && kept && typing.streamOf(el) !== kept) typing.adopt(el, kept)
    }, { flush: 'post' })
    // The stream a save names: the editor's live one, else the id the draft
    // kept (a body typed before a reload, or in the uploader's note box,
    // and posted without another keystroke — its blocks are in the log and
    // the save binds them by id; `seal` on a stream the recorder no longer
    // holds is a no-op).
    const streamToName = (d) => typing.streamOf(editorEl()) || d?.typingStream || null
    // The node whose bytes the save's body became: a post's CONTENT node,
    // else the post itself (the attach door resolves it).
    const savedRefOf = (r) => r?.contentNode?.path || (r?.post || r?.skeleton)?.path || null

    // THE AUTHORING CATCH (2026-10-31) — per draft; a file's mark goes in
    // at the editor's caret (NoteEditor.insertText, the ⟪skeleton⟫ token's
    // door).
    const draftOf = (id) => store.drafts.find(d => String(d.id) === String(id)) || null
    const catcher = useLinkCatch({
      scope: () => draft.value?.id,
      text: (id) => draftOf(id)?.content || '',
      setText: (next, id) => { if (draftOf(id)) store.patchDraft(draftOf(id).id, { content: next }) },
      author: (id) => draftOf(id)?.authorEntityId || null,
      labelIds: (id) => draftOf(id)?.labelIds || [],
      insertAtCaret: (t) => editorRef.value?.insertText(t),
      // 2026-12-02 (user ask): a caught link / picture lands as its MINI
      // viewer when it has one, and is staged as a reference on the draft
      // at once — the refs column shows it without a second click.
      miniWhenShowable: true,
      onRef: (r, c) => {
        const d = draftOf(c.scope)
        if (!d || d.parent) return
        const refs = d.references || []
        if (refs.some(x => x.address === r.address)) return
        store.patchDraft(d.id, { references: [...refs, r.display === 'mini' ? r : { address: r.address, primary: r.primary }] })
      }
    })
    const onEditorPaste = (e) => catcher.onPaste(e)

    // The reference's chosen preview tier → its sigil: mini forces the
    // full panel (![[…]]), micro forces the smallest chip (-[[…]]), auto
    // writes the bare ref and lets the reading surface decide (URL/media
    // nodes bloom, the rest stay chips).
    const sigilOf = (r) => (r.display === 'mini' ? '!' : r.display === 'micro' ? '-' : '')

    // Drop a [[pathos:…]] chip at the editor caret so a reference can be
    // invoked anywhere in the body, not just trail the post.
    const invokeRef = (r) => {
      const label = (r.primary || '').replace(/[[\]|]/g, '').trim()
      const chip = label
        ? `${sigilOf(r)}[[pathos:${r.address}|${label}]]`
        : `${sigilOf(r)}[[pathos:${r.address}]]`
      editorRef.value?.insertText(chip)
    }

    // ── Skeletons-to-be (skeletons plan phase 3, D10) ─────────────
    // The Table/skeleton button drops a 2-key draft grid into the draft
    // and a placeholder token at the caret. The grid mints itself the
    // moment every key is set; `onMinted` swaps the token for the live
    // mini ref, stages the reference (mini tier) and retires the grid.
    const tokenOf = (id) => `⟪skeleton:${id}⟫`
    const draftGrids = computed(() => draft.value?.grids || [])
    const hasUnminted = computed(() => draftGrids.value.length > 0)
    const addDraftGrid = () => {
      if (!draft.value) return
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
      const grid = { id, keys: [null, null], cells: ['', ''], axis: 'col' }
      patch({ grids: [...draftGrids.value, grid] })
      editorRef.value?.insertText(tokenOf(id))
      // THE SUB-STACK (2026-09-06 PM): "Drafted a skeleton" — the grid is
      // in the body now; the mint below is the act that puts it on the chain.
      try { useNavStore().recordAction('SKELETON_DRAFT', { targetType: 'window', targetId: null, targetLabel: 'draft grid' }) } catch (_) { /* cosmetic */ }
    }
    const patchGrid = (g) => {
      patch({ grids: draftGrids.value.map(x => (x.id === g.id ? g : x)) })
    }
    const discardGrid = (id) => {
      const d = draft.value
      if (!d) return
      patch({
        grids: draftGrids.value.filter(x => x.id !== id),
        content: (d.content || '').split(tokenOf(id)).join('')
      })
    }
    const onMinted = ({ id, skeletonId, hash, name }) => {
      const d = draft.value
      if (!d) return
      // THE SUB-STACK (2026-09-06 PM): the grid's keys are all set and a
      // real schema + instance exist — "Created schema", targeting it.
      try {
        useNavStore().recordAction('SKELETON_CREATE', {
          targetType: 'skeleton', targetId: skeletonId ?? null, targetLabel: name || 'skeleton', targetPath: hash || null
        })
      } catch (_) { /* a mint must never fail because its log did */ }
      const label = (name || '').replace(/[[\]|]/g, '').trim()
      const chip = label ? `![[pathos:${hash}|${label}]]` : `![[pathos:${hash}]]`
      const token = tokenOf(id)
      const content = (d.content || '').includes(token)
        ? d.content.split(token).join(chip)
        : ((d.content || '').trimEnd() + '\n\n' + chip)
      const references = d.references.some(r => r.address === hash)
        ? d.references
        : [...d.references, { address: hash, primary: label, display: 'mini' }]
      patch({ content, references, grids: draftGrids.value.filter(x => x.id !== id) })
    }

    // Canonic chips: the backend attaches POST + provenance on submit —
    // ORIGINAL for fresh posts, COMMENT for comment drafts.
    const canonicLabels = ref([])
    onMounted(async () => {
      try {
        const r = await labelService.listLeaves()
        if (r.success) {
          const name = draft.value?.parent ? 'COMMENT' : 'ORIGINAL'
          const leaf = r.leaves.find(l => l.name === name && l.parent_name === 'POST')
          if (leaf) canonicLabels.value = [leaf]
        }
      } catch (_) { /* leaves empty */ }
    })

    // ── Parent chip ─────────────────────────────────────────
    const parentIcon = computed(() => PARENT_ICONS[draft.value?.parent?.kind] || 'article')
    const parentLabel = computed(() => {
      const p = draft.value?.parent
      if (!p) return ''
      return p.label || t('maker.surface.parent', { kind: kindWord(p.kind), id: p.id })
    })
    const parentTitle = computed(() => {
      const p = draft.value?.parent
      if (!p) return ''
      return p.kind === 'comment'
        ? t('maker.surface.openThread')
        : t('maker.surface.openParent', { kind: kindWord(p.kind), id: p.id })
    })
    const shortParentHash = computed(() => {
      const h = draft.value?.parent?.hash || ''
      return h ? h.slice(0, 10) + '…' : ''
    })

    const openParent = () => {
      const p = draft.value?.parent
      if (!p) return
      if (p.kind === 'comment') {
        gotoCommentThread(router, p.id)
      } else if (p.route) {
        router.push(p.route)
      }
    }

    // ── Submit — post vs comment, by draft.parent ───────────
    // Pair-path CONTENT is ONE markdown node — references live inline
    // as [[pathos:…]] chips. Staged references the author never
    // inserted are appended as a References list so nothing staged is
    // silently dropped. Comments skip this: their body is EXACTLY what
    // the author typed — the ancestry (which post/node/comment this
    // replies to) is skeleton data (PARENT slot, COMMENTS surround),
    // never text inside the content node.
    const buildBody = (d) => {
      let body = d.content
      if (!d.parent) {
        const missing = d.references.filter(x => !body.includes(x.address))
        if (missing.length) {
          // Each appended ref keeps its chosen preview tier. A chip rides
          // INSIDE a list item (the sigil after "- ", so the markdown list
          // marker and the display marker never collide); a MINI — the
          // player, the picture — stands on a line of its own, since a
          // bullet beside a player reads as a list of one (2026-09-28).
          const ref = (x) => {
            const label = (x.primary || '').replace(/[[\]|]/g, '').trim()
            return `${sigilOf(x)}[[pathos:${x.address}${label ? '|' + label : ''}]]`
          }
          const blocks = missing.filter(x => x.display === 'mini').map(ref)
          const chips = missing.filter(x => x.display !== 'mini').map(x => `- ${ref(x)}`)
          const parts = [...blocks, chips.join('\n')].filter(Boolean)
          body += '\n\n---\n\n**References**\n\n' + parts.join('\n\n')
        }
      }
      return body
    }

    // Access doctrine: fresh posts route through the access-tree dialog
    // first (choose the post's visibility + which owned references to
    // publish); comments post straight away and inherit their parent's
    // audience server-side.
    const accessOpen = ref(false)
    const pendingBody = ref('')

    const submit = async () => {
      const d = draft.value
      if (!d || posting.value) return
      failure.value = null
      if (!d.parent) {
        pendingBody.value = buildBody(d)
        // A hosted ghost has no audience to choose (free trial T6): what it
        // makes is read by the ghost and the Garage's admins (ruling R3), and
        // the API refuses any grant on it (40335). It posts straight away.
        if (isGhostSession()) { posting.value = true; return doPost({ public: false, publish: [] }) }
        posting.value = true // hold the button while the tree is open
        accessOpen.value = true
        return
      }
      posting.value = true
      try {
        // sealed on the exact body that is sent, then named
        const body = buildBody(d)
        const stream = streamToName(d)
        if (stream) await typing.seal(stream, body)
        const payload = { content: body, labelIds: d.labelIds, authorEntityId: d.authorEntityId, ...typing.saveFields(stream) }
        // node → its route; the skeleton family → the skeleton route; any
        // other element (path / label / link, 2026-10-07) → /refs/comment
        // by address — every one lands on the chain through the server's
        // holder rule.
        const k = d.parent.kind
        const r = k === 'node'
          ? await nodeService.commentOnNode(d.parent.id, payload)
          : (k === 'post' || k === 'comment' || k === 'skeleton')
              ? await skeletonService.commentOn(d.parent.id, payload)
              : await refService.commentOn(d.parent.address || `${k}s/${d.parent.hash}`, payload)
        if (stream && r?.success) typing.retire(stream, savedRefOf(r), body)
        finish(r, d)
      } catch (e) {
        failWith(e, 'common.error.unknown')
        posting.value = false
      }
    }

    // Called by the access tree's confirm with { public, publish }.
    const doPost = async (access) => {
      const d = draft.value
      if (!d) { posting.value = false; return }
      try {
        // `pendingBody` is the body as built when the access tree opened:
        // the stream is sealed on THAT string (staged references appended
        // by `buildBody` read as program-inserted text, which they are).
        const body = pendingBody.value
        const stream = streamToName(d)
        if (stream) await typing.seal(stream, body)
        const r = await postService.create({
          title: draftTitle(d),
          content: body,
          labelIds: d.labelIds,
          authorEntityId: d.authorEntityId,
          access,
          ...typing.saveFields(stream)
        })
        if (stream && r?.success) typing.retire(stream, savedRefOf(r), body)
        finish(r, d)
      } catch (e) {
        failWith(e, 'common.error.unknown')
        posting.value = false
      }
    }

    const finish = (r, d) => {
      if (r.success) {
        successMsg.value = t('maker.surface.posted')
        const id = d.id
        const parent = d.parent

        // ── THE SUB-STACK (2026-09-06) ────────────────────────────
        // Both doors land here — `doSubmit`'s comment and `doPost`'s new
        // post — so ONE hook records both, told apart by whether the draft
        // had a parent. The act goes onto the trail stop the user is
        // standing in, which is what makes the footer's wide tile able to
        // say "Commented" under the title of the thing commented on.
        try {
          const created = r.post || r.skeleton
          useNavStore().recordAction(parent ? 'COMMENT' : 'CREATE_POST', {
            targetType: parent ? parent.kind : 'post',
            targetId: parent ? parent.id : (created?.id ?? null),
            targetLabel: draftTitle(d) || (parent ? 'comment' : 'post'),
            targetPath: created?.path || null
          })
        } catch (_) { /* a post must never fail because its log did */ }
        store.notePosted(parent, r.post || r.skeleton)

        setTimeout(() => {
          store.removeDraft(id)
          successMsg.value = ''
          posting.value = false
          emit('posted', { created: r.post || r.skeleton, parent })
        }, 400)
      } else {
        failWith(r, 'maker.surface.failed')
        posting.value = false
      }
    }

    // ── THE TITLE FOLLOWS THE FIRST LINE until the author types one
    // (utils/bodyTitle.js). Emptying the field hands it back to the body, but
    // only once they leave it: refilling under the caret would fight them.
    const titleTyping = ref(false)
    const autoTitle = computed(() => draftTitle(draft.value))
    const titleShown = computed(() => draft.value?.title || (titleTyping.value ? '' : autoTitle.value))
    const onTitle = (v) => {
      titleTyping.value = true
      patch({ title: v || '' })
    }

    return {
      titleTyping,
      autoTitle,
      titleShown,
      onTitle,
      store,
      draft,
      patch,
      onBody,
      catcher,
      onEditorPaste,
      invokeRef,
      draftGrids,
      hasUnminted,
      addDraftGrid,
      patchGrid,
      discardGrid,
      onMinted,
      canonicLabels,
      editorRef,
      posting,
      errorMsg,
      successMsg,
      parentIcon,
      parentLabel,
      parentTitle,
      shortParentHash,
      openParent,
      submit,
      accessOpen,
      pendingBody,
      doPost
    }
  }
})
</script>

<style lang="scss" scoped>
.maker-surface {
  // ── THE WINDOW'S CONTRAST COLOUR (2026-08-26, user ask) — `--grey-6` ──
  //
  // Everything Quasar painted "primary" inside the post maker was the brand
  // VIOLET `#6C63FF`, and it is worth writing down where that tone lives,
  // because it is not where this codebase keeps colour: `quasar.variables
  // .scss` maps `$primary: $ink` (#2C3D4E), and `quasar.config.js`'s
  // `framework.config.brand` overwrites `--q-primary` on the body at boot.
  // The runtime brand wins, the SCSS value never reaches the screen, and
  // grepping the stylesheets for the violet finds NOTHING — it exists as one
  // JS string and arrives as a custom property. (Verified in the page, not
  // assumed: `--q-primary` reads `#6C63FF` on every node under the body.)
  //
  // Re-declaring the property here is therefore the whole mechanism, and it
  // is one line because custom properties INHERIT ACROSS COMPONENT
  // BOUNDARIES — scoped styles fence selectors, never inheritance. So this
  // repaints, in one place and in every window this surface is mounted in:
  //   · the editor's Live │ Raw layout switch — Edit │ Split │ Preview until
  //     2026-09-26 — and the open block's lit left rule (NoteEditor's
  //     `toggle-color="primary"` + `.live-field`'s `--q-primary` border; the component is shared with the node
  //     editor, which keeps the brand, as asked; the uploader stopped
  //     mounting NoteEditor with 2026-08-26's three-methods rework, and
  //     declares its own `--q-primary`, teal, at `.uploader-dock`);
  //   · every q-field's focus ring and floating label (title, ref search);
  //   · the ref browser's spinner.
  // The brand itself is untouched: the nav bar, chat, the dashboards and
  // every other window still wear the violet.
  //
  // ⚠ The two contrast surfaces this does NOT reach state it themselves,
  // because neither is painted by Quasar: the draft TABS (MakerDock's
  // `.dock-tab.is-active` lip, teal from the shared dock chrome) and the ref
  // browser's KIND BUTTONS (a per-kind tint set inline). Both wear this same
  // token — grep it across the maker family and move them together or not at
  // all.
  //
  // ⚠ THE TONE IS A DIAL, `--maker-contrast`, and it has moved twice since
  // this rule was written — `--grey-6` → `--blue-grey-8` → `--blue-grey-6`,
  // all on 2026-08-26. Two things that walk taught:
  //   · `--grey-6` is this platform's LINE ink, 2.8:1 against white — the
  //     contrast of a MARK. Everything this dial reaches is a FILL (a pressed
  //     pill, a lit lip, a toggle's selected face), so the tone had to come
  //     down the ramp to carry them, and "solid" was the operative word: no
  //     wash, no transparency, the tone as declared.
  //   · Naming a LEVEL here cost a four-file grep every time the ask moved.
  //     The dial is in `_tokens.scss`; the level it points at is that file's
  //     business, not this one's.
  --q-primary: var(--maker-contrast);

  display: flex;
  flex-direction: column;
  min-height: 0;
  flex: 1;
}

// a title taken from the body reads a step quieter than one typed by hand
.is-auto-title :deep(.q-field__native) { opacity: 0.72; }

// ── Comment-target banner ──
.maker-surface__parent {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  padding: 6px 10px;
  margin-bottom: 8px;
  font-size: 0.78em;
  color: var(--ink-1, #1f2a38);
  background: rgba(var(--coral-rgb, 235, 87, 87), 0.07);
  border: 1px solid rgba(var(--coral-rgb, 235, 87, 87), 0.25);
  border-radius: var(--radius-sm, 6px);
}
.maker-surface__parent-icon { color: var(--coral-deep, #d35f5f); }
.maker-surface__parent-note {
  color: var(--ink-mute, #8995a8);
  flex-basis: 100%;
  padding-left: 20px;
}
.parent-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 9px;
  background: #ffffff;
  border: 1px solid rgba(var(--coral-rgb, 235, 87, 87), 0.45);
  border-radius: 11px;
  color: var(--coral-deep, #d35f5f);
  font-family: inherit;
  font-size: 0.95em;
  cursor: pointer;
  transition: background 0.1s, border-color 0.1s;
  &:hover {
    background: rgba(var(--coral-rgb, 235, 87, 87), 0.10);
    border-color: var(--coral-deep, #d35f5f);
  }
  .parent-chip__hash { font-size: 0.82em; opacity: 0.7; }
}

// ── Body: editor left, references right (same shape as the dock) ──
// The refs browser cedes ground to the editor (#675 — "room to write"):
// it was minmax(280, 340), nearly half the half-screen dock.
.maker-surface__body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(230px, 290px);
  gap: 12px;
  flex: 1;
  min-height: 0;
}

// Comment drafts have no references column — the editor takes the row.
.maker-surface__body.no-refs,
.maker-surface.is-embed .maker-surface__body.no-refs {
  grid-template-columns: minmax(0, 1fr);
}

.maker-surface__editor {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  min-height: 0;
}

.maker-surface__note {
  flex: 1;
  min-height: 0;
}

.maker-surface__foot {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;

  // The hint is the only shrinkable piece — buttons keep their box even
  // when the editor column squeezes (embedded pane widths).
  .q-btn { flex-shrink: 0; }
}

// One line, ellipsized under pressure — the writing room wins (#675).
.maker-surface__hint {
  font-size: 0.72em;
  color: var(--ink-mute);
  line-height: 1.35;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
  flex: 0 1 auto;
}

.maker-surface__help {
  color: var(--ink-mute);
  cursor: help;
  flex-shrink: 0;
}

.maker-surface__msg { font-size: 0.78em; }

// ── THE POST PLATE (2026-08-26, user ask) ──
//
// The feed card's post button, copied dial for dial: MicroChip's rim
// (`rgba(ink, 0.18)`), wash (0.04), ink (0.78) and 4px corners, plus the
// override the card's foot lays over them — `--font-display` at 0.02em, the
// card's own face. `.post-square__foot .post-square__chip` is the source;
// if that plate moves, this moves with it.
//
// Why it is not the chip COMPONENT: MicroChip addresses an element that
// EXISTS (kind + hash + route), and this button's whole job is that the
// element does not exist yet. So the chrome is copied and the semantics are
// not — the same reason SlotRefPicker restates RefBrowser's pill row.
//
// The q-btn dials that have to be beaten are all single-class
// (`.q-btn--rectangle`'s 3px radius, `.q-btn--dense`'s padding, the 500
// weight): `.maker-surface__post` carries the scope attribute, so two
// simple selectors outrank them without `!important`.
.maker-surface__post {
  min-height: 0;
  padding: 3px 10px;
  // ⚠ SOLID `--maker-contrast` RIM since 2026-08-26's second ask — the card's
  // 18% wash is a hairline for a card in a column; this is the one control
  // that publishes, and its box is drawn. Fill and ink stay the card's.
  border: 1px solid var(--maker-contrast);
  border-radius: 4px;
  background: rgba(var(--ink-rgb), 0.04);
  color: rgba(var(--ink-rgb), 0.78);
  font-family: var(--font-display);
  font-size: 0.68em;
  font-weight: 400;
  letter-spacing: 0.02em;
  transition: background 0.12s, color 0.12s, border-color 0.12s;

  // Under the cursor it FILLS with the window's contrast tone rather than
  // taking the card's teal ink: the plate is the card's, the state is this
  // window's, and once that tone became solid the honest hover for a
  // publish control is the tone itself, not a wash of it.
  &:hover {
    background: var(--maker-contrast);
    border-color: var(--maker-contrast);
    color: #fff;
  }

  // Quasar's disabled state is a 0.6 opacity wash on the whole button; the
  // plate needs its rim to go with it or a dead control keeps a live edge.
  &.disabled { border-color: rgba(var(--ink-rgb), 0.18); }

  :deep(.q-icon) { font-size: 13px; }
}

// References card — sibling of the feed's detail panel.
.maker-surface__refs {
  min-height: 0;
  overflow-y: auto;
  background: var(--paper-card, #ffffff);
  // An INNER BORDER of the window (2026-08-26, third ask) — the refs card is
  // the biggest box inside the maker, and a 16% ink wash left it floating on
  // the coat while every line around it had gone blue-grey.
  border: 1px solid var(--maker-contrast);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-soft);
  padding: 10px 12px;

  scrollbar-width: thin;
  scrollbar-color: rgba(var(--ink-rgb), 0.3) transparent;
  &::-webkit-scrollbar       { width: 4px; }
  &::-webkit-scrollbar-track { background: transparent; }
  &::-webkit-scrollbar-thumb { background: rgba(var(--ink-rgb), 0.3); border-radius: 2px; }
}

// Embedded density — sits inside a viewer's comment pane on the white
// panel surface: tone the refs card down and cap its height so the
// composer doesn't swallow the whole pane.
.maker-surface.is-embed {
  .maker-surface__body {
    grid-template-columns: minmax(0, 1fr) minmax(220px, 280px);
    gap: 10px;
  }
  .maker-surface__refs { max-height: 320px; }
  .maker-surface__parent { margin-bottom: 6px; }
}

// The stacked layout, on a narrow screen or in a window whose edge was pulled
// in (2026-12-28: `creation-dock` is the window, _components.scss).
@mixin stacked {
  // Stacked = plain block flow, NOT a one-column grid: the editor's
  // vh min-height doesn't count into a grid row's intrinsic size, so the
  // refs row landed on top of the note's overflow. Block never does that.
  .maker-surface__body,
  .maker-surface.is-embed .maker-surface__body {
    display: block;
    overflow-y: auto;
  }
  .maker-surface__refs { margin-top: 12px; }
  .maker-surface__note { min-height: 200px; }
}
@media (max-width: 900px) { @include stacked; }
@container creation-dock (max-width: 580px) { @include stacked; }

// Phones (keep in sync with MOBILE_MQ in stores/windows.js): everything
// stacks vertically — title, pickers, editor, refs — and the editor is the
// piece that gets the room (#675). The hint would fight the buttons for a
// 375px row; the help tooltip carries the doctrine instead.
@media (max-width: 600px) {
  .maker-surface__note { min-height: 48vh; }
  .maker-surface__hint { display: none; }
}

// ── skeletons-to-be (phase 3) ────────────────────────────────────────
.maker-surface__grids {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 6px;
}
.maker-surface__grids-label {
  display: flex;
  align-items: baseline;
  gap: 6px;
  font-size: 0.68em;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--maker-deep, var(--indigo-8, #303f9f));
  .mono { opacity: 0.7; }
}
.maker-surface__grids-hint {
  text-transform: none;
  letter-spacing: 0;
  opacity: 0.7;
}
.maker-surface__hint.is-blocking { color: var(--coral-deep, #c05a4e); }
</style>
