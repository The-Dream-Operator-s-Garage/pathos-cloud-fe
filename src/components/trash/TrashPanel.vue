<!--
  THE TRASH (2026-12-14, service plan § 7.4: "a Trash window in the footer:
  bins as a tree, items by date with their origin, restore and erase keys").

  One well, mounted in the identity window (the footer's left end — the bins
  are private to an identity, like everything else that window holds). It
  wears that window's `--dock-*` dials, so it is the same colorway by
  construction.

    · BINS — the private TRASH label tree, drawn indented; the root is the
      classic bin. Each row carries its item count. A bin is picked by a
      press; the picked one can be renamed (never the root) and given a
      child.
    · ITEMS — the picked bin's items, newest first: the element (a ref chip:
      a direct address still resolves for its owner), when it was thrown,
      through what (`via`), where it stood (`from`: how many lists held it,
      how many parts went with it), and three keys: RESTORE (back exactly
      where it stood), MOVE (to another bin) and, from inside a bin only,
      ERASE (§ 7.3 — on demand, never by a timer).

  Reads on mount, on `trashEpoch` (a face threw or restored something) and
  on the refresh key.
-->
<template>
  <div class="trash-panel" data-testid="trash-panel">
    <div class="trash-panel__head nasalization">
      <q-icon name="delete_outline" size="13px" />
      <span>{{ $t('trash.title') }}</span>
      <span v-if="total" class="trash-panel__count mono" data-testid="trash-total">{{ total }}</span>
      <button type="button" class="trash-panel__refresh" :title="$t('common.action.refresh')" @click="load()">
        <q-icon name="refresh" size="12px" />
      </button>
    </div>

    <div v-if="loading && !bins.length" class="trash-panel__empty">{{ $t('trash.reading') }}</div>
    <div v-else-if="!bins.length" class="trash-panel__empty" data-testid="trash-empty">
      {{ $t('trash.empty') }}
    </div>

    <template v-else>
      <!-- ── the bins, as a tree ─────────────────────────────── -->
      <div class="trash-panel__bins" data-testid="trash-bins">
        <button
          v-for="b in tree"
          :key="b.id"
          type="button"
          class="trash-panel__bin"
          :class="{ 'is-on': current && current.id === b.id }"
          :style="{ paddingLeft: (6 + b.depth * 12) + 'px' }"
          :title="b.root ? $t('trash.rootHint') : b.name"
          @click="pick(b)"
        >
          <q-icon :name="b.root ? 'delete' : 'folder_delete'" size="12px" />
          <span class="trash-panel__bin-name">{{ b.root ? $t('trash.root') : b.name }}</span>
          <span class="trash-panel__bin-n mono">{{ b.items }}</span>
          <span v-if="b.bytes != null" class="trash-panel__bin-bytes mono">{{ bytesText(b.bytes) }}</span>
        </button>
      </div>

      <div class="trash-panel__bin-acts">
        <input
          v-model.trim="binName"
          class="trash-panel__input"
          type="text"
          maxlength="64"
          :placeholder="current && !current.root ? $t('trash.namePicked') : $t('trash.nameNew')"
          data-testid="trash-bin-name"
          @keydown.enter.prevent="addBin"
        >
        <button type="button" class="trash-panel__btn" :disabled="!binName || busy" :title="$t('trash.addHint')" data-testid="trash-bin-add" @click="addBin">
          <q-icon name="create_new_folder" size="12px" /> {{ $t('trash.add') }}
        </button>
        <button v-if="current && !current.root" type="button" class="trash-panel__btn trash-panel__btn--quiet" :disabled="!binName || busy" :title="$t('trash.renameHint')" data-testid="trash-bin-rename" @click="renameBin">
          {{ $t('common.action.rename') }}
        </button>
        <button v-if="canErase && current && current.items" type="button" class="trash-panel__btn trash-panel__btn--danger" :disabled="busy" :title="$t('trash.emptyBinHint')" data-testid="trash-empty-bin" @click="emptyBin">
          <q-icon name="delete_forever" size="12px" /> {{ $t('trash.emptyBin') }}
        </button>
      </div>

      <!-- ── the picked bin's items ──────────────────────────── -->
      <div v-if="!items.length" class="trash-panel__empty" data-testid="trash-bin-empty">{{ $t('trash.binEmpty') }}</div>
      <div v-for="it in items" :key="it.id" class="trash-panel__item" data-testid="trash-item">
        <div class="trash-panel__item-line">
          <RefMicro v-if="it.ref" :address="it.ref" :label="it.summary?.primary || it.name || ''" />
          <span v-else class="trash-panel__gone">{{ $t('trash.gone') }}</span>
          <span class="trash-panel__when mono" :title="it.thrown_at?.time_utc || ''">{{ when(it) }}</span>
        </div>
        <div class="trash-panel__origin">{{ origin(it) }}</div>
        <div class="trash-panel__item-acts">
          <button type="button" class="trash-panel__btn trash-panel__btn--tiny" :disabled="busy" :title="$t('trash.restoreHint')" data-testid="trash-restore" @click="restore(it)">
            <q-icon name="restore_from_trash" size="12px" /> {{ $t('trash.restore') }}
          </button>
          <select
            v-if="bins.length > 1"
            class="trash-panel__move"
            :disabled="busy"
            :title="$t('trash.moveHint')"
            data-testid="trash-move"
            @change="move(it, $event)"
          >
            <option value="">{{ $t('trash.move') }}</option>
            <option v-for="b in tree" :key="b.id" :value="b.id" :disabled="b.id === it.bin">{{ '· '.repeat(b.depth) + (b.root ? $t('trash.root') : b.name) }}</option>
          </select>
          <button v-if="canErase" type="button" class="trash-panel__btn trash-panel__btn--tiny trash-panel__btn--danger" :disabled="busy" :title="$t('trash.eraseHint')" data-testid="trash-erase" @click="erase(it)">
            <q-icon name="delete_forever" size="12px" /> {{ $t('trash.erase') }}
          </button>
        </div>
      </div>
      <button v-if="items.length < total" type="button" class="trash-panel__btn trash-panel__btn--quiet" :disabled="loading" @click="more">
        {{ $t('common.count.more', { count: total - items.length }) }}
      </button>
    </template>

    <div v-if="error" class="trash-panel__error" data-testid="trash-error">{{ error }}</div>
  </div>
