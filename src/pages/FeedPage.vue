<!--
  FEED — new container layout (2026-07-25).

  Geometry: one transparent horizontal scroll track that fills the window slot
  left over by the chrome — from the very TOP of the window (it runs UP OVER
  the frieze crown strip), over the nav bar, right of the drawer, left of the
  stack/pins column — with a single indigo container box LEFT-PACKED in it
  at 45% width (2026-08-02 user ask, +5 over the 40% that 2026-07-27's
  three sizing passes settled on: 50% → 30% → 40%),
  full slot height, a sliver of daylight off the drawer's edge.

  The container is no longer empty (2026-07-25): the post stream that was
  parked in FeedPageLegacy.vue now lives inside it as `FeedStream`, refitted
  to the column (one column, detail panel unfolding in place, its own
  scrolling well). FeedPageLegacy stays verbatim and unrouted as the restore
  point for the old full-page surface.

  THE FLYOUT LEFT THIS PAGE with the 2026-08-17 FUSION. From 2026-07-26 the
  page owned a single detail box in a computed `.feed-flyout` slot beside
  the column — selection state, Escape, maximize, a scroll-follow mirror,
  park flags in `stores/flyouts.js`. All of it died when the box joined the
  floating-viewer family: a card trigger now SPAWNS a free window
  (`stores/flyoutViewers.js` → ElementFlyoutHost in MainLayout), placed by
  the fit engine, dragged anywhere, N at a time. What the page still owns
  is the two doors — `select` from the cards, and the `?flyout=<ref>`
  query — and the lit marks the store answers back.
