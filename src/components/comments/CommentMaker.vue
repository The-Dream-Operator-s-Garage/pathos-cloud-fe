<template>
  <!-- ── THE COMMENT MAKER (2026-10-07, user ask: "develop a family of
       comment makers that is embeddable inside the place we're making the
       comment in. Use the available space of the comment section … A third
       window being opened that covers the content is not practical").

       ONE component, every place a comment is written — the side viewer's
       thread band, a comment card's reply, a feed card's foot, a flyout's
       foot, the post and node viewers' comment panes. It is a GUEST: it
       never opens the maker dock, never parks a dock tab, never floats; it
       lays itself out in the box its host gives it. A comment is the body,
       who publishes it and send — the title is blank by construction and the
       ancestry is chain data (PARENT slot + the parent's COMMENTS), so the
       post maker's title / labels / references / access chrome stays in the
       dock where posts are made.

       THE FAMILY = one anatomy, three fits (`variant`):
         · `fill`   — takes ALL of its host's height (flex column; the field
                      grows into it): the side viewer's band, a flyout.
         · `inline` — a few lines that grow with the text (to ~12): a reply
                      under a comment card, a viewer's comment pane.
         · `attach` — `inline` worn as a LIP of the element above it: no top
                      rim, square top corners, so it reads as part of that
                      card (a feed card's foot).
       Anatomy: the small MarkdownEditor, whose bar holds the TARGET
       (`↳ on «label»`, omitted with `hide-target` where the host already says
       it) and whose foot is the STRIP
       (publish-as pill · hint · Cancel · Comment). ⌘/Ctrl+Enter sends, Esc
       cancels. Unsent text survives a close, per parent, in this browser
       (localStorage — a convenience, never the record). -->
  <div
    class="comment-maker"
    :class="['comment-maker--' + variant, { 'is-busy': posting }]"
    @keydown="onKey"
  >
    <MarkdownEditor
      ref="editorRef"
      v-model="text"
      size="small"
      :fill="variant === 'fill'"
      :placeholder="placeholder"
      :disable="posting"
      :author-entity-id="authorEntityId"
      field-class="comment-maker__input"
      data-typing-surface="COMMENT" data-typing-field="comment-body"
    >
      <template v-if="!hideTarget && parent" #bar>
        <div class="comment-maker__target">
          <q-icon name="subdirectory_arrow_right" size="13px" />
          <span class="comment-maker__target-word">{{ $t('comments.maker.on') }}</span>
          <span class="comment-maker__target-label" :title="parent.label">{{ parent.label || targetWord }}</span>
        </div>
      </template>
      <template #foot>
        <div class="comment-maker__strip">
          <AuthorPicker v-model="authorEntityId" class="comment-maker__author" />
          <span class="comment-maker__hint">{{ error || $t('comments.maker.hint') }}</span>
          <span class="comment-maker__fill" />
          <button type="button" class="comment-maker__btn" :disabled="posting" @click="cancel">{{ $t('common.action.cancel') }}</button>
          <button
            type="button" class="comment-maker__btn comment-maker__btn--send"
            :disabled="posting || !text.trim() || waiting" @click="send"
          >
            <q-spinner v-if="posting" size="11px" />
            <q-icon v-else name="send" size="12px" />
            <span>{{ $t('comments.maker.send') }}</span>
          </button>
        </div>
      </template>
    </MarkdownEditor>
  </div>
</template>

<script>
import { defineComponent, ref, computed, watch, nextTick, onMounted } from 'vue'
import AuthorPicker from 'src/components/maker/AuthorPicker.vue'
import MarkdownEditor from 'src/components/editor/MarkdownEditor.vue'
import { submitComment, parentAddress } from 'src/utils/commentSubmit'
import { useTypingRecorder } from 'src/composables/useTypingRecorder'
import { t, kindText, kindWord, errorText } from 'src/i18n'

const KEY = 'pathos.commentDraft.'
const read = (k) => { try { return localStorage.getItem(KEY + k) || '' } catch (_) { return '' } }
const write = (k, v) => {
  try { if (v) localStorage.setItem(KEY + k, v); else localStorage.removeItem(KEY + k) } catch (_) { /* private mode */ }
}
// The draft's typing stream id, kept beside it on the device
// (docs/concepts/typing.md § 9.3): a comment written across two openings of
// the composer, or two page loads, is one stream.
const STREAM_KEY = 'pathos.commentStream.'
const readStream = (k) => { try { return localStorage.getItem(STREAM_KEY + k) || null } catch (_) { return null } }
const writeStream = (k, v) => {
  try { if (v) localStorage.setItem(STREAM_KEY + k, v); else localStorage.removeItem(STREAM_KEY + k) } catch (_) { /* private mode */ }
}
const NAMED = ['node', 'post', 'comment', 'skeleton', 'path', 'label', 'link']

export default defineComponent({
  name: 'CommentMaker',
  components: { AuthorPicker, MarkdownEditor },
  props: {
    // The element commented on: { kind, id, hash, address?, label? } —
    // kind ∈ post | comment | skeleton | node | path | label | link.
    parent: { type: Object, required: true },
    variant: { type: String, default: 'inline', validator: v => ['fill', 'inline', 'attach'].includes(v) },
    hideTarget: { type: Boolean, default: false },
    autofocus: { type: Boolean, default: true }
  },
  emits: ['posted', 'cancel'],
  setup (props, { emit }) {
    const draftKey = computed(() => parentAddress(props.parent) || (props.parent.kind + ':' + props.parent.id))
    const text = ref(read(draftKey.value))
    const authorEntityId = ref(null)
    const posting = ref(false)
    const failure = ref(null) // what the send threw
    const error = computed(() => {
      const e = failure.value
      if (!e) return ''
      return errorText(e, { area: 'comments', fallback: e.message || t(e.refused ? 'comments.maker.refused' : 'common.error.unknown') })
    })
    const editorRef = ref(null)
    // a pasted file that was neither added nor left out yet
    const waiting = computed(() => !!editorRef.value?.catching?.unplaced.value)

    const targetWord = computed(() => kindWord(NAMED.includes(props.parent?.kind) ? props.parent.kind : 'element'))
    const placeholder = computed(() => kindText('comments.maker.placeholder', props.parent?.kind))

    watch(text, (v) => {
      write(draftKey.value, v)
      const stream = typing.streamOf(typingEl())
      if (stream && stream !== readStream(draftKey.value)) writeStream(draftKey.value, stream)
    })
    // Another parent is another comment in the same box: the field lets go
    // of the stream typed so far (its blocks stay in the log, and the draft
    // keeps the id) and asks for the other draft's.
    watch(draftKey, (k) => {
      const stream = typing.streamOf(typingEl())
      if (stream) typing.drop(stream)
      text.value = read(k)
      failure.value = null
      adoptKept()
    })

    // THE TYPING TRACE (docs/concepts/typing.md § 9.3): the send seals the
    // field's stream on the exact string it sends, names it, and after a
    // success the composer goes back to new text. Closing the composer
    // keeps the draft, so it keeps the stream too: the next opening takes
    // it back (`adopt`), and the comment is still one stream.
    const typing = useTypingRecorder()
    let keptEl = null
    const typingEl = () => { keptEl = editorRef.value?.typingField?.() || keptEl; return keptEl }
    const adoptKept = () => {
      const kept = readStream(draftKey.value)
      if (!kept) return
      if (!text.value) { writeStream(draftKey.value, null); return }
      const el = typingEl()
      if (el && typing.streamOf(el) !== kept) typing.adopt(el, kept)
    }

    const send = async () => {
      const body = text.value.trim()
      if (!body || posting.value || waiting.value) return
      posting.value = true
      failure.value = null
      try {
        const content = text.value
        const el = typingEl()
        // the field's live stream, else the one the draft kept (a draft
        // restored and sent without another keystroke: its blocks are in
        // the log, and the save binds them by id)
        const stream = typing.streamOf(el) || readStream(draftKey.value)
        if (stream) await typing.seal(stream, content)
        const r = await submitComment(props.parent, { content, authorEntityId: authorEntityId.value, ...typing.saveFields(stream) })
        if (!r?.success) throw Object.assign(new Error(''), { refused: true, error: r?.error })
        if (stream) {
          typing.retire(stream, r.contentNode?.path || (r.skeleton || r.post)?.path || null, content)
          typing.forget(el)
          writeStream(draftKey.value, null)
        }
        text.value = ''
        write(draftKey.value, '')
        emit('posted', r.skeleton || r.post || null)
      } catch (e) {
        failure.value = e
      }
      posting.value = false
    }
    const cancel = () => { emit('cancel') }

    const onKey = (e) => {
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); send() } else if (e.key === 'Escape') { e.preventDefault(); cancel() }
    }

    onMounted(async () => {
      await nextTick()
      adoptKept()
      if (props.autofocus) editorRef.value?.focus()
    })

    return { text, authorEntityId, posting, error, waiting, editorRef, targetWord, placeholder, send, cancel, onKey }
  }
})
</script>

