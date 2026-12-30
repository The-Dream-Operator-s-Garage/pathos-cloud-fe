<template>
  <!-- THE CARD CAP (2026-10-08, the card family) — the feed card's strip
       (`.post-square__cap`, 2026-08-07 → 2026-09-23 EVE), the same device
       for every kind:

         (origin clause…) [═══ marks + name, centred ═══] │ act │ act │ act

       · the MARKS state what the element IS — the kind's glyph (kinds.js),
         plus whatever the kind adds (a node's type, a system label's
         `verified`, a schema's `schema`) — FUSED at the name's head since
         2026-10-17 (the post card's rule: in its ink, 0.9em of its type =
         cap height), no longer at the strip's left end;
       · an ORIGIN CLAUSE names what it came out of — a word and the parent
         as its stock nano pill (`Comment on <chip> ::`, `Child of <chip>
         ::`, `Instance of <chip> ::`);
       · the NAME is BARE TEXT in Nasalization since 2026-10-17 (the post
         card's rule — no pill, no rim, no floor; it was the pit's face in
         bold in a pit-painted pill); it is a DOOR only
         when the host says so (`title-door`) — the feed's hash lens has no
         meaning off the feed, and an inert name must not look broken, so it
         is `aria-disabled`, never `disabled` (Quasar's global `[disabled]`
         fade);
       · the ACTS are the control lane — each in its own `--cap-cell`
         (32px), closed on both sides by a rule or the card's edge, the
         kind's own set (edit / lock / layout / share / pin / open…), the
         OPEN door last at the card's right edge by the post card's law. -->
  <!-- ⭐ The kind's palette (2026-10-18): the nano pill's pair from
       kinds.js — `--kind-ink` letters every word, `--kind-accent` the mark. -->
  <div data-obs="card.cap" class="element-card__cap" :class="{ 'is-on': titleOn }" :style="palette">
    <div class="element-card__cap-main">
      <span
        v-for="(o, i) in origins"
        :key="o.word + ':' + i"
        class="element-card__cap-origin"
      >
        <span class="element-card__cap-word">{{ o.word }}</span>
        <MicroChip
          class="element-card__cap-chip"
          :class="{ 'is-named': !!o.display }"
          :kind="o.kind"
          :id="o.id"
          :path="o.path || ''"
          :display="o.display || ''"
        />
        <span class="element-card__cap-sep">::</span>
      </span>

      <span class="element-card__cap-title">
        <button data-obs="card.cap.title"
          type="button"
          class="element-card__cap-title-chip"
          :class="[{ 'is-on': titleOn }, titleClass]"
          :aria-disabled="titleDoor ? null : 'true'"
          :title="titleTip || title"
          @click.stop="onTitle"
        >
          <span
            class="element-card__cap-icons"
            :class="{ 'element-card__cap-icons--relation': relational }"
            :title="iconsTitle || null"
          >
            <q-icon v-for="(ic, i) in shownIcons" :key="ic + i" :name="ic" />
          </span>
          <span class="element-card__cap-title-text">{{ title }}</span>
        </button>
      </span>
      <slot name="main-end" />
    </div>

    <template v-for="a in shownActs" :key="a.key">
      <span class="element-card__cap-rule" aria-hidden="true" />
      <div class="element-card__cap-cell">
        <!-- an act that is a component of its own (the translate key) -->
        <component :is="a.is" v-if="a.is" v-bind="a.props" />
        <button v-else :data-obs="'card.cap.' + a.key"
          type="button"
          class="element-card__cap-act"
          :class="[{ 'is-on': !!a.on, 'is-busy': !!a.disabled }, 'element-card__cap-act--' + a.key, a.cls]"
          :title="a.title"
          :aria-label="a.title"
          :aria-disabled="a.disabled ? 'true' : null"
          @click.stop.prevent="press(a)"
        >
          <q-icon :name="a.icon" size="13px" />
        </button>
      </div>
    </template>
  </div>
</template>

<script>
import { defineComponent, computed } from 'vue'
import MicroChip from './MicroChip.vue'
import { kindFor } from 'src/utils/kinds'

export default defineComponent({
  name: 'CardCap',
  components: { MicroChip },
  props: {
    kind: { type: String, required: true },
    // The kind marks; empty = the kind's own glyph.
    icons: { type: Array, default: () => [] },
    iconsTitle: { type: String, default: '' },
    // [{ word, kind, id, path, display }] — "word <chip> ::" clauses.
    origins: { type: Array, default: () => [] },
    title: { type: String, default: '' },
    titleTip: { type: String, default: '' },
    titleOn: { type: Boolean, default: false },
    titleDoor: { type: Boolean, default: false },
    // A class on the WHOLE title chip — glyphs + name, out to the first act
    // (2026-11-17: the pioneer's carved gold fills the container, never
    // just the text run).
    titleClass: { type: [String, Array, Object], default: null },
    // [{ key, icon, title, on, onClick, disabled, hidden, cls }], or
    // [{ key, is, props, hidden }] for an act that is its own component
    acts: { type: Array, default: () => [] }
  },
  emits: ['title'],
  setup (props, { emit }) {
    const meta = computed(() => kindFor(props.kind))
    const shownIcons = computed(() => (props.icons.length ? props.icons : [meta.value.icon]))
    const palette = computed(() => ({ '--kind-accent': meta.value.color, '--kind-ink': meta.value.ink }))
    const shownActs = computed(() => props.acts.filter((a) => a && !a.hidden))
    // A COMMENT or a FORK keeps the tiny marks (2026-10-18 — the ask names
    // them as the tiny ones); every other card's mark is big. Read off the
    // origin clause, the one place every card already says it.
    const relational = computed(() => props.origins.some((o) => o && o.relation))
    const onTitle = () => { if (props.titleDoor) emit('title') }
    const press = (a) => { if (!a.disabled && a.onClick) a.onClick() }
    return { shownIcons, shownActs, relational, palette, onTitle, press }
  }
})
</script>

<style lang="scss" scoped>
// `.post-square__cap` and its cells, verbatim (FeedStream, 2026-09-23 PM).
.element-card__cap {
  --cap-cell: 32px;
  display: flex;
  align-items: stretch;
  flex: 0 0 auto;
  min-width: 0;
  font-family: var(--font-display);
  font-size: calc(var(--cap-scale, 0.62) * 1em);
  letter-spacing: 0.02em;
  // the kind's ink (2026-10-18; grey-9 until then)
  color: var(--kind-ink, var(--grey-9, #424242));
  border-bottom: 2px solid var(--grey-6, #9e9e9e);
}
.element-card__cap-main {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 3px;
  padding: 1px 2px 1px var(--card-gutter, 4px);
  overflow: hidden;
  white-space: nowrap;
}
.element-card__cap-cell {
  flex: 0 0 var(--cap-cell);
  width: var(--cap-cell);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2px 0;
}
.element-card__cap-act {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 16px;
  height: 16px;
  padding: 0;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--grey-8, #424242);
  cursor: pointer;
  text-decoration: none;
  transition: background 0.12s, color 0.12s;
  &:hover {
    background: rgba(var(--ink-rgb), 0.08);
    color: var(--grey-9, #424242);
  }
  &.is-on { color: var(--accent, #c79a00); }
  &.is-busy { opacity: 0.5; cursor: default; }
}
.element-card__cap-rule {
  flex: 0 0 1px;
  width: 1px;
  background: var(--grey-5, #bdbdbd);
}
// THE MARKS, FUSED with the name (2026-10-17) — the post card's arithmetic
// (FeedStream `.post-square__cap-icons`). ⭐ BIG since 2026-10-18 (user ask:
// "make the icon bigger and well aligned with the font size … Use these tiny
// ones when representing comments and forks only"): 1.4em of the name,
// centred on its line, no lift; `--relation` (a comment, a fork) keeps the
// 0.9em mark lifted −0.075em it wore since 10-17.
.element-card__cap-icons {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 1px;
  margin-right: 0.3em;
  font-size: 1.4em;
  // the pill's glyph tone (`--kind-accent`) — 2026-10-18
  color: var(--kind-accent, inherit);
}
.element-card__cap-icons--relation {
  margin-right: 0.25em;
  font-size: 0.9em;
  position: relative;
  top: -0.075em;
}
.element-card__cap.is-on .element-card__cap-icons { color: var(--accent, #c79a00); }
.element-card__cap-origin {
  flex: 0 1 auto;
  min-width: 0;
  max-width: 50%;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  overflow: hidden;
}
.element-card__cap-word {
  flex: 0 0 auto;
  opacity: 0.72;
}
.element-card__cap-chip {
  flex: 0 1 auto;
  min-width: 7ch;
  max-width: 13ch;
  &.is-named {
    max-width: 100%;
    :deep(.micro-chip__hash) { min-width: 0; }
  }
}
// Other languages have longer words for the kinds: a cut one says so.
html:not([lang^='en']) .element-card__cap-chip :deep(.micro-chip__type) {
  flex-shrink: 1;
  min-width: 4ch;
  overflow: hidden;
  text-overflow: ellipsis;
}
.element-card__cap-sep {
  flex: 0 0 auto;
  opacity: 0.45;
}
.element-card__cap-title {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
}
// THE NAME — bare Nasalization since 2026-10-17 (the post card's rule: no
// pill; the strip's face at its one weight and 0.02em tracking; the door
// underlines under the pointer). It was the pit's face, bold, in the pit's
// paint and corner.
.element-card__cap-title-chip {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  // LEFT since 2026-10-18 (the post card's ask: "align the title text and
  // the icon to the left instead of centering it").
  justify-content: flex-start;
  box-sizing: border-box;
  height: 18px;
  margin: 0;
  font: inherit;
  font-family: var(--font-display, 'Nasalization', sans-serif);
  font-size: calc(var(--cap-title-scale, 0.8) / var(--cap-scale, 0.62) * 1em);
  font-weight: 400;
  letter-spacing: 0.02em;
  line-height: 16px;
  color: var(--kind-ink, var(--ink, #2C3D4E));
  padding: 0;
  border: 0;
  background: none;
  overflow: hidden;
  cursor: pointer;
  &:hover:not([aria-disabled='true']) .element-card__cap-title-text {
    text-decoration: underline;
    text-underline-offset: 2px;
  }
  &[aria-disabled='true'] { cursor: default; }
}
// The pioneer's gold fills the chip (2026-11-17) — inset so the glyph and
// the name sit off the metal's edge.
.element-card__cap-title-chip.pioneer-gold {
  padding: 0 6px;
  border-radius: 4px;
}
.element-card__cap-title-text {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
