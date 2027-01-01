<template>
  <!-- THE PERSON'S OWN ANTHROPIC API KEY (doc/ui/chat-capture-identity.md):
       save it, see that it works, cap what it may spend, delete it.
       Drawn when a key is saved, or when this server takes new ones.
       THE KEY lives in the password input and nowhere else: it is read from
       the element at the moment of saving, sent in that one request, and the
       input is emptied. `data-typing="off"` keeps the recorder out of the
       whole well. -->
  <div v-if="shown" ref="root" class="agent-key" data-typing="off" data-testid="identity-agent-key">
    <div class="agent-key__head nasalization">
      <q-icon name="smart_toy" size="13px" />
      <span>{{ $t('identity.agentKey.title') }}</span>
      <span v-if="has" class="agent-key__state" :class="'is-' + key.state" data-testid="agent-key-state">
        <i class="agent-key__dot" />{{ key.state === 'refused' ? $t('identity.agentKey.refused') : $t('identity.agentKey.ok') }}
      </span>
    </div>

    <div v-if="has" class="agent-key__row">
      <div class="agent-key__facts">
        <span class="agent-key__name">{{ $t('identity.agentKey.saved', { last4: key.last4 }) }}</span>
        <span class="agent-key__meta" data-testid="agent-key-spent">{{ spent }}</span>
      </div>
      <template v-if="!asking">
        <button v-if="open" type="button" class="agent-key__btn" :disabled="!!busy" data-testid="agent-key-replace" @click="replacing = !replacing">{{ $t('identity.agentKey.replace') }}</button>
        <button type="button" class="agent-key__btn" :disabled="!!busy" data-testid="agent-key-delete" @click="asking = true">{{ $t('identity.agentKey.delete') }}</button>
      </template>
      <template v-else>
        <button type="button" class="agent-key__btn is-bad" :disabled="!!busy" data-testid="agent-key-delete-yes" @click="remove">{{ $t('identity.agentKey.deleteYes') }}</button>
        <button type="button" class="agent-key__btn" :disabled="!!busy" @click="asking = false">{{ $t('identity.agentKey.keep') }}</button>
      </template>
    </div>

    <p v-if="!has" class="agent-key__note">{{ $t('identity.agentKey.why') }}</p>

    <form v-if="open && (!has || replacing || key.state === 'refused')" class="agent-key__line" autocomplete="off" @submit.prevent="save">
      <input
        ref="input"
        type="password"
        class="agent-key__input mono"
        name="agent-api-key"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        data-1p-ignore
        data-lpignore="true"
        :aria-label="$t('identity.agentKey.field')"
        :placeholder="$t('identity.agentKey.placeholder')"
        :aria-invalid="failure ? 'true' : null"
        data-testid="agent-key-input"
      >
      <button type="submit" class="agent-key__btn is-go" :disabled="!!busy" data-testid="agent-key-save">
        <q-spinner v-if="busy === 'save'" size="11px" />
        <span>{{ busy === 'save' ? $t('identity.agentKey.checking') : $t('identity.agentKey.save') }}</span>
      </button>
    </form>

    <form v-if="open && has" class="agent-key__line" @submit.prevent="saveCeiling">
      <label class="agent-key__label" :for="uid">{{ $t('identity.agentKey.ceiling') }}</label>
      <span class="agent-key__money">
        <span aria-hidden="true">$</span>
        <input :id="uid" v-model="ceiling" type="text" inputmode="decimal" class="agent-key__input" :placeholder="$t('identity.agentKey.noCeiling')" data-testid="agent-key-ceiling">
      </span>
      <button type="submit" class="agent-key__btn" :disabled="!!busy || !ceilingChanged" data-testid="agent-key-ceiling-save">{{ $t('identity.agentKey.set') }}</button>
    </form>

    <p v-if="failure" class="agent-key__bad" role="alert" data-testid="agent-key-error">{{ failure }}</p>
    <p class="agent-key__say" role="status">{{ said }}</p>
  </div>
</template>

