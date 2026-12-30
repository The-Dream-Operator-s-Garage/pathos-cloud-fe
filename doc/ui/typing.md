# Typing trace components

This pack covers `dashboard/src/components/typing` and its subfolders: the section that shows an element's typing trace, the replay scrubber, the readable view of one block, the header's typing piece with its panel, and the first-run notice. Read it before changing how a trace is shown, published or opened, or before mounting a trace on a new page.

A typing trace is the record of how a text was typed. The recorder (the composable `useTypingRecorder`, outside this folder) splits a field's edits into blocks and posts them; the API stores each block as an element and attaches it to the node it produced. For a given text the API answers a verdict (how much of the final text is accounted for by recorded events) and the blocks behind it. The pure functions these components rely on are in `dashboard/doc/ui/utils-b.md`.

## Files

| Path | Role |
|---|---|
| `dashboard/src/components/typing/TypingPanel.vue` | The frame a page mounts: draws nothing until the section has something to show |
| `dashboard/src/components/typing/TypingSection.vue` | Reads one element's trace and draws title, verdict line and versions |
| `dashboard/src/components/typing/TypingVerdictLine.vue` | The verdict in one row: status, counts, the honesty line |
| `dashboard/src/components/typing/TypingVersion.vue` | One version of the text with its blocks and its replay |
| `dashboard/src/components/typing/TypingReplay.vue` | The scrubber: the text at any step, each run marked by its cause |
| `dashboard/src/components/typing/TypingPublish.vue` | The owner's control over who else may read the trace |
| `dashboard/src/components/typing/TypingReadable.vue` | One block as its owner reads it: final text and ordered steps |
| `dashboard/src/components/typing/TypingBlockMini.vue` | One block as a mini panel |
| `dashboard/src/components/typing/TypingBlockMicro.vue` | One block as a nano chip |
| `dashboard/src/components/typing/_typingTags.scss` | One class per cause tag setting its ink as the CSS custom property `--tag-ink`, shared by the typing views |
| `dashboard/src/components/typing/fixtures/chains.json` | Sample typing chains for the fixtures page |
| `dashboard/src/components/typing/fixtures/responses.json` | Sample API answers for the fixtures page |
| `dashboard/src/components/typing/recorder/TypingNotice.vue` | The first-run notice: nothing is recorded until it is answered |
| `dashboard/src/components/typing/stack/TypingPiece.vue` | The header's typing piece: switch, live character cell, panel anchor |
| `dashboard/src/components/typing/stack/TypingPulseCell.vue` | The cell that shows the character just typed |
| `dashboard/src/components/typing/stack/TypingStackPanel.vue` | The expanded panel: recorder state, written items, unbound typing, device report |
| `dashboard/src/components/typing/stack/TypingItemRow.vue` | One written node or post with its trace summary |
| `dashboard/src/components/typing/stack/TypingUnboundRow.vue` | Typing bound to no node, grouped by surface and field |
| `dashboard/src/components/typing/stack/TypingBlockRow.vue` | One block as a row that opens it in the side viewer |
| `dashboard/src/components/typing/stack/TypingDeviceReport.vue` | A guest's on-device blocks checked by the API without being stored |
| `dashboard/src/components/typing/stack/TypingTraceView.vue` | The side viewer's face for a typing trace |
| `dashboard/src/components/typing/stack/typingStack.js` | Plain helpers: the pulse face, the side-viewer doors, the panel's reads |

The two fixture files are read only by `dashboard/src/pages/TypingFixturesPage.vue`.

## Component tree

```
TypingPanel                     (pages, the element window, the side element view)
└─ TypingSection
   ├─ TypingPublish             (owner only)
   ├─ TypingVerdictLine
   └─ TypingVersion             (one per version)
      ├─ TypingBlockMini → TypingBlockMicro
      └─ TypingReplay

TypingPiece                     (header bar, mounted by the main layout)
├─ TypingPulseCell
├─ TypingNotice
└─ TypingStackPanel
   ├─ TypingItemRow → TypingBlockRow
   ├─ TypingUnboundRow → TypingBlockRow
   └─ TypingDeviceReport → TypingVerdictLine

TypingTraceView → TypingSection (the side viewer's typing stop)
TypingReadable                  (node content viewer, element window, side element view, skeleton page)
```

## Viewing a trace

### `TypingPanel.vue`

| Prop | Type | Default | Meaning |
|---|---|---|---|
| `address` | String | `''` | `nodes/<hash>`, `posts/<hash>` or a post instance's `skeletons/<hash>` |
| `caption` | String | `''` | A caption above the section |
| `events` | Boolean | true | Ask for the events files as well, which the replay needs |
| `lazy` | Boolean | null | null means lazy when a caption is set |

