<template>
  <!-- The chat window — a docked window rising from the nav bar on the
       CREATION FOOTPRINT (`.dock-window--creation`). Its colorway is CYAN
       (`.dock-window--chat`): a cyan-7 coat with near-black cyan ink, and a
       darker cyan contacts column with cream ink. Names, headings, hints and
       fields are in the display face; message bodies keep the body face.
       Opens at 60% of the screen's height; its edges resize it
       (utils/dockSize.js) and the green light reclaims the full span.

       Left column: the conversations you're part of + the new-conversation
       entity search. Main area: the open conversation as classic chat —
       others left, you right — with a composer whose [[pathos:…]] refs route
       through the access tree in SHARE mode (grant to the conversation,
       never publish). -->
  <transition name="dock-slide">
    <section data-obs="dock.chat"
      v-if="store.isOpen && !store.isMinimized"
      class="chat-dock dock-window dock-window--creation dock-window--chat"
      :class="[{ 'is-max': store.isMaximized, 'is-faces': facesOnly, 'is-list-open': listOverlay }, windows.winSizeClass('chat')]"
      :data-dock-key="'chat'"
      :style="{ zIndex: windows.zOf('chat'), '--dock-right': windows.dockRight + 'px', '--trail-shift': windows.trailShiftOf('chat') + 'px', '--dock-seat': 'var(--seat-chat)', ...windows.winDragStyle('chat') }"
    >
      <header class="dock-bar">
        <div class="dock-bar__left">
          <q-icon name="forum" size="15px" class="dock-bar__icon" />
          <span class="dock-bar__title">{{ $t('chat.dock.title') }}</span>
          <span v-if="chats.length" class="dock-bar__meta">{{ $t('chat.dock.count', { count: chats.length }, chats.length) }}</span>
        </div>
        <div class="traffic">
          <button data-obs="dock.chat.close" class="traffic__dot traffic__dot--red" :title="$t('common.action.close')" @click="store.close()" />
          <button data-obs="dock.chat.minimize" class="traffic__dot traffic__dot--yellow" :title="$t('chat.dock.minimize')" @click="store.minimize()" />
          <button data-obs="dock.chat.maximize" class="traffic__dot traffic__dot--green" :title="$t('common.window.maximize')" @click="store.toggleMaximize()" />
        </div>
      </header>

      <!-- The platform's own band, slim (one SVG layer, half height — same
           recipe the media viewer's header band uses) and dressed in this
           window's family (the two `--frieze-bar-*` dials — see the style
           block). It divides the header from the conversation the way the
           crown strip divides the chrome from the page. -->
      <FriezeChecker :rows="2" class="chat-dock__frieze" />

      <div class="chat-dock__body">
        <!-- ── Conversations column ──
             On a phone this is a FACES RAIL by default (2026-08-03, user ask:
             "display the contacts as images only so we have more space to look
             at the chats"), and the head's one control expands it into a
             full-width overlay where the entity search is usable again. -->
        <aside class="chat-dock__list">
          <div class="chat-dock__list-head">
            <!-- Mobile only: the rail ⇄ overlay handle. It leads the row so it
                 lands under the thumb at the column's own edge, and it is the
                 ONLY thing the head shows while the rail is narrow. -->
            <q-btn
              v-if="windows.isMobile"
              flat dense size="sm" no-caps
              :icon="listOverlay ? 'chevron_left' : 'manage_search'"
              :title="listOverlay ? $t('chat.dock.listClose') : $t('chat.dock.listOpen')"
              class="chat-dock__list-toggle"
              @click="listOverlay = !listOverlay"
            />
            <span v-if="!facesOnly">{{ $t('chat.dock.listTitle') }}</span>
            <q-btn
              v-if="!facesOnly"
              flat dense size="sm" icon="add_comment" no-caps
              :class="{ 'is-active': composeOpen }"
              :title="$t('chat.dock.start')"
              @click="composeOpen = !composeOpen"
            />
          </div>

          <div v-if="composeOpen && !facesOnly" class="chat-dock__new">
            <q-input
              v-model="entityQuery"
              data-typing-surface="SEARCH"
              data-typing-field="entity-search"
              dense outlined :dark="false"
              :placeholder="$t('chat.dock.find')"
              @update:model-value="searchEntities"
            >
              <template #prepend><q-icon name="search" size="14px" /></template>
            </q-input>
            <button
              v-for="e in entityResults"
              :key="e.id"
              type="button"
              class="chat-dock__entity"
              @click="startChat(e)"
            >
              <q-icon name="person" size="13px" />
              <span>{{ e.primary }}</span>
              <span class="mono chat-dock__entity-hash">{{ (e.hash || '').slice(0, 8) }}</span>
            </button>
          </div>

          <!-- A conversation row is the FEED CARD's byline block (2026-08-03,
               user ask: "make the recent chat bubbles on the left side have
               more details, just like the author bubbles on the feed post
               cards … the image and org badges in a dense style"): face, name
               over @handle, org badge. Same components, same 26/15px dense
               sizing — a person reads the same wherever the platform draws
               them. In a group the first seat carries the face and a `+n`
               chip states the rest. -->
          <div class="chat-dock__rows">
            <button
              v-for="c in chats"
              :key="c.id"
              type="button"
              class="chat-row"
              :class="{ 'is-active': c.id === store.activeChatId }"
              :title="othersOf(c)"
              @click="openChat(c.id)"
            >
              <span class="chat-row__who">
                <EntityAvatar :entity="peerOf(c)" :id="peerOf(c) ? null : c.owner_id" :size="26" />
                <span v-if="extraPeers(c)" class="chat-row__more mono">+{{ extraPeers(c) }}</span>
                <span class="chat-row__ident">
                  <span class="chat-row__name">{{ othersOf(c) }}</span>
                  <!-- An AGENT seat has no user_login, so no handle — the line
                       is dropped rather than left as an empty row, which would
                       make the block taller than its neighbour's for nothing. -->
                  <span v-if="peerHandle(c)" class="chat-row__handle mono">{{ peerHandle(c) }}</span>
                </span>
                <!-- `:link="false"` is not a preference — the row IS a
                     <button>, and the chip's default router-link would nest
                     interactive content inside it (invalid, and the anchor
                     swallows the row's own tap). The org's page stays one tap
                     away through the conversation header. -->
                <OrgLogoChip
                  v-if="peerOrg(c)"
                  :org="peerOrg(c)"
                  :size="15"
                  :link="false"
                />
                <span v-if="c.my_status === 'PENDING'" class="chat-row__badge">{{ $t('chat.dock.invitation') }}</span>
                <span v-else-if="c.my_status === 'DECLINED'" class="chat-row__badge is-declined">{{ $t('chat.dock.declined') }}</span>
              </span>
              <span v-if="c.last" class="chat-row__last">{{ c.last.excerpt }}</span>
            </button>
            <div v-if="!loadingChats && !chats.length && !facesOnly" class="chat-dock__hint">
              {{ $t('chat.dock.empty') }}
            </div>
          </div>
        </aside>

        <!-- ── Conversation ── -->
        <main class="chat-dock__conv">
          <template v-if="activeChat">
            <header class="chat-dock__conv-head">
              <q-icon name="forum" size="14px" />
              <strong>{{ othersOf(activeChat) }}</strong>
              <!-- Presence IS the SSE connection (Thread G): the dot means
                   the other side holds a live stream right now. -->
              <span
                v-if="othersOnline"
                class="chat-dock__presence"
                :title="$t('chat.connectedNow')"
              />
              <!-- The channel contract (Thread K): a standing panel derived
                   from actual state — seats + every shared ref's audience. -->
              <q-btn
                flat dense size="sm" icon="policy" no-caps
                class="chat-dock__contract-btn"
                :class="{ 'is-active': contractOpen }"
                :title="$t('chat.dock.contract')"
                @click="contractOpen = !contractOpen"
              />
            </header>

            <ChatContractBand
              v-if="contractOpen && store.activeChatId"
              :chat-id="store.activeChatId"
              :refresh="feedTick"
            />

            <!-- Consent gate (2026-07): a pending seat gets the accept /
                 decline banner — replying also accepts. -->
            <div v-if="myStatus === 'PENDING'" class="chat-dock__consent">
              <q-icon name="waving_hand" size="15px" />
              <span>{{ $t('chat.dock.wantsToChat', { name: othersOf(activeChat) }) }}</span>
              <q-btn
                unelevated dense no-caps size="sm" color="positive" :label="$t('common.action.accept')"
                :loading="consenting === 'accept'" @click="consent('accept')"
              />
              <q-btn
                outline dense no-caps size="sm" color="negative" :label="$t('common.action.decline')"
                :loading="consenting === 'decline'" @click="consent('decline')"
              />
            </div>

            <!-- Agent availability (2026-07-31): a free-tier agent whose
                 quota bundle says the daily pool is empty announces WHEN
                 it is back — read from the AGENT_PROFILE skeleton's stored
                 state, never by spending a provider request. -->
            <div v-if="agentAway" class="chat-dock__agent-away">
              <q-icon name="hourglass_bottom" size="15px" />
              <span>
                {{ $t('chat.dock.agentAway', { name: agentAway.name || $t('chat.dock.thisAgent'), wait: agentAwayIn }) }}
              </span>
            </div>

            <div class="chat-dock__reading">
              <div ref="scrollRef" class="chat-dock__msgs" data-testid="chat-msgs" @scroll.passive="onScroll">
                <div ref="threadRef" class="chat-dock__thread">
                  <div v-if="hasMore && items.length" class="chat-dock__earlier">
                    <button
                      type="button" class="chat-dock__pill"
                      data-obs="chat.earlier" data-testid="chat-earlier"
                      :disabled="loadingEarlier"
                      @click="loadEarlier"
                    >
                      <q-spinner v-if="loadingEarlier" size="12px" />
                      <q-icon v-else name="history" size="13px" />
                      <span>{{ earlierFailed ? $t('chat.dock.earlierFailed') : $t('chat.dock.earlier') }}</span>
                    </button>
                  </div>
                  <!-- `data-item` is what the scroll position and a jump are
                       held by; it lands on each card's own root. -->
                  <template v-for="item in shownItems" :key="item.id">
                    <!-- Access polls: the decider gets the Yes/No card. -->
                    <PollCard
                      v-if="item.kind === 'poll'"
                      :data-item="item.id"
                      :item="item"
                      :viewer-ids="myIds"
                      @voted="refresh(item)"
                    />
                    <!-- Organization invites: the invitee gets Accept/Decline. -->
                    <OrgInviteCard
                      v-else-if="item.kind === 'org_invite'"
                      :data-item="item.id"
                      :item="item"
                      :viewer-ids="myIds"
                      @answered="refresh(item)"
                    />
                    <MessageBubble
                      v-else
                      :data-item="item.id"
                      :class="{ 'is-jumped': jumpedId === item.id }"
                      :item="item"
                      :mine="isMine(item)"
                      :show-author="heads.has(item.id)"
                      menu
                      :can-reply="!composerLocked"
                      @reply="startReply"
                      @edit="startEdit"
                      @jump="jumpTo"
                    />
                    <!-- The quiet seen line (Thread G): under the newest of MY
                         messages the other side's watermark covers. -->
                    <div
                      v-if="seenMarker && seenMarker.afterId === item.id"
                      class="chat-dock__seen"
                      :title="seenMarker.at || undefined"
                    >{{ seenMarker.text }}</div>
                  </template>
                  <div v-if="feedRead && !shownItems.length" class="chat-dock__hint">
                    {{ $t('chat.dock.noMessages') }}
                  </div>
                </div>
              </div>
              <!-- Something arrived while the reader was further up. -->
              <button
                v-if="newBelow"
                type="button" class="chat-dock__pill chat-dock__below"
                data-obs="chat.newBelow" data-testid="chat-new-below"
                @click="scrollToEnd"
              >
                <q-icon name="arrow_downward" size="13px" />
                <span>{{ $t('chat.dock.newBelow') }}</span>
              </button>
            </div>

            <footer
              class="chat-dock__composer"
              :class="{ 'is-dropping': dropping }"
              data-testid="chat-composer"
              @dragover="onDragOver"
              @dragleave="onDragLeave"
              @drop="onDrop"
              @keydown.esc="onEscape"
            >
              <!-- What the composer is for, when it is not a new message. On a
                   phone it makes room while an element is being looked for. -->
              <div v-if="(editing || replyTo) && !(finderOpen && windows.isMobile)" class="chat-dock__about" data-testid="chat-about" :data-about="editing ? 'edit' : 'reply'">
                <q-icon :name="editing ? 'edit' : 'reply'" size="13px" />
                <b>{{ editing ? $t('chat.dock.editing') : replyName }}</b>
                <span class="chat-dock__about-text">{{ excerptOf(editing ? editing.item : replyTo) }}</span>
                <button
                  type="button" class="chat-dock__tool"
                  data-testid="chat-about-cancel"
                  :title="$t('common.action.cancelEsc')" :aria-label="$t('common.action.cancelEsc')"
                  @click="leaveAbout"
                ><q-icon name="close" size="14px" /></button>
              </div>

              <!-- Find an element to put in the text: the search family's own
                   bar, one kind at a time, in this window's ink. -->
              <div v-if="finderOpen && !composerLocked" class="chat-dock__finder" data-testid="chat-finder" @keydown.esc.capture="onFinderEscape">
                <div class="chat-dock__kinds" role="group" :aria-label="$t('chat.dock.refKind')">
                  <button
                    v-for="k in FIND_KINDS" :key="k"
                    type="button" class="chat-dock__tool"
                    :class="{ 'is-active': k === findKind }"
                    :aria-pressed="k === findKind ? 'true' : 'false'"
                    :title="$t(`viewer.search.kind.${k}`)" :aria-label="$t(`viewer.search.kind.${k}`)"
                    :data-kind="k"
                    @click="pickKind(k)"
                  ><q-icon :name="kindFor(k).icon" size="14px" /></button>
                </div>
                <ElementSearchBar ref="finderRef" :kind="findKind" pick-only host-tone @pick="onFound" />
              </div>

              <div class="chat-dock__write">
                <button
                  type="button" class="chat-dock__tool chat-dock__add"
                  :class="{ 'is-active': finderOpen }"
                  :disabled="composerLocked"
                  :title="$t('chat.dock.refAdd')" :aria-label="$t('chat.dock.refAdd')"
                  :aria-expanded="finderOpen ? 'true' : 'false'"
                  data-obs="chat.reference" data-testid="chat-add-ref"
                  @click="toggleFinder"
                ><q-icon name="add_link" size="18px" /></button>
                <!-- THE TYPING TRACE: the composer is a CHAT surface. Its
                     name is stated (`chat-message`) because its hint can
                     say "invite", which the recorder's label rule refuses
                     (docs/concepts/typing.md § 7, § 13). -->
                <MarkdownEditor
                  ref="composerRef"
                  v-model="draftText"
                  size="small"
                  :rows="1"
                  :max-height="110"
                  data-typing-surface="CHAT"
                  data-typing-field="chat-message"
                  :disable="composerLocked"
                  :placeholder="composerHint"
                  :catcher="catcher"
                  @keydown.enter.exact="onEnter"
                />
                <q-btn
                  unelevated dense no-caps :icon="editing ? 'check' : 'send'" class="chat-dock__send"
                  :loading="sending" :disable="composerLocked || !draftText.trim() || catcher.unplaced.value"
                  :title="editing ? $t('common.action.saveEnter') : $t('common.action.sendEnter')"
                  :aria-label="editing ? $t('common.action.saveEnter') : $t('common.action.sendEnter')"
                  @click="beginSend"
                />
              </div>
            </footer>
            <!-- Both lines stand there while empty: a reader's voice says
                 what changes in a region it already knows. -->
            <div class="chat-dock__gate" role="status" data-testid="chat-gate">{{ gateMsg }}</div>
            <div class="chat-dock__spoken" role="status" aria-atomic="false" data-testid="chat-spoken"><span>{{ newBelow ? $t('chat.dock.newBelow') : '' }}</span><span>{{ editing ? $t('chat.dock.editing') : replyTo ? replyName : '' }}</span></div>
          </template>

          <div v-else class="chat-dock__empty">
            <q-icon name="forum" size="28px" />
            <!-- The faces rail hides the + (and the names), so on a phone the
                 empty state names the control that IS on screen. -->
            <span v-if="facesOnly">{{ $t('chat.dock.pickFace') }}</span>
            <span v-else>{{ $t('chat.dock.pick') }}</span>
          </div>
        </main>
      </div>

      <!-- Refs in the outgoing message route through the access tree in
           SHARE mode: the message always reaches the members; the tree
           decides which of the sender's referenced elements open to them. -->
      <AccessTreeDialog
        v-model="shareOpen"
        mode="share"
        :content="job ? job.body : ''"
        :title="job ? job.to : ''"
        @confirm="runJob"
        @cancel="dropJob"
      />
    </section>
  </transition>
</template>

<script>
import { defineComponent, ref, shallowRef, reactive, computed, watch, nextTick, onBeforeUnmount } from 'vue'
import { useChatStore, mergeFeed, feedTouches, newestLink } from 'src/stores/chat'
import { useWindowsStore } from 'src/stores/windows'
import { useAuthStore } from 'src/stores/auth'
import { useEventsStore } from 'src/stores/events'
import { useTypingRecorder } from 'src/composables/useTypingRecorder'
import { SEARCH_KINDS } from 'src/composables/useElementSearch'
import { useLinkCatch } from 'src/composables/useLinkCatch'
import { resolveAddressText } from 'src/composables/useClipboardAddress'
import { isThrown, trashEpoch } from 'src/composables/useTrash'
import { chatService } from 'src/services/chat.service'
import { refService } from 'src/services/ref.service'
import { parseAddressText } from 'src/utils/addressText'
import { kindFor } from 'src/utils/kinds'
import { runHeads } from 'src/utils/messageRuns'
import { stripPathosRefs } from 'src/utils/pathosRefs'
import MessageBubble from './MessageBubble.vue'
import PollCard from './PollCard.vue'
import ChatContractBand from './ChatContractBand.vue'
import OrgInviteCard from 'src/components/organizations/OrgInviteCard.vue'
import AccessTreeDialog from 'src/components/maker/AccessTreeDialog.vue'
import MarkdownEditor from 'src/components/editor/MarkdownEditor.vue'
import ElementSearchBar from 'src/components/search/ElementSearchBar.vue'
import EntityAvatar from 'src/components/entities/EntityAvatar.vue'
import OrgLogoChip from 'src/components/organizations/OrgLogoChip.vue'
import FriezeChecker from 'src/components/layout/FriezeChecker.vue'
import { errorText, formatDate, t } from 'src/i18n'

const REF_RE = /[!-]?\[\[pathos:[a-z]+\/[0-9a-f]{4,64}(?:\|[^\]]*)?\]\]/
const PAGE = 100 // one read of a feed
const JUMP_PAGES = 8 // how far back a jump goes looking for the message answered
const FILL_PAGES = 5 // how many missed pages a refresh fetches to stay joined to what is held
const NEAR_END = 48 // px from the end that still count as reading the end
const CONSENT_CODES = [40311, 40312, 40313]
const HOUSE_MIME = 'application/x-pathos-ref'

export default defineComponent({
  name: 'ChatDock',
  components: {
    MessageBubble,
    MarkdownEditor,
    PollCard,
    ChatContractBand,
    OrgInviteCard,
    AccessTreeDialog,
    ElementSearchBar,
    EntityAvatar,
    OrgLogoChip,
    FriezeChecker
  },

  setup () {
    const store = useChatStore()
    const windows = useWindowsStore()
    const auth = useAuthStore()

    // The list lives in the chat store since 2026-10-31 — the footer's chat
    // strip draws its most recent faces from the same read.
    const chats = computed(() => store.chats)
    const loadingChats = ref(false)
    const items = ref([])
    const members = ref([])
    const hasMore = ref(false)
    const feedRead = ref(false) // this conversation's feed has answered

    // The contract band (Thread K): open state + a tick the band reloads
    // on — bumped by every successful feed read, so shares and poll
    // grants re-derive the panel without their own event plumbing.
    const contractOpen = ref(false)
    const feedTick = ref(0)

    // Consent gate (2026-07): my seat state + the other side's. The list row
    // says both before the feed does. Until one of them has, nobody knows
    // whether this seat accepted, and the composer stays closed.
    const myStatus = ref(null)
    const sendGate = ref(undefined) // the server's word; undefined = it has not said
    const consenting = ref(null)
    // What was refused or missed, per conversation: a refusal that arrives
    // after the reader moved on waits in the conversation it is about.
    const troubles = reactive({})
    const gateMsg = computed(() => {
      const e = troubles[store.activeChatId]
      if (!e) return ''
      return e.say ? t(e.say) : errorText(e, { area: 'chat' })
    })

    const composeOpen = ref(false)
    const entityQuery = ref('')
    const entityResults = ref([])

    // ── The contacts column on a phone (2026-08-03) ──────────
    // Two presentations of ONE column, the same device the stack/pins side
    // widgets use: a narrow FACES RAIL by default — avatars alone, so the
    // thread gets the screen — and, on the head's one control, a full-width
    // OVERLAY where the entity search and the rows' names are usable again.
    // An overlay rather than a wider grid track: at 375px a column wide enough
    // to type a search into leaves the conversation nothing, and the rail is
    // what the reader came back to.
    const listOverlay = ref(false)
    const facesOnly = computed(() => windows.isMobile && !listOverlay.value)
    // Leaving the phone (rotate, resize) drops the overlay — it is a mobile
    // presentation and would otherwise sit over a desktop conversation.
    watch(() => windows.isMobile, (m) => { if (!m) listOverlay.value = false })

    // A conversation belongs to the seat that is acting, and the server
    // counts no other identity of the same person: not as the author of a
    // message, not as the one a poll or an invitation asks. So neither does
    // this window: one's own mask, met in a conversation, is somebody else.
    const myIds = computed(() => [parseInt(auth.entityId, 10)].filter(Boolean))

    const activeChat = computed(() => chats.value.find((c) => c.id === store.activeChatId) || null)

    const othersOf = (c) => {
      if (!c) return ''
      const others = peersOf(c)
      return others.map((m) => m.display_name || m.username || `#${m.id}`).join(', ') || t('chat.justYou')
    }

    // ── The other seats, as identity cards ───────────────────
    // Since 2026-08-03 the API's member cards carry `photo` + `org` (the
    // batched getIdentityCards read the feed uses), so a conversation row can
    // draw the same face-and-badge block a post card's byline does. The FIRST
    // peer carries the row's face and handle and the rest are stated as a
    // count: a 26px avatar per member would make a group row taller than the
    // list it lives in.
    const peersOf = (c) => (c?.members || []).filter((m) => !m.is_me)
    const peerOf = (c) => peersOf(c)[0] || null
    const extraPeers = (c) => Math.max(0, peersOf(c).length - 1)
    const peerHandle = (c) => {
      const p = peerOf(c)
      return p?.username ? `@${p.username}` : ''
    }
    // A MASK's badge — the org it publishes under. `org.self` marks an org
    // acting as itself, where the badge would only repeat the name beside it.
    const peerOrg = (c) => {
      const org = peerOf(c)?.org
      return org && !org.self ? org : null
    }

    const isMine = (item) => myIds.value.includes(item.author?.id)

    // ── THE TYPING TRACE (docs/concepts/typing.md § 9.3) ─────────
    // One composer for every conversation: its stream belongs to the
    // conversation it was typed in, so handing the field another
    // conversation's draft drops it (a chat stream binds to nothing — the
    // typing stays in the log). A send seals the stream on the exact text
    // it sends (the trimmed one), names it, retires it, and the cleared
    // composer starts over.
    // Taking up or leaving an edit hands the field another text too.
    const typing = useTypingRecorder()
    const composerRef = ref(null)

    // ── What the composer is for, per conversation ───────────────
    // `replyTo`: the message answered. `edit`: { item, text }, the message
    // being rewritten and its text so far. The draft in the store is never
    // touched by an edit, so it is there again when the edit ends.
    const work = reactive({})
    const workOf = (chatId) => work[chatId] || (work[chatId] = { replyTo: null, edit: null })
    const editing = computed(() => work[store.activeChatId]?.edit || null)
    const replyTo = computed(() => (editing.value ? null : work[store.activeChatId]?.replyTo || null))

    const textOf = (chatId) => work[chatId]?.edit?.text ?? store.draftFor(chatId)
    const setText = (chatId, v) => {
      const edit = work[chatId]?.edit
      if (edit) edit.text = v
      else store.setDraft(chatId, v)
    }
    const draftText = computed({
      get: () => store.activeChatId != null ? textOf(store.activeChatId) : '',
      set: (v) => {
        if (store.activeChatId == null) return
        delete troubles[store.activeChatId]
        setText(store.activeChatId, v ?? '')
      }
    })

    const typingEl = () => composerRef.value?.typingField?.() || null
    const fieldEl = () => typingEl()?.querySelector('textarea') || null
    const focusField = async (at = null) => {
      await nextTick()
      const el = fieldEl()
      if (!el) return
      el.focus()
      const c = at ?? el.value.length
      el.setSelectionRange(c, c)
    }

    const excerptOf = (item) => stripPathosRefs(item?.body || '').replace(/\s+/g, ' ').trim().slice(0, 160)
    const replyName = computed(() => {
      const a = replyTo.value?.author
      if (!a) return t('chat.dock.replying')
      if (isMine(replyTo.value)) return t('chat.dock.replyingSelf')
      return t('chat.dock.replyingTo', { name: a.display_name || a.username || `#${a.id}` })
    })
    const endEdit = (chatId) => {
      if (!work[chatId]?.edit) return
      if (chatId === store.activeChatId) typing.forget(typingEl())
      work[chatId].edit = null
    }
    // An edit with unsaved words is not replaced by the next thing picked:
    // saving, Escape and the cancel key are the ways out of it.
    const keepsEdit = (chatId) => {
      const edit = work[chatId]?.edit
      if (!edit || edit.text === (edit.item.body || '')) return false
      troubles[chatId] = { say: 'chat.dock.editFirst' }
      focusField()
      return true
    }
    const startReply = (item) => {
      const chatId = store.activeChatId
      if (!chatId || !item?.path || keepsEdit(chatId)) return
      endEdit(chatId)
      workOf(chatId).replyTo = item
      focusField()
    }
    const startEdit = (item) => {
      const chatId = store.activeChatId
      if (!chatId || !item || !isMine(item) || keepsEdit(chatId)) return
      typing.forget(typingEl())
      workOf(chatId).edit = { item, text: item.body || '' }
      delete troubles[chatId]
      focusField()
    }
    const leaveAbout = () => {
      const chatId = store.activeChatId
      if (editing.value) endEdit(chatId)
      else if (work[chatId]) work[chatId].replyTo = null
      if (troubles[chatId]?.say) delete troubles[chatId]
      focusField()
    }
    // Before the search bar hears it: the bar would only let go of the focus.
    const onFinderEscape = (e) => {
      if (e.isComposing) return
      e.preventDefault()
      e.stopPropagation()
      finderOpen.value = false
      focusField()
    }
    const onEscape = (e) => {
      if (e.defaultPrevented || e.isComposing) return
      if (finderOpen.value) finderOpen.value = false
      else if (editing.value || replyTo.value) { leaveAbout(); e.stopPropagation(); return } else return
      e.stopPropagation()
      focusField()
    }
    const onEnter = (e) => {
      if (e.isComposing || e.target !== fieldEl()) return // this Enter picks a word in the input method
      e.preventDefault()
      beginSend()
    }

    // ── References put into the text ─────────────────────────
    // Written without a label: the reference draws its own name for whoever
    // may read the element, and a name typed into the message would tell it
    // to everybody else. What opens to the members is decided at the send,
    // in the share tree.
    const FIND_KINDS = SEARCH_KINDS
    const finderOpen = ref(false)
    const findKind = ref('posts')
    const finderRef = ref(null)
    const dropping = ref(false)

    const focusFinder = async () => { await nextTick(); finderRef.value?.focus() }
    const toggleFinder = () => {
      finderOpen.value = !finderOpen.value
      if (finderOpen.value) focusFinder()
      else focusField()
    }
    const pickKind = (k) => { findKind.value = k; focusFinder() }

    // A post is a skeleton, and the share tree knows it by that address only.
    const refText = (kind, hash) => `![[pathos:${kind === 'posts' ? 'skeletons' : kind}/${hash}]]`
    // The reference a piece of text names outright; 'ask' when it names one by
    // a row id or a shortened hash, which has to be looked up; null otherwise.
    const refIn = (text) => {
      const a = parseAddressText(text)
      if (!a || !a.kind) return null // a bare run of hex may be a key
      return a.hash && a.hash.length >= 32 ? refText(a.kind, a.hash) : 'ask'
    }
    const lookUp = async (text) => {
      const row = await resolveAddressText(text)
      return row?.hash ? refText(row.kind, row.hash) : null
    }

    // → where it was put
    const putAtCaret = (ref) => {
      const chatId = store.activeChatId
      if (!chatId || composerLocked.value) return -1
      const v = textOf(chatId)
      const el = fieldEl()
      const from = Math.min(el?.selectionStart ?? v.length, v.length)
      const to = Math.min(el?.selectionEnd ?? from, v.length)
      const gap = from && !/\s/.test(v[from - 1]) ? ' ' : ''
      const text = gap + ref + (/^\s/.test(v.slice(to)) ? '' : ' ')
      draftText.value = v.slice(0, from) + text + v.slice(to)
      focusField(from + text.length)
      return from + gap.length
    }
    const onFound = (row) => {
      finderOpen.value = false
      if (row?.hash) putAtCaret(refText(row.kind, row.hash))
    }

    // Is this still the text a look-up was started for?
    const placeOf = () => {
      const chatId = store.activeChatId
      const seat = auth.entityId
      const edit = work[chatId]?.edit || null
      return () => store.activeChatId === chatId && auth.entityId === seat && (work[chatId]?.edit || null) === edit
    }

    // What is pasted or typed is recognised here as in every editor, each text
    // a scope of its own. A link or file added is minted private to the
    // writer, and the share tree asks about it at the send.
    const scopeOf = () => `${auth.entityId}:${store.activeChatId}:${editing.value?.item.id || ''}`
    const catcher = useLinkCatch({
      scope: scopeOf,
      text: (k) => (k === scopeOf() ? draftText.value : ''),
      setText: (next, k) => {
        if (k === scopeOf()) { draftText.value = next; return }
        // an add that ended after the writer went elsewhere: the reference is
        // put at the end of the draft it was asked in
        const [seat, chatId, edit] = k.split(':')
        if (edit || String(auth.entityId) !== seat) return
        const was = store.draftFor(Number(chatId))
        store.setDraft(Number(chatId), (was ? was + ' ' : '') + next.trim())
      },
      author: () => auth.entityId || null,
      editor: () => composerRef.value,
      unlabeled: true
    })

    // What the dashboard's drags carry: the house MIME (search results, staged
    // references, board tabs), or an address, a reference or a page link as text.
    const onDragOver = (e) => {
      if (composerLocked.value) return
      const types = [...(e.dataTransfer?.types || [])]
      if (!types.includes(HOUSE_MIME) && (types.includes('Files') || !types.some((x) => x === 'text/plain' || x === 'text/uri-list'))) return
      // The field takes plain text by itself, and shows where it will land.
      if (types.includes(HOUSE_MIME) || e.target !== fieldEl()) {
        e.preventDefault()
        e.dataTransfer.dropEffect = 'copy'
      }
      dropping.value = true
    }
    const onDragLeave = (e) => { if (!e.currentTarget.contains(e.relatedTarget)) dropping.value = false }
    const onDrop = async (e) => {
      dropping.value = false
      const dt = e.dataTransfer
      if (!dt || composerLocked.value) return
      let named = ''
      try {
        const load = JSON.parse(dt.getData(HOUSE_MIME))
        named = load?.address || load?.path || ''
      } catch (_) { /* not the house's drag */ }
      const house = !!named
      if (!named) named = (dt.getData('text/uri-list') || '').split('\n').find((l) => l && !l.startsWith('#'))?.trim() || ''
      if (!named || !refIn(named)) named = (house && named) || dt.getData('text/plain') || ''
      const ref = refIn(named.replace(/^\s*[!-](?=\[\[)/, ''))
      if (!ref) {
        if (house) { e.preventDefault(); troubles[store.activeChatId] = { say: 'chat.dock.refMissing' } } else if (e.target !== fieldEl()) e.preventDefault()
        return // any other text is the field's own business
      }
      e.preventDefault()
      if (ref !== 'ask') { putAtCaret(ref); return }
      const chatId = store.activeChatId
      const here = placeOf()
      const found = await lookUp(named)
      if (!here()) return
      if (found) putAtCaret(found)
      else troubles[chatId] = { say: 'chat.dock.refMissing' }
    }

    // ── Where the reader is ──────────────────────────────────
    // `following`: they are at the end, and go on being there as messages
    // arrive, as quoted elements draw themselves, and as a phone's keyboard
    // takes half the window. Only their own scroll changes it.
    const scrollRef = ref(null)
    const threadRef = ref(null)
    const following = ref(true)
    const newBelow = ref(false)
    let lastTop = 0
    watch(following, (v) => { store.readingEnd = v }, { immediate: true, flush: 'sync' })
    const atEnd = () => {
      const el = scrollRef.value
      return !!el && el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_END
    }
    // What arrived while the reader was further up was read without saying
    // "seen", and its events wait here. Reaching the end is what says it.
    let owesRead = false
    let owedAcks = []
    const reachedEnd = () => {
      following.value = true
      newBelow.value = false
      if (owesRead || owedAcks.length) loadFeed()
    }
    const toEnd = () => { const el = scrollRef.value; if (el) el.scrollTop = el.scrollHeight }
    const scrollToEnd = async () => {
      reachedEnd()
      await nextTick()
      toEnd()
    }
    const onScroll = () => {
      const el = scrollRef.value
      if (!el) return
      if (atEnd()) {
        if (!following.value) reachedEnd()
      } else if (el.scrollTop < lastTop - 1) following.value = false // up; content that grew is not a scroll
      lastTop = el.scrollTop
    }
    const sizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => { if (following.value) toEnd() })
    watch([scrollRef, threadRef], (now) => {
      sizes?.disconnect()
      for (const el of now) if (el) sizes?.observe(el)
    }, { flush: 'post' })
    onBeforeUnmount(() => sizes?.disconnect())

    const rowEl = (id) => scrollRef.value?.querySelector(`[data-item="${id}"]`) || null
    // Change the list under the reader: whatever they were looking at stays
    // where it was on the screen.
    const changeItems = async (change) => {
      const box = scrollRef.value
      const held = []
      if (box && !following.value) {
        const { top, bottom } = box.getBoundingClientRect()
        for (const el of box.querySelectorAll('[data-item]')) {
          const r = el.getBoundingClientRect()
          if (r.bottom > top && r.top < bottom) held.push([el.dataset.item, r.top])
        }
      }
      change()
      await nextTick()
      if (following.value) { toEnd(); return }
      for (const [id, was] of held) {
        const el = rowEl(id)
        if (!el) continue
        box.scrollTop += el.getBoundingClientRect().top - was
        return
      }
    }

    const loadChats = async () => {
      loadingChats.value = true
      await store.loadChats()
      if (store.activeChatId && !chats.value.find((c) => c.id === store.activeChatId)) {
        store.setActive(chats.value[0]?.id ?? null)
      }
      loadingChats.value = false
    }

    // ── Reading the feed ─────────────────────────────────────
    // Every read remembers the conversation and the seat it was asked for, and
    // its number. An answer for another conversation is dropped; so is one
    // older than what is drawn, whether a later read or the reader's own
    // message, edit or throw got there first.
    let asked = 0
    let drawn = 0
    let changedAt = 0
    let edge = null // link of the oldest item of the newest page
    let readTo = 0 // link of the newest item of that page, as it was read
    const here = () => {
      const chatId = store.activeChatId
      const seat = auth.entityId
      return () => store.activeChatId === chatId && auth.entityId === seat
    }
    const changedHere = () => { changedAt = drawn = ++asked }

    // What the list says of the open conversation, until its feed has answered.
    const takeRow = () => {
      const c = activeChat.value
      members.value = c?.members || []
      myStatus.value = c?.my_status || null
      sendGate.value = c?.send_gate
    }
    watch(activeChat, () => { if (!feedRead.value) takeRow() }, { immediate: true, flush: 'sync' })

    const clearFeed = () => {
      items.value = []
      takeRow()
      hasMore.value = false
      feedRead.value = false
      loadingEarlier.value = false
      earlierFailed.value = false
      jumpedId.value = null
      finderOpen.value = false
      dropping.value = false
      following.value = true
      newBelow.value = false
      earlierRun = null
      edge = null
      readTo = 0
      owesRead = false
      owedAcks = []
      drawn = ++asked
    }

    // More arrived than one page holds: fetch what lies between, so the earlier
    // pages on screen stay joined to the newest one.
    const joinToHeld = async (chatId, r, wanted) => {
      let page = r.items || []
      let more = !!r.has_more
      for (let n = 0; n < FILL_PAGES; n++) {
        if (!more || !wanted() || feedTouches(readTo, page)) break
        const gap = await chatService.feed(chatId, PAGE, page[0].link_id, { mark: false })
        if (!gap.success || !gap.items?.length) break
        page = [...gap.items, ...page]
        more = !!gap.has_more
      }
      return { page, more }
    }

    // `fresh` starts the conversation again at its newest page.
    const loadFeed = async ({ fresh = false } = {}) => {
      const chatId = store.activeChatId
      if (!chatId) { clearFeed(); return }
      const still = here()
      const my = ++asked
      const mark = fresh || !feedRead.value || following.value
      const acks = mark ? [...owedAcks] : []
      try {
        const r = await chatService.feed(chatId, PAGE, null, { mark })
        if (!r.success) return
        const { page, more } = fresh
          ? { page: r.items || [], more: !!r.has_more }
          : await joinToHeld(chatId, r, () => still() && my > drawn)
        if (!still()) return
        if (my < drawn) {
          // overtaken by what the reader did here, and nobody read since
          if (my < changedAt && asked === changedAt) loadFeed()
          return
        }
        drawn = my
        const first = fresh || !feedRead.value
        const merged = first ? { items: page, hasMore: more } : mergeFeed(items.value, hasMore.value, page, more, readTo)
        const arrived = !first && newestLink(page) > newestLink(items.value)
        edge = page[0]?.link_id || null
        readTo = newestLink(page)
        if (first) following.value = true
        await changeItems(() => {
          items.value = merged.items
          hasMore.value = merged.hasMore
          members.value = r.members || []
          myStatus.value = r.my_status || null
          sendGate.value = r.send_gate
          feedRead.value = true
          feedTick.value++
          const e = troubles[chatId]
          if (e && CONSENT_CODES.includes(Number(e.code)) && !gateCode.value) delete troubles[chatId]
          // Reading the end of the feed IS the receipt — the strip's chip for
          // this conversation clears with it, and so do its events.
          if (mark) {
            store.markRead(chatId)
            store.reachUnseen(chatId)
            owesRead = false
            if (acks.length) {
              owedAcks = owedAcks.filter((id) => !acks.includes(id))
              events.ack(acks)
            }
          } else if (arrived) { owesRead = true; store.leaveUnseen(chatId) }
        })
        if (!still() || following.value) return
        if (atEnd()) reachedEnd() // it all fits: there is nothing to scroll to
        else if (arrived) newBelow.value = true
      } catch (_) { /* conversation may have been left/denied */ }
    }

    // One item read again, wherever it lies: the newest page does not reach
    // the ones loaded above it. An item that no longer comes back is gone.
    const refresh = async (item) => {
      const chatId = store.activeChatId
      const still = here()
      const above = item?.link_id && edge && item.link_id < edge
      loadFeed()
      if (!above) return
      try {
        const r = await chatService.feed(chatId, 1, item.link_id + 1, { mark: false })
        if (!r.success || !still()) return
        const now = (r.items || []).find((i) => i.id === item.id)
        changeItems(() => {
          items.value = items.value.flatMap((i) => (i.id === item.id ? (now ? [now] : []) : [i]))
        })
      } catch (_) { /* as it was */ }
    }

    // ── Earlier pages ────────────────────────────────────────
    const loadingEarlier = ref(false)
    const earlierFailed = ref(false)
    // → true when older messages were added. A page already on its way is
    // waited for, not asked for twice.
    let earlierRun = null
    const loadEarlier = () => {
      if (earlierRun) return earlierRun
      const run = readEarlier().finally(() => { if (earlierRun === run) earlierRun = null })
      earlierRun = run
      return run
    }
    const readEarlier = async () => {
      const chatId = store.activeChatId
      const from = items.value.find((i) => i.link_id)?.link_id
      if (!chatId || !from || !hasMore.value) return false
      const still = here()
      loadingEarlier.value = true
      earlierFailed.value = false
      let added = false
      try {
        const r = await chatService.feed(chatId, PAGE, from, { mark: false })
        if (!still()) return false
        // the list starts elsewhere since: this page would not join it
        if (r.success && items.value.find((i) => i.link_id)?.link_id === from) {
          const have = new Set(items.value.map((i) => i.id))
          const older = (r.items || []).filter((i) => i.link_id < from && !have.has(i.id))
          added = older.length > 0
          following.value = false // they asked to look back
          await changeItems(() => {
            items.value = [...older, ...items.value]
            hasMore.value = added && !!r.has_more
          })
        }
      } catch (_) {
        if (still()) earlierFailed.value = true
      }
      if (still()) loadingEarlier.value = false
      return added
    }

    // To the message answered, loading earlier pages until it is there.
    const jumpedId = ref(null)
    let jumpTimer = null
    onBeforeUnmount(() => clearTimeout(jumpTimer))
    const jumpTo = async (parent) => {
      if (!parent?.id) return
      const chatId = store.activeChatId
      const still = here()
      if (troubles[chatId]?.say) delete troubles[chatId]
      const has = () => shownItems.value.some((i) => i.id === parent.id)
      for (let n = 0; !has() && n < JUMP_PAGES; n++) {
        const first = items.value.find((i) => i.link_id)?.link_id
        if (parent.link_id && first && first <= parent.link_id) break // it would be here
        const added = await loadEarlier()
        if (!still()) return
        if (!added) break
      }
      await nextTick()
      const el = has() ? rowEl(parent.id) : null
      if (!el) { troubles[chatId] = { say: 'chat.dock.jumpMissing' }; return }
      following.value = false
      el.scrollIntoView({ block: 'center' })
      if (atEnd()) reachedEnd()
      jumpedId.value = parent.id
      clearTimeout(jumpTimer)
      jumpTimer = setTimeout(() => { jumpedId.value = null }, 1800)
    }

    // ── What is drawn ────────────────────────────────────────
    // A message thrown away leaves at once; its undo finds it in place.
    const shownItems = computed(() => items.value.filter((i) => !isThrown('skeleton', i.id)))
    const heads = computed(() => runHeads(shownItems.value, { pair: members.value.length === 2 }))
    watch(trashEpoch, () => {
      for (const w of Object.values(work)) {
        if (w.replyTo && isThrown('skeleton', w.replyTo.id)) w.replyTo = null
      }
      for (const [chatId, w] of Object.entries(work)) {
        if (w.edit && isThrown('skeleton', w.edit.item.id)) endEdit(Number(chatId))
      }
      if (!store.standing) return
      if (feedRead.value) { changedHere(); loadFeed() }
      loadChats()
    })

    // ── May the composer send? ───────────────────────────────
    // The server's own answer (`send_gate`) when it gave one; the same rule
    // worked out here otherwise. In a pair the opener waits for the other
    // side; among more, one silent or declining seat stops nobody.
    const gateCode = computed(() => {
      if (sendGate.value !== undefined) return sendGate.value
      if (myStatus.value === 'DECLINED') return 40312
      if (myStatus.value === 'PENDING') return null // a reply accepts
      const others = members.value.filter((m) => !m.is_me)
      if (!others.length) return null
      if (others.every((m) => m.status === 'DECLINED')) return 40313
      const wrote = items.value.some((i) => i.kind === 'message' && isMine(i))
      return wrote && !others.some((m) => (m.status || 'ACCEPTED') === 'ACCEPTED') ? 40311 : null
    })
    const gateKnown = computed(() => !!myStatus.value && (feedRead.value || sendGate.value !== undefined))
    const composerLocked = computed(() => !gateKnown.value || !!gateCode.value)
    const composerHint = computed(() => {
      if (!gateKnown.value) return t('common.word.loading')
      if (gateCode.value === 40312) return t('chat.dock.hintDeclined')
      if (gateCode.value === 40313) return t('chat.dock.hintTheyDeclined')
      if (gateCode.value) return t('chat.dock.hintWaiting')
      if (editing.value) return t('chat.dock.hintEdit')
      return windows.isMobile ? t('chat.dock.hintShort') : t('chat.dock.hint')
    })

    // ── Agent availability (2026-07-31) ─────────────────────
    // A free-tier agent member whose quota bundle says the pool is empty:
    // the band tells the human WHEN it is back. `resets_at` comes from the
    // AGENT_PROFILE skeleton's QUOTA_RESET moment; the countdown just
    // reads the clock — no request is ever spent asking "are you up".
    const nowTick = ref(Date.now())
    const tickTimer = setInterval(() => { nowTick.value = Date.now() }, 30000)
    onBeforeUnmount(() => clearInterval(tickTimer))
    const agentAway = computed(() => {
      const m = (members.value || []).find((mm) =>
        !mm.is_me && mm.agent && mm.agent.free_tier && !mm.agent.available)
      return m ? m.agent : null
    })
    const agentAwayIn = computed(() => {
      if (!agentAway.value?.resets_at) return t('chat.dock.aWhile')
      const s = Math.max(0,
        Math.round((new Date(agentAway.value.resets_at).getTime() - nowTick.value) / 1000))
      const mins = Math.ceil(s / 60)
      const h = Math.floor(mins / 60)
      const m = mins % 60
      return h > 0 ? t('chat.dock.waitHours', { hours: h, minutes: m }) : t('chat.dock.waitMinutes', { minutes: m })
    })

    // ── Delivery semantics (Thread G) ───────────────────────
    // The server advances each member's watermark (last_read_link_id) when
    // they read the feed; the seen line sits under the newest of MY
    // messages that some other member's watermark covers — anything after
    // it is implicitly un-seen. Group chats name who has seen it.
    const seenMarker = computed(() => {
      const others = (members.value || []).filter((m) => !m.is_me)
      if (!others.length) return null
      const mineSeen = [...items.value].reverse().find((i) =>
        i.kind === 'message' && i.link_id && isMine(i) &&
        others.some((m) => (m.last_read_link_id || 0) >= i.link_id))
      if (!mineSeen) return null
      const seers = others.filter((m) => (m.last_read_link_id || 0) >= mineSeen.link_id)
      const at = seers
        .map((m) => m.last_read_at).filter(Boolean).sort().pop() || null
      return {
        afterId: mineSeen.id,
        at: at ? formatDate(at) : null,
        text: others.length === 1
          ? t('chat.dock.seen')
          : t('chat.dock.seenBy', { names: seers.map((m) => m.display_name || m.username || `#${m.id}`).join(', ') })
      }
    })

    // Presence: the feed's member roster carries `online` (a live SSE
    // stream exists for that entity right now).
    const othersOnline = computed(() =>
      (members.value || []).some((m) => !m.is_me && m.online))

    const consent = async (verb) => {
      const chatId = store.activeChatId
      if (!chatId) return
      const still = here()
      consenting.value = verb
      try {
        const r = verb === 'accept'
          ? await chatService.accept(chatId)
          : await chatService.decline(chatId)
        if (r.success) {
          if (still()) { myStatus.value = r.status; sendGate.value = undefined }
          await loadChats()
          if (still()) await loadFeed()
        }
      } catch (_) { /* seat unchanged */ }
      consenting.value = null
    }

    const openChat = (id) => {
      const same = id === store.activeChatId
      store.setActive(id)
      composeOpen.value = false
      // Picking a conversation IS the overlay's purpose — it closes back to
      // the faces rail so the thread you just chose is what you see.
      listOverlay.value = false
      // A NEW pick loads through the lifecycle watcher's `activeChatId` arm
      // (the one door for every picker — this list and the footer's chat
      // strip).
      if (same) loadFeed({ fresh: true })
    }

    // ── New conversation ────────────────────────────────────
    let searchTimer = null
    const searchEntities = () => {
      clearTimeout(searchTimer)
      searchTimer = setTimeout(async () => {
        const q = entityQuery.value.trim()
        if (!q) { entityResults.value = []; return }
        try {
          const r = await refService.search('entities', q, 6)
          entityResults.value = (r.results || []).filter((e) => !myIds.value.includes(e.id))
        } catch (_) { entityResults.value = [] }
      }, 250)
    }

    const startChat = async (entity) => {
      try {
        const r = await chatService.open([entity.id])
        if (r.success) {
          composeOpen.value = false
          entityQuery.value = ''
          entityResults.value = []
          await loadChats()
          openChat(r.chat.id)
        }
      } catch (_) { /* stays on the list */ }
    }

    // ── Send, or save an edit (through the share tree when there are refs) ──
    // Everything a send needs is taken when it starts: the conversation, the
    // seat, the text, the message answered or rewritten, the typing stream.
    // Whatever the reader opens meanwhile, it goes where it was written for.
    const shareOpen = ref(false)
    const job = shallowRef(null) // waiting in the share tree
    const busy = reactive({}) // '<seat>:<chatId>' → a send is on its way
    const busyKey = (chatId, seat) => `${seat}:${chatId}`
    const sending = computed(() => !!busy[busyKey(store.activeChatId, auth.entityId)])

    const beginSend = () => {
      const chatId = store.activeChatId
      const raw = draftText.value
      const body = raw.trim()
      if (!body || !chatId || sending.value || job.value || composerLocked.value || catcher.unplaced.value) return
      const edit = editing.value?.item || null
      if (edit && body === (edit.body || '').trim()) { leaveAbout(); return }
      delete troubles[chatId]
      busy[busyKey(chatId, auth.entityId)] = true
      job.value = {
        chatId,
        seat: auth.entityId,
        to: othersOf(activeChat.value),
        raw,
        body,
        edit,
        parent: replyTo.value?.path || null,
        stream: typing.streamOf(typingEl())
      }
      if (REF_RE.test(body)) shareOpen.value = true // runJob fires on confirm
      else runJob({ publish: [] })
    }
    const dropJob = () => {
      if (job.value) delete busy[busyKey(job.value.chatId, job.value.seat)]
      job.value = null
      shareOpen.value = false
    }

    // The composer after its text was taken: only what was sent leaves it.
    // It leaves the seat that wrote it, whoever is acting by now.
    const takeFromComposer = (j, message) => {
      const w = auth.entityId === j.seat ? work[j.chatId] : null
      if (j.edit) {
        if (w?.edit?.item.id !== j.edit.id) return
        if (w.edit.text === j.raw) w.edit = null
        else w.edit.item = { ...w.edit.item, ...message }
        return
      }
      const now = store.draftFor(j.chatId, j.seat)
      if (now === j.raw) store.clearDraft(j.chatId, j.seat)
      else if (now.startsWith(j.raw)) store.setDraft(j.chatId, now.slice(j.raw.length).trimStart(), j.seat)
      if (w?.replyTo && w.replyTo.path === j.parent) w.replyTo = null
    }

    const runJob = async (access) => {
      const j = job.value
      if (!j) return
      job.value = null
      const still = () => store.activeChatId === j.chatId && auth.entityId === j.seat
      try {
        if (j.stream) await typing.seal(j.stream, j.body)
        if (auth.entityId !== j.seat) return // another identity is acting now: it does not speak for this one
        const shareRefs = access?.publish || []
        const r = j.edit
          ? await chatService.edit(j.chatId, j.edit.id, j.body, shareRefs)
          : await chatService.send(j.chatId, j.body, shareRefs, j.stream ? { stream: j.stream } : null, { parent: j.parent })
        if (!r.success) throw r
        if (j.stream) typing.retire(j.stream, null, j.body)
        if (still()) typing.forget(typingEl())
        takeFromComposer(j, r.message)
        if (still()) {
          changedHere()
          if (j.edit) {
            await changeItems(() => {
              items.value = items.value.map((i) => (i.id === j.edit.id ? { ...i, ...r.message, link_id: r.message?.link_id || i.link_id } : i))
            })
          } else {
            if (r.message) items.value = [...items.value.filter((i) => i.id !== r.message.id), r.message]
            myStatus.value = 'ACCEPTED' // a reply is an acceptance
            sendGate.value = undefined // what it said was before this message
            following.value = true
            newBelow.value = false
            await nextTick()
            toEnd()
          }
          // the messages that quote an edited one; and whatever a reply to an
          // invitation opened, or came in between
          if (still()) loadFeed()
        }
        loadChats() // refresh the last-message previews
      } catch (e) {
        // Consent-gate rejections (40311/40312/40313) explain themselves.
        // They belong to the seat that was refused.
        if (auth.entityId === j.seat) troubles[j.chatId] = e?.response?.data?.error || e?.error || { message: e?.message || '' }
        if (still()) loadFeed()
      } finally {
        delete busy[busyKey(j.chatId, j.seat)]
      }
    }

    // ── Live append (Thread A): the event spine is the primary refresh.
    // A pushed chat.message / poll.* / org.invite for the OPEN conversation
    // reloads its feed inside the same second and acks that event once the
    // reader is at the end (it was seen where it lives); anything for another
    // conversation refreshes the previews so the list's last-line + order stay
    // honest.
    const events = useEventsStore()
    const CHAT_KINDS = ['chat.message', 'poll.minted', 'poll.decided', 'org.invite']
    watch(() => events.lastEvent, (e) => {
      if (!e) return
      if (!store.isOpen || store.isMinimized) return
      const open = e.meta?.chat_id != null && e.meta.chat_id === store.activeChatId
      // chat.read and chat.edited are SILENT (they arrive pre-read, no ack):
      // the other side's watermark moved, or a message says something else now.
      if (e.kind === 'chat.read') {
        if (open) loadFeed()
        return
      }
      if (e.kind !== 'chat.edited' && !CHAT_KINDS.includes(e.kind)) return
      if (open) {
        if (e.kind !== 'chat.edited') owedAcks.push(e.id) // the read that shows it acks it
        if (e.kind === 'chat.message' && !following.value) store.leaveUnseen(store.activeChatId)
        refresh(items.value.find((i) => i.path === e.ref))
      }
      loadChats()
    })

    // ── Lifecycle: load on open + a slow poll as the SSE fallback (the
    // spine does the live work; this catches a dropped stream).
    //
    // ⭐ AND THE ACTIVE CHAT IS WATCHED WITH THEM (2026-10-31): the footer's
    // chat strip (ChatStrip.vue) picks a conversation by setting the store's
    // `activeChatId`, often in the same tick it raises this window. One
    // watcher over all three reads the change in either order: a window that
    // RISES runs the full open (list + feed + poll), a window already up
    // whose chat CHANGED loads that feed — never both, never twice.
    let pollTimer = null
    watch(() => [store.isOpen, store.isMinimized, store.activeChatId], async ([open, min, id], prev) => {
      const standing = open && !min
      const wasStanding = !!prev && prev[0] && !prev[1]
      if (standing && wasStanding) {
        if (id !== prev[2]) {
          composeOpen.value = false
          listOverlay.value = false
          loadFeed()
        }
        return
      }
      clearInterval(pollTimer)
      if (!standing) { dropJob(); return } // the share tree went with the window
      pollTimer = setInterval(() => { if (store.activeChatId) loadFeed() }, 60000)
      await loadChats()
      if (store.standing) loadFeed({ fresh: true })
    }, { immediate: true })

    // Another conversation, or another identity: nothing of the last one stays
    // on screen while the next one is read. Before the watcher above reads it.
    watch(() => store.activeChatId, () => {
      typing.forget(typingEl())
      clearFeed()
    }, { flush: 'sync' })
    watch(() => auth.entityId, async () => {
      dropJob()
      typing.forget(typingEl())
      for (const k of Object.keys(work)) delete work[k]
      for (const k of Object.keys(troubles)) delete troubles[k]
      store.chats = []
      clearFeed()
      if (!store.standing) return
      await loadChats()
      loadFeed({ fresh: true })
    }, { flush: 'sync' })

    onBeforeUnmount(() => clearInterval(pollTimer))

    return {
      store,
      windows,
      chats,
      loadingChats,
      items,
      shownItems,
      heads,
      hasMore,
      feedRead,
      loadingEarlier,
      earlierFailed,
      loadEarlier,
      jumpTo,
      jumpedId,
      newBelow,
      scrollToEnd,
      onScroll,
      sending,
      scrollRef,
      threadRef,
      composeOpen,
      entityQuery,
      entityResults,
      shareOpen,
      job,
      runJob,
      dropJob,
      composerRef,
      catcher,
      activeChat,
      othersOf,
      peerOf,
      peerHandle,
      peerOrg,
      extraPeers,
      listOverlay,
      facesOnly,
      isMine,
      myIds,
      refresh,
      draftText,
      editing,
      replyTo,
      replyName,
      excerptOf,
      startReply,
      startEdit,
      leaveAbout,
      onEscape,
      onFinderEscape,
      onEnter,
      dropping,
      onDragOver,
      onDragLeave,
      onDrop,
      FIND_KINDS,
      kindFor,
      finderOpen,
      findKind,
      finderRef,
      toggleFinder,
      pickKind,
      onFound,
      openChat,
      searchEntities,
      startChat,
      beginSend,
      myStatus,
      consenting,
      consent,
      gateMsg,
      composerLocked,
      composerHint,
      agentAway,
      agentAwayIn,
      seenMarker,
      othersOnline,
      contractOpen,
      feedTick
    }
  }
})
</script>

<style lang="scss" scoped>
// GEOMETRY IS THE CREATION DOCK'S (2026-08-03) — `.dock-window--creation` in
// _components.scss states left/right/top/bottom and `width/height: auto`, and
// `.dock-window--chat` states the tones — all but the COAT, which since
// 2026-08-26 comes from `.dock-window--creation` for every dock alike. What was here before — `74vw × 72vh`,
// an `.is-maximized` pair and a mobile width — had to GO, not be overridden: a
// scoped `.chat-dock[data-v-…]` selector outranks those global rules, so any
// leftover width declaration would have quietly kept the old footprint.
.chat-dock {
  display: flex;
  flex-direction: column;
}

// The band under the header: a 2-row checker like every footer window's, its
// squares in the window's own ink.
.chat-dock__frieze {
  flex: 0 0 auto;
  --frieze-check-ink: var(--chat-ink);
  border-bottom: 1px solid var(--dock-rule, var(--grey-4)); // the head's underline, mirrored (`.dock-window__frieze`'s note)
}

.dock-bar__left { display: flex; align-items: center; gap: 7px; min-width: 0; }
.dock-bar__title { font-family: var(--font-display); font-weight: 400; font-size: 0.82em; }
.dock-bar__meta { font-family: var(--font-display); font-size: 0.68em; text-transform: uppercase; letter-spacing: 0.05em; }

.chat-dock__body {
  position: relative;   // the phone's expanded contacts column overlays this
  display: grid;
  grid-template-columns: minmax(220px, 280px) minmax(0, 1fr);
  flex: 1;
  min-height: 0;
}

// ── Conversations column ──
// The dark side of the window: cyan-10, cream ink, rows one step deeper.
.chat-dock__list {
  display: flex;
  flex-direction: column;
  min-height: 0;
  border-right: 1px solid var(--chat-line);
  background: var(--chat-side);
  color: var(--chat-side-ink);
}

.chat-dock__list-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 10px 4px;
  font-family: var(--font-display);
  font-size: 0.7em;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--chat-side-ink);
  .q-btn { color: var(--chat-side-ink); }
  .q-btn.is-active { color: var(--chat-ink); background: var(--chat-coat); }
}

