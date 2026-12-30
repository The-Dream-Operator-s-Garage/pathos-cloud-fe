<!--
  THE DASHBOARD DOCK (2026-08-10) — the 6th window rising from the nav bar.
  Phase 4 of the dashboards plan filled the well: the empty shell became the
  DASHBOARD SURFACE — tabs across the top, a 2×N grid of cells inside.

  IT WAS A FLYOUT FOR ONE PASS. The first ask was for a panel "following the
  very same aesthetic as the current flyout skeleton viewer", and it was built
  as a second floating box in the feed's right-hand slot; the second ask moved
  it: "make it rise from the bottom, like the other creative expanded versions
  to create stuff that are attached to the footer nav bar". So the two halves
  come from two places, which is exactly what the dock chrome's dials are for:

    · the FOOTPRINT and the BEHAVIOUR are `.dock-window--creation`'s — right
      half of the screen, daylight off the crown strip and the side column,
      bottom edge WELDED to the nav bar's top edge, both top corners rounded,
      maximize to the screen's left edge, full width under 600px, and a
      minitab on the footer strip to park on;
    · the LINES, THE WELL AND THE INK are the FLYOUT FAMILY's —
      `.dock-window--dashboard` points the `--dock-*` dials at the greys that
      box is drawn in (`--grey-4` lines and well, `--grey-5` strong edge,
      brown-8/brown-4 head ink), the same seam chat uses to go lime.
      ⚠ THE COAT IS NO LONGER AMONG THEM (2026-08-26, user ask: the
      dashboards, chat, post, skeletons, labels and uploads windows should all
      be light-cream "with the same veil/effect as the footer navigation bar
      so the windows match the exact same bar color"). This rule declared
      `--dock-coat: var(--grey-3)`; it declares nothing of the sort now and
      inherits `--plaque-coat` from the footprint, so the board's SHEET comes
      from the bar and only its lines come from the flyout. Do not restate the
      dial here to "complete the set" — `fsck --static`'s `dock-coat` witness
      fails on a second declaration anywhere. Inside it, the family's own two pieces:
      a `slim` FriezeBar on a `--grey-9` base and the sunk, bevelled
      `.flyout-window__well`.

  So it reads as the skeleton viewer's sibling while behaving as the maker's.

  TABS (phase 4): one `.dock-tab` per open dashboard (the maker's strip,
  persisted in stores/dashboard.js under pathos_dashboard_tabs) plus the
  GHOST tab (`.dock-tab--new`, `sym_o_dashboard_customize` — Material
  SYMBOLS: an unmatched ligature renders as the literal word) which MINTS an
  empty dashboard (POST /api/dashboards) and opens it in edit mode. The boot
  read is `GET /api/dashboards?ensure=1` — the default USER_HOME exists by
  the time the list answers, and a tabless window opens it.

  EDIT MODE: the pencil at the strip's right end (or arriving from the ghost
  tab) flips `isEditing` → the window EXPANDS via `.is-edit`
  (css/_components.scss): SCREEN EDGE TO SCREEN EDGE, the whole span between
  the crown strip and the nav bar — a board being arranged wants the whole
  desk. Since 2026-08-12 that includes the rail column it used to leave
  (`--dock-right`): the board runs UNDER the left drawer and the right side
  bars, which is possible precisely because z is UNCHANGED (dock band 3010+,
  drawer 3120 / rails 3100+ / minitabs 3045 / bar 3110 — never raise a
  surface over the chrome).

  MAXIMIZE (the green light) is the OTHER extended board, and since 2026-08-12
  it is the desk drawn to the chrome instead of under it: flush beneath the
  thin header, left edge on the drawer's mini column, right edge on the
  stack/pins column, bottom still welded to the bar. Two answers to one
  question, kept apart by `:not(.is-edit)` — see the rule in
  css/_components.scss, where all this window's geometry lives.
