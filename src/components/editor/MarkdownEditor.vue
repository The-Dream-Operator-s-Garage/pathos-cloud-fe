<template>
  <!-- THE PLATFORM'S MARKDOWN EDITOR, in two sizes that share one frame, one
       palette and one behaviour.

         big    Live (the default): the document rendered block by block, the
                one under the caret open as its own source, in place. Press a
                block to open it, the room under the last to start a new one;
                Esc or a press elsewhere closes it. ↑ ↓ ← → at a block's edge
                walk to its neighbour; Backspace at its start and Delete at
                its end join it with one.
                Raw: the whole source in one mono field.
         small  Write: one field that grows with its text. Preview: the text
                rendered.

       The document is ONE string throughout: `splitBlocks` cuts it at the
       grammar's own boundaries and `joinBlocks` is its exact inverse, so the
       host always receives the markdown the Raw layout shows.

       What is pasted or typed is recognised (useLinkCatch) and every reference
       carries its selector: on itself where it is rendered, in the strip under
       the field where the text is source. -->
  <div
    ref="root"
    class="note-editor"
    :class="['layout--' + layout, 'note-editor--' + size, { 'is-fill': fill }]"
    :style="{ height: size === 'big' ? height : null, '--ed-tone': kind ? kindFor(kind).ink : null }"
    @paste="onPaste"
    @dragover="onDragOver"
    @drop="onDrop"
  >
    <!-- One row: the layout, the format, whatever the host adds, the counts.
         `mousedown.prevent` keeps the field focused while a button is pressed:
         a focus move would close the open block under the button's edit. -->
    <div class="note-bar" @mousedown="holdFocus">
      <q-btn-toggle
        v-model="layout"
        class="note-layout"
        dense unelevated no-caps
        toggle-color="transparent" color="transparent" text-color="transparent"
        :options="LAYOUTS[size]"
      >
        <template v-for="o in LAYOUTS[size]" :key="o.value" #[o.slot]>
          <q-icon :name="o.mark" size="13px" /><span class="note-layout__word">{{ $t(o.say) }}</span>
        </template>
      </q-btn-toggle>

      <div v-if="tools.length" class="format-bar" role="toolbar" :aria-label="$t('shared.editor.bar')">
        <button
          v-for="x in tools" :key="x.key"
          type="button" class="ed-tool" :class="{ 'is-first': x.first }"
          :title="x.title || $t(x.say)" :aria-label="x.title || $t(x.say)"
          @click="x.run"
        >
          <q-icon v-if="x.icon" :name="x.icon" size="14px" />
          <span v-else :class="'ed-tool__' + x.key">{{ x.glyph }}</span>
        </button>
      </div>

      <slot name="bar" />

      <div class="note-bar-right">
        <span v-if="layout === 'live'" class="text-dim note-count">
          {{ $t('nodes.editor.words', { count: wordCount }, wordCount) }} · {{ $t('nodes.editor.chars', { count: charCount }, charCount) }}
        </span>
        <q-btn
          v-if="showSave"
          unelevated dense no-caps
          class="ed-save"
          :label="$t('common.action.save')"
          icon="save"
          size="sm"
          :loading="saving"
          :disable="!dirty"
          @click="handleSave"
        />
      </div>
    </div>

    <div class="note-panes">
      <!-- RAW and WRITE: the source, bare -->
      <textarea
        v-if="layout === 'raw' || size === 'small'"
        v-show="layout !== 'preview'"
        ref="textareaRef"
        class="note-textarea"
        :class="[{ mono: layout === 'raw' }, fieldClass]"
        :value="localValue"
        :rows="size === 'small' ? rows : null"
        :placeholder="hint"
        :readonly="readonly"
        :disabled="disable"
        :spellcheck="size === 'small'"
        @keydown="onRawKeydown"
        @input="onRawInput"
      />

      <!-- PREVIEW -->
      <div v-if="layout === 'preview'" class="note-preview md-preview md-rendered">
        <MarkdownBody :text="localValue" ref-display="micro" :editable-refs="!readonly" @ref-tier="onDocTier" @ref-remove="onDocRemove" />
      </div>

      <!-- LIVE: rendered blocks, the open one as its source -->
      <div v-else-if="layout === 'live'" class="live-pane md-preview md-rendered">
        <template v-for="(b, i) in blocks" :key="b.id">
          <textarea
            v-if="i === active"
            class="live-field"
            :class="fieldClass"
            :value="b.text"
            rows="1"
            :placeholder="hint"
            spellcheck="false"
            @input="onFieldInput"
            @keydown="onFieldKeydown"
            @blur="onFieldBlur"
          />
          <div
            v-else-if="!isHiddenBlock(b)"
            class="live-block"
            :class="'live-block--' + b.type"
            @mousedown="onBlockDown(i, $event)"
          >
            <MarkdownBody
              :text="renderText(b)" ref-display="auto" :editable-refs="!readonly"
              @ref-tier="(n, tier) => onBlockRef(b.id, n, tier)" @ref-remove="(n) => onBlockRef(b.id, n, null)"
            />
          </div>
        </template>
        <!-- The room after the last block: press it to start a new one. -->
        <div class="live-tail" @mousedown.prevent="readonly || openTail()">
          <span v-if="active === null && !hasContent" class="live-tail__hint">{{ hint }}</span>
        </div>
      </div>

      <slot name="over" />
    </div>

    <RefStrip v-if="!readonly && stripText" :text="stripText" @tier="onStripRef" @remove="(n) => onStripRef(n, null)" />

    <LinkCatchList
      v-if="!readonly && catching"
      :catches="catching.catches.value"
      @add="catching.add" @use="catching.use" @undo="catching.undo" @dismiss="catching.dismiss"
    />

    <slot name="foot" />
  </div>
