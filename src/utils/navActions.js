// THE ACTION REGISTRY — every event that can land on a trail item's SUB-STACK.
//
// The navigation trail (stores/navigation.js § trail) is a ledger of PLACES.
// This module is the vocabulary of what you DID in each of them: one entry
// per action code, carrying what the stack bar needs to draw it: a Material
// `icon` and the `group` that tints it. Its human line is the catalog's,
// `common.navActions.act.<CODE>` (`actionLabel` for the eye, `actionName` for
// the server).
//
// ONE SOURCE OF TRUTH, deliberately. Before this file the vocabulary was
// six string literals scattered across five components ('VOTE_UP' in three
// places, 'PIN' in two) with no list of what was legal and no icon for any
// of them; the API's `event_type` is VARCHAR(32) and accepted every typo.
// A code that is not declared here still records (the column is free-form —
// never make it an ENUM), but it draws as the neutral fallback, which is the
// visible signal that a call site invented a name.
//
// ⚠ THE API KNOWS ONLY ONE THING about this list: which codes are the
// NAVIGATION spine (NAV_CODES below). `api/services/navService.js` folds an
// event into a trail STOP when its type is in that set and into the current
// stop's SUB-STACK otherwise — so adding an action code here needs no server
// change at all, and no keep-in-step witness. Keep it that way: the moment
// the server needs a per-code table, it needs a witness too.

import { t } from 'src/i18n'
import { SOURCE } from 'src/i18n/languages'

// ── The groups ────────────────────────────────────────────────
// A group is the action's VOICE, not its subject. It answers "what kind of
// mark did the user leave", which is what the sub-stack line is reporting:
//   nav      moved through the platform (the spine — these BECOME stops)
//   window   opened/parked/closed a floating viewer
//   author   put new content on the chain
//   judge    scored, voted, or withdrew a judgement
//   curate   filed, pinned, labelled — arrangement, not content
//   build    schema and slot work
//   social   access, chat, orgs, money
// The labels are names for the reader of this file: nothing draws them.
export const ACTION_GROUPS = {
  nav: { label: 'Navigation', icon: 'explore' }, // i18n-ok
  window: { label: 'Windows', icon: 'web_asset' }, // i18n-ok
  author: { label: 'Authoring', icon: 'edit_note' }, // i18n-ok
  judge: { label: 'Judgement', icon: 'thumbs_up_down' }, // i18n-ok
  curate: { label: 'Curation', icon: 'push_pin' }, // i18n-ok
  build: { label: 'Structure', icon: 'schema' }, // i18n-ok
  social: { label: 'Social', icon: 'group' } // i18n-ok
}

