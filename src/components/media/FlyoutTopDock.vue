<template>
  <!-- ── THE TOP DOCK'S BUTTONS (2026-11-03, user ask: "it has like a button
       of the same color as the flyout window with the same title you would
       put on the minimized flyout tab, but also with a drag icon that lets
       me drag the item across the top nav bar horizontally … When
       minimized, we see the draggable button on the top header bar instead
       of the tab below") ─────────────────────────────────────────────────
       One button per window DOCKED to the rail (stores/flyoutViewers
       `dockedViewers`, composables/useTopDock), standing ON the rail's face
       over its window's centre. It wears the window's coat (`--grey-4`, its
       `--grey-6` rim) and the parked tab's lettering — the same glyph and
       name the tab row would draw (`describe`'s label/icon, the mediaKind
       fallbacks) — led by a drag grip.
       · PRESS (no travel) toggles the window: expanded ⇄ parked. Parked,
         the button IS the window's tab — the row below never draws one.
       · DRAG (past 3px, from anywhere on the button; the grip says so)
         slides it along the rail — horizontally only — carrying the window.
       · ←/→ walk it 8px (40 with Shift); Enter / Space toggle.
       Both postures sit BETWEEN THE LIPS (2026-11-16): inside the frieze's
       two rules, 15px, the rail's lips drawn over them. PARKED, a plate in
       the frieze (all four corners round); OPEN, a tab standing on the
       frieze's bottom rule — no bottom rim, top corners round only — over
       its window hung from the bottom lip.
       z 3135: over the rail (3125) and the parked stack strip (3130), under
       every flyout (3140+) — a free window dragged across the bar covers
       these buttons as it covers the bar — and under the lips (3700).
       Desktop only (nothing docks on a phone). -->
  <div v-if="docks.length" class="flyout-top-dock" role="toolbar" :aria-label="$t('media.dock.name')">
    <button
      v-for="d in docks"
      :key="d.id"
      type="button"
      class="flyout-top-dock__btn nasalization"
      :class="{ 'is-open': d.open, 'is-dragging': dragId === d.id, 'is-snapped': !!snapW[d.id] }"
      :data-id="d.id"
      :data-w="snapW[d.id] || null"
      :style="placeOf(d)"
      :title="$t(d.open ? 'media.dock.park' : 'media.dock.open', { name: d.name })"
      :aria-expanded="d.open ? 'true' : 'false'"
      @pointerdown="down($event, d)"
      @pointermove="move"
      @pointerup="up"
      @pointercancel="cancel"
      @keydown="key($event, d)"
    >
      <span class="flyout-top-dock__edge" aria-hidden="true" />
      <q-icon name="drag_indicator" size="13px" class="flyout-top-dock__grip" />
      <q-icon :name="d.icon" size="12px" class="flyout-top-dock__glyph" />
      <span class="flyout-top-dock__name">{{ d.name }}</span>
    </button>
  </div>
</template>

<script>
import { defineComponent, computed, ref, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useFlyoutViewersStore } from 'src/stores/flyoutViewers'
import { iconForTarget, titleOfTarget } from 'src/utils/mediaKind'
import { windowName } from 'src/utils/savedName'
import { windowInk } from 'src/utils/kinds'
import { dockedRectOf, clampDockX, measureDock } from 'src/composables/useTopDock'
import { beginHeaderMove, dockCap, quietHeader, settleHeader, settleHeaderSoon } from 'src/utils/headerMagnets'
import { seamHeld, seamRails } from 'src/composables/useSeamAnchor'

// Travel before a press becomes a drag — under it, the press is a toggle.
const DRAG_PX = 3

