<template>
  <!-- THE STORAGE TIER (2026-12-27, free trial T14's face —
       docs/concepts/storage.md § What a tree weighs, and what it costs).
       A section of the identity window's Storage well: what this root's
       tree holds against its tier, what the bytes are, the price in force,
       the plans bought, the day's signed record and a check of it, and the
       one act: buy a plan. Read from `GET /api/storage/usage` each time the
       window opens and whenever the wall answers (utils/storageWall.js).

       THE BRIEF (specs/styling.md): the trial budget meter's sibling
       (`trial/BudgetMeter.vue`), so the same build: orange, the identity
       family (-1 well, -3 hairline, -8 fill, -10 ink); one 4px square bar;
       no frieze; `--radius-xs`; one column at any width; no new token.
       Buying is two presses: the first states the price, the second pays. -->
  <div v-if="state !== 'hidden'" class="tier" data-testid="storage-tier" :data-state="state" :data-walled="walled ? '1' : '0'">
    <div class="tier__head nasalization">
      <q-icon name="data_usage" size="13px" />
      <span>Your tier</span>
      <span class="tier__fill" />
      <button type="button" class="tier__refresh" title="Count it again" aria-label="Refresh" @click="load">
        <q-icon name="refresh" size="12px" />
      </button>
    </div>

    <p v-if="state === 'loading'" class="tier__note">Counting what your tree holds…</p>
    <p v-else-if="state === 'error'" class="tier__note">The storage tier could not be read.</p>
    <template v-else>
      <div class="tier__row" :class="{ 'is-full': over, 'is-near': near }" data-testid="storage-tier-row" :data-used="el.charged" :data-limit="el.allowance">
        <span class="tier__name">elements on this server</span>
        <span class="tier__num mono" data-testid="storage-tier-count">{{ fmtInt(el.charged) }} of {{ fmtInt(el.allowance) }}</span>
        <span class="tier__bar" role="progressbar" :aria-valuemin="0" :aria-valuemax="el.allowance" :aria-valuenow="Math.min(el.charged, el.allowance)" aria-label="elements on this server">
          <span class="tier__bar-fill" :style="{ width: pct + '%' }" />
        </span>
      </div>
      <p v-if="el.grandfathered" class="tier__note" data-testid="storage-tier-grandfathered">
        {{ fmtInt(el.grandfathered) }} elements you already held are not counted.
      </p>
      <p class="tier__note mono" data-testid="storage-tier-bytes">
        packs {{ fmtBytes(usage.bytes.packs) }} · loose {{ fmtBytes(usage.bytes.plain) }} · uploads {{ fmtBytes(usage.bytes.uploads) }} · index about {{ fmtBytes(usage.bytes.sql) }}
      </p>

      <p v-if="walled" class="tier__note tier__note--wall" data-testid="storage-tier-wall">
        Your tier is full, so new posts, notes, uploads and comments are refused. Everything you have stays readable. Buy a plan below, or link your Google Drive above.
      </p>
      <p v-else-if="usage.exempt" class="tier__note" data-testid="storage-tier-exempt">This identity is never limited.</p>
      <p v-else-if="!usage.wall.enabled" class="tier__note" data-testid="storage-tier-off">No limit is enforced on this server yet. This is the tier that would apply.</p>

      <p class="tier__note" data-testid="storage-tier-card">
        {{ fmtDog(card.dog) }} DOG adds {{ fmtInt(card.elements) }} elements for {{ card.days }} days.
        Free tier: {{ fmtInt(card.free_elements) }} element{{ card.free_elements === 1 ? '' : 's' }}.
        <span class="tier__soft">{{ card.source === 'card' ? 'Signed rate card.' : 'Default price: no rate card is signed yet.' }}</span>
      </p>

      <ul v-if="usage.plans.length" class="tier__plans" data-testid="storage-tier-plans">
        <li v-for="p in usage.plans" :key="p.id" class="tier__plan mono">+{{ fmtInt(p.elements) }} until {{ day(p.until) }}<template v-if="endsSoon(p)"> · ends soon</template></li>
      </ul>

      <div v-if="usage.wall.plans_on_sale" class="tier__acts">
        <button v-if="!confirming" type="button" class="tier__btn" data-testid="storage-tier-buy" :disabled="busy" @click="confirming = true">
          <q-icon name="add" size="11px" />
          <span>Buy {{ fmtInt(card.elements) }} more · {{ fmtDog(card.dog) }} DOG</span>
        </button>
        <template v-else>
          <button type="button" class="tier__btn tier__btn--pay" data-testid="storage-tier-pay" :disabled="busy" @click="buy">
            <q-spinner v-if="busy" size="10px" />
            <q-icon v-else name="check" size="11px" />
            <span>Pay {{ fmtDog(card.dog) }} DOG to the Garage</span>
          </button>
          <button type="button" class="tier__btn tier__btn--quiet" :disabled="busy" @click="confirming = false">Not now</button>
        </template>
      </div>
      <p v-if="notice" class="tier__note" :class="{ 'tier__note--wall': noticeBad }" data-testid="storage-tier-notice">{{ notice }}</p>

      <p class="tier__note" data-testid="storage-tier-record">
        <template v-if="usage.record">
          Signed record of {{ usage.record.day }}: {{ fmtInt(usage.record.record?.elements?.total) }} elements in {{ usage.record.record?.segments?.count }} segments,
          Merkle root <span class="mono">{{ String(usage.record.record?.merkle_root || '').slice(0, 12) }}</span>.
          <button type="button" class="tier__link" data-testid="storage-tier-check" :disabled="checking" @click="check">{{ checking ? 'Checking…' : 'Check it' }}</button>
          <span v-if="checked" class="tier__soft" data-testid="storage-tier-checked">{{ checked }}</span>
        </template>
        <template v-else><span class="tier__soft">No signed daily record yet.</span></template>
      </p>
    </template>
  </div>
