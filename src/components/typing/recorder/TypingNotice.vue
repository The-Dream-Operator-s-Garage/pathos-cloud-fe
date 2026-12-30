<template>
  <!-- THE FIRST-RUN NOTICE (typing.md § 9.8, decision G2). The recorder is on
       by default and NOTHING is recorded before the acting entity has been
       told: until one of the two buttons is pressed the recorder takes no
       snapshot, queues nothing and sends nothing, and the chip reads
       "waiting". Both buttons send the entity's first PUT /typing/state,
       which mints its log; that log is the record of the answer, kept on
       the server, so there is nothing device-local to lose. Closing the
       card any other way answers nothing: it is back at the next boot.

       A card above the footer's left end, not a modal: it blocks nothing,
       because nothing is at stake until it is answered. `data-typing="off"`
       keeps the recorder out of it whatever it comes to hold.

       On a phone it waits while the guest's landing notice is open: two at
       once cover half the screen. Nothing is recorded while it waits.

       Mounted by the header's typing chip (components/typing/stack/
       TypingPiece.vue) since 2026-12-26, when the footer chip that
       mounted it was removed; the chip it names is that one. -->
  <Teleport to="body">
    <div
      v-if="typing.showNotice && !waiting"
      class="typing-notice"
      role="dialog"
      aria-labelledby="typing-notice-title"
      aria-describedby="typing-notice-text"
      data-typing="off"
    >
      <button type="button" class="typing-notice__close" :aria-label="$t('typing.notice.close')" :title="$t('typing.notice.closeHint')" @click="typing.dismissNotice()">
        <q-icon name="close" size="14px" />
      </button>
      <p id="typing-notice-title" class="typing-notice__title">{{ $t('typing.notice.title') }}</p>
      <!-- A guest's recorder keeps its blocks in this browser only (typing
           § 17.3): a different promise, so a different sentence. -->
      <p v-if="typing.device" id="typing-notice-text" class="typing-notice__text" data-testid="typing-notice-device">
        {{ $t('typing.notice.textDevice') }}
        <a class="typing-notice__link" href="/#/privacy" target="_blank" rel="noopener">{{ $t('typing.notice.policy') }}</a>
      </p>
      <p v-else id="typing-notice-text" class="typing-notice__text">
        {{ $t('typing.notice.text') }}
        <a class="typing-notice__link" href="/#/privacy" target="_blank" rel="noopener">{{ $t('typing.notice.policy') }}</a>
      </p>
      <p v-if="failed" class="typing-notice__error" role="alert">{{ $t('typing.notice.failed', { error: typing.error }) }}</p>
      <div class="typing-notice__actions">
        <button type="button" class="typing-notice__btn" :disabled="typing.busy" data-typing-answer="off" @click="answer(false)">{{ $t('typing.notice.off') }}</button>
        <button type="button" class="typing-notice__btn typing-notice__btn--primary" :disabled="typing.busy" data-typing-answer="on" @click="answer(true)">{{ $t('typing.notice.on') }}</button>
      </div>
    </div>
  </Teleport>
</template>

<script>
import { defineComponent, ref, computed } from 'vue'
import { useQuasar } from 'quasar'
import { useTypingStore } from 'src/stores/typing'
import { guestNotice } from 'src/utils/guestNotice'

export default defineComponent({
  name: 'TypingNotice',
  setup () {
    const typing = useTypingStore()
    const failed = ref(false)
    const $q = useQuasar()
    const waiting = computed(() => guestNotice.open && $q.screen.width <= 600)

    // Recording starts when the PUT has answered, never before (§ 9.8).
    const answer = async (on) => {
      failed.value = false
      const ok = await typing.answer(on)
      failed.value = !ok
    }

    return { typing, failed, waiting, answer }
  }
})
</script>

<style lang="scss" scoped>
.typing-notice {
  position: fixed;
  left: 12px;
  bottom: calc(var(--nav-footer-h, 37px) + 12px);
  z-index: 3200; // over the footer (3110) and the docks, under Quasar's dialogs
  width: min(380px, calc(100vw - 24px));
  padding: 14px 16px 12px;
  border: 1.5px solid var(--brown-10);
  border-radius: 4px;
  background: var(--light-cream);
  color: var(--brown-10);
  font-size: 13px;
  line-height: 1.45;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.28);
}

.typing-notice__title {
  margin: 0 22px 6px 0;
  font-weight: 700;
  font-size: 14px;
}

.typing-notice__text { margin: 0 0 10px; }

.typing-notice__link {
  color: inherit;
  font-weight: 600;
  text-decoration: underline;
  white-space: nowrap;
}

.typing-notice__error {
  margin: 0 0 10px;
  font-weight: 600;
  color: var(--q-negative);
}

.typing-notice__actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.typing-notice__btn {
  padding: 5px 12px;
  border: 1.5px solid var(--brown-10);
  border-radius: 3px;
  background: transparent;
  color: var(--brown-10);
  font: inherit;
  font-weight: 600;
  cursor: pointer;

  &:disabled { opacity: 0.5; cursor: progress; }
  &:focus-visible { outline: 2px solid var(--brown-10); outline-offset: 2px; }
}

// "Keep it on" is the primary button: that is what on by default means here.
.typing-notice__btn--primary {
  background: var(--brown-10);
  color: var(--light-cream);
}

.typing-notice__close {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 22px;
  height: 22px;
  padding: 0;
  border: 0;
  border-radius: 3px;
  background: transparent;
  color: inherit;
  cursor: pointer;
  opacity: 0.7;

  &:hover, &:focus-visible { opacity: 1; }
}
</style>