// ── The registry ──────────────────────────────────────────────
// The line is written as a COMPLETED ACT in the past tense ("Commented",
// "Pinned"): the sub-stack line reads as a log entry under the item's
// title, never as a button. Keep them one or two words — the wide tile
// gives this line ~150px at 9px and ellipsizes past it.
export const ACTIONS = {
  // ── nav: the spine. These fold into trail STOPS, not sub-items;
  // they are declared so the expanded panel can letter them too.
  VISIT: { icon: 'east', group: 'nav' },
  BACK: { icon: 'west', group: 'nav' },
  FORWARD: { icon: 'east', group: 'nav' },
  CHECKPOINT: { icon: 'flag', group: 'nav' },
  CHECKPOINT_BACK: { icon: 'first_page', group: 'nav' },
  CHECKPOINT_FORWARD: { icon: 'last_page', group: 'nav' },
  // INTERACT predates this registry (navService.saveState mints it when a
  // viewer reports an interaction). It stays an ACTION, not a stop.
  INTERACT: { icon: 'touch_app', group: 'nav' },

  // ── window: the flyout family (stores/flyoutViewers.js). OPEN_WINDOW is
  // the one action that ALSO opens a trail stop — visiting an element in a
  // floating window is a visit, which is the whole point of tracking it.
  OPEN_WINDOW: { icon: 'open_in_new', group: 'window' },
  MINIMIZE_WINDOW: { icon: 'minimize', group: 'window' },
  RESTORE_WINDOW: { icon: 'open_in_full', group: 'window' },
  MAXIMIZE_WINDOW: { icon: 'crop_free', group: 'window' },
  CLOSE_WINDOW: { icon: 'close', group: 'window' },
  SWITCH_VIEW: { icon: 'swap_horiz', group: 'window' },
  // ── the CREATION WINDOWS (2026-09-06 PM, user ask: "adding to the event
  // track the opening of the uploads/skeletons/labels/posts windows"). One
  // open + one close code PER DOCK rather than a generic OPEN_DOCK with the
  // dock in the target label: the wide tile letters the CODE's label alone,
  // and "Opened uploader" is the line the ask wants read there. Recorded by
  // the four dock stores' open()/close() (every door — nav bar, note→post
  // hand-off, a viewer's "edit this label" — goes through them). Minimize /
  // restore are NOT recorded for docks: a parked dock is still open, and
  // the minitab already says so. The DOCK_WINDOWS map below ties each dock
  // key to its pair + the NAV_WINDOW leaf the API binds as the act's TARGET.
  OPEN_MAKER: { icon: 'edit_note', group: 'window' },
  CLOSE_MAKER: { icon: 'edit_note', group: 'window' },
  OPEN_UPLOADER: { icon: 'upload_file', group: 'window' },
  CLOSE_UPLOADER: { icon: 'upload_file', group: 'window' },
  OPEN_BUILDER: { icon: 'schema', group: 'window' },
  CLOSE_BUILDER: { icon: 'schema', group: 'window' },
  OPEN_LABELS: { icon: 'label', group: 'window' },
  CLOSE_LABELS: { icon: 'label', group: 'window' },
  // The capture window: every method in one dock; its NAV_WINDOW leaf is
  // CAPTURE. (OPEN_UPLOADER / CLOSE_UPLOADER name the uploads window it took
  // in: acts already on the record.)
  OPEN_CAPTURE: { icon: 'adjust', group: 'window' },
  CLOSE_CAPTURE: { icon: 'adjust', group: 'window' },
  // The bug dock (2026-11-02) — the footer's roach chip; leaf BUGS.
  OPEN_BUGS: { icon: 'bug_report', group: 'window' },
  CLOSE_BUGS: { icon: 'bug_report', group: 'window' },
  FILE_BUG: { icon: 'bug_report', group: 'author' },

  // ── author
  CREATE_POST: { icon: 'edit_note', group: 'author' },
  CREATE_NODE: { icon: 'adjust', group: 'author' },
  COMMENT: { icon: 'chat_bubble', group: 'author' },
  FORK: { icon: 'call_split', group: 'author' },
  EDIT: { icon: 'edit', group: 'author' },
  SAVE_DRAFT: { icon: 'save', group: 'author' },
  DISCARD_DRAFT: { icon: 'delete_sweep', group: 'author' },
  PROMOTE: { icon: 'publish', group: 'author' },
  UPLOAD: { icon: 'upload_file', group: 'author' },
  // The uploader's acts by WHAT went up (2026-09-06 PM — the ask's own
  // example was "uploaded an image"): `uploadCodeFor(files)` picks one by
  // the batch's media kind, UPLOAD staying the mixed-batch / other-kind
  // fallback. CREATE_NOTE is the note section (a .md node), CREATE_LINK the
  // link section, NOTE_TO_POST the note's hand-off into a maker draft.
  UPLOAD_IMAGE: { icon: 'image', group: 'author' },
  UPLOAD_VIDEO: { icon: 'movie', group: 'author' },
  UPLOAD_AUDIO: { icon: 'audiotrack', group: 'author' },
  UPLOAD_DOC: { icon: 'description', group: 'author' },
  CREATE_NOTE: { icon: 'sticky_note_2', group: 'author' },
  CREATE_LINK: { icon: 'link', group: 'author' },
  // THE CAPTURE WINDOW'S ACTS (2026-10-11): what was taken on the spot —
  // a photo or a clip off the camera face, a voice note off the recorder;
  // CREATE_NOTE is reused for the notepad's origin and VERSION_NOTE names
  // each version the notepad mints when a note is left or saved.
  CAPTURE_PHOTO: { icon: 'photo_camera', group: 'author' },
  CAPTURE_VIDEO: { icon: 'videocam', group: 'author' },
  CAPTURE_AUDIO: { icon: 'mic', group: 'author' },
  VERSION_NOTE: { icon: 'history', group: 'author' },
  NOTE_TO_POST: { icon: 'move_up', group: 'author' },
  // The link section's Post plate (2026-09-28): the link is minted AND
  // handed to the maker as a draft that shows it as its player.
  LINK_TO_POST: { icon: 'move_up', group: 'author' },
  // The post maker's own: a fresh tab, a grid drafted into the body (the
  // ⟪skeleton⟫ token — it mints as SKELETON_CREATE once its keys are set).
  NEW_DRAFT: { icon: 'post_add', group: 'author' },
  SKELETON_DRAFT: { icon: 'grid_on', group: 'author' },
  ATTACH: { icon: 'attach_file', group: 'author' },
  DELETE: { icon: 'delete', group: 'author' },

  // ── judge
  VOTE_UP: { icon: 'thumb_up', group: 'judge' },
  VOTE_DOWN: { icon: 'thumb_down', group: 'judge' },
  UNVOTE: { icon: 'thumbs_up_down', group: 'judge' },
  POLL_VOTE: { icon: 'how_to_vote', group: 'judge' },
  POLL_REVERSE: { icon: 'undo', group: 'judge' },
  CLAIM: { icon: 'gavel', group: 'judge' },
  CLAIM_VOTE: { icon: 'gavel', group: 'judge' },
  CLAIM_RETRACT: { icon: 'undo', group: 'judge' },

  // ── curate
  PIN: { icon: 'push_pin', group: 'curate' },
  UNPIN: { icon: 'remove', group: 'curate' },
  LABEL_ATTACH: { icon: 'label', group: 'curate' },
  LABEL_CREATE: { icon: 'new_label', group: 'curate' },
  LABEL_FORK: { icon: 'fork_right', group: 'curate' },
  LABEL_SUGGEST: { icon: 'lightbulb', group: 'curate' },
  LABEL_DELETE: { icon: 'delete', group: 'curate' },
  // The label maker's two remaining verbs (2026-09-06 PM).
  LABEL_RENAME: { icon: 'drive_file_rename_outline', group: 'curate' },
  LABEL_MOVE: { icon: 'low_priority', group: 'curate' },
  DASHBOARD_ADD: { icon: 'dashboard_customize', group: 'curate' },
  DASHBOARD_REMOVE: { icon: 'dashboard', group: 'curate' },

  // ── build
  SKELETON_CREATE: { icon: 'schema', group: 'build' },
  SKELETON_FORK: { icon: 'fork_right', group: 'build' },
  INSTANTIATE: { icon: 'content_copy', group: 'build' },
  SLOT_SET: { icon: 'input', group: 'build' },
  SLOT_CLEAR: { icon: 'backspace', group: 'build' },
  SLOT_DECLARE: { icon: 'playlist_add', group: 'build' },
  AXIS_SET: { icon: 'swap_vert', group: 'build' },
  ORDER_SET: { icon: 'sort', group: 'build' },
  SNAPSHOT: { icon: 'photo_camera', group: 'build' },
  LOCK: { icon: 'lock', group: 'build' },
  UNLOCK: { icon: 'lock_open', group: 'build' },

  // ── social
  GRANT: { icon: 'key', group: 'social' },
  REVOKE: { icon: 'key_off', group: 'social' },
  PUBLISH: { icon: 'public', group: 'social' },
  REQUEST_ACCESS: { icon: 'pan_tool', group: 'social' },
  CHAT_START: { icon: 'forum', group: 'social' },
  CHAT_SEND: { icon: 'send', group: 'social' },
  ORG_CREATE: { icon: 'domain_add', group: 'social' },
  ORG_INVITE: { icon: 'person_add', group: 'social' },
  ORG_JOIN: { icon: 'groups', group: 'social' },
  TRANSFER: { icon: 'paid', group: 'social' },
  IDENTITY_SWITCH: { icon: 'switch_account', group: 'social' }
}

