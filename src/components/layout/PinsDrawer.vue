<template>
  <!-- The pinned list, STANDING THE FOOTER BAR'S WHOLE ROW at its RIGHT
       END — ⭐ OUT OF THE INNER FRIEZE BAR SINCE 2026-09-05, with the stack
       strip and in the same ask ("like the author and dashboard buttons on
       the footer nav bar … occupy all the available height … make their
       background color the same as the footer bar"): 31px of content row at
       `bottom: 0`, the bar's `--plaque-coat`, `--brown-3` verticals, and the
       trail band running behind it. It is the dashboard block's immediate
       neighbour now, in the dashboard block's own material.
       It rode INSIDE the band from
       2026-09-02 to that ask — THE STACK STRIP'S MIRROR (user ask: "help me
       taking the pin side bar on the right of the screen and help me making
       its style the same as the stack bar on the footer nav bar, except the
       pin bar should be now inserted into the footer friezebar, with the
       scroll directed from right to left and placed to the left of the
       dashboard button. For the extended version of the pin bar, copy the
       style that the stack bar already has"). It was the right edge's
       vertical column from 2026-07-24 (running to the window floor over the
       bar's right end since 2026-08-02, the tack in a rebuilt bar row at its
       foot) until then; that column's record is in git.
       ONE element with two presentations — StackPanel's, REFLECTED:
       · parked (win.minimized) = a `--pins-strip-w` strip standing ON THE
         BAR'S OWN ROW at `right: var(--nav-dash-w)` — beside the full-height
         DASHBOARD BLOCK at the bar's right end, never covering it (the
         identity section's bargain with the stack strip, mirrored) — the
         head glyph at the strip's LEFT END and the items lane to its right,
         both ROW-REVERSED: the NEWEST pin lands beside the glyph and older
         pins flow rightward, scrolling off past the strip's end ("the
         scroll directed from right to left"). Three glyph seats a third of
         the lane each — the stack's own tiles.
       · expanded = the `--stack-w` panel rising from that same seat to the
         window floor — the stack's expanded face reflected: rims on its
         three exposed edges, both top corners round, the cast thrown
         LEFTWARD, the flyout's slim band at its top edge and again between
         the well and the header; the header at the BOTTOM holding the
         count, THE TACK and the history control; the list above it
         OLDEST→NEWEST top-to-bottom.
       The list is the ONE scroller in both faces; its position carries
       through the morph as a ratio — x parked (negative: row-reverse's own
       coordinate, see scrollToNewest), y expanded.
       ⚠ THE TACK LIVES IN THE EXPANDED HEADER NOW: the `.pins-footer` row the
       column rebuilt around it (2026-08-02) went with the column. The bar
       kept a fallback tack for mobile (NavigationBar `showTack`), where both
       strips hid — until 2026-09-23, when this strip came back to the phone
       in the tack's own 41px seat, one bubble wide (the style block's phone
       rule). -->
  <!-- ⭐ 2026-09-26 — A BUBBLE WITH A HANDLE, the stack's, mirrored (two user
       asks, one sitting): the parked lane sits in the coat on
       `--strip-shoulder` (2px) of air on ALL FOUR sides with all four corners
       at `--strip-lane-radius` — it stood flush against the dashboard block's
       hairline and against the head glyph, rounded at its free end alone
       ("their inner scroll is cut to be sticking to their neighbour … for the
       pins one, it is sticking to the dashboard section") — and, on desktop,
       the strip carries the chips' grip (`.strip-grip`) and is a BODY of the
       trail slider ("add them the '::' icon and make them draggable across
       the footer bar, like the creation buttons there"; `utils/trailSlider.js`).
       The grip is the DOM's first child, as in every chip, and `row-reverse`
       reflects it to the strip's RIGHT end — beside the dashboard block, the
       wall this strip was born against, as the stack's stands beside the
       identity section. -->
  <aside data-obs="dock.pins"
    v-if="win.open"
    ref="rootEl"
    class="pins-window dock-window"
    :class="{ 'is-parked': win.minimized, 'is-max': win.maximized }"
    :style="{ zIndex, translate: seatShift }"
    @pointerdown="onBodyDown"
    @dragstart.prevent
    @mouseenter="onHoverEnter"
    @mouseleave="onHoverLeave"
  >
    <!-- ⭐ NO GRIP SINCE 2026-12-08 (mobile redesign T4, user ask: "the
         pinned bubble sticks to the right, against dashboard. Only its LEFT
         side is a puzzle edge"). The strip walked the bar by a handle at
         its right end from 2026-09-26; it is glued to the dashboard block
         on both layouts now — the footer puzzle row's RIGHT wall
         (utils/trailSlider.js) — and its left side is cut to the footer
         jig (the style block).
         ⭐ IT COMES OFF AGAIN SINCE 2026-12-21 (user ask: "decoupable from the
         identity and dashboard sections"): the parked face drags past 4px,
         no handle. The HEAD GLYPH is where to take it — resting there never
         opens the panel, which a hover over the tiles does in 150ms. -->
    <!-- ⭐ THE STRETCH EDGE (2026-12-10, user ask — ChatStrip's, mirrored on
         "the dashboard-pinned_items scenario"): the parked strip's LEFT
         puzzle column drags its left edge outward square by square, pushing
         and then sticking to the pieces it meets (utils/trailSlider.js
         `startWallStretch('pins')`). Parked + desktop only. -->
    <span v-if="win.minimized && !windows.isMobile" class="pins-stretch" :title="$t('shell.pins.stretch')" @pointerdown="onStretch" @click.stop @mouseenter="onStretchEnter" @mouseleave="onStretchLeave" />
    <!-- THE THIN HEADER (2026-09-06 PM) — StackPanel's, on the pins: the
         house traffic cluster (red + yellow park — this widget is never
         closed; green = full height), the name, and at the right the door
         to the user's PINS skeleton in the flyout viewer (its spine keeps
         every pin pair, unpins included, as history). `.side-head` in
         _components.scss carries the arguments. -->
    <header v-if="!win.minimized" class="side-head pins-head">
      <div class="traffic">
        <button data-obs="dock.pins.close" type="button" class="traffic__dot traffic__dot--red"
          :title="$t('shell.pins.close')" @click.stop="windows.minimizePanel('pins')">
          <q-icon name="close" />
        </button>
        <button data-obs="dock.pins.minimize" type="button" class="traffic__dot traffic__dot--yellow"
          :title="$t('shell.pins.park')" @click.stop="windows.minimizePanel('pins')">
          <q-icon name="remove" />
        </button>
        <button data-obs="dock.pins.maximize" type="button" class="traffic__dot traffic__dot--green"
          :title="win.maximized ? $t('shell.panel.restoreHeight') : $t('shell.panel.fullHeight')" @click.stop="toggleMax">
          <q-icon :name="win.maximized ? 'close_fullscreen' : 'open_in_full'" />
        </button>
      </div>
      <span class="side-head__title nasalization">
        <q-icon name="push_pin" size="12px" class="side-head__glyph" />
        <span class="side-head__label">{{ $t('shell.pins.title') }}</span>
      </span>
      <button type="button" class="side-head__open" :disabled="skeletonOpening"
        :title="$t('shell.pins.openSkeleton')"
        @click.stop="openSkeleton">
        <q-icon name="sym_o_mitre" size="13px" />
      </button>
    </header>

    <!-- The flyout's band at the panel's top edge — StackPanel's, verbatim
         (`slim`, unflipped, the grey-8 plate under the brown-1 wave; see the
         style block). EXPANDED ONLY: the parked face is a band-height strip
         with no seat for a horizontal wave. The shared shell's `overflow:
         hidden` clips it into the two rounded top corners. -->
    <FriezeChecker v-if="!win.minimized" :rows="2" class="pins-frieze" />

    <div v-if="loading && !win.minimized" class="pins-loading">
      <q-spinner color="red-6" size="22px" />
    </div>

    <div v-else-if="pins.length === 0 && !win.minimized" class="pins-empty">
      <q-icon name="push_pin" size="40px" class="pins-empty-icon" />
      <div class="pins-empty-title">{{ $t('shell.pins.empty') }}</div>
      <div class="pins-empty-hint">{{ $t('shell.pins.emptyHint') }}</div>
    </div>

    <div v-else ref="listEl" class="pins-list" :class="{ 'is-parked': win.minimized }">
      <!-- Ordered OLDEST→NEWEST in the DOM (the spine's append order), which
           the two faces read differently by construction: the expanded
           column runs it top-to-bottom, the newest pin at the bottom beside
           the header; the parked lane is `row-reverse`, so the DOM's last
           item — the newest — is the one that lands at the LEFT beside the
           head glyph. Each pin is the one mutating side-bar item
           (SidePanelItem): expanded face = micro chip · title · pinned-x-ago
           · author, the kind button palette-inverted on the right, copy/unpin
           riding the actions slot; parked face = the flat kind-colored glyph
           tile. The pin you are currently VIEWING wraps in the kind-colored
           bubble (expanded) / inverts to a solid fill (parked). Activating
           opens the element's viewer; an expanded row also parks the panel so
           the destination lands in full view. -->
      <SidePanelItem
        v-for="p in shownPins"
        :key="p.pin_link_id"
        class="pins-item"
        :collapsed="win.minimized"
        :kind="kindKeyOf(p)"
        :hash="hashOf(p.target_ref)"
        :title="summaries[p.target_ref]?.primary || ''"
        :time="p.pinned_at"
        :author="summaries[p.target_ref]?.author?.username || null"
        :current="isCurrent(p)"
        :tooltip="railTitle(p)"
        rail-icon-size="12px"
        @activate="openPin(p)"
      >
        <template #actions>
          <button
            class="pin-copy"
            :class="{ 'is-copied': copiedId === p.pin_link_id }"
            :title="copiedId === p.pin_link_id ? $t('shell.pins.copied') : $t('shell.pins.copyRef')"
            @click.stop="onCopy(p)"
          >
            <q-icon :name="copiedId === p.pin_link_id ? 'check' : 'content_copy'" size="11px" />
          </button>
          <button class="pin-unpin" :title="$t('shell.pins.unpin')" @click.stop="onUnpin(p)">
            <q-icon name="close" size="11px" />
          </button>
        </template>
      </SidePanelItem>
    </div>

    <!-- The second band, INSIDE the panel between the well and the header —
         the flyout's band in the flyout's own position (the one line between
         a box's bar and its well; this box's bar is at the bottom). Expanded
         only, like its twin above. -->
    <FriezeChecker v-if="!win.minimized" :rows="2" class="pins-frieze pins-frieze--inner" />

    <!-- Header/controls box at the BOTTOM of the expanded panel (the stack's
         arrangement): the bar ITSELF parks the widget (a touch affordance —
         hover already parks it on the way out). Minimize-only: the pins
         panel has no nav-bar button, so it parks to the strip instead of
         closing (a full close would strand it). Holds, right to left: the
         history control, THE TACK (moved in from the column's rebuilt bar
         row, 2026-09-02 — its skin unchanged), the count. -->
    <header v-if="!win.minimized" class="dock-bar dock-bar--park"
      :title="$t('shell.pins.park')" @click="windows.minimizePanel('pins')">
      <q-icon name="push_pin" size="14px" class="dock-bar__icon dock-bar__icon--pins" />
      <span class="dock-bar__title nasalization">{{ $t('shell.pins.title') }}</span>
      <q-space />
      <span class="dock-bar__meta mono">
        {{ $t('shell.pins.count', { count: pins.length }, pins.length) }}
      </span>
      <!-- The tack's seat swallows the click even when the pill is disabled
           (a disabled q-btn is pointer-transparent — without this seat the
           tap would fall through to the bar and park the widget). -->
      <span class="pins-tack-seat" @click.stop>
        <q-btn
          round unelevated no-caps
          class="tack-btn pins-tack"
          :class="{ 'is-pinned': isCurrentPinned }"
          :disable="!pinnable"
          @click.stop="onTack"
        >
          <q-icon name="push_pin" size="12px" :class="{ 'tack-filled': isCurrentPinned }" />
          <q-tooltip anchor="top middle" self="bottom middle">{{ pinnable ? (isCurrentPinned ? $t('shell.pins.unpinThis') : $t('shell.pins.pinThis')) : $t('shell.pins.nothingToPin') }}</q-tooltip>
        </q-btn>
      </span>
      <button type="button" class="dock-bar__action" @click.stop="onHistory">
        <q-icon name="history" size="15px" />
        <q-tooltip anchor="top middle" self="bottom middle">{{ $t('shell.pins.history') }}</q-tooltip>
      </button>
    </header>

    <!-- Parked replacement for the header: the head glyph — the DOM's last
         child, which `row-reverse` puts at the strip's LEFT END (the stack's
         glyph stands at its strip's right end; the two strips reflect each
         other across the bar). Hovering anywhere on the strip expands the
         panel; the tap stays for touch screens. 15px: the glyph rides inside
         the 21px trail band, the nav buttons' own glyph-in-band chain. -->
    <button v-else type="button" class="dock-side-head pins-side-head"
      :title="$t('shell.pins.head')"
      @mouseenter="onStretchEnter" @mouseleave="onStretchLeave"
      @click="windows.restorePanel('pins')">
      <q-icon name="push_pin" size="15px" />
    </button>
  </aside>
</template>

<script>
import { defineComponent, ref, reactive, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { startWallStretch, startTrailDragLazy } from 'src/utils/trailSlider'
import { useRouter, useRoute } from 'vue-router'
import { useWindowsStore } from 'src/stores/windows'
import { pinService } from 'src/services/pin.service'
import { refService } from 'src/services/ref.service'
import { timeAgo as fmtTimeAgo } from 'src/utils/time'
import { kindFor, hashOf } from 'src/utils/kinds'
import { useFlyoutViewersStore } from 'src/stores/flyoutViewers'
import SidePanelItem from './SidePanelItem.vue'
import FriezeChecker from './FriezeChecker.vue'
import { kindWord, t } from 'src/i18n'

export default defineComponent({
  name: 'PinsDrawer',
  components: { SidePanelItem, FriezeChecker },
  props: {
    // Bumped by the parent when pins mutate elsewhere (the nav bar's fallback
    // tack, a page's own cap) so the widget stays in sync.
    refreshKey: { type: Number, default: 0 }
  },
  emits: ['changed'],

  setup (props, { emit }) {
    const router = useRouter()
    const route = useRoute()
    const windows = useWindowsStore()
    const win = computed(() => windows.panels.pins)

    const pins = ref([])
    const loading = ref(false)
    // Order explicitly oldest→newest by pin_skeleton_id (append order) so the
    // ordering never rides on the API's response order. ONE order for both
    // faces: the expanded column reads it top→bottom (newest at the bottom
    // beside the header), the parked lane is row-reversed and reads it
    // right→left (newest at the left beside the head glyph).
    const listPins = computed(() =>
      [...pins.value].sort((a, b) => (a.pin_skeleton_id || 0) - (b.pin_skeleton_id || 0)))
    // ⭐ ONE BUBBLE ON A PHONE (2026-09-23, user ask: "show only the last
    // pinned item inside a Bubble"). The parked lane holds the NEWEST pin
    // alone there — `listPins`' last element, the spine's append order (a
    // re-pin mints a new, higher PIN skeleton, so "last pinned" is exactly
    // this). The expanded column still lists every pin: that is the section
    // the head glyph's tap extends upward "to explore other pinned items".
    const shownPins = computed(() =>
      windows.isMobile && win.value.minimized ? listPins.value.slice(-1) : listPins.value)
    // target_ref → refs summary ({ primary, route, … }): real titles for the
    // parked tooltips and the real viewer route for taps (a pinned post's
    // target_type is 'skeleton', but its summary routes to /posts/:id).
    const summaries = reactive({})
    // pin_link_id of the pin whose reference was just copied (drives the brief
    // checkmark + tooltip swap). Reset after a short timeout.
    const copiedId = ref(null)
    let copyResetTimer = null

    const loadSummaries = async (rows) => {
      const missing = rows.filter(p => p.target_ref && !summaries[p.target_ref])
      await Promise.all(missing.map(async (p) => {
        try {
          const r = await refService.summary(p.target_ref)
          if (r.success) summaries[p.target_ref] = r.summary
        } catch (_) { /* summary is cosmetic — the kind fallback still works */ }
      }))
    }

    const load = async () => {
      loading.value = true
      try {
        const r = await pinService.list()
        if (r.success) pins.value = r.pins
      } catch (_) { pins.value = [] }
      loading.value = false
      loadSummaries(pins.value)
    }

    // Both presentations need the pin rows — reload whenever the widget is
    // visible and whenever the parent signals a mutation.
    watch(
      () => [win.value.open, props.refreshKey],
      () => { if (win.value.open) load() },
      { immediate: true }
    )

    // End-anchored list: pin the scroll to the NEWEST end whenever the pins
    // change — the bottom expanded, the LEFT end parked. ⚠ ROW-REVERSE'S
    // COORDINATE: a `flex-direction: row-reverse` scroller puts its origin at
    // the RIGHT edge (main-start) and counts scrollLeft NEGATIVE leftward, so
    // "the left end" is the most negative value, and assigning a number past
    // the range simply clamps to it. Setting both axes is cheaper than
    // branching: each face has one live axis and the other is a no-op.
    const listEl = ref(null)
    const scrollToNewest = () => {
      const el = listEl.value
      if (!el) return
      el.scrollTop = el.scrollHeight
      el.scrollLeft = -el.scrollWidth
    }
    watch(
      () => pins.value.length,
      () => { nextTick(scrollToNewest) },
      { immediate: true }
    )

    // ONE scroller across both presentations, and the morph is an AXIS
    // ROTATION (the stack's own law since 2026-08-30): expanded scrolls
    // vertically, parked horizontally — in the negative coordinate, so the
    // ratio is taken on magnitudes. Read the OLD face's axis pre-flush (the
    // watcher runs before the DOM patches) and apply the ratio to the NEW
    // face's axis after.
    watch(
      () => win.value.minimized,
      (parked) => {
        const el = listEl.value
        if (!el) return
        const oldMax = parked
          ? el.scrollHeight - el.clientHeight // was expanded: vertical
          : el.scrollWidth - el.clientWidth //  was parked:   horizontal
        const oldPos = parked ? el.scrollTop : Math.abs(el.scrollLeft)
        const ratio = oldMax > 0 ? oldPos / oldMax : 1
        nextTick(() => {
          const t = listEl.value
          if (!t) return
          if (parked) t.scrollLeft = -(ratio * (t.scrollWidth - t.clientWidth))
          else t.scrollTop = ratio * (t.scrollHeight - t.clientHeight)
        })
      }
    )

    // target_ref is '<kind>/<hash>' — the prefix picks the kind metadata.
    const kindOf = (p) => kindFor((p.target_ref || '').split('/')[0])
    // Kind key handed to SidePanelItem (it resolves icon/color itself);
    // falls back to the SQL target_type when the ref is missing.
    const kindKeyOf = (p) => (p.target_ref || '').split('/')[0] || p.target_type

    // ── "Am I looking at a pinned element right now?" ────────────
    // The current viewer's pin target, derived from the route once (same shape
    // the nav-bar tack computes). Reactive to route changes; no request.
    const currentTarget = computed(() => {
      const m = route.path.match(/^\/(nodes|posts|labels|skeletons)\/(\d+)(?:\/|$)/)
      if (!m) return null
      let type = m[1].slice(0, -1) // nodes→node, posts→post, …
      if (type === 'post') type = 'skeleton' // posts ARE skeletons (pins store the skeleton)
      return { targetType: type, targetId: parseInt(m[2]) }
    })
    // Cheap O(pins) match against the already-loaded rows — drives each item's
    // "you are here" state in both faces, no extra API call.
    const isCurrent = (p) => {
      const t = currentTarget.value
      return !!(t && p.target_type === t.targetType && Number(p.target_id) === t.targetId)
    }

    // ── The TACK (in the bar until 2026-08-02, in the column's rebuilt bar
    // row until 2026-09-02, in the expanded header since) ─────────
    // Everything it needs is already here, so it costs NO request:
    // `currentTarget` is the same route parse the bar does, and the pinned
    // state is an O(pins) match against the rows this widget already holds.
    const pinnable = computed(() => !!currentTarget.value)
    const isCurrentPinned = computed(() => pins.value.some(isCurrent))

    const onTack = async () => {
      const t = currentTarget.value
      if (!t) return
      try {
        if (isCurrentPinned.value) await pinService.unpin(t.targetType, t.targetId)
        else await pinService.pin(t.targetType, t.targetId)
        await load()
        // The bar's fallback tack (only while this widget is closed — it left
        // the phone 2026-09-23) reads its count off this signal, and
        // MainLayout routes it back down as `refreshKey`.
        emit('changed')
      } catch (_) { /* ignore — surface via tooltip later */ }
    }

    // The element's real viewer route: summary route when resolved (a pinned
    // post's target_type is 'skeleton', but its summary routes to /posts/:id),
    // kind route as fallback.
    const routeOf = (p) =>
      summaries[p.target_ref]?.route ||
      (p.target_id ? kindFor(p.target_type).route?.(p.target_id) : null)

    // Opens the pinned element's viewer. Expanded rows also park the widget so
    // the destination lands in full view (the list stays one hover away);
    // parked tiles keep the presentation as-is. A parked tile with no
    // resolvable route expands the panel instead, so the row face can show
    // what it is.
    const openPin = (p) => {
      const target = routeOf(p)
      if (!target) {
        if (win.value.minimized) windows.restorePanel('pins')
        return
      }
      router.push(target)
      if (!win.value.minimized) windows.minimizePanel('pins')
    }

    // Hover-driven presentation (2026-07-24): resting the pointer on the
    // parked strip expands the panel after a short intent delay (so a
    // pointer crossing the bar doesn't pop it open), and leaving parks it
    // back. The head glyph keeps its tap for touch screens.
    let hoverTimer = null
    const clearHover = () => {
      if (hoverTimer) {
        clearTimeout(hoverTimer)
        hoverTimer = null
      }
    }
    // The stretch edge never opens the panel: resting on it, or dragging it
    // (2026-12-10), holds the hover off; leaving it for the strip re-arms.
    let onEdge = false
    let stretching = false
    const armHover = () => {
      if (hoverTimer || onEdge || stretching) return
      hoverTimer = setTimeout(() => { hoverTimer = null; windows.restorePanel('pins') }, 150)
    }
    const onHoverEnter = (e) => {
      // ⚠ NEVER ON A PHONE (2026-09-23, when the strip came back there): a
      // tap fires `mouseenter` before its click, so tapping the bubble would
      // navigate AND pop the panel open 150ms later — and iOS treats a
      // hover handler that changes the page as "first tap = hover", eating
      // the click outright. The head glyph's tap is the phone's way up.
      // (`mouseleave` stays armed: a tap OUTSIDE the open panel fires it,
      // which parks the panel exactly like the pointer leaving it.)
      if (windows.isMobile || !win.value.minimized) return
      // ⭐ NOT THROUGH THE HANDLE (2026-09-26) — StackPanel's `onHoverEnter`
      // carries the argument: a pointer arriving over the grip is reaching
      // for a drag, and the panel it would pop takes the grip away. Arm only
      // over the face; `onGripLeave` arms when the pointer crosses onto it.
      const under = e && document.elementFromPoint(e.clientX, e.clientY)
      if (under && under.closest('.strip-grip, .strip-grip-rule')) return
      armHover()
    }
    // ⚠ A HEIGHT TOGGLE CAN LEAVE THE POINTER OUTSIDE (2026-09-06 PM): the
    // green light restores the cap, the panel SHRINKS under the pointer
    // resting on the header at its top, and the `mouseleave` that fires
    // is the panel leaving the pointer, not the reverse — parking it the
    // instant the user asked for a smaller one. A short settle window after
    // a toggle ignores that one leave (found by the witness: the door was
    // unreachable a click after the green dot).
    let settleUntil = 0
    const toggleMax = () => {
      settleUntil = Date.now() + 600
      windows.toggleMaximizePanel('pins')
    }
    // ⭐ A TAP OUTSIDE PARKS IT ON A PHONE (2026-11-03). It did by ACCIDENT
    // until today: the panel opened from under the finger (over the strip, on the bar),
    // so the next tap elsewhere fired the synthetic `mouseleave` that
    // `onHoverLeave` parks on. On the phone footprint it opens AWAY from the
    // finger — never hovered, never left — so the park is stated outright:
    // any press outside the open panel parks it (capture phase, before the
    // press reaches whatever it lands on).
    const rootEl = ref(null)
    const onDocDown = (e) => {
      if (!windows.isMobile || win.value.minimized) return
      if (rootEl.value && !rootEl.value.contains(e.target)) windows.minimizePanel('pins')
    }
    onMounted(() => document.addEventListener('pointerdown', onDocDown, true))
    onBeforeUnmount(() => document.removeEventListener('pointerdown', onDocDown, true))
    const onHoverLeave = () => {
      clearHover()
      if (Date.now() < settleUntil) return
      if (!win.value.minimized) windows.minimizePanel('pins')
    }

    const railTitle = (p) =>
      summaries[p.target_ref]?.primary || `${kindWord(kindOf(p).kind)} · ${t('shell.pins.pinnedWhen', { when: fmtTimeAgo(p.pinned_at) })}`

    const onUnpin = async (p) => {
      if (!p.target_type || !p.target_id) return
      await pinService.unpin(p.target_type, p.target_id)
      await load()
      emit('changed')
    }

    // Copies the inline reference form ('[[pathos:<kind>/<hash>]]') so the
    // user can paste it straight into a maker body and get a live chip.
    const onCopy = async (p) => {
      if (!p.target_ref) return
      try {
        await navigator.clipboard.writeText(`[[pathos:${p.target_ref}]]`)
      } catch (_) { /* clipboard blocked — silently ignore for now */ }
      copiedId.value = p.pin_link_id
      if (copyResetTimer) clearTimeout(copyResetTimer)
      copyResetTimer = setTimeout(() => { copiedId.value = null }, 1400)
    }

    // History control in the info box (2026-07-24, 8th pass; destination
    // landed 2026-07-31, Thread H): the clock opens the user's PINS skeleton
    // viewer — unpin splices keep their pairs on the spine, so that element
    // IS the pinned list's own history.
    const onHistory = async () => {
      try {
        const r = await pinService.skeleton()
        if (r.success && r.skeleton?.id) router.push(`/skeletons/${r.skeleton.id}`)
      } catch (_) { /* leave the pins as is */ }
    }

    // ── THE SKELETON DOOR (2026-09-06 PM) — the thin header's right
    // control: the PINS skeleton in the flyout viewer (the stack's door, on
    // the pins). Spawning is a window opening and records itself as one.
    const flyouts = useFlyoutViewersStore()
    const skeletonOpening = ref(false)
    const openSkeleton = async () => {
      if (skeletonOpening.value) return
      skeletonOpening.value = true
      try {
        const r = await pinService.skeleton()
        if (r.success && r.skeleton?.path) flyouts.spawnRef(r.skeleton.path)
      } catch (_) { /* the panel stays as it is */ }
      skeletonOpening.value = false
    }

    // The widget stands inside the footer bar's right run (2026-09-02): 3120
    // clears the bar's own 3110 and every dock under it, and stays under the
    // stack strip's 3130 at the other end — the two never overlap, so the
    // order between them is moot. (3120 was the number it took on 2026-08-02
    // to lie over the bar's right end as a column; nothing changed.)
    const EDGE_Z = 3120
    // Expanded, over every window (2026-11-03 — StackPanel's EDGE_Z_OPEN note)…
    const EDGE_Z_OPEN = 3650
    // …except on a phone with no flyout up: there the open panel stands on
    // the footer across the feed's span, over the hub's column, and the docks'
    // rule holds (windows.js Z_TOP) — under the bar, so the hub's arch stays
    // whole; lifted only when a flyout would otherwise cover it.
    const EDGE_Z_UNDER = 3105
    const zIndex = computed(() => {
      if (win.value.minimized) return EDGE_Z
      return windows.isMobile && !windows.flyoutUp ? EDGE_Z_UNDER : EDGE_Z_OPEN
    })

    const onStretchEnter = () => { onEdge = true; clearHover() }
    const onStretchLeave = () => { onEdge = false; if (!stretching && win.value.minimized && !windows.isMobile) armHover() }
    // A gesture on the strip holds the hover-expand off until its release.
    const holdHover = () => {
      stretching = true
      const done = () => { stretching = false; window.removeEventListener('pointerup', done, true); window.removeEventListener('pointercancel', done, true) }
      window.addEventListener('pointerup', done, true)
      window.addEventListener('pointercancel', done, true)
    }
    const onStretch = (e) => {
      clearHover()
      if (startWallStretch('pins', e)) holdHover()
    }
    // The parked strip walks the bar by its face (2026-12-21).
    const onBodyDown = (e) => {
      if (!win.value.minimized || windows.isMobile) return
      clearHover()
      if (startTrailDragLazy('pins', e)) holdHover()
    }
    // Off its seat by its slider offset. The open panel is wider than the
    // strip and hangs from the same right end, so far left it is held on screen.
    const seatShift = computed(() => {
      const dx = windows.trailShiftOf('pins')
      if (!dx) return undefined
      return win.value.minimized ? `${dx}px 0` : `max(${dx}px, calc(var(--stack-w) + var(--nav-dash-w) + 8px - 100vw)) 0`
    })
    return { onBodyDown, seatShift, onStretch, onStretchEnter, onStretchLeave, win, windows, pins, listPins, shownPins, summaries, loading, copiedId, listEl, kindKeyOf, hashOf, isCurrent, openPin, onHoverEnter, onHoverLeave, clearHover, toggleMax, railTitle, onUnpin, onCopy, onHistory, openSkeleton, skeletonOpening, pinnable, isCurrentPinned, onTack, zIndex, rootEl }
  }
})
</script>

<style lang="scss" scoped>
// Shell, header bar and head glyph come from the shared .dock-window /
// .dock-side-head styles in src/css/_components.scss — only the pins
// widget's own dimensions and list styling live here, and since 2026-09-02
// they are STACKPANEL'S, REFLECTED (user ask: "the same style as the stack
// bar … the extended version … copy the style that the stack bar already
// has"). Read StackPanel.vue's style block for the arguments behind each
// number; this file states only where the mirror differs: `right` for
// `left`, `row-reverse` for `row`, the lane's LEFT end rounded (⭐ all four
// corners since 2026-09-26 — the bubble; and the grip at the RIGHT end, by
// the same `row-reverse`), the cast
// thrown leftward, the head glyph at the left. The right-edge column's own
// styles (2026-07-24 → 09-02: the `--dock-rail-w` parked column, the
// `.pins-footer` rebuilt bar row around the tack, the top-left free corner)
// are in git.
.pins-window {
  // The mirror seat: INSIDE the footer bar, `right: var(--nav-dash-w)` —
  // BESIDE the dashboard block at the bar's right end (never covered, as
  // the stack strip never covers the identity section at `left:
  // var(--nav-id-w)`). The expanded panel rises from the same seat; the
  // header at its bottom IS this widget's bar row.
  top: auto;
  bottom: 0;
  left: auto;
  // + the board's sub-cell remainder `.nav-end` carries (2026-12-08, T4 —
  // NavigationBar `fitGrid`), so the strip stays glued to that block
  // − one cell since 2026-12-10: its RIGHT side is a puzzle side too, its
  // teeth one cell into the dashboard block's left notches
  right: calc(var(--nav-dash-w) + var(--nav-fit-rem, 0px) - var(--nav-cell));
  border-bottom: none;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;

  // ONE WIDTH, BOTH FACES — `--stack-w`, the stack's own dial (the two
  // strips and the two panels are one number apart from nothing). Expanded
  // shrink-fits vertically up to the stack's cap; the last --nav-footer-h is
  // bar chrome the widget lies over, not space taken from the list.
  &:not(.is-parked) {
    width: var(--stack-w);
    max-width: 96vw;
    height: auto;
    bottom: 0;
    max-height: calc(var(--dock-stack-h) + var(--nav-footer-h));
    background: var(--plaque-coat);
    // Rims on the three exposed edges (the floor stays bare), BOTH top
    // corners rounded; the shared shell's `overflow: hidden` clips the top
    // band into the curve. Shadow rises plus a LEFT-edge cast — the stack's
    // rightward `5px 0 12px` with its x-offset sign flipped, which is
    // `--shadow-side-edge` itself: the token this widget wore as a column.
    border-top: 1px solid var(--grey-6);
    border-right: 1px solid var(--grey-6);
    border-left: 1px solid var(--grey-6);
    border-top-left-radius: var(--radius-lg);
    border-top-right-radius: var(--radius-lg);
    border-bottom-left-radius: 0;
    box-shadow:
      0 -10px 40px rgba(var(--ink-rgb-deep), 0.18),
      -5px 0 12px rgba(var(--ink-rgb-deep), 0.16);
  }

  // THE GREEN LIGHT (2026-09-06 PM) — the stack's rule, mirrored.
  &:not(.is-parked).is-max {
    max-height: calc(100vh - var(--top-chrome-h, var(--media-tabs-h, 0px)));
  }

    // THE COAT'S NEGATIVE (2026-09-03, user ask: "invert the color palette
    // for the stack bar and the pin bar inside the frieze bar so they look
    // darker … a dark gray as main background and the light-cream as main
    // contrasting color"): the parked strip alone leaves `--plaque-coat` for
    // the `--strip-*` dials (_tokens.scss § THE FOOTER STRIPS' NIGHT COAT) —
    // grey-8 plaque, grey-9 lane under a grey-7 rim, light-cream head glyph
    // and tile faces. The verticals stay the band's grey-5: the trail's frame
    // law, unchanged. The expanded panel above keeps the coat.
  &.is-parked {
    // ⭐ OUTSIDE THE TRAIL SINCE 2026-09-05 (user ask: "make the stack and
    // pin bars inside the frieze bar be outside the friezebar, like the
    // author and dashboard buttons on the footer nav bar. We want them to
    // occupy all the available height. Also, please make their background
    // color the same as the footer bar"): the bar's CONTENT ROW
    // (`--nav-bar-h - 1px` = 31px, the 1px `--grey-6` lip being chrome above
    // it) seated at `bottom: 0`, the bar's own `--plaque-coat` through the
    // `--strip-coat` dial, `--brown-3` — the bar's inner-hairline ink — on
    // the VERTICALS ONLY, no radius, no cast: StackPanel's `.is-parked`, to
    // the pixel, and read that block for every argument behind these five
    // numbers. It is `.nav-end`'s sibling now rather than a chip on the
    // band, and it stands directly beside it.
    // ROW-REVERSE is the one line that differs: the DOM's last child (the
    // head glyph) stands at the LEFT END and the lane fills rightward from
    // it, so the two strips reflect each other across the bar.
    flex-direction: row-reverse;
    align-items: center;
    // ⭐ INSIDE THE LIPS (2026-12-10, user ask: "put them inside the frieze
    // bar lips, like the creation buttons"): the band's interior — 30px,
    // five 6px rows — standing on its bottom lip, `--nav-jig-t` (3px) up from
    // the bar's floor; the whole 31px content row at `bottom: 0` until then.
    height: calc(var(--nav-band-h) - 2px);
    bottom: var(--nav-jig-t);
    width: var(--pins-strip-w); // three pills + glyph (2026-09-03; --stack-w until then) + the grip zone and the bubble's two shoulders (2026-09-26: 113px)
    // The guard the stack's 48vw cap is, mirrored: never into the docks'
    // left half — moot at `--stack-w` 240px, stated for the day the dial
    // moves.
    max-width: calc(48vw - var(--nav-dash-w));
    background: var(--strip-coat);
    border-radius: 0;
    box-shadow: none;
    // ⭐ GLUED + CUT (2026-12-08, T4): no verticals of its own — the
    // dashboard block's hairline is the seam on the right — and the LEFT
    // side is the footer jig (`foot-jig`, _tokens.scss), ChatStrip's right
    // side mirrored: teeth on rows 1 and 3, notches on 0, 2 and 4.
    // The head keeps out of the puzzle column (`padding-left`). ⭐ OUTLINED
    // (2026-12-08 PM — ChatStrip's note): the `::after` line runs the whole
    // outline in brown-7 (a brown-3 hairline on the cut alone until then).
    border: 0;
    padding-left: calc(var(--nav-cell) + 1px);
    padding-right: calc(var(--nav-cell) + 1px); // the right puzzle column (2026-12-10)
    clip-path: var(--foot-jig-pins);
    // ⭐ THE CREATION CHIPS' RIM, IN PINK (2026-12-11 — ChatStrip.vue's
    // note has the ask): the 1.5px lit/shaded rim in `--chip-word` over
    // everything (`::after`), the 1px white bevel under the lane and the
    // head (`::before`), and the head glyph in the same ink, carved.
    --chip-word: var(--pink-9);
    --chip-carve:
      0 1px 0 rgba(255, 255, 255, 1),
      0 -1px 0 rgba(var(--ink-rgb-deep), 0.25);
    &::before {
      content: '';
      position: absolute;
      inset: 0;
      pointer-events: none;
      clip-path: var(--foot-jig-piece-bevel);
      background: rgb(255 255 255 / 55%);
    }
    &::after {
      content: '';
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: linear-gradient(
        color-mix(in srgb, var(--chip-word) 72%, white),
        var(--chip-word) 50%,
        color-mix(in srgb, var(--chip-word) 78%, black)
      );
      clip-path: var(--foot-jig-piece-rim);
    }
    // THE WHOLE OUTLINE, DOCKED OR LOOSE (2026-12-21, user ask: "make them have
    // borders all around themselves … instead of having the border being sort
    // of cut off"): the dashboard-side column was masked off while docked (one line
    // per joint, 12-10); each side of the joint draws its own line now.
    // moves with the row at once: the docks' eased `right` / `width` left it
    // px behind its neighbours whenever the bar re-fitted its grid
    transition: none;
    touch-action: none; // the face is the drag handle
    .pins-side-head { cursor: grab; }
  }
}

// The stretch edge — the parked strip's left puzzle column (ChatStrip's
// `.chat-strip__stretch`, mirrored).
.pins-stretch {
  position: absolute;
  z-index: 2;
  top: 0;
  bottom: 0;
  left: 0;
  // two cells: the puzzle column is notched on alternate rows (a press
  // there would fall through), so the empty pad beside it is handle too
  width: calc(2 * var(--nav-cell));
  cursor: ew-resize;
  touch-action: none;
}

// Header bar at the BOTTOM of the expanded panel, sharing the plaque with no
// top or bottom line so it merges into the list body above it (the stack's
// own header rule).
.pins-window .dock-bar {
  background: var(--plaque-coat);
  border-top: none;
  border-bottom: none;
  gap: 6px;
}

// Parked head glyph at the strip's LEFT END (the DOM's last flex child under
// `row-reverse`), riding the band at its full height — the stack's 20px
// seat, the shared .dock-side-head's --dock-bar-h box overridden (a 30px box
// cannot stand inside a 19px strip).
.pins-side-head {
  margin: 0;
  align-self: stretch;
  width: 20px;
  height: 100%;
  // The strip's pink since 2026-12-11, carved like the creation chips'
  // glyphs (the bar's `--ink-1` from 2026-09-05 until then).
  position: relative; // paints over the strip's `::before` bevel
  color: var(--chip-word, var(--ink-1));
  :deep(.q-icon) { text-shadow: var(--chip-carve, none); }
}

// THE THREE TILES — the stack's: each parked pin is SidePanelItem's rail
// face, the glyph alone, in a seat exactly a third of the lane's content box
// (gaps paid first; 70px at `--stack-w` 240). More than three pins scroll
// the lane, newest first from the left.
// THREE PILLS (2026-09-03, user ask: "less wide, almost circular … making sure
// the icon looks good, even if it is smaller … up to three under its
// constrained space"): each parked pin is a `--strip-tile-w` 20×17 capsule —
// `border-radius` 999px on a 17px-tall face reads as a circle a hair wide —
// around a 12px glyph (`rail-icon-size`, the template). Three of them + the
// two 2px gaps ARE the lane's 64px content box at `--pins-strip-w`; every
// pin past the third still scrolls in (row-reverse, the newest by the glyph).
// A third of the lane each (70px at `--stack-w`) until this ask.
.pins-list.is-parked :deep(.side-item__btn--rail) {
  flex: 0 0 var(--strip-tile-w);
  width: var(--strip-tile-w);
  min-width: var(--strip-tile-w);
  // ⭐ ONE CURVE WITH THE LANE (2026-09-06, user ask: "make the item's corner
  // roundness match the roundness of their container") — `--strip-lane-radius`
  // paints the tile and the well it stands in, so they cannot drift. The
  // capsule (999px) is over: at 20×21 it drew a stadium inside a 7px-cornered
  // box, two different ideas of "rounded" at 2px of separation.
  border-radius: var(--strip-lane-radius);
}

// ── THE BANDS ARE THE FLYOUT'S (2026-09-02) — StackPanel's `.stack-frieze`
// rule verbatim: `FriezeBar slim` with `ElementFlyout.vue`'s two paint dials
// and NOTHING ELSE — no scoped height (slim's own `calc(--frieze-h / 2)` is
// the flyout's box), no fixed fit, the carve on, no `flip` (the flip was
// minted for THIS widget's right-edge days; it stands on the bar now, where
// the un-flipped bands stood). `.pins-frieze` LEFT the side-chrome rule in
// `_components.scss` for it (the drawer's alone now).
// ⚠ DO NOT RESTATE `height:` HERE — a host-side height with a full
// `--frieze-h` fallback defeats `slim` (specs/gotchas.md, 2026-09-02).
// ⭐ 2026-11-02 — both bands are 2-row `FriezeChecker`s (the footer
// windows' checker ask): the plate's `--grey-8` as the ink squares, the lip
// cream between them and in the 1px outer lips. The height note above still
// holds — the checker sizes itself (rows × cell + lips).
.pins-frieze {
  flex: 0 0 auto;
  --frieze-check-ink: var(--grey-8, #616161);
}
// Each band has the list's `--grey-6` rim on ONE face; the other face gets
// the same line, so both thin lips read against an edge on a cream coat.
.pins-frieze:not(.pins-frieze--inner) { border-top: 1px solid var(--grey-6, #9e9e9e); }
.pins-frieze--inner { border-bottom: 1px solid var(--grey-6, #9e9e9e); }

// ── THE TACK, in the header (2026-09-02) ───────────────────
// The seat is a plain inline box so its `@click.stop` (template) keeps a
// tap on a DISABLED pill from falling through to the bar underneath, which
// would park the widget.
.pins-tack-seat {
  display: inline-flex;
  align-items: center;
  flex: 0 0 auto;
}

// The pill: NodeMini's ROUND PILL on the pin button (2026-08-22, user ask),
// its skin unchanged by the move — `--grey-3` fill, a `--grey-5` hairline
// RING outside the box and SEAM inside its bottom edge, a 2px `--red-13`
// BASE curving along the bottom arc, `--grey-8` ink with the glyph's
// hairline stroke. PINNED closes that base into a full 2px ring and hands
// the pushpin the same red; hover lifts the pale face to `--grey-1` and
// never borrows the base's colour. 22px here (24 in the bar's slot): the
// header is a 30px row and the pill wants air above and below its ring.
// This block and NavigationBar's `.tack-btn` are kept identical BY HAND but
// for the diameter — one of the two stands at a time (the bar's on mobile).
.pins-window .tack-btn {
  width: 22px;
  height: 22px;
  min-width: 22px;
  min-height: 22px;
  padding: 0;
  border-radius: 50%;
  background: var(--grey-3, #eeeeee);
  border: 0;
  border-bottom: 2px solid var(--red-13, #ff1744);
  box-shadow:
    0 0 0 1px var(--grey-5, #bdbdbd),
    inset 0 -1px 0 var(--grey-5, #bdbdbd);
  color: var(--grey-8, #616161);

  .q-icon {
    color: var(--grey-8, #616161);
    -webkit-text-stroke: 0.35px currentColor;
    transition: transform 0.14s ease;
  }

  &:hover:not(.q-btn--disable) { background: var(--grey-1, #fafafa); }

  &.is-pinned {
    border: 2px solid var(--red-13, #ff1744);
    box-shadow: none;
    color: var(--red-13, #ff1744);

    .q-icon { color: var(--red-13, #ff1744); }
    .q-icon.tack-filled { transform: rotate(-22deg); }

    &:hover { background: var(--grey-1, #fafafa); }
  }

  &.q-btn--disable { opacity: 0.45; }
}

.pins-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 0;
}

.pins-empty {
  padding: 40px 24px;
  text-align: center;
  color: var(--ink-soft);

  .pins-empty-icon  { opacity: 0.25; color: var(--ink); }
  .pins-empty-title { margin-top: 10px; font-size: 0.95em; color: var(--ink); }
  .pins-empty-hint  { margin-top: 6px; font-size: 0.78em; line-height: 1.4; }
}

// The list — StackPanel's `.stack-list` reflected. Expanded: the inset
// `--grey-4` well under a `--grey-6` rim, 8px of reveal all round (it meets a
// band above AND below now — the two-band bracket the stack has), a flex
// column with the shared gap, the one scroller. Parked: the SAME scroller
// rotated onto the x axis and REVERSED.
.pins-list {
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  margin: 8px 6px;
  padding: 4px 6px;
  background: var(--grey-4);
  border: 1px solid var(--grey-6);
  border-radius: var(--radius-md);
  display: flex;
  flex-direction: column;
  gap: var(--side-item-gap);
  &::-webkit-scrollbar       { width: 5px; }
  &::-webkit-scrollbar-track { background: var(--grey-4); border-radius: 999px; }
  &::-webkit-scrollbar-thumb { background: var(--grey-6); border-radius: 999px; }

  // Parked face: the stack's lane, reflected — full-bleed `--grey-4` under
  // its `--grey-6` rim, zero margin, the 1px horizontal pad that pays for the
  // rim (17px tiles on the same pixel as the stack's), `flex: 1 1 auto` to
  // fill the fixed strip up to the head glyph, `row-reverse` so the newest
  // pin (DOM-last) lands at the LEFT beside the glyph and older ones flow
  // right and scroll off, and the LEFT end alone rounded — 7px curving into
  // the coat before the glyph, the right edge square against the strip's
  // own edge (the stack rounds its right end; same radius, other side).
  &.is-parked {
    --side-item-face: var(--strip-ink); // the tiles' cream face (2026-09-03)
    // ⭐⭐ THE SHOULDERS WENT THIN, 2026-09-06 (user ask: "make the light-cream
    // top and bottom borders of the pin and stack bars thinner so the inner
    // scrolls can occupy more space"). Tile 19 → 23px, lane 21 → 25, shoulder
    // 5 → 3px — the lane takes 19% more of the row and the coat keeps just
    // enough to read as a plate the lane is inset IN rather than a lane
    // running edge to edge (which is what `align-self: stretch` did before
    // 2026-09-05, and it is why the lane's own rim could not be seen).
    // ⚠ THE ARITHMETIC IS THE POINT, NOT THE NUMBER — the bar's content row
    // is 31px, the LANE is the tile plus its two 1px rims, and the shoulder is
    // what is left, HALVED. Only tile heights leaving an EVEN remainder land
    // on whole pixels: 23 → lane 25 → 3px ✓; 22 → lane 24 → 3.5px and the
    // lane's rim fuzzes. ⚠ AND BOTH STRIPS SHARE THE NUMBER — the pins lane
    // had been left at 17px when the stack went to 19 on 09-06's first pass,
    // so the two bars sat at different heights on the same row; the same ask
    // that thinned them ("make sure both item's style and color are
    // consistent") is what put them back in step. Move them together.
    --side-item-h: 19px; // 2026-12-11: 1.5 rim + 2 coat + 1 lane rim + 1 pad + 19 + 1 + 1 + 2 + 1.5 = the 30px interior (22px flush on the rim 12-10 → 12-11)
    // The tile's LINE, one structural ink in both strips (SidePanelItem's
    // dial). The kind colour keeps the glyph and the current tile's fill.
    --side-item-rim: var(--grey-6);
    --side-item-gap: 2px;
    flex-direction: row-reverse;
    align-items: center;
    // No `align-self: stretch` since 2026-09-05 — the lane sizes to its own
    // height and the 31px strip centres it on a shoulder of coat each side
    // (25px on a 3px shoulder since 2026-09-06; StackPanel's
    // `.stack-list.is-parked` carries the arithmetic and this strip mirrors
    // it — the two must not drift apart again, see the note above).
    flex: 1 1 auto;
    min-width: 0;
    // (`margin: 0` stood here until 2026-09-26 — see THE BUBBLE below.)
    // ⭐ THE ITEMS BREATHE, 2026-09-06 (user ask: "add a little padding at the
    // top and bottom of the bar's items"). 2px of well shows above and below
    // every tile — they sat flush against the lane's rim before, which read
    // as a tile jammed into a slot rather than one resting in a well.
    // ⚠ THE 31px ROW PAYS FOR IT, AND THE SPLIT IS DELIBERATE: shoulder
    // 3 → 2px (the coat gives up half, continuing the same sitting's "make
    // the … borders thinner" ask) and tile 23 → 21px (the item gives the
    // other half). Full stack, and it must total 31 in whole pixels:
    //   2 shoulder + 1 rim + 2 pad + 21 tile + 2 pad + 1 rim + 2 shoulder
    // The two text lines still fit — title 9 + 1 gap + sub 8 = 18 of the 21.
    padding: 1px; // 2px until 2026-12-11 — the bubble's air (ChatStrip's lane note)
    position: relative; // paints over the strip's `::before` bevel
    // ⭐ THE BUBBLE (2026-09-26, user ask: "for the pins one, it is sticking
    // to the dashboard section … all 4 inner borders rounded … equally thick
    // padding around the scroll's border … like inside of a bubble") —
    // StackPanel's `.stack-list.is-parked` carries the argument: the lane's
    // `--strip-shoulder` (2px) of coat on all four sides in place of the old
    // flush margin, all four corners at `--strip-lane-radius` in place of the
    // left-end-only curve (`7 0 0 7`). The 31px row stays zero-sum. Read
    // left to right on desktop, the strip is now:
    //   1 rim · 20 head · 2 · 68 lane · 2 · 1 hairline · 19 grip zone · 1 rim
    // = `--pins-strip-w` 113 (90 until this day); three pills still in view.
    margin: 0 var(--strip-shoulder); // centred: 2px of coat above and below since 2026-12-11
    // ⭐ PINK-1 FLOOR (2026-12-11, user ask: "use pink-1 … on the background
    // of the items scroll"), its rim a 30% step toward the strip's pink.
    background: var(--pink-1);
    border: 1px solid color-mix(in srgb, var(--chip-word) 30%, var(--pink-1));
    border-radius: var(--strip-lane-radius);
    overflow-x: auto;
    overflow-y: hidden;
    scrollbar-width: none;
  }
}

// The copy/unpin micro-buttons ride the fused item's actions slot (compiled in
// this scope, so these styles still apply). Collapsed out of the row until it
// is hovered so the informative block keeps the width for its title (the
// just-copied checkmark stays put while its confirmation shows).
.pin-copy,
.pin-unpin {
  display: none;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--ink-soft);
  cursor: pointer;
  transition: background 0.1s, color 0.1s, transform 0.1s;
}
.side-item:hover .pin-copy,
.side-item:hover .pin-unpin,
.pin-copy.is-copied { display: inline-flex; }

.pin-copy:hover {
  background: rgba(var(--ink-rgb), 0.12);
  color: var(--ink);
}
.pin-copy.is-copied {
  background: rgba(33, 186, 69, 0.18);
  color: #1a8a3a;
  transform: scale(1.08);
}

.pin-unpin:hover {
  background: rgba(193, 0, 21, 0.12);
  color: #b30418;
}

// ── ⭐ THE PHONE (2026-09-23, user ask: "for the pin section on the mobile
// version, make it match the style of the pin Bubble on desktop mode and show
// only the last pinned item inside a Bubble AND make sure I can extend the
// section vertically from the footer nav tab to explore other pinned items").
// The strip is THIS strip — same lane, same bubble, same night well — at
// `--pins-strip-w` = `--strip-phone-w` (41px, the retired tack's footprint;
// _tokens.scss), holding the newest pin alone (`shownPins`). The one number
// that moves here is the head glyph's box: its bare 15px icon, the 5px of air
// the desktop's 20px box carries being exactly what one bubble cannot spare.
// Tapping it extends the panel upward (`restorePanel`); tapping the panel's
// bottom bar — or anywhere outside it — parks it again.
@media (max-width: 600px) {
  .pins-side-head { width: 15px; }
  // the phone's 1px rim, no bevel (the creation chips' phone rule)
  .pins-window.is-parked::after { clip-path: var(--foot-jig-piece-rim-1); background: var(--chip-word); }
  .pins-window.is-parked::before { content: none; }
  // ⭐ THE PHONE WINDOW, RISING (2026-11-03 — _components.scss § THE PHONE
  // WINDOW): open, the panel takes the footprint every bar-born window
  // shares on a phone — the feed's span, 90% of the run between the bars —
  // standing ON the footer like the docks (it rose from `bottom: 0` before,
  // its controls row lying over the bar). Green = the whole run, edge to
  // edge, square. No slider offset on a phone (`trailShiftOf` reads 0).
  .pins-window:not(.is-parked) {
    left: 0;
    right: var(--phone-win-r);
    width: auto;
    max-width: none;
    bottom: var(--nav-footer-h);
    height: var(--phone-win-h);
    max-height: none;
  }
  .pins-window:not(.is-parked).is-max {
    right: 0;
    height: var(--phone-avail-h);
    border-left: none;
    border-right: none;
    border-radius: 0;
  }
}
</style>
