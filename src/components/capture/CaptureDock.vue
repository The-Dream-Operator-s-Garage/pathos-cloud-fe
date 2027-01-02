<template>
  <!-- THE CAPTURE WINDOW: every way of making a node by hand, in one layout.
       A row of tabs, one METHOD per tab (its icon says which); under it who
       signs and the labels; then the tab's own face: recorder, camera, note,
       files or link. Along the floor, the MENU: one button per method, each
       opening a new tab of it. Saved nodes line up above the menu as chips.

       A face mounts the first time its tab is shown and then stays, hidden
       while another is in front: a recording runs on, a note keeps its
       caret. What must outlive the face is in the tab (stores/capture.js). -->
  <transition name="dock-slide">
    <section data-obs="dock.capture"
      v-if="store.isOpen && !store.isMinimized"
      class="capture-dock dock-window dock-window--creation"
      :class="[windows.winSizeClass('capture'), { 'is-max': store.isMaximized, 'is-split-right': windows.splitSideOf('capture') === 'right' }]"
      :data-dock-key="'capture'"
      :style="{ zIndex: windows.zOf('capture'), '--dock-right': windows.dockRight + 'px', '--trail-shift': windows.trailShiftOf('capture') + 'px', '--dock-seat': 'var(--seat-capture)', ...windows.winDragStyle('capture') }"
    >
      <DockHeader icon="adjust" :title="$t('capture.dock.title')" :meta="meta"
        obs="dock.capture" :store="store" :close-tip="$t('capture.dock.closeTip')">
        <NodeSearchBar clipboard="open" />
      </DockHeader>

      <FriezeChecker :rows="2" class="dock-window__frieze" />

      <DockTabs :active="store.activeId" obs="dock.capture.new" :new-tip="newTip" @new="store.addTab(tab?.method || 'notepad')">
        <button
          v-for="x in store.tabs"
          :key="x.id"
          type="button"
          class="dock-tab"
          :class="{ 'is-active': x.id === store.activeId, 'is-recording': x.recording }"
          :data-method="x.method"
          @click="store.setActive(x.id)"
        >
          <q-spinner v-if="x.busy" size="12px" class="dock-tab__icon" />
          <q-icon v-else :name="ICONS[x.method]" size="13px" class="dock-tab__icon" />
          <span class="dock-tab__label">{{ labelOf(x) }}</span>
          <span class="dock-tab__x" :title="$t('capture.dock.closeTab')" @click.stop="closeTab(x)">
            <q-icon name="close" size="11px" />
          </span>
        </button>
      </DockTabs>

      <!-- Talavero's label suggestions on what this sitting saved, and the
           transcript offer on its voice takes. -->
      <LabelSuggestionTray :node-ids="receiptIds" />
      <TranscriptTray :node-ids="receiptIds" />

      <div class="dock-body capture-body">
        <MakerHeader
          v-if="tab"
          :key="`${tab.id}-${tab.seed}`"
          dense
          :canonic-labels="canonicLabels"
          :initial-author-id="tab.authorEntityId"
          :author-locked="!!tab.note.nodeId"
          :initial-labels="tab.labels"
          @update:author-entity-id="store.patchTab(tab, { authorEntityId: $event })"
          @update:label-ids="store.patchTab(tab, { labelIds: $event })"
          @update:user-labels="store.patchTab(tab, { labels: $event })"
        />
        <template v-for="x in store.tabs" :key="x.id">
          <component
            :is="FACES[x.method]"
            v-if="shown.has(x.id)"
            v-show="x.id === store.activeId"
            :data-face="x.method"
            :tab="x"
            :active="x.id === store.activeId"
            :report="onCreated"
          />
        </template>
      </div>

      <div v-if="store.receipts.length" class="capture-receipts">
        <span class="capture-receipts__label">{{ $t('capture.dock.receipts') }}</span>
        <MicroChip
          v-for="r in store.receipts"
          :key="r.id"
          kind="nodes"
          :id="r.id"
          :path="r.path"
          :type-icon="r.icon"
        />
      </div>

      <nav class="capture-menu" :aria-label="$t('capture.dock.menu')">
        <button
          v-for="m in METHODS"
          :key="m"
          type="button"
          class="capture-menu__btn"
          :class="{ 'is-on': tab?.method === m }"
          :data-obs="'dock.capture.menu.' + m"
          :data-method="m"
          :title="$t(`common.capture.${m}.title`)"
          :aria-label="$t(`common.capture.${m}.act`)"
          @click="store.addTab(m)"
        >
          <q-icon :name="ICONS[m]" size="16px" />
          <span class="capture-menu__word">{{ $t(`common.capture.${m}.act`) }}</span>
          <q-icon name="sym_o_add" size="13px" class="capture-menu__plus" />
        </button>
      </nav>
    </section>
  </transition>
