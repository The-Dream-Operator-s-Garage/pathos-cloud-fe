<template>
  <!-- ONE MESSAGE: who said it, what it says, when. The viewer's own messages
       sit right, everyone else's left. The author opens their window and the
       moment opens its own; the body is a full markdown surface, so
       [[pathos:…]] refs render as Minis inside the bubble. Everything a
       message can do stands beside it, in MessageMenu.

       A caller without a feed `item` passes `body`, `author` and `when`, and
       gets the bubble without its menu. -->
  <div
    class="msg-row"
    :class="{ 'is-mine': mine }"
    role="article"
    :aria-label="name ? $t('chat.message.from', { name }) : null"
    :data-message-id="item ? item.id : null"
  >
    <div class="msg-bubble">
      <component
        :is="who.id != null ? 'router-link' : 'span'"
        v-if="authorShown"
        :to="who.id != null ? `/entities/${who.id}` : undefined"
        class="msg-bubble__author"
        :title="who.id != null ? $t('shared.byline.openProfile', { name }) : null"
        data-testid="message-author"
      >
        <EntityAvatar :entity="who" :size="16" class="msg-bubble__face" aria-hidden="true" />
        <span class="msg-bubble__name">{{ name }}</span>
      </component>

      <template v-if="item && item.parent">
        <div v-if="item.parent.locked" class="msg-bubble__quote is-gone" data-testid="message-quote">
          {{ $t('chat.message.quoteGone') }}
        </div>
        <button
          v-else
          type="button"
          class="msg-bubble__quote"
          :title="$t('chat.message.quoteOpen')"
          data-obs="chat.message.quote"
          data-testid="message-quote"
          @click="$emit('jump', item.parent)"
        >
          <b v-if="quoteName" class="msg-bubble__quote-who">{{ quoteName }}</b>
          <span class="msg-bubble__quote-text">{{ quoteText }}</span>
        </button>
      </template>

      <TranslateLine v-if="hasMenu" class="msg-bubble__translated" :address="item.path" kind="skeletons" />
      <MarkdownBody class="msg-bubble__body" :lang="translated ? translated.lang : null" :text="text" ref-display="mini" />
      <div v-if="moment" class="msg-bubble__meta">
        <span v-if="item && item.edited_at" :title="$t('chat.message.edited', { when: utcTime(item.edited_at) })" data-testid="message-was-edited">{{ $t('chat.message.editedMark') }}</span>
        <router-link
          v-if="momentTo"
          :to="momentTo"
          class="msg-bubble__moment"
          :title="$t('shared.byline.openMoment', { when: moment.time_utc || momentWords })"
          data-testid="message-moment"
        >{{ momentWords }}</router-link>
        <span v-else :title="moment.time_utc || ''">{{ momentWords }}</span>
      </div>
    </div>

    <MessageMenu
      v-if="hasMenu"
      :item="item"
      :can-reply="canReply"
      :can-edit="canEdit === null ? canReply : canEdit"
      @reply="$emit('reply', $event)"
      @edit="$emit('edit', $event)"
    />
    <!-- One picker, mounted the first time this message is shared. -->
    <ConversationPicker v-if="shareRef" v-model="shareOpen" :share-ref="shareRef" />
  </div>
</template>

<script>
import { defineComponent, computed, nextTick, provide, ref, watch } from 'vue'
import { momentText, utcTime } from 'src/utils/time'
import { stripPathosRefs } from 'src/utils/pathosRefs'
import { translatedOf, forgetTranslation } from 'src/composables/useTranslation'
import EntityAvatar from 'src/components/entities/EntityAvatar.vue'
import MarkdownBody from 'src/components/shared/MarkdownBody.vue'
import TranslateLine from 'src/components/shared/TranslateLine.vue'
import ConversationPicker from './ConversationPicker.vue'
import MessageMenu from './MessageMenu.vue'
import { t } from 'src/i18n'

// address → the text a bubble last showed for it, for as long as the page lives
const seenBodies = new Map()

