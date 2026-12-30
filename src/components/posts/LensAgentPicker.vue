<!--
  LENS AGENT PICKER — which of the Talavero seat's agents answers the board.

  A small button in Talavero's room, beside the filter button: the picked
  agent's initial, a caret, and a dot for its health. It opens a menu with
  one row per agent (name, what it is good at, how it is right now).

  The dot is the seat's own report (`GET /feed/lens-context` → `agents`),
  never a guess: green only when that agent is signed in and its last run
  worked. The pick is saved per person (`PUT /feed/lens-agent`); the stream
  owns both calls, this component only draws and emits.
-->
<template>
  <button
    type="button"
    class="lens-agent"
    data-obs="feed.head.agent"
    data-testid="lens-agent"
    :title="title"
    :aria-label="title"
  >
    <span class="lens-agent__name">{{ current.name }}</span>
    <span class="lens-agent__dot" :class="'is-' + toneOf(current)" />
    <q-icon name="arrow_drop_down" size="13px" class="lens-agent__caret" />
    <q-menu auto-close anchor="bottom right" self="top right" @before-show="$emit('refresh')">
      <q-list dense class="lens-agent__menu" role="listbox" :aria-label="$t('posts.agent.list')">
        <q-item
          v-for="a in agents" :key="a.key"
          clickable
          role="option"
          :aria-selected="a.key === current.key"
          :class="{ 'is-current': a.key === current.key }"
          :data-testid="'lens-agent-' + a.key"
          @click="$emit('pick', a.key)"
        >
          <q-item-section>
            <span class="lens-agent__row">
              <span class="lens-agent__dot" :class="'is-' + toneOf(a)" />
              <b>{{ a.name }}</b>
              <span>{{ a.note }}</span>
            </span>
            <span class="lens-agent__state">{{ stateOf(a) }}</span>
          </q-item-section>
        </q-item>
        <div v-if="answered" class="lens-agent__answered" data-testid="lens-agent-answered">{{ answered }}</div>
      </q-list>
    </q-menu>
  </button>
</template>

<script>
import { defineComponent, computed } from 'vue'
import { formatFixed, t } from 'src/i18n'

const WORD_KEYS = {
  ready: 'posts.agent.state.ready',
  signed_out: 'posts.agent.state.signedOut',
  limited: 'posts.agent.state.limited',
  failing: 'posts.agent.state.failing',
  offline: 'posts.agent.state.offline'
}

export default defineComponent({
  name: 'LensAgentPicker',
  props: {
    // [{ key, name, note, state, ms }] — never empty when this is mounted
    agents: { type: Array, required: true },
    agent: { type: String, default: null },
    // who answered the last ask, in words
    answered: { type: String, default: null }
  },
  emits: ['pick', 'refresh'],
  setup (props) {
    const current = computed(() => props.agents.find((a) => a.key === props.agent) || props.agents[0])
    const toneOf = (a) => a.state === 'ready' ? 'ready' : a.state === 'offline' ? 'off' : 'bad'
    const stateOf = (a) => {
      const word = t(WORD_KEYS[a.state] || WORD_KEYS.offline)
      return a.state === 'ready' && a.ms ? `${word} · ${t('posts.agent.lastAnswer', { seconds: formatFixed(a.ms / 1000) })}` : word
    }
    const title = computed(() => t('posts.agent.title', { name: current.value.name, state: stateOf(current.value) }))
    return { current, toneOf, stateOf, title }
  }
})
</script>

<style lang="scss">
// Not scoped: the menu is teleported to <body>, so it uses the raw
// `--indigo-*` tokens and restates the display face.
.lens-agent {
  flex: 0 0 auto;
  align-self: flex-end;
  display: flex;
  align-items: center;
  gap: 3px;
  height: 24px;
  padding: 0 1px 0 5px;
  border: 0;
  border-radius: var(--fhead-room-r);
  background: transparent;
  color: var(--fhead-typed);
  font-family: var(--font-display);
  font-size: 10px;
  cursor: pointer;
  transition: background 0.15s;
  &:hover, &:focus-visible { background: color-mix(in srgb, var(--fhead-typed) 8%, transparent); }
}
.lens-agent__caret { margin-left: -3px; }
.lens-agent__dot {
  flex: 0 0 auto;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--grey-6, #757575);
  &.is-ready { background: var(--green-7, #388e3c); }
  &.is-bad { background: var(--red-7, #d32f2f); }
}
.lens-agent__menu {
  font-family: var(--font-display);
  min-width: 176px;
  color: #fff;
  .q-item { font-size: 0.72em; min-height: 36px; }
  .q-item.is-current { box-shadow: inset 3px 0 0 var(--indigo-7, #3949ab); }
}
.lens-agent__answered { padding: 5px 16px; font-size: 0.66em; border-top: 1px solid var(--indigo-2, #9fa8da); }
.lens-agent__row { display: flex; align-items: center; gap: 5px; }
.lens-agent__state { padding-left: 10px; opacity: 0.75; }
</style>
