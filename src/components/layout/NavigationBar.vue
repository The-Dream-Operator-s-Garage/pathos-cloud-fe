<template>
  <q-footer data-obs="footer" class="nav-footer">

    <div class="nav-bar" :class="{ 'nav-bar--painted': !!bandPaint }">

      <!-- ── ⭐ THE BAND'S OPEN SQUARES TAKE THE BUTTONS' COLOURS (2026-11-16,
           user ask: "instead of the transparent squares … paint the squares
           dynamically … the position of the creation buttons will determine
           the coloring"). A layer UNDER the checker (`.nav-bar::before`
           paints only the cream squares), so it shows through exactly the
           eight open squares of every tile. Each gap between two neighbouring
           creation buttons is split by ONE diagonal, from the TOP of the
           button nearer the last-selected one to the BOTTOM of the farther
           one: the wedge under it wears the nearer button's contrast, the
           wedge over it the farther one's — so the selected button is the
           peak of a tent of colour and every other gap cascades outward from
           it. WHOLE SQUARES ONLY (PM): one rect per open square, one colour each
           by its centre, so the diagonal is a staircase on the grid.
           Recomputed off `chipBoxes` (seats) + the live slider offsets,
           so a drag repaints every frame. See `bandPaint`. ── -->
      <svg v-if="bandPaint" class="nav-band-paint" :viewBox="`0 0 ${bandPaint.w} ${bandPaint.h}`" preserveAspectRatio="none" aria-hidden="true">
        <rect v-for="c in bandPaint.cells" :key="c.k" :x="c.x" :y="c.y" :width="c.s" :height="c.s" :style="{ fill: c.fill }" />
        <!-- the cream squares, back since 2026-12-21 (open to the starfield 12-10 → 12-21, see `bandPaint`) -->
        <path class="nav-band-paint__cream" :d="bandPaint.cream" />
        <!-- the edge: one very subtle line round ALL FOUR sides of EVERY square, coloured and cream (2026-12-21, see `bandPaint`) -->
        <path class="nav-band-paint__edge" :d="bandPaint.edge" />
      </svg>

      <!-- ── THE TRAIL BAND IS DELETED (2026-09-23, user ask: "remove the frieze
           bar from the footer navigation and paint the space where the
           frieze bar was with the same creamy color on the rest of the
           bar"). `<FriezeBar counter class="nav-frieze">` stood here from
           2026-08-23 — an absolute stripe across the bar's middle that the
           button row rode in, last dressed as the header rail's band (grey-8
           plate, cream counter-meander). Nothing replaces it: the rows it
           covered now show `.nav-bar`'s own `--plaque-coat`, so the bar is
           one cream sheet end to end and the chips stand on it directly.
           Its walk (seven dresses, 21 → 29 → 25px) is in git.
           ⭐ 2026-09-25 (user ask: "it used to have a frieze bar in the
           middle. now that section is painted light-cream with a veil. Make
           the veil more opaque and grey … thin visible borders on top and
           bottom"): THE ROWS ARE A LANE AGAIN, AS PAINT — `.nav-bar::before`
           in the style block, a veiled stripe between two rules, no element
           here and no FriezeBar. ── -->

      <!-- ── LEFT: the drawer column continued down through the bar — but
           ONLY WHILE THERE IS NO DRAWER (2026-08-02). The drawer runs to the
           window floor now and lies over this bar, carrying the burger in its
           own footer block on exactly these pixels; the button appears HERE
           when the drawer is gone, so the left rail block is never absent and
           never doubled. It is the pin tack's MIRROR TWIN: same 42px slot
           (--dock-rail-w less the hairline that closes it), same darker
           brown-4 coat, same 24px inverted-brown circle floating centred in
           it — the left edge reads as one uninterrupted column whichever
           surface owns it. Identity actions (profile, logout) are GONE from
           the bar: the drawer's own profile block is where the acting
           identity lives now. ── -->
      <div class="nav-left">
        <!-- ⚠ THE BURGER IS DORMANT (2026-08-31, user ask: hide the left
             drawer — "we may resucitate it later"). MainLayout's showBurger
             is pinned false while the drawer is disabled, so this block
             never renders; it stays in the template because the drawer's
             resurrection is one flag away and the button belongs with it. -->
        <div v-if="showBurger" class="burger-slot">
          <q-btn data-obs="footer.burger"
            round unelevated no-caps
            class="burger-btn"
            @click="$emit('toggle-drawer')"
          >
            <!-- The burger stood on END — a quarter turn of the same glyph
                 the drawer's own chip wears open (`menu_open`), rather than a
                 different icon: the drawer it summons is a vertical column,
                 and the mark states that column's posture. (`view_week`'s
                 three vertical bars were tried first and read as a pause
                 button.) -->
            <q-icon name="menu" size="13px" class="burger-glyph--upright" />
            <q-tooltip>{{ $t('shell.menu.show') }}</q-tooltip>
          </q-btn>
        </div>
        <!-- ── THE IDENTITY SECTION (2026-08-31, user ask) — the drawer's
             profile/organizations block relocated to the bar's very left
             end, BEFORE the stack strip, standing the bar's WHOLE height
             (the stack strip rides the 21px trail; this section owns the
             full row the way the burger/tack slots do). The chip is the
             identity window's opener and parked face at once; the stack
             strip starts BESIDE it at `left: var(--nav-id-w)` — the
             never-covered bargain the burger's 42px slot used to strike
             with it. -->
        <div class="identity-slot">
          <IdentityChip />
        </div>
        <!-- ⭐ THE CHAT CELL FUSED HERE 2026-10-11 eve → 2026-10-12 (user
             ask: "decouple the chat window and add to it a drag button on
             the left so i can drag it around the footer nav bar"). It is a
             slider chip again — `.nav-looks` below.
             ⭐⭐ AND IT IS GLUED HERE AGAIN (2026-12-08, mobile redesign T4,
             user ask: "the chat bubble sticks to the left, against
             identity. Only its RIGHT side is a puzzle edge" — both layouts).
             No grip, no offset: the puzzle row's LEFT WALL
             (utils/trailSlider.js). Its right side is the footer jig
             (`foot-jig`, ChatStrip.vue); the identity section's hairline is
             the seam on its left.
             ⭐ IT COMES OFF SINCE 2026-12-21 (user ask: "make the chat and
             pinned sections be decoupable from the identity and dashboard
             sections"): a slider body whose seat is this dock — dragged out
             by its face, or parted by a click on the joint. -->
        <ChatStrip
          :ref="setChip('chat')"
          :style="chipStyle('chat')"
          @pointerdown="startBubbleDrag"
          :active="chatExpanded"
          @toggle="toggleChat"
          @open-chat="openChatAt"
        />
        <!-- ⭐ THE LABELING QUEUE, ITS OWN PIECE (2026-12-10, user ask: "make
             the labeling queue into its own button, with only its icon and
             no title, but with the puzzle piece properties, also move this
             new button at the right side of the chat scroll section by
             default"). It was the chat strip's second 20px head since
             12-04. Now: a six-cell piece (one puzzle column each side + the
             20px seat), both sides cut to `foot-jig`, the creation chips'
             1.5px rim in its ink, a slider body (`TRAIL_MOVABLES`'s first)
             whose flow seat is ONE CELL INTO the chat bubble, so by default
             its left notches take the chat's right teeth. No grip: the
             whole face drags past 4px (`startTrailDragLazy`), a press under
             that is the button's click (its menu). -->
        <!-- (none on a phone: its button is hidden there) -->
        <div
          v-if="!windows.isMobile"
          class="nav-queue"
          :ref="setChip('queue')"
          :style="chipStyle('queue')"
          @pointerdown="startQueueDrag"
        >
          <!-- (grip + hairline came 2026-12-10 and went 2026-12-11, user ask:
               "remove from them the drag icon and the hairline and then use
               that space to center the icon in the middle" — the glyph sits
               centred in the eight cells; the face still drags past 4px) -->
          <LabelQueueButton />
        </div>
      </div>

      <!-- ── CENTER: deliberately EMPTY (2026-08-02). The back/forward pair,
           the checkpoint trio, the step + current-title readout and the
           checkpoint dropdown all lived here; they are gone. Navigation
           history is reached through the drawer's Back button and the stack
           widget — inside this bar's own left run since 2026-08-30 (its
           parked strip stands OVER this bar's left region from z 3130,
           beside the burger slot) — and the current element names itself on
           the page. What is left is the slack that pushes the right cluster
           to its edge. ── -->
      <div class="nav-center">
        <!-- ⭐ 2026-11-02 — BUGS (user ask: "a big debug bug button of the
             caliber and style of the creation ones on the footer nav bar …
             Choose a roach-like bug for the button"). A creation chip of the
             three makers' kind exactly — grip, hairline, glyph, word, the ONE
             chip width (`EQUAL_CHIPS`), a slider body (`TRAIL_CHIPS`), its
             window centred on it and riding its offset, its parked tab
             standing on it — seated HERE, at the start of the bar's empty left
             run beside the identity section, not after LABELS: a fourth
             114px chip in the right cluster reached the bar's centre at
             1440px and the slider shoved the hub 74px off its seat (the
             cluster is ~620px with three). Here it balances the bar instead —
             the one tool about the platform itself on the identity's side,
             the makers on theirs. The glyph is not a font glyph (Material's
             bugs are beetles) but `ROACH`, utils/glyphs.js. On a PHONE this
             cell is hidden and the chip stands beside the chat head (see
             `.nav-looks`). The window is the bug dock
             (components/bugs/BugDock.vue). -->
        <q-btn data-obs="footer.bugs" v-if="!windows.isMobile" unelevated class="nav-btn create-btn create-btn--bugs" :class="{ 'is-active': creationExpanded.bugs }" :ref="setChip('bugs')" :style="chipStyle('bugs')" @pointerdown="startBugsDrag" @click="$emit('open-bugs')">
          <!-- grip + hairline gone 2026-12-11 (same ask as the queue piece):
               the roach centred, the whole face drags past 4px like the
               queue's (`startTrailDragLazy`), a press under that is the click -->
          <q-icon :name="ROACH" size="17px" class="create-btn__roach" />
          <!-- (the BUGS word left on 2026-12-10, user ask: "remove the title
               from the bugs button … so it looks like the labeling queue
               one, but with the roach" — grip · hairline · roach, dense) -->
          <q-tooltip>{{ $t('shell.footer.bugsTitle') }}</q-tooltip>
        </q-btn>
        <!-- SETTINGS, the roach's neighbour: the queue piece's anatomy, one
             cell into the roach's right side, the whole face its handle. -->
        <div v-if="!windows.isMobile" class="nav-settings" :ref="setChip('settings')" :style="chipStyle('settings')" @pointerdown="startSettingsDrag">
          <SettingsButton />
        </div>
      </div>

      <!-- ── ⭐ THE HUB (2026-10-11, user ask: "a big round button sticking
           to the center of the bottom nav bar … bigger than the nav bar so
           it claims attention. Use the node icon on it") — NavHub.vue, a
           52px disc on this 32px bar, ABSOLUTE at the bar's horizontal
           centre with its foot on the bar's floor, so it rises 20px over
           the chrome and over the parked tabs' strip (this bar is 3110,
           the strip 3045). Hover (desktop) / tap (phone) unravels four
           petals on an arc above it: camera · record · note open the
           CAPTURE window (components/capture/), upload opens the uploader
           whose chip it replaced. Not a slider chip: it has no grip and
           rides no offset — the centre is the point. On a PHONE this seat
           is empty and the hub stands in the chip row instead (see the
           `.create-row` note). ── -->
      <NavHub
        v-if="!windows.isMobile"
        :ref="setChip('hub')"
        class="nav-hub--bar"
        :style="hubStyle"
        draggable-base
        :lit="creationExpanded.capture"
        @grip-down="startChipDrag('hub', $event)"
        @open-capture="$emit('open-capture', $event)"
        @open-uploader="$emit('open-uploader')"
      />

      <!-- ── RIGHT: the five trail chips (four makers · chat) — and, on
           MOBILE only, the fallback pin tack. ⭐ SINCE 2026-09-02 (user ask)
           THIS CLUSTER ENDS `--pins-strip-w` (90px since 2026-09-03 — three
           pills; `--stack-w` before) SHORT OF THE DASHBOARD BLOCK: the
           PINS STRIP rides the trail there (PinsDrawer — the stack strip's
           mirror, a fixed overlay at z 3120), so the cell pads right by the
           strip's own width the way the trail stops at the stack strip's
           edge on the left; the trail drag's right flank is that strip's
           left edge. The DASHBOARD BUTTON LEFT this cluster the same day
           for its own full-height end cell (`.nav-end`, below). Neither
           the pins nor the stack panel has a toggle here — each is reached
           through its strip (hover / head-glyph tap). ── -->
      <div class="nav-right">
        <!-- Chat: the conversation window (distinctive teal treatment —
             chats are where entities meet, not another maker). The UNREAD
             BADGE (Thread A) rides it: the event spine's live unread count
             — messages, polls, invites, grants, comments all land here or
             one click away. Opening the dock marks the queue seen (coarse
             v1 ack; see stores/events.js). -->
        <!-- ── The four creation windows: post maker · schema builder ·
             label maker · uploader. FOUR SEPARATE BUTTONS SINCE 2026-08-23
             (user ask: "separate each button so that each one of them is an
             individual button"). They were a Quasar `q-btn-group` from
             2026-07-24 — one slab, `border-left: none` on all but the first so
             the four shared three lines instead of drawing six — and the group
             element is GONE, not just unstyled: it was the thing fusing them.
             Each now closes its own box and takes `.nav-right`'s own 6px gap
             from its neighbours, exactly like the chat and dashboard chips, so
             the bar holds SIX buttons of one kind rather than two singles and
             a slab.

             They carry `.nav-btn` now — the bar's one button rule — and
             `.create-btn` was kept purely as a NAME from then until
             2026-09-07 PM: no rule read it (the aqua hover it used to carry
             went when the bar took one shared hover); the witness flow and
             the docs simply addressed these four by it. ONE rule reads it
             now — the glass edge these four share with their windows (the
             style block below, "THE CHIP WEARS ITS WINDOW'S GLASS EDGE"). ── -->

        <!-- ── ⭐ THE TRAIL IS A SLIDER (2026-08-30, user ask: "transform the
             frieze bar … into a horizontal sliding bar … I want to grab a
             button and move it horizontally across the footer. When I'm
             blocked by another button, then I shouldn't be able to move
             forward"). Every trail chip now leads with a GRIP — a
             `drag_indicator` handle behind a hairline (`.nav-btn__grip` /
             `__grip-rule`, in `.nav-btn`'s block in _components.scss) — and
             dragging that grip walks the chip along the band via a
             `translate` offset (windows.trailOffsets, persisted). The drag
             clamps ONCE at pointer-down against the other five chips and the
             trail's two fixed flanks (the parked stack strip / burger slot on
             the left, the tack divider or the railed reserve on the right),
             so a chip STOPS at whatever it meets — no pushing, no tunneling,
             no reordering. ⭐ 2026-09-26: THE TWO STRIPS ARE BODIES OF THE
             SAME SLIDER (user ask: "on desktop mode, add them the '::' icon
             and make them draggable across the footer bar, like the
             creation buttons there") — each carries the chips' grip hoisted
             (`.strip-grip`, _components.scss) in its own template, the
             walls are the identity section and the dashboard block alone,
             and the geometry moved to `utils/trailSlider.js` so the three
             components share one drag. The grip swallows its own clicks (a handle is not
             an opener); the chip's body keeps the window toggle, and the
             window each chip opens rides the same offset live — see
             `--trail-shift` in `.dock-window--creation`. Layout never moves:
             `translate` paints the chip off its flow seat, so the grid
             equalisation, gaps and section tracks underneath are untouched.
             Desktop-only: mobile hides the grips (the mobile block below) and
             `trailShiftOf` reads 0 there. ── -->
        <div class="create-row">
        <!-- ⭐ TWO HALVES ROUND THE HUB ON A PHONE (2026-11-03, user ask: "the
             buttons on the bottom nav bar … make sure they're properly
             arranged, distributed evenly and with the big round upload one
             being centered"). The phone row is BUGS · POST | ◉ | SCHEMAS ·
             LABELS: each half spreads its two chips evenly over equal runs
             and the hub stands between them on the screen's centre line
             (the ≤600px block). Everywhere else both halves are `display:
             contents` — no box — so the desktop row, its gaps and the
             slider's measurements are untouched. -->
        <div class="create-half create-half--l">
        <!-- The BUGS chip's PHONE seat (2026-11-03 — it stood butted to the
             chat head in `.nav-looks` from 2026-11-02, a 26px half-cell that
             read as a chip missing its lower edge; it is an ordinary creation
             chip in the row now). No ref (`setChip`): the desktop chip holds
             `bugs`, and `measureChips` finds this one by its class. -->
        <q-btn data-obs="footer.bugs" v-if="windows.isMobile" unelevated class="nav-btn create-btn create-btn--bugs create-btn--bugs-phone" :class="{ 'is-active': creationExpanded.bugs }" :style="chipStyle('bugs')" @click="$emit('open-bugs')">
          <q-icon :name="ROACH" size="17px" class="create-btn__roach" />
          <q-tooltip>{{ $t('shell.footer.bugsShort') }}</q-tooltip>
        </q-btn>
        <!-- its phone seat, no ref, as the BUGS chip's -->
        <div v-if="windows.isMobile" class="nav-settings" :style="chipStyle('settings')"><SettingsButton /></div>
        <q-btn data-obs="footer.maker" unelevated class="nav-btn create-btn create-btn--maker" :class="{ 'is-active': creationExpanded.maker }" :ref="setChip('maker')" :style="chipStyle('maker')" @click="$emit('open-maker')">
          <span class="nav-btn__grip" @pointerdown="startChipDrag('maker', $event)" @click.stop>
            <q-icon name="drag_indicator" size="15px" />
          </span>
          <span class="nav-btn__grip-rule" />
          <!-- ⭐ 2026-10-12 (user ask: "for the post one use the post icon
               we use on the post cards") — `sym_o_post`, kinds.js's posts
               mark, where `add_circle_outline` stood. -->
          <q-icon name="sym_o_post" size="17px" />
          <span class="nav-btn__label">{{ $t('shell.footer.post') }}</span>
          <q-tooltip>{{ $t('shell.footer.postTitle') }}</q-tooltip>
        </q-btn>
        </div>
        <!-- On a PHONE the hub stands IN this row (see `.nav-hub--row`
             below), between the two halves — the screen's centre since
             2026-11-03 (between SCHEMAS and LABELS before). -->
        <NavHub
          v-if="windows.isMobile"
          class="nav-hub--row"
          :style="chipStyle('hub')"
          seat="row"
          :lit="creationExpanded.capture"
          @open-capture="$emit('open-capture', $event)"
          @open-uploader="$emit('open-uploader')"
        />
        <div class="create-half create-half--r">
        <!-- ⭐ 2026-09-21 PM6 — SCHEMAS (user ask: "the section on the footer nav
             bar that reads 'skeletons' and is painted yellow corresponds to
             SCHEMA creation. Please rename the section as such ('SCHEMAS'),
             rebrand it internally and keep its yellow coloring and icon"). The
             word, the tooltip, the chip key (`schemaBuilder` — `skeletonBuilder`
             until this day; windows.js reads a trail offset saved under the old
             key once), the dials (`--schemas-*`), the store, the dock file and
             the `.schema-dock` root all renamed together. Yellow-10 + `schema`
             stay: they are the SCHEMA's. What LEFT this family is the populated
             skeleton — brown-7 + `sym_o_mitre` in kinds.js, the same sitting.
             The chain codes did not move: OPEN_BUILDER / CLOSE_BUILDER and the
             SKELETON_BUILDER leaf name stops already written on every trail. -->
        <q-btn data-obs="footer.schema-builder" unelevated class="nav-btn create-btn create-btn--schemaBuilder" :class="{ 'is-active': creationExpanded.schemaBuilder }" :ref="setChip('schemaBuilder')" :style="chipStyle('schemaBuilder')" @click="$emit('open-schema-builder')">
          <span class="nav-btn__grip" @pointerdown="startChipDrag('schemaBuilder', $event)" @click.stop>
            <q-icon name="drag_indicator" size="15px" />
          </span>
          <span class="nav-btn__grip-rule" />
          <q-icon name="schema" size="17px" />
          <span class="nav-btn__label">{{ $t('shell.footer.schemas') }}</span>
          <q-tooltip>{{ $t('shell.footer.schemasTitle') }}</q-tooltip>
        </q-btn>
        <q-btn data-obs="footer.label-maker" unelevated class="nav-btn create-btn create-btn--labelMaker" :class="{ 'is-active': creationExpanded.labelMaker }" :ref="setChip('labelMaker')" :style="chipStyle('labelMaker')" @click="$emit('open-label-maker')">
          <span class="nav-btn__grip" @pointerdown="startChipDrag('labelMaker', $event)" @click.stop>
            <q-icon name="drag_indicator" size="15px" />
          </span>
          <span class="nav-btn__grip-rule" />
          <q-icon name="label" size="17px" />
          <span class="nav-btn__label">{{ $t('shell.footer.labels') }}</span>
          <q-tooltip>{{ $t('shell.footer.labelsTitle') }}</q-tooltip>
        </q-btn>
        <!-- ⭐ THE UPLOADS CHIP IS GONE (2026-10-11, user ask: "for the
             classic upload, we just want to embed it into this new control
             and take the other button out of the footer nav bar"). The
             fourth creation chip since 2026-08-23 — `create-btn--uploader`,
             teal word + rim, a slider chip with a grip — stood here; the
             NAV HUB's fourth petal opens the same window now, and the
             window itself is unchanged (it still parks as `minitab--uploader`
             below). Its chip rules are deleted from the style block; the
             slider's key list lost `uploader` (stores/windows.js). -->
        <!-- (On a PHONE the hub stood here between SCHEMAS and LABELS —
             POST · SCHEMAS · ◉ · LABELS — until 2026-11-03; it is the halves'
             centre now, above.) -->
        </div>
        </div>

        <!-- ── ORDER: THE FOUR CREATION CHIPS FIRST, THEN THE TWO
             WINDOW BUTTONS AT THE FAR RIGHT (2026-08-24, user ask:
             "re-arrange the buttons so that the messages and dashboard ones
             are sticking to the right end of the bar"). Chat led this cluster
             from the day the bar was built and dashboard was wedged beside it
             in 2026-08-10; both now sit AFTER the makers, so the row reads
             make · make · make · make | look · look, with the two
             window-openers hard against the bar's right end (or against
             the PINS STRIP's left edge — `.nav-right`'s `--pins-strip-w` reserve
             (`--stack-w` until 2026-09-03)
             since 2026-09-02; `.nav-right--railed`'s 42px was the pinned
             COLUMN's, gone with it).
             They are also the two chips with NO WORD — see their notes. ── -->

        <!-- ── THE LOOKERS' GROUP (2026-09-23) — chat + the tack's divider +
             the tack, wrapped so a PHONE can hold them in one grid cell: at
             ≤600px `.nav-right` is a three-column grid that CENTRES the four
             creation chips on the bar (user ask), and this group is its
             right-hand cell — chat alone there plus the PINS STRIP's 41px
             seat as padding (the tack does not render on a phone since the
             strip came back the same day). Everywhere else it is
             `display: contents` — no box, so the three stay `.nav-right`'s
             own flex items and the desktop row, its gaps and the slider's
             measurements are untouched. -->
        <div class="nav-looks">
<!-- ── NO SEARCH BUTTON SINCE 2026-08-23 (user ask: "remove the
             search button and its functionalities"). `GlobalSearch.vue` — the
             magnifier chip plus the top-anchored dialog it opened over
             GET /api/search, Thread E's whole face since 2026-07-30 — is
             DELETED, not hidden, and this bar was its only mount. The
             ENDPOINT lives on: the side viewer's search board and
             `SlotPicker.vue` (the dashboard's slot picker) ride the same FULLTEXT shadow, so the ask took the face
             and left the spine. ── -->
        <!-- ⭐ THE CHAT CHIP IS A SLIDER CHIP AGAIN (2026-10-12, user ask:
             "decouple the chat window and add to it a drag button on the
             left so i can drag it around the footer nav bar"). The night
             before it was a cell FUSED into the identity section; it is
             back on the trail with the makers' grip, its window riding its
             offset (`--trail-shift`) like theirs.
             ⭐⭐ AND IT IS A STRIP NOW (2026-10-31, user ask: "making its
             style match the same as the pinned elements window … the same
             height as the pinned one … an inner bubble scroll but with
             profile pics of the most recent chats"). ChatStrip.vue is the
             pins strip's construction — full content row, brown-3
             verticals, the strip handle, the head glyph, the bubble of
             recent faces with their count chips — and still the slider's
             `chat` body (its root registers through `setChip`, its handle
             starts the same drag, its window centres on it). It left the
             four-chip ONE WIDTH (`EQUAL_CHIPS`): it is `--chat-strip-w`.
             The head keeps `.chat-btn`. On a phone it is the head alone,
             seated against the identity section (the ≤600px block). -->
        <!-- ⭐ (2026-12-08, T4) ChatStrip LEFT this group for `.nav-left`,
             glued to the identity section — see the note there. -->
        <!-- (The BUGS chip's PHONE seat stood here 2026-11-02 → 11-03, 26px
             and butted to the chat head; it is the creation row's first chip
             now — `.create-half--l`.) -->

        <!-- ── NO DIVIDER HERE ANYMORE (2026-08-24, user ask: "there are
             weird hairlines in between the buttons … make sure each button is
             separated individually and that they all hold the same style and
             then remove those hairlines"). TWO `.nav-divider`s stood inside
             this cluster — after chat and after dashboard — bracketing the
             dashboard button into "its OWN section" (2026-08-10's ask) back
             when the row was two single pebbles and a fused four-button slab
             and the lines were the only thing saying which was which. Both
             premises are gone: the group was dissolved into six identical
             chips, and the chips' own rims (side rims then; full frames
             since 2026-08-30) now state every edge. What
             was left was a full-bar-height brown-3 line cutting across the
             band and its cream margins between two of the six pairs and not
             the other three — a section marker with no sections to mark.
             `.nav-divider` survives for the TACK alone; see below. ── -->

        <!-- ── THE DASHBOARD CHIP LEFT THIS CLUSTER ON 2026-09-02 (user ask:
             "remove the draggable properties from the dashboard button and
             make the button occupy the whole height like the identity section
             on the left. Then, place the dashboards section on the right end
             of the footer nav bar") — it is the `.nav-end` cell after this
             cluster now, the identity section's mirror. Its record as a trail
             chip (2026-08-10 → 09-02: the grey looker, hairlined into "its own
             section" for a fortnight, glyph-only and chip-height since
             08-24, a slider chip with a grip since 08-30) is in git. ── -->

        <div v-if="showTack" class="nav-divider" />

        <!-- Pin tack — THE FALLBACK COPY (2026-08-02, user ask: the tack
             belongs INSIDE the pinned side bar, which now runs to the window
             floor over this bar and carries it in its own footer block —
             PinsDrawer.vue). It renders HERE only when that column is not
             standing, which today means MOBILE (≤600px, where both side
             widgets hide) or a closed pins panel — exactly the arrangement the
             burger has on the left end, where the drawer owns the chip while
             it stands. Never both at once.

             Same block either way: the `.tack-slot` is the pinned column
             (--dock-rail-w minus the hairline that stands in for its left
             border) and the tack itself is a 24px circle floating centred
             inside it, exactly like the parked chips float in their well. Flat
             inverted-brown chip, same skin as the drawer's Back button (NOT
             Quasar's push preset); its floating count badge shows how many
             pins you have. -->
        <div v-if="showTack" class="tack-slot">
          <q-btn data-obs="footer.pins"
            round unelevated no-caps
            class="tack-btn"
            :class="{ 'is-pinned': isCurrentPinned }"
            :disable="!pinnable"
            @click="onTackClick"
          >
            <q-icon name="push_pin" size="13px" :class="{ 'tack-filled': isCurrentPinned }" />
            <q-badge v-if="pinsCount > 0" floating color="amber-9" text-color="black"
              class="pins-count-badge">{{ pinsCount }}</q-badge>
            <q-tooltip>{{ pinnable ? (isCurrentPinned ? $t('shell.pins.unpinThis') : $t('shell.pins.pinThis')) : $t('shell.pins.nothingToPin') }}</q-tooltip>
          </q-btn>
        </div>
        </div>
      </div>

      <!-- ── ⭐ THE DASHBOARD BLOCK — the bar's RIGHT END (2026-09-02, user
           ask). The IDENTITY SECTION'S MIRROR: a fourth grid cell standing
           the bar's WHOLE content height, `--nav-dash-w` wide (42px, the
           rail-slot width), its `border-left` the closing hairline the pins
           strip stops against (`right: var(--nav-dash-w)` — the same
           never-covered bargain `.nav-left`'s `border-right` strikes with the
           stack strip). The button fills the cell: NO grip, NO hairline, NO
           `translate` — it left the trail's slider; a window that opens at
           the bar's end has nothing to ride. Coat = the bar's own
           `--plaque-coat` like the identity chip; the pressed state keeps
           the grey argument the chip carried (`--grey-4` face, `--grey-10`
           ink — the board's lines-and-well family). `sym_o_` = Material
           SYMBOLS (see the gotchas note on missing ligatures). ── -->
      <div class="nav-end">
        <q-btn data-obs="footer.dashboard"
          unelevated no-caps
          class="dashboard-btn"
          :class="{ 'is-active': dashboardExpanded }"
          :title="$t('shell.footer.dashboardTitle')"
          @click="toggleDashboard"
        >
          <q-icon name="sym_o_empty_dashboard" size="21px" />
        </q-btn>
      </div>
    </div>

    <!-- ── NO FLOOR BAND SINCE 2026-08-12 (user ask: "remove the brown
         frieze header from the top of the screen and also the one from the
         bottom of the screen, below the footer bar"). A FriezeBar in the
         crown strip's pale palette closed the window here from 2026-08-02,
         mounted INSIDE the q-footer so Quasar's page inset grew with it —
         which is why --nav-footer-h was `--nav-bar-h + --frieze-h` and is
         simply --nav-bar-h again now. The drawer and the pinned column each
         repeated the band across their own columns and dropped it with this
         one, so the floor is the bar's row edge to edge. ── -->
  </q-footer>

  <!-- ── There is NO `.nav-top-shadow` box here anymore (2026-08-02, user
       ask: "remove any effects or overlayers on top of the nav bar — its
       color differs from the left drawer color"). The bar and the drawer were
       the same `--brown-1` then; what made them read as different materials
       was everything CASTING onto the bar, and that box was one of them. The
       whole family is gone — see the `.nav-footer` z-index note in the style
       block for the one change that stops the rest. The pair STILL shares
       its tone: both left `--brown-1` for `--plaque-coat` on 2026-08-17 (user
       asks — the bar first, the drawer and the two right-edge widgets an hour
       later), so the observation that made this box go away holds exactly as
       written, one coat later. ── -->

  <!-- ── Minitab strip: the minimized maker/uploader/builders/chat park here
       as folder tabs standing ON the frieze footer band (2026-07-27). It
       lives OUTSIDE the q-footer for the reason the deleted
       `.nav-top-shadow` box did: the footer WAS a z-2600 stacking context
       and the band is opaque at 3000, so nothing inside the footer could
       ever paint over it — the strip is a lifted sibling instead, fixed at
       the bar's top edge with a z that clears the band AND the expanded
       docks (taskbar semantics: a parked tab stays clickable under an open
       window). The footer outranks the band now (3110), but the strip stays
       lifted: 3045 is what keeps it over every dock and under the drawer.
       The stack/pins side panels park to thin icon rails instead — pins a
       column on the right edge, the stack a chip strip inside this bar's
       left run since 2026-08-30 (StackPanel/PinsDrawer `is-parked`). ── -->
  <div class="minitab-strip">
    <TransitionGroup name="minitab-pop">
      <button data-obs="footer.minitab"
        v-for="t in parkedTabs"
        :key="t.key"
        type="button"
        class="minitab"
        :class="['minitab--' + t.key, { 'minitab--hub': t.key === 'capture' || t.key === 'uploader' }]"
        :style="minitabStyle(t.key)"
        :title="t.title"
        @click="t.restore"
      >
        <q-spinner v-if="t.busy" size="11px" color="primary" />
        <q-icon v-else :name="t.icon" size="12px" class="minitab__icon" />
        <span class="minitab__label">{{ t.label }}</span>
        <span v-if="t.meta" class="minitab__meta mono">{{ t.meta }}</span>
      </button>
    </TransitionGroup>
  </div>
</template>

<script>
import { defineComponent, ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { joinDoor } from 'src/utils/joinDoor'
import { useRoute } from 'vue-router'
import { useWindowsStore, TRAIL_CHIPS } from 'src/stores/windows'
import { trailGrabbed, trailEl, setTrailChip, startTrailDrag, startTrailDragLazy, initWallStretch, reconcileTrail as reconcileSlider, footerGrid, FOOTER_ROWS } from 'src/utils/trailSlider'
import { packRow, snapWidth } from 'src/utils/puzzleMagnets'
import { useMakerStore, draftLabel } from 'src/stores/maker'
import { useUploaderStore, uploadLabel } from 'src/stores/uploader'
import { useSchemaBuilderStore, builderLabel } from 'src/stores/schemaBuilder'
import { useLabelMakerStore } from 'src/stores/labelMaker'
import { useChatStore } from 'src/stores/chat'
import { useDashboardStore } from 'src/stores/dashboard'
import { useEventsStore } from 'src/stores/events'
import { useCaptureStore, captureLabel, MODE_META } from 'src/stores/capture'
import { useBugsStore, bugLabel } from 'src/stores/bugs'
import { useIdentityStore } from 'src/stores/identity'
import { ROACH } from 'src/utils/glyphs'
import { pinService } from 'src/services/pin.service'
import IdentityChip from 'src/components/identity/IdentityChip.vue'
import NavHub from './NavHub.vue'
import ChatStrip from 'src/components/chat/ChatStrip.vue'
import LabelQueueButton from 'src/components/labels/LabelQueueButton.vue'
import SettingsButton from 'src/components/settings/SettingsButton.vue'
import { installDockDrag } from 'src/utils/dockDrag'
import { installDockSize } from 'src/utils/dockSize'
import { installPuzzleSeams } from 'src/utils/puzzleSeams'
import { t, currentLocale } from 'src/i18n'

export default defineComponent({
  name: 'NavigationBar',
  components: { IdentityChip, NavHub, ChatStrip, SettingsButton, LabelQueueButton },
  emits: ['toggle-drawer', 'open-maker', 'open-uploader', 'open-capture', 'open-schema-builder', 'open-label-maker', 'open-bugs', 'pins-changed'],
  props: {
    // Increment to force a pin-state refresh from the parent (e.g. after the
    // PinsDrawer unpins something so the tack indicator updates).
    pinsRefreshKey: { type: Number, default: 0 },
    // Does the LEFT rail block belong to this bar right now? True only when
    // no drawer stands (MainLayout owns the call) — the drawer carries the
    // burger in its own footer block on these same pixels while it is there,
    // so exactly one of the two renders it at any moment.
    showBurger: { type: Boolean, default: false }
  },
  setup (props, { emit }) {
    const route = useRoute()
    const windows = useWindowsStore()
    const makerStore = useMakerStore()
    const uploaderStore = useUploaderStore()
    const captureStore = useCaptureStore()
    const bugsStore = useBugsStore()
    const identityStore = useIdentityStore()
    const schemaBuilderStore = useSchemaBuilderStore()
    const labelMakerStore = useLabelMakerStore()
    const chatStore = useChatStore()
    const dashboardStore = useDashboardStore()
    const events = useEventsStore()

    // ── NO ROUTE THE BAR GIVES WAY TO ANY MORE (2026-08-24, user ask: "make
    // the main public feed container be drawn behind the top navigation header
    // and the footer navigation bar"). `underlaid` — a `route.path === '/feed'`
    // computed feeding `.nav-footer--underlaid`, which dropped this bar to
    // z 2999 on desktop so the feed column's 3001 could paint over the plaque
    // — is DELETED, and with it the THIRD era of that mechanism (2026-08-02 →
    // 08-12, then 08-21 → today). The column still runs y=0 to the window
    // floor; what changed is which one wins where they cross, and the ask says
    // the chrome does. So the bar is the topmost fixed chrome at every width
    // and on every route again, which is the arrangement gotchas.md prefers on
    // its own merits: no page where a dock's or the drawer's drop shadow can
    // wash this plaque, and no special rule needed to keep the burger reachable
    // on a narrow window.

    // ── Chat window toggle (footer-button semantics) ─────────
    const chatExpanded = computed(() => chatStore.isOpen && !chatStore.isMinimized)
    const toggleChat = () => {
      if (joinDoor('chat.write')) return // a guest has no chat with people (free trial T6)
      if (!chatStore.isOpen) chatStore.open()
      else if (chatStore.isMinimized) chatStore.restore()
      else chatStore.close()
      // Surfacing the dock is SEEING the queue — the badge's coarse v1
      // semantics (every event kind lands in a chat surface or the polls
      // band one click away). Targeted per-event acks live in ChatDock.
      if (chatStore.isOpen && !chatStore.isMinimized && events.unreadCount > 0) {
        events.ackAll()
      }
    }
    // A FACE on the chat strip (2026-10-31): the window up on THAT
    // conversation — raised from shut or parked, switched if it stood on
    // another — and pressing the conversation already showing puts it down,
    // the head's toggle read per face. ChatDock loads whichever chat the
    // store names, so setting it is the whole pick.
    const openChatAt = (id) => {
      if (joinDoor('chat.write')) return
      if (chatExpanded.value && chatStore.activeChatId === id) { chatStore.close(); return }
      chatStore.setActive(id)
      if (!chatStore.isOpen) chatStore.open()
      else if (chatStore.isMinimized) chatStore.restore()
      else windows.focus('chat')
      if (events.unreadCount > 0) events.ackAll()
    }

    // ── Dashboard window toggle (2026-08-10) ─────────────────
    // Read STRAIGHT off its own store, the way chat is, because the panel
    // became a dock in its second pass: it rises from this bar with the other
    // creative windows and parks as a minitab on it, so the bar is one of the
    // two surfaces that own it and has no business being told about it from
    // above. (Its flyout pass took a `dashboardOpen` prop from MainLayout —
    // that prop and its `toggle-dashboard` emit are gone.) Same three-step
    // toggle the chat button has: closed → open, parked → restore, standing →
    // close.
    const dashboardExpanded = computed(() => dashboardStore.isOpen && !dashboardStore.isMinimized)

    // ── THE FOUR CREATION WINDOWS' STANDING STATE (2026-09-05, user ask:
    // "when a window is open, illuminate their borders … and the button's
    // icon") ────────────────────────────────────────────────────────────────
    // `isOpen && !isMinimized`, which is exactly what `chatExpanded` and
    // `dashboardExpanded` above have meant since those two chips got an
    // `is-active` — and the reason to keep that definition rather than a
    // bare `isOpen` is that a MINIMIZED window is already saying so, loudly,
    // with the parked tab standing on this very chip. Two signals for one
    // state would make the pair meaningless; as it is they hand off — the
    // chip glows while the window is up, the tab appears when it goes down.
    const creationExpanded = computed(() => ({
      maker: makerStore.isOpen && !makerStore.isMinimized,
      schemaBuilder: schemaBuilderStore.isOpen && !schemaBuilderStore.isMinimized,
      labelMaker: labelMakerStore.isOpen && !labelMakerStore.isMinimized,
      bugs: bugsStore.isOpen && !bugsStore.isMinimized,
      uploader: uploaderStore.isOpen && !uploaderStore.isMinimized,
      chat: chatExpanded.value, // the paint's pivot reads it (2026-12-21)
      // the hub's glyph lights while the capture window stands (its chip)
      capture: captureStore.isOpen && !captureStore.isMinimized
    }))
    const toggleDashboard = () => {
      if (!dashboardStore.isOpen) dashboardStore.open()
      else if (dashboardStore.isMinimized) dashboardStore.restore()
      else dashboardStore.close()
    }

    // ── THE TRAIL IS A SLIDER (2026-08-30) — the drag machinery ──────────
    // FIVE draggable chips (six until 2026-09-02, when the dashboard chip
    // became the bar's full-height end block) ⭐ AND THE TWO STRIPS since
    // 2026-09-26 (user ask: "on desktop mode, add them the '::' icon and make
    // them draggable across the footer bar, like the creation buttons
    // there"); state (one px offset each) lives in the windows store so the
    // docks can ride it. ⭐ The GEOMETRY — measuring, clamping every body
    // against every other and the two walls, reconciling — LEFT this
    // component for `utils/trailSlider.js` the same day: the strips are
    // mounted by MainLayout and carry their own grips, so the one drag has
    // three callers now and the walls are the two end cells alone (the
    // parked strips were the flanks until then). This bar still registers
    // its five chips (the `:ref`s below), styles each off its offset, and
    // owns the HOUSEKEEPING — when to reconcile (mount, resize, a parked
    // strip changing size) and the tab measurement that follows. See the
    // template note.
    const chipEls = {}
    const setChip = (key) => (inst) => {
      let el = inst ? (inst.$el || inst) : null
      // The hub's BODY on the slider is its mount (the arch + base, 3px wider
      // than the disc each side) — what a neighbour must not overlap.
      // (NavHub's template opens with a comment, so its `$el` is a fragment
      // anchor, not the div — read the component's own `rootEl`.)
      if (key === 'hub') el = inst && inst.rootEl ? inst.rootEl.querySelector('.nav-hub__mount') : null
      chipEls[key] = el
      setTrailChip(key, el)
    }
    // `translate`, not `transform`: it never collides with a transition class,
    // and it does not disturb the flex/grid layout the chips are seated in.
    // ⭐ ON A PHONE THE STYLE IS THE PIECE'S WIDTH (2026-12-08, T4): the
    // creation row is packed to the checker cell (`phoneFit`, below) and every
    // piece takes the width the packer gave it; the hub takes it as
    // `--hub-piece-w`, which its row seat turns into margins and a mount.
    const chipStyle = (key) => {
      if (windows.isMobile) {
        const w = phoneFit.value && phoneFit.value.widths[key]
        if (!w) return {}
        if (key === 'hub') return { '--hub-piece-w': `${w}px` }
        return { width: `${w}px`, minWidth: `${w}px`, flex: `0 0 ${w}px` }
      }
      return { translate: windows.trailShiftOf(key) + 'px 0' }
    }
    // The hub's bar seat centres itself with `translate: -50% 0`, so its
    // slider offset composes onto that instead of replacing it.
    const hubStyle = computed(() => ({ translate: `calc(-50% + ${windows.trailShiftOf('hub')}px) 0` }))

    // The grip's pointerdown → the shared slider (`utils/trailSlider.js`):
    // it captures the pointer on the grip, clamps the whole gesture once
    // against every other body and the two walls, writes the offset on each
    // move and persists on release. Kept as a named handler so the five
    // templates read as they always did.
    const startChipDrag = (key, e) => {
      // taking a button's grip selects it: the band's paint leans from it
      if (PAINT_INK[key]) paintPivot.value = key
      startTrailDrag(key, e)
    }
    // The queue piece has no grip: its face drags past a threshold.
    const startQueueDrag = (e) => { if (!windows.isMobile) startTrailDragLazy('queue', e) }
    const startSettingsDrag = (e) => { if (!windows.isMobile) startTrailDragLazy('settings', e) }
    // BUGS lost its grip too (2026-12-11): the same lazy face drag, and taking
    // it still selects it for the band's paint, as the grip did.
    const startBugsDrag = (e) => {
      if (windows.isMobile) return
      if (startTrailDragLazy('bugs', e) && PAINT_INK.bugs) paintPivot.value = 'bugs'
    }

    // The chat bubble's face drags the same way (2026-12-21; PinsDrawer has
    // the pins bubble's own).
    const startBubbleDrag = (e) => { if (!windows.isMobile) startTrailDragLazy('chat', e) }

    // Persisted offsets were measured against SOME OTHER layout — another
    // viewport width, another word gate, another strip width. The shared
    // module's `reconcileTrail` walks every body in visual order and shoves
    // any that landed out of bounds or into each other back to legality
    // (one pass off each wall); this bar decides WHEN — after mount, on
    // resize, and whenever a parked strip changes size — and re-measures
    // the tabs' seats afterwards.
    let reconcileTimer = null
    let stripObserver = null
    let idObserver = null
    // ── ⭐ THE RUN IS A WHOLE NUMBER OF CELLS (2026-12-08, mobile redesign
    // T4) ────────────────────────────────────────────────────────────────
    // allegue: the pieces must "fit exactly inside the footer, with puzzle
    // knobs and holes landing on the checker squares". The board is anchored
    // at the chat bubble's left edge (= the identity section's right,
    // `footerGrid().origin`) and the run from there to the dashboard block
    // must be whole cells, or the pins bubble's puzzle side would stand off
    // the grid. The sub-cell remainder goes to the DASHBOARD block (a square
    // section, no puzzle side): `--nav-fit-rem` on <html>, read by
    // `.nav-end`'s width and the parked pins strip's `right` (PinsDrawer).
    // Both layouts.
    let lastGridSig = ''
    const fitGrid = () => {
      const bar = document.querySelector('.nav-bar')
      if (!bar) return null
      const root = document.documentElement
      const grid = footerGrid()
      const dashW = parseFloat(getComputedStyle(root).getPropertyValue('--nav-dash-w')) || 42
      const L = bar.getBoundingClientRect().right - dashW - grid.origin
      const cells = Math.floor(L / grid.cell + 0.001)
      const rem = Math.max(0, L - cells * grid.cell)
      root.style.setProperty('--nav-fit-rem', `${Math.round(rem * 100) / 100}px`)
      // the anchor or the walls moved (a name landing in the identity
      // section, a font, a resize): the pieces settle on the new grid
      // (the chips' shared width too: a font landing re-equalises them, and
      // the right-aligned row's flow seats move under the offsets)
      const sig = `${grid.origin}|${grid.cell}|${cells}|${bar.style.getPropertyValue('--nav-chip-w')}`
      if (sig !== lastGridSig) {
        if (lastGridSig && !windows.isMobile) queueReconcile()
        lastGridSig = sig
      }
      fitPhone(grid, cells)
      return { ...grid, cells }
    }
    // ── THE PHONE ROW, PACKED (2026-12-08, T4 — "on the phone there's only
    // room for all the pieces together, so fit them across the bar"). Chat ·
    // BUGS · POST · ◉ · SCHEMAS · LABELS · pins, every joint interlocked by
    // one cell, wall to wall: the two bubbles and the hub are fixed (nine
    // cells each — `--strip-phone-w`, the hub's row seat), the four chips
    // share the rest evenly, the odd cells going to POST and SCHEMAS first
    // so the hub stays on the centre line. `utils/puzzleMagnets.js`
    // `packRow` does the arithmetic; `chipStyle` paints it.
    const phoneFit = ref(null)
    // The labeling queue's piece, in cells (2026-12-10): a puzzle column
    // each side + its 20px seat. `--nav-queue-cells` in CSS says the same.
    // On a phone the queue has no piece; the gear's is as wide as its was.
    const GEAR_CELLS = 6 // the phone piece: glyph seat only
    const PHONE_ROW = ['bugs', 'settings', 'maker', 'hub', 'schemaBuilder', 'labelMaker']
    const fitPhone = (grid, cells) => {
      if (!windows.isMobile) { phoneFit.value = null; return }
      const c = grid.cell
      const strip = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--strip-phone-w')) || 9 * c
      const side = snapWidth(strip, c)
      const J = { l: 'jig', r: 'jig' }
      const fit = packRow({
        keys: PHONE_ROW,
        widths: { hub: 9 * c, settings: GEAR_CELLS * c }, // nine 6px cells (2026-12-10)
        flex: ['bugs', 'maker', 'schemaBuilder', 'labelMaker'],
        order: ['maker', 'schemaBuilder', 'bugs', 'labelMaker'],
        // the bubbles stand one cell INTO the end sections (2026-12-10)
        from: side - c,
        to: cells * c - side + c,
        cell: c,
        edges: Object.fromEntries(PHONE_ROW.map((k) => [k, J])),
        wallEdges: { l: 'jig', r: 'jig' }
      })
      const next = { widths: fit.widths, cell: c, cells }
      if (JSON.stringify(next) === JSON.stringify(phoneFit.value)) return
      phoneFit.value = next
      // the row re-lays out under the new widths: the tabs' seats and the
      // board's paint follow once it has
      nextTick(measureChips)
    }
    const reconcileTrail = () => {
      fitGrid()
      // ⚠ A PHONE HAS NO SLIDER, BUT IT STILL HAS TABS (2026-09-23). This
      // returned bare on mobile, which skipped the `measureChips()` at the
      // bottom — so after any resize or rotation the parked tabs kept the
      // chip boxes of the PREVIOUS layout (measured: a 1440 → 375 resize left
      // all four tabs at x ≈ 890–1260, off-screen). The chips move on a phone
      // whenever the viewport does (the creation row is CENTRED there), so
      // the tabs must be re-addressed even though nothing is reconciled
      // (the module itself returns bare on a phone).
      // ⚠ MEASURE AFTER THE FLUSH (2026-12-08, T4): the slider writes the
      // offsets into the store and Vue paints them on its next tick. A settle
      // that measured the pieces before an earlier one's offsets reached the
      // DOM read a stale `translate` against the new offsets and moved every
      // piece off the grid by the difference (a reload left the row ~0.6px
      // off its columns). So: settle on a flushed DOM, measure the seats on
      // a flushed DOM.
      nextTick(() => {
        reconcileSlider()
        nextTick(measureChips)
      })
    }
    const queueReconcile = () => {
      clearTimeout(reconcileTimer)
      reconcileTimer = setTimeout(reconcileTrail, 150)
    }

    // ── EACH PARKED TAB STANDS ON ITS OWN CHIP (2026-09-05, user ask: the
    // tabs "appear right on top of their respective buttons on the bottom
    // footer nav bar… match their respective button width… and transportate
    // with the button") ────────────────────────────────────────────────────
    //
    // The strip was a flex row anchored to the bar's right end, so a parked
    // tab's position said WHICH ORDER things were minimized in and nothing
    // about which button restores it. It is an absolute layer now and every
    // tab is addressed: left + width off its own chip, and the chip's own
    // `--trail-shift` re-applied so the pair moves as one object when the
    // trail is dragged.
    //
    // ⚠ THE MEASUREMENT SUBTRACTS THE SHIFT AND THE STYLE ADDS IT BACK.
    // `getBoundingClientRect()` reports the chip where it is PAINTED, which
    // already includes `translate`. Storing that and then translating the tab
    // by the same amount would double the offset — the tab would drift twice
    // as far as the chip and leave it behind, which is exactly the bug this
    // subtraction exists to prevent. What is stored is the chip's SEAT (where
    // it sits in the grid), and the shift is a live dial on top of it, so a
    // drag needs no re-measurement at all.
    const chipBoxes = ref({})
    // ⭐ ONE CHIP WIDTH (2026-10-12, user ask: "make all buttons have the
    // same width as the current widest one and add to them a little padding
    // on the sides"). The four slider chips (POST · SCHEMAS · LABELS · chat)
    // drop the shared measure, report their natural widths, and all take the
    // widest as `--nav-chip-w` on the bar. Only where the words show (≥1024px
    // — the CSS reads the dial there alone); runs ahead of every measure, so
    // the tabs and the slider see the equalised boxes.
    // ⭐ THREE since 2026-10-31: chat became the chat STRIP, a fixed
    // `--chat-strip-w` like the pins strip it now matches.
    // ⭐ FOUR since 2026-11-02: the BUGS chip takes the makers' width.
    // (BUGS left on 2026-12-10: word-less, it has its own dense 8-cell width)
    const EQUAL_CHIPS = ['maker', 'schemaBuilder', 'labelMaker']
    const equaliseChips = () => {
      const bar = document.querySelector('.nav-bar')
      if (!bar) return
      bar.style.removeProperty('--nav-chip-w')
      let widest = 0
      for (const k of EQUAL_CHIPS) {
        const el = chipEls[k]
        if (el && el.offsetWidth) widest = Math.max(widest, el.offsetWidth)
      }
      // whole checker cells (2026-12-08, T4): every piece's edges on the grid
      if (widest) bar.style.setProperty('--nav-chip-w', `${snapWidth(Math.ceil(widest), footerGrid().cell)}px`)
    }
    const measureChips = () => {
      equaliseChips()
      const fitted = fitGrid()
      const next = {}
      for (const k of TRAIL_CHIPS) {
        // the BUGS chip's phone seat carries no ref (see its template note)
        const el = chipEls[k] || (k === 'bugs' ? document.querySelector('.nav-bar .create-btn--bugs') : null)
        if (!el) continue
        const r = el.getBoundingClientRect()
        if (r.width > 0) next[k] = { left: r.left - windows.trailShiftOf(k), width: r.width }
      }
      // ⭐ EACH WINDOW CENTRES ON ITS BUTTON (2026-10-12, user ask: "make
      // sure windows all align centered to their button's center"). Every
      // chip publishes its SEAT's centre (`--seat-<key>`, offset excluded —
      // the dock adds its own `--trail-shift`); `.dock-window--creation`
      // reads it through `--dock-seat` (_components.scss).
      const root = document.documentElement.style
      for (const k of TRAIL_CHIPS) {
        const b = next[k]
        if (b && k !== 'hub') root.setProperty(`--seat-${k}`, `${b.left + b.width / 2}px`)
      }
      // The pins bubble (2026-12-21, its tiles are pink): mounted by
      // MainLayout, so read off the page, and only while parked — under a
      // hover-expanded panel its last seat stands.
      const pins = trailEl('pins')
      const pr = pins && pins.getBoundingClientRect()
      if (pr && pr.width > 0) next.pins = { left: pr.left - windows.trailShiftOf('pins'), width: pr.width }
      else if (chipBoxes.value.pins) next.pins = chipBoxes.value.pins
      // The dashboard is NOT a trail chip — it became the bar's full-height
      // end block on 2026-09-02 — so it has no ref and no shift. Its tab
      // stands on it all the same: same law, one query.
      const dash = document.querySelector('.nav-bar .dashboard-btn')
      if (dash) {
        const r = dash.getBoundingClientRect()
        if (r.width > 0) next.dashboard = { left: r.left, width: r.width }
      }
      // The identity section's tab (2026-11-03, the identity window's yellow
      // light) — its mirror at the bar's left end, the same one query.
      const seat = document.querySelector('.nav-bar .identity-slot')
      if (seat) {
        const r = seat.getBoundingClientRect()
        if (r.width > 0) next.identity = { left: r.left, width: r.width }
      }
      // ⭐ THE HUB'S FLANKS (2026-10-11): two windows park with NO chip of
      // their own now — the capture window never had one, the uploader's
      // left the bar — so their tabs seat on the hub's two sides, the way a
      // chip's tab seats on its chip: CAPTURE on the left flank, UPLOADER on
      // the right (the petals' own order, camera-side and upload-side). The
      // seats are virtual boxes derived from the hub's measured rect, so
      // they follow it between its desktop and phone seats.
      //
      // ⭐ ON TOP OF THE MOUNT (2026-10-11 eve, user ask: "for the tab when
      // minimized, make the tab be on top of the button container, with a
      // rounded appearance too"). The flanks are gone: the two tabs stand on
      // the hub's cream arch (NavHub.vue `.nav-hub__mount`) as PILLS, the
      // box carrying `hub` + `rise` (how far the arch's top stands over the
      // bar's top edge, where the strip's floor is). `minitabStyle` centres
      // whichever of the two are parked on the arch's axis.
      const mount = document.querySelector('.nav-bar .nav-hub__mount')
      const bar = document.querySelector('.nav-bar')
      if (mount && bar) {
        const r = mount.getBoundingClientRect()
        if (r.width > 0) {
          const w = windows.isMobile ? 30 : 72
          // The seat, not the painted box: the hub's slider offset is
          // subtracted here and re-applied by `minitabStyle` (the chips' law).
          const box = { hub: true, centre: r.left + r.width / 2 - windows.trailShiftOf('hub'), rise: bar.getBoundingClientRect().top - r.top, width: w }
          next.capture = box
          next.uploader = box
          root.setProperty('--seat-hub', `${box.centre}px`)
        }
      }
      chipBoxes.value = next
      // The band's own box (its padding box — `.nav-bar::before` lays out
      // against it), the frame `bandPaint` draws in.
      if (bar) {
        const br = bar.getBoundingClientRect()
        // the interior = the band's box less its two rules; one square = a quarter of it
        const h = parseFloat(getComputedStyle(bar, '::before').height) - 2
        // `origin` = the board's phase (2026-12-08, T4): the puzzle grid's
        // anchor, the chat bubble's left edge, band-relative
        const left = br.left + bar.clientLeft
        bandBox.value = { left, width: bar.clientWidth, h: h > 0 ? h : 25, origin: fitted ? fitted.origin - left : 0 }
      }
    }

    // ── THE BAND'S PAINT (2026-11-16) — the template note on
    // `.nav-band-paint` has the ask. The creation buttons and the tone each
    // one lends the open squares: its window's CONTRAST, the very ink its
    // rim and grip are drawn in (`--chip-rim`), so the paint and the chip
    // are one colour. The hub stands for the uploader + capture pair.
    // ⭐ A DARKER TONE (2026-11-16 eve, user ask: "use a darker tone for
    // all the tile coloring"): each contrast is mixed toward black by ONE
    // dial, `--nav-band-paint-shade` (retired 11-26, see below), so
    // the five families darken together and keep their hues.
    // ⭐ A LIGHTER TONE (2026-11-26, user ask: "make the … colored tiles be
    // all of a lighter tone of themselves. Choose a tone such that it
    // visually matches well the cream color of the other tiles"): the dial
    // turns the other way — each contrast is mixed toward THE CREAM SQUARES'
    // OWN COLOUR (`--nav-band-check-cream`), not toward white, by
    // `--nav-band-paint-tint`: every pastel carries the cream's warmth and
    // sits near its lightness, so the board reads as one set of tiles.
    // ⭐ THE BUTTONS' OWN INK (2026-12-10, user ask: "paint the colored
    // tiles the same tone as the font and icon of their respective button
    // colors"): the pastel dial is retired — each square wears its button's
    // WORD + GLYPH colour, the chip's `--chip-word` (Material 900: indigo /
    // yellow / red / brown -10) and the hub's `--hub-ink` (teal-10).
    const PAINT_INK = {
      maker: 'var(--indigo-10)',
      schemaBuilder: 'var(--yellow-10)',
      labelMaker: 'var(--red-10)',
      bugs: 'var(--brown-10)',
      hub: 'var(--teal-10)',
      // ⭐ 2026-12-21 (user ask: "make them render purple and pink tiles too"):
      // the two bubbles' own inks, `--chip-word` on each strip
      chat: 'var(--deep-purple-9)',
      pins: 'var(--pink-9)'
    }
    const bandBox = ref(null)
    // The LATEST SELECTED button — the peak every diagonal leans from. Set
    // when a button's window comes up (a click, a restore) and when its grip
    // is taken; POST until the first selection.
    const paintPivot = ref('maker')
    watch(creationExpanded, (now, before) => {
      const lit = (k) => (k === 'hub' ? now.capture || now.uploader : now[k])
      const was = (k) => (k === 'hub' ? before && (before.capture || before.uploader) : before && before[k])
      for (const k of Object.keys(PAINT_INK)) if (lit(k) && !was(k)) paintPivot.value = k
    })
    // …and whichever piece is taken in the hand (the bubbles too, 2026-12-21)
    watch(trailGrabbed, (k) => { if (k && PAINT_INK[k]) paintPivot.value = k })
    // ⭐ WHOLE SQUARES ONLY (2026-11-16 PM, user ask: "we do not want
    // squares that are half one color and half another … even if you modify
    // the diagonal a little and it looks 'curvated'"). The paint is not a
    // pair of triangles any more: it is ONE RECT PER OPEN SQUARE of the
    // checker, and each square takes ONE colour, decided by where its CENTRE
    // falls — so the diagonal becomes a staircase on the board's own grid.
    // The grid is the tile's: square side = interior / FOOTER_ROWS (5 since
    // 2026-12-10; the tile is 2 × 5
    // and `background-size: auto 100%`), phase 0 at the band's left edge and
    // the interior's top row; the open squares are where (col + row) is even
    // (the tile's cream path starts at `M1 0`). Each rect is inflated by
    // `BLEED` into its four cream neighbours, which the checker covers: the
    // tile's `crispEdges` snaps the 6.25px squares to whole pixels, and the
    // bleed keeps that snapping from ever uncovering a sliver of the layer
    // under an open square.
    // ⚠ THAT WAS NOT ENOUGH — ⭐ ONE DRAWING (2026-11-16 eve, user report:
    // "the tiles are half-painted horizontally now"). Two drawings can't be
    // kept in register: the browser rasterises the checker's 25px TILE and
    // snaps it to whole DEVICE pixels, so at any zoom / display scale where
    // 25px isn't a whole number of device pixels (110%, 125%, 150%…) each
    // tile repeats a fraction off and the board drifts against these rects
    // tile after tile — half paint, half cream. At 1× it is exact, which is
    // why the 1× witness passed. So while the paint stands, THIS svg draws
    // the CREAM squares too (`cream`, with their grey hairline — the tile's
    // `$nav-band-check-cream` / `-line` as `--nav-band-check-cream` /
    // `-line`), from the same coordinates, and `.nav-bar--painted` drops the
    // checker's image (its two rules stay). One grid, one rasteriser: no
    // drift at any scale, and no bleed needed.
    const BLEED = 0
    const bandPaint = computed(() => {
      const band = bandBox.value
      if (!band || !band.width) return null
      // Every measured button, where it is PAINTED: seat + live offset
      // (`trailShiftOf` is reactive, so a drag repaints with no re-measure).
      const chips = Object.keys(PAINT_INK)
        .filter((k) => chipBoxes.value[k] && chipBoxes.value[k].width)
        .map((k) => {
          const b = chipBoxes.value[k]
          const l = b.left + windows.trailShiftOf(k) - band.left
          return { key: k, l, r: l + b.width, fill: PAINT_INK[k] }
        })
        .sort((a, b) => a.l - b.l)
      if (!chips.length) return null
      const W = band.width
      const H = band.h
      const s = H / FOOTER_ROWS
      let p = chips.findIndex((c) => c.key === paintPivot.value)
      if (p < 0) p = 0
      const last = chips.length - 1
      // The one colour of the point (x, y): a button's own, the outer runs'
      // edge buttons', or — in a gap — the side of the gap's diagonal it is
      // on. The diagonal runs from the TOP of the near button's facing edge
      // (nearer the pivot) to the BOTTOM of the far one's: a point whose
      // fraction across the gap (from the near edge) is under its fraction
      // down the lane is under the diagonal → the near button's colour.
      const inkAt = (x, y) => {
        if (x < chips[0].l) return chips[0].fill
        if (x >= chips[last].r) return chips[last].fill
        for (let i = 0; i <= last; i++) {
          const c = chips[i]
          if (x < c.r) return c.fill
          const next = chips[i + 1]
          if (next && x < next.l) {
            const nearIsRight = i + 1 <= p
            const nx = nearIsRight ? next.l : c.r
            const fx = nearIsRight ? c.r : next.l
            const t = (x - nx) / (fx - nx)
            return t < y / H ? (nearIsRight ? next.fill : c.fill) : (nearIsRight ? c.fill : next.fill)
          }
        }
        return chips[last].fill
      }
      // ⭐ SOLID TILES (2026-12-21, user ask: "make their color solid and be
      // the same as the color of the icons and the text of the buttons
      // instead of this lighter tone. also remove the weird bright line below
      // each square. instead add around every square a very subtle border so
      // they look like tiles, but not only on one side"): the cream VENEER,
      // the ink frames and the bottom-edge GLAZE (11-26 → 12-10) are gone —
      // a square is its button's ink, flat, and one path draws the same thin
      // line (`--nav-band-tile-edge`) INSIDE all four of its sides (inset
      // half its 0.5px stroke, so no line lies in the open square next door).
      let edge = ''
      let cream = ''
      const cells = []
      // ⭐ THE BOARD'S PHASE IS THE PUZZLE GRID'S (2026-12-08, T4): column 0
      // starts at `band.origin` (the chat bubble's left edge), not at the
      // band's own left, so every piece's teeth and notches — cut in whole
      // cells from that same anchor — land on these squares. Columns run
      // from the first one reaching the band's left edge.
      const o = band.origin || 0
      const k0 = Math.floor(-o / s)
      const k1 = Math.ceil((W - o) / s)
      for (let row = 0; row < FOOTER_ROWS; row++) {
        for (let col = k0; col < k1; col++) {
          const x = o + col * s
          if (((col + row) % 2 + 2) % 2 === 0) {
            cells.push({ k: `${col}:${row}`, x: x - BLEED, y: row * s - BLEED, s: s + 2 * BLEED, fill: inkAt(x + s / 2, row * s + s / 2) })
          } else {
            cream += `M${x} ${row * s}h${s}v${s}h${-s}z`
          }
          edge += `M${x + 0.25} ${row * s + 0.25}h${s - 0.5}v${s - 0.5}h${0.5 - s}z`
          // ⭐ THE CREAM SQUARES ARE BACK (2026-12-21, user ask: "i don't
          // like the transparent tiles anymore; they generate a lot of
          // visual noise … the same cream color as the footer bar lips, but
          // also put them the subtle tile border"): the other parity, open
          // since 12-10, is filled in the lips' own `--plaque-flat` and
          // wears the same edge — one kind of tile, two families of colour.
        }
      }
      return { w: W, h: H, cells, cream, edge }
    })

    // The flare span, in JS as well as in CSS, because the tab's BOX is inset
    // by it at both ends: the sweep hangs outside the box and the ask was
    // that the whole handle match the button, not the box inside its sweeps.
    // See `--minitab-flare` for why 7px and not the media bar's 9.
    const MINITAB_FLARE = 7
    // ⭐ THE BODY'S FLOOR IS THE TAB'S OWN CONTENT (2026-09-23, user ask: on
    // mobile, "make sure their respective attached minimized tabs match
    // their width properly"). It was a flat 24px, which only ever bit on a
    // PHONE: a 28px chip wanted a 14px body, got 24, and every tab spanned
    // 38px over its 28px chip — overhanging it by 10px on the right and
    // overlapping its neighbour's tab by 6. The creation chips are 33px on a
    // phone now (the ≤600px block), so their bodies come out at 19px with no
    // floor involved; the floor drops to what a glyph-only tab needs — 2px
    // rims + the 12px glyph — and when it DOES bite (chat's 28px chip) the
    // body CENTRES on its chip instead of hanging off one side.
    const MINITAB_MIN_BODY = 16
    const minitabStyle = (key) => {
      const b = chipBoxes.value[key]
      // Un-measured (the first paint, or a chip the viewport has hidden):
      // the tab keeps its place in the strip's flow fallback instead of
      // jumping to x=0. `visibility`, not `display`, so it still measures.
      if (!b) return { position: 'relative', visibility: 'hidden' }
      if (b.hub) {
        // The pills sit side by side on the arch's axis, capture left and
        // uploader right (the petals' order), 3px apart and 2px over the
        // arch's crown; one alone stands centred on it.
        const seated = parkedTabs.value.filter((t) => t.key === 'capture' || t.key === 'uploader')
        const i = seated.findIndex((t) => t.key === key)
        const gap = 3
        const span = seated.length * b.width + (seated.length - 1) * gap
        return {
          left: `${b.centre - span / 2 + Math.max(i, 0) * (b.width + gap)}px`,
          width: `${b.width}px`,
          bottom: `${Math.round(b.rise) + 2}px`,
          translate: `${windows.trailShiftOf('hub')}px 0`
        }
      }
      const width = Math.max(b.width - MINITAB_FLARE * 2, MINITAB_MIN_BODY)
      return {
        // `(chip − body) / 2` IS the flare whenever the floor doesn't bite.
        left: `${b.left + (b.width - width) / 2}px`,
        width: `${width}px`,
        translate: `${windows.trailShiftOf(key)}px 0`
      }
    }

    // ── PIN state ────────────────────────────────────────────
    // Parse the current route to determine what (if anything) is pinnable.
    // /nodes/:id, /nodes/:id/edit, /posts/:id, /labels/:id, /skeletons/:id
    const currentPinTarget = computed(() => {
      const m = route.path.match(/^\/(nodes|posts|labels|skeletons)\/(\d+)(?:\/|$)/)
      if (!m) return null
      let type = m[1].slice(0, -1) // strip trailing 's' → node/post/label/skeleton
      if (type === 'post') type = 'skeleton' // posts ARE skeletons (C1 migration)
      return { targetType: type, targetId: parseInt(m[2]) }
    })
    const pinnable = computed(() => !!currentPinTarget.value)
    const isCurrentPinned = ref(false)
    const pinsCount = ref(0)

    const refreshPinState = async () => {
      try {
        const list = await pinService.list()
        if (list.success) pinsCount.value = list.pins.length
        if (currentPinTarget.value) {
          const t = currentPinTarget.value
          const r = await pinService.check(t.targetType, t.targetId)
          isCurrentPinned.value = !!(r.success && r.pinned)
        } else {
          isCurrentPinned.value = false
        }
      } catch (_) { /* unauthenticated or backend down — ignore */ }
    }

    const onTackClick = async () => {
      const t = currentPinTarget.value
      if (!t) return
      try {
        if (isCurrentPinned.value) {
          await pinService.unpin(t.targetType, t.targetId)
        } else {
          await pinService.pin(t.targetType, t.targetId)
        }
        await refreshPinState()
        // Let the pins window/rail reload — MainLayout routes this back
        // down as PinsDrawer's refresh-key.
        emit('pins-changed')
      } catch (_) { /* ignore — surface via tooltip later */ }
    }

    onMounted(() => {
      initWallStretch() // the bubbles' stretched widths (2026-12-10), before anything measures
      // Every footer button's window drags by its head bar (2026-10-12).
      installDockDrag()
      installDockSize()
      // Both bars' joints part on a click (2026-12-09, utils/puzzleSeams.js).
      installPuzzleSeams()
      // The words set in a web font: equalise again once it has landed, or
      // the shared width is the fallback face's (2026-10-12).
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => measureChips())
      refreshPinState()
      // The slider's housekeeping: re-clamp restored offsets once the bar
      // (and the two strips flanking the trail) have painted, again on
      // every resize, and again whenever a PARKED strip changes size (both
      // are fixed `--stack-w` since 2026-09-02, so this fires only when the
      // dial moves; the is-parked guard keeps a hover-EXPANDED panel, a
      // transient, from shoving chips around).
      window.addEventListener('resize', queueReconcile)
      // the pieces are as wide as their words: another language, another measure
      watch(currentLocale, () => { nextTick(reconcileTrail) })
      // Two measurements, not one: the first is for the fonts and the grid
      // settling, the second rides `reconcileTrail`'s own 400ms wait for the
      // flanking strips. A tab that appears later needs no third — the chips
      // are always mounted, so `chipBoxes` is warm before anything parks.
      nextTick(measureChips)
      setTimeout(measureChips, 400)
      setTimeout(reconcileTrail, 400)
      if (window.ResizeObserver) {
        setTimeout(() => {
          const strips = [...document.querySelectorAll('.pins-window, .nav-bar .chat-strip')]
          if (strips.length) {
            stripObserver = new ResizeObserver((entries) => {
              if (!entries.some((e) => e.target.matches('.is-parked, .chat-strip'))) return
              measureChips() // a stretched bubble repaints its tiles as it grows (2026-12-21)
              queueReconcile()
            })
            strips.forEach((el) => stripObserver.observe(el))
          }
          // the identity section sizes to its name on a desktop: the board's
          // anchor moves with it (2026-12-08, T4)
          const id = document.querySelector('.nav-bar .identity-slot')
          if (id) {
            idObserver = new ResizeObserver(() => queueReconcile())
            idObserver.observe(id)
          }
        }, 600)
      }
    })
    onBeforeUnmount(() => {
      window.removeEventListener('resize', queueReconcile)
      if (stripObserver) stripObserver.disconnect()
      if (idObserver) idObserver.disconnect()
      clearTimeout(reconcileTimer)
    })
    // Re-check whenever the route changes (so the tack reflects the new page).
    watch(() => route.path, refreshPinState)
    // Re-check when parent signals a pin-list mutation (e.g. unpin from drawer).
    watch(() => props.pinsRefreshKey, refreshPinState)

    // ── The bar carries NO identity actions since 2026-08-02: profile and
    // logout both moved into the left drawer, whose own profile block states
    // the acting identity (and wears a mask chip while acting as an
    // alter-ego). The whole navigation section — back/forward, checkpoints,
    // the step + current-title readout — went with them; navStore is not
    // read here anymore. ──

    // ── Pins/stack windows live in the windows store and have NO footer
    // button anymore — both ride this bar's trail as strips (stack at the
    // left run since 2026-08-30, pins at the right run beside the dashboard
    // block since 2026-09-02) and are reached through them. ──

    // (`minitabRight` lived here until 2026-09-05 — `10px + footerPanelInset`,
    // the right-anchored flow's own offset. The strip is a full-width
    // absolute layer now and every tab is addressed to its chip, so there is
    // no strip end to hug and no side-widget inset to clear: a tab cannot
    // collide with the pins strip because the CHIP it stands on cannot, and
    // keeping the chips off that strip is the slider's clamp's job already —
    // `utils/trailSlider.js` since 2026-09-26, when the strip became a body
    // of the slider rather than its wall.)

    // ── Minitab strip — one folder tab per minimized dock. Only the maker
    // and uploader park here; the stack/pins side panels narrow into
    // parked icon columns on the right edge instead. ──
    const parkedTabs = computed(() => {
      const tabs = []
      if (makerStore.isOpen && makerStore.isMinimized) {
        tabs.push({
          key: 'maker',
          icon: 'edit_note',
          label: draftLabel(makerStore.activeDraft),
          meta: makerStore.draftCount > 1 ? `+${makerStore.draftCount - 1}` : '',
          busy: false,
          title: t('shell.restore.maker'),
          restore: () => makerStore.restore()
        })
      }
      if (schemaBuilderStore.isOpen && schemaBuilderStore.isMinimized) {
        tabs.push({
          key: 'schemaBuilder',
          icon: 'schema',
          label: builderLabel(schemaBuilderStore.activeDraft),
          meta: schemaBuilderStore.draftCount > 1 ? `+${schemaBuilderStore.draftCount - 1}` : '',
          busy: false,
          title: t('shell.restore.schemaBuilder'),
          restore: () => schemaBuilderStore.restore()
        })
      }
      if (labelMakerStore.isOpen && labelMakerStore.isMinimized) {
        tabs.push({
          key: 'labelMaker',
          icon: 'label',
          label: labelMakerStore.selected?.name || t('shell.tab.labels'),
          meta: '',
          busy: false,
          title: t('shell.restore.labelMaker'),
          restore: () => labelMakerStore.restore()
        })
      }
      if (bugsStore.isOpen && bugsStore.isMinimized) {
        tabs.push({
          key: 'bugs',
          icon: ROACH,
          label: bugLabel(bugsStore),
          meta: '',
          busy: bugsStore.draft.shots.some(x => x.busy),
          title: t('shell.restore.bugs'),
          restore: () => bugsStore.restore()
        })
      }
      if (uploaderStore.isOpen && uploaderStore.isMinimized) {
        tabs.push({
          key: 'uploader',
          icon: 'upload',
          label: uploadLabel(uploaderStore.activeUpload),
          meta: uploaderStore.uploadCount > 1 ? `+${uploaderStore.uploadCount - 1}` : '',
          busy: uploaderStore.busyCount > 0,
          title: t('shell.restore.uploader'),
          restore: () => uploaderStore.restore()
        })
      }
      if (captureStore.isOpen && captureStore.isMinimized) {
        tabs.push({
          key: 'capture',
          icon: MODE_META[captureStore.mode]?.icon || 'adjust',
          label: captureLabel(captureStore),
          meta: '',
          busy: false,
          title: t('shell.restore.capture'),
          restore: () => captureStore.restore()
        })
      }
      if (chatStore.isOpen && chatStore.isMinimized) {
        tabs.push({
          key: 'chat',
          icon: 'forum',
          label: t('shell.tab.chats'),
          meta: '',
          busy: false,
          title: t('shell.restore.chat'),
          restore: () => chatStore.restore()
        })
      }
      // The dashboard panel parks HERE (2026-08-10, user ask: "for the
      // dashboard, make it a tab on the bottom nav footer bar"). It costs one
      // entry and nothing else — the strip was already the parking lot for
      // every window that rises from this bar, and the panel joined those
      // windows in the same pass.
      if (dashboardStore.isOpen && dashboardStore.isMinimized) {
        tabs.push({
          key: 'dashboard',
          icon: 'sym_o_empty_dashboard',
          label: t('shell.tab.dashboard'),
          meta: '',
          busy: false,
          title: t('shell.restore.dashboard'),
          restore: () => dashboardStore.restore()
        })
      }
      // The identity window parks on its section (2026-11-03 — it had a red
      // light alone until the three-lights ask).
      if (identityStore.isOpen && identityStore.isMinimized) {
        tabs.push({
          key: 'identity',
          icon: 'person',
          label: t('shell.tab.identity'),
          meta: '',
          busy: false,
          title: t('shell.restore.identity'),
          restore: () => identityStore.restore()
        })
      }
      return tabs
    })

    // ── Does the TACK belong to this bar right now? ──────────
    // Mirror of `showBurger` at the other end (which MainLayout owns): the
    // pins widget carries the tack in its EXPANDED HEADER while it stands
    // (in its rebuilt bar row until 2026-09-02, when its column became the
    // trail strip), so the bar renders one only when that widget is absent
    // — on mobile, where both strips hid until 2026-09-23, or if the panel is
    // ever closed. Exactly one of the two is on screen at any moment.
    // ⭐ NOT ON A PHONE ANY MORE (2026-09-23, user ask: the mobile pin section
    // should "match the style of the pin Bubble on desktop mode"): the pins
    // strip parks in the tack's own 41px seat there now, and its expanded
    // header carries the tack exactly as on the desktop — so the phone clause
    // left and the rule is the desktop's alone: a bar tack only while the
    // pins widget is closed.
    const showTack = computed(() => !windows.panels.pins?.open)

    return {
      pinnable,
      isCurrentPinned,
      pinsCount,
      onTackClick,
      showTack,
      minitabStyle,
      creationExpanded,
      chatExpanded,
      toggleChat,
      openChatAt,
      dashboardExpanded,
      toggleDashboard,
      events,
      parkedTabs,
      setChip,
      chipStyle,
      hubStyle,
      bandPaint,
      startChipDrag,
      startBubbleDrag,
      startQueueDrag,
      startSettingsDrag,
      startBugsDrag,
      // the hub's two seats pick by the store's 600px gate (NavHub.vue)
      windows,
      ROACH
    }
  }
})
</script>

<style lang="scss" scoped>
// All colors source from --ink, --paper, --aqua, etc. defined in _tokens.scss.
// The bar's plaque is `--plaque-coat` — a --light-cream sheet under a
// --grey-3 veil at 30%, shared with the left drawer and the two right-edge
// widgets since 2026-08-17. It was --brown-1 for a year (flat --grey-4 for one
// earlier ask the same day), and brown-1 is still the CREATION docks' coat, so
// the surface vocabulary this bar shares has changed hands: it reads with the
// fixed chrome now, not with the windows that rise from it. The minitabs
// parked on its top edge read as folder tabs attached to the bar by SHARING
// its face, and they no longer do — they keep --brown-1, so what says
// "attached" is the tab's border and its seat on the edge, not the material.
// The ONE section painted brown-4 instead is the pin-tack slot at the right
// end, and the top lip is --grey-6 — the bar's hardest line and the one piece
// of its brown frame that left with this pass.

.nav-footer {
  position: fixed !important;
  bottom: 0 !important;
  left: 0 !important;
  right: 0 !important;
  // ── THE BAR IS THE TOPMOST FIXED CHROME (2026-08-02) ──
  // It sat at 2600 for a year, under everything, and that ONE number is why
  // the bar never looked like the drawer it is painted the same colour as:
  // nothing OVERLAPS the bar's box (the drawer, the frieze band, the pins/
  // stack widgets and the creation docks all stop at `bottom:
  // var(--nav-footer-h)`, which is this bar's top edge) — but every one of
  // them casts a DROP SHADOW that spills across that line, and at z 2600 the
  // bar received all of it: the maker/uploader dock's `0 12px 38px` at 45%
  // black straight down its whole width, the drawer's `6px 0 22px` reaching
  // ~11px below its own bottom, the pins widget's `0 -10px 40px` reaching
  // ~10px. Three overlapping washes on an otherwise flat plaque (brown-1 then;
  // a --light-cream sheet under a --grey-3 veil since 2026-08-17 — the
  // argument is about ink cast ON the coat and holds at any tone, and holds
  // HARDER on a two-layer one: a drop shadow landing on the bar would read as
  // a third layer in a stack that already has two).
  //
  // Raising the bar above all of them is the whole fix, and it is safe
  // precisely BECAUSE nothing overlaps its box — the bar covers no panel, it
  // only stops being painted on. 3110 clears the side widgets (3100), the
  // drawer (3050 then — it is 3120 now and deliberately lies OVER this bar's
  // empty left end, see MainLayout), the minitab strip (3045), every dock (3010+), the feed
  // container (3001) and the frieze bands (3000).
  z-index: 3110;
  background: transparent !important;
  box-shadow: none !important;
}

// ── …EXCEPT ON /feed, WHERE THE FEED COLUMN STANDS ON IT AGAIN (2026-08-21,
// user ask: the container "drawn on top of the header and footer bars. From
// the very top to the very bottom") ──────────────────────────────────────
// THIRD ERA of this exception. It ran 2026-08-02 → 08-12 (the column grew to
// the window floor and this bar stepped to 2999 under the container's 3001),
// was retired on 08-12 when the ask reversed ("the container's lower edge
// starts drawing from the top edge of the footer"), and is back by the same
// mechanism it always used: the BAR gives way on this one route, the
// container never climbs. The reasoning has not aged — anything over this
// bar's 3110 is over EVERYTHING, and every right-half dock and flyout viewer
// (3010+) would open BEHIND the feed column on the very page they are most
// used on.
//
// The cost is the one it always had: on `/feed` a dock's or the drawer's
// drop shadow can wash this plaque again, and the container's own lateral
// cast now falls across it. The BURGER stays safe with no rule of its own:
// desktop-gated at the same 1024px as FeedPage's growth block, and below
// that the drawer is a closed overlay, this bar carries the burger at its
// left end, and the bar stays the topmost chrome (specs/gotchas.md).
//
// The media tabs rail makes the same move at the other edge — see
// `.media-tabs--underlaid` in MediaTabsBar.vue, born with this era: the
// container runs to y=0 now, not just to the floor.
//
// The minitab strip is not part of this: it is a lifted sibling OUTSIDE the
// footer (see its note below), so it keeps its own 3045 — parked tabs stay
// clickable over the column even when it is dragged wide (taskbar
// semantics).
// ⚠ THE RULE THAT STOOD HERE IS DELETED (2026-08-24, user ask: "make the main
// public feed container be drawn behind the top navigation header and the
// footer navigation bar"). It was
// `@media (min-width: 1024px) { .nav-footer--underlaid { z-index: 2999 } }` —
// the THIRD era of a step-down that let /feed's full-window column cross this
// plaque. The column is unchanged and still runs y=0 to the floor; the ask
// settles which one wins at the crossing, and it is the chrome. The doctrine
// the eras were negotiating is untouched and still the reason no one should
// simply raise the container instead: anything over this bar's 3110 is over
// every dock too, and the maker/chat/flyout windows (3010+) would open BEHIND
// the feed on the page they are most used on. LOWER THE BAR ON THE ROUTE or
// leave the container underneath — never raise the surface.

// ── Minitab strip — ON the frieze footer band itself (2026-07-27; it stood
// on the band's TOP edge from 2026-07-25, back when nothing inside the
// footer could out-paint the opaque z-3000 strip). A lifted FIXED sibling of
// the footer now (see the template comment), so it can: `bottom:
// var(--nav-footer-h)` seats every tab's bottom edge exactly on the bar's
// top edge — the band's own bottom — and the 26px tabs stand over the 27px
// band rather than floating a band-height above it. z 3045: over the band
// (3000), the feed container (3001) and every dock (3010+, so a parked tab
// stays clickable while another window is expanded — taskbar semantics),
// under the drawer (3120) and the side widgets (3100). `right` is bound
// inline (base 10px, shifted left by the pins-widget inset) so parked tabs
// clear that column.
// ⚠ IT IS AN ABSOLUTE LAYER SINCE 2026-09-05 (user ask: the tabs stand on
// their buttons), not a right-anchored flex row. Zero-height and full-width:
// every tab is `position: absolute; bottom: 0`, so the strip's own bottom
// edge — seated on the bar's top edge by `bottom: var(--nav-footer-h)` — is
// the line every tab's bottom edge lands on, exactly as before. What changed
// is the horizontal address, which is now the chip's (see `minitabStyle`).
// `display: flex` survives as the FALLBACK: an unmeasured tab is styled
// `position: relative` and falls back into this row rather than piling up at
// x=0, which is what the first paint and a hidden chip both look like.
.minitab-strip {
  position: fixed;
  bottom: var(--nav-footer-h);
  left: 0;
  right: 0;
  height: 0;
  // (2026-11-03: KEPT at 3045 when the flyouts rose over the bars to 3140+ —
  // windows.js `Z_TOP`. A parked tab is bar chrome, and a flyout dragged
  // onto the bar covers bar chrome by ask; the desktop hub's disc still
  // paints over this strip, and the docks' own band is still under it.)
  z-index: 3045;
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
  gap: 3px;
  padding-right: 10px;
  pointer-events: none; // a zero-height layer over the whole bar; the tabs re-arm
}

// ── THE PARKED TAB IS THE MEDIA RAIL'S TAB, TURNED OVER (2026-09-05, user
// ask: denser, and the rounded borders matching "the ones that show up on
// the top bar when a flyout window is minimized") ─────────────────────────
//
// `MediaTabsBar`'s `.media-tabs__tab` is the reference and this is that
// construction MIRRORED, because the two hang off opposite edges: a media tab
// is pulled DOWN out of the top rail, this one is pulled UP out of the footer
// bar. So every vertical term inverts — no BOTTOM border (it flows into the
// bar), radius on the TOP corners, flares at the BOTTOM two, pad above the
// writing instead of below it — and every horizontal term is identical.
//
// WHAT CAME ACROSS, term for term:
//  · **Content height, not a box.** It was a flat `height: 26px` with the row
//    centred in it, which spelled ~7px of dead face over the glyph and ~7px
//    under. The 12px glyph sets the line now, `line-height: 1` stops the
//    inherited leading padding it back out, and the only vertical space
//    declared is the 2px over the writing. Total 12 + 2 + rim = 16px against
//    the old 26 — which IS the "denser" of the ask, arrived at the same way
//    the media tab arrived at it on 2026-08-24 rather than by picking a
//    smaller number.
//  · **The rim doubled**, 1px → `--minitab-rim` (2px), matching the media
//    rail's `--media-tabs-rim`. A 2px edge is what lets the flare's arc read
//    as a drawn LINE turning a corner instead of a soft edge on paint.
//  · **The flares** — a concave fillet at each bottom corner, so the tab
//    SWEEPS into the bar instead of butting into it at a right angle. Radial
//    gradients, not borders: an inverted radius has no `border-radius`
//    spelling. Two extra stops draw the rim along the arc in the rim's own
//    tone, and the arc meets the tab's border where its tangent turns
//    vertical, so one continuous line runs bar → flare → tab.
//  · **The rounded corners** stay 9px, the media tab's own, now at the top.
//
// ⚠ THE FLARE IS 7px HERE, NOT THE MEDIA RAIL'S 9. That rail is a free flex
// row with 9px of side padding reserved for the outermost sweep and no width
// constraint on any tab. These tabs are PINNED to chips and inset by the
// flare at both ends (the ask was that the whole handle match the button, not
// the box inside its sweeps), so the span comes straight off the body: at 9px
// the narrowest chip on the bar — chat, measured 45px — is left a 27px body,
// which cannot hold a 12px glyph and its own padding. 7px leaves 31px and the
// sweep still reads. If a chip ever gets narrower than ~40px, this is the
// number that gives, not the padding.
.minitab {
  --minitab-flare: 7px;
  --minitab-rim: 2px;
  // The three dials every colorway below turns. Defaults are the bar's own
  // material, so a window with no colorway needs no rule at all.
  --mtab-face: var(--plaque-flat, #f8f2e4);
  --mtab-rim-ink: var(--grey-6, #9e9e9e);
  --mtab-ink: var(--grey-9, #424242);
  // ── THE TAB WEARS ITS WINDOW'S GLASS EDGE (2026-09-07 PM, user ask: "put
  // the glass border effect onto the tabs") — the footprint's sheet / lip /
  // rim (`.dock-window--creation`, `_components.scss`) on the tab's own
  // construction: the SHEET is the 2px rim the tab already had, recoloured
  // to its rim tone tinting the strong glass at 15% (`--mtab-rim-ink` is
  // the window's contrast on the four creation tabs, lime-4 on chat's,
  // grey-6 on the dashboard's — so each tab's glass carries its window);
  // `background-clip: padding-box` stops the face at the sheet so the
  // band shows through it; the LIP is 1px white-85% inside the top and both
  // sides as three one-sided inset shadows (safe here as on the chips —
  // nothing in a tab paints over its edge; the bottom is the seat on the
  // bar and gets none); the RIM is a 1px grey-9-30% ring outside, whose
  // bottom run lands under the bar (z 3110 over this strip's 3045).
  // ⚠ THE FLARES CARRY ALL THREE. Each concave flare is a radial gradient
  // that used to run transparent → rim → face; it runs transparent → RIM
  // hairline → SHEET → LIP → face now, at the same radii plus one pixel each
  // side, so the glass turns the corner down to the chip instead of stopping
  // at the tab's box. A flare is `--minitab-flare` + `--minitab-rim` wide
  // and `--minitab-flare` tall; the lip band at F..F+1 and the face beyond
  // still fit inside it.
  --mtab-edge: color-mix(in srgb, var(--mtab-rim-ink) 15%, var(--surface-glass-strong));
  --mtab-edge-lip: rgb(255 255 255 / 85%);
  --mtab-edge-rim: color-mix(in srgb, var(--grey-9) 30%, transparent);

  pointer-events: auto; // the strip above is a click-through layer
  position: absolute;
  bottom: 0;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-width: 0;
  padding: 2px 6px 0;
  line-height: 1;
  border: var(--minitab-rim) solid var(--mtab-edge);
  background-clip: padding-box;
  border-bottom: none; // it flows into the bar, so it has no bottom edge
  border-radius: 9px 9px 0 0;
  background: var(--mtab-face);
  color: var(--mtab-ink);
  cursor: pointer;
  // NO CAST (2026-08-02, user ask) — it wore `0 2px 8px` onto the frieze band
  // and that downward reach, at the bar's own top edge, is what made a parked
  // tab look like it hovers above the bar instead of being attached to it.
  box-shadow:
    inset 0 1px 0 0 var(--mtab-edge-lip),
    inset 1px 0 0 0 var(--mtab-edge-lip),
    inset -1px 0 0 0 var(--mtab-edge-lip),
    0 0 0 1px var(--mtab-edge-rim);
  transition: background 0.12s, padding-bottom 0.12s, transform 0.12s;

  // The media tab's two states, mirrored: hover REACHES further out of the
  // bar (spelled in the pad, since a content-tall box has no height to grow)
  // and lifts the veil; press dips back in onto a step darker. Direction is
  // the same on both edges — lighter reaching out, darker under the finger.
  &:hover { --mtab-face: var(--light-cream, #fcf3e0); padding-top: 5px; }
  &:active { --mtab-face: var(--grey-3, #eeeeee); transform: translateY(1px); }

  // ── THE FLARES — mirrored to the BOTTOM corners. `circle at 0 0` /
  // `at 100% 0` puts each arc's centre at the corner nearest the tab's TOP,
  // where the media rail's sits at the bottom. Every dimension follows the
  // two dials, so the fillet's half of the line is always the same weight as
  // the border it continues. The `+ var(--minitab-rim)` of extra width lies
  // over the stub of side border that would otherwise cross the sweep.
  &::before,
  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    width: calc(var(--minitab-flare) + var(--minitab-rim));
    height: var(--minitab-flare);
    pointer-events: none;
  }

  &::before {
    left: calc(-1 * var(--minitab-flare));
    background: radial-gradient(circle at 0 0,
      transparent calc(var(--minitab-flare) - var(--minitab-rim) - 1px - 0.1px),
      var(--mtab-edge-rim) calc(var(--minitab-flare) - var(--minitab-rim) - 1px + 0.1px),
      var(--mtab-edge-rim) calc(var(--minitab-flare) - var(--minitab-rim) - 0.1px),
      var(--mtab-edge) calc(var(--minitab-flare) - var(--minitab-rim) + 0.1px),
      var(--mtab-edge) calc(var(--minitab-flare) - 0.1px),
      var(--mtab-edge-lip) calc(var(--minitab-flare) + 0.1px),
      var(--mtab-edge-lip) calc(var(--minitab-flare) + 1px - 0.1px),
      var(--mtab-face) calc(var(--minitab-flare) + 1px + 0.1px));
  }

  &::after {
    right: calc(-1 * var(--minitab-flare));
    background: radial-gradient(circle at 100% 0,
      transparent calc(var(--minitab-flare) - var(--minitab-rim) - 1px - 0.1px),
      var(--mtab-edge-rim) calc(var(--minitab-flare) - var(--minitab-rim) - 1px + 0.1px),
      var(--mtab-edge-rim) calc(var(--minitab-flare) - var(--minitab-rim) - 0.1px),
      var(--mtab-edge) calc(var(--minitab-flare) - var(--minitab-rim) + 0.1px),
      var(--mtab-edge) calc(var(--minitab-flare) - 0.1px),
      var(--mtab-edge-lip) calc(var(--minitab-flare) + 0.1px),
      var(--mtab-edge-lip) calc(var(--minitab-flare) + 1px - 0.1px),
      var(--mtab-face) calc(var(--minitab-flare) + 1px + 0.1px));
  }
}

// ── EACH TAB WEARS THE WINDOW IT RESTORES (2026-09-05, user ask: the tabs
// "match their window coloring") ──────────────────────────────────────────
// Until today the colorway reached the tab as ONE tinted glyph on a shared
// brown face. Now the whole handle is the window's material: its coat as the
// face (`--*-flat`, the composite — the coat itself is a background LAYER
// LIST and would be dropped in the flare gradients' stops), its contrast as
// the rim, and its DARKEST tone as the ink — the same tone the button under
// it letters its word in, so tab and button are one object read twice.
//
// This is the media rail's law inverted, and deliberately so: a media tab
// matches the STRIP it hangs from because every one of them restores the same
// kind of window. These five restore five different windows, so the tab's job
// is to name WHICH — and the only thing that can name it is the window's own
// material.
.minitab--maker {
  --mtab-face: var(--maker-flat);
  --mtab-rim-ink: var(--maker-contrast);
  --mtab-ink: var(--indigo-10);
}
.minitab--schemaBuilder {
  --mtab-face: var(--schemas-flat);
  --mtab-rim-ink: var(--schemas-contrast);
  --mtab-ink: var(--yellow-10);
}
.minitab--labelMaker {
  --mtab-face: var(--labels-flat);
  --mtab-rim-ink: var(--labels-contrast);
  --mtab-ink: var(--red-10);
}
// The bug dock (2026-11-02) — the roach's chestnut, the same three dials.
.minitab--bugs {
  --mtab-face: var(--bugs-flat);
  --mtab-rim-ink: var(--bugs-contrast);
  --mtab-ink: var(--brown-10);
}
// The capture window parks in the uploader's family (2026-10-11): same
// face, same rim ink — one teal colorway, two windows.
.minitab--capture,
.minitab--uploader {
  --mtab-face: var(--uploader-flat);
  --mtab-rim-ink: var(--uploader-contrast);
  --mtab-ink: var(--teal-10);
}
// ⭐ THE HUB'S TABS ARE PILLS ON THE MOUNT (2026-10-11 eve): the two
// windows the hub opens park ON TOP of its cream arch (`minitabStyle`
// seats them), not on the bar's edge — so they do not flow into anything
// and wear no flares: a full rim, all four corners round, the lip all the
// way round. Hover lifts a pixel instead of growing the top padding (a
// pill that grows from its floor would sink into the arch).
.minitab.minitab--hub {
  border-bottom: var(--minitab-rim) solid var(--mtab-edge);
  border-radius: 999px;
  padding: 2px 8px;
  height: 20px;
  box-shadow:
    inset 0 0 0 1px var(--mtab-edge-lip),
    0 0 0 1px var(--mtab-edge-rim),
    0 2px 6px -3px color-mix(in srgb, var(--grey-9) 55%, transparent);
  &::before,
  &::after { display: none; }
  &:hover { padding-top: 2px; transform: translateY(-1px); }
  &:active { transform: translateY(0); }
}

// ⚠ CHAT AND THE DASHBOARD ARE THE TWO WINDOWS WITH NO SHEET OF THEIR OWN —
// the one-plaque law's remaining two — so their tabs keep the bar's
// `--plaque-flat` face and state their colorway in the rim and ink alone.
// That is the correct reading of "match your window": these two windows ARE
// the bar's material, and a tab that invented a sheet for them would say
// something about the window that is not true.
.minitab--chat {
  // 2026-10-11 eve: the chat window wears the IDENTITY colorway now.
  --mtab-face: var(--chat-tone-1);
  --mtab-rim-ink: var(--chat-tone-4);
  --mtab-ink: var(--chat-tone-10);
}
.minitab--dashboard {
  --mtab-rim-ink: var(--grey-6);
  --mtab-ink: var(--grey-9);
}

// ONE ink for glyph and word — the media tab's rule, and for its reason: at
// 12px a glyph a step under the word beside it reads as FADED rather than as
// quieter. `inherit` rather than a restatement, so the tab sets `color` once.
.minitab__icon { flex: 0 0 auto; color: inherit; }

// ── THE NAME IS NASALIZATION, LOWERCASE (2026-09-05, user ask) ───────────
// The display face, not the mono the strip has lettered its tabs in since it
// was built — the same face every WINDOW writes its own name in on the
// `.dock-bar__plate` (`.nasalization` in `_utilities.scss`: `--font-display`
// at 0.05em tracking). So the tab and the window it restores now name
// themselves in ONE voice as well as in one material, which is the whole
// argument of this pass carried into the type.
//
// LOWERCASE is a `text-transform`, not the source string: the labels come
// from live draft titles and label names (`draftLabel`, `builderLabel`,
// `labelMakerStore.selected.name`) — content, not chrome — so lowering it in
// CSS keeps the value intact for the `title` tooltip, which still shows what
// the user actually typed. ⚠ It is `lowercase`, not `none`: a draft called
// "P6 Pack Witness" has to read as tab furniture rather than as a heading,
// and this is a 10px handle.
//
// Weight drops 700 → 600: nasalization is a wider, more assertive face than
// the mono it replaces, and at this size 700 filled the tab. The tracking is
// the utility's own 0.05em (up from the mono's 0.03), which is what the face
// is drawn for.
.minitab__label {
  font-family: var(--font-display);
  font-size: 0.62em;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: lowercase;
  // ⚠ IT OVERRIDES THE TAB'S `line-height: 1`, AND IT HAS TO — the two rules
  // below cut the descenders off otherwise, which is a bug you can only see
  // on a name that HAS one (the first four tabs read `untitled`, `new`,
  // `labels`, `empty`, and only the last one showed it).
  //
  // The mechanism is the mirror biting: `overflow: hidden` is here for the
  // ellipsis, and at `line-height: 1` the span's box IS the em box — 8.7px
  // measured — so a `p` or a `y` hangs ~1.7px outside it and gets clipped
  // flat. The media rail's tab never hits this because its 2px of pad sits on
  // its FREE edge, which is its BOTTOM; turn the tab over and that pad moves
  // to the top, where a descender never goes. Descenders always hang down —
  // that asymmetry is the one thing the mirror could not carry across.
  //
  // 1.5 rather than more pad: the half-leading (2.2px each side) buys the
  // descender its room INSIDE the clip, and at 13px the span's box lands a
  // hair over the 12px glyph beside it, so the tab grows one pixel (16 → 17)
  // instead of three. Lowercase, in a display face, is what makes the
  // descender load heavy enough to matter at all here.
  line-height: 1.5;
  min-width: 0;   // or the flex floor cannot bite and the name never ellipses
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.minitab__meta {
  font-size: 0.64em;
  color: var(--ink-soft);
  background: rgba(var(--ink-rgb), 0.08);
  border-radius: 7px;
  padding: 0 5px;
}

.minitab-pop-enter-active, .minitab-pop-leave-active { transition: transform 0.16s ease, opacity 0.16s ease; }
.minitab-pop-enter-from, .minitab-pop-leave-to { transform: translateY(8px); opacity: 0; }

// ── THE FOUR CREATION WORDS WEAR THEIR WINDOWS (2026-09-05, user ask: "for
// each button, color the text with the darkest available tone of their
// respective quasar color tone") ─────────────────────────────────────────
//
// "Darkest available" is read as the family's **Material 900**, its last real
// step — `--cyan-10`, `--deep-orange-10`, `--deep-purple-10`, `--lime-10` —
// which is also the ONE rung every one of these four families has in common.
// Three of them are already their window's ladder deep step; `--deep-purple-10`
// was minted for this line alone.
//
// ⚠ IT IS NOT `--lime-deep`, even though that IS darker and does exist. That
// level is HAND-MIXED — the uploader's ladder needed a rung below Material
// 900 and Quasar's lime has none — and the ask says "quasar color tone". So
// the law here is the palette's, not the file's: 900 in all four, one rung,
// no argument about which window gets the exception. (`--lime-10` therefore
// letters UPLOADS with the same tone that is its window's CONTRAST, where the
// other three words are a step deeper than their windows' — unavoidable, and
// invisible unless the two are compared side by side.)
//
// ⚠ THE WORD ONLY, NOT THE GLYPH. The ask says text, and the split is worth
// keeping deliberately: the bar's six glyphs are one ink at one weight, which
// is what lets the cluster read as one control strip rather than six badges,
// and the WORD is the part that names the window anyway. The parked tab above
// each chip states the same four tones on its own ink — where glyph and word
// DO share it, because up there the whole handle is the window's material.
//
// ⚠ Legibility on the chips' `--light-cream` face, measured: cyan-10 7.4:1,
// deep-purple-10 12.3:1, deep-orange-10 5.6:1, lime-10 4.6:1. The lime is the
// floor of the set and still clears AA for the 9px bold-tracked word it
// letters; it is the tone this family's ink has always sat at (chat's whole
// colorway is written in it) for exactly that reason.
// ⚠ THE FOUR FAMILIES CHANGED ON 2026-09-07 (user ask: uploads teal, posts
// indigo, skeletons yellow, labels red — the sitting walked twice first:
// light-green / light-blue / orange / purple never shipped, green / blue /
// pink / amber shipped for one deploy). The words follow the law above, each
// family's Material 900. Measured on the chip face: indigo-10 11.9:1,
// teal-10 8.8:1, red-10 5.9:1, yellow-10 **2.4:1** — ⚠ the yellow is far
// under AA for a 9px word, and it is still the answer: yellow's 900
// (#f57f17) is the darkest tone Quasar's yellow has, the word law asks for
// exactly that, and the family was chosen knowing it cannot carry ink
// (`$yellow-*`, `_tokens.scss`). The hand-mixed `--yellow-deep` would read
// 3.8:1 and is not a Quasar tone; it stays the window's deep step.
//
// ── ⭐ AND THE GLYPH MATCHES THE WORD (2026-09-07 PM, user ask: "for the
// buttons, make the icon match the text button color") — the four creation
// chips' kind icons take the same Material 900 as their words at rest, via
// ONE dial, `--chip-word`, so the two cannot drift. This retires the "word
// only, not the glyph" split below for these four; chat's and the
// dashboard's glyphs stay the bar's one ink. The LIT state is untouched: a
// standing window still turns its chip's glyph to the family's 200 with the
// bloom (`.create-btn.is-active`, further down — it outscores this rule).
.nav-bar .create-btn--maker           { --chip-word: var(--indigo-10); }
.nav-bar .create-btn--schemaBuilder { --chip-word: var(--yellow-10); }
.nav-bar .create-btn--labelMaker      { --chip-word: var(--red-10); }
.nav-bar .create-btn--bugs            { --chip-word: var(--brown-10); }
.nav-bar .create-btn .nav-btn__label { color: var(--chip-word); }
.nav-bar .create-btn :deep(.q-btn__content) > .q-icon { color: var(--chip-word); }

// ── AND THE CHIP'S LINES AND ITS HANDLE (2026-09-05, the sitting's last ask:
// "recolor the buttons borders and the drag icon just like their respective
// tabs") ──────────────────────────────────────────────────────────────────
//
// `--chip-rim` and `--chip-grip` are dials on `.nav-bar .nav-btn`
// (`_components.scss`, where the defaults and the two-ink law they break are
// stated). Both take the window's CONTRAST — the exact tone the parked tab
// above draws its border and its two flares in — so a chip and its tab are
// one continuous drawing: the tab's rim comes down the flare, lands on the
// chip's own vertical, and the handle inside it is the same line.
//
// ⚠ CONTRAST, NOT THE 900 THE WORD TAKES. The chip now states its family
// twice at two registers, and the split is the tab's own: the tab draws its
// RIM in the contrast and its INK in Material 900, and the chip does exactly
// that — lines and handle in the contrast, the word a step deeper. A handle
// and a rim are structure; a word is content; structure is the quieter of
// the two on every other surface on this platform and stays quieter here.
//
// ⚠ `--chip-rim` reaches THREE lines, not two — the chip's left and right
// rims (it draws no horizontals at all: they were the band's rules until
// 2026-09-10 and are the band's PLATE EDGE since, when the trail took the
// header band's frameless dress) and the grip's hairline between handle and
// body. That is deliberate and it is why the
// dial exists rather than four `border-color` overrides: all three are the
// chip's vertical line system and a colorway that moved only the outer two
// would leave a grey line inside a coloured box.
.nav-bar .create-btn--maker           { --chip-rim: var(--maker-contrast);     --chip-grip: var(--maker-contrast);     --chip-glow: var(--indigo-3); }
.nav-bar .create-btn--schemaBuilder { --chip-rim: var(--schemas-contrast); --chip-grip: var(--schemas-contrast); --chip-glow: var(--yellow-3); }
.nav-bar .create-btn--labelMaker      { --chip-rim: var(--labels-contrast);    --chip-grip: var(--labels-contrast);    --chip-glow: var(--red-3); }
.nav-bar .create-btn--bugs            { --chip-rim: var(--bugs-contrast);      --chip-grip: var(--bugs-contrast);      --chip-glow: var(--brown-3); }
// (the uploader's chip line stood here until 2026-10-11 — the chip is gone,
// the NAV HUB wears its teal; see the hub's own dials in NavHub.vue)

// ── THE CHIP WEARS ITS WINDOW'S GLASS EDGE (2026-09-07 PM, user ask, after
// the windows' borders became "thin glass sheets": "transfer this effect
// onto the respective buttons for the windows on the bottom footer bar") ──
//
// The same three-part edge the footprint draws (`.dock-window--creation`,
// `_components.scss`: sheet, lip, rim), scaled to a 19px chip and to the
// chip's own line system — VERTICALS ONLY, because a chip draws no horizontal
// lines at all (they were the band's rules until 2026-09-10 — the trail
// witness's "1px in the gaps, never 2px over a chip" rule — and are the dark
// plate's own edge since). ⭐ THE DARK BAND IS WHAT FINALLY MAKES THIS EDGE
// READ: the sheet is translucent and clipped at `padding-box` so the BAND
// shows through it, which on the old cream-under-a-veil plate meant cream
// showing through cream. Nothing moves: the sheet IS the 1px side rim
// the chip already had, recoloured, and the lip and the rim are shadows,
// which are outside the box model.
//  · `--chip-edge` — the SHEET: the chip's contrast (`--chip-rim`) tinting
//    the platform's strong glass at 15%, the window's recipe exactly, so a
//    chip and its window are one material. `background-clip: padding-box`
//    stops the cream face at the sheet and lets the BAND show through it —
//    without the clip a translucent rim merely tints the face.
//  · `--chip-edge-lip` — the LIP: 1px white at 85% just inside each side,
//    as two one-sided inset shadows (`inset ±1px 0`). An inset shadow is
//    safe here where the window needed a pseudo-element: nothing inside a
//    chip paints a background over its edge.
//  · `--chip-edge-rim` — the RIM: 1px `--grey-9` at 30% just outside each
//    side, as two one-sided offset shadows (`±1px 0`) — the box shifted a
//    pixel, of which only that pixel shows. Square chips, so no corner to
//    reconcile. It lands in the gap between chips, which is ≥4px.
//
// ⚠ `--chip-rim` STILL REACHES THE GRIP'S HAIRLINE at full strength: the
// window kept its inner lines (plate rim, underline, tab rims) in the
// contrast while its shell went glass, and the chip does the same — the
// handle's divider is structure inside the box, not the box's edge.
// ⚠ Chat and the other footer chips keep their flat grey-5 sides: this rule
// reads `.create-btn`, which is the four creation chips and nothing else.
// (The template's note that "no rule reads it" is from before this day.)
.nav-bar .create-btn {
  --chip-edge: color-mix(in srgb, var(--chip-rim) 15%, var(--surface-glass-strong));
  --chip-edge-lip: rgb(255 255 255 / 85%);
  --chip-edge-rim: color-mix(in srgb, var(--grey-9) 30%, transparent);
  border-color: var(--chip-edge);
  background-clip: padding-box;
  box-shadow:
    inset 1px 0 0 0 var(--chip-edge-lip),
    inset -1px 0 0 0 var(--chip-edge-lip),
    1px 0 0 0 var(--chip-edge-rim),
    -1px 0 0 0 var(--chip-edge-rim);
}

// ── AN OPEN WINDOW LIGHTS ITS CHIP (2026-09-05, user ask: "when a window is
// open, illuminate their borders, as if emitting light with the 11-th color
// tone for each respective button… also illuminate with this bright color the
// button's icon") ─────────────────────────────────────────────────────────
//
// `is-active` is `isOpen && !isMinimized` (see `creationExpanded`) — the same
// meaning the chat and dashboard chips have given that class since they got
// one, and it hands off cleanly with the parked tab: the chip glows while the
// window is UP, the tab appears when it goes DOWN, and neither state is ever
// announced twice.
//
// ⚠ THE BORDERS THAT ILLUMINATE ARE THE **WINDOW'S**, NOT THE CHIP'S. The
// first pass of this read "their borders" as the buttons' and ringed the chip;
// the ask is the window (`--dock-glow` + the three shadow layers on
// `.dock-window--creation`, `_components.scss`). What stays here is the ask's
// SECOND sentence, which is about this chip and only about its GLYPH:
// "illuminate with this bright color the button's icon when the window is
// open". So the chip's rims, its handle and its word do not move — they are
// the contrast and Material 900 the previous ask put there — and exactly one
// mark on the bar changes when a window stands up.
//
// ⚠ AND THE WINDOW'S HALF IS GONE SINCE 2026-09-07 (user ask: "remove the
// glow effect from their borders. Make them project a thin grey shadow
// instead") — `--dock-glow` and its three layers are deleted and the
// footprint casts one grey layer instead (`_components.scss`, the cast note
// on `.dock-window--creation`). This glyph is now the ONLY lit mark for a
// standing window, and `--chip-glow` is the four Material 200 tones' one
// remaining role. Nothing here moved for it: the two halves of that ask were
// always two rules, and the second ask took only the first half away.
//
// ⚠ A GLOW-TONE GLYPH NEEDS A BLOOM ON THIS BAR, AND THAT IS NOT OPTIONAL.
// Every glow tone is near the pale end of its family (the set is Material
// 200 since the sober pass; it was the A100s for one ask before that), the chip's face is
// `--plaque-flat` cream, and the band around it is NOT the dark `--grey-8`
// plate the top rail and side trio wear — the footer trail is `--light-cream`
// under a 60% `--grey-4` veil, ~rgb(234,231,226) (⚠ false from 2026-09-10,
// grey-8 plate, and from 09-23, no band at all; TRUE AGAIN since 2026-09-25 —
// `.nav-bar::before`, the same veil). There is nowhere on this bar
// for a light tone to be luminous by brightness, so it reads by BLOOM instead.
// (The windows have it easier: they stand over the feed's `--grey-8` field.)
//
// ⚠ NOTHING MOVES. `text-shadow` is outside the box model, so a 19px chip in
// a zero-sum 19px row stays 19px and the trail's geometry is untouched.
//
// THE WORD DOES NOT LIGHT, deliberately: it stays at Material 900. At 9px a
// glow-tone word on cream is illegible and no bloom rescues type that small —
// lighting it would delete it. The glyph is a lamp; the word is a name.
.nav-bar .create-btn.is-active {
  // `:deep()` because Quasar owns the `.q-icon` inside `.q-btn__content`; the
  // direct combinator excludes the grip's own drag glyph, which is a HANDLE
  // and stays in the contrast with the rims it belongs to.
  :deep(.q-btn__content) > .q-icon {
    color: var(--chip-glow);
    // ⚠ The carve has to go. `--chip-carve` is a white-over-dark text-shadow
    // pair that makes a resting glyph read as pressed INTO the cream; on a
    // lit glyph it draws a hard dark edge around a light source, which is
    // the one thing a lamp cannot have.
    //
    // What replaces it is a two-layer bloom, and the TIGHT CONTRAST LAYER IS
    // LOAD-BEARING — an A100 glyph on this cream face
    // is a ghost without it, and `--lime-3` (#e6ee9c) is the one that proves
    // it: measured 1.10:1, invisible, where the other three merely read
    // faint. A 2px bloom in the family's own mid tone gives the mark its edge
    // back without outlining it, so it reads as a filament rather than as a
    // pale glyph with a border.
    text-shadow:
      0 0 2px color-mix(in srgb, var(--chip-rim) 80%, transparent),
      0 0 6px color-mix(in srgb, var(--chip-glow) 70%, transparent);
  }
}

// The nav-btn base styling lives in src/css/_components.scss — CREAM CHIPS ON
// THE TRAIL since 2026-08-23 (they were light glass pebbles, a light-green-1
// face under a 40% ink rim, from the day this bar was built). Only per-variant
// tweaks remain here, and there is far less of that than there was: the whole
// bar wears ONE face now, so what is left per button is its ACTIVE state.

.nav-bar {
  display: grid;
  // minmax(0, 1fr) for the slack track, NOT a bare 1fr: an `auto` minimum
  // would let the middle claim its content's min-width and squeeze the two
  // edge clusters — the rail blocks at the ends are the last thing on this
  // bar allowed to move (2026-08-02, mobile pass).
  // FOUR tracks since 2026-09-02: identity · slack · the trail cluster ·
  // the DASHBOARD BLOCK (`.nav-end`, the identity section's mirror at the
  // bar's right end — user ask). ⚠ Where the long note below says the right
  // cluster's "last 42px (hairline + tack) lands under the parked pinned
  // column", read: the cluster ends `--stack-w` short of the dashboard
  // block, and the PINS STRIP rides the trail in that reserve.
  grid-template-columns: auto minmax(0, 1fr) auto auto;
  // STRETCH, not center — each section fills the bar's full height so its
  // hairline (section border or `.nav-divider`) touches the top and bottom
  // edges with no vertical inset. The sections center their own buttons.
  align-items: stretch;
  // No padding at all: the bar runs edge to edge so the right cluster's last
  // 42px (hairline + tack) lands exactly under the parked pinned column.
  padding: 0;
  // ── THE PLAQUE: --light-cream UNDER A --grey-3 VEIL AT 30% ──
  // (2026-08-17, user asks: "make it light-cream and put a 60% transparented
  // grey-3 layer on top of it", then "make the veil 30%". The bar spent that
  // same session at flat --grey-4 — the ask before those — and --brown-1 for
  // every day before that.) TWO LAYERS, not one flat coat, which is the POST
  // CARD's own construction moved onto a bar: a warm sheet with a cool neutral
  // wash laid over it (`.post-square::before`, FeedStream.vue). The wash is
  // what keeps the cream from reading as a yellow bar — it pulls the sheet's
  // warmth back toward the platform's neutrals without ever leaving the light
  // half of the scale. HALVING it (60% → 30%) is a move along that one line:
  // composited the pair goes rgb(243,240,232) → rgb(247, 241, 228) (sampled off the rendered bar), so the
  // plaque lightens a touch and its warmth roughly doubles (R−B 11 → 19,
  // against the 6 that --brown-1 held for a year here). At 30% the cream is
  // the material you read and the grey is a tint on it; at 60% they met in
  // the middle. Either way the plaque stays PALER than the brown-1 it
  // replaced — this bar got lighter and warmer at once.
  //
  // The layer is a flat two-stop gradient over the fill rather than a
  // `::before` — the same idiom `.minitab:hover` uses above, and the reason is
  // structural: `.nav-bar`'s children are unpositioned grid cells, so a
  // positioned pseudo-element with `inset: 0` would paint OVER the buttons
  // instead of under them. As a background layer the veil is between the
  // sheet and the content by construction, with no z-index to keep straight.
  //
  // The bar's FRAME stays brown — brown-3 inner hairlines, brown-4 rail blocks
  // at both ends, brown-8 chips floating in them — and the top lip is the ONE
  // piece of it that left (--grey-6 now, see below). THE DRAWER AND BOTH
  // RIGHT-EDGE WIDGETS TOOK THIS COAT the same session (`--plaque-coat`), so
  // the window's four chrome edges are one material again, as they were in
  // brown-1. The MINITAB STRIP parked on this bar's top edge is the one
  // surface that did not follow: it is still --brown-1, and what says a parked
  // tab belongs to the bar is its border and its seat on the edge, not the
  // face. One line closes that if it should — the tab takes both layers.
  //
  // The BODY of the bar stays pale: the ONE section wearing the darker brown-4
  // coat is the pin-tack slot at the right end, which continues the parked
  // pinned column down through the bar (2026-07-24).
  // Both layers ride in ONE token, `--plaque-coat` (_tokens.scss) — a
  // background LAYER LIST, not a colour. It was spelled out here for the hour
  // this bar was the only surface wearing it; the drawer and the two
  // right-edge widgets took the same coat the same session, so the veil's
  // strength is one edit for all four now.
  // ⭐ THE TRAIL'S HEIGHT IS ONE NUMBER — `--nav-trail-h` — FOR THREE OBJECTS
  // NOW, AND IT MOVED TO `:root` (_tokens.scss) ON 2026-08-30: it was
  // declared HERE, on the bar (2026-08-23, "touch the bar, but within the
  // frieze bar"), because its two consumers — `.nav-frieze`, which takes it
  // as `--frieze-bar-h` two rules down, and `.nav-btn` in `_components.scss`
  // — both live in this bar's subtree and custom properties inherit.
  // ⚠ THE CHIPS READ IT THROUGH `--nav-chip-h` NOW (trail − 2px, declared
  // beside it), not directly: since the day's closing ask they fill the
  // band's INTERIOR — touching its two rules from inside — instead of
  // covering the rules themselves. Still ONE authored number; the derived
  // dial keeps the fit from drifting.
  // The
  // STACK WIDGET'S PARKED STRIP became the third consumer when it moved
  // inside this band (its height AND its bottom-centring formula both read
  // the dial), and it is a `position: fixed` element OUTSIDE this subtree —
  // the one place a bar-scoped declaration cannot reach. Same law, wider
  // scope: there is still only one number, and moving it moves the band,
  // every chip in it and the stack strip together. The odd-parity warning
  // travelled with the declaration.
  // ⚠ ONE CONSUMER LEFT (2026-09-23): the band was deleted (user ask) and the
  // stack strip stopped reading the dial on 2026-09-05, so `--nav-trail-h`
  // sizes the CHIPS alone now (via `--nav-chip-h`). And since the band went,
  // this coat is the ground under the whole row, chips' gaps included.
  // ⭐ THE COAT LEAVES THE LANE'S ROWS (2026-09-28, user ask: the board's
  // brown squares "transparent so that I can see the starry background
  // behind. Make the layers behind transparent so this is possible without
  // altering the look of the other layers"). `var(--plaque-coat)` painted
  // this whole box until today; the only opaque layers under the lane were
  // that coat and the lane's own veil (the footer host, the page container
  // and the layout are transparent down to the body's starfield — probed
  // with elementsFromPoint), so the coat is now painted ONLY on the two
  // margin rows above and below the lane — `--plaque-flat`, the coat's
  // measured composite, as two flat gradient layers sized to the lane's
  // own offset (the same arithmetic `.nav-bar::before` uses for `top`, so
  // the two can never disagree) — and the lane's rows are open. Every cell
  // that stands on the bar wears its own coat (the identity chip, the
  // strips, the buttons; the witnesses that compared them to THIS box's
  // coat read the chrome coat off the top rail now), so nothing else
  // changed its look. ⚠ `background-color` is gone with the coat: a colour
  // layer fills the whole box and cannot be kept to two rows.
  --nav-bar-margin: calc((var(--nav-bar-h) - 1px - var(--nav-band-h)) / 2);
  background:
    linear-gradient(var(--plaque-flat), var(--plaque-flat)) top / 100% var(--nav-bar-margin) no-repeat,
    linear-gradient(var(--plaque-flat), var(--plaque-flat)) bottom / 100% var(--nav-bar-margin) no-repeat;
  // ── Top lip --grey-6 (2026-08-17, user ask) ──
  // It was --brown-3 from the end of 2026-07-25 (brown-4 for one day before
  // that), and the argument for brown-3 was a JOINT that no longer exists:
  // FriezeFooter parked on this edge wearing the crown strip's own brown-3
  // lip, and two hairlines bounding that band had to be one material. The band
  // was retired on 2026-08-04 and the lip kept the tone out of family loyalty
  // — this edge, the frieze's lip and the drawer's border-right all carried
  // the same raw hex. With the plaque now a cream sheet under a cool wash,
  // that loyalty was the last thing holding a warm line at the bar's most
  // structural edge, and --grey-6 (#9e9e9e) states it as a LINE instead: 2.4:1
  // on the composited face, where brown-3 on the old brown-1 plaque sat at
  // 1.9:1 — the bar's top edge is drawn now rather than implied, and the
  // veil setting barely moves it (2.36:1 at 60%, 2.38:1 at 30%). NOTE the lip is the only piece of the
  // frame that moved: the inner hairlines (`.nav-left`/`.nav-right` borders
  // and `.nav-divider`) are still brown-3, which INVERTS the old relation —
  // the lines drawn inside the bar used to be the softer ones, and the edge
  // that closes it is now the hardest line on the bar by a wide margin. That
  // is the ask, and it is worth knowing before touching either half.
  border-top: 1px solid var(--grey-6);
  // NO box-shadow here, and no cast anywhere on this bar anymore
  // (2026-08-02) — see the `.nav-footer` z-index note above.
  // Exact height — the BAR'S OWN ROW. From 2026-08-02 to 2026-08-12 that was
  // a distinction: a --frieze-h floor band stood below this plaque and
  // --nav-footer-h was the pair. The band is gone (user ask) and the two
  // tokens now name the same line, which is still THIS plaque's top edge —
  // where the pinned column, the drawer, every creation dock and the minitab
  // strip all seat their bottom edges.
  height: var(--nav-bar-h);
  position: relative;
  // ⭐ 2026-09-25 — ITS OWN STACKING CONTEXT, for the band below: with the
  // bar isolated, a `z-index: -1` child paints ABOVE this coat and UNDER
  // every in-flow cell, hairline and chip — no z-lift on the sections (the
  // 2026-08-23 pair, retired 09-23, stays retired). Nothing in the bar
  // carries a z-index, so the context traps nothing; the minitab strip is a
  // fixed SIBLING of the footer, outside it.
  isolation: isolate;
  user-select: none;
  // The pinned side panel (expanded panel OR parked column) sits ON TOP of the
  // bar and covers no buttons — the pin tack occupies that same 42px column
  // right beneath it, which is why there is no right inset left here.
}

// ── THE TRAIL BAND IS DELETED (2026-09-23, user ask — see the template
// tombstone). `.nav-frieze` was the one absolutely positioned child of this
// bar: its box (`--frieze-bar-h: var(--nav-trail-h)`, centred on the 31px
// padding box by the odd-parity formula) and the header rail's dress. With it
// gone the bar has no positioned content and no z-pair; the rows it covered
// are painted by `.nav-bar`'s own `background: var(--plaque-coat)` above,
// which is exactly the "same creamy color on the rest of the bar" the ask
// names. `--nav-trail-h` survives as the CHIPS' height dial alone (through
// `--nav-chip-h`, _tokens.scss).

// ── ⭐ THE BAND IS BACK — AS PAINT (2026-09-25, user ask: "it used to have a
// frieze bar in the middle. now that section is painted light-cream with a
// veil. Make the veil more opaque and grey. a slightly darker tone of gray.
// Also put it thin visible borders on top and bottom") ──────────────────
// The rows the frieze covered are a LANE again: the bar's cream under a
// SECOND veil — `--nav-band-veil`, `--grey-4` at 60%, one rung darker and
// twice as opaque as the coat's own grey-3 at 30% — between two 1px
// `--nav-band-rule` lines (`--grey-6`, the bar's lip tone, so the bar draws
// ONE line material). Three dials, in `_tokens.scss` beside the chip height
// the band derives from.
//
// It is a `::before` — NOT a FriezeBar, and NOT a layer on `.nav-bar`'s own
// `background`: four witnesses (dock-plaque, chip-family, identity-dock,
// stack-footer) read that background as THE COAT and compare other surfaces
// to it by identity, so a band layer there fails every one of them for a
// tone that is not theirs. And it is NOT the 2026-08-23 construction either
// (band at z 0, the three cells lifted to z 1): `isolation: isolate` on the
// bar above makes the bar its own stacking context, so `z-index: -1` lands
// this box ABOVE the coat and UNDER everything in the bar — the cells'
// brown-3 hairlines run through it unbroken, the chips stand on it, the
// identity plate and the dashboard button cover it as they covered the old
// band — and no cell needs a lift.
//
// GEOMETRY — the odd-parity law, unchanged: an abspos box lays out against
// the bar's 31px PADDING box, so the band is `--nav-chip-h + 2px` = 27px —
// the chips' 25px INTERIOR plus one rule each side — and
// `(32 − 1 − 27) / 2 = 2px` of cream shows above and below it. That is the
// strips' own lane arithmetic (`2 shoulder · 1 rim · 25 · 1 rim · 2
// shoulder`, StackPanel/PinsDrawer since 2026-09-06), so the band's rules
// land on the SAME ROWS as both strips' lane rims and the bar's middle reads
// as one lane from the identity cell to the dashboard block. The chips fill
// the interior edge to edge and touch the rules from inside — no shoulder
// inside the band (the 2026-09-10 gap ask) — and a rule is never under a
// chip: the "a box cannot look inside a box it is congruent with" gotcha was
// about rules INSIDE the congruent box; these stand outside it.
//
// ⭐ THE CHECKER (2026-09-26, user ask: "help me creating a checkered svg
// pattern of 4 squares of height. Then put the pattern as the inner frieze
// bar middle background, making sure it not distorts. then paint the darker
// parts of the checkerboard with a quasar brown tone that combines well with
// the other already existing background color basis"). The lane's paint is
// TWO layers now, longhands so each reads alone: the veil stays its
// `background-color` (the light squares are that veil, seen through the open
// half of the tile), and `--nav-band-check` (_tokens.scss, beside the three
// dials above — the why of the tone and the encoding live there) is its
// `background-image`: a 2 × 5 checker SVG (4 × 4 until 2026-12-10).
// NOT DISTORTING is one declaration — `background-size: auto 100%`: "as tall
// as the lane's interior, as wide as the tile's own ratio says". The tile is
// 2:5, so the 25px interior sets its height (10 × 25 — five 5px
// squares of height since 2026-12-10, snapped crisp by the SVG's own `crispEdges`) and no
// width of bar can rubber the squares: `100% 100%` would have stretched one
// tile across the whole bar; `contain` would have chosen the same 25 × 25
// today but would follow the WIDTH the day the lane is narrower than tall.
// The board repeats from the padding box's top-left, so its phase is the
// lane's own corner and the five rows of squares stand inside the rules —
// the rules are still the same rows, and still `--nav-band-rule`.
.nav-bar::before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: calc((var(--nav-bar-h) - 1px - var(--nav-band-h)) / 2);
  height: var(--nav-band-h);
  box-sizing: border-box;                  // 27 OUTSIDE — the rules are rows of the band, not added to it
  z-index: -1;
  pointer-events: none;
  // ⭐ 2026-09-28 — THE VEIL IS GONE FROM THE LANE and the board is INSIDE
  // OUT (user ask: cream squares "still cream" with "a very thin grey
  // border", brown squares "transparent so that I can see the starry
  // background behind"): the tile paints the LIGHT squares itself now, in
  // the very colour the veil-over-coat gave them, each with a 1px grey-5
  // line inside, and leaves the dark eight OPEN — and with no colour here
  // and no coat under these rows (`.nav-bar` above), open means the page's
  // starfield. `background-color: var(--nav-band-veil)` stood here from
  // 09-25; the token stays declared for the record.
  background-image: var(--nav-band-check); // the board — cream squares with a hairline, the rest OPEN to the stars
  background-size: auto 100%;              // 10 × 25: height = the lane's interior, width = the tile's own 2:5 — never stretched
  background-repeat: repeat;
  background-origin: padding-box;          // phase 0 at the lane's corner, inside the rules
  border-top: 1px solid var(--nav-band-rule);
  border-bottom: 1px solid var(--nav-band-rule);
}
// ⭐ THE PAINT UNDER THE OPEN SQUARES (2026-11-16; the template note on
// `.nav-band-paint` has the ask). The band's INTERIOR exactly — one row in
// from each rule, the rows the chips fill — at `z-index: -2`, one step under
// the checker's -1 inside the bar's `isolation: isolate` context, so the
// cream squares (and their grey hairlines) stay on top and the paint shows
// only where the tile is open. The SVG's viewBox is the band's width in px
// by the lane's interior height in px — one unit per px both ways — and it
// draws one rect per OPEN square, each in ONE colour (`bandPaint`).
.nav-band-paint {
  position: absolute;
  left: 0;
  top: calc((var(--nav-bar-h) - 1px - var(--nav-band-h)) / 2 + 1px);
  width: 100%;
  height: calc(var(--nav-band-h) - 2px);
  z-index: -2;
  pointer-events: none;
  display: block;
  shape-rendering: crispEdges;             // the tile's own snapping — every rect edge shared by two squares lands on one pixel row
}
// ⭐ ONE DRAWING (2026-11-16 eve — the why is on `bandPaint`): while the paint
// stands it draws the cream squares itself, so the checker's own tile goes;
// the band's two rules (`::before`'s borders) stay.
.nav-bar--painted::before { background-image: none; }
// the cream squares — the bar lips' own colour (`.nav-bar`'s two margin rows)
.nav-band-paint__cream { fill: var(--plaque-flat); }
// the edge — a very subtle line inside all four sides of every square
// (`bandPaint`; the veneer, ink frames and bottom glaze until 2026-12-21)
.nav-band-paint__edge {
  fill: none;
  stroke: var(--nav-band-tile-edge);
  stroke-width: 0.5px;
  // half a pixel can't be snapped (crispEdges would round it to 1px or 0):
  // anti-aliased, it reads as a fainter hairline at 1× and is ONE device
  // pixel on a 2× screen
  shape-rendering: geometricPrecision;
}

// ── Three sections ─────────────────────────────────────────
// Each is a full-height grid cell (the bar stretches them) that centers its own
// buttons, so the section borders below run the WHOLE bar height. NEITHER edge
// section carries an outside inset anymore: the tack sits flush against the
// right screen edge under the parked pinned column, and the burger sits flush
// against the left one under the drawer's mini rail.
.nav-left, .nav-right, .nav-end {
  display: flex;
  align-items: center;
  // (`position: relative; z-index: 1` stood here from 2026-08-23 to lift the
  // three cells over the trail band — a positioned sibling paints over
  // unpositioned content. The band was deleted 2026-09-23, so the lift went
  // with it: nothing on this bar is positioned any more.)
}
// ── SINCE 2026-08-31 THIS CELL IS THE IDENTITY SECTION (user ask: the
// drawer's profile/organizations block moved "inside the footer nav bar, on
// its left end, before the stack bar", full bar height) — sized by the
// `--nav-id-w` dial (:root, _tokens.scss — ONE number at every width since
// 2026-09-11 and EQUAL TO `--nav-dash-w`: 42px, the glyph-block width, after
// the user asked the section to "occupy the size of the profile pic" and
// then to match "the dashboard button on the right end"; the name, handle
// and badge row it used to carry are gone from the chip and the 220px
// desktop branch with them, so this cell and `.nav-end` are now the same
// box mirrored), with the same closing-hairline arithmetic the burger used:
// content + 1px border = the dial, so the stack strip's
// `left: var(--nav-id-w)` lands exactly on this line. The `border-right` is that arithmetic, not a
// section marker — it is one of the two flanks the chip drag clamps against.
// ⭐ 2026-10-11 eve: the cell held the identity chip AND the chat chip
// (user ask; chat left again 2026-10-12), so it sizes to its content: the identity slot keeps
// `--nav-id-w` on a phone and fits its own content on desktop (≥1024px,
// beside `.nav-bar .chat-btn` — "reduce the padding of the entity section
// on its right because there is too much space": the name column no longer
// fills a fixed 140px), and the chat cell follows, fused (no gap, same coat).
.nav-left  { gap: 0; padding: 0; }
// ⭐ THE OUTER LIPS' INNER SEAMS GO DARK (2026-12-10, user ask: "make the
// inner-facing borders of the outer lips of the footer nav bar darker, on
// the same tone as the creation buttons colors but in grey") — the
// identity section's right line and the dashboard block's left one were
// `--brown-3` hairlines; they now wear the creation chips' rim recipe
// (`.create-btn::before`: lit top, the -10 tone at the middle, shaded foot)
// on `--grey-10`. Width stays 1px: content + 1px = the dial (`--nav-id-w`,
// `--nav-dash-w`), and the chip drag clamps against these two lines.
.nav-bar {
  // ⭐ THE LIPS' OWN LINE (2026-12-21, user ask: "the same kind of borders as
  // the lips of the footer nav bar so they look thicker and slightly lighter
  // and consistent with the bar style"): the flat grey the lips are ruled in,
  // 2px wide along the cut (`--foot-jig-id-rim` / `-dash-rim`); a 1px
  // grey-10 gradient from 12-10 until then.
  --nav-end-seam: var(--nav-band-rule);
}
// ⭐ The seam moved onto the identity section's own box (2026-12-08, T4):
// the chat bubble lives in `.nav-left` now, glued to the identity's right,
// and its own right side is a puzzle edge no straight hairline may cross.
.identity-slot {
  // ⭐ ITS RIGHT SIDE IS A PUZZLE SIDE (2026-12-10, user ask: "for the
  // identity and dashboard sections on the footer nav bar, make their
  // inner-facing sides puzzle-piece like … for the identity section, only
  // its right side"). The 1px seam border can't follow a stepped edge: the
  // box is cut to `--foot-jig-id` (flat left, the jig on the band's rows,
  // straight above and below the band) and the seam's gradient is drawn
  // along the cut alone by `::after` (`--foot-jig-id-rim`) — the joint's ONE
  // line (the chat bubble's own outline stops short of it, ChatStrip). Its
  // last column is the puzzle column — the chat bubble's left teeth sit in
  // its notches. ⚠ THE CHIP FILLS IT (the chip's coat is what paints the
  // teeth; a padded slot left them transparent to the band — "like they are
  // on top of each other"); the chip pads its own content out of it.
  position: relative;
  border-right: 0;
  clip-path: var(--foot-jig-id);
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 2;
    background: var(--nav-end-seam);
    clip-path: var(--foot-jig-id-rim);
  }
}
// (THE FUSED CHAT CELL — `.chat-btn--fused`, the identity plate continued —
// stood here 2026-10-11 eve → 10-12; chat is a slider chip again.)

// The chip's seat: whatever the (dormant) burger leaves, the whole cell today.
.identity-slot {
  flex: 0 0 var(--nav-id-w);
  width: var(--nav-id-w);
  min-width: 0;
  align-self: stretch;
  display: flex;
  align-items: stretch;
}
// Tighter with the shortened bar (2026-08-02: gap 8 → 6, inset 6 → 5) — the
// cluster keeps the same proportion of air around 24px buttons that it had
// around 30px ones.
// ⚠ NO `border-left` SINCE THE SLIDER PASS (2026-08-30): the section's
// closing hairline stood exactly where the first chip began, and the chips
// ROVE now — one drag and the line is a full-height brown-3 stroke cutting
// the trail in the middle of nowhere, the very reading that deleted the
// cluster's two `.nav-divider`s on 08-24 (a section marker with no section
// to mark). `.nav-left`'s survives: it is the burger rail's closing edge —
// arithmetic (41px block + 1px line = --dock-rail-w), not sectioning — and
// it is one of the two flanks the drag clamps against.
// ⭐ `padding-right: var(--stack-w)` SINCE 2026-09-02: the PINS STRIP rides
// the trail at this cluster's end (PinsDrawer, `right: var(--nav-dash-w)`,
// `--stack-w` wide, opaque at z 3120), so the cluster keeps its chips out
// from under it by exactly the strip's width — the chat chip, dragged all the
// way right, stops ON the strip's left rim, as POST dragged left stops on the
// stack strip's right one (⭐ 2026-09-26: the reserve is the strip's SEAT now
// — the strip itself is a body of the slider and may stand off it; the chips
// stop on the strip wherever it is, and on the dashboard block's hairline
// when it has moved away, `utils/trailSlider.js`). It replaces `.nav-right--railed`'s 42px reserve
// for the parked pins COLUMN (2026-08-02 → 09-02; a covered create button
// was what minted it). The mobile block zeroes it — the phone's pins strip
// (41px since 2026-09-23) is reserved inside the centring grid instead.
// ⭐ PLUS THE ROW'S OWN GAP (2026-09-26): the pins strip is a BODY of the
// slider now, and a body glued to its neighbour at rest cannot start a drag —
// the chat chip's right edge stood ON the strip's left edge (measured 1285 =
// 1285), so the strip could move only after chat had. One 6px gap, the same
// one that separates every two chips on this row, gives it the first pixel.
.nav-right { gap: 6px; padding-left: 5px; padding-right: calc(var(--pins-strip-w) + 6px); } // the pins strip's own width since 2026-09-03 (--stack-w before) + the row gap since 2026-09-26

// The lookers' group (chat + tack) — BOXLESS off a phone (2026-09-23): its
// three children stay `.nav-right`'s own flex items, so the 6px gap, the
// tack's −6px butt and every slider measurement read exactly as before. The
// ≤600px block gives it a box, as the centring grid's right-hand cell.
.nav-looks { display: contents; }

// ── ⭐ THE DASHBOARD BLOCK (2026-09-02, user ask) — `.nav-left`'s MIRROR at
// the bar's right end: a full-height grid cell `--nav-dash-w` wide whose
// `border-left` is the closing hairline the pins strip stops against
// (content + 1px = the dial, the identity section's arithmetic reflected),
// in the bar's inner-hairline ink. Lifted to z 1 with the other two edge
// cells (the trail crosses only the empty middle).
.nav-end {
  width: var(--nav-dash-w);
  padding: 0;
  gap: 0;
  align-items: stretch;
  // ⭐ ITS LEFT SIDE IS A PUZZLE SIDE (2026-12-10 — `.identity-slot`'s note,
  // mirrored): cut to `--foot-jig-dash`, the seam drawn along the cut by
  // `::after`, the joint's one line; the BUTTON fills the puzzle column (its
  // coat paints the teeth) and pads its glyph out of it.
  position: relative;
  border-left: 0;
  clip-path: var(--foot-jig-dash);
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 2;
    background: var(--nav-end-seam);
    clip-path: var(--foot-jig-dash-rim);
  }
  // + the board's sub-cell remainder (2026-12-08, T4 — `fitGrid`): the run
  // between the identity and this block is then a whole number of cells
  width: calc(var(--nav-dash-w) + var(--nav-fit-rem, 0px));
}

// ⚠ `.nav-left--bare` IS DELETED (2026-08-31): it existed for the drawer
// standing over this end of the bar — the section kept its grid track but
// rendered nothing, hairline included. The drawer is hidden now (user ask)
// and the identity section owns this cell at every width, so there is no
// bare state left to draw.

// The middle is still pure slack — no content, no padding, just the 1fr track
// that holds the two edge clusters apart. Since 2026-08-23 it is also the one
// stretch of the trail nothing stands on: the band runs behind this cell
// (unpositioned and transparent, so it simply shows through) and the frieze is
// the only thing drawn in the middle of the bar.
// ⭐ 2026-11-02 — the centre cell is the LEFT RUN'S SEAT now: the BUGS chip
// stands at its start, the bar's 6px gap off the identity section's
// hairline (`.nav-right`'s own gap), on the chips' one centre line.
.nav-center {
  min-width: 0;
  display: flex;
  align-items: center;
  align-self: center;
  padding-left: 6px;
}

// ── THE HUB'S TWO SEATS (2026-10-11) ──────────────────────────────────
// Desktop: absolute at the bar's horizontal centre with the disc's CENTRE
// on the bar's top edge (⭐ eve: THE MOUNT — the 40px disc's cream arch,
// NavHub.vue, drops its rectangular base from there to this bar's floor),
// so the mount rises 23px above the 32px bar — over the chrome AND over
// the parked tabs' strip (this bar is 3110, the strip 3045). `z-index: 5`
// lifts it over the chips and the lane paint (`.nav-bar::before` is -1
// inside the bar's own isolated context).
.nav-hub--bar {
  position: absolute;
  left: 50%;
  bottom: calc(var(--nav-bar-h) - var(--hub-d) / 2);
  translate: -50% 0;
  z-index: 5;
}
// Phone: in the chip row (see the template) as a CHIP-TALL flow box the
// disc hangs off (`seat="row"`, NavHub.vue) — a 46px item in a 25px row
// would stretch the row and push every chip 7px through the bar's floor.
// ⭐ eve: 46 → 36px, the mount's arch around it (NavHub.vue).
.nav-hub--row {
  --hub-d: 36px;
  z-index: 5;
  margin: 0 5px; // the mount reaches 3px past the disc each side
}

// ⚠ ONE WEARER LEFT (2026-08-24): the hairline before the TACK SLOT, and it is
// there for ARITHMETIC rather than for grouping — that line plus the 41px slot
// make exactly `--dock-rail-w` (42px), so it lands on the same pixel as the
// parked pinned column's own left border and the two read as one right-edge
// column. It is the pinned column's edge continued down through the bar, not a
// separator, which is why it survived the ask that deleted the other two.
//
// The two that went stood INSIDE the button cluster (after chat, after
// dashboard) and carried the bar's oldest line doctrine: every inner hairline
// brown-3 and spanning the FULL bar height (`align-self: stretch`), a step
// lighter than the brown-4 edges bounding the bar, so lines drawn inside read
// softer than the ones closing it. That doctrine now lives on in the section
// borders (`.nav-left`/`.nav-right`) alone.
.nav-divider { width: 1px; align-self: stretch; background: var(--brown-3); flex-shrink: 0; }

// ── THE SIX WORDS — DESKTOP ONLY (2026-08-23, user ask naming each one:
// MESSAGES · DASHBOARDS · POST · SCHEMAS · LABELS · UPLOADS) ──────────────
// NASALIZATION comes for free: `.nav-btn` has carried `font-family:
// var(--font-display)` since the bar was built, and that token IS Nasalization
// (`_tokens.scss`; the `.nasalization` utility is the same declaration under a
// class). So the ask needed no font wiring — only a size that survives the
// chip, and a gate.
//
// THE SIZE IS SET BY THE CHIP, not chosen: the box is 17px with two 1px rims,
// so the glyph beside these words is 15px and the words have to sit inside the
// same 15px. 9px with the display face's own tracking is the largest that
// leaves the cap-line clear of both rims — nasalization is a wide face, and at
// 10px the row stopped fitting a 1024px screen before it stopped fitting the
// chip.
//
// THE GATE IS `min-width: 1024px` and it is the same line the bar already
// draws for `.nav-footer--underlaid`: the width at which the drawer stands
// open beside the page rather than over it, i.e. this platform's own
// definition of "desktop". Below it the six words are simply not rendered
// wide — `display: none`, so they cost no layout — and every button falls back
// to the glyph plus its title/tooltip, which is exactly the arrangement the
// cluster had from 2026-08-02 until this ask. The mobile block at the bottom
// of this file therefore needs no new rule: at ≤600px it is already tightening
// a cluster of six icons.
// ── THE FOUR CREATION CHIPS AS ONE MEASURE (2026-08-24, user ask: "for the
// creative ones, help me making them all have the same width on desktop") ────
// A grid whose columns are `1fr`, which in a shrink-to-fit container resolves
// to "every column as wide as the WIDEST one's content" — so SCHEMAS sets the
// measure and POST, LABELS and UPLOADS take it, with no number written down.
// That is the whole reason for a grid rather than a `width` on `.create-btn`:
// the words are content, and a hard-coded box rots the day one of them changes.
//
// ⚠ THIS IS NOT A RETURN TO THE `q-btn-group` deleted two hours earlier. That
// element FUSED the four — one slab, `border-left: none` on all but the first,
// three shared lines instead of eight — and the ask against it was that each
// button be individual. This wrapper draws nothing, fuses nothing and inherits
// nothing to its children: every chip keeps its own rims, its own hover and its
// own 6px of trail either side. It equalises a MEASURE, which is the opposite
// of grouping — four chips of one size read as four peers, where four chips of
// four sizes read as a list.
//
// ONE PROPERTY switches the two states, and the gap is stated in both blocks to
// match `.nav-right`'s own (6px, 4px at ≤600px).
.create-row {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: auto;      // natural widths — the sub-1024px state
  gap: 6px;
  align-items: center;
}
// The phone's two halves round the hub (2026-11-03) — no box above 600px,
// so every chip stays one of the row's own grid items there.
.create-half { display: contents; }

// ── ⭐ AND THE EQUAL-WIDTH OVERRIDE IS GONE (2026-08-31, user ask: "the post
// button has an ugly gap between the icon and the text. Homogenize the inner
// spacing of the post/skeletons/labels/uploads buttons so they have the same
// spacing between text and icon and also on the sides") ─────────────────────
// `.create-row { grid-auto-columns: 1fr }` stood here from 2026-08-24 ("help
// me making them all have the same width on desktop") and it is the direct
// cause of the gap the ask names. THE TWO PROPERTIES CANNOT BOTH HOLD, and
// the arithmetic is short enough to settle it: a chip is
// `pad + grip + gap + rule + gap + glyph + gap + WORD + pad`, and the four
// words measure 26.5 · 61.4 · 40 · 48.3px. Fix every gap and both pads and
// the four widths MUST differ by exactly the word widths; force the four
// widths equal instead and that difference has to be dumped somewhere inside
// the chip. There is no third option, only a choice of where the slack goes,
// and the row has now tried all three places:
//   · split around the whole run (08-24 → 08-31 morning) — pushed the DRAG
//     HANDLE off the left rim by half the slack, which was that ask.
//   · handed to the label, word centred in it (08-31 morning → this ask) —
//     handle flush, but the slack reappeared as a hole between glyph and
//     word, worst on the shortest word. That is the "ugly gap" on POST.
//   · trailing after the word — never shipped; it just moves the same hole
//     to the right rim, where "the same spacing on the sides" forbids it.
// So the ask is really "stop equalising", and the chips size to their content
// now: identical inner spacing on all four, four different outer widths.
// ⚠ `.create-row` STAYS — it still owns the 6px gap and `align-items`, and
// `grid-auto-columns: auto` is what shrink-to-fit already meant below 1024px.
// If the equal measure is ever wanted back, it comes back WITH a decision
// about where the slack lives, not instead of one.

.nav-btn__label { display: none; }

// ⭐ ONE WIDTH, SIDE PADDING, CENTRED FACE (2026-10-12, user ask) — the
// width is `equaliseChips`' measure; the face (glyph + word) centres in the
// spare width while the grip keeps the chip's left end.
@media (min-width: 1024px) {
  .nav-bar .nav-btn.create-btn {
    width: var(--nav-chip-w, auto);
    padding: 0 9px 0 5px; // the left 5px is the grip's own zone (see `.nav-btn__grip`)
    // Quasar's content row WRAPS by default — a word measured a hair wider
    // than its box would drop under the glyph.
    :deep(.q-btn__content) { flex-wrap: nowrap; }
    :deep(.q-btn__content) > .q-icon { margin-left: auto; }
  }
  .nav-bar .nav-btn.create-btn .nav-btn__label { margin-right: auto; }
  // (chat stood in this pair until 2026-10-31 — the chat strip is
  // `--chat-strip-w`, ChatStrip.vue.)
}

@media (min-width: 1024px) {
  .nav-btn__label {
    display: inline;
    font-size: 11.5px; // 9px until 2026-10-12 ("make their inner font a little bigger"), 10.5px until 2026-12-10 ("slightly bigger")
    line-height: 1;
    letter-spacing: 0.05em;   // the `.nasalization` utility's own tracking
    // The words are the chip's ink, not a second colour on the bar: they take
    // whatever `color` the button states. (Until 2026-08-31 that sentence had
    // two exceptions worth naming — the dashboard chip's `--grey-9` and the
    // chat chip's `--ink-2` reached their glyphs through this same seam; both
    // chips are wordless, and both now rest in the bar's one ink anyway.)
    //
    // ⚠ THAT SENTENCE HAS FOUR EXCEPTIONS AGAIN SINCE 2026-09-05 (user ask:
    // "for each button, color the text with the darkest available tone of
    // their respective quasar color tone"). The four creation words are the
    // one place on this bar where a colorway is stated in WRITING, and the
    // rules are below this block. `inherit` is what makes them possible in
    // one line each — the word takes the button's colour, and the button
    // states it.
    color: inherit;
    white-space: nowrap;

    // ⚠ THE WORD DOES NOT STRETCH. It carried `flex: 1 1 auto; text-align:
    // center` for one pass this same day — the way the `1fr` grid's slack was
    // kept off the drag handle — and the very next ask was about what that
    // did: a stretched label centres its word in a run wider than the word,
    // so POST showed ~35px of daylight between its glyph and its letters. The
    // grid stopped equalising instead (see `.create-row` below), which leaves
    // no slack for anyone to absorb and lets this element be what it reads
    // as: a word, sized by its own letters, sitting one 2px gap from the
    // glyph like every other item in the chip's content row.

    // ── ⭐ THE WORDS ARE CARVED INTO THE CHIP (2026-08-31, user ask: "add to
    // the font a subtle shadow that makes the font (not the button) look like
    // it's been carved on a surface … a very subtle depth effect") ──────────
    // LETTERPRESS, the two-lip form: a light lip BELOW the glyph and a faint
    // dark one ABOVE. That order is the whole illusion and it is not
    // interchangeable — this platform lights everything from the top-left
    // (the post flyout's well bevel is built on the same assumption), so a
    // groove cut into the plaque has its FAR wall catching the light at the
    // bottom of each stroke and its NEAR wall in shadow at the top. Flip the
    // two offsets and the same declaration reads as RAISED type instead.
    //
    // ⚠ THE SHADOW IS ON THE WORD, NOT THE CHIP — which is the ask's own
    // parenthesis ("the font (not the button)"). No `box-shadow` went near
    // `.nav-btn`: the chip stays the flat cream tile the bar's doctrine wants,
    // and the depth lives entirely inside the letterforms.
    //
    // BOTH OFFSETS ARE 1px BECAUSE 1px IS ALL THERE IS. The word sets at 9px,
    // so a lip is already a ninth of the cap height — there is no smaller step
    // available, and no blur either: at this size a blurred lip spreads across
    // two or three rows and silts up Nasalization's already-tight counters.
    //
    // ⚠ THE ALPHAS ARE MEASURED, NOT PICKED, AND THE FIRST PAIR WAS A NO-OP.
    // This shipped for one pass at white 0.75 / ink 0.08 — the numbers a
    // letterpress wants on a WHITE page — and rendering it beside a plain
    // `text-shadow: none` at 3× showed the two were indistinguishable. The
    // reason is the surface: `--plaque-flat` is #f8f2e4, so the brightest
    // possible light lip is +7 red, +13 green, +27 blue over the chip's own
    // face. There is no headroom to spend, which means the light lip must run
    // at FULL white to register at all, and the depth cue that actually does
    // the work here is the DARK one. Hence 1.0 / 0.25, and the whole reason
    // the second number looks unsubtle written down: on a cream plaque an ink
    // lip at 0.25 lands about where a white lip at 0.75 would on paper.
    // (Two variants that DID carve harder were rejected for how: both bleached
    // the word to rgba(ink, .70–.78) so the groove could show through it. That
    // buys depth with legibility at 9px, and it would re-break the one-ink row
    // this same sitting just closed — the four words are `color: inherit` off
    // `.nav-btn` precisely so they cannot drift.)
    //
    // ⚠ MAKERS ONLY, for free: chat and dashboard have no label element, so
    // this rule cannot reach them. And it lives inside the 1024px gate with
    // the words themselves — below that there is nothing to carve.
    // The value itself now lives on `.create-btn` as `--chip-carve`, so the
    // word and the glyph beside it cannot drift apart (they are one surface,
    // and their two rules sit either side of the 1024px gate).
    text-shadow: var(--chip-carve);

    // ── ⭐ SLIGHTLY BOLDER, AND NOT VIA `font-weight` (2026-08-31, same ask:
    // "the font of these buttons slightly bolder") ─────────────────────────
    // Nasalization ships as ONE WEIGHT — a single `.otf` declared
    // `font-weight: normal` in app.scss — so there is no bold face to switch
    // to. `font-weight: 500` therefore renders identical to 400 (verified: it
    // still maps to the normal face), and 600/700 make the browser SYNTHESISE
    // bold, which on a geometric display face means smearing each glyph
    // horizontally. Rendered side by side at 3× the faux weights are visibly
    // wider and softer than the stroked ones.
    //
    // ⚠ AND FAUX BOLD WOULD NOW MOVE LAYOUT. Since the equal-width grid went
    // (see `.create-row`), these words SET their chips' widths — synthetic
    // bold changes each glyph's advance, so "make it bolder" would silently
    // re-measure all four chips and the trail's clamp arithmetic with them.
    // `-webkit-text-stroke` thickens the outline symmetrically and touches no
    // metric at all: same advance, same chip, heavier stroke.
    //
    // 0.3px is the "slightly": 0.2 was indistinguishable from plain at this
    // size and 0.4 lands on 600-faux's weight, which is past what was asked.
    // `currentColor` keeps it on the chip's own ink, so this cannot become a
    // second colour on a bar that just went to one.
    -webkit-text-stroke: 0.3px currentColor;
  }
}

@media (min-width: 1024px) {
  .identity-slot { flex: 0 0 auto; width: auto; max-width: var(--nav-id-w); }
}

// (`.nav-bar .chat-btn` — the chat CHIP's own rule: glyph-only, the shared
// 2px rhythm, the grey-4 / grey-10 pressed state — stood here 2026-07 →
// 2026-10-31. The chip became the chat STRIP, ChatStrip.vue, which carries
// its own styles; the pressed state lives on the strip's head there.)

// Dashboard — IT WAS "THE ONE GREY CONTROL ON THIS BAR" (2026-08-10) and that
// distinction ENDED ON 2026-08-23, when the user's ask took every button on
// this bar to one flat cream face: a chip cannot be the neutral one on a bar
// where neutral is the only thing there is. What that pass DELETED here is the
// resting face and rim (a `--grey-3` plate with a `--grey-4` hairline, the
// plaque-and-border pair of the box this button opens, worn so the control
// read as a chip of its own panel); what it KEPT is the ink and the pressed
// state. So the argument survives one level down: the glyph is still the
// flyout family's `--grey-9`, and the panel-is-standing state is still a
// DARKER GREY rather than an accent — the pressed state of a grey object.
// That reading is if anything cleaner now, because the darker grey it steps to
// is the trail's own family showing through the chip.
.nav-bar .dashboard-btn {
  // THE BLOCK'S BUTTON (2026-09-02): fills the `.nav-end` cell — the whole
  // 31px content row, like the identity chip beside the stack strip — in
  // the bar's own `--plaque-coat`, no rim (the cell's hairline is its edge),
  // no radius, no grip, no translate. It wore `.nav-btn` as a trail chip
  // from 2026-08-23 to 09-02; every chip declaration is gone with the class.
  flex: 1 1 auto;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  padding: 0 0 0 var(--nav-cell); // the left puzzle column (2026-12-10)
  border: 0;
  border-radius: 0;
  background: var(--plaque-coat);
  color: var(--ink-1);

  .q-icon { color: var(--ink-1); }

  // The bar's one shared hover, `.nav-btn`'s.
  &:hover { background: var(--grey-3); }

  // ── THE PRESSED STATE KEEPS THE GREY ARGUMENT the chip carried since
  // 2026-08-10: this is the one control whose standing state is a DARKER
  // GREY rather than an accent — the board's own `--grey-4` lines-and-well
  // family showing through. If it is ever re-toned, `--grey-4` is the tone
  // to walk to; the bar's own cream never is (a button in its bar's coat
  // disappears).
  &.is-active {
    background: var(--grey-4);
    color: var(--grey-10);

    .q-icon { color: var(--grey-10); }
  }
}

// ── NO BUTTON BUNDLE ANYMORE (2026-08-23, user ask: "separate each button so
// that each one of them is an individual button"). `.nav-bundle` +
// `.create-bundle` are DELETED with the `q-btn-group` they dressed — every
// declaration in them (24px box, square corners, `--plaque-flat` face,
// `--grey-6` rim, the shared hover) is `.nav-btn`'s in `_components.scss`, so
// the four create buttons simply took that class and the two rules had nothing
// left to say. Two things the group did are gone WITH it and are worth naming,
// because they were the point of grouping: `border-left: none` on all but the
// first — the four shared three lines, so the slab read as one object cut into
// quarters — and the aqua `.create-bundle` hover, the last per-family hover on
// a bar that now answers the pointer in one grey everywhere. What separates
// them today is `.nav-right`'s own 6px gap, which is what separates every
// other chip on the bar.

// ── The two RAIL BLOCKS at the bar's ends ───────────────────
// One grammar, mirrored (2026-08-02). Each is its side's column continued
// down through the bar — the drawer's 42px mini rail on the left, the parked
// pinned column on the right — so the window is bounded by two matching
// vertical strips that run from the crown strip to the bottom of the screen.
// Both wear the columns' darker brown-4 coat instead of the bar's own plaque
// (--brown-1 when that pairing was struck; a --light-cream sheet under a
// --grey-3 veil since 2026-08-17 — the plaque got PALER, so the step that
// states these blocks reads deeper than it did, not shallower), and both are
// exactly --dock-rail-w wide COUNTING the hairline that
// closes them (hence the `- 1px`) — the left block + `.nav-left`'s
// `border-right` = 42px, the same 42px `q-drawer` gets from `:mini-width`, so
// the drawer's rail and this block share both edges to the pixel.
//
// NEITHER CASTS A SHADOW ANYMORE (2026-08-02). They wore the shared
// `--shadow-side-edge` (the burger's mirrored, x-offset sign flipped) to read
// as raised strips lying on the bar — but an inward cast is ink painted onto
// the plaque right where it meets the block, which both darkened the bar and
// made each 41px block read ~5px wider than the 42px column above it. The
// blocks are flat now and state their edges with tone alone.
.burger-slot, .tack-slot {
  width: calc(var(--dock-rail-w) - 1px);
  flex: 0 0 auto;                          // never compressed, at any width
  align-self: stretch;
  display: flex;
  align-items: center;
  justify-content: center;                 // the chip floats centred, padded both sides
  background: var(--brown-4);
}

// ── Pin tack ────────────────────────────────────────────────
// The SLOT is the parked pinned column continued down through the bar: the
// hairline before it + this box add up to exactly `--dock-rail-w` (42px) flush
// against the screen edge, so that hairline lands on the same pixel as the
// parked column's own left border and the two read as one uninterrupted
// right-edge column (the PIXEL still lines up; the ink no longer matches —
// that divider went brown-3 with the bar's other hairlines on 2026-07-24,
// while the column's border above stays brown-4. What carries the edge down
// here is the brown-4 BLOCK, not the line.) It wears the column's DARKER brown-4 coat
// (2026-07-24) instead of the bar's own plaque (a --light-cream sheet under a
// --grey-3 veil since 2026-08-17, --brown-1 before), and casts the shared
// `--shadow-side-edge` leftward ON TOP of the bar — the same cast the stack/
// pins widgets throw above it, so the whole right-edge column reads as one
// raised strip. `position: relative` + z-index keep that cast above the bar's
// own plaque and the create bundle beside it.
.tack-slot {
  margin-left: -6px;                       // cancel .nav-right's gap — butt against it
}

// The chip itself is a small CIRCLE with no inner padding, floating in its
// slot. It was 28px — the parked column's own chip box — until the bar went to
// 2/3 height on 2026-08-02: 28px leaves under 2px of air in a 31px content
// box, so the chip is 24px here while the column's chips upstairs keep their
// 28px. The floating rhythm is what the two share, not the diameter.
//
// And since 2026-08-22 (user ask) the BOX is ALL they share. The two chips wore
// ONE skin — the drawer's Back button — from the day this block was twinned; the
// tack left it for the node panel's round pill and the burger kept it, so the
// rule split in three: the box both still share, then a skin each.
.nav-bar .tack-btn,
.nav-bar .burger-btn {
  width: 24px;
  height: 24px;
  min-width: 24px;
  min-height: 24px;
  padding: 0;
  border-radius: 50%;

  // The glide that tips the pushpin and stands the burger on end — shared,
  // because it belongs to the BOX's behaviour and to neither skin.
  .q-icon { transition: transform 0.14s ease; }
}

// ── BURGER: the drawer's Back button, NOT Quasar's push preset ──────────────
// A flat inverted brown chip — solid brown-8 fill, matching brown-8 rim so there
// is no contrasting outline, brown-1 glyph, a hairline inset highlight along the
// top, and a brown-7 lift on hover. The tack wore this too until 2026-08-22.
.nav-bar .burger-btn {
  background: var(--brown-8);
  border: 1px solid var(--brown-8);
  color: var(--brown-1);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25);

  .q-icon { color: var(--brown-1); }

  &:hover:not(.q-btn--disable) {
    background: #5d4037;                   // Quasar brown-7 — lifts on hover
    border-color: #5d4037;
  }
}

// ── TACK: NodeMini's ROUND PILL, moved here (2026-08-22, user ask: take "the
// rounded one with the node icon inside" from the top-left corner of the node
// viewer quoted in the post cards and "use it on the bottom right's pin button",
// "instead of teal-13, use red-13") ─────────────────────────────────────────
// The material arrives whole from `.node-mini__round-pill`: a `--grey-3` fill, a
// `--grey-5` hairline RING outside the box and SEAM inside its bottom edge (both
// box-shadows, for the pill's own reason — the one border is spent on the base,
// and a shadow follows `border-radius` where an outline may not), a 2px coloured
// BASE curving along the bottom arc, `--grey-8` ink, and the hairline stroke that
// thickens a small glyph without enlarging it. ONE line differs: the base is
// `--red-13` where the pill's is teal, and that is the whole distance between the
// two objects — same material, different thing. The DIAMETER stays this chip's
// 24px rather than the pill's 18px: the slot was built around 24, and 18 is a
// fact about a header row, not about the material.
//
// What this REPLACES is an inverted brown chip whose entire grammar was VALUE —
// a dark face going pale to say pinned. The pill is a pale object in both states,
// so the state moved onto the MARK: the base closes into a full 2px ring and the
// pushpin takes the same red as ink. Hover deliberately stays off that colour
// (the face lifts to `--grey-1` instead) — the rule recorded on --teal-12/-13 is
// that an object's own mark and the pointer's are never the same at once.
.nav-bar .tack-btn {
  background: var(--grey-3, #eeeeee);
  border: 0;
  border-bottom: 2px solid var(--red-13, #ff1744);
  box-shadow:
    0 0 0 1px var(--grey-5, #bdbdbd),
    inset 0 -1px 0 var(--grey-5, #bdbdbd);
  color: var(--grey-8, #616161);

  .q-icon {
    color: var(--grey-8, #616161);
    -webkit-text-stroke: 0.35px currentColor;
  }

  // A pale chip lifts by going PALER — the mirror of the dark chip's rule in the
  // pinned column, and the reason hover has no business borrowing the base.
  &:hover:not(.q-btn--disable) { background: var(--grey-1, #fafafa); }

  // Pinned: the base closes into a ring and takes the rim's job with it, so the
  // grey hairlines stand down (`box-shadow: none`) instead of doubling it.
  &.is-pinned {
    border: 2px solid var(--red-13, #ff1744);
    box-shadow: none;
    color: var(--red-13, #ff1744);

    .q-icon { color: var(--red-13, #ff1744); }
    // 22° rotation to mimic a pushpin pressed in.
    .q-icon.tack-filled { transform: rotate(-22deg); }

    &:hover { background: var(--grey-1, #fafafa); }
  }
}

// The quarter turn that stands the burger on end while the drawer is
// collapsed. The shared chip rule above already transitions `transform` on
// `.q-icon` (it is what tips the pushpin), so toggling the drawer ROTATES
// the mark rather than swapping it — the two icons share the three-bar
// figure, so `menu_open` lands on the same shape mid-turn.
.nav-bar .burger-btn .burger-glyph--upright {
  transform: rotate(90deg);
}

// The burger does NOT invert the way the tack does. The tack's pale face
// states a fact about the PAGE (this element is pinned) that nothing else on
// screen carries; the drawer's own presence states its state already, and a
// permanently pale chip on the left would break the twinning the whole block
// exists for. The glyph alone says which way the toggle goes.

// ── ⭐ `.create-btn` HAS A RULE AGAIN (2026-08-31, user ask: "please make the
// icons carved-looking too and the font of these buttons slightly bolder") ──
// It had been a NAME with nothing behind it since 2026-08-23, when its aqua
// hover went and the four chips took `.nav-btn` whole (see the note where
// `.nav-bundle` was). It earns a rule now because this is the first thing in
// months that is true of these FOUR and not of the six: the two lookers are
// wordless, so "carve the glyph the way the word is carved" has no meaning on
// them, and their 17px glyph is the whole chip where these are 15px marks
// beside a word.
//
// `--chip-carve` IS THE DIAL AND IT IS DECLARED ONCE. The word's carve and the
// glyph's have to move together or the chip stops reading as one surface, and
// the two live in different blocks (the word's is inside the 1024px gate with
// the words themselves; the glyph's is not, because the glyph is there at
// every width). A shared custom property is the only way to keep one number
// in one place across that split — the same trick `--nav-trail-h` plays for
// the band and its chips. Anything nested in a `.create-btn` inherits it, so
// the label rule below just reads `var(--chip-carve)`.
//
// ⚠ THE `>` IS LOAD-BEARING: the grip's handle is a `.q-icon` too, one level
// deeper inside `.nav-btn__grip`. The direct-child combinator reaches the
// BODY glyph and misses the handle, which is exactly right — the handle is
// chrome shared with chat and dashboard, and carving it on four chips only
// would break the one-part-repeated row the previous ask just bought. (The
// witness reads its glyphs the same structural way, for the same reason.)
// ⭐ THE HANDLE IS CARVED TOO (2026-10-12, user ask: "add to this icon the
// same 'carved' effect with the subtle shadow as the button's text"). The
// argument above held while the handle was chrome shared with uncarved
// chips; every chip that carries a handle (the three makers + chat, a
// slider chip again the same day) now carves it, so the row still reads as
// one part repeated — and chat's glyph takes the carve with it.
.nav-bar .create-btn {
  --chip-carve:
    0 1px 0 rgba(255, 255, 255, 1),
    0 -1px 0 rgba(var(--ink-rgb-deep), 0.25);

  :deep(.q-btn__content) > .q-icon,
  .nav-btn__grip .q-icon { text-shadow: var(--chip-carve); }
}

// ⭐ THE ROACH IS A PATH, NOT A LETTER (2026-11-02): `text-shadow` never
// reaches an SVG glyph, so the BUGS chip states the same carve as two
// drop-shadow filters (white below, a hair of ink above — the pair above,
// read as light), and its LIT state below swaps them for the bloom.
.nav-bar .create-btn--bugs :deep(.q-btn__content) > .create-btn__roach {
  filter:
    drop-shadow(0 1px 0 rgba(255, 255, 255, 1))
    drop-shadow(0 -1px 0 rgba(var(--ink-rgb-deep), 0.25));
}
.nav-bar .create-btn--bugs.is-active :deep(.q-btn__content) > .create-btn__roach {
  filter:
    drop-shadow(0 0 1px color-mix(in srgb, var(--chip-rim) 80%, transparent))
    drop-shadow(0 0 3px color-mix(in srgb, var(--chip-glow) 70%, transparent));
}

.pins-count-badge {
  font-size: 0.62em !important;
  padding: 0 4px !important;
  min-height: 12px !important;
  letter-spacing: 0;
}

// The event spine's unread count on the chat button — same tiny amber
// treatment as the pin tack's counter (they share the bar; one voice).
// ⚠ The rule MOVED to ChatStrip.vue with the badge (2026-10-31): a scoped
// rule here cannot reach an element another component renders.

// ⚠ IT FLOATS AT EVERY WIDTH AGAIN (2026-08-24) — and the round trip is worth
// keeping, because it is the same rule read twice. Quasar's `floating` pins the
// count to the button's top-right and half-hangs it off the corner, which is
// right whenever that corner holds nothing. For the one day the chip wore the
// word MESSAGES, the corner belonged to the word's last letter and the count
// sat on top of it, so a `min-width: 1024px` block dropped `position: static`
// on it and the count read AFTER the word — "MESSAGES 3". The ask that took the
// word away took the collision with it, and the override is DELETED rather than
// left standing: a static badge on a glyph-only chip would widen a box whose
// whole point is that the glyph fills it.

// ── ⭐ THE INNER BUTTONS ARE PUZZLE PIECES (2026-12-08, mobile redesign T4,
// user asks: "every other inner button is a full puzzle piece. Reuse the
// header's jigsaw grammar"; desktop: "a bold, thick border for a slight 3D
// look, in the same colour as the piece's own text") ─────────────────────────
// Each creation chip is cut to `foot-jig` (_tokens.scss): its two sides
// square waves of one checker cell (`--nav-cell`), the right side's teeth on
// rows 0 and 2, the left side's on rows 1 and 3, so two neighbours attached
// one cell into each other (utils/puzzleMagnets.js) interlock with no seam.
// The chip IS the band's four rows (25px), so its rows are the board's.
// The old rims (the glass edge's border + four inset lines) cannot follow
// a stepped outline: the edge is drawn by two clipped bands instead —
// `::before` the bold rim (2px → 1.5px on 2026-12-10, "slightly thinner") in the word's own ink (`--chip-word`), lit at
// the top and shaded at the bottom, `::after` a 1px white bevel inside it.
// The content stays out of the two puzzle columns (the padding).
.nav-bar .nav-btn.create-btn {
  clip-path: var(--foot-jig-piece);
  border-color: transparent;
  border-width: 0;
  box-shadow: none;
  padding-left: calc(var(--nav-cell) + 3px);
  padding-right: calc(var(--nav-cell) + 3px);
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 0;
    box-shadow: none;
    pointer-events: none;
    z-index: 1;
    clip-path: var(--foot-jig-piece-rim);
    background: linear-gradient(
      color-mix(in srgb, var(--chip-word) 72%, white),
      var(--chip-word) 50%,
      color-mix(in srgb, var(--chip-word) 78%, black)
    );
  }
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 1;
    clip-path: var(--foot-jig-piece-bevel);
    background: rgb(255 255 255 / 55%);
  }
}
// The grip re-centred between the rim's inner edge and its hairline (its
// −5px reach was measured from the old 1px border, not the puzzle column).
.nav-bar .nav-btn.create-btn .nav-btn__grip { margin-left: 0; }
// The word-less widths (601–1023px) — eight whole cells, so even here every
// edge stands on the grid (≥1024 the four share `--nav-chip-w`, snapped to
// whole cells by `equaliseChips`).
@media (min-width: 601px) and (max-width: 1023px) {
  .nav-bar .nav-btn.create-btn { width: calc(var(--nav-cell) * 8); } // 8 × 6px since the five-row band (8 × 6.25px before)
}
// The hub's base is a piece too: eight cells of mount (the arch over the
// disc) + one puzzle ear each side (NavHub.vue `.nav-hub__mount::before /
// ::after`), ten cells in all — the slider reads its body that wide
// (`OUTSET_CELLS`, utils/trailSlider.js).
.nav-hub--bar { --hub-mount-pad: calc((var(--nav-cell) * 9 - var(--hub-d)) / 2); } // nine 6px cells since 2026-12-10

// ── ⭐ THE LABELING QUEUE'S PIECE (2026-12-10 — the template note has the
// ask). Eight cells (`--nav-queue-cells`: one puzzle column each side, the
// glyph seat, centred — six until the grip + hairline came the same evening;
// they went 2026-12-11 and the glyph took their room), the band's interior high, both sides `foot-jig`, ONE CELL
// into the chat bubble at its flow seat so the two interlock by default.
// The face is the chat strip's coat (it was that strip's head until today);
// the rim is the creation chips' 1.5px recipe in the chat colorway's
// brown-7 — the bubble's own outline ink. The button inside keeps its
// glyph, count chip and menu; it just fills the seat between the columns.
// `.nav-settings`, the gear beside the roach, is the same piece in grey.
.nav-settings { --chip-word: var(--grey-9); }
.nav-queue { --chip-word: var(--brown-7); }
.nav-queue,
.nav-settings {
  --nav-queue-cells: 8;
  position: relative;
  flex: 0 0 auto;
  align-self: center;
  width: calc(var(--nav-cell) * var(--nav-queue-cells));
  height: calc(var(--nav-band-h) - 2px);
  margin-left: calc(-1 * var(--nav-cell));
  padding: 0 var(--nav-cell);
  box-sizing: border-box;
  display: flex;
  background: var(--strip-coat);
  clip-path: var(--foot-jig-piece);
  touch-action: none;
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 1;
    clip-path: var(--foot-jig-piece-rim);
    background: linear-gradient(
      color-mix(in srgb, var(--chip-word) 72%, white),
      var(--chip-word) 50%,
      color-mix(in srgb, var(--chip-word) 78%, black)
    );
  }
  align-items: stretch;
  justify-content: center;
  :deep(.label-queue-btn) {
    flex: 1 1 auto;
    width: auto;
    min-width: 0;
    justify-content: center;
  }
  :deep(.label-queue-btn__count) { top: 2px; right: 0; }
}
@media (max-width: 600px) {
  .nav-settings::before { clip-path: var(--foot-jig-piece-rim-1); background: var(--chip-word); }
}
// ⭐ BUGS, WORD-LESS AND DENSE (2026-12-10, user ask: "remove the title from
// the bugs button … so it looks like the labeling queue one, but with the
// roach … Make sure both buttons are satisfyingly dense"): the queue
// piece's eight cells and anatomy — puzzle column · roach, centred · puzzle
// column (grip + hairline gone 2026-12-11) — out of `EQUAL_CHIPS`. The extra class out-ranks the
// chips' shared width at every breakpoint.
.nav-bar .nav-btn.create-btn.create-btn--bugs:not(.create-btn--bugs-phone) {
  width: calc(var(--nav-cell) * 8);
  min-width: 0;
  padding: 0 var(--nav-cell);
  :deep(.q-btn__content) { gap: 0; justify-content: center; flex-wrap: nowrap; }
  :deep(.q-btn__content) > .q-icon { margin-left: 0; }
  touch-action: none; // the face is the drag handle now (no grip since 2026-12-11)
}

// ── The top-edge cast is GONE (2026-08-02) ─────────────────
// `.nav-top-shadow` — the lifted transparent sibling box that traced the bar
// at z 3040 to throw a ~9px cast upward — is deleted along with every other
// effect touching this bar. The bar's `border-top` states the edge on its
// own, and the bar now reads as the same flat material as the left drawer,
// which is the point.

// ── MOBILE (2026-08-02) ────────────────────────────────────
// Kept in sync with the 600px breakpoint in `css/_components.scss` and
// MOBILE_MQ in `stores/windows.js`. The bar has ONE job at 375px: hold both
// end blocks at their full 42px and fit the middle cluster beside them
// without a single button riding over another. (⚠ It said the rail blocks
// were "the ONLY way to reach the drawer (burger) and to pin the page (tack)
// on a phone, since the stack/pins side widgets are hidden at this width" —
// true until 2026-09-23, when both strips came back to the phone in one
// bubble each and took the tack's job with them; see `showTack`.)
//
// The rail blocks are already `flex: 0 0 auto` and the slack track is
// `minmax(0, 1fr)`, so the compression all happens in the right cluster:
// every gap tightens, both hairline dividers drop (the cluster is short
// enough here to read as one group without them), and each button loses its
// side padding down to the icon plus a hair.
@media (max-width: 600px) {
  // ── ⭐ THE CREATION ROW IS CENTRED ON A PHONE (2026-09-23, user ask: "for
  // mobile version only, center the schemas/posts/labels/upload buttons") ──
  // Until today the slack sat LEFT of the cluster (`.nav-center`), so the four
  // chips were packed against chat with ~90px of bare bar beside the identity
  // cell. The bar is SYMMETRIC at its two ends — identity and dashboard are
  // both 42px (`--nav-id-w` = `--nav-dash-w`) — so once the middle cell takes
  // the whole run between them it is centred on the screen, and a three-track
  // grid inside it centres the row:
  //
  //   minmax(0, 1fr)   auto   minmax(max-content, 1fr)
  //   (empty)          row    the lookers (chat + tack)
  //
  // The outer tracks are EQUAL fr shares, which is what centres the middle
  // one; the right one's `max-content` floor is what keeps chat and the tack
  // whole. When the lookers need more than their half (69px — which happens
  // below 375px with the 144px row), the grid gives the right track its
  // content width and the left one the rest, so the row slides left by
  // EXACTLY the deficit instead of colliding: 7px at 360, 27px at 320, still
  // 4px clear of chat. Centred outright at 375 and up.
  .nav-bar { grid-template-columns: auto minmax(0, 1fr) auto; }
  .nav-center { display: none; }
  // ⭐ AND THE TWO OUTER TRACKS ARE THE TWO STRIPS' SEATS (2026-09-23, when
  // the stack and pins strips came back to the phone — user ask). Both are
  // fixed overlays outside this grid, each `--strip-phone-w` (41px) wide at
  // its own end — the stack beside the identity cell, the pins beside the
  // dashboard block — so each track reserves one: the left by its `minmax`
  // floor, the right through `.nav-looks`' padding (chat + the pins seat =
  // 69px, the very sum chat + tack made). At 375 both fit in their 69.5px
  // halves and the row stays centred to the pixel; the shift-by-deficit law
  // above still covers anything narrower.
  // ⚠ 2026-09-30: the LEFT seat is gone — the stack strip moved up into the
  // header rail beside Back — so the left track's floor is 0 again.
  // ⭐ 2026-10-31 — CHAT TOOK THE LEFT TRACK (user ask: "For mobile version,
  // just attach the chat button to the left, next to the entity section,
  // making it like stick to it (preserve the visible border, but make the
  // button the same height as the entity section)"). The lookers' group
  // (chat alone on a phone — `showTack` keeps the tack off) stands in
  // track 1 at its START, so its left edge is `.nav-left`'s brown-3
  // hairline (no padding, no gap: stuck), and track 3 is now just the PINS
  // STRIP's seat, its floor `--strip-phone-w`. Both outer tracks are still
  // equal fr shares with content floors, so the row stays centred: at 375
  // the halves are ~70px, chat's 32 and the pins' 45 each fit inside one.
  // Both cells name `grid-row: 1` — a definite column BEFORE the previous
  // item's would otherwise be auto-placed on a second row.
  // ⭐⭐ 2026-11-03 — THE HUB ON THE SCREEN'S CENTRE, TWO CHIPS EACH SIDE
  // (user ask: "make sure they're properly arranged, distributed evenly and
  // with the big round upload one being centered"). The row was a 3-track
  // grid with chat (+ the roach, butted) in track 1, the four makers' row
  // centred in track 2 with the hub THIRD of four — 18px right of the
  // screen's centre — and the pins seat in track 3. Now `.create-row` IS the
  // whole run between the two end cells and the grid lives in it:
  //
  //   45 · minmax(0, 1fr) · hub · minmax(0, 1fr) · 45
  //        BUGS · POST            SCHEMAS · LABELS
  //
  // The two 45s are the run's equal side paddings — the PINS STRIP's fixed
  // seat at the right (`--strip-phone-w`) and, mirrored, the CHAT head's at
  // the left (absolutely seated against the identity section's hairline,
  // where the 2026-10-31 ask stuck it, and as wide as the pins strip since
  // this ask — ChatStrip's phone block). Equal pads + equal fr halves +
  // identity ≡ dashboard (42 = 42) = the hub on the screen's centre line,
  // and each half spreads its two chips with `space-evenly` over runs of
  // the same length. The hub's side margin is its mount's own reach past
  // the 36px disc (3px), so the gap to the painted arch is the chips' gap:
  // six equal gaps from chat to pins (10.3px at 390).
  .nav-right {
    position: relative;
    display: flex;
    align-items: stretch;
    padding: 0;
    gap: 0;
  }
  // ⭐ THE ROW IS A PACKED CHAIN (2026-12-08, T4 — "there's only room for
  // all the pieces together, so fit them across the bar … with puzzle knobs
  // and holes landing on the checker squares"). The three-track grid that
  // centred the halves round the hub is gone: the row is a plain flex run
  // starting at the chat bubble's right side, every piece one cell into the
  // one before it (`margin-left: −cell`, the first into the chat bubble's
  // teeth), each as wide as `phoneFit` packed it (inline `width`), the last
  // one cell into the pins bubble's. Whole cells end to end, anchored where
  // the board is — so the cut lands on the squares.
  .create-row {
    flex: 1 1 auto;
    min-width: 0;
    display: flex;
    align-items: center;
    padding: 0;
    gap: 0;
  }
  .create-half { display: contents; }
  .nav-bar .nav-btn.create-btn {
    margin-left: calc(-1 * var(--nav-cell));
    min-width: 0;
    padding-left: var(--nav-cell);
    padding-right: var(--nav-cell);
    // a 1px rim in the word's ink on a phone — the bold coin edge is the
    // desktop's ask
    &::before { clip-path: var(--foot-jig-piece-rim-1); background: var(--chip-word); }
    &::after { content: none; }
  }
  // The hub's row seat: its box is `--hub-piece-w` (nine cells, packed) — the
  // disc centred, a mount of seven cells, an ear each side.
  .nav-hub--row {
    --hub-mount-pad: calc((var(--hub-piece-w, 54px) - 2 * var(--nav-cell) - var(--hub-d)) / 2);
    margin: 0 calc((var(--hub-piece-w, 54px) - var(--hub-d)) / 2) 0 calc((var(--hub-piece-w, 54px) - var(--hub-d)) / 2 - var(--nav-cell));
  }
  // The lookers' group holds the tack alone now (chat lives in `.nav-left`).
  .nav-looks { display: contents; }

  .nav-divider { display: none; }

  // ⚠ THE PHONE GOES WIDER THAN THE DESKTOP, DELIBERATELY (2026-08-23). The
  // base chip is 24px on 2px of padding — "very tiny", so a 17px glyph fits a
  // 19px box — and this rule OVERRIDES it upward, which reads backwards in a
  // block whose whole job is tightening. It is the one dimension where the two
  // arguments differ: on the desktop these numbers buy the glyph its size in a
  // row full of words; here there are no words (the six are gated at 1024px)
  // and the number that matters is the TAP TARGET, where 22px is under any
  // reasonable floor. So the chips keep 28px of width and 4px of side padding
  // on a phone and the row still fits 375px with the rails at their full 42px.
  .nav-bar .nav-btn {
    min-width: 28px;
    padding: 0 4px;
  }

  // ── ⭐ AND THE FOUR CREATION CHIPS ARE WIDER (2026-09-23, same ask: "make
  // them slightly wider") — 28 → 33px. Still wordless (the words are gated at
  // 1024px), so the extra 5px is face either side of the 15px glyph. 33 is a
  // BUDGET, not a taste pick — the widest chip that keeps the row exactly
  // centred at 375px, this project's reference phone: the middle cell is
  // 291px there, the lookers need 69 + a 4px gap on each side, so the row may
  // be 145px, and 4 × 33 + 3 × 4 = 144. (36px was tried first and slid the
  // row 5.5px left of centre at 375.) Odd on purpose too: 33 − 2px rims − 8px
  // pad = 23, so the 15px glyph sits on whole pixels. The tab each chip parks
  // gets a `33 − 2 × 7px flare` = 19px body — its 12px glyph inside 2px rims.
  // Chat keeps the 28px floor above.
  // ⭐ 33 → 31px on 2026-09-26, BY THE SAME BUDGET: the two strips grew 41 →
  // 45px for the bubble's shoulders (`--strip-phone-w`), so the lookers need
  // 73 + a 4px gap on each side of the 291px cell, the row may be 137px, and
  // 4 × 31 + 3 × 4 = 136 (33 would slide the row 3.5px left of centre — the
  // 36px slip again, smaller). Still odd: 31 − 2 − 8 = 21, whole pixels round
  // the glyph. The parked tab's body follows: 31 − 14 = 17px around its 12px
  // glyph. The width is what the centring leaves, as it was on 09-23.
  .nav-bar .create-btn { min-width: 31px; }
  // (THE ROACH BESIDE THE CHAT HEAD — 26px, butted to the head, a 25px chip
  // hung at the top of the 31px cell — stood here 2026-11-02 → 11-03: "it's
  // missing a piece down". It is a 31px creation chip in the row's left half
  // now and wears the same rule as the other three.)

  // No grips on a phone (2026-08-30, the slider pass): six handles+hairlines
  // cost ~90px this bar does not have at 375px, the docks run edge to edge
  // here (`translate: none` in the ≤900px block — there is no half-width
  // window left to align with a button), and `trailShiftOf` reads 0 on
  // mobile so the chips sit on their flow seats regardless of what a desktop
  // session persisted.
  .nav-bar .nav-btn .nav-btn__grip,
  .nav-bar .nav-btn .nav-btn__grip-rule { display: none; }

  // ── AND THE ROW RE-CENTRES WHEN THE HANDLE GOES (2026-08-31, the
  // homogenize ask). `.q-btn__content` packs from the start edge on the
  // desktop so the six grips line up at the left rim — but with the grips
  // hidden here, a phone chip is a lone 17px glyph in the 18px content box
  // that `min-width: 28px` floors it to, and start-packing leaves that 1px of
  // slack all on the right (measured: 5px left, 6px right). Nothing to anchor
  // to and no word to absorb it, so the glyph goes back to the middle. It is
  // the same argument as upstairs read from the other side: pack left when a
  // handle starts the run, centre when the chip is only its glyph.
  .nav-bar .nav-btn :deep(.q-btn__content) { justify-content: center; }

  // (The four create buttons were the widest thing in the cluster and took
  // their own mobile rule through `.nav-bundle` until 2026-08-23 — they wear
  // `.nav-btn` now, so the rule above already tightens all six.)

  // (The creation row's 4px gap stood here — the halves' `space-evenly`
  // spaces the chips since 2026-11-03.)

  // (`.tack-slot { margin-left: -4px }` stood here — the tack butting chat on
  // a phone. The tack stopped rendering on phones 2026-09-23; the pins strip
  // took its seat, and `.nav-looks`' padding is that seat.)

  // ── ⭐ A PHONE TAB IS GLYPH-ONLY, LIKE ITS CHIP (2026-09-23, user ask:
  // "make sure their respective attached minimized tabs match their width
  // properly"). The tabs were always ADDRESSED to their chips here
  // (`minitabStyle` measures whatever is mounted), but two things broke the
  // match: the 24px body floor (the tab's own 16px now — see minitabStyle)
  // and the NAME, which kept `max-width: 9ch` and a 3px gap in a body that
  // never had room for it — at the old 28px chips the label clipped to
  // nothing and shoved the glyph off-centre. A chip down here is its glyph, so
  // its tab is too: the name and the draft count go (the tab's `title` still
  // says what it restores), the side padding goes, and the glyph centres in
  // the 19px body whose flares land on the chip's two rims. `trailShiftOf`
  // reads 0 on mobile, so nothing translates.
  .minitab { padding: 2px 0 0; gap: 0; }
  .minitab__label, .minitab__meta { display: none; }
}

// (The ≤353px stack stand-down lived here until 2026-09-30 — the strip left
// the footer for the header rail, and the left track has no floor to drop.)
</style>