export default defineComponent({
  name: 'MessageBubble',
  components: { ConversationPicker, EntityAvatar, MarkdownBody, MessageMenu, TranslateLine },
  props: {
    // A `message` item of a conversation's feed.
    item: { type: Object, default: null },
    mine: { type: Boolean, default: false },
    // Which bubbles name their author: utils/messageRuns.js. Left out, every
    // bubble but the viewer's own does.
    showAuthor: { type: Boolean, default: null },
    menu: { type: Boolean, default: false },
    canReply: { type: Boolean, default: false },
    // Editing passes the gate a reply passes, unless the caller says otherwise.
    canEdit: { type: Boolean, default: null },
    // Without an item:
    body: { type: String, default: '' },
    author: { type: Object, default: null },
    when: { type: Object, default: null }
  },
  // A list learns of a throw and its undo from useTrash (isThrown, trashEpoch):
  // the bubble is gone by the time it could say so.
  emits: ['reply', 'edit', 'jump'],
  setup (props) {
    const nameOf = (e) => (e ? e.display_name || e.username || (e.id != null ? t('entities.numbered', { id: e.id }) : '') : '')
    const who = computed(() => props.item?.author || props.author)
    const name = computed(() => nameOf(who.value))
    const authorShown = computed(() => !!who.value && (props.showAuthor === null ? !props.mine : props.showAuthor))
    const hasMenu = computed(() => props.menu && !!props.item?.path)

    // The moment door (utils/entityDoor.js) turns this link into its window.
    const moment = computed(() => props.item?.moment || props.when)
    const momentWords = computed(() => momentText(moment.value?.human) || moment.value?.time_utc || '')
    const momentTo = computed(() => {
      const m = moment.value
      if (m?.path) return '/' + m.path
      return m?.id != null ? `/moments/${m.id}` : null
    })

    // ── the text, or its translation in its place ──
    const original = computed(() => (props.item ? props.item.body || '' : props.body))
    const translated = computed(() => (hasMenu.value ? translatedOf(props.item.path) : null))
    const text = computed(() => translated.value?.fields.CONTENT ?? original.value)
    // A translation is drawn only over the text it was made from. It outlives
    // the bubble (useTranslation's book), so the text is remembered outside it
    // too: a message edited while no bubble showed it drops its translation,
    // and so does one translated where no bubble saw which text it was.
    watch(() => [hasMenu.value && props.item.path, original.value], ([path, now]) => {
      if (!path) return
      const known = seenBodies.has(path)
      if (known ? seenBodies.get(path) !== now : translatedOf(path)) forgetTranslation(path)
      seenBodies.set(path, now)
    }, { immediate: true })

    const quoteName = computed(() => nameOf(props.item?.parent?.author))
    const quoteText = computed(() => stripPathosRefs(props.item?.parent?.excerpt || '').replace(/\s+/g, ' ').trim() || t('chat.message.quoteEmpty'))

    // The share act asks for the picker by injection, as in CardPanel.
    const shareOpen = ref(false)
    const shareRef = ref('')
    provide('cardShare', async (address) => {
      shareRef.value = String(address || '')
      await nextTick()
      shareOpen.value = !!shareRef.value
    })

    return { who, name, authorShown, hasMenu, moment, momentWords, momentTo, translated, text, quoteName, quoteText, shareOpen, shareRef, utcTime }
  }
})
</script>

<style lang="scss" scoped>
.msg-row {
  display: flex;
  justify-content: flex-start;
  gap: 2px;
  padding: 2px 0;

  // The bubble at the right edge, its menu on the inner side.
  &.is-mine { flex-direction: row-reverse; }
}

// Theirs is paper, MINE is the host's tint (`--chat-tone-2`): pale cyan in the
// chat window, grey in the dashboard's agent row. Both fills are OPAQUE: a
// tint over a coloured coat is not the colour it was drawn as.
.msg-bubble {
  min-width: 0; // a wide table scrolls inside: the menu keeps its place
  max-width: min(72%, 560px);
  padding: 7px 12px 5px;
  border-radius: 12px 12px 12px 4px;
  background: var(--paper-card, #ffffff);
  border: 1px solid var(--chat-tone-3);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
  overflow-wrap: anywhere;

  .is-mine & {
    border-radius: 12px 12px 4px 12px;
    background: var(--chat-tone-2);
    border-color: var(--chat-tone-4);
  }
}

.msg-bubble__author {
  display: flex;
  align-items: center;
  gap: 5px;
  width: fit-content;
  max-width: 100%;
  margin-bottom: 3px;
  font-family: var(--font-display);
  font-size: 0.72em;
  font-weight: 400; // the display face has one weight
  letter-spacing: 0.04em;
  color: var(--chat-tone-10);
  text-decoration: none;
}
a.msg-bubble__author:hover .msg-bubble__name { text-decoration: underline; }
.msg-bubble__face { flex: 0 0 auto; }
.msg-bubble__name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

// The message answered, on one line.
.msg-bubble__quote {
  display: flex;
  gap: 5px;
  width: 100%;
  min-width: 0;
  margin: 1px 0 4px;
  padding: 2px 7px;
  border: 0;
  border-inline-start: 2px solid var(--chat-tone-4);
  background: var(--chat-tone-1);
  color: var(--chat-ink-mute);
  font-family: inherit;
  font-size: 0.74em;
  line-height: 1.5;
  text-align: start;
  white-space: nowrap;
  cursor: pointer;

  &.is-gone { font-style: italic; white-space: normal; cursor: default; }
}
.msg-bubble__quote-who { flex: 0 1 auto; max-width: 45%; overflow: hidden; text-overflow: ellipsis; }
.msg-bubble__quote-text { flex: 1 1 0; min-width: 60px; overflow: hidden; text-overflow: ellipsis; }

.msg-bubble__translated { margin: 1px 0 4px; }

.msg-bubble__body {
  font-size: 0.88em;

  // Bubbles are compact surfaces — tame the markdown spacing.
  :deep(p) { margin: 0 0 4px; }
  :deep(p:last-child) { margin-bottom: 0; }
  :deep(h1), :deep(h2), :deep(h3) { font-size: 1.05em; margin: 4px 0; }
  :deep(.element-mini) { margin: 6px 0; max-width: 100%; }
  // What cannot wrap scrolls in its own box.
  :deep(pre), :deep(table) { max-width: 100%; overflow-x: auto; }
  :deep(table) { display: block; }
  :deep(th), :deep(td) { overflow-wrap: break-word; } // words, not letters, per line
  :deep(img), :deep(video) { max-width: 100%; }
}

.msg-bubble__meta {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
  font-size: 0.62em;
  color: var(--chat-ink-mute);
  margin-top: 3px;
}

.msg-bubble__moment {
  color: inherit;
  text-decoration: underline;
  text-underline-offset: 2px;
  &:hover { color: var(--chat-tone-10); }
}

.msg-bubble__author:focus-visible,
.msg-bubble__quote:focus-visible,
.msg-bubble__moment:focus-visible { outline: 2px solid var(--chat-tone-4); outline-offset: 1px; }

@media (max-width: 600px) {
  // a thumb's room without moving the line above
  .msg-bubble__moment { padding: 6px 0 6px 12px; margin: -6px 0; }
}
</style>
