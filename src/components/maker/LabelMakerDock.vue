<template>
  <!-- Minimized state renders as a minitab inside NavigationBar's footer
       strip — the dock itself only exists while expanded. -->
  <transition name="dock-slide">
    <section data-obs="dock.label-maker"
      v-if="store.isOpen && !store.isMinimized"
      class="label-dock dock-window dock-window--creation"
      :class="[windows.winSizeClass('labelMaker'), { 'is-max': store.isMaximized }]"
      :data-dock-key="'labelMaker'"
      :style="{ zIndex: windows.zOf('labelMaker'), '--dock-right': windows.dockRight + 'px', '--trail-shift': windows.trailShiftOf('labelMaker') + 'px', '--dock-seat': 'var(--seat-labelMaker)', ...windows.winDragStyle('labelMaker') }"
    >
      <!-- ── Thin header: title left, Mac-style traffic lights right ── -->
      <header class="dock-bar">
        <!-- THE NAME IS A PLATE (2026-09-04) — the maker's and the uploader's
             device: glyph + name in one hairline box, so the window states
             itself the way the feed's post cards do. -->
        <span class="dock-bar__plate">
          <q-icon name="label" size="13px" class="dock-bar__icon" />
          <span class="dock-bar__title nasalization" :title="$t('maker.labelDock.title')">{{ $t('maker.labelDock.title') }}</span>
        </span>
        <span class="dock-bar__meta mono">
          {{ selected ? selected.name : $t('maker.labelDock.workshop') }}
        </span>
        <q-space />
        <div class="traffic">
          <button data-obs="dock.label-maker.close" type="button" class="traffic__dot traffic__dot--red"
            :title="$t('common.action.close')" @click="store.close()">
            <q-icon name="close" />
          </button>
          <button data-obs="dock.label-maker.minimize" type="button" class="traffic__dot traffic__dot--yellow"
            :title="$t('common.window.minimize')" @click="store.minimize()">
            <q-icon name="remove" />
          </button>
          <button data-obs="dock.label-maker.maximize" type="button" class="traffic__dot traffic__dot--green"
            :title="store.isMaximized ? $t('common.window.restoreSize') : $t('common.window.maximize')"
            @click="store.toggleMaximize()">
            <q-icon :name="store.isMaximized ? 'close_fullscreen' : 'open_in_full'" />
          </button>
        </div>
      </header>

      <!-- The band under the header (2026-09-26, user ask): the dashboard
           window's slim frieze in this window's tones — plate = the family's
           darkest rung via `--dock-frieze` (set below), wave = the platform's
           cream. This window has no tab strip, so the band sits between the
           bar and the body. Recipe: `.dock-window__frieze`,
           `_components.scss`. -->
      <FriezeChecker :rows="2" class="dock-window__frieze" />

      <div class="dock-body">
        <!-- ── LEFT: the recursive tree browser / search. Appendable:
             every unraveled layer ends with an add row — inline create on
             owned layers, suggest/fork hand-off on foreign ones. ── -->
        <section class="label-dock__tree">
          <div class="dock-section-label">{{ $t('maker.labelDock.browse') }}</div>
          <LabelTreeMini
            :selected-id="selected?.id || null"
            :refresh-key="refreshKey"
            appendable
            @select="onSelect"
            @created="onCreated"
            @append-foreign="onSuggestTarget"
          />
        </section>

        <!-- ── RIGHT: action panel for the selection ── -->
        <aside class="label-dock__panel">
          <!-- Nothing selected: plant a new root -->
          <template v-if="!selected">
            <div class="dock-section-label">{{ $t('maker.labelDock.newRoot') }}</div>
            <p class="label-dock__hint">
              {{ $t('maker.labelDock.newRootHint') }}
            </p>
            <LabelMiniMaker :parent="null" @created="onCreated" />
          </template>

          <template v-else>
            <!-- Identity: chain breadcrumb + badges -->
            <div class="label-dock__ident">
              <div class="label-dock__chain">
                <template v-for="(c, i) in chain" :key="c.id">
                  <span v-if="i > 0" class="label-dock__chain-sep">›</span>
                  <button type="button" class="label-dock__chain-link mono"
                    :class="{ 'is-current': c.id === selected.id }"
                    @click="selectById(c)">{{ c.name }}</button>
                </template>
              </div>
              <div class="label-dock__badges">
                <span v-if="selected.system_label" class="ltm-badge ltm-badge--sys">{{ $t('maker.labelDock.system') }}</span>
                <span v-else-if="isMine" class="ltm-badge ltm-badge--mine">{{ $t('maker.labelDock.yours') }}</span>
                <span v-else class="ltm-badge">{{ $t('maker.labelDock.entity', { id: selected.owner_id }) }}</span>
                <router-link class="label-dock__open" :to="`/labels/${selected.id}`">
                  {{ $t('maker.labelDock.openViewer') }} <q-icon name="north_east" size="10px" />
                </router-link>
              </div>
            </div>

            <!-- Action strip -->
            <div class="label-dock__actions">
              <button type="button" class="label-act" :class="{ 'is-on': mode === 'child' }"
                :title="$t('maker.labelDock.childTip')"
                @click="setMode('child')">
                <q-icon name="subdirectory_arrow_right" size="14px" /> {{ $t('maker.labelDock.child') }}
                </button>
              <button type="button" class="label-act" :class="{ 'is-on': mode === 'sibling' }"
                :title="$t('maker.labelDock.brotherTip')"
                @click="setMode('sibling')">
                <q-icon name="account_tree" size="14px" /> {{ $t('maker.labelDock.brother') }}
                </button>
              <button type="button" class="label-act" :class="{ 'is-on': mode === 'rename' }"
                :disabled="!canEdit" :title="$t('maker.labelDock.renameTip')"
                @click="setMode('rename')">
                <q-icon name="drive_file_rename_outline" size="14px" /> {{ $t('maker.labelDock.rename') }}
                </button>
              <button type="button" class="label-act" :class="{ 'is-on': mode === 'move' }"
                :disabled="!canEdit" :title="$t('maker.labelDock.moveTip')"
                @click="setMode('move')">
                <q-icon name="move_up" size="14px" /> {{ $t('maker.labelDock.move') }}
                </button>
              <button v-if="!isMine" type="button" class="label-act"
                :class="{ 'is-on': mode === 'suggest' }"
                :title="$t('maker.labelDock.suggestTip')"
                @click="setMode('suggest')">
                <q-icon name="how_to_vote" size="14px" /> {{ $t('maker.labelDock.suggest') }}
                </button>
              <button type="button" class="label-act label-act--fork"
                :title="$t('maker.labelDock.forkTip')"
                @click="forkTree">
                <q-spinner v-if="forking" size="12px" />
                <q-icon v-else name="call_split" size="14px" /> {{ $t('maker.labelDock.fork') }}
                </button>
              <button v-if="canEdit" type="button" class="label-act label-act--delete"
                :class="{ 'is-danger': mode === 'delete' }"
                :title="$t('maker.labelDock.removeTip')"
                @click="setMode('delete')">
                <q-icon name="delete_forever" size="14px" /> {{ $t('maker.labelDock.remove') }}
                </button>
            </div>

            <!-- ── Mode panels ── -->
            <div v-if="mode === 'child'" class="label-dock__mode">
              <LabelMiniMaker :parent="selected" can-suggest
                @created="onCreated" @forked="onForked" @suggest="onSuggestTarget" />
            </div>

            <div v-else-if="mode === 'sibling'" class="label-dock__mode">
              <LabelMiniMaker
                :key="'sib-' + selected.id"
                :parent="parentOfSelected"
                can-suggest
                @created="onCreated"
                @forked="onForked"
                @suggest="onSuggestTarget"
              />
            </div>

            <div v-else-if="mode === 'suggest'" class="label-dock__mode">
              <div class="dock-section-label">{{ $t('maker.labelDock.suggestHead', { name: selected.name }) }}</div>
              <p class="label-dock__hint">
                {{ $t('maker.labelDock.suggestHint') }}
              </p>
              <q-input
                v-model="suggestName" :dark="false" outlined dense autofocus
                :label="$t('maker.labelDock.labelName')"
                @keydown.enter.prevent="sendSuggestion"
              />
              <q-input
                v-model="suggestMsg" :dark="false" outlined dense autogrow
                type="textarea" :label="$t('maker.labelDock.suggestMessage')"
              />
              <div class="label-dock__mode-actions">
                <q-btn flat dense no-caps size="sm" icon="call_split" :label="$t('maker.labelDock.forkInstead')"
                  :loading="forking" @click="forkTree" />
                <q-space />
                <q-btn data-obs="dock.label-maker.suggest" unelevated dense no-caps size="sm" color="primary" icon="how_to_vote"
                  :label="$t('maker.labelDock.sendSuggestion')" :loading="busy" :disable="!suggestName.trim()"
                  @click="sendSuggestion" />
              </div>
            </div>

            <div v-else-if="mode === 'delete'" class="label-dock__mode label-dock__mode--danger">
              <div class="dock-section-label">{{ $t('maker.labelDock.removeHead') }}</div>
              <p class="label-dock__hint">
                <i18n-t keypath="maker.labelDock.removeHint" scope="global">
                  <template #name><b>'{{ selected.name }}'</b></template>
                </i18n-t>
              </p>
              <div class="label-dock__mode-actions">
                <q-space />
                <q-btn unelevated dense no-caps size="sm" color="negative" icon="delete_forever"
                  :label="$t('maker.labelDock.removeConfirm', { name: selected.name })" :loading="busy"
                  @click="deleteBranch" />
              </div>
            </div>

            <div v-else-if="mode === 'rename'" class="label-dock__mode">
              <q-input
                v-model="renameText" :dark="false" outlined dense autofocus
                :label="$t('maker.labelDock.newName')"
                @keydown.enter.prevent="rename"
              />
              <div class="label-dock__mode-actions">
                <q-space />
                <q-btn unelevated dense no-caps size="sm" color="primary"
                  :label="$t('common.action.rename')" :loading="busy" :disable="!renameText.trim()"
                  @click="rename" />
              </div>
            </div>

            <div v-else-if="mode === 'move'" class="label-dock__mode label-dock__mode--move">
              <div class="dock-section-label">{{ $t('maker.labelDock.moveHead') }}</div>
              <LabelTreeMini
                class="label-dock__move-tree"
                :placeholder="$t('maker.labelDock.movePlaceholder')"
                :selected-id="moveTarget?.id || null"
                :refresh-key="refreshKey"
                @select="moveTarget = $event"
              />
              <div class="label-dock__mode-actions">
                <q-btn flat dense no-caps size="sm" icon="south_west" :label="$t('maker.labelDock.detach')"
                  :loading="busy" @click="reparent(null)" />
                <q-space />
                <q-btn unelevated dense no-caps size="sm" color="primary" icon="move_up"
                  :label="moveTarget ? $t('maker.labelDock.moveUnder', { name: moveTarget.name }) : $t('maker.labelDock.moveConfirm')"
                  :loading="busy" :disable="!moveTarget"
                  @click="reparent(moveTarget)" />
              </div>
            </div>

            <p v-else class="label-dock__hint">
              <template v-if="isMine">
                {{ $t('maker.labelDock.mineHint') }}
              </template>
              <template v-else>
                <i18n-t keypath="maker.labelDock.foreignHint" scope="global">
                  <template #suggest><b>{{ $t('maker.labelDock.foreignSuggest') }}</b></template>
                  <template #fork><b>{{ $t('maker.labelDock.foreignFork') }}</b></template>
                </i18n-t>
              </template>
            </p>

          </template>

          <!-- Flashes render regardless of selection — a branch delete
               clears the selection but its confirmation must still show. -->
          <span v-if="errorMsg" class="label-dock__msg text-negative">{{ errorMsg }}</span>
          <span v-if="successMsg" class="label-dock__msg text-positive">{{ successMsg }}</span>
        </aside>
      </div>
    </section>
  </transition>
