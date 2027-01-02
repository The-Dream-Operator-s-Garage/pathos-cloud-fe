import { defineStore } from 'pinia'
import { useWindowsStore } from './windows'
import { useNavStore } from './navigation'
import { useTypingRecorder } from 'src/composables/useTypingRecorder'
import { kindWord, t } from 'src/i18n'
import { titleFromBody, firstRefLabel } from 'src/utils/bodyTitle'

// The post maker's in-progress state. Every unposted draft is a tab in the
// MakerDock; the whole set survives reloads via localStorage so half-written
// posts are never lost. Window state (minimized/maximized) lives here too so
// the dock can stay mounted in MainLayout and be driven from anywhere;
// z-order against the other docked windows lives in stores/windows.js.

const LS_KEY = 'pathos_maker_drafts'

// The title a post goes out with: the author's own, else the first line they
// wrote. Never copied into the draft, so it follows the body until they type
// one. A comment has no title.
export const draftTitle = (d) =>
  (d?.title || '').trim() || (d && !d.parent ? titleFromBody(d.content) : '')

// Tab label shared by the dock's tab strip and the footer minitab: the
// title, else the first written line, else the first element it refers to,
// else a placeholder. Comment
// drafts (parent set) fall back to a "comment on …" placeholder so the
// tab reads as a reply even before any text exists.
export const draftLabel = (d) => {
  if (!d) return t('common.word.untitled')
  const own = (d.title || '').trim() || titleFromBody(d.content) || firstRefLabel(d.content)
  const fallback = d.parent
    ? t('common.maker.commentOn', { kind: kindWord(d.parent.kind), id: d.parent.id })
    : t('common.word.untitled')
  return own.length > 24 ? own.slice(0, 23) + '…' : (own || fallback)
}

const newId = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 7)

const blankDraft = () => ({
  id: newId(),
  title: '',
  content: '',
  authorEntityId: null,
  labelIds: [],
  // Full leaf-label objects so the LabelBox can re-render them on restore
  labels: [],
  // [{ address, primary }] — appended to the CONTENT path after the body
  references: [],
  // Skeletons-to-be (skeletons plan phase 3): [{ id, keys: [{id,name}|null],
  // cells: [''], axis }] — a grid the author is filling that mints the
  // moment every key is set; its placeholder token ⟪skeleton:<id>⟫ sits
  // in the body until then. Persisted with the draft.
  grids: [],
  // Comment drafts: the element this post will belong to on submit.
  // { kind: 'post'|'comment'|'node', id, hash, route, label } — null for
  // ordinary posts. Persisted so a parked comment tab survives reloads.
  parent: null,
  // The body field's typing stream id (docs/concepts/typing.md § 9.3): a
  // draft kept on the device keeps its stream beside it, so a post written
  // across two page loads is one stream. Null until something is recorded.
  typingStream: null,
  createdAt: Date.now(),
  updatedAt: Date.now()
})