</template>

<script>
import { defineComponent, ref, computed, onMounted, watch } from 'vue'
import { storageService } from 'src/services/storage.service'
import { storageWall } from 'src/utils/storageWall'
import { fmtDog } from 'src/utils/dog'

const fmtInt = (n) => (Number(n) || 0).toLocaleString('en-US')
const fmtBytes = (n) => {
  const b = Number(n) || 0
  if (b < 1024) return b + ' B'
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' KB'
  if (b < 1024 * 1024 * 1024) return (b / 1024 / 1024).toFixed(1) + ' MB'
  return (b / 1024 / 1024 / 1024).toFixed(2) + ' GB'
}
const day = (iso) => { try { return new Date(iso).toISOString().slice(0, 10) } catch (_) { return '' } }
const WEEK = 7 * 24 * 3600 * 1000

export default defineComponent({
  name: 'StorageTier',
  setup () {
    const state = ref('loading')
    const usage = ref(null)
    const card = ref(null)
    const busy = ref(false)
    const confirming = ref(false)
    const notice = ref('')
    const noticeBad = ref(false)
    const checking = ref(false)
    const checked = ref('')

    const load = async () => {
      try {
        const r = await storageService.usage()
        usage.value = r.usage
        card.value = r.rate_card
        state.value = 'ready'
      } catch (e) {
        // an organization's mask that does not administer it has no tier of its own to read
        state.value = e?.response?.status === 403 ? 'hidden' : 'error'
      }
    }
    onMounted(load)
    // the wall answered somewhere in the app: count again and say so here
    watch(() => storageWall.at, () => { confirming.value = false; load() })

    const el = computed(() => usage.value?.elements || { charged: 0, allowance: 0, grandfathered: 0 })
    const pct = computed(() => (el.value.allowance > 0 ? Math.max(0, Math.min(100, Math.round((el.value.charged / el.value.allowance) * 100))) : 100))
    const over = computed(() => !!usage.value?.over && !usage.value?.exempt)
    const near = computed(() => !over.value && pct.value >= 80)
    const walled = computed(() => !!usage.value?.walled)
    const endsSoon = (p) => new Date(p.until).getTime() - Date.now() < WEEK

    const buy = async () => {
      busy.value = true
      notice.value = ''
      try {
        const r = await storageService.buyPlan({ units: 1, periods: 1 })
        notice.value = `Bought: ${fmtInt(r.order.elements)} more elements until ${day(r.plan.until)}. ${fmtDog(r.balance)} DOG left.`
        noticeBad.value = false
        confirming.value = false
        await load()
      } catch (e) {
        const err = e?.response?.data?.error || {}
        noticeBad.value = true
        notice.value = Number(err.code) === 40920
          ? `Not enough DOG: this costs ${fmtDog(card.value.dog)} and you have ${fmtDog(err.balance)}.`
          : (err.message || 'The plan could not be bought.')
        confirming.value = false
      } finally { busy.value = false }
    }

    const check = async () => {
      checking.value = true
      checked.value = ''
      try {
        const r = await storageService.verify(usage.value.record.day)
        const sig = r.signature?.valid && r.signature?.signer_is_treasury && r.signature?.key_is_signers
        checked.value = !sig
          ? 'The signature does not hold.'
          : r.merkle?.match
            ? 'The signature holds and your segments give the same root.'
            : 'The signature holds. Your segments have changed since it was signed, so the root differs.'
      } catch (_) {
        checked.value = 'The record could not be checked.'
      } finally { checking.value = false }
    }

    return { state, usage, card, el, pct, over, near, walled, busy, confirming, notice, noticeBad, checking, checked, load, buy, check, endsSoon, fmtInt, fmtDog, fmtBytes, day }
  }
})
</script>

