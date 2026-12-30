<template>
  <!-- THE TYPING SECTION (keylogger wave 1) — a node's typing trace, the one
       component a host mounts. It takes an address (`nodes/<hash>`,
       `posts/<hash>`, a POST instance's `skeletons/<hash>`), reads
       GET /api/refs/typing?ref=…&events=1 itself, and draws:
         TITLE     ⌨ TYPING  2            [host's #actions]
         VERDICT   ● complete │ 54 typed │ 0 pasted │ 0 unaccounted │ …
                   A typing trace, never a certificate: …
         VERSIONS  oldest first, each with its blocks, its breaks and, for a
                   reader who may, its replay scrubber
       What it shows follows the reader's grant (docs/concepts/typing.md
       § 8.5) and is stated on the root as `data-state`:
         loading   one quiet row
         none      NOTHING: the ref takes no trace, or no version has a block
         owner     block cards, the verdict, the replay
         replay    the same, for a reader granted the events
         verdict   counts and timing, no text and no scrubber
         mixed     cards for the granted blocks, locked stubs for the rest,
                   no verdict
         locked    a trace is attached and private: locked stubs, each one
                   the door to ask for access
         error     one quiet row with a retry (a 403 / 404 draws nothing)
       The section owns no frame: the host's container is its box. -->
  <div
    v-if="state !== 'none'"
    class="typing-section"
    data-testid="typing-section"
    :data-state="state"
  >
    <div class="typing-section__title">
      <q-icon name="keyboard" size="14px" />
      <span class="typing-section__name">{{ $t('typing.section.title') }}</span>
      <span v-if="response" class="typing-section__count" :title="$t('typing.section.countHint')">{{ response.total_blocks }}</span>
      <q-spinner-dots v-if="state === 'loading'" size="14px" class="typing-section__spin" />
      <span
        v-if="publicWord"
        class="typing-section__public"
        :class="{ 'is-partial': partlyPublished }"
        :title="publicTitle"
        data-testid="typing-public"
      >{{ publicWord }}</span>
      <span class="typing-section__space" />
      <!-- The owner's publish control (§ 8.6) stands here unless the host
           fills the slot with its own. -->
      <slot name="actions" :response="response" :state="state" :partly-published="partlyPublished" :reload="load">
        <TypingPublish
          v-if="publish && state === 'owner' && response"
          :address="response.ref || address"
          :held="response.public || 'none'"
          :partial="partlyPublished"
          :covered="coveredGrant"
          @published="onPublished"
        />
      </slot>
    </div>

    <div v-if="state === 'error'" class="typing-section__error" data-testid="typing-error">
      <q-icon name="cloud_off" size="12px" />
      <span>{{ $t('typing.section.unread') }}</span>
      <button type="button" class="typing-section__retry" @click.stop.prevent="load">{{ $t('common.action.retry') }}</button>
    </div>

    <template v-else-if="response">
      <TypingVerdictLine
        :verdict="response.verdict || null"
        :total-blocks="response.total_blocks || 0"
        :state="state"
      />
      <div class="typing-section__versions">
        <TypingVersion
          v-for="(v, i) in response.versions || []"
          :key="v.ref || i"
          :version="v"
          :index="i"
          :entry="replays[i] || null"
          :verify="verify"
          :doors="doors"
        />
      </div>
    </template>
  </div>
</template>

<script>
import { defineComponent, ref, computed, watch } from 'vue'
import api from 'src/services/api'
import { replayChain } from 'src/utils/typingReplay'
import { sectionState, isStub } from 'src/utils/typingView'
import { t, has } from 'src/i18n'
import TypingVerdictLine from './TypingVerdictLine.vue'
import TypingVersion from './TypingVersion.vue'
import TypingPublish from './TypingPublish.vue'

export default defineComponent({
  name: 'TypingSection',
  components: { TypingVerdictLine, TypingVersion, TypingPublish },
  props: {
    // The element whose trace is shown: `nodes/<hash>`, `posts/<hash>` or a
    // POST instance's `skeletons/<hash>` (a post resolves to its CONTENT
    // node on the server). Named `address`, the family's word: `ref` is
    // Vue's own attribute and cannot be a prop.
    address: { type: String, default: '' },
    // Ask for `events=1`: the events of the blocks this reader may replay
    // and the bodies of the versions they may read (the scrubber's input).
    // Off = chips and the verdict only.
    events: { type: Boolean, default: true },
    // A whole GET /api/refs/typing answer handed in: nothing is fetched.
    // For a host that already holds it, and for the fixtures page.
    data: { type: Object, default: null },
    // Show the one-row loading state while the read is out (off = the
    // section draws nothing until it has something to say).
    loadingRow: { type: Boolean, default: true },
    // Through to the family chips: resolve chain verdicts, offer the
    // elements' own doors. Off where there is no chain behind the data.
    verify: { type: Boolean, default: true },
    doors: { type: Boolean, default: true },
    // The owner's publish control in the title row (§ 8.6). Off where the
    // data has no chain behind it (the fixtures page) or the host draws
    // its own in `#actions`.
    publish: { type: Boolean, default: true }
  },
  emits: ['loaded', 'state', 'error', 'published'],
  setup (props, { emit, expose }) {
    const fetched = ref(null)
    const loading = ref(false)
    const failed = ref(false)
    let ticket = 0

    const response = computed(() => props.data || fetched.value)

    const state = computed(() => {
      if (!props.data) {
        if (loading.value) return props.loadingRow ? 'loading' : 'none'
        if (failed.value) return 'error'
      }
      return sectionState(response.value)
    })

    // `quiet` re-reads behind what is shown (after a publish): the section
    // keeps its rows instead of falling back to the loading line.
    const load = async ({ quiet = false } = {}) => {
      if (props.data) return
      const mine = ++ticket
      if (quiet !== true || !fetched.value) { quiet = false; fetched.value = null }
      failed.value = false
      if (!props.address) { loading.value = false; return }
      loading.value = !quiet
      try {
        const { data } = await api.get('/refs/typing', {
          params: { ref: props.address, ...(props.events ? { events: 1 } : {}) }
        })
        if (mine !== ticket) return
        fetched.value = data
        emit('loaded', data)
      } catch (err) {
        if (mine !== ticket) return
        // Not readable, or not there: the host already says so. Nothing loud.
        const status = err?.response?.status
        failed.value = status !== 403 && status !== 404
        emit('error', err)
      } finally {
        if (mine === ticket) loading.value = false
      }
    }

    watch(() => [props.address, props.data], () => load(), { immediate: true })
    // the same trace asked again with (or without) its events: what is shown
    // stays until the answer is in
    watch(() => props.events, () => load({ quiet: true }))
    watch(() => props.data, (d) => { if (d) emit('loaded', d) }, { immediate: true })
    watch(state, (s) => emit('state', s), { immediate: true })

    // This reader's replay, one entry per version (null when there is
    // nothing to replay: no events came with the answer).
    const replays = computed(() => {
      const versions = response.value?.versions
      if (!Array.isArray(versions)) return []
      const any = versions.some((v) => (v.blocks || []).some((b) => !isStub(b) && Array.isArray(b.events)))
      return any ? replayChain(versions) : []
    })

    // The owner's view of what everybody holds (§ 8.6): the weakest block's
    // grant at the top, and "in part" when a later edit is not covered yet,
    // which is when a host offers "publish again".
    const partlyPublished = computed(() => {
      const r = response.value
      if (!r || r.grant !== 'owner' || r.public !== 'none') return false
      return (r.versions || []).some((v) => (v.blocks || [])
        .some((b) => !isStub(b) && b.public && b.public !== 'none'))
    })
    const publicWord = computed(() => {
      const r = response.value
      if (!r || r.grant !== 'owner') return ''
      if (partlyPublished.value) return t('typing.section.partial')
      if (!r.public || r.public === 'none') return t('typing.private')
      return t('typing.publicGrant', { grant: has(`typing.grant.${r.public}`) ? t(`typing.grant.${r.public}`) : r.public })
    })
    const publicTitle = computed(() => {
      const r = response.value
      if (!r) return ''
      if (partlyPublished.value) return t('typing.section.partialHint')
      if (r.public === 'verdict') return t('typing.section.verdictHint')
      if (r.public === 'replay') return t('typing.section.replayHint')
      return t('typing.section.privateHint')
    })

    // What "publish again" repeats: the grant the already-published blocks
    // hold (the weakest of them).
    const coveredGrant = computed(() => {
      const held = []
      for (const v of response.value?.versions || []) {
        for (const b of v.blocks || []) if (!isStub(b) && b.public && b.public !== 'none') held.push(b.public)
      }
      return held.length && held.every((g) => g === 'replay') ? 'replay' : 'verdict'
    })
    const onPublished = (answer) => {
      emit('published', answer)
      load({ quiet: true })
    }

    expose({ reload: load })
    return { response, state, replays, partlyPublished, publicWord, publicTitle, coveredGrant, onPublished, load }
  }
})
</script>

<style lang="scss" scoped>
.typing-section {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

// The surround band's title line (`.surround-band-title`).
.typing-section__title {
  display: flex;
  align-items: center;
  gap: 5px;
  min-height: 18px;
  font-size: 0.72em;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--panel-ink-2, #5b6c82);
}
.typing-section__name { font-weight: 700; }
.typing-section__count {
  padding: 0 5px;
  border-radius: 3px;
  background: rgba(var(--ink-rgb, 44, 61, 78), 0.08);
  font-weight: 700;
}
.typing-section__public {
  padding: 0 5px;
  border: 1px solid currentColor;
  border-radius: 3px;
  text-transform: none;
  letter-spacing: 0;

  &.is-partial { color: #b26a00; }
}
.typing-section__space { flex: 1 1 auto; }

.typing-section__versions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.typing-section__error {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 2px 8px;
  border: 1px dashed currentColor;
  border-radius: 3px;
  font-size: 0.76em;
  color: var(--panel-ink-2, #5b6c82);
}
.typing-section__retry {
  border: 0;
  background: transparent;
  color: inherit;
  text-decoration: underline;
  cursor: pointer;
  font: inherit;
}
</style>
