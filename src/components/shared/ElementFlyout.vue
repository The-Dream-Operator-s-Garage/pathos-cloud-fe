<!--
  ELEMENT FLYOUT — the platform's ONE floating viewer window (fused
  2026-08-17, user ask).

  Three components' lives converge here:
  · `posts/FeedPostFlyout.vue` (2026-07-26) → `skeletons/SkeletonFlyout.vue`
    (2026-07-31, the generic ref door) → the element/skeleton VIEW SWITCH
    (earlier on 2026-08-17): the feed's detail box, grown into a viewer for
    one element with two faces.
  · `media/MediaViewerWindow.vue` (2026-08-04, docs/plans/
    floating-media-viewer.md): the floating media previews — fit-engine
    spawn placement, bar-drag + eight resize rims, maximize ease, the foot
    with real actions, N simultaneous windows parking into MediaTabsBar.
  · This file, which took the media window's SHELL WHOLE (the user's
    priority list: sizing, initial placement, movement, the action foot,
    the one-window-per-element individuality) and kept the element
    viewer's FACES and view switch.

  ⭐ 2026-11-15 — THE FAMILY FACE: whatever the target, the ELEMENT view
  is the CARD FAMILY's member for its kind in one container
  (`.element-flyout__card`): NodeCard · EntityCard · LabelCard · PathCard ·
  MomentCard · LinkCard · SecretCard through ElementCard, the postcard
  (FeedStream's embed), DashboardCard. The per-target notes below say what
  each face WAS where it differs (MediaViewerBody, EntityFace and LinkFace
  are gone).

  WHAT A WINDOW HOLDS — its TARGET, from `stores/flyoutViewers.js`:
  · node (NodeMini's corner, or a resolved nodes/ ref): element view =
    NodeCard (was `MediaViewerBody`, the per-kind media faces — embed
    players and PAGE articles, images, video, audio, markdown docs, text,
    the download card). Skeleton view = the NODE's OWN skeleton, pre-walked
    from `GET /refs/surround` on first switch (lazy — a media preview
    should not cost a walk it may never show).
  · post (the card cap's open_in_new / the foot's references button):
    element view = THE POSTCARD ITSELF through FeedStream's embed mode —
    same markup, same scoped styles, none of the feed's furniture.
    Skeleton view = SkeletonTable on the post's skeleton id — where the
    cap's EDIT button (2026-09-23) opens the window. (POST cells are the
    grid's PLUMBING, read-only there: the posting seam writes them.)
  · ref (the `?flyout=` door): opens on the skeleton face, self-resolving;
    a ref that RESOLVES to a POST instance fetches its feed item through
    the hash lens and RETARGETS the window into a post; a `nodes/<hash>`
    ref fetches the enriched row and retargets into a node; an
    `entities/<hash>` ref resolves its summary card and retargets into an
    entity. Same window, same rect, new self — title, tab, faces and foot
    all follow. A ref that resolves to a CHROME_HISTORY instance (2026-11-03)
    stays a ref but gains an ELEMENT face — the visits lane, where it opens;
    its skeleton face is the instance's own grid (SkeletonTable `grid`).
  · entity (2026-09-11, user ask — every entity link on the platform,
    the identity window's Profile button, a resolved entities/ ref):
    element view = the family's EntityCard, the origin sky in its pit (was
    THE PROFILE PAGE IN A BOX — `entities/EntityFace`: the entity card, the
    sky, the org / alter-ego panel, the anchors, the contribution bands).
    Skeleton view = the entity's USER_PROFILE skeleton (SkeletonTable),
    offered only when the row has one. The bar and the parked tab wear
    the entity's KIND glyph and its @handle (utils/entityKind).

  · element (2026-09-21, user ask — the chips' door "to extend the item"
    for every kind): a LABEL / MOMENT / PATH / LINK / SECRET, resolved
    from its `<kind>/<hash>` ref through the summary seam. Element view =
    the kind's family CARD through ElementCard (was the kind's MINI PANEL,
    `shared/ElementMini`; moments / links had their page-in-a-box faces).
    Skeleton view = the element's SURROUND walk (`GET /refs/surround`),
    the same pre-walked door a node's skeleton face uses, loaded lazily.
    The foot's page button is the door onward to everything a page holds
    beyond the card.

  DEFAULT VIEW follows the KIND: posts, nodes, entities and elements open
  on the ELEMENT, the skeleton one header press away; a bare schema IS its
  skeleton and offers no switch. A DOOR MAY ASK FOR A FACE (2026-09-23):
  the view is the store record's `view` — null means the kind's default —
  so the feed card's edit button spawns a post straight onto its skeleton,
  and the switch writes the choice back (`setView`) where the feed and the
  tray can read it.

  GEOMETRY: inline style off the store's rect; the fit engine places a
  fresh window in the arena (the docks' half, cascaded), gestures roam the
  whole viewport, `is-max` swaps everything for the full screen. The
  `rect`/`natural` fields and `setRect` keep their mediaViewers names so
  utils/mediaFit and useMediaWindowGestures run here unchanged.
-->
<template>
  <section data-obs="window"
    v-if="viewer"
    ref="rootEl"
    class="element-flyout"
    :class="{
      'is-max': viewer.maximized,
      'is-docked': isDocked && !viewer.maximized,
      'is-grabbed': dragging,
      'is-resizing': !!resizing,
      'is-anim-max': animMax,
      'is-grow-down': phoneGrow === 'down',
      'is-grow-up': phoneGrow === 'up',
      'is-collapsing': !!viewer.collapsing
    }"
    :style="[styleObj, sigStyle]"
    :data-sig="sigKind || null"
    role="dialog"
    :aria-label="title"
    @pointerdown="store.focus(viewer.id)"
  >
    <header data-obs="window.bar"
      ref="barEl"
      class="dock-bar element-flyout__bar"
      @pointerdown="onBarPointerDown"
    >
      <div class="traffic">
        <button data-obs="window.close"
          type="button" class="traffic__dot traffic__dot--red"
          :title="$t('common.action.close')" @click.stop="store.close(viewer.id)"
        >
          <q-icon name="close" />
        </button>
        <button data-obs="window.minimize"
          type="button" class="traffic__dot traffic__dot--yellow"
          :title="$t('shared.window.minimize')" @click.stop="store.minimize(viewer.id)"
        >
          <q-icon name="remove" />
        </button>
        <button data-obs="window.maximize"
          type="button" class="traffic__dot traffic__dot--green"
          :title="viewer.maximized ? $t('common.window.restoreSize') : $t('shared.window.fullScreen')"
          @click.stop="store.toggleMaximize(viewer.id)"
        >
          <q-icon :name="viewer.maximized ? 'close_fullscreen' : 'open_in_full'" />
        </button>
      </div>

      <!-- Kind glyph + name, centred as ONE group — the glyph follows what
           is SHOWING (the element kind's mark on the element face, the
           skeleton kind's mitre — or `schema` for a bare schema — on the
           skeleton face; 2026-09-21 PM6), the name stays
           the window's stable identity so its parked tab never renames. -->
      <span class="dock-bar__title element-flyout__name" :title="title">
        <q-icon :name="headIcon" size="13px" class="element-flyout__kind" />
        <span class="element-flyout__label">{{ title }}</span>
      </span>

      <!-- THE BAR'S RIGHT CLUSTER — two controls at the edge where the
           media bar kept nothing (its actions live in the foot); both
           @pointerdown.stop — the bar is the drag surface, and a press on a
           control must never start a drag.
           · THE LAYOUT TOGGLE (2026-09-06 PM, user ask: "adapt the skeleton
             viewer to either display skeletons vertically or horizontally,
             like at the user's will so I can properly navigate the
             navigation stack"). Skeleton face only. Wears the glyph of the
             layout it OFFERS: swap_horiz while the grid stands vertical
             (keys down the first column, lists as columns), swap_vert while
             it lies horizontal (keys across the top, lists flowing left →
             right — the footer strip's own direction). A VIEW setting, never
             a write: the skeleton's stored AXIS is untouched, and the choice
             is remembered per browser (localStorage) so every window opens
             the way the last one was left.
           · THE VIEW SWITCH — wears the glyph of the face it OFFERS:
             the skeleton's mitre while the element is up, the element's own glyph while
             the skeleton is; lit while the skeleton face is out. Only when
             the target has two faces. -->
      <span class="element-flyout__controls" @pointerdown.stop>
        <!-- the grid's translate key; on the element face the card has its own -->
        <TranslateKey v-if="showing === 'skeleton' && gridText" bar obs="window.translate" :address="elementPath" :kind="translateKind" />
        <button data-obs="window.layout"
          v-if="showing === 'skeleton'"
          type="button"
          class="element-flyout__layout"
          :class="{ 'is-on': layout === 'horizontal' }"
          :title="layoutTitle"
          @click.stop="toggleLayout"
        >
          <q-icon :name="layout === 'horizontal' ? 'swap_vert' : 'swap_horiz'" size="13px" />
        </button>
        <button data-obs="window.swap"
          v-if="hasElementFace"
          type="button"
          class="element-flyout__swap"
          :class="{ 'is-on': view === 'skeleton' }"
          :title="swapTitle"
          @click.stop="swapView"
        >
          <q-icon :name="swapIcon" size="13px" />
        </button>
      </span>
    </header>

    <FriezeBar slim class="element-flyout__frieze" />

    <div class="element-flyout__well">
      <!-- ⭐ THE ELEMENT FACE IS THE CARD FAMILY'S (2026-11-15, user ask: "the
           content containers and the style of the contained items is not
           consistent … the entity one is rounder … uses an old style that
           does not match the post and the board ones … like we're using an
           external component instead of the family one for each … we want
           the same roundness and coloring style for all kinds"). Every
           element view is now ONE family member in ONE container
           (`.element-flyout__card`): the post keeps THE postcard (FeedStream's
           embed — the family's post member), the board its DashboardCard, and
           every other kind — node, entity, label, moment, link, path, secret —
           the X-Card ElementCard dispatches to. `fill` + `stretch` make any
           kind run the window's height; `window-host` keeps the open doors
           in windows. Retired from this window: MediaViewerBody (the node's
           bare media), EntityFace / LinkFace and the element's Mini. The window still READS the entity /
           moment / link once (`faceRead`) to title itself. -->
      <div v-if="showing !== 'skeleton' && showing !== 'lane'" class="element-flyout__card">
        <!-- THE AUTH FORM (2026-12-27, free-trial T4): the side viewer's
             `auth` stop where no side viewer is mounted. The bar and the
             frieze are this window's, so the form comes without its head. -->
        <AuthForm
          v-if="showing === 'auth'"
          :reason="target.reason || ''"
          :counter="target.counter || ''"
          :head="false"
          @authenticated="onAuthWindowDone"
        />
        <FeedStream
          v-else-if="showing === 'post'"
          :key="'embed:' + targetItem.skeleton_id"
          :embed-item="targetItem"
          @select="store.close(viewer.id)"
          @pins-changed="$emit('pins-changed')"
        />
        <DashboardCard
          v-else-if="showing === 'element' && isDashboardTarget"
          :key="'dashboard:' + targetElement.address"
          :dashboard="targetElement.summary.dashboard"
          :address="targetElement.address"
          fill
          window-host
          @select="store.close(viewer.id)"
          @pins-changed="$emit('pins-changed')"
        />
        <ElementCard
          v-else-if="cardTarget"
          :key="'card:' + cardTarget.key"
          :address="cardTarget.address"
          :element="cardTarget.element"
          fill
          stretch
          window-host
          @select="store.close(viewer.id)"
          @pins-changed="$emit('pins-changed')"
        />
        <div v-else class="element-flyout__loading">
          <q-spinner size="14px" color="primary" />
        </div>
      </div>

      <!-- SKELETON FACE: the dense Field | Type | Data table — pre-walked
           for nodes and elements (the surround read), self-resolving for
           posts and refs (`resolved` reports back so a ref window can
           title itself and a POST instance can step forward to its card). -->
      <!-- `layout` + `enriched` (2026-09-06 PM): the toggle above lays the
           grid out; `enriched` makes every skeleton INSIDE it — a cell-bound
           one, a list member — render as the SKELETON MINI (chrome, name,
           provenance foot) rather than a bare nested grid, which is what
           lets the NAVIGATION skeleton's stops and their sub-stacks be read
           one unfold at a time. -->
      <div v-else class="element-flyout__generic">
        <TranslateLine v-if="showing === 'skeleton' && gridText" class="element-flyout__translated" :address="elementPath" :kind="translateKind" />
        <SkeletonTable
          v-if="nodeWalk"
          :skeleton="nodeWalk.skeleton"
          :slots="nodeWalk.slots"
          :layout="layout"
          enriched
          @update:layout="setLayout"
        />
        <!-- `grid`: a CHROME_HISTORY window's skeleton face (its lane is
             the element face — the `lane` showing lands here too, bloomed). -->
        <SkeletonTable
          v-else-if="tableRef != null"
          :ref-or-id="tableRef"
          :translated="gridText ? translatedOf(elementPath) : null"
          :layout="layout"
          :grid="isLaneTarget && showing === 'skeleton'"
          enriched
          @update:layout="setLayout"
          @resolved="onResolved"
        />
        <InfoChip
          v-else-if="refFailed || nodeWalkFailed"
          :kind="facePrefix" :address="refString || elementPath"
        />
        <div v-else class="element-flyout__loading">
          <q-spinner size="14px" color="primary" />
        </div>
      </div>
    </div>

    <!-- The foot — the media window's ledge, kept whole (user ask): the
         action cluster at the left (the element's page, then share / copy
         the pathchain path / pin), the element's own tally at the right —
         and the votes really VOTE, per element kind (nodes through
         nodeInteractionService, posts through postService, the same
         endpoints and toggle rule their pages use). A ref window that has
         not resolved yet offers the address copy alone. -->
    <!-- The flyout's comment maker (2026-10-07 PM): the skeleton cluster's
         comment button opens the CommentMaker family's `inline` member
         HERE, the window's storey above its foot — it opened the maker
         dock over the page. -->
    <!-- THE TYPING TRACE (keylogger wave 2, docs/concepts/typing.md § 8.5):
         a node's or a post's window carries its typing section in a storey
         of its own above the foot, the pages' own panel. The panel draws
         NOTHING until the read says a trace is attached (a text with none,
         a skeleton that is no post, a 403 leave no storey behind); a reader
         without the grant sees the locked stubs, each one the door to ask. -->
    <!-- 2026-12-26: a TYPING_BLOCK its owner opened reads as what was
         typed, in a storey of its own (nothing for any other skeleton). -->
    <div v-if="blockAddress" v-show="blockShown" class="element-flyout__typing element-flyout__typing--readable" @click.stop>
      <TypingReadable :key="blockAddress" :address="blockAddress" @state="blockShown = $event === 'ready'" />
    </div>
    <div v-if="typingAddress" v-show="typingShown" class="element-flyout__typing" @click.stop>
      <TypingPanel
        :key="typingAddress"
        :address="typingAddress"
        @loaded="typingShown = !!($event && $event.attached)"
      />
    </div>

    <div v-if="commenting && commentParent" class="element-flyout__comment">
      <CommentMaker
        variant="inline"
        :parent="commentParent"
        @cancel="commenting = false"
        @posted="commenting = false"
      />
    </div>
    <!-- THE BASE (2026-11-16, user ask: "making the footer of the bars look
         like the header"): the glass's lip, then the foot on the header's
         solid grey. (A mirrored slim frieze stood between them for an hour —
         removed the same day, user ask.) -->
    <div class="element-flyout__base">
    <footer data-obs="window.foot" class="element-flyout__foot">
      <div class="element-flyout__actions">
        <button data-obs="window.page"
          v-if="pageRoute"
          type="button" class="dock-bar__action element-flyout__act"
          :title="kindText('shared.window.openSide', kindWord)" @click.stop="goToPage"
        >
          <q-icon :name="pageGlyph" size="13px" />
        </button>

        <span v-if="pageRoute" class="element-flyout__act-rule" aria-hidden="true" />

        <button data-obs="window.share"
          v-if="pageRoute"
          type="button" class="dock-bar__action element-flyout__act"
          :title="shared ? $t('shared.window.linkCopied') : $t('shared.window.copyLink')" @click.stop="share"
        >
          <q-icon :name="shared ? 'check' : 'ios_share'" size="13px" />
        </button>
        <button data-obs="window.copy-path"
          v-if="elementPath"
          type="button" class="dock-bar__action element-flyout__act"
          :title="copied ? $t('shared.window.pathCopied') : $t('shared.window.copyPath')" @click.stop="copyPath"
        >
          <q-icon :name="copied ? 'check' : 'content_copy'" size="13px" />
        </button>
        <button data-obs="window.pin"
          v-if="pinTarget"
          type="button" class="dock-bar__action element-flyout__act"
          :class="{ 'is-on': pinned }"
          :title="pinned ? $t('shared.window.unpin') : kindText('common.usePin.pin', kindWord)" @click.stop="togglePin"
        >
          <q-icon name="push_pin" size="13px" />
        </button>
        <!-- THE TRASH KEY (2026-12-14) — `useTrash`, the faces' one key. -->
        <button data-obs="window.trash"
          v-if="throwable"
          type="button" class="dock-bar__action element-flyout__act"
          :class="{ 'is-on': thrown }" :disabled="trashBusy" data-testid="trash-key"
          :title="trashTitle" @click.stop="toggleTrash"
        >
          <q-icon :name="trashIcon" size="13px" />
        </button>

        <!-- The SKELETON's own cluster (skeletons plan phase 4, 2026-09-01):
             what a post's foot offers, a skeleton's offers too — comment
             (a comment draft whose parent is the skeleton; it lands on
             the skeleton's element header), fork (deep: the forker's own
             head), share to a conversation (the OWNER shares a SEALED
             SNAPSHOT — the version handed over never moves; a sealed or
             foreign skeleton shares as it is), seal a version (owner,
             unsealed), and the versions list (the header's VERSIONS —
             every sealed snapshot, each openable in its own window). -->
        <template v-if="isSkeletonTarget">
          <span class="element-flyout__act-rule" aria-hidden="true" />
          <button data-obs="window.skeleton.comment"
            type="button" class="dock-bar__action element-flyout__act"
            :title="$t('shared.window.commentSkeleton')" @click.stop="commentOnSkeleton"
          >
            <q-icon name="chat_bubble_outline" size="13px" />
          </button>
          <button data-obs="window.skeleton.fork"
            type="button" class="dock-bar__action element-flyout__act"
            :title="skelBusy === 'fork' ? $t('shared.window.forking') : $t('shared.window.fork')"
            :disabled="!!skelBusy" @click.stop="forkSkeleton"
          >
            <q-icon name="call_split" size="13px" />
          </button>
          <button data-obs="window.skeleton.share"
            type="button" class="dock-bar__action element-flyout__act"
            :title="skelBusy === 'share' ? $t('shared.window.sealing') : (canSeal ? $t('shared.window.shareSeal') : $t('shared.window.share'))"
            :disabled="!!skelBusy" @click.stop="shareSkeleton"
          >
            <q-icon name="forum" size="13px" />
          </button>
          <button data-obs="window.skeleton.seal"
            v-if="canSeal"
            type="button" class="dock-bar__action element-flyout__act"
            :title="skelBusy === 'seal' ? $t('shared.window.sealing') : $t('shared.window.seal')"
            :disabled="!!skelBusy" @click.stop="sealSkeleton"
          >
            <q-icon name="verified" size="13px" />
          </button>
          <span class="element-flyout__versions-host">
            <button data-obs="window.versions"
              type="button" class="dock-bar__action element-flyout__act"
              :class="{ 'is-on': versionsOpen }"
              :title="$t('shared.window.versions')" @click.stop="toggleVersions"
            >
              <q-icon name="history" size="13px" />
            </button>
            <div v-if="versionsOpen" class="element-flyout__versions" @click.stop>
              <div class="element-flyout__versions-title">{{ $t('shared.window.versionsHead') }}</div>
              <div v-if="versionsLoading" class="element-flyout__versions-line"><q-spinner size="10px" /></div>
              <div v-else-if="!versions.length" class="element-flyout__versions-line">{{ $t('shared.window.versionsNone') }}</div>
              <button data-obs="window.versions.open"
                v-for="v in versions" :key="v.ref || v.address || v.id"
                type="button" class="element-flyout__versions-line element-flyout__versions-item"
                :title="$t('shared.window.openVersion', { address: v.ref || v.address })"
                @click.stop="openVersion(v)"
              >
                <q-icon name="verified" size="10px" />
                <span class="mono">{{ String(v.ref || v.address || '').split('/').pop().slice(0, 10) }}</span>
                <span v-if="v.primary" class="element-flyout__versions-name">{{ v.primary }}</span>
              </button>
            </div>
          </span>
        </template>
      </div>

      <div v-if="votable" class="element-flyout__votes">
        <button data-obs="window.vote.up"
          type="button" class="element-flyout__vote"
          :class="{ 'is-up': viewerVote === 'UP' }"
          :title="viewerVote === 'UP' ? $t('shared.votes.takeBackUp') : $t('shared.votes.voteUp')"
          @click.stop="castVote('UP')"
        >
          <q-icon name="thumb_up" size="10px" />{{ votes.up || 0 }}
        </button>
        <button data-obs="window.vote.down"
          type="button" class="element-flyout__vote"
          :class="{ 'is-down': viewerVote === 'DOWN' }"
          :title="viewerVote === 'DOWN' ? $t('shared.votes.takeBackDown') : $t('shared.votes.voteDown')"
          @click.stop="castVote('DOWN')"
        >
          <q-icon name="thumb_down" size="10px" />{{ votes.down || 0 }}
        </button>
      </div>
    </footer>
    </div>

    <!-- Share-to-conversation picker (skeletons plan phase 4) — the chat
         drafts seam: prefills the picked conversation with the ref chip;
         the send flow's access tree turns it into grants. -->
    <ConversationPicker v-if="isSkeletonTarget" v-model="shareOpen" :share-ref="shareRef" />

    <!-- Resize rims — eight invisible hit strips kept just INSIDE the
         edges (overflow: hidden would eat anything outside the rounded
         box). Edge strips are 6px, corners 13px squares that win the
         meeting points; the bar's and foot's clusters stand one z-step
         higher so the corners never eat their taps. Gone while maximized
         — fullscreen has no size to change. -->
    <template v-if="!viewer.maximized">
      <span
        v-for="h in HANDLES"
        :key="h"
        class="element-flyout__handle"
        :class="'element-flyout__handle--' + h"
        aria-hidden="true"
        @pointerdown="onHandlePointerDown($event, h)"
      />
    </template>
  </section>
</template>

<script>
import { defineComponent, computed, ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import FriezeBar from 'src/components/layout/FriezeBar.vue'
import FeedStream from 'src/components/posts/FeedStream.vue'
import SkeletonTable from 'src/components/skeletons/SkeletonTable.vue'
import TranslateKey from './TranslateKey.vue'
import TranslateLine from './TranslateLine.vue'
import { translatedOf, translatableAddress } from 'src/composables/useTranslation'
import InfoChip from 'src/components/shared/InfoChip.vue'
import DashboardCard from 'src/components/dashboard/DashboardCard.vue'
import { useFlyoutViewersStore } from 'src/stores/flyoutViewers'
import { useWindowsStore } from 'src/stores/windows'
import { useNavStore } from 'src/stores/navigation'
import { pinService } from 'src/services/pin.service'
import { useTrash } from 'src/composables/useTrash'
import { nodeInteractionService } from 'src/services/nodeInteraction.service'
import { skeletonService } from 'src/services/skeleton.service'
import CommentMaker from 'src/components/comments/CommentMaker.vue'
import TypingReadable from 'src/components/typing/TypingReadable.vue'
import TypingPanel from 'src/components/typing/TypingPanel.vue'
import { useAuthStore } from 'src/stores/auth'
import ConversationPicker from 'src/components/chat/ConversationPicker.vue'
import { postService } from 'src/services/post.service'
import { feedService } from 'src/services/feed.service'
import { nodeService } from 'src/services/node.service'
import { refService } from 'src/services/ref.service'
import { useMediaArena } from 'src/composables/useMediaArena'
import { useMediaWindowGestures, DOCKED_HANDLES } from 'src/composables/useMediaWindowGestures'
import { dockedRectOf } from 'src/composables/useTopDock'
import { probeNaturalSize, fitRect, chromeOf, clampRect } from 'src/utils/mediaFit'
import { titleOf, iconFor } from 'src/utils/mediaKind'
import { kindFor, isHash } from 'src/utils/kinds'
import { entityService } from 'src/services/entity.service'
import { momentService } from 'src/services/moment.service'
import { linkService } from 'src/services/link.service'
import ElementCard from 'src/components/shared/ElementCard.vue'
import AuthForm from 'src/components/auth/AuthForm.vue'
import { entityGlyph, entityHandle } from 'src/utils/entityKind'
import { BRANDS } from 'src/utils/brandIcons'
import { entitySummary } from 'src/utils/entityDisplay'
import { t, kindText, kindWord as wordOf } from 'src/i18n'

// Fullscreen rides ABOVE the drawer (3120) — a maximized viewer is the
// one thing meant to cover everything; normal z comes from windows.order.
// ⭐ 3200 → 3800 (2026-11-03): the flyouts' own band rose above the bars to
// 3140+ (windows.js `Z_TOP`) and the open stack / pins panels to 3650, so
// fullscreen moves past both to keep covering everything.
const MAX_Z = 3800

// Synthetic natural boxes for the non-media targets — the fit engine
// thinks in media ratios, and these are the shapes the two faces settle
// into: a postcard is a hair taller than wide, a skeleton table a
// document. (The node targets get a REAL probe.)
const POST_BOX = { w: 4, h: 5 }
const TABLE_BOX = { w: 3, h: 4 }
// The entity face is a page in a box — a little taller than wide, so the
// card and the side column have room to stand beside each other once the
// fit engine has maximized it in the arena (2026-09-11).
const ENTITY_BOX = { w: 5, h: 6 }
// An element window holds a Mini panel — wider than tall, a card's shape
// (2026-09-21).
const ELEMENT_BOX = { w: 4, h: 3 }
// The moment face (2026-09-21) is the moment PAGE in a box — hero, facts,
// the tiny map, the decoded buffer, the minted list — so it opens on the
// post's portrait, not the element's landscape 4:3.
const MOMENT_BOX = { w: 4, h: 5 }
// The link face (2026-09-27): the chain, the facts, the target's Mini and
// the decoded buffer stack — the moment's tall box.
const LINK_BOX = { w: 4, h: 5 }
// The dashboard face (2026-10-19) — a board is wide: 16:10.
const DASHBOARD_BOX = { w: 16, h: 10 }
// The ref prefixes the ELEMENT target answers for; nodes, entities and
// skeletons (posts included) keep their own windows.
const ELEMENT_PREFIXES = new Set(['labels', 'moments', 'paths', 'links', 'secrets'])

export default defineComponent({
  name: 'ElementFlyout',
  components: { AuthForm, CommentMaker, TypingPanel, TypingReadable, ConversationPicker, FriezeBar, FeedStream, SkeletonTable, InfoChip, ElementCard, DashboardCard, TranslateKey, TranslateLine },
  props: {
    viewerId: { type: String, required: true }
  },
  emits: ['pins-changed'],
  setup (props, { emit }) {
    const store = useFlyoutViewersStore()
    const windows = useWindowsStore()
    const navStore = useNavStore()
    const router = useRouter()
    const { arena, roam, measure, friezeH } = useMediaArena()

    const rootEl = ref(null)
    const barEl = ref(null)

    const viewer = computed(() => store.byId(props.viewerId))
    const target = computed(() => viewer.value?.target || null)
    const targetNode = computed(() => (target.value?.kind === 'node' ? target.value.node : null))
    const targetItem = computed(() => (target.value?.kind === 'post' ? target.value.item : null))
    // ENTITY (2026-09-11): `{ id, … }` from any entity link (utils/entityDoor),
    // the identity window's Profile button, or a resolved entities/ ref.
    // The face reads the row itself and hands it up (`entityInfo`), which
    // is where the skeleton face's profile id and the org handle come from.
    const targetEntity = computed(() => (target.value?.kind === 'entity' ? target.value.entity : null))
    const entityInfo = ref(null)
    const entitySkeletonId = computed(() => entityInfo.value?.entity?.profile?.skeleton_id ?? null)
    const refString = computed(() => {
      if (target.value?.kind !== 'ref') return null
      return String(target.value.ref).replace(/^pathos:/, '')
    })
    const isNodeRef = computed(() => !!refString.value && refString.value.startsWith('nodes/'))
    const isEntityRef = computed(() => !!refString.value && refString.value.startsWith('entities/'))
    // ELEMENT (2026-09-21): `{ address, summary }` — a label / moment / path
    // / link / secret, resolved off its ref by the summary seam below.
    const targetElement = computed(() => (target.value?.kind === 'element' ? target.value : null))
    const refPrefix = computed(() => (refString.value ? refString.value.split('/').slice(-2)[0] : null))
    const isElementRef = computed(() => !!refPrefix.value && ELEMENT_PREFIXES.has(refPrefix.value))
    const elementPrefix = computed(() => (targetElement.value ? String(targetElement.value.address).split('/').slice(-2)[0] : null))
    // What the failed-ref chip stands for: the element's own prefix, the
    // ref's, or a node (the pre-element default).
    const facePrefix = computed(() => elementPrefix.value || refPrefix.value || 'nodes')
    // A `moments/…` element target wears the moment FACE (2026-09-21) — the
    // page in a box — instead of the kind's Mini. The face loads by the
    // summary's id when the ref door resolved one, else by the address's hash
    // (the route's own contract: id or hash).
    // A `links/…` element target wears the LINK FACE (2026-09-27) — the same
    // contract as the moment's below: by the summary's id when the ref door
    // resolved one, else by the address's hash; the read retitles the window
    // `link #id → kind #target`.
    const isLinkTarget = computed(() => elementPrefix.value === 'links')
    const isDashboardTarget = computed(() => !!targetElement.value?.summary?.dashboard)
    const isSkeletonLikeRef = computed(() => ['skeletons', 'posts', 'dashboards'].includes(refPrefix.value || ''))
    const linkFaceId = computed(() => {
      const t = targetElement.value
      if (!t) return null
      return t.summary?.id ?? String(t.address || '').split('/').pop()
    })
    const onLinkLoaded = (r) => {
      const l = r?.link
      const t = targetElement.value
      if (!l || !viewer.value || !t || elementPrefix.value !== 'links') return
      const sum = t.summary || {}
      const primary = `link #${l.id} → ${l.target_type || 'element'} #${l.target_id ?? '?'}`
      if (sum.id != null && sum.primary === primary) return
      store.retarget(viewer.value.id, {
        kind: 'element',
        address: t.address,
        summary: { ...sum, id: sum.id ?? l.id, primary, route: sum.route || ('/links/' + l.id) }
      })
    }
    const isMomentTarget = computed(() => elementPrefix.value === 'moments')
    const momentFaceId = computed(() => {
      const t = targetElement.value
      if (!t) return null
      return t.summary?.id ?? String(t.address || '').split('/').pop()
    })
    // The face's read retitles the window: the summary's headline is the
    // datetime once the moment is known (a hash-only door had none). Same
    // address → same identity, so the retarget resets nothing.
    const onMomentLoaded = (r) => {
      const m = r?.moment
      const t = targetElement.value
      if (!m || !viewer.value || !t || elementPrefix.value !== 'moments') return
      const sum = t.summary || {}
      const primary = r.human?.datetime || sum.primary || null
      const secondary = r.human?.place || sum.secondary || null
      if (sum.id != null && sum.primary === primary && sum.secondary === secondary) return
      store.retarget(viewer.value.id, {
        kind: 'element',
        address: t.address,
        summary: { ...sum, id: sum.id ?? m.id, primary, secondary, route: sum.route || ('/moments/' + m.id) }
      })
    }

    // Drag (bar) + proportional resize (rim handles) — pointer capture,
    // clamping and the shrink floor all live in the composable; the shell
    // only lends its classes and the two pointerdown seams.
    // THE TOP DOCK (2026-11-03): desktop only — a phone's windows stand on
    // one footprint and its rail is a third of the way down the screen.
    const canDock = () => !windows.isMobile
    const isDocked = computed(() => !!viewer.value?.docked && canDock())
    const { HANDLES: FREE_HANDLES, dragging, resizing, onBarPointerDown, onHandlePointerDown } =
      useMediaWindowGestures({ viewer, store, roam, measure, friezeH, canDock })
    const HANDLES = computed(() => (isDocked.value ? DOCKED_HANDLES : FREE_HANDLES))

    // The VIEWPORT moved (resize, phone rotate) — slide a stale rect back
    // inside so no window strands off-screen. Watches `roam`, not the
    // arena: re-clamping to the arena would haul a window the user parked
    // on the left back into the right half on every viewport change.
    watch(roam, (a) => {
      const v = viewer.value
      if (!v || !v.rect || v.maximized) return
      const c = clampRect(v.rect, a)
      if (c.x !== v.rect.x || c.y !== v.rect.y || c.w !== v.rect.w || c.h !== v.rect.h) {
        store.setRect(v.id, c)
      }
    })

    // ⭐ 2026-12-08 — A PHONE'S FOOTPRINT FOLLOWS THE PANE (windows.js
    // `mobilePane`; useMediaArena reads the rail live): when the arrow flips
    // the rail between the viewer's head and the footer, a standing window
    // moves to the new run instead of stranding over the footer. (T3: the
    // arrow parks every open window first — `collapseOpen` — so what this
    // re-seats is the parked ones, ready to grow out of the rail's new side.)
    watch(arena, (a) => {
      const v = viewer.value
      if (!a.fill || !v || !v.rect || v.maximized) return
      if (v.rect.x !== a.x || v.rect.y !== a.y || v.rect.w !== a.w || v.rect.h !== a.h) {
        store.setRect(v.id, { x: a.x, y: a.y, w: a.w, h: a.h })
      }
    })

    // ⭐ T3 (2026-12-08, docs/plans/mobile-redesign.md — user ask: on a phone
    // a window "grows from the TOP down, starting right under the header bar"
    // in the feed pane, and "from the BOTTOM up, starting right above the
    // header bar" in the viewer pane). The arena hangs the footprint off the
    // rail (useMediaArena `grow`); this names the direction for the CSS,
    // which reveals the window out of the rail on every show (mount, restore
    // — `v-show` restarts the keyframes) and shrinks it back on the arrow's
    // collapse (`.is-collapsing`, flyoutViewers `collapseOpen`). Only once
    // the window HAS a place (a rect, or the green run) — the keyframes must
    // not spend themselves on a still-hidden first paint.
    const phoneGrow = computed(() => {
      const v = viewer.value
      if (!windows.isMobile || !v || !(v.maximized || v.rect)) return null
      return arena.value.grow || null
    })

    // Maximize/restore ease — the geometry transition rides a class worn
    // ~240ms around the toggle, so spawn placement never slides in from
    // nowhere and a gesture after un-maximize is not rubber-banded.
    const animMax = ref(false)
    let animT = null
    watch(() => viewer.value?.maximized, (nv, ov) => {
      if (nv == null || ov == null || nv === ov) return
      animMax.value = true
      clearTimeout(animT)
      animT = setTimeout(() => { animMax.value = false }, 240)
    })
    onBeforeUnmount(() => clearTimeout(animT))

    const styleObj = computed(() => {
      const v = viewer.value
      if (!v) return {}
      if (v.maximized) {
        // ⭐ ON A PHONE, GREEN FILLS THE RUN BETWEEN THE BARS (2026-11-03,
        // user ask: "drawing it under the top header nav bar and on top of
        // the footer nav bar … occupying the whole available space on the
        // screen in between those bars") — the docks' maximize, so the two
        // families agree; the desktop keeps the whole screen.
        if (windows.isMobile) {
          return {
            left: '0',
            // ⭐ 2026-12-08: the pane's run (_components.scss § THE PHONE
            // WINDOW — `--phone-run-top` / `--phone-avail-h`, 0 → the rail
            // when the rail sits on the footer in the 'viewer' pane)
            top: 'var(--phone-run-top, var(--top-chrome-h, var(--media-tabs-h, 0px)))',
            width: '100vw',
            height: 'var(--phone-avail-h, calc(100dvh - var(--top-chrome-h, var(--media-tabs-h, 0px)) - var(--nav-footer-h)))',
            zIndex: MAX_Z
          }
        }
        return { left: '0', top: '0', width: '100vw', height: '100vh', zIndex: MAX_Z }
      }
      const zIndex = animMax.value ? MAX_Z : windows.zOf('flyout:' + v.id)
      if (!v.rect) return { left: '40%', top: '20%', visibility: 'hidden', zIndex }
      // DOCKED: hung from the rail's lip down to the side viewer's foot —
      // the box is derived (useTopDock), the store keeps only x and w.
      if (isDocked.value) {
        const d = dockedRectOf(v)
        return { left: d.x + 'px', top: d.y + 'px', width: d.w + 'px', height: d.h + 'px', zIndex }
      }
      return {
        left: v.rect.x + 'px',
        top: v.rect.y + 'px',
        width: v.rect.w + 'px',
        height: v.rect.h + 'px',
        zIndex
      }
    })

    // ── THE TWO FACES ───────────────────────────────────────────────────
    // element | skeleton, per window. Posts and nodes OPEN ON THE ELEMENT
    // (user ask) — the skeleton is the head switch away; a bare ref opens
    // on the skeleton, which for a schema is the only face there is.
    // ⭐ STORE STATE since 2026-09-23 (user ask: an EDIT button on the feed
    // card that opens "the post flyout viewer of the post but on the
    // skeleton configuration"): the face is the store record's `view` and
    // this window reads it — null (nobody chose) falls back to the KIND's
    // default, so a ref that retargets into a post still turns to the
    // postcard, while a door that ASKED for the skeleton keeps it through
    // the retarget. The switch writes through `setView`. (The local ref and
    // its `userToggled` flag — written, never read since the fusion — went
    // with the move.)
    const kindView = () => {
      const k = target.value?.kind
      if (k === 'ref' && isLaneTarget.value) return 'element'
      return (k === 'node' || k === 'post' || k === 'entity' || k === 'element') ? 'element' : 'skeleton'
    }
    const view = computed({
      get: () => viewer.value?.view || kindView(),
      set: (v) => { if (viewer.value) store.setView(viewer.value.id, v) }
    })

    // ── THE LAYOUT (2026-09-06 PM) — vertical | horizontal, a view
    // setting for the skeleton face (see the bar note). Remembered per
    // browser; the grid's own corner flips it too (`update:layout`).
    const LAYOUT_KEY = 'pathos_skeleton_layout'
    const loadLayout = () => {
      try {
        const v = localStorage.getItem(LAYOUT_KEY)
        return v === 'horizontal' ? 'horizontal' : 'vertical'
      } catch (_) { return 'vertical' }
    }
    const layout = ref(loadLayout())
    const setLayout = (v) => {
      layout.value = v === 'horizontal' ? 'horizontal' : 'vertical'
      try { localStorage.setItem(LAYOUT_KEY, layout.value) } catch (_) { /* preference only */ }
    }
    const toggleLayout = () => setLayout(layout.value === 'horizontal' ? 'vertical' : 'horizontal')
    const layoutTitle = computed(() => layout.value === 'horizontal'
      ? t('skeletons.layout.vertical')
      : t('skeletons.layout.horizontal'))

    const resolvedInfo = ref(null) // ref-door walk answer
    // A CHROME_HISTORY instance has TWO faces (2026-11-03, allegue: "the
    // skeleton button to watch the whole schema is disabled on the viewer"):
    // the visits LANE is its element face — where the window opens — and its
    // own Field | Data grid (KEY, SOURCE, PROFILE, VISITS, the owner…) the
    // skeleton face, one header press away. Both are the one SkeletonTable
    // on the ref; the skeleton face hands it `grid`. Known once the walk
    // resolves — until then the window is a plain skeleton ref.
    const isLaneTarget = computed(() =>
      target.value?.kind === 'ref' && resolvedInfo.value?.name === 'CHROME_HISTORY' && !resolvedInfo.value?.is_schema)
    const refFailed = ref(false) // nodes/ ref that would not enrich
    const nodeWalk = ref(null) // the node's OWN skeleton { skeleton, slots }
    const nodeWalkFailed = ref(false)

    const targetIdentity = computed(() => {
      const t = target.value
      if (!t) return ''
      if (t.kind === 'node') return 'node:' + t.node.id
      if (t.kind === 'post') return 'post:' + t.item.skeleton_id
      if (t.kind === 'entity') return 'entity:' + t.entity.id
      if (t.kind === 'element') return 'element:' + t.address
      return 'ref:' + t.ref
    })

    // ⚠ Defined BEFORE the immediate reset watch below — that watch runs
    // during setup, and a `const` declared after it is still in TDZ on a
    // fresh mount (the "loadNode is not a function" lesson from this
    // window's single-box era, kept paid-for).
    const resolveRef = async () => {
      const ref0 = refString.value
      if (!ref0) return
      if (isEntityRef.value) {
        // entities/<hash> → the summary card (the chips' cached resolver,
        // one read per entity per session), then BECOME an entity window
        // — the face reads the full row off the id.
        try {
          const hash = ref0.split('/').pop()
          const s = await entitySummary({ hash })
          if (refString.value !== ref0 || !viewer.value) return
          if (s?.id != null) {
            store.retarget(viewer.value.id, {
              kind: 'entity',
              entity: {
                id: parseInt(s.id, 10),
                path: ref0,
                display_name: s.primary || null,
                username: typeof s.secondary === 'string' && s.secondary.startsWith('@') ? s.secondary.slice(1) : null,
                pioneer: s.pioneer === true,
                photo: s.photo || null
              }
            })
            return
          }
          refFailed.value = true
        } catch (_) {
          if (refString.value === ref0) refFailed.value = true
        }
        return
      }
      if (isElementRef.value) {
        // labels/ moments/ paths/ links/ secrets/<hash> → the summary (the
        // chips' seam: name, route, id, verdict), then BECOME an element
        // window. A locked stub or a miss leaves the ref chip standing.
        try {
          const r = await refService.summary(ref0)
          if (refString.value !== ref0 || !viewer.value) return
          const sum = r?.success ? r.summary : null
          if (sum && !sum.locked && sum.id != null) {
            store.retarget(viewer.value.id, { kind: 'element', address: ref0, summary: sum })
            return
          }
          refFailed.value = true
        } catch (_) {
          if (refString.value === ref0) refFailed.value = true
        }
        return
      }
      // A skeleton-shaped ref (phase 9): the summary's `dashboard` mark
      // retargets the window to the board's ELEMENT face; a plain
      // skeleton stays on the table, which self-resolves.
      if (isSkeletonLikeRef.value) {
        try {
          const hash = ref0.split('/').pop()
          const r = await refService.summary('skeletons/' + hash)
          if (refString.value !== ref0 || !viewer.value) return
          const sum = r?.success ? r.summary : null
          if (sum && !sum.locked && sum.id != null && sum.dashboard) {
            store.retarget(viewer.value.id, { kind: 'element', address: 'skeletons/' + hash, summary: sum })
          }
        } catch (_) { /* the table face reports */ }
        return
      }
      if (isNodeRef.value) {
        // nodes/<hash> → the enriched row, then BECOME a node window.
        try {
          const hash = ref0.split('/').pop()
          const r = await nodeService.getByPath(hash)
          if (refString.value !== ref0 || !viewer.value) return
          if (r?.node) {
            store.retarget(viewer.value.id, { kind: 'node', node: r.node })
            return
          }
          refFailed.value = true
        } catch (_) {
          if (refString.value === ref0) refFailed.value = true
        }
      }
      // skeletons/<hash> or a bare id: the skeleton face self-resolves
      // (SkeletonTable), and `onResolved` below decides whether the ref
      // is secretly a post.
    }

    // A node window's skeleton face — the NODE'S OWN walk, loaded LAZILY
    // on the first switch: a media preview should not cost a surround
    // read it may never show.
    // (2026-09-21) An ELEMENT window's skeleton face is the same read on
    // the element's own address — the surround walk is every kind's.
    const loadNodeWalk = async () => {
      const addr = targetNode.value?.path || targetElement.value?.address || null
      if (!addr || nodeWalk.value || nodeWalkFailed.value) return
      const key0 = targetIdentity.value
      try {
        const s = await refService.surround(addr, 1)
        if (targetIdentity.value !== key0) return
        if (s?.success && s.skeleton) {
          nodeWalk.value = { skeleton: s.skeleton, slots: s.slots || [] }
        } else {
          nodeWalkFailed.value = true
        }
      } catch (_) {
        if (targetIdentity.value === key0) nodeWalkFailed.value = true
      }
    }
    watch(view, (v) => {
      const k = target.value?.kind
      if (v === 'skeleton' && (k === 'node' || k === 'element')) loadNodeWalk()
    })

    const resetFor = () => {
      resolvedInfo.value = null
      refFailed.value = false
      nodeWalk.value = null
      nodeWalkFailed.value = false
      entityInfo.value = null
      const k = target.value?.kind
      // The FACE is not reset here any more (2026-09-23 — it is the store's
      // `view`, whose null IS the kind's default). A window already standing
      // on the skeleton when its target lands — a rehydrated node window
      // left on its walk — gets the walk now: the `view` watch above fires
      // only on a flip, and a face that did not change is no flip.
      if (view.value === 'skeleton' && (k === 'node' || k === 'element')) loadNodeWalk()
      if (k === 'ref') resolveRef()
    }
    watch(targetIdentity, resetFor, { immediate: true })

    // The ref door's walk reported back — a POST instance steps forward
    // to its card: fetch the feed item through the hash lens and RETARGET
    // the window (same rect, new self; the target watch above then swaps
    // the default view to the element).
    const onResolved = async (info) => {
      resolvedInfo.value = info
      describeTab()
      if (target.value?.kind !== 'ref') return
      if (!info || info.is_schema || info.name !== 'POST') return
      const key0 = targetIdentity.value
      const hash = String(info.path || refString.value || '').split('/').pop()
      if (!/^[0-9a-f]{8,}$/i.test(hash)) return
      try {
        const r = await feedService.getPublic({ hash, body: 'full', limit: 1 })
        const it = r?.items?.[0]
        if (targetIdentity.value === key0 && it && viewer.value) {
          store.retarget(viewer.value.id, { kind: 'post', item: it })
        }
      } catch (_) { /* it stays a skeleton, which is never wrong */ }
    }

    const showing = computed(() => {
      // the auth form (2026-12-27): one face, no skeleton behind it
      if (target.value?.kind === 'auth') return 'auth'
      if (view.value === 'element' && targetNode.value) return 'node'
      if (view.value === 'element' && targetItem.value) return 'post'
      if (view.value === 'element' && targetEntity.value) return 'entity'
      if (view.value === 'element' && targetElement.value) return 'element'
      if (view.value === 'element' && isLaneTarget.value) return 'lane'
      return 'skeleton'
    })
    // An entity offers its skeleton face only once the read has named a
    // USER_PROFILE skeleton — a system row without one IS its own face.
    const hasElementFace = computed(() =>
      !!targetNode.value || !!targetItem.value || !!targetElement.value || isLaneTarget.value ||
      (!!targetEntity.value && entitySkeletonId.value != null))
    // The auth window's work is done once a session stands: it closes, and
    // a changed identity takes a fresh boot (every store was read as the
    // entity that came in).
    const onAuthWindowDone = () => {
      const before = authAtOpen
      if (viewer.value) store.close(viewer.value.id)
      if (useAuthStore().entityId !== before) window.location.reload()
    }
    const authAtOpen = useAuthStore().entityId
    const swapView = () => {
      view.value = view.value === 'element' ? 'skeleton' : 'element'
    }

    // What SkeletonTable self-resolves from (posts + bare refs; node
    // targets ride the pre-walked door instead).
    const tableRef = computed(() => {
      if (targetItem.value) return targetItem.value.skeleton_id
      if (targetEntity.value) return entitySkeletonId.value
      // ⚠ Only a SKELETON ref may reach the table. A `paths/` or `moments/`
      // ref (the element target's prefixes, 2026-09-21) resolves through
      // the summary to an id of ITS OWN kind, and SkeletonTable would walk
      // that number as a skeleton — a 403 (or a stranger's grid) for the
      // moment before the retarget lands. The well shows the spinner instead.
      if (target.value?.kind === 'ref' && !isNodeRef.value && !isEntityRef.value && !isElementRef.value) return refString.value
      return null
    })

    // ── HEADER IDENTITY ─────────────────────────────────────────────────
    // The NAME is the window's stable self (a parked tab must not rename
    // when the face flips); the GLYPH follows what is showing.
    const skeletonKind = kindFor('skeletons')
    // ⭐ 2026-09-21 PM6: a POPULATED skeleton's face wears kinds.js's mitre
    // (`sym_o_mitre`); a bare SCHEMA — the only face it has — keeps `schema`,
    // read off the ref-door walk's `is_schema` (SkeletonTable's `resolved`).
    const skeletonGlyph = computed(() => (resolvedInfo.value?.is_schema ? 'schema' : skeletonKind.icon))
    const elementGlyph = computed(() => {
      if (target.value?.kind === 'auth') return 'person'
      if (targetNode.value) return iconFor(targetNode.value)
      if (targetItem.value) return 'sym_o_post'
      if (targetEntity.value) return entityGlyph(entityInfo.value?.entity || targetEntity.value)
      if (targetElement.value) return isDashboardTarget.value ? 'dashboard' : kindFor(elementPrefix.value).icon
      if (isLaneTarget.value) return BRANDS.chrome
      return skeletonGlyph.value
    })
    const headIcon = computed(() =>
      showing.value === 'skeleton' ? skeletonGlyph.value : elementGlyph.value
    )
    // One rule, two readings: `title` in the reader's language for the bar,
    // `tabName` in English for the name the parked tab saves.
    const nameIn = (words) => {
      if (target.value?.kind === 'auth') return target.value.reason === 'quota' ? words.keepGoing() : words.signIn()
      if (targetNode.value) return titleOf(targetNode.value)
      if (targetItem.value) return targetItem.value.title || (words.kind('post') + ' #' + targetItem.value.skeleton_id)
      // An entity window is named by its HANDLE (user ask: the parked tab
      // carries "an entity icon and the handle"; bar and tab are one name).
      if (targetEntity.value) return entityHandle(entityInfo.value?.entity || targetEntity.value)
      // An element window is named by its summary's headline — the label's
      // name, the moment's date, the path's / link's / secret's line.
      if (targetElement.value) {
        const sum = targetElement.value.summary
        return sum?.primary || (words.kind(kindFor(elementPrefix.value).kind) + ' · ' + String(targetElement.value.address).split('/').pop().slice(0, 10))
      }
      // A skeleton that carries a TITLE note is named by it (the NAVIGATION
      // PATH_VIEW reads "My navigation path", not "PATH_VIEW Skeleton" —
      // 2026-09-06 PM, the stack's skeleton door).
      if (resolvedInfo.value?.title) return resolvedInfo.value.title
      const name = resolvedInfo.value?.name
      return name ? words.skeletonOf(name) : words.skeleton()
    }
    const title = computed(() => nameIn({
      kind: (k) => wordOf(k),
      keepGoing: () => t('shared.window.keepGoing'),
      signIn: () => t('shared.window.signIn'),
      skeleton: () => t('shared.window.skeleton'),
      skeletonOf: (name) => t('shared.window.skeletonOf', { name })
    }))
    const tabName = computed(() => nameIn({
      kind: (k) => k,
      keepGoing: () => 'Keep going', // i18n-ok: saved with the tab
      signIn: () => 'Sign in', // i18n-ok: saved with the tab
      skeleton: () => 'Skeleton', // i18n-ok: saved with the tab
      skeletonOf: (name) => `${name} Skeleton` // i18n-ok: saved with the tab
    }))
    const swapIcon = computed(() =>
      view.value === 'element' ? skeletonGlyph.value : elementGlyph.value
    )
    const swapTitle = computed(() => {
      if (view.value === 'element') return targetEntity.value ? t('shared.window.showProfileSkeleton') : t('shared.window.showSkeleton')
      if (targetItem.value) return t('shared.window.showPost')
      if (isLaneTarget.value) return t('shared.window.showVisits')
      return targetEntity.value ? t('shared.window.showEntity') : t('shared.window.showElement')
    })

    // The parked tab draws label + icon from the store — mirrored as the
    // header settles so a tab and its window are never two names. The
    // ICON mirrored is the ELEMENT's (the tab names what restoring gives
    // you, not which face happened to be up when it parked).
    const describeTab = () => {
      if (viewer.value) store.describe(viewer.value.id, tabName.value, elementGlyph.value)
    }
    watch([tabName, elementGlyph], describeTab, { immediate: true })

    // ── FIT: place a fresh window ───────────────────────────────────────
    // Node targets get the real media probe; the other faces get their
    // synthetic boxes. On RETARGET (ref → node/post) the window refits
    // once — resolution lands within moments of the spawn, before any
    // deliberate gesture could have moved it.
    const naturalFor = async () => {
      if (targetNode.value) return probeNaturalSize(targetNode.value)
      if (targetItem.value) return { ...POST_BOX }
      if (target.value?.kind === 'auth') return { ...POST_BOX }
      if (targetEntity.value) return { ...ENTITY_BOX }
      if (targetElement.value) {
        if (isDashboardTarget.value) return { ...DASHBOARD_BOX }
        return isMomentTarget.value ? { ...MOMENT_BOX } : (isLinkTarget.value ? { ...LINK_BOX } : { ...ELEMENT_BOX })
      }
      return { ...TABLE_BOX }
    }
    const place = async () => {
      const v = viewer.value
      if (!v) return
      const natural = await naturalFor()
      if (!viewer.value) return
      store.setNatural(v.id, natural)
      // A DOCKED window stays where the user hung it (2026-11-03): a ref
      // resolving into its element (a rehydrated tray row) re-places a free
      // window, which would slide a docked one along the rail.
      if (isDocked.value && v.rect) return
      // A phone's arena is the window's whole footprint (2026-11-03 — the
      // feed's span, 90% of the run between the bars; useMediaArena): no
      // fit, no cascade. Re-measured first — the rail slides on a phone and
      // the arena's ceiling is its bottom edge.
      measure()
      const a = arena.value
      if (a.fill) {
        store.setRect(v.id, { x: a.x, y: a.y, w: a.w, h: a.h })
        return
      }
      const index = Math.max(0, store.viewers.findIndex(x => x.id === v.id))
      store.setRect(v.id, fitRect(natural, arena.value, {
        chrome: chromeOf(friezeH.value),
        index
      }))
    }
    onMounted(() => {
      loadElementState()
      // On a phone a window always comes up on the footprint — a rehydrated
      // tray row carries whatever rect it was saved with (a desktop's
      // cascade, or a phone drag), and the tab wall is where it came from.
      if (viewer.value && (!viewer.value.rect || (windows.isMobile && !viewer.value.minimized))) place()
    })
    // …and so does one RESTORED from the rail's tab wall (2026-11-03, user
    // ask: a window "unraveled … from the header nav bar" takes the feed
    // container's span at 90% of the run between the bars). A parked window
    // keeps its DOM (`v-show` in the host), so this is the restore's seam.
    watch(() => viewer.value?.minimized, (nv, ov) => {
      if (ov && nv === false && windows.isMobile) place()
    })
    watch(targetIdentity, (nv, ov) => {
      if (!ov || nv === ov) return
      loadElementState()
      place()
    })

    // ── THE FOOT: the element's own actions ─────────────────────────────
    // Everything below acts on the ELEMENT, not on this window — its page,
    // its address, its pin, its tally. Per kind: nodes as the media window
    // always did, posts through their own endpoints, a bare ref only what
    // an address can offer.
    const shared = ref(false)
    const copied = ref(false)
    const pinned = ref(false)
    const votes = ref({ up: 0, down: 0, viewer_vote: null })
    const voting = ref(false)

    // ── THE FAMILY CARD'S TARGET (2026-11-15) ───────────────────────────
    // What ElementCard draws: a node / entity hands its row over (no second
    // read); an element hands its address (the card resolves it, the way
    // the side viewer's cards do).
    // ⚠ The element objects are MEMOIZED on their own source (the node row,
    // the entity read) — ElementCard re-resolves on a new `element` object,
    // and a reload unmounts the card (and the origin sky's read inside it).
    // Built inside `cardTarget`, a retarget of the window (which every
    // titling read does) handed it a fresh object and the card blinked.
    const nodeElement = computed(() => (targetNode.value ? { kind: 'node', node: targetNode.value } : null))
    const entityElement = computed(() => {
      const info = entityInfo.value
      return info?.entity
        ? { kind: 'entity', entity: info.entity, moment: info.moment || null, labels: info.labels || [], organization: info.organization || null }
        : null
    })
    const cardTarget = computed(() => {
      if (showing.value === 'node' && nodeElement.value) {
        return { key: 'node:' + targetNode.value.id, address: '', element: nodeElement.value }
      }
      if (showing.value === 'entity') {
        const el = entityElement.value
        if (!el || el.entity.id !== targetEntity.value?.id) return null
        return { key: 'entity:' + el.entity.id, address: '', element: el }
      }
      if (showing.value === 'element' && targetElement.value) {
        return { key: 'el:' + targetElement.value.address, address: targetElement.value.address, element: null }
      }
      return null
    })
    // THE TITLING READ — the retired faces' one job the window still needs:
    // the entity's handle / kind / address, the moment's datetime + place,
    // the link's headline. Same handlers, same retargets as before.
    let faceSeq = 0
    // ⚠ A STRING key, not an array: an array getter is a new value on every
    // run, so the watch would fire on each retarget its own read causes —
    // a read → retarget → read loop.
    watch(
      () => [targetEntity.value?.id ?? '', isMomentTarget.value ? (momentFaceId.value ?? '') : '', isLinkTarget.value ? (linkFaceId.value ?? '') : ''].join('|'),
      async (key) => {
        const [e, m, l] = key.split('|')
        const eid = e === '' ? null : parseInt(e, 10)
        const mid = m === '' ? null : m
        const lid = l === '' ? null : l
        const my = ++faceSeq
        try {
          if (eid != null) {
            const r = await entityService.get(eid)
            if (my === faceSeq && r?.success) {
              onEntityLoaded({ entity: r.entity, moment: r.moment || null, labels: r.labels || [], decoded: r.decoded || null, organization: r.organization || null, org_access: r.org_access || null })
            }
          } else if (mid != null) {
            const p = String(mid)
            const r = isHash(p) ? await momentService.getByHash(p) : await momentService.get(parseInt(p, 10))
            if (my === faceSeq && r?.success) onMomentLoaded({ moment: r.moment, human: r.human, header: r.header })
          } else if (lid != null) {
            const p = String(lid)
            const r = isHash(p) ? await linkService.getByHash(p) : await linkService.get(parseInt(p, 10))
            if (my === faceSeq && r?.success) onLinkLoaded({ link: r.link, target: r.target, parentPath: r.parentPath, position: r.position })
          }
        } catch (_) { /* the card still draws off its own read; the title keeps its seed */ }
      },
      { immediate: true }
    )

    const kindWord = computed(() =>
      targetNode.value ? 'node' : (targetItem.value ? 'post' : (targetEntity.value ? 'entity' : (targetElement.value ? kindFor(elementPrefix.value).kind : 'skeleton')))
    )
    // ⭐ THE SIGNATURE TINT (2026-11-15, user ask: "make the dark glass
    // color match the element signature color; for example, red for labels,
    // brown for skeletons/boards, teal for nodes … the friezebar background
    // … a solid dark tone of the element's color"). The tint follows what
    // the window is SHOWING, like the head glyph: kinds.js is the one
    // palette, and its `ink` — each family's darkest Quasar tone — is the
    // dark tone. The CSS darkens it further for the glass and lays it flat
    // for the frieze plate; the grey header and lips stay as they are.
    const sigKind = computed(() => {
      switch (showing.value) {
        case 'node': return 'nodes'
        case 'post': return 'posts'
        case 'entity': return 'entities'
        case 'element': return isDashboardTarget.value ? 'dashboards' : (elementPrefix.value || null)
        case 'skeleton': return 'skeletons'
        default: return null // the lane (a browser history) keeps the neutral glass
      }
    })
    // …and the store keeps it (T3, 2026-12-08), so the parked tab and the
    // top dock's button letter in the same ink (kinds.js `windowInk`).
    watch(sigKind, (k) => { if (viewer.value) store.setSig(viewer.value.id, k) }, { immediate: true })
    const sigStyle = computed(() => {
      const k = sigKind.value && kindFor(sigKind.value)
      return k && k.kind !== 'unknown' ? { '--flyout-sig': k.ink } : {}
    })
    const pageGlyph = computed(() =>
      targetNode.value ? 'adjust' : (targetItem.value ? 'sym_o_post' : ((targetEntity.value || targetElement.value) ? elementGlyph.value : skeletonKind.icon))
    )
    const pageRoute = computed(() => {
      if (targetNode.value) return '/nodes/' + targetNode.value.id
      if (targetItem.value) return '/posts/' + targetItem.value.skeleton_id
      if (targetEntity.value) return '/entities/' + targetEntity.value.id
      // The summary's route is canonical for an element (the server's, as
      // InfoChip reads it).
      if (targetElement.value) return targetElement.value.summary?.route || null
      if (resolvedInfo.value?.id != null) return '/skeletons/' + resolvedInfo.value.id
      return null
    })
    const elementPath = computed(() => {
      if (targetNode.value) return targetNode.value.path || null
      if (targetItem.value) return targetItem.value.skeleton_path || null
      if (targetEntity.value) return targetEntity.value.path || null
      if (targetElement.value) return targetElement.value.address || null
      return refString.value
    })
    // Does the grid hold a text to translate? A post's or a populated
    // skeleton's does; a schema, a lane and a node's surround do not.
    const gridText = computed(() => !targetNode.value && !isLaneTarget.value && translatableAddress(elementPath.value) &&
      !/^nodes\//.test(elementPath.value) && (!!targetItem.value || (!!resolvedInfo.value && !resolvedInfo.value.is_schema)))
    const translateKind = computed(() => (targetItem.value ? 'posts' : 'skeletons'))
    // THE TYPING TRACE: the address the window's typing storey reads — a
    // node's own, a post's (the server resolves it to its CONTENT node), a
    // ref window's when it names a node or a skeleton (one that is no post
    // answers `supported: false` and the storey never shows).
    const typingAddress = computed(() => {
      const a = targetNode.value?.path || targetItem.value?.skeleton_path ||
        (target.value?.kind === 'ref' ? refString.value : null)
      return typeof a === 'string' && /^(nodes|skeletons|posts)\/[0-9a-f]{64}$/.test(a) ? a : null
    })
    const typingShown = ref(false)
    const blockAddress = computed(() => (/^skeletons\/[0-9a-f]{64}$/.test(typingAddress.value || '') ? typingAddress.value : null))
    const blockShown = ref(false)
    watch(blockAddress, () => { blockShown.value = false })
    watch(typingAddress, () => { typingShown.value = false })
    const pinTarget = computed(() => {
      if (targetNode.value) return { type: 'node', id: targetNode.value.id }
      if (targetItem.value) return { type: 'skeleton', id: targetItem.value.skeleton_id }
      // Pins take node / label / skeleton: of the element kinds only a
      // LABEL is pinnable; the rest offer the page, the link, the address.
      if (targetElement.value) {
        const id = targetElement.value.summary?.id
        return (elementPrefix.value === 'labels' && id != null) ? { type: 'label', id } : null
      }
      // An ENTITY is not pinnable (pins take node / label / skeleton), and
      // its skeleton face is its PROFILE — the entity's, not a skeleton
      // this window is "on" — so no tack, and none of the skeleton
      // cluster below: the foot offers the page, the link and the address.
      if (targetEntity.value) return null
      // A bare skeleton window pins its skeleton once the walk has named
      // it (skeletons plan phase 2 — the door used to offer no tack).
      if (resolvedInfo.value?.id != null) return { type: 'skeleton', id: resolvedInfo.value.id }
      return null
    })
    // A bare skeleton window is a full citizen of the foot since the
    // skeletons plan phase 4: votes, comment, fork, share, seal, versions.
    const isSkeletonTarget = computed(() =>
      !targetNode.value && !targetItem.value && !targetEntity.value && !targetElement.value && resolvedInfo.value?.id != null)

    // The entity face read the row — the window learns its address (the
    // tray persists `entities/<hash>`), its handle and its kind (the bar
    // and the parked tab letter themselves) through ONE retarget: same
    // identity (`entity:<id>`), so nothing resets, and the tray re-saves.
    const onEntityLoaded = (r) => {
      const e = r?.entity
      if (!e || !viewer.value || !targetEntity.value || e.id !== targetEntity.value.id) return
      entityInfo.value = { ...r, entity: { ...e, organization: r.organization || null } }
      const org = r.organization
      store.retarget(viewer.value.id, {
        kind: 'entity',
        entity: {
          ...targetEntity.value,
          id: e.id,
          path: e.path,
          type_id: e.type_id,
          ancestor_id: e.ancestor_id,
          username: e.username || e.profile?.username || null,
          display_name: e.profile?.display_name || org?.name || targetEntity.value.display_name || null,
          photo: e.profile?.photo || targetEntity.value.photo || null,
          organization: org
            ? { id: org.id, name: org.name, org_profile: org.org_profile ? { handle: org.org_profile.handle || null } : null }
            : null
        }
      })
    }
    const votable = computed(() => !!targetNode.value || !!targetItem.value || isSkeletonTarget.value)

    const targetMeta = () => {
      const t = pinTarget.value
      if (!t) return {}
      return {
        targetType: t.type,
        targetId: t.id,
        targetRoute: pageRoute.value,
        targetLabel: kindWord.value + ' #' + t.id,
        targetPath: elementPath.value
      }
    }

    // The element link lands in the side viewer; the window parks out of its way.
    const goToPage = () => {
      if (!pageRoute.value) return
      router.push(pageRoute.value)
      store.minimize(props.viewerId)
    }

    const share = async () => {
      if (!pageRoute.value) return
      const url = window.location.origin + window.location.pathname + '#' + pageRoute.value
      try {
        await navigator.clipboard.writeText(url)
        shared.value = true
        setTimeout(() => { shared.value = false }, 1600)
      } catch (e) { /* clipboard denied — the tooltip simply never flips */ }
    }

    const copyPath = async () => {
      if (!elementPath.value) return
      try {
        await navigator.clipboard.writeText(elementPath.value)
        copied.value = true
        setTimeout(() => { copied.value = false }, 1600)
      } catch (e) { /* clipboard denied — the tooltip simply never flips */ }
    }

    const refreshPinned = async () => {
      const t = pinTarget.value
      if (!t) { pinned.value = false; return }
      try {
        const r = await pinService.check(t.type, t.id)
        pinned.value = !!(r.success && r.pinned)
      } catch (e) { /* unauthenticated or offline — leave it unpinned */ }
    }

    // THE TRASH KEY — what this window is on, in the bin's terms. A node, a
    // post, a bare skeleton; a path or a link by its element summary.
    const { throwable, thrown, trashBusy, trashTitle, trashIcon, toggleTrash } = useTrash(() => {
      if (targetNode.value) return { kind: 'nodes', id: targetNode.value.id, ownerId: targetNode.value.owner_id ?? null }
      if (targetItem.value) return { kind: 'skeletons', id: targetItem.value.skeleton_id, ownerId: targetItem.value.owner_id ?? null }
      if (targetElement.value) {
        const s = targetElement.value.summary
        return ['paths', 'links'].includes(elementPrefix.value) && s?.id != null ? { kind: elementPrefix.value, id: s.id, ownerId: s.owner_id ?? s.author?.id ?? null } : null
      }
      if (targetEntity.value) return null
      if (resolvedInfo.value?.id != null && !resolvedInfo.value.is_schema) return { kind: 'skeletons', id: resolvedInfo.value.id, ownerId: resolvedInfo.value.owner_id ?? null }
      return null
    })

    const togglePin = async () => {
      const t = pinTarget.value
      if (!t) return
      const was = pinned.value
      try {
        if (was) await pinService.unpin(t.type, t.id)
        else await pinService.pin(t.type, t.id)
        pinned.value = !was
        navStore.recordAction(was ? 'UNPIN' : 'PIN', targetMeta())
        emit('pins-changed')
      } catch (e) { /* refuse quietly; the state simply does not flip */ }
    }

    // ── the skeleton cluster (skeletons plan phase 4) ─────────────────
    const auth = useAuthStore()
    const skelBusy = ref('')
    const isSkelOwner = computed(() => isSkeletonTarget.value && resolvedInfo.value?.owner_id === auth.entityId)
    const canSeal = computed(() => isSkelOwner.value && resolvedInfo.value?.lock_state !== 'sealed' && resolvedInfo.value?.lock_state !== 'unproven')
    const skelName = computed(() => resolvedInfo.value?.name || ('skeleton #' + resolvedInfo.value?.id))

    const commenting = ref(false)
    const commentParent = computed(() => {
      const i = resolvedInfo.value
      if (!i?.id) return null
      return {
        kind: 'skeleton',
        id: i.id,
        hash: String(i.path || '').split('/').pop(),
        address: i.path || '',
        label: skelName.value
      }
    })
    const commentOnSkeleton = () => { commenting.value = !commenting.value }
    const forkSkeleton = async () => {
      const i = resolvedInfo.value
      if (!i?.id || skelBusy.value) return
      skelBusy.value = 'fork'
      try {
        const r = await skeletonService.forkOf(i.id, {})
        if (r.success && r.skeleton?.path) store.spawnRef(r.skeleton.path)
      } catch (e) { /* the window stays; the server said no */ }
      skelBusy.value = ''
    }
    const sealSkeleton = async () => {
      const i = resolvedInfo.value
      if (!i?.id || skelBusy.value) return null
      skelBusy.value = 'seal'
      let snap = null
      try {
        const r = await skeletonService.snapshot(i.id)
        if (r.success && r.skeleton?.path) { snap = r.skeleton; store.spawnRef(r.skeleton.path) }
      } catch (e) { /* refused — nothing sealed */ }
      skelBusy.value = ''
      if (versionsOpen.value) loadVersions()
      return snap
    }
    // Share = a sealed snapshot when the OWNER shares a live skeleton (the
    // version handed over must never move); sealed/foreign share as is.
    const shareOpen = ref(false)
    const shareRef = ref('')
    const shareSkeleton = async () => {
      const i = resolvedInfo.value
      if (!i?.id || skelBusy.value) return
      let ref = String(i.path || refString.value || '')
      if (canSeal.value) {
        skelBusy.value = 'share'
        try {
          const r = await skeletonService.snapshot(i.id)
          if (r.success && r.skeleton?.path) ref = r.skeleton.path
        } catch (e) { /* share the live one rather than nothing */ }
        skelBusy.value = ''
      }
      shareRef.value = ref
      shareOpen.value = true
    }
    const versionsOpen = ref(false)
    const versionsLoading = ref(false)
    const versions = ref([])
    const loadVersions = async () => {
      const i = resolvedInfo.value
      if (!i?.path) return
      versionsLoading.value = true
      try {
        const r = await refService.surround(i.path, 20)
        const sec = r?.sections?.versions
        versions.value = (sec?.items || []).map(v => ({ ...v, ref: v.ref || v.address || v.path }))
      } catch (e) { versions.value = [] }
      versionsLoading.value = false
    }
    const toggleVersions = async () => {
      versionsOpen.value = !versionsOpen.value
      if (versionsOpen.value) await loadVersions()
    }
    const openVersion = (v) => {
      const ref = v.ref || v.address
      if (ref) store.spawnRef(String(ref))
    }

    const viewerVote = computed(() => {
      const v = votes.value.viewer_vote
      return v === 1 ? 'UP' : v === -1 ? 'DOWN' : v
    })

    // Seed the tally from what the trigger handed over (both card and
    // NodeMini enrich votes), then let one read fill the viewer's own
    // vote in — the seed never carries it.
    const loadVotes = async () => {
      votes.value = { up: 0, down: 0, viewer_vote: null }
      const seed = targetNode.value?.votes || targetItem.value?.votes
      if (seed) votes.value = { up: 0, down: 0, viewer_vote: null, ...seed }
      try {
        if (targetNode.value) {
          const r = await nodeInteractionService.getInteractions(targetNode.value.id)
          if (r.success && r.votes && targetNode.value) votes.value = r.votes
        } else if (targetItem.value) {
          const r = await postService.getVotes(targetItem.value.skeleton_id)
          if (r.success && r.votes && targetItem.value) votes.value = r.votes
        } else if (isSkeletonTarget.value) {
          const r = await skeletonService.getVotes(resolvedInfo.value.id)
          if (r.success && r.votes && isSkeletonTarget.value) votes.value = r.votes
        }
      } catch (e) { /* the tally stays seeded rather than blocking the view */ }
    }

    // Same toggle rule as the pages: clicking the vote you hold takes it
    // back, switching sides moves the count across. Counts move locally
    // first — the request is the truth, but the button has to answer
    // under the finger.
    const castVote = async (direction) => {
      const t = pinTarget.value
      if (!t || voting.value) return
      voting.value = true
      const key = direction === 'UP' ? 'up' : 'down'
      const held = viewerVote.value
      const svc = targetNode.value
        ? { vote: (d) => nodeInteractionService.vote(t.id, d), unvote: () => nodeInteractionService.unvote(t.id) }
        : (targetItem.value
            ? { vote: (d) => postService.vote(t.id, d), unvote: () => postService.unvote(t.id) }
            : { vote: (d) => skeletonService.vote(t.id, d), unvote: () => skeletonService.unvote(t.id) })
      try {
        if (held === direction) {
          await svc.unvote()
          votes.value[key] = Math.max(0, (votes.value[key] || 0) - 1)
          votes.value.viewer_vote = null
          navStore.recordAction('UNVOTE', targetMeta())
        } else {
          await svc.vote(direction)
          if (held) {
            const other = held === 'UP' ? 'up' : 'down'
            votes.value[other] = Math.max(0, (votes.value[other] || 0) - 1)
          }
          votes.value[key] = (votes.value[key] || 0) + 1
          votes.value.viewer_vote = direction
          navStore.recordAction(direction === 'UP' ? 'VOTE_UP' : 'VOTE_DOWN', targetMeta())
        }
      } catch (e) { /* refused — counts stay as the server last told us */ }
      voting.value = false
    }

    // Pin + tally follow the ELEMENT — loaded at mount and reloaded on
    // retarget (a ref window becoming a post starts answering for the
    // post).
    const loadElementState = () => {
      refreshPinned()
      loadVotes()
    }

    return {
      store,
      viewer,
      targetNode,
      targetItem,
      targetEntity,
      targetElement,
      isDashboardTarget,
      onEntityLoaded,
      refString,
      isEntityRef,
      isMomentTarget,
      momentFaceId,
      onMomentLoaded,
      isLinkTarget,
      linkFaceId,
      onLinkLoaded,
      facePrefix,
      gridText,
      translateKind,
      translatedOf,
      refFailed,
      nodeWalk,
      nodeWalkFailed,
      view,
      showing,
      hasElementFace,
      target,
      onAuthWindowDone,
      isLaneTarget,
      swapView,
      swapIcon,
      swapTitle,
      layout,
      setLayout,
      toggleLayout,
      layoutTitle,
      headIcon,
      title,
      tableRef,
      onResolved,
      styleObj,
      sigKind,
      sigStyle,
      cardTarget,
      isDocked,
      rootEl,
      barEl,
      HANDLES,
      phoneGrow,
      dragging,
      resizing,
      animMax,
      onBarPointerDown,
      onHandlePointerDown,
      kindWord,
      kindText,
      pageGlyph,
      pageRoute,
      elementPath,
      typingAddress,
      blockAddress,
      blockShown,
      typingShown,
      pinTarget,
      votable,
      goToPage,
      shared,
      share,
      copied,
      copyPath,
      pinned,
      togglePin,
      throwable,
      thrown,
      trashBusy,
      trashTitle,
      trashIcon,
      toggleTrash,
      isSkeletonTarget,
      canSeal,
      skelBusy,
      commentOnSkeleton,
      commenting,
      commentParent,
      forkSkeleton,
      sealSkeleton,
      shareSkeleton,
      shareOpen,
      shareRef,
      versionsOpen,
      versionsLoading,
      versions,
      toggleVersions,
      openVersion,
      votes,
      viewerVote,
      castVote
    }
  }
})
</script>

<style lang="scss" scoped>
// THE SHELL IS THE MEDIA WINDOW'S, kept whole through the fusion
// (2026-08-17): one `--grey-4` coat, header included (2026-08-05 user ask
// — the box crossed to the light half of the scale and every ink in it
// inverted), a `--grey-6` rim that reads as the EDGE of the material
// rather than a line painted on it (brushed metal has no outline; the
// drop shadow is what separates the box from the page), and `overflow:
// hidden` load-bearing — the frieze band and the faces would square the
// rounded corners otherwise. The grey-3/brown flyout-window dress the
// single-instance box wore stays with `css/_components.scss` for the
// dashboard dock; THIS family is the metal one.
//
// ⭐ THE GLASS WINDOW (2026-11-15, two asks the same evening). First "a
// metallic frame holding a opaque window" — metal bar/foot/stiles round a
// dark glass pane; then, the same sitting: "let's try making the whole
// window look like the glass … keep the icons, text and hairlines of a
// visible contrasting color". So the WHOLE box is the pane now: the shell
// wears `--flyout-glass` over a light `backdrop-filter` blur, bar / foot /
// well / comment strip paint nothing of their own, and every ink on the
// chrome steps to the LIGHT half of the grey scale (`--flyout-ink*`). The
// faces keep their own coats (cards, minis, tables). Floating and
// top-docked windows are one shell, so both wear it. (The blur only sees
// the page while no ANCESTOR is a backdrop root — never put `filter` /
// `opacity` / `mask` / `backdrop-filter` on `ElementFlyoutHost`.)
.element-flyout {
  // THE SIGNATURE TINT (2026-11-15): `--flyout-sig` = the kind's kinds.js
  // `ink`, set inline per window (`sigStyle`). The glass = that tone pulled
  // halfway to near-black, at the same .58 clarity; the frieze plate = the
  // tone pulled a third of the way, SOLID. No signature (the lane) → the
  // neutral `--flyout-sig` below, i.e. the grey glass of the first pass.
  --flyout-sig: #4a4a50; // neutral: mixes to rgb(44, 44, 48), the grey glass of the first pass
  --flyout-sig-dark: color-mix(in srgb, var(--flyout-sig) 50%, #0e0e10);
  --flyout-glass: color-mix(in srgb, var(--flyout-sig-dark) 58%, transparent); // 2026-11-15 PM: lighter + clearer (was 24/24/26 @ .72), then tinted
  --flyout-glass-blur: 6px;
  --flyout-ink: var(--grey-3, #eeeeee);       // names, pressed controls
  --flyout-ink-soft: var(--grey-5, #bdbdbd);  // resting icons, tallies
  --flyout-ink-hover: #ffffff;
  --flyout-hairline: var(--grey-7, #757575);  // control rings, act rules
  // THE HEADER IS THE PARKED TAB'S (2026-11-15, third ask: "the header the
  // same color and style as the minimized tabs, solid grey and dark text"):
  // `.media-tabs__tab` = flat grey-4, grey-8 glyph + name — read off the tab
  --flyout-head: var(--grey-4, #e0e0e0);
  // THE PLATE INK (2026-11-16, user ask: "the text inside the header and the
  // footer … the same as the background color of the frieze bar"): the
  // frieze plate's solid signature tone is now ONE dial, and the header's +
  // foot's names, glyphs, controls and tallies all wear it (grey-8 until
  // then); hover / ON pull it a further 30% toward black (was grey-10).
  --flyout-plate: color-mix(in srgb, var(--flyout-sig) 67%, #000);
  --flyout-head-ink: var(--flyout-plate);
  --flyout-head-ink-hover: color-mix(in srgb, var(--flyout-plate) 70%, #000);
  --flyout-lip: var(--grey-5, #bdbdbd); // the frieze's two lips
  // THE FACES' CORNERS (same evening, user ask: "the content container …
  // rounded borders that match the rounded borders of what they contain").
  // First cut: each face wrapper concentric with its panels (+6 / +8px).
  // Since the FAMILY PASS (below, `.element-flyout__card`) every element face
  // IS a family card, so the container simply wears the card's own corner.
  --flyout-face-r: 8px; // = CardPanel's / the postcard's corner — every face wears the family's
  position: fixed;
  display: flex;
  flex-direction: column;
  background: var(--flyout-glass);
  backdrop-filter: blur(var(--flyout-glass-blur)) saturate(1.1);
  -webkit-backdrop-filter: blur(var(--flyout-glass-blur)) saturate(1.1);
  color: var(--flyout-ink-soft);
  // THE RIM IS THE HEADER'S GREY (2026-11-16, user ask: "the border around
  // the glass … the same color as the header background … a little
  // thicker"): 2px of `--flyout-head` (was a 1px grey-6 hairline), so bar,
  // rim and foot read as one solid frame round the pane. `sideChrome` /
  // `chromeOf` in utils/mediaFit count the 2px.
  border: 2px solid var(--flyout-head);
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 12px 34px rgba(0, 0, 0, 0.45);

  &.is-max {
    border-radius: 0;
    border: none;
  }

  // ⭐ THE TOP DOCK (2026-11-03, user ask: "on its top, it is sticking
  // underneath the top header nav bar's bottom lip, with no rounded
  // edges"). The rail's own rim IS the window's top edge, so the box drops
  // its top border and both top radii; the bottom keeps the family's
  // corners. `::after` lays the lip's shade on the window's top — the rail
  // casts a shadow (`0 3px 10px`), but a flyout paints OVER the rail (z
  // 3140+ over 3125), so the window has to draw the shade it stands in.
  &.is-docked {
    border-top: none;
    border-top-left-radius: 0;
    border-top-right-radius: 0;

    &::after {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      top: 0;
      height: 6px;
      z-index: 7; // over the bar's clusters (6) — a shade, click-through
      background: linear-gradient(rgba(var(--ink-rgb-deep, 0, 0, 0), 0.2), transparent);
      pointer-events: none;
    }
  }

  // Maximize/restore ease — a short geometry glide scoped to the class
  // the shell wears ~240ms around the toggle, so the spawn placement
  // appears at size and steady-state drags stay transition-free.
  &.is-anim-max {
    transition: left 0.2s ease, top 0.2s ease, width 0.2s ease,
      height 0.2s ease, border-radius 0.2s ease;
  }

  // Grabbed/resizing: the edges ILLUMINATE — the node family's loud teal
  // ring + bloom. Declared AFTER the ease so they win the tie: a window
  // under the pointer must track it 1:1, never rubber-band after it.
  &.is-grabbed,
  &.is-resizing {
    transition: none;
    border-color: var(--teal-13, #1de9b6);
    box-shadow:
      0 0 0 1px var(--teal-13, #1de9b6),
      0 0 18px 2px rgba(29, 233, 182, 0.35),
      0 12px 34px rgba(0, 0, 0, 0.45);
  }

  &.is-max .element-flyout__bar { cursor: default; }
  &.is-grabbed .element-flyout__bar { cursor: grabbing; }

  // ⭐ THE PHONE WINDOW GROWS OUT OF THE RAIL (2026-12-08, mobile-redesign
  // T3). `.is-grow-down` (the feed pane: hung under the rail) reveals top →
  // bottom, `.is-grow-up` (the viewer pane: standing on the rail, which sits
  // on the footer) bottom → top — a clip, not a scale, so the faces never
  // squash and never reflow mid-growth. Both play on every show (`v-show`
  // restarts keyframes). `.is-collapsing` runs the same clip backwards and
  // HOLDS the empty end (`forwards`) until the store parks the window —
  // COLLAPSE_MS in stores/flyoutViewers.js is this 0.18s; move them together.
  // The drop shadow leans AWAY from the rail it hangs off (T1's note: the
  // stock `0 12px 34px` reached the footer in either pane) — tighter, and
  // upward in the viewer pane, where the bars sit under the window.
  &.is-grow-down {
    animation: flyout-grow-down 0.22s ease-out;
    box-shadow: 0 8px 24px -6px rgba(0, 0, 0, 0.45);
    &.is-collapsing { animation: flyout-collapse-up 0.18s ease-in forwards; }
  }
  &.is-grow-up {
    animation: flyout-grow-up 0.22s ease-out;
    box-shadow: 0 -8px 24px -6px rgba(0, 0, 0, 0.45);
    &.is-collapsing { animation: flyout-collapse-down 0.18s ease-in forwards; }
  }
}

@keyframes flyout-grow-down {
  from { clip-path: inset(0 0 100% 0); }
  to { clip-path: inset(0 0 0 0); }
}
@keyframes flyout-grow-up {
  from { clip-path: inset(100% 0 0 0); }
  to { clip-path: inset(0 0 0 0); }
}
// The collapse runs back INTO the rail: up for a window hung under it,
// down for one standing on it.
@keyframes flyout-collapse-up {
  from { clip-path: inset(0 0 0 0); }
  to { clip-path: inset(0 0 100% 0); }
}
@keyframes flyout-collapse-down {
  from { clip-path: inset(0 0 0 0); }
  to { clip-path: inset(100% 0 0 0); }
}

// The house dock-bar, left-lights, the bar itself the drag surface (open
// hand on its free areas; the buttons keep their own pointer, and no
// touch scrolling — a finger on the bar is a drag, never a page pan).
// Asymmetric padding: enough left to clear the traffic cluster, and —
// new with the fusion — enough right to clear the VIEW SWITCH standing
// at the other end.
.element-flyout__bar {
  position: relative;
  flex: 0 0 auto;
  justify-content: center;
  padding: 0 66px 0 max(70px, calc(var(--traffic-w) + 14px)); // 40px until the layout toggle joined the switch (2026-09-06 PM); left = the cluster + daylight since the lights' one size (2026-11-03 — 94 on a phone)
  background: var(--flyout-head); // solid — the parked tab's coat
  border-bottom: none; // the frieze band is the divider
  cursor: grab;
  touch-action: none;

  .traffic {
    position: absolute;
    left: 8px;
    top: 0;
    bottom: 0;
    display: flex;
    align-items: center;
    z-index: 6; // above the NW resize corner — the lights keep their taps
  }
}

// Glyph + name as one centred group, in the platform's DISPLAY face —
// the same face the parked tabs wear, so a window reads as the tab's
// full-size self. The ellipsis lives on the label so the glyph can never
// be the thing that gets truncated.
.element-flyout__name {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  max-width: 100%;
  color: var(--flyout-head-ink);
  font-family: var(--font-display);
  font-size: 0.72em;
  letter-spacing: 0.04em;
  white-space: nowrap;
}

.element-flyout__kind {
  flex: 0 0 auto;
  color: var(--flyout-head-ink); // the tab's glyph wears the name's ink
}

.element-flyout__label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

// THE RIGHT CLUSTER — pinned to the bar's right edge, mirroring the
// traffic cluster: the layout toggle (skeleton face only, 2026-09-06 PM)
// then the view switch. Both wear the window's inks (grey-8 resting,
// grey-10 press), a hairline + a lift of white while ON.
.element-flyout__controls {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 6; // above the NE resize corner — the controls keep their taps
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.element-flyout__translated { margin: 0 0 5px; }

.element-flyout__swap,
.element-flyout__layout {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 6px;
  background: none;
  color: var(--flyout-head-ink);
  cursor: pointer;

  &:hover { color: var(--flyout-head-ink-hover); border-color: var(--grey-6, #9e9e9e); }

  &.is-on {
    color: var(--flyout-head-ink-hover);
    border-color: var(--grey-6, #9e9e9e);
    background: rgba(255, 255, 255, 0.55);
  }
}

// The band between bar and well — PART OF THE HEADER (2026-11-15, user
// ask: "the frieze bar well matched inside, like the frieze was carved just
// like the text on the header"). The plate IS the header's solid grey and
// the one wave wears the header text's own ink, so the motif reads as
// engraved into the same plate as the title — one piece, greys only. (The
// same evening's first cut — clear grey-3 plate, dark grey-9 wave on the
// glass — gave way to this.)
.element-flyout__frieze {
  flex: 0 0 auto;
  // INVERTED the same evening (user ask: "grey inside and dark outside"):
  // the plate takes the header's ink, the wave the header's grey — the
  // motif reads cut through to the coat, still the header's two tones
  // ⭐ the plate is the SIGNATURE's solid dark tone since the tint pass
  // (was `--flyout-head-ink`, the header's grey-8, an hour before)
  --frieze-bar-base: var(--flyout-plate); // = the header + foot ink since 2026-11-16
  --frieze-bar-wave-two: var(--flyout-head);
  // THE LIPS (same evening, user ask: "thin solid grey color lips up and
  // down the frieze bar"): 1px each side, drawn as OUTER shadows so the
  // slim band keeps its motif height (and mediaFit's HEADER_H its sum);
  // raised over the well so the lower one is never painted over
  position: relative;
  z-index: 1;
  box-shadow: 0 -1px 0 var(--flyout-lip), 0 1px 0 var(--flyout-lip);
}

// The one flexible track, and a SIZE CONTAINER so the faces can convert
// the well's real box into their budgets (`--media-max-h` for embeds; the
// postcard's own container queries measure the embed pane inside).
// The container draws NOTHING of its own — the thin padding is the only
// separation between a face and the window's rim.
.element-flyout__well {
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  display: flex;
  padding: 8px; // glass daylight round the face — `WELL_PAD` in utils/mediaFit (4 until 2026-11-15)
  container-type: size;
  // THE DOUBLE LIP (2026-11-15, user ask: "a border like the lip on the
  // friezebar to the dark glass container … as thick as the lip … like
  // double lip between the header and the glass"): 1px of glass under the
  // frieze's lower lip, then the glass's own 1px lip in the same grey.
  // Both count in mediaFit's `GLASS_LIP`.
  margin-top: 1px;
  border-top: 1px solid var(--flyout-lip);
}

// ⭐ THE HTML PAGE FILLS ITS WINDOW (2026-11-23, the in-built page displayer
// — EmbedFrame `kind: 'html'`). A card's media budget is the feed card's
// `--element-card-media` (60vh) less its chrome — sized for a card in a
// list, so a page opened as a window drew 290px tall over an empty pit. A
// page is a DOCUMENT with no ratio to keep, so here (only for a page — a
// picture or a player keeps the window mediaFit sized round it) the budget
// is the figure pit itself, a size container, less its 6px pads and the
// address line NodeContentViewer prints under the frame (24px) — the side
// viewer's own rule (SideElementView, 2026-11-02).
.element-flyout__well :deep(.element-card__pit--fit:has(.embed-frame__doc, .embed-frame__doc-wait)) {
  flex: 1 1 auto;
  container-type: size;
  --media-max-h: calc(100cqh - 12px - 24px);
}

// ── THE ELEMENT FACE: ONE CONTAINER FOR THE WHOLE CARD FAMILY (2026-11-15) ─
// Every element view — the postcard, the board, the eight X-Cards — stands
// in this one box: no padding of its own (the well's 8px of glass is the
// air), the CARD's own corner (`--flyout-face-r` = CardPanel's 8px) and a
// clip at it, so nothing inside ever squares off or pokes past. The card
// fills the window; its pit is the one scroller.
//
// THE FAMILY, CALM (user ask: "the board one has like a halo around the
// content and the post one has like weird glow and the corners of the
// content container are like blurred. we do not want halos or glow or
// blurred corners"). On the feed a card glows in its kind's accent on hover
// / open (`--card-glow`, 9–13px blooms) and lays a frosted veil with a 1px
// white inner rim over its coat (`::before`, `backdrop-filter: blur(2px)`).
// In a window the window IS the focus, so here: no box-shadow in any state,
// the resting grey-5 rim in every state, and the veil flat — no blur, no
// inner rim. Both family roots (`.element-card` and the post's
// `.post-square`) take it by name.
.element-flyout__card {
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
  display: flex;
  border-radius: var(--flyout-face-r);
  overflow: hidden;

  > :deep(*) { flex: 1 1 auto; min-width: 0; min-height: 0; }
  :deep(.feed-stream-pane) { flex: 1 1 auto; min-width: 0; }
  :deep(.element-card-host) { display: flex; flex-direction: column; }
  // the postcard sizes to its content on the feed; in a window it runs the
  // well's height like every X-Card (its pit is already the flex track)
  :deep(.feed-stream-pane.is-embed .post-square) { min-height: 100cqh; }

  :deep(.element-card),
  :deep(.element-card:hover),
  :deep(.element-card.is-open),
  :deep(.post-square),
  :deep(.post-square:hover),
  :deep(.post-square.is-expanded) {
    box-shadow: none;
    border-color: var(--grey-5, #bdbdbd);
    border-radius: var(--flyout-face-r);
    transition: none;
  }
  :deep(.element-card::before),
  :deep(.post-square::before) {
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
    border: none;
    border-radius: calc(var(--flyout-face-r) - 1px);
  }
}

// ── SKELETON FACE: the dense table's frame ───────────────────────────────
// The table keeps its own grey-3 coat — one step above the metal well,
// the raised-object rule the single-box era settled — and this wrapper
// owns the scroll.
.element-flyout__generic {
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
  overflow: auto;
  border-radius: 6px; // = the table's own corner — it fills the face

  :deep(.skel-table) { width: 100%; }
}

.element-flyout__loading {
  padding: 6px 0;
  color: var(--grey-4, #e0e0e0); // light ink — it sits on the dark glass
}

// The foot — the media window's ledge, whole: actions left, tally right,
// chrome coat and display face, `FOOT_H` in utils/mediaFit is what keeps
// the fit engine's arithmetic in step with this height.
.element-flyout__typing--readable { overflow-y: auto; padding-bottom: 6px; }
.element-flyout__typing {
  flex: 0 1 auto;
  min-height: 0;
  max-height: 45%;
  display: flex;
  flex-direction: column;
  padding: 6px 8px 0;
}

.element-flyout__comment {
  flex: 0 0 auto;
  max-height: 45%;
  overflow: auto;
  padding: 6px 8px 0;
}

// THE BASE (2026-11-16): the glass's 1px lip (`BASE_LIP` in utils/mediaFit)
// over the foot on the header's coat and inks. No frieze down here — the
// mirrored band was tried and removed the same day (user ask).
.element-flyout__base {
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  border-top: 1px solid var(--flyout-lip);
}

.element-flyout__foot {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 22px;
  padding: 0 8px 1px;
  background: var(--flyout-head); // solid — the header's coat
  color: var(--flyout-head-ink);
  font-family: var(--font-display);
  font-size: 0.58em;
  position: relative;
  z-index: 6; // over the S/SE/SW resize rims — votes beat resizes
  // ⭐ …but ONLY where a vote stands (2026-12-08, mobile-redesign T3 — "make
  // sure the handles actually work"): as a whole box at z 6 the foot buried
  // the s rim and both bottom corners under its full width, so no window —
  // free or docked — could be pulled taller or shorter by its foot. The box
  // lets the pointer through; its clusters take it back. The rims answer in
  // the foot's free middle and its side padding.
  pointer-events: none;
  > * { pointer-events: auto; }
}

.element-flyout__actions {
  display: flex;
  align-items: center;
  gap: 1px;
}

// the foot's inks are the header's since the base pass (light-on-glass
// until 2026-11-16): grey-8 at rest, grey-10 under the pointer
.element-flyout__act {
  color: var(--flyout-head-ink);
  width: 19px;
  height: 19px;

  &:hover { color: var(--flyout-head-ink-hover); }
  // A held pin is a STATE, not a hover.
  &.is-on,
  &.is-on:hover { color: var(--accent); }
}

// The hairline between "go there" and "act on it".
.element-flyout__act-rule {
  flex: 0 0 auto;
  width: 1px;
  height: 12px;
  margin: 0 4px;
  background: var(--grey-6, #9e9e9e); // a mid grey on the header's plate
}

.element-flyout__votes {
  display: flex;
  align-items: center;
  gap: 8px;
}

// FLAT, the way NodeMini writes a tally — until it is YOURS, and then the
// semantic green/red rides in the INK alone.
.element-flyout__vote {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 0 2px;
  border: none;
  background: transparent;
  color: var(--flyout-head-ink);
  font: inherit;
  letter-spacing: 0.04em;
  cursor: pointer;

  &:hover { color: var(--flyout-head-ink-hover); }
  &.is-up { color: var(--positive); }
  &.is-down { color: var(--negative); }
}

// The resize rims: invisible, cursor-only hit areas held INSIDE the box.
// 6px edge strips between 13px corner squares; z 5 floats them over the
// well, one step UNDER the bar's clusters (z 6).
.element-flyout__handle {
  position: absolute;
  z-index: 5;
  touch-action: none;

  &--n,
  &--s { left: 13px; right: 13px; height: 6px; cursor: ns-resize; }
  &--e,
  &--w { top: 13px; bottom: 13px; width: 6px; cursor: ew-resize; }
  &--n { top: 0; }
  &--s { bottom: 0; }
  &--e { right: 0; }
  &--w { left: 0; }

  &--nw,
  &--ne,
  &--sw,
  &--se { width: 13px; height: 13px; }
  &--nw { top: 0; left: 0; cursor: nwse-resize; }
  &--se { bottom: 0; right: 0; cursor: nwse-resize; }
  &--ne { top: 0; right: 0; cursor: nesw-resize; }
  &--sw { bottom: 0; left: 0; cursor: nesw-resize; }
}

// ── the skeleton cluster's versions popover (phase 4) ────────────────
.element-flyout__versions-host { position: relative; display: inline-flex; }
.element-flyout__versions {
  position: absolute;
  bottom: 100%;
  left: 0;
  z-index: 3;
  min-width: 200px;
  max-width: 320px;
  margin-bottom: 4px;
  padding: 6px;
  border: 1px solid var(--grey-6, #9e9e9e);
  border-radius: 6px;
  background: var(--grey-3, #eeeeee);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.2);
  font-size: 0.7em;
  color: var(--grey-9, #212121);
}
.element-flyout__versions-title {
  font-size: 0.85em;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  opacity: 0.7;
  margin-bottom: 3px;
}
.element-flyout__versions-line {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 2px 0;
  min-width: 0;
}
.element-flyout__versions-item {
  width: 100%;
  border: none;
  background: none;
  color: inherit;
  cursor: pointer;
  text-align: left;
  font: inherit;
  &:hover { color: var(--coral-deep, #c05a4e); }
}
.element-flyout__versions-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
</style>