// The NAVIGATION spine — the codes that BECOME a trail stop instead of
// landing in one's sub-stack. Mirrors `NAV_CODES` in api/services/navService.js;
// this is the ONE fact the two sides share (see the header note).
export const NAV_CODES = new Set([
  'VISIT', 'BACK', 'FORWARD', 'CHECKPOINT_BACK', 'CHECKPOINT_FORWARD'
])

const FALLBACK = { icon: 'bolt', group: 'nav' }

// The one lookup every surface uses. An undeclared code returns the neutral
// fallback rather than throwing — a stack bar must never be the thing that
// breaks because someone shipped a new verb.
export function actionMeta (code) {
  return ACTIONS[code] || FALLBACK
}

const labelKey = (code) => `common.navActions.act.${ACTIONS[code] ? code : 'other'}`
// The act's line for the eye, in the reader's language.
export const actionLabel = (code) => t(labelKey(code))
// The same line in English, whatever the reader's language: the API names the
// act's skeleton after it.
export const actionName = (code) => t(labelKey(code), {}, { locale: SOURCE })
export const actionIcon = (code) => actionMeta(code).icon
export const actionGroup = (code) => actionMeta(code).group

// True when the code is the navigation spine (a stop, not a sub-item).
export const isNavCode = (code) => NAV_CODES.has(code)

