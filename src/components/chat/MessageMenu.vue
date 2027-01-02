<template>
  <!-- WHAT A MESSAGE CAN DO: the three-dot button beside a bubble and its menu.

       The brief (specs/styling.md):
         Name and folder     chat/MessageMenu.vue, mounted by MessageBubble
         What it shows       a tool: the acts of one message
         Colour family       the chat's ramp, read off the bubble it stands by
         Size tier           one bar piece (22px, 32px on a phone) and a menu
         Family it wraps     none; the acts are the post card's (useElementCard)
         What it nests       TranslatePanel and AccessContractPanel, as faces
                             of the same menu
         Corners             6px menu, 4px rows
         Phone               always lit, rows 44px tall
         New tokens          none

       An act its viewer may not use is absent. The button keeps its room when
       it is quiet, so nothing beside it moves. -->
  <span class="msg-menu" @click.stop>
    <button
      ref="btnEl"
      type="button"
      tabindex="0"
      class="msg-menu__btn"
      :class="{ 'is-open': open, 'is-working': working }"
      :title="$t('chat.message.menu')"
      :aria-label="buttonName"
      aria-haspopup="menu"
      :aria-expanded="open ? 'true' : 'false'"
      :aria-busy="working ? 'true' : null"
      data-obs="chat.message.menu"
      data-testid="message-menu"
      @click="open = !open"
      @keydown.down.prevent="open = true"
    >
      <TranslateGlyph v-if="working" turning />
      <q-icon v-else name="more_vert" size="16px" />
    </button>

    <!-- `no-refocus`: where the focus goes after is decided in `onHide`. -->
    <q-menu
      ref="menuRef"
      v-model="open"
      no-parent-event
      no-refocus
      class="msg-menu__sheet"
      :style="ramp"
      anchor="bottom middle"
      self="top middle"
      :offset="[0, 4]"
      max-width="min(300px, calc(100vw - 16px))"
      transition-duration="120"
      @before-show="onBeforeShow"
      @show="onShow"
      @hide="onHide"
    >
      <div ref="sheetEl" class="msg-menu__face" @keydown="onKey">
        <div v-if="face === 'acts'" role="menu" class="msg-menu__list" :aria-label="$t('chat.message.menu')" :aria-describedby="item.edited_at ? noteId : null">
          <template v-for="a in acts" :key="a.key">
            <div v-if="a.rule" class="msg-menu__rule" role="separator" />
            <button
              type="button"
              role="menuitem"
              tabindex="-1"
              class="msg-menu__act"
              :class="{ 'is-on': a.on }"
              :aria-disabled="a.busy ? 'true' : null"
              :data-obs="'chat.message.' + a.key"
              :data-testid="'message-act-' + a.key"
              @click="a.busy ? null : a.go()"
            >
              <span class="msg-menu__glyph" aria-hidden="true">
                <TranslateGlyph v-if="a.key === 'translate'" :turning="a.busy" />
                <q-icon v-else :name="a.icon" size="15px" />
              </span>
              <span class="msg-menu__word">{{ a.word }}</span>
            </button>
          </template>
        </div>

        <TranslatePanel v-else-if="face === 'translate'" :address="address" kind="skeletons" @close="open = false" />

        <section v-else class="msg-menu__access" role="dialog" :aria-label="$t('chat.message.access')" data-testid="message-access" :data-state="access">
          <button type="button" class="msg-menu__act" data-autofocus data-testid="message-access-back" @click="toActs">
            <span class="msg-menu__glyph" aria-hidden="true"><q-icon name="arrow_back" size="15px" /></span>
            <span class="msg-menu__word">{{ $t('common.action.back') }}</span>
          </button>
          <AccessContractPanel v-if="access === 'owner'" :address="address" />
          <!-- the panel draws nothing until its own read lands: say so -->
          <p class="msg-menu__say" role="status">{{ accessWords }}</p>
        </section>

        <!-- Not a row of the menu: its keys walk acts only, and it is read out with the menu. -->
        <div v-if="face === 'acts' && item.edited_at" :id="noteId" class="msg-menu__note" data-testid="message-edited">
          {{ $t('chat.message.edited', { when: utcTime(item.edited_at) }) }}
        </div>
      </div>
    </q-menu>
    <span class="msg-menu__aloud" role="status">{{ said }}</span>
  </span>
