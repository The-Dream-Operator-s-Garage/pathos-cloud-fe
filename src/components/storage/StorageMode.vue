<template>
  <!-- THE STORAGE MODE (2026-12-27, free trial T13's face in the well —
       docs/concepts/storage.md § When a tree leaves the server). A section of
       the identity window's Storage well, shown once this seat has linked a
       Drive of its own: where the tree is (mirrored here and there, or moved
       there), and the one act each way. Moving DELETES this server's copy,
       so the act is two presses and the first states plainly what the flip
       does; the same for bringing it back. While a pass runs the section
       follows it (`storage.offload.inflight`, re-read every 2 s).

       THE BRIEF (specs/styling.md): the tier's sibling
       (`storage/StorageTier.vue`), the same build: orange, the identity
       family (-1 well, -3 hairline, -8 fill, -10 ink); `--radius-xs`; one
       column at any width; no frieze; no new token. -->
  <div v-if="shown" class="mode" data-testid="storage-mode" :data-mode="storage.mode" :data-busy="moving ? '1' : '0'">
    <div class="mode__head nasalization">
      <q-icon :name="outsourced ? 'cloud_done' : 'cloud_sync'" size="13px" />
      <span>{{ $t('storage.mode.title') }}</span>
    </div>

    <p class="mode__note" data-testid="storage-mode-line">
      <template v-if="outsourced">
        <b>{{ $t('storage.mode.onDrive') }}</b>
        {{ heldText }}
      </template>
      <template v-else>
        <b>{{ $t('storage.mode.mirrored') }}</b> {{ off.segments.remote || off.uploads.remote ? $t('storage.mode.mirroredPart', { pieces: counted('storage.count.pieces', off.segments.remote + off.uploads.remote) }) : $t('storage.mode.mirroredNote') }}
      </template>
    </p>

    <p v-if="moving" class="mode__note mode__note--busy" data-testid="storage-mode-moving">
      <q-spinner size="10px" />
      {{ movingText }}
    </p>

    <template v-else-if="confirming === 'outsourced'">
      <p class="mode__say" data-testid="storage-mode-statement">
        <i18n-t keypath="storage.mode.sayMove" scope="global"><template #deletes><b>{{ $t('storage.mode.sayMoveDeletes') }}</b></template></i18n-t>
        {{ $t('storage.mode.sayMoveStays') }}
        {{ $t('storage.mode.sayMoveShared') }}
      </p>
      <div class="mode__acts">
        <button type="button" class="mode__btn mode__btn--go" data-testid="storage-mode-confirm" :disabled="busy" @click="set('outsourced')">
          <q-spinner v-if="busy" size="10px" />
          <q-icon v-else name="check" size="11px" />
          <span>{{ $t('storage.mode.moveConfirm') }}</span>
        </button>
        <button type="button" class="mode__btn mode__btn--quiet" :disabled="busy" @click="confirming = null">{{ $t('common.action.notNow') }}</button>
      </div>
    </template>

    <template v-else-if="confirming === 'mirror'">
      <p class="mode__say" data-testid="storage-mode-statement">
        {{ $t('storage.mode.sayBack') }} <b>{{ $t('storage.mode.sayBackNothing') }}</b>
      </p>
      <div class="mode__acts">
        <button type="button" class="mode__btn mode__btn--go" data-testid="storage-mode-confirm" :disabled="busy" @click="set('mirror')">
          <q-spinner v-if="busy" size="10px" />
          <q-icon v-else name="check" size="11px" />
          <span>{{ $t('storage.mode.backConfirm') }}</span>
        </button>
        <button type="button" class="mode__btn mode__btn--quiet" :disabled="busy" @click="confirming = null">{{ $t('common.action.notNow') }}</button>
      </div>
    </template>

    <div v-else class="mode__acts">
      <button v-if="off.can_outsource" type="button" class="mode__btn" data-testid="storage-mode-out" @click="confirming = 'outsourced'">
        <q-icon name="north_east" size="11px" />
        <span>{{ $t('storage.mode.move') }}</span>
      </button>
      <button v-if="off.can_pull_back" type="button" class="mode__btn" data-testid="storage-mode-back" @click="confirming = 'mirror'">
        <q-icon name="south_west" size="11px" />
        <span>{{ $t('storage.mode.back') }}</span>
      </button>
    </div>

    <p v-if="!moving && !outsourced && !off.can_outsource && why" class="mode__note" data-testid="storage-mode-why">{{ why }}</p>
    <p v-if="!moving && lastFailed" class="mode__note mode__note--bad" data-testid="storage-mode-last">{{ lastFailed }}</p>
    <p v-if="notice" class="mode__note" :class="{ 'mode__note--bad': noticeBad }" data-testid="storage-mode-notice">{{ notice }}</p>
  </div>
</template>

<script>
import { defineComponent, computed, ref, watch, onBeforeUnmount } from 'vue'
import { useIdentityStore } from 'src/stores/identity'
import { errorText, formatNumber, t, sizeText } from 'src/i18n'

// Why a move is refused, by code → the key of the sentence.
const WHY = {
  'not-open': 'storage.mode.why.notOpen',
  policy: 'storage.mode.why.policy',
  revoked: 'storage.mode.why.revoked',
  'person-only': 'storage.mode.why.personOnly'
}

