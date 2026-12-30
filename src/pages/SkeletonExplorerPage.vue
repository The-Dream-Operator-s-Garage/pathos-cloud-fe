<template>
  <!-- THE SKELETON EXPLORER: dig-in squares on the left (schemas and
       directories, their instances inside), the selected one's usages on the
       right. One skeleton opens in the side viewer, like every element. -->
  <q-page class="bg-base q-pa-md">
    <div class="row justify-center">
      <div class="col-12 col-xl-10">
        <div class="row items-center q-mb-md">
          <div class="nasalization text-accent" style="font-size:1.1em;">{{ $t('pages.skeletons.title') }}</div>
          <q-space />
          <q-input v-model="searchQuery" data-typing-surface="SEARCH" data-typing-field="skeleton-filter" :placeholder="$t('pages.skeletons.filter')" dense outlined dark
            style="width:220px;" clearable>
            <template #prepend><q-icon name="search" /></template>
          </q-input>
        </div>

        <div class="row q-col-gutter-md">
          <!-- Big viewer: squares inside squares, one per origin skeleton -->
          <div class="col-12 col-md-7">
            <div class="text-dim q-mb-sm" style="font-size:0.8em; text-transform:uppercase; letter-spacing:.05em;">
              {{ $t('pages.skeletons.roots') }}
            </div>

            <div v-if="loadingList" class="text-center q-py-lg">
              <q-spinner color="primary" />
            </div>

            <div v-else-if="filteredSkeletons.length === 0" class="text-dim text-center q-py-lg" style="font-size:0.82em;">
              <q-icon name="sym_o_mitre" size="32px" style="opacity:.3;" />
              <div class="q-mt-sm">{{ $t('pages.skeletons.empty') }}</div>
              <code style="font-size:.9em; color:var(--ink);">node scripts/seed-templates.js</code> <!-- i18n-ok -->
            </div>

            <div v-else class="skeleton-explorer__roots">
              <SkeletonSquares
                v-for="root in filteredSkeletons"
                :key="root.id"
                :skeleton="root"
                :depth="0"
                :selected-id="selectedSkeleton?.id ?? null"
                @select="selectSkeleton"
              />
            </div>
          </div>

          <!-- Tall structure section -->
          <div class="col-12 col-md-5">
            <SkeletonUsages :skeleton="selectedSkeleton" />
          </div>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script>
import { defineComponent, ref, computed, onMounted, watch } from 'vue'
import { skeletonService } from 'src/services/skeleton.service'
import { useStateHolder } from 'src/composables/useStateHolder'
import SkeletonSquares from 'src/components/skeletons/SkeletonSquares.vue'
import SkeletonUsages from 'src/components/skeletons/SkeletonUsages.vue'

export default defineComponent({
  name: 'SkeletonExplorerPage',
  components: { SkeletonSquares, SkeletonUsages },
  setup () {
    const skeletons = ref([])
    const loadingList = ref(false)
    const selectedSkeleton = ref(null)
    const searchQuery = ref('')

    const filteredSkeletons = computed(() => {
      const q = (searchQuery.value || '').trim().toLowerCase()
      if (!q) return skeletons.value
      return skeletons.value.filter(s =>
        (s.name || '').toLowerCase().includes(q) ||
        (s.path || '').toLowerCase().includes(q))
    })

    // The selection and the filter come back with the page.
    const holder = useStateHolder({ selected: null, query: '' }, { targetType: 'skeleton' })
    const selectSkeleton = (s) => {
      selectedSkeleton.value = s
      holder.state.selected = s ? { id: s.id, name: s.name, path: s.path } : null
    }
    watch(searchQuery, (q) => { holder.state.query = q || '' })

    onMounted(async () => {
      loadingList.value = true
      try {
        // first-class skeletons only; each square digs out its own instances
        const r = await skeletonService.list({ origins: true })
        if (r.success) skeletons.value = r.skeletons
      } catch (_) { skeletons.value = [] }
      loadingList.value = false
      if (holder.state.selected) selectedSkeleton.value = holder.state.selected
      if (holder.state.query) searchQuery.value = holder.state.query
      await holder.restore()
    })

    return { loadingList, filteredSkeletons, selectedSkeleton, selectSkeleton, searchQuery }
  }
})
</script>

<style lang="scss" scoped>
.skeleton-explorer__roots {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
</style>