export default defineComponent({
  name: 'FlyoutTopDock',
  setup () {
    const store = useFlyoutViewersStore()

    const docks = computed(() => store.dockedViewers.map((v) => {
      const r = dockedRectOf(v)
      return {
        id: v.id,
        open: !v.minimized,
        cx: r.x + r.w / 2 + (v.dockOff || 0), // the button's centre: its window's, plus what the viewport's edge kept the window from following
        w: r.w,
        x: r.x,
        icon: v.icon || iconForTarget(v.target),
        name: windowName(v) || titleOfTarget(v.target),
        ink: windowInk(v.sig) // T3 (2026-12-08): its window's header ink
      }
    }))

    // A window just attached (or a reload brought one back docked) — the
    // rail and the side viewer may have moved since the last measure.
    watch(() => docks.value.length, () => { nextTick(measureDock) })

    // ── ⭐ THE JIGSAW PLACE (2026-12-05 — _tokens.scss `--jig-shape-4`, the
    // asks there): each button is a whole number of board cells wide and its
    // left edge stands on a board column line, so its square-wave sides match
    // the checker around it and two buttons brought side by side lock tooth
    // into notch. The board is anchored at its right edge (MediaTabsBar
    // `.media-tabs__checker`), so the grid is counted from there. The width
    // is the content's, measured (grip + glyph + gaps + the name's full
    // `scrollWidth` + the snapped pads), rounded UP to the cell, capped at the old 200px
    // ceiling rounded DOWN; the left is the window's centre less half that,
    // rounded to the nearest column — a slide moves in whole cells. Until a
    // button is measured it stands centred as before (`translateX(-50%)`).
    const cellPx = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--media-tabs-check-cell')) || 5
    const boardR = ref(0)
    const readBoard = () => {
      const b = document.querySelector('.media-tabs__checker')
      boardR.value = b ? b.getBoundingClientRect().right : document.documentElement.clientWidth
    }
    const snapW = ref({})
    const snapDocks = () => {
      readBoard()
      const c = cellPx()
      const cap = Math.floor(200 / c) * c
      const out = {}
      document.querySelectorAll('.flyout-top-dock__btn').forEach((b) => {
        const cs = getComputedStyle(b)
        const gap = parseFloat(cs.columnGap) || 0
        const kids = [...b.children].filter((k) => !k.classList.contains('flyout-top-dock__edge')) // the edge is absolute: no width in the row
        const name = b.querySelector('.flyout-top-dock__name')
        const w = kids.reduce((sum, k) => sum + (k === name ? k.scrollWidth : k.offsetWidth), 0) +
          gap * Math.max(0, kids.length - 1) + 2 * (c + 4) // the SNAPPED pads (`--jig-d` + 4px a side: the notch + the 3px coin edge + 1), not the ones it wears before
        out[b.dataset.id] = Math.min(cap, Math.ceil((w + 1) / c) * c) // +1: scrollWidth rounds, a sub-pixel short of the text draws an ellipsis
      })
      snapW.value = out
    }
    const placeOf = (d) => {
      const c = cellPx()
      const w = Math.min(snapW.value[d.id] || 0, Math.floor(dockCap.value / c) * c) // THE SQUEEZE (utils/headerMagnets)
      const ink = d.ink ? { '--dock-btn-ink': d.ink } : null
      if (!w || !boardR.value) return { left: d.cx + 'px', ...ink }
      const left = boardR.value - Math.round((boardR.value - (d.cx - w / 2)) / c) * c
      return { left: left + 'px', width: w + 'px', ...ink }
    }
    // ⭐ 2026-12-09 — NEVER ON EACH OTHER: a window docked where another's
    // button stands (or on Back, Forward, the planet), a button that grew
    // with its name, a resize — the header row is settled once the buttons
    // are measured (utils/headerMagnets `settleHeader`: off the fences, off
    // each other, the windows riding their buttons).
    const snapAndSettle = () => {
      const fresh = 1200 - (performance.now() - store.restoredAt)
      if (store.restoredAt && fresh > 0) quietHeader(fresh) // a row the reload just put back
      snapDocks()
      settleHeaderSoon()
    }
    watch(() => docks.value.map((d) => d.id + '|' + d.name + '|' + d.open).join(','), () => { nextTick(snapAndSettle) })
    // a docked window placed or resized by anything but a drag (its button
    // follows its centre) — a no-op while the row is already legal
    watch(() => docks.value.map((d) => d.x + '|' + d.w).join(','), () => settleHeaderSoon())
    const onResize = () => { readBoard(); settleHeaderSoon(250) }
    // ⭐ 2026-12-23 — THE FEED MOVES THE FENCES: Back, Forward, the grips and
    // the planet stand on the feed's rails, so dragging the feed drives them
    // along the bar into buttons that stand still. While it is held the row
    // is settled each frame (after MediaTabsBar has laid the fences on the
    // grid), so they push; any other move of the rails — a page change, a
    // dock opening, the feed's own transition — is settled at its end.
    let railRaf = 0
    watch(seamRails, () => {
      if (seamHeld.value && !railRaf) railRaf = requestAnimationFrame(() => { railRaf = 0; settleHeader() })
      settleHeaderSoon(360)
    })
    onBeforeUnmount(() => cancelAnimationFrame(railRaf))
    onMounted(() => {
      window.addEventListener('resize', onResize)
      nextTick(snapAndSettle)
      document.fonts?.ready?.then(snapAndSettle) // the name's width is the webfont's
    })
    onBeforeUnmount(() => window.removeEventListener('resize', onResize))

    // ── the press: toggle or slide ──────────────────────────────────
    const dragId = ref(null)
    let g = null // { id, pid, x0, base, w, moved, magnet }

    const down = (e, d) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return
      g = { id: d.id, pid: e.pointerId, x0: e.clientX, base: d.x, w: d.w, moved: false }
      try { e.currentTarget.setPointerCapture(e.pointerId) } catch (_) { /* best-effort */ }
      if (d.open) store.focus(d.id)
      e.preventDefault()
    }
    const move = (e) => {
      if (!g || e.pointerId !== g.pid) return
      const dx = e.clientX - g.x0
      if (!g.moved && Math.abs(dx) <= DRAG_PX) return
      if (!g.moved) {
        g.moved = true
        dragId.value = g.id
        document.body.style.userSelect = 'none'
        document.body.style.cursor = 'grabbing'
        // ⭐ T5 (2026-12-08): a snapped button is a puzzle piece of the rail —
        // it steps a board cell at a time, snaps onto a neighbour (another
        // button, the parked stack strip) brought within three cells, slides
        // INTO a joint pushing both sides out, and never overlaps one
        // (utils/headerMagnets over utils/puzzleMagnets). Its window rides
        // along as before; a pushed button's window rides with IT.
        g.magnet = beginHeaderMove('dock:' + g.id)
      }
      if (g.magnet) { g.magnet.moveBy(dx); return }
      const v = store.byId(g.id)
      if (!v || !v.rect) return
      store.setRect(v.id, { ...v.rect, x: clampDockX(g.base + dx, g.w) })
    }
    const finish = () => {
      if (g && g.magnet) g.magnet.end()
      else if (g && g.moved) settleHeaderSoon() // a free slide (an unmeasured button) ends on legal ground too
      g = null
      dragId.value = null
      document.body.style.userSelect = ''
      document.body.style.cursor = ''
    }
    const toggle = (id) => {
      const v = store.byId(id)
      if (!v) return
      if (v.minimized) store.restore(id)
      else store.minimize(id)
    }
    const up = (e) => {
      if (!g || e.pointerId !== g.pid) return
      const { id, moved } = g
      finish()
      if (!moved) toggle(id)
    }
    const cancel = (e) => {
      if (!g || e.pointerId !== g.pid) return
      finish()
    }
    onBeforeUnmount(finish)

    const key = (e, d) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        toggle(d.id)
        return
      }
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      e.preventDefault()
      const v = store.byId(d.id)
      if (!v || !v.rect) return
      // ⭐ 2026-12-09: the keys walk the piece through the magnets too (one
      // board cell, eight with Shift) — bundle, fences, pushes and all.
      const m = snapW.value[d.id] ? beginHeaderMove('dock:' + d.id, { magnet: 0 }) : null
      if (m) {
        m.moveBy((e.shiftKey ? 8 : 1) * cellPx() * (e.key === 'ArrowLeft' ? -1 : 1))
        m.end()
        return
      }
      const step = (e.shiftKey ? 40 : 8) * (e.key === 'ArrowLeft' ? -1 : 1)
      store.setRect(v.id, { ...v.rect, x: clampDockX(d.x + step, d.w) })
    }

    return { docks, dragId, snapW, placeOf, down, move, up, cancel, key }
  }
})
</script>

