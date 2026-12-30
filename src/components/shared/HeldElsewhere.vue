<template>
  <!-- HELD ELSEWHERE (2026-12-27, free trial T13 — docs/concepts/storage.md
       § When a tree leaves the server). The body of an element whose bytes
       live on its author's own storage and could not be read just now: the
       Drive was revoked, did not answer, or holds other bytes than the ones
       recorded. It is a STATE, drawn in the body's place: the element's
       address, author and moment around it are intact (they come from the
       index this server keeps), so nothing here is a broken link.

       THE BRIEF (specs/styling.md): a quiet well in the chrome's own greys
       (`--grey-4` rim, `--grey-9` ink), `--radius-xs`, no kind colour of its
       own (it stands inside a node's, a post's or a file's face), no new
       token. One line of what, one of why. -->
  <div class="held" data-testid="held-elsewhere" :data-reason="held?.reason || 'unknown'" role="note">
    <q-icon name="cloud_off" size="16px" class="held__glyph" />
    <div class="held__text">
      <span class="held__what">{{ $t('shared.held.title') }}</span>
      <span class="held__why">{{ why }}</span>
    </div>
    <button v-if="retry" type="button" class="held__retry" data-testid="held-elsewhere-retry" @click.stop.prevent="$emit('retry')">{{ $t('common.action.tryAgain') }}</button>
  </div>
</template>

<script>
import { defineComponent, computed } from 'vue'
import { t } from 'src/i18n'

const WHY = {
  revoked: 'shared.held.revoked',
  unreachable: 'shared.held.unreachable',
  checksum: 'shared.held.checksum',
  missing: 'shared.held.missing',
  unlinked: 'shared.held.unlinked'
}

export default defineComponent({
  name: 'HeldElsewhere',
  props: {
    // `file.held` of an enriched node: { backend, cached, reachable?, reason? }
    held: { type: Object, default: null },
    retry: { type: Boolean, default: false }
  },
  emits: ['retry'],
  setup (props) {
    const why = computed(() => t(WHY[props.held?.reason] || 'shared.held.unread'))
    return { why }
  }
})
</script>

<style lang="scss" scoped>
.held {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 6px 8px;
  border: 1px solid var(--grey-4);
  border-radius: var(--radius-xs);
  background: var(--grey-1);
  color: var(--grey-9);
}

.held__glyph { flex: 0 0 auto; margin-top: 1px; color: var(--grey-7); }

.held__text {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
  flex: 1 1 auto;
}

.held__what {
  font-family: var(--font-display);
  font-size: 0.78em;
  font-weight: 600;
  letter-spacing: 0.03em;
}

.held__why { font-size: 0.76em; line-height: 1.35; color: var(--ink-soft); }

.held__retry {
  flex: 0 0 auto;
  padding: 1px 7px;
  border: 1px solid var(--grey-6);
  border-radius: var(--radius-xs);
  background: transparent;
  color: var(--grey-9);
  font-size: 0.7em;
  font-weight: 700;
  cursor: pointer;

  &:hover,
  &:focus-visible { background: var(--grey-3); outline: none; }
}
</style>
