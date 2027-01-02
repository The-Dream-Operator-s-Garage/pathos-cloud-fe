<template>
  <!-- WHO SIGNS, AS A CHIP (2026-12-30, user ask: "create a tiny chip and also
       make the dropdown enriched enough for the author to find their
       publishing entity"). The chip is the card byline's author pill at one
       row: face, name, the organizations. Its menu lists every identity the
       login can sign as, each with the face and the seats a reader will see
       on the published card. -->
  <button
    ref="chipEl"
    type="button"
    class="author-chip"
    :class="{ 'is-fixed': single }"
    :aria-label="$t('maker.header.publishingAs') + ': ' + selectedName"
    :title="$t('maker.header.publishingAs') + ': ' + selectedName + (locked ? '. ' + $t('maker.author.locked') : '')"
    :aria-haspopup="single ? undefined : 'listbox'"
    :aria-expanded="single ? undefined : String(open)"
  >
    <EntityAvatar v-if="selected" :key="selected.id" :entity="faceOf(selected)" :size="16" />
    <q-icon v-else name="person" size="14px" />
    <span class="author-chip__name">{{ selectedName }}</span>
    <span v-if="selected && seatsOf(selected).length" class="author-chip__orgs">
      <OrgLogoChip v-for="a in seatsOf(selected).slice(0, SEATS)" :key="a.org.id" :org="a.org" :size="13" :link="false" />
      <span v-if="moreOf(selected).length" class="author-more" :title="moreOf(selected).join(', ')">+{{ moreOf(selected).length }}</span>
    </span>
    <q-icon v-if="!single" name="expand_more" size="13px" class="author-chip__caret" />

    <q-menu
      v-if="!single"
      v-model="open"
      anchor="bottom left" self="top left" :offset="[0, 3]"
      no-refocus style="border-radius: 6px"
      @show="onShow"
      @hide="chipEl?.focus()"
    >
      <div class="author-menu__box" @keydown="onKey">
        <label class="author-menu__search">
          <q-icon name="search" size="13px" />
          <input
            ref="searchEl"
            v-model="needle"
            type="text"
            :placeholder="$t('maker.author.search')"
            :aria-label="$t('maker.author.search')"
          >
        </label>
        <div ref="listEl" class="author-menu__list" role="listbox" :aria-label="$t('maker.header.publishingAs')">
          <button
            v-for="o in shown"
            :key="o.id"
            type="button"
            role="option"
            class="author-row"
            :class="{ 'is-on': o.id === modelValue }"
            :aria-selected="String(o.id === modelValue)"
            :style="needle ? undefined : { paddingLeft: (6 + (o.depth || 0) * 14) + 'px' }"
            @click.stop="pick(o)"
          >
            <EntityAvatar :entity="faceOf(o)" :size="28" />
            <span class="author-row__who">
              <span class="author-row__line">
                <span class="author-row__name">{{ o.display_name }}</span>
                <span class="author-row__meta">{{ metaOf(o) }}</span>
              </span>
              <span v-if="seatsOf(o).length" class="author-row__seats">
                <span
                  v-for="a in seatsOf(o).slice(0, SEATS)"
                  :key="a.org.id"
                  class="author-row__seat"
                  :class="{ 'is-active': a.active }"
                  :title="a.org.name"
                >
                  <OrgLogoChip :org="a.org" :size="14" :link="false" />
                  <span class="author-row__org">{{ a.org.name }}</span>
                  <q-icon
                    v-for="b in a.badges" :key="b.member_id"
                    :name="roleBadgeGlyph(b)" size="12px" :title="roleBadgeTitle(a.org, b)"
                  />
                </span>
                <span v-if="moreOf(o).length" class="author-more" :title="moreOf(o).join(', ')">+{{ moreOf(o).length }}</span>
              </span>
            </span>
            <q-icon v-if="o.id === modelValue" name="check" size="14px" class="author-row__check" />
          </button>
          <div v-if="!shown.length" class="author-menu__none">{{ $t('maker.author.noMatch') }}</div>
        </div>
      </div>
    </q-menu>
  </button>
</template>

<script>
import { defineComponent, ref, computed, nextTick, onMounted } from 'vue'
import EntityAvatar from 'src/components/entities/EntityAvatar.vue'
import OrgLogoChip from 'src/components/organizations/OrgLogoChip.vue'
import { authService } from 'src/services/auth.service'
import { roleBadgeGlyph, roleBadgeTitle } from 'src/utils/roleBadges'
import { t } from 'src/i18n'

// Organizations drawn per identity; the rest are a count whose tooltip names them.
const SEATS = 3

export default defineComponent({
  name: 'AuthorPicker',
  components: { EntityAvatar, OrgLogoChip },
  props: {
    // v-model: the selected entity id
    modelValue: { type: Number, default: null },
    // Shown, not chosen: what it signs is already saved.
    locked: { type: Boolean, default: false }
  },
  emits: ['update:modelValue', 'options-loaded'],

  setup (props, { emit }) {
    const options = ref([])
    const open = ref(false)
    const needle = ref('')
    const searchEl = ref(null)
    const listEl = ref(null)
    // `no-refocus`: Quasar's own refocus lands before Enter is released, and
    // the release toggles the menu open again; ours waits for the close.
    const chipEl = ref(null)

    const selected = computed(() => options.value.find(o => o.id === props.modelValue) || null)
    // An id with no row (the read failed, a stale draft) still says which one.
    const selectedName = computed(() => selected.value?.display_name ||
      (props.modelValue != null ? t('maker.author.entity', { id: props.modelValue }) : '…'))
    const single = computed(() => props.locked || options.value.length <= 1)

    // An organization's face is its logo; everyone else's is their photo. The
    // photo stays undefined until the cards land, and the avatar finds its own.
    const faceOf = (o) => {
      const e = { id: o.id, path: o.path, display_name: o.display_name }
      if (o.card) e.photo = o.card.photo || (o.kind === 'ORGANIZATION' ? o.card.org?.logo : null) || null
      return e
    }
    // The seats a reader sees on this author's card, the signing one first.
    // An organization signing as itself wears none.
    const seatsOf = (o) => [...(o.card?.affiliations || [])].sort((a, b) => Number(!!b.active) - Number(!!a.active))
    const moreOf = (o) => seatsOf(o).slice(SEATS).map(a => a.org.name)
    const metaOf = (o) => [
      t('common.entityKind.' + (o.kind === 'ORG_ALTER_EGO' ? 'ALTER_EGO' : o.kind)),
      o.card?.username && '@' + o.card.username,
      o.role_title,
      o.acting && t('maker.author.acting')
    ].filter(Boolean).join(' · ')

    const wordsOf = (o) => [o.display_name, metaOf(o), ...seatsOf(o).map(a => a.org.name)].join(' ').toLowerCase()
    const shown = computed(() => {
      const q = needle.value.toLowerCase().trim()
      return q ? options.value.filter(o => wordsOf(o).includes(q)) : options.value
    })

    const pick = (o) => {
      emit('update:modelValue', o.id)
      open.value = false
    }
    const onShow = async () => {
      needle.value = ''
      await nextTick()
      searchEl.value?.focus()
      listEl.value?.querySelector('.is-on')?.scrollIntoView({ block: 'nearest' })
    }
    // Arrows walk the rows from the search box; Enter there takes the first.
    const onKey = (e) => {
      const rows = [...(listEl.value?.querySelectorAll('.author-row') || [])]
      const at = rows.indexOf(document.activeElement)
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        const next = at + (e.key === 'ArrowDown' ? 1 : -1)
        if (next < 0) searchEl.value?.focus()
        else rows[Math.min(next, rows.length - 1)]?.focus()
      } else if (e.key === 'Enter' && at < 0 && shown.value.length) {
        e.preventDefault()
        pick(shown.value[0])
      }
    }

    const take = (result) => {
      // An organization the caller is only a member of lists its mask but
      // cannot be signed as: that row leaves the menu.
      options.value = result.authorables.filter(o => o.switchable !== false)
      emit('options-loaded', result.authorables)
    }

    onMounted(async () => {
      try {
        const result = await authService.getAuthorables()
        if (!result.success) return
        take(result)
        // Default: the identity acting right now, else the root. A restored
        // draft's author is kept only while it is still in the list.
        const acting = result.authorables.find(o => o.acting) ||
          result.authorables.find(o => o.kind === 'USER')
        const known = result.authorables.some(o => o.id === props.modelValue)
        if (acting && !known && !props.locked) emit('update:modelValue', acting.id)
        // The faces and seats come second: reading every profile is slower
        // than the names, and the chip must not wait for it.
        const full = await authService.getAuthorables({ cards: true })
        if (full.success) take(full)
      } catch (_) { /* the names, or the id, stand alone */ }
    })

    return { SEATS, moreOf, options, open, needle, searchEl, listEl, chipEl, selected, selectedName, single, shown, faceOf, seatsOf, metaOf, pick, onShow, onKey, roleBadgeGlyph, roleBadgeTitle }
  }
})
</script>

