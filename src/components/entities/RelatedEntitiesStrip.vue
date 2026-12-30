<template>
  <div v-if="rows.length" class="related-strip" @click.stop>
    <!-- ── RELATED ENTITIES (2026-12-04, labeling plan phase 4 — "a new
         entity path field called related entities"). Who this element is BY
         or ABOUT: one dense row under its labels, a plate per relation —
         the role word, then the entity's name. Everyone who reads the
         element reads this row (it is public record, unlike the lock row
         below it).

         A plate is a plain link to the entity, so the document's entity
         door (utils/entityDoor) opens its WINDOW. A PLATONIC entity — a
         channel, an artist, a person nobody logs in as — wears the
         library mark, and its title says who stewards it: the platform
         read it off a public link, the person did not write it. -->
    <q-icon name="group" class="related-strip__lead" :title="$t('entities.related.title')" />
    <router-link
      v-for="r in rows"
      :key="r.role + r.entity.id"
      :to="`/entities/${r.entity.id}`"
      class="related-strip__item"
      :class="{ 'is-platonic': !!r.entity.platonic }"
      :title="titleOf(r)"
    >
      <span class="related-strip__role mono">{{ relationWord(r.role).toUpperCase() }}</span>
      <span class="related-strip__name">{{ r.entity.display_name || $t('entities.numbered', { id: r.entity.id }) }}</span>
      <q-icon v-if="r.entity.platonic" name="account_balance" class="related-strip__mark" />
    </router-link>
  </div>
</template>

<script>
import { defineComponent, computed, watch } from 'vue'
import { requestLabels, entitiesOf } from 'src/utils/elementLabels'
import { platonicLine } from 'src/utils/platonic'
import { has, t } from 'src/i18n'

export default defineComponent({
  name: 'RelatedEntitiesStrip',
  props: {
    // The element's address ('<kind>/<hash>', any spelling).
    address: { type: String, default: '' }
  },
  setup (props) {
    // The rows ride the batched label read (utils/elementLabels) — a host
    // that never asked for this element's labels still gets it, once.
    watch(() => props.address, (a) => { if (a) requestLabels(a) }, { immediate: true })
    const rows = computed(() => entitiesOf(props.address))
    const relationWord = (role) => (has(`entities.relation.${role}`) ? t(`entities.relation.${role}`) : role.toLowerCase())
    const titleOf = (r) => {
      const name = r.entity.display_name || t('entities.numbered', { id: r.entity.id })
      const line = platonicLine(r.entity.platonic)
      return `${relationWord(r.role)}: ${name}${line ? ` — ${line}` : ''}`
    }
    return { rows, relationWord, titleOf }
  }
})
</script>

<style lang="scss" scoped>
// The suggestion strip's row (14px, one line, sideways scroll, hidden
// scrollbar) with SOLID plates: these relations are recorded, not proposed.
.related-strip {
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
.related-strip__lead {
  flex: 0 0 auto;
  font-size: 10px;
  color: var(--grey-8);
}
.related-strip__item {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  height: calc(var(--row-h) - 2px);
  padding: 0 4px 0 0;
  border: 1px solid var(--grey-6);
  border-radius: 3px;
  background: var(--light-cream);
  color: var(--ink-1);
  text-decoration: none;
  overflow: hidden;

  &:hover { background: var(--grey-2); border-color: var(--grey-8); }
}
.related-strip__role {
  align-self: stretch;
  display: inline-flex;
  align-items: center;
  padding: 0 3px;
  border-right: 1px solid var(--grey-6);
  background: var(--grey-3);
  color: var(--grey-10);
  font-size: 7px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: 0.04em;
}
.related-strip__name {
  font-size: 9px;
  line-height: 1;
  white-space: nowrap;
}
.related-strip__mark {
  font-size: 9px;
  color: var(--grey-9);
}
</style>
