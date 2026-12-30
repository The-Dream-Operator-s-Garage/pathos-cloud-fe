<template>
  <!-- A GUEST'S QUESTION TO TALAVERO (2026-12-27, free trial T18's dashboard
       half — docs/concepts/trial.md § The doors a ghost reaches). A ghost
       has no chat with the seat, so its head box has this one row: a
       question, sent to `POST /api/trial/lens`, read back every 2.5 s until
       Talavero answers (a lens: the feed is then read through it), sings
       (a verse, no lens) or fails. Five questions a visit; the fifth's
       refusal is the wall. The day's shared budget for all guests is a
       different answer (429 / 42930) and is NOT a wall.

       THE BRIEF (specs/styling.md): a bar piece of the feed head box, on its
       indigo plate; the composer's own pale field (`--indigo-1`, an
       `--indigo-3` rim) and cream writing; one row, a status line under it
       when there is something to say; corners `--radius-xs`; on a phone the
       field takes the row and the button stays beside it; no new token. -->
  <div class="trial-ask" data-obs="trial.ask" data-testid="trial-ask" :data-state="state">
    <form class="trial-ask__row" @submit.prevent="ask">
      <q-icon name="travel_explore" size="14px" class="trial-ask__mark" />
      <input
        v-model="prompt"
        type="text"
        class="trial-ask__field"
        maxlength="500"
        :disabled="state === 'asking'"
        :placeholder="$t('trial.ask.hint')"
        :aria-label="$t('trial.ask.field')"
        data-typing="off"
        data-obs="trial.ask.field"
        data-testid="trial-ask-field"
      >
      <button type="submit" class="trial-ask__btn nasalization" :disabled="state === 'asking' || prompt.trim().length < 2" data-obs="trial.ask.send" data-testid="trial-ask-send">
        <q-spinner-dots v-if="state === 'asking'" size="14px" />
        <span v-else>{{ $t('trial.ask.send') }}</span>
      </button>
      <button v-if="lensId" type="button" class="trial-ask__btn trial-ask__btn--back nasalization" :title="$t('trial.ask.backHint')" data-obs="trial.ask.clear" data-testid="trial-ask-clear" @click="clear">
        {{ $t('trial.ask.back') }}
      </button>
    </form>
    <p v-if="line" class="trial-ask__line" :class="'is-' + state" role="status" data-testid="trial-ask-line">
      <span>{{ line }}</span>
      <span v-for="c in chips" :key="c" class="trial-ask__chip mono">{{ c }}</span>
    </p>
  </div>
</template>

<script>
import { defineComponent, ref, computed, onBeforeUnmount } from 'vue'
import { trialService } from 'src/services/trial.service'
import { t, errorText } from 'src/i18n'

const POLL_MS = 2500
const GIVE_UP_MS = 10 * 60 * 1000 // an unanswered ask reads `failed` after 10 minutes

// The lens in a few words, for the status line.
const chipsOf = (spec) => {
  if (!spec || typeof spec !== 'object') return []
  const out = []
  if (spec.text) out.push(`"${String(spec.text).slice(0, 24)}"`)
  if (spec.title) out.push(t('trial.ask.lens.title', { title: String(spec.title).slice(0, 24) }))
  if (spec.labels?.length) out.push(t('trial.ask.lens.labels', { count: spec.labels.length }, spec.labels.length))
  if (spec.kinds?.length) out.push(spec.kinds.join(' + '))
  if (spec.made_by?.include?.length) out.push(t('trial.ask.lens.by', { who: spec.made_by.include.join(', ').replace(/_/g, ' ') }))
  if (spec.when) out.push(t('trial.ask.lens.byDate'))
  if (spec.geo?.place) out.push(String(spec.geo.place))
  if (spec.posts?.length) out.push(t('trial.ask.lens.chosen', { count: spec.posts.length }))
  if (spec.template) out.push(t('trial.ask.lens.curated'))
  return out.slice(0, 5)
}

