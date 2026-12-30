# Trial, storage, organizations, trash, bugs, auth, dev and extensions components

This pack covers eight small component folders under `dashboard/src/components` (`trial`, `storage`, `organizations`, `trash`, `bugs`, `auth`, `dev`, `extensions`) and the static files in `dashboard/src/assets`. Read it before changing the free-trial surfaces, the storage section of the identity window, the trash, the bug dock, the sign-in form, or one of the special skeleton faces.

Terms used here. A ghost is the anonymous identity a visitor gets when the free trial is on. A bag is a downloadable package of what one identity made. A root is an invited account with all the identities under it.

## Files

| Path | Role |
|---|---|
| `dashboard/src/components/trial/BudgetMeter.vue` | A guest's trial budget, counter by counter |
| `dashboard/src/components/trial/FarewellBanner.vue` | The floating offer to keep a guest's work: download a bag, or join |
| `dashboard/src/components/trial/GuestNotice.vue` | What a guest is told on arrival: the visit is measured and temporary |
| `dashboard/src/components/trial/GoogleKeep.vue` | Link Google so a guest's visit is kept, or manage the kept visit |
| `dashboard/src/components/trial/PackageImport.vue` | Check and import a bag |
| `dashboard/src/components/trial/TrialLensAsk.vue` | A guest's one-line question that returns a feed lens |
| `dashboard/src/components/trial/FeedTemplatesPanel.vue` | Board cell: manage the feed templates trial guests are shown |
| `dashboard/src/components/trial/FeedTemplateForm.vue` | The title and line of a feed: a new one, or a reworded one |
| `dashboard/src/components/trial/PublicPostsShelf.vue` | The owner's public posts that are in no feed |
| `dashboard/src/components/trial/GhostReviewPanel.vue` | Board cell: review and publish content made by guests |
| `dashboard/src/components/storage/StorageTier.vue` | Usage against the storage tier, price, plans, the signed daily record |
| `dashboard/src/components/storage/StorageMode.vue` | Where a tree's bytes live: mirrored, or moved to the user's own storage |
| `dashboard/src/components/storage/RootPackage.vue` | Look at and download a whole root as one file |
| `dashboard/src/components/organizations/OrgInviteCard.vue` | An organization invitation inside a chat feed |
| `dashboard/src/components/organizations/OrgLogoChip.vue` | An organization's logo badge |
| `dashboard/src/components/organizations/OrgMemberTreeNode.vue` | One node of an organization's member tree, recursive |
| `dashboard/src/components/trash/TrashPanel.vue` | Bins and thrown items: restore, move, erase |
| `dashboard/src/components/bugs/BugDock.vue` | The bug dock: report a failure or an idea with refs and screenshots |
| `dashboard/src/components/auth/AuthForm.vue` | The sign-in form: enter, recover, join, continue with Google |
| `dashboard/src/components/dev/GithubPrCard.vue` | The face of a pull-request record |
| `dashboard/src/components/extensions/ChromeHistoryLane.vue` | A browser-history skeleton drawn as a lane of visits |
| `dashboard/src/components/extensions/ChromeHistoryVisit.vue` | One visit card in that lane |

Where each is mounted:

| Component | Mounted by |
|---|---|
| `BudgetMeter`, `PackageImport`, `StorageTier`, `StorageMode`, `RootPackage`, `TrashPanel` | `IdentityDock` |
| `GoogleKeep` | `IdentityDock`, `AuthForm`, `FarewellBanner` |
| `FarewellBanner`, `GuestNotice`, `BugDock` | `dashboard/src/layouts/MainLayout.vue` |
| `TrialLensAsk` | The feed's head box |
| `FeedTemplatesPanel`, `GhostReviewPanel` | `DashboardSlot`, as virtual cells |
| `AuthForm` | `dashboard/src/pages/AuthPage.vue`, the side viewer, the element window, `IdentityDock` |
| `OrgInviteCard` | `ChatDock` |
| `OrgMemberTreeNode` | The organization page and the entity's organization panel |
| `GithubPrCard`, `ChromeHistoryLane` | `SkeletonTable`; the card also by the skeleton page |

## Trial

### `BudgetMeter.vue`

No props. It reads `trialService.getBudget()` each time it is mounted and draws one row per counter with a bar of used against limit. Each row carries `data-counter`, `data-used` and `data-limit` attributes.

### `GuestNotice.vue`

