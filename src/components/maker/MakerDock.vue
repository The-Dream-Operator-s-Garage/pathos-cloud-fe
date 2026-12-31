<template>
  <!-- Minimized state renders as a minitab inside NavigationBar's footer
       strip — the dock itself only exists while expanded. -->
  <transition name="dock-slide">
    <section data-obs="dock.maker"
      v-if="store.isOpen && !store.isMinimized"
      class="maker-dock dock-window dock-window--creation"
      :class="[windows.winSizeClass('maker'), { 'is-max': store.isMaximized, 'is-split-right': windows.splitSideOf('maker') === 'right' }]"
      :data-dock-key="'maker'"
      :style="{ zIndex: windows.zOf('maker'), '--dock-right': windows.dockRight + 'px', '--trail-shift': windows.trailShiftOf('maker') + 'px', '--dock-seat': 'var(--seat-maker)', ...windows.winDragStyle('maker') }"
    >
      <DockHeader icon="article" :title="$t('maker.dock.title')" :meta="$t('maker.dock.inProgress', { count: store.draftCount })"
        obs="dock.maker" :store="store" :close-tip="$t('maker.dock.closeTip')">
        <PostSearchBar clipboard="open" />
      </DockHeader>

      <!-- The band between the header and the tabs (2026-09-26, user ask):
           the dashboard window's slim frieze in this window's tones — plate
           = the family's darkest rung via `--dock-frieze` (set below), wave
           = the platform's cream. Recipe: `.dock-window__frieze`,
           `_components.scss`. -->
      <FriezeChecker :rows="2" class="dock-window__frieze" />

      <!-- ── Draft tabs — one per unposted item. Comment drafts (parent
           set) carry a reply icon so they read as replies at a glance. ── -->
      <div class="dock-tabs">
        <button data-obs="dock.maker.tab"
          v-for="d in store.drafts"
          :key="d.id"
          type="button"
          class="dock-tab"
          :class="{ 'is-active': d.id === store.activeId }"
          :title="d.parent ? $t('maker.dock.commentOn', { kind: kindWord(d.parent.kind), id: d.parent.id }) : ''"
          @click="store.setActive(d.id)"
        >
          <q-icon :name="d.parent ? 'reply' : 'edit_note'" size="13px" class="dock-tab__icon" />
          <span class="dock-tab__label">{{ tabLabel(d) }}</span>
          <span class="dock-tab__x" :title="$t('maker.dock.discardDraft')" @click.stop="askDiscard(d)">
            <q-icon name="close" size="11px" />
          </span>
        </button>
        <button data-obs="dock.maker.new" type="button" class="dock-tab dock-tab--new" :title="$t('maker.dock.newDraft')"
          @click="newDraft">
          <q-icon name="add" size="14px" />
        </button>
      </div>

      <!-- ── Body: the shared post-maker surface (same component the
           viewers embed in their comment panes) ── -->
      <div v-if="draft" :key="draft.id" class="dock-body">
        <PostMakerSurface :draft-id="draft.id" @posted="onPosted" />
      </div>
    </section>
  </transition>
</template>

<script>
import { defineComponent, computed } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import PostMakerSurface from './PostMakerSurface.vue'
import FriezeChecker from 'src/components/layout/FriezeChecker.vue'
import DockHeader from 'src/components/maker/DockHeader.vue'
import PostSearchBar from 'src/components/search/PostSearchBar.vue'
import { useMakerStore, draftLabel } from 'src/stores/maker'
import { useWindowsStore } from 'src/stores/windows'
import { useNavStore } from 'src/stores/navigation'
import { gotoCommentThread } from 'src/utils/threadNav'
import { kindWord, t } from 'src/i18n'