<style lang="scss" scoped>
.author-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  box-sizing: border-box;
  height: var(--maker-field-h, 22px);
  min-width: 0;
  max-width: 100%;
  padding: 0 4px 0 2px;
  border: 1px solid var(--maker-contrast);
  border-radius: var(--maker-field-r, 5px);
  background: var(--light-cream);
  color: var(--entity-ink, #263238);
  font-family: var(--font-display);
  font-size: 11px;
  line-height: 1;
  cursor: pointer;
  &:hover { background: var(--maker-pale); }
  &:focus-visible { outline: 1px solid var(--maker-contrast); outline-offset: 1px; }
  &.is-fixed { cursor: default; }
  :deep(.entity-avatar) { border-radius: 4px; }
}
.author-chip__name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.3;
}
.author-more { font-family: var(--font-body); font-size: 10px; line-height: 18px; color: var(--entity-accent, #546e7a); }
.author-chip__orgs { display: inline-flex; align-items: center; gap: 2px; flex: 0 0 auto; }
.author-chip__caret { color: var(--maker-contrast); flex: 0 0 auto; }

// the marks stop clicks on themselves; here the whole chip and row are the door
.author-chip__orgs, .author-row__seat { :deep(.org-logo-chip) { pointer-events: none; } }

.author-menu__box {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: min(360px, 92vw);
  max-height: 320px;
  border: 1px solid var(--maker-contrast);
  border-radius: 6px;
  overflow: hidden;
  background: var(--light-cream);
  color: var(--entity-ink, #263238);
  font-family: var(--font-display);
}
.author-menu__search {
  display: flex;
  align-items: center;
  gap: 5px;
  flex: 0 0 auto;
  padding: 5px 8px;
  border-bottom: 1px solid var(--grey-5);
  input {
    flex: 1 1 auto;
    min-width: 0;
    border: 0;
    outline: 0;
    background: transparent;
    font-family: var(--font-display);
    font-size: 12px;
    color: var(--ink);
  }
}
.author-menu__list { overflow-y: auto; padding: 3px; }
.author-menu__none { padding: 8px; font-size: 11px; color: var(--ink-mute); }

.author-row {
  display: flex;
  align-items: center;
  gap: 7px;
  width: 100%;
  padding: 3px 6px;
  border: 1px solid transparent;
  border-radius: 5px;
  background: transparent;
  color: inherit;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  &:hover, &:focus-visible { background: var(--grey-3); outline: none; }
  &.is-on { background: var(--grey-2); border-color: var(--grey-5); }
  :deep(.entity-avatar) { border-radius: 5px; }
}
.author-row__who { display: flex; flex-direction: column; gap: 2px; flex: 1 1 auto; min-width: 0; }
.author-row__line { display: flex; align-items: baseline; gap: 6px; min-width: 0; }
.author-row__name,
.author-row__meta { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; line-height: 1.35; }
.author-row__name { font-size: 12px; flex: 0 1 auto; }
.author-row__meta { font-family: var(--font-body); font-size: 10px; flex: 0 4 auto; color: var(--entity-accent, #546e7a); }
.author-row__seats {
  display: flex;
  flex-wrap: wrap;
  gap: 2px;
  min-width: 0;
}
// the card byline's seat: the mark, then a glyph per role
.author-row__seat {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  box-sizing: border-box;
  height: 18px;
  max-width: 150px;
  padding: 0 3px 0 1px;
  border: 1px solid rgba(var(--ink-rgb), 0.18);
  border-radius: 6px;
  background: var(--grey-2);
  color: var(--entity-accent, #546e7a);
  &.is-active { border-color: var(--entity-accent, #546e7a); }
  :deep(.org-logo-chip__mark) { border-radius: 4px; box-shadow: none; }
}
.author-row__org { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 10px; line-height: 1.3; }
.author-row__check { color: var(--maker-contrast); }
</style>
