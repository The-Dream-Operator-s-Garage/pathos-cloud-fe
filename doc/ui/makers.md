# Creation docks: post maker, uploader, label maker, schema builder, editors

This pack covers `dashboard/src/components/maker`: the four creation windows that rise from the footer bar, the editor surface they share with comment panes, and the pickers and dialogs around them. Read it before changing how a post, a comment, an upload, a label or a schema is created from the dashboard.

A dock is a window opened by a footer button. Each dock has a Pinia store that holds its drafts and its open, minimized and maximized state. A minimized dock is drawn as a tab in the footer by the navigation bar; the dock component itself exists only while expanded.

## Files

| Path | Role |
|---|---|
| `dashboard/src/components/maker/MakerDock.vue` | The post maker window: tab strip of drafts around one `PostMakerSurface` |
| `dashboard/src/components/maker/PostMakerSurface.vue` | The post and comment editor: title, author, labels, body, references, draft grids, submit |
| `dashboard/src/components/maker/LabelMakerDock.vue` | The label maker window: browse the label tree and add, rename, move, suggest, fork or delete |
| `dashboard/src/components/maker/SchemaBuilderDock.vue` | The schema builder window: define a schema's keys, fork or extend one, or instantiate one |
| `dashboard/src/components/maker/DockHeader.vue` | The head of every creation window: lights, name, count and the search bar of what the window makes |
| `dashboard/src/components/maker/DockTabs.vue` | The tab row of the post maker and the capture window, with its fixed "+" |
| `dashboard/src/components/maker/MakerHeader.vue` | The title, then the author chip beside the label search, then the label box, with no captions; shared by the makers |
| `dashboard/src/components/maker/AuthorPicker.vue` | The chip naming who signs the new element, and its menu of identities with faces and organization seats |
| `dashboard/src/components/maker/LabelPicker.vue` | Pick one label from the user's leaf labels |
| `dashboard/src/components/maker/LabelBox.vue` | The moment line and the labels an element will carry, drawn by `labels/LabelBundleRail.vue`; the chosen ones can be removed |
| `dashboard/src/components/maker/RefBrowser.vue` | Search and browse elements to reference from a post body |
| `dashboard/src/components/maker/SlotRefPicker.vue` | Search one element to bind into a slot, optionally locked to a kind |
| `dashboard/src/components/maker/FileExplorer.vue` | Gallery or list of the user's uploads. No window mounts it |
| `dashboard/src/components/maker/DraftSkeletonGrid.vue` | A table drafted inside a post, minted as a skeleton once every key is set |
| `dashboard/src/components/maker/AccessTreeDialog.vue` | The review of what a new post makes public, shown before publishing |
| `dashboard/src/components/maker/ElementActions.vue` | The Edit and Fork buttons on a viewer page |
| `dashboard/src/components/maker/ElementMaker.vue` | The modal behind those buttons: make, edit or fork a label, node, post or skeleton |
| `dashboard/src/components/maker/ElementTabs.vue` | A tab row for content, versions, forks and comments with counts |

`MakerDock`, `LabelMakerDock` and `SchemaBuilderDock` are mounted once by `dashboard/src/layouts/MainLayout.vue`.

## Shared dock chrome

Every dock root is a `.dock-window` element with these hooks:

| Hook | Source | Purpose |
|---|---|---|
| `data-dock-key` | the dock's key in the windows store | Opts into head-bar dragging (`dashboard/src/utils/dockDrag.js`) |
| `windows.winDragStyle(key)` | windows store | Inline style carrying the drag offset |
| `windows.winSizeClass(key)` | windows store | Class carrying the resized state (`dashboard/src/utils/dockSize.js`) |
| `windows.zOf(key)` | windows store | Stacking order |
| `windows.trailShiftOf(key)` | windows store | Horizontal shift that keeps the window over its footer button |
| `windows.splitSideOf(key)` | windows store | Which half a split window takes (maker, uploader) |
| `data-obs` | literal, for example `dock.uploader` | Click id for the observability client |

Each dock's store exposes `close`, `minimize` and `toggleMaximize`, which the three traffic-light buttons call.

**`DockHeader.vue`** is the head of the six creation windows: the four here, capture (`dashboard/src/components/capture`) and bugs (`dashboard/src/components/bugs`). It is built like the side viewer's head: a 38px floor in the ink of the window's kind, and on it one cream bar.

