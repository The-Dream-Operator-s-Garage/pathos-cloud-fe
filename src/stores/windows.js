import { defineStore } from 'pinia'

// Window manager for the bottom-docked windows — post maker, uploader,
// navigation stack and pinned list. Tracks the z-order of the expanded
// windows: opening or restoring one brings it to the front; minimizing or
// closing it reveals whatever was behind it, so windows behave like a small
// desktop rising from the navigation bar. Maker/uploader keep their content
// state in their own stores and only report focus changes here; the stack
// and pins windows carry no content state, so their window flags live here
// (localStorage-persisted, so an open or minimized panel survives reload).
//
// The stack/pins side bars are each ONE element with two presentations
// (2026-07-24, third pass — the separate rail tree is gone): expanded = the
// `--stack-w` panel, parked = the SAME element flattened to a strip, its
// one list scroller persisting through the morph. They bounded the right edge
// together (stack top half, pins bottom half) until 2026-08-30, when the
// STACK MOVED ONTO the footer bar's inner frieze band (three user asks one
// sitting) — a chip row riding the trail's own box beside the bar's left
// end when parked, the panel rising from that seat to the window floor
// expanded — and ⭐ ON 2026-09-02 THE PINS WIDGET FOLLOWED (user ask): it is
// the stack strip's MIRROR at the trail's RIGHT run, beside the full-height
// dashboard block at the bar's right end. THE RIGHT-EDGE COLUMN IS GONE:
// `railKeys` is empty, `railWidth` / `dockRight` / `footerPanelInset` all
// read 0 (kept as getters so their consumers — MainLayout's page padding,
// every dock's `--dock-right`, the minitab strip — need no rewiring), and
// nothing reserves for either strip: parked, each lives inside chrome the
// layout already pays for (the bar — `.nav-right` pads for the pins strip
// by `--stack-w` the way the trail stops at the stack strip's edge), and
// expanded each is a transient overlay like the rest.

// The docks' z floor sits ABOVE the feed page's opaque surfaces and BELOW
// every piece of chrome that must stay reachable (2026-07-27). The feed
// container carries z 3001 (it outranks the crown strip to overlap it) and
// its flyout 3002, and at the old 2400 floor every dock opened UNDER them —
// triggering the maker on /feed drew it behind the feed box, unusable. The
// sandwich, bottom to top: feed container 3001 / flyout 3002 → THESE DOCKS
// 3010+ → minitab strip 3045 → nav bar 3110 → drawer + pins widget 3120 →
// stack widget 3130 (its bottom-left strip contests the drawer's corner
// since 2026-08-30 and must out-paint it; the side widgets stay above every
// dock, parked or expanded, by their own fixed EDGE_Z constants).
// ⭐⭐ THE FLYOUTS RISE ABOVE THE BARS (2026-11-03, user ask: "for the flyout
// items … when dragging them around by the header, I cannot accidentally put
// em behind the header nav bar or the footer nav bar because if that
// happens, I cannot use the header so I cannot close them, minimize them or
// maximize em either. Prevent them from being overlapped by drawing them on
// top of the bars … for both mobile and desktop"). TWO BANDS, ONE ORDER:
//   · a FLYOUT always takes `Z_TOP + 1 + i` — over the nav bar (3110), the
//     drawer + pins strip (3120), the rail (3125) and the stack strip (3130);
//   · a DOCK keeps `Z_BASE + 1 + i` under the bars — it stands ON the
//     footer's top edge, and the bar's hub rises ~21px into that floor (its
//     arch must stay whole) — UNLESS a flyout stands earlier in the focus
//     order: then it is LIFTED into the top band, so a dock opened over a
//     flyout still comes to the front (on a phone both stand on one
//     footprint). `i` is the shared order either way, so focus never lies.
// What still stands over the top band: the stack / pins panels while
// EXPANDED (3650, their EDGE_Z_OPEN), a maximized flyout (ElementFlyout
// MAX_Z 3800), and Quasar's menus / dialogs (6000+). The minitab strip stays
// at 3045 — bar chrome, over the docks' band and under a flyout's.
const Z_BASE = 3010
const Z_TOP = 3140
const Z_RAIL = 3125 // the header rail (MediaTabsBar `.media-tabs`)
const isFlyoutKey = (key) => String(key).startsWith('flyout:')
// (RAIL_W 46 — the parked right-edge column + its gap — and PANEL_W 300 —
// the expanded pins column — are RETIRED as of 2026-09-02: the pins widget
// rides the footer trail now, sized by `--stack-w` like the stack, and no
// layout reserve is left to compute. The getters below state 0 in their
// place.)

