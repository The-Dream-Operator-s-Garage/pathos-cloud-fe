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
      <span>{{ $t('storage.tier.title') }}</span>
      <span class="tier__fill" />
      <button type="button" class="tier__refresh" :title="$t('storage.tier.refresh')" :aria-label="$t('common.action.refresh')" @click="load">
        <q-icon name="refresh" size="12px" />
      </button>
    </div>

    <p v-if="state === 'loading'" class="tier__note">{{ $t('storage.tier.loading') }}</p>
    <p v-else-if="state === 'error'" class="tier__note">{{ $t('storage.tier.unread') }}</p>
    <template v-else>
      <div class="tier__row" :class="{ 'is-full': over, 'is-near': near }" data-testid="storage-tier-row" :data-used="el.charged" :data-limit="el.allowance">
        <span class="tier__name">{{ $t('storage.tier.elements') }}</span>
        <span class="tier__num mono" data-testid="storage-tier-count">{{ $t('common.count.of', { used: fmtInt(el.charged), limit: fmtInt(el.allowance) }) }}</span>
        <span class="tier__bar" role="progressbar" :aria-valuemin="0" :aria-valuemax="el.allowance" :aria-valuenow="Math.min(el.charged, el.allowance)" :aria-label="$t('storage.tier.elements')">
          <span class="tier__bar-fill" :style="{ width: pct + '%' }" />
        </span>
      </div>
      <p v-if="el.grandfathered" class="tier__note" data-testid="storage-tier-grandfathered">
        {{ $t('storage.tier.grandfathered', { count: fmtInt(el.grandfathered) }, el.grandfathered) }}
      </p>
      <p class="tier__note mono" data-testid="storage-tier-bytes">
        {{ $t('storage.tier.packs', { size: fmtBytes(usage.bytes.packs) }) }} · {{ $t('storage.tier.loose', { size: fmtBytes(usage.bytes.plain) }) }} · {{ $t('storage.tier.uploads', { size: fmtBytes(usage.bytes.uploads) }) }} · {{ $t('storage.tier.index', { size: fmtBytes(usage.bytes.sql) }) }}
      </p>

      <p v-if="walled" class="tier__note tier__note--wall" data-testid="storage-tier-wall">
        {{ $t('storage.tier.full') }}
      </p>
      <p v-else-if="usage.exempt" class="tier__note" data-testid="storage-tier-exempt">{{ $t('storage.tier.exempt') }}</p>
      <p v-else-if="!usage.wall.enabled" class="tier__note" data-testid="storage-tier-off">{{ $t('storage.tier.notEnforced') }}</p>

      <p class="tier__note" data-testid="storage-tier-card">
        {{ $t('storage.tier.price', { dog: fmtDog(card.dog), elements: fmtInt(card.elements), days: card.days }) }}
        {{ $t('storage.tier.free', { count: fmtInt(card.free_elements) }, card.free_elements) }}
        <span class="tier__soft">{{ card.source === 'card' ? $t('storage.tier.signedCard') : $t('storage.tier.defaultCard') }}</span>
      </p>

      <ul v-if="usage.plans.length" class="tier__plans" data-testid="storage-tier-plans">
        <li v-for="p in usage.plans" :key="p.id" class="tier__plan mono">{{ $t('storage.tier.plan', { count: fmtInt(p.elements), day: day(p.until) }) }}<template v-if="endsSoon(p)"> · {{ $t('storage.tier.endsSoon') }}</template></li>
      </ul>

      <div v-if="usage.wall.plans_on_sale" class="tier__acts">
        <button v-if="!confirming" type="button" class="tier__btn" data-testid="storage-tier-buy" :disabled="busy" @click="confirming = true">
          <q-icon name="add" size="11px" />
          <span>{{ $t('storage.tier.buy', { count: fmtInt(card.elements), dog: fmtDog(card.dog) }) }}</span>
        </button>
        <template v-else>
          <button type="button" class="tier__btn tier__btn--pay" data-testid="storage-tier-pay" :disabled="busy" @click="buy">
            <q-spinner v-if="busy" size="10px" />
            <q-icon v-else name="check" size="11px" />
            <span>{{ $t('storage.tier.pay', { dog: fmtDog(card.dog) }) }}</span>
          </button>
          <button type="button" class="tier__btn tier__btn--quiet" :disabled="busy" @click="confirming = false">{{ $t('common.action.notNow') }}</button>
        </template>
      </div>
      <p v-if="notice" class="tier__note" :class="{ 'tier__note--wall': noticeBad }" data-testid="storage-tier-notice">{{ notice }}</p>

      <p class="tier__note" data-testid="storage-tier-record">
        <template v-if="usage.record">
          <i18n-t keypath="storage.tier.record" scope="global">
            <template #day>{{ usage.record.day }}</template>
            <template #elements>{{ fmtInt(usage.record.record?.elements?.total) }}</template>
            <template #segments>{{ usage.record.record?.segments?.count }}</template>
            <template #root><span class="mono">{{ String(usage.record.record?.merkle_root || '').slice(0, 12) }}</span></template>
          </i18n-t>
          <button type="button" class="tier__link" data-testid="storage-tier-check" :disabled="checking" @click="check">{{ checking ? $t('storage.tier.checking') : $t('storage.tier.check') }}</button>
          <span v-if="checked" class="tier__soft" data-testid="storage-tier-checked">{{ checked }}</span>
        </template>
        <template v-else><span class="tier__soft">{{ $t('storage.tier.noRecord') }}</span></template>
      </p>
    </template>
  </div>
