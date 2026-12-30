<template>
  <!-- THE PUBLISH CONTROL (docs/concepts/typing.md § 8.6) — the owner's
       hand on who else reads a typing trace. One small button in the
       section's title row; its menu holds the three grants:
         verdict   the counts, the timing, the hashes and the status
         replay    the events files too — asked for TWICE: the second step
                   states what a replay shows before it is granted (§ 8.6)
         none      withdraw both
       and "publish again" when a later edit left the trace published in
       part (blocks attached after a publish stay private until then).
       It calls POST /api/typing/publish { ref, grant } and reports
       `published`; the section reads the trace again. -->
  <span class="typing-publish" data-testid="typing-publish" :data-public="held" :data-partial="partial ? '1' : null">
    <button
      v-if="partial"
      type="button"
      class="typing-publish__btn typing-publish__btn--again"
      data-testid="typing-publish-again"
      :disabled="busy"
      :title="againTitle"
      @click.stop.prevent="again"
    >{{ $t('typing.publish.again') }}</button>
    <button
      type="button"
      class="typing-publish__btn"
      data-testid="typing-publish-open"
      :disabled="busy"
      :title="$t('typing.publish.hint')"
      @click.stop.prevent
    >
      <q-spinner v-if="busy" size="10px" />
      <span>{{ held === 'none' && !partial ? $t('typing.publish.publish') : $t('typing.publish.sharing') }}</span>
      <q-icon name="expand_more" size="12px" />
      <q-menu
        v-model="open"
        class="typing-publish__menu"
        anchor="bottom right" self="top right" :offset="[0, 4]"
        @hide="confirming = false"
      >
        <div class="typing-publish__panel" data-testid="typing-publish-panel" @click.stop>
          <!-- step 2 of a full replay: what it shows, before it is granted -->
          <template v-if="confirming">
            <p class="typing-publish__warn" data-testid="typing-publish-warning">
              <q-icon name="warning_amber" size="14px" />
              <span>{{ $t('typing.publish.warning') }}</span>
            </p>
            <div class="typing-publish__row">
              <button type="button" class="typing-publish__act" data-testid="typing-publish-cancel" @click="confirming = false">{{ $t('typing.publish.back') }}</button>
              <button type="button" class="typing-publish__act typing-publish__act--go" data-testid="typing-publish-replay-confirm" :disabled="busy" @click="publish('replay')">{{ $t('typing.publish.replayConfirm') }}</button>
            </div>
          </template>
          <template v-else>
            <p class="typing-publish__now">{{ nowLine }}</p>
            <button
              type="button" class="typing-publish__choice" data-testid="typing-publish-verdict"
              :class="{ 'is-held': held === 'verdict' && !partial }"
              :disabled="busy || (held === 'verdict' && !partial)"
              @click="publish('verdict')"
            >
              <b>{{ held === 'replay' ? $t('typing.publish.verdictOnly') : $t('typing.publish.verdict') }}</b>
              <span>{{ $t('typing.publish.verdictHint') }}</span>
            </button>
            <button
              type="button" class="typing-publish__choice" data-testid="typing-publish-replay"
              :class="{ 'is-held': held === 'replay' && !partial }"
              :disabled="busy || (held === 'replay' && !partial)"
              @click="confirming = true"
            >
              <b>{{ $t('typing.publish.replay') }}</b>
              <span>{{ $t('typing.publish.replayHint') }}</span>
            </button>
            <button
              v-if="held !== 'none' || partial"
              type="button" class="typing-publish__choice typing-publish__choice--off" data-testid="typing-publish-none"
              :disabled="busy"
              @click="publish('none')"
            >
              <b>{{ $t('common.action.unpublish') }}</b>
              <span>{{ $t('typing.publish.noneHint') }}</span>
            </button>
            <p v-if="error" class="typing-publish__error" data-testid="typing-publish-error">{{ error }}</p>
          </template>
        </div>
      </q-menu>
    </button>
  </span>
</template>

<script>
import { defineComponent, ref, computed } from 'vue'
import api from 'src/services/api'
import { t, errorText } from 'src/i18n'