const STORAGE_KEY = 'pathos_windows'

// ── The trail slider (2026-08-30, user ask: "transform the frieze bar …
// into a horizontal sliding bar … I want to grab a button and move it
// horizontally across the footer") ──────────────────────────────────────
// One horizontal offset per trail chip, in px off its flow seat. The bar
// owns the DRAG (NavigationBar measures, clamps against neighbours and the
// two rail flanks, and writes here); the six docks each READ their own
// key so the window a button opens rides along with it (`--trail-shift`
// on the dock root → the `translate` in `.dock-window--creation`). Living
// HERE rather than in a store of their own because every consumer — the
// bar and all six docks — already holds this store, and the offsets are
// window geometry exactly the way `dockRight` is.
const TRAIL_KEY = 'pathos_nav_trail'
// The FIVE draggable chips, keyed by the window each one opens. The bar's
// two end blocks (the identity section, the dashboard block — ⭐ the
// dashboard chip LEFT the trail on 2026-09-02, user ask: "remove the
// draggable properties from the dashboard button and make the button occupy
// the whole height like the identity section") are NOT here — they are the
// trail's fixed flanks, the walls the drag clamps against. A stale persisted
// `dashboard` key is simply not read.
// ⭐ 2026-09-26 (user ask: "on desktop mode, add them the '::' icon and make
// them draggable across the footer bar, like the creation buttons there"):
// the TWO STRIPS — stack at the left run, pins at the right — are MOVABLE
// BODIES of the slider now, with an offset each under their panel keys.
// They were the trail's flanks from 2026-08-30 / 09-02 until then; the walls
// are the two end cells alone since. The geometry (measuring, clamping,
// reconciling) lives in `utils/trailSlider.js`, which every one of the
// three components that carries a grip calls; only the OFFSETS live here.
// Exported so that module and NavigationBar read ONE list.
// ⭐ 2026-10-11 — `uploader` LEFT the slider: the UPLOADS chip is gone from
// the bar (the nav hub's fourth petal opens that window now, see
// NavHub.vue), so its dock rides no offset (`trailShiftOf('uploader')` is
// 0) and stands at the footprint's default seat. A saved offset under the
// old key is simply never read.
// ⭐ 2026-10-11 eve: `chat` LEFT the slider — its chip stood in the
// identity section (NavigationBar `.nav-left`), fused beside the face.
// ⭐ 2026-10-12 (user ask: "decouple the chat window and add to it a drag
// button on the left so i can drag it around the footer nav bar") — chat is
// a slider chip again, and the NAV HUB joins it (`hub`, user ask: "make the
// node button draggable by its base"): the hub rides an offset off its
// centre seat on desktop, the capture + uploader windows riding with it.
// ⭐ 2026-11-02 — `bugs` joins (user ask: "a big debug bug button of the
// caliber and style of the creation ones"): the roach chip after LABELS,
// a slider body with a grip like its three neighbours, its window riding it.
// ⭐ 2026-12-10 — `queue` joins (user ask: "make the labeling queue into its
// own button, with only its icon and no title, but with the puzzle piece
// properties"): the labeling queue left the chat strip for its own piece,
// seated by default against the chat bubble's right side.
export const TRAIL_CHIPS = ['maker', 'schemaBuilder', 'labelMaker', 'bugs', 'settings', 'chat', 'hub', 'queue']
// ⭐ PINS ALONE SINCE 2026-09-30 — the stack strip moved up into the header
// rail beside Back (StackPanel) and left the slider with the footer.
export const TRAIL_STRIPS = ['pins']
const TRAIL_KEYS = [...TRAIL_CHIPS, ...TRAIL_STRIPS]
// ⭐ 2026-12-21 (user ask: "make the chat and pinned sections be decoupable
// from the identity and dashboard sections"): the two bubbles are slider
// bodies again — glued to the end sections (`TRAIL_FIXED`) 12-08 → 12-21.
// Offset 0 = DOCKED in the end section. A row saved before that day may hold
// a stale offset for them, so theirs are read from a `_grid: 2` save only.
export const TRAIL_BUBBLES = ['chat', 'pins']
const TRAIL_GRID = 2
// ⭐ 2026-09-21 PM6: the builder's chip is `schemaBuilder` (the footer word
// went SKELETONS → SCHEMAS — that window mints SCHEMAS; the populated
// skeleton is the brown family now, see kinds.js). An offset saved under
// the old key is read through this map so the rename does not reseat the
// chip on the next reload; the next persistTrail() writes the new key.
const TRAIL_LEGACY_KEYS = { schemaBuilder: 'skeletonBuilder' }