No props. Shown to a guest once: `guestNoticeDue` and `noteGuestNotice` in `dashboard/src/utils/session.js` keep who closed it in the browser. It hides while the farewell is open. On a phone the typing notice waits until this one is closed (`dashboard/src/utils/guestNotice.js`). The full text is the "Guests" section of the privacy policy.

### `FarewellBanner.vue`

No props. It reads the reactive `farewell` state from `dashboard/src/utils/farewell.js`, which decides when the banner opens; mounting the banner calls `installFarewellSignals`. It floats over the page without blocking it and closes on Escape.

| Act | What happens |
|---|---|
| Download | `packageService.exportBag(sessionState(), { hash })`, then `packageService.save`; records the `package` door through `obs.door` |
| Join | Closes the banner and opens the auth form in the side viewer through `openAuthInSideViewer` |
| Keep with Google | The embedded `GoogleKeep` |

### `GoogleKeep.vue`

| Prop | Type | Default |
|---|---|---|
| `bare` | Boolean | false (draw without its own frame) |

Emits `changed` with the status. It has two faces. Not kept: the consent text and a button that calls `trialService.googleStart` and navigates the page to the returned URL. Kept: the linked account, the state of the copy, a sync button (`trialService.googleSync`) and a release button (`trialService.googleUnlink`). Status comes from `trialService.googleStatus` and is written back to the stored ghost with `noteGhostGoogle`.

### `PackageImport.vue`

No props. Emits `imported`. Phases: `idle`, `checking`, `checked`, `importing`, `imported`.

1. The user chooses a file.
2. Check calls `packageService.importBag(file, { dryRun: true })`: the server verifies every record and writes nothing.
3. The report shows what the bag holds. Import calls the same function without `dryRun`.
4. If the bag carried session state, the user may restore the open windows and side-viewer history through `navService.saveWindows` and `navService.saveSideViewer`.

Errors are worded by `packageErrorText`.

### `TrialLensAsk.vue`

No props. Emits `lens` with `{ id, spec, say }`. It posts the question with `trialService.askLens`, then reads `trialService.getLensAsk(id)` every 2.5 seconds until the status is `answered`. It words three refusals: a spent budget (507 with code 50710), a rate limit with code 42930, and any other 429.

### `FeedTemplatesPanel.vue`

No props; a board cell. It manages the acting entity's `TRIAL_FEEDS` set: a skeleton instance whose `TEMPLATES` slot lists `FEED_TEMPLATE` instances and whose `ACTIVE` slot lists the ones in rotation. It finds the schema with `skeletonService.templateHead`, the instance with `skeletonService.listInstances`, and reads it with `skeletonService.walk`. Activating a template is `skeletonService.addSlotMember` on `ACTIVE`; deactivating is `skeletonService.removeSlotMember`; ordering posts inside a template is `skeletonService.orderSlotMembers`. A post is added with `SlotPicker`, and `accessService.status` shows whether each post is public; a private one has a two-press button that publishes it. `FeedTemplateForm` makes a feed or rewords one. The row "Side viewer opens on" binds the set's `OPENS_WITH` slot.

### `PublicPostsShelf.vue`

Sits at the foot of `FeedTemplatesPanel`. It lists `accessService.mine()` minus every post that is in a feed or named by `OPENS_WITH`. A row can be added to the open feed or made private with `accessService.unpublish`; Undo publishes the ref and its `closed` list again. "Make all private" first asks the server for a dry run and shows its numbers before it asks for confirmation.

### `GhostReviewPanel.vue`

No props; a board cell. It lists guest-made content from `trialService.review`, and publishes or unpublishes one piece with `trialService.publish` and `trialService.unpublish`. The API serves this list only to an administrator acting as the operating organization's own entity; anyone else sees the refusal.

## Storage

All three are sections of the identity window's storage area.

### `StorageTier.vue`

No props. It reads `storageService.usage()` when mounted and again whenever `storageWall.at` changes (a write was refused for storage). It shows bytes held against the tier's limit, the price in force, plans bought, and the day's signed usage record. `storageService.verify(day)` checks that record's signature and Merkle root and shows the result. Buying a plan is a two-step confirmation that calls `storageService.buyPlan({ units: 1, periods: 1 })`. The root element carries `data-walled`, `data-used` and `data-limit`.

### `StorageMode.vue`

| Prop | Type | Meaning |
|---|---|---|
| `storage` | Object | The identity store's storage answer |

