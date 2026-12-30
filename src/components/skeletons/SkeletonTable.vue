<template>
  <!-- THE GRID — a skeleton as its two axes (skeletons plan phase 2,
       2026-09-01; born the dense Field | Type | Data table of dashboards
       phase 1). The LABEL AXIS is the K links (the keys — labels, and only
       labels), the CONTENT AXIS is the V links (the cells — a text NOTE,
       any reference, or unbound). `axis` decides which way they read:
       'col' = keys down the first column (a record), 'row' = keys across
       the top. Same data, one <table>, laid out from one `cells` matrix so
       each cell kind is drawn exactly once.

       The Type column is GONE with the phase: a key's kind constraint
       (and its unit, when the expense backend declared one) is the key
       cell's hover title. Units left every generic surface (D6).

       EDITS ARE THE GRID'S OWN (the flyout has no host to own them, and
       three hosts restating the same seams was the phase-1 lesson): cells
       tap-to-edit (text, or a pasted `[[pathos:…]]` / dropped ref binds
       the reference), keys click into the label picker (rename = the
       head's K rebind), the ghost `+` key appends, `×` removes (with a 6s
       undo that re-appends), keys drag to reorder (ORDER), the corner flips
       the axis (AXIS). Every write is one skeleton.service call and the
       server re-gates it (40300/40303/40010/40902); `changed` tells a
       pre-walked host to reload its batch.

       NESTING (the ClaimTopologyNode precedent, now inside the grid): a
       cell bound to another skeleton renders that skeleton's whole grid
       INLINE, bare; `visited` (ancestor REF STRINGS, checked before any
       fetch — a cycle renders an inert chip) + `depth` (auto-nest budget
       2, then a strip with click-to-unfold). -->
  <div v-if="loading" class="skel-table__loading">
    <q-spinner size="14px" color="primary" />
  </div>

  <InfoChip v-else-if="failed" :kind="'skeletons'" :address="addressOf" :label="name" />

  <!-- GITHUB_PR instances bloom into their native card here — the one
       schema whose "table" is a card. -->
  <GithubPrCard v-else-if="isGithubPr" :slots="rows" />

  <!-- CHROME_HISTORY instances (2026-11-02) draw their VISITS as a lane —
       a history is read newest first, a page at a time, never as a grid. -->
  <ChromeHistoryLane v-else-if="isChromeHistory" :skeleton-id="head.id" :profile="profileOf" />

  <div
    v-else
    class="skel-table"
    :class="['is-' + axis, { 'is-nested': depth > 0, 'is-editable': canEditCells, 'is-keys-editable': canEditKeys, 'is-horizontal': layout === 'horizontal' }]"
  >
    <div v-if="error" class="skel-table__error">{{ error }}</div>

    <table class="skel-table__grid">
      <colgroup v-if="axis === 'col'">
        <col class="skel-table__col-key">
        <col class="skel-table__col-cell">
      </colgroup>
      <!-- Keys ACROSS THE TOP (2026-09-06 PM): a key whose list HAS MEMBERS
           weighs 8× a plain one, so the lane a horizontal stack flows along
           (the NAVIGATION skeleton's PATH_REF) is not one eleventh of the
           window — an empty list (VERSIONS) stays a plain share.
           `table-layout: fixed` reads these widths; the ghost column, when
           the keys are editable, takes one plain share. -->
      <colgroup v-else>
        <col v-for="(w, i) in rowColWidths" :key="'w' + i" :style="{ width: w }">
        <col v-if="canEditKeys">
      </colgroup>
      <tbody>
        <tr v-if="!rows.length && !canEditKeys">
          <td :colspan="axis === 'col' ? 2 : 1" class="skel-table__none">{{ $t('skeletons.table.noKeys') }}</td>
        </tr>
        <tr v-for="(line, li) in matrix" :key="li" class="skel-table__line" :class="'skel-table__line--' + line.kind">
          <component
            :is="c.kind === 'key' || c.kind === 'ghost-key' ? 'th' : 'td'"
            v-for="c in line.cells"
            :key="c.kind + ':' + (c.row ? (c.row.slotLabelId || c.row.slotName) : '+')"
            :scope="c.kind === 'key' ? (axis === 'col' ? 'row' : 'col') : null"
            class="skel-table__c"
            :class="{
              'skel-table__key': c.kind === 'key',
              'skel-table__key--ghost': c.kind === 'ghost-key',
              'skel-table__cell': c.kind === 'cell',
              'skel-table__cell--ghost': c.kind === 'ghost-cell',
              'is-dragover': c.kind === 'key' && dragOver === keyId(c.row)
            }"
            :style="c.kind === 'key' ? keyStyle(c.row) : null"
            :title="c.kind === 'key' ? keyTitle(c.row) : null"
            :draggable="c.kind === 'key' && canEditKeys && !picker ? 'true' : null"
            @dragstart="c.kind === 'key' && canEditKeys && onKeyDragStart(c.row, $event)"
            @dragover="c.kind === 'key' && canEditKeys && onKeyDragOver(c.row, $event)"
            @dragleave="c.kind === 'key' && (dragOver = null)"
            @drop="c.kind === 'key' ? onKeyDrop(c.row, $event) : (c.kind === 'cell' && onCellDrop(c.row, $event))"
            @dragenter="c.kind === 'cell' && rowEditable(c.row) && $event.preventDefault()"
          >
            <!-- ── A KEY ─────────────────────────────────────────────── -->
            <template v-if="c.kind === 'key'">
              <!-- THE KEY IS A LABEL NANO REFERENCE (2026-09-27, user ask:
                   "make sure we're using label nano references for the
                   skeleton keys … I want to directly be able to access the
                   label/key"). A key is the K link's target — a LABEL
                   element — and it is drawn as that label's stock MicroChip:
                   the label glyph, the key's NAME in the hash slot
                   (`display`; the address `labels/<hash>` rides the
                   tooltip), the label's OWN light off the walk
                   (`slotLabelIntegrity`, no summary fetch per key), and THE
                   DOOR — the chip's root click and its ⤢ open the label's
                   window (LabelMini + its surround), the way every nano chip
                   opens its element. No type word: the glyph says "label",
                   and five keys saying it five times is noise. The rename
                   moved off the name onto a tool beside × — a chip's click
                   is its door, by the chip family's law.
                   ⭐ 2026-09-27 PM (user asks, the same sitting): the chip
                   is MicroChip's DENSE form — no `/` seam (a name is not an
                   address), no ⤢ glyph (the root stays the door), tighter
                   box, smaller type, 5px light — and its glyph is `label`,
                   the glyph the post cards' label plates wear ("use the
                   same icon … as in the other nano chips … on the post
                   cards label section"), by the host `icon` override —
                   since 2026-10-07 kinds.js itself wears `label` (the ONE
                   label glyph everywhere), so the override is redundant. The per-key
                   HISTORY tool (`.skel-table__hist` + its popover) is GONE
                   from beside the key ("remove the version icon"); the
                   endpoint stays, probe-skeleton-keys reads it. -->
              <MicroChip
                class="skel-table__key-chip"
                kind="labels"
                dense
                icon="label"
                :id="c.row.slotLabelId"
                :path="c.row.slotLabelPath || ''"
                :display="canEditKeys ? c.row.slotName : slotWord(c.row.slotName)"
                :show-type="false"
                :integrity="c.row.slotLabelIntegrity || null"
              />
              <!-- THE KEY'S LOCK (slot locks, 2026-09-27): on a schema head
                   the owner CYCLES the field's declaration — unlocked →
                   locked → chained (a chained key asks for its origin
                   expression) → unlocked — through PUT /slots/:name/lock;
                   on an instance the declaration shows as a still mark, so
                   the map of what the platform writes and what the chain
                   derives is readable on every grid. -->
              <button
                v-if="canEditKeys && head.is_schema"
                type="button"
                class="skel-table__key-lock"
                :class="'is-' + lockOf(c.row)"
                :title="$t('skeletons.lock.cycle', { state: keyLockTitle(c.row) })"
                @click.stop.prevent="cycleLock(c.row)"
              ><q-icon :name="lockGlyph(c.row)" size="10px" /></button>
              <span
                v-else-if="lockOf(c.row) !== 'unlocked'"
                class="skel-table__key-lock is-static"
                :class="'is-' + lockOf(c.row)"
                :title="keyLockTitle(c.row)"
              ><q-icon :name="lockGlyph(c.row)" size="10px" /></span>
              <span class="skel-table__key-tools">
                <button
                  v-if="canEditKeys"
                  type="button"
                  class="skel-table__key-rename"
                  :title="$t('skeletons.table.renameKey', { name: c.row.slotName })"
                  @click.stop.prevent="openPicker(c.row)"
                ><q-icon name="swap_horiz" size="10px" /></button>
                <button
                  v-if="canEditKeys"
                  type="button"
                  class="skel-table__key-x"
                  :title="$t('skeletons.table.removeKey', { name: c.row.slotName })"
                  @click.stop.prevent="removeKey(c.row)"
                ><q-icon name="close" size="10px" /></button>
              </span>

              <!-- The label picker: a key is a label, and only ever
                   becomes another existing label. -->
              <div v-if="picker && picker.for === keyId(c.row)" class="skel-table__picker" @click.stop>
                <div class="skel-table__picker-head">
                  <i18n-t keypath="skeletons.table.renameHead" scope="global" tag="span">
                    <template #name><b class="mono">{{ c.row.slotName }}</b></template>
                  </i18n-t>
                  <button type="button" class="skel-table__picker-x" :title="$t('skeletons.table.cancel')" @click.stop.prevent="picker = null">
                    <q-icon name="close" size="11px" />
                  </button>
                </div>
                <LabelPicker compact :exclude-ids="usedLabelIds" @picked="onPicked" />
              </div>
            </template>

            <!-- ── THE GHOST KEY — append through the picker ─────────── -->
            <template v-else-if="c.kind === 'ghost-key'">
              <button type="button" class="skel-table__ghost-btn" :title="$t('skeletons.table.addKeyHint')" @click.stop.prevent="openPicker(null)">
                <q-icon name="add" size="11px" /><span>{{ $t('skeletons.table.addKey') }}</span>
              </button>
              <div v-if="picker && picker.for === '+'" class="skel-table__picker" @click.stop>
                <div class="skel-table__picker-head">
                  <span>{{ $t('skeletons.table.addKeyHead') }}</span>
                  <button type="button" class="skel-table__picker-x" :title="$t('skeletons.table.cancel')" @click.stop.prevent="picker = null">
                    <q-icon name="close" size="11px" />
                  </button>
                </div>
                <LabelPicker compact :exclude-ids="usedLabelIds" @picked="onPicked" />
              </div>
            </template>

            <!-- ── A CELL ────────────────────────────────────────────── -->
            <template v-else-if="c.kind === 'cell'">
              <div v-if="editing === c.row.slotName" class="skel-table__edit" @click.stop>
                <input
                  ref="editInput"
                  v-model="editText"
                  type="text"
                  class="skel-table__input mono"
                  data-typing-surface="FIELD"
                  :data-typing-field="/^keys?$/i.test(c.row.slotName) ? 'slot-field' : 'slot-' + c.row.slotName"
                  :data-typing-editing="editingNode || null"
                  :placeholder="$t('skeletons.table.cellPlaceholder')"
                  @keydown.enter.prevent="commitEdit(c.row)"
                  @keydown.esc="cancelEdit"
                  @click.stop
                >
                <button type="button" class="skel-table__ok" :title="$t('common.action.saveEnter')" @click.stop.prevent="commitEdit(c.row)">
                  <q-icon name="check" size="12px" />
                </button>
                <button type="button" class="skel-table__cancel" :title="$t('common.action.cancelEsc')" @click.stop.prevent="cancelEdit">
                  <q-icon name="close" size="12px" />
                </button>
              </div>

              <!-- A skeleton in a cell: its whole grid, inline. -->
              <template v-else-if="c.row.refKind === 'skeletons'">
                <InfoChip
                  v-if="visited.includes(c.row.ref)"
                  dense kind="skeletons" :address="c.row.ref"
                  :title="$t('skeletons.table.cycle')"
                />
                <div v-else-if="depth < nestMax || expanded.includes(c.row.ref)" class="skel-table__nest">
                  <!-- `enriched` (2026-09-06 PM): the SKELETON MINI — chrome,
                       name, provenance foot — instead of the bare grid. -->
                  <SkeletonMini
                    v-if="enriched"
                    :ref-or-id="c.row.ref"
                    :depth="depth + 1"
                    :visited="visitedNext"
                    :readonly="readonly"
                    :layout="layout"
                    enriched
                  />
                  <SkeletonTable
                    v-else
                    :ref-or-id="c.row.ref"
                    :depth="depth + 1"
                    :visited="visitedNext"
                    :readonly="readonly"
                    :layout="layout"
                  />
                  <button
                    v-if="rowEditable(c.row)"
                    type="button"
                    class="skel-table__nest-unbind"
                    :title="$t('skeletons.table.replace')"
                    @click.stop.prevent="beginEdit(c.row)"
                  ><q-icon name="edit" size="10px" /></button>
                </div>
                <span v-else class="skel-table__strip">
                  <InfoChip dense kind="skeletons" :address="c.row.ref" :chain="chainOf(c.row)" />
                  <button
                    type="button"
                    class="skel-table__unfold"
                    :title="$t('skeletons.table.unfold')"
                    @click.stop.prevent="expand(c.row.ref)"
                  ><q-icon name="unfold_more" size="12px" /></button>
                </span>
              </template>

              <!-- A LIST in a cell (phase 6): a paths-kind slot IS a path, and
                   since 2026-09-27 it wears THE PATH VIEWER (user ask: "make
                   sure we're using the new path viewers to display stuff
                   inside skeletons") — PathMini on the pre-walked row + steps,
                   laid the way this grid is laid (`layout`), its members as
                   minis when the grid is `enriched` (the skeleton members
                   nest as SkeletonMini through the lane, the 2026-09-06 PM
                   rule — newest 24 unfold, the rest are chips) and as chips
                   otherwise; a × per member for the owner (the lane emits
                   `remove(step)`), the drop line in the mini's tail slot, the
                   drop zone on this wrapper. An EMPTY paths-kind cell offers
                   the drop zone alone: the first drop makes it a list. -->
              <div v-else-if="isListRow(c.row)" :data-list="c.row.slotName" class="skel-table__list" :class="{ 'is-dragover': listDragOver === c.row.slotName }"
                @dragover="rowEditable(c.row) && onListDragOver(c.row, $event)"
                @dragleave="listDragOver = null"
                @drop="rowEditable(c.row) && onListDrop(c.row, $event)"
              >
                <div v-if="listOf(c.row).loading" class="skel-table__list-line"><q-spinner size="10px" /></div>
                <div v-else-if="!listOf(c.row).steps.length" class="skel-table__list-line skel-table__empty">{{ rowEditable(c.row) ? $t('skeletons.table.dropHere') : $t('skeletons.table.emptyList') }}</div>
                <PathMini
                  v-else
                  :path="listOf(c.row).pathRow || { path: c.row.ref }"
                  :steps="listOf(c.row).steps"
                  :layout="layout || (axis === 'row' ? 'horizontal' : 'vertical')"
                  :mode="enriched ? 'enriched' : 'reference'"
                  :depth="depth"
                  :visited="visitedNext"
                  :readonly="readonly"
                  :removable="rowEditable(c.row)"
                  rest-at-end
                  @remove="removeMember(c.row, $event)"
                >
                  <template v-if="rowEditable(c.row)" #tail>
                    <div class="skel-table__list-line skel-table__list-drop">{{ $t('skeletons.table.dropToAdd') }}</div>
                  </template>
                </PathMini>
              </div>

              <!-- a translated text whose original is a file (its own cell is a
                   chip): the whole text, through the one pipeline -->
              <MarkdownBody
                v-else-if="c.row.translated && c.row.textLength == null"
                class="skel-table__md"
                :lang="translated.lang"
                :text="c.row.textValue"
                :breaks="false"
                ref-display="micro"
              />
              <span
                v-else-if="c.row.textValue"
                class="skel-table__text"
                :lang="c.row.translated ? translated.lang : null"
                :class="{ 'is-editable': rowEditable(c.row) }"
                @click="rowEditable(c.row) && beginEdit(c.row)"
              >{{ c.row.textValue }}</span>
              <span v-else-if="c.row.ref" class="skel-table__refcell">
                <!-- A CHAINED cell's chip wears the chain's verdict — the
                     gold bead (slot locks, 2026-09-27). -->
                <InfoChip dense :kind="c.row.refKind || 'unknown'" :address="c.row.ref" :chain="chainOf(c.row)" />
                <button
                  v-if="rowEditable(c.row)"
                  type="button"
                  class="skel-table__nest-unbind"
                  :title="$t('skeletons.table.replace')"
                  @click.stop.prevent="beginEdit(c.row)"
                ><q-icon name="edit" size="10px" /></button>
              </span>
              <span
                v-else
                class="skel-table__empty"
                :class="{ 'is-editable': rowEditable(c.row) }"
                @click="rowEditable(c.row) && beginEdit(c.row)"
              >{{ c.row.value_withheld ? $t('skeletons.table.withheld') : (rowEditable(c.row) ? $t('skeletons.table.tapToSet') : $t('skeletons.table.unbound')) }}</span>

              <!-- THE FIELD'S LOCK MARK (slot locks, 2026-09-27, user ask:
                   "locked/unlocked/chained … a golden metallic dot like the
                   pioneer"). A LOCKED cell wears a small lock — the
                   platform writes it, the hand's edit is refused (40304);
                   a CHAINED cell wears the pioneer's gold bead when the
                   chain agrees with the record, red when it contradicts
                   it, a hollow bead while unbound. A cell whose chip
                   already carries the light (a reference cell) draws no
                   second bead — the chip's is the chain's. -->
              <span
                v-if="lockMark(c.row)"
                class="skel-table__lock"
                :class="lockMark(c.row).cls"
                :title="lockMark(c.row).title"
              >
                <q-icon v-if="lockMark(c.row).icon" :name="lockMark(c.row).icon" size="9px" />
                <i v-else class="skel-table__bead" />
              </span>
            </template>

            <!-- ── THE GHOST CELL under/after the ghost key ──────────── -->
            <template v-else />
          </component>
        </tr>
      </tbody>
    </table>

    <!-- The corner: axis flip + the undo pill for a just-removed key. -->
    <div v-if="depth === 0 && (rows.length || canEditKeys)" class="skel-table__corner">
      <button
        type="button"
        class="skel-table__axis"
        :title="axisTitle"
        @click.stop.prevent="flipAxis"
      >
        <q-icon :name="axis === 'col' ? 'view_column' : 'table_rows'" size="11px" />
        <span class="mono">{{ axis === 'col' ? $t('skeletons.table.axisCol') : $t('skeletons.table.axisRow') }}</span>
      </button>
      <span class="skel-table__count mono">{{ $t('skeletons.card.keys', { count: rows.length }, rows.length) }}</span>
      <button
        v-if="undo"
        type="button"
        class="skel-table__undo"
        :title="$t('skeletons.table.putBack', { name: undo.name })"
        @click.stop.prevent="undoRemove"
      >
        <q-icon name="undo" size="11px" /><span>{{ $t('skeletons.table.undoRemove', { name: undo.name }) }}</span>
      </button>
    </div>
  </div>
</template>

<script>
import { defineComponent, defineAsyncComponent, ref, computed, onMounted, watch, nextTick } from 'vue'
import { useQuasar } from 'quasar'
import InfoChip from 'src/components/shared/InfoChip.vue'
import GithubPrCard from 'src/components/dev/GithubPrCard.vue'
import ChromeHistoryLane from 'src/components/extensions/ChromeHistoryLane.vue'
import LabelPicker from 'src/components/maker/LabelPicker.vue'
import MicroChip from 'src/components/shared/MicroChip.vue'
import MarkdownBody from 'src/components/shared/MarkdownBody.vue'
import { overlayWalk } from 'src/utils/overlayWalk'
import { forgetTranslation } from 'src/composables/useTranslation'
import { skeletonService } from 'src/services/skeleton.service'
import { refService } from 'src/services/ref.service'
import { nodeService } from 'src/services/node.service'
import { useTypingRecorder } from 'src/composables/useTypingRecorder'
import { pathService, PATH_PREVIEW } from 'src/services/path.service'
import { useAuthStore } from 'src/stores/auth'
import { kindFor, kindsWord } from 'src/utils/kinds'
import { useRenderBudget } from 'src/composables/useRenderDepth'
import { t, slotWord, errorText } from 'src/i18n'

// Schemas whose instances are platform plumbing: their cells are written
// by their own seams (posting, chatting, pinning, navigating), never by
// hand in a grid. Element headers (`ELEMENT:*`) likewise. NAV_STOP and
// NAV_ACTION (2026-09-06 PM) are the navigation trail's stops and acts —
// matched on the SCHEMA's name too, because their instances are NAMED
// after the stop's title / the act's label ("Feed", "Uploaded image").
const PLUMBING = new Set(['POST', 'CHAT', 'MESSAGE', 'POLL', 'PINS', 'NAVIGATION', 'PATH_VIEW', 'DASHBOARD', 'USER_HOME', 'PATHOS_DOCS', 'NAV_STOP', 'NAV_ACTION'])

// The enriched face of a nested skeleton (2026-09-06 PM). SkeletonMini
// imports THIS component for its body, so the import here has to be async
// or the two modules deadlock at evaluation (whichever loads first sees the
// other as undefined in its `components` map).
const SkeletonMini = defineAsyncComponent(() => import('src/components/skeletons/SkeletonMini.vue'))
// The path viewer for list cells (2026-09-27) — async for the same reason:
// PathMini → PathLane → SkeletonMini → this grid is a cycle for the bundler.
const PathMini = defineAsyncComponent(() => import('src/components/paths/PathMini.vue'))

// How many skeleton members of a depth-0 list unfold into minis on their
// own when `enriched` — the NEWEST ones (a nav ledger's tail is the part
// being read). Older members are named strips, one click to unfold.

// A pasted reference in a cell binds the element instead of minting a
// NOTE that says `[[pathos:…]]`. Both dresses: the chip grammar (with or
// without a sigil / label) and a bare `<kind>/<hash>`.
const REF_IN_TEXT = /^\s*[!-]?\[\[pathos:([a-z]+\/[0-9a-f]{16,})(?:\|[^\]]*)?\]\]\s*$/i
const BARE_REF = /^\s*([a-z]+\/[0-9a-f]{16,})\s*$/i