function loadTrailGridded () {
  try { return JSON.parse(localStorage.getItem(TRAIL_KEY))?._grid >= 1 } catch (_) { return false }
}

function loadTrailOffsets () {
  const out = {}
  for (const k of TRAIL_KEYS) out[k] = 0
  try {
    const saved = JSON.parse(localStorage.getItem(TRAIL_KEY))
    for (const k of TRAIL_KEYS) {
      if (TRAIL_BUBBLES.includes(k) && saved?._grid !== TRAIL_GRID) continue
      const v = saved?.[k] ?? saved?.[TRAIL_LEGACY_KEYS[k]]
      if (typeof v === 'number' && isFinite(v)) out[k] = Math.round(v * 100) / 100
    }
    // a row saved before the gear existed: it follows the roach, wherever that was left
    if (saved && typeof saved.settings !== 'number') out.settings = out.bugs
  } catch (_) { /* storage unreadable — chips rest on their flow seats */ }
  return out
}

function defaultPanels () {
  return {
    // Neither the stack nor the pins panel has a nav-bar toggle anymore, so
    // both default to their parked strip — always reachable on the footer
    // trail (stack: its left run since 2026-08-30; pins: its right run,
    // beside the dashboard block, since 2026-09-02), expanding on hover
    // (head glyph taps for touch) — instead of starting fully closed
    // (which, with no opener left, would strand them).
    // `maximized` (2026-09-06 PM — the thin header's GREEN light): the
    // expanded panel's height cap flips from --dock-stack-h to the full
    // window under the top tabs band. Persisted like `minimized`.
    stack: { open: true, minimized: true, maximized: false },
    pins: { open: true, minimized: true, maximized: false }
  }
}

function loadPanels () {
  const out = defaultPanels()
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    for (const key of Object.keys(out)) {
      // The stack and pins panels are permanent minimize-only fixtures with no
      // nav-bar toggle — they're ALWAYS at least the parked icon column, never
      // fully closed (a closed state would strand them). So `open` stays true
      // from the default; only the minimized flag persists (missing → keep the
      // parked default). This also self-heals any legacy blob that saved them
      // closed.
      const savedMin = saved?.[key]?.minimized
      if (savedMin !== undefined) out[key].minimized = !!savedMin
      const savedMax = saved?.[key]?.maximized
      if (savedMax !== undefined) out[key].maximized = !!savedMax
    }
  } catch (_) { /* storage unreadable — keep the defaults */ }
  return out
}

// Mobile pass (Thread H item 1, 2026-07-31): under this width the stack/pins
// widgets hide (CSS in _components.scss) and the layout stops reserving
// their column. Keep in sync with the @media blocks that key on it.
const MOBILE_MQ = '(max-width: 600px)'

