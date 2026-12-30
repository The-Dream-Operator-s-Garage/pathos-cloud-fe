<template>
  <!-- The translate key's panel: into which language, by which agent, what it
       costs, and one act. Everything here is about one element; the state is
       the composable's, shared by every place the element is drawn. -->
  <section class="translate-panel" role="dialog" :aria-label="$t('translate.panel.label')" :style="ink" data-testid="translate-panel" :data-view="view" data-typing="off">
    <header class="translate-panel__head">
      <TranslateGlyph />
      <span class="translate-panel__title">{{ $t('translate.panel.title') }}</span>
      <button type="button" class="translate-panel__close" :title="$t('translate.panel.close')" :aria-label="$t('translate.panel.close')" data-obs="translate.panel.close" @click="$emit('close')">
        <q-icon name="close" size="12px" />
      </button>
    </header>
    <FriezeChecker :rows="2" />

    <div class="translate-panel__body">
      <fieldset class="translate-panel__set" :disabled="view === 'working'">
        <legend class="translate-panel__legend">{{ $t('translate.panel.language') }}</legend>
        <div class="translate-panel__tiles translate-panel__tiles--lang">
          <label v-for="l in LANGUAGES" :key="l.code" class="translate-panel__tile" :class="{ 'is-on': l.code === lang }" :data-testid="'translate-lang-' + l.code">
            <input type="radio" class="translate-panel__input" :name="group + 'l'" :value="l.code" :checked="l.code === lang" data-obs="translate.panel.language" @change="pickLang(l.code)">
            <span :lang="l.code">{{ l.name }}</span>
          </label>
        </div>
      </fieldset>

      <fieldset v-if="agents.length" class="translate-panel__set" :disabled="view === 'working'">
        <legend class="translate-panel__legend">{{ $t('translate.panel.agent') }}</legend>
        <div class="translate-panel__tiles translate-panel__tiles--agent">
          <label v-for="a in agents" :key="a.key" class="translate-panel__tile translate-panel__tile--agent" :class="{ 'is-on': a.key === agent }" :data-testid="'translate-agent-' + a.key">
            <input type="radio" class="translate-panel__input" :name="group + 'a'" :value="a.key" :checked="a.key === agent" data-obs="translate.panel.agent" @change="pickAgent(a.key)">
            <span class="translate-panel__agent-name">{{ a.name }}</span>
            <span class="translate-panel__agent-note">{{ a.note }}</span>
            <span v-if="a.word" class="translate-panel__agent-state"><i class="translate-panel__dot" :class="'is-' + a.tone" />{{ a.word }}</span>
          </label>
        </div>
      </fieldset>

      <!-- what it costs, what is wrong, or how it is going: one slab -->
      <div class="translate-panel__slab" :class="'is-' + view" data-testid="translate-slab">
        <template v-if="view === 'loading'">
          <q-spinner size="13px" /><span>{{ $t('translate.panel.loading') }}</span>
        </template>
        <template v-else-if="view === 'working'">
          <TranslateGlyph turning />
          <span class="translate-panel__two">
            <span>{{ $t('translate.panel.working', { agent: agentName(state.open?.agent || agent) }) }}</span>
            <small>{{ $t('translate.panel.workingHint') }}</small>
          </span>
        </template>
        <template v-else-if="view === 'have'">
          <span class="translate-panel__two"><span>{{ sourceName ? $t('translate.line.from', { language: sourceName, agent: agentName(agent) }) : $t('translate.line.by', { agent: agentName(agent) }) }}</span></span>
        </template>
        <template v-else-if="view === 'same'">
          <span>{{ $t('translate.line.same', { language: languageName(lang) }) }}</span>
        </template>
        <template v-else-if="view === 'ready'">
          <b class="translate-panel__price">{{ $t('translate.panel.free') }}</b>
          <span class="translate-panel__purse">{{ $t('translate.panel.freeHint') }}</span>
        </template>
        <template v-else-if="view === 'idle' && way === 'key'">
          <b class="translate-panel__price">{{ $t('translate.panel.yourKey') }}</b>
          <span v-if="state.summary.key?.last4" class="translate-panel__purse">{{ $t('translate.panel.yourKeyEnd', { last4: state.summary.key.last4 }) }}</span>
        </template>
        <template v-else-if="view === 'idle'">
          <b class="translate-panel__price">{{ $t('translate.panel.price', { amount: fmtDog(state.summary.price) }) }}</b>
          <span v-if="state.summary.balance != null && !state.summary.remote" class="translate-panel__purse">{{ $t('translate.panel.balance', { amount: fmtDog(state.summary.balance) }) }}</span>
        </template>
        <template v-else>
          <q-icon name="error_outline" size="14px" /><span>{{ why }}</span>
        </template>
      </div>

      <button v-if="act" type="button" class="translate-panel__act" :class="{ 'is-quiet': act.quiet }" data-obs="translate.panel.act" :data-testid="'translate-act-' + act.key" @click="act.go">
        {{ act.word }}
      </button>
      <button v-if="otherWay" type="button" class="translate-panel__swap" data-obs="translate.panel.way" data-testid="translate-way" @click="pickWay(otherWay)">
        {{ otherWay === 'key' ? $t('translate.panel.payKey') : $t('translate.panel.payDog') }}
      </button>
    </div>
  </section>