</template>

<script>
import { defineComponent, ref, computed, watch, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import RefMicro from 'src/components/shared/RefMicro.vue'
import { trashService } from 'src/services/trash.service'
import { trashEpoch, forgetThrownItem } from 'src/composables/useTrash'
import { timeAgo } from 'src/utils/time'
import { t, errorText, sizeText } from 'src/i18n'

export default defineComponent({
  name: 'TrashPanel',
  components: { RefMicro },
  setup () {
    const $q = useQuasar()
    const bins = ref([])
    const current = ref(null)
    const items = ref([])
    const total = ref(0)
    const loading = ref(false)
    const busy = ref(false)
    const failure = ref(null) // what went wrong, as a function that says it
    const error = computed(() => (failure.value ? failure.value() : ''))
    const binName = ref('')
    const canErase = typeof trashService.erase === 'function'

    // The flat bins → a depth-first list with depths (the tree, drawn indented).
    const tree = computed(() => {
      const kids = new Map()
      for (const b of bins.value) {
        const k = b.parent ?? 0
        if (!kids.has(k)) kids.set(k, [])
        kids.get(k).push(b)
      }
      const out = []
      const walk = (parent, depth) => {
        for (const b of (kids.get(parent) || [])) { out.push({ ...b, depth }); walk(b.id, depth + 1) }
      }
      const root = bins.value.find((b) => b.root)
      if (root) { out.push({ ...root, depth: 0 }); walk(root.id, 1) }
      return out
    })

    const fail = (e) => { failure.value = () => errorText(e, { fallback: e?.message || t('trash.silent') }) }

    const load = async (binId = current.value?.id ?? null) => {
      loading.value = true
      failure.value = null
      try {
        const r = await trashService.list(binId ? { bin: binId } : {})
        bins.value = r.bins || []
        current.value = r.bin || null
        items.value = r.items || []
        total.value = r.total || 0
      } catch (e) { fail(e) }
      loading.value = false
    }
    const more = async () => {
      if (!current.value) return
      loading.value = true
      try {
        const r = await trashService.list({ bin: current.value.id, offset: items.value.length })
        items.value = items.value.concat(r.items || [])
        total.value = r.total || 0
      } catch (e) { fail(e) }
      loading.value = false
    }
    const pick = (b) => { binName.value = ''; load(b.id) }

    const act = async (fn) => {
      if (busy.value) return
      busy.value = true
      failure.value = null
      try { await fn() } catch (e) { fail(e) }
      busy.value = false
    }
    const restore = (it) => act(async () => {
      await trashService.restore(it.id)
      forgetThrownItem(it.id)
    })
    const move = (it, ev) => {
      const to = parseInt(ev.target.value, 10)
      ev.target.value = ''
      if (!to) return
      return act(async () => { await trashService.move(it.id, to); await load() })
    }
    const erase = (it) => {
      $q.dialog({
        title: t('trash.eraseAsk'),
        message: t('trash.eraseWarning'),
        cancel: true,
        ok: { label: t('trash.erase'), color: 'negative', flat: true }
      }).onOk(() => act(async () => { await trashService.erase(it.id); await load() }))
    }
    const emptyBin = () => {
      const b = current.value
      if (!b) return
      $q.dialog({
        title: b.root ? t('trash.emptyRootAsk') : t('trash.emptyBinAsk', { name: b.name }),
        message: b.bytes ? t('trash.emptyBinWarningSize', { size: bytesText(b.bytes) }) : t('trash.emptyBinWarning'),
        cancel: true,
        ok: { label: t('trash.eraseAll'), color: 'negative', flat: true }
      }).onOk(() => act(async () => {
        const r = await trashService.eraseBin(b.id)
        if (r.refused?.length) failure.value = () => t('trash.refused', { count: r.refused.length, reason: errorText(r.refused[0], { fallback: t('trash.refusedReason') }) }, r.refused.length)
        await load()
      }))
    }
    const addBin = () => act(async () => {
      if (!binName.value) return
      const r = await trashService.createBin(binName.value, current.value && !current.value.root ? current.value.id : null)
      binName.value = ''
      await load(r.bin?.id ?? null)
    })
    const renameBin = () => act(async () => {
      if (!binName.value || !current.value || current.value.root) return
      await trashService.updateBin(current.value.id, { name: binName.value })
      binName.value = ''
      await load()
    })

    const when = (it) => (it.thrown_at?.time_utc ? timeAgo(it.thrown_at.time_utc) : '')
    // Where it stood, in a sentence: the lists that held it, what went with it, the door.
    const origin = (it) => {
      const parts = []
      const holders = it.from?.holders || []
      const named = holders.find((h) => h.holder_name)?.holder_name
      if (holders.length && !named) parts.push(t('trash.stoodInLists', { count: holders.length }, holders.length))
      else if (holders.length > 1) parts.push(t('trash.stoodInMore', { name: named, count: holders.length - 1 }))
      else if (named) parts.push(t('trash.stoodIn', { name: named }))
      if (it.with) parts.push(t('trash.withParts', { count: it.with }, it.with))
      if (it.via) parts.push(t('trash.thrownThrough', { door: it.via }))
      return parts.join(' · ') || t('trash.thrownByOwner')
    }
    const bytesText = (n) => {
      if (n < 1024) return sizeText(n, 0, 'B')
      if (n < 1024 * 1024) return sizeText(n / 1024, 1, 'kB')
      if (n < 1024 * 1024 * 1024) return sizeText(n / 1024 / 1024, 1, 'MB')
      return sizeText(n / 1024 / 1024 / 1024, 2, 'GB')
    }

    onMounted(() => load())
    watch(trashEpoch, () => load())

    return { bins, tree, current, items, total, loading, busy, error, binName, canErase, load, more, pick, restore, move, erase, emptyBin, addBin, renameBin, when, origin, bytesText }
  }
})
</script>

<style lang="scss" scoped>
.trash-panel {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px;
  background: var(--dock-well);
  border: 1px solid var(--grey-3);
  border-top-color: var(--dock-rule-strong);
  border-left-color: var(--dock-rule-strong);
  border-radius: var(--dock-inner-r);
}
.trash-panel__head {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.62em;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--dock-ink);
  .q-icon { color: var(--grey-7); }
}
.trash-panel__count {
  font-size: 0.9em;
  padding: 0 6px;
  border: 1px solid var(--dock-rule-strong);
  border-radius: var(--dock-inner-r);
}
.trash-panel__refresh {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  border: none;
  background: none;
  color: var(--grey-7);
  cursor: pointer;
  padding: 2px;
  &:hover { color: var(--dock-ink); }
}
.trash-panel__empty {
  font-size: 0.72em;
  font-style: italic;
  color: rgba(66, 66, 66, 0.55);
  padding: 2px 2px 4px;
  line-height: 1.4;
}
.trash-panel__bins {
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.trash-panel__bin {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 2px 6px;
  border: 1px solid transparent;
  border-radius: var(--dock-inner-r);
  background: none;
  color: var(--dock-ink);
  font-size: 0.72em;
  text-align: left;
  cursor: pointer;
  &:hover { background: rgba(66, 66, 66, 0.06); }
  &.is-on { background: var(--grey-2); border-color: var(--dock-rule-strong); font-weight: 700; }
}
.trash-panel__bin-name { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.trash-panel__bin-n,
.trash-panel__bin-bytes { font-size: 0.9em; color: var(--grey-7); }
.trash-panel__bin-acts,
.trash-panel__item-acts {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
}
.trash-panel__input {
  flex: 1 1 90px;
  min-width: 0;
  padding: 2px 6px;
  border: 1px solid var(--dock-rule-strong);
  border-radius: var(--dock-inner-r);
  background: var(--grey-1, #fafafa);
  color: var(--dock-ink);
  font-size: 0.7em;
}
.trash-panel__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 3px 9px;
  border: 1px solid var(--dock-rule-strong);
  border-radius: var(--dock-inner-r);
  background: var(--grey-2);
  color: var(--dock-ink);
  font-size: 0.7em;
  font-weight: 700;
  letter-spacing: 0.03em;
  cursor: pointer;
  white-space: nowrap;
  &:hover:not(:disabled) { background: var(--grey-3); }
  &:disabled { opacity: 0.5; cursor: default; }
  &--quiet { border-color: rgba(66, 66, 66, 0.25); background: transparent; color: rgba(66, 66, 66, 0.72); }
  &--tiny { padding: 1px 7px; font-size: 0.64em; }
  &--danger { color: var(--red-8, #c62828); border-color: rgba(198, 40, 40, 0.4); background: transparent; }
}
.trash-panel__move {
  padding: 0 4px;
  border: 1px solid var(--dock-rule-strong);
  border-radius: var(--dock-inner-r);
  background: var(--grey-2);
  color: var(--dock-ink);
  font-size: 0.64em;
  max-width: 120px;
}
.trash-panel__item {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 5px 0 4px;
  border-top: 1px solid var(--dock-rule, rgba(66, 66, 66, 0.12));
}
.trash-panel__item-line {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.trash-panel__when { margin-left: auto; font-size: 0.6em; color: var(--grey-7); white-space: nowrap; }
.trash-panel__origin,
.trash-panel__gone {
  font-size: 0.62em;
  font-style: italic;
  color: rgba(66, 66, 66, 0.6);
  line-height: 1.35;
}
.trash-panel__error { font-size: 0.68em; color: var(--red-8, #c62828); }
</style>