</template>

<script>
import { defineComponent, ref, computed, watch } from 'vue'
import { useLabelMakerStore } from 'src/stores/labelMaker'
import { useWindowsStore } from 'src/stores/windows'
import { useAuthStore } from 'src/stores/auth'
import { labelService } from 'src/services/label.service'
import { useNavStore } from 'src/stores/navigation'
import { errorText, t } from 'src/i18n'
import FriezeChecker from 'src/components/layout/FriezeChecker.vue'
import LabelTreeMini from 'src/components/labels/LabelTreeMini.vue'
import LabelMiniMaker from 'src/components/labels/LabelMiniMaker.vue'

// The label maker dock — sibling of the maker/uploader/schema-builder docks.
// End-to-end vocabulary work: browse/search the forest (left), then act on
// the selection (right): child/brother appends, rename, re-hang, fork.
export default defineComponent({
  name: 'LabelMakerDock',
  components: { FriezeChecker, LabelTreeMini, LabelMiniMaker },

  setup () {
    const store = useLabelMakerStore()
    const windows = useWindowsStore()
    const auth = useAuthStore()

    const selected = computed(() => store.selected)
    const isMine = computed(() =>
      !!selected.value && selected.value.owner_id === auth.user?.id)
    const canEdit = computed(() => isMine.value && !selected.value?.system_label)

    const refreshKey = ref(0)
    const mode = ref('info')
    const busy = ref(false)
    const forking = ref(false)
    const errorMsg = ref('')
    const successMsg = ref('')
    let flashTimer = null
    const flash = (ok, err) => {
      successMsg.value = ok || ''
      errorMsg.value = err || ''
      clearTimeout(flashTimer)
      flashTimer = setTimeout(() => { successMsg.value = ''; errorMsg.value = '' }, 3500)
    }

    // Ancestry chain of the selection ([root, …, selected]) — feeds the
    // breadcrumb and gives 'brother' its parent target.
    const chain = ref([])
    const parentOfSelected = computed(() =>
      chain.value.length > 1 ? chain.value[chain.value.length - 2] : null)

    const loadChain = async () => {
      chain.value = []
      if (!selected.value) return
      try {
        const r = await labelService.getChain(selected.value.id)
        if (r.success) chain.value = r.chain
      } catch (_) { /* breadcrumb stays empty */ }
    }
    watch(selected, loadChain, { immediate: true })

    const onSelect = (label) => {
      store.select(label)
      mode.value = 'info'
    }
    const selectById = async (labelRow) => {
      // Chain rows are lean — refetch the full row so owner checks hold.
      try {
        const r = await labelService.get(labelRow.id)
        if (r.success) onSelect(r.label)
      } catch (_) { onSelect(labelRow) }
    }

    const renameText = ref('')
    const moveTarget = ref(null)
    const suggestName = ref('')
    const suggestMsg = ref('')
    const setMode = (m) => {
      mode.value = mode.value === m ? 'info' : m
      if (mode.value === 'rename') renameText.value = selected.value?.name || ''
      if (mode.value === 'move') moveTarget.value = null
      if (mode.value === 'suggest') { suggestName.value = ''; suggestMsg.value = '' }
    }

    // A foreign layer's add row (or a mini-maker's 'Suggest to owner') —
    // focus that parent and open the suggestion panel on it.
    const onSuggestTarget = (parentLabel) => {
      store.select(parentLabel)
      mode.value = 'suggest'
      suggestName.value = ''
      suggestMsg.value = ''
    }

    const bump = () => { refreshKey.value++ }

    const onCreated = (label) => {
      flash(t('maker.labelDock.created', { name: label.name }))
      // THE SUB-STACK (2026-09-06 PM): every write this workshop makes is
      // an act in the stop you stand in — created / forked / suggested /
      // deleted / renamed / re-hung, each targeting the label it touched.
      try {
        useNavStore().recordAction('LABEL_CREATE', { targetType: 'label', targetId: label?.id ?? null, targetLabel: label?.name || 'label', targetPath: label?.path || null })
      } catch (_) { /* a label write must never fail because its log did */ }
      store.select(label)
      mode.value = 'info'
      bump()
    }

    // A mini-maker fork (from the child/brother flows) — focus the copy:
    // the maker IS the editor, so the forked tree opens ready to grow.
    const onForked = (forkRoot) => {
      flash(t('maker.labelDock.forkedInto', { name: forkRoot.name }))
      try {
        useNavStore().recordAction('LABEL_FORK', { targetType: 'label', targetId: forkRoot?.id ?? null, targetLabel: forkRoot?.name || 'label', targetPath: forkRoot?.path || null })
      } catch (_) { /* a label write must never fail because its log did */ }
      store.select(forkRoot)
      mode.value = 'info'
      bump()
    }

    const sendSuggestion = async () => {
      if (!suggestName.value.trim()) return
      busy.value = true
      try {
        const r = await labelService.suggest(selected.value.id, {
          name: suggestName.value.trim(),
          message: suggestMsg.value.trim() || undefined
        })
        if (r.success) {
          flash(t('maker.labelDock.suggested', { name: selected.value.name }))
          try {
            useNavStore().recordAction('LABEL_SUGGEST', { targetType: 'label', targetId: selected.value?.id ?? null, targetLabel: suggestName.value.trim() || 'label', targetPath: selected.value?.path || null })
          } catch (_) { /* a label write must never fail because its log did */ }
          mode.value = 'info'
        } else flash('', errorText(r, { fallback: t('maker.labelDock.suggestFailed') }))
      } catch (e) {
        flash('', errorText(e, { fallback: t('maker.labelDock.suggestFailed') }))
      } finally { busy.value = false }
    }

    const deleteBranch = async () => {
      busy.value = true
      try {
        const r = await labelService.remove(selected.value.id)
        if (r.success) {
          flash(t('maker.labelDock.removed', { name: r.root.name, count: r.deleted }, r.deleted))
          try {
            useNavStore().recordAction('LABEL_DELETE', { targetType: 'label', targetId: null, targetLabel: r.root?.name || 'label', targetPath: null })
          } catch (_) { /* a label write must never fail because its log did */ }
          store.select(null)
          mode.value = 'info'
          bump()
        } else flash('', errorText(r, { fallback: t('maker.labelDock.removeFailed') }))
      } catch (e) {
        flash('', errorText(e, { fallback: t('maker.labelDock.removeFailed') }))
      } finally { busy.value = false }
    }

    const rename = async () => {
      busy.value = true
      try {
        const r = await labelService.update(selected.value.id, { name: renameText.value.trim() })
        if (r.success) {
          try {
            useNavStore().recordAction('LABEL_RENAME', { targetType: 'label', targetId: selected.value?.id ?? null, targetLabel: renameText.value.trim(), targetPath: selected.value?.path || null })
          } catch (_) { /* a label write must never fail because its log did */ }
          store.select({ ...selected.value, name: renameText.value.trim() })
          flash(t('maker.labelDock.renamed'))
          mode.value = 'info'
          bump()
        } else flash('', errorText(r, { fallback: t('maker.labelDock.renameFailed') }))
      } catch (e) {
        flash('', errorText(e, { fallback: t('maker.labelDock.renameFailed') }))
      } finally { busy.value = false }
    }

    const reparent = async (target) => {
      busy.value = true
      try {
        const r = await labelService.update(selected.value.id, { ancestorId: target ? target.id : null })
        if (r.success) {
          flash(target ? t('maker.labelDock.movedUnder', { name: target.name }) : t('maker.labelDock.detached'))
          try {
            useNavStore().recordAction('LABEL_MOVE', { targetType: 'label', targetId: selected.value?.id ?? null, targetLabel: selected.value?.name || 'label', targetPath: selected.value?.path || null })
          } catch (_) { /* a label write must never fail because its log did */ }
          mode.value = 'info'
          bump()
          loadChain()
        } else flash('', errorText(r, { fallback: t('maker.labelDock.moveFailed') }))
      } catch (e) {
        flash('', errorText(e, { fallback: t('maker.labelDock.moveFailed') }))
      } finally { busy.value = false }
    }

    const forkTree = async () => {
      forking.value = true
      try {
        const r = await labelService.fork(selected.value.id)
        if (r.success) {
          try {
            useNavStore().recordAction('LABEL_FORK', {
              targetType: 'label',
              targetId: r.label?.id ?? null,
              targetLabel: r.label?.name || 'label',
              targetPath: r.label?.path || null
            })
          } catch (_) { /* the fork stands whether or not the log does */ }
          flash(t('maker.labelDock.forked', { count: r.count }, r.count))
          store.select(r.label)
          mode.value = 'info'
          bump()
        } else flash('', errorText(r, { fallback: t('maker.labelDock.forkFailed') }))
      } catch (e) {
        flash('', errorText(e, { fallback: t('maker.labelDock.forkFailed') }))
      } finally { forking.value = false }
    }

    return {
      store,
      windows,
      selected,
      isMine,
      canEdit,
      refreshKey,
      mode,
      busy,
      forking,
      errorMsg,
      successMsg,
      chain,
      parentOfSelected,
      renameText,
      moveTarget,
      suggestName,
      suggestMsg,
      onSelect,
      selectById,
      setMode,
      onSuggestTarget,
      onCreated,
      onForked,
      sendSuggestion,
      deleteBranch,
      rename,
      reparent,
      forkTree
    }
  }
})
</script>