-->
<template>
  <transition name="dock-slide">
    <section data-obs="dock.dashboard"
      v-if="store.isOpen && !store.isMinimized"
      class="dashboard-dock dock-window dock-window--creation dock-window--dashboard"
      :class="{ 'is-max': store.isMaximized, 'is-edit': store.isEditing }"
      :data-dock-key="'dashboard'"
      :style="{ zIndex: windows.zOf('dashboard'), '--dock-right': windows.dockRight + 'px', ...windows.winDragStyle('dashboard') }"
    >
      <header class="dock-bar">
        <div class="traffic">
          <button data-obs="dock.dashboard.close" type="button" class="traffic__dot traffic__dot--red"
            :title="$t('common.action.close')" @click="store.close()">
            <q-icon name="close" />
          </button>
          <button data-obs="dock.dashboard.minimize" type="button" class="traffic__dot traffic__dot--yellow"
            :title="$t('dashboard.dock.minimize')" @click="store.minimize()">
            <q-icon name="remove" />
          </button>
          <button data-obs="dock.dashboard.maximize" type="button" class="traffic__dot traffic__dot--green"
            :title="store.isMaximized ? $t('common.window.restoreSize') : $t('common.window.maximize')"
            @click="store.toggleMaximize()">
            <q-icon :name="store.isMaximized ? 'close_fullscreen' : 'open_in_full'" />
          </button>
        </div>
        <!-- The same mark the nav bar's button wears, so the button and the
             window it opens are one object seen twice. Material SYMBOLS
             (`sym_o_`) — see specs/gotchas.md on unmatched ligatures. -->
        <q-icon name="sym_o_empty_dashboard" size="14px" class="dock-bar__icon" />
        <span class="dock-bar__title nasalization">{{ $t('dashboard.dock.head') }}</span>
        <span class="dock-bar__meta mono">{{ meta }}</span>
      </header>

      <!-- The flyout family's band, on its `--grey-9` base: dark where the
           bar's default plate is light, so the motif inverts and the brown
           waves read as the light ON a dark strip. -->
      <FriezeChecker :rows="2" class="flyout-window__frieze" />

      <!-- The tab strip: one tab per open board, the ghost mints a new one,
           the pencil flips edit mode for the open board. -->
      <nav class="dock-tabs dashboard-dock__tabs">
        <!-- In edit mode every tab is ALSO a drag source (phase 5): drop
             one onto a canvas slot and that board fills the pane. The
             payload is the house MIME, the board's own address. -->
        <button
          v-for="t in store.tabs"
          :key="t.id"
          type="button"
          class="dock-tab"
          :class="{ 'is-active': t.id === store.activeId }"
          :draggable="store.isEditing && !!t.path"
          @dragstart="onTabDragStart(t, $event)"
          @click="store.select(t.id)"
        >
          <q-icon name="sym_o_empty_dashboard" size="12px" class="dock-tab__icon" />
          <span class="dock-tab__label">{{ t.name || $t('dashboard.untitled') }}</span>
          <span class="dock-tab__x" :title="$t('dashboard.dock.closeTab')" @click.stop="store.closeTab(t.id)">
            <q-icon name="close" size="10px" />
          </span>
        </button>
        <!-- ⭐ phase 9 (2026-10-19): the ghost tab no longer mints an EMPTY
             board — a dashboard needs its first element — it opens THE
             COMPOSER in the well (name · template · the first slot or the
             template's components), which mints on Create and lands the
             new board's tab in edit mode. -->
        <button
          type="button"
          class="dock-tab dock-tab--new"
          :class="{ 'is-active': composing }"
          :title="$t('dashboard.dock.newBoard')"
          @click="composing = !composing"
        >
          <q-icon name="sym_o_dashboard_customize" size="14px" />
        </button>
        <!-- THE BOARDS PICKER's toggle (2026-08-11, the missing list):
             tabs are this device's memory, not your boards — this button
             opens the band below listing what you actually OWN (listMine,
             the acting entity). Born of a real miss: the Ramona campaign
             existed server-side while a phone's strip only knew its old
             tabs. The band lives OUTSIDE this nav: the strip is an
             overflow-x scroll container and clips any dropdown positioned
             out of it (the first cut proved it — desktop and phone both
             showed nothing). -->
        <button
          type="button"
          class="dock-tab dock-tab--new"
          :class="{ 'is-active': boardsOpen }"
          :title="$t('dashboard.dock.yourBoards')"
          @click="toggleBoards"
        >
          <q-icon name="apps" size="14px" />
        </button>
        <q-space />
        <button
          v-if="store.activeTab && store.activeTab.path"
          type="button"
          class="dashboard-dock__edit"
          :title="$t('dashboard.dock.share')"
          @click="shareOpen = true"
        >
          <q-icon name="ios_share" size="13px" />
        </button>
        <button
          v-if="store.activeTab"
          type="button"
          class="dashboard-dock__edit"
          :class="{ 'is-on': store.isEditing }"
          :title="store.isEditing ? $t('dashboard.dock.arrangeDone') : $t('dashboard.dock.arrange')"
          @click="store.setEditing(!store.isEditing)"
        >
          <q-icon :name="store.isEditing ? 'done' : 'edit'" size="13px" />
        </button>
      </nav>

      <!-- The boards band — in flow between the strip and the agent row
           (never a floating dropdown here: the strip clips, and a band is
           what a phone wants anyway). -->
      <div v-if="boardsOpen" class="dashboard-dock__boards-band">
        <div v-if="boardsLoading" class="dashboard-dock__boards-line"><q-spinner size="12px" /></div>
        <div v-else-if="!boards.length" class="dashboard-dock__boards-line">{{ $t('dashboard.dock.noBoards') }}</div>
        <button
          v-for="b in boards"
          :key="b.id"
          type="button"
          class="dashboard-dock__boards-row"
          @click="openBoard(b)"
        >
          <q-icon name="sym_o_empty_dashboard" size="12px" />
          <span class="dashboard-dock__boards-name">{{ b.name || $t('dashboard.untitled') }}</span>
          <span class="dashboard-dock__boards-tmpl mono">{{ b.template?.name || '' }}</span>
          <span class="dashboard-dock__boards-id mono">#{{ b.id }}</span>
        </button>
      </div>

      <!-- The agent seat (phase 7): Cuentista's row between the strip and
           the well — collapsed one-liner ⇄ the pair-chat thread. Asks
           grant the open board + its shown items to the seat. -->
      <CuentistaRow
        v-if="store.activeTab"
        :dashboard-ref="store.activeTab.path || ''"
        :item-refs="gridItemRefs"
        @applied="gridEl?.load()"
      />

      <!-- THE WELL mounts THE BOARD (phase 9) — the same DashboardBoard the
           card's pit and the mini's body mount: one tree, split anywhere,
           dividers with grips, any element in a slot. The composer takes
           the well while a board is being minted. -->
      <div class="flyout-window__well dashboard-dock__well" :class="{ 'is-composing': composing }">
        <DashboardComposer v-if="composing" @created="onCreated" @cancel="composing = false" />
        <DashboardBoard
          v-else-if="store.activeTab"
          ref="gridEl"
          :dashboard-id="store.activeTab.skeletonId"
          :editing="store.isEditing"
          @resolved="onResolved"
          @items="gridItemRefs = $event"
          @cannot-write="store.setEditing(false)"
        />
      </div>

      <!-- Share = grant + send, through the chat's own machinery (the
           picker owns the whole flow — see ConversationPicker). -->
      <ConversationPicker v-model="shareOpen" :share-ref="store.activeTab?.path || ''" />
    </section>
  </transition>
