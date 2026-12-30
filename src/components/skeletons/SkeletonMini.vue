<template>
  <!-- THE SKELETON MINI (skeletons plan phase 2, 2026-09-01 — born
       ResourceSkeletonMini on 2026-08-10, the embeddable mini table; the
       name is the one the dead 2026-07 SkeletonMini left behind). The face
       a skeleton ref wears when quoted into a post body, dealt into a
       dashboard cell, listed by the reference browser, or previewed in
       the composer: MiniPanel chrome in the web-media mini's grammar —
       NodeMini's header ROW of hairline-split zones (the address chip +
       copy button · the name · the integrity dot · the lock · the layout
       switch · the CORNER BUTTON that spawns the skeleton's own flyout
       window) over a SkeletonTable body and a provenance foot (schema ·
       keys · author · lock), the way a YouTube mini's foot says
       PROVIDER :: url.

       ⭐ 2026-09-17 — ONE VIEWER, EVERY SURFACE (user ask: "the chip with
       the copy button is on its own row, as is the title, the lock and
       the expand button — we want them all on a single row … the same
       viewer from the feed on the dashboard board … the layout switch
       and the nestability properly enabled for both … the same green dot
       and verification process for the skeletons"):
       · the header is a ROW again — the panel's default head is a flex
         COLUMN, and the `:deep` override here said `display: flex` and
         nothing else, so the four zones inherited the column and stacked
         into a tower (the gotcha NodeMini already paid for; the reset is
         restated on the style below);
       · the INTEGRITY DOT — `skeleton.integrity` off the walk, the
         skeleton's own verdict (its spine path + every live spine link,
         integrityService.verifySkeletonSync): green proof-verified, red
         violated (click → Talavero's report), lawful-unproven draws
         nothing. A violated spine WITHHELDS the keys (`slots_withheld`),
         and the body wears the withheld face instead of an empty grid;
       · the LAYOUT SWITCH — the flyout's toggle, on the mini: a VIEW
         setting (never an AXIS write) remembered per browser under the
         flyout's own key, so a skeleton lies the same way in a post, on
         a board and in its window. Top-level minis only; nested ones
         follow the layout handed down;
       · `enriched` is ON by default — nested skeletons (cell-bound, list
         members) render as minis on the feed and the board, not only in
         the flyout, so the whole tree reads one way everywhere.

       The grid inside owns every edit (keys, cells, axis — see
       SkeletonTable); this panel owns the NAME (double-click, owner) and
       the LOCK (owner; a locked skeleton freezes keys and cells, 40303).

       Recursion rides the grid: a cell bound to another skeleton renders
       that skeleton's grid inline (depth budget 2, cycle chip), so this
       panel no longer nests panels — `depth`/`visited` pass through.

       NOT a router-link (the grid's popovers and nested grids would nest
       anchors); the head carries explicit doors instead.

       bodyFit lifts MiniPanel's 110px excerpt cap — a grid's size is its
       meaning — and the body brings ITS OWN scroll contract in exchange:
       `--skel-mini-max-h`, published by the surface (dashboard cells;
       silence = uncapped). A NESTED mini ignores it: its host's scroll
       already bounds it, and a cap inside a cap is a scrollbar inside a
       scrollbar.

       Re-toning: NodeMini's dial pattern — `--skel-mini-coat/-rule/
       -rule-hover/-head-ink` repaint the CHROME; the grid inside listens
       to its own `--skel-table-*` dials, which pass through untouched.

       ⭐ 2026-09-21 PM6 — BROWN, AND THE MITRE (user ask: the footer's
       yellow section is SCHEMA creation and keeps its yellow; "for all the
       SKELETONS that are used on dashboards, flyouts and references
       (populated skeletons) … re-paint them to quasar brown tones … use
       the material 'mitre' icon instead of the SCHEMAS one"). The dials'
       DEFAULTS are the skeleton family's ladder now (`--skeleton-*` in
       _tokens.scss: coat brown-1, rule brown-3, hover brown-6, ink
       brown-8) instead of the flyout's greys, the SCHEMA badge washes in
       brown-7 instead of teal, and every teal-12 hover on the row is the
       family's brown-6. The foot's glyph reads `is_schema`: a schema keeps
       `schema`, a populated skeleton wears kinds.js's `sym_o_mitre` — the
       same split the address pill, the flyout head and the explorer make. -->
  <div v-if="loading" class="skel-mini__loading">
    <q-spinner size="14px" color="primary" />
  </div>

  <InfoChip v-else-if="failed" :kind="'skeletons'" :address="addressOf" :label="name" />

  <!-- GITHUB_PR instances keep their native card, bare — the chrome would
       double-frame a card that is already one. -->
  <SkeletonTable v-else-if="isGithubPr" :skeleton="head" :slots="slotRows" />

  <div
    v-else
    class="skel-mini"
    :class="{ 'is-locked': head.locked, 'is-sealed': sealed, 'is-schema': head.is_schema, 'is-nested': depth > 0, 'is-withheld': withheld }"
  >
    <!-- ⭐ 2026-10-18: `element` — this head is plain template, so the
         panel learns the skeleton here (the label strip's address) and
         hands the strip's state back as #head slot props. -->
    <MiniPanel body-fit :element="panelElement">
      <template #head="{ labelCount, labelsHidden, toggleLabels }">
        <!-- The address chip + its copy button: WHAT IT IS first. -->
        <span class="skel-mini__zone skel-mini__zone--chip">
          <!-- THE STOCK NANO PILL since 2026-09-21 PM (user ask: the very same
               chip everywhere, NodeMini's header pill the reference) — an
               InfoChip stood here until then. The verdict off the walk
               leads it. ⭐ PM3 (user ask: the collapsed state on mini
               headers): `collapsed` — `● | ⌬ :: 993fa6…`, no type word, six
               digits, no door glyph (the corner is this panel's door; the
               pill's root click still opens the same window). -->
          <MicroChip kind="skeletons" :id="head.id" :path="head.path" :integrity="head.integrity" collapsed />
          <button
            type="button"
            class="skel-mini__copy"
            :class="{ 'is-copied': copied }"
            :title="copied ? $t('skeletons.mini.addressCopied') : $t('skeletons.mini.copyAddress')"
            @click.stop.prevent="copyAddress"
          >
            <q-icon :name="copied ? 'check' : 'content_copy'" size="10px" />
          </button>
        </span>

        <!-- The name — the one elastic zone. Double-click renames (owner,
             unlocked): the name is data, `PUT /skeletons/:id/name`. -->
        <!-- ⭐ 2026-10-18 THE NAME IS THE SIDE DOOR (the family's rule): a
             click opens this skeleton in the side viewer. An owner's click
             waits a double-click's breath first — the double-click still
             renames. -->
        <span
          class="skel-mini__zone skel-mini__zone--name"
          :title="renameHint"
          role="link"
          tabindex="0"
          @click="onNameClick"
          @keydown.enter.self.prevent="openSide"
        >
          <input
            v-if="renaming"
            ref="renameInput"
            v-model="renameText"
            type="text"
            class="skel-mini__rename mono"
            @keydown.enter.prevent="commitRename"
            @keydown.esc="renaming = false"
            @blur="commitRename"
            @click.stop
          >
          <span
            v-else
            class="skel-mini__name-text"
            :class="{ 'is-editable': canRename }"
            @dblclick.stop.prevent="onNameDbl"
          >{{ shownHeadline }}</span>
          <span v-if="head.is_schema" class="skel-mini__schema">{{ $t('skeletons.mini.schemaBadge') }}</span>
        </span>

        <!-- (THE DOT'S OWN ZONE stood here 2026-09-17 → 2026-09-21 —
             `.skel-mini__zone--dot`, an 8px light between the name and the
             lock. User ask: "remove the green dot next to the lock as the
             verification information is already on the pill" — the InfoChip
             in the chip zone resolves this skeleton's summary and wears
             `summary.integrity` as its own trailing dot, the same
             verifySkeletonSync verdict, red-click → report included. Two
             lights saying one thing was one too many. The row is
             `chip+copy │ name │ lock │ layout │ open`.) -->

        <!-- The lock: every owned skeleton since phase 0. A locked one
             refuses every key and cell write (403 40303); flips are
             versioned NOTEs on the element header — receipts. -->
        <button
          v-if="isOwner"
          type="button"
          class="skel-mini__zone skel-mini__lock"
          :class="{ 'is-locked': head.locked }"
          :title="lockTitle"
          :disabled="lockBusy"
          @click.stop.prevent="toggleLock"
        >
          <q-icon :name="lockGlyph" size="11px" />
        </button>
        <span v-else-if="head.locked" class="skel-mini__zone skel-mini__lock is-locked" :title="lockTitle">
          <q-icon :name="lockGlyph" size="11px" />
        </span>

        <!-- THE LAYOUT SWITCH (2026-09-17) — ElementFlyout's toggle, on the
             mini. Wears the glyph of the layout it OFFERS: swap_horiz while
             the grid stands vertical (keys down the first column, lists as
             columns), swap_vert while it lies horizontal (keys across the
             top, lists flowing left → right). A VIEW setting, never a write
             — the stored AXIS is untouched — and remembered per browser
             under the flyout's own key (`pathos_skeleton_layout`), so the
             post, the board and the window agree. Top-level minis only: a
             nested mini lies the way its host laid it, and one switch per
             tree is the whole point. The grid's own corner flips the same
             setting (`update:layout`). -->
        <button
          v-if="depth === 0 && !withheld"
          type="button"
          class="skel-mini__zone skel-mini__zone--layout"
          :class="{ 'is-horizontal': shownLayout === 'horizontal' }"
          :title="layoutTitle"
          @click.stop.prevent="toggleLayout"
        >
          <q-icon :name="shownLayout === 'horizontal' ? 'swap_vert' : 'swap_horiz'" size="10px" />
        </button>

        <!-- ⭐ 2026-10-18 — THE LABELS SWITCH + THE PIN (MiniHead's pair,
             restated for this own row): the strip's hide / show, drawn
             only when there are labels; the skeleton on the viewer's pins. -->
        <button
          v-if="labelCount"
          type="button"
          class="skel-mini__zone skel-mini__zone--labels"
          :class="{ 'is-on': !labelsHidden }"
          :title="labelsHidden ? $t('shared.mini.showLabels', { count: labelCount }, labelCount) : $t('shared.mini.hideLabels')"
          :aria-pressed="!labelsHidden"
          @click.stop.prevent="toggleLabels()"
        >
          <q-icon :name="labelsHidden ? 'label_off' : 'label'" size="10px" />
        </button>
        <button
          v-if="pinnable"
          type="button"
          class="skel-mini__zone skel-mini__zone--pin"
          :class="{ 'is-on': pinned }"
          :title="pinTitle"
          :aria-pressed="pinned"
          :disabled="pinBusy"
          @click.stop.prevent="togglePin"
        >
          <q-icon name="push_pin" size="10px" />
        </button>
        <!-- THE TRASH KEY (2026-12-14) — instances only; a schema is never thrown. -->
        <button
          v-if="throwable"
          type="button"
          class="skel-mini__zone skel-mini__zone--pin skel-mini__zone--trash"
          :class="{ 'is-on': thrown }"
          :title="trashTitle"
          :aria-pressed="thrown"
          :disabled="trashBusy"
          data-testid="trash-key"
          @click.stop.prevent="toggleTrash"
        >
          <q-icon :name="trashIcon" size="10px" />
        </button>

        <!-- THE CORNER: this skeleton in its own floating window — the card
             family's `open_in_new` since 2026-10-18 (⤢ before), ALWAYS a
             window (the name is the side door). -->
        <button
          type="button"
          class="skel-mini__zone skel-mini__zone--open"
          :title="$t('shared.mini.openWindow')"
          @click.stop.prevent="openViewer"
        >
          <q-icon name="open_in_new" size="10px" />
        </button>
      </template>

      <template #body>
        <div v-if="editError" class="skel-mini__error">{{ editError }}</div>
        <!-- THE WITHHELD FACE (2026-09-17): the walk already emptied the
             slots (`slots_withheld`), and instead of pretending an empty
             table the panel says so — NodeMini's `.node-mini__withheld`
             grammar, the whole line clicking through to the report. -->
        <div
          v-if="withheld"
          class="skel-mini__withheld"
          role="button"
          :title="integrityTitle || $t('skeletons.card.withheldWhy')"
          @click.stop.prevent="openIntegrityReport"
        >
          <q-icon name="report" size="12px" />
          <span>{{ $t('skeletons.card.withheldWhy') }}{{ integrityReport ? ' · ' + $t('nodes.body.openReport') : '' }}</span>
        </div>
        <div v-else class="skel-mini__scroll">
          <SkeletonTable
            :skeleton="head"
            :slots="slotRows"
            :depth="depth"
            :visited="visited"
            :layout="effectiveLayout"
            :readonly="readonly"
            :enriched="enriched"
            @changed="refresh"
            @update:layout="setLayout"
          />
        </div>
      </template>

      <!-- The provenance foot: what this skeleton is an instance of, how
           many keys, who owns it, and whether it is frozen. -->
      <template #foot>
        <span class="skel-mini__foot-line" :title="footTitle">
          <q-icon :name="head.is_schema ? 'schema' : skeletonKind.icon" size="10px" />
          <span class="skel-mini__foot-schema">{{ footSchema }}</span>
          <span class="skel-mini__foot-dot">·</span>
          <span v-if="withheld" class="skel-mini__foot-withheld mono">{{ $t('skeletons.card.withheld') }}</span>
          <span v-else class="skel-mini__foot-keys mono">{{ $t('skeletons.card.keys', { count: slotRows.length }, slotRows.length) }}</span>
          <template v-if="author">
            <span class="skel-mini__foot-dot">·</span>
            <span class="skel-mini__foot-author">{{ $t('shared.fact.by', { name: author }) }}</span>
          </template>
          <template v-if="head.locked">
            <span class="skel-mini__foot-dot">·</span>
            <span class="skel-mini__foot-lock">{{ head.lock_state === 'unproven' ? $t('skeletons.lock.wordLockUnproven') : (head.lock_state === 'sealed' ? $t('skeletons.lock.wordSealedVersion') : $t('skeletons.lock.wordLocked')) }}</span>
          </template>
        </span>
      </template>
    </MiniPanel>
  </div>
</template>

<script>
import { defineComponent, ref, computed, onMounted, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import MiniPanel from 'src/components/shared/MiniPanel.vue'
import InfoChip from 'src/components/shared/InfoChip.vue'
import MicroChip from 'src/components/shared/MicroChip.vue'
import SkeletonTable from 'src/components/skeletons/SkeletonTable.vue'
import { skeletonService } from 'src/services/skeleton.service'
import { refService } from 'src/services/ref.service'
import { useAuthStore } from 'src/stores/auth'
import { useFlyoutViewersStore, openInSideViewer } from 'src/stores/flyoutViewers'
import { usePin } from 'src/composables/usePin'
import { useTrash } from 'src/composables/useTrash'
import { elementTarget } from 'src/utils/elementTarget'
import { kindFor } from 'src/utils/kinds'
import { t, errorText } from 'src/i18n'

// One summary per address per session — the foot's author line must not
// cost a dashboard of twelve minis twelve round-trips on every reload.
const summaryCache = new Map()

// The layout preference's key — ElementFlyout's, deliberately: one
// setting, every surface (2026-09-17).
const LAYOUT_KEY = 'pathos_skeleton_layout'

export default defineComponent({
  name: 'SkeletonMini',
  components: { MiniPanel, InfoChip, MicroChip, SkeletonTable },
  props: {
    // Pre-walked mode (dashboard cells deal batch-walk results out).
    skeleton: { type: Object, default: null },
    slots: { type: Array, default: null },
    // Self-resolving mode: numeric id or 'skeletons/<hash>' address.
    refOrId: { type: [String, Number], default: null },
    // Labels the failure chip.
    name: { type: String, default: '' },
    // Recursion guards, passed through to the grid.
    depth: { type: Number, default: 0 },
    visited: { type: Array, default: () => [] },
    // THE HOST'S LAYOUT ('vertical' | 'horizontal'), when a host owns it:
    // a nested mini takes its parent grid's; the flyout hands its toggle
    // down through the grid. null (the top-level default) = this mini owns
    // the setting itself — the header switch + the browser's remembered
    // choice (2026-09-17; was a bare pass-through since 2026-09-06 PM).
    layout: { type: String, default: null },
    // A host that shows the grid as evidence only.
    readonly: { type: Boolean, default: false },
    // Skeletons inside this one render as minis too, so the whole tree
    // reads the same way (the NAVIGATION skeleton's stops and their
    // sub-stacks). ON by default since 2026-09-17 — the feed and the board
    // nest the way the flyout does; a host that wants bare grids says so.
    enriched: { type: Boolean, default: true }
  },
  // resolved mirrors SkeletonTable's emit; changed tells a pre-walked
  // host (the dashboard grid) its batch data went stale after a write;
  // update:layout asks a host that OWNS the layout for the other one.
  emits: ['resolved', 'changed', 'update:layout'],
  setup (props, { emit }) {
    const auth = useAuthStore()
    const flyouts = useFlyoutViewersStore()
    const router = useRouter()
    const loading = ref(false)
    const failed = ref(false)
    const walked = ref(null)
    const walkedSlots = ref([])

    const preWalked = computed(() => Array.isArray(props.slots))
    const addressOf = computed(() =>
      typeof props.refOrId === 'string' && props.refOrId.includes('/') ? props.refOrId : ''
    )

    const load = async () => {
      if (preWalked.value) { emitResolved(props.skeleton); return }
      if (props.refOrId == null) { failed.value = true; return }
      loading.value = walked.value == null
      failed.value = false
      try {
        let id = Number(props.refOrId)
        if (!Number.isFinite(id) || String(props.refOrId).includes('/')) {
          const s = await refService.summary(String(props.refOrId))
          id = s.success ? s.summary?.id : null
          if (s.success && s.summary) summaryCache.set(String(props.refOrId).replace(/^pathos:/, ''), s.summary)
        }
        if (id == null) throw new Error('unresolvable')
        const r = await skeletonService.walk(id)
        if (!r.success) throw new Error('walk failed')
        walked.value = r.skeleton
        walkedSlots.value = r.slots || []
        emitResolved(r.skeleton)
      } catch (_) {
        failed.value = true
        walked.value = null
        walkedSlots.value = []
      }
      loading.value = false
    }
    const emitResolved = (sk) => {
      if (!sk) return
      emit('resolved', { id: sk.id, name: sk.name, path: sk.path, is_schema: sk.is_schema })
    }
    onMounted(load)
    watch(() => props.refOrId, load)

    const head = computed(() => (preWalked.value ? props.skeleton : walked.value) || {})
    const slotRows = computed(() => (preWalked.value ? props.slots : walkedSlots.value) || [])
    const isGithubPr = computed(() => head.value.name === 'GITHUB_PR' && !head.value.is_schema)
    // `headline` is the name a pin or a window saves, `shownHeadline` the one drawn.
    const ownName = () => props.name || head.value.name
    const headline = computed(() => ownName() || ('Skeleton #' + head.value.id)) // i18n-ok: saved
    const shownHeadline = computed(() => ownName() || t('skeletons.card.untitled', { id: head.value.id }))
    const skeletonKind = kindFor('skeletons')

    // The foot's author: the summary's `author.username`, fetched once
    // per address and only for top-level minis.
    const author = ref('')
    const loadAuthor = async () => {
      const p = head.value.path
      if (!p || props.depth > 0) return
      let s = summaryCache.get(p)
      if (!s) {
        try {
          const r = await refService.summary(p)
          if (r.success && r.summary) { s = r.summary; summaryCache.set(p, s) }
        } catch (_) { /* nameless foot */ }
      }
      author.value = s?.author?.username || ''
    }
    watch(() => head.value.path, loadAuthor, { immediate: true })

    const footSchema = computed(() => {
      const h = head.value
      if (h.is_schema) return t('skeletons.mini.schema')
      return h.schema ? t('skeletons.mini.instanceOf', { name: h.schema.name || ('#' + h.schema.id) }) : t('skeletons.mini.skeleton')
    })
    const footTitle = computed(() => {
      const h = head.value
      const bits = [h.path]
      if (h.schema) bits.push(t(h.schema.locked ? 'skeletons.card.schemaIdLocked' : 'skeletons.card.schemaId', { id: h.schema.id }))
      if (h.axis) bits.push(t('skeletons.card.axis', { axis: h.axis }))
      return bits.filter(Boolean).join(' · ')
    })

    // ── the verdict (2026-09-17) ──────────────────────────────────────
    // `skeleton.integrity` rides the walk (and the chip summary): 'ok' →
    // green, 'violated' → red + the slots came back withheld; exempt and
    // absent draw nothing (no claim, never a guess).
    const integrityState = computed(() => {
      const s = head.value.integrity?.status
      return s === 'ok' || s === 'violated' ? s : null
    })
    const integrityReport = computed(() => head.value.integrity?.report || null)
    const withheld = computed(() => head.value.slots_withheld === true)
    const integrityTitle = computed(() => {
      if (integrityState.value === 'ok') return t('skeletons.integrity.verified')
      if (integrityState.value !== 'violated') return null
      const i = head.value.integrity || {}
      const own = i.check || t('shared.integrity.check')
      const check = i.element && !String(i.element).startsWith('skeletons/') ? t('skeletons.integrity.checkOn', { check: own, element: i.element }) : own
      return t(integrityReport.value ? 'shared.integrity.violatedReport' : 'shared.integrity.violatedNoReport', { check })
    })
    const openIntegrityReport = () => {
      if (integrityReport.value) {
        router.push({ path: '/feed', query: { flyout: integrityReport.value } })
      }
    }

    // ── the layout (2026-09-17) ───────────────────────────────────────
    // Host-owned when the `layout` prop is set (nested minis, a flyout
    // tree); otherwise this mini's own — the browser's remembered choice,
    // or null = the skeleton's stored AXIS until the reader chooses.
    const loadLayout = () => {
      try {
        const v = localStorage.getItem(LAYOUT_KEY)
        return v === 'horizontal' || v === 'vertical' ? v : null
      } catch (_) { return null }
    }
    const localLayout = ref(loadLayout())
    const effectiveLayout = computed(() => (props.layout != null ? props.layout : localLayout.value))
    // What the grid is SHOWING — the layout in force, else the stored axis.
    const shownLayout = computed(() => effectiveLayout.value || (head.value.axis === 'row' ? 'horizontal' : 'vertical'))
    const setLayout = (v) => {
      const next = v === 'horizontal' ? 'horizontal' : 'vertical'
      if (props.layout != null) { emit('update:layout', next); return }
      localLayout.value = next
      try { localStorage.setItem(LAYOUT_KEY, next) } catch (_) { /* preference only */ }
    }
    const toggleLayout = () => setLayout(shownLayout.value === 'horizontal' ? 'vertical' : 'horizontal')
    const layoutTitle = computed(() => (shownLayout.value === 'horizontal'
      ? t('skeletons.layout.vertical')
      : t('skeletons.layout.horizontal')))

    // ── the doors ─────────────────────────────────────────────────────
    // The corner: a WINDOW, always (`flyout: true`, 2026-10-18).
    const openViewer = () => {
      if (head.value.path) flyouts.spawnRef(head.value.path, { flyout: true })
    }
    // The name: the SIDE viewer (2026-10-18).
    const panelElement = computed(() => (head.value?.path
      ? { kind: 'skeletons', id: head.value.id ?? null, path: head.value.path }
      : null))
    const openSide = async () => {
      const t = panelElement.value ? await elementTarget(panelElement.value) : null
      if (t) openInSideViewer(t)
    }
    let nameTimer = null
    const onNameClick = (e) => {
      if (renaming.value || e.target?.closest?.('input, button, a[href]')) return // i18n-ok: a selector
      e.stopPropagation()
      clearTimeout(nameTimer)
      if (!canRename.value) { openSide(); return }
      nameTimer = setTimeout(() => { nameTimer = null; openSide() }, 260)
    }
    const onNameDbl = () => {
      clearTimeout(nameTimer)
      nameTimer = null
      if (canRename.value) beginRename()
    }
    const { pinnable, pinned, pinBusy, pinTitle, togglePin } = usePin(() => ({
      kind: 'skeletons', id: head.value?.id ?? null, address: head.value?.path || '', label: headline.value
    }))
    const { throwable, thrown, trashBusy, trashTitle, trashIcon, toggleTrash } = useTrash(() => (
      head.value?.id != null && !head.value.is_schema && !props.readonly
        ? { kind: 'skeletons', id: head.value.id, label: headline.value, ownerId: head.value.owner_id ?? null }
        : null
    ))
    const copied = ref(false)
    const copyAddress = async () => {
      try {
        await navigator.clipboard.writeText(head.value.path || '')
        copied.value = true
        setTimeout(() => { copied.value = false }, 1600)
      } catch (_) { /* denied — the mark never flips */ }
    }

    // ── name (data) ───────────────────────────────────────────────────
    // Owner, or a member mask of an organization holding this skeleton on
    // its RESOURCES path (phase 5 — `can_write` off the walk).
    const isOwner = computed(() => (head.value.owner_id != null && head.value.owner_id === auth.entityId) || !!head.value.can_write)
    const canRename = computed(() => !props.readonly && isOwner.value && !head.value.locked && head.value.id != null && !String(head.value.name || '').startsWith('ELEMENT:'))
    const renameHint = computed(() => canRename.value ? t('skeletons.mini.renameHint') : shownHeadline.value)
    const renaming = ref(false)
    const renameText = ref('')
    const renameInput = ref(null)
    const beginRename = () => {
      renaming.value = true
      renameText.value = head.value.name || ''
      nextTick(() => renameInput.value?.focus?.())
    }
    const commitRename = async () => {
      if (!renaming.value) return
      renaming.value = false
      const next = String(renameText.value).trim()
      if (!next || next === head.value.name) return
      try {
        const r = await skeletonService.rename(head.value.id, next)
        if (!r.success) { flashError(errorText(r, { area: 'skeletons', fallback: t('skeletons.error.rename') })); return }
        await refresh()
      } catch (e) { flashError(errorText(e, { area: 'skeletons', fallback: t('skeletons.error.rename') })) }
    }

    // ── the lock ──────────────────────────────────────────────────────
    const editError = ref('')
    const flashError = (m) => {
      editError.value = m || ''
      if (m) setTimeout(() => { editError.value = '' }, 4000)
    }
    const refresh = async () => {
      if (preWalked.value) { emit('changed'); return }
      await load()
    }
    const lockBusy = ref(false)
    const sealed = computed(() => head.value.lock_state === 'sealed')
    const lockGlyph = computed(() => {
      if (head.value.lock_state === 'unproven') return 'gpp_maybe'
      if (sealed.value) return 'verified'
      return head.value.locked ? 'lock' : 'lock_open'
    })
    const lockTitle = computed(() => {
      if (head.value.lock_state === 'unproven') return t('skeletons.lock.unproven')
      if (sealed.value) return t('skeletons.lock.sealed')
      if (head.value.locked) return isOwner.value ? t('skeletons.lock.unlock') : t('skeletons.lock.isLocked')
      return t('skeletons.lock.lock')
    })
    const toggleLock = async () => {
      if (sealed.value) return
      lockBusy.value = true
      try {
        const r = head.value.locked
          ? await skeletonService.unlock(head.value.id)
          : await skeletonService.lock(head.value.id)
        if (!r.success) flashError(errorText(r, { area: 'skeletons', fallback: t('skeletons.error.lockFlip') }))
        else if (r.pending) flashError(t('skeletons.lock.askedInChat'))
        await refresh()
      } catch (e) {
        flashError(errorText(e, { area: 'skeletons', fallback: t('skeletons.error.lockFlip') }))
      }
      lockBusy.value = false
    }

    return {
      loading,
      failed,
      addressOf,
      head,
      slotRows,
      isGithubPr,
      shownHeadline,
      skeletonKind,
      author,
      footSchema,
      footTitle,
      integrityReport,
      integrityTitle,
      withheld,
      openIntegrityReport,
      effectiveLayout,
      shownLayout,
      setLayout,
      toggleLayout,
      layoutTitle,
      openViewer,
      panelElement,
      openSide,
      onNameClick,
      onNameDbl,
      pinnable,
      pinned,
      pinBusy,
      pinTitle,
      togglePin,
      throwable,
      thrown,
      trashBusy,
      trashTitle,
      trashIcon,
      toggleTrash,
      copied,
      copyAddress,
      isOwner,
      canRename,
      renameHint,
      renaming,
      renameText,
      renameInput,
      beginRename,
      commitRename,
      editError,
      refresh,
      lockBusy,
      lockTitle,
      lockGlyph,
      sealed,
      toggleLock
    }
  }
})
</script>

<style lang="scss" scoped>
.skel-mini__loading {
  padding: 6px 0;
}

.skel-mini {
  // NodeMini's dial pattern: the chrome listens to four dials, consumed
  // with fallbacks. Defaults = THE SKELETON FAMILY'S BROWN LADDER since
  // 2026-09-21 PM6 (`--skeleton-*`, _tokens.scss) — the flyout's greys
  // before that day; the grid inside falls back to the same ladder.
  --sm-ink: var(--skel-mini-head-ink, var(--skeleton-ink, #5d4037));
  --sm-rule: var(--skel-mini-rule, var(--skeleton-rule, #bcaaa4));

  // ⭐ 2026-09-30 — THE FAMILY GLASS, AND NO MORE LEAK (user ask: "make them
  // all the same background color as the node viewer … slightly transparent
  // and blurry"; this viewer's LAYOUT was excluded from that pass and is
  // untouched). Two changes, both to the coat:
  // · the COAT is the family's `--mini-coat` (MiniPanel's `--panel-coat`,
  //   through this viewer's own `--skel-mini-coat` dial) instead of the
  //   brown-1 `--skeleton-coat` painted on the chrome and the body — and the
  //   GRID inside goes transparent over it (`.skel-mini__scroll` below), or
  //   its own brown-1 would cover the glass and stop the darkening a nested
  //   skeleton is meant to show. The brown stays where the nano pill puts
  //   it: the lines, the keys' column, the ink, the SCHEMA badge, the mitre;
  // · the selectors are a CHILD chain. `:deep(.mini-panel)` matched every
  //   panel BELOW this one too, so a node, a path or a post in a grid cell
  //   wore the skeleton's brown coat and rules — one of the reasons embedded
  //   viewers looked inconsistent. (The row reset that stood here is
  //   MiniPanel's default now.)
  > :deep(.mini-panel-link > .mini-panel) {
    --panel-coat: var(--skel-mini-coat, var(--mini-coat, rgba(33, 33, 33, 0.08)));
    --panel-rule: var(--sm-rule);
  }
  > :deep(.mini-panel-link > .mini-panel--hover):hover {
    --panel-rule: var(--skel-mini-rule-hover, var(--skeleton-hover, #795548));
  }
}

// ── the header zones (NodeMini's grammar) ────────────────────────────
.skel-mini__zone {
  display: flex;
  align-items: center;
  min-width: 0;
  padding: 1px 4px;
  color: var(--sm-ink);
  // ONE LINE, ALWAYS: a header that grows a second line changes the
  // panel's height from its content, which a dense band must not do.
  white-space: nowrap;
  overflow: hidden;
  // The vertical hairlines — one before every zone but the first, so the
  // count follows the zones and no rule can end up hanging at an edge.
  & + & { border-left: 1px solid var(--sm-rule); }
}
.skel-mini__zone--chip {
  flex: 0 1 auto;
  // THE SAME ZONE AS THE NODE'S, BY CONSTRUCTION (⭐ 2026-09-21 PM8, user
  // ask: "consistent sizing and padding on both headers for the node and for
  // the skeleton pill containers … homogenize their header layout"): both
  // minis' chip zones read ONE pair of dials in _tokens.scss —
  // `--mini-chip-zone-pad` (2px 4px 2px 2px: 2px of air on the pill's three
  // edge sides — the walk that day went 4px left → 1px "too close" → 2px,
  // then top, then bottom — and the zone's 4px on the right, the seam before
  // the name zone's hairline) and `--mini-chip-zone-gap` (2px between the
  // pill and its copy glyph, which was this zone's own `gap: 2px`). Neither
  // head can drift from the other again.
  padding: var(--mini-chip-zone-pad, 2px 4px 2px 2px);
  gap: var(--mini-chip-zone-gap, 2px);
  // (The pill's corners were restated here — `:deep(.info-chip) {
  // border-radius: --radius-pill }` — for the InfoChip that stood in this
  // zone 2026-09-21 AM → PM; the stock MicroChip carries them itself.)
}
.skel-mini__zone--name {
  flex: 1 1 auto;
  justify-content: center;
  gap: 6px;
}
// The label itself, and the only run here allowed to disappear. The
// display face declared directly rather than through the `.nasalization`
// utility (NodeMini's reason): the utility also tracks the letters
// 0.05em, which at this size costs about a character of the ellipsis.
.skel-mini__name-text {
  flex: 0 1 auto;
  min-width: 0;
  font-family: var(--font-display);
  font-size: 0.76em;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  &.is-editable { cursor: text; }
  &.is-editable:hover { box-shadow: inset 0 -1px 0 var(--skeleton-hover, #795548); }
}
.skel-mini__rename {
  flex: 1 1 auto;
  min-width: 0;
  height: 18px;
  padding: 0 4px;
  border: 1px solid var(--sm-rule);
  border-radius: 3px;
  background: #fff;
  font-size: 0.74em;
  color: var(--sm-ink);
  outline: none;
}
.skel-mini__schema {
  flex-shrink: 0;
  padding: 0 5px;
  border-radius: 3px;
  // The badge in the family's own wash (brown-7 at 12%, its rim at 45%,
  // brown-10 letters) — teal #00829c until 2026-09-21 PM6.
  border: 1px solid rgba(var(--brown-7-rgb, 109, 76, 65), 0.45);
  background: rgba(var(--brown-7-rgb, 109, 76, 65), 0.12);
  color: var(--skeleton-chip-ink, #3e2723);
  font-size: 0.6em;
  letter-spacing: 0.06em;
  font-weight: 600;
}
// The real <button>s in the row — reset to the zone's own face so the
// chrome stays the zone's and the cursor is the one tell.
.skel-mini__copy,
.skel-mini__lock,
.skel-mini__zone--layout,
.skel-mini__zone--labels,
.skel-mini__zone--pin,
.skel-mini__zone--open {
  appearance: none;
  background: none;
  border: 0;
  font: inherit;
  cursor: pointer;
  color: inherit;
}
// The copy button: a bare glyph on the chip's line, the zone's ink at 60%
// so it reads as an affordance ON the chip rather than a second object;
// full ink under the pointer, `--positive` for the 1600ms the check shows.
.skel-mini__copy {
  display: inline-flex;
  align-items: center;
  flex: 0 0 auto;
  margin-left: 3px;
  padding: 0;
  opacity: 0.6;
  transition: opacity 0.12s, color 0.12s;
  &:hover { opacity: 1; }
  &.is-copied { opacity: 1; color: var(--positive, #21ba45); }
}
// (`.skel-mini__zone--dot` stood here 2026-09-17 → 2026-09-21; the verdict
// light is the address pill's own — see the template note where the zone
// stood.)
.skel-mini__lock {
  flex: 0 0 auto;
  &:hover { color: var(--skeleton-hover, #795548); }
  &.is-locked { color: var(--coral-deep, #c05a4e); }
  &:disabled { opacity: 0.5; cursor: default; }
}
.skel-mini.is-sealed .skel-mini__lock { color: #2e8b57; cursor: default; }
.skel-mini__zone--layout {
  flex: 0 0 auto;
  &:hover { color: var(--skeleton-hover, #795548); }
}
.skel-mini__zone--open {
  flex: 0 0 auto;
  &:hover { color: var(--coral-deep, #d35f5f); }
}
// The name is the side door (2026-10-18) — the pointer says so; an owner's
// editable run keeps its text cursor for the double-click rename.
.skel-mini__zone--name {
  cursor: pointer;
  &:focus-visible { outline: 1px solid var(--skeleton-hover, #795548); outline-offset: -2px; }
}
// THE LABELS SWITCH + THE PIN (2026-10-18) — MiniHead's pair in this row's
// brown: quiet while the strip shows, dimmed while it is hidden; the pin
// lit in the card family's "on" amber.
.skel-mini__zone--labels,
.skel-mini__zone--pin {
  flex: 0 0 auto;
  &:hover { color: var(--skeleton-hover, #795548); }
  &:disabled { opacity: 0.5; cursor: default; }
}
.skel-mini__zone--labels:not(.is-on) { opacity: 0.55; }
.skel-mini__zone--labels:not(.is-on):hover { opacity: 1; }
.skel-mini__zone--pin.is-on { color: var(--accent, #c79a00); }
.skel-mini__zone--trash.is-on { color: var(--red-8, #c62828); }

// ── The withheld face (2026-09-17) ───────────────────────────────────
// (`.skel-mini__integrity`, the panel's own 8px dot at NodeMini's scale,
// stood here 2026-09-17 → 2026-09-21. The pill's `.info-chip__integrity`
// is the one light now — same palette, same red-only click.)
.skel-mini__withheld {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 8px;
  font-size: 0.74em;
  color: #a03d3d;
  cursor: pointer;
}
.skel-mini__foot-withheld { color: #a03d3d; }

.skel-mini__error {
  padding: 2px 6px;
  font-size: 0.7em;
  color: var(--coral-deep, #c05a4e);
}

// The body's OWN scroll contract, in exchange for bodyFit: the surface
// publishes the ceiling (dashboard cells); silence = uncapped. A nested
// mini is already inside its host's scroll and ignores the ceiling —
// the custom property inherits, and a cap inside a cap is a scrollbar
// inside a scrollbar (2026-09-17).
.skel-mini__scroll {
  // The grid lies on the panel's body (2026-09-30): its own coat dial goes
  // transparent inside a mini, so the body shows through the cells — the
  // glass until 2026-10-17, the CONTENT WELL's grey-1 since (MiniPanel). The
  // keys' column keeps its brown-2; a bare grid outside a mini keeps brown-1.
  --skel-table-coat: transparent;
  max-height: var(--skel-mini-max-h, none);
  overflow: auto;
}
// …and a NESTED grid too. SkeletonTable washes a nested grid in 35% WHITE
// (`.skel-table.is-nested`, a lighter well inside the brown parent grid) —
// inside a mini that wash LIGHTENS every skeleton nested in another, the
// exact opposite of the glass's darkening (measured 2026-09-30: a depth-2
// skeleton read lighter than its depth-1 host). The nested mini already
// wears its own glass; its grid lies on it bare. Four classes, to outrank
// the table's own three.
.skel-mini__scroll > :deep(.skel-table.is-nested) {
  background: transparent;
}
.skel-mini.is-nested .skel-mini__scroll {
  max-height: none;
  overflow: visible;
}

// ── the provenance foot ──────────────────────────────────────────────
:deep(.mini-panel__foot) .skel-mini__foot-line,
.skel-mini__foot-line {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  width: 100%;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  font-size: 0.7em;
  color: var(--sm-ink);
}
.skel-mini__foot-schema,
.skel-mini__foot-author { overflow: hidden; text-overflow: ellipsis; }
.skel-mini__foot-dot { opacity: 0.5; }
.skel-mini__foot-lock { color: var(--coral-deep, #c05a4e); }
</style>
