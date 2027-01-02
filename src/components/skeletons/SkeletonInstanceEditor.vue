<template>
  <div class="inst-editor">
    <!-- ── LEFT: the field table (label | content [| constraint]) ── -->
    <section class="inst-table-wrap">
      <div class="inst-table__head">
        <q-icon name="table_rows" size="15px" class="q-mr-sm" />
        {{ $t('skeletons.editor.fields', { count: slots.length }, slots.length) }}
        <q-space />
        <span class="inst-table__hint">{{ $t('skeletons.editor.hint') }}</span>
      </div>

      <table class="inst-table">
        <thead>
          <tr>
            <th class="col-label">{{ $t('skeletons.editor.field') }}</th>
            <th class="col-constraint">{{ $t('skeletons.editor.accepts') }}</th>
            <th class="col-value">{{ $t('skeletons.editor.content') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="s in slots"
            :key="s.slotName"
            class="inst-row"
            :class="{ 'is-selected': selectedSlot === s.slotName, 'is-dragover': dragOver === s.slotName }"
            @click="selectSlot(s)"
            @dragover.prevent="dragOver = s.slotName"
            @dragleave="dragOver = null"
            @drop.prevent="onDrop(s, $event)"
          >
            <td class="col-label">
              <!-- THE KEY IS A LABEL NANO REFERENCE (2026-09-27): the same
                   chip the grid wears — name in the hash slot, the label's
                   own light off the walk, the door into the label window.
                   PM: the DENSE form with the `label` glyph, as the grid
                   (no seam, no ⤢, tighter, 5px light; root = door). -->
              <MicroChip
                class="field-name"
                kind="labels"
                dense
                icon="label"
                :id="s.slotLabelId"
                :path="s.slotLabelPath || ''"
                :display="slotWord(s.slotName)"
                :show-type="false"
                :integrity="s.slotLabelIntegrity || null"
              />
            </td>
            <td class="col-constraint">
              <span class="kind-chip" :style="kindChipStyle(s.expectedKind)">
                {{ s.expectedKind ? kindsWord(s.expectedKind) : $t('skeletons.editor.any') }}
              </span>
            </td>
            <td class="col-value" @click.stop="beginEdit(s)">
              <!-- inline DATE editor — moments-constrained fields (BIRTHDAY
                   et al.): a picked date mints/reuses the moment server-side
                   and binds its ref (dates are moments, never text). -->
              <div v-if="editingDate === s.slotName" class="cell-edit" @click.stop>
                <input
                  v-model="editDate" type="date" class="cell-date-input"
                  @keydown.enter.prevent="commitDate(s)"
                  @keydown.esc="cancelDateEdit"
                >
                <div class="cell-edit__actions">
                  <button type="button" class="cell-btn cell-btn--ok" :title="$t('common.action.saveEnter')" @click="commitDate(s)">
                    <q-icon name="check" size="14px" />
                  </button>
                  <button type="button" class="cell-btn" :title="$t('common.action.cancelEsc')" @click="cancelDateEdit">
                    <q-icon name="close" size="14px" />
                  </button>
                </div>
              </div>

              <!-- inline text editor -->
              <!-- THE TYPING TRACE (docs/concepts/typing.md § 6.2 rule 10):
                   a field's literal text is a node edit — a FIELD surface
                   named by its slot: a slot called SECRET or API_KEY is then
                   refused by the recorder's own rule, which is the point;
                   one called plainly KEY is an ordinary field and gets the
                   neutral name,
                   editing the NOTE the slot binds when the writer owns it. -->
              <div v-else-if="editing === s.slotName" class="cell-edit" @click.stop>
                <q-input
                  ref="textInputRef"
                  v-model="editText" :dark="false" outlined dense autofocus
                  data-typing-surface="FIELD"
                  :data-typing-field="/^keys?$/i.test(s.slotName) ? 'slot-field' : 'slot-' + s.slotName"
                  :data-typing-editing="editingNode || null"
                  type="textarea" autogrow
                  class="cell-edit__input"
                  @keydown.enter.exact.prevent="commitText(s)"
                  @keydown.esc="cancelEdit"
                />
                <div class="cell-edit__actions">
                  <button type="button" class="cell-btn cell-btn--ok" :title="$t('common.action.saveEnter')" @click="commitText(s)">
                    <q-icon name="check" size="14px" />
                  </button>
                  <button type="button" class="cell-btn" :title="$t('common.action.cancelEsc')" @click="cancelEdit">
                    <q-icon name="close" size="14px" />
                  </button>
                </div>
              </div>

              <!-- bound value — the referenced element as its Mini panel
                   (the Mini routes to the element; edit/clear live beside it) -->
              <template v-else>
                <div v-if="s.ref" class="cell-value" @click.stop>
                  <ElementMini class="cell-mini" :address="s.ref" :label="s.textValue || ''" />
                  <!-- THE FIELD LOCKS (slot locks, 2026-09-27): a LOCKED field
                       shows a lock and no tools (the platform writes it; the
                       API refuses a hand with 40304); a CHAINED field shows
                       the pioneer's gold bead when the chain agrees with the
                       record (red when it contradicts it) and no tools — the
                       value is derived from the element's origin, never
                       edited. The grid (SkeletonTable) draws the same marks. -->
                  <div class="cell-value__tools">
                    <span v-if="saving === s.slotName" class="cell-saving"><q-spinner size="12px" /></span>
                    <span v-if="lockOf(s) !== 'unlocked'" class="cell-lock" :class="lockClass(s)" :title="lockTitle(s)">
                      <q-icon v-if="lockOf(s) === 'locked'" name="lock" size="12px" />
                      <i v-else class="cell-bead" />
                    </span>
                    <template v-else>
                      <button v-if="canText(s)" type="button" class="cell-btn" :title="$t('skeletons.editor.editText')" @click="beginEdit(s)">
                        <q-icon name="edit" size="13px" />
                      </button>
                      <button v-if="isDateSlot(s)" type="button" class="cell-btn" :title="$t('skeletons.editor.pickDate')" @click="beginEdit(s)">
                        <q-icon name="event" size="13px" />
                      </button>
                      <button type="button" class="cell-btn cell-btn--danger" :title="$t('skeletons.editor.clear')" @click="clearSlot(s)">
                        <q-icon name="close" size="13px" />
                      </button>
                    </template>
                  </div>
                </div>
                <div v-else class="cell-empty" :class="{ 'is-held': lockOf(s) !== 'unlocked' }" :title="lockOf(s) !== 'unlocked' ? lockTitle(s) : null">
                  <template v-if="lockOf(s) !== 'unlocked'">
                    <span class="cell-lock" :class="lockClass(s)">
                      <q-icon v-if="lockOf(s) === 'locked'" name="lock" size="12px" />
                      <i v-else class="cell-bead" />
                    </span>
                    <span>{{ lockOf(s) === 'chained' ? $t('skeletons.editor.chainFills') : $t('skeletons.editor.platformFills') }}</span>
                  </template>
                  <template v-else>
                    <q-icon :name="isDateSlot(s) ? 'event' : 'edit'" size="12px" class="q-mr-xs" />
                    <span>{{ emptyHint(s) }}</span>
                  </template>
                  <span v-if="saving === s.slotName" class="cell-saving"><q-spinner size="12px" /></span>
                </div>
              </template>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-if="errorMsg" class="inst-msg text-negative">{{ errorMsg }}</div>
    </section>

    <!-- ── RIGHT: content searcher + create tools + fresh tray ── -->
    <aside class="inst-populate">
      <div class="populate-head">
        <q-icon name="travel_explore" size="15px" class="q-mr-xs" />
        {{ $t('skeletons.editor.populate') }}
        <span v-if="selectedSlot" class="populate-head__slot mono">→ {{ slotWord(selectedSlot) }}</span>
      </div>

      <div class="populate-tools">
        <button type="button" class="populate-tool" :title="$t('skeletons.editor.uploadHint')"
          @click="openUploader">
          <q-icon name="upload" size="15px" /> {{ $t('skeletons.editor.upload') }}
        </button>
        <button type="button" class="populate-tool" :title="$t('skeletons.editor.buildPostHint')"
          @click="openMaker">
          <q-icon name="edit_note" size="15px" /> {{ $t('skeletons.editor.buildPost') }}
        </button>
      </div>

      <!-- Freshly created elements land here (no navigation) -->
      <div v-if="fresh.length" class="fresh-tray">
        <div class="fresh-tray__label">{{ $t('skeletons.editor.fresh') }}</div>
        <button
          v-for="(f, i) in fresh"
          :key="f.address + i"
          type="button"
          class="ref-result ref-result--fresh"
          draggable="true"
          @dragstart="onFreshDragStart(f, $event)"
          @click="assign({ kind: f.kind, address: f.address, primary: f.primary })"
        >
          <q-icon :name="iconFor(f.kind)" size="13px" :style="{ color: colorFor(f.kind) }" />
          <span class="ref-result__lines">
            <span class="ref-result__primary">{{ f.primary || f.address }}</span>
            <span class="ref-result__secondary">{{ kindsWord(f.kind) }}</span>
          </span>
          <q-icon name="drag_indicator" size="14px" class="ref-result__add" />
        </button>
      </div>

      <SlotRefPicker
        :locked-kind="selectedKind"
        :hint="selectedSlot ? '→ ' + slotWord(selectedSlot) : ''"
        @pick="assign"
      />
    </aside>
  </div>
</template>

<script>
import { defineComponent, ref, computed, onMounted, onBeforeUnmount } from 'vue'
import ElementMini from 'src/components/shared/ElementMini.vue'
import MicroChip from 'src/components/shared/MicroChip.vue'
import SlotRefPicker from 'src/components/maker/SlotRefPicker.vue'
import { skeletonService } from 'src/services/skeleton.service'
import { nodeService } from 'src/services/node.service'
import { useAuthStore } from 'src/stores/auth'
import { useTypingRecorder } from 'src/composables/useTypingRecorder'
import { momentService } from 'src/services/moment.service'
import { useSchemaBuilderStore } from 'src/stores/schemaBuilder'
import { useMakerStore } from 'src/stores/maker'
import { useCaptureStore } from 'src/stores/capture'
import { kindFor, kindsWord } from 'src/utils/kinds'
import { t, kindText, slotWord, errorText } from 'src/i18n'

// Kinds a slot can hold as literal typed text (mints a NOTE node): only
// unconstrained fields or ones explicitly constrained to nodes.
const TEXTABLE = (kind) => !kind || kind === 'nodes'

export default defineComponent({
  name: 'SkeletonInstanceEditor',
  components: { ElementMini, MicroChip, SlotRefPicker },
  props: {
    skeletonId: { type: Number, required: true },
    slots: { type: Array, default: () => [] }
  },
  emits: ['changed'],

  setup (props, { emit }) {
    const store = useSchemaBuilderStore()

    const selectedSlot = ref(null)
    const selectedKind = computed(() =>
      props.slots.find(s => s.slotName === selectedSlot.value)?.expectedKind || null)

    const selectSlot = (s) => { selectedSlot.value = s.slotName }
    const canText = (s) => TEXTABLE(s.expectedKind)

    const dragOver = ref(null)
    const saving = ref(null)
    const errorMsg = ref('')
    const flashErr = (m) => {
      errorMsg.value = m || ''
      if (m) setTimeout(() => { errorMsg.value = '' }, 4000)
    }

    // ── inline text editing ──
    const editing = ref(null)
    const editText = ref('')
    // Moments-constrained fields open a DATE picker instead (dates are
    // moments, never text — docs/concepts/moment.md).
    const isDateSlot = (s) => s.expectedKind === 'moments'
    const editingDate = ref(null)
    const editDate = ref('')
    // The field locks (slot locks, 2026-09-27): a locked or chained field
    // is not the hand's — no editor, no clear, no drop; the API would
    // refuse with 40304 anyway, and a desk must not offer what the seam
    // refuses.
    const lockOf = (s) => s?.lock || 'unlocked'
    const lockClass = (s) => 'is-' + lockOf(s) + (lockOf(s) === 'chained' ? ' chain-' + (s.chain?.status || 'unresolved') : '')
    const lockTitle = (s) => {
      if (lockOf(s) === 'locked') return t('skeletons.lock.locked')
      const c = s.chain
      const origin = s.origin
      if (!c) return t('skeletons.lock.chained', { origin })
      if (c.status === 'ok') return t('skeletons.lock.chainedOk', { origin })
      if (c.status === 'violated') return t('skeletons.lock.chainedViolated', { origin, expected: c.expected, actual: c.actual || t('shared.integrity.nothing') })
      if (c.status === 'unbound') return t('skeletons.lock.chainedUnbound', { origin, expected: c.expected })
      return t('skeletons.lock.chainedUnreadable', { origin })
    }
    const beginEdit = (s) => {
      if (lockOf(s) !== 'unlocked') { selectedSlot.value = s.slotName; return }
      if (editing.value === s.slotName || editingDate.value === s.slotName) return
      selectedSlot.value = s.slotName
      if (isDateSlot(s)) {
        editingDate.value = s.slotName
        editDate.value = ''
        return
      }
      // Only fields that accept text open the inline editor; constrained
      // ref fields are filled by drag/pick from the right.
      if (!canText(s)) return
      editing.value = s.slotName
      editText.value = s.textValue || ''
      resolveEditingNode(s)
    }

    // ── THE TYPING TRACE ─────────────────────────────────────────
    // The text cell mounts per edit, so each edit is a fresh field. Its
    // `editing` ref is the NOTE the slot binds — only when the acting
    // entity owns it (the ingest door refuses any other node), which the
    // slot rows do not say: the node is asked once per edit.
    const typing = useTypingRecorder()
    const auth = useAuthStore()
    const textInputRef = ref(null)
    const editingNode = ref(null)
    // a v-for ref is an array
    const textField = () => { const r = textInputRef.value; return Array.isArray(r) ? r[0] : r }
    const resolveEditingNode = async (s) => {
      editingNode.value = null
      const address = typeof s.ref === 'string' && /^nodes\/[0-9a-f]{64}$/.test(s.ref) ? s.ref : null
      if (!address || s.textValue == null) return
      try {
        const r = await nodeService.getByPath(address)
        if (editing.value === s.slotName && r?.success && r.node?.owner_id === auth.entityId) editingNode.value = address
      } catch (_) { /* unreadable: the text goes in as new text */ }
    }
    const cancelEdit = () => {
      // a cancelled edit names no save: its stream is dropped (§ 6.2 rule 5)
      const stream = typing.streamOf(textField())
      if (stream) typing.drop(stream)
      editing.value = null
      editText.value = ''
    }
    const commitText = async (s) => {
      const text = editText.value
      // the cell unmounts with the edit: its stream is read, and sealed on
      // the exact text that is sent, while the field is still there
      const stream = typing.streamOf(textField())
      if (stream) await typing.seal(stream, text)
      editing.value = null
      const r = await bind(s.slotName, { text, ...typing.saveFields(stream) })
      if (stream && r?.success) typing.retire(stream, r.ref || r.slot?.ref || r.node?.path || null, text)
    }

    // ── inline date editing (moments fields) ──
    const cancelDateEdit = () => { editingDate.value = null; editDate.value = '' }
    const commitDate = async (s) => {
      const when = editDate.value
      if (!when) { cancelDateEdit(); return }
      editingDate.value = null
      saving.value = s.slotName
      try {
        const r = await momentService.ensure(when)
        if (r.success) await bind(s.slotName, r.moment.path)
        else flashErr(errorText(r, { area: 'skeletons', fallback: t('skeletons.error.moment') }))
      } catch (e) {
        flashErr(errorText(e, { area: 'skeletons', fallback: t('skeletons.error.moment') }))
      } finally {
        if (saving.value === s.slotName) saving.value = null
      }
    }

    const emptyHint = (s) => {
      if (isDateSlot(s)) return t('skeletons.editor.dateHint')
      return canText(s) ? t('skeletons.editor.typeHint') : kindText('skeletons.editor.dropHint', kindFor(s.expectedKind).kind)
    }

    // ── binding ──
    const bind = async (slotName, value) => {
      saving.value = slotName
      try {
        const r = await skeletonService.setSlot(props.skeletonId, slotName, value)
        if (r.success) emit('changed')
        else flashErr(errorText(r, { area: 'skeletons', fallback: t('skeletons.error.save') }))
        return r
      } catch (e) {
        flashErr(errorText(e, { area: 'skeletons', fallback: t('skeletons.error.save') }))
        return null
      } finally { saving.value = null }
    }

    const clearSlot = (s) => { if (lockOf(s) === 'unlocked') bind(s.slotName, '') }

    // Accept a picked / dragged / fresh element. `payload` = { kind, address }.
    const compatible = (slot, payloadKind) => {
      const k = slot.expectedKind
      if (!k) return true
      if (k === payloadKind) return true
      // posts live at skeletons/ addresses and vice-versa
      if (k === 'posts' && payloadKind === 'skeletons') return true
      if (k === 'skeletons' && payloadKind === 'posts') return true
      return false
    }

    const assignTo = (slot, payload) => {
      if (lockOf(slot) !== 'unlocked') {
        flashErr(lockOf(slot) === 'chained'
          ? t('skeletons.editor.isChained', { name: slotWord(slot.slotName), origin: slot.origin })
          : t('skeletons.editor.isLocked', { name: slotWord(slot.slotName) }))
        return
      }
      if (!compatible(slot, payload.kind)) {
        flashErr(t('skeletons.editor.refuses', { name: slotWord(slot.slotName), kind: kindsWord(slot.expectedKind), given: kindsWord(payload.kind) }))
        return
      }
      bind(slot.slotName, payload.address)
    }

    // From the search panel / fresh tray "pick" — fill the selected slot,
    // else the first empty compatible one.
    const assign = (payload) => {
      let slot = props.slots.find(s => s.slotName === selectedSlot.value)
      if (!slot) {
        slot = props.slots.find(s => !s.ref && (s.lock || 'unlocked') === 'unlocked' && compatible(s, payload.kind))
        if (!slot) { flashErr(t('skeletons.editor.selectFirst')); return }
      }
      assignTo(slot, payload)
    }

    const onDrop = (slot, e) => {
      dragOver.value = null
      try {
        const payload = JSON.parse(e.dataTransfer.getData('application/x-pathos-ref'))
        if (payload?.address) assignTo(slot, payload)
      } catch (_) { /* not ours */ }
    }

    // ── create tools + fresh tray (populate session) ──
    const fresh = computed(() => store.populate?.fresh || [])
    const openUploader = () => { useCaptureStore().open('file') }
    const openMaker = () => { useMakerStore().open() }
    const onFreshDragStart = (f, e) => {
      e.dataTransfer.effectAllowed = 'copy'
      e.dataTransfer.setData('application/x-pathos-ref', JSON.stringify({
        kind: f.kind, address: f.address, primary: f.primary || ''
      }))
    }

    onMounted(() => store.beginPopulate(props.skeletonId))
    onBeforeUnmount(() => store.endPopulate())

    const kindChipStyle = (kind) => ({ '--kind-color': kind ? kindFor(kind).color : 'rgba(90,100,110,0.8)' })
    const iconFor = (k) => kindFor(k).icon
    const colorFor = (k) => kindFor(k).color

    return {
      lockOf,
      lockClass,
      lockTitle,
      selectedSlot,
      selectedKind,
      selectSlot,
      canText,
      dragOver,
      saving,
      errorMsg,
      editing,
      editText,
      beginEdit,
      cancelEdit,
      commitText,
      textInputRef,
      editingNode,
      isDateSlot,
      editingDate,
      editDate,
      cancelDateEdit,
      commitDate,
      emptyHint,
      clearSlot,
      assign,
      onDrop,
      fresh,
      openUploader,
      openMaker,
      onFreshDragStart,
      kindChipStyle,
      iconFor,
      colorFor,
      slotWord,
      kindsWord
    }
  }
})
</script>

<style lang="scss" scoped>
.inst-editor {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(300px, 360px);
  gap: 18px;

  // Mobile pass (Thread H): the field table and the Populate panel stack.
  @media (max-width: 600px) {
    grid-template-columns: minmax(0, 1fr);
  }
  align-items: start;
}

// ── table ──
.inst-table-wrap {
  background: #ffffff;
  border: 1px solid #e2e6ed;
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-card);
  overflow: hidden;
  min-width: 0;
}

.inst-table__head {
  display: flex;
  align-items: center;
  padding: 10px 14px;
  background: #f4f7fb;
  border-bottom: 1px solid #e2e6ed;
  font-size: 0.82em;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #5b6c82;
}
.inst-table__hint {
  text-transform: none;
  letter-spacing: 0;
  font-size: 0.82em;
  color: #8995a8;
}

.inst-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;

  th {
    text-align: left;
    font-size: 0.68em;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #8995a8;
    padding: 7px 14px;
    border-bottom: 1px solid #eef1f6;
    font-weight: 600;
  }
  .col-label { width: 26%; }
  .col-constraint { width: 16%; }
  .col-value { width: 58%; }
}

