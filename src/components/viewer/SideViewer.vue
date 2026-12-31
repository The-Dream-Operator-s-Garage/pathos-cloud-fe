<template>
  <!-- ── THE SIDE VIEWER (2026-10-01, user ask: "a new section that should
       be a persistent floating window the same grey color as the flyout
       windows … a big rectangle with rounded borders centered and expanded
       on the remaining space to the right of the feed container. This
       section is an independent viewer. By now, please showcase inside of
       it a random single post card").

       WHERE IT STANDS. A flex sibling of `.feed-container` inside the
       feed track, taking whatever the container leaves — so it follows
       the rails' resize drag for free and never has to read the seam.
       PERSISTENT means it is always there on the feed page: not spawned,
       not closable, not a member of the floating-viewer family
       (`stores/flyoutViewers.js`), whose windows are fixed-position and
       float ABOVE this one. It wears that family's coat so the two read
       as one material: `--grey-4` box, `--grey-6` rim, 10px corners (6px from
       2026-10-02, 10px again since 2026-11-04), the
       same drop shadow (`ElementFlyout.vue`, `.element-flyout`).

       INSIDE, A COLUMN (2026-10-02 eve, user ask: "remove all friezebars
       from the side viewer and then leave the top one only, but remove its
       side cream borders and adapt it so that it touches the grey plaque
       sides and leaves some space to have a header above. the remaining
       frieze bar separates the header from the content now"): the HEAD —
       Talavero's search board since 2026-10-07 eve (SideSearchBoard) —
       then the DIVIDER, the pinwheel's old top bar alone (cream coat
       above and below, `--grey-6` rim toward the content — ⭐ its band a
       3-row CHECKER since 2026-11-02, FriezeChecker; the feed rail's wave
       bar turned 90° until then) running wall to wall with bare ends,
       then the WELL with
       the showcase: ONE random post, rendered as THE POSTCARD ITSELF
       through FeedStream's embed mode, exactly as the flyout's post face
       does (`:embed-item`). Random = two reads of `GET /feed`: one for
       the `total`, one for `page = 1 + ⌊random × total⌋` at `limit=1`,
       both `body=full` so the card carries its body (the excerpt trap).

       ⭐ 2026-10-07: the well holds a SideElementView (any element's face
       over its comments / forks band — see that file), and `show(item,
       section)` lets FeedPage put a feed card's post here when its foot
       comment / fork door is clicked.

       ⭐ 2026-10-07 eve — IT NAVIGATES: a reference clicked inside opens
       HERE as a new stop of the viewer's own history (back / forward studs
       on the bar), the bar wears the shown element's kind (script notes).

       ⭐ 2026-11-06 — IT REMEMBERS: that history is saved on every move and
       put back on mount (the reserved `__side_viewer` nav_state row), so a
       reload lands on the item that was showing; the random post is the
       FIRST visit's showcase only. A third stud on the bar opens the whole
       history as a sheet (script notes at `hydrate` / THE HISTORY SHEET).

       `select` from inside the card (the references button, the cap's
       open door) spawns the post's flyout — the viewer is a showcase, the
       flyout is where the post is worked on. `pins-changed` rides up to
       MainLayout through FeedPage, the same route the stream's takes. -->
  <section data-obs="side.viewer"
    ref="rootEl"
    class="side-viewer"
    :aria-label="$t('viewer.history.viewer')"
    :style="toneStyle"
  >
    <!-- THE HEAD = TALAVERO'S SEARCH BOARD (2026-10-07 eve) — see
         SideSearchBoard.vue. A hit opens HERE (a new stop on the viewer's
         history) or, by its WHERE pill, as a floating window. -->
    <header class="side-viewer__head">
      <SideSearchBoard :recent="recent" @open="onSearchOpen" @open-window="onSearchWindow" />
    </header>
    <div class="side-viewer__divider">
      <div class="side-viewer__rail" aria-hidden="true">
        <!-- ⭐ 2026-11-02 — THE 3-ROW CHECKER (user ask: "the 3-square one
             should be used to replace the one used on the side viewer,
             making the checkered pattern of the respective color of the
             element kind … the contrasting color … the same color as the
             lips of the frieze bar (conservate the lips please)"). -->
        <FriezeChecker :rows="3" class="side-viewer__bar" />
      </div>
      <!-- BACK / FORWARD RIDE THE BAR (2026-10-07 eve, user ask: "back and
           forward buttons inside the friezebar") — walking the viewer's OWN
           history (never the router's).
           ⭐ 2026-12-26 — THEY ARE PUZZLE PIECES (user ask: "restyle those
           back and forward nav buttons so they look like the ones on the nav
           header bar (with the same icons and coloring and draggable/magnetic
           puzzle-piece styling except with thinner borders). Adapt the
           history one to contain a small dense pill-like bubble preview of
           the previously visited element"). The header pair's cream face,
           grey-8 arrows (`sym_o_arrow_back` / `_forward`, weight 700) and
           square-wave cut, on THIS bar's board: three rows of 4px cells, so
           every tooth is one of the checker's squares. One 1px grey-7 line
           where the header wears the 3px coin edge. All three drag along the
           bar and settle through `utils/sideMagnets.js` (the shared
           `puzzleMagnets.js` engine); the gesture is `usePieceDrag`. Muted =
           `aria-disabled`, never `disabled`: a disabled button takes no
           press, so it could not be dragged. On a phone nothing drags. -->
      <nav ref="navEl" class="side-viewer__nav" :aria-label="$t('viewer.history.label')">
        <button data-obs="side.back"
          type="button"
          class="side-viewer__step side-viewer__step--back"
          :class="{ 'is-disabled': cursor <= 0 }"
          :style="{ '--piece-dx': slides.back.value + 'px' }"
          data-piece="back"
          :aria-disabled="cursor <= 0"
          :title="cursor > 0 ? (stops[cursor - 1].label ? $t('viewer.history.backTo', { name: nameOf(stops[cursor - 1]) }) : $t('viewer.history.backToPrevious')) : $t('viewer.history.nothingBehind')"
          :aria-label="$t('common.action.back')"
          @pointerdown="drag.down('back', $event)"
          @pointermove="drag.move"
          @pointerup="drag.up"
          @pointercancel="drag.up"
          @keydown="drag.key('back', $event)"
          @click="drag.click(() => go(-1))"
        >
          <q-icon name="sym_o_arrow_back" size="12px" class="side-viewer__glyph" />
        </button>
        <button data-obs="side.forward"
          type="button"
          class="side-viewer__step side-viewer__step--fwd"
          :class="{ 'is-disabled': cursor >= stops.length - 1 }"
          :style="{ '--piece-dx': slides.fwd.value + 'px' }"
          data-piece="fwd"
          :aria-disabled="cursor >= stops.length - 1"
          :title="cursor < stops.length - 1 ? (stops[cursor + 1].label ? $t('viewer.history.forwardTo', { name: nameOf(stops[cursor + 1]) }) : $t('viewer.history.forwardToNext')) : $t('viewer.history.nothingAhead')"
          :aria-label="$t('common.action.forward')"
          @pointerdown="drag.down('fwd', $event)"
          @pointermove="drag.move"
          @pointerup="drag.up"
          @pointercancel="drag.up"
          @keydown="drag.key('fwd', $event)"
          @click="drag.click(() => go(1))"
        >
          <q-icon name="sym_o_arrow_forward" size="12px" class="side-viewer__glyph" />
        </button>
        <!-- ⭐ 2026-11-06 — THE HISTORY STUD (user ask: "make the side viewer
             history be preserved. Add a button on the frieze bar to access
             it"): the third opens the whole stack below the bar.
             ⭐ 2026-12-26 — a piece too, and it holds THE PREVIOUS STOP as a
             dense nano pill (MicroChip: the kind's glyph and ink from
             kinds.js, the stop's name in the hash slot): the element Back
             would go to. The pill is a picture here, not a door — a press
             anywhere on the piece opens the sheet. With nothing behind
             (the first stop, or an empty history) the slot is an empty
             well. -->
        <button data-obs="side.history"
          ref="historyBtn"
          type="button"
          class="side-viewer__step side-viewer__step--history"
          :class="{ 'is-on': historyOpen, 'is-disabled': !stops.length }"
          :style="{ '--piece-dx': slides.history.value + 'px' }"
          data-piece="history"
          :aria-disabled="!stops.length"
          :aria-expanded="historyOpen ? 'true' : 'false'"
          :title="historyTitle"
          :aria-label="$t('viewer.history.head')"
          @pointerdown="drag.down('history', $event)"
          @pointermove="drag.move"
          @pointerup="drag.up"
          @pointercancel="drag.up"
          @keydown="drag.key('history', $event)"
          @click="drag.click(toggleHistory)"
        >
          <q-icon name="history" size="10px" class="side-viewer__glyph" />
          <span class="side-viewer__prev" :class="{ 'is-empty': !prev }">
            <MicroChip
              v-if="prev"
              :key="prev.key"
              :kind="prev.kind"
              :path="prev.address"
              :display="prev.label"
              icon-size="8px"
              :show-type="false"
              dense
              :verify="false"
              :expand="false"
              :open-on-click="false"
            />
          </span>
        </button>
      </nav>
    </div>
    <!-- THE HISTORY SHEET (2026-11-06): every stop of the viewer's own stack,
         newest on top, the one on screen marked; a row is a jump (the cursor
         moves, nothing is dropped — the back/forward studs walk on from
         there). The stack is STATE: it is saved on every move (the reserved
         `__side_viewer` nav_state row, GET/PUT /api/nav/side-viewer) and put
         back on the next mount, which lands on the stop that was showing. -->
    <div
      v-if="historyOpen"
      ref="historyEl"
      class="side-viewer__history"
      role="dialog"
      :aria-label="$t('viewer.history.label')"
      :style="{ left: sheetLeft + 'px' }"
      @keydown.esc="historyOpen = false"
    >
      <header class="side-viewer__history-head">
        <q-icon name="history" size="12px" />
        <span>{{ $t('viewer.history.head') }}</span>
        <span class="side-viewer__history-n">{{ stops.length }}</span>
        <span class="side-viewer__history-fill" />
        <button data-obs="side.history.clear"
          v-if="stops.length > 1"
          type="button"
          class="side-viewer__history-clear"
          :title="$t('viewer.history.clearHint')"
          @click="clearHistory"
        >
          {{ $t('viewer.history.clear') }}
        </button>
      </header>
      <ol class="side-viewer__history-list">
        <li v-for="row in historyRows" :key="row.key">
          <button data-obs="side.history.row"
            type="button"
            class="side-viewer__history-row"
            :class="{ 'is-here': row.here }"
            :style="{ '--pill-tone': row.color }"
            :aria-current="row.here ? 'true' : null"
            :title="row.address"
            @click="jump(row.i)"
          >
            <q-icon :name="row.icon" size="13px" class="side-viewer__history-glyph" />
            <span class="side-viewer__history-label">{{ row.label }}</span>
            <span class="side-viewer__history-hash">{{ row.hash }}</span>
          </button>
        </li>
      </ol>
    </div>
    <div class="side-viewer__well">
      <!-- SideElementView since 2026-10-07: the element's face (a post =
           its postcard; anything else its kind's Card) — since 2026-11-02 on
           the LEFT at full height, the THREAD (comments by default, forks on
           the fork door) over the REFERENCES on the right. Keyed per stop so
           back/forward lands on a fresh face. -->
      <!-- ⭐ 2026-12-26 — A TYPING TRACE IS A STOP TOO (keylogger wave 2, the
           header's typing section: an item or a version pressed there opens
           here). Same address as the text's own card, `section: 'typing'`:
           the viewer family's TypingSection instead of the card. -->
      <!-- ⭐ 2026-12-27 — THE AUTH FORM IS A STOP (free-trial T4): the second
           component face. No address: it is never saved with the history,
           and the bar wears identity's orange while it shows. -->
      <AuthForm
        v-if="current && current.section === 'auth'"
        :key="current.key"
        :reason="current.reason || ''"
        :counter="current.counter || ''"
        :head="false"
        data-testid="side-auth"
        @authenticated="onAuthenticated"
      />
      <TypingTraceView
        v-else-if="current && current.section === 'typing'"
        :key="current.key"
        :address="current.address"
        :version="current.version || null"
        :label="current.label || ''"
      />
      <!-- A link that names nothing here: said plainly, never a blank well. -->
      <div v-else-if="!linking && current && current.section === 'missing'" class="side-viewer__empty" role="status" data-testid="side-missing">
        <div>
          <div>{{ kindText(current.noteKey, current.word) }}</div>
          <button v-if="current.retry" type="button" class="side-viewer__history-clear" @click="openLink(current.retry)">{{ $t('common.action.tryAgain') }}</button>
        </div>
      </div>
      <SideElementView
        v-else-if="!linking && current && !current.pending"
        :key="current.key"
        :item="current.item"
        :address="current.item ? '' : current.address"
        :initial-section="current.section"
        @select="onSelect"
        @pins-changed="$emit('pins-changed')"
      />
      <div v-else class="side-viewer__empty">
        {{ emptyNote }}
      </div>
    </div>
  </section>
</template>

<script>
import { defineComponent, ref, computed, watch, onMounted, onBeforeUnmount, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import FriezeChecker from 'src/components/layout/FriezeChecker.vue'
import SideElementView from 'src/components/viewer/SideElementView.vue'
import TypingTraceView from 'src/components/typing/stack/TypingTraceView.vue'
import AuthForm from 'src/components/auth/AuthForm.vue'
import SideSearchBoard from 'src/components/viewer/SideSearchBoard.vue'
import MicroChip from 'src/components/shared/MicroChip.vue'
import { feedService } from 'src/services/feed.service'
import { trialService } from 'src/services/trial.service'
import { isGhostSession } from 'src/utils/session'
import { refService } from 'src/services/ref.service'
import { navService } from 'src/services/nav.service'
import { useFlyoutViewersStore, installSideViewerSink, consumeSideArm } from 'src/stores/flyoutViewers'
import { kindFor, isHash } from 'src/utils/kinds'
import { parseElementRoute } from 'src/utils/elementRoute'
import { useNavStore } from 'src/stores/navigation'
import { useWindowsStore } from 'src/stores/windows'
import { useAuthStore } from 'src/stores/auth'
import { settleHeaderSlide } from 'src/composables/useHeaderSlide'
import { usePieceDrag } from 'src/composables/usePieceDrag'
import { sideSlides, sideCell, beginSideMove, settleSide } from 'src/utils/sideMagnets'
import { t, kindText, kindWord } from 'src/i18n'

const MAX_STOPS = 60
// The history's write is debounced so a burst of steps lands as ONE PUT, in
// order (two racing PUTs could arrive reversed).
const SAVE_DEBOUNCE_MS = 150
const TYPING_LABEL = 'Typing trace' // i18n-ok: saved with the history
let stopSeq = 0

export default defineComponent({
  name: 'SideViewer',
  components: { AuthForm, FriezeChecker, SideElementView, SideSearchBoard, TypingTraceView, MicroChip },
  emits: ['pins-changed'],
  setup () {
    const rootEl = ref(null)
    const error = ref('') // the catalog key of what went wrong
    const flyouts = useFlyoutViewersStore()
    const router = useRouter()

    // ── THE VIEWER'S HISTORY (2026-10-07 eve): every element it showed, a
    // stop `{ key, item | address, kind, label, section }`, and a cursor.
    // A new stop drops whatever stood ahead of the cursor — a browser's
    // back stack, kept to this window.
    const stops = ref([])
    const cursor = ref(-1)
    const current = computed(() => stops.value[cursor.value] || null)

    // A stop's `label` is saved with the history, so it stays as it was made;
    // the names the viewer gives itself are drawn in the reader's language.
    const nameOf = (s) => {
      if (s.section === 'auth') return t(s.reason === 'quota' ? 'shared.window.keepGoing' : 'shared.window.signIn')
      if (s.section === 'missing') return t('viewer.history.notFound')
      if (s.section === 'typing' && s.label === TYPING_LABEL) return t('viewer.history.typingTrace')
      if (s.item && !s.item.title) return t('viewer.history.post', { id: s.item.skeleton_id })
      if (s.lockedWord) return kindText('viewer.history.private', s.lockedWord)
      return s.label || ''
    }

    const push = (stop) => {
      const here = current.value
      // ⭐ 2026-12-27: ONE auth stop. Opened again while it shows, it only
      // takes the new reason (a plain sign-in becoming the wall).
      if (here && here.section === 'auth' && stop.section === 'auth') {
        if (here.reason !== stop.reason || here.counter !== stop.counter) {
          stops.value.splice(cursor.value, 1, { ...here, reason: stop.reason, counter: stop.counter, label: stop.label, key: 's' + (++stopSeq) })
        }
        return
      }
      // ⭐ 2026-12-26: a text's typing trace and the text's card share an
      // address and are two stops (Back goes from one to the other); inside
      // a trace only the version it lands on moves.
      const typingHere = !!here && here.section === 'typing'
      const typingNext = stop.section === 'typing'
      if (here && here.address && here.address === stop.address && typingHere && typingNext) {
        if ((stop.version || null) !== (here.version || null)) {
          stops.value.splice(cursor.value, 1, { ...here, version: stop.version || null, key: 's' + (++stopSeq) })
        }
        return
      }
      if (here && here.address && here.address === stop.address && typingHere === typingNext) {
        // Same element: only the section moves (a second tally press).
        if (stop.section && stop.section !== here.section) {
          stops.value.splice(cursor.value, 1, { ...here, section: stop.section, key: 's' + (++stopSeq) })
        }
        return
      }
      const kept = stops.value.slice(0, cursor.value + 1)
      kept.push({ section: 'comments', ...stop, key: 's' + (++stopSeq) })
      while (kept.length > MAX_STOPS) kept.shift()
      stops.value = kept
      cursor.value = kept.length - 1
      error.value = ''
    }
    // ⭐ A LINK THAT LANDS HERE OPENS THE VIEWER ON A PHONE (2026-12-08,
    // docs/plans/mobile-redesign.md T1): every door a person walks through
    // into this viewer — the sink, the router guard, the search board, the
    // feed card's thread doors — is `land`, which pushes the stop AND flips
    // the windows store's `mobilePane` to 'viewer' (a no-op on a desktop:
    // nothing there reads the pane). The empty-history pick and back /
    // forward stay plain `push` / `go`: they move nothing the person asked to
    // see from the feed.
    const windows = useWindowsStore()
    // the phone's pane arrow wears the shown element's ink (MediaTabsBar)
    watch(() => current.value?.kind || '', (k) => { windows.viewerKind = k }, { immediate: true })
    const land = (stop) => {
      push(stop)
      windows.setMobilePane('viewer')
    }
    const go = (d) => {
      const n = cursor.value + d
      if (n >= 0 && n < stops.value.length) cursor.value = n
    }

    // ⭐ 2026-12-27 — THE AUTH STOP: a face with no element behind it.
    const authStop = (t) => ({
      item: null,
      address: '',
      kind: 'auth',
      label: t.reason === 'quota' ? 'Keep going' : 'Sign in', // i18n-ok: `nameOf` draws it
      section: 'auth',
      reason: t.reason || '',
      counter: t.counter || ''
    })
    // A session stands: the form's stop leaves the history (Back must not
    // return to a spent form). A changed identity takes a fresh boot — every
    // store on the page was read as the entity that came in.
    const authStore = useAuthStore()
    const entityAtMount = authStore.entityId
    const onAuthenticated = () => {
      const kept = stops.value.filter((s) => s.section !== 'auth')
      const before = stops.value.slice(0, cursor.value + 1).filter((s) => s.section !== 'auth').length
      stops.value = kept
      cursor.value = Math.min(Math.max(before - 1, kept.length ? 0 : -1), kept.length - 1)
      if (authStore.entityId !== entityAtMount) {
        saveNow()
        window.location.reload()
      }
    }

    const stopOfItem = (it, section = 'comments') => ({
      item: it,
      address: it.skeleton_path || ('skeletons/' + it.skeleton_id),
      kind: 'posts',
      label: it.title || ('Post #' + it.skeleton_id), // i18n-ok: `nameOf` draws it
      section
    })

    // An ADDRESS → its stop. A skeleton that is a POST instance steps
    // forward to its postcard (the flyout's rule — the feed's hash lens);
    // anything else is its kind's Mini.
    const stopOfAddress = async (address, label = '') => {
      const addr = String(address || '').replace(/^pathos:/, '').replace(/^posts\//, 'skeletons/')
      const parts = addr.split('/').filter(Boolean)
      const prefix = parts[parts.length - 2]
      const hash = parts[parts.length - 1]
      if (!prefix || !hash) return null
      if (prefix === 'skeletons') {
        try {
          const r = await feedService.getPublic({ hash, body: 'full', limit: 1 })
          const it = r?.items?.[0]
          if (it && String(it.skeleton_path || '').endsWith(hash)) return stopOfItem(it)
        } catch (_) { /* a skeleton face is never wrong */ }
      }
      return { item: null, address: `${prefix}/${hash}`, kind: prefix, label }
    }

    // A KIND + an id (or a hash) → its stop: one summary read for an id.
    const stopOfKey = async (kind, key, label = '') => {
      const prefix = kind === 'posts' ? 'skeletons' : kind
      if (isHash(String(key))) return stopOfAddress(`${prefix}/${key}`, label)
      try {
        const r = await refService.summaryById(kind, parseInt(key, 10))
        const sum = r?.summary
        if (!sum?.hash || sum.locked) return null
        return stopOfAddress(`${prefix}/${sum.hash}`, label || sum.primary || '')
      } catch (_) { return null }
    }

    // ── AN ELEMENT LINK (`/nodes/12`, `/moments/<hash>` …) — the element has
    // no page of its own: this viewer is where every link lands. `linking`
    // holds the well while the first read is out; `linkedTo` is the element
    // the address bar names, for as long as it is the one on screen.
    const nav = useNavStore()
    const linking = ref(false)
    let linkedTo = null
    let linkSeq = 0
    const idOfStop = (s) => (s ? s.address || s.key : null)
    const missingStop = (at, noteKey, retry = null) => ({ item: null, address: '', kind: at.kind, word: kindFor(at.kind).kind, label: 'Not found', section: 'missing', noteKey, retry }) // i18n-ok: `nameOf` draws it
    const stopOfLink = async (at) => {
      const word = kindFor(at.kind).kind
      const prefix = at.kind === 'posts' ? 'skeletons' : at.kind
      let sum
      try {
        const r = at.hash ? await refService.summary(`${prefix}/${at.hash}`) : await refService.summaryById(at.kind, at.id)
        sum = r?.summary
      } catch (_) {
        return missingStop(at, 'viewer.history.unread', at)
      }
      if (sum?.erased) return missingStop(at, 'viewer.history.erased')
      if (!sum?.hash || (sum.id == null && !sum.locked)) return missingStop(at, 'viewer.history.noSuch')
      // a locked element keeps its stop: SideElementView shows the request door
      if (sum.locked) return { item: null, address: `${prefix}/${sum.hash}`, kind: at.kind, label: sum.primary || `Private ${word}`, lockedWord: sum.primary ? '' : word } // i18n-ok: `nameOf` draws it
      return stopOfAddress(`${prefix}/${sum.hash}`, sum.primary || '')
    }
    // `hold` empties the well while the read is out (a page opened by its link);
    // a link followed inside the page leaves what is on screen until then.
    const openLink = async (at, { hold = false } = {}) => {
      const my = ++linkSeq
      if (hold) linking.value = true
      const stop = await stopOfLink(at)
      if (my !== linkSeq) return
      // a retry takes the place of the note it was pressed on
      if (current.value?.section === 'missing') {
        stops.value.splice(cursor.value, 1)
        cursor.value = Math.min(cursor.value, stops.value.length) - 1
      }
      land(stop)
      linking.value = false
      return stop
    }
    const openRoute = async (route) => {
      const at = parseElementRoute(route.path)
      if (!at) return
      linkedTo = null
      const stop = await openLink(at, { hold: true })
      if (!stop || router.currentRoute.value.fullPath !== route.fullPath) return
      linkedTo = idOfStop(current.value)
      if (!stop.address) return
      // the navigation stack names the visit by the element, not its number
      const hash = stop.address.split('/').pop()
      nav.decorate(route.fullPath, { title: stop.label, hash })
      nav.saveState(route.fullPath, { __title: stop.label, __hash: hash }, { targetType: kindFor(at.kind).kind, targetId: at.id })
    }
    // The reader moved on to another stop: the address bar lets go of the
    // link, and the feed stays as it stands (`feedFolded`, FeedPage).
    const letGo = () => {
      if (!linkedTo || idOfStop(current.value) === linkedTo) return
      linkedTo = null
      if (!parseElementRoute(router.currentRoute.value.path)) return
      router.replace({ path: '/feed', state: { feedFolded: true } }).catch(() => {})
    }
    watch(() => idOfStop(current.value), letGo)
    watch(() => router.currentRoute.value.fullPath, () => { openRoute(router.currentRoute.value) })

    // THE NAVIGATOR: any flyout target the store's sink diverts here.
    const openTarget = async (t) => {
      if (!t) return
      let stop = null
      // a typing trace (components/typing/stack/typingStack.js
      // `openTypingTrace`): the text's address, shown as its trace
      // the auth form (stores/flyoutViewers.js `openAuthInSideViewer`)
      if (t.kind === 'auth') {
        land(authStop(t))
        return
      }
      if (t.kind === 'typing' && t.ref) {
        const address = String(t.ref).replace(/^posts\//, 'skeletons/')
        land({ item: null, address, kind: address.split('/')[0], label: t.label || TYPING_LABEL, section: 'typing', version: t.version || null })
        return
      }
      if (t.kind === 'post' && t.item) stop = stopOfItem(t.item)
      else if (t.kind === 'node' && t.node) stop = t.node.path ? await stopOfAddress(t.node.path, t.node.title || '') : await stopOfKey('nodes', t.node.id)
      else if (t.kind === 'entity' && t.entity) {
        stop = t.entity.path
          ? await stopOfAddress(t.entity.path, t.entity.display_name || '')
          : await stopOfKey('entities', t.entity.id, t.entity.display_name || '')
      } else if (t.kind === 'element') stop = await stopOfAddress(t.address, t.summary?.primary || '')
      else if (t.kind === 'ref') {
        const ref0 = String(t.ref).replace(/^pathos:/, '')
        stop = ref0.includes('/') ? await stopOfAddress(ref0) : await stopOfKey('skeletons', ref0)
      }
      if (stop) land(stop)
      // A target the viewer cannot hold still opens — as a window.
      else if (t.kind === 'ref') flyouts.spawn(t, { flyout: true })
    }

    // The card's own "open" doors (the cap's flyout button, the references
    // button) keep their meaning: the post as a WINDOW.
    // ⭐ 2026-10-08: the family's cards say the STORE's target (`{ kind:
    // 'ref' | 'node' | 'entity' | 'post', … }`); the feed card says its item.
    const onSelect = (sel) => {
      if (!sel) return
      if (sel.skeleton_id != null) { flyouts.spawnPost(sel, { flyout: true }); return }
      if (sel.kind) flyouts.spawn(sel, { flyout: true })
    }

    const onSearchOpen = async ({ address, label }) => {
      const stop = await stopOfAddress(address, label)
      if (stop) land(stop)
    }
    const onSearchWindow = ({ address }) => {
      flyouts.spawn({ kind: 'ref', ref: address }, { flyout: true })
    }

    // Recently viewed, newest first, one row per element — the board's
    // empty-field list.
    const recent = computed(() => {
      const seen = new Set()
      const out = []
      for (let i = stops.value.length - 1; i >= 0; i--) {
        const s = stops.value[i]
        if (!s.address || seen.has(s.address)) continue
        seen.add(s.address)
        out.push({ address: s.address, kind: s.kind, label: s.label, name: nameOf(s) })
        if (out.length >= 8) break
      }
      return out
    })

    // ── THE BAR WEARS THE ELEMENT'S KIND (2026-10-07 eve, user ask: "make
    // the friezebar match the color of the represented item"): the plate in
    // the kind's deep INK, the lip — and the two studs riding it — in the
    // kind's own colour (kinds.js, the one table every chip draws from). A
    // post keeps the bar it always had: posts' ink IS `--indigo-10`.
    // ⭐ 2026-11-02: the plate is the checker's INK SQUARES now (their
    // partners are the coat lips' cream); the 1px lip line is unchanged.
    // ⭐ 2026-11-04: two more wearers — the HEAD's floor (SideSearchBoard)
    // takes the plate (the checker's dark tiles, the kind's INK), and the
    // view's two draggable dividers (SideElementView `__split`) draw their
    // one line in it too, lit in the lip tone on hover.
    const toneStyle = computed(() => {
      // the auth stop is no element kind: identity's orange (ink -10, lip -8)
      if (current.value?.section === 'auth') return { '--side-viewer-plate': 'var(--orange-10)', '--side-viewer-lip': 'var(--orange-8)' }
      const k = kindFor(current.value?.kind || 'posts')
      return { '--side-viewer-plate': k.ink, '--side-viewer-lip': k.color }
    })

    // ── THE HISTORY IS STATE (2026-11-06, user ask: "instead of rendering a
    // random post, make the side viewer history be preserved … when i reload
    // the page, the last opened item is remembered"). The stack is saved as
    // ADDRESSES on every move (nav.service `saveSideViewer` → the reserved
    // `__side_viewer` nav_state row) and put back on mount, the cursor on the
    // stop that was showing. A restored POST stop is `pending` — its feed row
    // is not stored, so it re-reads it (`GET /feed?hash=`) the first time the
    // cursor stands on it, the way a tray window re-spawns from its ref; any
    // other kind draws straight from its address.
    const hydrated = ref(false)
    // The saved history could not be read: what is on screen is not it, and a
    // save would replace it.
    let unread = false
    let saveTimer = null
    const saveNow = () => {
      if (saveTimer) { clearTimeout(saveTimer); saveTimer = null }
      if (!hydrated.value || unread) return
      // Only stops with an address are kept (the auth form has none); the
      // cursor is counted among those, on the last one at or behind it.
      const kept = stops.value.filter((s) => s.address)
      const at = stops.value.slice(0, cursor.value + 1).filter((s) => s.address).length - 1
      navService.saveSideViewer({
        stops: kept.map((s) => ({ address: s.address, kind: s.kind, label: s.label || '', section: s.section || 'comments' })),
        cursor: Math.max(at, kept.length ? 0 : -1)
      })
    }
    // What a save would write — read per stop, so a splice (a pending stop
    // resolving, a section move) is seen as well as a whole new stack.
    const signature = computed(() => cursor.value + '#' + stops.value
      .map((s) => s.address + '|' + (s.section || '') + '|' + (s.label || '')).join('\n'))
    watch(signature, () => {
      if (!hydrated.value) return
      if (saveTimer) clearTimeout(saveTimer)
      saveTimer = setTimeout(saveNow, SAVE_DEBOUNCE_MS)
    })

    const hydrate = async () => {
      try {
        const r = await navService.getSideViewer()
        const kept = Array.isArray(r?.stops) ? r.stops : []
        if (r?.success && kept.length) {
          const restored = kept.map((s) => ({
            item: null,
            address: s.address,
            kind: s.kind || s.address.split('/')[0],
            label: s.label || '',
            // ('typing' comes back once the nav door keeps it; today it saves it as 'comments' and a trace stop reopens as the text's card)
            section: s.section === 'forks' || s.section === 'typing' ? s.section : 'comments',
            pending: s.kind === 'posts',
            key: 's' + (++stopSeq)
          }))
          // A door pressed while the read was out (a feed card's comment
          // tally) already pushed a stop: it stays the newest one.
          const live = stops.value
          // a reloaded link is already the newest stop: not a second one
          if (live[0]?.address && restored[restored.length - 1].address === live[0].address) restored.pop()
          stops.value = restored.concat(live).slice(-MAX_STOPS)
          cursor.value = live.length
            ? stops.value.length - 1
            : Math.min(Math.max(r.cursor ?? restored.length - 1, 0), restored.length - 1)
        }
      } catch (_) { unread = true /* a viewer without its history still opens */ }
      hydrated.value = true
      // The random post is the FIRST visit's showcase only — an empty
      // history has nothing to land on.
      if (!stops.value.length && !linking.value) pick()
    }

    // A restored post stop re-reads its feed row when the cursor reaches it
    // (same key — nothing was mounted for it yet).
    watch(current, async (s) => {
      if (!s?.pending) return
      const hash = s.address.split('/').pop()
      let it = null
      try {
        const r = await feedService.getPublic({ hash, body: 'full', limit: 1 })
        const row = r?.items?.[0]
        if (row && String(row.skeleton_path || '').endsWith(hash)) it = row
      } catch (_) { /* drawn from its address below */ }
      const i = stops.value.findIndex((x) => x.key === s.key)
      if (i < 0) return
      stops.value.splice(i, 1, it
        ? { ...stopOfItem(it, s.section), key: s.key }
        // Not a feed post any more (deleted, unlisted): its skeleton's card.
        : { ...s, kind: 'skeletons', pending: false })
    }, { immediate: true })

    // ── THE HISTORY SHEET (the third stud): newest on top.
    const historyOpen = ref(false)
    const historyEl = ref(null)
    const historyBtn = ref(null)
    const historyRows = computed(() => {
      const out = []
      for (let i = stops.value.length - 1; i >= 0; i--) {
        const s = stops.value[i]
        if (s.section === 'auth') {
          out.push({ key: s.key, i, here: i === cursor.value, address: '', icon: 'person', color: 'var(--orange-8)', label: nameOf(s), hash: '' })
          continue
        }
        const k = kindFor(s.kind || 'posts')
        const hash = String(s.address || '').split('/').pop() || ''
        out.push({
          key: s.key,
          i,
          here: i === cursor.value,
          address: s.address,
          icon: k.icon,
          color: k.color,
          label: nameOf(s) || (kindWord(k.kind) + ' ' + hash.slice(0, 6)),
          hash: hash.slice(0, 6)
        })
      }
      return out
    })
    // ⭐ 2026-12-26 — THE PREVIOUS STOP, the history piece's pill: where Back
    // goes. Named as the sheet's rows are (the stop's label, else kind + hash).
    const prev = computed(() => {
      const s = cursor.value > 0 ? stops.value[cursor.value - 1] : null
      // (an auth stop has no address to draw a pill from: an empty well)
      if (!s || !s.address) return null
      const k = kindFor(s.kind || 'posts')
      const hash = String(s.address || '').split('/').pop() || ''
      return { key: s.key, kind: s.kind || 'posts', address: s.address, label: nameOf(s) || (kindWord(k.kind) + ' ' + hash.slice(0, 6)) }
    })
    const historyTitle = computed(() => {
      const n = stops.value.length
      if (!n) return t('viewer.history.empty')
      return [
        t('viewer.history.head'),
        t('viewer.history.items', { count: n }, n),
        prev.value ? t('viewer.history.last', { name: prev.value.label }) : t('viewer.history.noneBehind')
      ].join(' · ')
    })
    // The sheet hangs under its piece, wherever the piece was dragged to,
    // held inside the box.
    const sheetLeft = ref(8)
    const toggleHistory = () => {
      if (!stops.value.length) return
      const root = rootEl.value
      const btn = historyBtn.value
      if (!historyOpen.value && root && btn) {
        const w = root.clientWidth
        const at = btn.getBoundingClientRect().left - root.getBoundingClientRect().left
        sheetLeft.value = Math.round(Math.max(8, Math.min(at, w - Math.min(360, w - 16) - 8)))
      }
      historyOpen.value = !historyOpen.value
    }

    // ── ⭐ 2026-12-26 — THE THREE PIECES DRAG (template note). The slides are
    // `utils/sideMagnets.js`'s; the bar is settled when it first has a width
    // and whenever that width changes (the feed's rail dragged under it).
    const navEl = ref(null)
    const drag = usePieceDrag({
      begin: (key, opts) => beginSideMove(navEl.value, key, opts),
      cell: () => sideCell(navEl.value),
      off: () => windows.isMobile
    })
    let navWatch = null

    const jump = (i) => {
      if (i >= 0 && i < stops.value.length) cursor.value = i
      historyOpen.value = false
    }
    const clearHistory = () => {
      const here = current.value
      stops.value = here ? [here] : []
      cursor.value = here ? 0 : -1
    }
    // A press anywhere outside the sheet (and its stud) closes it.
    const onOutside = (e) => {
      if (!historyOpen.value) return
      const t = e.target
      if (historyEl.value?.contains(t) || historyBtn.value?.contains(t)) return
      historyOpen.value = false
    }

    // A random post off the public feed — the FIRST visit's stop (an empty
    // history), its own GET /feed, seat-strict like every read on this surface.
    // A hosted ghost opens on a post of ITS curated template (free trial
    // T6), read through the same echo as its feed.
    const readOne = (params) => (isGhostSession()
      ? trialService.getFeed({ limit: 1, page: params.page || 1, full: 1 })
      : feedService.getPublic(params))
    // The set may name the post it opens on (OPENS_WITH): the answer's `side`.
    const pick = async () => {
      try {
        const first = await readOne({ limit: 1, body: 'full' })
        if (!first?.success || !first.items?.length) {
          error.value = 'viewer.empty.noPosts'
          return
        }
        if (first.side?.address) {
          const stop = await stopOfAddress(first.side.address)
          if (stop?.item) {
            if (!stops.value.length) push(stop)
            return
          }
        }
        const total = Math.max(parseInt(first.total, 10) || 1, 1)
        const page = 1 + Math.floor(Math.random() * total)
        const r = page === 1
          ? first
          : await readOne({ limit: 1, page, body: 'full' })
        const it = (r?.success && r.items?.[0]) || first.items[0]
        if (!stops.value.length) push(stopOfItem(it))
      } catch (_) {
        if (!stops.value.length) error.value = 'viewer.empty.feedDown'
      }
    }

    // ── NAVIGATING INSIDE (2026-10-07 eve, user ask): a reference clicked
    // inside the viewer opens HERE. Two seams catch every door:
    //   · the window store's SINK — chips, minis, the entity / moment link
    //     doors all end in `flyouts.spawn`, which hands the target over;
    //   · a ROUTER GUARD — any element link followed on this page
    //     (`/labels/12`, `/posts/7` …) becomes a stop, and the page stays.
    //     Back, Forward and a typed address are let through (the browser's
    //     history has already moved: refusing one would undo the reader's
    //     step); `openRoute` answers those.
    let removeSink = null
    let removeGuard = null
    // A move made in the debounce window before a reload still lands.
    const onPageHide = () => { if (saveTimer) saveNow() }
    onMounted(() => {
      // the phone's rail reads this head's height (useHeaderSlide)
      settleHeaderSlide()
      openRoute(router.currentRoute.value) // before hydrate: its first paint waits on `linking`
      hydrate()
      document.addEventListener('pointerdown', onOutside, true)
      window.addEventListener('pagehide', onPageHide)
      if (navEl.value && typeof ResizeObserver !== 'undefined') {
        navWatch = new ResizeObserver(() => settleSide(navEl.value))
        navWatch.observe(navEl.value)
      }
      removeSink = installSideViewerSink(rootEl.value, openTarget)
      removeGuard = router.beforeEach((to) => {
        const at = parseElementRoute(to.path)
        if (!at) return true
        const moved = router.options.history.location
        if (moved === to.fullPath || moved === to.redirectedFrom?.fullPath) return true
        consumeSideArm()
        openLink(at)
        return false
      })
    })
    onBeforeUnmount(() => {
      if (saveTimer) saveNow()
      if (navWatch) navWatch.disconnect()
      document.removeEventListener('pointerdown', onOutside, true)
      window.removeEventListener('pagehide', onPageHide)
      if (removeSink) removeSink()
      if (removeGuard) removeGuard()
    })
    // after the box is gone: off the feed a phone's rail stands at 0
    onUnmounted(() => settleHeaderSlide())

    // FeedPage's door: a feed card's comment / fork tally → that post, here,
    // with that section open.
    const show = (it, slot = 'comments') => {
      if (!it) return
      land(stopOfItem(it, slot === 'forks' ? 'forks' : 'comments'))
    }

    const emptyNote = computed(() => {
      if (linking.value) return t('viewer.empty.opening')
      if (error.value) return t(error.value)
      if (current.value?.section === 'auth') return ''
      if (current.value?.pending) return current.value.label ? t('viewer.empty.openingName', { name: nameOf(current.value) }) : t('viewer.empty.openingLast')
      return hydrated.value ? t('viewer.empty.looking') : t('viewer.empty.openingYours')
    })

    return {
      rootEl,
      error,
      stops,
      cursor,
      current,
      nameOf,
      kindText,
      kindWord,
      go,
      historyOpen,
      historyEl,
      historyBtn,
      historyRows,
      prev,
      historyTitle,
      sheetLeft,
      toggleHistory,
      navEl,
      drag,
      slides: sideSlides,
      jump,
      clearHistory,
      emptyNote,
      linking,
      openLink,
      recent,
      toneStyle,
      onSelect,
      onSearchOpen,
      onSearchWindow,
      onAuthenticated,
      show
    }
  }
})
</script>

<style scoped lang="scss">
// ── THE WINDOW: the flyout family's coat (`.element-flyout`), standing in
// the track instead of floating over it. `--side-viewer-gap` is the
// daylight between the box and everything around it — the container's
// rail, the header's tabs, the window's right edge and the footer bar —
// and `--side-viewer-head-h` the header band above the divider.
//
// ONE GAP ON ALL FOUR SIDES, TAKEN FROM WHAT IS ACTUALLY DRAWN (2026-10-02,
// user ask: "leave a little space between its top border and the tabs
// hanging off the header nav bar … the same padding … to all the 4
// borders"). The track starts at the RAIL's underside, but the rail's
// parked tabs hang `--media-tabs-park-h` below it (`.media-tabs__row` is
// absolute at `top: 100%`) — so a plain top margin was daylight measured
// from the wrong line: at 10px the box's top sat at y=32 and a parked tab's
// bottom at y=36, the tab lying 4px over the window. The top margin pays
// the hang first, then the same gap as the other three sides — the docks'
// rule (`_components.scss`, "DAYLIGHT OFF THE TOP CHROME"), and like theirs
// ALWAYS reserved, whether or not a tab is parked. 14px = the docks'
// `--dock-gap`, so every window on the page stands the same distance off.
.side-viewer {
  --side-viewer-gap: 14px;
  // THE HEAD's height — the band of the box's own grey above the divider,
  // reserved for the viewer's header (2026-10-02 eve) — Talavero's search
  // board since 2026-10-07 eve.
  // 40px since 2026-10-07 eve: it holds Talavero's search board now.
  // ⭐ 38px since 2026-11-04: 34 for an hour (user ask: "reduce the outer
  // padding around talavero's pic and … the bubble" — the board's 28px
  // objects + a 3px pad), then 38 when the board became the feed board's
  // talk ROOM at one line ("if needed, make the section slightly bigger"):
  // 3px body pad + the room's 1 + 3 + a 24px field + 3 + 1 + 3
  // (SideSearchBoard `--ssb-*`).
  --side-viewer-head-h: 38px;
  // THE DIVIDER — the old frame's top RAIL: 2px of `--plaque-coat` each
  // long face (the LIPS) round the bar, a 1px `--grey-6` rim on the face
  // toward the content. (Its 7px grey band round the old frame,
  // `--side-viewer-pad`, left with the frame: the divider runs wall to wall.)
  // ⭐ 2026-11-02 — THE BAR IS A 3-ROW CHECKER (FriezeChecker): three
  // `--side-viewer-cell` squares between the bar's two 1px edge rules (the
  // `--grey-6` edge above, the kind-coloured lip line below — kept, they are
  // what part the cream squares from the cream lips) = 14px, so the divider
  // is 2 + 14 + 2 + 1 = 19px (18 while the bar was the feed rail's 13px).
  --side-viewer-cell: 4px;
  --side-viewer-rule: 1px;
  --side-viewer-bar-t: calc(3 * var(--side-viewer-cell) + 2 * var(--side-viewer-rule));
  --side-viewer-coat: 2px;
  --side-viewer-rim: 1px;
  --side-viewer-rail-t: calc(var(--side-viewer-bar-t) + 2 * var(--side-viewer-coat) + var(--side-viewer-rim));

  // THE WIDTH IS WHATEVER THE CONTAINER LEAVES (user ask, same day: "occupy
  // most of available remaining surface … adapt … depending on the feed
  // container's position and extension. we do not want them to overlap.
  // instead adjust the new window's width"). `flex: 1 1 auto` with NO
  // minimum: the container's own clamp (its drag may run to GAP short of
  // the track's end) is the only law, and this box shrinks to nothing
  // rather than push past it. A 260px floor stood here for an hour and
  // was wrong — it made the track scroll instead of the box yield.
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
  margin: var(--side-viewer-gap);
  margin-top: calc(var(--side-viewer-gap) + var(--media-tabs-park-h, 0px));
  // No padding: head, divider and well each pay their own, so the divider
  // can touch the box's sides.
  display: flex;
  flex-direction: column;
  position: relative;
  background: var(--grey-4, #e0e0e0);
  border: 1px solid var(--grey-6, #9e9e9e);
  // 6px since 2026-10-02 (user ask: "make the side viewer's corners a
  // little less rounded") — the one place it leaves the flyout coat's 10px.
  // ⭐ 2026-11-04: a dial, and its INSIDE radius (less the 1px rim) is
  // published for the flush sections, which turn this corner from within.
  // ⭐ 10px AGAIN since 2026-11-04 (user ask: "make the corners of the side
  // viewer match the roundness of the flyout viewers") — `.element-flyout`'s
  // 10px, the coat it was born in; the flush boxes turn at 9 inside it.
  --side-viewer-r: var(--window-r);
  --side-viewer-inner-r: calc(var(--side-viewer-r) - 1px);
  border-radius: var(--side-viewer-r);
  overflow: hidden;
  box-shadow: 0 12px 34px rgba(0, 0, 0, 0.45);
}

// The head carries the search board, whose drop hangs OVER the divider and
// the well, so it stands above them in the stack.
.side-viewer__head {
  flex: 0 0 var(--side-viewer-head-h);
  min-width: 0;
  position: relative;
  z-index: 5; // over the split lines of the well (4)
}

// ── THE DIVIDER: the pinwheel's top side, kept alone (template note).
// ⭐ 2026-11-02 — NO LONGER A TURNED VERTICAL BAR: the feed rail's wave bar
// stood here rotated 90° in a `container-type: size` box (its height
// `100cqw`, its motif mirrored `scaleY(-1)`) until the checker replaced it —
// a board of squares is the same object in either direction, so the rail is
// a plain horizontal band now and the turn, the size container and the
// mirror are gone with the waves.
.side-viewer__divider {
  position: relative;
  flex: 0 0 var(--side-viewer-rail-t);
  overflow: hidden;
  pointer-events: none;
}

// The rail: the coat LIPS on its two long faces, its ends bare (the
// 2026-10-02 ask's "remove its side cream borders"), so the bar runs into
// the box's rim on both sides; `border-bottom` is the rim toward the content.
.side-viewer__rail {
  height: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  padding: var(--side-viewer-coat) 0;
  background: var(--plaque-coat);
  border-bottom: var(--side-viewer-rim) solid var(--grey-6, #9e9e9e);
}

// The bar: the checker in the shown element's kind (`toneStyle`) against
// the lips' own cream, between the two edge rules the wave bar wore — the
// `--grey-6` edge toward the head, the kind-coloured lip line toward the
// content. Two classes so this host beats the component's own rule.
.side-viewer .side-viewer__bar {
  --frieze-check-cell: var(--side-viewer-cell);
  --frieze-check-ink: var(--side-viewer-plate, var(--indigo-10, #1a237e));
  --frieze-check-lip: var(--plaque-flat, #f8f2e4);
  border-top: var(--side-viewer-rule) solid var(--grey-6, #9e9e9e);
  border-bottom: var(--side-viewer-rule) solid var(--side-viewer-lip, var(--grey-6, #9e9e9e));
}

// ── THE PIECES: Back / Forward / History on the bar's board. WHITE STUDS from
// 2026-10-13 until 2026-12-26; PUZZLE PIECES since (template note): the header
// pair's cut on this bar's own grid.
//
// THE CUT is the header's own: `--jig-shape` and `--jig-band-outer`, declared
// again on `.side-viewer__nav` in `_tokens.scss` so they are cut on this
// bar's `--side-viewer-cell` (right teeth on rows 0 and 2, a left tooth on
// row 1; the block there says why a token must be redeclared per board).
// The nav IS the board's box: under the top coat and the bar's top rule, three
// cells tall, wall to wall. It takes no presses; the pieces do.
.side-viewer__nav {
  // seven cells, the header pair's count; the history piece holds a pill
  --side-piece-w: calc(7 * var(--side-viewer-cell));
  --side-history-w: calc(27 * var(--side-viewer-cell));
  // one cell of overlap per joint: teeth in notches
  --side-piece-pitch: calc(var(--side-piece-w) - var(--side-viewer-cell));
  position: absolute;
  top: calc(var(--side-viewer-coat) + var(--side-viewer-rule));
  left: 0;
  right: 0;
  height: calc(3 * var(--side-viewer-cell));
  pointer-events: none;
  z-index: 1;
}
.side-viewer__step {
  position: absolute;
  top: 0;
  left: calc(var(--piece-home) + var(--piece-dx, 0px));
  width: var(--side-piece-w);
  height: 100%;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  // the header pair's face and ink
  background: var(--plaque-flat, #f8f2e4);
  color: var(--grey-8, #616161);
  clip-path: var(--jig-shape);
  pointer-events: auto;
  cursor: pointer;
  touch-action: none;
  user-select: none;
  transition: background 0.12s;
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: var(--grey-7, #757575);
    // THINNER THAN THE HEADER'S: the outer band alone (the coin edge is three).
    // A 4px tooth has no room for more.
    clip-path: var(--jig-band-outer);
  }
  &:hover { background: var(--light-cream, #fcf3e0); }
  &:active { background: var(--grey-3, #eeeeee); cursor: grabbing; }
  // Material Symbols is a variable font: bolder is the weight axis
  .side-viewer__glyph { flex: 0 0 auto; font-variation-settings: 'wght' 700; }
  // spent at this end: the glyph mutes, the face stays opaque (the header's rule)
  &.is-disabled {
    cursor: grab;
    color: color-mix(in srgb, var(--grey-8, #616161) 40%, transparent);
    &:hover, &:active { background: var(--plaque-flat, #f8f2e4); }
  }
  // the history piece while its sheet is open: pressed in
  &.is-on { background: var(--grey-3, #eeeeee); }
}
// HOME SEATS: two cells in from the wall, then each locked one cell into the
// one before it.
.side-viewer__step--back { --piece-home: calc(2 * var(--side-viewer-cell)); }
.side-viewer__step--fwd { --piece-home: calc(2 * var(--side-viewer-cell) + var(--side-piece-pitch)); }
.side-viewer__step--history {
  --piece-home: calc(2 * var(--side-viewer-cell) + 2 * var(--side-piece-pitch));
  width: var(--side-history-w);
  justify-content: flex-start;
  gap: 2px;
  // clear of the tooth columns and the line
  padding: 0 calc(var(--side-viewer-cell) + 2px);
}
// THE PREVIOUS STOP'S SLOT: one px inside the piece's line above and below.
// Empty (nothing behind) it is a well in the chrome's own greys.
.side-viewer__prev {
  flex: 1 1 auto;
  min-width: 0;
  height: calc(100% - 2px);
  display: flex;
  align-items: center;
  // the nano pill, sized to the slot: 8px of text + its own 1px rim. A
  // picture, not a door (the piece is the button).
  :deep(.micro-chip) {
    pointer-events: none;
    box-sizing: border-box;
    height: 100%;
    max-width: 100%;
    min-width: 0;
    font-size: 8px;
    line-height: 8px;
  }
  &.is-empty {
    border-radius: var(--radius-pill, 999px);
    background: var(--grey-3, #eeeeee);
    box-shadow: inset 0 0 0 1px var(--grey-5, #bdbdbd);
  }
}

// ── THE HISTORY SHEET (2026-11-06): the search board's cream drop
// (SideSearchBoard `.side-search__drop`) hung from the bar's left end, over
// the well — inside the box, so its `overflow: hidden` frames it and the
// phone strip's height caps it. Rows in each kind's kinds.js tone, the stop
// on screen marked by the tone's left rule.
.side-viewer__history {
  position: absolute;
  top: calc(var(--side-viewer-head-h) + var(--side-viewer-rail-t) + 2px);
  left: 8px; // under the history piece (`sheetLeft`)
  z-index: 4;
  width: min(360px, calc(100% - 16px));
  max-height: calc(100% - var(--side-viewer-head-h) - var(--side-viewer-rail-t) - 10px);
  display: flex;
  flex-direction: column;
  padding: 6px;
  border: 1px solid var(--grey-6, #9e9e9e);
  border-radius: 8px;
  background: var(--light-cream, #fcf3e0);
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.32);
}
.side-viewer__history-head {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 2px 6px 4px;
  color: var(--side-viewer-plate, var(--indigo-10));
  font-family: var(--font-display);
  font-size: 0.6em;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.side-viewer__history-n { opacity: 0.6; font-variant-numeric: tabular-nums; }
.side-viewer__history-fill { flex: 1 1 auto; }
.side-viewer__history-clear {
  border: 0;
  background: transparent;
  padding: 0 2px;
  color: rgba(var(--ink-rgb), 0.55);
  font: inherit;
  letter-spacing: inherit;
  text-transform: inherit;
  cursor: pointer;
  &:hover { color: var(--red-10, #b71c1c); }
}
.side-viewer__history-list {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  margin: 0;
  padding: 0;
  list-style: none;
  scrollbar-width: thin;
}
.side-viewer__history-row {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px 4px 8px;
  border: 0;
  border-left: 2px solid transparent;
  border-radius: 5px;
  background: transparent;
  color: rgba(var(--ink-rgb), 0.88);
  font-family: var(--font-body, inherit);
  font-size: 0.78em;
  text-align: left;
  cursor: pointer;
  &:hover { background: color-mix(in srgb, var(--pill-tone) 10%, white); }
  &.is-here {
    background: color-mix(in srgb, var(--pill-tone) 16%, white);
    border-left-color: var(--pill-tone);
  }
}
.side-viewer__history-glyph { flex: 0 0 auto; color: var(--pill-tone); }
.side-viewer__history-label {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.side-viewer__history-hash {
  flex: 0 0 auto;
  color: var(--pill-tone);
  font-family: var(--font-mono, monospace);
  font-size: 0.82em;
  opacity: 0.75;
}

// The content under the divider. Since 2026-10-07 the well holds ONE
// SideElementView filling it wall to wall (the ask: the card "extending
// inside its container below the side viewer's friezebar") — the 640px
// reading cap that centred the card is gone; the view lays out its face
// and its thread band itself. 8px since 2026-11-02 (14 before — the ask:
// the side-by-side layout "slightly denser"). ⭐ 0 SINCE 2026-11-04 (user
// ask: "remove the outer padding around them"): the three sections stand
// flush against the rail and the box's rim, parted by SideElementView's
// draggable dividers, and their boxes turn the box's own corner
// (`--side-viewer-inner-r`) where they meet it.
.side-viewer__well {
  flex: 1 1 auto;
  padding: 0;
  display: flex;
  justify-content: center;
  min-width: 0;
  min-height: 0;
}

.side-viewer__empty {
  align-self: center;
  color: var(--grey-8, #616161);
  font-size: 0.82em;
}

// A phone gives the whole track to the container (FeedPage's 95% rule);
// there is no "remaining space" to stand in.
// ── ⭐ ON A PHONE THE VIEWER STANDS ABOVE THE RAIL (2026-10-08, user ask:
// "for the mobile version, we want to take advantage of this new behavior
// so that the header bar starts like 1/3 slid down vertically so that in the
// remaining space we can fit the side viewer there. Figure out the right
// proportion so both the feed container and the side viewer are usable on a
// portrait mobile version") ──────────────────────────────────────────────
// It was `display: none` under 600px from its birth (2026-10-01): the track
// has no second column on a phone. Now the top rail SLIDES (`--header-y`,
// composables/useHeaderSlide — a phone starts it 34% of the way down) and
// the strip that frees at the top of the screen is this viewer's phone
// home: FIXED from the screen's top to the rail's top, full width,
// square-cornered and unmargined — the rail's own cast is its bottom edge,
// and the rail's shadow falls on the feed below it, not on this. It is
// still FeedPage's child and still the thread host there (`sideHome`), so a
// card's comment door opens here on a phone exactly as it does beside the
// feed on a desktop; the page sends the threads to the flyouts only while
// the rail stands too high for the strip to hold a card. The height is
// the slide itself, so dragging the rail resizes the viewer live; at 0 it
// is a closed strip (`overflow: hidden` above). z: under the rail (3125)
// and the floating windows, over the page.
@media (max-width: 600px) {
  .side-viewer {
    --side-viewer-edge-lip: calc(var(--media-tabs-lead, 2px) + 1px); // the rail's top lip, on end (viewer pane)
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: var(--header-y, 0px);
    margin: 0;
    border: none;
    --side-viewer-r: 0px;
    --side-viewer-inner-r: 0px;
    border-radius: 0;
    box-shadow: none;
    z-index: 3000;
  }

  // ⭐ 2026-12-26: the three pieces stand at their home seats — on a phone
  // nothing on a bar drags (the header's fixed row), so no slide is read.
  .side-viewer__step { left: var(--piece-home); cursor: pointer; }

  // ── ⭐ THE PHONE'S TWO PANES (2026-12-08, user ask — docs/plans/
  // mobile-redesign.md T1; windows.js `mobilePane`, the only switch) ──────
  // The height above is still `--header-y`, but nobody drags it any more:
  // useHeaderSlide derives it from the pane.
  // FEED — the viewer folds to its search head ("Ask talavero anything…"):
  // `--header-y` = the head's 38px, the rail right below. The box lets its
  // board's DROP hang out of it (`overflow: visible`, the divider and the
  // well hidden — they have no height to show in) and stands one step over
  // the rail (3126 > 3125) so the drop reads over the rail and the feed;
  // the box itself covers only the head, so the rail is never hidden.
  :root.is-pane-feed .side-viewer {
    overflow: visible;
    z-index: 3126;
    > .side-viewer__divider,
    > .side-viewer__well { visibility: hidden; }
  }
  // VIEWER — the viewer takes the feed container's whole space: the screen's
  // top down to the rail (which sits ON the footer), x 0 to the reserve
  // column (`--phone-feed-reserve`, the parked tabs' wall — MediaTabsBar
  // lifts the wall into this pane's run), over the feed (the feed box is
  // 3001 and hidden in this pane — FeedPage). It casts nothing: the phone
  // box above has `box-shadow: none`, and the rail's own cast turns UP in
  // this pane (MediaTabsBar) so nothing shades the footer.
  :root.is-pane-viewer .side-viewer {
    right: var(--phone-feed-reserve);
    z-index: 3002;
    padding-right: var(--side-viewer-edge-lip);
  }
  // ⭐ THE RIGHT LIP (2026-12-11, user ask: "a thin cream lip on the right
  // side of the viewer that is connected to the bar lips above and below and
  // looks of a similar style") — the rail's TOP LIP (MediaTabsBar
  // `.rail-lips__lip--top`: lead 2px + the rule = 3px) stood on end. The same
  // three coin-edge rows, read from the board out: the grey-7 rule against
  // the viewer, the grey-5 body, the white highlight over `--plaque-coat`
  // toward the parked tabs' wall. It runs the box's whole height, the
  // screen's top to the rail, where it lands on the rail's own top lip (the
  // box's bottom IS the rail's top). The box pads its right by the lip's
  // width so nothing in the viewer runs under it; the lip paints over the
  // box's children (z 20) but under every window (it lives in the box's
  // 3002 context).
  :root.is-pane-viewer .side-viewer::after {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    width: var(--side-viewer-edge-lip);
    z-index: 20;
    pointer-events: none;
    background:
      linear-gradient(var(--grey-7, #757575), var(--grey-7, #757575)) 0 0 / 1px 100% no-repeat, // the rule, against the viewer
      linear-gradient(var(--grey-5, #bdbdbd), var(--grey-5, #bdbdbd)) 1px 0 / 1px 100% no-repeat, // the body
      linear-gradient(rgba(255, 255, 255, 0.75), rgba(255, 255, 255, 0.75)) 100% 0 / 1px 100% no-repeat, // the highlight, outermost
      var(--plaque-coat);
  }
}
</style>
