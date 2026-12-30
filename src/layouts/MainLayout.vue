<template>
  <q-layout view="lHh Lpr lff">
    <!-- ── NO CROWN STRIP HERE SINCE 2026-08-12 (user ask: "remove the brown
         frieze header from the top of the screen and also the one from the
         bottom of the screen, below the footer bar"). The mercury frieze
         plaque stood fixed edge-to-edge across every page's top for months
         and `FriezeHeader.vue` is DELETED with it; the window's top chrome is
         now the media tabs rail alone — the thin silver band below, which
         every top-anchored surface still steps down by (--media-tabs-h).
         The band's PALETTE lives on in the drawer's section dividers and in
         the widgets' own bands, and --frieze-h is still the frieze family's
         thickness — only the two SCREEN-EDGE bands went. ── -->

    <!-- The flyout viewers (element + media faces, fused 2026-08-17) +
         their minimize sliver, hanging from the silver rail — every child
         is fixed-position, so the mount point only has to exist once. -->
    <ElementFlyoutHost @pins-changed="pinsRefreshKey++" />

    <!-- mini-width = --dock-rail-w, READ FROM THE TOKEN rather than restated
         (2026-08-02): the collapsed drawer mirrors the stack/pins parked
         column on the opposite edge, AND its own footer block (plus the nav
         bar's, whenever the drawer is gone) continues this exact column down
         through the bar's row — several surfaces on one number, so the number
         is fetched once instead of typed each time. -->
    <!-- ⚠ THE DRAWER IS HIDDEN (2026-08-31, user ask: "help me hiding the
         left drawer. We may resucitate it later, but by now, please remove
         it"). `drawerEnabled` is a hard false — everything below survives
         for the resurrection, unrendered: flip the flag and the column comes
         back. What does NOT come back with it left for good the same day:
         the BACK button (now INSIDE the top header bar — MediaTabsBar's
         full-height Back/Forward pair) and the IDENTITY section (profile / organizations
         / logout — relocated to the footer bar's identity chip + window,
         components/identity/). The burger follows the flag: NavigationBar's
         showBurger is pinned false below, so neither surface draws it. -->
    <q-drawer v-if="drawerEnabled && !hideDrawer" v-model="drawer" show-if-above :mini="mini" :width="220" :mini-width="drawerRailW"
      bordered class="pathos-drawer" @mouseover="mini = false" @mouseout="mini = true">

      <!-- The drawer's own top band went with the crown strip (2026-08-12):
           it existed only to REPLACE that strip across this column — same
           --frieze-h box, same brown-3 lip, so the two read as one band —
           and a stub of it standing alone at the top-left corner would be
           the band the ask removed, drawn in one column. The drawer's
           SECTION dividers below are a different job and stay — and since
           2026-08-17 (user ask) one of them stands ABOVE the Back button too.
           That is NOT the deleted band coming back: this one sits INSIDE the
           scroll area, in the list's own padding, wearing the divider rhythm
           and the divider palette. It divides the drawer's top edge from its
           first control instead of continuing a screen-edge band across the
           column, which is exactly the distinction that retired the old one. -->

      <q-scroll-area class="drawer-scroll" :horizontal-thumb-style="{ opacity: 0 }">
        <q-list padding class="nasalization" style="font-size:0.82em;">

          <!-- Mirrored frieze bands — the drawer's section dividers (ABOVE
               Back since 2026-08-17, then after Back, before EXPLORE, before
               IDENTITY); full-bleed edge to edge (the q-list pads vertically
               only) so each spans the drawer in both mini and expanded
               states. All four are the SAME element with the same class and
               the SIDE CHROME TRIO's palette (three paints, nothing else,
               since 2026-08-21's from-scratch ask: --grey-8 plate, --grey-2
               thick wave, --grey-4 other wave, carve and rims off —
               `_components.scss`, shared by name with the stack/pins bands.
               The NAV BAR'S TRAIL — the band the footer's button row sits in
               — was a fourth wearer for half of 2026-08-23, these dividers
               asked for by name and rebuilt at 21px, and left when a later
               ask gave it its own palette — one hour inverted on a cream
               plate, then a `--grey-6` plate under ONE `--light-cream` tone
               for both waves; it keeps this `auto 13px` fit and the carve-off
               argument, and states its three paints itself. These four are unchanged by any of it; the
               rule is a quartet and is no longer only side chrome;
               an orange↔teal gradient weave 2026-08-17 → 08-21, FriezeBar's
               default browns before that) — the drawer has one divider
               vocabulary, and a band that happens to be first is not a
               different kind of band.
               ⚠ THIS FIRST ONE IS FLUSH WITH THE WINDOW'S TOP EDGE (user ask,
               2026-08-18): the drawer starts at `top: 0` over the media tabs
               rail and the list's top padding + this band's top margin are
               both zeroed for it (see `.q-list--padding` in the styles), so
               its rim is the drawer's top line. Still not a different band —
               same class, same recipe, just no gap above it. -->
          <FriezeBar class="drawer-frieze" />

          <!-- ⚠ THE BACK BUTTON LEFT THIS DRAWER FOR GOOD (2026-08-31, user
               ask): it lives INSIDE the TOP HEADER BAR now — MediaTabsBar's
               full-height Back/Forward pair — so a resurrection of this column does not
               bring it back. One of its two bracketing friezes went with it
               (a pair around nothing is a doubled divider). -->

          <q-item clickable v-ripple :to="'/feed'" active-class="my-menu-link" exact>
            <q-item-section avatar><q-icon name="dynamic_feed" /></q-item-section>
            <q-item-section>Feed</q-item-section>
          </q-item>

          <FriezeBar class="drawer-frieze" />
          <q-item-label header class="drawer-section-header">EXPLORE</q-item-label>

          <q-item clickable v-ripple :to="'/paths'" active-class="my-menu-link">
            <q-item-section avatar><q-icon name="route" /></q-item-section>
            <q-item-section>Paths</q-item-section>
          </q-item>

          <q-item clickable v-ripple :to="'/nodes'" active-class="my-menu-link">
            <q-item-section avatar><q-icon name="adjust" /></q-item-section>
            <q-item-section>Nodes</q-item-section>
          </q-item>

          <q-item clickable v-ripple :to="'/labels'" active-class="my-menu-link">
            <q-item-section avatar><q-icon name="label" /></q-item-section>
            <q-item-section>Labels</q-item-section>
          </q-item>

          <q-item clickable v-ripple :to="'/skeletons'" active-class="my-menu-link">
            <q-item-section avatar><q-icon name="sym_o_mitre" /></q-item-section>
            <q-item-section>Skeletons</q-item-section>
          </q-item>

          <q-item clickable v-ripple :to="'/files'" active-class="my-menu-link">
            <q-item-section avatar><q-icon name="folder_open" /></q-item-section>
            <q-item-section>Files</q-item-section>
          </q-item>

          <!-- ⚠ THE IDENTITY SECTION LEFT THIS DRAWER FOR GOOD (2026-08-31,
               user ask): the profile block, the Organizations item and
               Log out are the footer bar's IDENTITY CHIP + WINDOW now
               (components/identity/IdentityChip.vue + IdentityDock.vue —
               the section's own frieze + header went with them). A
               resurrection of this column does not bring them back. -->
        </q-list>
      </q-scroll-area>

      <!-- THE BURGER LIVES IN THE DRAWER NOW (2026-08-02, user ask). The
           drawer runs to the WINDOW FLOOR and lies over the nav bar, so its
           last --nav-bar-h is the bar's own row: this block IS that row,
           rebuilt from the bar's parts — the shared `--plaque-coat`, a
           --grey-6 top lip on the same pixel as the bar's `border-top`, and
           the 41px rail block + hairline at its left end holding the button.
           (It was a brown-1 plaque with a brown-3 lip and a brown-4 rail
           block under a 24px round chip until the asks of 2026-08-17 (the coat
           went shared) and 2026-08-18 (the edges went grey, the rail block
           went TRANSPARENT and the chip became a rounded square filling it).) The column the
           burger belonged to (drawer rail → bar block) is now one
           uninterrupted strip owned by ONE surface.
           Its job here is only to CLOSE: while the drawer stands there is
           nothing to open, and when it goes the bar grows its own burger
           back in exactly this spot (NavigationBar's `.burger-slot`). -->
      <div class="drawer-footer">
        <div class="drawer-burger-slot">
          <!-- NO `round` SINCE 2026-08-18 (user ask): the chip is a rounded
               SQUARE that fills its slot, so the radius is ours to state in
               the styles (`round` would force 50% and its own square padding
               box). -->
          <q-btn
            unelevated no-caps
            class="drawer-burger-btn"
            @click="drawer = false"
          >
            <q-icon name="menu_open" size="15px" />
            <q-tooltip anchor="center right" self="center left">Hide the menu</q-tooltip>
          </q-btn>
        </div>
        <!-- The hairline that closes the rail block: 41px + this = 42px =
             --dock-rail-w. In the mini state the drawer is exactly that wide,
             so this line falls outside the content box and the drawer's own
             --grey-6 `border-right` stands in for it (same ink, same pixel —
             both were brown-3 before 2026-08-18's palette ask, and the pair
             still moves together). -->
        <div class="drawer-footer-hairline" />
      </div>

      <!-- The floor band is gone too (2026-08-12, the same ask): this column
           only carried it because the drawer runs PAST the footer to the
           window floor and owed the line those pixels — NavigationBar's
           `.nav-floor-frieze` was the band itself, PinsDrawer's the other
           end. All three left together; the rebuilt bar ROW above stays,
           and the drawer's last pixels are now that row's, exactly like the
           bar's own. -->
    </q-drawer>

    <!-- Page content gives up the width of the parked stack/pins column on the
         right so they never cover it; EXPANDED windows overlap the page as
         they always did. -->
    <q-page-container :style="{ paddingRight: windows.railWidth ? windows.railWidth + 'px' : null, paddingTop: 'var(--top-chrome-h, var(--media-tabs-h, 0px))' }">
      <!-- `pins-changed` is bound on the ROUTER-VIEW because a page can pin
           too (the feed card's cap, 2026-08-07) and the pins widget it has to
           reload is a sibling of this container, not of the page. Vue Router
           forwards attrs — listeners included — to the matched component, so
           any page that declares the emit is heard here; the ones that do not
           are unaffected. Same destination as ElementFlyoutHost's tack and
           the nav bar's. -->
      <router-view @pins-changed="pinsRefreshKey++" />
    </q-page-container>

    <NavigationBar
      :pins-refresh-key="pinsRefreshKey"
      :show-burger="showBurger"
      @toggle-drawer="drawer = !drawer"
      @open-maker="makerStore.open()"
      @open-uploader="uploaderStore.open()"
      @open-capture="captureStore.open($event)"
      @open-schema-builder="joinDoor('skeleton.write') || schemaBuilderStore.open()"
      @open-label-maker="joinDoor('label.write') || labelMakerStore.open()"
      @open-bugs="joinDoor('bug.report') || bugsStore.open()"
      @pins-changed="pinsRefreshKey++"
    />

    <!-- The eight docked windows (maker, uploader, schema builder, label
         maker, chat, DASHBOARD since 2026-08-10, stack, pins) — always
         mounted; their stores decide whether each renders open, minimized
         (maker/uploader/chat → minitab on the nav bar, pins → icon rail on
         the right edge, stack → chip strip inside the footer bar's left
         run since 2026-08-30) or not at all, and stores/windows.js
         z-orders them so a newly opened window covers the previous one and
         closing/minimizing it brings that one back. In-progress maker/
         uploader/chat work survives close/reload via localStorage (staged
         file bytes are session-only); the stack/pins window flags persist
         there too. -->
    <PinsDrawer :refresh-key="pinsRefreshKey" @changed="pinsRefreshKey++" />
    <StackPanel />
    <!-- The typing piece (2026-12-26): the recorder's own puzzle block on the
         header rail, beside the stack strip; its section unravels under it. -->
    <TypingPiece />
    <MakerDock @created="onPostCreated" />
    <UploaderDock @created="onUploaded" />
    <!-- The capture window (2026-10-11) — camera · record · note, opened by
         the nav hub's petals; the same teal family as the uploader. A
         capture never navigates away (quick entry stays in the window);
         during a skeleton populate session its fresh nodes join the tray. -->
    <CaptureDock @created="onCaptured" />
    <SchemaBuilderDock />
    <LabelMakerDock />
    <!-- The bug dock (2026-11-02) — the footer's roach chip: a notepad with
         screenshots, refs and page context, filed as a PUBLIC post in the
         DEVELOPMENT family and mailed to allegue@pathos.cloud. -->
    <BugDock />
    <ChatDock />
    <!-- The dashboard panel — the creation footprint in the flyout family's
         grey coat, empty until we fill it (2026-08-10, second ask: it rises
         from the bar like the other creative windows rather than floating in
         the feed's right-hand slot, which is where its first pass put it). -->
    <DashboardDock />
    <!-- The identity window (2026-08-31) — the drawer's profile/organizations
         features, rising from the bar's LEFT end over the identity chip that
         opens it (NavigationBar's .nav-left section), on the quasar orange
         colorway. -->
    <IdentityDock />
    <!-- The farewell (free trial T9): Talavero's bag, for a ghost that made
         something. It decides by itself when to show (utils/farewell.js). -->
    <FarewellBanner />
    <!-- What a guest is told on arrival, once (session.guestNoticeDue). -->
    <GuestNotice />
  </q-layout>
</template>

<script>
import { defineComponent, ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useNavStore } from 'src/stores/navigation'
import { useWindowsStore } from 'src/stores/windows'
import MakerDock from 'src/components/maker/MakerDock.vue'
import UploaderDock from 'src/components/maker/UploaderDock.vue'
import CaptureDock from 'src/components/capture/CaptureDock.vue'
import BugDock from 'src/components/bugs/BugDock.vue'
import SchemaBuilderDock from 'src/components/maker/SchemaBuilderDock.vue'
import LabelMakerDock from 'src/components/maker/LabelMakerDock.vue'
import ChatDock from 'src/components/chat/ChatDock.vue'
import DashboardDock from 'src/components/dashboard/DashboardDock.vue'
import IdentityDock from 'src/components/identity/IdentityDock.vue'
import FarewellBanner from 'src/components/trial/FarewellBanner.vue'
import GuestNotice from 'src/components/trial/GuestNotice.vue'
import ElementFlyoutHost from 'src/components/shared/ElementFlyoutHost.vue'
import { useFlyoutViewersStore, openInSideViewer } from 'src/stores/flyoutViewers'
import { pinsEpoch, reloadPins } from 'src/composables/usePin'
import FriezeBar from 'src/components/layout/FriezeBar.vue'
import NavigationBar from 'src/components/layout/NavigationBar.vue'
import PinsDrawer from 'src/components/layout/PinsDrawer.vue'
import StackPanel from 'src/components/layout/StackPanel.vue'
import TypingPiece from 'src/components/typing/stack/TypingPiece.vue'
import { useMakerStore } from 'src/stores/maker'
import { useUploaderStore } from 'src/stores/uploader'
import { useCaptureStore } from 'src/stores/capture'
import { useBugsStore } from 'src/stores/bugs'
import { useSchemaBuilderStore } from 'src/stores/schemaBuilder'
import { useLabelMakerStore } from 'src/stores/labelMaker'
import { useGeoStore } from 'src/stores/geo'
import { useEventsStore } from 'src/stores/events'
import { useIdentityStore } from 'src/stores/identity'
import { useQuasar } from 'quasar'
import { isGhostSession } from 'src/utils/session'
import { rememberReturn, takeGoogleReturn } from 'src/utils/signInReturn'
import { joinDoor } from 'src/utils/joinDoor'
import { useAuthStore } from 'src/stores/auth'
import { obs } from 'src/utils/obsClient'

export default defineComponent({
  name: 'MainLayout',
  components: { GuestNotice, MakerDock, UploaderDock, CaptureDock, BugDock, SchemaBuilderDock, LabelMakerDock, ChatDock, DashboardDock, IdentityDock, FarewellBanner, ElementFlyoutHost, FriezeBar, NavigationBar, PinsDrawer, StackPanel, TypingPiece },
  setup () {
    const router = useRouter()
    const $q = useQuasar()
    const navStore = useNavStore()
    const makerStore = useMakerStore()
    const uploaderStore = useUploaderStore()
    const captureStore = useCaptureStore()
    const bugsStore = useBugsStore()
    const schemaBuilderStore = useSchemaBuilderStore()
    const labelMakerStore = useLabelMakerStore()
    const windows = useWindowsStore()
    // ⚠ THE DRAWER IS HIDDEN (2026-08-31, user ask) — this flag is the
    // resurrection switch: everything below it (model, mini state, rail
    // width, the whole q-drawer template) is kept alive but unrendered.
    const drawerEnabled = false
    // Mobile pass (Thread H): below q-drawer's breakpoint the drawer is an
    // OVERLAY, and a `true` model at boot drops its fullscreen backdrop over
    // the whole page — every tap then dies on `.q-drawer__backdrop`. Start
    // closed on small screens; `show-if-above` still auto-shows it on wide
    // ones, and the nav bar's menu button toggles it as an overlay here.
    const drawer = ref(window.innerWidth > 1023)
    const mini = ref(true)
    // The collapsed drawer's width IS `--dock-rail-w` — the same column the
    // nav bar's `.burger-slot` continues below it and the stack/pins widgets
    // park into on the far edge. Read the token so the two can never drift
    // (a mismatch here shows as a step at the bottom-left corner).
    const drawerRailW = parseInt(
      getComputedStyle(document.documentElement).getPropertyValue('--dock-rail-w'), 10) || 42
    const hideDrawer = computed(() => !!router.currentRoute.value.meta?.hideDrawer)
    // The burger is ONE button that changes address (2026-08-02): it rides in
    // the drawer's own footer block while the drawer stands, and the nav bar
    // grows it back — same slot, same pixel — only once the drawer is gone.
    // Never both, so the two can never disagree about the column's posture.
    // On a hideDrawer route there is no drawer to summon, so the bar keeps
    // its bare left end rather than a button that would do nothing.
    // ⚠ PINNED FALSE while the drawer is disabled (2026-08-31): with no
    // drawer to summon, a burger is a button that does nothing — the bar's
    // left end belongs to the identity section instead.
    const showBurger = computed(() => drawerEnabled && !drawer.value && !hideDrawer.value)
    // Bumped by the drawer when it unpins something — NavigationBar watches
    // this to refresh the tack indicator state.
    const pinsRefreshKey = ref(0)
    // ⭐ 2026-10-18 — a pin flipped from a MINI (or any `usePin` holder)
    // has no `pins-changed` emit chain up to here: the composable's epoch
    // ticks instead, and the widgets re-read. The other way round, any
    // refresh drops the session's pinned set, so a card or a Mini lights
    // what the widget just changed.
    watch(pinsEpoch, () => { pinsRefreshKey.value++ })
    watch(pinsRefreshKey, () => reloadPins())

    // When the user finishes "+ Make post", show them the post they just
    // made — the dock minimizes itself (or closes when no drafts remain).
    // ⭐ 2026-11-25 (user ask: "do not redirect me, just open the post on
    // the side viewer"): it opens IN THE SIDE VIEWER, the main viewer —
    // never a route change to the retired `/posts/:id` page. The side
    // door (`openInSideViewer`) falls back to a floating window where no
    // side viewer is mounted (another page, the phone), still no redirect.
    // Exception: when SkeletonInstanceEditor is populating an instance, the fresh
    // post joins its "just created" tray instead (the page stays put so
    // the user can drag it into a slot).
    const onPostCreated = (created) => {
      if (created?.path && schemaBuilderStore.deliverFresh('posts', created.path, created.title)) return
      if (created?.path) openInSideViewer({ kind: 'ref', ref: created.path })
    }

    // Uploader emits an ARRAY of created nodes. Single upload → jump to
    // the node (the dock minimizes itself); batches stay put — the dock's
    // file explorer already shows them at the top. During an instance
    // populate session every fresh node joins the page's tray instead.
    // The capture window's mints stay put — quick entry keeps the window
    // and shows the node as a receipt chip; only a populate session claims
    // them, exactly as it claims uploads.
    const onCaptured = (nodes) => {
      if (schemaBuilderStore.populate && nodes?.length) {
        for (const n of nodes) {
          if (n?.path) schemaBuilderStore.deliverFresh('nodes', n.path, n.name || n.file?.name)
        }
      }
    }

    const onUploaded = (nodes) => {
      if (schemaBuilderStore.populate && nodes?.length) {
        let consumed = false
        for (const n of nodes) {
          if (n?.path && schemaBuilderStore.deliverFresh('nodes', n.path, n.name)) consumed = true
        }
        if (consumed) return
      }
      if (nodes?.length === 1 && nodes[0]?.id) router.push('/nodes/' + nodes[0].id)
    }

    // ── The identity block LEFT this layout (2026-08-31, user ask) ──
    // Profile facts, goToProfile, logout: the footer bar's IdentityChip +
    // IdentityDock own them now (components/identity/). The Back button's
    // canGoBack/goBack pair moved to MediaTabsBar with the button. The
    // auth store went with them — nothing in this layout reads it anymore.

    // ── The dashboard panel is a DOCK since 2026-08-10 ───────
    // It spent one pass as a floating flyout with its window state in two
    // refs here; the second ask moved it onto the bar with the other creative
    // windows, so its flags live in `stores/dashboard.js` like every other
    // dock's — which is also what lets the nav bar draw its minitab without
    // this layout passing anything down. Nothing left to hold here.

    onMounted(async () => {
      // Mobile pass (Thread H): keep windows.isMobile live so the rail
      // reserves flip off under 600px (the widgets hide via CSS).
      windows.initViewportWatch()
      // The nav store restores FIRST and its `restoring` flag holds off the
      // router's own afterEach push until this landing is recorded properly
      // (the boot race that used to wipe the stack — see the store header).
      await navStore.restore()
      navStore.push(router.currentRoute.value)
      // Put the floating windows back on the tab bar (2026-09-06). After
      // the nav restore, deliberately: a rehydrated window records nothing,
      // but it reads the trail's current stop when it later does.
      useFlyoutViewersStore().hydrate()
      // Entering the platform: offer to anchor new moments to the user's
      // approximate city (one-time consent; see stores/geo.js).
      // A hosted ghost is never asked: it is a visitor, and the consent
      // belongs to an account that lasts (free trial T6).
      if (!isGhostSession()) useGeoStore().maybeAsk()
      // The push spine (Thread A): open the app's ONE SSE connection —
      // no-op when logged out; the store owns reconnection.
      useEventsStore().connect()
      // THE VISIT CAME ALONG (free trial T16): a sign-in from a guest
      // session claimed the ghost (services/auth.service.js) and every host
      // reloaded. Said once, here, on the page the person lands on.
      {
        const { takeClaimNotice } = await import('src/utils/session')
        const claim = takeClaimNotice()
        if (claim?.ok) {
          $q.notify({ type: 'positive', icon: 'card_travel', timeout: 10000, message: `Your visit came with you. ${claim.name || 'Your guest'} is now your alter-ego, with everything it made: switch to it from the identity window.`, attrs: { 'data-testid': 'claim-notice' } })
        } else if (claim) {
          $q.notify({ type: 'warning', icon: 'card_travel', timeout: 10000, message: `Your visit could not be brought along. ${claim.message || ''}`.trim(), attrs: { 'data-testid': 'claim-notice-refused' } })
        }
      }
      // THE GOOGLE LINK'S RETURN (plan S4, 2026-11-01): the API's callback
      // lands the browser on /#/feed?gticket=<one-shot> — redeem it once
      // for the storage facts, say so, take it out of the address bar and
      // reopen the identity window on the new well. A refusal rides in as
      // ?google_error=<code>.
      const q = router.currentRoute.value.query || {}
      if (q.gticket || q.google_error) {
        const identity = useIdentityStore()
        const clean = { path: router.currentRoute.value.path }
        if (isGhostSession()) {
          // A GUEST KEEPS ITS VISIT (free trial T12): the ghost's own redeem
          // door. The link lands here; a refusal rides in as google_error.
          const { trialService } = await import('src/services/trial.service')
          const { noteGhostGoogle } = await import('src/utils/session')
          const back = takeGoogleReturn() // an application's request waits for this guest
          if (q.gticket) {
            try {
              const r = await trialService.googleRedeem(String(q.gticket))
              noteGhostGoogle(r)
              useAuthStore().adoptSession()
              obs.door('google')
              $q.notify({ type: 'positive', icon: 'add_to_drive', timeout: 9000, message: `Your visit is kept with Google (${r.google?.email || 'your account'}). A copy of what you make goes to the folder pathos.cloud in your Drive. Your trial limits stay for now.` })
            } catch (e) {
              $q.notify({ type: 'negative', message: e?.response?.data?.error?.message || 'The Google link could not be completed' })
            }
          } else {
            const code = String(q.google_error)
            if (code === '40931' && back) {
              // that account's own identity may answer the request instead
              rememberReturn(back)
              await router.replace({ path: '/auth', query: { trial: 'bound' } })
              return
            }
            if (code === '40931') {
              // bound to another identity: refused, never merged. The form says how to sign in to it.
              const { openAuthInSideViewer } = await import('src/stores/flyoutViewers')
              openAuthInSideViewer({ reason: 'bound' })
            } else {
              const why = code === '40109' ? 'Google did not grant the Drive permission. Try again and keep the box ticked.'
                : code === '40108' ? 'That attempt expired or was already used. Try again.'
                  : code === '50321' ? 'Google Drive refused to create the folder.'
                    : code === '40972' ? 'Your things are on another Google account\'s Drive. Keep with that account again.'
                      : `Keeping the visit with Google failed (code ${code}).`
              $q.notify({ type: 'negative', message: why, timeout: 6000 })
            }
          }
          await router.replace(back || clean)
          if (q.gticket && !back) identity.open()
          return
        }
        if (q.gticket) {
          try {
            const r = await identity.redeemGoogleLink(String(q.gticket))
            if (r.success) {
              const res = r.result || {}
              const door = res.login_enabled ? ' You can also sign in with Google now.' : (res.login_conflict ? ' (That Google account already signs in another pathos account — storage only.)' : '')
              $q.notify({ type: 'positive', icon: 'add_to_drive', timeout: 6000, message: `Google Drive linked — ${res.email || 'your account'} · folder ${res.folder_name || 'pathos.cloud'}.${door}` })
            } else {
              $q.notify({ type: 'negative', message: r.error?.message || 'The Google link could not be completed' })
            }
          } catch (e) {
            $q.notify({ type: 'negative', message: e?.response?.data?.error?.message || 'The Google link could not be completed' })
          }
        } else {
          const code = String(q.google_error)
          const why = code === '40109' ? 'Google did not grant the Drive permission — try again and keep the box ticked'
            : code === '40108' ? 'That link attempt expired or was already used — try again'
              : code === '40330' ? 'Your organization\'s storage policy locks the backend for its masks'
                : code === '50321' ? 'Google Drive refused to create the folder'
                  : code === '40972' ? 'Your tree is on another Google account\'s Drive — link that account again, or bring the tree back first'
                    : `The Google link failed (code ${code})`
          $q.notify({ type: 'negative', message: why, timeout: 6000 })
        }
        await router.replace(clean)
        identity.open()
      }
    })

    return { joinDoor, drawerEnabled, drawer, mini, drawerRailW, hideDrawer, showBurger, makerStore, uploaderStore, captureStore, bugsStore, schemaBuilderStore, labelMakerStore, windows, pinsRefreshKey, onPostCreated, onUploaded, onCaptured }
  }
})
</script>

<style lang="scss">
// UNSCOPED on purpose: `class="pathos-drawer"` lands on Quasar's
// .q-drawer__content node, which does NOT carry this component's scope
// attribute — scoped selectors never match it (the old glass skin
// silently didn't either; the drawer was painted by Quasar's --q-dark).

// Kill Quasar's dark paint on the aside; the skin lives on the content.
// The drawer RUNS TO THE SCREEN'S VERY TOP-LEFT CORNER (2026-07-24) — it did
// that to overlap the fixed crown strip (3000) and wore its own band up there
// instead of hiding under it. The strip and that band are both gone since
// 2026-08-12 (user ask); the corner is still the drawer's, now under the
// silver media-tabs rail alone.
//
// SINCE 2026-08-02 IT DOES THE SAME AT THE OTHER END (user ask): `bottom: 0`,
// so the column runs the WHOLE window height and lies OVER the nav bar instead
// of stopping at its top edge. z 3120 clears the bar (3110), which had been
// raised above everything precisely so nothing could paint on it — the drawer
// is now the ONE deliberate exception, and it does not cover any control the
// bar needs: the bar's left cluster is empty while the drawer stands (its
// burger moved INTO the drawer's own footer block, `.drawer-footer` below),
// and even expanded the drawer is 220px, far short of the right cluster.
// It used to pay for that with a `6px 0 22px` cast washing the bar's plaque
// for those last 48px; since 2026-08-18 (user ask, "no shadow pls") the drawer
// casts NOTHING — see `.pathos-drawer` below.
aside.q-drawer {
  background: transparent !important;
  z-index: 3120;
  bottom: 0;
  // BACK TO THE WINDOW'S VERY TOP EDGE (2026-08-18, user ask: the drawer
  // should "start drawing at the top of the screen"). It stepped down by
  // `--media-tabs-h` from 2026-08-05, when the media tabs rail became the top
  // chrome and every top-anchored surface started on its underside; this
  // column and the stack widget at the other edge are now the two exceptions,
  // each carrying its own FriezeBar at y=0 exactly as they did over the
  // deleted crown strip.
  //
  // ⚠ WHICH ONE PAINTS OVER THE OTHER FLIPPED WITHIN THE HOUR (a second user
  // ask): the first pass left the rail at 3105 and let this drawer (3120)
  // cover it, and the ask that followed was for the rail to draw ON TOP of
  // both columns, "partially covering the frieze bar". The rail is 3125 now,
  // so it lies across the top ~6px of this column's first band (about a third
  // of it). Nothing changed HERE for that — `top: 0` is what both asks wanted;
  // only the rail's z moved. It stays click-through paint, so the pixels it
  // covers keep taking taps.
  top: 0;
}

// MOBILE OVERLAY: below q-drawer's breakpoint the drawer is modal and dims the
// page behind it. Quasar's backdrop ships at 2999 — under the nav bar (3110),
// which mattered little while the drawer stopped at the bar's top edge, but now
// that the drawer LIES OVER the bar an undimmed strip of chrome poking out
// beside a dimmed page reads as a bug (and its buttons stayed live under a
// modal). 3115 dims the bar with everything else and still passes under the
// drawer itself (3120).
.q-drawer__backdrop {
  z-index: 3115;
}

// Smooth the page's right padding as the parked side column comes and goes.
.q-page-container {
  transition: padding-right 0.18s ease;
}

// Mercury-plaque drawer — deliberately OPAQUE, and since 2026-08-17 (user
// ask) wearing the shared `--plaque-coat`: a --light-cream sheet under a 30%
// --grey-3 veil, the post card's own two-layer construction. It was Quasar's
// brown-1 flat, and the pairing it was chosen for still holds — the nav bar
// below and the stack/pins widgets on the right edge took the identical coat
// in the same session, so the window's four chrome edges remain ONE material.
// (That pass ended the drawer matching the CREATION docks, which kept
// brown-1 as `--dock-coat` — a window rising from the chrome being a
// different material from the chrome it rose out of. ⚠ IT IS BACK, and wider:
// on 2026-08-24 the four creative docks went flat `--light-cream` and on
// 2026-08-26 all SIX took this very `--plaque-coat`, veil included. The
// drawer, the bar, the side widgets, the top rail and every docked window are
// one material again — which is the state this coat was minted to reach.) Still no sheen gradients — the
// veil is a flat wash, not a lit face; the complementary SMOKE coat keeps
// items and texts crisp on the pastel.
.pathos-drawer {
  // Column: the pinned top frieze band, then the scrolling list under it.
  // (No padding-top anymore — the drawer sits ON TOP of the crown strip and
  // supplies its own band at y=0, so nothing hides under the plaque.)
  display: flex;
  flex-direction: column;
  background: var(--plaque-coat) !important;
  border-right: 1px solid var(--grey-6) !important;
  // NO CAST AT ALL (2026-08-18, user ask: "remove the shadow it projects on
  // top of the items it is layered above. no shadow pls"). It was
  // `6px 0 22px rgba(0,0,0,0.30)` — a raised-column cue that, now the drawer
  // runs the FULL window height over the nav bar (below) and over the media
  // tabs rail (above), was smearing 22px of black across every surface it
  // passes: the bar's plaque, the rail's underside, the page. The `border-right`
  // above is the only edge it states now, which is enough — the drawer is an
  // opaque plaque against a dark canvas.
  box-shadow: none;

  // The list takes whatever is left between the pinned band and the pinned
  // burger block (min-height:0 lets it actually shrink so the q-scroll-area
  // scrolls instead of overflowing).
  .drawer-scroll {
    flex: 1 1 auto;
    min-height: 0;
    width: 100%;
  }

  // ── The drawer's own nav-bar row (2026-08-02) ────────────
  // The drawer reaches the window floor now, so its last --nav-footer-h lands
  // exactly on the nav bar underneath. Rather than hide the bar there, this
  // block REBUILDS that row inside the drawer: the same `--plaque-coat`, a
  // top lip on the same pixel as the bar's `border-top`, and the same 41px
  // rail block at the left end (whose brown-4 coat the same day's ask
  // dropped — see `.drawer-burger-slot`). Whatever the drawer's width, the bar
  // reads as continuous — the drawer just owns those pixels. Both surfaces
  // took the cream-under-veil coat on 2026-08-17, so this block agrees with
  // the drawer it lives in AND the bar it stands on, as it always has. THE LIP
  // SEAM IS CLOSED (2026-08-18, the next day): the note that stood here
  // said the bar's top border had gone `--grey-6` while this one was still
  // `--brown-3` — two inks on one pixel — and named this as the line to walk
  // if the continuity ever read broken. The palette ask walked it: every edge
  // in this block is `--grey-6` now, so the bar's border and the drawer's
  // rebuild of it are one line again.
  //
  // It takes --nav-bar-h, the bar's ROW. That was the two-band era's
  // distinction — the footer was this row PLUS a --frieze-h floor band, and
  // the drawer rebuilt both (this block, then `.drawer-floor-frieze`). The
  // band is gone since 2026-08-12 and --nav-footer-h IS --nav-bar-h now, so
  // the two read the same; the token stays named here because it is the ROW
  // this block rebuilds, and only the row.
  .drawer-footer {
    flex: 0 0 auto;
    display: flex;
    align-items: stretch;
    height: var(--nav-bar-h);
    background: var(--plaque-coat);
    border-top: 1px solid var(--grey-6);
    overflow: hidden;               // clips the hairline in the 42px mini state
  }

  // The rail block — NavigationBar's `.burger-slot` geometry to the pixel:
  // `--dock-rail-w` less the hairline that closes it. ⚠ ITS COAT IS GONE
  // (2026-08-18, user ask: "paint the background of this button container
  // transparent so we see the left drawer background color instead"). It was
  // `--brown-4` — the darker rail block the bar's own slots still wear — and
  // dropping it is what lets the button read as a control sitting ON the
  // drawer rather than as a chip inside a second, darker column. The 4px
  // padding is the button's breathing room: the button itself fills whatever
  // is left (`.drawer-burger-btn` below is 100% × 100% of this box).
  .drawer-burger-slot {
    flex: 0 0 auto;
    width: calc(var(--dock-rail-w) - 1px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 4px;
    background: transparent;
  }

  .drawer-footer-hairline {
    flex: 0 0 auto;
    width: 1px;
    background: var(--grey-6);
  }

  // The chip — A ROUNDED SQUARE THAT FILLS ITS SLOT since 2026-08-18 (user
  // ask): it was a 24px circle (the pin tack's figure, matched to
  // NavigationBar's `.burger-slot` chip to the pixel), and it now takes the
  // whole rail block less the slot's 4px pad — 33 × 24 at the current dials —
  // with `--radius-sm` corners, the same radius the drawer's own `.q-item`
  // rows wear. Sizing by PERCENT and not by px is deliberate: the box is
  // whatever `--dock-rail-w` and `--nav-bar-h` say it is, so the button
  // follows both dials for free.
  // Ink: the inverted GREY plaque (grey-9 face + rim, grey-3 glyph, inset top
  // highlight, grey-10 on hover) — brown-8/brown-1/brown-7 until the same
  // day's palette ask took the whole side chrome to the grey family.
  // ⚠ NavigationBar's `.burger-slot` chip is this button's twin and still
  // renders the round 24px figure; the two are never on screen together (the
  // bar grows its own burger back only once the drawer is gone), so this pass
  // deliberately leaves it alone.
  .drawer-burger-btn {
    width: 100%;
    height: 100%;
    min-width: 0;
    min-height: 0;
    padding: 0;
    border-radius: var(--radius-sm);
    background: var(--grey-9);
    border: 1px solid var(--grey-9);
    color: var(--grey-3);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25);

    .q-icon { color: var(--grey-3) !important; opacity: 1; transition: transform 0.14s ease; }

    // A dark plaque LIFTS by going LIGHTER (brown-7 was a step up from
    // brown-8, not down) — `--grey-8` keeps that direction in the new family.
    &:hover {
      background: var(--grey-8);
      border-color: var(--grey-8);
    }
  }

  // Denser than Quasar's defaults (2026-07-31): the collapsed drawer is
  // --dock-rail-w (42px) to mirror the stack/pins column — with 2×5px item
  // margins that leaves a 32px chip, so rows tighten to 40px min-height and
  // the section rhythm shrinks a notch to match.
  .q-item {
    color: var(--grey-9);
    border-radius: var(--radius-sm);
    margin: 2px 5px;
    min-height: 40px;
    transition: background 0.12s, color 0.12s;
  }

  // The mirrored frieze bands dividing the drawer sections — each takes
  // the spaced-separator vertical rhythm, but NO horizontal margin: they
  // must run the full drawer width edge to edge.
  .drawer-frieze {
    margin: 6px 0;
  }

  // ⚠ THE FIRST BAND IS FLUSH WITH THE DRAWER'S TOP EDGE (2026-08-18, user
  // ask: "no gap between the screen top border and itself"). TWO gaps stood
  // above it and both had to go — Quasar's `padding` prop on the q-list
  // (`.q-list--padding`, 8px top and bottom) and the band's own 6px margin —
  // so this pair of rules is one ask, not two tweaks. The list's BOTTOM
  // padding is deliberately kept: the last row still needs its air above the
  // footer block. And since the drawer itself now starts at `top: 0`, the
  // band's own `--grey-6` top rim IS the window's top-left edge, which is the
  // same job the deleted crown strip's lip used to do at that corner.
  .q-list--padding { padding-top: 0; }
  .drawer-frieze:first-child { margin-top: 0; }
  .q-item:hover {
    background: var(--smoke);
    color: var(--grey-9);
  }
  .q-icon {
    color: var(--grey-9);
    opacity: 0.9;
  }

  // Active route — smoke-carved chip, inverted (cake-lemon text on dark
  // ink fog) so the current destination pops out of the pastel plaque.
  .my-menu-link {
    background: linear-gradient(to bottom, rgba(31, 42, 56, 0.78) 0%, var(--smoke-strong) 100%) !important;
    color: var(--cake-lemon) !important;
    text-shadow: none;
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.25),
      0 2px 8px rgba(31, 42, 56, 0.35);
    .q-icon { color: var(--cake-lemon); opacity: 1; }
  }

  .q-separator {
    background: rgba(31, 42, 56, 0.25);
  }

  .drawer-section-header {
    color: var(--grey-9) !important;
    font-size: 0.62em;
    letter-spacing: 0.12em;
    padding: 6px 14px 3px;
    min-height: 0;
    font-family: var(--font-display);
  }

  // ── The identity block + Back button styles are GONE (2026-08-31) ──
  // `.drawer-profile-*`, `.drawer-logout-item` and `.drawer-back-item`
  // left with their template rows: profile/organizations/logout live in the
  // footer bar's identity chip + window (components/identity/), Back on the
  // top header rail (MediaTabsBar). A resurrection of this drawer does not
  // bring them back — their history is in git.
}

</style>
