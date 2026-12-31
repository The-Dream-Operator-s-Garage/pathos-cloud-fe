<template>
  <!-- What a search bar found: one section per kind, in the kind's colour.
       The list only; the box round it belongs to the bar that hangs it. -->
  <div class="side-search__list" role="listbox">
    <div v-if="groups[0] && groups[0].key === 'recent'" class="side-search__hint">{{ $t('viewer.search.recentHint') }}</div>
    <section v-for="g in groups" :key="g.key" class="side-search__group" :data-group="g.key" :style="{ '--pill-tone': g.color }">
      <header class="side-search__group-head">
        <q-icon :name="g.icon" size="12px" />
        <span>{{ g.word }}</span>
        <span v-if="g.key !== 'clipboard'" class="side-search__group-n">{{ g.rows.length }}</span>
      </header>
      <button
        v-for="row in g.rows" :key="g.key + ':' + row.address"
        type="button"
        class="side-search__row"
        :class="{ 'is-active': flat[active] === row }"
        role="option"
        :aria-selected="flat[active] === row"
        @mousedown.prevent
        @mouseenter="$emit('update:active', flat.indexOf(row))"
        @click="$emit('pick', row, $event)"
      >
        <q-icon v-if="g.key === 'clipboard'" :name="iconOf(row.kind)" size="13px" class="side-search__row-kind" />
        <span class="side-search__row-primary">{{ row.primary }}</span>
        <span v-if="row.byWords" class="side-search__row-secondary">{{ $t('viewer.search.wordsMatch') }}</span>
        <span v-else-if="row.secondary" class="side-search__row-secondary">{{ row.secondary }}</span>
        <span class="side-search__row-hash">{{ row.hash.slice(0, 6) }}</span>
      </button>
    </section>
    <div v-if="pending && query.trim()" class="side-search__hint"><q-spinner-dots size="14px" /> {{ $t('viewer.search.looking', { name: finder }) }}</div>
    <div v-else-if="query.trim() && !groups.length" class="side-search__hint">{{ $t('viewer.search.nothing', { query: query.trim() }) }}</div>
  </div>
</template>

<script>
import { defineComponent } from 'vue'
import { kindFor } from 'src/utils/kinds'

export default defineComponent({
  name: 'SearchDrop',
  props: {
    // useElementSearch's own values
    groups: { type: Array, default: () => [] },
    flat: { type: Array, default: () => [] },
    active: { type: Number, default: 0 },
    pending: { type: Number, default: 0 },
    query: { type: String, default: '' },
    // who is looking, for the waiting line
    finder: { type: String, default: 'Talavero' }
  },
  emits: ['pick', 'update:active'],
  setup: () => ({ iconOf: (kind) => kindFor(kind).icon })
})
</script>

<style scoped lang="scss">
.side-search__group + .side-search__group { margin-top: 6px; }

.side-search__group-head {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 2px 6px;
  color: var(--pill-tone);
  font-size: 0.6em;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.side-search__group-n { opacity: 0.6; font-variant-numeric: tabular-nums; }

.side-search__row {
  width: 100%;
  display: flex;
  align-items: baseline;
  gap: 8px;
  padding: 4px 8px 4px 10px;
  border: 0;
  border-left: 2px solid transparent;
  border-radius: 5px;
  background: transparent;
  color: rgba(var(--ink-rgb), 0.88);
  font-family: var(--font-body, inherit);
  font-size: 0.78em;
  text-align: left;
  cursor: pointer;
  &.is-active {
    background: color-mix(in srgb, var(--pill-tone) 12%, white);
    border-left-color: var(--pill-tone);
  }
}
.side-search__row-primary {
  flex: 0 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.side-search__row-secondary {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: rgba(var(--ink-rgb), 0.5);
  font-size: 0.9em;
}
.side-search__row-hash {
  flex: 0 0 auto;
  margin-left: auto;
  color: var(--pill-tone);
  font-family: var(--font-mono, monospace);
  font-size: 0.82em;
  opacity: 0.75;
}

.side-search__hint {
  padding: 4px 8px;
  color: rgba(var(--ink-rgb), 0.55);
  font-size: 0.7em;
  display: flex;
  align-items: center;
  gap: 6px;
}
.side-search__row-kind { flex: 0 0 auto; align-self: center; color: var(--pill-tone); }
</style>