export default defineComponent({
  name: 'MakerDock',
  components: { DockHeader, PostSearchBar, PostMakerSurface, FriezeChecker },
  emits: ['created'],

  setup (props, { emit }) {
    const $q = useQuasar()
    const store = useMakerStore()
    const windows = useWindowsStore()
    store.load()

    const draft = computed(() => store.activeDraft)

    // Tab label: title, else the first line of the body, else a placeholder.
    const tabLabel = draftLabel

    // THE SUB-STACK (2026-09-06 PM): the "+" tab is the act "Started a
    // draft" — `store.addDraft()` itself stays silent because open() also
    // calls it to seed an empty dock, which is not something the user did.
    const newDraft = () => {
      store.addDraft()
      try { useNavStore().recordAction('NEW_DRAFT', { targetType: 'window', targetId: null, targetLabel: 'draft' }) } catch (_) { /* cosmetic */ }
    }

    const askDiscard = (d) => {
      const hasWork = (d.title || '').trim() || (d.content || '').trim() || d.references.length
      if (!hasWork) { store.removeDraft(d.id); return }
      $q.dialog({
        title: t('maker.dock.discardTitle'),
        message: t('maker.dock.discardText', { name: tabLabel(d) }),
        cancel: { flat: true, label: t('maker.dock.keep') },
        ok: { color: 'negative', flat: true, label: t('common.action.discard') }
      }).onOk(() => {
        // A confirmed discard of real work is an act worth the line.
        try { useNavStore().recordAction('DISCARD_DRAFT', { targetType: 'window', targetId: null, targetLabel: tabLabel(d) }) } catch (_) { /* cosmetic */ }
        store.removeDraft(d.id)
      })
    }

    // The surface already removed the draft. Step aside so the fresh
    // element is visible behind the dock. A posted COMMENT lands in its
    // parent thread — open the root viewer and unravel down to it; plain
    // posts bubble up so MainLayout can navigate to the new post.
    const router = useRouter()
    const onPosted = ({ created, parent }) => {
      if (store.draftCount) store.minimize()
      if (parent && created?.id) {
        gotoCommentThread(router, created.id)
        return
      }
      emit('created', created)
    }

    return {
      store,
      windows,
      draft,
      kindWord,
      tabLabel,
      newDraft,
      askDiscard,
      onPosted
    }
  }
})
</script>

<style lang="scss" scoped>
// Shell, header bar, traffic lights and tab strip come from the shared
// .dock-window chrome in src/css/_components.scss; the footprint (right
// half of the screen, crown strip to nav bar, daylight off the side
// column) and the brown plaque come from .dock-window--creation there —
// so does maximize and the narrow-screen fallback. Only the maker's body
// layout lives here.

// ── THE WINDOW'S COAT (2026-08-26, user ask) ──
//
// `--maker-coat`: the plaque's own construction with both dials turned — the
// `--light-cream` sheet under a `--cyan-1` veil at 40% (it was `--blue-grey-1`
// until 2026-09-05), where the fixed chrome's is `--grey-3` at 30%. The shell and the header bar both read
// `--dock-coat`, so one declaration on the window's root re-coats both.
//
// ⚠ THIS IS THE ONE SANCTIONED SECOND DECLARATION OF `--dock-coat` on the
// platform. `.dock-window--creation` states the shared dial once and the
// `dock-coat` witness (`api/scripts/fsck.js`) fails on any other — except
// this file, which it knows by name. Two rules come with the exception:
// the value must still be a background LAYER LIST used only in a
// `background:` shorthand (it is a `<color>` nowhere), and a second window
// wanting its own sheet has to be added to the witness on purpose.
// ── THE WINDOW'S DIALS LEAVE BROWN (2026-08-26, third user ask: "use
// blue-grey-6 as contrasting color on buttons, inner borders of the window,
// titles, tabs, etc… instead of the remaining brown bits") ──
//
// This is the seam `.dock-window--creation` was built for and the one CHAT
// already uses to go lime: a colorway is its LINES, WELLS and INK, and each
// of those is a `--dock-*` dial with a brown fallback. Turning the five here
// takes every brown out of the post window without touching the other four
// creation docks, which keep the warm chrome.
//
// ── ⚠ THE FAMILY TURNED 2026-09-05 (user ask: "for posts, we want to go cyan
// instead of grey-blue") — blue-grey → CYAN, and the blue-grey family was
// retired from `_tokens.scss` the same hour because this window was its only
// wearer. What did NOT change is a single reading: the ladder lands
// 1.01 / 2.08 / 4.10 / 6.66 on the coat where the blue-greys landed
// 1.03 / 2.30 / 3.88 / 6.43. What DID change is the INDEX each rung sits at
// — pale -1, mute -6, contrast -9, deep -10, against blue-grey's regular
// 1/4/6/8 — because cyan's Material 500 reads 2.08:1 and is a mute, not a
// contrast. The ladder is stated by READING in this family, and the table is
// in `_tokens.scss` § INDIGO, THE POST WINDOW'S FAMILY (cyan's until 2026-09-07). ──
//
//   --dock-rule        the INNER BORDERS — shell, bar underline, tab strip,
//                      tab rims (was `--brown-3`)
//   --dock-rule-strong the active tab's rim, one step deeper (was brown-4)
//   --dock-ink         the TITLES — bar name, tab labels (was brown-8)
//   --dock-ink-mute    the meta line (was brown-4)
//   --dock-well        the resting tab face (was brown-2)
//
// ⚠ `--dock-rule`'s own declaration in `_components.scss` carries a note
// saying the dial STAYS BROWN, and the reason given there was that moving it
// would repaint every creation dock's tab strip and header underline in one
// stroke. That reason is intact: this moves the dial for ONE window, at the
// window, which is what the note's objection was about.
.maker-dock {
  --dock-coat: var(--maker-coat);
  // (`--dock-glow` stood here 2026-09-05 → 09-07: the open-window light, this
  // family's Material 200 feeding three shadow layers on the shared footprint.
  // Retired by the user's ask for "a thin grey shadow instead" — the cast is
  // one grey layer on `.dock-window--creation` now and no window sets a tone
  // for it, so every tone in this colorway is a rung of the ladder again. The
  // chip's lit glyph on the bar kept its own `--chip-glow`.)
  --dock-plate: var(--maker-contrast); // the head's floor: the ink the side viewer wears round a post
  --dock-tone: var(--indigo-6);
  --dock-rule: var(--maker-contrast);
  // ⚠ THE FAMILY MOVED ON 2026-09-07 (user ask: "posts -> indigo") — the levels named here
  // are indigo — the feed surface's own family's now; the dials above them follow in `_tokens.scss`.
  --dock-rule-strong: var(--maker-deep);
  --dock-ink: var(--maker-contrast);
  // the contrast itself, thinned with the pale: one hue at every strength
  --dock-ink-mute: color-mix(in srgb, var(--maker-contrast) 60%, var(--maker-pale));
  --dock-well: var(--indigo-1);
  // The band under the header's PLATE (2026-09-26): the family's darkest
  // rung, Material 900. The wave is the platform's cream, stated once on
  // `.dock-window__frieze` in `_components.scss` — not a per-window dial.
  --dock-frieze: var(--indigo-10);
}

