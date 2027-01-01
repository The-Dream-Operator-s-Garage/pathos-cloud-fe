<template>
  <!-- THE TAB ROW OF A CREATION WINDOW. The tabs (the default slot, one
       `.dock-tab` each) scroll; the "+" stays on the window's right edge and
       they pass behind it. -->
  <div class="dock-tabs dock-tabs--pinned">
    <div ref="run" class="dock-tabs__run" @wheel="onWheel"><slot /></div>
    <button :data-obs="obs" type="button" class="dock-tabs__new" :title="newTip" :aria-label="newTip" @click="$emit('new')">
      <q-icon name="sym_o_add" size="17px" />
    </button>
  </div>
</template>

<script>
import { defineComponent, nextTick, onMounted, ref, watch } from 'vue'

export default defineComponent({
  name: 'DockTabs',
  props: {
    // the selected tab's id: a change brings that tab into view
    active: { type: [String, Number], default: null },
    newTip: { type: String, required: true },
    obs: { type: String, required: true }
  },
  emits: ['new'],
  setup (props) {
    const run = ref(null)
    const reveal = async (behavior) => {
      await nextTick()
      const el = run.value
      const tab = el && el.querySelector('.dock-tab.is-active')
      if (!tab) return
      const pad = parseFloat(getComputedStyle(el).scrollPaddingRight) || 0 // the "+" lies over it
      const box = el.getBoundingClientRect()
      const t = tab.getBoundingClientRect()
      const over = t.right - (box.right - pad)
      const under = t.left - box.left - 12
      const by = under < 0 ? under : Math.min(Math.max(over, 0), under)
      if (by) el.scrollBy({ left: by, behavior })
    }
    onMounted(() => reveal('auto'))
    const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
    watch(() => props.active, () => reveal(still() ? 'auto' : 'smooth'))

    // a mouse has one wheel: over the row it runs the tabs
    const onWheel = (e) => {
      const el = run.value
      if (e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY) || el.scrollWidth <= el.clientWidth) return
      e.preventDefault()
      el.scrollLeft += e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY
    }
    return { run, onWheel }
  }
})
</script>

<style scoped lang="scss">
// Every tone is the window's own dial: `--dock-ink` is its contrast.
.dock-tabs--pinned {
  --tab-h: 21px;
  --new-w: 30px;
  position: relative;
  align-items: stretch;
  gap: 0;
  padding: 0;
  overflow: hidden;
}

.dock-tabs__run {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: flex-end;
  gap: 3px;
  padding: 3px calc(var(--new-w) + 6px) 0 12px; // the last tab can come out from behind the "+"
  scroll-padding-right: calc(var(--new-w) + 6px);
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
}

.dock-tabs__new {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: var(--new-w);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: var(--dock-ink);
  // a fine cream line just inside the edge: on the edge itself it would melt
  // into the pale row
  box-shadow: inset 0 0 0 2px var(--dock-ink), inset 0 0 0 3px color-mix(in srgb, var(--light-cream) 45%, var(--dock-ink));
  color: var(--light-cream);
  cursor: pointer;
  transition: background 0.12s;

  .q-icon { font-variation-settings: 'wght' 700; }
  &:hover { background: var(--dock-rule-strong); }
  &:focus-visible { outline: 2px solid var(--light-cream); outline-offset: -4px; }
}

// ── DENSE TABS, AND A RING ON THE LIT ONE ──
// The selected tab's lip runs down both sides: a real 2px border, because an
// inset shadow paints one straight edge and leaves a wedge in each round
// shoulder. The side padding gives back the pixel the border takes, so a tab
// keeps its width when it is selected.
.dock-tabs__run :deep(.dock-tab) {
  --tab-pad-l: 6px;
  --tab-pad-r: 4px;
  gap: 4px;
  height: var(--tab-h);
  padding: 0 var(--tab-pad-r) 0 var(--tab-pad-l);
  border-radius: 6px 6px 0 0;
  font-family: var(--font-display);

  &:hover { color: var(--dock-rule-strong); }
  &.is-active {
    padding: 0 calc(var(--tab-pad-r) - 1px) 0 calc(var(--tab-pad-l) - 1px);
    border: 2px solid var(--dock-ink);
    border-bottom: none;
    box-shadow: none;
  }
}

// a thumb needs the taller target
@media (max-width: 600px) { .dock-tabs--pinned { --tab-h: 26px; --new-w: 38px; } }
</style>
