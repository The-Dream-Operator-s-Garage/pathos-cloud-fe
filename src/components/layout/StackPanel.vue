<template>
  <!-- The navigation stack, STANDING THE FOOTER BAR'S WHOLE ROW at its very
       LEFT — ⭐ OUT OF THE INNER FRIEZE BAR AGAIN SINCE 2026-09-05 (user
       ask: "make the stack and pin bars inside the frieze bar be outside the
       friezebar, like the author and dashboard buttons on the footer nav
       bar. We want them to occupy all the available height. Also, please
       make their background color the same as the footer bar"). The strip
       is a BAR CELL now — the identity section's and the dashboard block's
       sibling, 31px of content row in the bar's own `--plaque-coat`, its two
       verticals in the bar's `--brown-3` hairline ink — and the trail band
       simply runs behind it, interrupted at this end exactly as it is by
       those two cells. Everything INSIDE the strip is untouched: the same
       19px lane, the same two pills and wide current tile, now floating on a
       6px shoulder of coat top and bottom the way the identity chip's badges
       do. It rode INSIDE the band from 2026-08-30 to this ask; that dress is
       in git and its arguments are kept in the style block below.
       The band-riding record (2026-08-30, three user asks one sitting — "place it on the
       bottom footer bar, at the very left … items at the left, icon at the
       right" → "*inside* the footer bar … occupy the whole available
       height" → "remove the top and bottom padding … place the whole thing
       inside the footer nav bar's inner frieze bar. Make the tiny item
       elements way denser"; it hung from the top-right corner from
       2026-07-24 until then). ONE element with two presentations
       (2026-07-24, third pass), and the RELOCATION ROTATED THE PARKED AXIS:
       · parked (win.minimized) = a row of UP TO THREE GLYPH TILES (2026-09-02;
         a dense shrink-fit chip row before — and a lettered title rode
         each tile for ONE deploy that day, until "the text overlaps … just display the icon") ON THE
         BAR'S OWN ROW — the strip stood OUTSIDE `.nav-frieze` from
         2026-09-05 until the band was deleted 2026-09-23 (`--nav-bar-h - 1px` at `bottom: 0`; it was the band's
         interior, `--nav-chip-h`, from 2026-08-30 until then), wearing the
         bar's own coat with a night-well item lane inset in it (the fourth
         ask; it rode the band bare-transparent for one ask) — beside the
         burger's — never covered), chips ordered OLDEST→NEWEST
         left-to-right with the stack's head glyph at the strip's RIGHT END —
         the newest step lands beside the glyph exactly as it landed beside
         the header before;
       · expanded = the `--stack-w` panel (240px since 2026-09-02 — the strip's
         own width, so the morph is height alone; 300px before) RISING from
         that same seat to the window
         floor (the pins column's posture mirrored leftward — its bottom
         --nav-bar-h lies over the bar strip it owns), header/controls box at
         the BOTTOM with the list above it ordered OLDEST→NEWEST top-to-bottom.
       The list is the ONE and only scroller in both faces — it persists
       through the park/expand morph and the scroll position carries across as
       a ratio, horizontal axis parked, vertical expanded. The TWO mirrored
       FriezeBar bands that bracket the well render in the expanded panel only
       now: they are horizontal wave blocks, and the parked strip is itself a
       horizontal sliver with no room to stack them (the top band's old
       crown-strip stand-in role died with the top-right anchor). Both
       presentations hold ONE width (`--stack-w`, 2026-09-02): the expanded
       list scrolls past its cap, the parked strip shows the newest three
       steps (sliding back only to keep the current one in view) and never
       scrolls. -->
  <!-- ⭐ 2026-09-26 — A BUBBLE WITH A HANDLE (two user asks, one sitting): the
       parked lane sits in the coat on `--strip-shoulder` (2px) of air on ALL
       FOUR sides with all four corners at `--strip-lane-radius` — it stood
       flush against the identity section's hairline and against the head
       glyph, rounded at its free end alone ("their inner scroll is cut to be
       sticking to their neighbour … make all 4 inner borders rounded and add
       equally thick padding around the scroll's border … like inside of a
       bubble") — and, on desktop, the strip LEADS with the chips' grip
       (`.strip-grip`) and is a BODY of the trail slider: dragged by the
       handle, clamped at contact, persisted, the panel rising from wherever
       it stands ("add them the '::' icon and make them draggable across the
       footer bar, like the creation buttons there"; `utils/trailSlider.js`).
       The pins strip took both in the same ask, mirrored. -->
  <!-- ⭐⭐ 2026-09-30 — UP INTO THE HEADER RAIL, A GLASS PANE, NO HANDLE (user
       ask: "take the stack section from the footer nav bar … put it on the
       header nav bar instead, next to the '<<' button. Adapt it to be longer
       horizontally so all the main element's information is displayed on a
       single line. Also, remove from the section the drag handle and make its
       background transparent and slightly blurry so the frieze behind's shape
       is slightly visible. make its background look like a glass window").
       The parked strip stands on the TOP rail's face (`top: 0`, the rail's
       `--media-tabs-band` tall) beside MediaTabsBar's Back plate
       (`left: var(--media-tabs-back-w)`), `--stack-head-w` wide, over the
       left frieze; its face is GLASS — a faint cream tint, `backdrop-filter`
       blur so the wave and its aurora read through it softened, a bright
       top edge and a hairline rim. The lane's night well is gone with the
       coat (the tiles stand on the glass itself) and the WIDE tile letters
       ONE line — title · hash · last act · when — through SidePanelItem's
       `inline`. The grip and the footer slider went with the footer:
       `stack` is no longer a trail body (`utils/trailSlider.js`,
       `stores/windows.js`). The expanded panel HANGS from the rail now
       (the footer's rising posture turned over) — same seat, same width.
       Everything below that speaks of the footer bar is the record of the
       seat it left. -->
  <!-- ⭐⭐⭐ 2026-12-23 — TWO ELEMENTS (user ask: "preserving the layout of the
       header … when we expand the bar; instead of drawing the extended
       version on top, please draw the whole thing below the bar"). The strip
       used to turn INTO the panel, which took a piece out of the header's row
       and laid the panel over the rail. Now the STRIP (`.stack-window`) never
       leaves its seat and is always `.is-parked` — the class the header's
       magnets and MediaTabsBar's snap read it by — and the PANEL
       (`.stack-panel`, below) hangs under the rail at the strip's own left
       and width. `win.minimized` = "the panel is closed". -->
  <section
    v-if="win.open"
    ref="rootEl"
    class="stack-window dock-window is-parked"
    :class="{ 'is-expanded': !win.minimized, 'is-pinned': pinned, 'is-dragging': dragging }"
    :style="{ zIndex: EDGE_Z, '--stack-dx': stackDx + 'px' }"
    @pointerdown="onDragDown"
    @click.capture="onDragClick"
    @click="onStripClick"
    @dblclick="onDragReset"
    @mouseenter="onHoverEnter"
    @mouseleave="onHoverLeave"
  >
    <span class="stack-jig-edge" aria-hidden="true" />
    <!-- The LAST THREE stops (two on a phone), oldest → newest: tiny kind
         tiles, then the newest one wide and lettered on one line. Each row
         carries its real ledger index `i`. A stop opened in a floating window
         (surface: 'window') is the same stop as the page for that element. -->
    <div class="stack-list is-parked">
      <SidePanelItem
        v-for="{ entry, i } in parkedRows"
        :key="entry.key + ':' + i"
        class="stack-item"
        :class="itemClass(entry, i)"
        v-bind="itemProps(entry, i)"
        collapsed
        rail-icon-size="11px"
        wide-current
        inline
        @activate="jumpToIndex(i)"
      />
    </div>

    <!-- Parked replacement for the header: the tiny head glyph at the strip's
         RIGHT END (the flex row puts the DOM's last child there — the same
         list-then-controls order that put it at the column's bottom before).
         Hovering anywhere on the strip expands the panel; the tap stays for
         touch screens, where hover doesn't exist. -->
    <!-- 15px, not the side widgets' 20px: the glyph rides inside the 21px
         trail band now (third ask), the same glyph-in-band chain the nav
         buttons obey. -->
    <!-- ⭐ 12-23: its click is the strip's (`onStripClick`) — the button is
         what a keyboard reaches. -->
    <button type="button" class="dock-side-head stack-side-head"
      aria-label="Navigation stack" :aria-expanded="!win.minimized">
      <q-icon name="layers" :size="windows.isMobile ? '15px' : '13px'" />
    </button>
    <!-- ⭐ 2026-12-01 — THE DOTS (user ask: "add to it drag dots on the right,
         like the other draggable items there"): the top dock buttons'
         `drag_indicator`. ON THE LEFT with the head glyph (the same day's
         correction: "put the icon and the drag dots on the left") — dots,
         glyph, tiles, the top dock button's own order; CSS `order` seats
         them, the DOM keeps list-then-controls. An
         affordance, not a handle — the strip drags from anywhere on its body
         (`onDragDown`), and the dots say so. Desktop only: the slide stands
         down on a phone. -->
    <span v-if="!windows.isMobile" class="stack-grip" aria-hidden="true">
      <q-icon name="drag_indicator" size="13px" />
    </span>
    <!-- ⭐ 2026-12-26 — THE TYPING CHIP (user ask: "add a new stack tiny
         section with an icon and showing only one character at a time, at
         the time it's been written … put the on/off button on that new
         section instead of the button on the footer nav bar"): one more
         cream chip in this run, after the head glyph (its own `order`), the
         strip's width unchanged: the wide tile gives it its room. Its press
         is its own (it stops here: no pin, no jump); a drag that starts on
         it still slides the strip. components/typing/stack/. -->
    <TypingStackChip />
  </section>

  <!-- ⭐ THE PANEL (2026-12-23) — hangs from the rail's bottom edge, as wide as
       the strip and riding every move it makes (both read the same seat: the
       `stack-seat` mixins). Down to the side viewer's lower border unless the
       foot was dragged to another height. Opened by a hover it leaves with
       the pointer; opened (or caught open) by a click on the strip it stays
       until the next one. -->
  <section
    v-if="win.open && !win.minimized"
    ref="panelEl"
    class="stack-panel dock-window"
    :class="{ 'is-max': isMax, 'is-resizing': resizing, 'is-dragging': dragging }"
    :style="{
      zIndex: EDGE_Z_OPEN,
      '--stack-dx': stackDx + 'px',
      '--stack-panel-h': panelH ? panelH + 'px' : null
    }"
    @mouseenter="clearLeave"
    @mouseleave="onHoverLeave"
  >
    <!-- Head: name · skeleton door (the user's NAVIGATION skeleton in the
         flyout viewer) · the green light. The dots and the `layers` glyph it
         led with (2026-12-01) are the strip's, which stands right above. -->
    <header class="side-head stack-head">
      <span class="side-head__title stack-head__title nasalization">
        <span class="side-head__label">Navigation stack</span>
      </span>
      <button type="button" class="side-head__open" :disabled="skeletonOpening"
        title="Open the stack as a skeleton — every stop and its sub-stack, in the flyout viewer"
        @click.stop="openSkeleton">
        <q-icon name="sym_o_mitre" size="13px" />
      </button>
      <div class="traffic">
        <button type="button" class="traffic__dot traffic__dot--green"
          :title="isMax ? 'Restore height' : 'Full height'" @click.stop="toggleMax">
          <q-icon :name="isMax ? 'close_fullscreen' : 'open_in_full'" />
        </button>
      </div>
    </header>

    <!-- The flyout's thin band, twice: between the head and the well, and
         between the well and the foot. -->
    <FriezeChecker :rows="2" class="stack-frieze" />

    <div v-if="trail.length === 0" class="stack-empty">No visits yet.</div>

    <!-- The WHOLE trail, oldest → newest, top to bottom. -->
    <div v-else ref="listEl" class="stack-list" @scroll.passive="onListScroll">
      <SidePanelItem
        v-for="(entry, i) in trail"
        :key="entry.key + ':' + i"
        class="stack-item"
        :class="itemClass(entry, i)"
        v-bind="itemProps(entry, i)"
        :author="authorOf(entry)"
        @activate="jumpToIndex(i)"
      >
        <!-- ⭐ 2026-12-01 — AN ENTITY STOP WEARS ITS FACE (user ask: "load the
             actual profile pics for entities on the extended stack
             dropdown"): photo, else the pioneer's star, else the monogram,
             resolved from the bare id through the cached refs/summary. -->
        <template v-if="isEntityStop(entry)" #tile>
          <EntityAvatar :id="entry.id" :size="24" class="stack-item__face" />
        </template>
        <template v-if="entry.isCheckpoint || entry.actions.length" #badges>
          <q-icon v-if="entry.isCheckpoint" name="flag" size="11px" class="text-amber" />
          <!-- The SUB-STACK's depth: how many acts were made in that stop. -->
          <span v-if="entry.actions.length" class="stack-item__subcount mono">
            {{ entry.actions.length }}
          </span>
        </template>
      </SidePanelItem>
    </div>

    <FriezeChecker :rows="2" class="stack-frieze stack-frieze--inner" />

    <!-- Foot: count · THE HEIGHT HANDLE · history. On a desktop the whole bar
         drags the panel's height (⭐ 2026-12-23, "let me manipulate the height
         of the component"); a double-click gives the full height back; the
         arrow keys step it. On a phone the footprint is fixed and a tap parks
         the panel, as before. -->
    <footer
      class="dock-bar stack-foot"
      :class="{ 'dock-bar--park': windows.isMobile, 'is-handle': !windows.isMobile }"
      :title="windows.isMobile ? 'Close the stack' : 'Drag to resize — double-click for full height'"
      @click="windows.isMobile && closePanel()"
      @pointerdown="onResizeDown"
      @dblclick="onResizeReset"
    >
      <span class="dock-bar__meta mono">
        {{ trail.length }} stop{{ trail.length === 1 ? '' : 's' }}
      </span>
      <span
        v-if="!windows.isMobile"
        class="stack-foot__grip"
        role="separator"
        aria-orientation="horizontal"
        aria-label="Stack panel height"
        tabindex="0"
        @keydown.up.prevent="stepHeight(-24)"
        @keydown.down.prevent="stepHeight(24)"
      />
      <q-space v-else />
      <button type="button" class="dock-bar__action" @click.stop="onHistory" @dblclick.stop>
        <q-icon name="history" size="15px" />
        <q-tooltip anchor="top middle" self="bottom middle">Navigation stack history</q-tooltip>
      </button>
    </footer>
  </section>
</template>

<script>
import { defineComponent, computed, reactive, ref, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { useNavStore } from 'src/stores/navigation'
import { useWindowsStore } from 'src/stores/windows'
import { typeIcon, chipKind } from './navTypeIcons'
import EntityAvatar from 'src/components/entities/EntityAvatar.vue'
import { actionIcon, actionLabel } from 'src/utils/navActions'
import { kindFor, prefixFor } from 'src/utils/kinds'
import { refService } from 'src/services/ref.service'
import { stackDx as sharedStackDx, saveStackDx, beginHeaderMove, settleHeaderSoon } from 'src/utils/headerMagnets'
import { navService } from 'src/services/nav.service'
import { useFlyoutViewersStore } from 'src/stores/flyoutViewers'
import SidePanelItem from './SidePanelItem.vue'
import FriezeChecker from './FriezeChecker.vue'
import TypingStackChip from 'src/components/typing/stack/TypingStackChip.vue'

export default defineComponent({
  name: 'StackPanel',
  components: { SidePanelItem, FriezeChecker, EntityAvatar, TypingStackChip },

  setup () {
    const router = useRouter()
    const navStore = useNavStore()
    const windows = useWindowsStore()

    const win = computed(() => windows.panels.stack)

    // ⭐ THE WIDGET READS THE TRAIL, NOT THE CURSOR (2026-09-06, user ask:
    // "the history should be preserved … a huge skeleton of items I've been
    // on"). `navStore.history` is the BACK/FORWARD stack and it is allowed
    // to forget — a visit made after a Back drops the forward branch, which
    // is right for two arrows and wrong for a history. `navStore.trail` is
    // the append-only ledger; on this seat the swap took the widget from 66
    // surviving steps to 254 real ones, with the sub-stacks attached.
    // Order is unchanged: NATURAL (oldest→newest) along the flow axis, so
    // the newest stop still lands nearest the header / head glyph.
    const trail = computed(() => navStore.trail)
    // The stop you are IN is the newest one, always — a ledger has no
    // cursor. (`historyIndex` still drives the bar's Back/Forward arrows;
    // this widget stopped needing it.)
    const currentIndex = computed(() => trail.value.length - 1)
    const checkpointIndices = computed(() => navStore.checkpointIndices)

    // ── THE SUB-STACK, RESOLVED FOR DISPLAY ─────────────────────
    // The wide tile's second line: the newest act performed in that stop,
    // as a past-tense label + glyph from the action registry. The registry
    // is consulted HERE and never inside SidePanelItem — the tile is a
    // renderer, and teaching it the vocabulary would put the verb list in
    // two places.
    const lastActionOf = (stop) => {
      const a = stop?.actions?.length ? stop.actions[stop.actions.length - 1] : null
      if (!a) return { label: '', icon: '' }
      return { label: actionLabel(a.code), icon: actionIcon(a.code) }
    }

    // ── THE PARKED STRIP SHOWS UP TO THREE STEPS (2026-09-02, user ask) ──
    // A sliding window over the history, three wide, that ENDS AT THE
    // NEWEST step — the strip's standing law ("the newest step lands beside
    // the head glyph") kept — and slides back only as far as it must to keep
    // the step you are AT inside it: walk Back past the last three and the
    // window follows you, the current step taking the left slot with the
    // two steps ahead of it (the Forward ones) beside it. Rows carry their
    // REAL index so nothing downstream (tints, `current`, jumpToIndex)
    // knows about the slice. Expanded, `rows` is the whole history — the
    // panel's list is still the ONE scroller for every step.
    // ⭐ TWO TINY, THEN THE WIDE ONE (2026-09-06, user ask: "I have like a
    // large item and a tiny one. Put 2 tiny ones on the left and then the
    // large one on the right"). The window is the last THREE stops of the
    // ledger and it always ENDS at the newest — the wide tile is the last
    // slot by construction, so the arrangement is fixed rather than
    // depending on where a cursor happens to be. That is the change from
    // the 09-03 dress, where the wide seat followed the current index and
    // could land in the middle or at the left with tiny tiles after it.
    const PARKED_SLOTS = 3
    // ⭐ ONE SLOT ON A PHONE (2026-09-23, user ask: "put the stack section
    // with a single item … since it is gone") — the CURRENT stop alone, the
    // ledger's last entry, as a plain glyph tile (`wide-current` is off
    // there: the lettered face needs ~170px and a phone strip has 41).
    // ⭐ TWO ON A PHONE SINCE 2026-11-03 (user ask: "display 2 elements, the
    // last element, on an enriched long pill, and with a single icon, the
    // previous element before the last one"). The strip stands on the header
    // rail between Back and Forward since 2026-09-30 — ~250px on a phone, not
    // the footer's 41 — so the lettered wide tile fits again: one glyph tile,
    // then the current stop's long pill (`wide-current` on every screen).
    const PHONE_SLOTS = 2
    const parkedSlots = computed(() => (windows.isMobile ? PHONE_SLOTS : PARKED_SLOTS))
    const parkedRows = computed(() => {
      const t = trail.value
      const start = Math.max(0, t.length - parkedSlots.value)
      return t.slice(start).map((entry, k) => ({ entry, i: start + k }))
    })

    // What both faces of a row are told about its stop.
    const itemClass = (entry, i) => ({
      'is-checkpoint': checkpointIndices.value.includes(i),
      'is-past': i < currentIndex.value,
      'is-window': entry.surface === 'window'
    })
    const itemProps = (entry, i) => {
      const act = lastActionOf(entry)
      const here = i === currentIndex.value
      return {
        kind: entry.id ? chipKind(entry.type) : null,
        icon: entry.id ? null : typeIcon(entry.type),
        hash: entry.hash || '',
        display: entry.hash ? '' : (entry.id ? '#' + entry.id : ''),
        title: entry.title,
        subLabel: act.label,
        subIcon: act.icon,
        time: entry.lastAt || entry.timestamp,
        current: here,
        tooltip: entry.title + (act.label ? ' — ' + act.label : '') + (here ? ' — you are here' : '')
      }
    }

    // End-anchored list: the panel opens on the NEWEST end (the bottom) and
    // returns to it whenever a stop is pushed. (The newest STOP is watched,
    // not the count: the ledger is capped, and at the cap a push leaves its
    // length where it was.)
    const listEl = ref(null)
    const scrollToNewest = () => {
      const el = listEl.value
      if (el) el.scrollTop = el.scrollHeight
    }
    watch(
      () => [trail.value[trail.value.length - 1], win.value.minimized],
      () => { nextTick(scrollToNewest) },
      { immediate: true }
    )

    // A height change keeps the end it stood on: a list at its newest stop is
    // still there after the foot is dragged up (the rows would otherwise be
    // cut from the newest end first).
    // ⚠ A scroll event lands a frame after the scroll: mid-drag the list has
    // shrunk again by then and would read as "not at the end". Only a scroll
    // at the height last observed says where the reader stands.
    let atNewest = true
    let listH = 0
    const onListScroll = () => {
      const el = listEl.value
      if (el && el.clientHeight === listH) atNewest = el.scrollHeight - el.clientHeight - el.scrollTop < 4
    }
    let listRO = null
    watch(listEl, (el) => {
      listRO?.disconnect()
      listRO = null
      atNewest = true
      if (!el || typeof ResizeObserver !== 'function') return
      listRO = new ResizeObserver(() => {
        listH = el.clientHeight
        if (atNewest) scrollToNewest()
      })
      listRO.observe(el)
    })
    onBeforeUnmount(() => listRO?.disconnect())

    // Click-to-jump routes through the store so return-marking (the yellow
    // halo) and persistence both fire. A row of a hovered panel closes it so the
    // destination lands in full view; a PINNED panel stays (it is there for
    // history-hopping); the strip's tiles jump without touching the panel.
    // A trail stop is not an index into the Back/Forward stack — most are
    // not on it at all — so the store resolves it: on the cursor, go
    // through `jumpTo` and keep the return halo; otherwise it is an
    // ordinary navigation.
    const jumpToIndex = (idx) => {
      // On a phone the parked strip's ONE tile is the stop you are on, so a
      // jump has nowhere to go — the tap extends the section instead (the
      // head glyph's own act), rather than falling dead. (2026-09-23)
      if (windows.isMobile && win.value.minimized && idx === currentIndex.value) {
        togglePinned()
        return
      }
      const stop = trail.value[idx]
      if (stop && idx !== currentIndex.value) navStore.jumpToStop(stop, router)
      if (!win.value.minimized && !pinned.value) closePanel()
    }

    // ── ⭐ PINNED (2026-12-23, user ask: "if i click on the bar on the header,
    // outside the item scroll, extend the extended version so that if i
    // de-hover from it it doesn't dissappear"). A click on the strip's own
    // body — dots, glyph, coat, never a tile — keeps the panel open; the next
    // one closes it. Per browser, like the height; a phone has no hover, so
    // there the same tap simply opens and closes.
    const PANEL_KEY = 'pathos.stackPanel'
    const saved = (() => {
      try { return JSON.parse(localStorage.getItem(PANEL_KEY)) || {} } catch { return {} }
    })()
    const pinned = ref(!!saved.pinned)
    const panelH = ref(Number(saved.h) || null) // px, or null = down to the side viewer's lower border
    let lastH = Number(saved.lastH) || null // the height the green light goes back to
    const savePanel = () => {
      try {
        localStorage.setItem(PANEL_KEY, JSON.stringify({ pinned: pinned.value, h: panelH.value, lastH }))
      } catch { /* private window */ }
    }
    const setPinned = (v) => { pinned.value = v; savePanel() }
    const closePanel = () => {
      clearHover()
      clearLeave()
      if (pinned.value) setPinned(false)
      windows.minimizePanel('stack')
    }
    const togglePinned = () => {
      clearHover()
      clearLeave()
      if (!win.value.minimized && (pinned.value || windows.isMobile)) return closePanel()
      if (!windows.isMobile) setPinned(true)
      windows.restorePanel('stack')
    }
    const onStripClick = (e) => {
      if (e.target.closest('.side-item__btn')) return // a tile jumps
      togglePinned()
    }
    // A reload finds the panel as the store saved it: open is only right if
    // it was pinned — a hovered one has no pointer to leave it.
    if (!win.value.minimized && !pinned.value) windows.minimizePanel('stack')
    if (win.value.minimized && pinned.value) setPinned(false)

    // Hover-driven presentation (2026-07-24): resting the pointer on the
    // parked column expands the panel after a short intent delay (so a
    // pointer flung at the screen edge doesn't pop it open), and leaving
    // parks it back. The head glyph / amber dot keep their taps for touch
    // screens, where hover doesn't exist.
    let hoverTimer = null
    const clearHover = () => {
      if (hoverTimer) {
        clearTimeout(hoverTimer)
        hoverTimer = null
      }
    }
    const armHover = () => {
      if (hoverTimer) return
      hoverTimer = setTimeout(() => { hoverTimer = null; windows.restorePanel('stack') }, 150)
    }
    const onHoverEnter = () => {
      clearLeave()
      // ⚠ NEVER ON A PHONE (2026-09-23) — a tap fires `mouseenter` first;
      // see PinsDrawer's `onHoverEnter` for the whole argument. The head
      // glyph (or the lone tile) is the phone's tap up.
      if (windows.isMobile || !win.value.minimized || dragging.value) return
      armHover()
    }
    // The strip and the panel are one hover zone with the rail's lip between
    // them, so a leave waits this long for the pointer to arrive on the other.
    const LEAVE_MS = 220
    let leaveTimer = null
    const clearLeave = () => {
      clearTimeout(leaveTimer)
      leaveTimer = null
    }
    // ⚠ A HEIGHT TOGGLE CAN LEAVE THE POINTER OUTSIDE (2026-09-06 PM): the
    // panel shrinks under the pointer and the `mouseleave` that fires is the
    // panel leaving the pointer, not the reverse. A short settle window after
    // a toggle ignores that one leave.
    let settleUntil = 0

    // ── ⭐ THE HEIGHT (2026-12-23) ──
    const MIN_H = 160
    const panelEl = ref(null)
    const resizing = ref(false)
    // the room: the panel's own max-height, which is the full-height rule
    const roomH = () => parseFloat(getComputedStyle(panelEl.value).maxHeight) || window.innerHeight
    const setHeight = (h) => {
      const room = roomH()
      // within a row's snap of the floor it IS full height, and follows the window again
      panelH.value = h >= room - 10 ? null : Math.round(Math.max(Math.min(MIN_H, room), h))
      if (panelH.value) lastH = panelH.value
    }
    const isMax = computed(() => (windows.isMobile ? win.value.maximized : panelH.value === null))
    const toggleMax = () => {
      settleUntil = Date.now() + 600
      if (windows.isMobile) return windows.toggleMaximizePanel('stack')
      if (panelH.value) panelH.value = null
      else setHeight(lastH || roomH() / 2)
      savePanel()
    }
    let resize = null
    const onResizeMove = (e) => {
      if (!resize) return
      const dy = e.clientY - resize.y0
      if (!resizing.value) {
        if (Math.abs(dy) < 3) return
        resizing.value = true
        // a height is set to be kept: the panel stays when the pointer goes
        if (!pinned.value) setPinned(true)
      }
      setHeight(resize.h0 + dy)
    }
    const onResizeUp = () => {
      window.removeEventListener('pointermove', onResizeMove)
      window.removeEventListener('pointerup', onResizeUp)
      window.removeEventListener('pointercancel', onResizeUp)
      if (resizing.value) savePanel()
      resizing.value = false
      resize = null
    }
    const onResizeDown = (e) => {
      if (windows.isMobile || e.button !== 0 || e.target.closest('button')) return
      e.preventDefault() // no text selection while dragging
      resize = { y0: e.clientY, h0: panelEl.value.getBoundingClientRect().height }
      window.addEventListener('pointermove', onResizeMove)
      window.addEventListener('pointerup', onResizeUp)
      window.addEventListener('pointercancel', onResizeUp)
    }
    const onResizeReset = () => {
      if (windows.isMobile) return
      panelH.value = null
      savePanel()
    }
    const stepHeight = (d) => {
      setHeight(panelEl.value.getBoundingClientRect().height + d)
      savePanel()
    }

    // ⭐ A TAP OUTSIDE PARKS IT ON A PHONE (2026-11-03). It did by ACCIDENT
    // until today: the panel opened from under the finger (over the strip, on the rail),
    // so the next tap elsewhere fired the synthetic `mouseleave` that
    // `onHoverLeave` parks on. On the phone footprint it opens AWAY from the
    // finger — never hovered, never left — so the park is stated outright:
    // any press outside the open panel parks it (capture phase, before the
    // press reaches whatever it lands on).
    const rootEl = ref(null)
    const onDocDown = (e) => {
      if (!windows.isMobile || win.value.minimized) return
      if (panelEl.value?.contains(e.target) || rootEl.value?.contains(e.target)) return // the strip's own tap toggles
      closePanel()
    }
    onMounted(() => document.addEventListener('pointerdown', onDocDown, true))

    // ⭐ THE STRIP SLIDES ALONG THE RAIL (2026-11-18 — the style note on
    // `.stack-window`). Press anywhere on the strip, travel 4px, and it
    // follows the pointer's X, the open panel hanging from it. Under 4px it is still
    // a tap (a tile jumps, the glyph opens); past it the click that ends the
    // gesture is swallowed. Clamped so the whole box stays on screen;
    // persisted per browser; a double-click puts it back on its seat. Not on
    // a phone, where the strip owns its run.
    // ⭐ 2026-12-08 (mobile redesign T5): the slide's state lives in
    // utils/headerMagnets.js now — the header's magnet adapter moves the strip
    // when another piece pushes it — and the drag below runs through it.
    const stackDx = sharedStackDx
    const dragging = ref(false)
    let drag = null
    let magnet = null // the header's magnet session (utils/headerMagnets) once the press became a drag
    let swallowClick = false
    const clampDx = (dx) => {
      const el = rootEl.value
      if (!el) return dx
      const r = el.getBoundingClientRect()
      const base = r.left - stackDx.value
      const min = -base
      const max = window.innerWidth - r.width - base
      return Math.round(Math.min(Math.max(dx, min), Math.max(min, max)))
    }
    const onDragMove = (e) => {
      if (!drag) return
      const travel = e.clientX - drag.x0
      if (!dragging.value) {
        if (Math.abs(travel) < 4) return
        dragging.value = true
        clearHover()
        try { rootEl.value.setPointerCapture(e.pointerId) } catch { /* gone */ }
        // ⭐ T5: the PARKED strip is a puzzle piece of the rail — it steps a
        // board cell at a time, snaps onto a dock button brought close,
        // pushes, inserts, never overlaps (utils/headerMagnets).
        magnet = beginHeaderMove('stack')
      }
      if (magnet) magnet.moveBy(e.clientX - drag.x0)
      else stackDx.value = clampDx(drag.dx0 + travel)
    }
    const onDragUp = () => {
      window.removeEventListener('pointermove', onDragMove)
      window.removeEventListener('pointerup', onDragUp)
      window.removeEventListener('pointercancel', onDragUp)
      if (dragging.value) {
        swallowClick = true
        setTimeout(() => { swallowClick = false }, 0)
        saveStackDx()
      }
      dragging.value = false
      drag = null
      magnet = null
    }
    const onDragDown = (e) => {
      if (windows.isMobile || e.button !== 0) return
      drag = { x0: e.clientX, dx0: stackDx.value }
      window.addEventListener('pointermove', onDragMove)
      window.addEventListener('pointerup', onDragUp)
      window.addEventListener('pointercancel', onDragUp)
    }
    const onDragClick = (e) => {
      if (!swallowClick) return
      swallowClick = false
      e.stopPropagation()
      e.preventDefault()
    }
    const onDragReset = (e) => {
      if (windows.isMobile || stackDx.value === 0) return
      stackDx.value = 0
      saveStackDx()
      settleHeaderSoon() // home may be taken: whatever stands there makes way
    }
    const onResize = () => {
      if (stackDx.value) stackDx.value = clampDx(stackDx.value)
    }
    // ⭐ 2026-12-09: the parked strip GROWS (a stop added, a longer title) —
    // it may now reach a dock button or a fence; the header's settle lays the
    // row back onto legal ground (utils/headerMagnets `settleHeader`).
    let stripRO = null
    let stripW = 0
    onMounted(() => {
      window.addEventListener('resize', onResize)
      nextTick(onResize)
      if (typeof ResizeObserver === 'function' && rootEl.value) {
        stripRO = new ResizeObserver(() => {
          const w = rootEl.value ? rootEl.value.offsetWidth : 0
          if (Math.abs(w - stripW) < 1) return
          stripW = w
          if (!dragging.value) settleHeaderSoon(200)
        })
        stripRO.observe(rootEl.value)
      }
    })
    onBeforeUnmount(() => {
      window.removeEventListener('resize', onResize)
      if (stripRO) stripRO.disconnect()
      onDragUp()
      onResizeUp()
      clearHover()
      clearLeave()
    })
    onBeforeUnmount(() => document.removeEventListener('pointerdown', onDocDown, true))
    const onHoverLeave = () => {
      clearHover()
      if (windows.isMobile || win.value.minimized || pinned.value || Date.now() < settleUntil) return
      clearLeave()
      leaveTimer = setTimeout(() => {
        leaveTimer = null
        if (!win.value.minimized && !pinned.value && !dragging.value) closePanel()
      }, LEAVE_MS)
    }

    // ── Author line for the expanded rows ────────────────────────
    // History entries are client-side (no author on them) — resolve each
    // element step's ref summary once, keyed '<prefix>/<id>', only while the
    // panel is expanded (the parked face needs nothing but the kind).
    const summaries = reactive({})
    const summaryKeyOf = (entry) => {
      if (!entry.id) return null
      const prefix = prefixFor(chipKind(entry.type))
      return kindFor(prefix).kind === 'unknown' ? null : `${prefix}/${entry.id}`
    }
    const loadAuthors = () => {
      const wanted = new Set()
      for (const e of trail.value) {
        const key = summaryKeyOf(e)
        if (key && !(key in summaries)) wanted.add(key)
      }
      wanted.forEach(async (key) => {
        summaries[key] = null // mark in-flight so re-runs don't refetch
        try {
          const [prefix, id] = key.split('/')
          const r = await refService.summaryById(prefix, id)
          if (r.success) summaries[key] = r.summary
        } catch (_) { /* author line is cosmetic — row still renders */ }
      })
    }
    watch(
      () => [win.value.open, win.value.minimized, trail.value.length],
      () => { if (win.value.open && !win.value.minimized) loadAuthors() },
      { immediate: true }
    )
    const isEntityStop = (entry) => !!entry.id && chipKind(entry.type) === 'entity'
    const authorOf = (entry) => {
      const key = summaryKeyOf(entry)
      return key ? (summaries[key]?.author?.username || null) : null
    }

    // History control in the info box (2026-07-24, 8th pass; destination
    // landed 2026-07-31, Thread H): the clock opens the user's NAVIGATION
    // skeleton viewer — the stack's history IS that on-chain element
    // (navService records every visit onto its PATH_REF path).
    const onHistory = async () => {
      try {
        const r = await navService.getNavigationSkeleton()
        if (r.success && r.skeleton?.id) router.push(`/skeletons/${r.skeleton.id}`)
      } catch (_) { /* leave the stack as is */ }
    }

    // ── THE SKELETON DOOR (2026-09-06 PM) ────────────────────────
    // The thin header's right control: the same NAVIGATION skeleton the
    // clock routes to, opened IN THE FLYOUT VIEWER instead — the stack as a
    // skeleton (PATH_REF = the ledger, one NAV_STOP per stop) with every
    // stop's SUBSTACK one unfold in, and the flyout's layout toggle to lay
    // it out vertically or horizontally. Spawning is a window opening, so
    // it records itself the way any flyout does.
    const flyouts = useFlyoutViewersStore()
    const skeletonOpening = ref(false)
    const openSkeleton = async () => {
      if (skeletonOpening.value) return
      skeletonOpening.value = true
      try {
        const r = await navService.getNavigationSkeleton()
        if (r.success && r.skeleton?.path) flyouts.spawnRef(r.skeleton.path)
      } catch (_) { /* the panel stays as it is */ }
      skeletonOpening.value = false
    }

    // The widget stands inside the footer bar's left run (2026-08-30). 3130
    // clears the LEFT DRAWER's 3120 — the two contest this corner, and at
    // the widget's old 3100 the open drawer's rail buried its leftmost chips
    // (caught on the relocation day's first screenshot) — plus everything
    // under it: the pins widget (3120), the nav bar (3110), the docks
    // (3010+) and the minitab strip (3045). The bar's left flank — the
    // IDENTITY SECTION since 2026-08-31 (the burger's 42px slot before the
    // drawer was hidden) — is never covered: the widget starts BESIDE it at
    // left: var(--nav-id-w).
    const EDGE_Z = 3130
    // ⭐ OPEN, IT RISES OVER THE WINDOWS (2026-11-03): the flyouts moved
    // above the bars (windows.js `Z_TOP` 3140+), so the parked strip — part
    // of the rail — stays at 3130 under a dragged flyout, while the expanded
    // panel (a hover / tap away from parking again) stands over every window
    // at 3650, as it stood over every dock before.
    const EDGE_Z_OPEN = 3650

    return {
      rootEl,
      EDGE_Z,
      EDGE_Z_OPEN,
      onHistory,
      openSkeleton,
      skeletonOpening,
      win,
      windows,
      trail,
      parkedRows,
      itemClass,
      itemProps,
      listEl,
      jumpToIndex,
      onHoverEnter,
      onHoverLeave,
      stackDx,
      dragging,
      onDragDown,
      onDragClick,
      onDragReset,
      onStripClick,
      pinned,
      closePanel,
      clearLeave,
      panelEl,
      onListScroll,
      panelH,
      isMax,
      toggleMax,
      resizing,
      onResizeDown,
      onResizeReset,
      stepHeight,
      authorOf,
      isEntityStop
    }
  }
})
</script>

<style lang="scss" scoped>
// Shell, header bar, traffic lights and head glyph come from the shared
// .dock-window / .dock-side-head styles in src/css/_components.scss —
// only the stack's own dimensions and list styling live here.
//
// Riding the footer bar's inner frieze bar at its very left since
// 2026-08-30 (three user asks one sitting: bottom-left seated ON the bar's
// top edge, then sunk onto the bar's own rows at its full height, then —
// "inside the footer nav bar's inner frieze bar … way denser" — onto the
// TRAIL's very box; top-right from 2026-07-24 until then). ONE element with
// two presentations (2026-07-24, third pass), the parked axis ROTATED by
// the move: `.is-parked` flattens it to a dense horizontal chip row at the
// band's --nav-chip-h, items left, head glyph at the right end.
// ⭐ ONE WIDTH, BOTH FACES — `--stack-w` (240px, _tokens.scss) SINCE
// 2026-09-02 (user ask: "make the window thinner and the bar wider so
// they're the same width on the bar and when the window is extended"): the
// expanded panel came down from 300px, the parked strip stopped shrink-
// fitting its chips (it ran to 48vw at most, 20px a chip), and the two meet
// at the dial — same left edge, same right edge, the panel rises straight
// out of the strip's footprint, so the morph is HEIGHT ALONE. Expanded still
// shrink-fits VERTICALLY (2026-07-24, 7th pass): only as tall as its steps
// need, up to its cap, where the list starts scrolling. The strip holds UP
// TO THREE steps (same ask), each a GLYPH-ONLY tile a third of the lane wide
// (a lettered title rode them for one deploy — "the text overlaps … just display the icon"). The shared .dock-window width/height
// transition still animates what it can; the park⇄expand morph is an axis
// rotation now, so it snaps where auto-sizes meet. The chrome is per face
// (see the two blocks below): the parked strip is the bar's own
// `--plaque-coat` plate with a `--grey-4` item lane rimmed in `--grey-6`
// (2026-08-31), framed on its own two verticals
// by the trail chips' 1px `--grey-5` rim (2026-08-30's
// borders-on-all-sides ask, less the horizontals its gap-closing ask took
// back off; the band's own rule ink — see `.nav-btn`'s
// ink note in _components.scss) and still castless, while the expanded panel
// wears the same coat plus 1px `--grey-6` rims on its three exposed edges
// and the rounded top-right free corner.
//
// ⭐ 2026-12-23 — THE SEAT, SHARED: strip and panel are two elements that must
// stand on the same left edge at the same width wherever the strip goes (its
// home, a drag, a settle's glide, a feed that moves). Both include these, so
// there is one arithmetic and nothing to measure. `--stack-dx` is bound on
// each; `--jig-strip-dl/-dw` (MediaTabsBar's snap) are on <html>.
@mixin stack-seat-free {
  --stack-frac: 1.2;
  left: var(--media-tabs-back-w, 26px);
  right: auto;
  translate: var(--stack-dx, 0px) 0;
  width: calc(var(--stack-head-w) * var(--stack-frac));
  max-width: calc(50vw - var(--media-tabs-back-w, 26px));
}
@mixin stack-seat-railed {
  margin-left: var(--jig-strip-dl, 0px);
  width: calc(min(var(--stack-head-w) * var(--stack-frac), var(--feed-rail-rl) - var(--feed-rail-lr) - 2 * (var(--media-tabs-rail-gap) + var(--media-tabs-sep) + var(--media-tabs-pair-w))) + var(--jig-strip-dw, 0px));
}
.stack-window {
  @include stack-seat-free;
  // INSIDE the footer bar (the sitting's second ask — the first pass seated
  // the widget ON the bar's top edge): `bottom: 0` puts the parked strip on
  // the bar's own rows, filling its whole `--nav-bar-h`. It starts at
  // `left: var(--nav-id-w)` — BESIDE the IDENTITY SECTION since 2026-08-31
  // (user ask: the drawer's profile/organizations block took the bar's left
  // end, "before the stack bar"; the flank was the burger's 42px
  // `--dock-rail-w` slot until the drawer was hidden the same day). Chrome
  // that must stay reachable, so the strip owns the bar's left run from
  // that section's closing hairline on. The expanded panel rises from the
  // same seat and its bottom `--nav-bar-h` lies over the bar strip beneath
  // it — the header bar at its bottom IS this widget's bar row, the pins
  // column's own-the-strip arrangement without the rebuild.
  // ⭐ THE HEADER SEAT SINCE 2026-09-30 (the component note): the rail's
  // face, from its top edge, beside the Back plate. (The footer seat —
  // `bottom: 0; left: var(--nav-id-w)` — until then.)
  // ⭐ 2026-10-08: the rail SLIDES (`--header-y`, composables/useHeaderSlide),
  // and the strip and the panel that hangs from it stand on its face wherever
  // it is — `top` is the slide, not 0.
  top: var(--header-y, 0px);
  bottom: auto;
  border-top: none;
  // ⭐ 2026-11-18 — 60% WIDE AND IT SLIDES (user ask: "make the stack bar on
  // the header draggable across the header and make it like 60% of its
  // current width … when sliding it can overlap on the other things bc its
  // transparent"). `--stack-frac` scales BOTH faces' width (the free seat's
  // `--stack-head-w` and the railed seat's feed span) so the panel still
  // hangs straight out of the strip; `--stack-dx` (bound inline from the
  // gesture in the script, persisted per browser) walks strip + panel along
  // the rail — the `translate` PROPERTY, as every dock does, never
  // `transform`. Back, Forward and the tabs keep their seats: the glass may
  // slide over them. Desktop only — the phone block below resets it.
  // ⭐ 2026-12-01 — DOUBLED (user ask: "double the width of the stack viewer
  // component both for expanded and collapsed state"): 0.6 → 1.2. The free
  // seat takes it whole (`--stack-head-w` × 1.2, still capped at half the
  // screen); the RAILED seat caps at 1 — the feed's whole inner span, 1.67× —
  // because 1.2 of it would stand on Forward and the planet's seam.
  touch-action: pan-y;
  &.is-dragging { cursor: grabbing; user-select: none; }
  // The shared `--plaque-coat` since 2026-08-17 (user ask) — a --light-cream
  // sheet under a 30% --grey-3 veil, the same two layers the nav bar, the left
  // drawer and the pins widget took that session, so the window's chrome edges
  // The chrome is PER FACE since the strip moved into the trail (the
  // sitting's third ask): the EXPANDED panel keeps the shared
  // `--plaque-coat` (2026-08-17 — a --light-cream sheet under a 30% --grey-3
  // veil, the coat the nav bar, drawer and pins widget wear, so the chrome
  // edges stay ONE material; no sheen gradients, opaque), its `--grey-6`
  // rims and its raised casts; the PARKED strip wears that same coat with
  // no lines and no cast (the fourth ask — "the same as the footer nav
  // bar"; it was fully transparent for one ask, the band's pattern showing
  // between the chips), its grey-4 item lane inset in the plate. Both faces
  // stay blur-free.
  backdrop-filter: none;
  -webkit-backdrop-filter: none;

    // THE COAT'S NEGATIVE (2026-09-03, user ask: "invert the color palette
    // for the stack bar and the pin bar inside the frieze bar so they look
    // darker … a dark gray as main background and the light-cream as main
    // contrasting color"): the parked strip alone leaves `--plaque-coat` for
    // the `--strip-*` dials (_tokens.scss § THE FOOTER STRIPS' NIGHT COAT) —
    // grey-8 plaque, grey-9 lane under a grey-7 rim, light-cream head glyph
    // and tile faces. The verticals stay the band's grey-5: the trail's frame
    // law, unchanged. The expanded panel above keeps the coat.
  &.is-parked {
    // INSIDE THE TRAIL (the sitting's third ask: "place the whole thing
    // inside the footer nav bar's inner frieze bar"): the strip sits on the
    // band — height is `--nav-chip-h`, the band's INTERIOR (it WAS the
    // band's very box, `--nav-trail-h`, until 2026-08-30's closing ask), and the
    // bottom offset is `.nav-frieze`'s centring formula mirrored (the band
    // is centred in the bar's 31px padding box, so its gap below equals its
    // `top` above — the odd-parity note on both declarations is why the
    // arithmetic lands on whole pixels). The strip wears THE BAR'S OWN COAT
    // (`--plaque-coat`, the fourth ask — it was a bare transparent box for
    // one ask, the trail's pattern running between the chips): a cream
    // plate standing on the band exactly as the nav bar's own buttons do,
    // with the grey-4 item lane inset in it (on `.stack-list` below).
    // FRAMED since 2026-08-30's borders-on-all-sides ask: the same 1px
    // `--grey-5` rim the trail chips wear (the band's own rule ink — the
    // follow-up ask's alignment fix, see `.nav-btn` in _components.scss),
    // on all four edges — the strip was
    // paint-only for a pass (the seam against the band was the coat's bare
    // edge), and once the chips beside it closed their boxes the strip had
    // to close its own or read as the one unbounded object on the band.
    // Still no cast. `border-box` pays the two horizontal rims out of the
    // band-height box, so the item lane's vertical arithmetic moved inside
    // with it (see `.stack-list.is-parked`).
    // The row shrink-fits its chips + head glyph up to the
    // cap (48vw less the rail-slot offset — the creation docks' half starts
    // at 50vw and this widget's z outranks theirs).
    flex-direction: row;
    align-items: center;
    // ⭐ THE BAR'S WHOLE ROW SINCE 2026-09-05 (user ask: "make the stack and
    // pin bars inside the frieze bar be outside the friezebar, like the
    // author and dashboard buttons on the footer nav bar. We want them to
    // occupy all the available height"). The strip is no longer an object
    // ON the trail — it is a bar CELL, `.nav-left`'s and `.nav-end`'s
    // sibling, and it takes their box: `bottom: 0` with `--nav-bar-h - 1px`
    // of height, which is the bar's CONTENT ROW (31px — the 1px `--grey-6`
    // lip is chrome above it, and every centring formula on this bar
    // subtracts it for the same reason). The band now runs BEHIND the
    // strip and is interrupted by it exactly as it is by the identity
    // section and the dashboard block, which is what "outside the frieze
    // bar" means on a bar whose band is a full-width absolute stripe.
    //
    // ⚠ IT NO LONGER READS `--nav-chip-h`, and that is the point — the two
    // numbers it read from 2026-08-30 to today (the band's interior, and
    // `.nav-frieze`'s centring formula mirrored for `bottom`) were what tied
    // it to the trail. `--nav-chip-h` is the NAV CHIPS' dial now and nothing
    // else in this file; moving the band no longer moves this strip.
    // 31 is ODD ON PURPOSE — the lane inside is 19px (1px rim + 17px tile +
    // 1px rim) and `align-items: center` splits the remaining 12 into whole
    // 6px shoulders of coat. Any future lane height must stay odd or the
    // rim lands on a half pixel.
    // ⭐ THE RAIL'S FACE SINCE 2026-09-30 — `--media-tabs-band` (21px: the
    // rail's height less its bottom rim, the Back plate's own box), where it
    // was the footer's 31px content row.
    // ⭐ 2026-11-16 — BETWEEN THE LIPS (user ask: the frieze bar's lips ride
    // on top of everything, the stack re-seated under them — MediaTabsBar
    // `.rail-lips`): the frieze's inner span, under its top rule, over its
    // bottom rule, 15px, four round corners. It stood on the rail's whole
    // 21px face (`top: --header-y`, `height: --media-tabs-band`, bottom
    // corners only) until then.
    top: calc(var(--header-y, 0px) + var(--media-tabs-lead) + 1px);
    height: calc(var(--media-tabs-frieze-h) - 2px);
    // (Its width and cap are the shared seat's, `stack-seat-free`.)
    cursor: grab;
    // THE BAR'S OWN COAT AGAIN (2026-09-05, the same ask's second half:
    // "make their background color the same as the footer bar"). The dial
    // is unchanged — `--strip-coat` points at `--plaque-coat` now
    // (_tokens.scss § THE FOOTER STRIPS' NIGHT COAT) — so the strip wears
    // the identity chip's and the dashboard button's sheet, and the run
    // identity › stack › trail › pins › dashboard is one material. Only the
    // items LANE keeps the night coat, where it now reads as the expanded
    // panel's `--grey-4` well does: a recess sunk into cream, two steps
    // deeper.
    // ⭐⭐ GLASS (2026-09-30, user ask: "make its background transparent and
    // slightly blurry so the frieze behind's shape is slightly visible. make
    // its background look like a glass window"). A faint cream tint (the
    // rail's own material, 16%), a 1.6px backdrop blur — enough to soften the
    // wave's pixel-drawn motif and its aurora into a shape, not enough to
    // erase it — a saturate lift so the pastels survive the frost, a
    // brighter top highlight and a darker bottom line (the pane's two
    // edges catching light), and a hairline rim all round. (`--strip-coat`,
    // the bar's opaque plate, until then.)
    // ⭐ DENSER GLASS (tenth follow-up, corrected: "less transparent.
    // slightly more opaque pls") — 30/16/22% alpha; 22/10/16% for its first
    // hour (and a mis-read 14/6/10% for one minute).
    // ⭐⭐ OPAQUE AND SQUARE, 2026-12-01 (user ask: "remove the translucid
    // texture off the navigation stack item on the header … remove its
    // rounded corners (make em all square corners)"). The glass is over: the
    // strip wears the dress of the rail's other draggables — FlyoutTopDock's
    // button, `--grey-4` coat under a `--grey-6` rim — with no blur, no
    // highlight, and four square corners. (Cream-tinted glass, 30/16/22%
    // alpha under a 1.6px blur, 4px corners, from 2026-09-30 until then.)
    // ⭐ CREAM, same day ("make the compressed chip the same cream color as
    // the extended one"): `--plaque-coat`, the hanging panel's own sheet —
    // `--grey-4` for the first hour.
    background: var(--plaque-coat);
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
    // ⚠ SIDES ONLY STILL, but in the BAR'S INK NOW (2026-09-05): `--brown-3`,
    // which is what `.nav-left`'s `border-right` and `.nav-end`'s
    // `border-left` draw — the bar's inner-hairline doctrine. It was
    // `--grey-5`, the TRAIL's frame law, for as long as the strip stood on
    // the band and had to read as one more chip in it; a full-height cell
    // is bounded by the bar's own lines instead. No horizontals: the bar's
    // `--grey-6` lip closes the row above and the window floor closes it
    // below, exactly as they do for the other two end cells.
    border: 1px solid var(--grey-6);
    // ⭐ 12-01 PM — NO TOP OR BOTTOM RIM ("the inner items … slightly bigger,
    // with less padding around"): the strip is the frieze's 15px inner span
    // and the rail's lips ride over its top and bottom edges, so the two
    // horizontal rims only cost the tiles 2px. Side rims stay.
    border-top-width: 0;
    border-bottom-width: 0;
    border-radius: 0; // ⭐ 12-01: square, all four (4px from 11-16; `0 0 5px 5px` before)
    box-shadow: 0 1px 3px rgba(var(--ink-rgb-deep), 0.25);
  }
}

// Header bar lives at the BOTTOM of this panel (below the list, beside the
// newest step); shares the panel's `--plaque-coat` with NO top or bottom
// border/hairline so it merges seamlessly into the list body above it (one
// uniform plaque — it followed the panel out of brown-1 on 2026-08-17, and
// has to: a header row is the one place a coat mismatch would draw a line
// where the whole point is that there is none).
// ── ⭐ THE STRIP ON THE FEED'S INNER WIDTH (2026-10-08, user ask: "extend the
// nav stack glass section end-to-end so it covers the inner space of the feed
// width but inside the header bar … Put a separation between them, the >>,
// << buttons and also the stack container") ──────────────────────────────
// While `<html>` wears `is-feed-railed` — the feed page is publishing its two
// rails' viewport edges, painted as `--feed-rail-ll/lr/rl/rr` by
// composables/useSeamAnchor — the glass is laid out FROM THEM: it starts
// `sep + pair + sep` in from the left rail's right edge and ends the same
// distance before the right rail's left edge. (⭐ 2026-10-12: Back and
// Forward stand in those margins now, the two perforated grips ON the rails
// — the pieces traded seats, the numbers did not; `grip-w` → `pair-w`.)
// `--media-tabs-sep` of bare band between every two pieces (_tokens.scss has
// the row's law). The free seat above — Back's width in, `--stack-head-w`
// wide, capped at half the screen — is what a page with no feed falls back
// to, unchanged. The panel that hangs from the strip takes the same seat
// (⭐ 2026-12-23; it spanned the feed's whole inner width until then). `:root.is-feed-railed` outranks every free-seat rule, the phone
// block's 45px included — by specificity, so source order cannot undo it.
:root.is-feed-railed .stack-window,
:root.is-feed-railed .stack-panel {
  left: calc(var(--feed-rail-lr) + var(--media-tabs-rail-gap) + var(--media-tabs-sep) + var(--media-tabs-pair-w));
  max-width: none;
}
// ── ⭐ THE CREAM JIGSAW STRIP (2026-12-05, user ask: "and also the stack and
// backward and forward cream buttons. For those buttons, make their side
// sides shape be the saw puzzle one too"). On the feed's rails (desktop) the
// PARKED strip is cut to the four-row jigsaw outline (_tokens.scss
// `--jig-shape-4`), placed on the board's grid and locked one cell into Back
// (and Forward, on a narrow feed) by MediaTabsBar's `snapCream` (`--jig-strip-dl` a margin,
// `--jig-strip-dw` a width delta on the rails' width), and wears the coin
// edge all round in place of its side rules and cast: grey-7 · grey-5 ·
// white highlight, on `::before` / `::after` and the `.stack-jig-edge` span.
// The pads clear the notch + the edge.
// ⚠ NO WIDTH TRANSITION HERE (2026-12-05, "the stack bar in collapsed state
// has taken over the whole header bar's width"): `.dock-window` animates
// `width` 0.18s, and the width IS the snap's output — `snapCream` read a
// half-animated box, subtracted the FINAL offset, wrote a bigger one, and the
// ResizeObserver fed every frame back in until the strip ran the rail's whole
// width. The strip lands at once, and the panel with it.
@media (min-width: 601px) {
  // ⭐ 2026-12-23: off the feed too — Back and Forward are pieces the user
  // drags on every page, so the strip between them is one on every page.
  :root .stack-panel,
  :root .stack-window.is-parked {
    margin-left: var(--jig-strip-dl, 0px);
    max-width: none;
    width: calc(min(var(--stack-head-w) * var(--stack-frac), 50vw - var(--media-tabs-back-w)) + var(--jig-strip-dw, 0px));
  }
  :root.is-feed-railed .stack-panel,
  :root.is-feed-railed .stack-window.is-parked { @include stack-seat-railed; }
  :root .stack-window.is-parked {
    transition: none;
    // ⭐ ITS OWN WIDTH, NOT THE SPAN (2026-12-06, user ask: "fix the width of
    // the stack bar in collapsed state so it doesnt automatically expand to
    // take up the whole nav header bar space"): `--stack-head-w` ×
    // `--stack-frac`, capped at the rails' span on a narrow feed — where it
    // then still locks into Forward.
    padding-left: calc(var(--jig-d) + 4px);
    padding-right: calc(var(--jig-d) + 4px);
    border-left-width: 0;
    border-right-width: 0;
    box-shadow: none;
    clip-path: var(--jig-shape-4);

    &::before,
    &::after,
    .stack-jig-edge::before {
      content: '';
      position: absolute;
      z-index: 1;
      inset: 0;
      pointer-events: none;
    }
    &::after { background: var(--grey-7); clip-path: var(--jig-band-4-outer); }
    &::before { background: var(--grey-5); clip-path: var(--jig-band-4-mid); }
    .stack-jig-edge::before { background: rgba(255, 255, 255, 0.75); clip-path: var(--jig-band-4-inner); }
  }
}
.stack-jig-edge {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

// ── ⭐⭐ THE PANEL (2026-12-23) ─────────────────────────────────────────────
// Hangs from the rail's bottom edge (`--top-chrome-h`, which follows the
// rail's slide): nothing of the header is covered. The strip's own coat and
// square corners.
.stack-panel {
  @include stack-seat-free;
  top: var(--top-chrome-h, var(--media-tabs-h, 0px));
  bottom: auto;
  // FULL HEIGHT IS THE CAP: down to the side viewer's lower border, which
  // stands 14px over the footer (SideViewer's `--side-viewer-gap`, stated on
  // its own box and out of reach here — `flow-stack-panel` holds them equal). `height` is the dragged one, else the cap itself.
  --stack-panel-max: calc(100vh - var(--top-chrome-h, var(--media-tabs-h, 0px)) - var(--nav-footer-h, 0px) - 14px);
  height: var(--stack-panel-h, var(--stack-panel-max));
  max-height: var(--stack-panel-max);
  box-sizing: border-box;
  background: var(--plaque-coat);
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  border: 1px solid var(--grey-6);
  border-top: none; // the rail's lip closes it
  border-radius: 0;
  box-shadow:
    0 10px 24px rgba(var(--ink-rgb-deep), 0.18),
    5px 0 12px rgba(var(--ink-rgb-deep), 0.16);
  // height alone eases (the green light); the width is the snap's output
  transition: height 0.18s ease;
  &.is-resizing { transition: none; user-select: none; cursor: ns-resize; }
}
// A split joint glides the strip for 260ms (`html.is-puzzle-gliding`,
// _components.scss); the panel hangs from it, so it glides along.
:global(html.is-puzzle-gliding .stack-panel) {
  transition: translate 0.26s cubic-bezier(0.2, 0.8, 0.2, 1) !important;
}

.stack-foot {
  background: var(--plaque-coat);
  border-top: none;
  border-bottom: none;
  &.is-handle { cursor: ns-resize; touch-action: none; }
}
.is-resizing .stack-foot__grip::before,
.stack-foot.is-handle:hover .stack-foot__grip::before { background: var(--grey-8); }
.stack-foot__grip {
  flex: 1 1 auto;
  align-self: stretch;
  display: flex;
  align-items: center;
  justify-content: center;
  outline: none;
  &::before {
    content: '';
    width: 34px;
    height: 4px;
    border-radius: 999px;
    background: var(--grey-6);
    transition: background 0.12s;
  }
  &:focus-visible::before { background: var(--grey-9); outline: 2px solid var(--grey-7); outline-offset: 2px; }
}

// Parked head glyph stands at the strip's RIGHT END (last flex child of the
// row), riding the band at its full height like the nav bar's own bare
// "looker" glyphs — a narrow 20px seat, dense to match the chips beside it
// (the shared .dock-side-head's --dock-bar-h box is overridden here: a 30px
// box cannot stand inside a 19px strip).
.stack-side-head {
  margin: 0;
  align-self: stretch;
  width: 20px;
  height: 100%;
  // ⭐ THE BAR'S INK SINCE 2026-09-05 — the glyph stands on the PLATE, and
  // the plate is `--plaque-coat` again, so `--strip-ink` (light-cream) would
  // draw nothing. `--ink-1` is what the dashboard button two cells over
  // inks its own glyph with. `--strip-ink` still faces the TILES, which
  // stand in the lane's night well and need the cream.
  color: var(--ink-1);
}
// (SUPERSEDED the same sitting by the kind-colour rule below — kept as the
// record of the ask that made every tile OPAQUE and contrast-checked.)
// ⭐ GREY INK ON OPAQUE CREAM (2026-09-30, the sitting's third follow-up:
// "use grey fonts on the elements to find a good contrasting balance for
// them. clear on clear does not help to read the text"). The glass stays
// glass; everything standing ON it is an opaque `--light-cream` plate inked
// in greys — grey-9 for what you read first (titles, the current glyph),
// grey-7 for what follows (hash, act, time), grey-8 for the pills' glyphs —
// and the kind colour keeps ONE job, each tile's rim. The head glyph gets a
// plate of its own for the same reason (cream on glass for one pass).
// ⭐ THE HEAD GLYPH, BARE AND BIGGER (2026-09-30, fourth follow-up: "remove
// the bubble, make the icon bigger and paint it the same color as the cream
// bubble"): no plate, 19px, `--light-cream` straight on the glass.
// ⭐ INVERTED, 2026-12-01 (user ask: "put its icon on the right and invert
// its coloring so it looks good without the translucid background"): the
// cream glyph was ink for glass over a dark frieze; on the opaque grey-4
// plate it is `--grey-8` (the top dock button's own ink), 13px — the strip's
// interior. ⭐ AT THE LEFT END (same day: "put the icon and the drag dots on
// the left"): `order` puts the dots first and the glyph second, ahead of the
// tiles — the DOM's last two children, the row's first two.
.stack-window.is-parked .stack-side-head {
  order: -1;
  align-self: center;
  width: 17px;
  margin-right: 0;
  color: var(--grey-8);
  background: none;
  border: none;
}
// Held open: the glyph takes the deep ink, the strip's one sign that the panel
// will not leave with the pointer.
.stack-window.is-pinned .stack-side-head { color: var(--grey-10, #212121); }
// THE DOTS — FlyoutTopDock's `.flyout-top-dock__grip`, same glyph, size, ink.
.stack-grip {
  order: -2;
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  align-self: stretch;
  padding-left: 1px;
  color: var(--grey-7);
  cursor: grab;
}
.stack-window.is-dragging .stack-grip { cursor: grabbing; }
// ⭐ THE ICON PILLS WEAR THEIR KIND (2026-09-30, fifth follow-up: "make
// their backgrounds be the item kind color, following their direct sibling's
// colors from the nano pill chips … a reasonably contrasting font color"):
// the fill is kinds.js's `color` — the glyph colour the nano pill paints for
// that kind — and the glyph is SidePanelItem's `--item-on`, light-cream or
// the kind's `ink`, whichever contrasts more (amber moments/pioneer take the
// ink; every other kind the cream). Page steps (no kind) fill grey-7. The
// rim is the fill a step darker so neighbouring pills separate.
// ⭐ AND THE WIDE TILE TOO (seventh follow-up: "for the main item … the
// enriched one, make sure it follows the same colouring rules as the
// icon-only items"): one rule for every parked tile — kind fill, `--item-on`
// ink on the glyph AND every lettered piece (hash, act, time included, at
// full strength; they stay quieter by size and weight alone).
.stack-list.is-parked :deep(.side-item__btn--rail) {
  // ⭐ THE LIPS' CREAM (2026-12-08, user ask: "make all the items inside the
  // header nav bar the same color as the header bar friezebar lips"): every
  // parked tile's FACE is `--plaque-flat` (the lips' `--plaque-coat` as a
  // flat colour) and the KIND moves to the ink — the glyph and every
  // lettered piece in `--item-accent`, so a node is still red and a skeleton
  // still blue, written on the lip's material instead of filled with it.
  // A stop with no kind writes in `--grey-8`. The rim is `--grey-6`, the
  // lips' own rule ink, so a cream tile still parts from the cream around
  // it. (Kind FILL + `--item-on` ink + a 1px `--light-cream` outline from
  // 2026-09-30 until this.)
  background: var(--plaque-flat, #f8f2e4);
  color: var(--item-accent, var(--grey-8));
  border: 1px solid var(--grey-6, #9e9e9e);
}
.stack-list.is-parked :deep(.side-item__rail-hash),
.stack-list.is-parked :deep(.side-item__rail-line--sub),
.stack-list.is-parked :deep(.side-item__rail-when) {
  color: inherit;
  opacity: 1;
}

// THE THREE TILES (2026-09-02, user ask: "shows up to 3 elements") — each
// parked item is SidePanelItem's rail face, THE GLYPH ALONE, centred in a
// seat that takes exactly A THIRD of the lane's content box, gaps paid
// first (a title was lettered beside the glyph for ONE deploy that day and
// overlapped — "the text overlaps … just display the icon" — so the seats are wide and the mark is small, by
// choice; the width law is the strip's, not the tile's):
// `(100% − 2 gaps) / 3`, flex-basis percentages resolving against the lane.
// At `--stack-w` 240: 240 − 2 strip rims − 20 glyph − 2 lane rims − 2 lane
// pad = 214 of lane, less 2 × 2px gaps = 210 → 70px a tile (⭐ 2026-09-26:
// the lane is 195 — 240 − 2 rims − 19 grip zone − 2 × 2 shoulders − 20
// glyph — so 191 of content and 147px for the wide tile). Fixed thirds,
// not `flex: 1` — one step alone takes one slot, not the whole lane, so the
// strip reads as three seats whatever the count. Height still comes from
// the strip-scoped `--side-item-h: 17px` the rail face reads. (20px glyph-
// only chips, shrink-fit, from 2026-08-30 until this.)
// TWO PILLS + ONE WIDE (2026-09-03, user ask: "make its inner buttons less
// wide too, and displaying up to 3 on the footer bar, except 2 should look
// like tiny icon buttons and one of them should be a wide version where the
// current place you're in, the last item information is displayed
// gracefully (the node title and the hash, for example)"): every parked step
// is a `--strip-tile-w` 20×17 capsule with a 12px glyph — the pins strip's
// pill — EXCEPT the current one, which takes the rest of the lane (214 − 2×20
// − 2×2 = 170px at `--stack-w`) as the LETTERED face (SidePanelItem
// `wide-current`: glyph · title · hash). Three equal thirds (~70px) from
// 2026-09-02 until this ask.
.stack-list.is-parked :deep(.side-item__btn--rail) {
  // ⭐ 12-01 PM: 26px wide here (`--strip-tile-w` 20 is still the pins
  // strip's), under an 11px glyph (`rail-icon-size` — 14 for a minute, larger
  // than the tile's 13px interior: "slightly tinier so they fit well inside
  // their bubble"), corners `--stack-pill-r`.
  --stack-pill-r: 6px;
  flex: 0 0 26px;
  width: 26px;
  min-width: 26px;
  // ⭐ ONE CURVE WITH THE LANE (2026-09-06, user ask: "make the item's corner
  // roundness match the roundness of their container") — `--strip-lane-radius`
  // paints the tile and the well it stands in, so they cannot drift. The
  // capsule (999px) is over: at 20×21 it drew a stadium inside a 7px-cornered
  // box, two different ideas of "rounded" at 2px of separation.
  // ⭐ 12-01: `--stack-tile-r`, 2px — the strip went square and the tiles
  // with it for a minute, then ("for the internal bubbles let them have
  // slightly rounded corners") a slight round came back. `--strip-lane-radius`
  // (7px) until the strip lost its corners. ⭐ PM: "with rounded borders" —
  // 6px on a 15px tile, a clear round short of a capsule.
  border-radius: var(--stack-pill-r);
}
// THE WIDE TILE — the last slot, always (2026-09-06: "2 tiny ones on the
// left and then the large one on the right"). It takes whatever the two
// pills leave, which is ~170px of the 240px lane (147px since 2026-09-26's
// grip and shoulders — the arithmetic above), and its two text lines
// ellipsize inside that. `.is-current` IS the newest stop now that the
// widget reads the ledger rather than the cursor, so this rule can no
// longer land in the middle of the row.
.stack-list.is-parked :deep(.side-item__btn--rail.is-current) {
  flex: 1 1 auto;
  width: auto;
  min-width: 0;
  padding: 0 7px 0 4px;
  border-radius: var(--stack-pill-r); // ⭐ 12-01 PM 6px, the pills' (2px that morning; the lane's curve from 2026-09-06)
}

// (The wide tile rode the glass at 55% of its kind colour for one pass on
// 2026-09-30 — the follow-up ask: "do not make the items of the stack be
// translucid. make them completely opaque so they remain readable, but keep
// the background translucid". Every tile keeps its OPAQUE face; only the
// pane is glass.)

// ⭐ 12-01 PM — the wide tile's lettering grows with it: title 10 → 11px,
// hash / act / age 8 → 9px (SidePanelItem's inline sizes, this strip only).
.stack-list.is-parked :deep(.side-item__rail-lines.is-inline) {
  .side-item__rail-title { font-size: 11px; }
  .side-item__rail-hash,
  .side-item__rail-line--sub,
  .side-item__rail-when { font-size: 9px; }
}
// The glyph does not stretch with the tile: it stays a fixed 12px mark at
// the capsule's left, and the two lines take the rest.
.stack-list.is-parked :deep(.side-item__btn--rail.is-current .q-icon) {
  flex: 0 0 auto;
}

// The sub-stack depth, expanded face only — a tiny count beside the title
// saying how much is under the act the row names.
.stack-item__subcount {
  font-size: 8px;
  line-height: 1;
  padding: 1px 3px;
  border-radius: 999px;
  color: var(--side-item-face, var(--grey-3));
  background: var(--item-accent, var(--ink));
  opacity: 0.85;
}

// ── THE BANDS ARE THE FLYOUT'S SINCE 2026-09-02 (user ask: "change the
// friezebar [to] match the thin friezebars on the node flyout viewers") —
// `FriezeBar slim` with `ElementFlyout.vue`'s `.element-flyout__frieze`
// dials VERBATIM: a `--grey-8` plate under the one `--brown-1` wave, and
// NOTHING ELSE. No scoped height (slim's own `calc(--frieze-h / 2)` IS the
// flyout's box), no fixed fit (`auto 117%`, slim's), the carve ON (slim's
// half-offsets — the flyout's band is grooved), no `flip` (the flyout's
// band runs the default way, and the widget stands at the LEFT now, where
// the drawer's un-flipped bands stood; the flip was minted for the RIGHT
// edge). Both bands wear it: the top edge's and the inner one between the
// well and the header — the inner one being the flyout's band in the
// flyout's own POSITION, the one line between a box's bar and its well.
// For this `.stack-frieze` LEFT the side-chrome trio rule in
// `_components.scss` (drawer + pins keep it — a duo now): that rule's
// `--frieze-bar-h: 15px` / `auto 13px` / carve-off / grey-2+grey-4 waves were
// the 2026-08-21 → 09-02 dress.
// ⚠ DO NOT RESTATE `height:` HERE. What stood on this rule from 2026-07-24
// until today — `height: var(--frieze-bar-h, var(--frieze-h))` — silently
// DEFEATS `slim`, whose half height lives in the component's own
// `.frieze-bar--slim` rule: a host-side height with a full-`--frieze-h`
// fallback wins the cascade and the "slim" band renders at full height with
// the slim mask fit, i.e. a stretched motif. The flyout states `flex` and the
// two paint dials and lets the component size itself; so does this.
// ⭐ 2026-11-02 — both bands are 2-row `FriezeChecker`s (the footer
// windows' checker ask), the pins widget's dress: `--grey-8` ink squares,
// the lip cream between them and in the 1px outer lips. Still no `height:`
// here — the checker sizes itself.
.stack-frieze {
  flex: 0 0 auto;
  --frieze-check-ink: var(--grey-8, #616161);
}
// Each band has the list's `--grey-6` rim on ONE face; the other face gets
// the same line, so both thin lips read against an edge on a cream coat.
.stack-frieze:not(.stack-frieze--inner) { border-top: 1px solid var(--grey-6, #9e9e9e); }
.stack-frieze--inner { border-bottom: 1px solid var(--grey-6, #9e9e9e); }

.stack-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  text-align: center;
  color: var(--ink-soft);
  font-size: 0.85em;
}

.stack-list {
  flex: 1 1 auto; // the panel's height is stated (12-23): the well fills it
  min-height: 0; // let the list shrink + scroll once the panel hits its cap
  overflow-y: auto;
  overflow-x: hidden; // rows ellipsize — never show a horizontal scrollbar
  // Inset scroll well: a margin all around keeps a reveal of the plaque, and
  // the rounded corners keep the well's edges soft — the border-radius also
  // clips the scrolling rows, so nothing pokes out square.
  // Floor is **grey-4** and the rim **grey-6**, in BOTH presentations; the rim
  // matches the widget's own outer border. (brown-2 / brown-4 until
  // 2026-08-18's palette ask; the floor went a step lighter than the rim on
  // 2026-07-24 so the well reads as a soft recess under the plaque rather than
  // a dark trough, and that step is what the grey pair preserves.)
  // The well is BRACKETED BY TWO FRIEZE BANDS (expanded), so it gets a wider
  // **8px** reveal top and bottom (2026-07-24 — the bottom was 3px when a bare
  // header sat under it): a carved wave band needs more air than a flat plaque
  // edge, and equal gaps keep the well centred between its two bands. (The old
  // same-in-both-faces margin law is retired with the 2026-08-30 axis
  // rotation — the parked face is a horizontal strip now and states its own
  // arithmetic below.)
  margin: 8px 6px;
  padding: 4px 6px;
  background: var(--grey-4);
  border: 1px solid var(--grey-6);
  border-radius: var(--radius-md);
  // Flex column in BOTH presentations (never block flow): the shared
  // --side-item-gap must land between every pair of items identically, and
  // block-flow margins would collapse where flex gaps do not. The vertical
  // padding above/below matches the parked face exactly, so the first item
  // starts at the same offset under the frieze band either way.
  display: flex;
  flex-direction: column;
  gap: var(--side-item-gap);
  // No scrollbar-width/color here: any non-auto value makes Chrome 121+ ignore
  // the ::-webkit-scrollbar-* styling below (square grey thumb, no radius).
  // Track matches the well floor (`--grey-4` since 2026-08-18, brown-2 before)
  // so only the thumb reads; the thumb keeps the well's rim ink, `--grey-6`.
  &::-webkit-scrollbar       { width: 5px; }
  &::-webkit-scrollbar-track { background: var(--grey-4); border-radius: 999px; }
  &::-webkit-scrollbar-thumb { background: var(--grey-6); border-radius: 999px; }

  // Parked face of the SAME scroller, ROTATED (2026-08-30) and RIDING THE
  // TRAIL since the sitting's third ask: a horizontal row of chips inside
  // the footer's 21px inner frieze band, scrolling on the x axis (the one
  // live axis of this face — the y overflow is hidden, and scrollbar-width:
  // none makes Chrome 121+ skip the ::-webkit-scrollbar styling above and
  // hide the bar too). NO vertical margin; the lane
  // has a FLOOR since the fourth ask ("grey-4 for the items scroll
  // container") and a RIM since 2026-08-31: the expanded well's own
  // `--grey-4` under its own `--grey-6` line, sunk into the strip's
  // `--plaque-coat` plate exactly as the expanded well sinks into the
  // panel's — the widget's two faces state one material story at two
  // scales, and since the rim came back that story is COMPLETE (it was
  // floor-only, the law's half-stated half, from the fourth ask until
  // then). TRULY full-bleed since the fifth ask ("remove that padding …
  // add a little to the inner top and bottom"): `align-self: stretch`
  // overrides the strip's own `align-items: center`, which was sizing this
  // lane to its 17px content and leaving 2px of COAT showing above and
  // below it — that air lives INSIDE the container now, so the grey-4 spans
  // the strip's full content height. The chips don't move: since the
  // strip's 2026-08-30 frame, border-box hands this lane a 19px stretch, so
  // 1px rim + 17px chip (`--side-item-h`, which SidePanelItem's rail
  // face reads) + 1px = the strip's full 19px, because the strip has no
  // horizontal rims to pay for any more — the band's own rules are its top
  // and bottom edges, and this lane runs straight up to them.
  // ⚠ THAT LAST CLAUSE IS TWICE HISTORY: this strip stopped riding the band
  // on 2026-09-05 (it is a full-height bar CELL now — see `.is-parked`), and
  // the band's two rules were deleted on 2026-09-10 when the trail took the
  // header rail's frameless dress. The 19px arithmetic below is unaffected —
  // it is the strip's own lane, bounded by the bar's lip and the window
  // floor. ⚠ The chip
  // took a 17 → 15 → 17px round trip across 2026-08-30's closing asks,
  // purely as arithmetic: 15px while the strip still spent 2px of its 19px
  // on rims of its own, 17px again once those came off — and the 2026-08-31
  // rim did NOT restart that walk, because it was paid for out of the
  // PADDING rather than out of the chip. The air over a chip is this lane's
  // own 1px LINE now, and nothing else. Chips narrowed to 20px wide by the :deep rule
  // below, 2px gaps. The old
  // faces' matched-margins invariant (Δtop = 0 through the morph) is
  // retired — the morph is an axis rotation now, so items trade a vertical
  // level for a horizontal one by design. min-width lets the row shrink
  // under its cap and hand the rest to the scroll.
  // The lane's RIGHT END alone is rounded (sixth ask, 2026-08-30: "rounded
  // corners on the right side only"): the left edge stays square against the
  // strip's own left edge, and the right corners curve into the coat before
  // the head glyph — 7px, the bar's own small-chip radius (the minitab meta
  // chip's), a visible round on a 19px strip without capping it into a pill.
  // The radius also clips the scrolling chips at that end (overflow is
  // auto), the same soft-clip the expanded well's radius performs.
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
    --side-item-h: 21px;
    // The tile's LINE, one structural ink in both strips (SidePanelItem's
    // dial). The kind colour keeps the glyph and the current tile's fill.
    --side-item-rim: var(--grey-6);
    // The two text lines still have to fit: title 9px + 1px gap + sub 8px =
    // 18 in the 23, every `line-height` exactly 1 (see SidePanelItem — any
    // leading at all and line one loses its centre). 17 → 19 was this same
    // day's earlier pass, when the second line arrived.
    --side-item-gap: 2px;
    flex-direction: row;
    align-items: center;
    // ⭐ NO `align-self: stretch` SINCE 2026-09-05. It was there to spend the
    // last 2px of a 19px strip on the lane rather than leave coat showing
    // above and below it — a rule that only made sense while the strip WAS
    // the lane's height. The strip is the bar's 31px row now, so the lane
    // sizes to its own content (1px rim + 17px tile + 1px rim = 19px) and
    // the strip's `align-items: center` seats it with a 6px shoulder of coat
    // each side — the identity chip's construction exactly, whose 17px badge
    // pills float the same way in the same row. The tiles do not move a
    // pixel; what changed is what is around them.
    // A SIDE EFFECT WORTH NAMING: the lane's rim no longer DOUBLES on its
    // top and bottom edges (it used to sit under the band's own two grey-6
    // rules). Those two edges stand free in the coat now, so the lane reads
    // as one outlined box for the first time.
    // The lane FILLS the strip since the strip stopped shrink-fitting
    // (2026-09-02): it grows to everything left of the head glyph, and the
    // three tiles take their thirds of that.
    flex: 1 1 auto;
    min-width: 0;
    // (`margin: 0` stood here from 2026-08-30 to 2026-09-26 — the lane ran
    // flush to the strip's edge; see THE BUBBLE at the end of this block.)
    // ⚠ THE 1px OF AIR BECAME THE RIM (2026-08-31, user ask: "add a thin
    // border to the inner rounded border of the inner scroll"). The lane was
    // the ONE place the widget's own two-face law — floor `--grey-4`, rim
    // `--grey-6`, stated at `.stack-list` above — was false: the expanded well
    // has worn that pair since 2026-08-18 and the parked face was paint only,
    // so its rounded right end read as a tone change rather than as a
    // container. Same ink, same floor, one scale down.
    // The strip is ZERO-SUM in 19px, so this is a SUBSTITUTION, not an
    // addition: `border-box` would have taken the rim out of the chip (17 →
    // 15px, the round trip this lane already made once), so the padding pays
    // for it instead — 1px pad → 1px rim top and bottom, 2px pad → 1px rim +
    // 1px pad left and right. Every chip stays at 20×17 on the same pixel, the
    // lane still runs edge to edge of the strip, and the air over a chip is the
    // rim now rather than the padding.
    // The rim DOUBLES on the three flush edges by construction — grey-6 under
    // the band's own grey-6 rules top and bottom, grey-6 beside the strip's
    // grey-5 rim at the left — because the lane is flush on all three. That is
    // the cost of stating the container at this size and it is deliberate:
    // the RIGHT end, the only edge standing free in the coat, is where the
    // line has to draw, and a rounded box cannot be outlined on one edge alone.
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
    padding: 2px 1px;
    // ⭐ THE BUBBLE (2026-09-26, user ask: the lane "is cut to be sticking to
    // their neighbour … help me making all 4 inner borders rounded and adding
    // equally thick padding around the scroll's border. this way the elements
    // are like inside of a bubble"). `--strip-shoulder` (2px, _tokens.scss) of
    // coat on ALL FOUR sides — the lane stood flush against the strip's left
    // edge (the identity section's hairline, one rim over) and against the
    // head glyph, and its vertical 2px was the centring LEFTOVER of the 31px
    // row, not a stated property. The four are one number now, and the row
    // is still zero-sum: 2 + 1 + 2 + 21 + 2 + 1 + 2 = 31, so `align-items:
    // center` has nothing left to split and `--side-item-h` moves WITH the
    // dial (the shell's `overflow: hidden` clips a lane that outgrows it).
    // And all four corners round at the lane's own `--strip-lane-radius`:
    // the free-end-only curve (`0 7 7 0`, 2026-08-30's "rounded corners on
    // the right side only") made sense while the lane's left edge WAS the
    // strip's; a lane with coat on every side is a box, and a box rounds all
    // its corners or none. The rim stops doubling against anything.
    // Horizontally the strip now reads (desktop, at `--stack-w` 240):
    //   1 rim · 19 grip zone · 2 · 195 lane · 2 · 20 head · 1 rim
    // — 25px of lane paid for the handle and the two shoulders.
    // ⭐ ON THE GLASS SINCE 2026-09-30: no well, no rim, no shoulders — the
    // tiles stand straight on the pane, 17px in the rail's 19px interior
    // (21 less the pane's two rims), 1px of glass above and below.
    // ⭐ 2026-11-16 — BETWEEN THE LIPS: the strip is the frieze's 15px inner
    // span now, so the tiles are its 13px interior, flush with the pane's
    // rims (1px of glass a side would leave an 11px tile — too small to letter).
    // ⭐ 12-01 PM — BIGGER, TIGHTER (user ask: "the inner items are slightly
    // bigger, with less padding around and with rounded borders"): the tile
    // is the strip's whole 15px (13 while the strip paid two rims), the
    // lead-in 3 → 1px, the gap between tiles 2 → 1px.
    --side-item-h: 15px;
    --side-item-gap: 1px;
    margin: 0;
    padding: 0 1px;
    background: transparent;
    border: none;
    border-radius: 0;
    overflow-x: auto;
    overflow-y: hidden;
    scrollbar-width: none;
  }
}

// Stack-flavored tints layered ON the shared fused item (SidePanelItem), both
// faces: steps behind you fade, steps ahead read italic-soft, checkpoint
// titles carve coral (expanded only — the parked chip has no title). The "you
// are here" kind-colored bubble / solid inverted chip + the row anatomy live
// in the item itself.
.stack-item.is-past   { opacity: 0.55; }
// ⭐ …but NOT on the header strip (2026-09-30, sixth follow-up: "for the
// icon-only items … make sure they're not translucid either"): on the glass
// a faded pill let the frieze through it. Every parked tile is OPAQUE; the
// expanded list keeps the fade.
.stack-list.is-parked .stack-item.is-past { opacity: 1; }
// A stop reached through a FLOATING WINDOW rather than a page. Marked, not
// recoloured: it is the same element and the same kind tone, and the only
// thing that differs is the door. A dashed rim says "door" without
// inventing a second palette.
.stack-item.is-window :deep(.side-item__btn--rail) { border-style: dashed; }
.stack-item.is-future { color: var(--ink-soft); font-style: italic; }
.stack-item.is-checkpoint :deep(.side-item__title) { color: var(--coral-deep); }

// ── THE PANEL'S HEAD AND ROWS ──────────────────────────────────────────────
// Every row leads with its kind tile at the LEFT, as a parked tile leads with
// its glyph. ⭐ 2026-12-23: the tiles are ROUND (user ask: "make the icons of
// the listed elements round, like the collapsed bar ones") — the strip's 6px
// on a 15px tile is all but a half-circle, which on a square tile is a circle.
// (`--stack-tile-r` 2px squares from 12-01.)
.stack-head__title { justify-content: flex-start; }
.stack-list:not(.is-parked) {
  border-radius: var(--stack-tile-r, 2px);
  :deep(.side-item) { border-radius: var(--stack-tile-r, 2px); }
  :deep(.side-item__btn--inverse) {
    order: -1;
    border-radius: 50%;
    overflow: hidden; // the face is clipped to the tile's own circle
  }
  // The entity's face fills the tile's 24px interior; the tile's rim frames it
  // (EntityAvatar's own 26% curve stands down).
  :deep(.stack-item__face) {
    border-radius: 50%;
    border: none;
    box-shadow: none;
  }
}

// ── ⭐ THE PHONE (2026-09-23, user ask: "put the stack section with a single
// item … since it is gone"). The strip parks at `--strip-phone-w` (41px — the
// pins strip's phone width, _tokens.scss) beside Back on the header rail
// (since 2026-09-30; beside the footer's identity cell before), holding the CURRENT stop alone (`parkedSlots`) as a plain
// glyph tile: the `.is-current` rule above grows that tile into the lettered
// wide face, which has no room here, so it is put back to the tile every
// other stop wears (the solid kind fill still marks it current). The head
// glyph drops to its bare 15px icon like the pins strip's. The expanded panel
// keeps `--stack-w` — it rises over the page, not the bar.
// ⭐ 2026-11-03: TWO STOPS, THE CURRENT ONE LETTERED (see `parkedSlots`) —
// the tile-sized `.is-current` override that stood here is gone, so the
// current stop wears the desktop's wide inline pill. Off the feed (no rails
// to seat between) the strip takes the rail's run from Back to the turned
// planet's column instead of the 45px bubble.
@media (max-width: 600px) {
  // The 11-18 slide and 60% stand down on a phone: the strip keeps its run.
  .stack-window,
  .stack-panel { --stack-frac: 1; translate: none; }
  .stack-window.is-parked {
    left: var(--phone-strip-l);
    width: calc(var(--phone-planet-l) + var(--media-tabs-check-cell) - var(--phone-strip-l));
    max-width: none;
  }
  // ── ⭐ THE PHONE'S STRIP IS A JIGSAW PIECE TOO (2026-12-08, mobile
  // redesign T5 — "EVERY tab and inner element of the header bar wears the
  // puzzle shape"): the desktop railed cut, at both phone seats — four rows,
  // the coin edge, the pads clearing the notch — locked one cell into Forward and
  // one into the planet (⭐ 2026-12-24: its seat is `--phone-strip-l` →
  // `--phone-planet-l`, _components.scss; it does not slide), no width transition.
  .stack-window.is-parked,
  :root.is-feed-railed .stack-window.is-parked {
    transition: none;
    margin-left: 0;
    padding-left: calc(var(--jig-d) + 4px);
    padding-right: calc(var(--jig-d) + 4px);
    border-left-width: 0;
    border-right-width: 0;
    box-shadow: none;
    clip-path: var(--jig-shape-4);

    &::before,
    &::after,
    .stack-jig-edge::before {
      content: '';
      position: absolute;
      z-index: 1;
      inset: 0;
      pointer-events: none;
    }
    &::after { background: var(--grey-7); clip-path: var(--jig-band-4-outer); }
    &::before { background: var(--grey-5); clip-path: var(--jig-band-4-mid); }
    .stack-jig-edge::before { background: rgba(255, 255, 255, 0.75); clip-path: var(--jig-band-4-inner); }
  }
  :root.is-feed-railed .stack-window.is-parked {
    left: var(--phone-strip-l);
    width: calc(var(--phone-planet-l) + var(--media-tabs-check-cell) - var(--phone-strip-l));
  }
  .stack-side-head,
  .stack-window.is-parked .stack-side-head { width: 15px; margin-right: 0; }
  // The pill's ~210px goes to the NAME first: the act and the age give way
  // before a short title is clipped (the shared weights let "Feed" read
  // "Fe…" beside a whole "Opened post m…").
  .stack-list.is-parked :deep(.side-item__rail-lines.is-inline > .side-item__rail-line:first-child) {
    flex-shrink: 0;
    max-width: 62%;
  }
  // ⭐ THE PHONE WINDOW, HANGING (2026-11-03 — _components.scss § THE PHONE
  // WINDOW): open, the panel is the footprint every bar-born window shares
  // on a phone — the feed's span, 90% of the run between the bars — hung
  // from the rail's BOTTOM edge. Green = the whole
  // run, edge to edge, square. `:root.is-feed-railed` restated: the railed
  // seat above outranks a bare class.
  .stack-panel,
  :root.is-feed-railed .stack-panel {
    left: 0;
    right: var(--phone-win-r);
    width: auto;
    max-width: none;
    height: var(--phone-win-h);
    max-height: none;
  }
  .stack-panel.is-max,
  :root.is-feed-railed .stack-panel.is-max {
    right: 0;
    height: var(--phone-avail-h);
    border-left: none;
    border-right: none;
    border-radius: 0;
  }
}
// (The ≤353px stand-down — the FOOTER had no seat for the strip on the
// narrowest phones — retired 2026-09-30 with the move to the header rail.)
</style>