<script>
import { defineComponent, ref, computed, nextTick, watch, onMounted, onBeforeUnmount, useId } from 'vue'
import { agentKeyService } from 'src/services/agentKey.service'
import { useIdentityStore } from 'src/stores/identity'
import { t, formatNumber } from 'src/i18n'

const ERROR_KEYS = {
  40002: 'identity.agentKey.error.shape',
  40051: 'identity.agentKey.error.refused',
  40052: 'identity.agentKey.error.kind',
  42900: 'identity.agentKey.error.often',
  50351: 'identity.agentKey.error.unreachable'
}
const usd = (n) => formatNumber(n, { style: 'currency', currency: 'USD' })

export default defineComponent({
  name: 'AgentKeyWell',
  setup () {
    const identity = useIdentityStore()
    const root = ref(null)
    const input = ref(null)
    const key = ref(null)
    const open = ref(false) // does this server take keys?
    const busy = ref('')
    const replacing = ref(false)
    const asking = ref(false)
    const ceiling = ref('')
    const wrong = ref('') // a catalog key: the text follows the language
    const told = ref('')

    let release = null

    const has = computed(() => !!key.value && key.value.state !== 'none')
    const shown = computed(() => !!key.value && (has.value || open.value))
    const failure = computed(() => (wrong.value ? t(wrong.value) : ''))
    const said = computed(() => (told.value ? t(told.value) : ''))
    const spent = computed(() => {
      const n = Number(key.value?.spent_usd) || 0
      const amount = n > 0 && n < 0.01 ? t('identity.agentKey.underCent') : usd(n)
      const cap = key.value?.ceiling_usd
      return cap == null ? t('identity.agentKey.spent', { amount }) : t('identity.agentKey.spentOf', { amount, ceiling: usd(cap) })
    })
    const typedCeiling = () => {
      // a decimal comma, never a thousands one: "1,000" is refused, not read as 1
      const s = String(ceiling.value).trim()
      return s === '' ? null : /^\d+([.,]\d{1,2})?$/.test(s) ? Number(s.replace(',', '.')) : NaN
    }
    const ceilingChanged = computed(() => typedCeiling() !== (key.value?.ceiling_usd ?? null))

    const wipe = () => { if (input.value) input.value.value = '' }
    const take = (k) => {
      key.value = k
      ceiling.value = k?.ceiling_usd == null ? '' : String(k.ceiling_usd)
    }

    const save = async () => {
      const el = input.value
      if (busy.value || !el?.value.trim()) return
      busy.value = 'save'
      wrong.value = ''
      told.value = ''
      const { key: saved, error } = await agentKeyService.save({ key: el.value.trim() })
      busy.value = ''
      if (error) {
        wrong.value = ERROR_KEYS[error.code] || 'identity.agentKey.error.failed'
        // A key that was turned down is of no use; one nobody could check may be sent again.
        if (error.status === 400) wipe()
        return
      }
      wipe()
      replacing.value = false
      take(saved)
      told.value = 'identity.agentKey.savedSay'
    }
    const saveCeiling = async () => {
      const n = typedCeiling()
      wrong.value = ''
      if (busy.value) return
      if (n !== null && !(n >= 0.01 && n <= 1000)) { wrong.value = 'identity.agentKey.error.ceiling'; return }
      busy.value = 'ceiling'
      const { key: saved, error } = await agentKeyService.save({ ceiling_usd: n === null ? null : Math.round(n * 100) / 100 })
      busy.value = ''
      if (error) wrong.value = 'identity.agentKey.error.failed'
      else { take(saved); told.value = 'identity.agentKey.ceilingSay' }
    }
    const remove = async () => {
      busy.value = 'delete'
      wrong.value = ''
      try {
        take(await agentKeyService.remove())
        told.value = 'identity.agentKey.deletedSay'
      } catch (_) { wrong.value = 'identity.agentKey.error.failed' }
      busy.value = ''
      asking.value = false
      replacing.value = false
    }

    onMounted(async () => {
      try {
        const [k, takes] = await Promise.all([agentKeyService.get(), agentKeyService.savingOpen()])
        open.value = takes
        take(k)
      } catch (_) { /* no such route here, or no answer: no well */ }
    })
    // Somebody opened the window to come here (identity.openAt).
    watch(() => shown.value && identity.spot === 'agent-key', async (here) => {
      if (!here) return
      identity.spot = ''
      await nextTick()
      const show = () => root.value?.scrollIntoView({ block: 'center' })
      show()
      input.value?.focus({ preventScroll: true })
      // The wells above are still filling: hold the place until they are
      // done or the person moves.
      const body = root.value?.parentElement
      if (!body) return
      const grown = new ResizeObserver(show)
      for (const el of body.children) grown.observe(el)
      const added = new MutationObserver(() => { for (const el of body.children) grown.observe(el); show() })
      added.observe(body, { childList: true })
      release = () => {
        grown.disconnect()
        added.disconnect()
        clearTimeout(timer)
        for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown']) body.removeEventListener(e, release)
        release = null
      }
      const timer = setTimeout(() => release?.(), 6000)
      for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown']) body.addEventListener(e, release, { passive: true })
    }, { immediate: true })
    onBeforeUnmount(() => { wipe(); release?.() })

    return { root, input, key, open, busy, replacing, asking, ceiling, ceilingChanged, has, shown, spent, failure, said, save, saveCeiling, remove, uid: 'agent-ceiling-' + useId() }
  }
})
</script>

