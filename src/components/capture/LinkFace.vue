<template>
  <!-- A LINK, as a tab of the capture window: one field for the address. Once
       it reads as one, two questions are asked of the API: what is it (the
       provider, `EMBED_RULE`) and does the author hold it already. A new link
       is added as a LINK node; one already held shows its node instead. -->
  <form class="link" @submit.prevent="add">
    <div class="link__row">
      <q-icon :name="embed?.icon || 'link'" size="18px" class="link__glyph" />
      <input
        ref="field"
        :value="tab.url"
        class="link__input"
        type="text"
        inputmode="url"
        autocomplete="off"
        spellcheck="false"
        :placeholder="$t('capture.link.placeholder')"
        :aria-label="$t('capture.link.placeholder')"
        :readonly="tab.busy"
        @input="onInput($event.target.value)"
        @paste="onPaste"
      >
      <q-btn data-obs="dock.capture.add-link"
        type="submit" unelevated dense no-caps size="sm" icon="add_link" class="cap-plate"
        :label="$t('capture.link.add')" :loading="tab.busy" :disable="!url || !!existing || asking || tab.busy"
      />
    </div>
    <div class="link__card" :class="{ 'is-known': !!existing }" aria-live="polite">
      <span v-if="error" class="text-negative">{{ error }}</span>
      <template v-else-if="existing">
        <span>{{ $t('capture.link.known') }}</span>
        <MicroChip kind="nodes" :id="existing.id" :path="existing.path" type-icon="link" />
      </template>
      <q-spinner v-else-if="asking" size="14px" />
      <span v-else-if="url">{{ embed?.provider ? $t('capture.link.as', { name: embed.provider }) : $t('capture.link.plain', { name: hostOf(url) }) }}</span>
      <span v-else-if="done" class="text-positive">{{ $t('capture.link.done') }}</span>
      <span v-else>{{ tab.url.trim() ? $t('capture.link.notYet') : $t('capture.link.hint') }}</span>
    </div>
  </form>
</template>

<script>
import { defineComponent, ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useCaptureStore } from 'src/stores/capture'
import { useNavStore } from 'src/stores/navigation'
import { nodeService } from 'src/services/node.service'
import { embedService } from 'src/services/embed.service'
import { findLinks } from 'src/utils/linkCatch'
import { srcFromEmbedMarkup } from 'src/utils/embedMarkup'
import { hostOf } from 'src/composables/useLinkCatch'
import MicroChip from 'src/components/shared/MicroChip.vue'
import { errorText, t } from 'src/i18n'

const ASK_MS = 400

export default defineComponent({
  name: 'LinkFace',
  components: { MicroChip },
  props: {
    tab: { type: Object, required: true },
    active: { type: Boolean, default: false },
    report: { type: Function, required: true }
  },
  setup (props) {
    const store = useCaptureStore()
    const tab = props.tab // one face per tab, for the tab's whole life
    const field = ref(null)
    const embed = ref(null)
    const existing = ref(null)
    const asking = ref(false)
    const failure = ref(null)
    const error = computed(() => (failure.value ? failure.value() : ''))
    const done = ref(false)

    // the field holds one address and nothing else; `example.com/x` is read
    // as https
    const url = computed(() => {
      const s = (tab.url || '').trim()
      if (!s || /\s/.test(s)) return ''
      const full = /^[a-z][a-z0-9+.-]*:/i.test(s) ? s : 'https://' + s
      return findLinks(full)[0] || ''
    })

    let timer = null
    let turn = 0
    const ask = async () => {
      const mine = ++turn
      const who = tab.authorEntityId || null
      const [what, dup] = await Promise.allSettled([embedService.resolve(url.value), nodeService.lookupLink(url.value, who)])
      if (mine !== turn) return
      embed.value = (what.status === 'fulfilled' && what.value?.embed) || null
      existing.value = (dup.status === 'fulfilled' && dup.value?.existing) || null
      asking.value = false
    }
    watch([url, () => tab.authorEntityId], ([now]) => {
      clearTimeout(timer)
      turn++
      embed.value = null
      existing.value = null
      asking.value = !!now
      if (now) timer = setTimeout(ask, ASK_MS)
    }, { immediate: true })

    const onInput = (v) => {
      failure.value = null
      done.value = false
      store.patchTab(tab, { url: v })
    }
    // a provider's embed snippet carries one address
    const onPaste = (e) => {
      const src = srcFromEmbedMarkup(e.clipboardData?.getData('text/plain') || '')
      if (!src) return
      e.preventDefault()
      onInput(src)
    }

    const add = async () => {
      if (!url.value || existing.value || asking.value || tab.busy) return
      const sent = url.value
      store.patchTab(tab, { busy: true })
      failure.value = null
      try {
        const r = await nodeService.create({ content: sent, typeId: 3, labelIds: [...tab.labelIds], authorEntityId: tab.authorEntityId || undefined })
          .catch(e => ({ success: false, error: e?.response?.data?.error || { message: e?.message } }))
        if (!r.success || !r.node?.path) {
          failure.value = () => errorText(r, { fallback: t('common.useLinkCatch.linkFailed') })
          if (r.error?.code === 40901) { failure.value = null; await ask() } // held since the question was asked
          return
        }
        try {
          useNavStore().recordAction('CREATE_LINK', { targetType: 'node', targetId: r.node.id ?? null, targetLabel: hostOf(sent), targetPath: r.node.path })
        } catch (_) { /* a link must never fail because its log did */ }
        store.patchTab(tab, { url: '' })
        done.value = true
        props.report([r.node], 'link')
        // links do not pass the upload door, so labels are asked for here
        nodeService.requestLabelSuggestions(r.node.id)
          .then(q => { if (q?.success) props.report([r.node], 'link', true) })
          .catch(() => { /* a link never fails because its labels did */ })
      } finally {
        store.patchTab(tab, { busy: false })
      }
    }

    const focus = async () => { await nextTick(); field.value?.focus() }
    onMounted(() => { if (props.active) focus() })
    watch(() => props.active, (on) => { if (on) focus() })
    onBeforeUnmount(() => { clearTimeout(timer); turn++ })

    return { field, url, embed, existing, asking, error, done, onInput, onPaste, add, hostOf }
  }
})
</script>

<style lang="scss" scoped>
.link {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
  min-height: 0;
}
.link__row {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 38px;
  padding: 0 6px 0 10px;
  border: 1px solid var(--dock-rule);
  border-radius: 6px;
  background: var(--paper-card);
  flex-shrink: 0;
  &:focus-within { border-color: var(--dock-rule-strong); }
}
.link__glyph { color: var(--dock-ink); flex-shrink: 0; }
.link__input {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: 0;
  background: none;
  color: var(--ink-1);
  font-size: 0.85em;
  outline: none;
}
.link__card {
  flex: 1;
  min-height: 72px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  align-content: center;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  border: 1px dashed var(--dock-ink-mute);
  border-radius: var(--radius-md);
  background: rgba(255, 255, 255, 0.4);
  color: var(--dock-ink-mute);
  font-size: 0.78em;
  text-align: center;
  &.is-known { background: var(--dock-well); border-style: solid; }
}
</style>
