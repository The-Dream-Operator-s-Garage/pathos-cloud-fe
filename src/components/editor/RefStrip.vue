<template>
  <!-- The references of a text shown as its source: what each one is, and the
       selector a rendered reference carries on itself. -->
  <div v-if="refs.length" class="ref-strip" data-testid="ref-strip">
    <span
      v-for="r in refs" :key="r.index + ':' + r.address"
      class="ref-strip__item" :style="{ '--ref-tone': metaOf(r).ink }" :data-address="r.address"
    >
      <q-icon :name="metaOf(r).icon" size="13px" />
      <span class="ref-strip__name">{{ nameOf(r) }}</span>
      <RefControls
        :tier="r.display === 'embed' ? 'mini' : 'pill'"
        @tier="$emit('tier', r.index, $event)" @remove="$emit('remove', r.index)"
      />
    </span>
  </div>
</template>

<script>
import { defineComponent, computed, reactive, watch } from 'vue'
import RefControls from './RefControls.vue'
import { locateRefs } from 'src/utils/pathosRefs'
import { elementSummary } from 'src/utils/elementSummary'
import { kindFor } from 'src/utils/kinds'

export default defineComponent({
  name: 'RefStrip',
  components: { RefControls },
  props: { text: { type: String, default: '' } },
  emits: ['tier', 'remove'],
  setup (props) {
    const refs = computed(() => locateRefs(props.text))
    const known = reactive({}) // address → its summary
    watch(refs, (list) => {
      for (const r of list) {
        if (r.address in known) continue
        known[r.address] = null
        elementSummary({ prefix: r.prefix, hash: r.hash }).then((s) => { if (s) known[r.address] = s })
      }
    }, { immediate: true })
    // a post is written by its skeleton's address
    const metaOf = (r) => {
      const s = known[r.address]
      if (s?.dashboard) return kindFor('dashboards')
      return kindFor(String(s?.route || '').startsWith('/posts/') ? 'posts' : r.prefix)
    }
    const nameOf = (r) => r.label || known[r.address]?.primary || r.hash.slice(0, 8) + '…'
    return { refs, metaOf, nameOf }
  }
})
</script>

<style lang="scss" scoped>
.ref-strip {
  display: flex;
  flex-wrap: wrap;
  flex: 0 0 auto;
  gap: 4px;
  max-height: 54px;
  overflow-y: auto;
  padding: 3px 5px;
  border-top: 1px solid var(--ed-rule);
  background: var(--ed-chrome);
}
.ref-strip__item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
  max-width: 100%;
  padding: 1px 2px 1px 5px;
  border: 1px solid color-mix(in srgb, var(--ref-tone) 35%, var(--light-cream));
  border-radius: 4px;
  background: var(--light-cream);
  color: var(--ref-tone);
  font-size: 11px;
  line-height: 18px;
}
.ref-strip__name {
  min-width: 0;
  max-width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