Emits `loaded` and `published`. Exposes `reload()`. The frame stays hidden while the section's state is `none`, so an element with no trace, a ref that takes none, a 403 or a 404 leave no gap on the page.

### `TypingSection.vue`

| Prop | Type | Default | Meaning |
|---|---|---|---|
| `address` | String | `''` | As above |
| `events` | Boolean | true | Sent as the `events` query flag |
| `data` | Object | null | A ready answer to draw instead of fetching (fixtures) |
| `loadingRow` | Boolean | true | Show a row while loading |
| `verify` | Boolean | true | Passed to the chips' integrity lights |
| `doors` | Boolean | true | Chips open their elements |
| `publish` | Boolean | true | Show `TypingPublish` to the owner |

Emits `loaded` (the answer), `state` (a state word), `error`, `published`. Exposes `reload`.

It reads `GET /api/refs/typing` with `ref` and `events`. The state word comes from `sectionState` in `dashboard/src/utils/typingView.js`:

| State | Meaning |
|---|---|
| `none` | The ref is unsupported or no version has a block |
| `owner` | The reader owns the trace |
| `replay` | The reader was granted the events too |
| `verdict` | The reader was granted the verdict only |
| `mixed` | No grant covers the whole trace; some blocks are readable |
| `locked` | Every block is locked to this reader |

When events are present the section replays the whole chain in the browser with `replayChain` and hands each version its entry.

### `TypingVerdictLine.vue`

Props: `verdict` (Object), `totalBlocks` (Number), `state` (String). It draws the status word (`complete`, `partial`, `broken`, `untraced`), the typed, pasted and unaccounted counts (and the program count when present), the totals, and the honesty line of the catalog: a trace is evidence of how a text was produced, not a certificate.

### `TypingVersion.vue`

| Prop | Type | Meaning |
|---|---|---|
| `version` | Object, required | One entry of the answer's `versions` |
| `index` | Number | Its position |
| `entry` | Object | The replayed entry for this version, when events were read |
| `verify`, `doors` | Boolean | As above |

It draws the version's head (number, node chip, creation moment, status) and then its blocks in order: a readable block as `TypingBlockMini`, a locked one as the standard locked chip, a thrown-away or erased one as a stub. With an `entry` it offers `TypingReplay`.

### `TypingReplay.vue`

| Prop | Type | Default |
|---|---|---|
| `entry` | Object, required | A replayed version |
| `start` | String | `'end'` |
| `speed` | Number | 1 |

Emits `update:position`. It shows the text at the scrub position using `frameAt` and `runsOf` from `dashboard/src/utils/typingReplay.js`. Each run is coloured by its tag: typed, composed, pasted, dropped, program, unaccounted, or text the version started from. Nothing is fetched; the replay is computed from the events already read.

### `TypingPublish.vue`

| Prop | Type | Default | Meaning |
|---|---|---|---|
| `address` | String | `''` | The element whose trace is shared |
| `held` | String | `'none'` | The grant already given: `none`, `verdict` or `replay` |
| `partial` | Boolean | false | The grant does not cover every block |
| `covered` | String | `'verdict'` | What the partial grant covers |

Emits `published` and `error`. The menu offers three grants and sends the choice to `POST /api/typing/publish` with `ref` and `grant`. The verdict grant shares counts, timing, hashes and status. The replay grant also shares the events files, and is asked for twice: a second step states what a replay reveals before it is confirmed.

### `TypingReadable.vue`

Takes `address` (String, required) and emits `state`. It is what a typing block, or the events file behind one, shows its owner in place of raw bytes. It reads `GET /api/typing/blocks/read` with `ref` and draws the text the block ended with, then every step in order through `readableBlock`, with a button that copies the steps as a markdown table. In a ghost session it makes no request and reports state `none`.

### Block forms

| Component | Props | Notes |
|---|---|---|
| `TypingBlockMini` | `block` (Object, required), `replay` (Object), `verify`, `doors` | Head with the chip and surface, body with start time and counts, foot with event count and sequence number |
| `TypingBlockMicro` | `block` (Object, required), `collapsed`, `summary`, `verify`, `expand`, `iconSize` | A skeleton chip with the keyboard glyph; extended it shows `blockSummary` |

## The header's typing piece

State lives in the typing store (`dashboard/src/stores/typing.js`): whether recording is on for the acting entity (`on`, `set`, `toggle`), whether the notice was answered (`noticed`, `answer`, `dismissNotice`), and how many blocks wait in the queue (`queued`) or were refused (`dropped`). The store reads and writes `GET /api/typing/state` and `PUT /api/typing/state`.

### `TypingPiece.vue`

