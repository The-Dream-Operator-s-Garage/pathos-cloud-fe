<template>
  <!-- Minimized state renders as a minitab inside NavigationBar's footer
       strip — the dock itself only exists while expanded. -->
  <transition name="dock-slide">
    <section data-obs="dock.schema-builder"
      v-if="store.isOpen && !store.isMinimized"
      class="schema-dock dock-window dock-window--creation"
      :class="[windows.winSizeClass('schemaBuilder'), { 'is-max': store.isMaximized }]"
      :data-dock-key="'schemaBuilder'"
      :style="{ zIndex: windows.zOf('schemaBuilder'), '--dock-right': windows.dockRight + 'px', '--trail-shift': windows.trailShiftOf('schemaBuilder') + 'px', '--dock-seat': 'var(--seat-schemaBuilder)', ...windows.winDragStyle('schemaBuilder') }"
    >
      <!-- ── Thin header: title left, Mac-style traffic lights right ── -->
      <header class="dock-bar">
        <!-- THE NAME IS A PLATE (2026-09-05, with this window's colorway) —
             the maker's, the uploader's and the labels window's device:
             glyph + name in one hairline box, so the window states itself
             the way the feed's post cards do. This dock was the last of the
             four still lettering its name loose on the bar. ⚠ The glyph
             steps 14px → 13px joining the plate: the other three are 13px
             and the box is built around that measure. -->
        <span class="dock-bar__plate">
          <q-icon name="architecture" size="13px" class="dock-bar__icon" />
          <span class="dock-bar__title nasalization" :title="$t('maker.schema.title')">{{ $t('maker.schema.title') }}</span>
        </span>
        <span class="dock-bar__meta mono">
          {{ $t('maker.schema.inProgress', { count: store.draftCount }) }}
        </span>
        <q-space />
        <div class="traffic">
          <button data-obs="dock.schema-builder.close" type="button" class="traffic__dot traffic__dot--red"
            :title="$t('maker.schema.closeTip')" @click="store.close()">
            <q-icon name="close" />
          </button>
          <button data-obs="dock.schema-builder.minimize" type="button" class="traffic__dot traffic__dot--yellow"
            :title="$t('common.window.minimize')" @click="store.minimize()">
            <q-icon name="remove" />
          </button>
          <button data-obs="dock.schema-builder.maximize" type="button" class="traffic__dot traffic__dot--green"
            :title="store.isMaximized ? $t('common.window.restoreSize') : $t('common.window.maximize')"
            @click="store.toggleMaximize()">
            <q-icon :name="store.isMaximized ? 'close_fullscreen' : 'open_in_full'" />
          </button>
        </div>
      </header>

      <!-- The band between the header and the tabs (2026-09-26, user ask):
           the dashboard window's slim frieze in this window's tones — plate
           = the family's darkest rung via `--dock-frieze` (set below), wave
           = the platform's cream. Recipe: `.dock-window__frieze`,
           `_components.scss`. -->
      <FriezeChecker :rows="2" class="dock-window__frieze" />

      <!-- ── Work tabs — one per schema in progress ── -->
      <div class="dock-tabs">
        <button
          v-for="d in store.drafts"
          :key="d.id"
          type="button"
          class="dock-tab"
          :class="{ 'is-active': d.id === store.activeId }"
          @click="store.setActive(d.id)"
        >
          <q-icon :name="tabIcon(d)" size="13px" class="dock-tab__icon" />
          <span class="dock-tab__label">{{ tabLabel(d) }}</span>
          <span class="dock-tab__x" :title="$t('common.action.discard')" @click.stop="askDiscard(d)">
            <q-icon name="close" size="11px" />
          </span>
        </button>
        <button type="button" class="dock-tab dock-tab--new" :title="$t('maker.schema.newWork')"
          @click="store.addDraft()">
          <q-icon name="add" size="14px" />
        </button>
      </div>

      <!-- ════ START MODE — define / instantiate / fork ════ -->
      <div v-if="draft && draft.mode === 'start'" :key="'start-' + draft.id" class="dock-start">
        <div class="start-col">
          <button type="button" class="start-define" @click="beginDefine">
            <q-icon name="architecture" size="22px" />
            <span class="start-define__title">{{ $t('maker.schema.define') }}</span>
            <span class="start-define__sub">
              {{ $t('maker.schema.defineText') }}
            </span>
          </button>

          <div class="start-label">{{ $t('maker.schema.existing') }}</div>
          <div class="start-list">
            <div v-if="templatesLoading" class="start-list__state">
              <q-spinner size="16px" color="primary" />
            </div>
            <div v-else-if="templates.length === 0" class="start-list__state">
              {{ $t('maker.schema.empty') }}
            </div>
            <div
              v-else
              v-for="t in templates"
              :key="t.id"
              class="start-tmpl"
            >
              <q-icon name="architecture" size="14px" :style="{ color: '#5b6c82' }" />
              <span class="start-tmpl__name mono">{{ t.name }}</span>
              <span class="start-tmpl__meta">
                {{ $t('maker.schema.fields', { count: t.slots.length }, t.slots.length) }} · {{ t.owner_username || $t('maker.schema.platform') }}
              </span>
              <span class="start-tmpl__actions">
                <button type="button" class="start-tmpl__btn" :title="$t('maker.schema.instanceTip')"
                  @click.stop="instantiate(t)">
                  <q-icon name="add_box" size="14px" /> {{ $t('maker.schema.instance') }}
                    </button>
                <button type="button" class="start-tmpl__btn" :title="$t('maker.schema.forkTip')"
                  @click.stop="forkSchema(t)">
                  <q-icon name="call_split" size="13px" /> {{ $t('maker.schema.fork') }}
                    </button>
              </span>
            </div>
          </div>
        </div>

        <div class="start-col">
          <div class="start-label">{{ $t('maker.schema.searchHead') }}</div>
          <q-input
            v-model="schemaQuery" data-typing-surface="SEARCH" data-typing-field="schema-search" :dark="false" outlined dense clearable
            :placeholder="$t('maker.schema.search')"
            @update:model-value="onSchemaQueryInput"
          >
            <template #prepend><q-icon name="search" size="16px" /></template>
          </q-input>
          <div class="start-list start-list--tall">
            <div v-if="schemaSearching" class="start-list__state">
              <q-spinner size="16px" color="primary" />
            </div>
            <div v-else-if="schemaResults.length === 0" class="start-list__state">
              {{ schemaQuery ? $t('maker.schema.noMatch') : $t('maker.schema.typeToSearch') }}
            </div>
            <div
              v-else
              v-for="t in schemaResults"
              :key="t.id"
              class="start-tmpl"
            >
              <q-icon name="architecture" size="14px" :style="{ color: '#5b6c82' }" />
              <router-link class="start-tmpl__name mono" :to="`/skeletons/${t.id}`">{{ t.name }}</router-link>
              <span class="start-tmpl__meta">
                {{ $t('maker.schema.fields', { count: t.slots.length }, t.slots.length) }} · {{ t.owner_username || $t('maker.schema.platform') }}
              </span>
              <span class="start-tmpl__actions">
                <button type="button" class="start-tmpl__btn" :title="$t('maker.schema.instanceTip')"
                  @click.stop="instantiate(t)">
                  <q-icon name="add_box" size="14px" /> {{ $t('maker.schema.instance') }}
                    </button>
                <button type="button" class="start-tmpl__btn" :title="$t('maker.schema.forkShortTip')"
                  @click.stop="forkSchema(t)">
                  <q-icon name="call_split" size="13px" /> {{ $t('maker.schema.fork') }}
                    </button>
              </span>
            </div>
          </div>
          <span v-if="loadMsg" class="dock-msg text-negative">{{ loadMsg }}</span>
        </div>
      </div>

      <!-- ════ DEFINE MODE — build (or extend) a schema ════ -->
      <div v-else-if="draft && draft.mode === 'define'" :key="'def-' + draft.id" class="dock-body">
        <section class="dock-editor">
          <q-input
            :model-value="draft.name" :dark="false" outlined dense
            :label="$t('maker.schema.name')"
            :disable="!!draft.templateId"
            @update:model-value="patch({ name: $event })"
          />

          <!-- Fork banner: the new schema will record its lineage -->
          <div v-if="!draft.templateId && draft.forkOf" class="dock-section-label">
            <q-icon name="call_split" size="12px" /> <i18n-t keypath="maker.schema.forking" scope="global"><template #name><b class="mono">{{ draft.forkOf.name }}</b></template></i18n-t>
          </div>

          <!-- Existing fields when extending a schema: append-only, locked -->
          <div v-if="draft.templateId && draft.template" class="field-locked-list">
            <div class="dock-section-label">{{ $t('maker.schema.existingFields') }}</div>
            <div v-for="s in draft.template.slots" :key="s.slotName" class="field-row field-row--locked">
              <span class="field-row__name mono">{{ s.slotName }}</span>
              <span class="kind-chip" :style="kindChipStyle(s.kind)">
                {{ s.kind ? kindName(s.kind) : $t('maker.schema.anyKind') }}
              </span>
              <!-- The field's LOCK declaration (slot locks, 2026-09-27):
                   locked = the platform's seams write it; chained = derived
                   from the chain origin named after the ⛓ (gold, the
                   bead's colour). Changed from the head's grid, not here. -->
              <span
                v-if="s.lock && s.lock !== 'unlocked'"
                class="lock-chip"
                :class="'is-' + s.lock"
                :title="s.lock === 'chained' ? $t('maker.schema.chainedTip', { origin: s.origin }) : $t('maker.schema.lockedTip')"
              >{{ s.lock === 'chained' ? '⛓ ' + s.origin : $t('maker.schema.locked') }}</span>
              <q-icon name="lock" size="12px" class="field-row__lock" />
            </div>
          </div>

          <div class="dock-section-label">
            {{ draft.templateId ? $t('maker.schema.newFields') : $t('maker.schema.fieldsHead') }}
          </div>
          <div class="field-list">
            <div v-for="(f, i) in draft.fields" :key="i" class="field-row">
              <LabelFieldPicker
                class="field-row__input"
                :model-value="f.labelId ? { id: f.labelId, name: f.name } : null"
                :placeholder="$t('maker.schema.pickField')"
                @update:model-value="patchField(i, { labelId: $event.id, name: $event.name })"
              />
              <q-select
                :model-value="f.kind" :dark="false" outlined dense
                class="field-row__kind"
                :options="kindOptions" emit-value map-options
                :label="$t('maker.schema.constraint')"
                @update:model-value="patchField(i, { kind: $event })"
              />
              <!-- THE CREATION STRATEGY (slot locks, 2026-09-27): a field
                   is declared unlocked (the owner's), LOCKED (the
                   platform's seams write it, a hand's edit is refused) or
                   CHAINED (derived from the record's chain origin — the
                   expression typed beside it, e.g. owner · moment ·
                   owner.ancestor · TARGET.moment — bound at every
                   instantiation and verified on every read; the viewers
                   draw it with the pioneer's gold bead). -->
              <q-select
                :model-value="f.lock || null" :dark="false" outlined dense
                class="field-row__lock-select"
                :options="lockOptions" emit-value map-options
                :label="$t('maker.schema.lock')"
                @update:model-value="patchField(i, { lock: $event, origin: $event === 'chained' ? (f.origin || 'owner') : '' })"
              />
              <q-input
                v-if="f.lock === 'chained'"
                :model-value="f.origin" :dark="false" outlined dense
                class="field-row__origin mono"
                :label="$t('maker.schema.origin')"
                placeholder="owner · moment · owner.ancestor · FIELD.owner"
                @update:model-value="patchField(i, { origin: $event })"
              />
              <button type="button" class="field-row__remove" :title="$t('maker.schema.removeField')"
                :disabled="draft.fields.length === 1 && !draft.templateId"
                @click="removeField(i)">
                <q-icon name="close" size="13px" />
              </button>
            </div>
          </div>
          <button type="button" class="field-add" @click="addField">
            <q-icon name="add" size="13px" /> {{ $t('maker.schema.addField') }}
          </button>

          <footer class="dock-foot">
            <span class="dock-hint">
              {{ $t('maker.schema.hint') }}
            </span>
            <q-space />
            <span v-if="errorMsg" class="dock-msg text-negative">{{ errorMsg }}</span>
            <span v-if="successMsg" class="dock-msg text-positive">{{ successMsg }}</span>
            <q-btn data-obs="dock.schema-builder.submit"
              unelevated dense no-caps size="sm" color="primary" icon="architecture"
              :label="draft.templateId ? $t('maker.schema.addFields') : $t('maker.schema.create')"
              :loading="busy"
              :disable="!canSubmit"
              @click="submit"
            />
          </footer>
        </section>

        <aside class="dock-side">
          <div class="dock-section-label">{{ $t('maker.schema.nextHead') }}</div>
          <p class="dock-side__text">
            <i18n-t keypath="maker.schema.nextText" scope="global">
              <template #instantiate><b>{{ $t('maker.schema.nextInstantiate') }}</b></template>
            </i18n-t>
          </p>
          <p class="dock-side__text">
            {{ $t('maker.schema.nextAppend') }}
          </p>
          <q-btn
            v-if="draft.templateId"
            unelevated dense no-caps size="sm" color="secondary" icon="add_box"
            :label="$t('maker.schema.instantiateThis')"
            class="q-mt-sm"
            @click="instantiate({ id: draft.templateId, name: draft.name })"
          />
        </aside>
      </div>
    </section>
  </transition>
</template>

<script>
import { defineComponent, ref, computed, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import { useSchemaBuilderStore, builderLabel } from 'src/stores/schemaBuilder'
import { useWindowsStore } from 'src/stores/windows'
import { useAuthStore } from 'src/stores/auth'
import { useNavStore } from 'src/stores/navigation'
import { skeletonService } from 'src/services/skeleton.service'
import { kindFor } from 'src/utils/kinds'
import { errorText, kindWord, t } from 'src/i18n'
import FriezeChecker from 'src/components/layout/FriezeChecker.vue'
import LabelFieldPicker from 'src/components/labels/LabelFieldPicker.vue'

// Every referenceable pathchain element kind — mirrors the API's
// VALID_SLOT_KINDS (secrets stay out: their hash is the invite credential).
// The three field locks (slot locks, 2026-09-27) — mirrors the API's
// LOCK_STATES; null submits as unlocked (no declaration row).
const LOCK_OPTIONS = [
  { labelKey: 'maker.schema.lockNone', value: null },
  { labelKey: 'maker.schema.lockLocked', value: 'locked' },
  { labelKey: 'maker.schema.lockChained', value: 'chained' }
]

// A constraint's value (a route's plural) → the kind the catalog names.
const KIND_OF = {
  entities: 'entity',
  nodes: 'node',
  posts: 'post',
  labels: 'label',
  paths: 'path',
  skeletons: 'skeleton',
  moments: 'moment',
  links: 'link'
}
const kindName = (value) => (KIND_OF[value] ? kindWord(KIND_OF[value], 2) : value)

export default defineComponent({
  name: 'SchemaBuilderDock',
  components: { FriezeChecker, LabelFieldPicker },

  setup () {
    const $q = useQuasar()
    const router = useRouter()
    const store = useSchemaBuilderStore()
    const windows = useWindowsStore()
    const auth = useAuthStore()
    store.load()

    const draft = computed(() => store.activeDraft)

    const busy = ref(false)
    const errorMsg = ref('')
    const successMsg = ref('')
    const flash = (okMsg, errMsg) => {
      successMsg.value = okMsg || ''
      errorMsg.value = errMsg || ''
      setTimeout(() => { successMsg.value = ''; errorMsg.value = '' }, 3500)
    }

    const patch = (p) => {
      if (draft.value) store.patchDraft(draft.value.id, p)
    }

    const kindOptions = computed(() => [
      { label: t('maker.schema.anyElement'), value: null },
      ...Object.keys(KIND_OF).map((value) => ({ label: kindName(value), value }))
    ])
    const lockOptions = computed(() => LOCK_OPTIONS.map((o) => ({ label: t(o.labelKey), value: o.value })))
    const tabLabel = builderLabel
    const tabIcon = (d) => d.mode === 'define' ? 'architecture' : 'add_box'

    const askDiscard = (d) => {
      const hasWork = d.mode !== 'start' &&
        ((d.name || '').trim() || (d.fields || []).some(f => f.labelId || (f.name || '').trim()))
      if (!hasWork) { store.removeDraft(d.id); return }
      $q.dialog({
        title: t('maker.schema.discardTitle'),
        message: t('maker.schema.discardText', { name: tabLabel(d) }),
        cancel: { flat: true, label: t('maker.schema.keep') },
        ok: { color: 'negative', flat: true, label: t('common.action.discard') }
      }).onOk(() => store.removeDraft(d.id))
    }

    const kindChipStyle = (kind) => {
      const c = kind ? kindFor(kind).color : 'rgba(90,100,110,0.8)'
      return { '--kind-color': c }
    }

    // ── start mode: schema list + search ─────────────────────
    const templates = ref([])
    const templatesLoading = ref(false)
    const loadTemplates = async () => {
      templatesLoading.value = true
      try {
        const r = await skeletonService.listTemplates()
        templates.value = r.success ? r.templates : []
      } catch (_) { templates.value = [] }
      templatesLoading.value = false
    }
    onMounted(loadTemplates)

    const schemaQuery = ref('')
    const schemaResults = ref([])
    const schemaSearching = ref(false)
    const loadMsg = ref('')
    let schemaTimer = null
    let schemaSeq = 0
    const runSchemaSearch = async () => {
      const seq = ++schemaSeq
      schemaSearching.value = true
      try {
        const r = await skeletonService.listTemplates(schemaQuery.value || '')
        if (seq === schemaSeq) schemaResults.value = r.success ? r.templates : []
      } catch (_) {
        if (seq === schemaSeq) schemaResults.value = []
      } finally {
        if (seq === schemaSeq) schemaSearching.value = false
      }
    }
    const onSchemaQueryInput = () => {
      clearTimeout(schemaTimer)
      schemaTimer = setTimeout(runSchemaSearch, 300)
    }

    const beginDefine = () => patch({ mode: 'define' })

    // Copy a schema's fields into a fresh define form (rename + modify).
    // Fields carry their label ids — a fork reuses the same vocabulary.
    // Submit goes through POST /skeletons/templates/:id/fork so the new
    // schema records its lineage (forked_from + spine ancestry).
    const forkSchema = (t) => {
      const d = (draft.value?.mode === 'start') ? draft.value : store.addDraft()
      store.patchDraft(d.id, {
        mode: 'define',
        templateId: null,
        template: null,
        name: '',
        forkOf: { id: t.id, name: t.name },
        fields: (t.slots || []).length
          ? t.slots.map(s => ({ labelId: s.labelId || null, name: s.slotName, kind: s.kind || null }))
          : [{ labelId: null, name: '', kind: null }]
      })
      store.setActive(d.id)
    }

    // Mint an empty instance of a schema and jump to its viewer to populate.
    const instantiate = async (schema) => {
      busy.value = true
      try {
        const r = await skeletonService.instantiateById(schema.id, {})
        if (r.success) {
          // THE SUB-STACK (2026-09-06 PM): "Instantiated", targeting the
          // fresh instance.
          try {
            useNavStore().recordAction('INSTANTIATE', {
              targetType: 'skeleton', targetId: r.skeleton.id, targetLabel: schema.name || r.skeleton.name || 'skeleton', targetPath: r.skeleton.path || null
            })
          } catch (_) { /* a mint must never fail because its log did */ }
          router.push('/skeletons/' + r.skeleton.id)
          store.minimize()
        } else {
          flash('', errorText(r, { fallback: t('maker.schema.instantiateFailed') }))
        }
      } catch (e) {
        flash('', errorText(e, { fallback: e?.message || t('maker.schema.instantiateFailed') }))
      } finally { busy.value = false }
    }

    // ── define mode ──────────────────────────────────────────
    const patchField = (i, p) => {
      const fields = draft.value.fields.map((f, j) => j === i ? { ...f, ...p } : f)
      patch({ fields })
    }
    const addField = () => patch({ fields: [...draft.value.fields, { labelId: null, name: '', kind: null, lock: null, origin: '' }] })
    const removeField = (i) => {
      const fields = draft.value.fields.filter((_, j) => j !== i)
      patch({ fields: fields.length ? fields : [{ labelId: null, name: '', kind: null, lock: null, origin: '' }] })
    }

    // A field is filled once a label backs it (legacy drafts may still carry
    // free-text names — those submit through the name path).
    const cleanFields = computed(() =>
      (draft.value?.fields || []).filter(f => f.labelId || (f.name || '').trim()))

    const canSubmit = computed(() => {
      if (!draft.value) return false
      if (draft.value.templateId) return cleanFields.value.length > 0
      return (draft.value.name || '').trim() && cleanFields.value.length > 0
    })

    const submit = async () => {
      const d = draft.value
      if (!d) return
      busy.value = true
      try {
        const slots = cleanFields.value.map(f => ({
          ...(f.labelId ? { labelId: f.labelId } : { name: f.name }),
          kind: f.kind,
          // The lock declaration rides the spec (slot locks, 2026-09-27);
          // the API validates a chained origin against the field list.
          ...(f.lock ? { lock: f.lock } : {}),
          ...(f.lock === 'chained' ? { origin: (f.origin || '').trim() } : {})
        }))
        const wasExtend = !!d.templateId
        const wasFork = !wasExtend && !!d.forkOf
        const r = wasExtend
          ? await skeletonService.addSlots(d.templateId, slots)
          : (wasFork
              ? await skeletonService.forkTemplate(d.forkOf.id, { name: d.name, slots })
              : await skeletonService.createTemplate(d.name, slots))
        if (r.success) {
          // THE SUB-STACK (2026-09-06 PM): one of three acts by what the
          // submit did — fields appended to an owned schema, a schema
          // forked under a new name, or a schema created from scratch.
          try {
            useNavStore().recordAction(wasExtend ? 'SLOT_DECLARE' : (wasFork ? 'SKELETON_FORK' : 'SKELETON_CREATE'), {
              targetType: 'skeleton', targetId: r.skeleton.id, targetLabel: r.skeleton.name || d.name || 'schema', targetPath: r.skeleton.path || null
            })
          } catch (_) { /* a mint must never fail because its log did */ }
          const slotsOut = (r.slots || []).map(s => ({ slotName: s.slotName, kind: s.kind || null, lock: s.lock || 'unlocked', origin: s.origin || null }))
          patch({
            templateId: r.skeleton.id,
            name: r.skeleton.name,
            template: { id: r.skeleton.id, name: r.skeleton.name, slots: slotsOut },
            forkOf: null,
            fields: [{ labelId: null, name: '', kind: null, lock: null, origin: '' }]
          })
          flash(wasExtend ? t('maker.schema.fieldsAdded') : (wasFork ? t('maker.schema.forked') : t('maker.schema.created')))
          loadTemplates()
          $q.dialog({
            title: wasExtend ? t('maker.schema.updatedTitle') : (wasFork ? t('maker.schema.forkedTitle') : t('maker.schema.createdTitle')),
            message: t('maker.schema.askInstantiate', { name: r.skeleton.name }),
            cancel: { flat: true, label: t('maker.schema.later') },
            ok: { flat: true, label: t('maker.schema.instantiate') }
          }).onOk(() => instantiate({ id: r.skeleton.id, name: r.skeleton.name }))
        } else {
          flash('', errorText(r, { fallback: t('maker.schema.failed') }))
        }
      } catch (e) {
        flash('', errorText(e, { fallback: e?.message || t('common.error.unknown') }))
      } finally { busy.value = false }
    }

    return {
      store,
      windows,
      auth,
      draft,
      busy,
      errorMsg,
      successMsg,
      patch,
      tabLabel,
      tabIcon,
      askDiscard,
      kindChipStyle,
      kindName,
      kindOptions,
      lockOptions,
      // start
      templates,
      templatesLoading,
      schemaQuery,
      schemaResults,
      schemaSearching,
      loadMsg,
      onSchemaQueryInput,
      beginDefine,
      forkSchema,
      instantiate,
      // define
      patchField,
      addField,
      removeField,
      canSubmit,
      submit
    }
  }
})
</script>

<style lang="scss" scoped>
// Shell, header bar, traffic lights and tab strip come from the shared
// .dock-window chrome in src/css/_components.scss; the footprint comes from
// .dock-window--creation there (so does maximize and the narrow-screen
// fallback). The builder's body layout and its COLORWAY live here.

// ── THE WINDOW'S COAT AND DIALS (2026-09-05, user ask: "and finally, for
// skeletons, we'll go deep-orange") ──
//
// THE FIRST COLORWAY THIS WINDOW HAS EVER HAD. Until today it wore the
// shared brown chrome — `--dock-rule` brown-3, `--dock-ink` brown-8,
// `--dock-well` brown-2, the plaque coat — plus three hard-coded `#00829c`
// accents, the cyan-teal a creation dock lights its tabs with when it has no
// dial of its own. It was the last of the four maker-family windows still
// dressed that way; the post window left in August, the uploader the same
// day, the labels window on 2026-09-04.
//
// LabelMakerDock's block verbatim, one family over — and like lime and cyan,
// stated by READING rather than by index, because deep-orange is a HOT ramp
// and its Material 500 (#ff5722, 2.81:1 on this coat) is a mark, not a fill:
//
//   -1  the pale  — the wells, the resting tab face, the veil (1.06:1)
//   -4  the mute  — the meta line, the resting pill rims (2.10:1)
//   -8  ⭐ the contrast — every accent, via `--schemas-contrast` (3.55:1)
//   -10 the deep  — the strong edge, the tab-hover ink (5.08:1)
//
// It lands almost exactly on the teal the uploader used to wear (3.26 / 4.73
// at the same two rungs), which is deliberate: this window and that one share
// a footprint, so they should differ in HUE and match in WEIGHT.
//
// ⚠ `--dock-coat` here is the FOURTH sanctioned break in the one-plaque law
// — `fsck --static`'s `dock-coat` witness knows this file by name
// (`SchemaBuilderDock.vue` → `--schemas-coat`), as it knows the maker's,
// the uploader's and the labels window's. Same two standing rules: the value
// is a background LAYER LIST legal only in a `background:` shorthand, and a
// FIFTH window wanting its own sheet gets added to that map on purpose. Four
// of six now; chat and the dashboard still share the bar's plaque, and the
// law's argument — a colorway is its lines, wells and ink, never its sheet —
// is what those two still stand on.
//
// LabelFieldPicker / SlotRefPicker mount the SHARED label tree inside this
// window (LabelTreeMini + LabelTreeMiniNode, the same components the labels
// window fills its left half with). They read one dial pair,
// `--ltm-accent` / `--ltm-accent-rgb`, so turning it here re-tones the forest
// under this roof and nowhere else — the same mechanism, and the same reason,
// as MakerHeader's `--maker-*` under the uploader.
.schema-dock {
  --dock-coat: var(--schemas-coat);
  // (`--dock-glow` stood here 2026-09-05 → 09-07: the open-window light, this
  // family's Material 200 feeding three shadow layers on the shared footprint.
  // Retired by the user's ask for "a thin grey shadow instead" — the cast is
  // one grey layer on `.dock-window--creation` now and no window sets a tone
  // for it, so every tone in this colorway is a rung of the ladder again. The
  // chip's lit glyph on the bar kept its own `--chip-glow`.)
  --dock-rule: var(--schemas-contrast);
  // ⚠ THE FAMILY MOVED ON 2026-09-07 (user ask: "skeletons -> yellow") — the levels named here
  // are yellow's now; the dials above them follow in `_tokens.scss`.
  // ⚠ `--yellow-deep` is HAND-MIXED: yellow's contrast is already its 900, and
  // that 900 is the family's ceiling (2.4:1 on the coat) — read `$yellow-*`.
  --dock-rule-strong: var(--yellow-deep);
  --dock-ink: var(--schemas-contrast);
  --dock-ink-mute: var(--yellow-9);
  --dock-well: var(--yellow-1);
  // The band under the header's PLATE (2026-09-26): the family's darkest
  // rung — `--yellow-deep`, the hand-mixed step, since yellow's own 900 is
  // the family's ceiling and reads as the contrast here, not as a plate.
  // The wave is the platform's cream, stated once on `.dock-window__frieze`
  // in `_components.scss` — not a per-window dial.
  --dock-frieze: var(--yellow-deep);
  --ltm-accent: var(--schemas-contrast);
  --ltm-accent-rgb: var(--yellow-10-rgb);
  --q-primary: var(--schemas-contrast);
}

// The one brown in the shared chrome that is NOT a dial — the tab-hover ink,
// written `var(--brown-10, #3e2723)` inline. The window's deep step, as in
// the other three.
.dock-tab:hover { color: var(--yellow-deep); }

// ── THE HEADER PLATE — MakerDock's `.dock-bar__plate`, dial for dial, in
// this window's contrast. Same scoping argument: the plate is stated at the
// window, never on the shared `.dock-bar`, and its rim is SOLID because up
// here the plate is the window's one NAME. ──
.dock-bar__plate {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 8px;
  border: 1px solid var(--schemas-contrast);
  border-radius: 4px;
  background: rgba(var(--ink-rgb), 0.04);
  transition: background 0.12s, border-color 0.12s;

  .dock-bar__icon { color: var(--schemas-contrast); opacity: 0.85; }
  .dock-bar__title { color: var(--schemas-contrast); }
}

// ── Schema tabs — the lit lip and the new-tab glyph read the window's own
// contrast, not the shared chrome's `#00829c` (which keeps lighting the two
// docks that have no colorway). Scoped here, so a plain two-class rule
// outranks the global one — no `:deep()`, as in the other three. ──
.dock-tab.is-active { box-shadow: inset 0 2px 0 var(--schemas-contrast); }
.dock-tab--new:hover { color: var(--schemas-contrast); }

// A TITLE — this window's section headings letter in its contrast tone, the
// rule RefBrowser and FileExplorer already draw in theirs: words that NAME
// are one colour, words that ARE something are ink.
.dock-section-label {
  font-size: 0.7em;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--schemas-contrast);
  font-family: var(--font-mono);
}

.dock-msg { font-size: 0.78em; }

.dock-hint {
  font-size: 0.72em;
  color: var(--ink-mute);
  line-height: 1.35;
  max-width: 52ch;
}

.dock-foot {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
  margin-top: auto;
}

// ── Start mode ──
.dock-start {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  flex: 1;
  min-height: 0;
  padding: 14px 16px;
  overflow-y: auto;
}

.start-col {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.start-define {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  padding: 14px;
  border: 1px solid rgba(var(--ink-rgb), 0.18);
  border-radius: var(--radius-md);
  background: var(--paper-card);
  cursor: pointer;
  text-align: left;
  transition: border-color 0.12s, box-shadow 0.12s;

  &:hover { border-color: rgba(var(--yellow-10-rgb), 0.5); box-shadow: var(--shadow-soft); }
}

.start-define__title {
  font-weight: 700;
  font-size: 0.9em;
  color: var(--ink);
}

.start-define__sub {
  font-size: 0.74em;
  color: var(--ink-mute);
  line-height: 1.4;
}

.start-label {
  font-size: 0.7em;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--ink-soft);
  font-family: var(--font-mono);
  margin-top: 4px;
}

.start-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  overflow-y: auto;
  max-height: 260px;
  padding: 6px;
  border-radius: var(--radius-sm);
  background: rgba(var(--ink-rgb), 0.05);
  box-shadow:
    inset 0 2px 5px rgba(var(--ink-rgb-deep), 0.14),
    inset 0 -1px 0 rgba(255, 255, 255, 0.35);

  &--tall { max-height: none; flex: 1; }
}

.start-list__state {
  padding: 16px 8px;
  text-align: center;
  font-size: 0.76em;
  color: var(--ink-mute);
}

.start-tmpl {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 6px 8px;
  border: 1px solid rgba(var(--ink-rgb), 0.14);
  border-radius: 7px;
  background: var(--paper-card);
  text-align: left;
}

.start-tmpl__name {
  // the name gives way first, down to a readable stub; then the meta line
  flex-shrink: 9999;
  min-width: 36px;
  font-size: 0.78em;
  font-weight: 600;
  color: var(--ink);
  text-decoration: none;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  &:hover { color: var(--schemas-contrast); }
}

.start-tmpl__meta {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 0.66em;
  color: var(--ink-mute);
  white-space: nowrap;
}

.start-tmpl__actions {
  margin-left: auto;
  display: inline-flex;
  gap: 4px;
  flex-shrink: 0;
}

.start-tmpl__btn {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  height: 22px;
  padding: 0 7px;
  border: 1px solid rgba(var(--ink-rgb), 0.16);
  border-radius: var(--radius-pill);
  background: rgba(255, 255, 255, 0.7);
  color: var(--ink-soft);
  font-size: 0.64em;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  cursor: pointer;
  transition: border-color 0.12s, color 0.12s;

  &:hover { border-color: rgba(var(--yellow-10-rgb), 0.5); color: var(--schemas-contrast); }
}

// ── Body (define mode) ──
.dock-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(240px, 300px);
  gap: 12px;
  flex: 1;
  min-height: 0;
  padding: 12px 14px;
}

.dock-editor {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  min-height: 0;
  overflow-y: auto;
}

.dock-side {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 0;
  overflow-y: auto;
  background: var(--paper-card);
  border: 1px solid rgba(var(--ink-rgb), 0.16);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-soft);
  padding: 10px 12px;
}