export const useMakerStore = defineStore('maker', {
  state: () => ({
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    drafts: [],
    activeId: null,
    _loaded: false,
    // The last comment posted from ANY composer (dock or embedded) —
    // `{ parent: draft.parent, created, at }`. Not persisted: a signal
    // thread views watch to re-read their page (SideElementView).
    lastPosted: null,
    // The last element edited in place: `{ kind, id, address, content, node, at }`,
    // `node` its new version. The same kind of signal: what shows the element
    // elsewhere reads it again.
    lastEdited: null
  }),

  getters: {
    activeDraft: (s) => s.drafts.find(d => d.id === s.activeId) || null,
    draftCount: (s) => s.drafts.length
  },

  actions: {
    load () {
      if (this._loaded) return
      this._loaded = true
      try {
        const raw = JSON.parse(localStorage.getItem(LS_KEY) || 'null')
        if (raw?.drafts?.length) {
          this.drafts = raw.drafts
          this.activeId = raw.drafts.some(d => d.id === raw.activeId)
            ? raw.activeId
            : raw.drafts[0].id
        }
      } catch (_) { /* corrupted store — start clean */ }
    },

    persist () {
      try {
        localStorage.setItem(LS_KEY, JSON.stringify({
          drafts: this.drafts,
          activeId: this.activeId
        }))
      } catch (_) { /* quota — drafts stay in memory */ }
    },

    open () {
      this.load()
      if (!this.drafts.length) this.addDraft()
      // THE SUB-STACK (2026-09-06 PM): a closed→open transition is the act
      // "Opened post maker" in the stop you stand in; re-opening an already
      // open (or parked) dock is a focus, not an event.
      const wasClosed = !this.isOpen
      this.isOpen = true
      this.isMinimized = false
      useWindowsStore().focus('maker')
      if (wasClosed) {
        try { useNavStore().recordDock('maker', 'open') } catch (_) { /* the window opens whether or not the log does */ }
      }
    },

    // NOTE: closing/minimizing does NOT cancel an armed skeleton-builder
    // capture — posting auto-closes/minimizes the dock in the same tick
    // that delivers the capture. The builder's banner keeps its own cancel.
    close () {
      const wasOpen = this.isOpen
      this.isOpen = false
      this.isMinimized = false
      this.isMaximized = false
      useWindowsStore().release('maker')
      if (wasOpen) {
        try { useNavStore().recordDock('maker', 'close') } catch (_) { /* the window opens whether or not the log does */ }
      }
    },

    minimize () {
      this.isMinimized = true
      useWindowsStore().release('maker')
    },
    restore () {
      this.isMinimized = false
      useWindowsStore().focus('maker')
    },
    toggleMaximize () { this.isMaximized = !this.isMaximized },

    addDraft () {
      const d = blankDraft()
      this.drafts.push(d)
      this.activeId = d.id
      this.persist()
      return d
    },

    // Comment drafts — one per parent element. Reuses the existing draft
    // for the same parent so reopening a composer resumes the in-progress
    // comment instead of stacking duplicates. Does NOT open the dock: the
    // embedded composer edits the draft in place; the dock tab is only
    // surfaced when the embed closes with work left (see parkDraft).
    notePosted (parent, created) {
      this.lastPosted = { parent: parent ? { ...parent } : null, created: created || null, at: Date.now() }
    },

    noteEdited (edit) {
      this.lastEdited = { ...edit, at: Date.now() }
    },

    openCommentDraft (parent) {
      this.load()
      // One draft per PARENT ELEMENT: post / comment / skeleton are three
      // names for one skeleton row (the viewer page, a comment card and the
      // flyout each said a different one), so they share a family key.
      const fam = (k) => (k === 'post' || k === 'comment' || k === 'skeleton') ? 'skeleton' : k
      let d = this.drafts.find(x =>
        x.parent && fam(x.parent.kind) === fam(parent.kind) && x.parent.id === parent.id
      )
      if (!d) {
        d = blankDraft()
        d.parent = { ...parent }
        this.drafts.push(d)
      }
      this.activeId = d.id
      this.persist()
      return d
    },

    // Called when an embedded composer closes without posting. Empty
    // drafts are dropped; drafts with work stay as a tab and the dock is
    // parked minimized so its minitab is visible on the footer bar.
    parkDraft (id) {
      const d = this.drafts.find(x => x.id === id)
      if (!d) return
      const hasWork = (d.title || '').trim() || (d.content || '').trim() || d.references.length
      if (!hasWork) { this.removeDraft(id); return }
      if (!this.isOpen) {
        this.isOpen = true
        this.isMinimized = true
      }
      this.persist()
    },

    setActive (id) {
      if (this.drafts.some(d => d.id === id)) this.activeId = id
    },

    removeDraft (id) {
      const i = this.drafts.findIndex(d => d.id === id)
      if (i < 0) return
      // A draft thrown away drops its typing stream (§ 6.2 rule 5): what
      // was typed stays in the log, and no save will ever name it. After a
      // post the stream is already retired and this is a no-op.
      const stream = this.drafts[i].typingStream
      if (stream) { try { useTypingRecorder().drop(stream) } catch (_) { /* never in the way */ } }
      this.drafts.splice(i, 1)
      if (this.activeId === id) {
        this.activeId = (this.drafts[i] || this.drafts[i - 1])?.id || null
      }
      if (!this.drafts.length) this.close()
      this.persist()
    },

    patchDraft (id, patch) {
      const d = this.drafts.find(x => x.id === id)
      if (!d) return
      Object.assign(d, patch, { updatedAt: Date.now() })
      this.persist()
    }
  }
})