<style lang="scss" scoped>
.tier {
  margin: 6px 0 0;
  padding: 6px 8px 8px;
  border: 1px solid var(--orange-3);
  border-radius: var(--radius-xs);
  background: var(--orange-1);
  color: var(--orange-10);
}

.tier__head {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 0.72em;
  font-weight: 600;
}

.tier__fill { flex: 1 1 auto; }

.tier__refresh {
  display: grid;
  place-items: center;
  width: 18px;
  height: 18px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: var(--radius-xs);
  background: transparent;
  color: var(--orange-8);
  cursor: pointer;

  &:hover,
  &:focus-visible { border-color: var(--orange-3); color: var(--orange-10); outline: none; }
}

.tier__row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) max-content;
  column-gap: 8px;
  padding: 4px 0 0;
  font-size: 0.74em;
  color: var(--ink);
}

.tier__num { font-size: 0.92em; color: var(--ink-soft); }

.tier__bar {
  grid-column: 1 / -1;
  height: 4px;
  margin-top: 2px;
  background: var(--orange-3);
  overflow: hidden;
}

.tier__bar-fill {
  display: block;
  height: 100%;
  background: var(--orange-8);

  .is-near & { background: var(--orange-10); }
  .is-full & { background: var(--red-10); }
}

.tier__row.is-full .tier__num { color: var(--red-10); }

.tier__note {
  margin: 5px 0 0;
  font-size: 0.7em;
  line-height: 1.4;
  color: var(--ink-soft);

  &.mono { font-size: 0.62em; }
  &--wall { color: var(--red-10); }
}

.tier__soft { color: var(--ink-mute); }

.tier__plans {
  margin: 4px 0 0;
  padding: 0;
  list-style: none;
}

.tier__plan { font-size: 0.62em; color: var(--ink-soft); }

.tier__acts {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 6px;
}

.tier__btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 8px;
  border: 1px solid var(--orange-8);
  border-radius: var(--radius-xs);
  background: var(--orange-1);
  color: var(--orange-10);
  font-size: 0.68em;
  font-weight: 700;
  letter-spacing: 0.03em;
  cursor: pointer;
  white-space: nowrap;

  &:hover:not(:disabled),
  &:focus-visible { background: var(--orange-3); outline: none; }
  &:disabled { opacity: 0.5; cursor: default; }

  &--pay { background: var(--orange-8); color: var(--light-cream); }
  &--pay:hover:not(:disabled) { background: var(--orange-10); }
  &--quiet { border-color: var(--orange-3); color: var(--ink-soft); }
}

.tier__link {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--orange-10);
  font: inherit;
  font-weight: 700;
  text-decoration: underline;
  cursor: pointer;

  &:disabled { opacity: 0.6; cursor: default; }
}
</style>