| Prop | Meaning |
|---|---|
| `icon`, `title` | The window's name |
| `meta` | A short count or state; hidden when the window is 560px wide or less |
| `store` | The window's store |
| `obs` | The window's `data-obs` id; each light adds its own word |
| `closeTip` | The red light's tooltip |

The default slot takes the search bar (`dashboard/doc/ui/search.md`). The colours are two dials set on the window's root: `--dock-plate`, the ink, and `--dock-tone`, the kind's colour. The ink is the one the side viewer wears around the same kind (`ink` in `dashboard/src/utils/kinds.js`): indigo for posts, teal for uploads and capture, red for labels, the skeletons' brown for schemas. Bugs wears its own brown.

**`DockTabs.vue`** is the tab row of the post maker and the capture window. The tabs go in its default slot, one `.dock-tab` each, and scroll (the wheel runs them). The "+" stays on the window's right edge, cream on the window's ink, square, with a fine cream line 2px inside its edge, and the tabs pass behind it. The tabs are 21px tall (26px on a phone), in the display face, with a 2px ring on the selected one. Props: `active` (the selected tab's id; a change brings that tab into view), `newTip`, `obs`. Emits `new`. Its tones are `--dock-ink` and `--dock-rule-strong`. The other docks draw `.dock-tabs` themselves. Browser test: `dashboard/test/dock-tabs.mjs`.

Opening and closing a dock is recorded on the navigation trail with the codes in `DOCK_WINDOWS` (`dashboard/src/utils/navActions.js`).

## Post maker

**`MakerDock.vue`** emits `created`. It reads the maker store (`dashboard/src/stores/maker.js`): `load`, `addDraft`, `removeDraft`, `setActive`. Each draft is a tab. It renders one `PostMakerSurface` for the active draft.

**`PostMakerSurface.vue`**

| Prop | Type | Default | Meaning |
|---|---|---|---|
| `draftId` | String | null | The draft to edit; null means the store's active draft |
| `embed` | Boolean | false | Rendered inside a comment pane instead of the dock |

Emits `posted` with `{ created, parent }` and `close`.

The surface reads and writes the maker store's draft through `patchDraft`, so an embedded surface and the dock tab show the same work. A draft holds `title`, `content`, `labelIds`, `authorEntityId`, `references`, `grids`, an optional `parent` and the typing stream id.

The title: `draft.title` holds only what the author typed. While it is empty the field shows, and the post is sent with, `draftTitle(draft)` from the maker store: the first line of the body that has words of its own, without its markdown (`titleFromBody` in `dashboard/src/utils/bodyTitle.js`). A comment has no title.

Submit flow:

1. The body is built from the draft content plus a "References" section listing the draft's references.
2. A draft with a `parent` is a comment. It posts at once: a `node` parent through `nodeService.commentOnNode`, a `post`, `comment` or `skeleton` parent through `skeletonService.commentOn`, any other kind through `refService.commentOn` by address. A comment inherits its parent's audience on the server.
3. A draft without a parent is a post. `AccessTreeDialog` opens first; its `confirm` carries `{ public, publish }`, which is sent as `access` to `postService.create` together with `title`, `content`, `labelIds` and `authorEntityId`.
4. In a ghost session (`isGhostSession()`), the dialog is skipped and the post is created with `public: false` and nothing published.
5. On success the store's `notePosted` signal fires, the draft is removed, the act is recorded on the trail, and `posted` is emitted.

Typing trace: the body editor carries `data-typing-surface` (`POST` or `COMMENT`) and `data-typing-field`. Before the request the surface seals the editor's stream on the exact body through the typing recorder (`seal`), adds the recorder's `saveFields` to the payload, and calls `retire` with the saved ref after success.

**`AccessTreeDialog.vue`**

| Prop | Type | Default |
|---|---|---|
| `modelValue` | Boolean | false |
| `content` | String | `''` |
| `title` | String | `''` |
| `mode` | String | `'publish'` |

Emits `update:modelValue`, `confirm`, `cancel`. It calls `accessService.tree` with the body and draws every referenced element, recursing through referenced posts. The first row is the post itself; making it public turns on every branch the author owns. Elements owned by someone else show their status and take no toggle. The chat dock mounts the same dialog for shared references.

### The markdown editor

`components/editor/MarkdownEditor.vue` is the one editor of markdown, in two sizes that share a frame, a palette and their behaviour.

| Prop `size` | Layouts | Where |
|---|---|---|
| `small` | Write, Preview | `chat/ChatDock.vue`, `comments/CommentMaker.vue` |
| big (the default) | Live (the default), Raw; the choice is stored under `pathos_note_layout` | `PostMakerSurface`, `ElementMaker`, `capture/NotepadFace.vue`, `pages/NodeEditPage.vue`, `InPlaceEditor` |

- Live draws the document block by block through `MarkdownBody` and opens one block at a time as its source. Blocks are cut and joined by `splitBlocks` / `joinBlocks` (`utils/markdownBlocks.js`); the value emitted is always the whole markdown.
- `editor/RefControls.vue` sits on every reference in Live and Preview: mini, pill, remove. `editor/RefStrip.vue` lists the references of a plain field with the same controls. Both edit the i-th reference of the text, by `utils/pathosRefs.js`.
- `catcher` takes what `useLinkCatch` returned; the editor then draws `LinkCatchList` and hands it pastes. Parents call `insertText(text)` through a template ref.
- The coat is cream; rule, ink and the pressed control take the edited element's ink, or the window's `--dock-*` dials.
- Under 480px of its own width the big editor drops the layout words and the count, to keep one row. In the chat window on a phone with its keyboard open (`ChatDock.vue`, under 480px of height) the small one hides its bar, so the conversation keeps its room.
- It registers with the typing recorder (`registerTypingAdapter`), so every layout is one stream.

`components/editor/InPlaceEditor.vue` edits a post's or a note's body where it stands. Props `kind` (`posts` or `nodes`), `id`, `address`, `ownerId`; emits `saved({ content, node })` and `close`. It keeps a server draft while typing, Save publishes a version (`postService.saveContent`, or `nodeService.update` with `audience: 'same'`), Cancel discards after a confirm. On opening, `utils/lostRefs.js` takes out references whose element is gone; a failed request removes nothing.

**`RefBrowser.vue`** takes `references` (Array) and emits `update:references` and `invoke`. It searches through `refService.search` and resolves through `refService.summary` and `nodeService.getByPath`. Picking a row emits `invoke` with it; `PostMakerSurface` then adds the reference to the draft.

**`DraftSkeletonGrid.vue`**

| Prop | Type | Meaning |
|---|---|---|
| `grid` | Object, required | The draft table held in the maker store's `grids` |
| `titleHint` | String | Suggested name |

Emits `update:grid`, `minted`, `discard`. A key cell is empty until a label is picked for it. Nothing is created on the server until every key is set; then the grid calls `skeletonService.createTemplate`, `skeletonService.instantiateById` and, for a row-oriented table, `skeletonService.setAxis`, and emits `minted`.

## Uploads

Files, links and notes are made in the capture window ([chat-capture-identity.md](chat-capture-identity.md)).

**`FileExplorer.vue`** takes `refreshKey` (Number; bump it to reload) and emits `open` with the file row. It lists through `nodeService.listUploads` and offers a list and a gallery layout.

## Label maker

**`LabelMakerDock.vue`** has no props. It reads the label maker store (`dashboard/src/stores/labelMaker.js`), whose `selected` label drives the window, and resolves a label's ancestry through `labelService.getChain`.

| Mode | Act | Trail code |
|---|---|---|
| `child` | Create a label under the selected one | `LABEL_CREATE` |
| `sibling` | Create a label beside the selected one | `LABEL_CREATE` |
| `rename` | `labelService.update` with a new name | |
| `move` | Move the selected label under another | |
| `suggest` | `labelService.suggest`: propose a label to the tree's owner | `LABEL_SUGGEST` |
| `delete` | `labelService.remove` | `LABEL_DELETE` |

Forking a tree the user does not own records `LABEL_FORK`.

## Schema builder

**`SchemaBuilderDock.vue`** has no props. It reads the schema builder store (`dashboard/src/stores/schemaBuilder.js`); each draft is a tab with a `mode`:

| Draft mode | Shows |
|---|---|
| `start` | The list of existing schemas (`skeletonService.listTemplates`, with a search), each offering to instantiate it, fork it or extend it, and the entry to a blank schema |
| `define` | The schema's name and its keys |

Saving a `define` draft makes one of three calls:

| Draft state | Call | Trail code |
|---|---|---|
| `templateId` set (extending an owned schema) | `skeletonService.addSlots` | `SLOT_DECLARE` |
| `forkOf` set | `skeletonService.forkTemplate` | `SKELETON_FORK` |
| neither | `skeletonService.createTemplate` | `SKELETON_CREATE` |

Instantiating from the start list calls `skeletonService.instantiateById` with no initial values and records `INSTANTIATE`.

## Shared pickers

**`MakerHeader.vue`**

| Prop | Type | Default |
|---|---|---|
| `typeId` | Number | 1 |
| `canonicLabels` | Array | `[]` |
| `compact`, `dense` | Boolean | false |
| `initialAuthorId` | Number | null |
| `authorLocked` | Boolean | false; the chip shows the author and opens no menu |
| `initialLabels` | Array | `[]` |

Emits `update:authorEntityId`, `update:labelIds`, `update:userLabels`. It lays out `AuthorPicker`, `LabelPicker` and `LabelBox`. Its dials `--maker-field-h` (24px, 22px when `compact`) and `--maker-field-r` size every control in it, and the host window's `--maker-*` dials colour them.

| Component | Props | Emits | Data source |
|---|---|---|---|
| `AuthorPicker` | `modelValue` (Number), `locked` (Boolean) | `update:modelValue`, `options-loaded` (twice: names, then cards) | `authService.getAuthorables`, then again with `cards` for the faces and seats |
| `LabelPicker` | `excludeIds` (Array) | `picked` | `labelService.listLeaves` |
| `LabelBox` | `author`, `canonicLabels`, `userLabels` | `remove-label` | props, and `recoverAncestry` for each label's full chain |
| `SlotRefPicker` | `lockedKind` (String), `hint` | `pick` | `refService.search` |

`AuthorPicker` is also mounted by the comment maker. `LabelPicker` is also mounted by the skeleton table. `SlotRefPicker` is also mounted by the bug dock, the skeleton instance editor and the organization page.

## Viewer-page editors

**`ElementActions.vue`** is the Edit and Fork button pair on the label, skeleton and node pages.

| Prop | Type | Notes |
|---|---|---|
| `targetType` | String | `label`, `node`, `post` or `skeleton` |
| `sourceId` | Number, required | The element's row id |
| `sourceOwnerId` | Number | Compared with the acting identity to decide ownership |
| `sourceContent`, `sourceTitle`, `sourceName` | String | Seed values |
| `sourceTypeId` | Number | Default 1 |
| `sourceIsSystemLabel` | Boolean | A system label cannot be renamed |
| `hideFork` | Boolean | Hide the Fork button |

Emits `created`, `updated`, `forked`. An owner edits in place. A non-owner pressing Edit is offered a fork; a label has no fork path for a non-owner. For a skeleton it reads `skeletonService.walk` to tell a schema from an instance: a schema opens in the schema builder store, and a fork goes through `skeletonService.forkOf`.

**`ElementMaker.vue`** is the modal `ElementActions` opens. Props: `targetType` (as above), `mode` (`make`, `edit` or `fork`) and the same `source*` values. Emits `close`, `created`, `updated`, `forked`.

| Target and mode | What it does |
|---|---|
| label, make | `labelService.create` with a name and a parent found through `labelService.search` |
| label, edit | `labelService.update` |
| node or post, edit | Loads the element, then works on a draft: the service's `getDraft`, `saveDraft`, `discardDraft` and `promote`. `promote` publishes the draft as the new version and emits `updated` |
| skeleton, make | Posts a name to `POST /api/skeletons` through the shared client |
| any, fork | Shows the source read-only and confirms the fork |

The node and post editors carry `data-typing-surface`, `data-typing-field` and, when editing, `data-typing-editing` with the node's ref.

**`ElementTabs.vue`** takes `modelValue` (default `'content'`) and three counts (`versionCount`, `forkCount`, `commentCount`) and emits `update:modelValue`.

## Traps

- The maker store is the source of truth for a post draft. Do not keep draft text in component state: an embedded surface and the dock tab must stay in step, and a closed embed parks its draft as a footer tab.
- A new post always passes through `AccessTreeDialog` unless the session is a ghost. Calling `postService.create` directly skips the audience review.
- A comment's route depends on its parent's kind. Use the same three-way choice as the surface, or `submitComment` from `dashboard/src/utils/commentSubmit.js`.
- `labelIds` in the upload form is text containing a JSON array, not repeated fields.
- A draft grid creates nothing until every key has a label. Code that reads the post body must expect the grid's placeholder token to be replaced only at mint time.
- Every text field that should be traced needs `data-typing-surface` and `data-typing-field`; a field that edits an existing node also needs `data-typing-editing`.