export default defineComponent({
  name: 'SkeletonTable',
  components: { InfoChip, GithubPrCard, ChromeHistoryLane, LabelPicker, MicroChip, MarkdownBody, SkeletonMini, PathMini },
  props: {
    // Pre-walked mode: the walk's `skeleton` head + `slots` array, handed
    // down by a host that already batched the read.
    skeleton: { type: Object, default: null },
    slots: { type: Array, default: null },
    // Self-resolving mode: a numeric skeleton id or a 'skeletons/<hash>'
    // address (pathos: dress tolerated).
    refOrId: { type: [String, Number], default: null },
    // Labels the failure chip when resolution dies.
    name: { type: String, default: '' },
    // Recursion guards for nested grids: `visited` = ancestor ref strings,
    // `depth` = this grid's nesting level (0 = top).
    depth: { type: Number, default: 0 },
    visited: { type: Array, default: () => [] },
    // A host that shows a grid as evidence only (never as a desk).
    readonly: { type: Boolean, default: false },
    // { fields, lang } of a shown translation (useTranslation), or null.
    translated: { type: Object, default: null },
    // THE VIEWER'S LAYOUT (2026-09-06 PM, user ask: "display skeletons
    // vertically or horizontally, like at the user's will"): null = the
    // skeleton's own stored AXIS (the pre-existing behaviour); 'vertical' =
    // keys down the first column and lists as columns; 'horizontal' = keys
    // across the top and lists flowing left → right. A VIEW override — the
    // corner's flip then asks the host to change it (`update:layout`)
    // instead of writing AXIS. Handed down to every nested grid and mini.
    layout: { type: String, default: null },
    // Nested skeletons — a cell's, a list's members — render as the
    // SKELETON MINI (chrome + name + provenance foot) instead of a bare
    // grid; and long lists unfold their newest 24 only (PathLane's budget). The
    // flyout viewer sets it, and since 2026-09-17 SkeletonMini passes it
    // by default — the feed and the board nest the way the flyout does;
    // only a host mounting this grid BARE (a page, a draft) still gets
    // bare nesting.
    enriched: { type: Boolean, default: false },
    // THE GRID, NEVER THE BLOOM (2026-11-03, allegue: "the skeleton button
    // to watch the whole schema is disabled on the viewer … I can see all
    // the information that the skeleton holds"): a GITHUB_PR card or a
    // CHROME_HISTORY lane gives way to the Field | Data grid. The flyout
    // sets it on a CHROME_HISTORY window's skeleton face — the lane is
    // that window's element face, one switch away.
    grid: { type: Boolean, default: false }
  },
  // resolved: what the walk found ({ id, name, path, is_schema }) — hosts
  // that frame this grid title themselves after it.
  // changed: a write landed; a pre-walked host reloads its batch and hands
  // fresh `slots` down (the self-resolving mode re-walks on its own).
  // update:layout: the corner asked for the other layout while the host
  // owns the layout (see the `layout` prop).
  emits: ['resolved', 'changed', 'update:layout'],
  setup (props, { emit }) {
    const auth = useAuthStore()
    const $q = useQuasar()
    const loading = ref(false)
    const failed = ref(false)
    const walked = ref(null)
    const walkedSlots = ref([])
    const error = ref('')
    const flash = (m) => {
      error.value = m || ''
      if (m) setTimeout(() => { error.value = '' }, 4500)
    }
    const errOf = (r, e, fallbackKey) => errorText(r || e, { area: 'skeletons', fallback: t(fallbackKey) })

    const preWalked = computed(() => Array.isArray(props.slots))
    const addressOf = computed(() =>
      typeof props.refOrId === 'string' && props.refOrId.includes('/') ? props.refOrId : ''
    )

    const load = async () => {
      if (preWalked.value) return
      if (props.refOrId == null) { failed.value = true; return }
      loading.value = walked.value == null
      failed.value = false
      try {
        let id = Number(props.refOrId)
        if (!Number.isFinite(id) || String(props.refOrId).includes('/')) {
          const s = await refService.summary(String(props.refOrId))
          id = s.success ? s.summary?.id : null
        }
        if (id == null) throw new Error('unresolvable')
        const r = await skeletonService.walk(id)
        if (!r.success) throw new Error('walk failed')
        walked.value = r.skeleton
        walkedSlots.value = r.slots || []
        // `title` (2026-09-06 PM): the TITLE slot's text when the skeleton
        // carries one (a PATH_VIEW's "My navigation path") — the flyout
        // names its window after it rather than after the schema.
        const titleRow = (r.slots || []).find(s => s.slotName === 'TITLE')
        emit('resolved', { id: r.skeleton.id, name: r.skeleton.name, path: r.skeleton.path, is_schema: r.skeleton.is_schema, owner_id: r.skeleton.owner_id, locked: r.skeleton.locked, lock_state: r.skeleton.lock_state, title: titleRow?.textValue || null })
      } catch (_) {
        failed.value = true
        walked.value = null
        walkedSlots.value = []
      }
      loading.value = false
    }
    onMounted(load)
    watch(() => props.refOrId, load)

    const head = computed(() => (preWalked.value ? props.skeleton : walked.value) || {})
    // Declaration order as the walk serves it — ORDER-sorted server-side.
    // The slots as they are, and as they are drawn: while a translation is
    // shown its text lies over a copy, and nothing can be edited.
    const ownRows = computed(() => (preWalked.value ? props.slots : walkedSlots.value) || [])
    const rows = computed(() => overlayWalk(ownRows.value, props.translated?.fields))
    const isGithubPr = computed(() => head.value.name === 'GITHUB_PR' && !head.value.is_schema && !props.grid)
    const isChromeHistory = computed(() => head.value.name === 'CHROME_HISTORY' && !head.value.is_schema && !!head.value.id && props.depth === 0 && !props.grid)
    const profileOf = computed(() => ownRows.value.find((r) => r.slotName === 'PROFILE')?.textValue || null)

    // After a write: pre-walked hosts get told (they reload and hand new
    // slots down); the self-resolving mode refreshes itself.
    const refresh = async () => {
      if (preWalked.value) { emit('changed'); return }
      await load()
    }

    // ── who may do what ──────────────────────────────────────────────
    const isPlumbing = computed(() => {
      const n = String(head.value.name || '')
      const s = String(head.value.schema?.name || '')
      return n.startsWith('ELEMENT:') || PLUMBING.has(n) || PLUMBING.has(s)
    })
    // Who may write (skeletons plan phase 5): the owner, or — for a
    // skeleton on an organization's RESOURCES path — any current member
    // MASK; the walk says so in `can_write` (viewer-dependent, attached
    // by the controller). Keys follow the HEAD's own grant.
    const ownsHead = computed(() => {
      const h = head.value
      if (h.is_schema) return h.owner_id === auth.entityId || !!h.can_write
      return (h.schema?.owner_id != null && h.schema.owner_id === auth.entityId) || !!h.schema?.can_write
    })
    const headLocked = computed(() => {
      const h = head.value
      return h.is_schema ? !!h.locked : !!h.schema?.locked
    })
    // Keys need the HEAD (they are the head's) AND this skeleton unlocked:
    // a locked record changes nothing, keys included, even for the head's
    // owner — rename the keys from the head, or unlock first.
    const canEditKeys = computed(() =>
      !props.readonly && !props.translated && !isPlumbing.value && head.value.id != null &&
      ownsHead.value && !headLocked.value && !head.value.locked
    )
    const canWrite = computed(() => head.value.owner_id === auth.entityId || !!head.value.can_write)
    const canEditCells = computed(() =>
      !props.readonly && !props.translated && !isPlumbing.value && head.value.id != null &&
      !head.value.is_schema && !head.value.locked && canWrite.value
    )
    const headId = computed(() => head.value.is_schema ? head.value.id : head.value.schema?.id)

    // ── the axes ─────────────────────────────────────────────────────
    const axisLocal = ref(null)
    // The host's layout wins over the stored axis when it is set (the
    // flyout's toggle); otherwise the pre-existing rule.
    const axis = computed(() => {
      if (props.layout === 'horizontal') return 'row'
      if (props.layout === 'vertical') return 'col'
      return axisLocal.value || head.value.axis || 'col'
    })
    watch(head, () => { axisLocal.value = null })
    const flipAxis = async () => {
      const next = axis.value === 'col' ? 'row' : 'col'
      // A host-owned layout flips the VIEW and writes nothing.
      if (props.layout) {
        emit('update:layout', next === 'row' ? 'horizontal' : 'vertical')
        return
      }
      axisLocal.value = next
      if (props.readonly || !canWrite.value || head.value.locked || head.value.id == null) return
      try {
        const r = await skeletonService.setAxis(head.value.id, next)
        if (!r.success) flash(errOf(r, null, 'skeletons.error.axis'))
        else await refresh()
      } catch (e) { flash(errOf(null, e, 'skeletons.error.axis')) }
    }

    // A paths-kind cell — bound to a path, or declared `paths` and still
    // empty (the first drop makes it a list).
    const isListRow = (row) => row.refKind === 'paths' || (row.expectedKind === 'paths' && !row.ref)
    // Column shares for the row axis (see the <colgroup> note): a POPULATED
    // list weighs 8, everything else 1, the ghost key 1 when it stands. Read
    // off the loaded lists map (reactive), never through listOf — a computed
    // must not start a fetch.
    const rowColWidths = computed(() => {
      const ws = rows.value.map(r => (isListRow(r) && (lists.value[r.slotName]?.steps?.length || 0) > 0 ? 8 : 1))
      const total = ws.reduce((a, b) => a + b, 0) + (canEditKeys.value ? 1 : 0)
      return total ? ws.map(w => (100 * w / total).toFixed(2) + '%') : []
    })

    // The one matrix both layouts draw from: lines of typed cells.
    const keyId = (row) => row.slotLabelId || row.slotName
    const matrix = computed(() => {
      const keys = rows.value.map(row => ({ kind: 'key', row }))
      const cells = rows.value.map(row => ({ kind: 'cell', row }))
      if (axis.value === 'row') {
        const kline = { kind: 'keys', cells: canEditKeys.value ? [...keys, { kind: 'ghost-key' }] : keys }
        const cline = { kind: 'cells', cells: canEditKeys.value ? [...cells, { kind: 'ghost-cell' }] : cells }
        return [kline, cline]
      }
      const lines = rows.value.map((row, i) => ({ kind: 'pair', cells: [keys[i], cells[i]] }))
      if (canEditKeys.value) lines.push({ kind: 'ghost', cells: [{ kind: 'ghost-key' }, { kind: 'ghost-cell' }] })
      return lines
    })

    const keyStyle = (row) => ({
      '--skel-table-kind': row.expectedKind ? kindFor(row.expectedKind).color : 'transparent'
    })
    const axisTitle = computed(() => {
      const col = axis.value === 'col'
      if (props.layout) return t(col ? 'skeletons.table.flipToRowView' : 'skeletons.table.flipToColumnView')
      return t(col ? 'skeletons.table.flipToRow' : 'skeletons.table.flipToColumn')
    })
    const keyTitle = (row) => {
      const parts = [row.expectedKind ? t('skeletons.table.accepts', { kind: kindsWord(row.expectedKind) }) : t('skeletons.table.anyContent')]
      if (row.unit) parts.push(row.unit.symbol || row.unit.label)
      if (lockOf(row) !== 'unlocked') parts.push(keyLockTitle(row))
      if (canEditKeys.value) parts.push(t('skeletons.table.keyTools'))
      return parts.join(' · ')
    }

    // ── THE FIELD LOCKS (slot locks, 2026-09-27) ──────────────────────
    // Every slot walks with `lock` ('unlocked' | 'locked' | 'chained'),
    // `origin` (the chained expression) and, when chained, `chain` — the
    // verdict { status, origin, expected, actual }. A cell is the hand's to
    // edit only while its field is unlocked; the API refuses the rest with
    // 40304, so the grid must not offer what the seam will refuse.
    const lockOf = (row) => row?.lock || 'unlocked'
    const chainOf = (row) => (lockOf(row) === 'chained' ? (row.chain || null) : null)
    const rowEditable = (row) => canEditCells.value && lockOf(row) === 'unlocked'
    const lockGlyph = (row) => ({ locked: 'lock', chained: 'link' }[lockOf(row)] || 'lock_open')
    const keyLockTitle = (row) => {
      const lock = lockOf(row)
      if (lock === 'locked') return t('skeletons.lock.locked')
      if (lock === 'chained') {
        const c = row.chain
        const origin = row.origin
        if (!c) return t('skeletons.lock.chained', { origin })
        if (c.status === 'ok') return t('skeletons.lock.chainedOk', { origin })
        if (c.status === 'violated') return t('skeletons.lock.chainedViolated', { origin, expected: c.expected, actual: c.actual || t('shared.integrity.nothing') })
        if (c.status === 'unbound') return t('skeletons.lock.chainedUnbound', { origin, expected: c.expected })
        return c.reason ? t('skeletons.lock.chainedUnreadableWhy', { origin, reason: c.reason }) : t('skeletons.lock.chainedUnreadable', { origin })
      }
      return t('skeletons.lock.unlocked')
    }
    // Does this cell's CHIP already carry the light? A plain reference
    // cell (and a folded skeleton strip) draws InfoChip with `chain`, so
    // the cell itself draws no second bead.
    const chipCarriesLight = (row) => {
      if (!row.ref || isListRow(row)) return false
      if (row.refKind !== 'skeletons') return true
      return !(props.depth < nestMax.value || expanded.value.includes(row.ref))
    }

    // THE DEPTH DIAL (2026-10-07): how many levels of skeleton nest inline
    // under this grid. The grid's own law is two; a surface dial caps it at
    // the budget left below the Mini this grid stands in (the dial at 2
    // nests one level inside a card's embedded skeleton, at 1 none — the
    // cells wear their chips). A click on a chip still expands it by hand.
    const renderBudget = useRenderBudget()
    const nestMax = computed(() => {
      const v = renderBudget?.value
      return v == null ? 2 : Math.min(2, Math.max(0, v))
    })
    const lockMark = (row) => {
      const lock = lockOf(row)
      if (lock === 'locked') return { icon: 'lock', cls: 'is-locked', title: keyLockTitle(row) }
      if (lock === 'chained') {
        if (chipCarriesLight(row)) return null
        const status = row.chain?.status || 'unresolved'
        return { icon: null, cls: 'is-chained chain-' + status, title: keyLockTitle(row) } // i18n-ok: class names
      }
      return null
    }
    // Cycle the declaration on the head: unlocked → locked → chained →
    // unlocked. A chained key asks for its origin expression (the
    // API validates it against the head's own field names).
    const cycleLock = async (row) => {
      if (headId.value == null) return
      const cur = lockOf(row)
      const next = cur === 'unlocked' ? 'locked' : (cur === 'locked' ? 'chained' : 'unlocked')
      let origin = null
      if (next === 'chained') {
        origin = await new Promise((resolve) => {
          $q.dialog({
            title: t('skeletons.chain.title', { name: row.slotName }),
            message: t('skeletons.chain.message'),
            prompt: { model: row.origin || 'owner', type: 'text', dense: true },
            cancel: { flat: true, label: t('common.action.cancel') },
            ok: { flat: true, label: t('skeletons.chain.confirm') }
          }).onOk((v) => resolve(String(v || '').trim())).onCancel(() => resolve(null)).onDismiss(() => resolve(null))
        })
        if (!origin) return
      }
      try {
        const r = await skeletonService.setSlotLock(headId.value, row.slotName, { lock: next, origin })
        if (!r.success) { flash(errOf(r, null, 'skeletons.error.lock')); return }
        await refresh()
      } catch (e) { flash(errOf(null, e, 'skeletons.error.lock')) }
    }
    const usedLabelIds = computed(() => rows.value.map(r => r.slotLabelId).filter(Boolean))

    // ── keys: rename / add / remove / reorder ────────────────────────
    const picker = ref(null) // { for: keyId | '+' }
    const openPicker = (row) => {
      picker.value = { for: row ? keyId(row) : '+' }
      editing.value = null
    }
    const onPicked = async (leaf) => {
      const p = picker.value
      picker.value = null
      if (!p || !leaf?.id || headId.value == null) return
      try {
        const r = p.for === '+'
          ? await skeletonService.addSlots(headId.value, [{ labelId: leaf.id }])
          : await skeletonService.renameSlot(headId.value, rows.value.find(x => keyId(x) === p.for)?.slotName, leaf.id)
        if (!r.success) { flash(errOf(r, null, 'skeletons.error.changeKey')); return }
        await refresh()
      } catch (e) { flash(errOf(null, e, 'skeletons.error.changeKey')) }
    }

    const undo = ref(null)
    let undoTimer = null
    const removeKey = async (row) => {
      if (headId.value == null) return
      try {
        const r = await skeletonService.removeSlot(headId.value, row.slotName)
        if (!r.success) { flash(errOf(r, null, 'skeletons.error.removeKey')); return }
        undo.value = { labelId: row.slotLabelId, name: row.slotName }
        clearTimeout(undoTimer)
        undoTimer = setTimeout(() => { undo.value = null }, 6000)
        await refresh()
      } catch (e) { flash(errOf(null, e, 'skeletons.error.removeKey')) }
    }
    const undoRemove = async () => {
      const u = undo.value
      undo.value = null
      clearTimeout(undoTimer)
      if (!u || headId.value == null) return
      try {
        const r = await skeletonService.addSlots(headId.value, [{ labelId: u.labelId }])
        if (!r.success) { flash(errOf(r, null, 'skeletons.error.putBack')); return }
        await refresh()
      } catch (e) { flash(errOf(null, e, 'skeletons.error.putBack')) }
    }

    const dragKey = ref(null)
    const dragOver = ref(null)
    const onKeyDragStart = (row, ev) => {
      dragKey.value = keyId(row)
      try { ev.dataTransfer.setData('text/plain', row.slotName); ev.dataTransfer.effectAllowed = 'move' } catch (_) { /* fine */ }
    }
    const onKeyDragOver = (row, ev) => {
      if (dragKey.value == null || keyId(row) === dragKey.value) return
      ev.preventDefault()
      dragOver.value = keyId(row)
    }
    const onKeyDrop = async (row, ev) => {
      ev.preventDefault()
      const from = dragKey.value
      dragKey.value = null
      dragOver.value = null
      if (from == null || keyId(row) === from || !canEditKeys.value) return
      const ids = rows.value.map(keyId)
      const fi = ids.indexOf(from)
      const ti = ids.indexOf(keyId(row))
      if (fi < 0 || ti < 0) return
      ids.splice(ti, 0, ids.splice(fi, 1)[0])
      const labelIds = ids.map(id => rows.value.find(r => keyId(r) === id)?.slotLabelId).filter(Boolean)
      try {
        const r = await skeletonService.setOrder(head.value.id, labelIds)
        if (!r.success) { flash(errOf(r, null, 'skeletons.error.reorder')); return }
        await refresh()
      } catch (e) { flash(errOf(null, e, 'skeletons.error.reorder')) }
    }

    // ── cells ────────────────────────────────────────────────────────
    const editing = ref(null)
    const editText = ref('')
    const editInput = ref(null)
    // THE TYPING TRACE (docs/concepts/typing.md § 6.2 rule 10): a cell's
    // literal text is a node edit. The input mounts per edit, so each edit
    // is a fresh field; its `editing` ref is the NOTE the slot binds, only
    // when the acting entity owns it (asked once per edit, as in
    // SkeletonInstanceEditor). The save seals the stream on the exact
    // (trimmed) text it sends and names it; a cancel, and a text that turns
    // out to be a reference, drop it.
    const typing = useTypingRecorder()
    const editingNode = ref(null)
    const editField = () => (Array.isArray(editInput.value) ? editInput.value[0] : editInput.value)
    const resolveEditingNode = async (row) => {
      editingNode.value = null
      const address = typeof row.ref === 'string' && /^nodes\/[0-9a-f]{64}$/.test(row.ref) ? row.ref : null
      if (!address || !row.textValue) return
      try {
        const r = await nodeService.getByPath(address)
        if (editing.value === row.slotName && r?.success && r.node?.owner_id === auth.entityId) editingNode.value = address
      } catch (_) { /* unreadable: the text goes in as new text */ }
    }
    const dropTyping = () => {
      const stream = typing.streamOf(editField())
      if (stream) typing.drop(stream)
    }
    const beginEdit = (shown) => {
      const row = ownRows.value.find((r) => r.slotName === shown.slotName) || shown // never a translation's text
      editing.value = row.slotName
      editText.value = row.textValue || (row.ref ? `[[pathos:${row.ref}]]` : '')
      picker.value = null
      resolveEditingNode(row)
      nextTick(() => {
        const el = editField()
        el?.focus?.()
      })
    }
    const cancelEdit = () => { dropTyping(); editing.value = null; editText.value = '' }
    // true when the write landed
    const bind = async (row, value) => {
      try {
        const r = await skeletonService.setSlot(head.value.id, row.slotName, value)
        if (!r.success) { flash(errOf(r, null, 'skeletons.error.save')); return null }
        forgetTranslation(head.value.path) // it was of the text before this
        await refresh()
        return r
      } catch (e) { flash(errOf(null, e, 'skeletons.error.save')); return null }
    }
    const commitEdit = async (row) => {
      const text = String(editText.value).trim()
      const m = text.match(REF_IN_TEXT) || text.match(BARE_REF)
      if (m) {
        // a reference, not a text: nothing typed becomes a node
        dropTyping()
        editing.value = null
        await bind(row, m[1].toLowerCase())
        return
      }
      // the input unmounts with the edit: its stream is read, and sealed on
      // the exact text that is sent, while the field is still there
      const stream = typing.streamOf(editField())
      if (stream) await typing.seal(stream, text)
      editing.value = null
      const r = await bind(row, { text, ...typing.saveFields(stream) })
      if (stream && r) typing.retire(stream, r.ref || r.slot?.ref || r.node?.path || null, text)
    }
    const onCellDrop = async (row, ev) => {
      if (!rowEditable(row)) return
      let ref = ''
      try {
        const raw = ev.dataTransfer.getData('application/x-pathos-ref')
        if (raw) { const j = JSON.parse(raw); ref = j.address || j.ref || '' }
        if (!ref) {
          const t = ev.dataTransfer.getData('text/plain') || ''
          const m = t.match(REF_IN_TEXT) || t.match(BARE_REF)
          if (m) ref = m[1]
        }
      } catch (_) { /* foreign drag */ }
      if (!ref) return
      ev.preventDefault()
      await bind(row, String(ref).replace(/^pathos:/, '').toLowerCase())
    }

    // ── lists (phase 6) ──────────────────────────────────────────────
    // One read per list-cell (`GET /paths/by-hash`, forward = list order),
    // keyed by the slot; re-read after every append / splice.
    const lists = ref({})
    const listOf = (row) => {
      const key = row.slotName
      const cur = lists.value[key]
      if (!cur || cur.ref !== (row.ref || '')) {
        lists.value[key] = { loading: !!row.ref, steps: [], pathRow: null, ref: row.ref || '' }
        if (row.ref) loadList(row)
      }
      return lists.value[key]
    }
    const loadList = async (row) => {
      const key = row.slotName
      try {
        // one block; the cell's PathMini reads the rest by its "+N more" pill (2026-11-02)
        const r = await pathService.byHash(row.ref, 'forward', { limit: PATH_PREVIEW })
        const steps = (r?.steps || []).filter(st => st.link)
        lists.value[key] = { loading: false, steps, pathRow: r?.path || null, ref: row.ref || '' }
      } catch (_) {
        lists.value[key] = { loading: false, steps: [], pathRow: null, ref: row.ref || '' }
      }
    }
    // (The list's own member rendering — `memberUnfolds` / `memberKind` /
    // `memberAddress`, the LIST_UNFOLD_MAX budget and the horizontal rest-
    // at-the-newest-end scroll — moved into PathLane on 2026-09-27: the cell
    // mounts the path viewer and the lane owns those laws.)
    const listDragOver = ref(null)
    const onListDragOver = (row, ev) => { ev.preventDefault(); listDragOver.value = row.slotName }
    const refFromDrag = (ev) => {
      try {
        const raw = ev.dataTransfer.getData('application/x-pathos-ref')
        if (raw) { const j = JSON.parse(raw); return String(j.address || j.ref || '') }
        const t = ev.dataTransfer.getData('text/plain') || ''
        const m = t.match(REF_IN_TEXT) || t.match(BARE_REF)
        return m ? m[1] : ''
      } catch (_) { return '' }
    }
    const onListDrop = async (row, ev) => {
      listDragOver.value = null
      const ref = refFromDrag(ev)
      if (!ref) return
      ev.preventDefault()
      try {
        const r = await skeletonService.addSlotMember(head.value.id, row.slotName, ref.replace(/^pathos:/, '').toLowerCase())
        if (!r.success) { flash(errOf(r, null, 'skeletons.error.addToList')); return }
        delete lists.value[row.slotName]
        await refresh()
      } catch (e) { flash(errOf(null, e, 'skeletons.error.addToList')) }
    }
    const removeMember = async (row, st) => {
      try {
        const r = await skeletonService.removeSlotMember(head.value.id, row.slotName, st.link.id)
        if (!r.success) { flash(errOf(r, null, 'skeletons.error.remove')); return }
        delete lists.value[row.slotName]
        await refresh()
      } catch (e) { flash(errOf(null, e, 'skeletons.error.remove')) }
    }

    // ── nesting ──────────────────────────────────────────────────────
    const expanded = ref([])
    const expand = (r) => { if (!expanded.value.includes(r)) expanded.value.push(r) }
    const visitedNext = computed(() =>
      head.value.path ? [...props.visited, head.value.path] : props.visited
    )

    return {
      loading,
      failed,
      addressOf,
      error,
      head,
      rows,
      isGithubPr,
      isChromeHistory,
      profileOf,
      canEditKeys,
      canEditCells,
      lockOf,
      chainOf,
      rowEditable,
      lockGlyph,
      keyLockTitle,
      lockMark,
      cycleLock,
      axis,
      flipAxis,
      matrix,
      keyId,
      keyStyle,
      keyTitle,
      axisTitle,
      slotWord,
      usedLabelIds,
      picker,
      openPicker,
      onPicked,
      undo,
      removeKey,
      undoRemove,
      dragOver,
      onKeyDragStart,
      onKeyDragOver,
      onKeyDrop,
      editing,
      editText,
      editInput,
      editingNode,
      beginEdit,
      cancelEdit,
      commitEdit,
      onCellDrop,
      expanded,
      expand,
      visitedNext,
      nestMax,
      listOf,
      isListRow,
      rowColWidths,
      listDragOver,
      onListDragOver,
      onListDrop,
      removeMember
    }
  }
})
</script>