-->
<template>
  <q-page class="feed-page" :style-fn="pageStyleFn">
    <!-- Transparent track: the horizontal scroller. Its box IS the free
         window slot (see .feed-page) and reaches the window's top edge, so
         anything laid inside it scrolls sideways without ever moving the page
         itself, and stands OVER the crown strip. -->
    <div ref="trackEl" class="feed-track">
      <!-- Feed container — left-packed, 45% of the track's width, window top
           to nav bar. Its two side EDGES are vertical
           frieze bars (the crown strip turned 90° CW, indigo colorway),
           lips facing inward. They are a MIRRORED PAIR (2026-07-25): variant
           A on the left, variant B — the same bar with its waves flipped
           horizontally — on the right, so the two edges reflect each other
           across the box instead of repeating. The box wears the bars' own
           plaque tone, so frame and field are one continuous material, and
           casts a soft shadow off each side so it reads as standing above
           the page. They are THINNER than the crown strip since 2026-08-07
           (user ask) — see `.feed-container__edge`.
           ⭐ SINCE 2026-08-27 EACH BAR IS INLAID IN ITS RAIL — the top header
           rail's composition (coat bar + rim + inlaid band) turned 90°, the
           band's plate `--indigo-7` under a flat `--plaque-flat` motif. The
           A/B mirroring above is untouched by it. The two style blocks
           (`.feed-container__rail`, `.feed-container__edge`) carry the
           recipe; the "one continuous material" claim two sentences up has
           been history since 08-07 and stays as the record. -->
      <div
        ref="boxEl"
        class="feed-container"
        :class="[
          { 'is-sizing': !!sizing, 'is-collapsed': collapsed, 'is-frozen': frozen },
          sizing ? 'is-sizing--' + sizing : null
        ]"
        :style="boxStyle"
      >
        <!-- ── THE TWO RAILS (2026-08-18, user ask; BARE since 2026-08-21) ──
             Each frieze bar is wrapped, because the bar itself opts out
             of the pointer entirely (`FriezeBarVertical`'s `pointer-events:
             none` — it is decoration and says so). The wrapper is what
             hovers and what takes the resize drag; the bar
             inside it is untouched, still purely a plate with a motif on it.
             That split is deliberate: the day this surface wants a bar with
             no grip on it, the grip comes off here and the frieze family
             never learns about resizing.

             ⚠ NOTHING STANDS ON THE BARS ANY MORE (2026-08-21, user ask:
             "keep the frieze bars clean … their pattern fully displayed").
             The rails carried two keys each for three days — a fold key
             riding Talavero's board and a ↔ grip at mid height, both plates
             the bar's full width — and every one of them was a blank tablet
             laid OVER the meander. The keys went, and the FOLD went with
             them: the keys were its only door (the stub deliberately took no
             press of its own), so the container no longer folds shut. The
             resize drag survives — it lives on the rail's strip of space and
             costs the motif nothing: a cursor, a title, and a silhouette
             glow that never covers a single wave. -->
        <div
          ref="railL"
          class="feed-container__rail feed-container__rail--l"
          :title="railTitle"
          @click="onRailClick"
          @pointerdown="onRailDown($event, 'l')"
        >
          <!-- ⭐ `slim` SINCE 2026-08-27 (user ask: "exchange the frieze
               patterns … I want the thin one on the feed and the thick one
               on the header. Do not exchange the coloring style") — the
               one-wave pattern the header band gave up in the same pass:
               layer two alone, mask `b`, the wave that carries the
               full-width centre rule. Coloring and geometry both stay — see
               `.feed-container__edge` for the two dials slim makes the host
               restate (width and the rules' 1px). -->
          <FriezeBarVertical lip="right" slim class="feed-container__edge" />
        </div>
        <div id="feed-body" class="feed-container__body" :inert="collapsed">
          <!-- `pins-changed` is a PASS-THROUGH, not this page's business: a
               card's cap can pin a post, and the pins widget that has to
               reload lives in MainLayout. The page re-emits so the layout's
               `pinsRefreshKey` hears it through the router-view, which is the
               same route ElementFlyoutHost's tack takes.
               `select` (the foot's references button AND the cap's
               open_in_new, merged 2026-08-17) SPAWNS the post's flyout
               viewer — one window per element, re-triggering fronts it —
               and `open-ids` lights the pressed triggers on every card
               whose window is open. -->
          <FeedStream
            :open-ids="flyouts.openPostIds"
            @select="onSelect"
            @pins-changed="$emit('pins-changed')"
            :thread-host="sideHome"
            @thread="onThread"
          />
        </div>
        <div
          ref="railR"
          class="feed-container__rail feed-container__rail--r"
          :title="railTitle"
          @click="onRailClick"
          @pointerdown="onRailDown($event, 'r')"
        >
          <!-- slim WITH its mirror — the pattern exchange never touches the
               A/B pair: B's slim wave is `b-rot90-mirror`, A's is `b-rot90`,
               so the two edges still reflect (the ask's standing constraint). -->
          <FriezeBarVerticalB lip="left" slim class="feed-container__edge" />
        </div>
        <!-- THE FOLD KEY: hangs off the right bar's outer side, in the gap
             before the side viewer, so no wave of either bar is covered. -->
        <button
          v-if="!phone"
          data-obs="feed.fold"
          type="button"
          class="feed-container__fold"
          :aria-expanded="collapsed ? 'false' : 'true'"
          aria-controls="feed-body"
          :aria-label="collapsed ? $t('pages.feed.expand') : $t('pages.feed.collapse')"
          :title="collapsed ? $t('pages.feed.expand') : $t('pages.feed.collapse')"
          @click="toggleFold"
        >
          <q-icon :name="collapsed ? 'chevron_right' : 'chevron_left'" size="12px" />
        </button>
      </div>
      <!-- ── THE SIDE VIEWER (2026-10-01, user ask) — the persistent grey
           window on the track's remaining width, right of the container:
           a flex sibling, so it follows the rails' drag for free. See
           `components/viewer/SideViewer.vue`; `pins-changed` rides the
           same route up as the stream's. -->
      <SideViewer ref="sideViewer" @pins-changed="$emit('pins-changed')" />
    </div>
  </q-page>
</template>

<script>
import { defineComponent, ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { useFlyoutViewersStore } from 'src/stores/flyoutViewers'
import FriezeBarVertical from 'src/components/layout/FriezeBarVertical.vue'
import FriezeBarVerticalB from 'src/components/layout/FriezeBarVerticalB.vue'
import FeedStream from 'src/components/posts/FeedStream.vue'
import SideViewer from 'src/components/viewer/SideViewer.vue'
import { anchorSeam, releaseSeam, seamHeld, seamStub } from 'src/composables/useSeamAnchor'
import { phonePortrait } from 'src/composables/usePhonePortrait'
import { t } from 'src/i18n'

// ── THE CONTAINER'S GEOMETRY (2026-08-18, user ask) ──────────────────────
// Three numbers and one flag are all this surface's new sizing needs, and
// every one of them is a CLAMP rather than a size: the box keeps deciding its
// own width from a percentage, and these only say where it may not go.
//
// GAP — the daylight the box must keep at each end of the track, which is what
// "never touch the left drawer" and "never touch the stack and pin sidebars"
// actually reduce to. ⚠ THE TRACK ALREADY IS THAT SLOT: MainLayout's
// `q-page-container` pads left by the drawer and right by `windows.railWidth`
// (the parked stack/pins column), so a box clamped INSIDE the track's client
// box cannot reach either of them by construction. Nothing here reads a
// drawer width or a rail width, and nothing here should start to — the day a
// third piece of chrome carves the slot, this file is already correct.
//
// MIN_VW — the floor the user set for a horizontal collapse: **25% of the
// SCREEN** (15% until 2026-08-18's last ask), not of the track, so it does not
// shrink along with the slot when a dock opens. Restated as `min-width: 25vw`
// in the stylesheet, which is the guarantee; this is the copy the drag reads
// so the gesture STOPS at the floor instead of running past a wall it cannot
// see.
//
// (A FOLD lived beside this ramp for three days — 2026-08-18 → 08-21, the box
// collapsing to its two bars behind a pair of keys that stood ON them. It
// went with the keys: see the rails' template note.)
const GAP = 8
// (SIDE_MIN 120 — the least rail slide at which a phone's strip could hold a
// card — stood here 2026-10-08 → 12-08; the phone's pane replaced the slide.)
const MIN_VW = 0.25
const STORE_KEY = 'pathos_feed_geometry'
// A rail's box (2 + 13 + 2 of coat and frieze, 1 of rim) and the fold's motion.
const RAIL_W = 18
const FOLD_MS = 220

export default defineComponent({
  name: 'FeedPage',
  components: { FriezeBarVertical, FriezeBarVerticalB, FeedStream, SideViewer },
  // Declared so it does NOT fall through to the root element as a DOM
  // listener — MainLayout binds it on the router-view.
  emits: ['pins-changed'],
  setup () {
    // Quasar's default style-fn stamps an inline `min-height` on the page
    // derived from the layout height — which would make the page taller than
    // the slot and hand the window a vertical scrollbar. This page sizes
    // itself in CSS instead, so hand back nothing.
    const pageStyleFn = () => ({})

    // The flyout viewers (the fused window family, 2026-08-17). The page
    // holds NO viewer state of its own any more — a trigger spawns, the
    // store dedupes per element and fronts an existing window, and the
    // windows live in MainLayout's host across every route.
    const flyouts = useFlyoutViewersStore()
    const route = useRoute()

    const onSelect = (item) => { flyouts.spawnPost(item) }

    // A card's foot THREAD DOORS (2026-10-07): the post goes to the side
    // viewer with that section open. A phone hides the side viewer (≤600px,
    // its own @media), so there FeedStream is no thread host: the comment
    // door opens the card's own CommentMaker, the fork door the post's
    // window.
    const sideViewer = ref(null)
    const phoneMq = window.matchMedia('(max-width: 600px)')
    const phone = ref(phoneMq.matches)
    const onPhone = (e) => { phone.value = e.matches }
    phoneMq.addEventListener('change', onPhone)
    onBeforeUnmount(() => phoneMq.removeEventListener('change', onPhone))
    // ⭐ 2026-10-08: THE VIEWER HAS A PHONE HOME — the strip above the slid
    // rail (SideViewer's phone block) — so the stream is the thread host on a
    // phone too, as long as the rail stands low enough for that strip to
    // hold a card. Slid to the top, the threads go to the flyouts as they
    // did while the viewer was hidden under 600px.
    // ⭐ 2026-12-08: ALWAYS — a phone's side viewer is a whole pane now
    // (windows.js `mobilePane`), and a thread door that lands there flips the
    // phone to it (SideViewer `push`), so no slide is ever too short for it.
    const sideHome = computed(() => true)
    const onThread = (item, slot) => {
      if (sideViewer.value) sideViewer.value.show(item, slot)
    }

    // The REF DOOR (2026-07-31 as the deferred G8 item, skeletons only;
    // nodes/ refs since 2026-08-17): `/#/feed?flyout=skeletons/<hash>`,
    // `?flyout=nodes/<hash>` or a bare skeleton id spawns a viewer on that
    // element — the window picks the face per kind, and a ref that
    // resolves to a post steps forward to its card. Read on entry and on
    // in-place route changes.
    watch(() => route.query.flyout, (v) => {
      if (v) flyouts.spawnRef(String(v))
    }, { immediate: true })

    // ── THE TWO RAILS (2026-08-18, user ask; the FOLD they carried is GONE
    // since 2026-08-21 — see the template note) ─────────────────────────
    // The container's arrangement lives HERE and nowhere else, because this
    // file is the only one that owns the container: the rails are this
    // page's own markup and nothing below this page holds a copy.
    const trackEl = ref(null)
    const boxEl = ref(null)

    // FRACTIONS OF THE TRACK, never pixels — `null` until someone drags,
    // which is what leaves the stylesheet's 45%/2.5% in charge until then.
    // The unit matters: a percentage follows the slot when a dock opens, the
    // drawer swings or the window resizes, exactly as the two defaults it
    // replaces always have. Pixels would need a handler for every one of
    // those and would still read as a box that forgot its proportion.
    const widthPct = ref(null)
    const leftPct = ref(null)

    // Which rail is being dragged ('l' | 'r' | null) — the class it drives
    // keeps the hovered rail lit while the pointer is outside
    // it, which it will be for most of any real drag.
    const sizing = ref(null)

    // ── THE FOLD. The feed closes to its two bars, held together at the
    // screen's left end, and the side viewer takes the room. Two reasons to
    // be folded: `folded`, the reader's own choice (kept with the geometry),
    // and `linked`, an element link opened from outside (never kept: a link
    // must not rearrange the reader's feed). A phone shows one pane at a
    // time and folds nothing.
    const folded = ref(false)
    const linked = ref(!!route.meta.element || !!window.history.state?.feedFolded)
    const collapsed = computed(() => !phone.value && (folded.value || linked.value))
    // The feed's content keeps its open width while folded and in motion, so
    // no card is re-measured at a width nobody reads it at.
    const moving = ref(false)
    const frozen = computed(() => collapsed.value || moving.value)
    let foldTimer = null
    watch(collapsed, () => {
      moving.value = true
      clearTimeout(foldTimer)
      foldTimer = setTimeout(() => { moving.value = false }, FOLD_MS)
      settle()
    })
    const toggleFold = () => {
      const open = collapsed.value
      folded.value = !open
      linked.value = false
      const st = window.history.state
      if (st?.feedFolded) window.history.replaceState({ ...st, feedFolded: false }, '')
      persist()
    }
    const onRailClick = () => { if (collapsed.value) toggleFold() }
    // An element link folds the feed; going back to `/feed` unfolds it, except
    // when the viewer itself let go of the link (SideViewer `letGo`).
    watch(() => route.fullPath, () => {
      if (route.meta.element) linked.value = true
      else if (route.meta.feed && !window.history.state?.feedFolded) linked.value = false
    })

    // ── PERSISTED, and for the same reason the head box's own offset is:
    // where you put the walls of a room is an ARRANGEMENT, not a lens you
    // look through, and coming back from a post to find the feed re-widened
    // would read as the drag having been undone. It rides `localStorage`
    // rather than the StateHolder that carries `headY`, deliberately: a
    // holder is keyed by route, this page and `FeedStream` are the SAME
    // route, and two holders on one key are two hands on one dial — each
    // `saveState` writes its own snapshot over the other's. The dock stores
    // (`stores/dashboard.js`, `stores/chat.js`) are the house pattern for a
    // per-browser arrangement, and this is one of those.
    const persist = () => {
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify({
          w: widthPct.value, l: leftPct.value, folded: folded.value
        }))
      } catch (_) { /* private mode — the arrangement is simply not remembered */ }
    }

    const restore = () => {
      try {
        const raw = JSON.parse(localStorage.getItem(STORE_KEY) || 'null')
        if (!raw) return
        if (typeof raw.w === 'number') widthPct.value = raw.w
        if (typeof raw.l === 'number') leftPct.value = raw.l
        folded.value = raw.folded === true
        // A snapshot from the fold's three days (2026-08-18 → 08-21) may
        // still carry `c` (folded) and `k` (the board's line). Both are
        // simply ignored: a browser that was left folded comes back OPEN,
        // which is the only state the container has now.
      } catch (_) { /* unreadable = never arranged */ }
    }

    // The box's inline arrangement — a margin and a flex-basis, both
    // fractions of the track, both absent until the first drag.
    // ⭐ 2026-10-13 (user ask, phone portrait only: "hiding the left frieze
    // bar and showing only its inner lip sticking to the left end of the
    // screen. Fix that part … so it cannot be moved away from there"): the
    // box's left edge IS the screen's — the stored left offset is not drawn
    // (the stylesheet's portrait block zeroes the margin), and the left
    // rail's resize + THE MOVE are refused in `onRailDown`.
    // ⭐ 2026-11-03 (user ask: "in the case of mobile mode, we want to keep the
    // visible indigo frieze bar on the right pinned to its position on the
    // right on its most expanded setting so we do not lose space"): the RIGHT
    // edge is pinned too — the stored width is not drawn either (the
    // stylesheet's portrait `flex` IS the widest the clamp allows), and the
    // right rail's resize is refused as well. Both stored fractions are kept
    // for the desktop and landscape postures.
    // ⭐ 2026-12-23 — ON THE HEADER BOARD'S COLUMNS (user ask: the rails run up
    // through the header with "puzzle squares on the sides … so i can then
    // attach stuff to them"). A rail is 18px, three board cells, so once its
    // edge is on a column its extension, the teeth and every piece locked into
    // them are too. The fractions stay the truth; what is DRAWN is the nearest
    // place where both rails stand on the grid (≤ 3px away), so a drag steps
    // one cell at a time like the header's pieces. `track` = the measured
    // slot; until it is known, and on a phone, the fractions draw themselves.
    const track = ref(null) // { left, w, right: the board's origin, cell }
    const RIM = 1 // the box's own side border, outside each rail
    const measureTrack = () => {
      const el = trackEl.value
      if (!el || !el.clientWidth) return
      const html = document.documentElement
      const t = { left: el.getBoundingClientRect().left, w: el.clientWidth, right: html.clientWidth, cell: parseFloat(getComputedStyle(html).getPropertyValue('--media-tabs-check-cell')) || 6 }
      if (!track.value || Object.keys(t).some((k) => t[k] !== track.value[k])) track.value = t
    }
    // The open box on the board's columns, folded or not: { l, r } in the track.
    const openBox = computed(() => {
      const t = track.value
      if (t && !phone.value) {
        const col = (x) => t.right - t.left - Math.round((t.right - t.left - x) / t.cell) * t.cell
        const l0 = (leftPct.value ?? 0.025) * t.w
        // the left rail keeps two cells to its left: its extension's arms
        const l = Math.max(col(l0 + RIM), col(2 * t.cell + t.cell / 2)) - RIM
        const r = col(l0 + (widthPct.value ?? 0.45) * t.w - RIM) + RIM
        return { l, r }
      }
      return null
    })
    const boxStyle = computed(() => {
      const st = {}
      if (phonePortrait.value) return st
      const b = openBox.value
      if (b) st['--feed-body-w'] = (b.r - b.l - 2 * RIM - 2 * RAIL_W) + 'px'
      if (collapsed.value) return { ...st, marginLeft: '0px', flex: `0 0 ${2 * RAIL_W + 2 * RIM}px` }
      if (b) return { ...st, marginLeft: b.l + 'px', flex: `0 0 ${b.r - b.l}px` }
      if (leftPct.value != null) st.marginLeft = (leftPct.value * 100).toFixed(3) + '%'
      if (widthPct.value != null) {
        st.flex = '0 0 ' + (widthPct.value * 100).toFixed(3) + '%'
      }
      return st
    })

    const railTitle = computed(() => (phonePortrait.value ? null : collapsed.value ? t('pages.feed.expand') : t('pages.feed.resize')))

    // ── The drag. Pointer Events with capture on the rail, the same hygiene
    // the head box and the media windows keep: one gesture at a time, the
    // pointer may outrun the element, the body's selection and cursor are
    // parked for the gesture, and ONE teardown that release, cancel and
    // unmount all reach.
    let pid = null
    let capEl = null
    let originX = 0
    let baseLeft = 0
    let baseW = 0
    let trackW = 0

    // The floor, in px against the current window — the user's 25vw.
    const minWidth = () => window.innerWidth * MIN_VW

    // ── ONE PLACE DECIDES WHERE THE BOX MAY STAND, and it does it PER
    // ANCHOR, because the two rails are not the same gesture mirrored:
    //
    //  · LEFT rail — the box's RIGHT edge is fixed. The wall you are holding
    //    is the one that moves; the far side staying put is what makes the
    //    gesture read as moving THAT bar rather than sliding the container.
    //    So the free variable is `l`, bounded by GAP below (the drawer),
    //    `right - room` below as well (a box may not be wider than the slot),
    //    and `right - minW` above (the 25vw floor).
    //  · RIGHT rail — the LEFT edge is fixed and `w` is the free variable,
    //    capped so the right edge stops GAP short of the rail column.
    //
    // ⚠ THEY WERE ONE FUNCTION FIRST AND IT WAS WRONG in both directions:
    // clamping `l` after `w` let a right-rail drag shove the LEFT edge over
    // (measured: the box's x went 75.8 → 50 on a drag that should not have
    // touched it), and re-pinning the right edge after a shared clamp let a
    // left-rail drag past its floor escape the track entirely (measured: x
    // = −1070, a box 1112px left of the drawer). Anchor first, clamp second.
    // ⭐ THE BADGE'S SEAT (2026-10-08): the planet badge stands `sep` right of
    // Forward, and Forward stands ON this box's right rail — so the box keeps
    // badge + sep of track free past its right edge, at every clamp (resize,
    // move, nudge, reclamp). Measured off the badge itself (48 on a desktop,
    // 36 on a phone) and the rail's sep token; 52 when the rail is not up.
    const reserve = () => {
      const b = document.querySelector('.media-tabs__planet')
      // ⭐ 2026-12-08: no planet on a phone (the pane arrow) — the phone's
      // column token less the GAP the clamps add on their own.
      if (phone.value) { // (its planet is inside the feed's span, 2026-12-24)
        const col = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--phone-feed-reserve')) || 35
        return Math.max(0, col - GAP)
      }
      // (a phone's planet is turned a quarter-turn — the bounding box is the
      // TURNED box, 21 wide, which is exactly the column it takes)
      const w = b ? b.getBoundingClientRect().width : 48
      const sep = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--media-tabs-sep')) || 4
      return w + sep
    }
    const limits = () => ({ minW: minWidth(), room: Math.max(minWidth(), trackW - 2 * GAP - reserve()) })

    const onMove = (e) => {
      if (e.pointerId !== pid) return
      const dx = e.clientX - originX
      const { minW, room } = limits()
      let l = baseLeft
      let w = baseW
      if (sizing.value === 'l') {
        const right = baseLeft + baseW
        l = Math.max(baseLeft + dx, GAP, right - room)
        l = Math.min(l, right - minW)
        w = right - l
      } else if (sizing.value === 'm') {
        // ⭐ THE MOVE (2026-10-08, user ask: "drag the feed container so I can
        // move it horizontally across the screen"): the whole box slides along
        // the track at its width — GAP at the left end, the badge's reserve at
        // the right. Lent to the top rail's grips through useSeamAnchor.
        w = baseW
        l = Math.min(Math.max(baseLeft + dx, GAP), Math.max(GAP, trackW - GAP - reserve() - w))
      } else {
        w = Math.max(baseW + dx, minW)
        w = Math.min(w, Math.max(minW, trackW - GAP - reserve() - baseLeft))
      }
      leftPct.value = l / trackW
      widthPct.value = w / trackW
    }

    const teardown = () => {
      if (capEl) {
        capEl.removeEventListener('pointermove', onMove)
        capEl.removeEventListener('pointerup', end)
        capEl.removeEventListener('pointercancel', end)
        if (pid != null && capEl.hasPointerCapture?.(pid)) capEl.releasePointerCapture(pid)
      }
      capEl = null
      pid = null
      sizing.value = null
      document.body.style.userSelect = ''
      document.body.style.cursor = ''
    }

    const end = (e) => {
      if (e && e.pointerId !== pid) return
      teardown()
      persist()
    }

    const onRailDown = (e, side) => {
      if (pid != null || e.button !== 0) return
      if (collapsed.value) return // a press opens it (onRailClick)
      if (phonePortrait.value) return // pinned at both edges on a phone (boxStyle note)
      const track = trackEl.value
      const box = boxEl.value
      if (!track || !box) return
      const tr = track.getBoundingClientRect()
      const br = box.getBoundingClientRect()
      // `+ scrollLeft` because the track is a horizontal scroller. It should
      // never be scrolled — the clamp keeps the box inside the slot, which is
      // the whole point of it — but reading the offset in the track's own
      // coordinates rather than the viewport's costs one term and survives
      // the day something else puts content in there.
      baseLeft = br.left - tr.left + track.scrollLeft
      baseW = br.width
      trackW = track.clientWidth
      originX = e.clientX
      pid = e.pointerId
      capEl = e.currentTarget
      sizing.value = side
      e.preventDefault()
      capEl.setPointerCapture?.(pid)
      capEl.addEventListener('pointermove', onMove)
      capEl.addEventListener('pointerup', end)
      capEl.addEventListener('pointercancel', end)
      document.body.style.userSelect = 'none'
      document.body.style.cursor = side === 'm' ? 'grabbing' : 'col-resize'
    }

    // ── RE-CLAMP WHEN THE SLOT CHANGES. Percentages follow the track on
    // their own, so this is not about the SIZE — it is about the two floors
    // that are not percentages: `GAP` is px and `MIN_VW` is a share of the
    // window. Open a dock (the track narrows without a window resize, which
    // is why this is a ResizeObserver and not a `resize` listener) or shrink
    // the window and a stored fraction can fall under 25vw or push the box
    // into the rail.
    // ── THE RIGHT RAIL ANCHORS THE TOP RAIL'S BADGE (2026-09-29, user ask:
    // the hexagon "sticking to the frieze bar below, both aligned and
    // centered horizontally") ────────────────────────────────────────────
    // While this page stands, the centre of its right rail is published
    // through `useSeamAnchor` and `MediaTabsBar` slides its seam onto it.
    // The rail moves for four reasons and each one publishes: the track
    // resizes (the ResizeObserver below), the container is dragged wider
    // or narrower (the two refs), the track scrolls sideways, and the
    // 0.18s flex/margin transition the container runs AFTER a change —
    // which is why `settle` measures every frame for a little longer than
    // the transition lasts instead of once: a single read would catch the
    // container mid-flight and park the badge where the rail was passing.
    const railR = ref(null)
    let settleRaf = 0
    // ⭐ THE GRIP (2026-09-29 PM, "make sure i can drag them together"): the
    // badge's press IS a right-rail press — `onRailDown` captures on the
    // event's own currentTarget, so the badge keeps the pointer and the
    // rail lights as it does for its own drag. `nudge` is the keyboard's
    // twin: the same right-anchored width clamp, by px.
    // ⭐ 2026-10-08: what the rail's row borrows from this page is THE MOVE —
    // a press on either perforated grip up there is this very `onRailDown`
    // with side 'm', captured on the grip. (From 09-29 PM to this it lent the
    // right rail's resize and a px nudge to the badge, which rode that rail;
    // the badge is the rail's vertical handle now and resizes nothing.)
    const seamGrip = {
      shift: (e) => onRailDown(e, 'm')
    }
    const railL = ref(null)
    const publish = () => {
      const el = railR.value
      if (!el) return
      const r = el.getBoundingClientRect()
      if (collapsed.value) {
        anchorSeam(null, seamGrip, null, null)
        seamStub.value = Math.round(r.right)
        return
      }
      seamStub.value = null
      const l = railL.value ? railL.value.getBoundingClientRect() : null
      // ⭐ 2026-10-08: BOTH rails' edges ride along — the top rail seats Back
      // and Forward on them and lays its glass between (useSeamAnchor paints
      // them on `<html>`).
      const rails = r.width && l && l.width ? { ll: l.left, lr: l.right, rl: r.left, rr: r.right } : null
      anchorSeam(r.width ? r.left + r.width / 2 : null, seamGrip, r.width ? r.right : null, rails)
    }
    const settle = () => {
      const until = performance.now() + 320
      const tick = () => {
        publish()
        settleRaf = performance.now() < until ? requestAnimationFrame(tick) : 0
      }
      cancelAnimationFrame(settleRaf)
      settleRaf = requestAnimationFrame(tick)
    }
    watch([widthPct, leftPct, phonePortrait], settle)
    watch(sizing, (side) => { seamHeld.value = !!side })

    let ro = null
    const reclamp = () => {
      const track = trackEl.value
      if (!track) return
      if (widthPct.value == null && leftPct.value == null) return
      trackW = track.clientWidth
      if (!trackW) return
      // LEFT-ANCHORED, like the right rail: a slot that narrowed takes it out
      // of the box's WIDTH and leaves its left edge where the user put it.
      // Both edges are pinned on a phone (2026-11-03) — nothing stored is
      // drawn there, so nothing stored is re-clamped against a phone's track
      // (it would shrink the desktop's arrangement on the way through).
      if (phonePortrait.value) return
      const { minW } = limits()
      const l0 = Math.min(Math.max((leftPct.value ?? 0.025) * trackW, GAP), Math.max(GAP, trackW - GAP - reserve() - minW))
      const w0 = Math.min(Math.max((widthPct.value ?? 0.45) * trackW, minW), Math.max(minW, trackW - GAP - reserve() - l0))
      const l = l0 / trackW
      const w = w0 / trackW
      if (Math.abs(l - (leftPct.value ?? 0)) > 0.0005 || Math.abs(w - (widthPct.value ?? 0)) > 0.0005) {
        leftPct.value = l
        widthPct.value = w
        persist()
      }
    }

    onMounted(() => {
      restore()
      measureTrack()
      settle()
      if (trackEl.value) trackEl.value.addEventListener('scroll', publish, { passive: true })
      if (typeof ResizeObserver === 'undefined') return
      ro = new ResizeObserver(() => { measureTrack(); reclamp(); settle() })
      if (trackEl.value) ro.observe(trackEl.value)
      if (boxEl.value) ro.observe(boxEl.value)
    })

    onBeforeUnmount(() => {
      if (ro) ro.disconnect()
      ro = null
      cancelAnimationFrame(settleRaf)
      clearTimeout(foldTimer)
      if (trackEl.value) trackEl.value.removeEventListener('scroll', publish)
      releaseSeam()
      teardown()
    })

    return {
      sideViewer,
      phone,
      sideHome,
      onThread,
      pageStyleFn,
      flyouts,
      onSelect,
      trackEl,
      boxEl,
      railR,
      railL,
      boxStyle,
      sizing,
      collapsed,
      frozen,
      toggleFold,
      onRailClick,
      railTitle,
      onRailDown
    }
  }
})
</script>

