import { defineStore } from 'pinia'
import { useWindowsStore } from './windows'
import { useNavStore } from './navigation'
import { useTypingRecorder } from 'src/composables/useTypingRecorder'
import { stripPathosRefs } from 'src/utils/pathosRefs'
import { t } from 'src/i18n'

// THE CAPTURE WINDOW: one window, a row of tabs, one METHOD per tab. Every
// door to a capture (the footer chip's inner buttons, the window's own menu,
// the "+" on its tabs) opens a tab here; nothing opens a window of its own.
//
// What a tab holds while it is being worked on lives in the TAB, not in the
// face that draws it: a take in review, staged files, a typed address and a
// note in course all survive a switch of tab and a minimized window. The
// faces own only the live hardware (the camera's stream, the meter).
//
// A reload keeps what can be written down: notes with something in them and
// typed addresses. Files and takes are bytes in memory and end with the page.

const LS_KEY = 'pathos_capture'
// the separate uploads window's tabs, read once and folded into this row
const OLD_UPLOADS_KEY = 'pathos_uploader_drafts'

// In the order the menu shows them. `recorder`, `camera` and `notepad` are
// also the upload door's `capture` names (captureMedia.js).
export const CAPTURE_METHODS = ['recorder', 'camera', 'notepad', 'file', 'link']

export const METHOD_ICONS = {
  recorder: 'mic',
  camera: 'photo_camera',
  notepad: 'edit_note',
  file: 'upload_file',
  link: 'link'
}

const newId = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 7)

export const blankNote = () => ({
  // head node of the note's version chain, null until the first autosave
  // mints the origin
  nodeId: null,
  // that head's address (`nodes/<hash>`): the version the body field edits
  // (the typing trace's `editing` ref)
  nodePath: null,
  // who signed it: every later save names the same identity, which is not
  // always the acting one
  ownerId: null,
  // the body field's typing stream id, kept beside the device's draft so a
  // note written across two page loads is one stream (typing.md § 9.3)
  stream: null,
  title: '',
  body: '',
  // what the last VERSION on the chain holds; dirty = the pair differs
  savedTitle: '',
  savedBody: '',
  updatedAt: 0
})

const blankTab = (method) => ({
  id: newId(),
  method,
  authorEntityId: null,
  labelIds: [],
  labels: [], // the whole leaves, so the label box can draw them again
  seed: 0, // bumped when the header is to start over from the two above
  note: blankNote(), // notepad
  url: '', // link
  staged: [], // file: File objects
  take: null, // camera, recorder: { kind, blob, mime, ms }
  recording: false,
  busy: false
})

const noteHasWork = (n) => !!((n.title || '').trim() || (n.body || '').trim())
export const noteIsDirty = (n) => n.title !== n.savedTitle || n.body !== n.savedBody

// Something in the tab that closing it would take away or leave behind.
export const tabHasWork = (tab) =>
  tab.busy || tab.recording || !!tab.take || tab.staged.length > 0 ||
  !!(tab.url || '').trim() || noteHasWork(tab.note)

const cut = (s, max = 24) => (s.length > max ? s.slice(0, max - 1) + '…' : s)

