<template>
  <!-- ── WHERE THIS ENTITY IS REFERENCED (2026-12-04, labeling plan phase 4 —
       backlinks). Every node and post related to the entity on its
       RELATED_ENTITIES rail that THIS reader can read
       (GET /entities/:id/references), newest first, each row tagged with
       the role. Rows the reader cannot read are never sent, so the list
       says nothing about them. The section draws only when there is
       something to list. A row opens its element in the side viewer. -->
  <section v-if="items.length" class="entity-refs">
    <header class="entity-refs__head">
      <q-icon name="hub" size="14px" class="q-mr-xs" />
      <span>Referenced in</span>
      <span class="entity-refs__count mono">{{ items.length }}{{ next ? '+' : '' }}</span>
    </header>
    <button
      v-for="it in items"
      :key="it.cursor"
      type="button"
      class="entity-refs__row"
      :title="`${it.role.toLowerCase()} — open`"
      @click="open(it)"
    >
      <span class="entity-refs__role mono">{{ it.role }}</span>
      <q-icon :name="it.kind === 'nodes' ? 'link' : 'edit_note'" size="13px" class="entity-refs__icon" />
      <span class="entity-refs__name">{{ it.primary || it.address }}</span>
      <span v-if="it.secondary" class="entity-refs__by">{{ it.secondary }}</span>
    </button>
    <button v-if="next" type="button" class="entity-refs__more" :disabled="loading" @click="load(false)">
      <q-spinner v-if="loading" size="12px" /> load more
    </button>
  </section>
</template>

<script>
import { defineComponent, ref, watch } from 'vue'
import { entityService } from 'src/services/entity.service'
import { openInSideViewer } from 'src/stores/flyoutViewers'

export default defineComponent({
  name: 'EntityReferences',
  props: {
    entityId: { type: [Number, String], required: true }
  },
  setup (props) {
    const items = ref([])
    const next = ref(null)
    const loading = ref(false)

    const load = async (reset) => {
      if (loading.value) return
      loading.value = true
      try {
        const r = await entityService.references(props.entityId, { limit: 20, before: reset ? null : next.value })
        if (r?.success) {
          items.value = reset ? r.items : items.value.concat(r.items)
          next.value = r.next || null
        }
      } catch (_) { /* the card never fails over its references */ } finally {
        loading.value = false
      }
    }
    const open = (it) => openInSideViewer({ kind: 'ref', ref: it.address })

    watch(() => props.entityId, () => { items.value = []; next.value = null; load(true) }, { immediate: true })
    return { items, next, loading, load, open }
  }
})
</script>

<style lang="scss" scoped>
.entity-refs {
  margin-top: 10px;
  border: 1px solid var(--grey-5);
  border-radius: 4px;
  background: var(--light-cream);
  overflow: hidden;
}
.entity-refs__head {
  display: flex;
  align-items: center;
  padding: 4px 8px;
  background: var(--grey-3);
  border-bottom: 1px solid var(--grey-5);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
.entity-refs__count { margin-left: 6px; font-weight: 400; color: var(--grey-9); }
.entity-refs__row {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  padding: 4px 8px;
  border: 0;
  border-bottom: 1px solid var(--grey-4);
  background: transparent;
  color: var(--ink-1);
  font: inherit;
  font-size: 12px;
  text-align: left;
  cursor: pointer;

  &:last-child { border-bottom: 0; }
  &:hover { background: var(--grey-2); }
}
.entity-refs__role {
  flex: 0 0 auto;
  padding: 1px 4px;
  border: 1px solid var(--grey-6);
  border-radius: 3px;
  background: var(--grey-3);
  font-size: 8px;
  font-weight: 700;
  letter-spacing: 0.04em;
}
.entity-refs__icon { flex: 0 0 auto; color: var(--grey-9); }
.entity-refs__name {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.entity-refs__by { flex: 0 0 auto; font-size: 10px; color: var(--grey-9); }
.entity-refs__more {
  width: 100%;
  padding: 4px;
  border: 0;
  border-top: 1px solid var(--grey-4);
  background: transparent;
  color: var(--grey-10);
  font-size: 10px;
  cursor: pointer;
}
</style>