export default defineComponent({
  name: 'TrialLensAsk',
  emits: ['lens'],
  setup (_, { emit }) {
    const prompt = ref('')
    const state = ref('idle') // idle | asking | answered | sung | failed | spent | day | error
    // The status line: Talavero's own words, or a function that says ours, so
    // that it follows a change of language while it stands.
    const said = ref('')
    const line = computed(() => (typeof said.value === 'function' ? said.value() : said.value))
    const spec = ref(null)
    const lensId = ref(null)
    let timer = 0
    let alive = true

    const chips = computed(() => (state.value === 'answered' ? chipsOf(spec.value) : []))
    const stop = () => { clearTimeout(timer); timer = 0 }
    onBeforeUnmount(() => { alive = false; stop() })

    const settle = (a) => {
      if (a.status === 'answered') {
        state.value = 'answered'
        spec.value = a.spec || null
        said.value = a.say || (() => t('trial.ask.answered'))
        lensId.value = a.id
        emit('lens', { id: a.id, spec: a.spec || null, say: a.say || '' })
      } else if (a.status === 'sung') {
        state.value = 'sung'
        said.value = a.say || (() => t('trial.ask.sung'))
      } else {
        state.value = 'failed'
        said.value = a.say || (() => t('trial.ask.unanswered'))
      }
    }

    const poll = (id, since, seat) => {
      timer = setTimeout(async () => {
        if (!alive) return
        try {
          const r = await trialService.getLensAsk(id)
          const a = r?.ask || r
          if (a && a.status && a.status !== 'asked') return settle({ ...a, id })
        } catch (_) { /* a missed read: the next one asks again */ }
        if (Date.now() - since > GIVE_UP_MS) {
          state.value = 'failed'
          said.value = () => t('trial.ask.timedOut')
          return
        }
        if (seat === 'away' && Date.now() - since > 15000 && state.value === 'asking') said.value = () => t('trial.ask.away')
        poll(id, since, seat)
      }, POLL_MS)
    }

    const ask = async () => {
      const text = prompt.value.trim()
      if (text.length < 2 || state.value === 'asking') return
      stop()
      state.value = 'asking'
      said.value = () => t('trial.ask.reading')
      try {
        const r = await trialService.askLens(text)
        if (!r?.ask?.id) throw new Error('no ask')
        poll(r.ask.id, Date.now(), r.seat)
      } catch (e) {
        const status = e?.response?.status
        const code = Number(e?.response?.data?.error?.code)
        if (status === 507 && code === 50710) {
          // The wall: the auth stop is opened by the axios client.
          state.value = 'spent'
          said.value = () => t('trial.ask.spent')
        } else if (status === 429 && code === 42930) {
          // The pool every guest shares for the day. Not a wall.
          state.value = 'day'
          said.value = () => t('trial.ask.day')
        } else if (status === 429) {
          state.value = 'error'
          said.value = () => t('trial.ask.tooMany')
        } else {
          state.value = 'error'
          said.value = () => errorText(e, { fallback: t('trial.ask.failed') })
        }
      }
    }

    const clear = () => {
      stop()
      lensId.value = null
      spec.value = null
      state.value = 'idle'
      said.value = ''
      emit('lens', null)
    }

    return { prompt, state, line, chips, lensId, ask, clear }
  }
})
</script>

<style lang="scss" scoped>
.trial-ask { min-width: 0; }

.trial-ask__row {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.trial-ask__mark { flex: none; color: var(--light-cream); }

.trial-ask__field {
  flex: 1 1 0;
  min-width: 0;
  height: 22px;
  padding: 0 8px;
  border: 1px solid var(--indigo-3);
  border-radius: var(--radius-xs);
  background: var(--indigo-1);
  color: var(--indigo-10);
  font-family: var(--font-body);
  font-size: 0.8em;

  &::placeholder { color: var(--indigo-4); }
  &:focus-visible { outline: 1px solid var(--light-cream); outline-offset: 1px; }
  &:disabled { opacity: 0.7; }
}

.trial-ask__btn {
  flex: none;
  display: grid;
  place-items: center;
  min-width: 40px;
  height: 20px;
  padding: 0 10px;
  border: 1px solid var(--indigo-3);
  border-radius: var(--radius-xs);
  background: var(--light-cream);
  color: var(--indigo-10);
  font-size: 0.68em;
  letter-spacing: 0.08em;
  cursor: pointer;

  &:hover:not(:disabled),
  &:focus-visible { background: var(--indigo-1); outline: none; }
  &:disabled { opacity: 0.6; cursor: default; }
  &--back { background: transparent; color: var(--light-cream); }
  &--back:hover { color: var(--indigo-10); }
}

.trial-ask__line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 6px;
  margin: 4px 0 0;
  padding-left: 20px;
  font-size: 0.76em;
  line-height: 1.35;
  color: var(--light-cream);
}

.trial-ask__chip {
  padding: 0 5px;
  border: 1px solid var(--indigo-3);
  border-radius: var(--radius-xs);
  font-size: 0.86em;
  color: var(--indigo-1);
}

@media (max-width: 600px) {
  .trial-ask__mark { display: none; }
  .trial-ask__line { padding-left: 0; }
}
</style>