const firstLine = (text) =>
  (text || '').split('\n').map(s => s.replace(/^#+\s*/, '').trim()).find(Boolean) || ''

const hostOf = (url) => {
  try { return new URL(url).hostname.replace(/^www\./, '') } catch (_) { return (url || '').trim() }
}

// A tab names itself by what it holds, and by its method while it is empty.
export const captureLabel = (tab) => {
  if (!tab) return t('common.capture.tab')
  let own = ''
  if (tab.method === 'notepad') own = stripPathosRefs(tab.note.title.trim() || firstLine(tab.note.body))
  else if (tab.method === 'link') own = hostOf(tab.url)
  else if (tab.method === 'file' && tab.staged.length) {
    const more = tab.staged.length - 1
    return more ? `${cut(tab.staged[0].name, 20)} +${more}` : cut(tab.staged[0].name)
  }
  if (own) return cut(own)
  return t(`common.capture.${tab.method}.tab`)
}

export const useCaptureStore = defineStore('capture', {
  state: () => ({
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    tabs: [],
    activeId: null,
    // the nodes saved in this sitting, newest first (session-only)
    receipts: [],
    _loaded: false
  }),

  getters: {
    activeTab: (s) => s.tabs.find(x => x.id === s.activeId) || null,
    tabCount: (s) => s.tabs.length,
    isBusy: (s) => s.tabs.some(x => x.busy)
  },

  actions: {
    load () {
      if (this._loaded) return
      this._loaded = true
      const add = (method, patch) => { const tab = { ...blankTab(method), ...patch }; this.tabs.push(tab); return tab }
      try {
        const raw = JSON.parse(localStorage.getItem(LS_KEY) || 'null')
        if (Array.isArray(raw?.tabs)) {
          for (const k of raw.tabs) {
            if (!CAPTURE_METHODS.includes(k?.method)) continue
            add(k.method, { ...k, note: { ...blankNote(), ...k.note } })
          }
          this.activeId = raw.activeId
        } else if (raw?.note && noteHasWork({ ...blankNote(), ...raw.note })) {
          // the one note of the window this row replaced
          add('notepad', { note: { ...blankNote(), ...raw.note } })
        }
      } catch (_) { /* corrupted store: start clean */ }
      try {
        const old = JSON.parse(localStorage.getItem(OLD_UPLOADS_KEY) || 'null')
        for (const u of old?.uploads || []) {
          const body = [u.noteText, (u.linkUrl || '').trim()].filter(Boolean).join('\n')
          if (!body.trim()) continue
          add('notepad', {
            authorEntityId: u.authorEntityId || null,
            labelIds: u.labelIds || [],
            labels: u.labels || [],
            note: { ...blankNote(), body, stream: u.typingStream || null }
          })
        }
        if (old) { this.persist(); localStorage.removeItem(OLD_UPLOADS_KEY) }
      } catch (_) { /* nothing to carry over */ }
      if (!this.activeTab) this.activeId = this.tabs[0]?.id || null
    },

    persist () {
      try {
        const kept = this.tabs.filter(x => noteHasWork(x.note) || (x.url || '').trim())
        localStorage.setItem(LS_KEY, JSON.stringify({
          tabs: kept.map(({ staged, take, recording, busy, ...rest }) => rest),
          activeId: this.activeId
        }))
      } catch (_) { /* quota: the tabs stay in memory */ }
    },

    // `method` opens the window on a NEW tab of that method. Without one the
    // window comes back on the tabs it has.
    open (method) {
      this.load()
      if (CAPTURE_METHODS.includes(method)) this.addTab(method)
      else if (!this.tabs.length) this.addTab('notepad')
      // THE SUB-STACK: closed→open = "Opened capture" in the current stop
      // (see stores/maker.js for the rule).
      const wasClosed = !this.isOpen
      this.isOpen = true
      this.isMinimized = false
      useWindowsStore().focus('capture')
      if (wasClosed) {
        try { useNavStore().recordDock('capture', 'open') } catch (_) { /* the window opens whether or not the log does */ }
      }
    },

    // Tabs with something in them wait for the next opening.
    close () {
      const wasOpen = this.isOpen
      this.isOpen = false
      this.isMinimized = false
      this.isMaximized = false
      this.tabs = this.tabs.filter(tabHasWork)
      if (!this.activeTab) this.activeId = this.tabs[0]?.id || null
      this.persist()
      useWindowsStore().release('capture')
      if (wasOpen) {
        try { useNavStore().recordDock('capture', 'close') } catch (_) { /* cosmetic */ }
      }
    },

    minimize () {
      this.isMinimized = true
      useWindowsStore().release('capture')
    },
    restore () {
      this.isMinimized = false
      useWindowsStore().focus('capture')
    },
    toggleMaximize () { this.isMaximized = !this.isMaximized },

    addTab (method) {
      const tab = blankTab(method)
      this.tabs.push(tab)
      this.activeId = tab.id
      this.persist()
      return this.activeTab
    },

    setActive (id) {
      if (!this.tabs.some(x => x.id === id)) return
      this.activeId = id
      this.persist()
    },

    removeTab (id) {
      const i = this.tabs.findIndex(x => x.id === id)
      if (i < 0) return
      this.tabs.splice(i, 1)
      if (this.activeId === id) this.activeId = (this.tabs[i] || this.tabs[i - 1])?.id || null
      if (!this.tabs.length) this.close()
      this.persist()
    },

    // A tab thrown away drops the typing stream of a note that was never
    // minted (typing.md § 6.2 rule 5).
    discardTab (id) {
      const tab = this.tabs.find(x => x.id === id)
      if (!tab) return
      if (tab.note.stream) { try { useTypingRecorder().drop(tab.note.stream) } catch (_) { /* never in the way */ } }
      tab.note = blankNote()
      this.removeTab(id)
    },

    // These take the TAB, not its id: a note's last version and a recording's
    // last bytes arrive after the face is gone, sometimes after the tab is.
    patchTab (tab, patch) {
      Object.assign(tab, patch)
      this.persist()
    },
    patchNote (tab, patch) {
      Object.assign(tab.note, patch, { updatedAt: Date.now() })
      this.persist()
    },
    resetNote (tab) {
      tab.note = blankNote()
      this.persist()
    },

    pushReceipt (r) {
      if (!r?.id) return
      this.receipts = [r, ...this.receipts.filter(x => x.id !== r.id)].slice(0, 12)
    }
  }
})