// ── ⭐ THE PHONE'S TWO PANES (2026-12-08, user ask — docs/plans/
// mobile-redesign.md T1) ────────────────────────────────────────────────────
// Under MOBILE_MQ the feed and the side viewer no longer share the screen
// through the header rail's slide (composables/useHeaderSlide, the planet's
// drag — desktop only now). ONE state says which pane a phone shows:
//   · 'feed'   — the side viewer folds to its search head ("Ask talavero
//                anything…") at the screen's top, the rail right below it,
//                the feed under the rail;
//   · 'viewer' — the side viewer fills the run from the screen's top down
//                to the rail, and the rail sits right ON the footer.
// `setMobilePane(p)` is the ONLY writer. It persists the choice and paints
// `is-pane-feed` / `is-pane-viewer` on `<html>` (CSS keys its phone rules
// on those; the classes stand on a desktop too and nothing there reads
// them). useHeaderSlide watches `mobilePane` and turns it into the rail's
// `--header-y`, so every surface that already follows the rail follows the
// pane for free. Writers: the rail's arrow (MediaTabsBar `.media-tabs__pane`)
// and the side viewer whenever a link lands in it (SideViewer `push`).
export const MOBILE_PANES = ['feed', 'viewer']
const PANE_KEY = 'pathos_mobile_pane'
const loadPane = () => {
  try {
    const v = localStorage.getItem(PANE_KEY)
    return MOBILE_PANES.includes(v) ? v : 'feed'
  } catch (_) { return 'feed' }
}
const paintPane = (pane) => {
  if (typeof document === 'undefined') return
  const cl = document.documentElement.classList
  for (const p of MOBILE_PANES) cl.toggle('is-pane-' + p, p === pane)
}

const WIN_SIZE_KEY = 'pathos.winSize'
function loadWinSize () {
  try {
    const raw = JSON.parse(localStorage.getItem(WIN_SIZE_KEY)) || {}
    const px = (v) => (Number.isFinite(v) && v > 0 ? v : null)
    return Object.fromEntries(Object.entries(raw).map(([k, s]) => [k, { w: px(s?.w), h: px(s?.h), meld: !!s?.meld }]))
  } catch (_) { return {} }
}