</template>

<script>
import { defineComponent, computed, ref, watch, useId } from 'vue'
import FriezeChecker from 'src/components/layout/FriezeChecker.vue'
import TranslateGlyph from './TranslateGlyph.vue'
import { useTranslation, languageName, agentName, problemText } from 'src/composables/useTranslation'
import { agentKeyService } from 'src/services/agentKey.service'
import { useIdentityStore } from 'src/stores/identity'
import { openAuthInSideViewer } from 'src/stores/flyoutViewers'
import { isGhostSession } from 'src/utils/session'
import { kindFor } from 'src/utils/kinds'
import { fmtDog } from 'src/utils/dog'
import { LANGUAGES, t } from 'src/i18n'

const NOTE_KEYS = { haiku: 'translate.note.haiku', sonnet: 'translate.note.sonnet' }
const STATE_KEYS = {
  ready: 'translate.state.ready',
  offline: 'translate.state.offline',
  signed_out: 'translate.state.offline',
  limited: 'translate.state.limited',
  failing: 'translate.state.failing'
}

export default defineComponent({
  name: 'TranslatePanel',
  components: { FriezeChecker, TranslateGlyph },
  props: {
    address: { type: String, default: '' },
    kind: { type: String, default: 'posts' }
  },
  emits: ['close'],
  setup (props, { emit }) {
    const tr = useTranslation(() => props.address)
    const { state, view, reason, way, agent } = tr
    const guest = isGhostSession()

    const agents = computed(() => (state.value?.summary?.agents || []).map((a) => ({
      key: a.key,
      name: a.name,
      note: NOTE_KEYS[a.key] ? t(NOTE_KEYS[a.key]) : '',
      // The state is the seat's: a run on one's own key does not go through it.
      word: way.value === 'key' ? '' : t(STATE_KEYS[a.state] || STATE_KEYS.offline),
      tone: a.state === 'ready' ? 'ready' : ['offline', 'signed_out'].includes(a.state) ? 'off' : 'bad'
    })))
    const otherWay = computed(() => {
      const ways = state.value?.summary?.ways
      return ways?.dog && ways?.key && ['idle', 'funds', 'offline'].includes(view.value) ? (way.value === 'key' ? 'dog' : 'key') : null
    })

    // The door to where a key is saved, once this server takes keys.
    const noWay = computed(() => ['no_way', 'key_refused', 'sign_in'].includes(reason.value?.code))
    const saving = ref(null) // null until the server has said
    const why = computed(() => {
      if (guest && noWay.value) return t('translate.problem.signIn')
      return reason.value?.code === 'no_way' && saving.value === false ? t('translate.problem.closed') : problemText(reason.value)
    })
    watch(noWay, async (no) => { if (no && !guest) saving.value = await agentKeyService.savingOpen() }, { immediate: true })
    const toKeyWell = () => { useIdentityStore().openAt('agent-key'); emit('close') }
    const signIn = () => { openAuthInSideViewer(); emit('close') }

    // The panel leaves once there is something to look at elsewhere.
    const leaveAfter = (go) => async () => {
      await go()
      const s = state.value
      if (s && !s.problem && (s.open || s.shown)) emit('close')
    }

    const act = computed(() => {
      const s = state.value
      switch (view.value) {
        case 'idle': return { key: 'go', word: t('translate.act.translate'), go: leaveAfter(tr.order) }
        case 'ready': return { key: 'show', word: t('translate.act.show'), go: leaveAfter(tr.show) }
        case 'working': return s.open ? { key: 'stop', word: t('translate.act.stop'), quiet: true, go: tr.stopWaiting } : null
        case 'have': {
          const here = s.showing && tr.face.value === s.texts[`${s.lang}/${agent.value}`]
          return here
            ? { key: 'original', word: t('translate.act.original'), quiet: true, go: () => { tr.toggle(); emit('close') } }
            : { key: 'show', word: t('translate.act.show'), go: leaveAfter(tr.show) }
        }
        case 'problem':
        case 'no_way':
          if (noWay.value) {
            if (guest) return { key: 'sign-in', word: t('translate.act.signIn'), go: signIn }
            return saving.value && reason.value.code !== 'sign_in' ? { key: 'save-key', word: t('translate.act.saveKey'), go: toKeyWell } : null
          }
          return ['empty', 'too_long', 'too_many', 'gone'].includes(reason.value?.code) ? null : { key: 'again', word: t('translate.act.again'), go: leaveAfter(tr.retry) }
        default: return null
      }
    })

    const ink = computed(() => {
      const k = kindFor(props.kind)
      return { '--translate-accent': k.color, '--translate-ink': k.ink, '--frieze-check-ink': k.ink }
    })
    const sourceName = computed(() => languageName(state.value?.texts[`${state.value.lang}/${agent.value}`]?.source || ''))
    return {
      ...tr, agents, otherWay, act, why, ink, sourceName, LANGUAGES, languageName, agentName, fmtDog, group: 'tr-' + useId()
    }
  }
})
</script>