export default defineComponent({
  name: 'TypingPublish',
  props: {
    // The node whose trace is published (`nodes/<hash>`; a post address
    // resolves on the server).
    address: { type: String, default: '' },
    // What everybody holds on the WHOLE trace: none | verdict | replay.
    held: { type: String, default: 'none' },
    // A later edit is not covered: some blocks published, some not.
    partial: { type: Boolean, default: false },
    // The grant the covered blocks hold (what "publish again" repeats).
    covered: { type: String, default: 'verdict' }
  },
  emits: ['published', 'error'],
  setup (props, { emit }) {
    const open = ref(false)
    const confirming = ref(false)
    const busy = ref(false)
    const failure = ref(null) // what went wrong, as a function that says it
    const error = computed(() => (failure.value ? failure.value() : ''))

    const nowLine = computed(() => {
      if (props.partial) return t('typing.publish.nowPartial')
      if (props.held === 'verdict') return t('typing.publish.nowVerdict')
      if (props.held === 'replay') return t('typing.publish.nowReplay')
      return t('typing.publish.nowPrivate')
    })
    const againTitle = computed(() => (props.covered === 'replay' ? t('typing.publish.againReplay') : t('typing.publish.againVerdict')))

    const publish = async (grant) => {
      if (busy.value || !props.address) return
      busy.value = true
      failure.value = null
      try {
        const { data } = await api.post('/typing/publish', { ref: props.address, grant })
        if (!data?.success) throw Object.assign(new Error(data?.error?.message || ''), { error: data?.error })
        confirming.value = false
        open.value = false
        emit('published', data)
      } catch (e) {
        failure.value = () => (e?.response?.status === 404 && !e?.response?.data?.error
          ? t('typing.publish.unavailable')
          : errorText(e, { fallback: e?.message || t('typing.publish.failed') }))
        confirming.value = false
        open.value = true
        emit('error', e)
      } finally {
        busy.value = false
      }
    }

    // "Publish again" repeats the grant the covered blocks hold. A replay
    // is never granted without its warning: that one opens the menu on the
    // confirmation step instead.
    const again = () => {
      if (props.covered === 'replay') { open.value = true; confirming.value = true; return }
      publish('verdict')
    }

    return { open, confirming, busy, error, nowLine, againTitle, publish, again }
  }
})
</script>

<style lang="scss" scoped>
.typing-publish {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  text-transform: none;
  letter-spacing: 0;
}
.typing-publish__btn {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  height: 18px;
  padding: 0 5px;
  border: 1px solid currentColor;
  border-radius: 3px;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;

  &:disabled { opacity: 0.5; cursor: default; }
  &--again { color: #b26a00; font-weight: 700; }
}
</style>

<style lang="scss">
// The menu is teleported to the body: unscoped, under its own class.
.typing-publish__menu {
  border-radius: 4px;
  box-shadow: 0 6px 22px rgba(0, 0, 0, 0.28);
}
.typing-publish__panel {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 280px;
  max-width: 86vw;
  padding: 8px;
  background: var(--grey-1, #f4f1ea);
  color: var(--ink, #2c3d4e);
  font-size: 12px;
  line-height: 1.35;

  p { margin: 0; }
}
.typing-publish__now { padding: 0 2px 4px; opacity: 0.8; }
.typing-publish__choice {
  display: flex;
  flex-direction: column;
  gap: 1px;
  padding: 5px 6px;
  border: 1px solid rgba(44, 61, 78, 0.22);
  border-radius: 3px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;

  span { opacity: 0.75; }
  &:hover:not(:disabled) { background: rgba(44, 61, 78, 0.07); }
  &:disabled { cursor: default; opacity: 0.55; }
  &.is-held { border-style: dashed; }
  &--off b { color: #a23b2a; }
}
.typing-publish__warn {
  display: flex;
  gap: 6px;
  padding: 6px;
  border: 1px solid #b26a00;
  border-radius: 3px;
  color: #7a4700;
  background: rgba(178, 106, 0, 0.09);
}
.typing-publish__row { display: flex; justify-content: flex-end; gap: 6px; padding-top: 4px; }
.typing-publish__act {
  padding: 3px 8px;
  border: 1px solid rgba(44, 61, 78, 0.35);
  border-radius: 3px;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;

  &--go { border-color: #a23b2a; background: #a23b2a; color: #fff; font-weight: 700; }
  &:disabled { opacity: 0.5; cursor: default; }
}
.typing-publish__error { padding: 2px; color: #a23b2a; }
</style>