</template>

<script>
import { defineComponent, ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import MarkdownBody from 'src/components/shared/MarkdownBody.vue'
import LinkCatchList from 'src/components/shared/LinkCatchList.vue'
import RefStrip from './RefStrip.vue'
import { useLinkCatch } from 'src/composables/useLinkCatch'
import { locateRefs, setRefTier, removeRef, isOnlyRefs } from 'src/utils/pathosRefs'
import { kindFor } from 'src/utils/kinds'
import { t } from 'src/i18n'
import { registerTypingAdapter } from 'src/composables/useTypingRecorder'
import { splitBlocks, joinBlocks, isHiddenBlock, defsOf, locateOffset, offsetOf } from 'src/utils/markdownBlocks'

// Live or Raw is the writer's standing choice, one for every big editor; a
// small one always opens on Write.
const LAYOUT_KEY = 'pathos_note_layout'
const asLayout = (v) => ((v === 'raw' || v === 'edit') ? 'raw' : 'live')

const LAYOUTS = {
  big: [
    { value: 'live', slot: 'live', mark: 'edit_note', say: 'nodes.editor.live' },
    { value: 'raw', slot: 'raw', mark: 'code', say: 'nodes.editor.raw' }
  ],
  small: [
    { value: 'write', slot: 'write', mark: 'edit', say: 'shared.editor.write' },
    { value: 'preview', slot: 'preview', mark: 'visibility', say: 'shared.editor.preview' }
  ]
}

// What the dashboard's drags carry: an element's address.
const HOUSE_MIME = 'application/x-pathos-ref'

// A press on one of these inside a rendered block is the thing's own click
// (a chip's door, a mini's editable key, a link) — never "open this block".
const INTERACTIVE = 'a, button, input, textarea, select, [contenteditable="true"], .pathos-ref-slot, .pathos-ref-embed'

export default defineComponent({
  name: 'MarkdownEditor',
  components: { MarkdownBody, LinkCatchList, RefStrip },
  // `ref-changed` ({ address, tier }): a reference was switched, or taken out
  // (`tier` null, and no other reference to the address is left)
  emits: ['update:modelValue', 'save', 'insert-skeleton', 'ref-changed'],

  props: {
    modelValue: { type: String, default: '' },
    size: { type: String, default: 'big', validator: v => ['big', 'small'].includes(v) },
    // The edited element's kind: its ink colours the editor. Left out, the
    // window's own dock ink does (or `--ed-tone`, set by a host's styles).
    kind: { type: String, default: null },
    showSave: { type: Boolean, default: false },
    saving: { type: Boolean, default: false },
    // The layout while the writer has no standing choice: 'live' | 'raw'.
    initialMode: { type: String, default: 'live' },
    // big: a CSS height. small: `fill` takes the host's, else the field grows
    // from `rows` up to `maxHeight` px.
    height: { type: String, default: '520px' },
    fill: { type: Boolean, default: false },
    rows: { type: Number, default: 3 },
    maxHeight: { type: Number, default: 240 },
    placeholder: { type: String, default: null },
    readonly: { type: Boolean, default: false },
    disable: { type: Boolean, default: false },
    fieldClass: { type: String, default: '' },
    // The Table / skeleton button: the host answers `insert-skeleton`.
    tables: { type: Boolean, default: false },
    // A host with several documents behind one editor (drafts, notes,
    // conversations) owns the catch; otherwise the editor makes its own, and
    // these say who a caught link is minted as.
    catcher: { type: Object, default: null },
    authorEntityId: { type: Number, default: null },
    labelIds: { type: Array, default: () => [] }
  },

  setup (props, { emit }) {
    const root = ref(null)
    const textareaRef = ref(null)
    const localValue = ref(props.modelValue || '')
    const dirty = ref(false)

    // ── THE LAYOUT ────────────────────────────────────────────────────────
    const loadLayout = () => {
      try {
        const v = localStorage.getItem(LAYOUT_KEY)
        if (v === 'raw' || v === 'live') return v
      } catch (_) { /* preference only */ }
      return asLayout(props.initialMode)
    }
    const layout = ref(props.size === 'small' ? 'write' : loadLayout())
    // one field holds the whole source
    const plain = () => layout.value !== 'live'
    const hint = computed(() => props.placeholder ?? t('nodes.editor.placeholder'))

    // ── THE BLOCKS ────────────────────────────────────────────────────────
    // [{ id, text, tail, type }] — `joinBlocks(blocks) === localValue`, always.
    // `active` is the index of the open block (its field replaces its render).
    let nextId = 1
    const blocks = ref([])
    const active = ref(null)

    // Re-cut the document. A block whose text survived keeps its id, so its
    // rendered element — and the chips MarkdownBody seated in it — stays
    // mounted instead of re-rendering (and re-probing) on every close.
    const cut = (src) => {
      const pool = blocks.value.slice()
      return splitBlocks(src).map(b => {
        const i = pool.findIndex(p => p.text === b.text)
        const id = i >= 0 ? pool.splice(i, 1)[0].id : nextId++
        return { ...b, id }
      })
    }
    blocks.value = cut(localValue.value)

    const hasContent = computed(() => localValue.value.trim().length > 0)
    const defsText = computed(() => defsOf(blocks.value))
    // A block renders with the document's link definitions appended (a def
    // renders to nothing) so `[text][id]` in one block still resolves to its
    // `[id]: url` in another. Not for code blocks — an unclosed fence would
    // swallow the defs into the code.
    const renderText = (b) => (defsText.value && b.type !== 'code') ? b.text + '\n\n' + defsText.value : b.text

    // THE TYPING ADAPTER (docs/concepts/typing.md § 9.4): the editor is ONE
    // field to the recorder, whichever layout is up, and its text is the
    // source string — never the open block's own textarea. Registered on the
    // root (every input of the editor happens inside it); `changed()` after
    // each model change makes each splice exact, and files a format button's
    // edit as a programmatic one at once. The host names the surface, the
    // field and the version being edited with data-typing-* on this root
    // (attrs fall through) and reads the stream with
    // `streamOf(editorRef.value.typingField())`.
    let typingAdapter = null
    const emitUp = () => {
      dirty.value = true
      // the recorder first: the host's handler can then read the field's
      // stream id from its very first keystroke
      typingAdapter?.changed()
      emit('update:modelValue', localValue.value)
    }
    const syncFromBlocks = () => { localValue.value = joinBlocks(blocks.value) }

    // An external value — the host swapped a ⟪skeleton⟫ token for its chip,
    // a draft restored: re-cut and close whatever was open.
    watch(() => props.modelValue, (v) => {
      if (v === localValue.value) return
      localValue.value = v || ''
      blocks.value = cut(localValue.value)
      active.value = null
      dirty.value = false
      if (!v && layout.value === 'preview') layout.value = 'write' // it was sent
      nextTick(autosize)
    })

    // ── THE OPEN BLOCK ────────────────────────────────────────────────────
    const fieldEl = () => root.value?.querySelector('textarea.live-field') || null
    // The field grows with its text — the pane scrolls, the field never does.
    const grow = (el) => {
      if (!el) return
      el.style.height = 'auto'
      el.style.height = el.scrollHeight + 'px'
    }

    // The small field's height: its text's, up to `maxHeight`.
    const autosize = () => {
      const el = textareaRef.value
      if (!el || props.size !== 'small' || props.fill) return
      el.style.height = 'auto'
      if (el.scrollHeight) el.style.height = Math.min(el.scrollHeight, props.maxHeight) + 'px'
    }

    const activate = async (i, caret = null, focus = true) => {
      if (i == null || i < 0 || i >= blocks.value.length) return
      active.value = i
      await nextTick()
      const el = fieldEl()
      if (!el) return
      grow(el)
      if (!focus) return
      el.focus()
      const c = caret == null ? el.value.length : Math.min(caret, el.value.length)
      el.setSelectionRange(c, c)
    }

    // Close the open block: the document re-cuts at the grammar's own
    // boundaries, so a block that grew a blank line is two blocks now, a
    // `#` typed in front of a paragraph made it a heading, and so on.
    const closeActive = () => {
      if (active.value === null) return
      active.value = null
      blocks.value = cut(localValue.value)
    }

    // Move the caret to block `i` at `caret`. The target is re-found by SOURCE
    // OFFSET after the re-cut: closing the current block can split or merge
    // the list and move every index after it.
    let switching = false
    const switchTo = async (i, caret = 0) => {
      const b = blocks.value[i]
      if (!b) return
      const off = offsetOf(blocks.value, i) + Math.min(caret, b.text.length)
      switching = true
      active.value = null
      blocks.value = cut(localValue.value)
      const loc = locateOffset(blocks.value, off)
      if (loc) await activate(loc.index, loc.caret)
      switching = false
    }

    // Start a new block after the last one (or take the empty one already
    // there). The new block is `fresh`: it owes the blank line that separates
    // it from the block above, and pays it on its first keystroke (`settle`)
    // — so opening the tail and writing nothing leaves the document exactly
    // as it was, and the raw layout never shows a separator nobody typed.
    const openTail = async (focus = true) => {
      const open = active.value
      const list = blocks.value
      if (open !== null && open === list.length - 1 && !list[open].text) {
        if (focus) fieldEl()?.focus()
        return
      }
      if (open !== null) closeActive()
      const cur = blocks.value
      const last = cur[cur.length - 1]
      if (last && !last.text) { await activate(cur.length - 1, 0, focus); return }
      cur.push({ id: nextId++, text: '', tail: '', type: 'paragraph', fresh: true })
      await activate(cur.length - 1, 0, focus)
    }

    // A fresh block's first write: the block above gets the blank line that
    // makes this one its own paragraph (a joined "abcdef" otherwise).
    const settle = (i) => {
      const b = blocks.value[i]
      if (!b || !b.fresh) return
      delete b.fresh
      const prev = blocks.value[i - 1]
      if (!prev) return
      const joined = prev.text + prev.tail
      if (!/\n[ \t]*\r?\n$/.test(joined)) prev.tail += joined.endsWith('\n') ? '\n' : '\n\n'
    }

    const onFieldInput = (e) => {
      const b = blocks.value[active.value]
      if (!b) return
      if (b.fresh && typingAdapter) {
        // THE TYPING TRACE (docs/concepts/typing.md § 2.3): a fresh block's
        // first keystroke also makes the editor write the blank line above
        // it. The recorder is shown the keystroke ALONE first (it carries
        // the keystroke's cause), then the separator, which it files as the
        // program's (`x`) — never as typed. The host sees one update.
        b.text = e.target.value
        syncFromBlocks()
        typingAdapter.changed()
      }
      settle(active.value)
      b.text = e.target.value
      grow(e.target)
      syncFromBlocks()
      emitUp()
    }

    // Deferred a tick: a format-bar press never blurs (mousedown.prevent), a
    // block or tail press moves the focus itself; anything else closes.
    const onFieldBlur = () => {
      setTimeout(() => {
        if (switching) return
        const el = fieldEl()
        if (el && document.activeElement === el) return
        closeActive()
      }, 0)
    }

    // Where in the block's SOURCE a press on its RENDER landed. The rendered
    // text before the pointer is mapped onto the source by its tail: both
    // sides are keyed with whitespace and markdown punctuation removed (so
    // `**bold**` meets "bold" and a soft break meets its <br>), the search
    // starts near the proportional position (a repeated phrase lands on the
    // right copy) and tries the longest suffix first (24 → 3 chars). Chip
    // labels are not in the source, so the shorter suffixes catch the prose
    // before a chip; when nothing matches, the caret goes to the block's end.
    const KEY_STRIP = /[\s*_`~[\]!#>|\\]/g
    const caretFromPoint = (blockEl, x, y, raw) => {
      let node = null
      let offset = 0
      try {
        if (document.caretPositionFromPoint) {
          const p = document.caretPositionFromPoint(x, y)
          if (p) { node = p.offsetNode; offset = p.offset }
        } else if (document.caretRangeFromPoint) {
          const r = document.caretRangeFromPoint(x, y)
          if (r) { node = r.startContainer; offset = r.startOffset }
        }
      } catch (_) { /* no caret api — end of block */ }
      if (!node || !blockEl.contains(node)) return raw.length
      const range = document.createRange()
      try {
        range.setStart(blockEl, 0)
        range.setEnd(node, offset)
      } catch (_) { return raw.length }
      const prefixKey = range.toString().replace(KEY_STRIP, '')
      if (!prefixKey) return 0
      const fullKey = (blockEl.textContent || '').replace(KEY_STRIP, '')
      // The source keyed the same way, each key char remembering its offset.
      const idx = []
      let plain = ''
      for (let i = 0; i < raw.length; i++) {
        if (KEY_STRIP.test(raw[i])) { KEY_STRIP.lastIndex = 0; continue }
        plain += raw[i]
        idx.push(i)
      }
      const guess = fullKey.length ? Math.floor(plain.length * prefixKey.length / fullKey.length) : 0
      for (const n of [24, 16, 10, 6, 3]) {
        const s = prefixKey.slice(-n)
        if (s.length < 2) continue
        let at = plain.indexOf(s, Math.max(0, guess - s.length - 8))
        if (at < 0) at = plain.indexOf(s)
        if (at >= 0) return idx[at + s.length - 1] + 1
      }
      return raw.length
    }

    const onBlockDown = (i, e) => {
      if (e.button !== 0) return
      if (props.readonly || e.target.closest(INTERACTIVE)) return
      e.preventDefault()
      switchTo(i, caretFromPoint(e.currentTarget, e.clientX, e.clientY, blocks.value[i].text))
    }

    // ── KEYS IN THE OPEN BLOCK ────────────────────────────────────────────
    const prevVisible = (i) => { for (let k = i - 1; k >= 0; k--) if (!isHiddenBlock(blocks.value[k])) return k; return -1 }
    const nextVisible = (i) => { for (let k = i + 1; k < blocks.value.length; k++) if (!isHiddenBlock(blocks.value[k])) return k; return -1 }
    // ↑ on the first source line of a paragraph that WRAPS should move up a
    // visual line, not leave the block — so the edge walk only fires from a
    // single-line field (or from the very start / end of the text).
    const isSingleVisualLine = (el) => {
      const lh = parseFloat(getComputedStyle(el).lineHeight) || 20
      return el.clientHeight < lh * 1.6
    }

    // Join two ADJACENT blocks into one (no separator — the caret was on the
    // seam) and keep writing at the seam. A hidden block between them (a
    // link definition) is never joined over: the walk moves instead.
    const join = async (a, b) => {
      const A = blocks.value[a]
      const B = blocks.value[b]
      if (!A || !B || b !== a + 1) { await switchTo(b === a + 1 ? b : a, 0); return }
      const caret = A.text.length
      blocks.value.splice(a, 2, { id: A.id, text: A.text + B.text, tail: B.tail, type: A.type })
      syncFromBlocks()
      emitUp()
      await activate(a, caret)
    }

    // Tab → two spaces, in either layout's field.
    const indentAt = (el) => {
      const s = el.selectionStart
      const v = el.value
      setValueOf(el, v.slice(0, s) + '  ' + v.slice(el.selectionEnd))
      nextTick(() => el.setSelectionRange(s + 2, s + 2))
    }
    // Write a textarea's new value into the model behind it.
    const setValueOf = (el, v) => {
      if (el.classList.contains('live-field')) {
        const b = blocks.value[active.value]
        if (!b) return
        settle(active.value)
        b.text = v
        syncFromBlocks()
        nextTick(() => grow(el))
      } else {
        localValue.value = v
        nextTick(autosize)
      }
      emitUp()
    }

    const onFieldKeydown = (e) => {
      const el = e.target
      const i = active.value
      if (e.key === 'Escape') { e.preventDefault(); el.blur(); return }
      if (e.key === 'Tab') { e.preventDefault(); indentAt(el); return }
      if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); handleSave(); return }
      if (i === null || e.shiftKey || e.altKey || e.metaKey || e.ctrlKey) return
      const v = el.value
      const s = el.selectionStart
      if (s !== el.selectionEnd) return
      const atStart = s === 0
      const atEnd = s === v.length
      const firstLine = atStart || v.lastIndexOf('\n', s - 1) === -1
      const lastLine = atEnd || v.indexOf('\n', s) === -1
      if (e.key === 'ArrowUp' && (atStart || (firstLine && isSingleVisualLine(el)))) {
        const p = prevVisible(i)
        if (p >= 0) { e.preventDefault(); switchTo(p, blocks.value[p].text.length) }
        return
      }
      if (e.key === 'ArrowDown' && (atEnd || (lastLine && isSingleVisualLine(el)))) {
        const n = nextVisible(i)
        if (n >= 0) { e.preventDefault(); switchTo(n, 0) }
        return
      }
      if (e.key === 'ArrowLeft' && atStart) {
        const p = prevVisible(i)
        if (p >= 0) { e.preventDefault(); switchTo(p, blocks.value[p].text.length) }
        return
      }
      if (e.key === 'ArrowRight' && atEnd) {
        const n = nextVisible(i)
        if (n >= 0) { e.preventDefault(); switchTo(n, 0) }
        return
      }
      if (e.key === 'Backspace' && atStart) {
        const p = prevVisible(i)
        if (p >= 0) { e.preventDefault(); join(p, i) }
        return
      }
      if (e.key === 'Delete' && atEnd) {
        const n = nextVisible(i)
        if (n >= 0) { e.preventDefault(); join(i, n) }
      }
    }

    // ── RAW ───────────────────────────────────────────────────────────────
    const onRawInput = (e) => { localValue.value = e.target.value; autosize(); emitUp() }
    const onRawKeydown = (e) => {
      // in a small editor Tab goes on to the next control
      if (e.key === 'Tab' && props.size === 'big' && !props.readonly) { e.preventDefault(); indentAt(e.target); return }
      if (props.size === 'big' && (e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); handleSave() }
    }

    watch(layout, (v) => {
      if (props.size === 'small') { if (v === 'write') nextTick(autosize); return }
      try { localStorage.setItem(LAYOUT_KEY, v) } catch (_) { /* preference only */ }
      active.value = null
      if (v === 'live') {
        blocks.value = cut(localValue.value)
        if (!blocks.value.length && !props.readonly) openTail(false)
      }
    })

    // An empty document opens its first block at once (unfocused — the
    // field must not take the focus from the title above it), so the live
    // layout's empty state is the same placeholder box the raw one shows.
    onMounted(() => {
      typingAdapter = registerTypingAdapter(root.value, { read: () => localValue.value })
      autosize()
      if (layout.value === 'live' && !blocks.value.length && !props.readonly) openTail(false)
    })
    onBeforeUnmount(() => { typingAdapter?.unregister(); typingAdapter = null })

    // ── COUNTS + SAVE ─────────────────────────────────────────────────────
    const wordCount = computed(() => {
      const text = localValue.value.trim()
      return text ? text.split(/\s+/).length : 0
    })
    const charCount = computed(() => localValue.value.length)
    const handleSave = () => {
      emit('save', localValue.value)
      dirty.value = false
    }

    // ── FORMATTING ────────────────────────────────────────────────────────
    // Every action works on "the field": the raw textarea, or the open
    // block's field — opened at the end of the document first when none is.
    const field = () => {
      if (plain()) {
        const el = textareaRef.value
        return el ? { el, get: () => localValue.value, set: (v) => { localValue.value = v } } : null
      }
      const el = fieldEl()
      if (active.value === null || !el) return null
      return {
        el,
        get: () => blocks.value[active.value].text,
        set: (v) => { settle(active.value); blocks.value[active.value].text = v; syncFromBlocks() }
      }
    }
    const ensureField = async () => {
      let f = field()
      if (!f && layout.value === 'live') { await openTail(); f = field() }
      return f
    }
    // `fn(value, selStart, selEnd)` → { value, start, end }: the field's new
    // text and the caret to leave in it.
    const edit = async (fn) => {
      if (props.readonly) return
      if (layout.value === 'preview') { layout.value = 'write'; await nextTick() }
      const f = await ensureField()
      if (!f) return
      const { el } = f
      const r = fn(f.get(), el.selectionStart, el.selectionEnd)
      f.set(r.value)
      emitUp()
      await nextTick()
      if (el.classList.contains('live-field')) grow(el)
      else autosize()
      el.focus()
      el.setSelectionRange(r.start, r.end)
    }

    const wrap = (before, after) => edit((v, s, e) => {
      const sel = v.slice(s, e) || 'text'
      const c = s + before.length + sel.length + after.length
      return { value: v.slice(0, s) + before + sel + after + v.slice(e), start: c, end: c }
    })
    const insertBlock = (before, after) => edit((v, s, e) => {
      const sel = v.slice(s, e)
      return { value: v.slice(0, s) + before + sel + after + v.slice(e), start: s + before.length, end: s + before.length + sel.length }
    })
    const insertLine = (prefix) => edit((v, s) => {
      const ls = v.lastIndexOf('\n', s - 1) + 1
      const c = s + prefix.length
      return { value: v.slice(0, ls) + prefix + v.slice(ls), start: c, end: c }
    })
    const insertLink = () => edit((v, s, e) => {
      const ins = '[' + (v.slice(s, e) || 'link text') + '](url)' // i18n-ok: becomes the note's own text
      const c = s + ins.length
      return { value: v.slice(0, s) + ins + v.slice(e), start: c, end: c }
    })
    const insertHR = () => edit((v, s) => {
      const ins = '\n\n---\n\n'
      return { value: v.slice(0, s) + ins + v.slice(s), start: s + ins.length, end: s + ins.length }
    })
    // The host drops [[pathos:…]] chips and ⟪skeleton⟫ tokens through this
    // template-ref method: at the caret of the open block, or — none open —
    // into a fresh block at the end of the document.
    const insertText = (text) => edit((v, s, e) => {
      const c = s + text.length
      return { value: v.slice(0, s) + text + v.slice(e), start: c, end: c }
    })

    // ── THE CARET AND THE SOURCE, for what is recognised while writing ────
    const caretOffset = () => {
      if (plain()) return textareaRef.value?.selectionStart ?? localValue.value.length
      const el = fieldEl()
      return active.value === null || !el ? localValue.value.length : offsetOf(blocks.value, active.value) + el.selectionStart
    }
    // The source between two offsets exchanged for `str`, the caret keeping its
    // place. A block left holding nothing but references closes, so they show
    // as what they are; the writing goes on in the next one.
    const replaceAt = (start, end, str) => {
      if (props.readonly) return false
      const v = localValue.value
      const moved = (c) => (c >= end ? c + str.length - (end - start) : c > start ? start + str.length : c)
      const next = v.slice(0, start) + str + v.slice(end)
      if (plain()) {
        const el = textareaRef.value
        const held = el && document.activeElement === el ? [moved(el.selectionStart), moved(el.selectionEnd)] : null
        localValue.value = next
        emitUp()
        nextTick(() => { autosize(); if (held) el.setSelectionRange(...held) })
        return true
      }
      const el = fieldEl()
      const caret = active.value !== null && el && document.activeElement === el ? moved(caretOffset()) : null
      switching = true
      localValue.value = next
      active.value = null
      blocks.value = cut(next)
      emitUp()
      const settleCaret = async () => {
        const at = caret === null ? null : locateOffset(blocks.value, caret)
        if (at && isOnlyRefs(blocks.value[at.index].text)) { if (nextVisible(at.index) < 0) await openTail() } else if (at) await activate(at.index, at.caret)
        else if (caret !== null) await openTail()
        switching = false
      }
      settleCaret()
      return true
    }

    // ── THE REFERENCES' SELECTORS ─────────────────────────────────────────
    // `tier` is 'mini', 'pill', or null for remove.
    const changedRef = (src, n, tier) => {
      const r = locateRefs(src)[n]
      return { address: r?.address, text: tier ? setRefTier(src, n, tier) : removeRef(src, n) }
    }
    const tellRef = (address, tier) => {
      if (!address || (!tier && locateRefs(localValue.value).some(r => r.address === address))) return
      emit('ref-changed', { address, tier })
    }
    const onDocRef = (n, tier) => {
      const c = changedRef(localValue.value, n, tier)
      localValue.value = c.text
      emitUp()
      nextTick(autosize)
      tellRef(c.address, tier)
    }
    const onBlockRef = (id, n, tier) => {
      const i = blocks.value.findIndex(b => b.id === id)
      if (i < 0) return
      const c = changedRef(blocks.value[i].text, n, tier)
      const from = offsetOf(blocks.value, i)
      const v = localValue.value
      let after = v.slice(from + blocks.value[i].text.length)
      // the block went with its reference: so does the gap under it
      if (!c.text.trim()) after = after.replace(/^\s*\n/, '')
      active.value = null
      localValue.value = v.slice(0, from) + c.text + after
      blocks.value = cut(localValue.value)
      emitUp()
      tellRef(c.address, tier)
    }
    // the strip's references: the whole source, or the open block's
    const stripText = computed(() => (layout.value === 'live'
      ? (active.value === null ? '' : blocks.value[active.value]?.text || '')
      : layout.value === 'preview' ? '' : localValue.value))
    const onStripRef = (n, tier) => {
      if (layout.value !== 'live') { onDocRef(n, tier); return }
      const b = blocks.value[active.value]
      if (!b) return
      const c = changedRef(b.text, n, tier)
      b.text = c.text
      syncFromBlocks()
      emitUp()
      nextTick(() => grow(fieldEl()))
      tellRef(c.address, tier)
    }

    // ── THE CATCH ─────────────────────────────────────────────────────────
    const api = { caretOffset, replaceAt, insertText }
    const own = props.catcher
      ? null
      : useLinkCatch({
        text: () => localValue.value,
        setText: (next) => { replaceAt(0, localValue.value.length, next) },
        author: () => props.authorEntityId,
        labelIds: () => props.labelIds,
        editor: () => api
      })
    const catching = computed(() => props.catcher || own)
    const onPaste = (e) => { if (!props.readonly) catching.value.onPaste(e) }
    const carries = (e, type) => [...(e.dataTransfer?.types || [])].includes(type)
    const onDragOver = (e) => {
      if (props.readonly || e.defaultPrevented || !(carries(e, 'Files') || carries(e, HOUSE_MIME))) return
      e.preventDefault()
      e.dataTransfer.dropEffect = 'copy'
    }
    const onDrop = async (e) => {
      if (props.readonly || e.defaultPrevented) return
      if (carries(e, 'Files')) {
        e.preventDefault()
        e.stopPropagation()
        catching.value.catchFiles(e.dataTransfer.files, localValue.value.slice(0, caretOffset()))
        return
      }
      if (!carries(e, HOUSE_MIME) || props.size === 'small') return
      let load = null
      try { load = JSON.parse(e.dataTransfer.getData(HOUSE_MIME)) } catch (_) { /* not the house's drag */ }
      const address = load?.address || load?.path
      if (!address) return
      e.preventDefault()
      const name = String(load.primary || load.label || '').replace(/[[\]|\n]/g, ' ').trim().slice(0, 80)
      await insertText(`![[pathos:${address}${name ? '|' + name : ''}]]`)
    }

    // ── THE TOOLS ─────────────────────────────────────────────────────────
    const TOOLS = [
      { key: 'bold', glyph: 'B', say: 'nodes.editor.bold', run: () => wrap('**', '**'), small: true },
      { key: 'italic', glyph: 'I', say: 'nodes.editor.italic', run: () => wrap('*', '*'), small: true },
      { key: 'code', icon: 'code', say: 'nodes.editor.inlineCode', run: () => wrap('`', '`'), small: true },
      { key: 'block', icon: 'data_object', say: 'nodes.editor.codeBlock', run: () => insertBlock('```\n', '\n```') },
      { key: 'h1', glyph: 'H1', title: 'H1', run: () => insertLine('# '), first: true },
      { key: 'h2', glyph: 'H2', title: 'H2', run: () => insertLine('## ') },
      { key: 'h3', glyph: 'H3', title: 'H3', run: () => insertLine('### ') },
      { key: 'bullets', icon: 'format_list_bulleted', say: 'nodes.editor.bullets', run: () => insertLine('- '), first: true, small: true },
      { key: 'numbers', icon: 'format_list_numbered', say: 'nodes.editor.numbers', run: () => insertLine('1. ') },
      { key: 'quote', icon: 'format_quote', say: 'nodes.editor.quote', run: () => insertLine('> '), small: true },
      { key: 'link', icon: 'link', say: 'nodes.editor.link', run: () => insertLink(), first: true, small: true },
      { key: 'divider', icon: 'horizontal_rule', say: 'nodes.editor.divider', run: () => insertHR() },
      { key: 'table', icon: 'table_chart', say: 'nodes.editor.table', run: () => emit('insert-skeleton'), host: true }
    ]
    const tools = computed(() => (props.readonly || props.disable || layout.value === 'raw' || layout.value === 'preview'
      ? []
      : TOOLS.filter(x => (props.size === 'big' || x.small) && (!x.host || props.tables))))
    const holdFocus = (e) => { if (e.target.closest('.format-bar')) e.preventDefault() }

    const focus = (at = null) => {
      if (layout.value === 'live') { openTail(); return }
      const el = textareaRef.value
      if (!el) return
      el.focus({ preventScroll: true })
      const c = at ?? el.value.length
      el.setSelectionRange(c, c)
    }

    // The element the recorder knows this editor by, for the host's save
    // path: `typing.streamOf(editorRef.value.typingField())`. NOT `$el` —
    // the template opens with a comment, which a dev build keeps, so the
    // component's `$el` there is a fragment anchor, not this root.
    const typingField = () => root.value

    return {
      root,
      LAYOUTS,
      kindFor,
      hint,
      tools,
      holdFocus,
      stripText,
      onStripRef,
      onDocTier: onDocRef,
      onDocRemove: (n) => onDocRef(n, null),
      onBlockRef,
      catching,
      onPaste,
      onDragOver,
      onDrop,
      caretOffset,
      replaceAt,
      focus,
      typingField,
      textareaRef,
      localValue,
      layout,
      blocks,
      active,
      dirty,
      hasContent,
      isHiddenBlock,
      renderText,
      wordCount,
      charCount,
      onRawInput,
      onRawKeydown,
      onFieldInput,
      onFieldKeydown,
      onFieldBlur,
      onBlockDown,
      openTail,
      handleSave,
      insertText
    }
  }
})
</script>

<style lang="scss" scoped>
// ONE PALETTE: cream paper, and the edited element's ink for every line and
// control. `--ed-tone` is that ink (the `kind` prop, or a host's own rule);
// without one, the window's dock ink.
.note-editor {
  --ed-ink: var(--ed-tone, var(--dock-ink, var(--ink)));
  --ed-paper: color-mix(in srgb, var(--light-cream) 62%, var(--paper-card));
  --ed-chrome: var(--plaque-flat);
  --ed-rule: color-mix(in srgb, var(--ed-ink) 34%, var(--light-cream));
  --ed-wash: color-mix(in srgb, var(--ed-ink) 9%, transparent);

  container: md-editor / inline-size;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  border: 1px solid var(--ed-rule);
  border-radius: var(--window-inner-r);
  background: var(--ed-paper);
  color: var(--ink);

  &:focus-within { border-color: color-mix(in srgb, var(--ed-ink) 70%, var(--light-cream)); }
}
.note-editor--small.is-fill { flex: 1 1 auto; }

// ── THE BAR: one row, 22px controls; it wraps only when it has to ──
.note-bar {
  display: flex;
  flex: 0 0 auto;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px 6px;
  padding: 2px 4px;
  border-bottom: 1px solid var(--ed-rule);
  background: var(--ed-chrome);
  color: var(--ed-ink);
}
.note-layout {
  flex: 0 0 auto;
  height: 20px;
  overflow: hidden;
  border: 1px solid var(--ed-rule);
  border-radius: 4px;
  :deep(.q-btn) {
    min-height: 0;
    padding: 0 6px;
    border-radius: 0;
    background: transparent !important; // over Quasar's bg-* utilities
    color: var(--ed-ink) !important;
    font-family: var(--font-display);
    font-size: 10.5px;
    font-weight: 400;
    line-height: 18px;
    letter-spacing: 0.02em;
    &[aria-pressed='true'] { background: var(--ed-ink) !important; color: var(--light-cream) !important; }
  }
}
.note-layout__word { margin-inline-start: 3px; }
.format-bar {
  display: flex;
  flex: 0 1 auto;
  flex-wrap: wrap;
  align-items: center;
  gap: 1px;
}
.ed-tool {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 21px;
  height: 20px;
  padding: 0 2px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--ed-ink);
  font: 400 11px/1 var(--font-body);
  cursor: pointer;
  &:hover { background: var(--ed-wash); }
  &:focus-visible { outline: 2px solid var(--ed-ink); outline-offset: -2px; }
  &.is-first { margin-inline-start: 5px; }
}
.ed-tool__bold { font-weight: 700; }
.ed-tool__italic { font-style: italic; }
.note-bar-right { display: flex; align-items: center; gap: 6px; margin-inline-start: auto; }
.note-bar-right:empty { display: none; }
.note-count {
  padding-inline-end: 2px;
  color: color-mix(in srgb, var(--ed-ink) 70%, var(--light-cream));
  font-size: 10.5px;
  white-space: nowrap;
}
// A narrow editor keeps its one row: the marks say the layout, the count goes.
@container md-editor (max-width: 480px) {
  .note-editor--big .note-layout__word, .note-editor--big .note-count { display: none; }
}
.ed-save {
  min-height: 20px;
  padding: 0 8px;
  border-radius: 4px;
  background: var(--ed-ink);
  color: var(--light-cream);
  font-family: var(--font-display);
  font-size: 10.5px;
  font-weight: 400;
}

.note-panes {
  position: relative;
  display: flex;
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
}

// ── THE SOURCE ──
.note-textarea {
  flex: 1;
  width: 100%;
  min-width: 0;
  padding: 6px 8px;
  border: 0;
  outline: 0;
  resize: none;
  background: transparent;
  color: var(--ink);
  caret-color: var(--ed-ink);
  font-size: 13px;
  line-height: 1.45;
  &::placeholder { color: var(--ink-mute); }
}
// The raw face is the hash face, never the windows' input dial
// (`--input-font`): raw text keeps its own letters.
.layout--raw .note-textarea {
  font-family: 'Space Mono', monospace;
  font-size: 0.82em;
  line-height: 1.5;
}
.note-editor--small .note-textarea { font-family: var(--input-font, inherit); overflow-y: auto; }
.note-preview {
  flex: 1;
  min-width: 0;
  max-height: 280px;
  overflow-y: auto;
  padding: 6px 8px;
}
.is-fill .note-preview { max-height: none; }

// ── LIVE: the pane scrolls; the tail takes whatever room is left ──
.live-pane {
  flex: 1;
  min-width: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  padding: 4px 4px 0;
}
.live-pane, .note-preview, .note-textarea {
  scrollbar-width: thin;
  scrollbar-color: color-mix(in srgb, var(--ed-ink) 40%, transparent) transparent;
}
.live-block {
  flex: 0 0 auto;
  padding: 1px 6px;
  border-left: 2px solid transparent;
  border-radius: 4px;
  cursor: text;
  transition: background 0.12s, border-color 0.12s;
  &:hover { background: var(--ed-wash); border-left-color: var(--ed-rule); }
}
.live-field {
  flex: 0 0 auto;
  display: block;
  width: 100%;
  box-sizing: border-box;
  min-height: 1.5em;
  margin: 1px 0;
  padding: 1px 6px;
  resize: none;
  overflow: hidden;
  border: none;
  border-left: 2px solid var(--ed-ink);
  border-radius: 4px;
  outline: none;
  background: var(--ed-wash);
  color: var(--ink);
  font: inherit;
  font-family: var(--input-font, inherit);
  line-height: inherit;
  caret-color: var(--ed-ink);
  &::placeholder { color: var(--ink-mute); }
}
.live-tail { flex: 1 0 auto; min-height: 28px; cursor: text; }
.live-tail__hint { display: block; padding: 2px 8px; color: var(--ink-mute); }

// The rendered type of a working proof: small steps between the headings and
// no blank space of their own. Quasar gives a heading a 6rem line, so the
// leading is stated for each.
.md-preview {
  font-size: 13px;
  line-height: 1.45;

  :deep(h1), :deep(h2), :deep(h3), :deep(h4), :deep(h5), :deep(h6) { margin: 2px 0; line-height: 1.25; letter-spacing: 0; }
  :deep(h1) { font-size: 1.4em; padding-bottom: 2px; border-bottom-color: var(--ed-rule); }
  :deep(h2) { font-size: 1.22em; }
  :deep(h3) { font-size: 1.08em; }
  :deep(h4), :deep(h5), :deep(h6) { font-size: 1em; }
  :deep(p), :deep(blockquote), :deep(pre) { margin: 2px 0; }
  :deep(ul), :deep(ol) { margin: 2px 0; padding-left: 1.4em; }
  :deep(hr) { margin: 5px 0; }
}
.note-preview :deep(p), .note-preview :deep(ul), .note-preview :deep(ol), .note-preview :deep(blockquote) { margin: 0 0 6px; }

// A phone zooms the page into any field set under 16px.
@media (max-width: 600px) {
  .note-textarea, .layout--raw .note-textarea, .live-field { font-size: 16px; }
  .ed-tool { min-width: 28px; height: 26px; }
  .note-layout { height: 26px; :deep(.q-btn) { line-height: 24px; } }
  .note-count { display: none; }
}
</style>