It is shown once the seat has linked storage of its own. It offers one act each way, each behind a confirmation, through the identity store's `setStorageMode`: `outsourced` moves the tree to the user's storage and deletes the server's copy; `mirror` brings it back. The buttons appear only when the answer's `can_outsource` or `can_pull_back` flag is set. A move in progress shows its done and total counts.

### `RootPackage.vue`

No props. It is mounted only when the storage answer reports root packages as available. Phases: looking, then packing.

1. Look calls `packageService.rootPlan()`: the identities in the root, their sizes, and for each whether its storage answers (`reachable`).
2. Download calls `packageService.exportRoot` and `packageService.save`.
3. When an identity's own storage does not answer, the plan is not exportable as a whole; "download the rest" calls `exportRoot` with `withhold: true`, leaving those trees out.

## Organizations

| Component | Props | Emits | Behaviour |
|---|---|---|---|
| `OrgInviteCard` | `item` (Object, required), `viewerIds` (Array) | `answered` | The invitee gets Accept and Decline while the invite is pending (`orgService.acceptInvite`, `orgService.declineInvite`); others see the offer and its status. Accepting creates the invitee's mask in the organization |
| `OrgLogoChip` | `org` (Object, required), `size` (Number, 18), `showName` (Boolean), `link` (Boolean, true) | none | The organization's logo as a small rounded tile, initials when it has none; links to the organization unless `link` is false |
| `OrgMemberTreeNode` | `node` (Object, required), `actingId` (Number) | `switch` | A member's mask with the operator's username; children are the members reporting to it. The viewer's own seat offers a switch to that mask |

A mask is the identity a person acts as inside an organization.

## Trash

### `TrashPanel.vue`

No props. It shows bins as a tree and the current bin's items by date with their origin.

| Act | Call |
|---|---|
| List a bin, load more | `trashService.list({ bin, offset })` |
| Restore an item | `trashService.restore(item)` |
| Move an item to another bin | `trashService.move(item, bin)` |
| Erase an item (confirmed in a dialog) | `trashService.erase(item)` |
| Erase a bin | `trashService.eraseBin(id)` |
| Create or rename a bin | `trashService.createBin(name, parent)`, `trashService.updateBin(id, { name })` |

Throwing an element away is not done here. Cards and windows use `dashboard/src/composables/useTrash.js` (`throwElement`, `restoreElement`, `toggleElement`, `isThrown`); the panel imports `forgetThrownItem` and `trashEpoch` from it so a restore or erase here updates every card that shows the element.

## Bug dock

### `BugDock.vue`

No props. A dock with the shared chrome (see `dashboard/doc/ui/makers.md`); state in the bugs store (`dashboard/src/stores/bugs.js`). `BUG_KINDS` is `failure` and `idea`.

A report has a title, a markdown body, references, screenshots, optional page context and a public switch.

- References are added with `SlotRefPicker` or taken from the page being viewed, resolved with `refService.summaryById`.
- A screenshot is one frame from a screen share the browser asks the user to grant; it is uploaded at once with `uploadCapture` from `dashboard/src/components/capture/captureMedia.js`.
- `bugService.meta()` reads the dock's metadata when it opens.
- Filing calls `bugService.file({ kind, title, body, screenshots, refs, context, public })` plus the typing fields. The answer's `skeleton` becomes a receipt chip, with `mail.ok` saying whether the report was also mailed.

The body carries the `data-typing-surface` and `data-typing-field` attributes.

## Auth form

### `AuthForm.vue`

| Prop | Type | Default | Meaning |
|---|---|---|---|
| `reason` | String | `''` | Why the form is shown; selects a notice |
| `counter` | String | `''` | The spent trial counter, for the `quota` notice |
| `head` | Boolean | true | Draw the heading |
| `redeemTicket` | Boolean | false | Redeem a Google `ticket` query parameter; set only by the auth page |

Emits `authenticated` with `{ method }` and `ticket-spent`. Its words are the `auth` area of the catalogs (`dashboard/doc/ui/i18n.md`); a refusal and the field rules follow a change of language while they stand.

Two halves: enter (username and password, with recover behind a toggle and a Continue with Google button) and join (invite secret, username, password). All submits go through the auth store: `login`, `register`, `recover`, `googleLogin`. The Google button navigates to `authService.googleLoginUrl()`; Google returns to the auth page with a one-time ticket, which the form redeems when `redeemTicket` is set.