.chat-dock__new {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 4px 10px 8px;
  border-bottom: 1px dashed var(--chat-line);
}

.chat-dock__entity {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  border: 1px solid var(--chat-tone-3);
  border-radius: 6px;
  background: var(--paper-card, #ffffff);
  font-family: var(--font-display);
  font-size: 0.78em;
  color: var(--chat-ink);
  cursor: pointer;
  text-align: left;
  &:hover { background: var(--chat-mine); }
  .q-icon { color: var(--chat-tone-4); }
}
.chat-dock__entity-hash { margin-left: auto; opacity: 0.45; font-size: 0.85em; }

.chat-dock__rows {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 6px;
  display: flex;
  flex-direction: column;
  gap: 4px;

  scrollbar-width: thin;
  scrollbar-color: var(--chat-coat) transparent;
  &::-webkit-scrollbar       { width: 4px; }
  &::-webkit-scrollbar-thumb { background: var(--chat-coat); border-radius: 2px; }
}

// A row is a step deeper than the column; the ACTIVE one takes the coat of the
// conversation beside it, so the open chat and its contact are one colour.
.chat-row {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 6px 8px;
  border: 1px solid var(--chat-line);
  border-radius: 8px;
  background: var(--chat-side-row);
  color: var(--chat-side-ink);
  --row-mute: var(--chat-side-mute);
  font-family: inherit;
  cursor: pointer;
  text-align: left;
  transition: border-color 0.12s, background 0.12s;

  &:hover { border-color: var(--chat-coat); }
  &.is-active {
    border-color: var(--chat-coat);
    background: var(--chat-coat);
    color: var(--chat-ink);
    --row-mute: var(--chat-ink-mute);
  }
}

// ── The identity block, dense (⇔ `.post-square__identity` on a feed card) ──
// Same 5px face-to-text gap, same two stacked lines at 1.15 leading, same
// pulled-in badge — a provenance stamp you recognise rather than read.
.chat-row__who {
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
}

.chat-row__ident {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
  min-width: 0;
}

.chat-row__name {
  font-family: var(--font-display);
  font-size: 0.78em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.chat-row__handle {
  font-size: 0.62em;
  color: var(--row-mute);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

// The badge belongs to the face beside it, not to the row — pulled in against
// the row's own gap so the pair reads as one unit ("this person, over there").
// The class lands on OrgLogoChip's ROOT, which carries this file's scope
// attribute, so no :deep() is needed.
.chat-row__who .org-logo-chip { margin-left: -2px; flex: 0 0 auto; }

// A group's remaining seats, stated as a count rather than as more faces.
.chat-row__more {
  flex: 0 0 auto;
  font-size: 0.6em;
  font-weight: 700;
  color: inherit;
  border: 1px solid currentColor;
  border-radius: 7px;
  padding: 0 4px;
}

.chat-row__badge {
  margin-left: auto;
  font-family: var(--font-display);
  font-size: 0.62em;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 0 5px;
  border-radius: 7px;
  border: 1px solid currentColor;
  color: inherit;
  flex: 0 0 auto;
  &.is-declined { color: var(--row-mute); }
}
.chat-row__last {
  font-size: 0.7em;
  color: var(--row-mute);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.chat-dock__hint {
  font-family: var(--font-display);
  font-size: 0.74em;
  color: var(--chat-ink-mute);
  padding: 10px;
  line-height: 1.4;

  .chat-dock__list & { color: var(--chat-side-mute); }
}

// ── Conversation ──
.chat-dock__conv {
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
}

.chat-dock__conv-head {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  font-family: var(--font-display);
  font-size: 0.88em;
  border-bottom: 1px solid var(--chat-tone-3);
  strong { font-weight: 400; }
  color: var(--chat-tone-10);
  .q-icon { color: var(--chat-tone-10); }
}

.chat-dock__contract-btn {
  margin-left: auto;
  color: var(--chat-tone-4);
  &.is-active { color: var(--chat-tone-10); }
}

.chat-dock__presence {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #21ba45;
  box-shadow: 0 0 0 2px var(--light-cream);
  flex-shrink: 0;
}

.chat-dock__seen {
  font-size: 0.62em;
  color: var(--chat-ink-mute);
  text-align: right;
  padding: 0 6px;
  margin-top: -2px;
}

// The thread lies on the window's own coat, inherited from the shell and
// never painted here; the bubbles carry the tone difference.
.chat-dock__reading {
  position: relative; // the floor of the "new messages" key
  flex: 1 1 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.chat-dock__msgs {
  flex: 1 1 0;
  min-height: 0;
  overflow-y: auto;
  padding: 12px 14px;

  scrollbar-width: thin;
  scrollbar-color: var(--chat-side) transparent;
  &::-webkit-scrollbar       { width: 4px; }
  &::-webkit-scrollbar-thumb { background: var(--chat-side); border-radius: 2px; }
}
.chat-dock__thread {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

// The message a quote led to, pointed out for a moment.
.is-jumped :deep(.msg-bubble) { outline: 2px solid var(--chat-ink); outline-offset: 2px; }

.chat-dock__earlier { display: flex; justify-content: center; padding-bottom: 6px; }
.chat-dock__pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 11px;
  border: 1px solid var(--chat-tone-3);
  border-radius: 12px;
  background: var(--chat-side);
  color: var(--chat-side-ink);
  font-family: var(--font-display);
  font-size: 0.7em;
  cursor: pointer;
  &:disabled { cursor: progress; }
  &:focus-visible { outline: 2px solid var(--chat-ink); outline-offset: 1px; }
}
.chat-dock__below {
  position: absolute;
  bottom: 8px;
  left: 50%;
  transform: translateX(-50%);
}

// ── The composer: what it is for, the search for a reference, the field ──
.chat-dock__composer {
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 14px;
  border-top: 1px solid var(--chat-tone-3);
  &.is-dropping { box-shadow: inset 0 0 0 2px var(--chat-ink); }
}
.chat-dock__write {
  display: flex;
  align-items: flex-end;
  gap: 8px;

  .note-editor { flex: 1; }
  .q-btn { flex-shrink: 0; margin-bottom: 2px; }
  .chat-dock__send { background: var(--chat-side); color: var(--chat-side-ink); }
}
.chat-dock__add { margin: 0 -2px 6px; }

.chat-dock__tool {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  padding: 0;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--chat-ink);
  cursor: pointer;
  &:hover { background: color-mix(in srgb, var(--chat-ink) 14%, transparent); }
  &.is-active { background: var(--chat-side); color: var(--chat-side-ink); }
  &:disabled { opacity: 0.45; cursor: default; background: transparent; }
  &:focus-visible { outline: 2px solid var(--chat-ink); outline-offset: -2px; }
}

.chat-dock__about {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  padding: 0 2px 0 8px;
  border-inline-start: 2px solid var(--chat-tone-4);
  background: var(--chat-tone-1);
  color: var(--chat-ink);
  font-size: 0.74em;
  white-space: nowrap;
  b {
    flex: 0 1 auto;
    min-width: 0;
    max-width: 55%;
    overflow: hidden;
    text-overflow: ellipsis;
    font-family: var(--font-display);
    font-weight: 400;
  }
}
.chat-dock__about-text {
  flex: 1 1 0;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  color: var(--chat-ink-mute);
}

.chat-dock__finder {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 8px;
  --search-plate: var(--chat-ink);
  --search-tone: var(--chat-side);
  --search-h: 28px;
  .element-search { flex: 1 1 180px; }
}
.chat-dock__kinds { display: flex; gap: 1px; }

// What lies on the cyan stands on its own opaque floor: a field is paper, and
// a poll's or an invite's tint (made for a pale page) gets paper under it.
.chat-dock .q-field :deep(.q-field__control) { background: var(--paper-card, #ffffff); }
.chat-dock .chat-dock__msgs :deep(.poll-card),
.chat-dock .chat-dock__msgs :deep(.invite-card) { background-color: var(--paper-card, #ffffff); }

.chat-dock__consent {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  font-family: var(--font-display);
  font-size: 0.78em;
  border-bottom: 1px dashed var(--chat-tone-4);
  background: var(--chat-tone-2);
  color: var(--chat-tone-10);
  .q-icon { color: var(--chat-tone-10); }
  span { flex: 1; }
}
.chat-dock__gate {
  font-family: var(--font-display);
  font-size: 0.7em;
  color: var(--chat-ink);
  text-align: right;
  padding: 0 14px 8px;
}
.chat-dock__gate:empty { padding: 0; }
// Said, not shown.
.chat-dock__spoken {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.chat-dock__agent-away {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  font-family: var(--font-display);
  font-size: 0.78em;
  border-bottom: 1px dashed var(--chat-tone-4);
  background: var(--chat-tone-1);
  color: var(--chat-ink);
  span { flex: 1; }
}

.chat-dock__empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: var(--chat-ink-mute);
  font-family: var(--font-display);
  font-size: 0.82em;
}

// Pulled narrow, the window keeps room for the conversation: the contacts give
// way first. By the window's own width (`creation-dock`), not the screen's.
@container creation-dock (max-width: 560px) {
  .chat-dock__body { grid-template-columns: minmax(0, 34%) minmax(0, 1fr); }
}

// ═══════════════════════════════════════════════════════════════════
// PHONE — the contacts column's two presentations (2026-08-03, user ask:
// "on mobile only, display the contacts as images only so we have more space
// to look at the chats. Find a way to expand that section if i want to so i
// can search for a contact there").
//
// ONE column, two states — the stack/pins device, and for the same reason: a
// rail and a panel that are different elements drift apart, where two
// presentations of one element cannot. `facesOnly` (mobile ∧ not expanded)
// narrows the grid track and hides everything in a row except its face;
// `listOverlay` lifts the same column out over the conversation at full width
// so the search field and the names have room. The window's own footprint
// (full width less a --dock-gap, rounded top corners, centred header, traffic
// on the left) is the SHARED mobile chrome in _components.scss — chat gets it
// for free now that it is a `.dock-window--creation`.
// ═══════════════════════════════════════════════════════════════════
@media (max-width: 600px) {
  // 46px = the 26px avatar + the row's 8px side padding + its 1px rims, plus
  // the column's own 6px list padding. Keep in step with `.chat-row` and
  // EntityAvatar's `:size` in the template, or the faces clip.
  .chat-dock.is-faces .chat-dock__body {
    grid-template-columns: 46px minmax(0, 1fr);
  }

  .chat-dock.is-faces {
    .chat-dock__list-head {
      justify-content: center;
      padding: 6px 0 2px;
    }

    .chat-dock__rows { padding: 6px 4px; }

    // The row IS its face: no name, no handle, no preview, no badge text. The
    // active conversation still reads — it keeps the lit cyan fill and its
    // rim, which is all a 26px tile needs to say "this one".
    .chat-row {
      padding: 3px;
      justify-content: center;
      align-items: center;
    }

    .chat-row__ident,
    .chat-row__last,
    .chat-row__more,
    .chat-row__badge { display: none; }

    // The badge survives as a DOT in the corner of the tile — an invitation
    // is the one thing on a collapsed row a reader must not miss.
    .chat-row__who { position: relative; gap: 0; }
    .chat-row__who .org-logo-chip {
      position: absolute;
      right: -3px;
      bottom: -3px;
      margin: 0;
    }
  }

  // Expanded: the same column, lifted over the thread. `position: absolute`
  // inside `.chat-dock__body` (which is `position: relative`), so the grid
  // track it left behind collapses to nothing and the conversation keeps
  // rendering underneath — coming back is one tap, with no reload.
  .chat-dock.is-list-open .chat-dock__list {
    position: absolute;
    inset: 0;
    z-index: 2;
    border-right: none;
  }

  // The handle keeps a touch target of its own in both presentations.
  .chat-dock__list-toggle { min-width: 30px; }

  .chat-dock__composer { padding: 6px 8px; gap: 4px; }
  .chat-dock__tool { width: 32px; height: 32px; }
  .chat-dock__finder { row-gap: 2px; }
  .chat-dock__add { margin-bottom: 4px; }
  // 16px: below it a phone's browser zooms the page into the field it opens
  .chat-dock__write :deep(textarea) { font-size: 16px; }
}
// A phone with its keyboard open: the conversation keeps the room the editor's
// bar would take.
@media (max-width: 599px) and (max-height: 480px) {
  .chat-dock__write :deep(.note-bar) { display: none; }
}
</style>