<style scoped lang="scss">
// The frame, the paper and the field are the editor's; a comment's own ink is
// the red of its card.
.comment-maker {
  --ed-tone: var(--red-10);
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  font-size: 13px;
  &.is-busy { opacity: 0.85; }
}

// FILL: the host's whole height.
.comment-maker--fill {
  flex: 1 1 auto;
  height: 100%;
}

// ATTACH: the lip of the element above — no top rim, square top corners.
.comment-maker--attach {
  .note-editor {
    border-top: 0;
    border-start-start-radius: 0;
    border-start-end-radius: 0;
  }
}

.comment-maker__target {
  flex: 1 1 60px;
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
  font-family: var(--font-display);
  font-size: 10.5px;
  letter-spacing: 0.02em;
}
.comment-maker__target-label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.comment-maker__strip {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  padding: 3px 4px;
  border-top: 1px solid var(--ed-rule);
  background: var(--ed-chrome);
}

.comment-maker__author {
  flex: 0 1 170px;
  min-width: 0;
}

.comment-maker__hint {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.74em;
  color: rgba(var(--ink-rgb), 0.5);
}

.comment-maker__fill { flex: 1 1 auto; }

.comment-maker__btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
  height: 22px;
  padding: 0 9px;
  border: 1px solid var(--ed-rule);
  border-radius: 4px;
  background: transparent;
  font-family: var(--font-display);
  font-size: 10.5px;
  letter-spacing: 0.02em;
  color: var(--ed-ink);
  cursor: pointer;
  &:hover:not(:disabled) { background: var(--ed-wash); }
  &:disabled { opacity: 0.5; cursor: default; }
}
.comment-maker__btn--send {
  border-color: var(--ed-ink);
  background: var(--ed-ink);
  color: var(--light-cream);
  &:hover:not(:disabled) { background: var(--red-9); }
}
</style>
