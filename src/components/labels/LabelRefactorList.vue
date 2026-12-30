<template>
  <!-- ── TREE CHANGES (2026-12-05, labeling plan phase 7). A labeling agent
       never reshapes a label tree by itself: it PROPOSES a refactor (a
       LABEL_REFACTOR receipt — GET /labels/refactors) and the tree's
       approver says yes or no, here. Each proposal reads as plain lines,
       one per operation, under the agent's one-sentence reason. Approving
       applies them in order (nothing is deleted: a merged label points at
       the one that survives, a retired one stays where it is worn);
       declining leaves the tree as it is. The section draws only when
       something waits for this identity or was decided lately. -->
  <div v-if="waiting.length || recent.length" class="refactor-list">
    <div class="refactor-list__head mono">
      <span>{{ $t('labels.refactor.head') }}</span>
      <span v-if="waiting.length" class="refactor-list__count">{{ $t('labels.refactor.toDecide', { count: waiting.length }) }}</span>
    </div>
    <div v-for="r in waiting" :key="r.id" class="refactor-list__item" :data-refactor="r.id">
      <div class="refactor-list__tree">
        <q-icon :name="r.tree.private ? 'lock' : 'account_tree'" size="12px" />
        <span class="refactor-list__tree-name">{{ r.tree.name }}</span>
        <span class="refactor-list__by">{{ r.proposed_by.display_name ? $t('labels.refactor.proposedBy', { name: r.proposed_by.display_name }) : $t('labels.refactor.proposedByAgent') }}</span>
      </div>
      <div v-if="r.reason" class="refactor-list__reason">{{ r.reason }}</div>
      <ul class="refactor-list__ops">
        <li v-for="(o, i) in r.ops" :key="i" class="refactor-list__op">
          <span class="refactor-list__verb mono">{{ opWord(o.op) }}</span>
          <span>{{ opLine(o) }}</span>
        </li>
      </ul>
      <div class="refactor-list__actions">
        <button type="button" class="refactor-list__btn refactor-list__btn--yes mono" :disabled="busy === r.id" :title="$t('labels.refactor.approveTip')" @click.stop="decide(r, true)">{{ $t('labels.refactor.approve') }}</button>
        <button type="button" class="refactor-list__btn mono" :disabled="busy === r.id" :title="$t('labels.refactor.declineTip')" @click.stop="decide(r, false)">{{ $t('labels.refactor.decline') }}</button>
      </div>
    </div>
    <div v-for="r in recent" :key="r.id" class="refactor-list__done" :class="`is-${r.status}`" :title="doneTitle(r)">
      <q-icon :name="r.status === 'applied' ? 'check' : (r.status === 'declined' ? 'close' : 'hourglass_empty')" size="12px" />
      <span class="refactor-list__tree-name">{{ r.tree.name }}</span>
      <span class="refactor-list__state mono">{{ doneWord(r) }}</span>
    </div>
  </div>
</template>

<script>
import { defineComponent, ref, computed, watch, onMounted } from 'vue'
import { useEventsStore } from 'src/stores/events'
import { labelService } from 'src/services/label.service'
import { t } from 'src/i18n'

const OP_KEYS = {
  MERGE: 'labels.refactor.verbMerge',
  RENAME: 'labels.refactor.verbRename',
  MOVE: 'labels.refactor.verbMove',
  SPLIT: 'labels.refactor.verbSplit'
}
const STATUS_KEYS = {
  proposed: 'labels.refactor.statusProposed',
  declined: 'labels.refactor.declined',
  applied: 'labels.refactor.statusApplied'
}
const opWord = (op) => (OP_KEYS[op] ? t(OP_KEYS[op]) : op)

