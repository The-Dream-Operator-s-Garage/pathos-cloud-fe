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
      <span>Where it lives</span>
    </div>

    <p class="mode__note" data-testid="storage-mode-line">
      <template v-if="outsourced">
        <b>On your Drive.</b>
        {{ plural(off.segments.remote, 'segment') }} and {{ plural(off.uploads.remote, 'file') }} ({{ fmtBytes(off.bytes.remote) }}) are held there and no longer here<template v-if="off.segments.local || off.uploads.local">; {{ plural(off.segments.local + off.uploads.local, 'piece') }} written since ({{ fmtBytes(off.bytes.local) }}) will follow</template>.
      </template>
      <template v-else>
        <b>Mirrored.</b> Your tree is on this server, and copied to your Drive<template v-if="off.segments.remote || off.uploads.remote">. {{ plural(off.segments.remote + off.uploads.remote, 'piece') }} of an unfinished move are on your Drive only</template>.
      </template>
    </p>

    <p v-if="moving" class="mode__note mode__note--busy" data-testid="storage-mode-moving">
      <q-spinner size="10px" />
      {{ wanted === 'mirror' ? 'Bringing it back' : 'Moving' }}<template v-if="off.inflight && off.inflight.total != null">: {{ off.inflight.done }} of {{ off.inflight.total }}</template>…
    </p>

    <template v-else-if="confirming === 'outsourced'">
      <p class="mode__say" data-testid="storage-mode-statement">
        Moving your tree <b>deletes this server's copy</b>. Each piece is deleted only after it was uploaded to your Drive, read back from it and recorded; a piece that fails any of those stays here.
        What stays on this server: the index of where each record is, the text of your notes and posts in the search mirror, your signing key, and a cache of recently read pieces for up to an hour.
        People you share with still read through this server. If you revoke our access at Google, what you shared shows as "held elsewhere" until you link again. You can bring it all back at any time.
      </p>
      <div class="mode__acts">
        <button type="button" class="mode__btn mode__btn--go" data-testid="storage-mode-confirm" :disabled="busy" @click="set('outsourced')">
          <q-spinner v-if="busy" size="10px" />
          <q-icon v-else name="check" size="11px" />
          <span>Move it to my Drive</span>
        </button>
        <button type="button" class="mode__btn mode__btn--quiet" :disabled="busy" @click="confirming = null">Not now</button>
      </div>
    </template>

    <template v-else-if="confirming === 'mirror'">
      <p class="mode__say" data-testid="storage-mode-statement">
        Every piece is downloaded from your Drive and checked against what was recorded when it left; then this server holds your tree again. <b>Nothing is deleted on your Drive.</b>
      </p>
      <div class="mode__acts">
        <button type="button" class="mode__btn mode__btn--go" data-testid="storage-mode-confirm" :disabled="busy" @click="set('mirror')">
          <q-spinner v-if="busy" size="10px" />
          <q-icon v-else name="check" size="11px" />
          <span>Bring it back</span>
        </button>
        <button type="button" class="mode__btn mode__btn--quiet" :disabled="busy" @click="confirming = null">Not now</button>
      </div>
    </template>

    <div v-else class="mode__acts">
      <button v-if="off.can_outsource" type="button" class="mode__btn" data-testid="storage-mode-out" @click="confirming = 'outsourced'">
        <q-icon name="north_east" size="11px" />
        <span>Move it to my Drive…</span>
      </button>
      <button v-if="off.can_pull_back" type="button" class="mode__btn" data-testid="storage-mode-back" @click="confirming = 'mirror'">
        <q-icon name="south_west" size="11px" />
        <span>Bring it back…</span>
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

const WHY = {
  'not-open': 'Moving a tree off this server is not open here yet.',
  policy: 'Your organization keeps its masks\' trees on this server.',
  revoked: 'Google revoked our access. Unlink and link again to move or read what is there.',
  'person-only': 'Only a person can move a tree.'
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
    const notice = ref('')
    const noticeBad = ref(false)

    const off = computed(() => props.storage?.offload || { segments: { local: 0, remote: 0 }, uploads: { local: 0, remote: 0 }, bytes: { local: 0, remote: 0 } })
    const shown = computed(() => !!props.storage?.offload && !!props.storage?.google?.linked && !!props.storage?.google?.own)
    const outsourced = computed(() => props.storage?.mode === 'outsourced')
    const moving = computed(() => !!off.value.inflight || busy.value)
    const why = computed(() => WHY[off.value.outsource_refusal] || '')
    const lastFailed = computed(() => {
      const last = off.value.last
      if (!last || last.clean) return ''
      if (last.blocked?.length) return `This tree cannot be moved yet: ${last.blocked[0].why}.`
      const n = last.failed?.length || 0
      if (!n) return ''
      const reason = last.stopped || last.failed[0].reason
      return `The last pass could not move ${n} piece${n === 1 ? '' : 's'} (${reason}). Nothing was lost: what did not move is still here.`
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
      notice.value = ''
      noticeBad.value = false
      try {
        const r = await identity.setStorageMode(mode)
        if (r.success && r.accepted) notice.value = mode === 'outsourced' ? 'Moving. This can take minutes for a large tree.' : 'Bringing it back. This can take minutes for a large tree.'
        else if (r.success) notice.value = mode === 'outsourced' ? 'Moved. Your tree is on your Drive.' : 'Back. Your tree is on this server again.'
        else { notice.value = r.error?.message || 'That did not work.'; noticeBad.value = true }
      } catch (e) {
        notice.value = e?.response?.data?.error?.message || 'That did not work. Nothing was lost.'
        noticeBad.value = true
      } finally {
        busy.value = false
        confirming.value = null
        await identity.loadStorage()
        if (!off.value.inflight) wanted.value = null
      }
    }

    const plural = (n, word) => `${Number(n || 0).toLocaleString()} ${word}${Number(n) === 1 ? '' : 's'}`
    const fmtBytes = (n) => {
      const v = Number(n) || 0
      if (v < 1024) return `${v} B`
      if (v < 1024 * 1024) return `${(v / 1024).toFixed(1)} KB`
      return `${(v / (1024 * 1024)).toFixed(1)} MB`
    }

    return { confirming, busy, wanted, notice, noticeBad, off, shown, outsourced, moving, why, lastFailed, set, plural, fmtBytes }
  }
})
</script>

<style lang="scss" scoped>
.mode {
  margin: 6px 0 0;
  padding: 6px 8px 8px;
  border: 1px solid var(--orange-3);
  border-radius: var(--radius-xs);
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
  border-radius: var(--radius-xs);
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

  &--go { background: var(--orange-8); color: var(--light-cream); }
  &--go:hover:not(:disabled) { background: var(--orange-10); }
  &--quiet { border-color: var(--orange-3); color: var(--ink-soft); }
}
</style>