.inst-row {
  cursor: pointer;
  border-bottom: 1px solid #eef1f6;
  transition: background 0.1s;

  td { padding: 9px 14px; vertical-align: top; }

  &:hover { background: #f9fbfd; }
  &.is-selected { background: #eef6f9; box-shadow: inset 3px 0 0 #00829c; }
  &.is-dragover td { background: rgba(0, 130, 156, 0.08); }
}

// THE KEY CHIP (2026-09-27): the stock nano pill, unrestyled — the cell
// bounds it, its hash slot (the key's NAME) ellipsises at the edge.
.field-name {
  max-width: 100%;
  vertical-align: middle;
}

.kind-chip {
  display: inline-flex;
  align-items: center;
  height: 18px;
  padding: 0 8px;
  border-radius: var(--radius-pill);
  font-family: var(--font-mono);
  font-size: 0.6em;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #fff;
  background: var(--kind-color, #5b6c82);
}

.col-value { cursor: text; }

.cell-value {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  cursor: default;
}

.cell-mini {
  flex: 1;
  min-width: 0;
}

.cell-value__tools {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

// THE FIELD LOCKS (slot locks, 2026-09-27): the lock glyph on a locked
// field, the pioneer's gold bead (`--verdict-chained`, the one source with
// the chips) on a chained one — red when the chain is contradicted,
// hollow while unbound.
.cell-lock {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: rgba(var(--ink-rgb), 0.45);
  &.is-chained { color: var(--verdict-chained-rim, #a67c00); }
}
.cell-bead {
  display: inline-block;
  box-sizing: border-box;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  border: 1px solid var(--verdict-chained-rim, #a67c00);
  background: var(--verdict-chained, #d5a72a);
  box-shadow: var(--verdict-chained-glow, none);
  .chain-violated & { background: #a03d3d; border-color: #a03d3d; box-shadow: 0 0 0 2px rgba(160, 61, 61, 0.25); }
  .chain-unbound &,
  .chain-unresolved & { background: transparent; box-shadow: none; }
}
.cell-empty.is-held { gap: 6px; opacity: 0.85; cursor: default; }

.cell-empty {
  display: inline-flex;
  align-items: center;
  font-size: 0.78em;
  color: #8995a8;
}

.cell-saving { display: inline-flex; align-items: center; }

.cell-edit {
  display: flex;
  align-items: flex-start;
  gap: 6px;
}
.cell-edit__input { flex: 1; min-width: 0; }
.cell-edit__actions { display: flex; flex-direction: column; gap: 4px; }

// Native date input in the cell's chrome (moments fields).
.cell-date-input {
  flex: 1;
  min-width: 0;
  padding: 6px 8px;
  border: 1px solid rgba(var(--ink-rgb), 0.25);
  border-radius: 6px;
  background: #fff;
  font: inherit;
  font-size: 0.85em;
  color: inherit;
}

.cell-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border: 1px solid #d0d8e3;
  border-radius: 5px;
  background: #fff;
  color: #5b6c82;
  cursor: pointer;
  &:hover { border-color: #00829c; color: #00829c; }
  &--ok:hover { border-color: #2e8b57; color: #2e8b57; }
  &--danger { border: none; }
  &--danger:hover { background: rgba(var(--coral-rgb), 0.14); color: var(--coral-deep); border-color: transparent; }
}

.inst-msg { font-size: 0.8em; padding: 8px 14px; }

// ── populate panel ──
.inst-populate {
  display: flex;
  flex-direction: column;
  gap: 10px;
  background: var(--paper-card, #fff);
  border: 1px solid #e2e6ed;
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-soft);
  padding: 12px;
  position: sticky;
  top: 16px;
  max-height: calc(100vh - 32px);
  overflow-y: auto;
}

.populate-head {
  display: flex;
  align-items: center;
  font-size: 0.74em;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #5b6c82;
  font-family: var(--font-mono);
}
.populate-head__slot { margin-left: 6px; color: #00829c; text-transform: none; letter-spacing: 0; }

.populate-tools { display: flex; gap: 8px; }
.populate-tool {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex: 1;
  justify-content: center;
  height: 30px;
  border: 1px solid #d0d8e3;
  border-radius: var(--radius-sm);
  background: #fff;
  color: #2C3D4E;
  font-size: 0.76em;
  cursor: pointer;
  transition: border-color 0.12s, color 0.12s;
  &:hover { border-color: #00829c; color: #00829c; }
}

.fresh-tray {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 8px;
  border-radius: var(--radius-sm);
  background: rgba(0, 130, 156, 0.06);
  border: 1px dashed rgba(0, 130, 156, 0.35);
}
.fresh-tray__label {
  font-size: 0.66em;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #00829c;
  font-family: var(--font-mono);
}

.ref-result {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 5px 8px;
  border: 1px solid #e2e6ed;
  border-radius: 7px;
  background: #fff;
  cursor: grab;
  text-align: left;
  &:hover { border-color: rgba(0, 130, 156, 0.5); .ref-result__add { color: #00829c; } }
}
.ref-result__lines { display: flex; flex-direction: column; min-width: 0; flex: 1; line-height: 1.3; }
.ref-result__primary {
  font-size: 0.76em; font-weight: 600; color: #1F2A38;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.ref-result__secondary {
  font-size: 0.64em; color: #8995a8;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.ref-result__add { flex-shrink: 0; color: #b6c0cf; }

@media (max-width: 1023px) {
  .inst-editor { grid-template-columns: minmax(0, 1fr); }
  .inst-populate { position: static; max-height: none; }
}
</style>
