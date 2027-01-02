# Chat, capture and identity windows

This pack covers `dashboard/src/components/chat`, `dashboard/src/components/capture` and `dashboard/src/components/identity`: the chat window and its footer strip, the capture window (voice recorder, camera, notepad, files, links), and the identity window with its footer chip. Read it before changing a conversation surface, a quick capture, or anything the identity window hosts.

All three windows are docks: they share the chrome hooks listed in `dashboard/doc/ui/makers.md` (the `data-dock-key` attribute, `windows.winDragStyle`, `windows.zOf`, the three traffic-light actions on the dock's store).

## Files

| Path | Role |
|---|---|
| `dashboard/src/components/chat/ChatDock.vue` | The chat window: conversation list, feed, composer, consent gate |
| `dashboard/src/components/chat/ChatStrip.vue` | The footer's chat piece: recent conversations as faces with unread counts |
| `dashboard/src/components/chat/ChatContractBand.vue` | Who can read what in a conversation, derived from recorded access |
| `dashboard/src/components/chat/ConversationPicker.vue` | Dialog that shares an element into a chosen conversation |
| `dashboard/src/components/chat/MessageBubble.vue` | One message: its author, the message it answers, its body, its moment |
| `dashboard/src/components/chat/MessageMenu.vue` | The three-dot button beside a message and everything it opens |
| `dashboard/src/utils/messageRuns.js` | Which messages show their author |
| `dashboard/src/components/chat/PollCard.vue` | A poll inside a conversation: access request, label suggestion or approval |
| `dashboard/src/components/capture/CaptureDock.vue` | The capture window: one tab per capture, the face of its method, receipts, transcript offers, the menu of methods |
| `dashboard/src/components/capture/FileFace.vue` | Staged files and their upload |
| `dashboard/src/components/capture/LinkFace.vue` | One web address, looked up and added as a link node |
| `dashboard/src/components/capture/useTakeUrl.js` | The object URL of a tab's take, revoked when the take goes |
| `dashboard/src/components/capture/CameraFace.vue` | Take a photo or a video and upload it |
| `dashboard/src/components/capture/RecorderFace.vue` | Record a voice note and upload it |
| `dashboard/src/components/capture/NotepadFace.vue` | A private markdown notepad saved as versioned nodes |
| `dashboard/src/components/capture/TranscriptTray.vue` | Offer, wait for and show a transcript per voice take |
| `dashboard/src/components/capture/captureMedia.js` | Shared media helpers and the one upload function |
| `dashboard/src/components/identity/IdentityChip.vue` | The footer's left-end chip: avatar, name, role badges; opens the window |
| `dashboard/src/components/identity/LanguageSwitch.vue` | The interface's language: six tiles, one radio group; also on the sign-in page and in the footer's Settings panel (`dashboard/doc/ui/i18n.md`) |
| `dashboard/src/components/identity/AgentKeyWell.vue` | The person's own Anthropic API key, which pays for their translations |
| `dashboard/src/components/identity/IdentityDock.vue` | The identity window: profile, organizations, storage, delegations, keys, bag import, trash, sign out |

`ChatDock`, `CaptureDock` and `IdentityDock` are mounted once by `dashboard/src/layouts/MainLayout.vue`; `ChatStrip` and `IdentityChip` by the navigation bar.

## Chat

State lives in the chat store (`dashboard/src/stores/chat.js`): the conversation list (`loadChats`), the active conversation (`activeChatId`, `setActive`), drafts (`draftFor`, `setDraft`, `clearDraft`; each belongs to one seat in one conversation, key `<seat>:<chatId>`, so an identity never meets another's words), read marks (`markRead`) and the window state.

### `ChatDock.vue`

Look: a cyan window (`.dock-window--chat` in `dashboard/src/css/_components.scss`). The coat is `--chat-coat` with near-black cyan words (`--chat-ink`, `--chat-ink-mute`); the contacts column is the darker `--chat-side` with cream words, and the open conversation's row takes the coat's colour. White words do not read on the coat; use the two inks. Names, headings, hints and fields are in `--font-display`; message bodies keep the body face. Inside the window `--chat-tone-*` is re-pointed to cyan for the bubbles; outside it (the dashboard's agent row) the ramp stays grey. Anything laid on the coat needs an opaque floor of its own.

Size: it opens at 60% of the screen's height and its left, right and top edges resize it (`dashboard/src/utils/dockSize.js`). Under 560px of its own width the contacts column narrows first.

No props. The left column lists conversations and a search box that finds entities through `refService.search`; picking one calls `chatService.open` with that entity's id, which finds or creates the conversation.

The feed comes from `chatService.feed(chatId, limit, before, { mark })` as `{ chat, members, items, has_more, send_gate }`, oldest first. Earlier pages load above without moving the screen; `mergeFeed` in the chat store joins a refreshed page to the earlier ones. The reader is taken to the end only when already there; otherwise a "New messages" key appears. Every feed answer is checked against the conversation and the seat it was asked for (`here()`), so a late one never lands in another conversation. Items are drawn by kind:

| Item `kind` | Drawn as |
|---|---|
| `message` | `MessageBubble` |
| `poll` | `PollCard` |
| `org_invite` | `OrgInviteCard` (from `dashboard/src/components/organizations`) |

Consent gate: a member who has not yet answered sees Accept and Decline (`chatService.accept`, `chatService.decline`). The opener sees a waiting line while the feed's `pending_others` flag is set.

Sending: a text that holds a reference is first handed to `AccessTreeDialog` (from `dashboard/src/components/maker`) so the sender reviews which referenced elements the message shares; a text without one goes out at once. The dialog's confirm carries `publish`, the refs to share, and the message goes out with `chatService.send(chatId, body, shareRefs, typing)`. The fourth argument is the composer's typing stream from the typing recorder.

References: the button beside the composer opens a row with the kinds and the search family's `ElementSearchBar`. The composer also takes an element dropped on it (`application/x-pathos-ref`) and an address dropped or pasted as text. Each lands at the caret as a reference drawn as a mini viewer, with no label: a label would tell a private element's title to every member. A post is written as `skeletons/<hash>`, the only form the share tree can open.

An edited message says so beside its moment (`item.edited_at`, `chat.message.editedMark`); the time of the edit is its tooltip and stands in the menu. Reply and edit: the store's draft stays untouched while a message is edited and comes back afterwards; Escape cancels. An edit with unsaved words is not replaced by another Reply or Edit: it is saved or cancelled first. A reply goes out through the same `send` with a `parent`; an edit through `chatService.edit`. Both pass through `AccessTreeDialog` when the text holds a reference. Test hooks: `chat-composer`, `chat-about`, `chat-finder`, `chat-add-ref`, `chat-earlier`, `chat-new-below`, `chat-gate`, and `data-item` on every feed row.

While the reader is scrolled up (`readingEnd` in the store is false), refreshes ask with `mark: false` and leave the read mark where it is. The store remembers such conversations in `unseen`, and `ackRaised()`, which the bar calls when it raises the window, acknowledges every event except the `chat.message` events of those conversations. They are acknowledged once that seat reaches the end.

The composer stays closed until the server has stated the seat's own status.

Live updates: the dock listens to the events store. A new message in the active conversation re-reads the feed; `chat.read` and `chat.edited` events refresh it silently.

The composer carries the `data-typing-surface` attribute with value `CHAT`; the entity search box carries `SEARCH`.

### `ChatStrip.vue`

| Prop | Type | Default |
|---|---|---|
| `active` | Boolean | false (the chat window is open) |

Emits `toggle` (open or close the window) and `open-chat` with a conversation id. It shows the most recent conversations as avatars, each with a count chip (the open conversation shows none only while its reader is at the end), and the events store's `unreadCount` as a badge. It is one of the footer's draggable pieces (`dashboard/src/utils/trailSlider.js`).

### `ChatContractBand.vue`

| Prop | Type | Meaning |
|---|---|---|
| `chatId` | Number, required | The conversation |
| `refresh` | Number | Bump to re-read |

It reads `chatService.contract(chatId)` (`{ chat, members, shares }`) and draws one row per shared element with each member's actual readability. It also reads and sets attention consent (`chatService.attention`, `chatService.setAttention`): attention receipts are shown only while every member consents.

### `ConversationPicker.vue`

| Prop | Type |
|---|---|
| `modelValue` | Boolean |
| `shareRef` | String (the address to share) |

Emits `update:modelValue`. It lists conversations with `chatService.list`. Picking one appends an inline reference to that conversation's draft (`setDraft`), activates it and opens the chat window. Nothing is sent; the user reviews and sends from the composer. It is mounted by the feed, the card panel, the element window and the dashboard window.

### `MessageBubble.vue`

Shows the author (face and name, a link to the entity), a one-line quote of the message it answers, the body through `MarkdownBody`, and the moment as an underlined reference that opens the moment's window. Everything else is in `MessageMenu`.

| Prop | Meaning |
|---|---|
| `item` | A `message` item of the feed |
| `mine` | Draws it on the viewer's side |
| `showAuthor` | null shows everyone but the viewer |
| `menu` | Shows the three-dot button |
| `canReply`, `canEdit` | Offer the two acts; `canEdit` null follows `canReply` |
| `body`, `author`, `when` | Used instead of `item` where there is no feed item |

Emits `reply(item)`, `edit(item)` and `jump(parent)`. The row carries `data-message-id`. `item.parent` draws the quote; `{ locked: true }` draws a line saying the answered message cannot be seen.

`runHeads(items, { pair })` decides who shows a face: the first message of a run (same author, at most five minutes apart, a card ends it); in a conversation of two, once per person per day.

### `MessageMenu.vue`

Acts: reply, translate, pin, share, copy address, view skeleton, open in the side viewer, who can read this; for the author's own seat also edit and throw away. They are the post card's own actions (`useElementCard`, `usePin`, `useTrash`, `useTranslation`). Test hooks: `message-menu`, `message-act-<name>`, `message-access` (its `data-state` says what was found), `message-author`, `message-moment`, `message-quote`.

"Who can read this" gives the grant list to the owner alone; anyone else gets one line about their own reading.

- An act that opens a dialog runs after the menu's `hide`, with the focus back on the button; run earlier, the focus is lost when the dialog closes.
- The menu is teleported to the page's body, outside the chat window, so it copies the `--chat-tone-*` values from its button when it opens.
- A throw is learnt from `isThrown` and `trashEpoch`, never from the bubble: the list takes the bubble away before it could emit.

### `PollCard.vue`

| Prop | Type | Meaning |
|---|---|---|
| `item` | Object, required | The poll item from a feed |
| `viewerIds` | Array | Ids of the identities the viewer may act as |
| `allowReverse` | Boolean | Offer the decider a reversal of a granted access poll |

Emits `voted`, `modify`, `applied`.

The card serves three kinds: an access poll, a label suggestion and an approval. Only the decider (the target's owner) gets Yes and No while the poll is pending (`pollService.vote`); everyone else sees the question and its status. A granted access poll can be reversed with `pollService.reverse` when `allowReverse` is set. An approved poll that carries a transformation offers `transformationService.apply` and `transformationService.decline`, then emits `applied`. It is also mounted by the dashboard's agent row and the entity polls list.

## Capture

One window holds every way of capturing. Each tab has one method, and every door opens a tab: the inner buttons of the footer's `CaptureChip`, the menu along the window's floor, the "+" of the tab row (the method in front).

State lives in the capture store (`dashboard/src/stores/capture.js`). `CAPTURE_METHODS` lists `recorder`, `camera`, `notepad`, `file` and `link`; `METHOD_ICONS` gives each its icon. A tab carries `id`, `method`, `authorEntityId`, `labelIds`, `labels`, `seed`, `note`, `url`, `staged`, `take`, `recording` and `busy`. Work in course lives in the tab, never in the face, so it survives a change of tab and a minimized window. A reload keeps notes with text and typed addresses; files and takes are bytes in memory and end with the page.

### `CaptureDock.vue`

No props. Emits `created` with the new nodes. From top to bottom it draws the head with its node search, the tab row (each tab wears its method's icon and the name of what it holds), the label-suggestion and transcript trays, `MakerHeader` (author and labels of the tab), the face, a row of receipts and the menu of the five methods.

A face is mounted the first time its tab is shown and stays mounted, hidden, until the window closes or parks. Props of every face: `tab` (the store's own object), `active` (its tab is in front and the window is up) and `report(nodes, icon, labeling)`. `report` is a function rather than an event because a note's last version arrives after its face is gone. The dock then:

1. pushes a receipt per node;
2. when `labeling` is true, hands the nodes to the label-suggestions store to track suggestions;
3. for a voice take (icon `mic`), calls the transcripts store's `offer`;
4. emits `created` with the nodes that had no receipt yet.

Closing a tab asks first when something would be lost: a take, staged files, a typed address, or an unsaved note whose face was never mounted. A mounted note saves itself on the way out. Closing the last tab closes the window; closing the window drops the empty tabs and keeps the rest.

On a phone the menu shows icons only. In a window narrower than 560px its words are hidden too.

### `captureMedia.js`

| Export | Contract |
|---|---|
| `VIDEO_TYPES`, `AUDIO_TYPES` | Candidate recording MIME types, in order of preference |
| `pickMimeType(candidates)` | The first type the browser's recorder supports |
| `extForMime(mime)` | A file extension for a MIME type |
| `stamp()` | A timestamp string for file names |
| `fmtClock(ms)`, `fmtBytes(n)` | Formatting |
| `stopStream(stream)` | Stop every track of a media stream |
| `mediaErrorText(e, device)` | A sentence for a permission or device error |
| `UPLOAD_CAP` | 25 MB, the size limit checked before upload |
| `appendOwner(fd, tab)` | Put the tab's author and labels on an upload form |
| `uploadCapture(blob, name, capture, { tab, typing })` | Upload one captured blob; resolves the API's answer or `{ success: false, error: { code, message } }`. Never throws |

`uploadCapture` builds a multipart form with `files`, `labelIds` and `authorEntityId` from the tab, `capture` (`camera`, `recorder` or `notepad`) and, when given, `typing`, and sends it through `nodeService.upload`. What it creates is private until shared. The bug dock uses the same function, without a tab, for its screenshots.

### The five faces

| Face | Device access | What it sends | Trail code |
|---|---|---|---|
| `CameraFace` | Camera with microphone, falling back to camera only | `uploadCapture(blob, name, 'camera')` | `CAPTURE_PHOTO` or `CAPTURE_VIDEO` |
| `RecorderFace` | Microphone | `uploadCapture(blob, name, 'recorder')` | `CAPTURE_AUDIO` |
| `NotepadFace` | None | See below | `CREATE_NOTE`, `VERSION_NOTE`, `NOTE_TO_POST` |
| `FileFace` | None | `nodeService.upload` with every staged file | By the kind of file (`uploadCodeFor`) |
| `LinkFace` | None | `nodeService.create` with the address | `CREATE_LINK` |

`CameraFace` and `RecorderFace` move through live, review and saving states: a take is reviewed before it is kept, and discarding it uploads nothing. A photo is a frame drawn from the live preview; a clip and a voice note come from the browser's media recorder. The device is open only while its tab is in front, except that a running recording goes on behind another tab.

`FileFace` stages files by drop or browse, refuses one over `UPLOAD_CAP`, and keeps the ones the server refused staged with their reason. `LinkFace` reads one address (`example.com/x` is taken as https), asks `embedService.resolve` what it is and `nodeService.lookupLink` whether the author already holds it, and then offers that node instead of a second one.

`NotepadFace` holds a title and a markdown body.

- The first save uploads the text as a file with `uploadCapture(…, 'notepad', …)`, which creates the note's node.
- The note keeps the author of its first save (`note.ownerId`): every later call names it in `authorEntityId`, and the header's author chip is locked and shows it.
- Later saves of the same note call `nodeService.update` with the new content and file name, which adds a version.
- While typing, the body is kept as a server draft with `nodeService.saveDraft`; reopening a note reads `nodeService.getDraft`.
- The labels chosen later than the first save are put on the node then, and on each new version.
- Post hands the text, its references, author and labels to a fresh draft of the post maker. The body is written in the big `MarkdownEditor` (`dashboard/doc/ui/makers.md` § The markdown editor).
- Opening a note that another tab holds brings that tab forward.
- The grid of earlier notes comes from `nodeService.listUploads` with `mine`, so it holds the notes of every identity this seat may read; a note's history from `nodeService.getVersions`.
- The body carries `data-typing-surface`, `data-typing-field` and, for an existing note, `data-typing-editing`; the stream is sealed on the exact text before each save.

### `TranscriptTray.vue`

| Prop | Type | Meaning |
|---|---|---|
| `nodeIds` | Array or null | Limit the tray to these nodes; null shows all |

It reads the transcripts store (`entriesFor`, `accept`, `decline`). Each voice take gets a row: an offer with yes and no, then a waiting state, then the transcript's own node chip. Nothing is requested from the transcriber until the user accepts.

## Identity

State lives in the identity store (`dashboard/src/stores/identity.js`) and the auth store.

### `IdentityChip.vue`

No props. It shows the acting identity's avatar and name and the role badges the user chose to show (`roleBadgeGlyph`, `roleBadgeTitle` from `dashboard/src/utils/roleBadges.js`), and toggles the identity window. In a ghost session it carries the `data-ghost` attribute and shows the guest face.

### `IdentityDock.vue`

No props. It is a grey window (`dashboard/doc/ui/shell.md` § The grey windows). It has two faces.

**Ghost face** (a free-trial guest):

| Section | Component |
|---|---|
| The trial's budget | `BudgetMeter` |
| Keep the visit with Google | `GoogleKeep` |
| Keep what I made (shown once the guest has made something) | A button that opens the farewell banner |
| Bring back a saved bag (shown only for a guest kept with Google) | `PackageImport` |
| The interface's language | `LanguageSwitch` |
| Sign in or join | `AuthForm` with `head` false |

**Signed-in face**:

| Section | Content | Store actions or component |
|---|---|---|
| Profile | Avatar, name, the acting organization and role title, sign out | auth store, `auth.logout` |
| Language | The interface's language | `LanguageSwitch` |
| Identities and organizations | Switch to another identity or an organization mask | `auth.switchIdentity`, `identity.organizations` |
| Storage | Linked storage backend, sync, usage, then `StorageMode`, `StorageTier` and, when the API reports root packages, `RootPackage` | `loadStorage`, `linkGoogle`, `unlinkGoogle`, `syncStorage` |
| Delegations | Given and received delegations | `loadDelegations`, `revokeDelegation` |
| Keys | Capability keys: list, mint, set pin scope, revoke. A new key's token is shown once. The Translate and Studio agent keys are each offered only when the API says they would reach their agents | `loadKeys`, `newChromeKey`, `newPublishKey`, `newTranslateKey`, `newAskKey`, `setKeyPins`, `revokeKey` |
| Anthropic API key (`AgentKeyWell`) | Save, last four characters, state, monthly limit and spending, delete. Drawn when a key is saved or the server takes keys; never for a ghost | `agentKey.service.js` |
| Bag import | `PackageImport` | |
| Trash | `TrashPanel` | |
| Badges | Role badges per organization, each with a show switch | `badges`, `toggleBadge` |

The child components of `dashboard/src/components/trial`, `dashboard/src/components/storage` and `dashboard/src/components/trash` are described in `dashboard/doc/ui/trial-storage-orgs.md`. Several of them are mounted only while `identity.isOpen` is true, so they read fresh data each time the window opens.

The window opens on its own when the API refuses a write for storage (`raiseStorageWall` in `dashboard/src/utils/storageWall.js`).

## Traps

- A chat message's shared refs are a grant. Never send with `chatService.send` without passing the composer text through `AccessTreeDialog` first, or referenced elements stay unreadable to the other members.
- `ConversationPicker` only writes a draft. Code that expects the share to be sent must wait for the user.
- `AgentKeyWell` reads the key from its password input at the moment of saving and empties the input. Never bind that input to state, never keep a save error (it holds the request), and keep `data-typing="off"` on the well.
- Feed items are not all messages. A new item kind needs a branch in `ChatDock` (and in the agent row if it can appear there).
- `uploadCapture` returns a failure object instead of throwing; check `success`.
- A blob over `UPLOAD_CAP` is refused in the browser before any request.
- The notepad's first save and later saves use different calls. Code that adds a field to one must add it to the other.
- A new key's token exists only in the mint answer. The window cannot show it again after it is dismissed.
- Components inside the identity window must tolerate both faces: a ghost has no organizations, keys, delegations or trash.