<style lang="scss" scoped>
// The free window slot. Left and right are already carved by the layout:
// MainLayout's q-page-container pads left by the drawer and right by
// windows.railWidth (the parked stack/pins column). The vertical span is
// ours to state — the nav bar is fixed, so the page subtracts it by hand.
//
// The slot starts UNDER THE SILVER RAIL and nothing above it (2026-08-12).
// It used to reach y=0 with a negative `margin-top` cancelling
// q-page-container's `padding-top: var(--frieze-h)`, so the track ran UP OVER
// the fixed crown strip. That strip is deleted (user ask) and the container
// pads down by `--media-tabs-h` alone, which is the same line the column's top
// edge already sat on — so the cancel came off with the strip. ⚠ It is why the
// height below subtracts --media-tabs-h and NOT --frieze-h: one band up there,
// and the page box starts under it.
//
// ── AND IT STOPS ON THE NAV BAR'S TOP EDGE, EXACTLY (2026-08-12, user ask:
// "the feed container's lower edge starts drawing from the top edge of the
// footer") ── The column is a box STANDING ON the bar: its lower edge — the
// border and both frieze bars' bottom caps — is drawn on the bar's own top
// edge, and the whole bar stays visible and clickable below it. Two things
// this height has to name, and it only named one for months:
//
//  · `--nav-footer-h` — the fixed bar the page must subtract by hand.
//  · `--media-tabs-h` — the PERMANENT band above the crown strip, which
//    `q-page-container` pads DOWN by (MainLayout states both tokens in its
//    `paddingTop`) while the negative margin above cancels only `--frieze-h`.
//    So the page box starts ~5px down and, without this second term, its
//    bottom hung those same ~5px INTO the bar — a hairline of column over
//    the plaque, and `documentElement.scrollHeight` 5px past `innerHeight`
//    (the vertical scrollbar `pageStyleFn` exists to prevent). Subtracting
//    the band lands the edge on the bar's line and squares the page's
//    scroll height with the window at last.
//
// ⚠ THE COLUMN NO LONGER RUNS PAST THE BAR TO THE WINDOW FLOOR. That
// behaviour stood from 2026-08-02 (desktop only, `min-width: 1024px`) and for
// part of 2026-08-12, when a first reading of this ask widened its gate to
// `601px`; the ask turned out to be the opposite one — the bottom edge should
// be DRAWN, not bled off the screen — so the growth block (`height: 100vh` +
// a negative `margin-bottom`) and the bar's `.nav-footer--underlaid`
// step-down all went with it. The bar is the topmost fixed chrome again at
// EVERY width (NavigationBar.vue z 3110), which is also what makes the
// burger safe on a narrow window — see gotchas.md.
// ⚠ THAT SENTENCE WAS FALSE FROM 2026-08-21 TO 2026-09-05 and is true again:
// the growth block came back for the full-window run and left in two pieces
// (top 08-24, bottom 09-05, the ask below the rule). The line the bottom edge
// lands on has not moved since it was first stated — `height` names both
// tokens, and both eras of overhang were built by ADDING a block below this
// one, never by editing this rule. Read the removal note under it.
//
// (The `position: relative` + no-z-index note that closed this comment for
// months — the flyout slot's containing block — left with the flyout: the
// page positions nothing over itself now. The container's own 3001 is
// against the fixed chrome and needs no positioned ancestor.)
//
// ── `100dvh`, NOT `100vh` (2026-10-07, user ask: "on the mobile version, the
// feed container goes behind the footer nav bar … match the landscape mode") ──
// On a real phone in PORTRAIT the browser's address/tool bar is showing, and
// `100vh` is the LARGE viewport (as if that bar were hidden) — so the column
// ran a toolbar's height past the visible floor and slid under the fixed
// footer, which IS pinned to the visible floor. Landscape collapses the
// toolbar, the two heights agree, and the column stood on the bar there.
// `dvh` tracks the viewport actually shown. The `vh` line stays as the
// fallback for engines without `dvh`; desktop and the Playwright emulator
// have no toolbar, so they measure the same either way (why no witness saw it).
// ⭐ 2026-12-11 — THE COLUMN RUNS BEHIND BOTH CHECKERS (user ask: "make the
// feed container extend behind the header and footer bars checkered grids.
// keep talavero's board working between the header and footer inner-facing
// lips"). The page box grows by the top rail's own height upward and by the
// footer's downward (`--feed-under-t` / `--feed-under-b`, negative margins of
// the same size, so the document's height still equals the window's — the
// arithmetic two notes down), and the feed container fills it: the cards
// scroll on under the rail's and the footer's open checker squares. The
// paint order is untouched (container 3001 under the footer's 3110 and the
// rail's 3125) — the bars' cream lips cover it, their open squares show it.
// What stays BETWEEN the lips: the stream's well pads its first and last
// card clear of both bars and Talavero's board travels only between them
// (FeedStream publishes the measured overlaps as `--feed-under-t/-b-px`),
// and the side viewer keeps its old span (margins below).
// ⭐ 2026-12-23 — BETWEEN THE LIPS AGAIN (user ask: "make the feed container
// start being drawn vertically below the header checkered bar lower lip and
// above the footer nav bar upper lip instead of being drawn behind them"):
// both reaches are 0, so the box runs from the header's lower lip to the
// footer's upper one and the bars' open squares show the starfield. The two
// dials stay: everything around them (the height, the margins, the side
// viewer, the measured `-px` twins) is written against them.
.feed-page {
  --feed-under-t: 0px;
  --feed-under-b: 0px;
  height: calc(100vh - var(--nav-footer-h) - var(--top-chrome-h, var(--media-tabs-h, 0px)) + var(--feed-under-t) + var(--feed-under-b)); // ⭐ 2026-10-08: the rail slides — its bottom line, not its height
  height: calc(100dvh - var(--nav-footer-h) - var(--top-chrome-h, var(--media-tabs-h, 0px)) + var(--feed-under-t) + var(--feed-under-b));
  margin-top: calc(-1 * var(--feed-under-t));
  margin-bottom: calc(-1 * var(--feed-under-b));
  padding: 0;
  overflow: hidden;
}
// The side viewer does not run under the bars: it keeps the span between them.
// ⭐ 2026-12-11 PM (user ask: "enough padding between the footer bar and the
// viewer and between the tabs hanging from the header bar and the viewer …
// the same gap visually as the current padding on the sides") — this rule
// REPLACES SideViewer's own margins, so it must carry them on top of the bar
// it climbs back over: the first cut paid only the bars and lost the 14px
// gap and the parked tabs' hang (the box sat 14px under the tabs' line and
// flush on the footer). Under the rail: its height + the tabs' hang + gap;
// over the footer: its height + gap — the same `--side-viewer-gap` as the
// two sides (custom properties set on `.side-viewer` resolve here: same box).
// DESKTOP ONLY: ≤600px the viewer is the fixed, unmargined phone pane
// (SideViewer's own media block) — this rule outranked its `margin: 0` and
// pushed the pane's head down by the rail (flow-phone-panes).
@media (min-width: 601px) {
  .feed-track > .side-viewer {
    margin-top: calc(var(--feed-under-t) + var(--media-tabs-park-h, 0px) + var(--side-viewer-gap));
    margin-bottom: calc(var(--feed-under-b) + var(--side-viewer-gap));
  }
}