<style lang="scss" scoped>
// No box of its own — every button is position: fixed on the rail.
.flyout-top-dock {
  display: contents;
}

.flyout-top-dock__btn {
  // ⭐ 2026-11-16 — BETWEEN THE LIPS (user ask: "make sure they're sticking
  // inside the friezebar, between the lips and not overlaying on top of
  // them"): the frieze's inner box — under its top rule, over its bottom
  // rule — 15px. The rail's lips ride OVER the button now (MediaTabsBar
  // `.rail-lips`, z 3700). Until then the button ran from the lead down to
  // the rim (open: through it), covering the frieze's rules and the lower lip.
  --dock-btn-top: calc(var(--header-y, 0px) + var(--media-tabs-lead, 2px) + 1px);
  --dock-btn-r: 5px;
  position: fixed;
  z-index: 3135; // over the rail (3125) + the parked stack strip (3130), under every flyout (3140+) and the lips (3700)
  top: var(--dock-btn-top);
  height: calc(var(--media-tabs-frieze-h, 17px) - 2px);
  transform: translateX(-50%); // `left` is the window's centre
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  max-width: 200px;
  padding: 0 9px 0 3px;
  border: 1px solid var(--grey-6, #9e9e9e); // the window's own rim
  border-radius: var(--dock-btn-r);
  background: var(--plaque-flat, #f8f2e4); // ⭐ 2026-12-08: the rail lips' cream (user ask: every header item the lips' colour) — the window's own `--grey-4` coat until then
  // ⭐ THE WINDOW'S INK (2026-12-08, mobile-redesign T3 — user ask: the text
  // of a window attached in the header bar "in a VERY dark tone of its kind's
  // default colour"): `--dock-btn-ink` = kinds.js `windowInk(sig)`, inline —
  // the tone its window's header letters in. grey-8 for a kindless lane.
  color: var(--dock-btn-ink, var(--grey-8, #616161));
  font-size: 10px;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  touch-action: none; // a finger on the button is a slide, never a page pan
  user-select: none;
  box-shadow: 0 1px 3px rgba(var(--ink-rgb-deep, 0, 0, 0), 0.25);
  transition: background 0.12s, box-shadow 0.12s;

  &:hover { background: var(--light-cream, #fcf3e0); }
  &:focus-visible { outline: 2px solid var(--teal-7, #00897b); outline-offset: 1px; }

  // OPEN: the button sits on the frieze's bottom rule — no bottom rim, only
  // the top corners round, no cast — so it reads as opening DOWN through the
  // lip into its window hung just below. (Its foot reached through the rim to
  // the window's top until 2026-11-16; the lips ride over the bar now.)
  &.is-open {
    border-bottom: none;
    border-radius: var(--dock-btn-r) var(--dock-btn-r) 0 0;
    box-shadow: none;
  }

  // Sliding: the window under it lights teal (`.is-grabbed` is the shell's
  // own gesture class); the button wears the same ring.
  &.is-dragging {
    cursor: grabbing;
    border-color: var(--teal-13, #1de9b6);
  }
}

// ── ⭐ THE JIGSAW BUTTONS (2026-12-05, user asks: the elements in the frieze
// as "a horizontal tetris puzzle with the shape of the checkers behind, like
// a square wave … they fit each other's "z" shape perfectly well, like a
// teselado" — "the grey ones … the dents perfectly square and perfectly
// match the checkered frieze behind"). Snapped (the script's `placeOf`),
// the button drops the centring transform, its round corners and its
// border, and is cut by `--jig-shape-4`: four cells tall (the frieze's
// inner span — its rows ARE the board's rows), square-wave sides of
// one-cell teeth and notches. The pads clear the notches. Open or parked,
// the cut is the same.
// ⭐ THE COIN EDGE (same day, user ask: "add a subtle top and bottom border
// to those grey buttons and then for the side borders … thicker so they
// look thick but smooth, like a coin or some plaque", then "add the same
// new texture on the sides to the top and bottom borders"): the whole
// outline is a 3px bevel of three 1px bands (`--jig-band-4-*`), dark grey-7
// outside, grey-5 body, a white highlight where the edge meets the face —
// the button's `::after` / `::before` and the `__edge` span's `::before`.
// (The top and bottom were one flat grey-5 line each for one ask.) A drag
// lights the outer band teal (the border's old cue).
.flyout-top-dock__btn.is-snapped {
  transform: none;
  justify-content: center;
  padding: 0 calc(var(--jig-d) + 4px);
  border: none;
  border-radius: 0;
  box-shadow: none;
  clip-path: var(--jig-shape-4);
  background: var(--dock-btn-face, var(--plaque-flat, #f8f2e4)); // ⭐ 12-08: the lips' cream (grey-4 until then)
  &:hover { --dock-btn-face: var(--light-cream, #fcf3e0); }

  &::before,
  &::after,
  .flyout-top-dock__edge::before {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
  &::after { background: var(--grey-7, #757575); clip-path: var(--jig-band-4-outer); }
  &::before { background: var(--grey-5, #bdbdbd); clip-path: var(--jig-band-4-mid); }
  .flyout-top-dock__edge::before { background: rgba(255, 255, 255, 0.75); clip-path: var(--jig-band-4-inner); }
  &.is-dragging::after { background: var(--teal-13, #1de9b6); }
}
// The edge span is a positioning box only; off the snap it draws nothing.
.flyout-top-dock__edge {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.flyout-top-dock__grip {
  flex: 0 0 auto;
  color: var(--dock-btn-ink, var(--grey-7, #757575));
  cursor: grab;
}
.flyout-top-dock__btn.is-dragging .flyout-top-dock__grip { cursor: grabbing; }

.flyout-top-dock__glyph {
  flex: 0 0 auto;
}

.flyout-top-dock__name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