export default defineComponent({
  name: 'LabelRefactorList',
  emits: ['waiting', 'changed'],
  setup (_, { emit }) {
    const events = useEventsStore()
    const rows = ref([])
    const busy = ref(null)

    const load = async () => {
      try {
        const r = await labelService.refactors({ limit: 12 })
        if (r?.success) {
          rows.value = r.refactors || []
          emit('waiting', r.waiting || 0)
        }
      } catch (_) { /* the menu never fails over this section */ }
    }

    const waiting = computed(() => rows.value.filter((r) => r.mine_to_decide))
    const recent = computed(() => rows.value.filter((r) => !r.mine_to_decide).slice(0, 3))

    const name = (o, key) => o[key + '_name'] || t('labels.numbered', { id: o[key] })
    // One operation as a sentence the owner can judge.
    const opLine = (o) => {
      if (o.op === 'MERGE') return t('labels.refactor.merge', { name: name(o, 'label'), into: name(o, 'into') })
      if (o.op === 'RENAME') return t('labels.refactor.rename', { name: name(o, 'label'), to: o.name })
      if (o.op === 'MOVE') return t('labels.refactor.move', { name: name(o, 'label'), under: name(o, 'under') })
      if (o.op === 'SPLIT') return t('labels.refactor.split', { name: name(o, 'label'), names: (o.into || []).join(', ') })
      return name(o, 'label')
    }
    const doneWord = (r) => {
      if (r.status === 'proposed') return t('labels.refactor.waiting')
      if (r.status === 'declined') return t('labels.refactor.declined')
      const ran = (r.result || []).filter((x) => !x.skipped).length
      return t('labels.refactor.applied', { done: ran, total: (r.result || r.ops).length })
    }
    const doneTitle = (r) => (r.result || [])
      .map((x) => (x.skipped
        ? t('labels.refactor.opSkipped', { op: opWord(x.op), reason: x.skipped })
        : t('labels.refactor.opDone', { op: opWord(x.op) }))).join('\n') || (STATUS_KEYS[r.status] ? t(STATUS_KEYS[r.status]) : r.status)

    const decide = async (r, yes) => {
      busy.value = r.id
      try {
        await (yes ? labelService.approveRefactor(r.id) : labelService.declineRefactor(r.id))
        emit('changed')
      } catch (_) { /* stays waiting; the next press tries again */ } finally {
        busy.value = null
        load()
      }
    }

    onMounted(load)
    watch(() => events.lastEvent, (e) => { if (e && e.kind === 'labels.refactor') load() })

    return { waiting, recent, busy, opWord, opLine, doneWord, doneTitle, decide, load }
  }
})
</script>

<style lang="scss" scoped>
.refactor-list { border-bottom: 1px solid var(--grey-5); }
.refactor-list__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 8px;
  background: var(--grey-3);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.06em;
}
.refactor-list__count { font-weight: 400; color: var(--grey-10); }
.refactor-list__item {
  padding: 6px 8px;
  border-top: 1px solid var(--grey-4);
}
.refactor-list__tree {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
}
.refactor-list__tree-name { font-weight: 700; color: var(--ink-1); }
.refactor-list__by { margin-left: auto; font-size: 9px; color: var(--grey-9); }
.refactor-list__reason {
  margin-top: 3px;
  font-size: 11px;
  line-height: 1.35;
  color: var(--ink-1);
}
.refactor-list__ops {
  margin: 4px 0 0;
  padding: 0;
  list-style: none;
}
.refactor-list__op {
  display: flex;
  gap: 6px;
  align-items: baseline;
  padding: 1px 0;
  font-size: 11px;
  color: var(--ink-1);
}
.refactor-list__verb {
  flex: 0 0 48px;
  font-size: 8px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--grey-10);
}
.refactor-list__actions {
  display: flex;
  gap: 6px;
  margin-top: 6px;
}
.refactor-list__btn {
  padding: 2px 8px;
  border: 1px solid var(--grey-6);
  border-radius: 3px;
  background: var(--light-cream);
  color: var(--ink-1);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.04em;
  cursor: pointer;

  &:hover:not(:disabled) { background: var(--grey-3); }
  &:disabled { opacity: 0.5; cursor: default; }
}
.refactor-list__btn--yes { border-color: var(--ink-1); }
.refactor-list__done {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  border-top: 1px solid var(--grey-4);
  font-size: 10px;
  color: var(--grey-10);
}
.refactor-list__state { margin-left: auto; font-size: 9px; }
</style>