<style scoped lang="scss">
.translate-panel {
  width: 276px;
  max-width: 100%;
  box-sizing: border-box;
  background: var(--plaque-flat);
  color: var(--grey-9);
  font-family: var(--font-display);
  font-size: 11px;
  line-height: 1.35;
  letter-spacing: 0.02em;
}
.translate-panel__head {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 26px;
  padding: 0 4px 0 9px;
  color: var(--translate-ink);
  font-size: 12px;
}
.translate-panel__title { flex: 1 1 auto; min-width: 0; }
.translate-panel__close {
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 0;
  border-radius: 4px;
  background: none;
  color: var(--grey-8);
  cursor: pointer;
  &:hover { background: rgba(var(--ink-rgb), 0.08); }
}
.translate-panel__body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 8px;
}
.translate-panel__set { min-width: 0; margin: 0; padding: 0; border: 0; }
.translate-panel__set:disabled { opacity: 0.55; }
.translate-panel__legend { padding: 0 0 3px 1px; color: var(--grey-8); font-size: 10px; }

// The tile wall of the language switch: the grout is the well's own floor.
.translate-panel__tiles {
  display: grid;
  gap: 1px;
  border: 1px solid var(--grey-5);
  border-radius: 4px;
  overflow: hidden;
  background: var(--grey-5);
}
.translate-panel__tiles--lang { grid-template-columns: 1fr 1fr; }
.translate-panel__tiles--agent { grid-template-columns: 1fr 1fr; }
.translate-panel__tile {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  min-height: 26px;
  padding: 0 6px;
  background: var(--light-cream);
  text-align: center;
  cursor: pointer;
  &:hover { background: var(--grey-1); }
  &.is-on { background: var(--translate-ink); color: var(--light-cream); }
  &:has(:focus-visible) { box-shadow: inset 0 0 0 2px var(--translate-accent); }
  &.is-on:has(:focus-visible) { box-shadow: inset 0 0 0 2px var(--light-cream); }
}
.translate-panel__set:disabled .translate-panel__tile { cursor: default; }
.translate-panel__tile--agent {
  flex-direction: column;
  align-items: flex-start;
  padding: 5px 8px;
  text-align: left;
}
.translate-panel__agent-name { font-size: 12px; }
.translate-panel__agent-note,
.translate-panel__agent-state { font-size: 10px; opacity: 0.85; overflow-wrap: anywhere; }
.translate-panel__agent-state { display: inline-flex; align-items: center; gap: 4px; }
.translate-panel__dot {
  flex: 0 0 auto;
  width: 5px;
  height: 5px;
  background: var(--grey-6);
  &.is-ready { background: var(--green-6, #43a047); }
  &.is-bad { background: var(--red-7, #e53935); }
}
.translate-panel__input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: inherit;
}
.translate-panel__slab {
  display: flex;
  align-items: center;
  gap: 7px;
  min-height: 30px;
  padding: 5px 8px;
  box-sizing: border-box;
  border: 1px solid var(--grey-5);
  border-radius: 4px;
  background: var(--grey-3);
  > span { min-width: 0; overflow-wrap: anywhere; }
  > .q-icon, > .translate-glyph { flex: 0 0 auto; }
  &.is-working { color: var(--translate-ink); }
}
.translate-panel__two { display: flex; flex-direction: column; small { font-size: 10px; opacity: 0.85; } }
.translate-panel__price { font-weight: 400; font-size: 13px; color: var(--translate-ink); }
.translate-panel__purse { margin-left: auto; text-align: right; font-size: 10px; }
.translate-panel__act {
  min-height: 30px;
  padding: 4px 10px;
  border: 1px solid var(--translate-ink);
  border-radius: 4px;
  background: var(--translate-ink);
  color: var(--light-cream);
  font: inherit;
  font-size: 12px;
  letter-spacing: inherit;
  cursor: pointer;
  &:hover { background: color-mix(in srgb, var(--translate-ink) 85%, white); }
  &:focus-visible { outline: 2px solid var(--translate-accent); outline-offset: 2px; }
  &.is-quiet { background: transparent; color: var(--translate-ink); }
  &.is-quiet:hover { background: var(--light-cream); }
}
.translate-panel__swap {
  align-self: center;
  padding: 0 4px;
  border: 0;
  background: none;
  color: var(--translate-ink);
  font: inherit;
  letter-spacing: inherit;
  text-decoration: underline;
  text-underline-offset: 2px;
  cursor: pointer;
}
@media (max-width: 600px) {
  .translate-panel { width: 300px; }
  .translate-panel__tile, .translate-panel__act { min-height: 36px; }
  .translate-panel__close { width: 28px; }
}
</style>

<style lang="scss">
// The menu's own box is teleported to <body>. The rim is the chrome's 2px;
// the wells inside turn at 4px, under its 6px.
.translate-menu.q-menu {
  border: 2px solid var(--grey-6);
  border-radius: 6px;
  background: var(--plaque-flat);
  overflow-x: hidden;
}
</style>
