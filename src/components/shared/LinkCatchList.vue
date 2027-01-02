<template>
  <!-- What the editor recognised (`composables/useLinkCatch` holds the logic),
       one glowing row each, in the neon of what it is:
         a LINK or FILE   teal: Add (mints its node), or Use it when the
                          author already has it
         an ELEMENT       its kind's neon: Embed; once embedded, switch
                          between mini viewer and pill, or undo
       × keeps the text as it stands. Nothing shows while there is nothing to
       say. -->
  <div v-if="catches.length" class="link-catches">
    <div
      v-for="c in catches" :key="c.key"
      class="link-catch"
      :class="{ 'is-dup': !!c.existing, 'is-busy': c.busy, 'is-error': !!c.error, 'is-file': c.kind === 'file', 'is-embedded': c.embedded }"
      :style="{ '--catch-neon': neonFor(kindOf(c)), '--catch-ink': kindFor(kindOf(c)).ink }"
      :data-kind="c.kind"
      :data-element="c.kind === 'element' ? kindOf(c) : null"
      role="status"
    >
      <q-icon :name="glyphOf(c)" size="15px" class="link-catch__icon" />
      <span class="link-catch__text">
        <span class="link-catch__url" :title="nameOf(c)">{{ nameOf(c) }}</span>
        <span class="link-catch__meta">{{ metaOf(c) }}</span>
      </span>
      <template v-if="c.kind === 'element'">
        <q-btn
          v-if="c.embedded"
          unelevated dense no-caps size="sm" :icon="c.display === 'mini' ? 'sym_o_pill' : 'web_asset'"
          class="link-catch__use" :label="c.display === 'mini' ? $t('shared.editor.asPill') : $t('shared.editor.asMini')"
          @click="$emit('use', c)"
        />
        <q-btn
          v-if="c.embedded"
          unelevated dense no-caps size="sm" icon="undo"
          class="link-catch__use link-catch__undo" :label="$t('shared.catch.undo')" :title="$t('shared.catch.keepText')"
          @click="$emit('undo', c)"
        />
        <q-btn
          v-else
          unelevated dense no-caps size="sm" icon="web_asset"
          class="link-catch__add" :label="$t('shared.catch.embed')"
          @click="$emit('add', c)"
        />
      </template>
      <q-btn
        v-else-if="c.existing"
        unelevated dense no-caps size="sm" icon="link"
        class="link-catch__use" :label="$t('shared.catch.use')"
        :title="$t('shared.catch.useHint', { id: c.existing.id })"
        @click="$emit('use', c)"
      />
      <q-btn
        v-else-if="!c.error"
        unelevated dense no-caps size="sm" :icon="c.kind === 'link' ? 'add_link' : 'upload_file'"
        class="link-catch__add" :label="c.kind === 'link' ? $t('shared.catch.addLink') : $t('shared.catch.addFile')"
        :loading="c.busy" @click="$emit('add', c)"
      />
      <button
        type="button" class="link-catch__x"
        :title="c.embedded ? $t('common.action.close') : c.kind === 'file' ? $t('shared.catch.leaveFile') : $t('shared.catch.keepText')"
        :disabled="c.busy" @click="$emit('dismiss', c)"
      >
        <q-icon name="close" size="12px" />
      </button>
    </div>
  </div>
</template>

<script>
import { defineComponent } from 'vue'
import { t, kindWord, sizeText } from 'src/i18n'
import { kindFor, neonFor } from 'src/utils/kinds'

const FILE_GLYPH = [
  [/^image\//, 'image'], [/^video\//, 'movie'], [/^audio\//, 'music_note'], [/pdf$/, 'picture_as_pdf'], [/^text\//, 'description']
]

const sizeOf = (n) => (n >= 1048576 ? sizeText(n / 1048576, 1, 'MB') : n >= 1024 ? sizeText(Math.round(n / 1024), 0, 'KB') : sizeText(n, 0, 'B'))

export default defineComponent({
  name: 'LinkCatchList',
  props: {
    // useLinkCatch's `catches` — the READY ones of the host's scope.
    catches: { type: Array, default: () => [] }
  },
  emits: ['add', 'use', 'undo', 'dismiss'],
  setup () {
    const kindOf = (c) => (c.kind === 'element' ? c.row?.kind || 'nodes' : 'nodes')
    const nameOf = (c) => (c.kind === 'element' ? c.label || c.row?.primary || c.raw : c.kind === 'link' ? c.url : c.name)
    const glyphOf = (c) => {
      if (c.kind === 'element') return kindFor(kindOf(c)).icon
      if (c.kind === 'link') return c.embed?.icon || c.existing?.icon || 'link'
      const t = c.file?.type || ''
      return (FILE_GLYPH.find(([re]) => re.test(t)) || [null, 'attach_file'])[1]
    }
    const metaOf = (c) => {
      if (c.error) return c.error
      if (c.kind === 'element') {
        const word = kindWord(kindFor(kindOf(c)).kind)
        return t(c.embedded ? 'shared.catch.embedded' : 'shared.catch.found', { kind: word.charAt(0).toUpperCase() + word.slice(1) })
      }
      const what = c.kind === 'link' ? (c.embed?.provider || '') : sizeOf(c.size || 0)
      if (c.existing) return what ? t('shared.catch.existingWhat', { what, id: c.existing.id }) : t('shared.catch.existing', { id: c.existing.id })
      return c.kind === 'link'
        ? (what ? t('shared.catch.linkWhat', { what }) : t('shared.catch.link'))
        : t('shared.catch.file', { what })
    }
    return { glyphOf, kindFor, kindOf, metaOf, nameOf, neonFor }
  }
})
</script>

<style lang="scss" scoped>
// `--catch-neon` is the kind's A400 (`--neon-*`), `--catch-ink` its own ink.
// The list never grows the host past its share: it scrolls after three rows.
.link-catches {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex-shrink: 0;
  max-height: 108px;
  overflow-y: auto;
  // Room for the glow — an overflow box clips its children's shadows.
  padding: 4px 5px;
}

.link-catch {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 2px 4px 2px 7px;
  border: 1.5px solid var(--catch-neon);
  border-radius: 4px;
  background: color-mix(in srgb, var(--catch-neon) 9%, var(--light-cream));
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--catch-neon) 20%, transparent), 0 0 9px color-mix(in srgb, var(--catch-neon) 45%, transparent);
  min-width: 0;

  &.is-error { border-color: var(--q-negative, #c10015); box-shadow: none; }
}

.link-catch__icon { color: var(--catch-ink); flex-shrink: 0; }

.link-catch__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
  line-height: 1.25;
}

.link-catch__url {
  font-family: var(--font-mono);
  font-size: 0.72em;
  color: var(--catch-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.link-catch__meta {
  font-size: 0.68em;
  color: var(--ink-mute);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  .is-error & { color: var(--q-negative, #c10015); }
}

.link-catch__add {
  flex-shrink: 0;
  background: var(--catch-neon);
  color: var(--catch-ink);
  font-weight: 600;
}

// indigo, blue and red are deep enough to carry white
[data-element='posts'], [data-element='links'], [data-element='labels'] {
  .link-catch__add { color: #fff; }
}

.link-catch__use {
  flex-shrink: 0;
  background: transparent;
  color: var(--catch-ink);
  border: 1px solid color-mix(in srgb, var(--catch-ink) 50%, transparent);
  font-weight: 600;
}

.link-catch__x {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--catch-ink);
  cursor: pointer;

  &:hover:not(:disabled) { background: color-mix(in srgb, var(--catch-ink) 10%, transparent); }
  &:disabled { opacity: 0.35; cursor: default; }
}
</style>