<style lang="scss" scoped>
// Shell, header bar, traffic lights come from the shared .dock-window
// chrome in src/css/_components.scss; the footprint comes from
// .dock-window--creation there (so does maximize and the narrow-screen
// fallback). The window's body layout and its COLORWAY live here.

// ── THE WINDOW'S COAT AND DIALS (2026-09-04, user ask: the label maker
// window gets "overtones all over" the way the uploader wears teal, "but
// in quasar purple") ──
//
// UploaderDock's block verbatim, one family over at the SAME four indices —
// 50/300/500/700 (`_tokens.scss` § THE LABELS WINDOW'S THREE). Same five
// `--dock-*` dials, same one-contrast-everywhere rule.
//
// ── ⚠ THE FAMILY TURNED 2026-09-05, one day old (user ask: "for labels, we
// wanna go deep-purple instead of purple"). It is the ONLY one of that day's
// four window repaints where the index law survived: deep-purple carries ink
// at its Material 500 exactly as purple did, so every dial below reads the
// rung it read yesterday and nothing but the hex moved. The window came out a
// half-step stronger for it — 6.64:1 on the coat against 5.60:1 — which is
// what "deep" bought and the whole of what it bought. The purple family was
// retired from `_tokens.scss` the same hour: this window was its only wearer,
// for one day. ⚠ Note the uploader is no longer teal either (it is lime), so
// the "verbatim, one family over" above is a lineage, not a description of
// two windows you can compare on screen today. ──
//
// ⚠ `--dock-coat` here is the THIRD sanctioned break in the one-plaque law
// — `fsck --static`'s `dock-coat` witness knows this file by name
// (`LabelMakerDock.vue` → `--labels-coat`), as it knows the maker's and
// the uploader's. Same two standing rules: the value is a background LAYER
// LIST legal only in a `background:` shorthand, and a fourth window
// wanting its own sheet gets added to the witness on purpose.
//
// The tree on the left and the mini-makers are SHARED components
// (LabelTreeMini / LabelTreeMiniNode / LabelMiniMaker also mount inside
// the schema builder's LabelFieldPicker). They read ONE dial pair,
// `--ltm-accent` / `--ltm-accent-rgb`, with the shared chrome's `#00829c`
// as the fallback — so turning the pair here re-tones the forest inside
// this window and nowhere else. Same mechanism as MakerHeader's
// `--maker-*` dials under the uploader. `--q-primary` repaints the Quasar
// buttons (`color="primary"`), spinners and field focus rings inside;
// `--q-secondary` is the mini-maker's "Fork … tree" button (the shared
// chrome's teal `secondary`), which here takes the DEEP step so primary
// and secondary stand side by side as two steps of one hue.
.label-dock {
  --dock-coat: var(--labels-coat);
  // (`--dock-glow` stood here 2026-09-05 → 09-07: the open-window light, this
  // family's Material 200 feeding three shadow layers on the shared footprint.
  // Retired by the user's ask for "a thin grey shadow instead" — the cast is
  // one grey layer on `.dock-window--creation` now and no window sets a tone
  // for it, so every tone in this colorway is a rung of the ladder again. The
  // chip's lit glyph on the bar kept its own `--chip-glow`.)
  --dock-rule: var(--labels-contrast);
  // ⚠ THE FAMILY MOVED ON 2026-09-07 (user ask: "labels -> red") — the levels named here
  // are red's now; the dials above them follow in `_tokens.scss`.
  --dock-rule-strong: var(--red-9);
  --dock-ink: var(--labels-contrast);
  --dock-ink-mute: var(--red-4);
  --dock-well: var(--red-1);
  // The band under the header's PLATE (2026-09-26): the family's darkest
  // rung, Material 900. The wave is the platform's cream, stated once on
  // `.dock-window__frieze` in `_components.scss` — not a per-window dial.
  --dock-frieze: var(--red-10);
  --ltm-accent: var(--labels-contrast);
  --ltm-accent-rgb: var(--red-7-rgb);
  --q-primary: var(--labels-contrast);
  --q-secondary: var(--red-9);
}

