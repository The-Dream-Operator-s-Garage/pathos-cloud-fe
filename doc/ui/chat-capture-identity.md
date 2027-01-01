# Chat, capture and identity windows

This pack covers `dashboard/src/components/chat`, `dashboard/src/components/capture` and `dashboard/src/components/identity`: the chat window and its footer strip, the capture window (camera, voice recorder, notepad), and the identity window with its footer chip. Read it before changing a conversation surface, a quick capture, or anything the identity window hosts.

All three windows are docks: they share the chrome hooks listed in `dashboard/doc/ui/makers.md` (the `data-dock-key` attribute, `windows.winDragStyle`, `windows.zOf`, the three traffic-light actions on the dock's store).

## Files

| Path | Role |
|---|---|
| `dashboard/src/components/chat/ChatDock.vue` | The chat window: conversation list, feed, composer, consent gate |
| `dashboard/src/components/chat/ChatStrip.vue` | The footer's chat piece: recent conversations as faces with unread counts |
| `dashboard/src/components/chat/ChatContractBand.vue` | Who can read what in a conversation, derived from recorded access |
| `dashboard/src/components/chat/ConversationPicker.vue` | Dialog that shares an element into a chosen conversation |
| `dashboard/src/components/chat/MessageBubble.vue` | One message, body rendered as markdown |
| `dashboard/src/components/chat/PollCard.vue` | A poll inside a conversation: access request, label suggestion or approval |
| `dashboard/src/components/capture/CaptureDock.vue` | The capture window: mode tabs, the active face, receipts, transcript offers |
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

State lives in the chat store (`dashboard/src/stores/chat.js`): the conversation list (`loadChats`), the active conversation (`activeChatId`, `setActive`), per-conversation drafts (`draftFor`, `setDraft`, `clearDraft`), read marks (`markRead`) and the window state.

### `ChatDock.vue`

Look: a cyan window (`.dock-window--chat` in `dashboard/src/css/_components.scss`). The coat is `--chat-coat` with near-black cyan words (`--chat-ink`, `--chat-ink-mute`); the contacts column is the darker `--chat-side` with cream words, and the open conversation's row takes the coat's colour. White words do not read on the coat; use the two inks. Names, headings, hints and fields are in `--font-display`; message bodies keep the body face. Inside the window `--chat-tone-*` is re-pointed to cyan for the bubbles; outside it (the dashboard's agent row) the ramp stays grey. Anything laid on the coat needs an opaque floor of its own.

Size: it opens at 60% of the screen's height and its left, right and top edges resize it (`dashboard/src/utils/dockSize.js`). Under 560px of its own width the contacts column narrows first.

No props. The left column lists conversations and a search box that finds entities through `refService.search`; picking one calls `chatService.open` with that entity's id, which finds or creates the conversation.

The feed comes from `chatService.feed(chatId)` as `{ chat, members, items }`, oldest first. Items are drawn by kind:

| Item `kind` | Drawn as |
|---|---|
| `message` | `MessageBubble` |
| `poll` | `PollCard` |
| `org_invite` | `OrgInviteCard` (from `dashboard/src/components/organizations`) |

Consent gate: a member who has not yet answered sees Accept and Decline (`chatService.accept`, `chatService.decline`). The opener sees a waiting line while the feed's `pending_others` flag is set.

Sending: the composer's text is first handed to `AccessTreeDialog` (from `dashboard/src/components/maker`) so the sender reviews which referenced elements the message shares. The dialog's confirm carries `publish`, the refs to share, and the message goes out with `chatService.send(chatId, body, shareRefs, typing)`. The fourth argument is the composer's typing stream from the typing recorder.

Live updates: the dock listens to the events store. A new message in the active conversation re-reads the feed; a `chat.read` event updates read state.

The composer carries the `data-typing-surface` attribute with value `CHAT`; the entity search box carries `SEARCH`.

### `ChatStrip.vue`

| Prop | Type | Default |
|---|---|---|
| `active` | Boolean | false (the chat window is open) |

Emits `toggle` (open or close the window) and `open-chat` with a conversation id. It shows the most recent conversations as avatars, each with a count chip, and the events store's `unreadCount` as a badge. It is one of the footer's draggable pieces (`dashboard/src/utils/trailSlider.js`).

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

Props: `body` (String), `author` (Object), `mine` (Boolean), `when` (Object). No emits. The viewer's own messages sit on the right. The body is a full markdown surface, so inline references render as minis and locked references as locked chips.

### `PollCard.vue`

| Prop | Type | Meaning |
|---|---|---|
| `item` | Object, required | The poll item from a feed |
| `viewerIds` | Array | Ids of the identities the viewer may act as |
| `allowReverse` | Boolean | Offer the decider a reversal of a granted access poll |

Emits `voted`, `modify`, `applied`.

The card serves three kinds: an access poll, a label suggestion and an approval. Only the decider (the target's owner) gets Yes and No while the poll is pending (`pollService.vote`); everyone else sees the question and its status. A granted access poll can be reversed with `pollService.reverse` when `allowReverse` is set. An approved poll that carries a transformation offers `transformationService.apply` and `transformationService.decline`, then emits `applied`. It is also mounted by the dashboard's agent row and the entity polls list.

## Capture

State lives in the capture store (`dashboard/src/stores/capture.js`): the mode (`CAPTURE_MODES`: `camera`, `recorder`, `notepad`; `setMode`), the notepad's note (`patchNote`, `resetNote`), the receipts of this sitting (`pushReceipt`) and the window state.

### `CaptureDock.vue`

No props. Emits `created` with the new nodes. It draws the mode tabs, the active face, a row of receipts (one node chip per capture kept) and `TranscriptTray`.

Each face emits `created(nodes, icon, labeling)`. The dock then:

1. pushes a receipt per node;
2. when `labeling` is true, hands the nodes to the label-suggestions store to track suggestions;
3. for a voice take (icon `mic`), calls the transcripts store's `offer`;
4. re-emits `created`.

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
| `uploadCapture(blob, name, capture, { typing })` | Upload one captured blob; resolves the API's answer or `{ success: false, error: { code, message } }`. Never throws |

`uploadCapture` builds a multipart form with `files`, an empty `labelIds` array, `capture` (`camera`, `recorder` or `notepad`) and, when given, `typing`, and sends it through `nodeService.upload`. A capture has no author picker and no labels: it is created by the acting identity and is private until shared. The bug dock uses the same function for its screenshots.

### The three faces

All three have no props and emit `created`.

| Face | Device access | Upload | Trail code |
|---|---|---|---|
| `CameraFace` | Camera with microphone, falling back to camera only | `uploadCapture(blob, name, 'camera')` | `CAPTURE_PHOTO` or `CAPTURE_VIDEO` |
| `RecorderFace` | Microphone | `uploadCapture(blob, name, 'recorder')` | `CAPTURE_AUDIO` |
| `NotepadFace` | None | See below | Recorded per save |

`CameraFace` and `RecorderFace` move through live, review and saving states: a take is reviewed before it is kept, and discarding it uploads nothing. A photo is a frame drawn from the live preview; a clip and a voice note come from the browser's media recorder.

`NotepadFace` holds a title and a markdown body.

- The first save uploads the text as a file with `uploadCapture(…, 'notepad', …)`, which creates the note's node.
- Later saves of the same note call `nodeService.update` with the new content and file name, which adds a version.
- While typing, the body is kept as a server draft with `nodeService.saveDraft`; reopening a note reads `nodeService.getDraft`.
- The grid of earlier notes comes from `nodeService.listUploads`; a note's history from `nodeService.getVersions`.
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
| Keys | Capability keys: list, mint, set pin scope, revoke. A new key's token is shown once. The Translate key is offered only when the API says it would reach the agents | `loadKeys`, `newChromeKey`, `newPublishKey`, `newTranslateKey`, `setKeyPins`, `revokeKey` |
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