</template>

<script>
import { defineComponent, computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import AccessContractPanel from 'src/components/shared/AccessContractPanel.vue'
import TranslateGlyph from 'src/components/shared/TranslateGlyph.vue'
import TranslatePanel from 'src/components/shared/TranslatePanel.vue'
import { useElementCard } from 'src/composables/useElementCard'
import { useTranslation, showOriginal, languageName, problemText, translatableAddress } from 'src/composables/useTranslation'
import { accessService } from 'src/services/access.service'
import { openInSideViewer } from 'src/stores/flyoutViewers'
import { kindFor } from 'src/utils/kinds'
import { stripPathosRefs } from 'src/utils/pathosRefs'
import { utcTime } from 'src/utils/time'
import { t } from 'src/i18n'

let minted = 0
// The menu is teleported to <body>, outside the chat window that turns the
// chat's ramp cyan: it takes the values standing where its button stands.
const RAMP = ['--chat-tone-1', '--chat-tone-3', '--chat-tone-4', '--chat-tone-10']

export default defineComponent({
  name: 'MessageMenu',
  components: { AccessContractPanel, TranslateGlyph, TranslatePanel },
  props: {
    // A `message` item of a conversation's feed.
    item: { type: Object, required: true },
    canReply: { type: Boolean, default: false },
    canEdit: { type: Boolean, default: false }
  },
  emits: ['reply', 'edit'],
  setup (props, { emit }) {
    const me = 'message-' + (++minted)
    const noteId = me + '-note'
    // A conversation is a column of these buttons: each says whose message it
    // serves and how that message starts.
    const buttonName = computed(() => {
      const a = props.item.author
      const starts = stripPathosRefs(props.item.body || '').replace(/\s+/g, ' ').trim().slice(0, 40)
      return [t('chat.message.menu'), a?.display_name || a?.username, starts].filter(Boolean).join(' · ')
    })
    const btnEl = ref(null)
    const menuRef = ref(null)
    const sheetEl = ref(null)
    const open = ref(false)
    const face = ref('acts') // 'acts' | 'translate' | 'access'
    const ramp = ref({})
    const address = computed(() => props.item.path || '')

    // The post card's own acts. A message has no thread doors to count.
    const card = useElementCard({ thread: false, windowHost: false }, () => {}, () => ({
      kind: 'skeletons',
      address: address.value,
      id: props.item.id,
      // an unknown author is nobody's: never the viewer's
      ownerId: props.item.author?.id ?? -1,
      text: true
    }))

    // ── translate ────────────────────────────────────────────────────────
    // `hold`: an order goes on being waited for after the menu is closed.
    const tr = useTranslation(() => address.value, { hold: true })
    const asking = ref(false)
    const working = computed(() => !!(tr.state.value?.open || tr.state.value?.ordering))
    const translate = async () => {
      asking.value = true
      const panel = await tr.press(me)
      asking.value = false
      if (!open.value) return
      if (panel) turnTo('translate')
      else open.value = false
    }
    const said = computed(() => {
      const s = tr.state.value
      if (!s || s.speaker !== me) return ''
      const f = tr.face.value
      switch (s.say) {
        case 'working': return t('translate.say.working', { language: languageName(s.open?.lang || s.lang) })
        case 'done': return f ? t('translate.say.done', { language: languageName(f.lang) }) : ''
        case 'same': return f ? t('translate.line.same', { language: languageName(f.lang) }) : ''
        case 'original': return t('translate.say.original')
        case 'failed': return problemText(s.problem)
        default: return ''
      }
    })

    // ── copy ─────────────────────────────────────────────────────────────
    const copied = ref('') // '' | 'yes' | 'no'
    let copyTimer = null
    const copy = async () => {
      clearTimeout(copyTimer)
      try {
        await navigator.clipboard.writeText(address.value)
        copied.value = 'yes'
      } catch (_) { copied.value = 'no' }
      copyTimer = setTimeout(() => { copied.value = '' }, 1600)
    }
    onBeforeUnmount(() => clearTimeout(copyTimer))

    // ── who can read this ────────────────────────────────────────────────
    // The list of readers is its owner's to see (the API answers it to the
    // owner alone); anyone else is told what is true for them.
    const access = ref('loading') // loading | owner | reader | public | closed | failed
    const accessWords = computed(() => ({
      loading: t('common.word.loading'),
      owner: t('common.word.loading'),
      reader: t('chat.message.accessReader'),
      public: t('chat.message.accessPublic'),
      closed: t('chat.message.accessClosed'),
      failed: t('chat.message.accessFailed')
    }[access.value] || ''))
    const readAccess = async () => {
      const at = address.value
      access.value = 'loading'
      turnTo('access')
      let state = 'failed'
      try {
        const r = await accessService.status(at)
        if (r.success) state = r.canManage ? 'owner' : (!r.canRead ? 'closed' : (r.public ? 'public' : 'reader'))
      } catch (_) { /* said as a failure */ }
      if (at === address.value) access.value = state
    }

    // ── the acts ─────────────────────────────────────────────────────────
    // `leave` closes the menu first and acts once it is gone and the focus is
    // back on the button: a dialog opened earlier would remember a row that no
    // longer exists, and lose the reader's place when it closes.
    let next = null
    const leave = (go) => () => { next = go; open.value = false }
    const edit = () => {
      showOriginal(address.value)
      emit('edit', props.item)
    }
    const acts = computed(() => {
      const pin = card.pinAct.value
      // The bin's own key also serves the other identities of a person;
      // a message is thrown away by the seat that wrote it.
      const bin = card.isOwner.value ? card.trashAct.value : null
      const edits = props.canEdit && card.isOwner.value
      return [
        props.canReply && { key: 'reply', icon: 'reply', word: t('chat.message.reply'), go: leave(() => emit('reply', props.item)) },
        !tr.off.value && translatableAddress(address.value) && { key: 'translate', word: t('chat.message.translate'), busy: asking.value, go: translate },
        pin && { key: 'pin', icon: pin.icon, word: pin.on ? t('chat.message.unpin') : t('chat.message.pin'), on: pin.on, busy: pin.disabled, go: leave(pin.onClick) },
        { key: 'share', icon: 'share', word: t('chat.picker.title'), go: leave(card.share) },
        {
          key: 'copy',
          icon: copied.value === 'yes' ? 'check' : 'content_copy',
          word: copied.value === 'yes' ? t('shared.foot.addressCopied') : (copied.value === 'no' ? t('chat.message.copyFailed') : t('chat.message.copy')),
          go: copy
        },
        { key: 'skeleton', icon: kindFor('skeletons').icon, word: t('chat.message.skeleton'), go: leave(card.openSkeleton) },
        { key: 'side', icon: 'view_sidebar', word: t('chat.message.side'), go: leave(() => openInSideViewer({ kind: 'ref', ref: address.value })) },
        { key: 'access', icon: 'policy', word: t('chat.message.access'), go: readAccess },
        edits && { key: 'edit', icon: 'edit', word: t('common.action.edit'), rule: true, go: leave(edit) },
        bin && { key: 'trash', icon: bin.icon, word: bin.on ? t('chat.message.restore') : t('chat.message.throw'), rule: !edits, busy: bin.disabled, go: leave(bin.onClick) }
      ].filter(Boolean)
    })

    // ── the menu's faces, its keys and its focus ─────────────────────────
    const rows = () => [...(sheetEl.value?.querySelectorAll('[role="menuitem"]') || [])]
    const settle = async (key = '') => {
      await nextTick()
      if (!open.value) return
      menuRef.value?.updatePosition()
      const root = sheetEl.value
      if (face.value === 'acts') (rows().find((r) => r.dataset.testid === 'message-act-' + key) || rows()[0])?.focus({ preventScroll: true })
      else root?.querySelector('[data-autofocus], button, input')?.focus({ preventScroll: true })
    }
    function turnTo (name, key) { face.value = name; settle(key) }
    const toActs = () => turnTo('acts', 'access')
    // what the access face says arrives after it opened
    watch(access, async () => {
      await nextTick()
      if (open.value) menuRef.value?.updatePosition()
    })

    const onBeforeShow = () => {
      next = null
      face.value = 'acts'
      copied.value = ''
      const cs = btnEl.value ? getComputedStyle(btnEl.value) : null
      ramp.value = cs ? Object.fromEntries(RAMP.map((k) => [k, cs.getPropertyValue(k)])) : {}
    }
    const onShow = () => settle()
    const onKey = (e) => {
      if (e.key === 'Escape') {
        // this Escape is the menu's alone, not the window's behind it
        e.preventDefault()
        e.stopPropagation()
        open.value = false
        return
      }
      if (face.value !== 'acts') return
      if (e.key === 'Tab') { e.preventDefault(); open.value = false; return }
      const list = rows()
      const at = list.indexOf(document.activeElement)
      const to = { ArrowDown: at + 1, ArrowUp: at < 0 ? -1 : at - 1, Home: 0, End: -1 }[e.key]
      if (to === undefined || !list.length) return
      e.preventDefault()
      list[(to + list.length) % list.length].focus()
    }
    // Back to the button, unless a click already took the focus elsewhere.
    const onHide = async () => {
      const go = next
      next = null
      await nextTick()
      if (go || !document.activeElement || document.activeElement === document.body) btnEl.value?.focus({ preventScroll: true })
      if (go) go()
    }
    watch(address, () => { open.value = false })

    return { noteId, buttonName, btnEl, menuRef, sheetEl, open, face, ramp, address, working, said, acts, access, accessWords, toActs, onBeforeShow, onShow, onHide, onKey, utcTime }
  }
})
</script>

<style lang="scss" scoped>
.msg-menu {
  position: sticky; // beside a message taller than the window it stays in view
  top: 2px;
  flex: 0 0 auto;
  align-self: flex-start;
}

// Quiet, never gone: only its strength changes, so the bubble does not move.
.msg-menu__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 26px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--chat-ink);
  opacity: 0.55;
  cursor: pointer;
  transition: opacity 0.12s, background 0.12s;

  &:hover, &:focus-visible, &.is-open, &.is-working { opacity: 1; }
  &:hover, &.is-open { background: color-mix(in srgb, var(--chat-ink) 14%, transparent); }
  &:focus-visible { outline: 2px solid var(--chat-ink); outline-offset: -2px; }
}