// ── ⚠ THE DESKTOP GROWTH BLOCK IS GONE AGAIN (2026-09-05, user ask: "make
// the main feed container start being drawed on top of the bottom footer bar.
// Not over it … right on top of the top border of the footer nav bar") ──────
// It carried the SECOND half of the 2026-08-21 full-window run — `height:
// calc(100vh - --media-tabs-h)` plus `margin-bottom: calc(-1 *
// --nav-footer-h)`, which let the column pass BEHIND the nav bar and end on
// the window floor. The top half went on 2026-08-24 ("start drawing right at
// the bottom edge of the top header bar"); this is the bottom half going the
// same way, by the same edit, and the two ends are square again — the height
// at the top of this file states the WHOLE span, so the column's bottom edge
// lands exactly on the bar's TOP BORDER (the 1px `--grey-6` lip the `bar-lip`
// witness governs) with no pixel of column under the plaque.
//
// THE PAINT-ORDER DOCTRINE IS UNTOUCHED, and is still the thing not to
// "fix": the container stays at 3001, under the footer's 3110 and the rail's
// 3125. It simply has nothing down there left to lose. Anything raised over
// the bar is over every dock too, and the maker/chat/flyout windows (3010+)
// would open BEHIND the feed on the one page they are most used on — if a
// future ask wants the column on top again, LOWER THE BAR ON THE ROUTE (the
// mechanism is in git three eras over), never raise this container.
//
// ⚠ THE MARGIN HAD TO LEAVE WITH THE HEIGHT — one edit, not two, and the
// arithmetic is why: `q-page-container` pads top by `--media-tabs-h` and
// bottom by the footer, so rail + (100vh − footer − rail) + footer = 100vh
// exactly. Keep the negative margin without the 100vh height and the document
// comes up SHORT by the bar; keep 100vh without the margin and the window
// gets a scrollbar exactly the bar's height tall. (This is the THIRD era of
// the pair: 2026-08-02 → 08-12, then 08-21 → today.)

.feed-track {
  height: 100%;
  width: 100%;
  background: transparent;
  overflow-x: auto;
  overflow-y: hidden;
  display: flex;
  align-items: stretch;
  // LEFT-PACKED (2026-07-25 — it centred its single box before). This is
  // also the correct anchoring for a horizontal scroller: with `center`, a
  // content run wider than the track gets clipped at the START, unreachable
  // because scrollLeft can't go negative. Left-packed, growth just extends
  // rightward into scrollable space.
  justify-content: flex-start;
}