No props. It is a draggable puzzle piece of the header (`usePieceDrag`, with offsets from `dashboard/src/utils/headerMagnets.js`). It holds the on/off switch, `TypingPulseCell`, and the anchor from which `TypingStackPanel` unfolds. Until the notice is answered it shows `TypingNotice` and the recorder stays idle.

### `TypingPulseCell.vue`

Takes `active` (Boolean, default true). It subscribes to the recorder's pulse and shows the character just typed; a deletion, paste, drop, composition and a programmatic change each show their own glyph, and whitespace is shown as visible marks. It empties after `PULSE_IDLE_MS` (1400 ms). The character is drawn in the browser only and is not sent anywhere by this component.

### `TypingNotice.vue`

No props. Two buttons answer the notice through the typing store's `answer`: record, or do not record. Either answer is stored for the entity. Closing it without an answer (`dismissNotice`) leaves the recorder waiting and the notice returns at the next page load. On a phone it waits while the guest's landing notice is open (`dashboard/src/utils/guestNotice.js`).

### `TypingStackPanel.vue`

| Prop | Type | Meaning |
|---|---|---|
| `anchor` | Object | The rectangle the panel hangs from |

Emits `close`. Sections: the recorder's state with queue counts, the written items (`fetchItems`, paged by `ITEMS_PAGE`), the unbound groups, and for a ghost `TypingDeviceReport`.

### Rows

| Component | Prop | Emits | Behaviour |
|---|---|---|---|
| `TypingItemRow` | `item` (Object, required) | `opened` | A node or post with block and version counts, age and status. Opens the text's trace in the side viewer; unfolds its versions through `fetchSubPaths` |
| `TypingUnboundRow` | `group` (Object, required) | `opened` | A surface and field with its block count. Unfolds its blocks through `fetchBlocks` with `unbound`, `surface` and `field` |
| `TypingBlockRow` | `block` (Object, required) | `opened` | Opens the block in the side viewer. A locked block is the locked chip; a thrown or erased one opens nothing |

### `TypingDeviceReport.vue`

No props. A hosted ghost has no stored trace: its closed blocks stay in the browser. This section sends one field's blocks to `POST /api/typing/report` and draws the verdict that comes back with `TypingVerdictLine`. The API stores nothing from the request.

### `TypingTraceView.vue`

Props: `address` (String, required), `version` (String), `label` (String). The side viewer mounts it for a typing stop. It shows the text's own chip and a read-only `TypingSection` for the address, scrolled to the version that was pressed.

### `typingStack.js`

| Export | Contract |
|---|---|
| `PULSE_IDLE_MS` | 1400 |
| `pulseFace(pulse)` | The face of one recorder pulse (`kind`, `text`, `icon`, `title` and flags), or null: the character, or the glyph of its cause |
| `openTypingTrace(ref, { version, label })` | Open a text's trace in the side viewer |
| `openTypingBlock(ref)` | Open one block in the side viewer |
| `ITEMS_PAGE` | 20 |
| `normalizeItem(it)`, `normalizeUnbound(u)` | API rows as the shapes the rows draw |
| `fetchBlocks(params)` | `GET /api/typing/blocks` |
| `fetchItems({ offset, limit })` | `GET /api/typing/items` |
| `fetchSubPaths(ref)` | `GET /api/refs/typing` for one ref, without events |

## Mounting a trace on a new surface

1. Mount `TypingPanel` with the element's address. Do not wrap it in a titled box: the panel hides itself when there is nothing to show, and a wrapper would leave an empty frame.
2. Pass `lazy` when several panels share a page, so each reads only when it is reached.
3. For an input that should be recorded, add `data-typing-surface` (one of `SURFACES`) and `data-typing-field` to the field. Add `data-typing-editing` with the node ref when the field edits an existing node.
4. To exclude a region, put the attribute `data-typing="off"` on an ancestor.

## Traps

- A section's state `none` is not an error. Do not show a message for it.
- The replay needs the events; a reader with a verdict-only grant gets none, and `REPLAY_REASON` holds the sentence to show instead of a scrubber.
- Positions in events are UTF-16 code units. Slice with them directly; never convert to code points.
- The publish control's replay grant exposes every keystroke and every pasted text of the trace. Keep the two-step confirmation.
- The pulse cell shows live keystrokes on screen. Never mount it where a screen share or a screenshot tool of the app would capture it without the user's knowledge, and never inside a field region marked off.
- Password and secret fields are refused by `exclusionOf` in `dashboard/src/utils/typingFields.js`. A new sensitive field must be named so the deny rule matches it, or carry the off attribute.
- `TypingReadable` shows nothing in a ghost session, and `TypingDeviceReport` works only from the browser's own blocks. Test both kinds of session.