.dock-side__text {
  font-size: 0.76em;
  color: var(--ink-soft);
  line-height: 1.5;
  margin: 0;
}

// ── Define mode fields ──
.field-list, .field-locked-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-row {
  display: flex;
  align-items: center;
  gap: 8px;

  &--locked {
    padding: 5px 10px;
    border: 1px solid rgba(var(--ink-rgb), 0.12);
    border-radius: 7px;
    background: rgba(var(--ink-rgb), 0.04);
  }
}

.field-row__input { flex: 1; }
.field-row__kind { width: 160px; flex-shrink: 0; }
// The lock declaration + a chained field's origin (slot locks, 2026-09-27).
.field-row__lock-select { width: 150px; flex-shrink: 0; }
.field-row__origin { width: 170px; flex-shrink: 0; }
.lock-chip {
  display: inline-flex;
  align-items: center;
  height: 18px;
  padding: 0 8px;
  border-radius: var(--radius-pill);
  font-family: var(--font-mono);
  font-size: 0.62em;
  letter-spacing: 0.02em;
  flex-shrink: 0;
  color: rgba(var(--ink-rgb), 0.7);
  background: rgba(var(--ink-rgb), 0.08);
  &.is-chained { color: #5f4700; background: var(--verdict-chained, #d5a72a); border: 1px solid var(--verdict-chained-rim, #a67c00); }
}

.field-row__name {
  font-size: 0.78em;
  font-weight: 600;
  color: var(--ink);
  flex: 1;
}

.field-row__lock { color: rgba(var(--ink-rgb), 0.35); }

.field-row__remove {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: rgba(var(--ink-rgb), 0.5);
  cursor: pointer;

  &:hover:not(:disabled) { background: rgba(var(--coral-rgb), 0.14); color: var(--coral-deep); }
  &:disabled { opacity: 0.25; cursor: default; }
}

.field-add {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: 1px dashed rgba(var(--ink-rgb), 0.3);
  border-radius: var(--radius-pill);
  background: none;
  padding: 3px 10px;
  font-size: 0.72em;
  color: var(--ink-soft);
  cursor: pointer;

  &:hover { border-color: rgba(var(--yellow-10-rgb), 0.5); color: var(--schemas-contrast); }
}

.kind-chip {
  display: inline-flex;
  align-items: center;
  height: 18px;
  padding: 0 8px;
  border-radius: var(--radius-pill);
  font-family: var(--font-mono);
  font-size: 0.62em;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #fff;
  background: var(--kind-color, #5b6c82);
  flex-shrink: 0;
}

// The stacked layout, on a narrow screen or in a window whose edge was pulled
// in (2026-12-28: `creation-dock` is the window, _components.scss).
@mixin stacked {
  .dock-body, .dock-start { grid-template-columns: 1fr; overflow-y: auto; }
}
@media (max-width: 900px) { @include stacked; }
@container creation-dock (max-width: 560px) { @include stacked; }
</style>
