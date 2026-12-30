<template>
  <!-- A trial feed's two words, its title and its line: the form of
       FeedTemplatesPanel for a new feed and for one that exists. -->
  <form class="feed-form" data-testid="feed-template-form" @submit.prevent="save">
    <input
      ref="titleEl"
      v-model="t"
      class="feed-form__field"
      maxlength="60"
      :placeholder="$t('trial.words.titleHint')"
      :aria-label="$t('trial.words.title')"
      data-testid="feed-form-title"
      @keydown.esc.stop="$emit('cancel')"
    >
    <input
      v-model="b"
      class="feed-form__field"
      maxlength="140"
      :placeholder="$t('trial.words.lineHint')"
      :aria-label="$t('trial.words.line')"
      data-testid="feed-form-blurb"
      @keydown.esc.stop="$emit('cancel')"
    >
    <button type="submit" class="feed-form__act is-main" :disabled="busy || !t.trim()" data-obs="trial.feeds.save" data-testid="feed-form-save">{{ fresh ? $t('common.action.create') : $t('common.action.save') }}</button>
    <button type="button" class="feed-form__act" data-testid="feed-form-cancel" @click="$emit('cancel')">{{ $t('common.action.cancel') }}</button>
  </form>
</template>

<script>
import { defineComponent, ref, onMounted } from 'vue'

export default defineComponent({
  name: 'FeedTemplateForm',
  props: {
    title: { type: String, default: '' },
    blurb: { type: String, default: '' },
    fresh: { type: Boolean, default: false },
    busy: { type: Boolean, default: false }
  },
  emits: ['save', 'cancel'],
  setup (props, { emit }) {
    const t = ref(props.title)
    const b = ref(props.blurb)
    const titleEl = ref(null)
    onMounted(() => titleEl.value?.focus())
    const save = () => { if (t.value.trim()) emit('save', { title: t.value.trim(), blurb: b.value.trim() }) }
    return { t, b, titleEl, save }
  }
})
</script>

<style lang="scss" scoped>
.feed-form {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 6px 8px;
  background: var(--indigo-1);
  border-bottom: 1px solid var(--indigo-3);
}

.feed-form__field {
  flex: 1 1 160px;
  min-width: 0;
  height: 24px;
  padding: 0 6px;
  border: 1px solid var(--indigo-3);
  border-radius: 0;
  background: var(--grey-1);
  color: var(--indigo-10);
  font: inherit;
  font-size: 0.76em;

  &:focus-visible { outline: 1px solid var(--indigo-8); }
}

.feed-form__act {
  height: 24px;
  padding: 0 9px;
  border: 1px solid var(--indigo-3);
  border-radius: 0;
  background: transparent;
  color: var(--indigo-10);
  font-family: var(--font-display);
  font-size: 0.68em;
  cursor: pointer;

  &.is-main { background: var(--indigo-8); border-color: var(--indigo-8); color: var(--indigo-1); }
  &:focus-visible { outline: 1px solid var(--indigo-10); outline-offset: 1px; }
  &:disabled { opacity: 0.5; cursor: default; }
}
</style>