// ── THE HEADER PLATE — the maker's `.dock-bar__plate`, dial for dial, in
// this window's contrast. Stated at the window, never on the shared
// `.dock-bar`; its rim is SOLID because up here the plate is the window's
// one NAME. ──
.dock-bar__plate {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 8px;
  border: 1px solid var(--labels-contrast);
  border-radius: 4px;
  background: rgba(var(--ink-rgb), 0.04);
  transition: background 0.12s, border-color 0.12s;

  .dock-bar__icon { color: var(--labels-contrast); opacity: 0.85; }
  .dock-bar__title { color: var(--labels-contrast); }
}

.dock-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(280px, 340px);
  gap: 12px;
  flex: 1;
  min-height: 0;
  padding: 12px 14px;
}

.dock-section-label {
  font-size: 0.7em;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--labels-contrast);
  font-family: var(--font-mono);
}

.label-dock__tree {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  min-height: 0;

  :deep(.ltm) { flex: 1; min-height: 0; }
  :deep(.ltm__body) { max-height: none; }
}

.label-dock__panel {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
  overflow-y: auto;
  background: var(--paper-card);
  border: 1px solid var(--labels-contrast);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-soft);
  padding: 10px 12px;
}

.label-dock__hint {
  font-size: 0.74em;
  color: var(--ink-mute);
  line-height: 1.45;
  margin: 0;
}

