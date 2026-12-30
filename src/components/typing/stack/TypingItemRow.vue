<template>
  <!-- ONE WRITTEN ITEM (keylogger wave 2, F4; plan § 4.2) — a node or a post
       the entity's typing is bound to, as a row of the family's chips:
         ▸ │ ▢ node / My note │ ⌨ 3 blocks · 2 versions │ 🕓 2m ago │ ● complete
       (the name chip IS the kind chip: its glyph and word say node or post)
       The row opens that text's typing trace in the side viewer. The caret
       unfolds its sub-paths (GET /api/refs/typing?ref=): one row per version
       (opens the trace at that version) and, under a version, its blocks
       (each opens that TYPING_BLOCK). Nothing here changes the route.
       The chips inside a row are faces, not doors (`pointer-events: none` in
       the panel's style): the row is the one click surface. -->
  <div class="typing-item" data-testid="typing-item" :data-ref="item.ref" :class="{ 'is-open': open }">
    <div class="typing-row">
      <button
        type="button"
        class="typing-row__caret"
        :aria-expanded="open ? 'true' : 'false'"
        :aria-label="open ? $t('typing.item.hide') : $t('typing.item.show')"
        :title="open ? $t('typing.item.hide') : $t('typing.item.show')"
        data-testid="typing-item-caret"
        @click="toggle"
      >
        <q-icon :name="open ? 'expand_more' : 'chevron_right'" size="14px" />
      </button>
      <button
        type="button"
        class="typing-row__body"
        data-typing-open="item"
        :title="$t('typing.item.open', { name: item.title || item.ref })"
        @click="openItem"
      >
        <MicroChip
          :kind="item.isPost ? 'posts' : 'nodes'"
          :hash-str="hash"
          :full-address="item.post || item.ref"
          :display="item.title"
          :verify="false"
          :expand="false"
          class="typing-row__name"
        />
        <MicroChip v-if="kindLabel" kind="labels" dense :display="kindLabel" :verify="false" :expand="false" />
        <MicroChip kind="skeletons" icon="keyboard" dense :display="countWords" :verify="false" :expand="false" />
        <MicroChip v-if="ago" kind="moments" dense :display="ago" :full-address="$t('typing.lastTyped', { when: whenText(item.last) })" :verify="false" :expand="false" />
        <span v-if="status" class="typing-pill" :class="'is-' + status.tone" :title="status.title">
          <q-icon :name="status.icon" size="10px" />{{ status.word }}
        </span>
      </button>
    </div>

    <div v-if="open" class="typing-item__sub" data-testid="typing-item-sub">
      <span v-if="sub.state === 'loading'" class="typing-pill is-quiet"><q-spinner-dots size="12px" /></span>
      <span v-else-if="note" class="typing-pill is-quiet" data-testid="typing-item-note">
        <q-icon :name="note.icon" size="10px" />{{ $t(note.textKey) }}
        <button v-if="note.retry" type="button" class="typing-pill__act" @click="load">{{ $t('common.action.retry') }}</button>
      </span>

      <div
        v-for="(v, i) in sub.versions"
        :key="v.ref || i"
        class="typing-ver"
        data-testid="typing-item-version"
        :data-version="v.ref"
      >
        <div class="typing-row">
          <span class="typing-pill is-ord mono" :title="$t('typing.version.ordinal', { number: i + 1 })">v{{ i + 1 }}</span>
          <LockedChip v-if="v.locked" :address="v.ref" />
          <button
            v-else
            type="button"
            class="typing-row__body"
            data-typing-open="version"
            :title="$t('typing.item.openVersion', { number: i + 1 })"
            @click="openVersion(v)"
          >
            <MicroChip kind="nodes" :path="v.ref" collapsed :verify="false" :expand="false" />
            <MicroChip v-if="v.created_at" kind="moments" dense :display="stamp(v.created_at)" :full-address="$t('typing.version.created', { when: whenText(v.created_at) })" :verify="false" :expand="false" />
            <span v-if="statusOf(v)" class="typing-pill" :class="'is-' + statusOf(v).tone" :title="statusOf(v).title">
              <q-icon :name="statusOf(v).icon" size="10px" />{{ statusOf(v).word }}
            </span>
          </button>
        </div>
        <div class="typing-ver__blocks">
          <template v-for="(b, j) in v.blocks || []" :key="j">
            <TypingBlockRow :block="b" @opened="$emit('opened')" />
          </template>
          <span v-if="!(v.blocks || []).length" class="typing-pill is-gap" :title="$t('typing.version.unaccountedHint')">
            <q-icon name="keyboard_hide" size="10px" />{{ $t('typing.version.unaccounted') }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { defineComponent, ref, reactive, computed } from 'vue'
import MicroChip from 'src/components/shared/MicroChip.vue'
import LockedChip from 'src/components/shared/LockedChip.vue'
import TypingBlockRow from './TypingBlockRow.vue'
import { timeAgo } from 'src/utils/time'
import { statusMeta, fmtStamp, whenText } from 'src/utils/typingView'
import { t } from 'src/i18n'
import { openTypingTrace, fetchSubPaths } from './typingStack'

const NOTES = {
  none: { icon: 'keyboard_hide', textKey: 'typing.item.none' },
  missing: { icon: 'keyboard_hide', textKey: 'typing.item.missing' },
  locked: { icon: 'lock', textKey: 'typing.item.locked' },
  error: { icon: 'cloud_off', textKey: 'typing.item.unread', retry: true }
}

export default defineComponent({
  name: 'TypingItemRow',
  components: { MicroChip, LockedChip, TypingBlockRow },
  props: {
    // A normalized item (typingStack.js `normalizeItem`), never a stub.
    item: { type: Object, required: true }
  },
  emits: ['opened'],
  setup (props, { emit }) {
    const open = ref(false)
    const sub = reactive({ state: 'idle', versions: [], head: null })

    const hash = computed(() => (props.item.post || props.item.ref).split('/').pop())
    const countWords = computed(() => [
      t('typing.count.blocks', { count: props.item.blocks }, props.item.blocks),
      props.item.versions == null ? '' : t('typing.count.versions', { count: props.item.versions }, props.item.versions)
    ].filter(Boolean).join(' · '))
    const ago = computed(() => (props.item.last ? timeAgo(props.item.last) : ''))
    // The door states the element kind (`nodes`, `posts`), which the name
    // chip already wears as its glyph and word. Anything finer (a label's
    // name) gets the label chip.
    const kindLabel = computed(() => (/^(node|post|skeleton)s?$/i.test(props.item.kind || '') ? '' : props.item.kind))
    const status = computed(() => statusMeta(props.item.status))
    const statusOf = (v) => statusMeta(v.status)
    const stamp = fmtStamp

    const load = async () => {
      sub.state = 'loading'
      const r = await fetchSubPaths(props.item.ref)
      sub.versions = r.versions
      sub.head = r.head || null
      sub.state = r.state === 'ok' && !r.versions.length ? 'none' : r.state
    }
    const toggle = () => {
      open.value = !open.value
      if (open.value && (sub.state === 'idle' || sub.state === 'error')) load()
    }
    const note = computed(() => NOTES[sub.state] || null)

    // The trace is asked by the item's own ref, so every version is listed
    // whichever one is pressed; `version` is where the viewer scrolls.
    const openItem = () => {
      if (openTypingTrace(props.item.ref, { label: props.item.title })) emit('opened')
    }
    const openVersion = (v) => {
      if (openTypingTrace(sub.head || props.item.ref, { version: v.ref, label: props.item.title })) emit('opened')
    }

    return { open, sub, whenText, hash, countWords, ago, kindLabel, status, statusOf, stamp, note, load, toggle, openItem, openVersion }
  }
})
</script>
