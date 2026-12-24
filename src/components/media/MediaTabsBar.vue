<template>
  <!-- The minimize band — a strip of the platform's chrome coat
       (`--plaque-coat`) at the side bands' own 15px (2026-08-21 user ask:
       same height as the drawer's top frieze bar), rimmed in 1px of
       `--grey-6` and lettered in `--grey-8`, its tabs cut from the same
       material (2026-08-17 user asks; the rim walked 2px → 3px over the
       next day and back to 1px with the 08-21 height;
       it was a light-grey `--grey-4` strip rimmed and lettered in indigo,
       `--indigo-4` edges + `--indigo-10` marks, from 2026-08-06),
       ABOVE the crown strip (not on it: `--media-tabs-h` moves the whole
       top chrome down for it, 2026-08-05), carrying one tab per parked
       viewer; clicking a tab restores its window
       (docs/plans/floating-media-viewer.md). ALWAYS MOUNTED — it is the
       rail the viewers hang from, so it stands there empty as readily as
       full, and its space is a constant nothing has to animate.

       The row fills from the RIGHT edge leftward and never passes half
       the screen; `parked` is reversed so the newest tab is the leftmost
       — the growing end — and every older tab keeps the slot it had.

       IT STOPPED BEING ONLY MEDIA'S BAND on 2026-08-10 (user ask: the
       skeleton flyout parked here too) and stopped hosting TWO families on
       2026-08-17, when the fusion made every window one family — the
       flyout viewers, element and media faces alike. The row keeps its
       normalized `{ key, icon, name, restore }` shape from the two-family
       era: the strip never learns what a window holds, which is what let
       the families merge under it without it moving. The posture is why
       this strip is their home: a floating box retreats UPWARD, out of
       the way of the page it was covering, where a docked window folds
       back down into the bar it rose from. -->
  <div class="media-tabs" role="toolbar" aria-label="minimized windows" :style="{ '--planet-dx': planetDx + 'px', '--back-dx': backDx + 'px', '--fwd-dx': fwdDx + 'px' }">
    <!-- ── THE INLAID FRIEZE BAND (2026-08-22, user ask: "take the cyan-indigo
         frieze bar from the post cards and incrust it on the top navigation
         header of the whole screen") ──────────────────────────────────────
         THE POST CARD'S BAND, moved here whole. It stood on the feed's cards
         from 2026-08-07 — born as a mirrored pair bracketing the label lane,
         down to one survivor, up to the card's first seam — and this is where
         it ends up: ONE motif for the whole window instead of one per card,
         which is what a thirty-card column had been asking for all along (a
         figure repeated thirty times down a scroll is a texture; the same
         figure once, at the top of the screen, is a crown).
         It is INLAID, not laid on: the rail's face is `lead + band + pad`, so
         cream shows above it and a little cream shows beneath it, and the band
         never touches either of the rail's own edges. Everything about the band
         itself came across unchanged — `slim`, the `--grey-8` plaque, the
         indigo→cyan paint on the wave, the `0.55 × --frieze-h + 2px` dial —
         and only the two 1px rules were restated, in this bar's ink rather
         than the card's (see the style block).
         Decorative: `pointer-events: none` from the component, on a parent
         that is already `none`.
         ⭐ SINGLE WAVE AGAIN SINCE 2026-08-30 (user ask: "change the double
         svg pattern to the single-SVG one. You can copy the friezes on the
         main feed container") — `slim` is BACK ON, which UNDOES the
         2026-08-27 exchange's header half: that pass took `slim` off so
         both waves drew (the dense interleave the feed's bars had carried)
         while the feed's bands took the one-wave pattern in trade. Both
         surfaces now run the SAME single-wave pattern — layer two alone,
         mask `b`, the wave with the full-width centre rule, exactly what
         `.feed-container__edge` draws — so the exchange is superseded, not
         half-reverted: nothing went back to the feed. The COLORING held
         through every pattern move — grey-8 plaque, the one cyan→indigo
         ramp — until the SAME DAY'S LATER ASK finally moved it ("making
         its background color the same as the bar, and re-painting the
         gradient part with grey-4", then "pls try grey-6 and remove the
         top and bottom borders"): that pass coated the plate, greyed the
         wave and deleted the band's two 1px rules — and the SITTING'S LAST
         ASK ("invert the frieze pattern on the top nav bar with the bottom
         footer nav bar one") swapped colorings with the footer trail, which
         had preserved this band's old dress: grey-8 plate, teal-11 flat,
         the cyan→indigo ramp — BACK, unframed (the rules stayed gone), the
         quiet grey-6-on-coat moving downstairs (see the style block). The
         pixel-drawn geometry the
         exchange paid height for survives too — band 13px, `auto 13px`, 1px
         a row, rail 18px total — because `slim` reads the fit/carve dials
         since this same ask (it hardcoded `auto 117%` + its halved carve
         before, which would have squeezed the mask and grimed the band; see
         FriezeBar's slim block). The arithmetic lives on `--media-tabs-band`
         in _tokens.scss and the dials in the style block.
         ⭐ TWO WAVES AGAIN SINCE 2026-09-07, AND THEY RUN AT EACH OTHER (user
         ask: "changing the frieze pattern of the top nav bar by adding
         another frieze but that is horizontally mirrored … we want the waves
         to encounter each other. Use the complementary pattern from the
         bottom footer nav bar friezes"). `slim` came OFF and `counter` went
         on — the second depth's return by exactly the route the style block
         has named since 2026-08-30 ("if the second depth ever comes back, it
         starts by taking `slim` off the template, not by re-dialling"), and
         the pattern it returns with is the FOOTER TRAIL'S complement: mask
         `a`, the wave the trail draws beside this one's mask `b`, which is
         the only pattern the platform HAS that is complementary to what was
         already here. What `counter` adds on top of the plain pair is the
         ask's own word — mask `a` arrives HORIZONTALLY MIRRORED
         (`mercury-wave-a.svg`, the existing mirror partner of the default
         `-mirror` corner; no new asset), so its spirals open against `b`'s
         instead of trailing them and the two meanders meet down the band.
         ⚠ THE GEOMETRY DID NOT MOVE, which is the whole reason this is a
         one-line template edit: every default `slim` was carrying here is
         already stated as a dial below — `--frieze-bar-h`, `auto 13px`,
         `carve: none`, `pad: 0` — so the band is the same 13px at 1px a row
         it has been since 2026-08-27; only the second layer appears.
         ⭐ ONE WAVE AGAIN SINCE 2026-09-26 (user ask: "the top nav header
         bar's inner frieze looks weird doubled out like that. Let it be a
         single HD thin svg tire" — read as *tira*, a strip). `counter` came
         OFF and `slim` went back ON, the second time this band has walked
         that way (2026-08-30: "change the double svg pattern to the
         single-SVG one"). What "doubled out" names is the −11px phase
         itself: the offset that FINISHED `counter` is the one where the
         tile is SYMMETRIC about the centre rule, and at ONE ink a symmetric
         pair does not read as two waves meeting — it reads as one motif and
         its reflection, a chain of closed medallions, each 21-column tile a
         diamond bracketing two mirrored spirals. The device that made the
         pair legible is what made it look doubled. So the ask is answered
         by the variant the platform already names for it — `slim` IS the
         single thin wave (one layer, mask `b`, the wave with the centre
         rule, the same pattern the feed's bands draw) — and "HD" is the
         pixel-drawn fit `slim` reads through the dials since 08-30:
         `auto 13px` in the 13px band, one motif cell per CSS pixel,
         crispEdges, two tones and not one blended pixel in the band (the
         witness samples the paint to say so). Nothing in the geometry
         moved: band 13px, rail 18px, pad 0, carve none. Wave one's dials
         LEFT WITH THE LAYER again — the tone and the −11px shift — since
         `slim` v-ifs the layer out and a dial on an undrawn band is the
         trap FriezeBar's slim notes name; the 09-07 record stands in the
         style block as tombstones. ⚠ THIS WAS `counter`'s LAST HOST (the
         footer trail's band went 2026-09-23), so the variant is unhosted
         now; its recipe and the −11px lesson stay in FriezeBar for the next
         band that wants the opposed pair. -->
    <!-- ── ⭐ THE AURORA (2026-09-26, user ask: "take a good pastel color
         palette from all the -11 quasar tones of our color palette and then
         build a gradient that slowly twists in a pretty loop of random smooth
         slow gradients of those colors transmutating into another. like a
         sunrise-sunset endless thing … apply it onto the friezebar svg inside
         the top header nav bar pls. make it move smooth to my eyes") ─────
         The band's WAVE IS PAINTED BY A LIVE GRADIENT now: `ref="frieze"`
         hands this element to `useAurora` (setup), which writes
         `--aurora-paint` inline at ≤30fps, and the style block's dial hands
         it to FriezeBar's `-paint` seam (⭐ 2026-09-28: the mount is
         `ref="band"`, the ROW both friezes stand in, and it writes the
         mirror property beside it — the next note). Nine pastel stops off a WHEEL of the
         palette's -11 accents in hue order, an arc of ~3 tones across the
         width drifting right, breathing and bending, the wheel turning once
         every ~4 min — the composable's header has the whole construction.
         Nothing geometric moved: still `slim`, one wave, mask `b`, 13px,
         `auto 13px`, pad 0, carve none; the plate stays `--grey-8`, which is
         what makes pastels read as ink. Reduced motion holds one frame. -->
    <!-- ── ⭐ THE BAND IS TWO FRIEZES AND A SLIDING SEAM (2026-09-28, user
         ask: "split it internally in two parts separated by a slidable
         section incrusted in the middle by default … place [the logo]
         inside the slidable section … frame it inside of a cream colored
         hexagonal frame i can slide across the top nav bar … split the
         inner friezebar with color animation into two frieze bars, except
         the second one, on the right side must have its inner svg pattern
         and animation mirrored vertically so both frieze bars converge to
         the middle … if i slide the new logo frame, the friezes expand or
         contract horizontally accordingly"; then, the same sitting: "add to
         it a bottom tab, just like the top nav bar tabs that attach to the
         bottom, but just make it read in bold nasalization 'pathos.cloud'
         and let the image logo framed above") ─────────────────────────
         `.media-tabs__band` is a flex ROW at the band's 13px — LEFT frieze │
         SEAM │ RIGHT frieze — standing where the one band stood. The left
         one is the band as it was (slim, mask b-mirror, the sky at 90deg)
         with its mask ANCHORED AT ITS RIGHT EDGE (`--frieze-bar-wave-two-
         shift: 100%`); the right one wears `flip` — mask b PLAIN, which by
         construction is b-mirror reflected — anchored at its left edge, and
         reads the sky's MIRROR (`--aurora-paint-mirror`: the same nine stops
         at the same instant under 270deg, written beside `--aurora-paint`
         by the ONE `useAurora` mount, on this row now). Both tiles meet at
         the seam as a motif and its reflection, and both skies drift TOWARD
         the seam. A mask swap and a second angle — never a `scaleX(-1)`,
         FriezeBar's law (a transform mirrors the carve's light with the
         motif).
         THE SEAM sits at `--logo-frac` of the band's travel (0 = the left
         end, 1 = the right, 0.5 = the middle and the default): the left
         frieze's basis is `(100% − seam) × frac`, the right takes the rest,
         so dragging the badge grows one band by the pixels it takes from
         the other. Drag = pointer capture on the seam; arrow keys walk it
         2% (10% with shift), Home/End to the ends; the fraction is
         remembered under `pathos_header_logo_x` and CLAMPED so the hexagon
         never rides under the Back/Forward plates (their boxes measured, so
         the phone's 33px pair clamps differently from the desktop's 59/76).
         THE BADGE: a flat-top HEXAGON WITH ROUNDED CORNERS — a cream frame
         (`--plaque-flat` — THE RAIL'S OWN LIPS wrapped round: 2px of
         coat, the 1px grey-6 rule, the 1px grey-8 pad, exactly the feed
         rails' recipe the rail itself wears now, under a thin cast)
         around a face of THE DARKEST INDIGO (`--indigo-10`; for an hour
         the page's own starfield layers) with the cream planet mark over
         it, centred by measurement — INSIDE THE BAR: the rail's face, 48
         × 21, top edge to rim, the face the band's own 37.6 × 13 (user asks: "constraint the pathos.cloud icon frame to be
         inside the top navigation bar … crop it all around and reduce
         padding so it can be distinguished"; then "use this logo instead
         [a transparent PNG] … make the background match how the stars of
         the main background look … make the frame bolder/thicker and also
         make its corners be rounded. make sure it is sticking to the very
         top. it has a slight gap from the top right now" — ⚠ the "gap"
         was the 1px GREY-6 RIM the frame wore outside the cream: measured,
         the badge's row 0 was the rim and the cream began at row 1, and
         against the rail's cream top a grey line above a cream frame reads
         as a gap. The rim is GONE; the frame is the top row).
         The walk that got here, all 2026-09-28: a 38px regular hexagon
         BELOW the rail with a name plate 20px under it ("why is it
         floating?") → 40 × 18 inside the bar with a plate that WAS a parked
         tab reading "pathos.cloud" → the plate's text removed and its 14px
         given to a 38 × 32 hexagon ("so the icon looks bigger") → back
         inside the bar, cropped and thinned. The name lives in the seam's
         `title`. The seam's gap is NARROWER than the hexagon — 24 against
         40 — so the friezes' ends run under its wedges at every row of the
         band and the badge reads as set INTO the band. -->
    <!-- ⭐ 2026-12-01 — THE BAND IS A CHECKER (user ask: "changing the neon
         friezebar on the header from the friezebar pattern into a checkered
         pattern, like the one on the footer, but instead of colored tiles,
         make those tiles transparent so i can see the starry background
         behind through"). The two aurora friezes and their `useAurora` sky
         are RETIRED; one board fills the row — the footer's own cream tile
         (`--nav-band-check`: cream squares, the grey-5 inner line, the
         bathroom glaze) whose other half is OPEN, and nothing under it is
         opaque (the rail's coat paints the lip rows only — `.media-tabs`'s
         background note), so the holes are the page's starfield. The row
         (`ref="band"`) stays the seam's measuring box for `logoFrac`. -->
    <div ref="band" class="media-tabs__band" :style="{ '--logo-frac': logoFrac }">
      <div class="media-tabs__checker" aria-hidden="true" />
    </div>
    <!-- ── THE BACK BUTTON (2026-08-31, user ask: "relocate the back button
         from the left drawer into the top header nav bar"; the drawer is
         hidden the same day) — INSIDE the rail since the follow-up ask
         ("place the back button inside the header, not like a tab. Make it
         occupy all the available height of the bar"): a full-height block
         at the rail's LEFT end, seated on the bar's own box the way the
         identity section seats on the footer — an opaque plate over the
         inlaid band (paint cannot carry a control), closed by the rail's
         own rim ink on its right edge, the bar's bottom rim running
         unbroken beneath it. It spent its first hour as a `.media-tabs__tab`
         hanging BELOW the band at this end. `pointer-events: auto` because
         the band itself is click-through paint; disabled on the history
         stack's first entry it stays visible but mutes — an affordance
         that vanishes teaches nothing. -->
    <!-- ── ⭐ ON A PHONE THE PAIR IS TWO ARROWS AND NO WORDS (2026-09-26,
         user ask: "on the mobile versions only, make the top nav bar not
         display the 'back' or 'forward' labels since they take up a lot of
         space. Also use different signs for back and forward. find bigger
         material arrows"). ≤600px (`MOBILE_Q` = the style block's query):
         the words hide (`display: none`, style block), the glyph becomes the
         LONG arrow of Material Symbols — `sym_o_arrow_left_alt` here,
         `sym_o_arrow_right_alt` on Forward — which spans the full em box
         where `arrow_back`'s head-heavy arrow uses two thirds of it, drawn
         at 15px in the 17px face instead of the desktop's 12px; the blocks
         close to glyph + pads (~33px) and the parked-tab row's right inset
         follows Forward down (90 → 40px). The desktop pair is untouched:
         `arrow_back` / `arrow_forward` at 12px beside their words.
         ⭐ 2026-09-29 EVE — NO WORDS ANYWHERE, DOUBLE CHEVRONS, DENSER (user
         ask: "remove their text completely for both mobile and desktop
         modes and also replace the icons with material
         keyboard_double_arrow_left and keyboard_double_arrow_right icons.
         Make the buttons containers denser by reducing their inner padding
         and making the icons bigger"): one glyph per button at every width
         — `sym_o_keyboard_double_arrow_left` / `_right` (Material Symbols,
         the font the phone's long arrows already proved loaded) at 19px in
         the 21px face, pads 9 → 3px; the `isPhone` glyph swap and its
         matchMedia listener are gone with the words (a name that no longer
         differs needs no query). The button's accessible name is its
         `title` + `aria-label`. ⭐ 2026-12-23 (user asks): one plain arrow
         each, `sym_o_arrow_back` / `_forward` ("use arrow icons instead of the
         double >> things"), and both are PIECES of the header's magnets on a
         desktop: a press that travels drags them along the bar, a press that
         does not goes back / forward. So "nothing to go back to" is
         `aria-disabled`, not `disabled` — a disabled button takes no press. -->
    <button
      type="button"
      class="media-tabs__back nasalization"
      :class="{ 'is-disabled': !canGoBack }"
      :aria-disabled="!canGoBack"
      :title="phone ? 'Back' : 'Back — drag to move it along the bar'"
      aria-label="Back"
      @pointerdown="pieceDown('back', $event)"
      @pointermove="pieceMove"
      @pointerup="pieceUp"
      @pointercancel="pieceUp"
      @keydown="pieceKey('back', $event)"
      @click="pieceClick(goBack)"
    >
      <span class="jig-edge" aria-hidden="true" />
      <q-icon name="sym_o_arrow_back" size="22px" class="media-tabs__glyph" />
    </button>
    <!-- FORWARD — the pair's other half at the rail's RIGHT end (the ask
         that followed the in-bar move: "add a forward one at the right end
         of the header too"). Mirrored composition: the word leads, the
         glyph closes, so each button's arrow points at the screen edge it
         walks toward. Forward regains a surface here for the first time
         since the bar's console was emptied on 2026-08-02 — enablement is
         the pair's OWN traversal ledger (`forwardDepth`; the script's note
         walks the three ready-made truths that each failed first). -->
    <button
      type="button"
      class="media-tabs__forward nasalization"
      :class="{ 'is-disabled': !canGoForward }"
      :aria-disabled="!canGoForward"
      :title="phone ? 'Forward' : 'Forward — drag to move it along the bar'"
      aria-label="Forward"
      @pointerdown="pieceDown('fwd', $event)"
      @pointermove="pieceMove"
      @pointerup="pieceUp"
      @pointercancel="pieceUp"
      @keydown="pieceKey('fwd', $event)"
      @click="pieceClick(goForward)"
    >
      <span class="jig-edge" aria-hidden="true" />
      <q-icon name="sym_o_arrow_forward" size="22px" class="media-tabs__glyph" />
    </button>
    <!-- ── ⭐ THE PLANET, RIGHT OF FORWARD — THE RAIL'S HANDLE (2026-10-08, user
         ask: "detach the icon container with the planet from the frieze bar
         and let it be on the right of the >> button … for the planet icon
         container-button, if I grab it, I should be able to move the header
         nav bar up and down the screen, vertically (making the feed
         container shorter and freeing up space at the top of the screen)").
         The badge itself is unchanged — the same hexagon, the same lips'
         layers inward, the same planet (36 wide on a phone: the style block's
         second set of paths) — but it is OUT of the band: an absolute block
         on the rail's face, `--media-tabs-sep` right of Forward, which stands
         on the feed's right rail (the free seat, no feed page, is right of
         Forward's free seat). The seam it rode for ten days is empty and
         follows it (the band note). Its drag is VERTICAL now and moves the
         WHOLE RAIL — `--header-y`, composables/useHeaderSlide, the script
         note — so `role=slider` turned vertical, its max the feed's floor.
         ⭐ ON THE RAIL'S SEAT: Back and Forward are not at the screen's
         ends any more while a feed is up — Back stands ON the feed's LEFT
         rail and Forward ON its RIGHT one, each the rail's own x and width
         (user ask: "attach them at the very same width of the left and right
         frieze bars of the feed container"); the row between them is the
         stack's glass with a perforated grip each side (the next note). All
         of it is CSS off `--feed-rail-*` (useSeamAnchor paints the feed's
         rails on `<html>`); the free seat is the rules that stood before. -->
    <div
      v-if="!phone"
      ref="planetEl"
      class="media-tabs__planet"
      role="slider"
      aria-label="pathos.cloud — slide the bar up or down the screen"
      aria-orientation="vertical"
      :aria-valuemin="0"
      :aria-valuemax="slideMax"
      :aria-valuenow="headerY"
      tabindex="0"
      :title="slide ? 'pathos.cloud — drag it along the bar, or up and down to slide the bar' : 'pathos.cloud'"
      @pointerdown="planetDown"
      @pointermove="planetMove"
      @pointerup="planetUp"
      @pointercancel="planetUp"
      @keydown="planetKey"
      @dblclick="planetHome"
    >
      <!-- ⭐ 2026-12-23: a puzzle piece in the bar's cream, the planet carved
           into it in dark greys (user ask: "invert its coloring so that its
           transparent background is cream instead … like it's been carved
           inside the cream plate"). It was a hole in the board with a cream
           planet for its first hours. -->
      <span class="jig-edge" aria-hidden="true" />
      <span class="media-tabs__planet-mark" aria-hidden="true" />
    </div>
    <!-- ── ⭐ THE PANE ARROW — A PHONE'S ONE SWITCH (2026-12-08, user ask,
         docs/plans/mobile-redesign.md T1: the planet, its turned seat and its
         drag are GONE on a phone; "a new arrow button on the header bar").
         It stands in the planet's old seat — the rail's right end, the
         `--phone-feed-reserve` column the parked tabs' wall hangs under —
         and flips the windows store's `mobilePane`: in 'feed' the rail
         stands under the side viewer's search head and the arrow points
         DOWN (open the viewer); in 'viewer' the rail sits on the footer and
         it points UP (back to the feed). Only on a sliding rail (MainLayout)
         while the feed page holds a side viewer (`paneable`). -->
    <button
      v-else-if="slide && paneable"
      type="button"
      class="media-tabs__pane"
      :class="'is-' + pane"
      :title="pane === 'viewer' ? 'Show the feed' : 'Open the side viewer'"
      :aria-label="pane === 'viewer' ? 'Show the feed' : 'Open the side viewer'"
      :aria-expanded="pane === 'viewer' ? 'true' : 'false'"
      @click="flipPane"
    >
      <span class="jig-edge" aria-hidden="true" />
      <q-icon :name="pane === 'viewer' ? 'sym_o_keyboard_arrow_up' : 'sym_o_keyboard_arrow_down'" size="22px" class="media-tabs__glyph" />
    </button>
    <!-- ── ⭐ THE GRIPS — TWO PERFORATED GLASS PLATES (2026-10-08, user ask:
         "extend the nav stack glass section end-to-end so it covers the inner
         space of the feed width but inside the header bar, buuut on its sides,
         add a couple of oval holes that let me see the header frieze bar from
         behind. Make sure the holes look like we've perforated the glass. Put
         a separation between them, the >>, << buttons and also the stack
         container. Now, if I grab those new sections with holes around the
         holes (not the holes), I should be able to drag the feed container so
         I can move it horizontally across the screen"). One plate each side
         of the stack's glass (StackPanel — a sibling that seats itself
         between them off the same four numbers), `sep` of bare band between
         every two pieces. Each plate is the stack strip's own glass recipe
         with an oval CUT OUT of it (a mask, so the pane, its blur and its rim
         all stop at the hole's edge and the band reads through crisp) and a
         punched lip drawn in the hole — `-hole`, the ONE child that is not a
         handle: a press that lands on it is refused (`gripDown`), a press on
         the glass around it is handed to the feed's move (useSeamAnchor
         `shiftSeam` → FeedPage's gesture, captured on this very plate).
         Drawn only while the feed publishes its rails: with no feed there is
         nothing to move.
         ⭐ 2026-10-12 — THE GRIPS AND THE PAIR TRADE SEATS (user ask: "make
         the ovals vertical instead of horizontal and exchange them with the
         << and >> buttons so those buttons are now inside … fit [the oval
         handles] inside the feed friezebar lips, that … should be extended
         upwards, from the feed container to the top nav header bar (only
         extend the lips, not the frieze bar). Also make the lips cast a little
         subtle shadow over the friezebar. Extend the shadow to the header bar
         too"). Each plate now stands ON its rail, the rail's own width: the
         rail's two 2px coat LIPS and its inner rim run on up through the
         header to y=0, and the glass fills the 13px channel between them
         (over the header's own band — the vertical frieze does not climb),
         cut by an UPRIGHT oval. The lips' cast (`--rail-lip-cast`) shades
         the channel's two edges in both places, the feed rail's band and
         this plate's glass. Back and Forward took the plates' old slots,
         `sep` inside the rails, `--media-tabs-pair-w` wide.
         ⭐ 2026-12-23 — THE OVALS ARE GONE, THE FRIEZE CLIMBS (user ask: "for
         this rectangles with ovals inside, let's remove them and just extend
         the feed side frieze bars where they where … add to them puzzle
         squares on the sides (i think 1 square width is enough) so i can then
         attach stuff to them"). Each is its rail carried up through the bar:
         the rail's own frieze between its two lips, its pattern in phase with
         the rail below, and one column of teeth each side in the four-row
         puzzle cut, so any piece locks into it. Still the feed's handle. -->
    <template v-if="onRails">
      <div
        v-for="side in ['l', 'r']"
        :key="side"
        class="media-tabs__grip"
        :class="'media-tabs__grip--' + side"
        :title="phone ? null : 'Drag to move the feed sideways'"
        @pointerdown="gripDown"
      >
        <span class="jig-edge" aria-hidden="true" />
        <component :is="side === 'l' ? 'FriezeBarVertical' : 'FriezeBarVerticalB'" :lip="side === 'l' ? 'right' : 'left'" slim class="media-tabs__grip-frieze" />
      </div>
    </template>
    <!-- ── ⭐ THE WALL (2026-09-29, user ask, phones only: "rearrange the
         tabs by rotating them 90 degrees to the right and adding a thin grey
         bar on the right of the screen where they're gonna be sticking") ──
         On a phone the parked tabs do not hang under the rail: the row
         below is turned a quarter-turn clockwise and stood along the
         screen's RIGHT edge, and this is the strip it sticks to — a thin
         grey bar from the rail's rim down to the footer's lip, the tabs'
         own face (`--grey-4`) with a 1px `--grey-6` rim on its page side,
         the rail's doctrine in a second orientation: ALWAYS MOUNTED, so
         the tabs' home stands there empty as readily as full. Decorative
         (`aria-hidden`, click-through) and `display: none` above 600px —
         the phone block in the style block is the only place it draws. -->
    <div class="media-tabs__wall" aria-hidden="true" />
    <!-- ── ⭐ THE CHAIN (2026-12-21, user ask: the queue "starts being drawn on
         the left edge of the screen, on the bottom left corner of the header
         … a little piece where the chain starts … flat on the left side and
         puzzle-shaped on the right … on the right side another tiny hybrid
         piece that contains pagination … and >> buttons … like a carusel …
         half of the content of the visible chain gets displaced to the left …
         enable a << button on the left end little piece") ──────────────────
         Three siblings locked by one cell of overlap: the LEFT PIECE (`<<`),
         the row of tabs (the scroller), the RIGHT PIECE (the count + `>>`).
         The chain is as long as its tabs until it meets the screen's right
         edge; from there the row scrolls between two pieces that stand still.
         ON A PHONE the wrapper is `display: contents` and the two pieces are
         not drawn: the row is the wall's, turned, with its own pager.
         A window attached to the rail (FlyoutTopDock) hangs where these tabs
         hang and simply paints OVER them; the tabs keep their slots.
         ⭐ 2026-12-23 (user ask: start "after the right side feed container
         frieze bar instead of the left one"): while a feed is up the chain
         starts at its RIGHT rail's outer edge and follows it (`chainLeft`);
         elsewhere, at x 0. Same ask: the tabs are the windows' own grey, the
         two end pieces stay cream, and every piece is two checkers tall. -->
    <div class="media-tabs__chain nasalization" :style="{ '--chain-left': chainLeft + 'px' }">
      <button
        v-if="tabs.length"
        type="button"
        class="media-tabs__cap media-tabs__cap--l"
        :style="{ '--cap-odd': capOdd + 'px' }"
        :disabled="!canPrev"
        :title="canPrev ? 'Newer minimized windows' : 'Minimized windows — the newest is first'"
        aria-label="Newer minimized windows"
        @click="stepChain(-1)"
      >
        <q-icon name="sym_o_keyboard_double_arrow_left" size="14px" class="media-tabs__glyph" />
      </button>
      <TransitionGroup ref="rowEl" tag="div" name="mtab" class="media-tabs__row" :class="{ 'has-membrane': tabs.length > 0 }" appear @scroll.passive="measurePages">
        <button
          v-for="t in tabs"
          :key="t.key"
          type="button"
          class="media-tabs__tab"
          :data-key="t.key"
          :style="{ '--mtab-snap-w': snapW[t.key] ? snapW[t.key] + 'px' : null, '--mtab-ink': t.ink }"
          :title="'restore ' + t.name"
          @click="t.restore()"
        >
          <span class="media-tabs__edge" aria-hidden="true" />
          <q-icon :name="t.icon" size="12px" class="media-tabs__glyph" />
          <span class="media-tabs__name">{{ t.name }}</span>
        </button>
      </TransitionGroup>
      <button
        v-if="tabs.length"
        type="button"
        class="media-tabs__cap media-tabs__cap--r"
        :disabled="!canNext"
        :title="'Minimized windows ' + range + ' of ' + tabs.length + (canNext ? ' — show older ones' : '')"
        :aria-label="'Older minimized windows, showing ' + range + ' of ' + tabs.length"
        @click="stepChain(1)"
      >
        <span class="media-tabs__count">{{ range }}/{{ tabs.length }}</span>
        <q-icon name="sym_o_keyboard_double_arrow_right" size="14px" class="media-tabs__glyph" />
      </button>
    </div>
    <!-- ── ⭐ THE PAGER (2026-10-13, user ask, phone portrait only: "turns
         into a scroll that allows the tabs to be of a readable size. Then,
         put a button that lets me navigate through the paginated elements;
         order them by most recently minimized") — the wall's tabs are a
         scroll of full-size spines, newest parked at the top, and this key
         at the wall's foot (on the footer's top edge, never over it) turns
         one wall-height page down, wrapping to the first. Drawn only while
         there is more than one page. -->
    <button
      v-if="portrait && pages > 1"
      type="button"
      class="media-tabs__pager"
      :title="'Minimized windows — page ' + page + ' of ' + pages + (page < pages ? ' (next)' : ' (back to the newest)')"
      :aria-label="'Next page of minimized windows, ' + page + ' of ' + pages"
      @click="nextPage"
    >
      <q-icon :name="page < pages ? 'keyboard_arrow_down' : 'keyboard_double_arrow_up'" size="16px" />
      <span class="media-tabs__pager-count">{{ page }}/{{ pages }}</span>
    </button>
  </div>
  <!-- ── ⭐ THE LIPS RIDE ON TOP (2026-11-16, user ask: "make sure the bottom
       and top lip of the friezebar is always on top of everything") ───────
       The rail's two lips — TOP = the lead's coat + the frieze's top rule,
       BOTTOM = the frieze's bottom rule + the pad's coat + the rim — redrawn
       as a click-through layer OUTSIDE the rail's stacking context (z 3125),
       at z 3700: over the rail's own children (Back/Forward, the feed-rail
       grips), the top dock's buttons (3135) and every lifted flyout (3141+),
       under a maximized one (3800). Everything that sits on the bar sits
       BETWEEN them now; the parked tabs hang from the bottom one. The badge
       keeps its seat over both (a hole at the planet's x — it is the seam the
       two friezes converge on, with its own lips cut into its frame). -->
  <div class="rail-lips" aria-hidden="true">
    <div class="rail-lips__lip rail-lips__lip--top" />
    <div class="rail-lips__lip rail-lips__lip--bottom" />
  </div>
</template>

<script>
import { defineComponent, computed, ref, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useFlyoutViewersStore } from 'src/stores/flyoutViewers'
import { chainStart, seamEdge, seamRails, shiftSeam } from 'src/composables/useSeamAnchor'
import { backDx, beginHeaderMove, fwdDx, planetDx, savePlanetDx, settleHeaderSoon } from 'src/utils/headerMagnets'
import { headerY, slideTo, rememberSlide, maxSlide, engageHeaderSlide, releaseHeaderSlide } from 'src/composables/useHeaderSlide'
import { iconForTarget, titleOfTarget } from 'src/utils/mediaKind'
import { windowInk } from 'src/utils/kinds'
import { phonePortrait } from 'src/composables/usePhonePortrait'
import { useWindowsStore } from 'src/stores/windows'
import FriezeBarVertical from 'src/components/layout/FriezeBarVertical.vue'
import FriezeBarVerticalB from 'src/components/layout/FriezeBarVerticalB.vue'

// (THE PHONE QUERY `MOBILE_Q` stood here 2026-09-26 → 09-29 EVE, feeding the
// retired `isPhone` glyph swap — see the pair's template note.)

export default defineComponent({
  name: 'MediaTabsBar',
  components: { FriezeBarVertical, FriezeBarVerticalB },
  props: {
    // ⭐ 2026-10-08: whether this rail SLIDES (the planet's drag, useHeaderSlide).
    // MainLayout's rail does; AuthLayout's — the landing page, nothing to
    // stand in the strip a slide would free — passes false and stays at 0.
    slide: { type: Boolean, default: true }
  },
  setup (props) {
    const store = useFlyoutViewersStore()
    const windows = useWindowsStore()
    const route = useRoute()

    // ── ⭐ THE PHONE'S PANE (2026-12-08 — the template note at the arrow;
    // windows.js THE PHONE'S TWO PANES). `phone` = the store's MOBILE_MQ
    // flag: the planet leaves the template under it. `paneable` = the feed
    // page is up (the side viewer lives there); elsewhere a phone's rail
    // stands at 0 and has nothing to flip.
    const phone = computed(() => windows.isMobile)
    const pane = computed(() => windows.mobilePane)
    const paneable = computed(() => /^\/feed/.test(route.path || ''))
    // ⭐ T3 (2026-12-08): the open windows shrink back into the rail FIRST,
    // then the pane flips — the arrow never carries a window across.
    let flipping = false
    const flipPane = async () => {
      if (flipping) return
      flipping = true
      try {
        await store.collapseOpen()
        windows.toggleMobilePane()
      } finally { flipping = false }
    }
    const router = useRouter()

    // ── THE AURORA (2026-09-26) — the sky painted into the rail's frieze
    // wave. The composable writes `--aurora-paint` inline on its host and
    // the style block wires the dial. ⭐ 2026-09-28: the host is `band`, the
    // ROW the two friezes stand in (a custom property inherits DOWN, and
    // both bands must read one sky), and `mirror` asks for the second
    // property — the same stops at 270deg — the right frieze reads. See the
    // template note and composables/useAurora.js.
    // ⭐ 2026-12-01: the sky is RETIRED with the waves — the band is a
    // transparent checker now (template note) — and `band` is only the
    // seam's measuring box.
    const band = ref(null)

    // ── THE SEAM (2026-09-28, user ask: a slidable logo section splitting
    // the band, "the friezes expand or contract horizontally accordingly").
    // `logoFrac` ∈ [0, 1] is where the seam stands along the band's TRAVEL
    // (band width − seam width); the style block turns it into the left
    // frieze's flex-basis and the right one takes the rest. Remembered in
    // localStorage; 0.5 — the middle — when nothing is remembered.
    //
    // The legal range is measured, not stated: the hexagon overhangs the
    // seam on both sides (`over`), and it must never ride under the
    // Back/Forward plates, whose widths differ by viewport (59/76 on the
    // desktop, 33 each on a phone). `travel()` reads all four boxes at the
    // start of a drag (and once at mount, to clamp a remembered fraction
    // to this viewport's plates).
    // ── ⭐ THE PLANET LEFT THE BAND AND BECAME THE RAIL'S HANDLE (2026-10-08,
    // user ask: "detach the icon container with the planet from the frieze
    // bar and let it be on the right of the >> button … if I grab it, I
    // should be able to move the header nav bar up and down the screen") ──
    // The badge is `.media-tabs__planet` now — an absolute block on the
    // rail's face, `sep` right of Forward (CSS lays it off the feed's
    // published right rail; the free seat, no feed page, is right of
    // Forward's free seat) — no longer the seam's rider. Its drag is
    // VERTICAL: pointer capture, `dy` from the grab, `slideTo` per move
    // (composables/useHeaderSlide — the one writer of `--header-y`), the
    // proportion remembered on release. Arrow keys walk it 8px (40 with
    // Shift), Home = the top, End = as low as the feed's floor allows. The
    // ceiling is measured at the grab (`maxSlide` reads the rail's and the
    // footer's boxes) and stated to the slider role.
    //
    // THE SEAM FOLLOWS THE PLANET. The band is still two friezes converging
    // — on an EMPTY 0px seam now — and the seam stands under the badge
    // wherever the badge is: `logoFrac` is the badge's measured centre as a
    // fraction of the band's width, re-read whenever the rails publish or
    // the window resizes (the badge is laid out by CSS off the rails'
    // edges, so a measure is the only truth). RETIRED with this: the
    // remembered `pathos_header_logo_x`, the seam's free drag and arrow keys,
    // the clamp against the plates (`travel`, which read the stack strip's
    // box as the seam's left wall) and THE GRIP's handoff of the badge's
    // press to the right rail's resize (09-29 PM) — a badge that is not in
    // the band has no travel along it, and the rail's resize is the rail's
    // own gesture again. The anchor's centre (`seamAnchor`) is still
    // published by the feed; nothing here reads it any more.
    const planetEl = ref(null)
    const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
    const logoFrac = ref(0.5)
    const followPlanet = () => {
      const row = band.value ? band.value.getBoundingClientRect() : null
      const p = planetEl.value ? planetEl.value.getBoundingClientRect() : null
      if (!row || !row.width || !p || !p.width) return
      logoFrac.value = clamp((p.left + p.width / 2 - row.left) / row.width, 0, 1)
    }
    const onRails = computed(() => seamRails.value != null)
    watch([seamRails, seamEdge], async () => { await nextTick(); followPlanet() })

    // ── ⭐ THE CREAM PIECES ON THE GRID (2026-12-05, user ask: "and also the
    // stack and backward and forward cream buttons. For those buttons, make
    // their side sides shape be the saw puzzle one too" — _tokens.scss
    // `--jig-shape-4`). On the feed's rails (desktop), Back, the parked stack
    // strip and Forward are jigsaw pieces whose steps stand on the board's
    // column lines and LOCK: Back's left edge moves to the nearest column
    // (40px = 8 cells, so its right edge lands too), Forward likewise, and
    // the strip runs from one cell inside Back's right edge at its OWN width
    // (StackPanel, 273.6px since 12-06), its right end on the nearest column —
    // or, when the rails are narrower than that, to one cell past Forward's
    // left edge. Their boxes are the rails' CSS arithmetic,
    // so the snap is published as offsets on <html> (the strip is
    // StackPanel's): `--jig-back-dx` / `--jig-fwd-dx` (a margin), and
    // `--jig-strip-dl` / `--jig-strip-dw` (a margin and a width delta). The
    // natural boxes are read back as the measured ones less what was applied,
    // so a re-snap never walks. Re-run on resize, on the rails moving, and on
    // the strip resizing or sliding (its `--stack-dx` lives on its style).
    // ⭐ 2026-12-08 (mobile redesign T5) — TWO MOVES. (1) THE SLIDE COUNTS:
    // the strip's natural box is read WITHOUT its `translate` (the 11-18
    // slide, `--stack-dx`) — until today the measured left carried it, the
    // margin cancelled it and the strip never left Back (flow-stack-slide's
    // "Δ 0.0"). Now the margin locks the HOME seat and the slide rides on top
    // (whole cells — the header's magnets lay it on the grid). (2) THE PHONE
    // TOO: "every tab and inner element of the header bar wears the puzzle
    // shape" — on a phone the three pieces are cut at both seats (the feed's
    // rails and the free seat), so the snap runs there as well; the free
    // seat's strip meets Forward FLUSH (no `sep`), which also locks.
    const applied = { back: 0, fwd: 0, planet: 0, dl: 0, dw: 0 }
    const setJig = (k, v) => {
      const px = Math.round(v * 64) / 64 // the layout's own unit (1/64px): what is applied is exactly what is remembered
      if (px === applied[k]) return
      applied[k] = px
      const name = { back: '--jig-back-dx', fwd: '--jig-fwd-dx', planet: '--jig-planet-dx', dl: '--jig-strip-dl', dw: '--jig-strip-dw' }[k]
      document.documentElement.style.setProperty(name, px + 'px')
    }
    const snapCream = () => {
      const html = document.documentElement
      const back = document.querySelector('.media-tabs__back')
      const fwd = document.querySelector('.media-tabs__forward')
      const strip = document.querySelector('.stack-window.is-parked')
      const board = document.querySelector('.media-tabs__checker')
      const phone = window.innerWidth < 601
      const c = parseFloat(getComputedStyle(html).getPropertyValue('--media-tabs-check-cell')) || 5
      const R = board ? board.getBoundingClientRect().right : 0
      const snap = (x) => R - Math.round((R - x) / c) * c
      // ⭐ 2026-12-23: the planet's piece stands on the board at BOTH seats
      // (its outline is cut out of the board, so it must fall on the squares);
      // rounded UP, never back onto the feed's rail
      if (board && planetEl.value) {
        const slid = parseFloat(getComputedStyle(planetEl.value).getPropertyValue('--planet-dx')) || 0 // its slide rides on the home seat, never into it
        const pL0 = planetEl.value.getBoundingClientRect().left - applied.planet - slid
        setJig('planet', R - Math.floor((R - pL0) / c + 0.01) * c - pL0)
      }
      if (!back || !fwd || !board) {
        ['back', 'fwd', 'dl', 'dw'].forEach((k) => { if (applied[k]) setJig(k, 0) })
        return
      }
      const b = back.getBoundingClientRect()
      const f = fwd.getBoundingClientRect()
      // ⭐ 2026-12-23: the pair slides too — its HOME seats are what is snapped
      // (and what the strip's home locks onto), the slides ride on top
      const bL0 = b.left - applied.back - (phone ? 0 : backDx.value)
      const fL0 = f.left - applied.fwd - (phone ? 0 : fwdDx.value)
      const bL = snap(bL0) < 0 ? snap(bL0) + c : snap(bL0)
      const fL = snap(fL0)
      setJig('back', bL - bL0)
      setJig('fwd', fL - fL0)
      if (!strip) return
      // a box mid-transition is not its natural box less the offset — wait
      // for `transitionend` (watchStrip) rather than walk on a frame
      if (strip.getAnimations().some((a) => a.playState === 'running')) return
      const sr = strip.getBoundingClientRect()
      const slid = parseFloat(getComputedStyle(strip).translate) || 0 // the slide rides on the home seat, never into it
      const sL0 = sr.left - slid - applied.dl
      const sR0 = sr.right - slid - applied.dl - applied.dw
      const sep = parseFloat(getComputedStyle(html).getPropertyValue('--media-tabs-sep')) || 4
      const sL = bL + b.width - c
      const meets = Math.abs(sR0 - (fL0 - sep)) < 1 || Math.abs(sR0 - fL0) < 1 // railed: `sep` short of Forward; the phone's free seat: flush
      const sR = meets ? fL + c : snap(sL + (sR0 - sL0)) // its own width, carried from the locked left end
      setJig('dl', sL - sL0)
      setJig('dw', (sR - sL) - (sR0 - sL0))
    }
    let creamRO = null
    let creamMO = null
    let creamStrip = null
    const watchStrip = () => {
      const strip = document.querySelector('.stack-window')
      if (strip === creamStrip) return
      creamStrip = strip
      creamRO?.disconnect()
      creamMO?.disconnect()
      if (!strip) return
      creamRO = new ResizeObserver(() => snapCream())
      creamRO.observe(strip)
      creamMO = new MutationObserver(() => snapCream())
      creamMO.observe(strip, { attributes: true, attributeFilter: ['style', 'class'] })
      strip.addEventListener('transitionend', () => snapCream())
    }
    const resnapCream = () => { watchStrip(); snapCream() }
    watch([seamRails, seamEdge], () => { nextTick(resnapCream) })
    onMounted(() => {
      window.addEventListener('resize', resnapCream)
      nextTick(resnapCream)
      setTimeout(resnapCream, 500) // the feed publishes its rails, and the strip mounts, after the first frame
      setTimeout(resnapCream, 1500)
    })
    onBeforeUnmount(() => {
      window.removeEventListener('resize', resnapCream)
      creamRO?.disconnect()
      creamMO?.disconnect()
    })

    const slideMax = ref(0)
    let slide = null
    const planetDown = (e) => {
      if (!props.slide) return
      if (e.pointerType === 'mouse' && e.button !== 0) return
      slideMax.value = maxSlide()
      slide = { id: e.pointerId, x0: e.clientX, y0: e.clientY, start: headerY.value, axis: null, magnet: null }
      e.currentTarget.setPointerCapture(e.pointerId)
      e.preventDefault()
    }
    const planetMove = (e) => {
      if (!slide || e.pointerId !== slide.id) return
      // ⭐ 2026-12-23 (user ask: "let me move the container (make it draggable
      // horizontally)"): the first 4px of travel choose the axis for the whole
      // gesture. Sideways it is a piece of the row, run by the header's
      // magnets like the rest; up and down it slides the whole bar, as before.
      const dx = e.clientX - slide.x0
      const dy = e.clientY - slide.y0
      if (!slide.axis) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 4) return
        slide.axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y'
        if (slide.axis === 'x') slide.magnet = beginHeaderMove('planet')
      }
      if (slide.axis === 'y') slideTo(slide.start + dy)
      else if (slide.magnet) slide.magnet.moveBy(dx)
    }
    const planetUp = (e) => {
      if (!slide || e.pointerId !== slide.id) return
      if (slide.magnet) slide.magnet.end()
      if (slide.axis === 'y') rememberSlide()
      slide = null
      nextTick(followPlanet)
    }
    // a double-click puts it back beside Forward, as the stack strip's does
    const planetHome = () => {
      if (!planetDx.value) return
      planetDx.value = 0
      savePlanetDx()
      settleHeaderSoon()
    }
    const planetKey = (e) => {
      if (!props.slide) return
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault()
        const cell = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--media-tabs-check-cell')) || 5
        const m = beginHeaderMove('planet', { magnet: 0 })
        if (m) { m.moveBy((e.shiftKey ? 8 : 1) * cell * (e.key === 'ArrowLeft' ? -1 : 1)); m.end() }
        return
      }
      const px = e.shiftKey ? 40 : 8
      let next = null
      if (e.key === 'ArrowDown') next = headerY.value + px
      else if (e.key === 'ArrowUp') next = headerY.value - px
      else if (e.key === 'Home') next = 0
      else if (e.key === 'End') next = maxSlide()
      if (next === null) return
      e.preventDefault()
      slideMax.value = maxSlide()
      slideTo(next)
      rememberSlide()
    }

    // ── THE RAILS' EXTENSIONS (2026-10-08, the grips) — a press on one is
    // HANDED to the feed (`shiftSeam` → FeedPage's move gesture, captured on
    // the extension itself).
    const gripDown = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return
      shiftSeam(e)
    }

    // ── ⭐ BACK AND FORWARD ARE PIECES (2026-12-23, user ask: "turn the << and
    // >> buttons to move back and forward into draggable pieces too"). 4px of
    // travel makes the press a drag, run by the header's magnets; the click
    // that ends a drag is not a navigation. ← / → walk a focused one a cell
    // (eight with Shift), as they do every piece. On a phone nothing drags.
    let piece = null
    let dragged = false
    const pieceDown = (key, e) => {
      dragged = false
      if (phone.value || (e.pointerType === 'mouse' && e.button !== 0)) return
      piece = { id: e.pointerId, key, x0: e.clientX, magnet: null }
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    const pieceMove = (e) => {
      if (!piece || e.pointerId !== piece.id) return
      const dx = e.clientX - piece.x0
      if (!dragged) {
        if (Math.abs(dx) < 4) return
        dragged = true
        piece.magnet = beginHeaderMove(piece.key)
      }
      if (piece.magnet) piece.magnet.moveBy(dx)
    }
    const pieceUp = (e) => {
      if (!piece || e.pointerId !== piece.id) return
      if (piece.magnet) piece.magnet.end()
      piece = null
    }
    const pieceKey = (key, e) => {
      dragged = false // a key's click is always a navigation
      if (phone.value || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return
      e.preventDefault()
      const cell = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--media-tabs-check-cell')) || 5
      const m = beginHeaderMove(key, { magnet: 0 })
      if (m) { m.moveBy((e.shiftKey ? 8 : 1) * cell * (e.key === 'ArrowLeft' ? -1 : 1)); m.end() }
    }
    const pieceClick = (go) => { if (!dragged) go() }

    onMounted(() => {
      if (props.slide) engageHeaderSlide()
      followPlanet()
      // Once more after the feed has published and the row has settled —
      // the planet's seat is CSS off numbers that may land after us.
      setTimeout(followPlanet, 400)
      window.addEventListener('resize', followPlanet)
    })
    onBeforeUnmount(() => {
      window.removeEventListener('resize', followPlanet)
      if (props.slide) releaseHeaderSlide()
    })

    // ── THE PAIR ON A PHONE — the `isPhone` glyph swap (2026-09-26, the long
    // arrows at 15px on phones, `arrow_back`/`arrow_forward` at 12px beside
    // the words on desktop) is RETIRED 2026-09-29 EVE: one double-chevron
    // glyph at every width, no words anywhere (template note).

    // ── The BACK + FORWARD pair (2026-08-31) — Back relocated from the
    // hidden drawer, Forward re-surfaced with it (its last surface was the
    // nav bar's console, emptied 2026-08-02).
    // BACK keeps the drawer button's own test: `history.state.position` is
    // 0 on the tab stack's first entry (not reactive on its own, so the
    // computed takes `route.fullPath` as a dependency).
    //
    // FORWARD'S TRUTH IS THE PAIR'S OWN LEDGER — `forwardDepth`, a counter
    // of browser entries THIS pair left ahead: goBack arms an expectation
    // and the route change it causes increments the depth, goForward
    // decrements it, and ANY navigation these buttons did not cause resets
    // it to zero (a push truncates the browser's forward run; a traversal
    // from browser chrome leaves one we simply do not claim to know
    // about). The button therefore arms exactly when a forward entry is
    // GUARANTEED, and never no-ops.
    //
    // ⚠ Three sources of ready-made truth were tried first, each
    // witness-caught the hour it shipped, and the failures are the spec:
    //  · `history.state.forward` — stamped only on the router's OWN
    //    pushes, null after backing across an absorbed hash navigation
    //    (address bar, `location.hash` from a script): Forward stayed dead.
    //  · bare `position < history.length − 1` — a reload GROWS
    //    `history.length` without moving position (measured: pos 1 / len 2
    //    → reload → pos 1 / len 3), so a fresh landing false-armed.
    //  · `navStore.canGoForward` — the platform's history is SEMANTIC and
    //    restored across sessions: with allegue's server-side stack ending
    //    […feed, labels], a fresh hash walk TO feed matched the entry
    //    behind and read as "back detected", arming Forward while the
    //    browser had nothing ahead. That model is the stack widget's, not
    //    the browser's.
    // The browser deliberately hides its stack index, so certainty only
    // exists about traversals we perform ourselves — hence the ledger.
    const canGoBack = computed(() => {
      void route.fullPath
      return (window.history.state?.position ?? 0) > 0
    })
    const forwardDepth = ref(0)
    // 'back' | 'forward' | null — set just before router.back()/forward()
    // and consumed by the route change it causes. The timer clears a stale
    // expectation if the traversal silently no-ops (a boundary click), so
    // the NEXT unrelated navigation cannot be mis-read as ours.
    let expecting = null
    let expectTimer = null
    const arm = (dir) => {
      expecting = dir
      clearTimeout(expectTimer)
      expectTimer = setTimeout(() => { expecting = null }, 800)
    }
    watch(() => route.fullPath, () => {
      if (expecting === 'back') forwardDepth.value++
      else if (expecting === 'forward') forwardDepth.value = Math.max(0, forwardDepth.value - 1)
      else forwardDepth.value = 0
      expecting = null
      clearTimeout(expectTimer)
    })
    const goBack = () => { if (!canGoBack.value) return; arm('back'); router.back() }
    const canGoForward = computed(() => forwardDepth.value > 0)
    const goForward = () => { if (!canGoForward.value) return; arm('forward'); router.forward() }
    // ── NO ROUTE THE RAIL GIVES WAY TO ANY MORE (2026-08-24, user ask: "make
    // the main public feed container be drawn behind the top navigation header
    // and the footer navigation bar"). `underlaid` and
    // `.media-tabs--underlaid` — the 2026-08-21 twin of the nav bar's
    // step-down, dropping this rail to 2999 on /feed so the column's 3001 could
    // cross it — are DELETED with that bar's. The rail is the ladder's top
    // again on every route, which also restores the 2026-08-18 reading in full:
    // it draws on top of BOTH side columns, their frieze bands included, with
    // no route where the corners take it back.
    // One normalized shape per parked window. The strip hosted TWO
    // families from 2026-08-10 (the media viewers + the feed's
    // single-instance skeleton flyout, its tab in a fixed lead slot);
    // the 2026-08-17 FUSION folded them into one — every parker is a
    // flyout viewer now, so the row is simply the store's parked list,
    // NEWEST FIRST: the row grows leftward from the right edge and a
    // tab, once placed, stays where it was put.
    //
    // A tab's name + glyph are what the window mirrored down as its
    // header resolved (`store.describe`) — same seam, so a tab and the
    // window it restores are never called two different things. The
    // mediaKind fallbacks catch a window parked before its first
    // describe landed — kind-aware since 2026-09-01 (a ref window used to
    // park as a blank paperclip).
    // ⭐ 2026-10-13: on a phone in PORTRAIT the wall reads NEWEST-PARKED
    // first (`parkedByRecency` — the ask: "so I first see what I've just
    // minimized"); everywhere else the spawn order above holds.
    // ⭐ 2026-11-16 — THE STACK EVERYWHERE (user ask: "the tabs re-arrange
    // everytime they're opened and then minimized again. the lastly minimized
    // one should become the first one on the left, displacing the latest last
    // one"): the desktop row reads `parkedByRecency` too — a park puts its tab
    // FIRST on the left and pushes the rest right. The order is saved twice:
    // `parkedAt` in the `__windows` tray (what a reload rebuilds from) and the
    // on-chain WINDOW_STACK path skeleton (GET /nav/window-stack — visit
    // `/#/skeletons/<id>`; its path reads top-first = this row left → right). The spawn
    // order above (`[...store.parked].reverse()`) held until then.
    const tabs = computed(() => {
      const list = store.parkedByRecency
      return list.map((v) => ({
        key: v.id,
        icon: v.icon || iconForTarget(v.target),
        name: v.label || titleOfTarget(v.target),
        ink: windowInk(v.sig), // T3: the window's own header ink (kinds.js)
        restore: () => store.restore(v.id)
      }))
    })

    // NOTHING to set at runtime: `--media-tabs-h` is a constant in
    // _tokens.scss and the top chrome is laid out against it from boot.
    // The first pass had this component claim and release the space as it
    // mounted, which worked and made the whole page hop 4px whenever a
    // viewer parked — a band that is permanent has no such moment.
    // ── THE WALL'S PAGES (2026-10-13, phone portrait) — the row is turned a
    // quarter-turn, so its own x IS the wall's height: a page = the row's
    // clientWidth, the page in view = scrollLeft over it. Measured on the
    // row's scroll, whenever the tabs change, and on resize.
    const rowEl = ref(null)
    const rowNode = () => rowEl.value?.$el || null
    const page = ref(1)
    const pages = ref(1)
    const measurePages = () => {
      const el = rowNode()
      winW.value = document.documentElement.clientWidth
      cellPx.value = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--media-tabs-check-cell')) || 5
      measureChain(el)
      if (!el || !el.clientWidth) { pages.value = 1; page.value = 1; return }
      pages.value = Math.max(1, Math.ceil((el.scrollWidth - 1) / el.clientWidth))
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2
      page.value = atEnd ? pages.value : Math.min(pages.value, Math.floor((el.scrollLeft + 2) / el.clientWidth) + 1)
    }
    // ── ⭐ THE CAROUSEL (2026-12-21 — the chain's template note) — `range` =
    // the tabs in full view ("4–9"), `canPrev` / `canNext` = is there chain
    // past either end. A step moves HALF the visible row, landed on the tab
    // boundary nearest to it, so the first tab in view always locks into the
    // left piece; it moves at least one tab, and stops at the row's end.
    // `goal` is where a step still in flight is heading, so quick clicks add
    // up instead of measuring a moving row. `chainLeft` (2026-12-23) = where
    // the chain starts: past the feed's right rail (useSeamAnchor
    // `chainStart`), 0 with no feed up.
    // `capOdd`: the board's grid is anchored at the screen's RIGHT edge, so
    // the left piece takes the odd px between the start and the grid, and
    // every joint after it stands on a board column line. Both are computed,
    // so a feed under the pointer moves the start and the joints in one paint.
    const winW = ref(document.documentElement.clientWidth)
    const cellPx = ref(5)
    const chainLeft = computed(() => chainStart(seamRails.value, winW.value).x)
    const capOdd = computed(() => (winW.value - chainLeft.value) % cellPx.value)
    const range = ref('')
    const canPrev = ref(false)
    const canNext = ref(false)
    let goal = null
    let goalTimer = null
    const tabNodes = (el) => [...el.querySelectorAll('.media-tabs__tab:not(.mtab-leave-active)')]
    const measureChain = (el) => {
      const n = tabs.value.length
      if (!el || !n) { range.value = ''; canPrev.value = canNext.value = false; return }
      const l = el.scrollLeft
      const r = l + el.clientWidth
      canPrev.value = l > 1
      canNext.value = r < el.scrollWidth - 1
      const full = tabNodes(el)
        .map((t, i) => (t.offsetLeft >= l - 1 && t.offsetLeft + t.offsetWidth <= r + 1 ? i + 1 : 0))
        .filter(Boolean)
      const a = full[0] || 1
      const b = Math.min(n, full[full.length - 1] || a)
      range.value = a >= b ? `${b}` : `${a}–${b}`
    }
    const stepChain = (dir) => {
      const el = rowNode()
      if (!el) return
      const max = el.scrollWidth - el.clientWidth
      const from = goal ?? el.scrollLeft
      const want = from + dir * el.clientWidth / 2
      const ahead = tabNodes(el).map((t) => t.offsetLeft).filter((x) => (dir > 0 ? x > from + 1 : x < from - 1))
      let to = ahead.length ? ahead.reduce((p, x) => (Math.abs(x - want) < Math.abs(p - want) ? x : p)) : (dir > 0 ? max : 0)
      if (dir > 0 && want >= max) to = max
      goal = Math.max(0, Math.min(max, to))
      clearTimeout(goalTimer)
      goalTimer = setTimeout(() => { goal = null }, 700)
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      el.scrollTo({ left: goal, behavior: still ? 'auto' : 'smooth' })
    }
    const nextPage = () => {
      const el = rowNode()
      if (!el) return
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2
      el.scrollTo({ left: atEnd ? 0 : el.scrollLeft + el.clientWidth, behavior: 'smooth' })
    }
    // the tabs' enter slide (0.16s) settles before the row's width is final.
    // A NEW tab on top (something just parked) scrolls the wall back to its
    // first page — "so I first see what I've just minimized". (The desktop's
    // chain too since 2026-12-21.)
    // ── ⭐ THE JIGSAW WIDTHS (2026-12-05 — _tokens.scss `--jig-shape`): on a
    // desktop each tab is a whole number of checker cells wide, so its
    // stepped sides stand on the board's column lines (the row and the board
    // both start from the rail's right edge). CSS cannot round a content
    // width, so the natural one is measured here — the glyph, the gap, the
    // name's full text (`scrollWidth`, past any ellipsis), the pads — rounded
    // UP to the cell and capped at the old 180px ceiling, rounded DOWN.
    // Published per tab as `--mtab-snap-w`, which only the desktop rule reads.
    const snapW = ref({})
    const snapTabs = () => {
      const el = rowNode()
      if (!el) return
      const cell = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--media-tabs-check-cell')) || 5
      const cap = Math.floor(180 / cell) * cell
      const out = {}
      el.querySelectorAll('.media-tabs__tab').forEach((b) => {
        const cs = getComputedStyle(b)
        const glyph = b.querySelector('.media-tabs__glyph')
        const name = b.querySelector('.media-tabs__name')
        const w = (glyph ? glyph.offsetWidth : 0) + (parseFloat(cs.columnGap) || 0) + (name ? name.scrollWidth : 0) +
          parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight)
        out[b.dataset.key] = Math.min(cap, Math.ceil((w + 1) / cell) * cell) // +1: scrollWidth rounds, a sub-pixel short of the text draws an ellipsis
      })
      snapW.value = out
    }
    watch([tabs, phonePortrait], ([now], [before]) => {
      nextTick(() => {
        const el = rowNode()
        if (el && now[0] && now[0].key !== before?.[0]?.key) { goal = null; el.scrollTo({ left: 0 }) }
        snapTabs()
        measurePages()
        setTimeout(measurePages, 220)
      })
    })
    // the start moved: the row's room did too (the count, the two keys)
    watch(chainLeft, () => { nextTick(measurePages) })
    onMounted(() => {
      window.addEventListener('resize', measurePages)
      nextTick(() => { snapTabs(); measurePages() })
      document.fonts?.ready?.then(() => { snapTabs(); nextTick(measurePages) }) // the name's width is the webfont's, not the fallback's
    })
    onBeforeUnmount(() => window.removeEventListener('resize', measurePages))

    return {
      phone,
      pane,
      paneable,
      flipPane,
      tabs,
      snapW,
      rowEl,
      portrait: phonePortrait,
      page,
      pages,
      measurePages,
      nextPage,
      chainLeft,
      capOdd,
      range,
      canPrev,
      canNext,
      stepChain,
      canGoBack,
      goBack,
      canGoForward,
      goForward,
      band,
      planetEl,
      logoFrac,
      onRails,
      headerY,
      slideMax,
      planetDown,
      planetMove,
      planetUp,
      planetKey,
      planetHome,
      planetDx,
      backDx,
      fwdDx,
      pieceDown,
      pieceMove,
      pieceUp,
      pieceKey,
      pieceClick,
      gripDown
    }
  }
})
</script>

<style lang="scss" scoped>
// ── THE TOP OF THE WHOLE Z LADDER: 3125 (2026-08-18, user ask) ──
// The band was 3105 for its whole life — above the stack widget (3100) so the
// tabs stay clickable across the full width, below the nav footer (3110) and
// the left drawer (3120). That last relation is now REVERSED: the ask is that
// the drawer and the stack widget both start drawing at the very top of the
// screen and that this rail draw ON TOP OF BOTH, "partially covering the
// frieze bar" — so both columns run to y=0 with their own FriezeBar there, and
// this rail lies across the top of those bands (about a third of each when the
// rail was ~6px; since 2026-08-21 it stands at their own 15px and covers them
// edge to edge — the "partial" is now the /feed exception's, see below).
// Nothing else on the ladder moved; 3121–3124 are left free between the drawer
// and this band.
//
// TWO consequences worth knowing:
//  · The band is still click-through PAINT (`pointer-events: none`), so the
//    drawer's and the stack's top pixels keep taking taps through it. Only a
//    TAB is solid, and tabs fill from the RIGHT edge leftward — they reach the
//    drawer's column only on a narrow window with the row near its 50vw cap,
//    where the tab is meant to win anyway now.
//  · On MOBILE the drawer is modal and its backdrop sits at 3115 — under the
//    drawer (3120) by construction, so it cannot dim a band above them both.
//    This rail therefore stands lit over a dimmed page. It is 15px of chrome
//    with no reachable control on it (the tabs are the only hit targets and
//    they sit at the far right), which is why the ask's ordering wins over the
//    dimming; putting the rail back under the backdrop would put it back under
//    the drawer, which is the thing being undone here.
//
// ── THE FACE: `--plaque-coat` since 2026-08-17 (user ask) ──
// It wore the media window's own `--grey-4` coat from 2026-08-05, on the
// argument that band, tab and window are ONE MATERIAL, which is what lets a
// tab flare out of the band instead of being stuck onto it. This band is the
// whole top chrome of the window (the crown strip was deleted 2026-08-12 and
// the page container pads down by `--media-tabs-h` alone), so the ask that
// took the nav bar, the drawer and both side widgets to the shared
// cream-under-veil coat reaches it too: the window's chrome is now one
// material on ALL FOUR EDGES, top rail included.
//
// THE TABS FOLLOWED IT an ask later the same day, reported off the SKELETON
// FLYOUT's minimize (every flyout and viewer parks on this one strip): face,
// rim weight and rim tone all match the band again, so band → flare → tab is
// one material with one line round it, which is the state this strip was
// built in. The tab takes `--plaque-flat` and not `--plaque-coat` because
// its face is also consumed inside the flares' radial-gradient colour stops,
// where a background LAYER LIST is illegal — that token is the coat's
// measured composite as a flat `<color>`, indistinguishable on an opaque
// surface. What the tab no longer matches is the media WINDOW it restores,
// which keeps `--grey-4`: the handle belongs to the strip it hangs from, the
// same way its rim already did after 2026-08-06.
//
// THE RIM UNDER IT IS 1px OF `--grey-6` — 1px → 2px on 2026-08-17 (user ask,
// with the grey-6 repaint) → 3px on 2026-08-18 (user ask: "make the top header
// bar bottom border slightly thicker") → 1px on 2026-08-21 (user ask, with the
// height above: "make its bottom border (and the floating tabs) thinner") — see
// the rule below for what that costs at the seam. What follows is the history
// it replaced, and the argument is worth keeping because it is the one the
// tabs still live by: the 1px `--indigo-4` rim was the tabs' own border
// continued across the window (user ask, 2026-08-06: "so it looks smooth and
// metallic") — the band a machined edge with tabs cut out of it, one line
// running the whole way. That line was `--grey-6` until 2026-08-06,
// when the user moved every EDGE on this strip into the feed colorway and
// every MARK on it to `--indigo-10`: the face stays the window's own neutral
// coat, so the strip reads as grey metal with the platform's indigo scribed
// into it. The edge WALKED UP in one sitting — asked for at `--indigo-6`
// (the feed container's lip), then -5, then here — and the walk is the note
// worth keeping: this is 1px of hue laid the full width of a light band at
// the very top of the screen, where the lip is a short edge read against the
// feed's own coat. At -6 that line RULES the page; at -4, the motif's LIT
// wave, it states the colorway and lets the strip stay a light thing. Depth
// on this edge went the opposite way from the ink beside it, which took the
// family's deepest step — the contrast between the two IS the strip.
// `border-box` + the `+ var(--media-tabs-rim)` in
// `--media-tabs-h` is what keeps the FACE a clean `--media-tabs-band` while
// the rim adds its own pixels to the space the page gives up. The tabs then
// hang from `top: 100%` — the padding box, i.e. the face's underside — so
// each one and its flares PAINT OVER the rim for their own width: the line
// breaks where metal attaches to metal, which is exactly where a rim should
// stop.
.media-tabs {
  position: fixed;
  // ⭐ 2026-10-08: THE RAIL SLIDES — `top` is `--header-y` (inline on `<html>`,
  // composables/useHeaderSlide; the planet's drag writes it), 0 at the very
  // top. Every top-anchored surface reads `--top-chrome-h` = this + the rail's
  // height (_tokens.scss). No transition: the drag is live.
  top: var(--header-y, 0px);
  // The badge's box HEIGHT — the rail's face; its width is a root token
  // (`--media-tabs-hex-w`, 48 / 36 on a phone) the feed's reserve reads too.
  left: 0;
  right: 0;
  box-sizing: border-box;
  // ⚠ ONE SOURCE FOR THE HEIGHT SINCE 2026-08-22: `--media-tabs-h` IS
  // `band + rim`, and the face is now a sum of three dials rather than a
  // constant — restating the arithmetic here would be a third place to keep in
  // step for no gain. (It used to be written out because both terms mattered at
  // a glance; now the terms live in _tokens.scss, where the lead, the band and
  // the pad are declared together.)
  height: var(--media-tabs-h);
  // THE BAND IS THE FACE, LESS A HAIRLINE EACH SIDE (2026-08-22, two asks).
  // It was placed at the bottom of a taller bar first (`justify-content:
  // flex-end` over a 3px `padding-bottom`, 5px of coat above it); the second ask
  // — "reduce the padding … so the whole nav bar matches the height of the left
  // drawer frieze bar" — took the face back to its pinned `15px − rim` and left
  // the band whatever the paddings do not use.
  //
  // ⚠ BOTH PADDINGS ARE LOAD-BEARING ARITHMETIC, not spacing: they are
  // subtracted in `--media-tabs-frieze-h`, so a pixel added here is a pixel off
  // the motif, which is already at its legibility floor (~0.72px a row — see the
  // token). `justify-content: flex-end` is kept for what it STATES rather than
  // what it does: with the band sized to the remainder there is no free space to
  // distribute, and the rule is there so a future trim to the band's height
  // drops it onto the bar's floor rather than floating it in the middle.
  //
  // The tabs are untouched by any of it: `.media-tabs__row` is
  // `position: absolute`, out of this flow entirely, and hangs from `top: 100%`
  // — the PADDING box's underside, which padding does not move. So the strip
  // still attaches to the face's floor and paints over the rim for its own
  // width, exactly as before.
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: var(--media-tabs-lead) 0 var(--media-tabs-frieze-pad);
  // ⭐ 2026-12-01 — THE COAT PAINTS THE LIPS ONLY (the checker ask, template
  // note): two flat strips, the lead on top and the pad at the foot — the
  // footer bar's own construction (`.nav-bar`'s two `--nav-bar-margin`
  // strips) — so the band's rows have NOTHING opaque under them and the
  // checker's open squares see the starfield. `--plaque-flat` is the coat's
  // measured composite (a gradient layer cannot be sized as a strip).
  background:
    linear-gradient(var(--plaque-flat), var(--plaque-flat)) top / 100% var(--media-tabs-lead) no-repeat,
    linear-gradient(var(--plaque-flat), var(--plaque-flat)) bottom / 100% var(--media-tabs-frieze-pad) no-repeat;
  // ── THE RIM: 1px of --grey-6 (1px → 2px 2026-08-17 → 3px 2026-08-18 →
  // 1px 2026-08-21, thinned in the same ask that grew the face to 14px) ──
  // It was 1px of `--indigo-4` — the tabs' own border continued across the
  // window, one line running band → flare → tab, walked up the indigo ramp on
  // 2026-08-06 so the strip read as grey metal with the platform's indigo
  // scribed into it. With the face off `--grey-4` and onto the cream coat,
  // the line goes back to stating the EDGE rather than the colorway: --grey-6
  // is the same ink the post cards draw every line in, on the same
  // `--light-cream` sheet. (The 2px/3px years ran a heavier line because the
  // face was ~4px and the BORDER had to be the bottom of the rail; at the side
  // bands' full height the face does that stating itself, and a thick line
  // under it read as a ledge — so the rim rejoined the platform's 1px ink
  // weight.) Both pixels are declared, never assumed: `--media-tabs-rim` feeds
  // this border, this element's `height` (border-box) and `--media-tabs-h`,
  // the offset every top-anchored surface in the window starts on.
  //
  // THE TABS' RIM FOLLOWED an ask later (user report off the skeleton
  // flyout): their border and both flare arcs read `--mtab-rim` /
  // `--mtab-rim-ink`, which default to this width and `--grey-6`, so one
  // unbroken line runs band → flare → tab again. `--media-tabs-rim` is
  // therefore FOUR numbers now, not three — this border, the band's height,
  // `--media-tabs-h`, and the tab's own edge.
  border-bottom: var(--media-tabs-rim) solid var(--grey-6, #9e9e9e);
  // A soft downward cast (2026-08-17, user ask) — the rail is a raised edge
  // over the page now, not paint lying flush on it. Deliberately NOT the
  // `--shadow-side-edge` family the right-edge column wears (that one is a
  // horizontal cast at 16%, and this bar is 1440px of it — the same opacity
  // reads as a smear across the whole window); deliberately not `--shadow-soft`
  // either, which at 6% disappears against the page's dark canvas.
  //
  // ⚠ WALKED UP ON 2026-08-18 (user ask: "make the top header bar project a
  // little shadow on top of the bars behind") — 12% over 8px at +2px became
  // **22% over 10px at +3px**. The first figure was chosen while this rail sat
  // UNDER the drawer at z 3105, where the only thing its cast could land on was
  // the page; now that the rail is the ladder's top it falls across the drawer's
  // and the stack's frieze bands, and 12% of ink over a carved orange/teal
  // meander on a `--grey-8` plate is very nearly invisible — the bands it is
  // meant to be lying on top of were the one surface it could not state itself
  // against. 22% reads as a soft edge on those plates and still stays quiet on
  // the light chrome below (the feed column, a dock) and effectively invisible
  // on the starfield. The `+3px` offset keeps the cast clear of the rim so the
  // line and the shadow read as two things, not one thick edge. (Since
  // 2026-08-21 the rail covers the side bands entirely, so the cast lands
  // BELOW them — on the drawer's plaque and the stack's well — where 22% still
  // reads and never smears.)
  //
  // It falls BEHIND the tabs, not on them — `.media-tabs__row` is a child, so
  // it paints above the parent's cast — which is what keeps a parked tab
  // reading as attached metal rather than as something lying under the bar.
  box-shadow: 0 3px 10px rgba(var(--ink-rgb-deep), 0.22);
  z-index: 3125;                  // the ladder's top — see the note above
  pointer-events: none;
}

// ── THE INLAID BAND'S DIALS (2026-08-22, user ask) ────────────────────────
// Everything here except the two rules ARRIVED as the POST CARD'S recipe
// carried over letter for letter, and that was the point of the move: the ask
// was to take THAT band and set it into this bar, not to draw a second one in
// the same family. The notes that earned the height live in _tokens.scss and
// in FeedStream's tombstone (the walk). ⚠ THE COLORING PARTED WAYS 2026-08-30
// (the recolor ask, below): plaque and ink are the rail's own now, and what
// this band still shares with the card's is the recipe, not one pixel of
// paint.
//
// THE PLAQUE — THE RAIL'S OWN COAT SINCE 2026-08-30 (the day's later ask:
// "making its background color the same as the bar"): `--frieze-bar-base:
// var(--plaque-coat)`, the very layer list `.media-tabs` itself paints —
// legal in this dial because FriezeBar spends it in a `background:`
// shorthand, the token's ONE permitted slot (_tokens.scss's own warning:
// a layer list is not a `<color>`). Plate and rail composite to the same
// rgb, so the plate VANISHES into the bar and the band stops being a dark
// object laid on the chrome: what states it now is its ink, nothing else
// (the two rules went in the follow-up ask — their tombstone below).
// It was `--grey-8` from the card era to this ask — two steps under the
// line ink, a tone chosen for the CARVE (a groove only reads when the
// plate is well under what is cut into it) and, on this surface, for being
// the only DARK thing on a light-cream rail. Neither job survives the ask:
// the carve has been `none` since the band went pixel-drawn, and no dark
// thing is exactly what the ask wants.
//
// THE MOTIF — FLAT SINCE 2026-08-30 (the recolor ask: "re-painting the
// gradient part with grey-4"; `--grey-4` held one pass and the follow-up —
// "pls try grey-6" — settled it on the rail's own line ink, so meander and
// rim are ONE tone and the deleted rules' "one ink at one weight" reading
// survives them in the motif itself): the wave is a `background-color` again and
// the `-paint` dial is DELETED, not blanked — FriezeBar's
// `background-image: var(--frieze-bar-wave-two-paint, none)` falls back to
// `none`, so the flat dial is the drawn ink itself rather than the
// never-seen fallback it had been since 2026-08-22.
// What ended here: the cyan→indigo ramp the band brought from the post
// cards — the two families' A100 accents, one gradient spanning the full
// 1440px however many times the mask tiled (indigo-led on 08-22, inverted
// 08-24 so the lighter accent sat where the carve's light comes from). The
// POST CARD's pair still runs its own indigo-led ramp, so what the two
// surfaces share now is only the band recipe, not any of the coloring.
// ⚠ Note the VALUE INVERSION the new pair makes: `--grey-6` (#9e9e9e) is
// well DARKER than the coat it sits on (#f8f2e4 composite) — dark ink cut
// into a light plate, the direction the footer's cream hour proved a carve
// can never wear (the groove reads only when the ink is lighter than its
// plate). Harmless today because the carve is off under the pixel-drawn
// law; it is the constraint to check before ever turning the carve back on.
//
// THE TWO RULES — DELETED 2026-08-30 (the recolor's follow-up ask; the note
// at their old declaration below has the geometry). They came with the band
// from the card (`--grey-6` here where the card ran `--grey-5`, framing the
// dark plate in its host's line ink so it read as BOUND rather than as a
// stripe floating on the sheet), and the recolor had already changed their
// job: with the plate vanished into the coat they were the band's only
// drawn edges. The follow-up ask deleted exactly that — the bar's chrome is
// down to ONE horizontal line, the rim, and the meander floats free. The
// `+ 2px` the band's height dial once carried for their border-box cost now
// buys the mask's two empty edge rows instead; the arithmetic never moved.
//
// `flex: 0 0 auto` is load-bearing: the bar states a height, and in a flex
// column an item that MAY shrink will.
.media-tabs__frieze {
  // (`flex: 0 0 auto` stood here while the band was the rail's flex item;
  // since 2026-09-28 the ROW `.media-tabs__band` is that item and each
  // frieze's width is the row's business — the `--left`/`--right` rules.)
  --frieze-bar-h: var(--media-tabs-frieze-h);
  // ── ⭐ THE SWAP (2026-08-30, the sitting's last ask: "invert the frieze
  // pattern on the top nav bar with the bottom footer nav bar one") ──────
  // The two bands exchanged COLORINGS. The footer's trail had taken this
  // band's pre-recolor dress earlier in the day and preserved it, so the
  // swap is a RESTORATION here — grey-8 plate, teal-11 flat, the cyan→indigo
  // ramp — while the recolor's quiet grey-6-on-coat moved downstairs to
  // `.nav-frieze` (deleted outright 2026-09-23 — user ask — so this rail's band
  // is the window's ONLY horizontal frieze now). What did NOT come back: the two 1px rules (deleted by the
  // recolor's follow-up ask and absent on the footer too, so the swap has no
  // frame to carry) — the plate is a bare dark stripe on the cream rail now,
  // exactly the presentation the trail had. Geometry untouched: band 13px,
  // layer 13px, `auto 13px` exact fit — the mask's two empty edge rows show
  // plate, which against a grey-8 plate is simply more plate. The recolor's
  // paragraphs below stand as that sitting's record; the dials here are the
  // law.
  // ⭐ GREY-8 AGAIN, 2026-09-30 PM (user ask: "go back 1 tone of grey
  // lighter. it looks too dark") — the same day's grey-9 step reverted.
  --frieze-bar-base: var(--grey-8, #616161);
  // ── ⭐ THE RULES ARE BACK — THE FEED RAILS' LIPS, TURNED VERTICAL (2026-
  // 09-28, user ask: "the nav lips are way too thick now. Try using the
  // same proportions as the feed container friezebars, but adapt them to
  // the verticalness of the top header bar. … use gray instead of the
  // indigo color pallette of the feed frieze bars and also we're still
  // using the gradient animated frieze bars as they are"). The feed's
  // vertical band (`.feed-container__edge`, FeedPage) is rule 1 · pad 1 ·
  // layer 9 · pad 1 · rule 1 on an `--indigo-10` plate inside a 2px coat
  // rail; this band is the same anatomy on ITS plate — `--grey-8`, the
  // grey the ask names — round ITS drawing: the two 1px `--grey-6` rules
  // below (deleted 08-30, back by this ask), `--frieze-bar-pad: 1px` (the
  // dial's own default, zeroed since 08-27, restored), the 13px pixel-drawn
  // aurora band between them untouched. The element is 17px border-box
  // (`--media-tabs-frieze-h` = the 21px face less the 2px lips), the
  // drawing 13 of it: 1 + 1 + 13 + 1 + 1. The glass pane (`::after`, inset
  // 0) covers the padding box — pads and drawing — inside the rules, so
  // its light edge lines fall on the pads: a bevel inside the rule.
  border-top: 1px solid var(--grey-6, #9e9e9e);
  border-bottom: 1px solid var(--grey-6, #9e9e9e);
  // ── ⭐ THE TWO RULES ARE GONE (2026-08-30, the recolor's follow-up ask:
  // "remove the top and bottom borders of the inner frieze bar") ─────────
  // The 1px grey-6 border-top/-bottom pair stood here from the band's card
  // days. With the plate already vanished into the coat they had become the
  // band's only drawn edges — and the ask deletes exactly that: the band is
  // a bare meander floating on the rail now, no plate, no frame. ⚠ The
  // GEOMETRY deliberately did not move: band stays 13px, so the layer is
  // 13px (border-box no longer loses 2px) and the `auto 13px` mask fits it
  // EXACTLY — the file's two empty edge rows render INSIDE the layer, in
  // plate paint that IS the coat, so they read as 1px more lip on each side
  // and the ink stays 11px, centered. The old "no third state" warning
  // (13-with-overhang or 15-with-pads) was about a DARK plate gapping
  // between ink and rules; with plate = coat and no rules, a plate-painted
  // row is indistinguishable from the lip, and the state is legal.
  // ── ⭐ THE BAND IS PIXEL-DRAWN (2026-08-27, the ask after the exchange:
  // "the frieze pattern on the header bar looks very distorted … adjust the
  // header's height so we can fit a clean svg pattern inside, while keeping
  // the bar as thin as possible" — earned by the FULL pattern, KEPT by the
  // slim one when 2026-08-30 took the band back to a single wave: these two
  // dials reach through `slim` since that day, see FriezeBar) ───────────
  // The exchange's first cut kept the 12px band and squeezed the two-wave
  // motif into it at `auto 117%` under a halved carve — ~0.72px a row, which
  // held for a SLIM band and smears for a full one (twice the ink at the
  // same row size; "very distorted" is that number seen). The cure is the
  // one the side trio and the feed's bands already use, and the HEIGHT paid
  // for it (`--media-tabs-band` walked 14 → 17px face, total 15 → 18px —
  // the arithmetic and the floor argument live on that token):
  //  ⭐⭐ 2026-09-28, LATER — THE BAND IS 13 AGAIN AND THE LIPS ARE 4 (user
  //    ask: "make the frieze bars … go back to their original thickness,
  //    they're huge now. to adapt the logo frame, just make the top and
  //    bottom lips of the top nav bar thicker"): `--media-tabs-lead` and
  //    `--media-tabs-frieze-pad` are 4px each (_tokens.scss), the rail
  //    keeps its 22, and the dial below — `auto var(--media-tabs-frieze-h)`
  //    — resolves to `auto 13px` once more: pixel-drawn, one motif cell per
  //    CSS pixel, the 08-27 law back in force. The 17px hour is recorded in
  //    the block that follows; the dial's FORM stays (it follows the band),
  //    only the band it follows is 13 again.
  //  ⭐ 2026-09-28 — THE BAND IS 17px AND THE DRAWING FILLS IT (user asks:
  //    "make the frieze bars from the top nav bar a little thicker/taller
  //    too. Make sure the SVG pattern adjusts well", then — the first cut
  //    kept the motif at `auto 13px` centred with two rows of plate above
  //    and below — "make sure the svg pattern covers the full height of its
  //    container. it is currently centered but there is extra space above
  //    and below"): `--media-tabs-band` grew 18 → 22 total (band 13 → 17)
  //    and the fit FOLLOWS THE BAND — `auto var(--media-tabs-frieze-h)`,
  //    the 13-row mask drawn at 17px, 1.31px a row. ⚠ NOT PIXEL-DRAWN ANY
  //    MORE: the masks carry `shape-rendering="crispEdges"`, so the rows
  //    snap to whole pixels rather than blur — heights 1,2,1,1,2,1,1,1,2,1,
  //    1,2,1 (four rows doubled; the centre rule, mask row 6, lands on
  //    band row 8 as a single pixel). Crisp but not uniform: the price of a
  //    band that is neither 13 nor 26 (a 13-row mask's only uniform fits
  //    are 1px and 2px a row). If the unevenness ever reads, the clean move
  //    is 26 in a 31px rail, which doubles the drawing — the ask called 26
  //    more than "a little".
  //  · FIT `auto 13px` — the 231×143 file at its natural grid, 1px per row,
  //    tiling at exactly 21×13. The band's inner is the full 13px since the
  //    rules left (2026-08-30; it was 11px between the pad-removal ask and
  //    that one, 15 − 2 rules − 2 pads for one pass before), so the mask
  //    fits EXACTLY — the file's two empty edge rows render inside the
  //    layer in coat paint, invisible lip — and nothing is squeezed.
  //  · CARVE OFF — the pixel-drawn law (side trio 2026-08-21, feed bands
  //    08-24): black/white flanks around 1px strokes read as grime, not
  //    relief. (The gradient did the modelling here until 2026-08-30's
  //    recolor; the band draws flat now, like the feed's.)
  // ⚠ The three numbers move together or not at all: this fit, the 11px
  // inner, and the band height that yields it. The next clean step is
  // `auto 26px` (2px a row) in a 30px band.
  --frieze-bar-fit: auto 13px; // ⭐ 09-28: the DRAWING's 13 — a literal again, since the band element is 17 with its rules and pads (it followed the band for the 17px-band hour; `auto 13px` from 08-27 until then)
  --frieze-bar-carve: none;
  // ── ⭐ THE PAD IS GONE AND THE INK STANDS ON THE RULES (2026-08-27, user
  // ask: "removing the inner padding between the svg and the top and bottom
  // borders of the friezebar") ──────────────────────────────────────────
  // `--frieze-bar-pad: 0` through the dial FriezeBar published for exactly
  // this ask, WITH the band at 13px — the pair is one edit: at 15px a zeroed
  // pad leaves a 13px inner the 13px mask fits exactly, which puts the
  // file's empty edge rows back INSIDE the layer and redraws the removed gap
  // in plate paint. At 13 the mask overhung and the ink met the rules —
  // until the rules left (2026-08-30): the inner is 13px now, the mask fits
  // exactly, and the redrawn-gap objection is void with plate = coat (see
  // the rules' tombstone above).
  --frieze-bar-pad: 1px; // ⭐ 09-28: the feed rails' pad, restored (0 from 08-27 until the rules came back)
  // ── ⭐ THE LIPS' CAST IS GONE (2026-08-30, user ask: "there is a grey veil
  // on top of the inner frieze bar … removing it") ──────────────────────────
  // An `::after` overlay stood here from 2026-08-27 — `inset: 0` + an inset
  // box-shadow PAIR, grey-6 at 0.75 (a tone a seven-ask walk settled on),
  // washing the lips' edges onto plate and motif alike — and the veil the
  // ask names IS that wash: on the `--grey-8` plate a lighter tone renders
  // as bloom across the whole band, not as two edge shadows. DELETED, with
  // the `position: relative` that existed only to anchor it. If a cast over
  // the band is ever wanted again, the recipe that matters is the overlay
  // itself: an inset shadow on THIS element paints under the wave layers
  // (background level) and stencils at every meander stroke.
  //
  // The wave's INK, drawn flat since 2026-08-30's recolor. This dial spent
  // 2026-08-22 → 08-30 as the ramp's never-seen fallback (tracking the
  // ramp's top end so a paint-less render landed on the right accent); with
  // the `-paint` dial deleted it is the ink itself — see THE MOTIF above.
  // `--grey-4` for one pass, then `--grey-6` in the follow-up ask ("pls try
  // grey-6") — then the SWAP (the sitting's last ask, the ⭐ note at the
  // plaque dial) took the greys downstairs and brought the ramp back: teal
  // flat under the cyan→indigo `-paint`, the flat dial a never-seen fallback
  // again, tracking the ramp's TOP end as it did 08-22 → 08-30.
  // ⭐ WAVE ONE'S DIALS LEFT WITH THE PATTERN (2026-08-30) AND CAME BACK WITH
  // IT (2026-09-07): they joined on 2026-08-27 when the exchange brought the
  // second wave, went when `slim` returned — `slim` v-ifs that layer out of
  // the DOM, and dials on a band that isn't drawn are the exact trap
  // FriezeBar's slim notes warn about — and are real again now that `counter`
  // has taken `slim` off the mount and layer one renders. Wave two is still
  // the mask the band never lost (`b`, the wave carrying the full-width
  // centre rule); wave one is the FOOTER TRAIL'S complement (`a`), arriving
  // horizontally mirrored so the two meet.
  // ── ⭐ BOTH WAVES ARE THE BAR'S OWN CREAM SINCE 2026-09-07 (user ask:
  // "color both frieze svgs the same color as the header bar light-cream
  // color") — AND THE RAMPS ARE DELETED WITH THEM ────────────────────────
  // `--plaque-flat`, which is `--plaque-coat`'s composite measured as a flat
  // `<color>` (#f8f2e4). It has to be that token and not the coat itself: a
  // wave fill is a `background-color`, and the coat is a background LAYER
  // LIST, legal only in a `background:` shorthand (the plaque dial one block
  // up can spend it; these cannot). This is the token's second frieze role —
  // the feed container's bands took it on 2026-08-27 for the same sentence,
  // "the light-cream with a veil from the header's background color" as the
  // motif — so the two surfaces draw their meanders in the same ink again.
  //
  // The ramps are DELETED, not blanked: FriezeBar's
  // `background-image: var(--frieze-bar-wave-{one,two}-paint, none)` falls
  // back to `none`, so the flat dial IS the drawn ink. What ends here is the
  // cyan→indigo pair the band had worn since the post cards handed it over
  // (08-22, inverted 08-24, downstairs and back through 08-30's swap) and the
  // REVERSED counterpart wave one took when `counter` landed this morning.
  //
  // ⚠ ONE TONE FOR BOTH MASKS, which the platform has drawn once before —
  // `.nav-frieze`'s cream era (2026-08-23 → 08-30), where an ask naming one
  // colour for "the inner friezes" made the interleave read as a SINGLE
  // meander. Here that is the point rather than the price: the pair is
  // OPPOSED and, at the -11px phase below, collision-free, so one ink makes
  // the two waves read as one continuous key running the width of the window
  // instead of two motifs sharing a strip. What tells them apart now is
  // DIRECTION and PHASE alone — the mask swap and the shift, not colour.
  //
  // ⚠ AND THE VALUE RELATION FLIPS BACK, which retires a standing warning:
  // cream ink on the `--grey-8` plate is LIGHTER than its plate for the first
  // time since 2026-08-30's recolor, so the "value-inverted → the carve is
  // forbidden by law" note that has ridden these dials through the recolor,
  // the swap and this morning's pattern change is VOID. The carve is still
  // `none`, but now only by the pixel-drawn law (1px strokes + black/white
  // flanks = grime), which is a reason that could be argued with rather than
  // a geometric impossibility.
  --frieze-bar-wave-two: var(--plaque-flat, #f8f2e4);
  // ── ⭐ THE AURORA (2026-09-26, user ask: "take a good pastel color palette
  // from all the -11 quasar tones of our color palette and then build a
  // gradient that slowly twists in a pretty loop of random smooth slow
  // gradients of those colors transmutating into another. like a
  // sunrise-sunset endless thing … apply it onto the friezebar svg inside the
  // top header nav bar") ────────────────────────────────────────────────────
  // The wave's PAINT is alive. `composables/useAurora.js`, mounted on this
  // element from setup (`ref="frieze"` → `$el`), writes `--aurora-paint`
  // inline — a nine-stop `linear-gradient(90deg, …)` re-drawn at ≤30fps, its
  // colours sampled off a WHEEL of the palette's nine A100s in hue order (red
  // → deep-orange → orange → yellow → lime → teal → cyan → indigo →
  // deep-purple; five of them minted for it, see `$red-11`) — and this dial
  // hands the paint to FriezeBar's `-paint` seam, where it fills the motif
  // and nothing else (the note there: a gradient fills the background
  // positioning area once, the mask decides the shape, the plate is another
  // element's background). What moves: the wheel turns once every ~4 min
  // (speed wobbling ±40% on smooth noise, never backwards), the visible ARC
  // breathes around three tones across the width, and a small bend
  // stretches and squeezes the bands as they drift right. Wall-time driven
  // (no integration), so a background tab comes back to where the sky would
  // be. NOTHING GEOMETRIC MOVED: 13px band, `auto 13px`, pad 0, carve none,
  // one wave, mask `b` — the witness's HD law now reads "every pixel is the
  // plate or its column's ink", which is the same law with a moving ink.
  // ⚠ The cream dial above is the never-seen FALLBACK again (its 08-22 →
  // 08-30 role): `var(--aurora-paint, none)` is `none` until the first frame
  // and under a script-less render, and the flat cream is what shows then.
  // ⚠ Reduced motion: the composable paints ONE frame and holds it — the sky
  // stands, it does not vanish.
  // ⭐ 2026-09-28: THE WIRE MOVED TO THE TWO SIDES — `.media-tabs__frieze--left`
  // reads `var(--aurora-paint, none)` exactly as this rule did, and
  // `--right` reads the sky's mirror, `var(--aurora-paint-mirror, none)`.
  // Both properties are written inline on the ROW the friezes stand in.
  // ── ⭐ THE OPPOSED WAVE'S INK — THE SAME RAMP, RUN THE OTHER WAY
  // (2026-09-07; ⚠ SUPERSEDED THE SAME SITTING by the cream ask — the ⭐
  // block at wave two's dial. This paragraph is the record of the hour the
  // band spent as a two-accent reflection, and of the one argument in it
  // that OUTLIVED the ramp: a mirrored pair wants its halves distinguishable,
  // and when the colour stopped doing that job the DIRECTION and the -11px
  // PHASE were already carrying it) ────────────────────────────────────────
  // The PATTERN came from the footer trail; the COLORING deliberately did
  // not. The trail's greys are a quiet band under a row of buttons; this rail
  // has one motif for the whole window and it has worn the two A100 accents —
  // teal-11 → indigo-11 — since the post cards handed the band over. Two
  // greys arriving on top of that would make the band read as two objects in
  // two palettes rather than one motif that turned back on itself.
  //
  // So wave one takes wave two's ramp REVERSED — indigo-11 at the top, teal-11
  // at the foot — which is the device the post card's own mirrored PAIR
  // already used (FriezeBar's `-paint` note: "the post card's pair runs
  // teal-11 → indigo-11 down the band, reversed on the mirrored one"). Here
  // the reflection happens inside ONE band instead of across two, and the
  // reversal is what makes the mirroring legible: where the two meanders
  // meet, the light accent of one lies against the dark accent of the other,
  // so the encounter is a colour event as well as a shape one. Told apart by
  // VALUE as well as by shape — the law `.nav-frieze` records for every band
  // whose two masks draw at once.
  //
  // The flat dial is a NEVER-SEEN FALLBACK, tracking its ramp's TOP end
  // exactly as wave two's does, so a paint-less render lands on the right
  // accent rather than a stray one.
  //
  // ⚠ Both waves are LIGHTER than the `--grey-8` plate, which is the relation
  // this band has always drawn and the only one a carve could ever be turned
  // back on over. (It stays `none` under the pixel-drawn law regardless.)
  // ⭐ NOW `--plaque-flat` LIKE ITS TWIN (the cream ask) — the reversal above
  // is history and the two waves are ONE ink; see wave two's block.
  // ⭐ AND GONE WITH THE LAYER, 2026-09-26 (the "doubled out" ask — the
  // template comment has it): `slim` is back on the mount, layer one is
  // v-if'd out of the DOM, and a dial on a band that isn't drawn is the
  // exact trap FriezeBar's slim notes name — the same reason these dials
  // left on 2026-08-30. The declaration was `var(--plaque-flat, #f8f2e4)`.
  // If the second wave ever returns it comes back WITH the layer, as it did
  // on 09-07, never ahead of it. (The witness reads the host's own rules for
  // this property and fails if a dial dresses the undrawn layer.)
  // ── ⭐ AND THE OPPOSED WAVE IS PULLED 11px LEFT (2026-09-07, the ask right
  // after the pattern landed: "move the new line a little to the left so that
  // it fills up the space in between that the other svg left … well
  // distributed") ─────────────────────────────────────────────────────────
  // THIS IS WHAT FINISHES `counter`, not a nudge. The two masks interleave
  // because they are one meander offset by HALF A TILE; mirroring layer one
  // threw that offset away, so both motifs came to rest on nearly the same
  // columns — 20 of the tile's 21 columns collided, the two ramps painting
  // each other out, which is the clotted single wave the ask is looking at.
  //
  // 11 IS MEASURED, NOT PICKED. The masks are a 21 × 13 cell grid; walking
  // layer one left one column at a time and counting cells that land on layer
  // two's gives a clean minimum: 20 collisions at 0, dropping through 7 at
  // −7px, and **exactly 0 at −11px** — the only offset in the tile with none
  // at all (−10 and −12 both leave 4). And what lands there is better than
  // merely non-colliding: at −11 the tile is SYMMETRIC about the centre rule,
  // rows 1–5 mirroring rows 7–11 with the two layers exchanged, so the band
  // reads as one motif reflected rather than two motifs sharing a strip.
  //
  // ⚠ THE UNIT IS A MOTIF COLUMN AND IT IS ONLY 1px HERE BECAUSE OF THE FIT.
  // `auto 13px` renders the 231 × 143 file at 21 × 13, so one column is
  // exactly 1px and 11 columns is 11px. Move `--frieze-bar-fit` and this
  // number MUST move with it — `shift = columns × N / 13` for a fit of
  // `auto Npx` (the next crisp step, `auto 26px`, would want 22px). The
  // COLUMN COUNT is the constant; the pixels are a reading of it.
  // ⭐ TOMBSTONE, 2026-09-26: `--frieze-bar-wave-one-shift: -11px` left with
  // the layer it phased (the wave-one tombstone above). The measurement
  // stands — −11 columns is still the one collision-free phase of the
  // opposed pair at `auto 13px` — and so does its other property, which is
  // what retired the pair: −11 is also the SYMMETRIC phase, and at one ink a
  // reflection reads as a doubled motif rather than as two waves meeting.
}

// ── ⭐ THE BAND IS A ROW (2026-09-28, user ask: two friezes converging on a
// slidable logo seam — the template note carries the ask in full) ─────────
// `.media-tabs__band` is the flex item the band used to be — `flex: 0 0
// auto` in the rail's column, the band's own 13px tall — and INSIDE it a
// flex row: left frieze │ seam │ right frieze. The friezes' dials are
// unchanged and shared (`.media-tabs__frieze` above); what the row adds is
// WIDTH — the left band's basis is the seam's fraction of the travel, the
// right band the remainder — and which way each one faces.
// `--logo-frac` is written inline on this row by the component (the drag).
// `--media-tabs-seam-w` is the gap the row leaves for the badge, NARROWER
// than the hexagon (`--media-tabs-hex-w`) so the friezes' ends tuck under
// its diagonal edges and the badge reads as set INTO the band
// ("incrusted"), not laid across it.
.media-tabs__band {
  flex: 0 0 auto;
  display: flex;
  align-items: stretch;
  height: var(--media-tabs-frieze-h);
  // 24 × 48 × 21: the hexagon's upper diagonals run from its left vertex
  // (y=10.5) to its top-left vertex (x=12), so at the band's top row (y=2)
  // the wedge stands 9.7px in from the box (the rounded corner adds nothing
  // there); a gap of 24 leaves 12px of overhang each side, and every
  // frieze end is under opaque badge at every row of the band. (52 × 25 on
  // the 26px rail for an hour; 46 × 21 before; 44 × 18 before the rail
  // grew; 40 with a 1px rim before that; 6 × 38 × 32 for the hour the
  // hexagon hung to the tabs' floor.)
  --media-tabs-seam-w: 0px; // ⭐ 2026-10-08: EMPTY — the badge left the band (24px while it rode here, 09-28 → 10-08)
  // THE RAIL'S FACE — `--media-tabs-band` (21: lead + band + pad), NOT
  // `--media-tabs-h` (22, which counts the rim): the badge stands on the
  // bar's edge line and never over or past it (user ask, the sitting's
  // last word on it: "constrained to the top nav header bar's height (not
  // the friezebar height!) … renders exactly within the header height and
  // not like overlapped and slipped to the bottom"). Top at the bar's top
  // edge, bottom on the rim, the rim running UNBROKEN beneath it — unlike
  // a parked tab, which hangs through the line.
}

// ── ⭐ THE CHECKER (2026-12-01 — the template note has the ask) ──────────
// One board across the row: a 1px `--grey-6` rule top and bottom (the frieze's
// two rules, the ones the lips layer repaints) round a 20px span (four 5px cells since 2026-12-05) of
// `--nav-band-check` — the FOOTER's tile, cream squares + grey-5 inner line +
// the white glaze, the other half of every 2×2 open. The tile is 2 squares
// wide × 5 tall since the footer's five rows (2026-12-10; it was 4 × 4), so
// it is sized `2 × 5` cells — ⚠ size it to the tile's OWN aspect, or the SVG
// letterboxes inside each tile and the board breaks into 2-square bits with
// gaps between (2026-12-11). The span is four cells, so the board shows the
// tile's top four rows — still one unbroken checker. No background
// colour anywhere under it: the open squares are the page's starfield.
.media-tabs__checker {
  flex: 1 1 auto;
  min-width: 0;
  box-sizing: border-box;
  border-top: 1px solid var(--grey-6, #9e9e9e);
  border-bottom: 1px solid var(--grey-6, #9e9e9e);
  background-image: var(--nav-band-check);
  background-size: calc(2 * var(--media-tabs-check-cell)) calc(5 * var(--media-tabs-check-cell));
  background-repeat: repeat;
  // ⭐ 2026-12-05 PM: ANCHORED AT THE RIGHT EDGE (it ran from the left until
  // then) — the parked tabs are laid from the rail's right edge in whole
  // cells, so with the board anchored there too every step of a tab's
  // jigsaw outline lands on one of the board's column lines.
  background-position: 100% 0;
  background-origin: padding-box; // phase 0 under the top rule, not on it
}
// Where the planet's piece stands along the rail, before it is snapped to the
// board: `sep` past Forward's free seat, or locked into the teeth of the feed's
// right rail (⭐ 2026-12-23; `sep` past the rail until then).
.media-tabs { --planet-l: calc(var(--stack-free-r) + var(--media-tabs-back-w, 26px) + var(--media-tabs-sep)); }
:root.is-feed-railed .media-tabs { --planet-l: calc(var(--feed-rail-rr) + var(--media-tabs-rail-gap)); }

// THE LEFT FRIEZE — the band as it was (mask b-mirror, the sky at 90deg)
// with ONE change: its mask is anchored at its RIGHT edge — `100%` through
// the shift dial, which is a `mask-position` length; a percentage is legal
// there and reads "the tile's right edge on the box's right edge", tiling
// leftward from it. Anchored at the SEAM the motif stays glued to the badge
// as it slides and feeds in from the screen's left edge; anchored at the
// screen edge the two halves would phase against each other at the seam
// and the reflection would hold at exactly one width.
.media-tabs__frieze--left {
  flex: 0 0 calc((100% - var(--media-tabs-seam-w)) * var(--logo-frac, 0.5));
  --frieze-bar-wave-two-shift: 100%;
  --frieze-bar-wave-two-paint: var(--aurora-paint, none);
}

// THE RIGHT FRIEZE — `flip` on the mount (mask b PLAIN, the `-mirror` file's
// own reflection: an asset swap and never a transform, FriezeBar's law),
// anchored at ITS left edge, which is the seam, and painted with the sky's
// MIRROR — `--aurora-paint-mirror`, the same nine stops at the same instant
// under `270deg`, so its colours drift LEFT toward the seam as the left
// band's drift right toward it. Two reflections about one seam: the motif
// and the sky both converge on the badge.
.media-tabs__frieze--right {
  flex: 1 1 0;
  --frieze-bar-wave-two-paint: var(--aurora-paint-mirror, none);
}

// ── THE GLASS (2026-09-28, user ask: "on top of the frieze bars, add a thin
// very light gray layer on top, with thin clearer borders. This new layer
// must be very translucid and also have a little blurring factor, so it
// looks like a thin subtle light glass cover on top of the gradient-animated
// friezebars") ───────────────────────────────────────────────────────────
// An OVERLAY on each frieze — `::after`, `inset: 0`, the band's full 13px —
// and not an inset shadow on the element (the 08-27 lesson, restated at the
// lips' tombstone above: an element-level inset shadow paints UNDER the wave
// layers). Three things make it glass: a wash of grey-3 at 16% (#eeeeee,
// stated as rgba because a token is a `<color>`, not a channel triple), two
// 1px rules of white at 34% on its top and bottom edges — the "clearer
// borders", lighter than the wash, landing on the mask's two empty edge
// rows — and a `backdrop-filter` blur, the "little blurring factor":
// enough to soften the meander's pixel stairs under the pane, not enough
// to lose a 1px stroke. Plate and sky beneath are untouched. ⚠ The first
// cut ran 16% / 42% / 0.7px and was walked DOWN the same sitting, twice
// ("less blurry and also less opaque" → wash 8%, rules 34%, blur 0.35px;
// then "even slightly less opaque and less blurry" → wash 5%, blur 0.2px,
// the rules held at 34% so the pane keeps its edges).
// ⚠ This RETIRES the witness's pixel-exact "HD" law (every pixel the plate
// or its column's ink): under a blurred, tinted pane no pixel is either
// exactly. The witness now measures the pane and the band's unchanged
// dials under it — the drawing is still `auto 13px` on the grid.
// ⚠ `position: relative` is BACK on the band for the overlay — the same
// anchor the lips' cast had and lost (08-30). This is a wash the ask wants
// across the whole band, so the bloom that retired the cast is the point.
.media-tabs__frieze {
  position: relative;
  min-width: 0;

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    box-sizing: border-box;
    pointer-events: none;
    background: rgba(238, 238, 238, 0.05);
    border-top: 1px solid rgba(255, 255, 255, 0.34);
    border-bottom: 1px solid rgba(255, 255, 255, 0.34);
    backdrop-filter: blur(0.2px);
    -webkit-backdrop-filter: blur(0.2px);
  }
}

// ── THE SEAM AND THE BADGE (2026-09-28) ─────────────────────────────────
// `.media-tabs__logo` is the row's middle item — the seam's width of band
// left EMPTY (the rail's coat shows through: no plate, no sky) — and the
// one thing on this click-through rail that can be GRABBED. It is 13px tall
// like its neighbours; the badge hangs from it ABSOLUTELY, up to the rail's
// top edge and down past the rim, so the row's height never learns the
// badge's. `z-index: 1` puts it over the RIGHT frieze, which follows it in
// the DOM and would otherwise paint across the hexagon's right shoulder.
// `touch-action: none` so a finger drags the seam instead of the page.
.media-tabs__logo {
  // ⭐ 2026-10-08: THE EMPTY SEAM. The badge stands on the rail right of
  // Forward now (`.media-tabs__planet` below); this is the 0px item the two
  // friezes still meet at, standing under the badge (the script's
  // `followPlanet`). It takes no pointer and draws nothing — the grab cursor,
  // the focus ring on the hex and `is-anchored` went with the badge.
  flex: 0 0 var(--media-tabs-seam-w);
  pointer-events: none;
}

// ⚠ THE HEXAGON (2026-09-28 → 2026-12-23) stood here: four nested `path()`
// clips, a grey face, a cast. The planet is a puzzle piece now — see
// `.media-tabs__planet` below.

// ⭐ TOMBSTONE — THE NAME PLATE (2026-09-28, one hour). Under the 18px
// hexagon hung a plate that WAS a parked tab (`.media-tabs__tab` on the
// element, so face / rim / 9px corners / both flares / hover / press came
// by construction; `.media-tabs__tab.media-tabs__plate { margin-top: -1px;
// min-height: 15px; min-width: 0; max-width: none; flex: none; font-weight:
// 700; cursor: inherit }`), seated at y=17 — the rail's padding-box
// underside, the parked tabs' own line — reading "pathos.cloud" in bold
// Nasalization. The sitting's last ask took the text and gave the plate's
// 14px to the hexagon ("so the icon looks bigger"); the name lives in the
// seam's `title`. Two lessons stay: a tab that must match the tabs wears
// their CLASS, and the theme is border-box (a 12px "content floor"
// measured 12, not 15).

// ── …ON EVERY ROUTE, /feed INCLUDED AGAIN (2026-08-24, user ask: "make the
// main public feed container be drawn behind the top navigation header and the
// footer navigation bar") ─────────────────────────────────────────────────
// A `.media-tabs--underlaid` rule stood here from 2026-08-21 to today, dropping
// this rail to z 2999 on /feed at desktop widths so the feed column (3001,
// running y=0 to the window floor) could paint across its span. The column has
// not moved; the ask reverses which one wins where they cross, so the rule is
// DELETED along with the nav bar's twin.
//
// What comes back with it is worth naming, because it was the honest cost of
// the era: on /feed the drawer's and the stack's frieze bands (3120 / 3100)
// covered this rail's far ends — the pre-08-18 corner look — since one element
// holds one z and the container's claim on the middle outranked the corners'
// claim on the rail. That is gone: the 2026-08-18 reading ("the rail draws on
// top of BOTH columns") now holds on every route without exception.

// ⚠ 2026-12-21: the seat below (right-pinned, half the screen) is history on
// a desktop — THE CHAIN block further down starts the row at the left.
// Tabs hang DOWN from the band, minitab-style (rounded bottoms — the nav
// strip's device mirrored to the top edge), and the row is pinned to the
// RIGHT: it starts at the right edge and grows leftward, capped at half
// the screen. Three things carry that cap, in order:
//
//  1. each tab SHRINKS (`flex: 0 1 auto` down to a 46px icon-and-a-sliver
//     floor, the name ellipsing as it goes),
//  2. then the row SCROLLS sideways,
//  3. and the pinning is `margin-left: auto` on the first tab, NOT
//     `justify-content: flex-end` — with flex-end, overflowing content
//     spills past the scroll container's start and cannot be scrolled back
//     to (see specs/gotchas.md). The auto margin simply collapses to 0 the
//     moment the row is full, and the strip scrolls like any other.
//
// The side padding is what the outermost tab's flare needs to live in
// (the fillets reach 9px beyond the tab), and the bottom padding leaves
// room for the hover's extra 3px and the press's 1px dip, so neither can
// raise a stray scrollbar.
.media-tabs__row {
  --mtab-gap: 6px; // the slot between tabs — the web (in the tab rule) spans exactly this
  // ── ⭐ THE MEMBRANE HANGS FROM THE FRIEZE'S OWN RULE (2026-09-29 EVE, user
  // ask: the tabs "have a border on their edge sticking to the top. help me
  // making all their edges/borders have borders that look the same") ──
  // Hung from the rail's rim row (`top: 100%`), the tabs' 1px top border
  // stood under the bar's 2px cream pad (`--media-tabs-frieze-pad`) and the
  // frieze's own grey-6 bottom rule — the top edge read as a STACK of lines
  // (rule / cream / rule) where every other edge is one line on the stars.
  // The row now starts ON the frieze's bottom rule, `--mtab-lift` (pad +
  // rim) higher: over the membrane that rule IS its top border, the pad
  // and the rim row under it are membrane face, and the tabs grow by the
  // lift at the TOP (`padding-top`, the tab rule) — their bottoms, the
  // strip's foot, the webs, the fillets and `--media-tabs-park-h` do not
  // move.
  --mtab-lift: calc(var(--media-tabs-frieze-pad) + var(--media-tabs-rim));
  // ⭐ 2026-11-16 — THE TABS HANG FROM THE BOTTOM LIP (user ask): on desktop
  // the row no longer reaches up over the lip to the frieze's rule — its top
  // (the tabs' top rims) lands on the rail's rim row, which the lips layer
  // redraws over it, so the lip runs unbroken and the tabs hang under it.
  // The phone's turned wall keeps its lift (its own geometry, untouched).
  // ⭐ 2026-11-16 later — HEADROOM (user ask: "the hanging tabs … look like
  // they're sticking way too close. add them a little padding on the top"):
  // `--mtab-head` 3px of face between the lip and the lettering, inside the
  // tab (it counts in `--mtab-h`, so the membrane's strip deepens with it).
  --mtab-head: 0px;
  @media (min-width: 601px) { --mtab-lift: 0px; --mtab-head: 3px; }
  position: absolute;
  top: calc(100% - var(--mtab-lift));
  // ── CLEAR OF THE FORWARD BUTTON (2026-08-31 — the pair moved INTO the
  // bar and Forward took the right end, so the corner this offset clears
  // changed hands again) ──
  // This offset is the row's PADDING box, so the outermost flare paints out
  // to exactly this line and the tab's own edge stands 9px further in.
  // History of the corner: a flat `31px` aimed at the parked STACK rail
  // (2026-08-24, "a little away from the stack sidebar"), restated against
  // `--dock-rail-w + 10px` the same day — and the stack left the top-right
  // corner on 2026-08-30, which made that formula a reservation for
  // nothing. It now clears `.media-tabs__forward`: 90px = the block's
  // measured ~76px (word + glyph + pads at 0.62em) plus daylight a little
  // over the row's own 6px tab gap — the same "not another tab" reading the
  // stack got. ⚠ A static number because CSS cannot measure a sibling:
  // if the Forward block ever grows (a longer word, a bigger glyph), this
  // moves with it or the rightmost tab slides underneath.
  // ⭐ 2026-09-29 EVE: `right: 0` — the membrane runs to the screen's right
  // end, past and under Forward (the row hangs BELOW the bar, so nothing
  // there is covered); 90px cleared Forward until then (history above).
  right: 0;
  left: auto; // ⭐ 2026-12-21: the desktop's row stands in the chain (`.media-tabs__chain`, below), the phone's on the wall — both restate the seat
  max-width: 50vw;
  display: flex;
  gap: var(--mtab-gap);
  padding: 0 9px 5px;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none; // a scrollbar under a 15px tab strip is all noise
  &::-webkit-scrollbar { display: none; }

  > .media-tabs__tab:first-child { margin-left: auto; }

  // ── THE TABS' DIALS LIVE ON THE ROW (2026-09-29 EVE) — the membrane below
  // is the row's own paint and reads them; the tabs inherit them unchanged.
  --mtab-rim: var(--media-tabs-rim, 1px);
  // ⭐ 09-29 EVE: the membrane's outline — every edge of it: the strip's
  // four, the tabs', the webs' and fillets' arcs — one step DARKER than the
  // bar's `--grey-6` rim (user ask: "a darker grey tone thin border on all
  // its borders"); `--grey-6` until then
  --mtab-rim-ink: var(--grey-7, #757575);
  --mtab-r: 9px; // the tabs' two free corners' radius — the webs' and fillets' geometry is derived from it
  --mtab-web-r: 6px; // THE WEB'S ARC: sqrt((gap/2 + r)² + r²) − r = sqrt(12² + 9²) − 9 = 6 for gap 6, r 9. Re-derive if the gap or r moves
  --mtab-fillet-x: 13.75px; // THE FILLET'S REACH: sqrt(r² + 2·r·web-r) = sqrt(81 + 108) — the fillet circle (radius web-r, under the strip's foot) sits this far out from the tab's corner centre. Re-derive with r / web-r
  --mtab-h: calc(12px + 1px + 2 * var(--mtab-rim) + var(--mtab-lift) + var(--mtab-head)); // ⭐ 11-16: + the headroom // a tab's OUTER height: glyph + pad-bottom + two rims (the `tab-hang` arithmetic, rims included) + the lift — 18
  --mtab-strip: calc(var(--mtab-h) - var(--mtab-r)); // the strip's depth: down to the corners' centres, where the tabs' sides turn — 9 from the frieze's rule (its foot on the same row as before the lift)
  --mtab-membrane: var(--plaque-flat, #f8f2e4); // ⭐ 2026-12-08 (user ask: "make all the items inside the header nav bar the same color as the header bar friezebar lips"): the lips' cream, `--plaque-coat` as a flat colour — `--grey-4` (the flyout's coat) until then. The membrane's face — the tabs' rest face, and NOT their hover/press face: the membrane holds still while a tab lights

  // ── ⭐ THE MEMBRANE (2026-09-29 EVE, user ask: "stick the membrane to the
  // feed right frieze bar on the right and also stick it to the very right
  // end of the screen, past and below the -> button … Add to the membrane a
  // darker grey tone thin border on all its borders") ──────────────────────
  // The row's own BACKGROUND is the strip: the tabs' face, the row's full
  // width, `--mtab-strip` deep from the rail's rim row, framed on all four
  // sides in `--mtab-rim-ink`. A background (default `scroll` attachment)
  // stays put while the row scrolls its tabs, so an overflowing row never
  // drags its membrane along. The tabs hang out of it; the webs fill the
  // gaps between them; the outermost two meet the strip's foot through a
  // FILLET each (the tab rule). Railed (the feed's right rail published)
  // the row runs rail edge → screen edge and loses its 50vw cap; elsewhere
  // it hugs its tabs from the right end. Only while something is parked.
  &.has-membrane {
    background:
      linear-gradient(var(--mtab-rim-ink), var(--mtab-rim-ink)) 0 0 / 100% var(--mtab-rim) no-repeat,
      linear-gradient(var(--mtab-rim-ink), var(--mtab-rim-ink)) 0 calc(var(--mtab-strip) - var(--mtab-rim)) / 100% var(--mtab-rim) no-repeat,
      linear-gradient(var(--mtab-rim-ink), var(--mtab-rim-ink)) 0 0 / var(--mtab-rim) var(--mtab-strip) no-repeat,
      linear-gradient(var(--mtab-rim-ink), var(--mtab-rim-ink)) 100% 0 / var(--mtab-rim) var(--mtab-strip) no-repeat,
      linear-gradient(var(--mtab-membrane), var(--mtab-membrane)) 0 0 / 100% var(--mtab-strip) no-repeat;
  }
}

// A tab is a piece of the band pulled downward: the band's own face
// (`--plaque-flat`, the chrome coat as a flat colour) inside the band's own
// rim (`--media-tabs-rim` of `--grey-6`), so the two are one material with
// one continuous edge — it spent one ask on a `--grey-4` face and a 1px
// `--indigo-4` rim after the band moved without it, and rejoined on
// 2026-08-17; it was the media window's `--grey-6` rim tone until
// 2026-08-06 (user ask), which is the day the handle stopped matching the
// window it opens and started matching the STRIP it hangs from — and
// `--indigo-10` ink in the display face. `--mtab-face` exists so the flares
// can follow the face through hover and press — they are painted by a
// gradient and cannot inherit `background`.
// ── ⭐ THE TABS WEAR THE WINDOW THEY RESTORE (2026-09-28, user ask: "for
// all the tabs that hang off the header nav bar, they open flyout windows
// that are grey. Help me make the tabs match the flyout's background
// color. Also help me slightly reducing the padding around their text and
// making their text slightly bigger. then, also add to the tabs a thin
// border on the top so they look separated from the header bar") ───────
// Four moves on the rule below, each marked ⭐ 09-28 on its line. (1) THE
// FACE is `--grey-4` — the coat `.element-flyout` paints — so a tab and the
// window it restores are one material again (they parted on 2026-08-17,
// when the strip took the rail's cream; the `--grey-4` token's note has
// that walk); hover lifts one rung to `--grey-3`, press lays `--grey-5`.
// (2) PADDING `0 8px 1px` and (3) TYPE `0.7em` — the text a step larger in
// a box a step tighter. (4) A TOP EDGE: the rim runs on all four sides,
// and since the tab hangs from the rail's padding-box underside its top
// border lands ON the rail's rim row in the rail's own ink — the line runs
// unbroken across the tab and the tab reads as hung from it, separated,
// not grown out of it. ⚠ THE FLARES ARE RETIRED WITH IT: the two concave
// fillets curved the tab's shoulders up INTO the bar, painting the joint
// in the face colour over the rim — a joint and a separating line cannot
// both be true, and the ask is the line (tombstone inside the rule; the
// row's 9px side padding they needed is untouched).
.media-tabs__tab {
  // ── THE TAB REJOINED THE BAND (2026-08-17, user ask, reported off the
  // SKELETON FLYOUT's minimize — every flyout and viewer parks on this same
  // strip, so one rule covers them all) ──
  // `--plaque-flat` is `--plaque-coat` as a flat `<color>`: the coat's
  // measured composite (#f8f2e4), which exists precisely because this face is
  // also consumed inside the flares' gradient stops, where a background layer
  // list is illegal. Tab and band are one material again — the state the
  // strip was built in and lost for the hour the band alone wore the coat.
  --mtab-face: var(--mtab-membrane); // ⭐ 09-28: the flyout window's own coat (ElementFlyout.vue), `--grey-4` — `--plaque-flat` from 08-17 until then. ⭐ 09-29 EVE: through the membrane's dial (the row)
  // The rim matches the band's, thickness and tone: `--media-tabs-rim` of
  // `--grey-6`, so the line runs band → flare → tab unbroken again. The tab
  // has no top edge (it flows OUT of the band), so what this paints is the
  // bottom sweep and the two sides — one continuous edge with the rail's.
  // ⭐ 09-29 EVE: `--mtab-rim` / `--mtab-rim-ink` (now `--grey-7`) /
  // `--mtab-r` / `--mtab-web-r` moved UP to the row, which paints the
  // membrane with them — inherited here unchanged.
  pointer-events: auto; // the one clickable thing on a click-through band
  position: relative; // the two flares are absolute to this box
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex: 0 1 auto;
  // ── THE TAB IS AS TALL AS WHAT IS WRITTEN ON IT (2026-08-24, user ask: "a
  // lot denser, removing top inner padding and making bottom padding very
  // thin") ──
  // It was a flat `height: 22px` with the row centred inside it, which spelled
  // ~5px of dead face above the glyph and ~5px below — a fixed box that had to
  // be re-cut by hand every time the writing on it changed size. The height is
  // CONTENT now: the 12px kind glyph sets the line (the name's own 0.62em line
  // box is smaller), `line-height: 1` stops the inherited leading from padding
  // it back out, and the ONLY vertical space declared anywhere is the 2px
  // under the writing. Total 12 + 2 + the rim = 15px — the band's own height,
  // so the tab hangs exactly as far below the rail as the rail is tall.
  //
  // NO TOP PADDING IS THE POINT, not a saving. The tab has no top BORDER
  // either (it flows out of the band), and with nothing above the glyph the
  // writing starts on the band's underside — metal continuing into metal,
  // which is the same argument the flares make at the two corners.
  //
  // ⚠ THE TWO NUMBERS THAT MAKE THAT HEIGHT ARE ALSO A TOKEN (2026-08-24) —
  // `--media-tabs-park-h` in _tokens.scss is how far a parked tab hangs below
  // the rail, and it is `glyph + pad` (the tab's own rim cancels against the
  // one it paints over the rail's, since the row hangs off the PADDING box).
  // The four creation docks now start their daylight from that line rather
  // than from `--media-tabs-h`, because their top border was landing on this
  // element's bottom edge. Because the tab is deliberately CONTENT-tall there
  // is no height declaration to read the number out of, so the tie is prose —
  // and `fsck --static`'s `tab-hang` witness is what makes it hold: it sums
  // the `size=` prop on `.media-tabs__glyph` above and this rule's
  // `padding-bottom`, and fails if they no longer equal the token. Change
  // either one and move `--media-tabs-park-h` in the same commit.
  min-width: 46px; // the shrink floor: glyph + a sliver of name
  max-width: 180px;
  padding: 0 8px 1px; // ⭐ 09-28: a step tighter (0 10px 2px until then)
  padding-top: calc(var(--mtab-lift) + var(--mtab-head)); // ⭐ 11-16: + the headroom under the lip // ⭐ 09-29 EVE: the tab reaches up to the frieze's rule with the row (row note) — the writing stays where it was
  line-height: 1;
  border: var(--mtab-rim) solid var(--mtab-rim-ink); // ⭐ 09-28: ALL FOUR SIDES — the top edge lands on the rail's rim row in the rail's ink (`border-top: none`, "it flows out of the band", until then)
  border-radius: 0 0 var(--mtab-r) var(--mtab-r);
  background: var(--mtab-face);
  // Ink --grey-8 (2026-08-17, user ask), from `--indigo-10`. The tab stopped
  // being the one indigo-written thing on a neutral strip when the strip went
  // cream: -8 is the platform's quiet-writing step on a light face, dark
  // enough at 0.62em (5.9:1 on this face) and a whole family away from the
  // rail's own `--grey-6` rim, so mark and edge never read as one weight.
  color: var(--grey-8, #616161);
  // ⭐ THE WINDOW'S INK (2026-12-08, mobile-redesign T3 — user ask: a window
  // attached in the header bar letters "in a VERY dark tone of its kind's
  // default colour"): `--mtab-ink` = kinds.js `windowInk(sig)`, set inline per
  // tab — the same tone the window's own header letters in. No kind (a lane)
  // → the grey-8 above.
  color: var(--mtab-ink, var(--grey-8, #616161));
  font-size: 0.7em; // ⭐ 09-28: a step larger (0.62em until then)
  cursor: pointer;
  transition: background 0.12s, transform 0.12s;

  // Hover pulls the tab a little further out of the band — the same
  // "this one will answer" cue the side widgets use, stated as reach —
  // and lights the metal a step. Press: a 1px dip onto a step darker,
  // which is the direction a press reads on a light surface (the dark
  // coat this bar was born on wanted the opposite).
  // The two states had to be re-based when the face went from `--grey-4`
  // (224) to the cream composite (248): `--grey-3` was a step UP from grey-4
  // and is a step DOWN from this, so the old hover would have read as a
  // press. They are stated in the coat's own terms now — hover LIFTS THE VEIL
  // (the bare `--light-cream` sheet, the lightest this surface goes), press
  // lays more of it on (`--grey-3`, the veil's own tone) — which keeps the
  // original direction: lighter reaching out, darker under the finger.
  // The reach is spelled in the PAD since 2026-08-24, not in a height: with
  // the box content-sized there is no height to grow, and growing the pad
  // grows the same edge by the same +3px the `height: 22px → 25px` did.
  &:hover { --mtab-face: var(--light-cream, #fcf3e0); } // ⭐ 12-08: one rung lighter than the cream face, Back's hover (grey-3 on the grey-4 face until then) // ⭐ 09-28: one rung lighter than the face (light-cream on the cream face until then). ⚠ 09-29: the hover DROP (`padding-bottom: 4px`, the tab reaching 3px lower) is RETIRED — a tab webbed to its neighbours cannot sink alone: the webs are laid to its corners at rest, and a lowered corner tears both tangencies
  &:active { --mtab-face: var(--grey-3, #eeeeee); transform: translateY(1px); } // ⭐ 12-08: Back's press (grey-5 until then) // ⭐ 09-28: one rung darker (grey-3 until then)

  // ⭐ TOMBSTONE — THE FLARES (2026-08-17 → 2026-09-28). Two 9px concave
  // fillets, `::before` at `left: -9px` and `::after` at `right: -9px`,
  // `top: 0`, `width: calc(9px + var(--mtab-rim))`, `height: 9px`, each a
  // `radial-gradient(circle at <corner>, transparent calc(9px − rim −
  // .1px), var(--mtab-rim-ink) calc(9px − rim + .1px), var(--mtab-rim-ink)
  // 8.9px, var(--mtab-face) 9.1px)` — the arc's half of the rim line and
  // the joint's inside in the face colour, curving the tab's shoulders up
  // into the bar so one line ran band → flare → tab. Retired when the tab
  // took a TOP EDGE (the note above the rule): a fillet paints the joint
  // over the rim, a separating line paints the rim over the joint.

  // ── ⭐ THE WEB (2026-09-29, user ask: "adding a curve effect on the bottom
  // part of the tabs so that this curve touches the next tab on the right.
  // This way they look like they all belong together") ──────────────────
  // Between every tab and the one to its right, the gap is FILLED — the
  // tabs' own face, from the rail's rim row down — and its foot is a
  // concave arc TANGENT to both tabs' rounded corners, so the row's bottom
  // edge is one smooth line: corner ⌣ web ⌢ corner ⌣ … the way a row of
  // hanging tiles reads when a hem joins their feet. The rim runs the whole
  // way — the tab's own around its corner, the web's 1px along its arc,
  // and a top row of ink where the web meets the rail's rim, so that line
  // is not broken across the gap either. The two vertical rims between
  // neighbours stay: they are what still says "two tabs" inside one strip.
  // GEOMETRY (box coordinates, the box being gap + 2r wide and the tab's
  // full outer height, its top on the tab's outer top, its foot on the
  // tab's outer bottom): the left tab's corner circle is centred at
  // (0, H − r), the right tab's at (W, H − r), the arc's at (W/2, H) with
  // radius --mtab-web-r; tangency needs (W/2)² + r² = (r + ρ)² — see the
  // dial above. The DRAWING is two layers: the background is the arc's
  // rim (a radial ring 1px outside ρ) then the face; the MASK cuts out the
  // three discs — the two corners (which the tabs draw themselves) and the
  // air under the arc — with `intersect`, so the web never paints a pixel
  // that belongs to a tab. Half-pixel fades on every edge for
  // anti-aliasing. Prefixed twins for WebKit's older composite keywords.
  // ── ⭐ THE WEB FITS THE TABS (2026-09-29 PM, user ask: "the membrane behind
  // the flyout window tabs … doesn't match the tab's shape. there is like a
  // square edge … smoothing out the edges with the tab edges. Also … a thin
  // border on the top border that touches the top nav bar") ──────────────
  // The box-minus-three-discs web above painted face into the box's two
  // bottom corners — the AIR under each tab's rounded corner, outside both
  // the corner disc and the arc disc — so every webbed corner read square;
  // and the neighbours' inner side rims showed through as a square channel
  // (the next tab, a later sibling, painted its left rim over the web). The
  // true fillet between three tangent circles is the TRIANGLE of their
  // centres — (0, H−r), (W, H−r), (W/2, H) — minus the discs; its two slant
  // sides pass exactly through the tangent points, so the tab's rim hands
  // off to the web's arc ring there and nowhere else. So: (1) `clip-path`
  // = that triangle ∪ the strip above it, the strip only rim-to-rim wide
  // (x ∈ [r − rim, W − r + rim]) so the web never sits on a tab's face or
  // writing; (2) the corner discs shrink to `r − rim − 0.8` (the extra 0.8 swallows the rim's anti-aliased inner edge, which otherwise ghosts as a faint arc) — the tabs' inner
  // rims (the straight side and the corner arc down to the tangent point)
  // are INSIDE the membrane now and get painted over in face; (3) `z-index:
  // 1` so the web paints over the right-hand tab too. (4) THE TOP LINE is
  // the web's own `border-top` in the rail's ink, on the rail's rim row
  // (the row hangs off the padding box, so it lands on it — measured
  // `9e` across the whole gap), clipped with the strip to the rims so it
  // joins the two tabs' top borders edge to edge.
  &:not(:last-child)::after {
    content: '';
    position: absolute;
    z-index: 1;
    top: calc(-1 * var(--mtab-rim));
    bottom: calc(-1 * var(--mtab-rim));
    left: calc(100% + var(--mtab-rim) - var(--mtab-r));
    width: calc(var(--mtab-gap) + 2 * var(--mtab-r));
    box-sizing: border-box;
    pointer-events: none;
    border-top: var(--mtab-rim) solid var(--mtab-rim-ink);
    background:
      radial-gradient(circle at 50% 100%, var(--mtab-rim-ink) calc(var(--mtab-web-r) + var(--mtab-rim) - 0.4px), var(--mtab-membrane) calc(var(--mtab-web-r) + var(--mtab-rim) + 0.4px)); // ⭐ 09-29 EVE: the MEMBRANE's face, not the tab's — a hovered tab lights alone
    clip-path: polygon(
      calc(var(--mtab-r) - var(--mtab-rim)) 0,
      calc(100% - var(--mtab-r) + var(--mtab-rim)) 0,
      calc(100% - var(--mtab-r) + var(--mtab-rim)) calc(100% - var(--mtab-r)),
      100% calc(100% - var(--mtab-r)),
      50% 100%,
      0 calc(100% - var(--mtab-r)),
      calc(var(--mtab-r) - var(--mtab-rim)) calc(100% - var(--mtab-r))
    );
    -webkit-mask-image:
      radial-gradient(circle at 0 calc(100% - var(--mtab-r)), transparent calc(var(--mtab-r) - var(--mtab-rim) - 1.2px), #000 calc(var(--mtab-r) - var(--mtab-rim) - 0.4px)),
      radial-gradient(circle at 100% calc(100% - var(--mtab-r)), transparent calc(var(--mtab-r) - var(--mtab-rim) - 1.2px), #000 calc(var(--mtab-r) - var(--mtab-rim) - 0.4px)),
      radial-gradient(circle at 50% 100%, transparent calc(var(--mtab-web-r) - 0.4px), #000 calc(var(--mtab-web-r) + 0.4px));
    -webkit-mask-composite: source-in;
    mask-image:
      radial-gradient(circle at 0 calc(100% - var(--mtab-r)), transparent calc(var(--mtab-r) - var(--mtab-rim) - 1.2px), #000 calc(var(--mtab-r) - var(--mtab-rim) - 0.4px)),
      radial-gradient(circle at 100% calc(100% - var(--mtab-r)), transparent calc(var(--mtab-r) - var(--mtab-rim) - 1.2px), #000 calc(var(--mtab-r) - var(--mtab-rim) - 0.4px)),
      radial-gradient(circle at 50% 100%, transparent calc(var(--mtab-web-r) - 0.4px), #000 calc(var(--mtab-web-r) + 0.4px));
    mask-composite: intersect;
  }

  // ── ⭐ THE FILLETS (2026-09-29 EVE) — where the outermost tabs leave the
  // MEMBRANE's strip (the row's paint). The strip's foot is a horizontal
  // line at S = --mtab-strip, exactly where a tab's straight side turns
  // into its corner; unjoined, strip foot and tab side met at a square
  // inner corner — the edge this whole pass exists to remove. A fillet is
  // the web with one neighbour flattened: a circle of radius ρ (the web's,
  // `--mtab-web-r`) under the strip's foot, tangent to that line from
  // below and to the tab's corner circle from outside, which puts its
  // centre `--mtab-fillet-x` = sqrt(r² + 2rρ) out from the corner's centre
  // along the foot. Box coordinates (the box runs from the foot's tangent
  // point T to the corner's centre C, the tab's full outer height): C =
  // (100%, S), F = (0, S + ρ), T = (0, S). Painted: the triangle T-C-F
  // (its slant side C-F passes through the tangent point) ∪ the column
  // over the tab's outer side rim above S ∪ the band over the strip's
  // bottom rule from T to the tab — in the membrane's face, the ring
  // around F in rim ink carrying the strip's foot rule round into the
  // tab's corner; cut: the disc around F (the air) and the corner's disc
  // (the tab draws itself; `r − rim − 0.8`, as the web). LEFT on the first
  // tab (`::before`), mirrored on the last (`::after` — the web's selector
  // is `:not(:last-child)`, so the two never meet; one tab wears both).
  &:first-child::before,
  &:last-child::after {
    content: '';
    position: absolute;
    z-index: 1;
    top: calc(-1 * var(--mtab-rim));
    bottom: calc(-1 * var(--mtab-rim));
    width: var(--mtab-fillet-x);
    box-sizing: border-box;
    pointer-events: none;
    border-top: var(--mtab-rim) solid var(--mtab-rim-ink);
    -webkit-mask-composite: source-in;
    mask-composite: intersect;
  }
  &:first-child::before {
    left: calc(-1 * var(--mtab-rim) - (var(--mtab-fillet-x) - var(--mtab-r)));
    background: radial-gradient(circle at 0 calc(100% - var(--mtab-r) + var(--mtab-web-r)), var(--mtab-rim-ink) calc(var(--mtab-web-r) + var(--mtab-rim) - 0.4px), var(--mtab-membrane) calc(var(--mtab-web-r) + var(--mtab-rim) + 0.4px));
    clip-path: polygon(
      calc(100% - var(--mtab-r)) 0,
      calc(100% - var(--mtab-r) + var(--mtab-rim)) 0,
      calc(100% - var(--mtab-r) + var(--mtab-rim)) calc(100% - var(--mtab-r)),
      100% calc(100% - var(--mtab-r)),
      0 calc(100% - var(--mtab-r) + var(--mtab-web-r)),
      0 calc(100% - var(--mtab-r) - var(--mtab-rim)),
      calc(100% - var(--mtab-r)) calc(100% - var(--mtab-r) - var(--mtab-rim))
    );
    -webkit-mask-image:
      radial-gradient(circle at 0 calc(100% - var(--mtab-r) + var(--mtab-web-r)), transparent calc(var(--mtab-web-r) - 0.4px), #000 calc(var(--mtab-web-r) + 0.4px)),
      radial-gradient(circle at 100% calc(100% - var(--mtab-r)), transparent calc(var(--mtab-r) - var(--mtab-rim) - 1.2px), #000 calc(var(--mtab-r) - var(--mtab-rim) - 0.4px));
    mask-image:
      radial-gradient(circle at 0 calc(100% - var(--mtab-r) + var(--mtab-web-r)), transparent calc(var(--mtab-web-r) - 0.4px), #000 calc(var(--mtab-web-r) + 0.4px)),
      radial-gradient(circle at 100% calc(100% - var(--mtab-r)), transparent calc(var(--mtab-r) - var(--mtab-rim) - 1.2px), #000 calc(var(--mtab-r) - var(--mtab-rim) - 0.4px));
  }
  &:last-child::after {
    right: calc(-1 * var(--mtab-rim) - (var(--mtab-fillet-x) - var(--mtab-r)));
    background: radial-gradient(circle at 100% calc(100% - var(--mtab-r) + var(--mtab-web-r)), var(--mtab-rim-ink) calc(var(--mtab-web-r) + var(--mtab-rim) - 0.4px), var(--mtab-membrane) calc(var(--mtab-web-r) + var(--mtab-rim) + 0.4px));
    clip-path: polygon(
      var(--mtab-r) 0,
      calc(var(--mtab-r) - var(--mtab-rim)) 0,
      calc(var(--mtab-r) - var(--mtab-rim)) calc(100% - var(--mtab-r)),
      0 calc(100% - var(--mtab-r)),
      100% calc(100% - var(--mtab-r) + var(--mtab-web-r)),
      100% calc(100% - var(--mtab-r) - var(--mtab-rim)),
      var(--mtab-r) calc(100% - var(--mtab-r) - var(--mtab-rim))
    );
    -webkit-mask-image:
      radial-gradient(circle at 100% calc(100% - var(--mtab-r) + var(--mtab-web-r)), transparent calc(var(--mtab-web-r) - 0.4px), #000 calc(var(--mtab-web-r) + 0.4px)),
      radial-gradient(circle at 0 calc(100% - var(--mtab-r)), transparent calc(var(--mtab-r) - var(--mtab-rim) - 1.2px), #000 calc(var(--mtab-r) - var(--mtab-rim) - 0.4px));
    mask-image:
      radial-gradient(circle at 100% calc(100% - var(--mtab-r) + var(--mtab-web-r)), transparent calc(var(--mtab-web-r) - 0.4px), #000 calc(var(--mtab-web-r) + 0.4px)),
      radial-gradient(circle at 0 calc(100% - var(--mtab-r)), transparent calc(var(--mtab-r) - var(--mtab-rim) - 1.2px), #000 calc(var(--mtab-r) - var(--mtab-rim) - 0.4px));
  }
}

// The coin edge's third layer rides this span (desktop rule below); off it
// the span is an empty box out of the row.
.media-tabs__edge {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

// ── ⭐ THE JIGSAW TABS (2026-12-05, desktop — _tokens.scss `--jig-shape` has
// the asks and the arithmetic). The webs, the fillets and the membrane strip
// behind them give way to one cut: every tab's left and right sides are
// square waves of one-cell (5px) teeth and notches, three cells (15px)
// tall, and each tab overlaps its left neighbour by one cell so the teeth
// lock with no seam — the clip-path clips the hit area too, so a click
// always lands on the tab it looks like. Widths are whole cells
// (`--mtab-snap-w`, the script's `snapTabs`) and the row's right pad is two
// cells, so from the board's right-anchored grid every step is on a column
// line. ⭐ THE COIN EDGE all round (same sitting, user ask: "and also at the
// hanging tabs sticking below the header, all around them" — the dock
// buttons' bevel, FlyoutTopDock): three 1px bands of the outline
// (`--jig-band-*`), grey-7 outside, grey-5 body, a white highlight against
// the face — the tab's `::after` / `::before` and the `__edge` span's
// `::before` (a 1px rim on sides + bottom for the first hour). The press no
// longer dips the tab: a locked piece cannot drop alone.
// ⭐ EVERY WIDTH SINCE 2026-12-08 (mobile redesign T5 — user ask: "the
// flyout tabs parked down the right edge of the screen … wear the same
// puzzle shape they have on desktop, so their knobs interlock along the
// wall"). This block stood under `@media (min-width: 601px)`; on a phone
// the SAME row is turned a quarter-turn onto the wall (the phone block), so
// the cut turns with it: the flat top faces the wall, the square-wave sides
// run along it, one cell of overlap per joint. The portrait spines keep
// their 11px names and 14px glyph; their length is the content's in whole
// cells, 90–150px (the 10-13 "readable size" — the old 92px floor, on the
// grid), and the readable 21px spine is this 15px piece now. (The desktop's
// tabs went FOUR rows on 2026-12-21, TWO on 2026-12-23 — THE CHAIN, next block.)
@media all {
  .media-tabs__row {
    gap: 0;
    padding: 0 calc(2 * var(--media-tabs-check-cell)) 5px;
    &.has-membrane { background: none; }
  }
  .media-tabs__row > .media-tabs__tab.media-tabs__tab {
    flex: 0 0 auto;
    width: var(--mtab-snap-w, auto);
    min-width: 0;
    max-width: none;
    height: calc(3 * var(--media-tabs-check-cell));
    justify-content: center;
    padding: 0 calc(var(--jig-d) + 4px);
    border: none;
    border-radius: 0;
    clip-path: var(--jig-shape);
    &:active { transform: none; }
    & + .media-tabs__tab { margin-left: calc(-1 * var(--jig-d)); }

    &::before,
    &::after,
    .media-tabs__edge::before {
      content: '';
      position: absolute;
      z-index: 1;
      inset: 0;
      width: auto;
      border: none;
      -webkit-mask-image: none;
      mask-image: none;
      pointer-events: none;
    }
    &::after { background: var(--grey-7, #757575); clip-path: var(--jig-band-outer); }
    &::before { background: var(--grey-5, #bdbdbd); clip-path: var(--jig-band-mid); }
    .media-tabs__edge::before { background: rgba(255, 255, 255, 0.75); clip-path: var(--jig-band-inner); }
  }
}

// ── ⭐ THE CHAIN (2026-12-21, user ask — the template note has it) ──────────
// Desktop: a flex line from the feed's right rail (`--chain-left`; x 0 with
// no feed up), hung under the rail's bottom lip — left piece, row, right
// piece, one cell of overlap per joint (the clip-paths make the overlap free:
// each piece paints and catches clicks only inside its own cut). The pieces
// stand OVER the row, so a tab scrolled past an end slides under it.
// ⭐ 2026-12-23 (user ask: "chain items to be grey, like the flyout windows
// background color, but keep the edge pieces … cream", "thinner, only 2
// checkers of height"): TWO ROWS (`--mtab-rows`; four until then), the
// tabs in `--grey-4`, the ends in the lips' cream. The edge is two 1px lines
// (the coin edge's three would leave 6px), and the writing sits over the lit
// one: a 10px glyph and 9px letters, centred in what shows under the lip.
// ⭐ 2026-12-24 (user ask: "a little higher … not adding checkers"): each row is
// `--mtab-row-h` (8px) tall, not the board's 6px cell — 16px in all.
// `fsck --static`'s `tab-hang` ties `--mtab-rows` × `--mtab-row-h` to
// `--media-tabs-park-h`.
.media-tabs__chain { display: contents; } // a phone: the wall's row alone
.media-tabs__cap { display: none; }
@media (min-width: 601px) {
  .media-tabs__chain {
    --mtab-rows: 2;
    position: absolute;
    top: 100%;
    left: var(--chain-left, 0px);
    max-width: calc(100% - var(--chain-left, 0px));
    display: flex;
    align-items: flex-start;
  }
  .media-tabs__chain > .media-tabs__row {
    position: relative; // the tabs' offsetParent — `stepChain` reads offsetLeft
    top: auto;
    right: auto;
    flex: 0 1 auto;
    min-width: 0;
    max-width: none;
    padding: 0;
    --mtab-membrane: var(--grey-4, #e0e0e0); // the flyout window's own coat
    > .media-tabs__tab:first-child { margin-left: 0; }
  }
  .media-tabs__chain > .media-tabs__row > .media-tabs__tab.media-tabs__tab {
    height: calc(var(--mtab-rows) * var(--mtab-row-h));
    padding: 1px calc(var(--jig-d) + 4px) 0;
    gap: 4px;
    font-size: 9px;
    clip-path: var(--jig-shape-2);
    &::after { clip-path: var(--jig-band-2-line); }
    &::before { z-index: 0; background: rgba(255, 255, 255, 0.75); clip-path: var(--jig-band-2-lit); }
    .media-tabs__edge { display: none; }
    &:hover { --mtab-face: var(--grey-3, #eeeeee); }
    &:active { --mtab-face: var(--grey-5, #bdbdbd); }
    .media-tabs__glyph { font-size: 10px !important; } // over QIcon's inline size
  }
  .media-tabs__chain .media-tabs__glyph,
  .media-tabs__chain .media-tabs__name,
  .media-tabs__count { position: relative; z-index: 1; } // over the lit line
  .media-tabs__chain .media-tabs__tab .media-tabs__glyph { top: -1px; } // the kind glyphs stand low in their box: level with the letters
  .media-tabs__cap {
    pointer-events: auto;
    position: relative;
    z-index: 1;
    flex: 0 0 auto;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: calc(var(--mtab-rows) * var(--mtab-row-h));
    border: none;
    background: var(--plaque-flat, #f8f2e4);
    color: var(--grey-8, #616161);
    font-size: 8.5px;
    line-height: 1;
    cursor: pointer;
    transition: background 0.12s;
    &:hover { background: var(--light-cream, #fcf3e0); }
    &:active { background: var(--grey-3, #eeeeee); }
    .media-tabs__glyph { font-size: 11px !important; font-variation-settings: 'wght' 700; }
    // spent at this end: the glyph mutes, the piece stays opaque (Back's rule
    // — `!important` beats Quasar's `[disabled]` opacity)
    &:disabled {
      cursor: default !important;
      opacity: 1 !important;
      background: var(--plaque-flat, #f8f2e4);
      .media-tabs__glyph { opacity: 0.4; }
    }
    &::before,
    &::after {
      content: '';
      position: absolute;
      inset: 0;
      pointer-events: none;
    }
    &::after { z-index: 1; background: var(--grey-7, #757575); }
    &::before { background: rgba(255, 255, 255, 0.75); }
  }
  .media-tabs__cap--l {
    width: calc(5 * var(--media-tabs-check-cell) + var(--cap-odd, 0px));
    margin-right: calc(-1 * var(--jig-d));
    padding: 1px var(--jig-d) 0 0;
    clip-path: var(--jig-cap-l);
    &::after { clip-path: var(--jig-cap-l-line); }
    &::before { clip-path: var(--jig-cap-l-lit); }
  }
  .media-tabs__cap--r {
    width: calc(14 * var(--media-tabs-check-cell));
    margin-left: calc(-1 * var(--jig-d));
    padding: 1px 3px 0 calc(var(--jig-d) + 3px);
    gap: 2px;
    clip-path: var(--jig-cap-r);
    &::after { clip-path: var(--jig-cap-r-line); }
    &::before { clip-path: var(--jig-cap-r-lit); }
  }
  .media-tabs__count {
    flex: 1 1 auto;
    text-align: center;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
}

.media-tabs__glyph {
  flex: 0 0 auto;
  // ONE ink for glyph and name, which is the rule this line has kept through
  // both repaints (2026-08-06 took the pair to `--indigo-10` from a split
  // where the glyph sat a step under the word at `--grey-8`, because at 12px
  // that step read as a FADED mark rather than a quieter one). 2026-08-17
  // (user ask) takes the pair to `--grey-8` — the old glyph tone, now doing
  // the whole tab — as the strip left the indigo colorway for the platform's
  // cream chrome. Inherit rather than restate: the tab sets `color` and this
  // only has to not override it.
  color: inherit;
}

.media-tabs__name {
  min-width: 0; // or the flex floor cannot bite and the name never ellipses
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

// ── THE BACK BUTTON, IN THE BAR (2026-08-31; the follow-up ask the same
// sitting: "place the back button inside the header, not like a tab. Make
// it occupy all the available height of the bar" — it hung below the band
// as a `.media-tabs__tab` for its first hour). Anatomy is the identity
// section's argument at the window's other edge:
//  · FULL AVAILABLE HEIGHT: absolute `top: 0; bottom: 0` against the
//    rail's PADDING box, i.e. the whole face above the rim — the bar's
//    `border-bottom` is its closing edge and runs UNBROKEN beneath this
//    block (the tab form deliberately broke it; a control inside the bar
//    must not).
//  · AN OPAQUE PLATE at `left: 0`: the inlaid frieze band runs the rail's
//    full width under every child, and a control cannot read on a meander
//    — same reason the identity chip and the stack strip wear the footer
//    bar's coat. `--plaque-flat`, the rail's own coat as a flat colour
//    (the composite exists as a token precisely for places like this).
//  · CLOSED by the rail's own line ink: a 1px `--grey-6` right edge — the
//    rim's tone, so the bar's two drawn lines are one ink — separating the
//    plate from the band it interrupts.
//  · Absolute children paint over unpositioned flex content, so no
//    z-index is needed over the band; `pointer-events: auto` re-arms the
//    block on a click-through bar.
// Hover lifts the veil (bare `--light-cream`), press lays more on
// (`--grey-3`) — the parked tabs' own two moves on this coat. DISABLED
// (history's first entry) stays visible but mutes and gives up both.
// FORWARD shares every declaration but its ADDRESS and its closing edge:
// each button stands at its own end of the bar, closed toward the band by
// ONE vertical line in the rail's rim ink — so the bar's drawn lines stay
// one tone, and each block's outer edge is the screen's.
.media-tabs__back,
.media-tabs__forward {
  pointer-events: auto;
  position: absolute;
  // ⭐ 2026-11-16 — BETWEEN THE LIPS: inside the frieze's two rules (the
  // lips ride over the bar now — `.rail-lips`); `0 / 0` (the full face,
  // lips included) until then. The glyph's empty box overhangs under the lips.
  top: calc(var(--media-tabs-lead) + 1px);
  bottom: calc(var(--media-tabs-frieze-pad) + 1px);
  display: inline-flex;
  align-items: center;
  padding: 0 2px; // ⭐ 10-12: 22px glyph, 2px a side in the 26px free seat (`0 3px` round the 19px one 09-29 EVE → 10-12; `0 9px` + a 4px gap beside the word before that)
  border: none;
  background: var(--plaque-flat, #f8f2e4);
  color: var(--grey-8, #616161);
  font-size: 0.62em;
  line-height: 1;
  cursor: pointer;
  transition: background 0.12s;

  &:hover { background: var(--light-cream, #fcf3e0); }
  &:active { background: var(--grey-3, #eeeeee); }

  // ⭐ BOLDER (2026-10-12, user ask: "make their inner icon look bolder and
  // bigger"): Material Symbols is a variable font (the loaded face spans
  // wght 100–700), so the weight is the axis, not a different glyph.
  .media-tabs__glyph { font-variation-settings: 'wght' 700; }

  &.is-disabled {
    cursor: default;
    // ⭐ 2026-12-08: the FACE stays the lips' opaque cream when disabled — a
    // `:disabled` button arrived at 0.6 opacity from Quasar's global
    // `.disabled, [disabled] { opacity: .6 !important }`, so the checker
    // showed through and the muted end of the pair read as a grey ghost —
    // hence the `!important` (nothing weaker beats Quasar's). Only the glyph
    // mutes (the colour below).
    opacity: 1 !important;
    color: rgba(97, 97, 97, 0.4);
    &:hover { background: var(--plaque-flat, #f8f2e4); }
    &:active { background: var(--plaque-flat, #f8f2e4); }
  }
}

.media-tabs__back {
  left: 0;
  // ⭐ STATED WIDTH (2026-09-30): the header stack strip seats on this dial
  // right beside the plate (StackPanel), so the plate cannot shrink-fit.
  width: var(--media-tabs-back-w, 26px);
  justify-content: center;
  border-right: 1px solid var(--grey-6, #9e9e9e);
}

// ⭐ FORWARD RIDES THE STACK'S RIGHT SIDE SINCE 2026-09-30 (user ask: "take
// the >> button at the very right edge of the top header bar and then attach
// it to the right side of the recently re-accomodated stack viewer"): Back ·
// stack glass · Forward read as one cluster at the rail's left end. `left` is
// Back's width + the strip's width — the strip's own `width`/`max-width`
// restated (`min(--stack-head-w, 50vw − back)`; `--strip-phone-w` on a
// phone), since CSS cannot measure a sibling. Its rule moved to its RIGHT
// edge, the side that now meets the band; the glass closes its left. (At
// `right: 0` with a left rule from 2026-08-31 until then.)
// ⭐ 2026-12-23: `--stack-free-r` (_components.scss) now — the restated width
// had missed the strip's 1.2 (2026-12-01), so off the feed the strip lay over
// the whole button and 17px of the planet.
.media-tabs__forward {
  right: auto;
  left: var(--stack-free-r);
  width: var(--media-tabs-back-w, 26px);
  justify-content: center;
  border-right: 1px solid var(--grey-6, #9e9e9e);
}

// ⚠ 2026-09-29 EVE: HISTORY — the words are gone at EVERY width now and the
// glyph is one double chevron (the template note); what follows is the
// phone-only pass it replaced.
// ── ⭐ THE PAIR ON A PHONE (2026-09-26, user ask: no "back"/"forward" words
// on mobile — "they take up a lot of space" — and bigger, different arrows).
// The WORDS leave here; the GLYPH swap is the template's (`isPhone`, the same
// `MOBILE_Q` string — a name is not a style). With the word gone the gap
// goes with it and each block is glyph + pads: 9 + 15 + 9 = 33px, where the
// desktop's Forward measures ~76. The parked-tab row cleared Forward with a
// static `right: 90px` (its note: "if the Forward block ever grows … this
// moves with it") — it shrinks with it too: 40px = the 33px block + the
// same daylight-over-the-tab-gap reading the desktop number has.
// ── ⭐ THE ROW ON THE FEED'S RAILS (2026-10-08, user ask: "attach [<< and >>]
// at the very same width of the left and right frieze bars of the feed
// container") ─────────────────────────────────────────────────────────────
// While `<html>` wears `is-feed-railed` (useSeamAnchor: the feed page is
// publishing `--feed-rail-ll/lr/rl/rr`, its two rails' viewport edges), the
// rail's row is laid out FROM THOSE EDGES: Back stands on the left rail — the
// rail's x and the rail's width, 18px, rimmed on both sides in the rail's own
// grey-6, the glyph alone filling it — Forward on the right one, the planet
// `sep` past it, and between the two buttons `sep · grip · sep · [the stack's
// glass] · sep · grip · sep` (_tokens.scss has the row's law). The free seat
// (the rules above: Back at 0, the strip, Forward beside it, the planet beside
// that) is what the row falls back to on a page with no feed. These selectors
// outrank every free-seat rule, the phone block's included — by specificity,
// so source order cannot undo them.
// ⭐ 2026-10-12 — THE PAIR STEPPED INSIDE (user ask: "exchange [the oval
// handles] with the << and >> buttons so those buttons are now inside … add to
// them a little padding on the sides"): Back and Forward stand in the slots the
// grips held, `sep` in from each rail, `--media-tabs-pair-w` wide (the token the
// stack strip seats itself off, renamed from `-grip-w` with the trade), rimmed
// both sides — a plate between two runs of bare band now, not a rail's cap.
// The grips took the rails (their note below).
:root.is-feed-railed .media-tabs__back {
  left: calc(var(--feed-rail-lr) + var(--media-tabs-rail-gap));
  width: var(--media-tabs-pair-w);
  padding: 0 6px;
}
:root.is-feed-railed .media-tabs__forward {
  left: calc(var(--feed-rail-rl) - var(--media-tabs-rail-gap) - var(--media-tabs-pair-w));
  width: var(--media-tabs-pair-w);
  padding: 0 6px;
}
// ── ⭐ THE CREAM JIGSAW PIECES (2026-12-05 — the script's `snapCream` has the
// ask and the placement; _tokens.scss `--jig-shape-4` / `--jig-band-4-*` the
// shape and the coin edge). On the feed's rails (desktop) Back and Forward
// are cut to the four-row outline, moved onto the board's grid by
// `--jig-back-dx` / `--jig-fwd-dx`, and wear the coin edge all round in
// place of their side rules: grey-7 · grey-5 · white highlight, on
// `::before` / `::after` and the `.jig-edge` span. The pads stay 6px: the
// 22px glyph sits clear of the 5px notch + 3px edge with 1px to spare.
@media (min-width: 601px) {
  // ⭐ 2026-12-23: on every page, not only over the feed (both are dragged
  // everywhere) — and the planet's piece and the rails' extensions with them.
  :root .media-tabs__back,
  :root .media-tabs__forward,
  .media-tabs__planet,
  .media-tabs__grip {
    border-left: none;
    border-right: none;
    clip-path: var(--jig-shape-4);

    &::before,
    &::after,
    .jig-edge::before {
      content: '';
      position: absolute;
      z-index: 1;
      inset: 0;
      pointer-events: none;
    }
    &::after { background: var(--grey-7, #757575); clip-path: var(--jig-band-4-outer); }
    &::before { background: var(--grey-5, #bdbdbd); clip-path: var(--jig-band-4-mid); }
    .jig-edge::before { background: rgba(255, 255, 255, 0.75); clip-path: var(--jig-band-4-inner); }
  }
  .media-tabs__back { margin-left: calc(var(--jig-back-dx, 0px) + var(--back-dx, 0px)); }
  .media-tabs__forward { margin-left: calc(var(--jig-fwd-dx, 0px) + var(--fwd-dx, 0px)); }
  .media-tabs__back,
  .media-tabs__forward {
    justify-content: center;
    touch-action: none;
    user-select: none;
    &:active { cursor: grabbing; }
    &.is-disabled { cursor: grab; }
  }
}
.jig-edge {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

// ── ⭐ THE PLANET'S PIECE (2026-12-23, user asks: a puzzle piece, "at least 2
// checker squares of width on each size … make it draggable horizontally",
// then "invert its coloring so that its transparent background is cream …
// the icon is dark tones of grey … like it's been carved inside the cream
// plate"). Twelve cells of the board, the bar's cream, the coin edge of every
// other piece (the block above). It is a piece of the header's magnets —
// `--planet-dx`, its slide along the bar off the home seat — and still the
// rail's vertical handle.
.media-tabs__planet {
  pointer-events: auto;
  position: absolute;
  top: calc(var(--media-tabs-lead) + 1px);
  height: calc(var(--media-tabs-frieze-h) - 2px);
  left: var(--planet-l);
  margin-left: calc(var(--jig-planet-dx, 0px) + var(--planet-dx, 0px));
  width: var(--media-tabs-hex-w);
  z-index: 2;
  background: var(--plaque-flat, #f8f2e4);
  cursor: grab;
  touch-action: none;
  user-select: none;
  outline: none;
  transition: background 0.12s;
  &:hover { background: var(--light-cream, #fcf3e0); }
  &:active { cursor: grabbing; }
  &:focus-visible::after { background: var(--indigo-6, #3f51b5); }
}
// The mark: assets/logo/pathos-planet.svg, the logo traced to curves, cropped
// to its drawing, in a grey that is darkest at the top — the shaded wall of a
// cut. The carve is the creation buttons' (`--chip-carve`: white below, ink
// above) as drop-shadows, since `text-shadow` never reaches a picture.
.media-tabs__planet-mark {
  position: absolute;
  inset: 4px 0;
  pointer-events: none;
  background: url('../../assets/logo/pathos-planet.svg') 50% 50% / auto 100% no-repeat;
  filter:
    drop-shadow(0 1px 0 rgba(255, 255, 255, 1))
    drop-shadow(0 -0.75px 0 rgba(var(--ink-rgb-deep), 0.3));
}

// ── ⭐ THE LIPS RIDE ON TOP (2026-11-16 — the template note has the ask) ──
// Two fixed strips that repaint the rail's lips over everything on the bar:
//   TOP    = `--media-tabs-lead` of coat + the frieze's 1px top rule;
//   BOTTOM = the frieze's 1px bottom rule + `--media-tabs-frieze-pad` of coat
//            + the 1px rim — i.e. the bar's last `pad + rim + 1` rows.
// Same paint as the rail they cover (`--plaque-coat`, `--grey-6` lines), so on
// a bare bar they are invisible; they only SHOW where something used to sit on
// a lip. `pointer-events: none` — a press on a lip still reaches Back/Forward,
// a grip or a dock button underneath. ⭐ 2026-12-23: unbroken from end to end —
// the hole they kept for the hexagon is gone; they frame the planet's piece.
.rail-lips { display: contents; }
.rail-lips__lip {
  position: fixed;
  left: 0;
  right: 0;
  z-index: 3700; // over every lifted flyout (3141+) and the dock buttons (3135); under a maximized window (3800)
  box-sizing: border-box;
  pointer-events: none;
  background: var(--plaque-coat);
}
// ⭐ THE COIN EDGE ON THE LIPS (2026-12-05, user ask: "add this same texture
// to the top and bottom cream lips of the header frieze bar" — the bevel the
// dock buttons and the parked tabs wear, _tokens.scss `--jig-band-*`). Each
// lip's three rows nearest the board are the three bands, from the board
// out: the frieze's rule turns grey-7 (the dark band, grey-6 until now),
// the next row grey-5, the outermost a white highlight over the coat — so
// the board sits in a bevelled frame, dark against the squares exactly
// where every piece in it is dark. The bottom lip keeps the rail's grey-6
// rim as its last row (the tabs hang from that line). Both lips' cream rows
// ARE the two lighter bands now; with `--media-tabs-lead` /
// `--media-tabs-frieze-pad` at 2px they are exactly two rows each.
.rail-lips__lip--top {
  top: var(--header-y, 0px);
  height: calc(var(--media-tabs-lead) + 1px);
  border-bottom: 1px solid var(--grey-7, #757575); // the frieze's top rule = the dark band
  background:
    linear-gradient(rgba(255, 255, 255, 0.75), rgba(255, 255, 255, 0.75)) 0 0 / 100% 1px no-repeat, // the highlight, outermost
    linear-gradient(var(--grey-5, #bdbdbd), var(--grey-5, #bdbdbd)) 0 100% / 100% 1px no-repeat, // the body, against the rule
    var(--plaque-coat);
}
.rail-lips__lip--bottom {
  top: calc(var(--header-y, 0px) + var(--media-tabs-h) - var(--media-tabs-rim) - var(--media-tabs-frieze-pad) - 1px);
  height: calc(var(--media-tabs-frieze-pad) + var(--media-tabs-rim) + 1px);
  border-top: 1px solid var(--grey-7, #757575); // the frieze's bottom rule = the dark band (coin edge above)
  border-bottom: var(--media-tabs-rim) solid var(--grey-6, #9e9e9e); // the rail's rim
  background:
    linear-gradient(var(--grey-5, #bdbdbd), var(--grey-5, #bdbdbd)) 0 0 / 100% 1px no-repeat, // the body, against the rule
    linear-gradient(rgba(255, 255, 255, 0.75), rgba(255, 255, 255, 0.75)) 0 100% / 100% 1px no-repeat, // the highlight, outermost
    var(--plaque-coat);
}
// ── ⭐ THE FEED'S RAILS, CARRIED UP THROUGH THE BAR (2026-12-23 — the
// template's note; perforated glass, then cream plates with an upright oval,
// from 2026-10-08 until then). The middle is the rail's own box: its
// `--feed-rail-*` edges, 2px of coat, the 13px frieze in the same dials as
// `.feed-container__edge` (FeedPage), 2px of coat and the 1px rim. On a desktop
// two board cells are added each side — the arms' base and their teeth — and
// the whole is cut to the four-row piece outline, seven cells wide, in the coin
// edge (the pieces' shared block above). ⭐ The base cell is the follow-up ask
// ("preserve their lips on the sides too … make the base of the puzzle piece
// arms a little wider so that in the end they match the checkered pattern"):
// without it the 3px edge lay over the 2px lip. A 1px line closes each lip on
// its outer side, over the line the rail wears there below the bar. FeedPage draws the feed on the board's columns, so the cut
// lands on the squares. The bar's lips run over it, as over everything.
.media-tabs__grip {
  --grip-side: 0px; // what stands each side of the rail's own box
  --grip-line: linear-gradient(var(--grey-6, #9e9e9e), var(--grey-6, #9e9e9e));
  pointer-events: auto;
  position: absolute;
  top: calc(var(--media-tabs-lead) + 1px);
  height: calc(var(--media-tabs-frieze-h) - 2px);
  background:
    var(--grip-line) var(--grip-lip-l) 0 / 1px 100% no-repeat,
    var(--grip-line) var(--grip-lip-r) 0 / 1px 100% no-repeat,
    var(--plaque-flat, #f8f2e4);
  z-index: 1;
  cursor: grab;
  touch-action: none;
  user-select: none;
  &:active { cursor: grabbing; }
  @media (min-width: 601px) { --grip-side: calc(2 * var(--media-tabs-check-cell)); }
}
.media-tabs__grip--l {
  --grip-lip-l: calc(var(--grip-side) - 1px);
  --grip-lip-r: calc(var(--grip-side) + 17px); // the rail's rim
  left: calc(var(--feed-rail-ll) - var(--grip-side));
  width: calc(var(--feed-rail-lr) - var(--feed-rail-ll) + 2 * var(--grip-side));
}
.media-tabs__grip--r {
  --grip-lip-l: var(--grip-side); // the rail's rim
  --grip-lip-r: calc(var(--grip-side) + 18px);
  left: calc(var(--feed-rail-rl) - var(--grip-side));
  width: calc(var(--feed-rail-rr) - var(--feed-rail-rl) + 2 * var(--grip-side));
}
.media-tabs__grip .media-tabs__grip-frieze {
  --frieze-bar-v-slim-w: 13px;
  --frieze-bar-v-base: var(--indigo-10, #1a237e);
  --frieze-bar-v-wave-one: var(--plaque-flat, #f8f2e4);
  --frieze-bar-v-wave-two: var(--plaque-flat, #f8f2e4);
  --frieze-bar-v-edge: var(--grey-6, #9e9e9e);
  --frieze-bar-v-edge-w: 1px;
  --frieze-bar-v-lip: var(--grey-6, #9e9e9e);
  --frieze-bar-v-carve: none;
  // the first tile starts where the rail below starts, so the two are one bar
  --frieze-bar-v-y: calc(var(--media-tabs-h) - var(--media-tabs-lead) - 1px);
  position: absolute;
  top: 0;
  bottom: 0;
  height: auto;
  z-index: 2;
  // the lips' cast, as the rail below wears it
  &::after {
    content: '';
    position: absolute;
    inset: 0 -1px;
    box-shadow: var(--rail-lip-cast);
  }
}
.media-tabs__grip--l .media-tabs__grip-frieze { left: calc(var(--grip-side) + 2px); }
.media-tabs__grip--r .media-tabs__grip-frieze { left: calc(var(--grip-side) + 3px); }
.media-tabs__wall { display: none; } // phones only — the block below draws it; this rule must stay ABOVE it (equal specificity, source order decides)

@media (max-width: 600px) {
  // Off the feed, Forward closes the stack strip's run at the planet's
  // column (2026-11-03 — the strip holds two stops and a lettered pill now,
  // StackPanel's phone block; it was the 45px bubble before).
  .media-tabs__forward { left: calc(100vw - var(--phone-feed-reserve) - var(--media-tabs-back-w, 26px)); }
  // ⭐ 2026-10-08: the phone's row — 30px grips with a 16×8 hole (the 36px
  // planet that stood past Forward left on 2026-12-08 — the pane arrow). The
  // railed seats are the desktop's rules — they read the rails, not the width.
  // (the 30px pair slot is a `:root` token in _components.scss's phone block — the stack strip reads it too)
  // ⭐ 2026-10-12: the grips are their rails' width at every size now (the
  // 16×8 phone hole retired with the trade); the pair's 30px slot keeps 3px
  // a side round the 22px glyph.
  :root.is-feed-railed .media-tabs__back,
  :root.is-feed-railed .media-tabs__forward { padding: 0 3px; }
  // (⭐ 2026-10-08 → 2026-12-08: THE TURNED PLANET stood here — "On mobile
  // only, take the planet icon container and rotate it 90° to the right.
  // Stick it to the very right edge of the header's nav bar" — a quarter-
  // turned 36 × 21 hexagon at the screen's edge, the rail's vertical drag,
  // its 36px clip paths and the lips' 21px hole. The planet left the phone's
  // template for the pane arrow below; git has the rules under this date.)
  // ── ⭐ THE PANE ARROW (2026-12-08 — the template note) — the planet's old
  // seat: the rail's right end, the reserve column's width, between the lips
  // like Back / Forward, in their cream. The lips ride over its top and
  // bottom rows as they do over the pair (no hole any more).
  .media-tabs__pane {
    pointer-events: auto;
    position: absolute;
    right: 0;
    top: calc(var(--media-tabs-lead) + 1px);
    bottom: calc(var(--media-tabs-frieze-pad) + 1px);
    // ⭐ T5: seven board cells (35px) — a jigsaw piece is whole cells, its
    // right edge on the screen's, where the board is anchored; it reaches
    // 2px past the 33px reserve column, over the right rail's grip edge
    width: calc(7 * var(--media-tabs-check-cell));
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    border: none;
    border-left: 1px solid var(--grey-6, #9e9e9e);
    background: var(--plaque-flat, #f8f2e4);
    color: var(--grey-8, #616161);
    line-height: 1;
    cursor: pointer;
    z-index: 2;
    transition: background 0.12s;
    &:hover { background: var(--light-cream, #fcf3e0); }
    &:active { background: var(--grey-3, #eeeeee); }
    .media-tabs__glyph { font-variation-settings: 'wght' 700; }
  }
  // ── ⭐ EVERY PIECE ON THE PHONE'S RAIL IS A JIGSAW PIECE (2026-12-08,
  // mobile redesign T5 — user ask: "Phone: EVERY tab and inner element of
  // the header bar wears the puzzle shape, just as it does on desktop.
  // Include T1's up/down arrow button"). Back, Forward and the pane arrow
  // take the desktop's four-row cut (`--jig-shape-4`) and its coin edge in
  // place of their side rules, at BOTH seats (the feed's rails and the free
  // seat); the script's `snapCream` moves Back and Forward onto the board's
  // column lines (`--jig-back-dx` / `--jig-fwd-dx`) and locks the parked
  // stack strip (StackPanel's phone block) one cell into each, so the row
  // Back · strip · Forward interlocks tooth into notch. The arrow stands on
  // the screen's right edge, whole cells wide — on the grid by construction.
  // The grips are the feed rails' glass climbing through the bar, not
  // pieces of the bar; they keep their plates.
  .media-tabs__back,
  .media-tabs__forward,
  :root.is-feed-railed .media-tabs__back,
  :root.is-feed-railed .media-tabs__forward,
  .media-tabs__pane {
    border-left: none;
    border-right: none;
    clip-path: var(--jig-shape-4);

    &::before,
    &::after,
    .jig-edge::before {
      content: '';
      position: absolute;
      z-index: 1;
      inset: 0;
      pointer-events: none;
    }
    &::after { background: var(--grey-7, #757575); clip-path: var(--jig-band-4-outer); }
    &::before { background: var(--grey-5, #bdbdbd); clip-path: var(--jig-band-4-mid); }
    .jig-edge::before { background: rgba(255, 255, 255, 0.75); clip-path: var(--jig-band-4-inner); }
  }
  .media-tabs__back,
  :root.is-feed-railed .media-tabs__back { margin-left: var(--jig-back-dx, 0px); }
  .media-tabs__forward,
  :root.is-feed-railed .media-tabs__forward { margin-left: var(--jig-fwd-dx, 0px); }
  // (the pair's phone rules — `gap: 0` and the words' `display: none` —
  // retired 2026-09-29 EVE: no words and one glyph at every width now)

  // ── ⭐ THE TABS STAND ON THE RIGHT EDGE (2026-09-29, user ask: "rotate
  // them 90 degrees to the right and add a thin grey bar on the right of
  // the screen where they're gonna be sticking") ──────────────────────────
  // THE WALL: a strip from the rail's rim to the footer's lip down the
  // screen's right edge — the tabs' face with their rim on its page side.
  // THE ROW: the same row, turned a quarter-turn CLOCKWISE by a transform
  // about its top-left corner, so its top edge (where the tabs' top rims
  // are) runs DOWN the wall and its tabs hang LEFT into the page with
  // their rounded ends and their webs, and the names read top-to-bottom
  // like a spine. Layout never learns of the turn: the row is laid out
  // flat (`left` puts its corner one rim in from the wall's edge, so the
  // tabs' top rim is the wall's rim; `max-width` is the wall's height),
  // scrolls on its own x — a finger dragging up the wall — and every
  // desktop law inside it (the gap, the webs, the enter slide from the
  // rail = from the wall here) turns with it for free. (`right: 40px`,
  // the phone's Forward plate, was the row's only phone rule until then.)
  .media-tabs__wall {
    display: block;
    position: fixed;
    top: var(--top-chrome-h, var(--media-tabs-h)); // ⭐ 2026-10-08: under the slid rail
    right: 0;
    bottom: var(--nav-footer-h);
    width: var(--media-tabs-wall-w);
    box-sizing: border-box;
    background: var(--grey-4, #e0e0e0);
    border-left: var(--media-tabs-rim) solid var(--grey-6, #9e9e9e);
    pointer-events: none;
  }
  .media-tabs__row {
    position: fixed;
    top: calc(var(--top-chrome-h, var(--media-tabs-h)) + 8px); // ⭐ 2026-10-08: under the slid rail — and 8px further, past the turned planet's lower tip at the row's end
    right: auto;
    left: calc(100vw - var(--media-tabs-wall-w) + var(--media-tabs-rim));
    max-width: calc(100vh - var(--top-chrome-h, var(--media-tabs-h)) - 8px - var(--nav-footer-h));
    transform-origin: 0 0;
    transform: rotate(90deg);
    // ⭐ 09-29 EVE: the MEMBRANE is desktop-only (the ask's own words) — on a
    // phone the WALL is the tabs' strip, so no row paint and no fillets
    &.has-membrane { background: none; }
    --mtab-lift: 0px; // no lift on the wall: the turned tabs keep their 15px
    // (the first / last tab's `::before` / `::after` — the retired fillets —
    // were switched off here until 2026-12-08; those pseudo-elements are the
    // jigsaw's coin bands now, which every turned tab wears)
  }
}

// ── ⭐ PHONE PORTRAIT: THE WALL IS A READABLE SCROLL WITH A PAGER (2026-10-13,
// user ask: "modify the section on the right side of the screen containing the
// minimized tabs so that it turns into a scroll that allows the tabs to be of a
// readable size. Then, put a button that lets me navigate through the paginated
// elements; Order them by most recently minimized … make sure it does not
// overlap on top of the dashboard button on the bottom footer nav bar") ──────
// Until today the turned row SHRANK its tabs to fit the wall (`flex: 0 1`,
// the 46px floor: a column of "S…" spines). Here every tab keeps a readable
// size — 11px names, a 14px glyph, a fixed 92–150px spine — and the row
// SCROLLS (on its own x, which the turn lays down the wall); newest parked
// sits at the TOP (no `margin-left: auto` pushing a short list to the foot;
// the order is the script's `parkedByRecency`). The row's length is the wall
// less the PAGER's seat, in `dvh`: the old `100vh` cap is the LARGE viewport
// on a phone browser (address bar hidden), so it ran the row past the
// footer's top edge and its tabs (z 3125) landed over the dashboard button
// (the bar is 3110). Now it ends on the pager, the pager ends on the footer's
// top edge, and nothing of the wall ever reaches the bar.
// The planet's free seat is unchanged; the feed's LEFT grip is hidden (the
// left rail is a 3px lip in portrait — FeedPage), the right one takes no move.
@media (max-width: 600px) and (orientation: portrait) {
  .media-tabs {
    --mtab-pager-h: 30px;
  }
  :root.is-feed-railed .media-tabs__grip--l { display: none; }
  :root.is-feed-railed .media-tabs__grip--r { cursor: default; }
  .media-tabs__row {
    max-width: calc(100vh - var(--top-chrome-h, var(--media-tabs-h)) - 8px - var(--nav-footer-h) - var(--mtab-pager-h) - 4px);
    max-width: calc(100dvh - var(--top-chrome-h, var(--media-tabs-h)) - 8px - var(--nav-footer-h) - var(--mtab-pager-h) - 4px);
    padding-bottom: 0;
    > .media-tabs__tab:first-child { margin-left: 0; }
  }
  .media-tabs__tab {
    flex: 0 0 auto;
    min-width: 92px;
    max-width: 150px;
    padding: 2px 9px 3px;
    gap: 5px;
    font-size: 11px;
  }
  // ⭐ T5: the jigsaw spine (the tab rule's `@media all` block outranks the
  // one above) — whole cells between 90 and 150px, both on the grid
  .media-tabs__row > .media-tabs__tab.media-tabs__tab {
    min-width: calc(18 * var(--media-tabs-check-cell));
    max-width: calc(30 * var(--media-tabs-check-cell));
  }
  .media-tabs__tab .media-tabs__glyph { font-size: 14px !important; }
  .media-tabs__pager {
    pointer-events: auto;
    position: fixed;
    right: 0;
    bottom: var(--nav-footer-h);
    width: 30px;
    height: var(--mtab-pager-h);
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0;
    padding: 0;
    border: var(--media-tabs-rim, 1px) solid var(--grey-6, #9e9e9e);
    border-right: 0;
    border-bottom: 0;
    border-radius: 6px 0 0 0;
    background: var(--grey-4, #e0e0e0);
    color: var(--grey-9, #424242);
    line-height: 1;
    cursor: pointer;
    &:hover { background: var(--grey-3, #eeeeee); }
    &:active { background: var(--grey-5, #bdbdbd); }
  }
  .media-tabs__pager-count {
    font-size: 8px;
    font-weight: 700;
    letter-spacing: 0.02em;
    margin-top: -2px;
  }
}

// ── ⭐ THE VIEWER PANE ON A PHONE (2026-12-08, user ask — docs/plans/
// mobile-redesign.md T1; windows.js `mobilePane`) ───────────────────────────
// In 'viewer' the rail sits right ON the footer (useHeaderSlide derives
// `--header-y` from the pane), and two things that hung UNDER the rail turn:
//   · THE RAIL'S CAST — `0 3px 10px` fell on the feed below it; on the
//     footer it would shade the bar, so it casts UP, onto the viewer — with
//     a NEGATIVE SPREAD (`0 -6px 8px -4px`): a plain `0 -3px 10px` still
//     bled its blur ~6 rows down over the footer (the witness reads the
//     footer's pixels in both panes); shrunk by 4 and lifted 6, the blur's
//     4px end stops 6px above the rail's bottom edge, behind the rail;
//   · THE PARKED TABS' WALL — it ran from the rail's rim to the footer, a run
//     that is 0 here, so it runs from the screen's top to the rail's top
//     instead: the reserve column beside the viewer (SideViewer stops at it).
//     The row, its length and the pager follow (the portrait rules' shape,
//     re-anchored). Source order: after the phone + portrait blocks.
@media (max-width: 600px) {
  :root.is-pane-viewer .media-tabs {
    box-shadow: 0 -6px 8px -4px rgba(var(--ink-rgb-deep), 0.22);
  }
  :root.is-pane-viewer .media-tabs__wall {
    top: 0;
    bottom: calc(var(--nav-footer-h) + var(--media-tabs-h));
  }
  :root.is-pane-viewer .media-tabs__row {
    top: 8px;
    max-width: calc(100vh - 8px - var(--nav-footer-h) - var(--media-tabs-h));
    max-width: calc(100dvh - 8px - var(--nav-footer-h) - var(--media-tabs-h));
  }
}
@media (max-width: 600px) and (orientation: portrait) {
  :root.is-pane-viewer .media-tabs__row {
    max-width: calc(100vh - 8px - var(--nav-footer-h) - var(--media-tabs-h) - var(--mtab-pager-h) - 4px);
    max-width: calc(100dvh - 8px - var(--nav-footer-h) - var(--media-tabs-h) - var(--mtab-pager-h) - 4px);
  }
  :root.is-pane-viewer .media-tabs__pager {
    bottom: calc(var(--nav-footer-h) + var(--media-tabs-h));
  }
}

// Park/restore choreography: a tab slides down out of the band when a
// window minimizes (appear covers the bar's own first mount) and lifts
// back into it when restored; .mtab-move eases the row closing ranks. A
// leaving tab keeps its flex slot for its 120ms — absolute repositioning
// would snap it to the row's start, a worse artifact than the brief hold.

.mtab-enter-active { transition: opacity 0.16s ease, transform 0.16s ease; }
.mtab-leave-active { transition: opacity 0.12s ease, transform 0.12s ease; }
.mtab-enter-from,
.mtab-leave-to { opacity: 0; transform: translateY(-100%); }
.mtab-move { transition: transform 0.18s ease; }
</style>