<style lang="scss" scoped>
.skel-table__loading {
  padding: 6px 0;
}

.skel-table {
  // The dial set — hosts re-tone the whole grid by WRITING these on any
  // ancestor (NodeMini's dial pattern at grid scale). CONSUMED with
  // fallbacks, never self-defined. Defaults = THE SKELETON FAMILY'S BROWN
  // LADDER since 2026-09-21 PM6 (`--skeleton-*` in _tokens.scss: coat
  // brown-1, keys brown-2, rules brown-3/-4, hover brown-6, ink brown-8) —
  // the flyout grey family (grey-3 / grey-4 / grey-5 / teal-12) before.
  --st-rule: var(--skel-table-rule, var(--skeleton-rule));
  --st-ink-mute: var(--skel-table-ink-mute, var(--skeleton-ink-mute));
  --st-ink: var(--skel-table-ink, var(--skeleton-ink));
  --st-hover: var(--skel-table-hover, var(--skeleton-hover));

  position: relative;
  background: var(--skel-table-coat, var(--skeleton-coat));
  border: 1px solid var(--st-rule);
  border-radius: 6px;
  overflow: visible;

  // the corner cells' radius = the frame's, less its 1px rim
  --st-corner: 5px;

  &.is-nested {
    border-radius: 4px;
    background: rgba(255, 255, 255, 0.35);
    --st-corner: 3px;
  }
}

