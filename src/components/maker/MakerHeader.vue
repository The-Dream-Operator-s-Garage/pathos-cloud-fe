<template>
  <!-- TWO DENSE ROWS, NO CAPTIONS (2026-12-30, user ask: "remove the titles
       before the input fields and make them denser"): the title, then who
       signs beside the label search, then the labels the element will wear.
       Each control names itself, by its placeholder or its face. -->
  <div class="maker-header" :class="{ 'is-compact': compact, 'is-dense': dense }">
    <div v-if="hasTitle" class="header-field"><slot name="title" /></div>

    <div class="header-row">
      <AuthorPicker v-model="localAuthorId" :locked="authorLocked" class="header-author" @options-loaded="onAuthorablesLoaded" />
      <div class="header-field">
        <LabelPicker :exclude-ids="userLabelIds" @picked="onLabelPicked" />
      </div>
    </div>

    <LabelBox
      :author="selectedAuthor"
      :canonic-labels="canonicLabels"
      :user-labels="userLabels"
      @remove-label="removeLabel"
    />
  </div>
</template>

<script>
import { defineComponent, ref, computed, watch } from 'vue'
import AuthorPicker from './AuthorPicker.vue'
import LabelPicker from './LabelPicker.vue'
import LabelBox from './LabelBox.vue'

export default defineComponent({
  name: 'MakerHeader',
  components: { AuthorPicker, LabelPicker, LabelBox },

  props: {
    // The maker's selected node type id (used to derive the canonic NODE > {type} chip)
    typeId: { type: Number, default: 1 },
    // Canonic labels the backend will auto-attach (display-only).
    // Shape: [{ id, name, ancestor_id, ancestorName, ... }]
    canonicLabels: { type: Array, default: () => [] },
    // Compact density (smaller fonts, tighter gaps) for inline reply forms
    compact: { type: Boolean, default: false },
    // The dock's density: the default box, without the embed's smaller one
    dense: { type: Boolean, default: false },
    // Restore-state seeds for reopened drafts (MakerDock keys this component
    // by draft id, so a tab switch remounts with the draft's saved values).
    initialAuthorId: { type: Number, default: null },
    // The element exists: who signed it no longer changes.
    authorLocked: { type: Boolean, default: false },
    initialLabels: { type: Array, default: () => [] }
  },

  emits: ['update:authorEntityId', 'update:labelIds', 'update:userLabels'],

  setup (props, { emit, slots }) {
    const hasTitle = computed(() => !!slots.title)
    const localAuthorId = ref(props.initialAuthorId)
    const authorables = ref([])
    const userLabels = ref([...props.initialLabels]) // [{ id, name, parent_name, path, ... }]
    const userLabelIds = computed(() => userLabels.value.map(l => l.id))

    const selectedAuthor = computed(() =>
      authorables.value.find(a => a.id === localAuthorId.value) || null
    )

    const onAuthorablesLoaded = (opts) => { authorables.value = opts }

    const onLabelPicked = (leaf) => {
      if (userLabelIds.value.includes(leaf.id)) return
      userLabels.value.push(leaf)
    }

    const removeLabel = (id) => {
      userLabels.value = userLabels.value.filter(l => l.id !== id)
    }

    watch(localAuthorId, (v) => emit('update:authorEntityId', v), { immediate: true })
    watch(userLabelIds, (ids) => {
      emit('update:labelIds', ids)
      emit('update:userLabels', [...userLabels.value])
    })

    return {
      hasTitle,
      localAuthorId,
      userLabels,
      userLabelIds,
      selectedAuthor,
      onAuthorablesLoaded,
      onLabelPicked,
      removeLabel
    }
  }
})
</script>

<style lang="scss" scoped>
.maker-header {
  // the box every control in the header shares, the author chip included
  --maker-field-h: 24px;
  --maker-field-r: 5px;

  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-bottom: 8px;
}
.maker-header.is-compact {
  --maker-field-h: 22px;
  gap: 4px;
  margin-bottom: 6px;
}

.header-row {
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
}
.header-author { flex: 0 1 auto; max-width: 55%; }
.header-field { flex: 1 1 auto; min-width: 0; }

// THE FIELD: paper, one hairline in the window's contrast, the 5px corner the
// label plates and the tabs wear. Stated once here for the title (slotted) and
// the label search (a child): `:deep()` anchors on this component's element, so
// it reaches both. The dials follow the host window, teal in the uploader.
.header-field :deep(.q-field--outlined) {
  .q-field__control {
    height: var(--maker-field-h);
    min-height: var(--maker-field-h);
    padding: 0 3px 0 7px;
    border-radius: var(--maker-field-r);
    background: var(--paper-card);

    // Quasar draws the rim and the focus ring on these two; without `inherit`
    // the box rounds and its rim stays square
    &::before { border: 1px solid var(--maker-contrast); border-radius: inherit; }
    &::after { border-radius: inherit; }
  }
  &:hover .q-field__control::before { border-color: var(--maker-deep); }

  // A `use-input` field takes its height from `min-height`: zero collapses it.
  .q-field__native,
  .q-field__input {
    padding: 0;
    min-height: calc(var(--maker-field-h) - 2px);
    line-height: 1.2;
    font-size: 13px;
    color: var(--ink);
  }
  .q-field__marginal { height: var(--maker-field-h); }
  .q-icon { color: var(--maker-contrast); font-size: 16px; }
}
.header-field :deep(input::placeholder) { color: var(--maker-contrast); opacity: 0.65; }
</style>
