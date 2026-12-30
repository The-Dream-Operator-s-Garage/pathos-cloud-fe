<template>
  <div v-if="rows.length || mine.length" class="suggestion-strip" @click.stop>
    <!-- ── THE SECOND LABELING SECTION (2026-12-04, user ask: "a new labeling
         section below the current labeling section for the mini viewers and
         the side viewer and flyout viewers … so the ambiguous labels can be
         discarded or accepted by the author of the item"). One dense row
         under the element's own labels: each label an agent proposed, as
         its chain, with ✓ and ×.

         It draws for the element's OWNER ONLY — the rows come with the
         batched label read (utils/elementLabels) and the server sends them
         to nobody else. ✓ attaches the label (it moves up into the label
         section, under the proposer's face); × discards it for good. -->
    <!-- ⭐ THE INNER LABELS (phase 3): the owner's PRIVATE labels on this
         element, first — solid plates with a lock. `publish` moves one to
         the official field (its public twin, for every reader); × takes it
         off. Then the pending suggestions, dashed. -->
    <q-icon name="lock" class="suggestion-strip__lead" :title="$t('labels.strip.lead')" />
    <span
      v-for="l in mine"
      :key="'i' + l.id"
      class="suggestion-strip__item is-inner"
      :class="{ 'is-busy': busy === 'i' + l.id, 'is-published': l.published }"
      :title="l.published ? $t('labels.strip.published', { name: chainNames(l.chain) }) : $t('labels.strip.private', { name: chainNames(l.chain) })"
    >
      <span class="suggestion-strip__chain mono">
        <span v-if="l.chain.length > 1" class="suggestion-strip__tree">{{ l.chain.slice(0, -1).map(c => c.name).join(' › ') }} ›</span>
        {{ l.name }}
      </span>
      <button v-if="!l.published" type="button" class="suggestion-strip__btn is-yes" :title="$t('labels.strip.publish')" @click.stop.prevent="promote(l)">
        <q-icon name="public" />
      </button>
      <button type="button" class="suggestion-strip__btn is-no" :title="$t('labels.strip.remove')" @click.stop.prevent="detach(l)">
        <q-icon name="close" />
      </button>
    </span>
    <span
      v-for="s in rows"
      :key="s.id"
      class="suggestion-strip__item"
      :class="{ 'is-busy': busy === s.id }"
      :title="s.reason || chainText(s)"
    >
      <span class="suggestion-strip__chain mono">
        <span v-if="s.chain.length > 1" class="suggestion-strip__tree">{{ s.chain.slice(0, -1).map(c => c.name).join(' › ') }} ›</span>
        {{ s.label.name }}
      </span>
      <button type="button" class="suggestion-strip__btn is-yes" :title="$t('labels.strip.accept')" @click.stop.prevent="decide(s, true)">
        <q-icon name="check" />
      </button>
      <button type="button" class="suggestion-strip__btn is-no" :title="$t('common.action.discard')" @click.stop.prevent="decide(s, false)">
        <q-icon name="close" />
      </button>
    </span>
  </div>
</template>

<script>
import { defineComponent, computed, ref, watch } from 'vue'
import { requestLabels, suggestionsOf, decideSuggestion, innerOf, promoteInner, detachInner } from 'src/utils/elementLabels'

export default defineComponent({
  name: 'SuggestionStrip',
  props: {
    // The element's address ('<kind>/<hash>', any spelling).
    address: { type: String, default: '' }
  },
  emits: ['decided'],
  setup (props, { emit }) {
    const busy = ref(null)
    // A host that never asked for this element's labels (a card draws its
    // rail off its own row) still gets the read — it is batched and cached.
    watch(() => props.address, (a) => { if (a) requestLabels(a) }, { immediate: true })
    const rows = computed(() => suggestionsOf(props.address))
    const mine = computed(() => innerOf(props.address))
    const chainNames = (chain) => chain.map((c) => c.name).join(' › ')
    const chainText = (s) => chainNames(s.chain)
    const act = async (l, fn) => {
      if (busy.value) return
      busy.value = 'i' + l.id
      try { await fn(props.address, l.id) } catch (_) { /* the plate stays */ } finally { busy.value = null }
    }
    const promote = (l) => act(l, promoteInner)
    const detach = (l) => act(l, detachInner)
    const decide = async (s, accept) => {
      if (busy.value) return
      busy.value = s.id
      try {
        const r = await decideSuggestion(props.address, s.id, accept)
        if (r?.success) emit('decided', { accept, suggestion: s })
      } catch (_) { /* the row stays; the next press tries again */ } finally {
        busy.value = null
      }
    }
    return { rows, mine, busy, chainText, chainNames, decide, promote, detach }
  }
})
</script>

<style lang="scss" scoped>
// The label strip's row (MiniLabelStrip: 14px, one line, sideways scroll,
// hidden scrollbar) in a quieter voice: dashed plates, since nothing here
// is attached yet.
.suggestion-strip {
  --row-h: var(--mini-strip-row-h, 14px);

  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: 3px;
  min-width: 0;
  height: var(--row-h);
  overflow-x: auto;
  overflow-y: hidden;
  overscroll-behavior-x: contain;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
}
.suggestion-strip__lead {
  flex: 0 0 auto;
  font-size: 10px;
  color: var(--grey-8);
}
.suggestion-strip__item {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  height: calc(var(--row-h) - 2px);
  border: 1px dashed var(--grey-6);
  border-radius: 3px;
  background: var(--light-cream);
  color: var(--ink-1);
  overflow: hidden;

  &.is-busy { opacity: 0.5; pointer-events: none; }
  // An accepted private label: a solid plate (it is attached), cooler
  // than a public one; a published one wears the rail's own rim.
  &.is-inner {
    border-style: solid;
    background: var(--grey-2);
    .suggestion-strip__btn { border-left-style: solid; }
  }
  &.is-published { border-color: var(--indigo-1, var(--grey-8)); }
}
.suggestion-strip__chain {
  padding: 0 4px;
  font-size: 8px;
  line-height: 1;
  letter-spacing: 0.02em;
  white-space: nowrap;
}
.suggestion-strip__tree { color: var(--grey-8); }
.suggestion-strip__btn {
  flex: 0 0 auto;
  align-self: stretch;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 13px;
  padding: 0;
  border: 0;
  border-left: 1px dashed var(--grey-6);
  background: transparent;
  color: var(--grey-9);
  font-size: 9px;
  cursor: pointer;

  &.is-yes:hover { background: var(--positive, #2e7d32); color: #fff; }
  &.is-no:hover { background: var(--negative, #b3261e); color: #fff; }
}
</style>