</template>

<script>
import { defineComponent, ref, computed, watch } from 'vue'
import { provideRenderDepth, DEPTH_DEFAULT } from 'src/composables/useRenderDepth'
import FriezeChecker from 'src/components/layout/FriezeChecker.vue'
import DashboardBoard from 'src/components/dashboard/DashboardBoard.vue'
import DashboardComposer from 'src/components/dashboard/DashboardComposer.vue'
import ConversationPicker from 'src/components/chat/ConversationPicker.vue'
import CuentistaRow from 'src/components/dashboard/CuentistaRow.vue'
import { useDashboardStore } from 'src/stores/dashboard'
import { useWindowsStore } from 'src/stores/windows'
import { dashboardService } from 'src/services/dashboard.service'
import { t } from 'src/i18n'

export default defineComponent({
  name: 'DashboardDock',
  components: { FriezeChecker, DashboardBoard, DashboardComposer, ConversationPicker, CuentistaRow },
  setup () {
    const store = useDashboardStore()
    const windows = useWindowsStore()
    // The desk states the depth dial (the card family's default): a board
    // in a slot draws its minis, a board in THAT draws pills.
    provideRenderDepth(ref(DEPTH_DEFAULT))
    const composing = ref(false)
    const shareOpen = ref(false)
    const gridEl = ref(null)
    const gridItemRefs = ref([])

    // Boot: the ensure=1 list mints the default USER_HOME server-side; a
    // window with no tabs opens the first board. Fired every time the
    // window OPENS with nothing to show, not just on mount — the tabs are
    // persisted, so this normally runs once per fresh browser.
    const boot = async () => {
      if (store.tabs.length) return
      try {
        const r = await dashboardService.listMine({ ensure: true })
        if (!r.success || !r.dashboards?.length) return
        // The HOME board fronts a fresh window; newest-first otherwise.
        const first = r.dashboards.find(d => d.template?.name === 'USER_HOME') || r.dashboards[0]
        store.openTab({ skeletonId: first.id, name: first.name, path: first.path })
      } catch (_) { /* the empty well states it honestly */ }
    }
    watch(() => store.isOpen && !store.isMinimized, (v) => { if (v) boot() }, { immediate: true })

    // ── the boards picker (the list tabs are not) ──────────────────
    const boardsOpen = ref(false)
    const boardsLoading = ref(false)
    const boards = ref([])
    const toggleBoards = async () => {
      boardsOpen.value = !boardsOpen.value
      if (!boardsOpen.value) return
      boardsLoading.value = true
      try {
        const r = await dashboardService.listMine()
        boards.value = r.success ? (r.dashboards || []) : []
      } catch (_) { boards.value = [] }
      boardsLoading.value = false
    }
    const openBoard = (b) => {
      store.openTab({ skeletonId: b.id, name: b.name, path: b.path })
      boardsOpen.value = false
    }

    // The composer minted a board: open its tab and arrive in edit mode —
    // a fresh board exists to be arranged.
    const onCreated = (d) => {
      composing.value = false
      store.openTab({ skeletonId: d.id, name: d.name, path: d.path })
      store.setEditing(true)
    }

    // The grid resolved the board — name the tab after it (covers renames
    // landing server-side and the boot tab's stale copy) and teach it its
    // address (the drag payload).
    const onResolved = (d) => {
      if (store.activeTab && d?.id === store.activeTab.skeletonId) {
        store.nameTab(store.activeTab.id, d.name, d.path || null)
      }
    }

    // The dock's tabs are canvas drag sources in edit mode.
    const onTabDragStart = (t, e) => {
      if (!store.isEditing || !t.path) return
      e.dataTransfer.effectAllowed = 'copy'
      e.dataTransfer.setData('application/x-pathos-ref', JSON.stringify({
        kind: 'skeletons', address: t.path, primary: t.name || ''
      }))
    }

    const meta = computed(() => {
      if (!store.activeTab) return t('dashboard.dock.empty')
      return '#' + store.activeTab.skeletonId
    })

    return {
      store,
      windows,
      composing,
      shareOpen,
      gridEl,
      gridItemRefs,
      boardsOpen,
      boardsLoading,
      boards,
      toggleBoards,
      openBoard,
      onCreated,
      onResolved,
      onTabDragStart,
      meta
    }
  }
})
</script>