// The one brown in the shared chrome that is NOT a dial — a tab's hover ink
// is written `var(--brown-10, #3e2723)` inline. It takes the window's deep
// step, the same tone the active tab's rim does.
.dock-tab:hover { color: var(--maker-deep); }

// ── Draft tabs — the window's contrast tone (2026-08-26, user ask) ──
//
// The active tab's lit lip and the new-tab glyph's hover were `#00829c`, the
// shared dock chrome's teal (it still lights the other five windows' tabs).
// Here they read `--maker-contrast`, the dial every accent in this window
// reads, so the whole thing lights up in exactly one colour. (The tone under
// it moved twice the same day — `--grey-6`, then `--blue-grey-8`, then
// `--blue-grey-6` — which is why it is a dial and not a level.)
//
// These tabs are rendered by THIS component, so they carry its scope
// attribute and a plain two-class rule outranks the global one — no
// `:deep()`, and nothing changes for the docks that share the stylesheet.
.dock-tab--new:hover { color: var(--maker-contrast); }

// ── DENSE TABS, AND A RING ON THE LIT ONE (2026-12-30, user ask) ──
//
// Less air inside each tab and above the row, the names in the display face.
// The selected tab's lip runs down both sides: a real 2px border, because an
// inset shadow paints one straight edge and leaves a wedge in each round
// shoulder. The side padding gives back the pixel the border takes, so a tab
// keeps its width when it is selected.
.dock-tabs { padding-top: 3px; }
.dock-tab {
  --tab-pad-l: 6px;
  --tab-pad-r: 4px;
  gap: 4px;
  height: 21px;
  padding: 0 var(--tab-pad-r) 0 var(--tab-pad-l);
  border-radius: 6px 6px 0 0;
  font-family: var(--font-display);

  &.is-active {
    padding: 0 calc(var(--tab-pad-r) - 1px) 0 calc(var(--tab-pad-l) - 1px);
    border: 2px solid var(--maker-contrast);
    border-bottom: none;
    box-shadow: none;
  }
}
.dock-tab--new { --tab-pad-l: 5px; --tab-pad-r: 5px; }
// a thumb needs the taller target
@media (max-width: 600px) { .dock-tab { height: 26px; } }

// ── Body — hosts the shared PostMakerSurface (editor + refs grid) ──
.dock-body {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  padding: 12px 14px;
}

// Phones: the dock is the whole screen (shared mobile chrome) — spend the
// padding on the editor instead (#675).
@media (max-width: 600px) {
  .dock-body { padding: 8px; }
}

</style>
