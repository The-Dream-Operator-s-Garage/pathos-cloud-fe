<template>
  <!-- One quiet line over a text: it is a translation, whose, and the way
       back; or why there is none. Drawn only once this reader has a
       translation of the element in hand. It is a rail with the kind's tile
       at its head, never loose text on the card. -->
  <div v-if="line" class="translate-line" :class="'is-' + line.tone" :style="ink" data-testid="translate-line" @click.stop>
    <span class="translate-line__mark" aria-hidden="true"><TranslateGlyph /></span>
    <span class="translate-line__text" :title="line.text">{{ line.text }}</span>
    <button
      v-if="line.act"
      type="button"
      class="translate-line__act"
      data-obs="translate.line.act"
      :data-testid="'translate-line-' + line.act.key"
      @click.stop="line.act.go"
    >
      {{ line.act.word }}
    </button>
    <button
      v-if="line.tone !== 'shown'"
      type="button"
      class="translate-line__x"
      data-obs="translate.line.dismiss"
      data-testid="translate-line-dismiss"
      :title="$t('translate.act.dismiss')"
      :aria-label="$t('translate.act.dismiss')"
      @click.stop="dismiss"
    >
      <q-icon name="close" size="10px" />
    </button>
  </div>
</template>

<script>
import { defineComponent, computed } from 'vue'
import TranslateGlyph from './TranslateGlyph.vue'
import { useTranslation, languageName, agentName, problemText, isSame } from 'src/composables/useTranslation'
import { kindFor } from 'src/utils/kinds'
import { t } from 'src/i18n'

export default defineComponent({
  name: 'TranslateLine',
  components: { TranslateGlyph },
  props: {
    address: { type: String, default: '' },
    kind: { type: String, default: 'posts' }
  },
  setup (props) {
    const tr = useTranslation(() => props.address)
    const ink = computed(() => ({ '--translate-ink': kindFor(props.kind).ink }))
    const line = computed(() => {
      const s = tr.state.value
      if (!s || s.open || s.ordering) return null
      // Only a run's failure: a refusal is said in the panel, where it was asked.
      if (s.problem?.run) return { tone: 'bad', text: problemText(s.problem), act: { key: 'again', word: t('translate.act.again'), go: tr.retry } }
      const f = tr.face.value
      if (!f) return null
      if (s.showing) {
        return {
          tone: 'shown',
          text: f.source ? t('translate.line.from', { language: languageName(f.source), agent: agentName(f.agent) }) : t('translate.line.by', { agent: agentName(f.agent) }),
          act: { key: 'original', word: t('translate.act.original'), go: tr.toggle }
        }
      }
      if (isSame(f)) return { tone: 'same', text: t('translate.line.same', { language: languageName(f.lang) }), act: null }
      return {
        tone: 'original',
        text: f.source ? t('translate.line.originalIn', { language: languageName(f.source) }) : t('translate.line.original'),
        act: { key: 'show', word: t('translate.act.show'), go: tr.toggle }
      }
    })
    return { line, ink, dismiss: tr.dismiss }
  }
})
</script>

<style scoped lang="scss">
.translate-line {
  flex: 0 0 auto;
  display: flex;
  align-items: stretch;
  min-width: 0;
  height: 20px;
  margin: 3px var(--card-gutter, 4px) 0;
  box-sizing: border-box;
  border: 1px solid var(--grey-5);
  border-radius: 4px;   // under the pit's 6.34px, and the pit's gutter beside it
  overflow: hidden;
  background: var(--plaque-flat);
  color: var(--grey-9);
  font-family: var(--font-display);
  font-size: 10px;
  letter-spacing: 0.02em;
}
.translate-line__mark {
  flex: 0 0 20px;
  display: grid;
  place-items: center;
  background: var(--translate-ink);
  color: var(--light-cream);
  .translate-glyph { width: 11px; height: 11px; }
}
.is-original .translate-line__mark,
.is-same .translate-line__mark { background: var(--grey-4); color: var(--grey-8); }
.is-bad .translate-line__mark { background: var(--red-9, #c62828); }
.translate-line__text {
  flex: 0 1 auto;
  min-width: 0;
  align-self: center;
  padding: 0 7px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.translate-line__act,
.translate-line__x {
  flex: 0 0 auto;
  padding: 0 7px;
  border: 0;
  border-left: 1px solid var(--grey-5);
  border-radius: 0;
  background: none;
  color: var(--translate-ink);
  font: inherit;
  letter-spacing: inherit;
  cursor: pointer;
  &:hover { background: var(--light-cream); }
  &:focus-visible { outline: 2px solid var(--translate-ink); outline-offset: -2px; }
}
.translate-line__act { margin-left: auto; }
.translate-line__x { color: var(--grey-8); padding: 0 5px; }
.is-same .translate-line__x { margin-left: auto; }
@media (max-width: 600px) {
  .translate-line { height: auto; min-height: 28px; font-size: 11px; }
  .translate-line__text { padding: 4px 7px; line-height: 1.25; white-space: normal; }
  .translate-line__mark { flex-basis: 28px; }
}
</style>