export default defineComponent({
  name: 'StorageMode',
  props: {
    // `storage` of GET /api/identity/storage (the identity store's)
    storage: { type: Object, default: null }
  },
  setup (props) {
    const identity = useIdentityStore()
    const confirming = ref(null)
    const busy = ref(false)
    const wanted = ref(null)
    const said = ref(null)
    const notice = computed(() => (said.value ? said.value() : ''))
    const noticeBad = ref(false)

    const off = computed(() => props.storage?.offload || { segments: { local: 0, remote: 0 }, uploads: { local: 0, remote: 0 }, bytes: { local: 0, remote: 0 } })
    const shown = computed(() => !!props.storage?.offload && !!props.storage?.google?.linked && !!props.storage?.google?.own)
    const outsourced = computed(() => props.storage?.mode === 'outsourced')
    const moving = computed(() => !!off.value.inflight || busy.value)
    const why = computed(() => (WHY[off.value.outsource_refusal] ? t(WHY[off.value.outsource_refusal]) : ''))
    const lastFailed = computed(() => {
      const last = off.value.last
      if (!last || last.clean) return ''
      if (last.blocked?.length) return t('storage.mode.blocked', { reason: last.blocked[0].why })
      const n = last.failed?.length || 0
      if (!n) return ''
      const reason = last.stopped || last.failed[0].reason
      return t('storage.mode.lastFailed', { count: n, reason }, n)
    })

    // while a pass runs, follow it
    let timer = null
    const stop = () => { if (timer) { clearInterval(timer); timer = null } }
    watch(() => !!off.value.inflight, (running) => {
      stop()
      if (running) timer = setInterval(() => identity.loadStorage(), 2000)
      else wanted.value = null
    }, { immediate: true })
    onBeforeUnmount(stop)

    const set = async (mode) => {
      busy.value = true
      wanted.value = mode
      said.value = null
      noticeBad.value = false
      try {
        const r = await identity.setStorageMode(mode)
        if (r.success && r.accepted) said.value = () => t(mode === 'outsourced' ? 'storage.mode.movingAccepted' : 'storage.mode.backAccepted')
        else if (r.success) said.value = () => t(mode === 'outsourced' ? 'storage.mode.moved' : 'storage.mode.cameBack')
        else { said.value = () => errorText(r.error, { area: 'storage', fallback: t('storage.mode.failed') }); noticeBad.value = true }
      } catch (e) {
        said.value = () => errorText(e, { area: 'storage', fallback: t('storage.mode.failedNothingLost') })
        noticeBad.value = true
      } finally {
        busy.value = false
        confirming.value = null
        await identity.loadStorage()
        if (!off.value.inflight) wanted.value = null
      }
    }

    const counted = (key, n) => t(key, { count: formatNumber(n) }, Number(n) || 0)
    const fmtBytes = (n) => {
      const v = Number(n) || 0
      if (v < 1024) return sizeText(v, 0, 'B')
      if (v < 1024 * 1024) return sizeText(v / 1024, 1, 'KB')
      return sizeText(v / (1024 * 1024), 1, 'MB')
    }

    const heldText = computed(() => {
      const o = off.value
      const since = o.segments.local || o.uploads.local
      return t(since ? 'storage.mode.heldMore' : 'storage.mode.held', {
        segments: counted('storage.count.segments', o.segments.remote),
        files: counted('storage.count.files', o.uploads.remote),
        size: fmtBytes(o.bytes.remote),
        pieces: counted('storage.count.pieces', o.segments.local + o.uploads.local),
        newSize: fmtBytes(o.bytes.local)
      })
    })
    const movingText = computed(() => {
      const back = wanted.value === 'mirror'
      const pass = off.value.inflight
      if (!pass || pass.total == null) return t(back ? 'storage.mode.bringing' : 'storage.mode.moving')
      return t(back ? 'storage.mode.bringingOf' : 'storage.mode.movingOf', { done: pass.done, total: pass.total })
    })

    return { confirming, busy, wanted, notice, noticeBad, off, shown, outsourced, moving, why, lastFailed, set, counted, heldText, movingText }
  }
})
</script>

<style lang="scss" scoped>
.mode {
  margin: 6px 0 0;
  padding: 6px 8px 8px;
  border: 1px solid var(--orange-3);
  border-radius: var(--dock-inner-r, var(--radius-xs));
  background: var(--orange-1);
  color: var(--orange-10);
}

.mode__head {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 0.72em;
  font-weight: 600;
}

.mode__note {
  margin: 5px 0 0;
  font-size: 0.7em;
  line-height: 1.4;
  color: var(--ink-soft);

  &--busy { display: flex; align-items: center; gap: 5px; color: var(--orange-10); }
  &--bad { color: var(--red-10); }
}

.mode__say {
  margin: 6px 0 0;
  padding: 5px 6px;
  border: 1px solid var(--orange-3);
  border-radius: var(--dock-inner-r, var(--radius-xs));
  background: var(--light-cream);
  font-size: 0.7em;
  line-height: 1.45;
  color: var(--ink);
}

.mode__acts {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 6px;

  &:empty { display: none; }
}

.mode__btn {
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

  &--go { background: var(--orange-8); color: var(--light-cream); }
  &--go:hover:not(:disabled) { background: var(--orange-10); }
  &--quiet { border-color: var(--orange-3); color: var(--ink-soft); }
}
</style>