// 45% wide overall (2026-08-02 — user ask; 2026-07-27 walked 50% → 30% →
// 40%, having grown to 50% from 40% on 2026-07-25) — the two vertical frieze bars
// are its EDGES, not extras bolted outside it, so the percentage covers the
// whole box. The bars replace the plain side borders it used to draw: each
// bar carried that hairline as its inward-facing lip (lime-3 at first,
// blue-grey-3 since the bar's colorway moved on 2026-07-25, indigo-3 from the
// operator's hue-swap ask on 2026-08-05, then -6, -5 and -4 across that day and
// the next) — and since 2026-08-06 it carries NO line: the lip is `--grey-4`,
// the plaque's own tone, because the same ask took the well's side padding to 0
// and the post cards now run lip to lip with their own border. The box's side
// edges are the CARDS' edges now; the bars simply end where the cards begin.
// THE CONTAINER'S TWO EDGES, thinner than the bar's own default since
// 2026-08-07 (user ask, "a little thinner") — `0.8 × --frieze-h`, ~15.1px
// against 18.9px at a 900px viewport. `--frieze-bar-v-w` is the vertical bar's
// published thickness dial and it drives BOTH the `width` and the `flex-basis`
// inside the component, so nothing here has to restate the geometry; the body
// simply takes the ~7.5px the pair gives back, the container's own 45% of the
// track being untouched.
//
// It is dialled on the BARS, not on `.feed-container`, and deliberately: the
// dial inherits, and the head box's two inner posts live inside this box. They
// would survive it (`slim` sets the same property ON the element, which beats
// an inherited value) — but that is a cascade fact to re-derive every time
// rather than a rule to read, and the same nesting already has a gotcha of its
// own about selectors matching four bars where you meant two.
//
// The floor is the motif, as everywhere in this family: the masks are a 13-row
// grid read ACROSS the thickness here, so this lands at ~1.16px a row where the
// full bar gives ~1.45px. Both are above the sub-pixel range that turns the
// meander into a texture (see gotchas.md); `slim` — half the full bar — is
// where these bars stop being a pattern, and it exists for the head box's 9px
// posts, which carry a motif chosen to survive it.
// ── THE TWO WAVES, REPAINTED AT THE MOUNT (2026-08-24, user ask: "for the
// vertical friezes from the main feed container, help me re-painting the clearer
// SVG to light-cream too, and for the other one, the darker one, paint it
// indigo-2") ──────────────────────────────────────────────────────────────
// These bars had taken the component's DEFAULT mapping since the surface was
// built — plate `--indigo-8`, warm wave `--brown-1`, dark wave `--grey-5` — so
// these are the first wave dials this host has ever stated. Stating them HERE
// rather than editing the defaults is the point: the family's own mapping stays
// what `FriezeBarVertical.vue` documents, and the feed's choice is visible at
// the mount, exactly as the board's two posts state theirs in FeedHeadBox.
//
// ⚠ AND THEN INVERTED, AN ASK LATER THE SAME DAY: "let's invert the color
// pallette: use the background color on the light-cream frieze bar, make the
// background light-cream, and for the other svg and the borders. use indigo-8".
// So the plate and the motif TRADE PLACES — `--light-cream` plate,
// `--indigo-8` on BOTH waves and on both edges — where the pass an hour earlier
// had put cream on the clearer wave and `--indigo-2` on the darker one over an
// `--indigo-8` plate. Three consequences, all load-bearing:
//
//  · ⚠ THE CARVE HAD TO GO OFF (`--frieze-bar-v-carve: none`). FriezeBar's
//    groove reads as relief ONLY when the ink is LIGHTER than the plate it is
//    cut into — the whole family is a light motif on a dark one — so an
//    inverted band wearing the carve is lit from the wrong side. This is the
//    same law the nav bar's trail hit the day it spent an hour inverted, and it
//    is a LAW here, not a preference: do not restore this filter while the
//    plate is the pale one.
//  · ONE TONE FOR BOTH WAVES, so the interleave reads as a single meander
//    rather than two waves at two depths. That is what the ask says, and it is
//    what the board's `slim` posts already do — the two surfaces now differ
//    only in which way round the pair is.
//  · THE EDGES JOIN THE MOTIF. `--frieze-bar-v-edge` already defaulted to
//    `--indigo-8`; what moves is the INWARD `--frieze-bar-v-lip`, `--indigo-5`
//    by default, so both sides of each bar are now drawn in the same ink as
//    the meander inside them and the bar reads as one indigo drawing on a cream
//    strip rather than as a plate with a frame of its own.
//
// WHICH DIAL IS WHICH, since the names do not say and a guess from the suffix
// is wrong: `--frieze-bar-v-wave-two` is the one the component documents as the
// CLEARER (it defaults to `--brown-1`), `--frieze-bar-v-wave-one` the DARKER
// (`--grey-5`). Both are `--indigo-8` now, so the distinction sleeps — it wakes
// the moment anyone gives the pair two tones again, and the mapping has already
// TURNED OVER once (wave one was the LIT face at `--grey-4`, `--indigo-1`
// before that). Read the component's comments, never the number.
.feed-container__edge {
  --frieze-bar-v-w: var(--feed-edge-w);
  // ── ⭐ THE PATTERN IS `slim` SINCE 2026-08-27 (the exchange — the header
  // rail took the two-wave pattern, these bars took its one-wave one; the
  // template note carries the ask). Slim is a RECIPE and two of its moves
  // must be answered here, both through published dials and both the exact
  // pattern the head box's own posts proved:
  //  · WIDTH — slim halves `--frieze-bar-v-w` through its own element-level
  //    rule, so the host's copy above is in a source-order race with it.
  //    `--frieze-bar-v-slim-w` is the dial MADE for this; state it and the
  //    race is moot.
  //  · THE RULES — slim zeroes `--frieze-bar-v-edge-w` (on a 9px post the
  //    frame eats the motif). This host's 1px BEATS that zero because a
  //    page's scoped style injects after its imported components' (the
  //    board's posts ride the same fact for fit/carve/pad), and the frame is
  //    wanted here: the band's two `--grey-6` rules are half of the header
  //    composition. ⚠ If these bars ever draw frameless, THIS is the seam
  //    that broke — check injection order before anything else.
  // Wave ONE's dials below go DORMANT under slim (layer one is v-if'd out,
  // not hidden) and stay stated on purpose: they wake the moment the full
  // pattern comes back, in the right color instead of the default grey-5.
  // ⭐ AND THE BAND SHRANK AN ASK LATER (the "svg slightly smaller … bar
  // thinner" ask — the walk is on `--feed-edge-w`): 13px band, 9px layer,
  // and NO fixed fit any more — slim's own `117% auto` squeezes the motif,
  // which is the board's posts' exact arrangement, soft on purpose. So for
  // one pass this band was the posts' PIXEL-DRAWN recipe and now it is
  // their SQUEEZED one; the pair of recipes and the trade between them are
  // both recorded on those posts (FeedHeadBox) and in the codemap.
  --frieze-bar-v-slim-w: var(--feed-edge-w);
  // ⚠ AND INVERTED BACK, THICKER, ONE ASK LATER (2026-08-24: "make them a
  // little thicker since they've shrinked on last changes … make their borders
  // thick and light-cream and then make their background color indigo-8 and
  // then make the friezes light-cream. Make sure the frieze patterns are not so
  // distorted"). So the plate returns to `--indigo-8` and BOTH waves AND both
  // edges are `--light-cream` — the family's normal orientation (light motif on
  // a dark plate) with the frame now in the motif's own ink rather than the
  // plate's.
  // ⚠ `--indigo-9` SINCE 2026-08-24's last pass (user ask: "paint the frieze
  // bar's background indigo-9") — one step deeper than the `--indigo-8` it had
  // held for the day, and the step is what the new PAD below is drawn in, so
  // the plate is doing a second job now: it is the gap between the cream frame
  // and the cream motif as well as the ground under the meander.
  //
  // ── ⭐ THE BAR IS THE HEADER'S BAND NOW (2026-08-27, user ask: "take the top
  // header frieze bar and the whole header structure and … replace the friezes
  // from the main feed container with the same kind of composed component") ──
  // The top rail (`MediaTabsBar`) is a COMPOSITION: a `--plaque-coat` bar with
  // a `--grey-6` rim on its exposed edge, and the frieze INLAID in it — a
  // hairline of coat each side of a plate framed by its own two 1px rules in
  // the HOST's line ink. This surface now runs that composition turned 90°:
  // the RAIL below became the coat-bar (see `.feed-container__rail`) and this
  // element is only the INLAID BAND — so every dial here is the band's half of
  // the header's recipe, restated in the ask's palette:
  //
  //  · PLATE `--indigo-7` (the ask: "make the inner background of the frieze
  //    bars indigo-7") — two steps up from the -9 it held since 08-24. The
  //    header's band runs `--grey-8` here; the hue is this surface's own, the
  //    RELATION (a dark plate, the only dark thing on a light coat, stating
  //    itself without a frame of its own) is the header's.
  //  · MOTIF `--plaque-flat`, FLAT — no gradient (the ask: "remove the
  //    gradient and use the same color as the side bars, using the light-cream
  //    with a veil from the header's background color"). `--plaque-flat` IS
  //    exactly that: the header's `--plaque-coat` (a `--light-cream` sheet
  //    under the 30% `--grey-3` veil — also the drawer's and the stack
  //    column's coat, which is the "side bars" reading) as the flat `<color>`
  //    these layers' `background-color` needs, minted for the places the
  //    coat's layer list is illegal. The header's band paints a teal→indigo
  //    ramp through its `-paint` dial; the vertical family has no such dial
  //    and none is set — the "remove the gradient" is deliberate, not a gap.
  //  · THE TWO RULES `--grey-6` (from `--light-cream`) — the header band's own
  //    device restated: the plate is framed in its HOST bar's line ink (the
  //    rail's new rim is the same ink at the same 1px), so each rail's three
  //    long lines are one ink at one weight. The cream frame was the
  //    frame-in-the-motif's-ink arrangement and left with the composition.
  //  · THE MASKS DO NOT MOVE: A on the left, B on the right — the horizontally
  //    mirrored pair (the ask's own closing constraint: "the original friezes
  //    are horizontally mirrored … make sure this pattern remains"). The
  //    composition never touches the masks, so the pair keeps reflecting.
  //  · THE GEOMETRY DOES NOT MOVE EITHER — everything below this comment
  //    (edge-w, fit, pad, the 11px-layer law) is the pixel-drawn recipe that
  //    survived 08-24 verbatim. The coat and the rim are the RAIL's pixels,
  //    OUTSIDE this bar's border-box, which is the whole reason the wrapper
  //    carries them: 15px of band stays 1+1+11+1+1 exactly.
  // ⭐ ONE STEP DEEPER, 2026-09-05 (user ask: "recolor the main feed frieze
  // bar's background color so they are just one tone of indigo darker") —
  // `--indigo-7` → **`--indigo-8`**, Material 600 → 700, the plate alone. The
  // motif, the two rules, the rail's coat and every number in the recipe are
  // untouched: this is the DEPTH of the band's ground, not its composition.
  // ⚠ The band is inlaid in a `--plaque-coat` rail, so the deeper plate also
  // widens the step between the two — which is the effect asked for; the
  // motif is `--plaque-flat` and reads one stop CLEARER against it for free.
  // (History: this dial was `--indigo-9` for the three days before 08-27's
  // composition pass took it to -7, so -8 is a level the bars have not stood
  // on since 2026-08-24 and lands exactly between their last two settings.)
  // ⭐ TO THE BOTTOM OF THE SCALE, 2026-09-26 (user ask: "for the feed
  // container's side friezebars and also for the inner frieze bars inside
  // talavero's boards, make sure we're using the darkest indigo quasar tone
  // that there is for all of them as background color") — `--indigo-8` →
  // **`--indigo-10`**, Material 700 → 900. "The darkest there is" is -10 and
  // not a higher number: Quasar's `-11…-14` are the A-series ACCENTS
  // (A100–A700), all brighter. Again the plate ALONE — motif, both `--grey-6`
  // rules, the rail's coat and the 13px recipe are the 08-27 composition
  // verbatim — and now ONE plate with the board's two inner posts
  // (`.feed-head__post`, FeedHeadBox.vue, moved in the same ask), the four
  // vertical friezes on this surface on one ground for the first time since
  // the 08-27 pass took these bars off the posts' -9.
  --frieze-bar-v-base: var(--indigo-10, #1a237e);
  --frieze-bar-v-wave-one: var(--plaque-flat, #f8f2e4);
  --frieze-bar-v-wave-two: var(--plaque-flat, #f8f2e4);
  --frieze-bar-v-edge: var(--grey-6, #9e9e9e);
  // ── THE INWARD LIP MATCHES THE OUTWARD EDGE (2026-08-24, user ask: "make the
  // inner-facing borders of the main container vertical frieze bars the same as
  // the outer facing ones, thick and clearer") ────────────────────────────
  // What the two sides actually looked like before this, measured, is the whole
  // explanation for why "the same" needed a change at all when both were
  // already 1px `--indigo-8`: OUTWARD, the bar's edge is backed by
  // `.feed-container`'s own 1px `--indigo-4` rim immediately outside it, so the
  // two stack and read as one thicker, LIGHTER line. INWARD, the lip had
  // nothing behind it but the field — `--grey-8` since this same sitting — so
  // one dark hairline on a dark plate read as thin and almost absent. Matching
  // the APPEARANCE therefore means matching what the outer side composites to:
  // the clearer tone (`--indigo-4`, the container rim's own) at twice the
  // weight.
  // ⚠ `--frieze-bar-v-edge-w` IS SHARED BY BOTH SIDES — the component states
  // the lip's width from that same dial — so 2px lands on the outward edge too.
  // That is deliberate here (a symmetric pair is what "the same as" asks for,
  // and the outward side has the container rim to carry the tone), but it is
  // the thing to know if a future ask wants ONLY the inner one thicker: that
  // needs a new `--frieze-bar-v-lip-w` dial, added to `FriezeBarVertical` AND
  // `FriezeBarVerticalB` together — a dial added to A alone is a recorded trap
  // (see gotchas; `--frieze-bar-v-fit` was A-only for a day and the two posts
  // drew differently).
  // ⚠ 1px, THIRD SETTING OF THE DAY (3 → 2 → 1), and each step was the only
  // move available: the layer is fixed at 11px, so `--feed-edge-w` and this
  // dial and the pad are three terms of one equation and thinning the BAR can
  // only come out of the frame or the pad. 3 → 2 paid for the pad ("add a
  // little padding … also make the borders slightly thinner", one breath);
  // 2 → 1 is "make the main feed container frieze bars slightly thinner" and
  // takes the bar 17px → 15px. ⚠ THE OTHER 15px TRIPLE — 2px edges with `pad:
  // 0` — was rejected on the previous ask's own terms: it puts the cream frame
  // back against the cream motif with nothing between them, which is exactly
  // what the padding was asked for to prevent. A hairline frame that still
  // reads is worth more here than a thicker one that disappears into the
  // pattern it is framing.
  --frieze-bar-v-edge-w: 1px;
  // `--grey-6` WITH THE OUTWARD EDGE (2026-08-27): the header's band draws its
  // two rules in ONE ink, so the lip stopped being a separate decision the day
  // the composition arrived. The dial stays stated because the component's
  // default is `--indigo-5` and a host that says nothing gets a two-tone frame.
  --frieze-bar-v-lip: var(--grey-6, #9e9e9e);
  --frieze-bar-v-carve: none;
  // ── ⚠ PIXEL-DRAWN, WHICH IS WHAT "not so distorted" MEANS IN NUMBERS ─────
  // The bar had been sized off the viewport (`--feed-edge-w` = 0.8 × the frieze
  // family's vh height, ~15.1px at 900px tall) and the mask fitted by
  // percentage, which can never land the 13-COLUMN grid on the pixel grid: each
  // column came out ~1.16px and every stroke anti-aliased. Worse, the 2px edges
  // added an ask earlier ate the plate from the same box (border-box), which is
  // the "they've shrinked" in the ask — the bar kept its width and the DRAWING
  // inside it lost 4px.
  //
  // The cure is arithmetic, not tone, and it is the recipe the board's own
  // posts have used since 2026-08-21: state the mask at its NATURAL size and
  // size the bar around the drawing. `--frieze-bar-v-fit: 13px auto` puts the
  // 231×143 file's 13 columns at exactly 1px each; the layer is 11px wide, so
  // the mask overflows it by 1px a side and the file's two EMPTY edge columns
  // fall outside — trimmed to its ink, nothing squeezed. Then
  // 11px of layer + 3px + 3px of edge = the 17px stated below.
  //
  // ⚠ THE THREE NUMBERS MOVE TOGETHER OR NOT AT ALL — `--feed-edge-w`,
  // `--frieze-bar-v-edge-w` and the fit. Thicker edges with the same width take
  // the difference out of the motif (that is exactly what just happened); a
  // wider bar without a wider fit leaves the mask floating in it. The next
  // clean step up is `26px auto` at 2px a column, which wants a 24px layer.
  // "It's ok if they lose a little detail but make sure they render well" is
  // precisely this trade: 1px a column loses the sub-pixel modelling and gains
  // a meander whose every stroke lands on a whole pixel.
  // ⚠ THE FIXED FIT CAME OFF 2026-08-27 ("make the svg slightly smaller") —
  // no declaration here is DELIBERATE: slim's default `117% auto` now sizes
  // the mask off the 9px layer, ~0.81px a column, the softness bought
  // knowingly. Everything above stays as the pixel-drawn recipe's record;
  // restoring it is `13px auto` here + `--feed-edge-w: 15px`, one edit.
  // ── ⚠ THE RULE IS THE LAYER'S WIDTH, NOT THE PAD'S VALUE ────────────────
  // A 13px fixed fit wants an ELEVEN-pixel layer, always: the mask then
  // overflows by 1px a side and the file's two EMPTY edge columns fall outside,
  // trimming to the ink exactly. Everything else on this bar is arithmetic
  // around that one number —
  //
  //     layer = --feed-edge-w − 2×(--frieze-bar-v-edge-w) − 2×(--frieze-bar-v-pad)
  //     11    = 15            − 2×1                       − 2×1
  //
  // — and any triple that lands on 11 is correct. The day ran three of them:
  // 17/3/0, then 17/2/1 when visible padding was asked for, then 15/1/1 when
  // the bar was asked to thin; the layer never noticed any of it, which is the
  // point of stating the rule this way. ⚠ 15px IS THE FLOOR while both a frame
  // and a pad are wanted — the only thinner crisp triples give one of them up.
  // ⚠ A layer
  // UNDER 11 clips inked columns (9px cuts one a side — that is a real bug and
  // reads only as "the pattern is wrong"); a layer OVER 11 leaves the mask
  // floating with plate showing past its empty columns.
  //
  // What the pad BUYS, and why it was worth an ask: the frame and the motif
  // were both `--light-cream`, so with `pad: 0` they touched and the border
  // stopped reading as a border. 1px of plate between them is the whole
  // difference — the same device the board's own posts use.
  // ⚠ 2026-08-27 CHANGED THE ARGUMENT AND KEPT THE PIXEL: the rules are
  // `--grey-6` now and the motif cream, so contrast tells them apart without
  // help — but the header band this composition copies runs exactly this
  // hairline of plate between rule and ink (`FriezeBar`'s own `padding: 1px 0`,
  // turned), so the pad stays as the composition's pixel rather than the old
  // legibility rescue. Zeroing it would also move the layer off 11 — see the
  // rule above this comment — which is the real reason it may not move alone.
  --frieze-bar-v-pad: 1px;
}

// ── THE INDIGO-7 HAIRLINE IS GONE (2026-08-27) — it lived here 08-24 → 08-27
// (user ask then: "a very thin indigo-7 inner border after the light-cream
// one"): a 1px `--indigo-7` box-shadow just inboard of each bar's cream lip,
// with a `position: relative; z-index: 1` lift so `.feed-container__body`'s
// later paint could not cover it. The header composition SUPERSEDES both
// halves of its job: the inner seam now states itself twice as rim (`--grey-6`
// on the rail) · coat · rule (`--grey-6` on the band) — the header's own
// underside, turned — and the indigo-7 did not leave the surface, it moved
// INTO the bar as its plate. The box-shadow trick (a border would eat the
// layer under border-box and clip an inked column) and the lift's
// paint-order lesson are recorded in gotchas and in git under 2026-08-24 if a
// free-floating second line is ever wanted again; the lift itself left with
// the shadow, since the rail's rim is inside the rail's own box and needs no
// help against the body.

// ── THE RAILS (2026-08-18, user ask) ─────────────────────────────────────
// A wrapper round each frieze bar, and the wrapper is the whole of what is
// new: `FriezeBarVertical` sets `pointer-events: none` on itself because it
// is decoration, so a bar can never be a handle — but the STRIP OF SPACE it
// occupies can, and that is this element. The bar inside is untouched.
//
// It is a flex box of one item so the bar's own `flex: 0 0 --frieze-bar-v-w`
// still decides the thickness; the rail simply takes whatever that comes to
// (`flex: 0 0 auto`) and the container's arithmetic is unchanged — the two
// rails together are exactly the two bars, as they were when the bars were
// the container's direct children.
//
// `position: relative` held the two keys while they existed (2026-08-18 →
// 08-21) and stays as an unstacked relative for whatever ever needs a frame
// here — it changes nothing about how the bars rank inside `.feed-container`'s
// 3001, the same note the bar's own `position: relative` carries.
//
// ── ⭐ THE RAIL IS THE HEADER'S BAR NOW (2026-08-27, user ask — the other half
// of the composition described at `.feed-container__edge`) ──────────────────
// `.media-tabs` turned 90°: the rail wears the chrome's `--plaque-coat` face,
// keeps a 1px hairline of that coat on EACH side of the band (the header's
// `--media-tabs-lead` / `--media-tabs-frieze-pad`, turned — what makes the
// band INLAID rather than laid on: coat shows outboard of the plate and a
// little coat shows inboard of it, and the plate never touches the rail's own
// edges), and draws a 1px `--grey-6` rim on its INNER-facing edge — the
// header's `border-bottom` under the same 90° turn that put the old bars' lip
// prop where it is. The rim faces the content by MODIFIER, one side each, so
// the two rails reflect exactly as the mirrored masks inside them do.
//
// THE RAIL IS CONTENT-SIZED, deliberately: lead + band + pad + rim, and
// nothing anywhere states the total. The header pins its TOTAL and lets the
// band be the remainder; this surface pins the BAND and lets the rail be the
// sum. Same dependency, the way round that protects the fragile term.
//
// The grip is unchanged — the coat is paint on the same strip of space that
// has taken the resize drag since 2026-08-18, and the hover glow now lights a
// cream bar instead of a naked plate.
//
// ── ⭐ THE COAT IS 2px A SIDE (2026-08-27, the same day's later ask: "the
// inner-facing light-creams of both friezebars are too thin compared to the
// outer-facing ones. make them both slightly thicker and make sure they're
// both the same size") ─────────────────────────────────────────────────────
// They were 1px 1px — EQUAL in the stylesheet already, which is the note
// worth keeping: what read as "thinner inside" was one CSS pixel landing on
// the device grid differently on the two sides of a percentage-positioned,
// drag-resized box (the container's x is fractional, so a 1px strip rounds
// to 1 device px on one side and 2 on the other, and WHICH side alternates
// as the box moves). At 2px the rounding is a fraction of the strip instead
// of the whole of it, so the two sides finally LOOK like the same number
// they always were. Total now: 2 + 13 + 2 + 1 = 18px — the band's shrink
// (see `--feed-edge-w`) paid for the coat's growth and the footprint held.
.feed-container__rail {
  flex: 0 0 auto;
  display: flex;
  align-items: stretch;
  position: relative;
  cursor: col-resize;
  background: var(--plaque-coat);
  padding: 0 2px;
  // The glow is a box-shadow rather than a filter: a `drop-shadow` would
  // follow the bar's own alpha mask (the motif is cut out of the plate) and
  // light every wave crest individually instead of the bar's silhouette.
  transition: box-shadow 0.14s;
  touch-action: none; // or a phone claims the drag for a pan and the stream dies mid-gesture
}

// The rim, mirrored by modifier — the INNER face is the RIGHT edge of the
// left rail and the LEFT edge of the right one (the same never-assume-a-side
// note the old hairline carried). One ink, one weight with the band's two
// rules: `--grey-6` at 1px, the header's three-lines-one-ink reading, turned.
.feed-container__rail--l { border-right: 1px solid var(--grey-6, #9e9e9e); }
.feed-container__rail--r { border-left: 1px solid var(--grey-6, #9e9e9e); }

// ── ⭐ THE LIPS CAST (2026-10-12, user ask: "make the lips cast a little
// subtle shadow over the friezebar. Extend the shadow to the header bar too")
// The rail's two 2px coat strips either side of the band are its LIPS; this
// layer lies over the band alone (`inset: 0 2px` = the padding box less the
// coat, the rim already outside it) and shades its two edges with
// `--rail-lip-cast` — the same value MediaTabsBar's grips lay over their
// glass, where the lips now climb on through the header to y=0 (the band
// itself does not). An overlay, not the bar's own box-shadow: FriezeBar-
// Vertical's mask would cut a shadow drawn on it into the motif's shape.
// `z-index: 1` keeps it over the bar's own `position: relative` paint.
.feed-container__rail::after {
  content: '';
  position: absolute;
  inset: 0 2px;
  z-index: 1;
  pointer-events: none;
  box-shadow: var(--rail-lip-cast);
}

// LIT — hovered, or held while the pointer has run off it (which it will for
// most of any real drag). `rgba(140, 158, 255, …)` is `--indigo-11`, and it is
// not a new mark: it is the exact ink the post cards' hover and open glows
// use, so "this thing is lit" says the same thing everywhere on this surface.
// The reach is generous where a card's is not — a card must not touch its
// neighbour, a rail has the page's near-black canvas on one side and its own
// container on the other.
.feed-container__rail:hover,
.feed-container.is-sizing .feed-container__rail--l,
.feed-container.is-sizing .feed-container__rail--r {
  box-shadow:
    0 0 0 1px rgba(140, 158, 255, 0.45),
    0 0 12px 2px rgba(140, 158, 255, 0.55);
}

// ⚠ While a drag is live only the DRAGGED rail is lit — the rule above lights
// both, and this takes the other one back. Two lit walls would say the box is
// being scaled from its centre, which is not what either gesture does.
.feed-container.is-sizing--l .feed-container__rail--r,
.feed-container.is-sizing--r .feed-container__rail--l {
  box-shadow: none;
}

// ── THE KEYS ARE GONE (2026-08-21, user ask: "keep the frieze bars clean …
// their pattern fully displayed and not distorted") ───────────────────────
// Two controls lived ON the bars for three days (2026-08-18 → 08-21): a FOLD
// key riding Talavero's board and a ↔ GRIP at mid height — `--indigo-10`
// tablets the rail's full width, each one a blank plate laid over the
// meander. They, the fold state they doored, and their whole aesthetic walk
// (marbles → channel → flush tablets; the 0.8px inset-shadow rim; the
// board-riding `top`) are in git under this date if a control ever needs to
// stand on this chrome again — and the lesson to take from the removal is
// the one to re-read first: a frieze this narrow has no room to carry
// anything but its own motif.

.feed-container {
  // ── THE EDGE DIAL (2026-08-18) — ONE number, TWO readers: the bars'
  // thickness (`.feed-container__edge` maps it onto `--frieze-bar-v-w`) and
  // the FOLDED width, which is exactly two of them plus this box's own two
  // 1px side borders. They were one number before too, by both being spelled
  // `calc(var(--frieze-h) * 0.8)`; now they are one number by construction,
  // and a fold that stopped matching its bars is a class of bug that cannot
  // happen. See the paragraph below for why it is safe HERE and
  // `--frieze-bar-v-w` was not: this name is read by nothing but the two
  // rails, so inheriting it into the head box's own posts changes nothing.
  // **BACK TO `0.8` ON 2026-08-21** (user ask: "thinner … not so thin they
  // lose detail") — ~15.1px at a 900px viewport, the exact width 2026-08-07's
  // "a little thinner" ask settled and the one the user named the clean look.
  // It spent 2026-08-18 → 08-21 at `0.95` ("a little thicker", ~17.9px) and
  // came back with the keys' removal: what actually mangled the bars was the
  // pair of tablets standing ON the motif, but the thicker bar read heavier
  // beside the board's slim posts too. The floor arithmetic: the masks are a
  // 13-row grid read across the thickness, so a row is ~1.16px here — above
  // the ~0.7px line where the meander stops being a pattern (0.95 gave
  // ~1.38px; the detail survives the trim with room to spare).
  // ⚠ A FIXED 15px SINCE 2026-08-24's last ask ("slightly thinner"; 17px for
  // the two asks before it), and FIXED on purpose — it was
  // `calc(var(--frieze-h) * 0.8)`, ~15.1px at a 900px window, and a
  // viewport-derived width is exactly what leaves the mask's 13 columns
  // fractional. The number lands within a pixel of where it started, which is
  // the joke worth recording: the bar looked the same size all along and the
  // difference was never the width, it was whether the drawing inside it was on
  // the pixel grid. 15px is 11px of layer (the pixel-exact fit's own size, see
  // `.feed-container__edge`) plus two 1px edges and two 1px pads. Move it only
  // with those two, in 13px steps of mask.
  // ⚠ SINCE 2026-08-27 THIS IS THE BAND, NOT THE CHROME: the rail wraps it in
  // coat plus a 1px rim (the header composition — see the rail's note), so the
  // container's visible edge is content-sized off this number rather than
  // stated anywhere.
  // ⭐ 13px LATER THE SAME DAY (user ask: "help me making the svg slightly
  // smaller. I want the bar to look thinner") — the BOARD'S POSTS' own
  // arrangement, adopted whole: 13 = 1 rule + 1 pad + 9 LAYER + 1 pad +
  // 1 rule, the fixed fit REMOVED so slim's `117% auto` draws the meander at
  // ~10.5px over 13 columns — ~0.81px a column, sub-pixel and SOFT, the
  // trade those posts made deliberately ("no importa si se deforman un poco")
  // and the direct price of "slightly smaller": there is no pixel-exact size
  // under 13px/column-1px, so smaller MEANS squeezed. The 11px-layer law
  // above still governs the pixel-drawn recipe — it simply is not the recipe
  // in force; put `--frieze-bar-v-fit: 13px auto` back and this number must
  // return to 15 in the same edit.
  --feed-edge-w: 13px;

  flex: 0 0 45%;
  height: 100%;
  display: flex;
  align-items: stretch;

  // ── THE FLOOR, 25% OF THE SCREEN (2026-08-18, user asks — 15% for the
  // first few hours of the same day) ─────────────────────────────────────
  // The stated minimum for a horizontal collapse, and it is the GUARANTEE:
  // the drag clamps to the same number in JS so the gesture stops rather than
  // pushing against an invisible wall, but a stored fraction, a media query
  // or a future percentage cannot get under this.
  //
  // ⚠ IT ALSO KEEPS THE JOB `min-width: 0` HELD — see the note under it. An
  // explicit `min-width` of ANY value overrides a flex item's automatic
  // min-content floor, so 25vw suppresses the "widest nowrap title" floor
  // exactly as 0 did. Do not read the 0 below as having been deleted; it has
  // been raised, and it is still the line holding the percentage exact.
  min-width: 25vw;

  // The drag is this property moving, and the box CANCELS the easing while a
  // rail is held, because a width that eases toward the pointer instead of
  // tracking it reads as lag, not as smoothness.
  transition: flex-basis 0.18s ease, margin-left 0.18s ease, box-shadow 0.14s;
  // Holds the 45% EXACTLY, now that the box has content in it. A flex item's
  // default `min-width: auto` is a floor at its content's min-content size,
  // and that floor OUTRANKS a percentage flex-basis — the stream's widest
  // nowrap post title measured out to 54.6% of the track before this line.
  // FeedStream zeroes the same floor down its own chain so the title
  // ellipsizes; this is the guarantee at the box itself.
  //
  // ⚠ RAISED TO `25vw` ABOVE (2026-08-18) — the declaration that wins is the
  // later one, and it does this job as well as `0` did: what suppresses the
  // automatic min-content floor is min-width being EXPLICIT, not its being
  // zero. This line stays as the reasoning, and as the value to come back to
  // if the 15% floor is ever dropped.
  min-width: 0;
  // A FORTIETH OF THE TRACK of daylight off the drawer's edge (a hairline
  // 8px until 2026-07-25, then a tenth, 5% for most of the range since, and
  // halved to 2.5% on 2026-07-27), so the frieze still
  // reads as its own object rather than as trim on the
  // drawer. Carried as the ITEM's margin, not the track's
  // padding — the reason matters more at this width: a percentage flex-basis
  // resolves against the track's CONTENT box, so padding here would quietly
  // make the box 45% of (track − gap) instead of a true 45%. As a
  // margin the two percentages share that basis and simply add: 2.5 + 45 =
  // 47.5% of the track, so the box keeps its exact 45% and nothing overflows.
  margin-left: 2.5%;
  // `--grey-2` since 2026-08-07 (user ask, one setting after `--grey-5`). Two
  // things to know before touching this line:
  //
  //  1. IT IS NOT VISIBLE ON ITS OWN. FeedStream's scroll bed covers this box
  //     edge to edge — measured, both are `95,5,571,900`, and the only part of
  //     the container outside that is behind the two opaque frieze bars — so
  //     the container's coat and the bed's must be set TOGETHER or the change
  //     is true here and invisible on screen. That trap cost a pass on
  //     2026-08-05 and again on the first setting of this ask. `.feed-stream__well`
  //     in FeedStream.vue is the other half; it carries the reasoning.
  //  2. THE BOX NO LONGER FOLLOWS ITS EDGES. From 2026-07-25 the container wore
  //     the frieze bars' own plaque tone so box and edges read as one material
  //     (`--indigo-1`, then `--grey-4` from 2026-08-05). That ended on
  //     2026-08-07 when the bars inverted to an `--indigo-8` plaque and the box
  //     did not follow: the bars are a DARK FRAME standing on this field now,
  //     which is the relation the head box's own inner posts have had since
  //     2026-08-06. So this tone is free to move on its own, and does.
  //
  // `--grey-4` again since 2026-08-07 (user ask), after one setting at
  // `--grey-2`. That tone had the field LIGHTER than the post cards (rgb
  // 245,245,245 against their veiled rgb 242,239,234), inverting the
  // figure/ground the surface has used since 2026-08-06: the box read as a
  // PAGE with slightly darker sheets on it rather than a plate with pale sheets
  // lying on it. This tone puts the card back above its bed — the reading its
  // whole tone stack was built for — and takes the step between them from three
  // levels to thirteen. See the scroll bed's note for the walk.
  //
  // **`--indigo-1` SINCE 2026-08-22** (user ask) — WHICH IS WHERE THIS LINE
  // STARTED. It is the tone the container wore from the day it was built
  // (2026-07-25) until 2026-08-05 took the whole surface neutral, so the field
  // has come home after seventeen days and a walk that crossed the entire
  // scale in one sitting: `--grey-4` (held since 08-07) → `--grey-8` →
  // `--grey-7` → `--grey-6` → `--brown-1` → here. Only -6 and brown-1 of those
  // deployed; the rest were seen and passed over. Keep the walk, not the
  // settings — what it establishes is which arrangements this surface can hold,
  // and it has now been all the way dark and all the way warm.
  //
  // ⚠ AND IT IS THE BEST-SEPARATED SETTING OF THE WHOLE SITTING, which is worth
  // stating because it is not obvious from the tokens. Measured at the seam:
  // field rgb(232,234,246) against the card's veiled rgb(241,239,234). The card
  // is LIGHTER in red and green (+9, +5) and DARKER in blue (−12) — so the pair
  // separates on TWO axes at once, a warm sheet on a COOL plate, where every
  // other setting today had them both neutral or both warm and leaning on
  // lightness alone. `--brown-1` immediately before this ran two levels of red
  // with both tones warm, the closest the pair has ever been; this opens it
  // back up without going dark to do it.
  //
  // That is the surface's oldest device, read the way round it was originally
  // written: the platform note on `--light-cream` records "an `--indigo-1` card
  // on a `--grey-4` bed" as the pre-neutral arrangement, with the OBJECT
  // carrying the hue. Here the FIELD carries a cool one and the object a warm
  // one, so they separate by opposition rather than by one of them being tinted
  // at all. ⚠ The card's coat may not follow the field back into indigo — that
  // is what `--light-cream` was minted to prevent (a card in the field's own
  // family reads as the plaque BORROWED), and it is why the warm/cool split is
  // the thing to protect here rather than either token.
  // ⚠ `--grey-8` SINCE 2026-08-24 (user ask: "please paint the background of
  // the feed container grey-8"). The field crosses to the DARK half of the
  // scale for the first time — it has been light since the surface was built
  // (`--indigo-1` from 2026-08-22, `--grey-4` and `--grey-2` before that, with
  // `--brown-1` holding it for one setting) — and that inverts the surface's
  // whole figure/ground: the post cards are the PALE things lying on a dark
  // plate now, where the rule until today was a light box with slightly lighter
  // sheets on it. It also settles the wash rule that governed every earlier
  // pick — "a wash may not be, or approach, the bed's tone" — by putting 97
  // levels between the bed and the cards' veiled cream, the widest that gap has
  // ever been.
  // The two frieze bars edging it are the pale things now (a `--light-cream`
  // plate, inverted in the same message), so the field is the darkest element
  // on the surface and its edges the lightest — the exact reverse of the
  // arrangement this file described for two weeks.
  // ⭐ THE RAILS' LIP CREAM SINCE 2026-11-06 (user ask: "try putting on the
  // same cream color on the feed container background color as the color of
  // the feed container frieze bar lips"): `--plaque-coat`, the very layer list
  // `.feed-container__rail` paints its 2px lips with (light-cream under the
  // chrome's 30% grey-3 veil → rgb(248,242,228)), so field and lips are one
  // material and the rails' 1px `--grey-6` inner rim is the only line between
  // them. The figure/ground of 08-24 inverts back: the cards are a hair
  // DARKER than their field now and lean on their own outline. ⚠ HALF OF ONE
  // CHANGE — `.feed-stream__well` (FeedStream.vue) carries the same paint.
  background: var(--plaque-coat);

  // ── THE BOX'S SIDE BORDERS (2026-08-07, user ask) — 1px `--indigo-4` down
  // each side and NOTHING on the ends, which is the same shape as the bars'
  // own new edges and a different job.
  //
  // The bars' side borders are the PLAQUE's tone and draw no line; they reserve
  // a margin. This one is the opposite: it is the only line on the surface
  // OUTSIDE the dark frame, laid between the `--indigo-9` plate and the page's
  // near-black canvas, and `--indigo-4` (#7986cb) is five levels up from the
  // plate — a lit rim on the outside of the metal.
  //
  // Note where it lands. `.feed-container` is the flex PARENT of the two bars,
  // so its border sits OUTSIDE both — the box is framed on its outer
  // silhouette, not between bar and content. Two consequences worth carrying:
  //  · The border is inside the `box-shadow` cast below (a shadow is thrown
  //    from the border box), so the line sits in the shadow's brightest part
  //    rather than being softened by it.
  //  · `box-sizing: border-box` means it comes out of the 45% rather than
  //    widening the box, so the track's arithmetic (2.5 + 45 = 47.5%) is
  //    untouched.
  border-left: 1px solid var(--indigo-4, #7986cb);
  border-right: 1px solid var(--indigo-4, #7986cb);

  // The container is OPAQUE, so overlapping the crown strip is a paint-order
  // question: FriezeHeader is fixed at z 3000, and only a positioned box above
  // that number covers it. The z-index rides the CONTAINER, not the track —
  // the track is transparent, and lifting the whole slot would put an
  // invisible 3001 sheet over every dock (2400+) in the page's area. The left
  // drawer (3050) still outranks the container, as it does the strip itself.
  position: relative;
  z-index: 3001;

  // Slight side shadows — cast off each vertical frieze edge so the box reads
  // as standing above the page rather than being inlaid in it. The negative
  // spread keeps them tight to the edges AND is what makes them lateral at
  // all — see the ⚠ below, which corrects the overflow claim this note used
  // to make.
  // ── ⚠ THE SPREAD IS `-blur/2`, AND THAT IS WHAT MAKES IT LATERAL
  // (2026-08-22, user ask: "remueve el efecto de sombra que el contenedor
  // proyecta sobre el header de navegación y el footer de navegación") ──────
  // The note above claimed the effect "stays strictly lateral" because the
  // track's `overflow-y: hidden` trims the bleed. It does not — the shadow is
  // painted by THIS element, not clipped by an ancestor's overflow the way
  // its content is, so at `-4` the two casts reached `18/2 − 4 = 5px` above
  // and below the box and landed on the silver rail and the nav bar.
  // At `-9` the shadow rect is inset by exactly the blur radius, so the
  // vertical reach is ZERO — the blur spends itself getting back to the box's
  // own top and bottom edges and never crosses them — while the lateral reach
  // is unchanged at 8px, the offset. The effect the note describes is finally
  // the effect the code produces.
  // ⚠ The two numbers are BOUND: change the blur and the spread must stay
  // `-blur/2`, or the bleed comes back. Alpha is high (0.55) for a "slight"
  // shadow on purpose — it falls on the page's near-black canvas, where
  // anything under ~0.4 darkens by too few levels to be seen at all.
  box-shadow:
    -8px 0 18px -9px rgba(0, 0, 0, 0.55),
    8px 0 18px -9px rgba(0, 0, 0, 0.55);
}

// The field between the two frieze edges — it holds the feed content
// (FeedStream) and CLIPS it: the stream carries its own scrolling well, so
// nothing here may spill past the container or grow the page.
.feed-container__body {
  flex: 1 1 auto;
  min-width: 0;
  height: 100%;
  overflow: hidden;
}

// (THE FOLD lived here 2026-08-18 → 08-21 — `.is-collapsed` shrank the box to
// its two bars behind the keys that stood on them. It left with the keys; the
// state blocks are in git under the removal date.)

// HELD — the drag must track the pointer exactly, so the easing above comes
// off for the length of the gesture.
.feed-container.is-sizing { transition: none; }

// ── THE FOLD ── the two bars side by side at the track's left end. The
// stream keeps its open width inside the closing body, which clips it.
.feed-container.is-frozen .feed-container__body {
  flex-basis: 0;
  > :deep(*) { width: var(--feed-body-w, 100%); }
}
.feed-container.is-collapsed .feed-container__body {
  visibility: hidden;
  transition: visibility 0s linear 0.18s;
}
.feed-container.is-collapsed .feed-container__rail { cursor: pointer; }

.feed-container__fold {
  position: absolute;
  top: 50%;
  left: 100%;
  z-index: 2;
  width: 12px;
  height: 42px; // seven cells of the header's board
  margin-top: -21px;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--grey-8, #616161);
  background: var(--plaque-flat, #f8f2e4);
  border: 1px solid var(--grey-6, #9e9e9e);
  border-left: 0;
  border-radius: 0 3px 3px 0;
  cursor: pointer;
  // a thumb's worth of target round a slim key
  &::before { content: ''; position: absolute; inset: -6px -2px -6px 0; }
  &:hover { color: var(--indigo-10, #1a237e); border-color: var(--indigo-10, #1a237e); }
  &:focus-visible { outline: 2px solid var(--indigo-6, #3949ab); outline-offset: 1px; }
}

@media (prefers-reduced-motion: reduce) {
  .feed-container,
  .feed-container.is-collapsed .feed-container__body { transition: none; }
}

// Mobile pass (Thread H item 1, 2026-07-31): under 600px the container
// takes the whole track — the stack/pins rail is hidden, so the slot IS
// the screen minus the drawer's mini column. (The flyout rules that used
// to share this block left with the flyout: the viewers place themselves
// through the fit engine's arena, which has its own mobile answer.)
@media (max-width: 600px) {
  .feed-container {
    // ⭐ 2026-10-08: 88%, not 95% — the planet badge stands TURNED at the
    // screen's right edge on a phone (MediaTabsBar's phone block: 21 wide
    // once turned), and the track keeps that column + sep free past the
    // box's right rail: 375 − 9.4 (margin) − 8 (GAP) − 25 (reserve) = 332.
    // The move and the resize clamp against the same reserve (`reserve()`,
    // which measures the turned box, so the number is never restated here).
    flex: 0 0 88%;
  }
}

// ── ⭐ PHONE PORTRAIT: THE LEFT EDGE IS THE SCREEN'S (2026-10-13, user ask:
// "hiding the left frieze bar and showing only its inner lip sticking to the
// left end of the screen. Fix that part for the mobile layout so it cannot be
// moved away from there; this way we can take advantage of that space that is
// lost with the frieze bar decoration") ─────────────────────────────────────
// The box stands at x 0 (no margin — `boxStyle` drops the stored offset —
// no 1px indigo side border, no left shadow), and its left rail is only the
// band's INNER lip: the 2px coat strip + the 1px `--grey-6` rim that faced
// the content. The bar inside, the outer coat and the lips' cast are gone;
// the rail takes no press (the script refuses its resize and the move).
// The default width spends what that frees: the whole track less the right
// reserve (planet 21 + sep 4) and GAP 8 — a stored width still wins inline.
// Back on MediaTabsBar's row seats itself off the lip (`--feed-rail-lr`); its
// left grip is hidden there (a 3px rail holds no oval).
// ⭐ AND THE RIGHT EDGE IS PINNED AT THE WIDEST (2026-11-03, user ask: "keep
// the visible indigo frieze bar on the right pinned to its position on the
// right on its most expanded setting so we do not lose space"): the width
// below is the clamp's own maximum (`--phone-feed-reserve`, _tokens.scss —
// the same 33px every phone window stops at) and nothing inline overrides it
// (`boxStyle` returns nothing in portrait). The right rail keeps its whole
// frieze but takes no press and lights no glow — a handle that moves nothing
// would only read as broken.
@media (max-width: 600px) and (orientation: portrait) {
  .feed-container {
    margin-left: 0;
    border-left: 0;
    flex: 0 0 calc(100% - var(--phone-feed-reserve));
    box-shadow: 8px 0 18px -9px rgba(0, 0, 0, 0.55);
  }
  .feed-container__rail--l {
    padding: 0 2px 0 0;
    cursor: default;
    pointer-events: none;
    > .feed-container__edge { display: none; }
    &::after { content: none; }
  }
  .feed-container__rail--r {
    cursor: default;
    pointer-events: none;
    &::after { content: none; }
  }
}

// ── ⭐ THE VIEWER PANE HIDES THE FEED (2026-12-08, user ask — docs/plans/
// mobile-redesign.md T1; windows.js `mobilePane`): in 'viewer' the rail sits
// on the footer and the side viewer takes the feed's whole run, so the page
// keeps no height and the box (z 3001, its `8px 0 18px -9px` cast) must not
// paint anything — `visibility`, not `display`, so the stream keeps its
// scroll and its mounted cards for the trip back to 'feed'.
@media (max-width: 600px) {
  :root.is-pane-viewer .feed-container { visibility: hidden; }
}

// ── WHY THERE IS NO GROWTH BLOCK HERE ANY MORE (2026-08-12; TRUE AGAIN
// SINCE 2026-09-05, after a second era of it) ──
// From 2026-08-02 this file ended with a `min-width: 1024px` block that grew
// the page to `height: 100vh` with a matching negative `margin-bottom`, so the
// column ran PAST the bar to the window's floor and the stream scrolled
// through that last strip; NavigationBar carried the other half of it, the bar
// stepping down to z 2999 on this route (`.nav-footer--underlaid`) so the
// grown strip could actually paint over the plaque. A first reading of the
// 2026-08-12 ask widened that gate to `601px` for a few hours. The ask was the
// opposite one — "the feed container's lower edge starts drawing from the top
// edge of the footer" — so BOTH halves are gone and the height at the top of
// this file states the whole vertical span again, at every width.
// ⚠ THE BLOCK CAME BACK ON 2026-08-21 (the full-window run) AND LEFT AGAIN IN
// TWO PIECES — the top half on 2026-08-24, the bottom half on 2026-09-05 —
// which is why the same paragraph is written twice in this file, once at each
// end. Both removals landed on the same arrangement this one describes, and
// the second era never restored the bar's step-down: from 2026-08-24 the
// chrome always won the crossing, so what 09-05 removed was overhang the bar
// was painting over anyway.
//
// Three things came back with the bar (all of them worth not re-losing):
//  · The bar is the TOPMOST fixed chrome again everywhere — no route where a
//    dock's or the drawer's drop shadow can wash its plaque.
//  · The burger is safe on a narrow window with no special rule. Below 1024px
//    the drawer is a closed overlay and the BAR carries the burger at its left
//    end; while the gate was at 601 the column's 2.5% gap landed on that chip
//    (x 21 vs the chip's 9…33 at 900px wide) and a `max(2.5%, --dock-rail-w)`
//    floor on `.feed-container` had to be added to clear it. Nothing overlaps
//    the bar now, so the floor went too and the gap is a clean percentage of
//    the track at every width again.
//  · (The `.feed-flyout` inset bullet that closed this list belonged to the
//    single-box era and left with it, 2026-08-17.)
</style>
