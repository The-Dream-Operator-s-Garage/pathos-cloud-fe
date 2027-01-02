<template>
  <div data-obs="footer.chat"
    class="chat-strip"
    :class="{ 'is-active': active }"
    @dragstart.prevent
    @click="$emit('toggle')"
  >
    <!-- ── ⭐ THE CHAT STRIP (2026-10-31, user ask: "modify the chats button
         on the bottom by making its style match the same as the pinned
         elements window. On desktop mode, make the chat section be the same
         height as the pinned one and also make it an inner bubble scroll but
         with profile pics of the most recent chats that must have tiny chip
         floating labels with the number of messages"). The footer's chat
         chip became the PINS STRIP's construction (PinsDrawer `.is-parked`):
         the bar's full content row (31px), the bar's coat, brown-3 verticals,
         the strip handle, a head glyph and the night-well BUBBLE — read left
         to right the way the slider chips read (handle first), with the
         faces where the pins' pills stand.

         ⚠ THE ROOT IS THIS DIV AND NOTHING COMES BEFORE IT. NavigationBar
         registers it as the slider's `chat` body through `inst.$el`, and a
         template opening with a comment hands back a fragment anchor in a
         dev build — keep every note inside.

         · The handle walks the strip along the bar (NavigationBar's
           `startChipDrag('chat')`, the trail slider); it swallows its clicks.
         · The head (`.chat-btn` — the name every witness opens chat by)
           toggles the window, as the chip's body did; so does any bare part
           of the strip. It carries the event spine's amber unread badge.
         · A FACE opens the window on THAT conversation (`open-chat`); the
           conversation already showing closes it again.
         · On a phone the strip is the head + ONE face: the conversation
           touched last (2026-12-08, T4 — "the chat bubble shows the profile
           picture of the LAST entity I interacted with, in the same style as
           the pinned bubble's picture": the pins strip's phone face is its
           newest pin alone in the same bubble). -->
    <!-- ⭐ NO HANDLE SINCE 2026-12-08 (mobile redesign T4, user ask: "the
         chat bubble sticks to the left, against identity. Only its RIGHT
         side is a puzzle edge"). The strip is glued to the identity section
         on both layouts — the footer puzzle row's left wall — so the slider
         handle that led it (`.strip-grip`, `grip-down`) is gone. Its right
         side is cut to the footer jig (`foot-jig`, the style block).
         ⭐ IT COMES OFF AGAIN SINCE 2026-12-21 (user ask: "decoupable from the
         identity and dashboard sections"): the whole face drags past 4px,
         as BUGS and the queue do — no handle (NavigationBar `startBubbleDrag`). -->
    <!-- (THE QUEUE HEAD stood here 2026-12-04 → 12-10: the labeling queue
         is its own puzzle piece now, `.nav-queue` in NavigationBar.) -->
    <!-- THE BUBBLE — the most recent conversations, newest at the left, one
         face each (the first OTHER seat's, ChatDock's row law: a group shows
         its first peer). Each face wears a count chip: AMBER with the unread
         count when the other side wrote past this seat's watermark, else a
         cream chip with the conversation's message count (nothing for an
         empty chat). The lane scrolls sideways past three. -->
    <div ref="laneEl" class="chat-strip__lane" @wheel="onWheel">
      <button
        v-for="c in shown"
        :key="c.id"
        type="button"
        class="chat-strip__face"
        :class="{ 'is-current': active && c.id === chat.activeChatId }"
        :title="faceTitle(c)"
        @click.stop="$emit('open-chat', c.id)"
      >
        <EntityAvatar :entity="peerOf(c)" :id="peerOf(c) ? null : c.owner_id" :size="19" />
        <span
          v-if="countOf(c)"
          class="chat-strip__count mono"
          :class="{ 'is-new': unreadOf(c) > 0 }"
        >{{ countOf(c) }}</span>
      </button>
    </div>
    <!-- ⭐ THE HEAD STANDS AT THE RIGHT END (2026-12-10, user ask: "put the
         chat icon on the right side of the button instead of the left"):
         the bubble first, the glyph after it, then the puzzle column. -->
    <button
      type="button"
      class="chat-strip__head chat-btn"
      :title="$t('chat.strip.title')"
      @click.stop="$emit('toggle')"
    >
      <q-icon name="forum" class="chat-strip__glyph" />
      <q-badge
        v-if="events.unreadCount > 0 && !(windows.isMobile && shown.length)"
        floating color="amber-9" text-color="black"
        class="chat-unread-badge"
      >{{ events.unreadCount }}</q-badge>
    </button>
    <!-- ⭐ THE STRETCH EDGE (2026-12-10, user ask: "if i click on the right
         edge of the chats section, i should be able to extend the length of
         the chat section, square by square as long as i keep dragging the
         edge. if i stop at another button, it sticks to it too and i start
         dragging everything together"): the right puzzle column is the
         handle — utils/trailSlider.js `startWallStretch('chat')`. -->
    <span class="chat-strip__stretch" :title="$t('chat.strip.stretch')" @pointerdown="onStretch" @click.stop />
  </div>
</template>

<script>
import { defineComponent, computed, ref, watch, onMounted } from 'vue'
import { useChatStore } from 'src/stores/chat'
import { useEventsStore } from 'src/stores/events'
import { useAuthStore } from 'src/stores/auth'
import { useWindowsStore } from 'src/stores/windows'
import { startWallStretch } from 'src/utils/trailSlider'
import EntityAvatar from 'src/components/entities/EntityAvatar.vue'
import { t } from 'src/i18n'

// How many conversations the bubble holds (three in view, the rest a scroll).
const RECENT = 12
// The pushes that change a conversation's last line or counts (ChatDock's
// own list).
const CHAT_KINDS = ['chat.message', 'poll.minted', 'poll.decided', 'org.invite']

export default defineComponent({
  name: 'ChatStrip',
  components: { EntityAvatar },
  props: {
    // The chat window is up (NavigationBar's `chatExpanded`).
    active: { type: Boolean, default: false }
  },
  emits: ['toggle', 'open-chat'],
  setup (props) {
    const chat = useChatStore()
    const events = useEventsStore()
    const auth = useAuthStore()
    const laneEl = ref(null)

    const recent = computed(() => chat.chats.slice(0, RECENT))
    // The phone's bubble holds ONE face — the newest conversation, i.e. the
    // entity this seat last talked with (GET /chats is newest-first).
    const windows = useWindowsStore()
    const shown = computed(() => (windows.isMobile ? recent.value.slice(0, 1) : recent.value))
    const peerOf = (c) => (c?.members || []).find((m) => !m.is_me) || null
    // The conversation on screen has nothing unread, whatever the list says,
    // while its reader is at the end of it.
    const unreadOf = (c) => (props.active && chat.readingEnd && c.id === chat.activeChatId ? 0 : c.unread || 0)
    const cap = (n) => (n > 99 ? '99+' : String(n))
    const countOf = (c) => {
      const u = unreadOf(c)
      if (u > 0) return cap(u)
      return c.message_count ? cap(c.message_count) : ''
    }
    const faceTitle = (c) => {
      const others = (c.members || []).filter((m) => !m.is_me)
      const who = others.map((m) => m.display_name || m.username || `#${m.id}`).join(', ') || t('chat.justYou')
      const n = c.message_count || 0
      const u = unreadOf(c)
      return [t('chat.strip.face', { names: who, count: n }, n), u && t('chat.strip.new', { count: u }, u)].filter(Boolean).join(' · ')
    }

    // A vertical wheel over the bubble scrolls it sideways — a mouse has no
    // other way along a lane with a hidden scrollbar.
    const onWheel = (e) => {
      const el = laneEl.value
      if (!el || el.scrollWidth <= el.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
      e.preventDefault()
      el.scrollLeft += e.deltaY
    }

    // The list: on mount, on every chat push while the window is shut (the
    // window refreshes it itself while up), when the window goes down (the
    // server's watermark has landed by then), and when the acting seat
    // changes (seat-strict — another identity, other chats).
    const refresh = () => { if (auth.entityId && !auth.isGhost) chat.loadChats() } // a guest has no chats (free trial T6)
    onMounted(refresh)
    watch(() => events.lastEvent, (e) => {
      if (e && CHAT_KINDS.includes(e.kind) && !props.active) refresh()
    })
    watch(() => props.active, (up, was) => { if (was && !up) refresh() })
    watch(() => auth.entityId, refresh)

    const onStretch = (e) => { startWallStretch('chat', e) }

    return { chat, events, windows, laneEl, recent, shown, peerOf, unreadOf, countOf, faceTitle, onWheel, onStretch }
  }
})
</script>

<style lang="scss" scoped>
.chat-strip {
  // The bar's unread voice — the q-badge's `color="amber-9"` (Quasar
  // #ff8f00), shared by the head's badge and the faces' new-count chips.
  --chat-strip-new: #ff8f00;

  // The pins strip's parked box (PinsDrawer `.pins-window.is-parked`), as a
  // flex item of `.nav-right` rather than a fixed overlay: the bar's content
  // row by `align-self: stretch` (31px), the bar's own coat, brown-3 on the
  // verticals only, square, no cast.
  flex: 0 0 var(--chat-strip-w);
  width: var(--chat-strip-w);
  // ⭐ INSIDE THE LIPS (2026-12-10, user ask: "put them inside the frieze
  // bar lips, like the creation buttons" — it stood the bar's whole 31px
  // row until then): the band's interior, 30px = five 6px rows, centred on the
  // row like every creation chip, so its puzzle sides are cut at `$t: 0`.
  align-self: center;
  height: calc(var(--nav-band-h) - 2px);
  display: flex;
  align-items: center;
  background: var(--strip-coat);
  // ⭐ GLUED + CUT (2026-12-08, T4): no verticals of its own — the identity
  // section's hairline is the seam on the left, and the RIGHT side is the
  // footer jig (`foot-jig`, _tokens.scss): a square wave of one checker
  // cell on the band's five rows, its teeth on rows 0, 2 and 4.
  // The bubble keeps out of the puzzle column (`padding-right`).
  // ⭐ OUTLINED (2026-12-08 PM, user ask: "paint borders on all the other
  // buttons on the footerbar, except the dashboard and identity sections"):
  // the `::after` line runs the WHOLE outline now, cut and all, in
  // brown-7 — the chat colorway's brown ink at the creation chips'
  // contrast register (it was a brown-3 hairline on the puzzle side alone).
  position: relative;
  border: 0;
  // ⭐ BOTH SIDES PUZZLE (2026-12-10): the left side's teeth (rows 1, 3)
  // reach one cell INTO the identity section's right column, whose notches
  // take them — so the box starts one cell left of the identity's edge.
  margin-left: calc(-1 * var(--nav-cell));
  // 4px of air inside each puzzle column (2026-12-21, user ask; 1px until
  // then) — the 6px it takes is the bubble's 21st cell (`--nav-chat-cells`).
  padding-left: calc(var(--nav-cell) + 4px);
  padding-right: calc(var(--nav-cell) + 4px);
  clip-path: var(--foot-jig-chat);
  cursor: pointer;
  // ⭐ THE CREATION CHIPS' RIM, IN DEEP PURPLE (2026-12-11, user ask: "make
  // them have colored borders like the other creation buttons … same width
  // and appearance … deep-purple-14 on the chats one … paint the inner icon
  // that color … the same carved effect"). NavigationBar's
  // `.create-btn::before/::after` recipe on this strip's outline: a 1.5px
  // rim in `--chip-word`, lit at the top and shaded at the bottom (`::after`,
  // over everything), and the 1px white bevel inside it (`::before`, under
  // the lane and the head, which are positioned so they paint over it — the
  // bevel shows only in the coat around them). The head glyph takes the
  // same ink and the chips' `--chip-carve` (brown-7 rim until this ask;
  // -14, then -10, for one pass each; -9 since "let's try pink-9 and
  // deep-purple-9 instead of -10").
  --chip-word: var(--deep-purple-9);
  --chip-carve:
    0 1px 0 rgba(255, 255, 255, 1),
    0 -1px 0 rgba(var(--ink-rgb-deep), 0.25);
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    clip-path: var(--foot-jig-piece-bevel);
    background: rgb(255 255 255 / 55%);
  }
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: linear-gradient(
      color-mix(in srgb, var(--chip-word) 72%, white),
      var(--chip-word) 50%,
      color-mix(in srgb, var(--chip-word) 78%, black)
    );
    clip-path: var(--foot-jig-piece-rim);
  }
  // THE WHOLE OUTLINE, DOCKED OR LOOSE (2026-12-21, user ask: "make them have
  // borders all around themselves … instead of having the border being sort
  // of cut off"): the identity-side column was masked off while docked (one line
  // per joint, 12-10); each side of the joint draws its own line now.
  touch-action: none; // the face is the drag handle (the lane still pans)
}

// The stretch edge: the right puzzle column, over everything, a resize
// cursor. Desktop only (the phone row is packed; no stretching there).
.chat-strip__stretch {
  position: absolute;
  z-index: 2;
  top: 0;
  bottom: 0;
  right: 0;
  // two cells: the puzzle column is notched on alternate rows (a press
  // there would fall through), so the empty pad beside it is handle too
  width: calc(2 * var(--nav-cell));
  cursor: ew-resize;
  touch-action: none;
}
@media (max-width: 600px) {
  .chat-strip__stretch { display: none; }
}

// The head glyph's seat — the pins' 20px `.pins-side-head`, a button here.
// Pressed state = the chip's (grey-4 face, grey-10 ink), on the head alone:
// the well beside it is already grey-4.
.chat-strip__head {
  position: relative;
  flex: 0 0 20px;
  align-self: stretch;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--chip-word);
  cursor: pointer;

  &:hover { background: var(--grey-3); }
}
// pressed keeps the purple ink (it went grey-10 until 2026-12-11)
.chat-strip.is-active .chat-strip__head { background: var(--grey-4); }
.chat-strip__glyph { font-size: 15px; text-shadow: var(--chip-carve); }

// The event spine's unread count — the tiny amber treatment the pin tack's
// counter wears (moved here with the badge; NavigationBar's scoped rule
// cannot reach into this component).
.chat-unread-badge {
  // inside the head's corner (2026-12-08, T4): the strip clips to its
  // puzzle outline now, and a badge floated past the box would be cut
  top: 1px !important;
  right: 0 !important;
  font-size: 0.62em !important;
  padding: 0 4px !important;
  min-height: 12px !important;
  letter-spacing: 0;
}

// THE BUBBLE — PinsDrawer's `.pins-list.is-parked`, number for number: the
// `--strip-well` floor under its `--strip-rule` rim, all four corners at
// `--strip-lane-radius`. ⭐ INSIDE THE LIPS (2026-12-10) the strip is 30px,
// zero-sum: 1 shoulder + 1 rim + 2 pad + 22 face + 2 pad + 1 rim + 1
// shoulder (2 / 2 / 21 on the 31px row until then); `--strip-shoulder`
// stays the side shoulder. Only the horizontal rhythm differs — 5px gaps and a 4px
// right pad where the pins' are 2 / 1, the room each count chip hangs into
// (`--chat-strip-w` carries the sum).
.chat-strip__lane {
  flex: 1 1 auto;
  min-width: 0;
  align-self: center;
  display: flex;
  align-items: center;
  gap: 5px;
  // ⭐ AIR ROUND THE BUBBLE + ITS OWN FLOOR (2026-12-11, user asks: the
  // rim went 1 → 1.5px, then "a little padding around the scroll bubble (it
  // is currently sticking with the container's edge at the top and the
  // bottom)" and "deep-purple one on the background of the items scroll").
  // The 30px interior, centred and zero-sum:
  //   1.5 rim · 2 coat · 1 lane rim · 1 pad · 19 face · 1 · 1 · 2 · 1.5
  // (22px faces on 2px pads, flush against the rim, until this ask).
  position: relative; // paints over the strip's `::before` bevel
  height: calc(19px + 2 * 1px + 2px);
  margin: 0 var(--strip-shoulder);
  padding: 1px 4px 1px 2px;
  background: var(--deep-purple-1);
  border: 1px solid color-mix(in srgb, var(--chip-word) 30%, var(--deep-purple-1));
  border-radius: var(--strip-lane-radius);
  overflow-x: auto;
  touch-action: pan-x;
  overflow-y: hidden;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
}

// One conversation: its face at the pins' tile size (21px), in the lane's
// ONE curve — the tile and the well round alike (2026-09-06's law).
.chat-strip__face {
  position: relative;
  flex: 0 0 19px; // 22px until 2026-12-11 (the bubble's air)
  width: 19px;
  height: 19px;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;

  :deep(.entity-avatar) {
    border-radius: var(--strip-lane-radius);
    border-color: var(--strip-rule);
  }
  &:hover :deep(.entity-avatar) { border-color: var(--grey-8); }
  // The conversation on screen — the pins' current tile inverts; a face
  // cannot, so it takes the ink's ring.
  &.is-current :deep(.entity-avatar) {
    border-color: var(--ink-1);
    box-shadow: 0 0 0 1px var(--ink-1);
  }
}

// The count chip, floating off the face's top-right corner: 2px up into the
// lane's pad (the well's top edge, never past it — the lane clips there)
// and 4px out into the gap. Cream with a grey rim for the total; the bar's
// amber with black ink for what is new.
.chat-strip__count {
  position: absolute;
  top: -1px; // into the 1px pad, never past the well's top edge (−2 on the old 2px pad)
  right: -4px;
  min-width: 11px;
  height: 10px;
  padding: 0 2px;
  border-radius: 999px;
  border: 1px solid var(--grey-6);
  background: var(--light-cream);
  color: var(--grey-9);
  font-size: 7px;
  font-weight: 700;
  line-height: 8px;
  letter-spacing: 0;
  text-align: center;
  pointer-events: none;

  &.is-new {
    background: var(--chat-strip-new);
    border-color: rgba(0, 0, 0, 0.35);
    color: #000;
  }
}

// ── THE PHONE (2026-10-31, user ask: "attach the chat button to the left,
// next to the entity section, making it like stick to it"). ⭐ 2026-12-08
// (T4): the head + ONE face in the bubble — the pins strip's phone face,
// mirrored (head, bubble, then the puzzle column) — nine cells wide
// (`--strip-phone-w`), so the packed creation row starts on the grid.
// ⚠ The head's glyph used to spill: a 17px `forum` in a 44px head with a
// floating badge hung past the box. The glyph is the pins head's 15px now,
// the badge stands inside the head (above) and hides while the face's own
// count chip carries the news, and the strip clips to its outline.
@media (max-width: 600px) {
  .chat-strip {
    flex: 0 0 var(--strip-phone-w);
    width: var(--strip-phone-w);
  }
  .chat-strip__head { flex: 0 0 15px; }
  .chat-strip__glyph { font-size: 15px; }
  .chat-strip__lane {
    flex: 0 0 auto;
    padding: 1px 2px;
  }
  // the phone's 1px rim in the word's ink, no bevel (the creation chips'
  // phone rule)
  .chat-strip::after { clip-path: var(--foot-jig-piece-rim-1); background: var(--chip-word); }
  .chat-strip::before { content: none; }
  // the pad that faced the old left head now faces the identity notches
  .chat-strip { padding-left: var(--nav-cell); padding-right: var(--nav-cell); }
}
</style>
