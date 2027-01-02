<template>
  <!-- FILES, as a tab of the capture window: one field to drop on or click,
       filling the tab, with the plate in its corner. Staged files show as
       tiles (an image as itself, a video as its first frame, anything else as
       its kind's glyph). They live in the tab until they are uploaded. -->
  <div class="files">
    <div
      class="drop-zone"
      :class="{ 'is-over': dragOver, 'has-files': tab.staged.length }"
      @dragover.prevent="dragOver = true"
      @dragleave.prevent="dragOver = false"
      @drop.prevent="onDrop"
      @click="fileInput.click()"
    >
      <q-icon name="cloud_upload" size="24px" class="drop-zone__icon" />
      <div class="drop-zone__hint">{{ $t('capture.file.drop') }}</div>
      <input ref="fileInput" type="file" multiple class="drop-zone__input" @click.stop @change="onBrowse">
      <div class="drop-zone__plate" @click.stop>
        <q-btn data-obs="dock.capture.upload"
          unelevated dense no-caps size="sm" icon="upload" class="cap-plate"
          :label="label" :loading="tab.busy" :disable="!tab.staged.length || tab.busy"
          @click="submit"
        />
      </div>
    </div>

    <div v-if="tab.staged.length" class="staged-grid">
      <div v-for="(f, i) in tab.staged" :key="`${f.name}-${i}`" class="staged-tile" :title="f.name">
        <img v-if="kindOf(f) === 'image'" class="staged-tile__media" :src="previewFor(f)" alt="">
        <video v-else-if="kindOf(f) === 'video'" class="staged-tile__media" :src="previewFor(f)" muted playsinline preload="metadata" />
        <span v-else class="staged-tile__blank">
          <q-icon :name="iconOf(f)" size="22px" />
          <span class="mono staged-tile__ext">.{{ extOf(f.name) }}</span>
        </span>
        <span class="staged-tile__strip">
          <span class="staged-tile__name">{{ f.name }}</span>
          <span class="staged-tile__size mono">{{ formatBytes(f.size) }}</span>
        </span>
        <button type="button" class="staged-tile__x" :title="$t('capture.file.unstage')" :disabled="tab.busy" @click.stop="unstage(i)">
          <q-icon name="close" size="12px" />
        </button>
      </div>
    </div>

    <p v-for="(e, i) in errors" :key="i" class="files__msg text-negative">
      {{ e.filename ? `${e.filename}: ` : '' }}{{ e.message }}
    </p>
    <p v-if="done" class="files__msg text-positive">{{ $t('capture.file.done') }}</p>
  </div>
</template>

<script>
import { defineComponent, ref, computed, onBeforeUnmount } from 'vue'
import { useCaptureStore } from 'src/stores/capture'
import { useNavStore } from 'src/stores/navigation'
import { nodeService } from 'src/services/node.service'
import { uploadCodeFor } from 'src/utils/navActions'
import { formatBytes } from 'src/utils/nodeContent'
import { UPLOAD_CAP, appendOwner } from './captureMedia'
import { errorText, t } from 'src/i18n'

// the browser's own word first (the MIME type), the extension where it has none
const KIND_BY_EXT = {
  md: 'text', txt: 'text', png: 'image', jpg: 'image', jpeg: 'image', gif: 'image', webp: 'image', svg: 'image', mp4: 'video', webm: 'video', mov: 'video', mp3: 'audio', wav: 'audio', ogg: 'audio', m4a: 'audio'
}
const KIND_ICON = { text: 'notes', audio: 'music_note' }

export default defineComponent({
  name: 'FileFace',
  props: {
    tab: { type: Object, required: true },
    active: { type: Boolean, default: false },
    report: { type: Function, required: true }
  },
  setup (props) {
    const store = useCaptureStore()
    const tab = props.tab // one face per tab, for the tab's whole life
    const fileInput = ref(null)
    const dragOver = ref(false)
    const errors = ref([])
    const done = ref(false)

    const extOf = (name) => {
      const e = String(name || '').toLowerCase().split('.').pop()
      return /^[a-z0-9]{1,10}$/.test(e) ? e : 'bin'
    }
    const kindOf = (f) => {
      const major = (f.type || '').split('/')[0]
      return ['image', 'video', 'audio', 'text'].includes(major) ? major : (KIND_BY_EXT[extOf(f.name)] || 'binary')
    }
    const iconOf = (f) => KIND_ICON[kindOf(f)] || 'attach_file'

    // An object URL pins its file in memory until it is revoked: the map is
    // the list of what is still owed a revoke.
    const previews = new Map()
    const previewFor = (f) => {
      if (!previews.has(f)) previews.set(f, URL.createObjectURL(f))
      return previews.get(f)
    }
    const forget = (f) => {
      if (!previews.has(f)) return
      URL.revokeObjectURL(previews.get(f))
      previews.delete(f)
    }
    onBeforeUnmount(() => { for (const f of [...previews.keys()]) forget(f) })

    const add = (list) => {
      if (tab.busy) return
      const all = Array.from(list || [])
      errors.value = all.filter(f => f.size > UPLOAD_CAP)
        .map(f => ({ filename: f.name, message: t('capture.file.overCap', { size: formatBytes(UPLOAD_CAP) }) }))
      done.value = false
      store.patchTab(tab, { staged: [...tab.staged, ...all.filter(f => f.size <= UPLOAD_CAP)] })
    }
    const onDrop = (e) => { dragOver.value = false; add(e.dataTransfer?.files) }
    const onBrowse = (e) => { add(e.target.files); e.target.value = '' }
    const unstage = (i) => {
      forget(tab.staged[i])
      store.patchTab(tab, { staged: tab.staged.filter((_, k) => k !== i) })
    }

    const label = computed(() => tab.staged.length > 1
      ? t('capture.file.uploadCount', { count: tab.staged.length }, tab.staged.length)
      : t('capture.file.upload'))

    const submit = async () => {
      if (!tab.staged.length || tab.busy) return
      const files = [...tab.staged]
      store.patchTab(tab, { busy: true })
      errors.value = []
      done.value = false
      try {
        const fd = new FormData()
        for (const f of files) fd.append('files', f, f.name)
        appendOwner(fd, tab)
        const r = await nodeService.upload(fd)
        const failed = r.errors || []
        if (r.success && r.nodes?.length) {
          // the ones that did not go up stay staged, each with its reason
          const names = failed.map(e => e.filename)
          const left = files.filter(f => names.includes(f.name))
          files.filter(f => !left.includes(f)).forEach(forget)
          store.patchTab(tab, { staged: left })
          errors.value = failed
          done.value = !failed.length
          // one act per upload, named by what went up
          try {
            const first = r.nodes[0]
            useNavStore().recordAction(uploadCodeFor(files), {
              targetType: 'node',
              targetId: first.id ?? null,
              targetLabel: r.nodes.length === 1 ? (first.file?.name || 'file') : `${r.nodes.length} files`,
              targetPath: first.path || null
            })
          } catch (_) { /* an upload must never fail because its log did */ }
          props.report(r.nodes, 'upload_file', !!r.labeling)
        } else {
          errors.value = failed.length ? failed : [{ message: errorText(r, { fallback: t('capture.take.uploadFailed') }) }]
        }
      } catch (e) {
        errors.value = [{ message: errorText(e, { fallback: e?.message || t('capture.take.uploadFailed') }) }]
      } finally {
        store.patchTab(tab, { busy: false })
      }
    }

    return { fileInput, dragOver, errors, done, label, extOf, kindOf, iconOf, previewFor, formatBytes, onDrop, onBrowse, unstage, submit }
  }
})
</script>

<style lang="scss" scoped>
.files {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
  min-height: 0;
}
// Alone it takes the whole tab; with files staged it splits the room with
// their grid.
.drop-zone {
  position: relative;
  flex: 1 1 0;
  min-height: 96px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  padding: 10px 12px 38px;
  border: 1px dashed var(--dock-ink-mute);
  border-radius: var(--radius-md);
  background: rgba(255, 255, 255, 0.4);
  text-align: center;
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s;

  &.has-files { flex-grow: 0.6; }
  &.is-over,
  &:hover {
    border-color: var(--dock-ink);
    background: rgba(var(--teal-7-rgb), 0.06);
  }
}
.drop-zone__icon { color: var(--dock-ink-mute); }
.drop-zone__hint { font-size: 0.78em; color: var(--dock-ink-mute); }
.drop-zone__input { display: none; }
.drop-zone__plate {
  position: absolute;
  right: 8px;
  bottom: 8px;
  cursor: default;
}

.staged-grid {
  flex: 1 1 0;
  min-height: 96px;
  overflow-y: auto;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(118px, 1fr));
  gap: 6px;
  align-content: start;
  scrollbar-width: thin;
  scrollbar-color: rgba(var(--ink-rgb), 0.3) transparent;
}
.staged-tile {
  position: relative;
  display: flex;
  flex-direction: column;
  aspect-ratio: 16 / 11;
  border: 1px solid rgba(var(--ink-rgb), 0.14);
  border-radius: 7px;
  background: var(--paper-card);
  overflow: hidden;
  text-align: left;
}
.staged-tile__media {
  flex: 1;
  min-height: 0;
  width: 100%;
  object-fit: cover;
}
.staged-tile__blank {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  .q-icon { color: var(--dock-ink); }
}
.staged-tile__ext { font-size: 0.6em; color: var(--ink-soft); }
.staged-tile__strip {
  display: flex;
  align-items: baseline;
  gap: 5px;
  padding: 2px 6px 3px;
  background: rgba(255, 255, 255, 0.92);
  border-top: 1px solid rgba(var(--ink-rgb), 0.1);
}
.staged-tile__name {
  flex: 1;
  font-size: 0.62em;
  font-weight: 600;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.staged-tile__size { font-size: 0.56em; color: var(--ink-mute); white-space: nowrap; }
.staged-tile__x {
  position: absolute;
  top: 3px;
  right: 3px;
  width: 18px;
  height: 18px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.45);
  color: #fff;
  cursor: pointer;
  &:hover { background: rgba(0, 0, 0, 0.65); }
}
.files__msg { margin: 0; font-size: 0.74em; flex-shrink: 0; }
</style>
