<template>
  <!-- DEV ONLY (`/#/dev/typing`, routed in a dev build alone) — the typing
       trace components drawn from static fixture data, nothing fetched:
       · the four GET /api/refs/typing answers of
         api/test/fixtures/typing/response-refs-typing-*.json, VERBATIM (one
         per reader row of docs/concepts/typing.md § 8.5);
       · one answer per chain fixture (a to g, i), COMPOSED here from the
         fixture's versions, its .keys files and its `expect` block, so the
         scrubber has pastes, a composition, an untraced version, a recorder
         switched off, an erased block and a broken footer to draw;
       · the two answers that draw nothing.
       Data: src/components/typing/fixtures/*.json. `?ref=<kind>/<hash>`
       mounts one LIVE section on top, for checking against the real door. -->
  <q-page class="typing-fixtures" data-typing="off">
    <h1 class="typing-fixtures__h1 nasalization">typing trace fixtures</h1>

    <section v-if="liveRef" class="typing-fixtures__case" data-case="live">
      <header class="typing-fixtures__cap">
        <span class="typing-fixtures__name">live · {{ liveRef }}</span>
        <span class="typing-fixtures__note">GET /api/refs/typing, state: {{ liveState }}</span>
      </header>
      <div class="typing-fixtures__well">
        <TypingSection :address="liveRef" @state="liveState = $event" />
      </div>
    </section>

    <section
      v-for="c in cases"
      :key="c.key"
      class="typing-fixtures__case"
      :data-case="c.key"
    >
      <header class="typing-fixtures__cap">
        <span class="typing-fixtures__name">{{ c.name }}</span>
        <span class="typing-fixtures__note">{{ c.note }}</span>
        <span class="typing-fixtures__file mono">{{ c.file }}</span>
      </header>
      <div class="typing-fixtures__well">
        <TypingSection :data="c.response" :publish="false" :verify="false" :doors="false" @state="c.state = $event" />
        <span v-if="c.state === 'none'" class="typing-fixtures__nothing" data-testid="typing-nothing">(the section draws nothing here)</span>
      </div>
      <!-- what the scrubber must end on, for the witness to read -->
      <pre v-if="c.expected != null" class="typing-fixtures__expected" data-testid="typing-expected">{{ c.expected }}</pre>
    </section>
  </q-page>
</template>

<script>
import { defineComponent, reactive, ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import TypingSection from 'src/components/typing/TypingSection.vue'
import responses from 'src/components/typing/fixtures/responses.json'
import chains from 'src/components/typing/fixtures/chains.json'

export default defineComponent({
  name: 'TypingFixturesPage',
  components: { TypingSection },
  setup () {
    const route = useRoute()
    const liveRef = computed(() => (typeof route.query.ref === 'string' ? route.query.ref : ''))
    const liveState = ref('')

    const lastBody = (response) => {
      const v = response.versions[response.versions.length - 1]
      return typeof v.body === 'string' ? v.body : null
    }

    const cases = reactive([
      ...responses.map((r) => ({
        key: 'response-' + r.key,
        name: r.name,
        note: r.reader,
        file: r.file,
        response: r.response,
        expected: lastBody(r.response),
        state: ''
      })),
      ...chains.map((c) => ({
        key: 'chain-' + c.key,
        name: c.name,
        note: c.description,
        file: c.file + ' (composed)',
        response: c.response,
        expected: c.expected_text,
        state: ''
      })),
      {
        key: 'none-unsupported',
        name: 'a kind that takes no trace',
        note: 'supported: false',
        file: '(inline)',
        response: { success: true, supported: false },
        expected: null,
        state: ''
      },
      {
        key: 'none-unattached',
        name: 'a node nobody traced',
        note: 'attached: false, one untraced version',
        file: '(inline)',
        response: {
          success: true,
          supported: true,
          asked: 'nodes/' + '0'.repeat(64),
          ref: 'nodes/' + '0'.repeat(64),
          head: 'nodes/' + '0'.repeat(64),
          post: null,
          attached: false,
          grant: 'owner',
          can_replay: true,
          public: 'none',
          total_blocks: 0,
          versions: [{ ref: 'nodes/' + '0'.repeat(64), created_at: '2026-12-25T18:03:19.220Z', author: null, body_sha256: null, status: 'untraced', breaks: [], blocks: [] }],
          verdict: null
        },
        expected: null,
        state: ''
      }
    ])

    return { liveRef, liveState, cases }
  }
})
</script>

<style lang="scss" scoped>
.typing-fixtures {
  max-width: 760px;
  margin: 0 auto;
  padding: 16px 12px 80px;
}

.typing-fixtures__h1 {
  margin: 0 0 12px;
  font-size: 1.1em;
  line-height: 1.4;
}

.typing-fixtures__case {
  margin-bottom: 14px;
  border: 1px solid var(--mini-rule, rgba(33, 33, 33, 0.22));
  border-radius: var(--radius-md, 0.85em);
  background: var(--paper-card, #ffffff);
  overflow: hidden;
}

.typing-fixtures__cap {
  display: flex;
  flex-direction: column;
  gap: 1px;
  padding: 6px 10px;
  border-bottom: 1px solid var(--mini-rule, rgba(33, 33, 33, 0.22));
  background: var(--mini-coat, rgba(33, 33, 33, 0.08));
}
.typing-fixtures__name { font-weight: 700; font-size: 0.86em; }
.typing-fixtures__note { font-size: 0.74em; color: var(--ink-2, #5b6c82); }
.typing-fixtures__file { font-size: 0.68em; color: var(--ink-2, #5b6c82); }

.typing-fixtures__well { padding: 10px; }
.typing-fixtures__nothing { font-size: 0.74em; color: var(--ink-2, #5b6c82); }

// Read by the witness, not by people.
.typing-fixtures__expected { display: none; }
</style>