</template>

<script>
import { defineComponent, ref, computed, onMounted, watch } from 'vue'
import { storageService } from 'src/services/storage.service'
import { storageWall } from 'src/utils/storageWall'
import { errorText, formatNumber, t, sizeText } from 'src/i18n'
import { fmtDog } from 'src/utils/dog'

const fmtInt = (n) => formatNumber(n)
const fmtBytes = (n) => {
  const b = Number(n) || 0
  if (b < 1024) return sizeText(b, 0, 'B')
  if (b < 1024 * 1024) return sizeText(b / 1024, 1, 'KB')
  if (b < 1024 * 1024 * 1024) return sizeText(b / 1024 / 1024, 1, 'MB')
  return sizeText(b / 1024 / 1024 / 1024, 2, 'GB')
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
    const said = ref(null)
    const notice = computed(() => (said.value ? said.value() : ''))
    const noticeBad = ref(false)
    const checking = ref(false)
    const verdict = ref('') // the key of what the check found
    const checked = computed(() => (verdict.value ? t(verdict.value) : ''))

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
      said.value = null
      try {
        const r = await storageService.buyPlan({ units: 1, periods: 1 })
        said.value = () => t('storage.tier.bought', { elements: fmtInt(r.order.elements), day: day(r.plan.until), balance: fmtDog(r.balance) })
        noticeBad.value = false
        confirming.value = false
        await load()
      } catch (e) {
        const err = e?.response?.data?.error || {}
        noticeBad.value = true
        said.value = () => (Number(err.code) === 40920
          ? t('storage.tier.notEnough', { cost: fmtDog(card.value.dog), balance: fmtDog(err.balance) })
          : errorText(err, { area: 'storage', fallback: t('storage.tier.buyFailed') }))
        confirming.value = false
      } finally { busy.value = false }
    }

    const check = async () => {
      checking.value = true
      verdict.value = ''
      try {
        const r = await storageService.verify(usage.value.record.day)
        const sig = r.signature?.valid && r.signature?.signer_is_treasury && r.signature?.key_is_signers
        verdict.value = !sig
          ? 'storage.tier.sigBad'
          : r.merkle?.match
            ? 'storage.tier.sigMatch'
            : 'storage.tier.sigChanged'
      } catch (_) {
        verdict.value = 'storage.tier.checkFailed'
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
  border-radius: var(--dock-inner-r, var(--radius-xs));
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
  border-radius: var(--dock-inner-r, var(--radius-xs));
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
  border-radius: var(--dock-inner-r, var(--radius-xs));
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