</template>

<script>
import { defineComponent, computed, onMounted, reactive, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import FriezeChecker from 'src/components/layout/FriezeChecker.vue'
import DockHeader from 'src/components/maker/DockHeader.vue'
import DockTabs from 'src/components/maker/DockTabs.vue'
import MakerHeader from 'src/components/maker/MakerHeader.vue'
import NodeSearchBar from 'src/components/search/NodeSearchBar.vue'
import MicroChip from 'src/components/shared/MicroChip.vue'
import LabelSuggestionTray from 'src/components/labels/LabelSuggestionTray.vue'
import TranscriptTray from './TranscriptTray.vue'
import CameraFace from './CameraFace.vue'
import RecorderFace from './RecorderFace.vue'
import NotepadFace from './NotepadFace.vue'
import FileFace from './FileFace.vue'
import LinkFace from './LinkFace.vue'
import { useLabelSuggestionsStore } from 'src/stores/labelSuggestions'
import { useTranscriptsStore } from 'src/stores/transcripts'
import { useCaptureStore, captureLabel, noteIsDirty, tabHasWork, CAPTURE_METHODS, METHOD_ICONS } from 'src/stores/capture'
import { useWindowsStore } from 'src/stores/windows'
import { labelService } from 'src/services/label.service'
import { t } from 'src/i18n'

const FACES = { recorder: RecorderFace, camera: CameraFace, notepad: NotepadFace, file: FileFace, link: LinkFace }

export default defineComponent({
  name: 'CaptureDock',
  components: { DockHeader, DockTabs, MakerHeader, NodeSearchBar, FriezeChecker, MicroChip, LabelSuggestionTray, TranscriptTray },
  emits: ['created'],
  setup (props, { emit }) {
    const $q = useQuasar()
    const store = useCaptureStore()
    const windows = useWindowsStore()
    store.load()

    const tab = computed(() => store.activeTab)

    const meta = computed(() => {
      const n = store.receipts.length
      return n ? t('capture.dock.savedCount', { count: n }) : t('capture.dock.private')
    })
    const newTip = computed(() => t(`common.capture.${tab.value?.method || 'notepad'}.title`))

    // The faces mounted in this showing of the window.
    const shown = reactive(new Set())
    watch(() => [store.isOpen && !store.isMinimized, store.activeId], ([up, id]) => {
      if (!up) shown.clear()
      else if (id) shown.add(id)
    }, { immediate: true })

    // A note is saved on its way out, so closing its tab asks nothing. What
    // would be lost is asked about: a take, staged files, a typed address,
    // and a note that was not opened since the page loaded.
    const closeTab = (x) => {
      if (x.busy) return
      if (x.method === 'notepad' ? (shown.has(x.id) || !noteIsDirty(x.note)) : !tabHasWork(x)) { store.removeTab(x.id); return }
      $q.dialog({
        title: t('capture.dock.discardTitle'),
        message: t('capture.dock.discardText', { name: captureLabel(x) }),
        cancel: { flat: true, label: t('capture.take.keep') },
        ok: { color: 'negative', flat: true, label: t('common.action.discard') }
      }).onOk(() => store.discardTab(x.id))
    }

    // The label every node made here wears by its kind, shown beside the
    // chosen ones: NODE > LINK for a link, NODE > FILE for the rest.
    const leaves = ref([])
    const canonicLabels = computed(() => {
      const name = tab.value?.method === 'link' ? 'LINK' : 'FILE'
      return leaves.value.filter(l => l.parent_name === 'NODE' && l.name === name)
    })
    onMounted(async () => {
      try {
        const r = await labelService.listLeaves()
        if (r.success) leaves.value = r.leaves
      } catch (_) { /* no chip */ }
    })

    // A face saved nodes: they join the receipts, and the layout decides
    // whether anything else cares (an instance being filled takes fresh nodes
    // into its tray). The upload door asked Talavero for labels only while he
    // can answer (`labeling`), and never for a note's later versions.
    const suggestions = useLabelSuggestionsStore()
    const transcripts = useTranscriptsStore()
    const receiptIds = computed(() => store.receipts.map(r => r.id))
    const onCreated = (nodes, icon, labeling = false) => {
      const fresh = (nodes || []).filter(n => !receiptIds.value.includes(n.id))
      for (const n of nodes || []) store.pushReceipt({ id: n.id, path: n.path, icon: icon || 'adjust' })
      if (labeling) suggestions.track(nodes, icon || 'adjust')
      // A voice take: offer its transcript, right when it is kept. Nothing
      // is asked of the transcriber until the person says yes.
      if (icon === 'mic') transcripts.offer(nodes, 'mic')
      if (fresh.length) emit('created', fresh)
    }

    return { store, windows, tab, meta, newTip, shown, FACES, METHODS: CAPTURE_METHODS, ICONS: METHOD_ICONS, labelOf: captureLabel, closeTab, canonicLabels, onCreated, receiptIds }
  }
})
</script>

<style lang="scss" scoped>
// THE TEAL FAMILY: coat, rule, strong rule, ink, mute ink, well, the frieze's
// plate, the maker header's three dials, and the q-primary Quasar reads.
// `--dock-coat` is a background LAYER LIST, legal only in the `background:`
// shorthand; `fsck --static` knows this file by name for it.
.capture-dock {
  --dock-coat: var(--uploader-coat);
  --dock-rule: var(--uploader-contrast);
  --dock-plate: var(--uploader-contrast);
  --dock-tone: var(--teal-7);
  --dock-rule-strong: color-mix(in srgb, var(--uploader-contrast) 67%, #000);
  --dock-ink: var(--uploader-contrast);
  --dock-ink-mute: color-mix(in srgb, var(--uploader-contrast) 60%, var(--teal-1));
  --dock-well: var(--teal-1);
  --dock-frieze: var(--teal-10);
  --maker-contrast: var(--uploader-contrast);
  --maker-pale: var(--teal-1);
  --maker-deep: var(--dock-rule-strong);
  --q-primary: var(--uploader-contrast);
}
.dock-tab.is-recording .dock-tab__icon { color: #d84f47; animation: capture-blink 1s steps(2, start) infinite; }
@keyframes capture-blink { to { opacity: 0.25; } }
@media (prefers-reduced-motion: reduce) { .dock-tab.is-recording .dock-tab__icon { animation: none; } }

.capture-body {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  padding: 10px 14px 12px;
}

// The plate every face saves with, filled in the window's contrast.
.capture-body :deep(.cap-plate) {
  min-height: 0;
  padding: 3px 10px;
  border: 1px solid var(--dock-ink);
  border-radius: 4px;
  background: var(--dock-ink);
  color: #fff;
  font-family: var(--font-display);
  font-size: 0.68em;
  font-weight: 400;
  white-space: nowrap;
  transition: background 0.12s, color 0.12s;
  &:hover { background: #fff; color: var(--dock-ink); }
  .q-icon { font-size: 13px; }
}

.capture-receipts {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  padding: 6px 14px 8px;
  border-top: 1px solid var(--dock-rule);
  flex-shrink: 0;
  max-height: 72px;
  overflow-y: auto;
}
.capture-receipts__label {
  font-size: 0.62em;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--dock-ink-mute);
}

// THE MENU along the window's floor: the five methods share its width. Its
// words go first when the window is narrow, and the "+" where a finger taps.
.capture-menu {
  display: flex;
  gap: 4px;
  padding: 5px 8px 6px;
  border-top: 1px solid var(--dock-rule);
  background: var(--dock-well);
  flex-shrink: 0;
}
.capture-menu__btn {
  flex: 1 1 auto;
  min-width: 0;
  height: 26px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 0 6px;
  border: 1px solid color-mix(in srgb, var(--dock-rule) 45%, transparent);
  border-radius: 5px;
  background: var(--paper-card);
  color: var(--dock-ink);
  font-family: var(--font-display);
  font-size: 0.68em;
  cursor: pointer;
  transition: background 0.12s, color 0.12s;

  &.is-on { border-color: var(--dock-rule); box-shadow: inset 0 0 0 1px var(--dock-rule); }
  &:hover { background: var(--dock-ink); color: #fff; }
  &:focus-visible { outline: 2px solid var(--dock-rule-strong); outline-offset: 1px; }
}
.capture-menu__word { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.capture-menu__plus { opacity: 0.7; font-variation-settings: 'wght' 700; }
@container creation-dock (max-width: 560px) { .capture-menu__word { display: none; } }
@media (max-width: 600px) {
  .capture-menu__btn { height: 38px; }
  .capture-menu__word, .capture-menu__plus { display: none; }
}
</style>