.label-dock__ident {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.label-dock__chain {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 3px;
}

.label-dock__chain-sep {
  color: rgba(var(--ink-rgb), 0.35);
  font-size: 0.72em;
}

.label-dock__chain-link {
  border: none;
  background: rgba(var(--ink-rgb), 0.06);
  border-radius: var(--radius-pill);
  padding: 1px 8px;
  font-size: 0.7em;
  font-weight: 600;
  color: var(--ink-soft);
  cursor: pointer;

  &:hover { color: var(--labels-contrast); background: rgba(var(--red-7-rgb), 0.1); }
  &.is-current { color: #fff; background: var(--labels-contrast); }
}

.label-dock__badges {
  display: flex;
  align-items: center;
  gap: 6px;
}

// Badge grammar shared with LabelTreeMini rows.
.ltm-badge {
  font-family: var(--font-mono);
  font-size: 0.6em;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border-radius: var(--radius-pill);
  padding: 0 7px;
  color: var(--ink-soft);
  background: rgba(var(--ink-rgb), 0.08);

  &--sys  { color: #8a6200; background: rgba(255, 200, 0, 0.18); }
  &--mine { color: var(--labels-contrast); background: rgba(var(--red-7-rgb), 0.12); }
}

.label-dock__open {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-size: 0.66em;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--ink-soft);
  text-decoration: none;

  &:hover { color: var(--labels-contrast); }
}

.label-dock__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.label-act {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 26px;
  padding: 0 10px;
  border: 1px solid var(--dock-ink-mute);
  border-radius: var(--radius-pill);
  background: rgba(255, 255, 255, 0.7);
  color: var(--ink-soft);
  font-family: var(--font-mono);
  font-size: 0.68em;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  cursor: pointer;
  transition: border-color 0.12s, color 0.12s, background 0.12s;

  &:hover:not(:disabled) { border-color: var(--labels-contrast); color: var(--labels-contrast); }
  &:disabled { opacity: 0.35; cursor: not-allowed; }

  &.is-on {
    color: #fff;
    background: var(--labels-contrast);
    border-color: var(--labels-contrast);
  }

  &--fork:hover:not(:disabled) { border-color: rgba(255, 180, 0, 0.7); color: #8a6200; }

  &--delete:hover:not(:disabled) { border-color: rgba(193, 0, 21, 0.5); color: #c10015; }
  &--delete.is-danger {
    color: #fff;
    background: #c10015;
    border-color: #c10015;
  }
}

.label-dock__mode {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px;
  border: 1px solid var(--labels-contrast);
  border-radius: var(--radius-sm);
  background: var(--dock-well);
}

.label-dock__mode--move { min-height: 0; }

.label-dock__mode--danger {
  border-color: rgba(193, 0, 21, 0.35);
  background: rgba(193, 0, 21, 0.04);
}

.label-dock__move-tree {
  :deep(.ltm__body) { max-height: 200px; min-height: 120px; }
}

.label-dock__mode-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.label-dock__msg { font-size: 0.76em; }

// The stacked layout, on a narrow screen or in a window whose edge was pulled
// in (2026-12-28: `creation-dock` is the window, _components.scss).
@mixin stacked {
  .dock-body { grid-template-columns: 1fr; overflow-y: auto; }
}
@media (max-width: 900px) { @include stacked; }
@container creation-dock (max-width: 600px) { @include stacked; }
</style>