.msg-menu__aloud {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.msg-menu__list, .msg-menu__access {
  display: flex;
  flex-direction: column;
  padding: 4px;
}
.msg-menu__list { min-width: 196px; }
.msg-menu__access :deep(.access-contract__when) { white-space: normal; } // a long date takes a second line in this narrow sheet
.msg-menu__access { width: 276px; max-width: 100%; gap: 4px; box-sizing: border-box; }

.msg-menu__act {
  display: flex;
  align-items: center;
  gap: 9px;
  min-height: 28px;
  padding: 3px 10px 3px 7px;
  border: 0;
  border-radius: 4px;
  background: none;
  color: var(--chat-tone-10);
  font-family: var(--font-display);
  font-size: 12px;
  line-height: 1.25;
  text-align: start;
  cursor: pointer;

  &:hover, &:focus { background: var(--chat-tone-1); }
  &:focus { outline: none; }
  &:focus-visible { outline: 2px solid var(--chat-tone-4); outline-offset: -2px; }
  &[aria-disabled] { cursor: progress; }
  &.is-on .msg-menu__glyph { color: var(--chat-tone-4); }
}
.msg-menu__glyph {
  flex: 0 0 16px;
  display: inline-flex;
  justify-content: center;
}
.msg-menu__word { flex: 1 1 auto; min-width: 0; }
.msg-menu__rule { height: 1px; margin: 4px 3px; background: var(--chat-tone-3); }
.msg-menu__note, .msg-menu__say {
  margin: 0;
  padding: 5px 8px;
  font-size: 11px;
  line-height: 1.4;
  color: var(--chat-ink-mute);
}
// the owner's panel has arrived
.access-contract + .msg-menu__say { display: none; }
.msg-menu__note { margin-top: 4px; border-top: 1px solid var(--chat-tone-3); }

@media (max-width: 600px), (hover: none) {
  .msg-menu__btn { width: 32px; height: 32px; opacity: 1; }
  .msg-menu__act { min-height: 44px; font-size: 14px; }
}
</style>

<style lang="scss">
// The menu's own box stands in <body>, out of the scoped rules' reach.
.msg-menu__sheet.q-menu {
  border: 1px solid var(--chat-tone-4);
  border-radius: 6px;
  background: var(--paper-card, #ffffff);
  color: var(--chat-tone-10);
  overflow-x: hidden;
}
</style>