<style lang="scss" scoped>
// The shell, the weld and the maximize are `.dock-window--creation`'s, the
// coat is `.dock-window--dashboard`'s six dials, and the band and well are
// the flyout family's two named pieces — all in css/_components.scss (the
// `.is-edit` expansion lives there too, beside the geometry it overrides).
// What belongs HERE is what the window CONTAINS: the strip's grey skin and
// the well's interior contract.

// The well is the dock's body: it takes the whole box under the strip and
// scrolls as ONE surface (the grid inside publishes per-cell ceilings, so
// cells stay tiles and the board is the thing that scrolls).
.dashboard-dock__well {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;

  // The family well is a flex ROW (`.flyout-window__well`), so its one
  // child must GROW or it sizes to content — the same contract
  // `.element-flyout__generic` states in the sibling box. Without it the
  // split canvas measured 393px inside a 1382px well.
  :deep(.dash-board) {
    flex: 1 1 auto;
    min-width: 0;
    align-self: stretch;
  }

  // While the composer stands the well scrolls it; a board never scrolls
  // the well (its slots scroll themselves).
  &.is-composing { overflow-y: auto; }
  &:not(.is-composing) { overflow: hidden; }

  // ⭐ 2026-10-20 — A BOARD RUNS TO THE WELL'S RIM (user ask: no ghost
  // space round the minis): the family well's 8px inset comes off while it
  // holds a board, and the well states its rim for the board — the 1px
  // `--grey-5` line its two lit walls draw (`.flyout-window__well`) is the
  // dividers' colour and width, its INNER corners (`--radius-md` less the
  // line) the corners a corner slot's mini turns with.
  &:not(.is-composing) {
    padding: 0;
    --dash-rule: var(--grey-5, #bdbdbd);
    --dash-rule-w: 1px;
    --dash-r-tl: calc(var(--radius-md) - 1px);
    --dash-r-tr: calc(var(--radius-md) - 1px);
    --dash-r-br: calc(var(--radius-md) - 1px);
    --dash-r-bl: calc(var(--radius-md) - 1px);
  }
}

// ── THE EXTENDED BOARD'S WELL IS A PAGE, NOT A PANE (2026-08-12, user ask:
// "remove its padding from the top and add a little padding on the left so it
// starts drawing horizontally the same way as the public feed container";
// "remove its rounded corners") ────────────────────────────────────────────
// The family well is drawn as a small sunken pane — `margin: 8px 6px 6px`,
// `padding: 8px`, `--radius-md` corners — which is right at flyout size and
// wrong at desk size: at full screen those insets read as a box floating in a
// box, and the corners round nothing (the window they sit in is square-cut on
// all four sides in `.is-edit`). So in edit mode the well stops being a pane:
// square, flush to the top, and inset on ONE side only.
//
.dashboard-dock.is-edit .dashboard-dock__well {
  margin-top: 0;
  padding-top: 0;
  border-radius: 0;
  // …and so are the corners a board inside turns with.
  --dash-r-tl: 0px;
  --dash-r-tr: 0px;
  --dash-r-br: 0px;
  --dash-r-bl: 0px;
}

// ── AND THE LEFT INSET RIDES THE WINDOW, NOT THE WELL (same ask) ──────────
// It is stated on the DOCK so the whole board starts on one line — the strip
// above the well is chrome the drawer was eating too: the tab row, the
// Cuentista bar, and TWO OF THE THREE TRAFFIC LIGHTS. The cluster is
// `position: absolute; left: 8px` inside `.dock-bar`, so at full-bleed the
// close and minimize dots sat at x 8…21 and 25…38, i.e. under a 42px drawer
// rail — the same class of bug the feed column's gap made of the nav bar's
// burger the same day (specs/gotchas.md). Padding the well alone would have
// left them buried.
//
// PADDING, not margin: the earlier full-bleed ask is intact — the board's
// SURFACE still runs to both screen edges and passes UNDER the drawer and the
// rails (that is why the box is `left: 0; right: 0` at a z below all of them);
// only its CONTENT clears them. What shows in the inset strip is the dock's
// own coat, which is exactly what the feed shows to the left of its column:
// the page beneath it.
//
// THE NUMBER IS THE FEED COLUMN'S OWN LEFT EDGE, arrived at the way the feed
// arrives at it, so the two surfaces start on one line. The feed's edge is
// `q-page-container`'s left pad (the drawer, when it stands) plus
// `.feed-container`'s `margin-left: 2.5%` measured off a TRACK that is the
// window less the drawer and less the right rail reserve. This dock is FIXED
// and full-bleed, so it states both terms itself: `--dock-rail-w` for the
// drawer's mini column and `--dock-right` (inline, off `windows.dockRight`)
// for the reserve. Hence two blocks, because the drawer is only a standing
// rail from 1024px — Quasar's `show-if-above` breakpoint. Below it the drawer
// is a closed overlay, the page pads nothing, and the feed's own edge is just
// the 2.5%; the dock follows it there rather than clearing a rail that is not
// on screen. Measured at 1440×900: dock content x 76 = `.feed-container`'s x
// to the pixel, traffic lights at 84, well flush under the strip.
//
// ⚠ NOT under 601px: the phone's `.is-edit` restatement keeps the mobile
// dock's own gap daylight on both sides (css/_components.scss), there is no
// rail reserve down there (`windows.isMobile` zeroes it), and 2.5% of a 390px
// window on top of the gap would be inset for its own sake.
// ── AND THE RIGHT SIDE HAD THE SAME BURIED-CHROME BUG (2026-08-12, found by
// the driver, not by eye) ─────────────────────────────────────────────────
// The left inset went in for the traffic lights; the strip's OTHER end has
// controls too — share and, at the very end, the PENCIL that leaves edit
// mode. Full-bleed put them at x 1400+ under the parked stack rail (3100 over
// this band), and Playwright reported it the way a user never could: 58
// retries of "…from <section class='stack-window'> subtree intercepts pointer
// events" while clicking "Done arranging". Edit mode was a room whose door
// handle was on the other side of the wall.
//
// So the board pads for the rail column exactly as it pads for the drawer —
// `--dock-right`, the same reserve `q-page-container` pads by, which is what
// makes this a PAGE. Padding again, not margin: the surface still runs to
// both screen edges under the chrome; only the content stops at it.
@media (min-width: 601px) {
  .dashboard-dock.is-edit {
    padding-left: calc((100vw - var(--dock-right, 0px)) * 0.025);
    padding-right: var(--dock-right, 0px);
  }
}

// ⚠ THE ≥1024px LEFT-INSET RESTATEMENT IS GONE (2026-08-31): it added
// `--dock-rail-w` to the padding because from 1024px the drawer stood as a
// mini rail and the feed's own left edge included Quasar's drawer pad. The
// drawer is hidden now (user ask), q-page-container pads nothing on the
// left at any width, and the 601px block above IS the feed's edge formula
// everywhere. Resurrect this with the drawer if the drawer comes back.

// The strip sits on the plaque between the frieze band and the well — the
// mobile dock-tab skin (well-toned tabs in rule-colored rims) is right for
// this window on every screen, its dials being the grey family already.
.dashboard-dock__tabs {
  border-bottom: 1px solid var(--dock-rule);
  align-items: center;

  .dock-tab {
    background: var(--dock-well, var(--grey-4));
    border-color: var(--dock-rule);
    color: var(--dock-ink, var(--brown-8));

    &:hover { background: var(--dock-coat); }
    &.is-active {
      background: var(--paper-card);
      border-color: var(--dock-rule-strong, var(--grey-5));
    }
  }
}

// The boards band — what you OWN, in flow under the strip (tabs are the
// device's memory; this is the server's). Never a floating dropdown: the
// strip is an overflow-x scroll container and clips one.
.dashboard-dock__boards-band {
  flex-shrink: 0;
  max-height: 240px;
  overflow-y: auto;
  background: #fff;
  border-bottom: 1px solid var(--dock-rule-strong, var(--grey-5));
}

.dashboard-dock__boards-line {
  padding: 8px 10px;
  font-size: 0.72em;
  font-style: italic;
  color: var(--dock-ink-mute, var(--brown-4));
}

.dashboard-dock__boards-row {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  padding: 6px 10px;
  border: none;
  border-bottom: 1px solid var(--grey-3, #eee);
  background: none;
  cursor: pointer;
  text-align: left;
  font: inherit;
  font-size: 0.76em;
  color: var(--dock-ink, var(--brown-8));

  &:last-child { border-bottom: none; }
  &:hover { background: rgba(0, 184, 212, 0.07); }
}

.dashboard-dock__boards-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dashboard-dock__boards-tmpl {
  flex-shrink: 0;
  font-size: 0.82em;
  color: var(--dock-ink-mute, var(--brown-4));
}

.dashboard-dock__boards-id {
  flex-shrink: 0;
  font-size: 0.82em;
  color: var(--dock-ink-mute, var(--brown-4));
}

.dashboard-dock__edit {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  margin-bottom: 3px;
  border: 1px solid var(--dock-rule-strong, var(--grey-5));
  border-radius: 6px;
  background: none;
  color: var(--dock-ink-mute, var(--brown-4));
  cursor: pointer;
  flex-shrink: 0;

  &:hover { color: var(--dock-ink, var(--brown-8)); border-color: var(--dock-ink-mute, var(--brown-4)); }
  &.is-on {
    background: var(--paper-card);
    color: #00829c;
    border-color: #00829c;
  }
}
</style>
