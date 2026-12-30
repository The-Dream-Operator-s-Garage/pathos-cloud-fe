<template>
  <!-- THE TRANSLATE KEY (doc/ui/shared-b.md § Translation).

       THE BRIEF (specs/styling.md § Brief for a new component):
         Name and folder     shared/TranslateKey.vue, with TranslatePanel,
                             TranslateLine and TranslateGlyph beside it
         What it shows       a tool: this element's text in another language
         Colour family       the element's kind (`kind`, kinds.js)
         Size tier           a bar piece: one 16px act in the card's cap cell
         Family member       none wrapped; it stands among the cap's acts
         What it nests       the panel, in a menu anchored to it
         Frieze              none here; the panel's head has one of 2 rows
         Corners             5px, the cap act's own; the filled tile the same
         Phone               the same cell; the panel's rows grow to 36px
         New tokens          none

       It asks the API nothing until it is pressed. -->
  <span v-if="!off" class="translate-key" :style="ink">
    <button
      ref="keyEl"
      type="button"
      class="translate-key__btn"
      :class="['is-' + look, { 'is-open': open, 'translate-key__btn--bar': bar }]"
      :title="title"
      :aria-label="title"
      :aria-expanded="open ? 'true' : 'false'"
      aria-haspopup="dialog"
      :aria-busy="look === 'working' ? 'true' : null"
      :data-obs="obs"
      data-testid="translate-key"
      :data-look="look"
      @click.stop.prevent="onPress"
    >
      <TranslateGlyph :turning="look === 'working'" />
      <i v-if="look === 'ready' || look === 'failed'" class="translate-key__dot" />
    </button>
    <!-- `no-parent-event`: the press decides, because a finished translation
         is shown without opening anything. -->
    <q-menu
      v-model="open"
      no-parent-event
      class="translate-menu"
      anchor="bottom middle"
      self="top middle"
      :offset="[0, 5]"
      :max-width="'min(300px, calc(100vw - 16px))'"
      transition-duration="120"
      @hide="onHide"
    >
      <TranslatePanel :address="address" :kind="kind" @close="open = false" />
    </q-menu>
    <span v-if="state" class="translate-key__say" role="status">{{ said }}</span>
  </span>
</template>

<script>
import { defineComponent, ref, computed, nextTick, watch } from 'vue'
import TranslateGlyph from './TranslateGlyph.vue'
import TranslatePanel from './TranslatePanel.vue'
import { useTranslation, languageName, problemText } from 'src/composables/useTranslation'
import { kindFor } from 'src/utils/kinds'
import { t } from 'src/i18n'

let minted = 0

export default defineComponent({
  name: 'TranslateKey',
  components: { TranslateGlyph, TranslatePanel },
  props: {
    // 'skeletons/<hash>' (a post answers to its skeleton) or 'nodes/<hash>'.
    address: { type: String, default: '' },
    kind: { type: String, default: 'posts' },
    // In a window's bar the acts are 22px and take the bar's ink.
    bar: { type: Boolean, default: false },
    obs: { type: String, default: 'card.cap.translate' }
  },
  setup (props) {
    const me = ++minted
    const keyEl = ref(null)
    const open = ref(false)
    const tr = useTranslation(() => props.address, { hold: true })
    const { state } = tr

    const look = computed(() => {
      const s = state.value
      if (!s) return 'idle'
      if (s.open || s.ordering || (s.loading && !open.value)) return 'working'
      if (s.problem?.run) return 'failed'
      if (s.showing) return 'shown'
      if (tr.view.value === 'have' || tr.view.value === 'ready') return 'ready'
      return 'idle'
    })
    const title = computed(() => {
      const s = state.value
      if (look.value === 'working') return s.open ? t('translate.key.working', { language: languageName(s.open.lang) }) : t('translate.panel.loading')
      if (look.value === 'shown') return t('translate.key.shown', { language: languageName(tr.face.value.lang) })
      if (look.value === 'ready') return t('translate.key.ready')
      return look.value === 'failed' ? t('translate.key.failed') : t('translate.key.idle')
    })
    // Only the key pressed last speaks: the same element may be drawn twice.
    const said = computed(() => {
      const s = state.value
      if (!s || s.speaker !== me) return ''
      const f = tr.face.value
      switch (s.say) {
        case 'working': return t('translate.say.working', { language: languageName(s.open?.lang || s.lang) })
        case 'done': return f ? t('translate.say.done', { language: languageName(f.lang) }) : ''
        case 'same': return f ? t('translate.line.same', { language: languageName(f.lang) }) : ''
        case 'original': return t('translate.say.original')
        case 'failed': return problemText(s.problem)
        default: return ''
      }
    })
    const ink = computed(() => {
      const k = kindFor(props.kind)
      return { '--translate-accent': k.color, '--translate-ink': k.ink }
    })

    const onPress = async () => {
      if (open.value) { open.value = false; return }
      if (await tr.press(me)) open.value = true
    }
    // Back to the key, unless the reader has already gone elsewhere.
    const onHide = async () => {
      await nextTick()
      if (!document.activeElement || document.activeElement === document.body) keyEl.value?.focus?.({ preventScroll: true })
    }
    watch(() => props.address, () => { open.value = false })
    return { keyEl, open, state, look, title, said, ink, onPress, onHide, off: tr.off }
  }
})
</script>

<style scoped lang="scss">
.translate-key { display: inline-flex; position: relative; }
.translate-key__btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  padding: 0;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--grey-8);
  cursor: pointer;
  transition: background 0.12s, color 0.12s;
  &:hover, &.is-open { background: rgba(var(--ink-rgb), 0.08); color: var(--grey-9); }
  &:focus-visible { outline: 2px solid var(--translate-ink); outline-offset: 1px; }
  &.is-working { color: var(--translate-accent); }
  // Fired in the kind's ink while the text on the card is a translation.
  &.is-shown { background: var(--translate-ink); color: var(--light-cream); }
  &.is-shown .translate-glyph { width: 11px; height: 11px; }
}
.translate-key__btn--bar {
  width: 22px;
  height: 22px;
  border-radius: 6px;
}
.translate-key__dot {
  position: absolute;
  top: 0;
  right: -2px;
  width: 4px;
  height: 4px;
  background: var(--translate-accent);
  .is-failed & { background: var(--red-9, #c62828); }
}
.translate-key__say {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
</style>
