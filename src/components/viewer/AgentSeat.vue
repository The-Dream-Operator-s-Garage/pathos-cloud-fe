<template>
  <!-- THE AGENT SEAT (2026-12-06, user ask: "an agent seat on the
       sideviewer's viewer interface only … in between the content container
       and the footer container … this agent performs conversion operations
       … first asks me to accept the conversion chain and pay for it … then
       publishes on the comments the operations performed step by step").

       A band between the card's pit and its foot, mounted only where a host
       provides `cardAgentSeat` (SideElementView) and only when the element
       is a file some conversion takes — otherwise it renders nothing.

       · THE MENU IS CLOSED. The seat offers the conversions the registry
         lists for this file (api/services/conversion/registry.js) as keys;
         there is no text box. Nothing typed here, and nothing inside the
         file, reaches the agent as an instruction.
       · NOTHING RUNS UNASKED OR UNPAID. A key asks the agent to VALIDATE
         the file and QUOTE the chain; the quote lists every step with its
         cost ceiling and price; Accept pays the total as a hold; each step
         is paid on delivery and the rest returns.
       · THE TRACE IS THE THREAD. Every step lands as the agent's comment on
         this element; the seat only shows where the order stands and hands
         out the chips. -->
  <section
    v-if="offers.length"
    class="agent-seat"
    :data-state="order ? order.status : 'idle'"
    data-test="agent-seat"
    aria-label="Agent seat: conversions"
  >
    <header class="agent-seat__head">
      <span class="agent-seat__who" :title="seatTitle">
        <q-icon name="smart_toy" size="13px" />
        <span class="agent-seat__name">{{ seat.agent?.name || 'no agent' }}</span>
        <span class="agent-seat__light" :class="'is-' + (seat.state || 'off')" />
        <span class="agent-seat__state">{{ stateWord }}</span>
      </span>
      <span class="agent-seat__fill" />
      <template v-if="!busy">
        <button
          v-for="o in offers"
          :key="o.key"
          type="button"
          class="agent-seat__key"
          :disabled="!o.feasible || asking"
          :title="o.feasible ? o.title + ': ' + o.steps.map((s) => s.title).join(' → ') : o.reason"
          :data-test="'agent-seat-key-' + o.key"
          @click.stop="ask(o)"
        >
          <q-icon :name="o.icon" size="12px" />
          {{ o.short }}
        </button>
      </template>
      <span v-if="wallet.balance != null" class="agent-seat__purse mono" title="Your DOG balance" data-test="agent-seat-balance">
        {{ fmtDog(wallet.balance) }} DOG
      </span>
    </header>

    <!-- validating -->
    <div v-if="order && order.status === 'quoting'" class="agent-seat__row">
      <q-spinner-dots size="13px" />
      <span>{{ seat.state === 'ready' ? `checking the file and pricing ${order.title.toLowerCase()}…` : 'in line: the agent is away' }}</span>
      <span class="agent-seat__fill" />
      <button type="button" class="agent-seat__act" @click.stop="cancel">cancel</button>
    </div>

    <!-- refused / failed / expired -->
    <div v-else-if="order && ['refused', 'failed', 'expired'].includes(order.status)" class="agent-seat__row is-bad" data-test="agent-seat-bad">
      <q-icon name="error_outline" size="13px" />
      <span v-if="order.status === 'refused'">{{ seat.agent?.name || 'The agent' }} cannot do this: {{ order.error }}</span>
      <span v-else-if="order.status === 'expired'">the quote expired unanswered</span>
      <span v-else>
        stopped: {{ order.error }}<template v-if="order.paid.held"> · {{ fmtDog(order.paid.charged) }} DOG charged, {{ fmtDog(order.paid.returned) }} returned</template>
      </span>
    </div>

    <!-- the quote: the chain, step by step, and the ask -->
    <div v-else-if="order && order.status === 'quoted'" class="agent-seat__quote" data-test="agent-seat-quote">
      <div class="agent-seat__ask">
        {{ seat.agent?.name || 'The agent' }} can do <b>{{ order.title.toLowerCase() }}</b> in
        {{ order.quote.steps.length }} step{{ order.quote.steps.length === 1 ? '' : 's' }}. Accept the chain and pay to start:
      </div>
      <ol class="agent-seat__steps">
        <li v-for="(s, i) in order.quote.steps" :key="s.kind" class="agent-seat__step">
          <span class="agent-seat__n">{{ i + 1 }}</span>
          <span class="agent-seat__what">
            <b>{{ s.title }}</b>
            <span class="agent-seat__does">{{ s.does }}</span>
          </span>
          <span class="agent-seat__basis" :class="'is-' + s.basis" :title="basisTitle(s)">{{ basisWord(s) }}</span>
          <span class="agent-seat__cost mono" :title="s.note || ''">{{ s.ceiling_gflop ? '≤ ' + gflop(s.ceiling_gflop) : '—' }}</span>
          <span class="agent-seat__price mono">{{ fmtDog(s.price) }} DOG</span>
        </li>
      </ol>
      <!-- THE QUESTION (2026-12-06, user ask: "make sure the transcription is
           matched to the requester's possible languages … make sure that's
           asked"): a hearing is told which language to hear. The requester's
           own languages lead; nothing is preselected and Accept stays shut
           until one is chosen — detection is a choice, never the default. -->
      <div v-if="asksLanguage" class="agent-seat__lang" data-test="agent-seat-language">
        <span class="agent-seat__lang-q"><q-icon name="translate" size="12px" /> Which language is spoken?</span>
        <button
          v-for="l in spokenChoices"
          :key="l.code"
          type="button"
          class="agent-seat__pick"
          :class="{ 'is-on': language === l.code }"
          :data-test="'agent-seat-lang-' + l.code"
          @click.stop="language = l.code"
        >
          {{ l.name }}
        </button>
        <select
          class="agent-seat__pick agent-seat__pick--more"
          :class="{ 'is-on': pickedOther }"
          :value="pickedOther ? language : ''"
          aria-label="Another language"
          data-test="agent-seat-lang-other"
          @change="language = $event.target.value"
        >
          <option value="">another…</option>
          <option v-for="l in otherChoices" :key="l.code" :value="l.code">{{ l.name }}</option>
        </select>
        <button
          type="button"
          class="agent-seat__pick agent-seat__pick--auto"
          :class="{ 'is-on': language === 'auto' }"
          title="Let the recognizer guess. Unreliable on a few seconds of speech."
          data-test="agent-seat-lang-auto"
          @click.stop="language = 'auto'"
        >
          not sure, detect it
        </button>
      </div>
      <div class="agent-seat__total">
        <span>
          Total held: <b class="mono">{{ fmtDog(order.quote.total) }} DOG</b>
          <span class="agent-seat__fine">at 1 DOG per {{ order.quote.rate.gflop_per_dog }} GFLOP (provisional). Each step is charged its actual cost, never more than quoted; the rest returns.</span>
        </span>
      </div>
      <div class="agent-seat__acts">
        <button
          type="button" class="agent-seat__act agent-seat__act--go"
          :disabled="paying || short > 0 || (asksLanguage && !language)" data-test="agent-seat-accept" @click.stop="accept"
        >
          <q-icon name="check" size="12px" /> Accept and pay {{ fmtDog(order.quote.total) }} DOG
        </button>
        <button type="button" class="agent-seat__act" :disabled="paying" data-test="agent-seat-decline" @click.stop="cancel">Decline</button>
        <template v-if="short > 0">
          <span class="agent-seat__short">{{ fmtDog(short) }} DOG short</span>
          <button
            v-if="wallet.test_loans" type="button" class="agent-seat__act agent-seat__act--loan"
            :disabled="borrowing" title="A test loan from the treasury: an ordinary signed transfer, memo 'test loan'"
            data-test="agent-seat-loan" @click.stop="borrow"
          >
            <q-icon name="savings" size="12px" /> Borrow {{ loanSize }} DOG (test loan)
          </button>
        </template>
      </div>
      <div v-if="error" class="agent-seat__row is-bad">{{ error }}</div>
    </div>

    <!-- running / done: the chain's progress and what each step left -->
    <template v-else-if="order && ['paid', 'running', 'done'].includes(order.status)">
      <ol class="agent-seat__steps" data-test="agent-seat-progress">
        <li v-for="(c, i) in order.chain" :key="c.kind" class="agent-seat__step" :class="'is-' + stepState(i)">
          <span class="agent-seat__n">
            <q-icon v-if="stepState(i) === 'done'" name="check" size="11px" />
            <q-spinner v-else-if="stepState(i) === 'running'" size="10px" />
            <template v-else>{{ i + 1 }}</template>
          </span>
          <span class="agent-seat__what"><b>{{ c.title }}</b></span>
          <template v-if="order.steps[i]">
            <MicroChip v-if="order.steps[i].operation" kind="skeletons" :path="order.steps[i].operation" type-icon="receipt_long" collapsed />
            <span v-if="order.steps[i].predicted_gflop != null" class="agent-seat__cost mono" :title="costTitle(order.steps[i], c)">{{ gflop(order.steps[i].predicted_gflop) }}</span>
            <span class="agent-seat__price mono">{{ fmtDog(order.steps[i].price) }} DOG</span>
          </template>
          <span v-else class="agent-seat__does">{{ stepState(i) === 'running' ? 'working…' : 'waiting' }}</span>
        </li>
      </ol>
      <div v-if="order.status === 'done'" class="agent-seat__done" data-test="agent-seat-done">
        <span class="agent-seat__result">
          <MicroChip v-if="order.result?.text" kind="nodes" :path="order.result.text" type-icon="notes" collapsed />
          <MicroChip v-if="order.result?.audio" kind="nodes" :path="order.result.audio" type-icon="graphic_eq" collapsed />
          <MicroChip v-if="order.result?.transcription" kind="skeletons" :path="order.result.transcription" collapsed />
        </span>
        <span class="agent-seat__fine">
          posted in the comments · {{ fmtDog(order.paid.charged) }} DOG charged<template v-if="order.paid.returned">, {{ fmtDog(order.paid.returned) }} returned</template>
        </span>
      </div>
    </template>
  </section>
</template>

<script>
import { defineComponent, ref, computed, watch, onBeforeUnmount } from 'vue'
import MicroChip from 'src/components/shared/MicroChip.vue'
import { conversionService } from 'src/services/conversion.service'
import { walletService } from 'src/services/wallet.service'
import { fmtDog } from 'src/utils/dog'

const MOVING = ['quoting', 'paid', 'running']
const POLL_MS = 2000

export default defineComponent({
  name: 'AgentSeat',
  components: { MicroChip },
  props: {
    // The element's address — 'nodes/<hash>'.
    address: { type: String, required: true }
  },
  // `changed` — a step was filed or the order settled: the host re-reads
  // its thread (the agent's comments live there).
  emits: ['changed'],
  setup (props, { emit }) {
    const offers = ref([])
    const seat = ref({})
    const order = ref(null)
    const wallet = ref({ balance: null })
    const asking = ref(false)
    const paying = ref(false)
    const borrowing = ref(false)
    const error = ref('')
    // The hearing's question: every language the seat can hear, the ones
    // this requester probably speaks, and the answer (nothing until picked).
    const languages = ref([])
    const spoken = ref([])
    const language = ref('')

    let timer = null
    let seq = 0
    const stop = () => { if (timer) { clearTimeout(timer); timer = null } }

    const take = (o) => {
      const before = order.value
      order.value = o || null
      if (o && before && before.id === o.id && (before.steps.length !== o.steps.length || before.status !== o.status)) emit('changed')
    }

    const poll = () => {
      stop()
      if (!order.value || !MOVING.includes(order.value.status)) return
      const my = seq
      timer = setTimeout(async () => {
        try {
          const r = await conversionService.status(order.value.id)
          if (my !== seq) return
          take(r.order)
          if (r.wallet) wallet.value = { ...wallet.value, ...r.wallet }
        } catch (_) { /* a dropped poll: the next one reads again */ }
        poll()
      }, POLL_MS)
    }

    const load = async () => {
      const my = ++seq
      stop()
      offers.value = []
      order.value = null
      error.value = ''
      language.value = ''
      if (!/^nodes\//.test(props.address)) return
      try {
        const r = await conversionService.offers(props.address)
        if (my !== seq) return
        offers.value = r.offers || []
        seat.value = r.seat || {}
        order.value = r.order || null
        wallet.value = r.wallet || { balance: null }
        languages.value = r.languages || []
        spoken.value = r.spoken || []
        poll()
      } catch (_) { offers.value = [] }
    }
    watch(() => props.address, load, { immediate: true })
    onBeforeUnmount(() => { seq += 1; stop() })

    const busy = computed(() => !!order.value && [...MOVING, 'quoted'].includes(order.value.status))
    const short = computed(() => {
      const total = order.value?.quote?.total || 0
      return wallet.value.balance == null ? 0 : Math.max(0, total - wallet.value.balance)
    })
    // Borrow what is missing, rounded up to a round figure.
    const loanSize = computed(() => Math.max(100, Math.ceil(short.value / 100) * 100))

    const asksLanguage = computed(() => (order.value?.asks || []).includes('language'))
    // The requester's languages: what the server read off the request plus
    // what this browser lists, in that order, only those the seat can hear.
    const spokenChoices = computed(() => {
      const mine = [...spoken.value, ...(navigator.languages || []).map((l) => String(l).toLowerCase().split('-')[0])]
      const out = []
      for (const code of mine) {
        const l = languages.value.find((x) => x.code === code)
        if (l && !out.includes(l)) out.push(l)
      }
      return out.slice(0, 4)
    })
    const otherChoices = computed(() => languages.value
      .filter((l) => !spokenChoices.value.includes(l))
      .sort((a, b) => a.name.localeCompare(b.name)))
    const pickedOther = computed(() => otherChoices.value.some((l) => l.code === language.value))

    const fail = (e) => { error.value = e?.response?.data?.error?.message || e?.message || 'failed' }

    const ask = async (o) => {
      if (asking.value) return
      asking.value = true
      error.value = ''
      try {
        const r = await conversionService.request(props.address, o.key)
        language.value = ''
        order.value = r.order
        poll()
      } catch (e) { fail(e) } finally { asking.value = false }
    }

    const accept = async () => {
      if (paying.value || !order.value) return
      paying.value = true
      error.value = ''
      try {
        const r = await conversionService.accept(order.value.id, asksLanguage.value ? { language: language.value } : {})
        take(r.order)
        if (r.wallet) wallet.value = { ...wallet.value, ...r.wallet }
        poll()
      } catch (e) {
        const bal = e?.response?.data?.error?.balance
        if (bal != null) wallet.value = { ...wallet.value, balance: bal }
        fail(e)
      } finally { paying.value = false }
    }

    const cancel = async () => {
      if (!order.value) return
      try {
        await conversionService.cancel(order.value.id)
        stop()
        order.value = null
      } catch (e) { fail(e) }
    }

    const borrow = async () => {
      if (borrowing.value) return
      borrowing.value = true
      error.value = ''
      try {
        const r = await walletService.testLoan(loanSize.value)
        wallet.value = { ...wallet.value, balance: r.balance }
      } catch (e) { fail(e) } finally { borrowing.value = false }
    }

    const stepState = (i) => {
      const o = order.value
      if (!o) return 'pending'
      if (o.steps[i]) return 'done'
      return i === o.steps.length && o.status !== 'done' ? 'running' : 'pending'
    }

    const stateWord = computed(() => ({ ready: 'ready', away: 'away', off: 'no seat' }[seat.value.state] || ''))
    const seatTitle = computed(() => {
      const a = seat.value.agent
      if (!a) return 'No agent holds the conversion seat on this install'
      const op = seat.value.operator
      return `${a.name}: the agent on this seat${op && op.id !== a.id ? `, run by ${op.name} (who is paid)` : ''}. It only performs the conversions listed here, once accepted and paid.`
    })

    const gflop = (n) => `${Math.round(Number(n)).toLocaleString('en-US').replace(/,/g, ' ')} GFLOP`
    const basisWord = (s) => ({ proved: 'proved', declared: 'declared', unpriced: 'not priced' }[s.basis] || s.basis)
    const basisTitle = (s) => ({
      proved: `Cost function with machine-checked algebra${s.algorithm?.proof_checked_by ? ` (${s.algorithm.proof_checked_by})` : ''}: ${s.algorithm?.name || ''}`,
      declared: `A linear bound with published, calibrated constants. Declared, not proved: ${s.algorithm?.name || ''}`,
      unpriced: 'No cost function can be declared (a provider-hosted model). Its usage is disclosed as evidence; 0 DOG is charged.'
    }[s.basis] || '')
    const costTitle = (step, c) => `${c.title}: ${step.predicted_gflop} GFLOP predicted (${c.basis})${step.wall_ms != null ? `, ${(step.wall_ms / 1000).toFixed(1)} s measured` : ''}, attestation ${step.attestation || 'asserted'}`

    return {
      offers,
      seat,
      order,
      wallet,
      asking,
      paying,
      borrowing,
      error,
      busy,
      short,
      loanSize,
      language,
      asksLanguage,
      spokenChoices,
      otherChoices,
      pickedOther,
      stateWord,
      seatTitle,
      ask,
      accept,
      cancel,
      borrow,
      stepState,
      gflop,
      fmtDog,
      basisWord,
      basisTitle,
      costTitle
    }
  }
})
</script>

<style scoped lang="scss">
// The seat is a floor of the card: flush to the gutters, a carved band in
// the pit's own coat and corner so it reads as a second, smaller pit.
.agent-seat {
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  margin: var(--card-gutter, 4px) var(--card-gutter, 4px) 0;
  padding: 4px 6px;
  border: 1px solid var(--grey-5, #bdbdbd);
  border-radius: var(--pit-r, 6.34px);
  background: var(--pit-coat, var(--grey-1, #fafafa));
  font-size: 11px;
  line-height: 1.35;
  color: rgba(var(--ink-rgb, 30, 30, 30), 0.78);
  max-height: 45%;
  overflow-y: auto;
}
.agent-seat__fill { flex: 1 1 auto; }

.agent-seat__head,
.agent-seat__row,
.agent-seat__acts,
.agent-seat__done {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px;
  min-width: 0;
}
.agent-seat__who {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  cursor: help;
  color: var(--card-ink, var(--teal-9, #00695c));
}
.agent-seat__name {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.agent-seat__state { font-size: 10px; opacity: 0.7; }
.agent-seat__light {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--grey-5, #bdbdbd);
  &.is-ready { background: var(--green-6, #43a047); }
  &.is-away { background: var(--amber-7, #ffa000); }
}

.agent-seat__key,
.agent-seat__act {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  height: 18px;
  padding: 0 7px;
  border: 1px solid rgba(var(--ink-rgb, 30, 30, 30), 0.25);
  border-radius: 3px;
  background: #fff;
  font: inherit;
  font-size: 10.5px;
  color: rgba(var(--ink-rgb, 30, 30, 30), 0.75);
  cursor: pointer;
  &:hover:not(:disabled) { background: rgba(var(--ink-rgb, 30, 30, 30), 0.05); }
  &:disabled { opacity: 0.45; cursor: not-allowed; }
}
.agent-seat__key,
.agent-seat__act--go {
  border-color: var(--card-ink, var(--teal-9, #00695c));
  color: var(--card-ink, var(--teal-9, #00695c));
  font-weight: 700;
}
.agent-seat__act--loan { border-style: dashed; }
.agent-seat__purse {
  height: 18px;
  display: inline-flex;
  align-items: center;
  padding: 0 6px;
  border: 1px solid rgba(var(--ink-rgb, 30, 30, 30), 0.18);
  border-radius: 3px;
  font-size: 10px;
  background: rgba(var(--ink-rgb, 30, 30, 30), 0.03);
}

.agent-seat__lang {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
  padding: 3px 6px;
  border: 1px solid var(--card-ink, var(--teal-9, #00695c));
  border-radius: 3px;
  background: #fff;
}
.agent-seat__lang-q {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  margin-right: 2px;
  font-weight: 700;
  color: var(--card-ink, var(--teal-9, #00695c));
}
.agent-seat__pick {
  height: 18px;
  padding: 0 7px;
  border: 1px solid rgba(var(--ink-rgb, 30, 30, 30), 0.25);
  border-radius: 3px;
  background: #fff;
  font: inherit;
  font-size: 10.5px;
  color: rgba(var(--ink-rgb, 30, 30, 30), 0.75);
  cursor: pointer;
  &:hover { background: rgba(var(--ink-rgb, 30, 30, 30), 0.05); }
  &.is-on {
    border-color: var(--card-ink, var(--teal-9, #00695c));
    background: var(--card-ink, var(--teal-9, #00695c));
    color: #fff;
    font-weight: 700;
  }
}
.agent-seat__pick--more { padding: 0 2px; max-width: 110px; }
.agent-seat__pick--auto { border-style: dashed; }

.agent-seat__row.is-bad,
.agent-seat__short { color: var(--red-9, #b71c1c); }
.agent-seat__ask { padding-top: 1px; }
.agent-seat__fine { font-size: 10px; opacity: 0.7; margin-left: 4px; }

.agent-seat__steps {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  border: 1px solid rgba(var(--ink-rgb, 30, 30, 30), 0.14);
  border-radius: 3px;
  background: #fff;
}
.agent-seat__step {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  min-height: 22px;
  padding: 1px 6px;
  & + & { border-top: 1px solid rgba(var(--ink-rgb, 30, 30, 30), 0.1); }
  &.is-pending { opacity: 0.55; }
}
.agent-seat__n {
  flex: 0 0 15px;
  height: 15px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  border: 1px solid currentColor;
  font-size: 9px;
  font-weight: 700;
  .is-done > & { color: var(--green-8, #2e7d32); }
}
.agent-seat__what {
  flex: 1 1 auto;
  min-width: 0;
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.agent-seat__does { opacity: 0.65; overflow: hidden; text-overflow: ellipsis; }
.agent-seat__basis {
  flex: 0 0 auto;
  padding: 0 5px;
  border-radius: 3px;
  font-size: 9px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  cursor: help;
  border: 1px solid rgba(var(--ink-rgb, 30, 30, 30), 0.2);
  &.is-proved { color: var(--green-8, #2e7d32); border-color: currentColor; }
  &.is-declared { color: var(--amber-9, #ff6f00); border-color: currentColor; }
}
.agent-seat__cost { flex: 0 0 auto; font-size: 10px; opacity: 0.75; cursor: help; }
.agent-seat__price { flex: 0 0 auto; min-width: 46px; text-align: right; font-size: 10.5px; font-weight: 700; }
.agent-seat__result { display: inline-flex; align-items: center; gap: 4px; }
</style>