<style scoped lang="scss">
// The identity window's well and button, in its own dials.
.agent-key {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px;
  background: var(--dock-well);
  border: 1px solid var(--grey-3);
  border-top-color: var(--dock-rule-strong);
  border-left-color: var(--dock-rule-strong);
  border-radius: var(--dock-inner-r);
  color: var(--dock-ink);
}
.agent-key__head {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.62em;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  .q-icon { color: var(--grey-7); }
}
.agent-key__state {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-left: auto;
  letter-spacing: 0.03em;
  text-transform: none;
}
.agent-key__dot {
  width: 6px;
  height: 6px;
  background: var(--green-6, #43a047);
  .is-refused & { background: var(--red-7, #e53935); }
}
.agent-key__row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  padding: 5px 8px;
  background: var(--paper-card, #fff);
  border: 1px solid var(--dock-rule);
  border-radius: var(--dock-inner-r);
}
.agent-key__facts { flex: 1 1 130px; min-width: 0; display: flex; flex-direction: column; line-height: 1.3; }
.agent-key__name { font-size: 0.78em; font-weight: 700; }
.agent-key__meta { font-size: 0.68em; }
.agent-key__note { margin: 0; font-size: 0.72em; line-height: 1.4; }
.agent-key__line { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 0; }
.agent-key__label { flex: 1 1 110px; font-size: 0.72em; }
.agent-key__money { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; .agent-key__input { width: 84px; } }
.agent-key__input {
  flex: 1 1 140px;
  min-width: 0;
  height: 26px;
  padding: 0 7px;
  box-sizing: border-box;
  border: 1px solid var(--dock-rule-strong);
  border-radius: var(--dock-inner-r);
  background: var(--paper-card, #fff);
  color: var(--dock-ink);
  font-size: 12px;
  &:focus-visible { outline: 2px solid var(--orange-8); outline-offset: -1px; }
}
.agent-key__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-height: 26px;
  padding: 2px 9px;
  border: 1px solid var(--dock-rule-strong);
  border-radius: var(--dock-inner-r);
  background: var(--grey-2);
  color: var(--dock-ink);
  font-size: 0.7em;
  font-weight: 700;
  letter-spacing: 0.03em;
  cursor: pointer;
  &:hover:not(:disabled) { background: var(--grey-3); }
  &:disabled { opacity: 0.5; cursor: default; }
  &.is-go { background: var(--dock-ink); color: var(--light-cream); }
  &.is-go:hover:not(:disabled) { background: var(--grey-8); }
  &.is-bad { border-color: var(--red-9, #c62828); color: var(--red-9, #c62828); }
}
.agent-key__bad { margin: 0; font-size: 0.72em; color: var(--red-9, #c62828); }
.agent-key__say {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: 0;
  overflow: hidden;
  clip-path: inset(50%);
}
@media (max-width: 600px) {
  .agent-key__input, .agent-key__btn { min-height: 36px; }
}
</style>
