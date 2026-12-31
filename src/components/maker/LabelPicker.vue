<template>
  <div class="label-picker">
    <q-select
      ref="selectRef"
      v-model="searchValue"
      :options="filteredLeaves"
      :option-label="leafLabel"
      :option-value="leafValue"
      use-input
      input-debounce="0"
      hide-selected
      fill-input
      dense outlined :dark="false"
      :loading="loading"
      :placeholder="$t('maker.labelPicker.search')"
      :aria-label="$t('maker.header.labels')"
      class="picker-select"
      popup-content-class="picker-popup-light"
      :hide-dropdown-icon="false"
      @filter="onFilter"
      @update:model-value="onSelect"
    >
      <template #option="{ opt, itemProps }">
        <q-item v-bind="itemProps" dense class="leaf-option">
          <span class="leaf-plate">
            <q-icon name="label" size="10px" />
            <span v-if="opt.parent_name">{{ opt.parent_name }}</span>
            <span v-if="opt.parent_name" class="leaf-sep">›</span>
            <span class="leaf-name">{{ opt.name }}</span>
          </span>
        </q-item>
      </template>

      <template #no-option>
        <q-item dense>
          <q-item-section class="text-dim" style="font-size:0.82em;">
            {{ $t('maker.labelPicker.noMatch') }}
          </q-item-section>
        </q-item>
      </template>
    </q-select>
  </div>
</template>

<script>
import { defineComponent, ref, onMounted } from 'vue'
import { labelService } from 'src/services/label.service'

export default defineComponent({
  name: 'LabelPicker',
  props: {
    // Already-picked label ids (so we can hide them from the dropdown)
    excludeIds: { type: Array, default: () => [] }
  },
  emits: ['picked'],

  setup (props, { emit }) {
    const allLeaves = ref([]) // master list of {id, name, parent_name, ...}
    const filteredLeaves = ref([])
    const loading = ref(true)
    const searchValue = ref(null)
    const selectRef = ref(null)

    const leafLabel = (l) => l ? `[${l.parent_name || ''}] > ${l.name}` : ''
    const leafValue = (l) => l?.id

    const visibleLeaves = () =>
      allLeaves.value.filter(l => !props.excludeIds.includes(l.id))

    const onFilter = (needle, update) => {
      update(() => {
        const q = (needle || '').toLowerCase().trim()
        const base = visibleLeaves()
        filteredLeaves.value = !q
          ? base
          : base.filter(l => {
            const haystack = `${l.parent_name || ''} ${l.name}`.toLowerCase()
            return haystack.includes(q)
          })
      })
    }

    const onSelect = (leaf) => {
      if (!leaf) return
      emit('picked', leaf)
      // Reset input so the user can pick another without retyping
      searchValue.value = null
      if (selectRef.value) selectRef.value.blur()
    }

    onMounted(async () => {
      try {
        const result = await labelService.listLeaves()
        if (result.success) {
          allLeaves.value = result.leaves
          filteredLeaves.value = visibleLeaves()
        }
      } catch (_) { /* leave empty */ }
      loading.value = false
    })

    return {
      selectRef,
      searchValue,
      filteredLeaves,
      loading,
      leafLabel,
      leafValue,
      onFilter,
      onSelect
    }
  }
})
</script>

<style lang="scss" scoped>
.label-picker { min-width: 0; }
.picker-select { font-size: 0.78em; }

// A row is the label as every label section draws it (LabelBundleRail): red
// words on a cream plate, the leaf in bold.
.leaf-option { min-height: 24px; padding: 2px 6px; align-items: center; }
.leaf-plate {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 18px;
  padding: 0 5px;
  border: 1px solid var(--grey-5);
  border-radius: 4px;
  background: var(--light-cream);
  color: var(--red-9);
  font-family: 'Space Mono', monospace;
  font-size: 10px;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  white-space: nowrap;
}
.leaf-sep { opacity: 0.55; }
.leaf-name { color: var(--red-10); font-weight: 700; }
</style>