| `reason` | Notice |
|---|---|
| `quota` | The trial reached its limit, naming `counter` |
| `full` | The trial has no free guest seat |
| `google` | The visit is kept with Google; continue with Google |
| `bound` | That Google account already signs in another identity |
| `join` | The tool pressed needs an account |

When the browser holds a ghost, both halves say that the visit comes along: signing in or joining claims the ghost as an alter-ego (see `dashboard/doc/ui/services.md`, auth service).

The whole form is marked with the attribute `data-typing="off"`, so the typing recorder never reads it.

## Special skeleton faces

### `GithubPrCard.vue`

Takes `slots` (Array): the slot rows of a pull-request record as a skeleton walk returns them. It draws the record's fields and one outbound link. It makes no request and embeds no frame.

### `ChromeHistoryLane.vue` and `ChromeHistoryVisit.vue`

| Component | Props |
|---|---|
| `ChromeHistoryLane` | `skeletonId` (Number or String, required), `profile` (String) |
| `ChromeHistoryVisit` | `visit` (Object, required) |

The lane reads `extensionService.history(skeletonId, { before, limit })`, newest first, and loads older pages with the answer's `next_before`. Each visit is a card with the moment, the page title, the site's brand mark (`brandOfHost`) and the URL node's mini; each card has its own pin through `usePin`.

## Assets

| Path | Used by |
|---|---|
| `dashboard/src/assets/access-octopus-gray.png` | Access-denied banner, integrity banner, request-access panel, the not-found page |
| `dashboard/src/assets/access-octopus-mobile.png` | Access-denied banner and the not-found page on a phone |
| `dashboard/src/assets/backgrounds/starfield-noise.svg` | Page background in `dashboard/src/css/app.scss` |
| `dashboard/src/assets/frieze/checker-2x2.svg` | `FriezeChecker`, the checker band |
| `dashboard/src/assets/frieze/mercury-wave-a.svg`, `mercury-wave-a-mirror.svg`, `mercury-wave-a-vmirror.svg`, `mercury-wave-a-mirror-vmirror.svg` | `FriezeBar`, wave A and its three flips |
| `dashboard/src/assets/frieze/mercury-wave-b.svg`, `mercury-wave-b-mirror.svg`, `mercury-wave-b-vmirror.svg`, `mercury-wave-b-mirror-vmirror.svg` | `FriezeBar`, wave B and its three flips |
| `dashboard/src/assets/frieze/mercury-wave-a-rot90.svg`, `mercury-wave-b-rot90.svg` | `FriezeBarVertical` |
| `dashboard/src/assets/frieze/mercury-wave-a-rot90-mirror.svg`, `mercury-wave-b-rot90-mirror.svg` | `FriezeBarVerticalB` |
| `dashboard/src/assets/logo/pathos-planet.svg` | The page template and the media tabs bar |
| `dashboard/src/assets/logo/pathos-planet.webp`, `dashboard/src/assets/logo/pathos-planet-cream.png` | Raster forms of the logo |
| `dashboard/src/assets/talavero/talavero-bag.webp` | `FarewellBanner` |
| `dashboard/src/assets/talavero/talavero-glyph.svg`, `dashboard/src/assets/talavero/talavero-icon.svg` | The side viewer's search board |
| `dashboard/src/assets/talavero/talavero-face.svg` | The feed's head box: his crowned face alone, 19 by 18 cells |
| `dashboard/src/assets/talavero/talavero-icon-128.png`, `dashboard/src/assets/talavero/talavero-icon-fill-128.png` | Raster forms of the mascot icon |

The logo and the mascot drawings are fixed artwork: use the files as they are, never a redrawn or simplified version.

## Traps

- Every trial component must work with the trial switched off in the API: `trialService` calls then answer 404, and the component should draw nothing rather than an error.
- `packageService` functions return `{ ok }` objects and never throw; check `ok`, do not wrap them in try and catch expecting a rejection.
- Moving a tree out (`outsourced`) deletes the server's copy. Keep the confirmation step, and never call `setStorageMode` from code without the user's explicit act.
- Erasing from the trash is permanent. The erase acts stay behind their dialog.
- `AuthForm` is mounted in four hosts. A change must be checked in each: the page, the side viewer, the element window and the identity window's ghost face.
- Only the auth page sets `redeemTicket`. Setting it elsewhere would spend the one-time ticket in the wrong host.
- The two board cells in `trial` are placed by name (`feed-templates`, `ghost-review`); renaming them requires the same change in `DashboardSlot`.