// ── THE CORNER CELLS (2026-11-15, user ask: "no square corners over the
// rounded borders"). The frame is rounded but stays `overflow: visible`
// (the key picker hangs out of it), so a painted key cell at a corner used
// to draw its square corner OVER the frame's round one — and a collapsed
// table ignores `border-radius` on cells. Each of the four corner cells
// clips its OWN outer corner instead: a clip-path that rounds that one
// corner and runs far past the other three sides, so nothing anchored in
// the cell (a picker, a tool) is ever cut.
.skel-table__grid > tbody > tr:first-child > :first-child { clip-path: inset(0 -100vw -100vh 0 round var(--st-corner) 0 0 0); }
.skel-table__grid > tbody > tr:first-child > :last-child { clip-path: inset(0 0 -100vh -100vw round 0 var(--st-corner) 0 0); }
.skel-table__grid > tbody > tr:last-child > :first-child { clip-path: inset(-100vh -100vw 0 0 round 0 0 0 var(--st-corner)); }
.skel-table__grid > tbody > tr:last-child > :last-child { clip-path: inset(-100vh 0 0 -100vw round 0 0 var(--st-corner) 0); }

.skel-table__error {
  padding: 2px 6px;
  font-size: 0.7em;
  color: var(--coral-deep, #c05a4e);
}

.skel-table__grid {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

// The record's split: keys take a third, cells the rest.
.skel-table__col-key { width: 34%; }
.skel-table__col-cell { width: 66%; }

.skel-table__c {
  padding: 3px 6px;
  vertical-align: top;
  border-bottom: 1px solid var(--st-rule);
  position: relative;
  min-width: 0;
  text-align: left;
}
.skel-table__line:last-child .skel-table__c { border-bottom: none; }
// Across the top row the keys sit on a rule and the cells split by
// vertical hairlines instead.
.is-row .skel-table__c + .skel-table__c { border-left: 1px solid var(--st-rule); }
.is-row .skel-table__line--keys .skel-table__c { border-bottom: 1px solid var(--skel-table-rule-strong, var(--skeleton-rule-strong)); }

// ── THE KEYS — the label axis, drawn as an axis ─────────────────────
.skel-table__key {
  background: var(--skel-table-key-coat, var(--skeleton-key-coat));
  // The kind constraint colours the key's leading rule (transparent when
  // the key takes anything).
  box-shadow: inset 3px 0 0 var(--skel-table-kind, transparent);
  font-weight: 600;

  &.is-dragover { outline: 2px dashed var(--st-hover); outline-offset: -2px; }
}
.is-col .skel-table__key { border-right: 1px solid var(--st-rule); }

// THE KEY CHIP (2026-09-27): the stock nano pill, unrestyled — a host
// bounds the chip's WRAPPER, never its hash (the chip family's PM4 law);
// here the cell is the wrapper, so the pill may take the cell's width and
// its elastic hash slot (the key's NAME) ellipsises at the cell's edge.
.skel-table__key-chip {
  max-width: 100%;
  vertical-align: middle;
}

.skel-table__key-tools {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  margin-left: 4px;
  vertical-align: middle;
  opacity: 0.55;
  .skel-table__key:hover & { opacity: 1; }
}

.skel-table__key-x,
.skel-table__key-rename,
.skel-table__unfold,
.skel-table__nest-unbind,
.skel-table__picker-x,
.skel-table__axis,
.skel-table__undo,
.skel-table__ghost-btn {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 0 2px;
  border: none;
  background: none;
  color: var(--st-ink-mute);
  cursor: pointer;
  font: inherit;
  &:hover { color: var(--st-hover); }
}
.skel-table__key-x:hover { color: var(--coral-deep, #c05a4e); }

.skel-table__key--ghost,
.skel-table__cell--ghost {
  background: repeating-linear-gradient(135deg, transparent 0 6px, rgba(0, 0, 0, 0.03) 6px 12px);
}
.skel-table__ghost-btn {
  font-size: 0.66em;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  font-weight: 700;
}

// ── THE CELLS — the content axis ────────────────────────────────────
.skel-table__cell {
  font-size: 0.78em;
  color: var(--st-ink);
  word-break: break-word;
  &:hover { background: rgba(255, 255, 255, 0.35); }
}

.skel-table__text { white-space: pre-wrap; }
.skel-table__md { min-width: 0; }
.skel-table__empty { font-style: italic; color: var(--st-ink-mute); }
.skel-table__text.is-editable,
.skel-table__empty.is-editable {
  cursor: pointer;
  &:hover { box-shadow: inset 0 -1px 0 var(--st-hover); }
}
.skel-table__refcell,
.skel-table__strip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  max-width: 100%;
}

// ── THE FIELD LOCKS (slot locks, 2026-09-27) ─────────────────────────
// The cell's mark: a 9px lock on a LOCKED cell, the pioneer's gold bead on
// a CHAINED one (`--verdict-chained`, the one source with the chips'
// lights), red when the chain is contradicted, hollow while unbound.
.skel-table__lock {
  display: inline-flex;
  align-items: center;
  margin-left: 4px;
  vertical-align: middle;
  color: var(--st-ink-mute);
  &.is-locked { opacity: 0.7; }
}
.skel-table__bead {
  display: inline-block;
  box-sizing: border-box;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  border: 1px solid var(--verdict-chained-rim, #a67c00);
  background: var(--verdict-chained, #d5a72a);
  box-shadow: var(--verdict-chained-glow, none);
  .chain-violated & {
    background: #a03d3d;
    border-color: #a03d3d;
    box-shadow: 0 0 0 2px rgba(160, 61, 61, 0.25);
  }
  .chain-unbound &,
  .chain-unresolved & {
    background: transparent;
    box-shadow: none;
  }
}
// The key's declaration: a still mark on an instance, a cycling tool on
// the head (unlocked → locked → chained). The chained glyph is inked in
// the bead's gold so the key and its cell say the same thing.
.skel-table__key-lock {
  display: inline-flex;
  align-items: center;
  margin-left: 3px;
  padding: 0 1px;
  border: none;
  background: none;
  color: var(--st-ink-mute);
  vertical-align: middle;
  font: inherit;
  &.is-chained { color: var(--verdict-chained-rim, #a67c00); }
  &:not(.is-static) { cursor: pointer; opacity: 0.55; }
  &:not(.is-static):hover { opacity: 1; color: var(--st-hover); }
  &.is-static { opacity: 0.75; }
}
.skel-table__nest {
  position: relative;
  margin: 1px 0;
  .skel-table__nest-unbind { position: absolute; top: 2px; right: 2px; opacity: 0.5; }
  &:hover .skel-table__nest-unbind { opacity: 1; }
}

.skel-table__none {
  padding: 8px;
  font-size: 0.74em;
  font-style: italic;
  color: var(--st-ink-mute);
}

// ── lists (phase 6) ──────────────────────────────────────────────────
// A paths-kind cell is a wrapper around the PATH VIEWER since 2026-09-27
// (PathMini — its lane lays the members along its own axis and scrolls
// them; the member rows, the named strips and the horizontal row-scroll
// this block drew 2026-09-01 → 09-27 are the lane's now). What stays here
// is the drop zone, its two lines, and the dragover ring.
.skel-table__list {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
  border-radius: 4px;
  &.is-dragover { outline: 2px dashed var(--st-hover); outline-offset: 1px; }
  // the viewer's lane caps itself at 360px on a page; in a cell the grid's
  // own scroll bounds it, so the cap comes off
  :deep(.path-mini) { --path-mini-max-h: none; }
}
.skel-table__list-line { font-size: 0.9em; }
.is-horizontal .skel-table__list { max-width: 100%; }
.is-horizontal .skel-table__list-line { flex: 0 0 auto; }
.skel-table__list-drop {
  font-size: 0.8em;
  font-style: italic;
  color: var(--st-ink-mute);
  border: 1px dashed var(--st-rule);
  border-radius: 4px;
  padding: 2px 6px;
  margin: 4px 6px 2px;
  text-align: center;
  opacity: 0.7;
  .skel-table__list:hover & { opacity: 1; }
}

// ── the corner ───────────────────────────────────────────────────────
.skel-table__corner {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 2px 6px;
  border-top: 1px solid var(--st-rule);
  font-size: 0.62em;
  color: var(--st-ink-mute);
}
.skel-table__axis .mono { font-size: 1em; letter-spacing: 0.06em; text-transform: uppercase; }
.skel-table__count { margin-left: auto; }
.skel-table__undo { color: var(--coral-deep, #c05a4e); font-size: 1em; }

// ── editors + popovers, in the same grey family ─────────────────────
.skel-table__edit {
  display: flex;
  align-items: center;
  gap: 4px;
}
.skel-table__input {
  flex: 1 1 auto;
  min-width: 0;
  height: 22px;
  padding: 0 6px;
  border: 1px solid var(--skel-table-rule-strong, var(--skeleton-rule-strong));
  border-radius: 4px;
  background: #fff;
  font-size: 0.9em;
  color: var(--st-ink);
  outline: none;
  &:focus { border-color: var(--st-hover); }
}
.skel-table__ok,
.skel-table__cancel {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border: 1px solid var(--skel-table-rule-strong, var(--skeleton-rule-strong));
  border-radius: 4px;
  background: #fff;
  color: var(--st-ink-mute);
  cursor: pointer;
  font-size: 0.8em;
  flex-shrink: 0;
  &:hover { color: var(--st-ink); border-color: var(--st-ink-mute); }
}
.skel-table__ok:hover { color: #2e8b57; border-color: #2e8b57; }
.skel-table__cancel:hover { color: var(--coral-deep); border-color: var(--coral-deep); }

.skel-table__picker {
  position: absolute;
  z-index: 5;
  left: 0;
  top: 100%;
  min-width: 240px;
  max-width: 360px;
  padding: 6px;
  border: 1px solid var(--skel-table-rule-strong, var(--skeleton-rule-strong));
  border-radius: 6px;
  background: #fff;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.18);
  font-weight: 400;
  text-transform: none;
  letter-spacing: 0;
}
.skel-table__picker-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  margin-bottom: 4px;
  font-size: 0.66em;
  color: var(--st-ink-mute);
  b { color: var(--st-ink); }
}
</style>