// ── THE CREATION WINDOWS (2026-09-06 PM) ────────────────────────────
// Dock store key → its open/close codes, the name the server records (English,
// never drawn), and the
// PATHCHAIN > NAV_WINDOW leaf the API binds as the act's TARGET (a window
// is not an element; its leaf is). `navStore.recordDock(key, 'open'|'close')`
// is the one call site shape; the four dock stores use it.
export const DOCK_WINDOWS = {
  maker: { open: 'OPEN_MAKER', close: 'CLOSE_MAKER', label: 'Post maker', leaf: 'MAKER' }, // i18n-ok
  uploader: { open: 'OPEN_UPLOADER', close: 'CLOSE_UPLOADER', label: 'Uploader', leaf: 'UPLOADER' }, // i18n-ok
  schemaBuilder: { open: 'OPEN_BUILDER', close: 'CLOSE_BUILDER', label: 'Schema builder', leaf: 'SKELETON_BUILDER' }, // i18n-ok
  labelMaker: { open: 'OPEN_LABELS', close: 'CLOSE_LABELS', label: 'Label maker', leaf: 'LABEL_MAKER' }, // i18n-ok
  // 2026-10-11 — the fifth: NAV_WINDOW > CAPTURE is minted lazily by the
  // API like every NAV_* leaf (navSkeletonService._ensureSystemLeaf), so
  // no seed change was needed for the stop story to name it.
  capture: { open: 'OPEN_CAPTURE', close: 'CLOSE_CAPTURE', label: 'Capture', leaf: 'CAPTURE' }, // i18n-ok
  // 2026-11-02 — the sixth: the bug dock, NAV_WINDOW > BUGS (lazy, like CAPTURE).
  bugs: { open: 'OPEN_BUGS', close: 'CLOSE_BUGS', label: 'Bug dock', leaf: 'BUGS' } // i18n-ok
}

// The uploader's verb for a batch of files (File objects or { type } /
// { file: { mime } } rows): one media kind across the batch names it;
// a mixed batch or an unknown kind falls back to UPLOAD.
export function uploadCodeFor (files) {
  const list = Array.isArray(files) ? files : [files]
  const kinds = new Set(list.map(f => {
    const mime = String(f?.type || f?.mime || f?.file?.mime || f?.file?.type || '').toLowerCase()
    if (mime.startsWith('image/')) return 'UPLOAD_IMAGE'
    if (mime.startsWith('video/')) return 'UPLOAD_VIDEO'
    if (mime.startsWith('audio/')) return 'UPLOAD_AUDIO'
    if (mime === 'application/pdf' || mime.startsWith('text/') || mime.includes('document') || mime.includes('markdown')) return 'UPLOAD_DOC'
    return 'UPLOAD'
  }))
  return kinds.size === 1 ? [...kinds][0] : 'UPLOAD'
}
