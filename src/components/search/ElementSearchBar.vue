<template>
  <!-- ONE KIND'S SEARCH BAR: the field of the side viewer's board at any
       width, in its kind's colours. Use the wrapper of the kind you want
       (PostSearchBar, EntitySearchBar…); it opens what is picked, or hands it
       to a host that listens to `pick`. The list is a menu on the page's top
       layer, so a host that clips its content does not cut it. -->
  <div
    ref="rootEl"
    class="element-search"
    :class="{ 'is-open': showing }"
    :style="tone"
    :data-kind="kind"
    @click="inputEl && inputEl.focus()"
  >
    <q-icon :name="icon" size="14px" class="element-search__icon" :class="{ 'is-thinking': pending > 0 }" />
    <input
      ref="inputEl"
      v-model="q"
      class="element-search__input"
      type="search"
      spellcheck="false"
      autocomplete="off"
      data-typing-surface="SEARCH"
      :data-typing-field="kind + '-search-bar'"
      :placeholder="placeholder || $t(`shared.search.find.${kind}`)"
      :aria-label="$t('viewer.search.field', { scope: $t(`viewer.search.kind.${kind}`) })"
      @focus="onFocus"
      @keydown.down.prevent="move(1)"
      @keydown.up.prevent="move(-1)"
      @keydown.enter.prevent="pick(flat[active], $event)"
      @keydown.esc.prevent.stop="close"
    >
    <q-menu
      ref="menuEl"
      :model-value="showing"
      :target="rootEl || true"
      no-parent-event no-focus no-refocus fit
      anchor="bottom left" self="top left" :offset="[0, 4]"
      transition-duration="80"
      class="element-search__menu"
      @update:model-value="(v) => { if (!v) open = false }"
    >
      <SearchDrop
        v-model:active="active"
        :groups="groups" :flat="flat" :pending="pending" :query="q"
        @pick="pick"
      />
    </q-menu>
  </div>
</template>

<script>
import { defineComponent, ref, computed, toRef, watch, nextTick, onMounted } from 'vue'
import SearchDrop from 'src/components/search/SearchDrop.vue'
import { SEARCH_KINDS, useElementSearch } from 'src/composables/useElementSearch'
import { useClipboardAddress } from 'src/composables/useClipboardAddress'
import { openInSideViewer, useFlyoutViewersStore } from 'src/stores/flyoutViewers'
import { kindFor } from 'src/utils/kinds'

export default defineComponent({
  name: 'ElementSearchBar',
  components: { SearchDrop },
  props: {
    kind: { type: String, required: true, validator: (k) => SEARCH_KINDS.includes(k) },
    placeholder: { type: String, default: '' },
    // Hand the picked row to the host and open nothing.
    pickOnly: { type: Boolean, default: false },
    // Offer the element whose address is on the clipboard: on 'focus', also as
    // the bar appears ('open'), or never ('off').
    clipboard: { type: String, default: 'focus', validator: (v) => ['off', 'focus', 'open'].includes(v) },
    // Wear the host's `--search-plate` / `--search-tone` and not the kind's.
    hostTone: { type: Boolean, default: false }
  },
  // `pick` carries `{ id, kind, address, hash, primary, secondary }`
  emits: ['pick'],
  setup (props, { emit, expose }) {
    const rootEl = ref(null)
    const inputEl = ref(null)
    const menuEl = ref(null)
    const meta = computed(() => kindFor(props.kind))
    const tone = computed(() => props.hostTone ? null : { '--search-plate': meta.value.ink, '--search-tone': meta.value.color })

    const clip = useClipboardAddress(() => [props.kind])
    const search = useElementSearch({ scope: toRef(props, 'kind'), suggested: clip.hit })
    const { q, open, groups } = search

    const look = async () => {
      if (props.clipboard === 'off') return null
      return clip.look()
    }
    const onFocus = () => {
      open.value = true
      if (!q.value.trim()) look()
    }
    onMounted(async () => {
      if (props.clipboard === 'open' && await look()) open.value = true
    })
    // the menu measures itself once: a list that grew needs a new place
    watch(groups, async () => {
      await nextTick()
      if (menuEl.value) menuEl.value.updatePosition()
    })

    const close = () => {
      open.value = false
      if (inputEl.value) inputEl.value.blur()
    }
    const pick = (row, e) => {
      if (!row) return
      close()
      q.value = ''
      emit('pick', row)
      if (props.pickOnly) return
      const target = { kind: 'ref', ref: row.address, label: row.primary }
      if (e && (e.metaKey || e.ctrlKey)) useFlyoutViewersStore().spawn(target, { flyout: true })
      else openInSideViewer(target)
    }
    expose({ focus: () => inputEl.value && inputEl.value.focus() })

    return { ...search, rootEl, inputEl, menuEl, tone, icon: computed(() => meta.value.icon), onFocus, close, pick }
  }
})
</script>

<style scoped lang="scss">
// The field of SideSearchBoard's board: brown-1 under a wash of the tone, a
// carve, a 1px rim. The host sets the width; the height is 24px or its
// `--search-h`.
.element-search {
  --_plate: var(--search-plate, var(--grey-9));
  --_tone: var(--search-tone, var(--grey-7));
  --_rim: color-mix(in srgb, var(--_tone) 70%, white);
  --_face: color-mix(in srgb, var(--_tone) 12%, var(--brown-1));
  flex: 1 1 auto;
  min-width: 0;
  height: var(--search-h, 24px);
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 0 4px;
  border: 1px solid var(--_rim);
  border-radius: 3px;
  background: var(--_face);
  box-shadow:
    inset 0 1.5px 4px rgba(var(--ink-rgb-deep), 0.3),
    inset 0 -1px 0 rgba(255, 255, 255, 0.4);
  font-family: var(--font-display);
  cursor: text;
  &:focus-within, &.is-open { border-color: var(--_plate); }
}
.element-search__icon {
  flex: 0 0 auto;
  color: color-mix(in srgb, var(--_plate) 50%, var(--_tone));
  &.is-thinking { animation: element-search-think 0.9s ease-in-out infinite alternate; }
}
@keyframes element-search-think { to { opacity: 0.35; } }
.element-search__input {
  flex: 1 1 auto;
  min-width: 0;
  width: 0;
  height: 100%;
  padding: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--_plate);
  font: inherit;
  font-size: var(--search-font, 0.8em);
  text-overflow: ellipsis;
  &::placeholder { color: color-mix(in srgb, var(--_plate) 50%, var(--_tone)); opacity: 1; }
  &::-webkit-search-cancel-button { cursor: pointer; }
}
</style>

<style lang="scss">
// The list stands on the page's top layer: unscoped, named by its class.
.element-search__menu.q-menu {
  min-width: min(320px, 92vw) !important; // `fit` writes the bar's own width inline
  max-width: min(520px, 92vw);
  padding: 6px;
  border: 1px solid var(--grey-6);
  border-radius: 8px;
  background: var(--light-cream);
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.32);
  font-family: var(--font-display);
  scrollbar-width: thin;
}
</style>
