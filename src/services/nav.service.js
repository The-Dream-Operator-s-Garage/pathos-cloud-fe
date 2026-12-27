import api from './api'
import { isGhostSession, GHOST_NAV_KEY } from 'src/utils/session'

// ── A GHOST'S NAVIGATION STAYS IN THE BROWSER (2026-12-27, docs/plans/
// free-trial.md § Safeguards "Nav trail cost", thread T6). For an invited
// user every call below is a round trip that writes chain records (a
// NAVIGATION skeleton, a moment per stop). A hosted ghost writes none: the
// API answers its nav routes with an empty shape and `kept: 'browser'`, and
// this service keeps the same five things in one localStorage record
// instead, so the callers (stores/navigation.js, stores/flyoutViewers.js,
// viewer/SideViewer.vue, useStateHolder) do not know the difference. The
// record is dropped with the ghost (`clearGhost`).
const ghost = () => isGhostSession()
const TRAIL_KEEP = 200
const box = {
  read () {
    try { return JSON.parse(localStorage.getItem(GHOST_NAV_KEY) || 'null') || {} } catch (_) { return {} }
  },
  write (part, value) {
    try {
      const all = box.read()
      all[part] = value
      localStorage.setItem(GHOST_NAV_KEY, JSON.stringify(all))
    } catch (_) { /* storage full or refused: the session still works, unsaved */ }
  }
}

export const navService = {
  // Returns the persistent (lazily-created) nav session for this user.
  async startSession () {
    if (ghost()) return { success: true, sessionId: null, path: null, isNew: false, kept: 'browser' }
    const { data } = await api.post('/nav/session')
    return data
  },

  // Returns the persistent session + every event in chronological order,
  // for replaying the user's full navigation history.
  async restoreSession () {
    if (ghost()) {
      const t = box.read().trail || {}
      return {
        success: true,
        sessionId: null,
        sessionPath: null,
        cursor: t.cursor || [],
        cursorIndex: typeof t.cursorIndex === 'number' ? t.cursorIndex : -1,
        checkpointIndices: t.checkpointIndices || [],
        trail: t.trail || [],
        trailTotal: (t.trail || []).length,
        kept: 'browser'
      }
    }
    const { data } = await api.get('/nav/restore')
    return data
  },

  // Fire-and-forget — never blocks navigation on persistence.
  recordEvent (payload) {
    if (ghost()) return
    api.post('/nav/event', payload).catch(() => {})
  },

  async getCheckpoints () {
    if (ghost()) return { success: true, checkpoints: [], kept: 'browser' }
    const { data } = await api.get('/nav/checkpoints')
    return data
  },

  // StateHolder — persist one visited element's viewer state. An optional
  // `interaction` also extends the element's pathchain interaction path.
  // Fire-and-forget by design: state saving never blocks the UI.
  saveState (payload) {
    if (ghost()) {
      // An interaction-only save (no `state`) has nothing to keep here.
      if (payload?.elementKey && payload.state !== undefined) {
        const states = box.read().states || {}
        states[payload.elementKey] = {
          state: payload.state,
          targetType: payload.targetType ?? null,
          targetId: payload.targetId ?? null,
          targetRoute: payload.targetRoute || payload.elementKey
        }
        box.write('states', states)
      }
      return
    }
    api.post('/nav/state', payload).catch(() => {})
  },

  // All StateHolders for the logged-in entity, keyed by element key.
  async getStates () {
    if (ghost()) return { success: true, states: box.read().states || {}, kept: 'browser' }
    const { data } = await api.get('/nav/state')
    return data
  },

  // The caller's NAVIGATION skeleton as a routable element — the stack
  // widget's history clock opens its viewer.
  async getNavigationSkeleton () {
    if (ghost()) return { success: true, skeleton: null, kept: 'browser' }
    const { data } = await api.get('/nav/skeleton')
    return data
  },

  // ⭐ 2026-11-16 — the parked tabs' order as a routable element: the
  // WINDOW_STACK path skeleton (visited, its path reads top-first = the row left → right).
  async getWindowStackSkeleton () {
    if (ghost()) return { success: true, skeleton: null, kept: 'browser' }
    const { data } = await api.get('/nav/window-stack')
    return data
  },

  // ── THE WINDOW TRAY (2026-09-06) ──────────────────────────────
  // The floating viewers open on the tab bar, so a reload puts them back.
  // Read once on boot; written fire-and-forget on every open/park/close —
  // a window's geometry is not worth blocking a click on.
  async getWindows () {
    if (ghost()) return { success: true, windows: box.read().windows || [], kept: 'browser' }
    const { data } = await api.get('/nav/windows')
    return data
  },

  saveWindows (windows) {
    if (ghost()) { box.write('windows', windows || []); return }
    api.put('/nav/windows', { windows }).catch(() => {})
  },

  // ── THE SIDE VIEWER'S HISTORY (2026-11-06) ────────────────────
  // Its back/forward stops `{ address, kind, label, section }` + cursor,
  // so a reload lands on the last item it showed. Read once on mount,
  // written fire-and-forget (debounced by the viewer) on every move.
  async getSideViewer () {
    if (ghost()) {
      const v = box.read().side || {}
      return { success: true, stops: v.stops || [], cursor: typeof v.cursor === 'number' ? v.cursor : -1, kept: 'browser' }
    }
    const { data } = await api.get('/nav/side-viewer')
    return data
  },

  saveSideViewer ({ stops, cursor }) {
    if (ghost()) { box.write('side', { stops: stops || [], cursor }); return }
    api.put('/nav/side-viewer', { stops, cursor }).catch(() => {})
  },

  // The ghost's cursor and trail, as the navigation store holds them. Read
  // back by `restoreSession` above in the server's own shape.
  keepsInBrowser: ghost,
  keepTrail ({ history = [], historyIndex = -1, checkpointIndices = [], trail = [] } = {}) {
    if (!ghost()) return
    box.write('trail', {
      cursor: history.map((e) => ({ ...e, lastAt: e.timestamp })),
      cursorIndex: historyIndex,
      checkpointIndices,
      trail: trail.slice(-TRAIL_KEEP)
    })
  }
}