export const useWindowsStore = defineStore('windows', {
  state: () => ({
    // Expanded windows, back → front (the last entry paints on top).
    order: [],
    panels: loadPanels(),
    // Transient 50/50 tiling: the schema builder requests a companion
    // editor (maker/uploader) beside it while capturing a new element into
    // a slot. { left: <window key>, right: <window key> } or null. Not
    // persisted — a reload lands back in normal stacking.
    split: null,
    // Per-chip horizontal offsets along the footer trail (px off each chip's
    // flow seat; persisted). See the TRAIL_KEY note above.
    trailOffsets: loadTrailOffsets(),
    // ⭐ 2026-12-08 (T4): the saved row was laid on the puzzle grid (a drop or
    // a settle since the grid exists). Until then a settle may pull pieces
    // into attachment (the flow seats' 6px gaps); after, it keeps every gap
    // the user left (utils/puzzleMagnets.js `settleRow`'s `magnet`).
    trailGridded: loadTrailGridded(),
    // ⭐ WINDOWS DRAG BY THEIR HEAD BAR (2026-10-12, user ask: "let me drag
    // any of the button's windows through the header bar"). Per dock key,
    // `{ x }` px off the window's own seat, composed into its CSS
    // `translate` (`--win-dx`, _components.scss) — SIDEWAYS ONLY since
    // 2026-10-31 (the `y` half let a window leave the bar). Session-only:
    // a reload puts every window back on its seat; a double-click on the head
    // bar does it at once. `utils/dockDrag.js` writes it.
    winDrag: {},
    // …and how far their edges were pulled: { [key]: { w, h, meld } } in px
    // (2026-12-28, utils/dockSize.js). Saved, unlike the offset.
    winSize: loadWinSize(),
    sizing: null, // the key whose edge is held right now
    // True under MOBILE_MQ — flips the rail reserves off. Kept live by
    // initViewportWatch() (called once from MainLayout).
    isMobile: typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia(MOBILE_MQ).matches
      : false,
    // The phone's pane — 'feed' | 'viewer' (THE PHONE'S TWO PANES above).
    // Read it anywhere; write it only through `setMobilePane`.
    mobilePane: loadPane(),
    // The kind the side viewer is showing ('posts', 'nodes', …; '' = nothing):
    // SideViewer writes it, the phone's pane arrow is inked by it (2026-12-24).
    viewerKind: ''
  }),

  getters: {
    // z-index derived from stack position, so a newly focused window always
    // paints over the ones opened before it.
    // Is any flyout standing (not parked)? A bar-born panel that does not
    // ride the focus order (the pins panel) asks this to know whether it
    // must lift over the bars too (the Z_TOP note, 2026-11-03).
    flyoutUp: (s) => s.order.some(isFlyoutKey),

    zOf: (s) => (key) => {
      const i = s.order.indexOf(key)
      if (isFlyoutKey(key)) return Z_TOP + 1 + Math.max(i, 0)
      if (i < 0) return Z_BASE
      // lifted over the bars only while a flyout is behind it (Z_TOP note)
      const lifted = s.order.slice(0, i).some(isFlyoutKey)
      return (lifted ? Z_TOP : Z_BASE) + 1 + i
    },

    // The parked-window chain hangs over a window that touches the header,
    // also when that window is lifted above the rail. It takes the window's
    // own z and wins the tie by standing last in the page, so a flyout
    // focused after the window still covers it.
    chainZ () {
      const touching = this.isMobile ? [] : this.order.filter((k) => this.winSize[k] && this.winSize[k].meld)
      return Math.max(Z_RAIL, ...touching.map((k) => this.zOf(k)))
    },

    // ⭐ NO SIDE PANEL STANDS AT THE RIGHT EDGE SINCE 2026-09-02 — the pins
    // widget rides the footer trail beside the dashboard block, as the stack
    // has since 2026-08-30. The column reserve these four getters drove
    // (page padding, the docks' `--dock-right`, the minitab inset) is
    // therefore ZERO everywhere; they stay as getters so MainLayout, the six
    // docks and NavigationBar keep reading one seam, and so a future
    // right-edge widget has its wiring waiting.
    railKeys: () => [],
    railWidth () { return 0 },
    dockRight () { return 0 },
    footerPanelInset () { return 0 },

    // How far a trail chip — or, since 2026-09-26, a strip — stands off its
    // flow seat, and, one binding away, how far the window it opens rides
    // with it. 0 on mobile: the chips and strips lose their grips there and
    // the docks go edge to edge.
    trailShiftOf () {
      // Only slider bodies ride an offset: a chip that LEFT the slider (the
      // uploader) may still have one persisted, and must ignore it.
      return (key) => (this.isMobile || !TRAIL_KEYS.includes(key) ? 0 : this.trailOffsets[key] || 0)
    },

    // The custom property a dock binds into its inline style — how far its
    // head bar has walked it along the bar (`winDrag`). Empty on mobile,
    // where every dock runs edge to edge.
    winDragStyle () {
      return (key) => {
        if (this.isMobile) return {}
        const d = this.winDrag[key]
        const s = this.winSize[key]
        return {
          ...(d ? { '--win-dx': d.x + 'px' } : {}),
          ...(s && s.w ? { '--win-w': s.w + 'px' } : {}),
          ...(s && s.h ? { '--win-h': s.h + 'px' } : {})
        }
      }
    },

    // A resized window's classes (2026-12-28, utils/dockSize.js): `is-tall`
    // stands at its own height, `is-melded` is locked onto the header's lip.
    winSizeClass () {
      return (key) => {
        const s = this.isMobile ? null : this.winSize[key]
        return { 'dock-window--sizable': true, 'is-tall': !!(s && s.h && !s.meld), 'is-melded': !!(s && s.meld), 'is-sizing': this.sizing === key }
      }
    },

    // Which side of the split a window sits on: 'left' | 'right' | null.
    splitSideOf: (s) => (key) => {
      if (!s.split) return null
      if (s.split.left === key) return 'left'
      if (s.split.right === key) return 'right'
      return null
    }
  },

  actions: {
    persist () {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.panels))
      } catch (_) { /* storage blocked — panels just won't survive reload */ }
    },

    // Write one chip's trail offset. Deliberately does NOT persist — a drag
    // writes on every pointermove and the bar calls persistTrail() once on
    // release (and after a reconcile pass).
    setTrailOffset (key, px) {
      if (!(key in this.trailOffsets)) return
      // two decimals, not whole px (2026-12-08): the footer's puzzle grid
      // steps in 6.25px cells (utils/puzzleMagnets.js)
      this.trailOffsets[key] = Math.round(px * 100) / 100
    },

    setWinDrag (key, x) {
      this.winDrag[key] = { x: Math.round(x) }
    },
    clearWinDrag (key) {
      delete this.winDrag[key]
    },

    // `{ w, h, meld }`, any part of it. Like the trail, a drag writes on every
    // pointermove and saves once, on release.
    setWinSize (key, part) {
      this.winSize[key] = { ...this.winSize[key], ...part }
    },
    persistWinSize () {
      try { localStorage.setItem(WIN_SIZE_KEY, JSON.stringify(this.winSize)) } catch (_) { /* storage blocked */ }
    },

    persistTrail () {
      try {
        this.trailGridded = true
        localStorage.setItem(TRAIL_KEY, JSON.stringify({ ...this.trailOffsets, _grid: TRAIL_GRID }))
      } catch (_) { /* storage blocked — offsets just won't survive reload */ }
    },

    // Keep isMobile live across resizes/orientation flips. Idempotent —
    // MainLayout calls it once on mount; the listener lives for the app.
    initViewportWatch () {
      if (this._mqWatched || typeof window === 'undefined' || !window.matchMedia) return
      this._mqWatched = true
      const mq = window.matchMedia(MOBILE_MQ)
      const apply = () => { this.isMobile = mq.matches }
      apply()
      if (mq.addEventListener) mq.addEventListener('change', apply)
      else mq.addListener(apply)
      paintPane(this.mobilePane)
    },

    // THE PHONE'S PANE (the note at MOBILE_PANES) — the only writer. An
    // unknown value is ignored; the same value is a no-op (no repaint, no
    // write). Safe to call on a desktop: the state moves, nothing reads it.
    setMobilePane (pane) {
      if (!MOBILE_PANES.includes(pane)) return
      if (pane === this.mobilePane) { paintPane(pane); return }
      this.mobilePane = pane
      paintPane(pane)
      try { localStorage.setItem(PANE_KEY, pane) } catch (_) { /* private mode */ }
    },
    toggleMobilePane () {
      this.setMobilePane(this.mobilePane === 'viewer' ? 'feed' : 'viewer')
    },

    focus (key) {
      this.release(key)
      this.order.push(key)
    },

    release (key) {
      const i = this.order.indexOf(key)
      if (i >= 0) this.order.splice(i, 1)
      // The split's right side going away (minimized/closed) ends the
      // 50/50 tiling — the left window returns to its normal footprint.
      // (Any armed capture stays armed; delivery doesn't need the split.)
      if (this.split && this.split.right === key) this.exitSplit()
    },

    openPanel (key) {
      const p = this.panels[key]
      p.open = true
      p.minimized = false
      this.focus(key)
      this.persist()
    },

    closePanel (key) {
      const p = this.panels[key]
      p.open = false
      p.minimized = false
      this.release(key)
      this.persist()
    },

    minimizePanel (key) {
      this.panels[key].minimized = true
      this.release(key)
      this.persist()
    },

    restorePanel (key) {
      this.panels[key].minimized = false
      this.focus(key)
      this.persist()
    },

    // The thin header's green light (2026-09-06 PM): full height ⇄ the
    // widget's own cap. A preference, not a posture — it survives parking,
    // so the panel comes back as tall as it was left.
    toggleMaximizePanel (key) {
      const p = this.panels[key]
      if (!p) return
      p.maximized = !p.maximized
      this.persist()
    },

    enterSplit (left, right) {
      this.split = { left, right }
    },

    exitSplit () {
      this.split = null
    },

    // Footer-button semantics: closed → open, parked → restore,
    // expanded → close.
    togglePanel (key) {
      const p = this.panels[key]
      if (!p.open) this.openPanel(key)
      else if (p.minimized) this.restorePanel(key)
      else this.closePanel(key)
    }
  }
})
