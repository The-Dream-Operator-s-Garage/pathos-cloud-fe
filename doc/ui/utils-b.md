# Dashboard utils B: geometry, drag, and the typing trace

This pack covers 16 modules in `dashboard/src/utils`: the layout tree of a dashboard board, window fitting, the puzzle-piece drag system of the two bars, and the pure functions of the typing recorder and its viewers. Read it before touching a drag, a resize, a board layout or anything that records or replays typing. The other 36 modules are in `dashboard/doc/ui/utils-a.md`.

## Files

| Path | Role |
|---|---|
| `dashboard/src/utils/dashboardTree.js` | Editing operations on a board's layout tree |
| `dashboard/src/utils/mediaFit.js` | Natural size of media and the window rectangle that fits it |
| `dashboard/src/utils/puzzleMagnets.js` | DOM-free model of a row of puzzle pieces on a grid |
| `dashboard/src/utils/trailSlider.js` | The footer bar's adapter over the magnet model |
| `dashboard/src/utils/headerMagnets.js` | The header bar's adapter over the magnet model |
| `dashboard/src/utils/sideMagnets.js` | The side viewer bar's adapter over the magnet model |
| `dashboard/src/utils/puzzleSeams.js` | Click between two attached pieces to part them |
| `dashboard/src/utils/dockDrag.js` | Drag a docked window by its head bar |
| `dashboard/src/utils/dockSize.js` | Resize a docked window by its edges |
| `dashboard/src/utils/typingBlock.js` | Build, size and serialize typing blocks; classify the door's answers |
| `dashboard/src/utils/typingDiff.js` | Turn a text change into splice events |
| `dashboard/src/utils/typingFields.js` | Which fields may be recorded and what they are called |
| `dashboard/src/utils/typingQueue.js` | The unsent-block queue in IndexedDB |
| `dashboard/src/utils/typingReplay.js` | Replay a typing chain in the browser |
| `dashboard/src/utils/typingReadable.js` | One block as readable steps |
| `dashboard/src/utils/typingView.js` | Words and formatting for typing surfaces |

## Board layout: `dashboardTree.js`

The layout tree's grammar is defined by the API in `api/utils/dashboardLayout.js`; this module only edits shapes the server accepts.

```
node := { split: 'h'|'v', ratio, children: [node, node] }
      | { leaf: '<kind>/<hash>' }     a slot holding an element
      | { leaf: null }                an empty slot
      | { slot: 'FIELD', leaf? }      a template slot and its binding
      | { virtual: '<name>' }         a tool cell, not an element
```

The operations mutate the node they are given. The tree is one reactive object owned by `DashboardBoard`; panes hold references into it.

| Export | Contract |
|---|---|
| `MIN_PANE_W` (120), `MIN_PANE_H` (80) | Minimum pane size in px on the split's axis |
| `RATIO_MIN` (0.1), `RATIO_MAX` (0.9) | Ratio bounds |
| `isSplit(n)`, `isLeaf(n)`, `isEmptyLeaf(n)`, `isFilled(n)` | Node tests |
| `emptyLeaf()` | A new empty leaf |
| `clampRatio(ratio, sizePx, horizontal)` | The ratio kept so both panes hold their minimum; a split too small pins mid-way |
| `setRatio(node, ratio)` | Store a ratio rounded to three decimals |
| `splitLeaf(node, dir)` | Split a leaf: its content moves to pane 0, pane 1 is empty |
| `clearLeaf(node)`, `setLeaf(node, ref)`, `setVirtual(node, name)` | Empty a leaf, bind an element, bind a virtual cell |
| `joinSplit(node, keepIndex = 0)` | Collapse a split into the kept child |
| `walk(n, fn)` | Visit every node |
| `leafRefs(root)` | Every element ref the leaves cite |
| `countLeaves(root)`, `countFilled(root)`, `depthOf(n)` | Counts and depth |
| `plain(root)` | A deep plain copy for the request body |

## Window fitting: `mediaFit.js`

Pure functions over plain rectangles, used by the floating element window.

| Export | Contract |
|---|---|
| `HEADER_H` (30), `WELL_PAD` (8), `FOOT_H` (22), `MIN_W` (220), `MEDIA_MIN_H` (40), `BASE_LIP` (1), `RIM` (2), `GLASS_LIP` (2) | Chrome constants in px. They restate the window's CSS and must change with it |
| `chromeOf(friezePx)` | Total vertical chrome for a given frieze height |
| `probeNaturalSize(node)` | Promise of `{ w, h }`, the media's intrinsic box per kind |
| `fitRect(natural, arena, { chrome, index })` | `{ x, y, w, h }`: the largest window whose media keeps the natural ratio inside the arena; `index` staggers several windows |
| `clampRect(rect, arena)` | The rectangle kept inside the arena |
| `minSize(natural, chrome)` | `{ w, h }`, the proportional shrink floor |

## The magnet model: `puzzleMagnets.js`

The module knows nothing about the DOM. The caller measures, the module answers with positions, the caller paints.

- A **body** is `{ key, left, width, edges: { l, r } }` in one horizontal px frame. An edge is `jig` (a toothed puzzle side) or `flat`. A body's box includes its teeth.
- The **grid** is `{ origin, cell }`. Every left edge lands on `origin + k * cell`; widths are whole cells.
- Two bodies are **attached** when they meet with `jointOverlap`: two jig sides interlock by one cell, anything else meets flush. No body ever stands closer than attached.
- **Walls** (`walls.left`, `walls.right`) are fixed bodies at the row's ends; `bounds` may stand in for either. **Fences** (`fixed`) are fixed bodies inside the row.

| Export | Contract |
|---|---|
| `snapToGrid(x, grid)` | The grid column nearest `x` |
| `snapWidth(w, cell)` | A width rounded up to whole cells |
| `jointOverlap(a, b, cell)` | One cell when both facing sides are jig, else 0 |
| `attachRightOf(a, b, cell)`, `attachLeftOf(b, a, cell)` | The left edge of the second body when attached to the first |
| `gapBetween(a, b, cell)` | 0 attached, positive apart, negative overlapping |
| `overlaps(bodies, cell, walls)` | Every pair closer than attached; empty when the row is legal |
| `attachments(bodies, cell, walls)` | The attached pairs, left to right |
| `bundleOf(bodies, key, cell)` | Every movable body attached, link by link, to `key` |
| `beginMagnetDrag(opts)` | A drag session, or null when `key` is not among the bodies. `opts`: `bodies`, `key`, `grid`, optional `walls`, `bounds`, `fixed`, `bundle`, `magnet` (px, default three cells) |
| `settleRow(opts)` | `{ key: left }` with every body on the grid, overlaps shoved apart, nothing past a wall |
| `isLegal(opts, positions)` | Whether the positions keep every body clear of the others and the ends |
| `splitAt(opts)` | Open the joint between `a` and `b` to one cell; `{ key: left }` for every body, or null when there is no room |
| `jointsOf(opts)` | Every joint as `{ a, b, x0, x1 }` |
| `packRow(opts)` | `{ widths, lefts, cells }` for a row packed wall to wall, flexible pieces sharing the rest |

A drag session has `moveTo(x)`, `moveBy(dx)` and `last()`. Each move returns a layout `{ positions, x, dx, attached: { left, right }, insert, members }`. Moves are computed from the pointer-down snapshot, not from the previous frame. One move applies, in order: snap to the grid; place every other body on the side its centre is on; attach to the nearest neighbour within `magnet` px on one side (overlapping neighbours on both sides is an insert, with no magnet); push bodies outward until attached, a wall holding the dragged body back; and return only layouts where `overlaps` is empty.

## The three adapters

Each adapter measures DOM pieces, builds bodies, runs the model and writes the result to reactive state that the components paint from.

**`trailSlider.js` (footer).** `TRAIL_MOVABLES` lists the footer bodies in flow order: `queue`, `bugs`, `settings`, `maker`, `schemaBuilder`, `labelMaker`, `capture`, `chat`, `pins`. `FOOTER_ROWS` is 5.

| Export | Contract |
|---|---|
| `setTrailChip(key, el)`, `trailEl(key)` | Register and read a piece's element |
| `trailGrabbed` | Ref of the key in the hand, null between drags |
| `footerGrid()` | The live grid `{ origin, cell }`; `cell` is the band's inner height divided by `FOOTER_ROWS` |
| `trailBounds()` | The run's two ends without walls |
| `beginTrailMove(key, { bundle })` | A drag session over the footer row, or null; shared by a piece's grip and its window's head bar |
| `startTrailDrag(key, e)` | Start a drag from a grip's pointerdown; false when nothing can drag |
| `startTrailDragLazy(key, e, threshold = 4)` | The same for a piece whose whole face is the handle; the pointer becomes a drag only past the threshold |
| `initWallStretch()`, `wallExtraOf(wall)`, `startWallStretch(wall, e, hostEl)` | Stretching of the two wall bubbles |
| `reconcileTrail()` | Settle the row on mount, resize or stale saved state |
| `footerSeams()`, `splitFooter(a, b)` | The row's joints as click targets, and the split of one |

**`headerMagnets.js` (header).** Piece keys are `stack`, `typing`, `back`, `fwd`, `planet` and `dock:<id>` for a docked window's button.

| Export | Contract |
|---|---|
| `stackDx`, `planetDx`, `backDx`, `fwdDx`, `typingDx` | Refs of each piece's horizontal offset |
| `saveStackDx()`, `savePlanetDx()`, `saveTypingDx()` | Persist an offset |
| `dockCap` | Ref of the docked-button width cap |
| `headerGrid()` | The header's live grid |
| `setHomeSnap(fn)` | Register the function that snaps pieces to their home seats |
| `beginHeaderMove(key, { bundle, magnet })` | A drag session, or null on a phone or before the piece is laid out |
| `settleHeader()`, `settleHeaderSoon(ms = 120)`, `quietHeader(ms)` | Settle the row now, soon, or suppress settling for a while |
| `pushFromDock(id)` | Let a docked window's button keep its place under the window and push its neighbours |
| `headerSeams()`, `splitHeader(a, b)` | Joints and their split |

**`sideMagnets.js` (side viewer bar).** Pieces are `back`, `fwd` and `history`. `sideSlides` holds a ref per piece, `sideCell(nav)` measures the cell, `beginSideMove(nav, key, { magnet })` opens a drag (null on a phone or an unlaid bar) and `settleSide(nav)` puts every piece on legal ground.

**`puzzleSeams.js`.** `installPuzzleSeams()` adds one delegated listener for both bars: a click on the space between two attached pieces parts them by one cell through `splitHeader` or `splitFooter`.

## Docked windows

**`dockDrag.js`.** `installDockDrag()` adds one delegated listener for every docked window. A window opts in with a `data-dock-key` attribute on its `.dock-window` root and by spreading `windows.winDragStyle(key)` into its style. The offset is stored in the windows store (`winDrag`) and applied as the CSS variable `--win-dx`. The gesture starts on the head bar, never on a control inside it, and only after 4px of travel. Maximized and split windows, and any window on a phone, do not move. At least 80px of the window stays on screen. A double click on the head bar resets the offset. A window opened by a footer piece first spends its horizontal travel moving that piece through `beginTrailMove`.

**`dockSize.js`.** `installDockSize()` adds the edge-resize listener. A window opts in with the class `dock-window--sizable` and by spreading `windows.winSizeClass(key)` into its class. The size is stored in the windows store (`winSize`) and read by CSS as `--win-w` and `--win-h`. The left, right and top edges and the two top corners resize; the bottom edge does not. A top edge near the header's lower lip locks onto it (the stored `meld` flag). A corner's grip reaches 12px along each edge. A double click on an edge resets that axis. Resizing is off on a phone and for maximized or split windows.

## Typing: recording

These modules are pure and run under plain Node; the composable `useTypingRecorder` drives them.

**`typingFields.js`.**

| Export | Contract |
|---|---|
| `SURFACES` | `NOTE`, `POST`, `COMMENT`, `CHAT`, `FIELD`, `SEARCH` |
| `normalizeField(raw)` | A field name in its normalized form |
| `denied(field)` | True when a field name matches the deny rule (password, secret, token, key and similar words) |
| `recordableKind(el)` | `value` for an allowed input or textarea, `editable` for a contenteditable host, null otherwise |
| `isPasswordInput(el)`, `autocompleteDenied(value)`, `labelDenied(el)` | Further refusals |
| `typingOff(el)` | True inside an element marked with the attribute `data-typing="off"` |
| `generatedId(id)` | True for a framework-generated id, which counts as no id |
| `fieldNameOf(el)` | `data-typing-field`, else `name`, else `id`, else null |
| `fieldLabelsOf(el)` | The label texts attached to a field |
| `surfaceOf(el)` | The nearest `data-typing-surface`, else `SEARCH` for a search input, else `FIELD` |
| `editingAttrOf(el)`, `validNodeRef(ref)` | The raw `data-typing-editing` value, and that value when it is a valid node ref (`NODE_REF`) |
| `ENTITY_REF`, `STREAM_ID` | Patterns for an entity ref and a stream id |
| `routeSegment(path)`, `isAuthRoute(path)` | The first segment of a dashboard route; whether it is the auth route |
| `exclusionOf(target, host, routePath, anyKind)` | Why a field is not recorded (`route`, `off`, `kind`, `autocomplete`, `name`, `label`), or null when it is |

**`typingDiff.js`.** The recorder works on a field's text, not on keys.

| Export | Contract |
|---|---|
| `INS_MAX` (65536) | Largest insertion in one splice |
| `causeOf(inputType, trusted)` | The cause tag: `t` typed, `c` composed, `p` pasted, `d` dropped, `x` program. An untrusted event is `x` |
| `diffSplice(a, b)` | The minimal splice `{ pos, del, ins }` from `a` to `b` |
| `splitSplice(splice, max)` | One splice as several when the insertion exceeds `max` |
| `applySplice(text, pos, del, ins)` | The text after one splice |
| `replayEvents(text, events)` | The text a list of events produces; throws on an event past the end |

**`typingBlock.js`.**

| Export | Contract |
|---|---|
| `FORMAT` | `pathos-typing-v1` |
| `MAX_EVENTS` (2000), `MAX_FILE_BYTES` (1048576), `MAX_DT` (30000), `MAX_SEQ` (100000), `KEEPALIVE_MAX_BYTES` (65536), `FOOTER_MAX_BYTES` (256) | Limits a block is closed against |
| `EMPTY_SHA256` | The hash of the empty text |
| `utf8Length(s)`, `sha256hex(text)` | Byte length; the hex digest, computed synchronously |
| `streamIdFrom(bytes)`, `newStreamId()` | A 22-character base64url stream id |
| `headerOf(body, prev)`, `footerOf(body)`, `countsOf(events)`, `endedOf(started, events)` | The parts of an events file |
| `serializeFile(body, prev)` | The exact text of the events file |
| `headerMaxBytes(head)`, `eventBytes(event)` | Size bookkeeping while a block is open |
| `blockBody(b)` | The request body of `POST /api/typing/blocks` |
| `dispositionOf({ status, code, expectedSeq, seq })` | What to do with the door's answer: `done`, `retry`, `wait`, `notice`, `foreign`, `drop`, `drop-stream` |
| `queueOrder(a, b)` | Sort order of the queue: oldest stream first, then `seq` |

**`typingQueue.js`.** `typingQueue` wraps an IndexedDB database with two stores. `blocks` holds one entry per closed block not yet accepted (`{ key, entity, stream, seq, order, at, body }`); `streams` holds one row per stream posted from this device. Methods: `blockKey(stream, seq)`, `allBlocks()`, `putBlock(entry)`, `deleteBlocks(keys)`, `allStreams()`, `putStream(row)`, `deleteStreams(ids)`, `clear()`. Every call resolves and none throws. Where IndexedDB is unavailable, writes resolve false and reads resolve an empty list; the module keeps no copy of its own.

## Typing: reading

**`typingReplay.js`.** Pure and synchronous. Positions are UTF-16 code units.

| Export | Contract |
|---|---|
| `TAG_UNACCOUNTED` (`u`), `TAG_EARLIER` (`b`) | Attribution tags beside the five cause tags |
| `sha256hex(text)` | The hex digest, computed synchronously (a second implementation of the same function) |
| `applyEvent(text, tags, event)` | One splice applied to text and its parallel tag string; null when it reaches past the end |
| `replayBlock(block, text, tags)` | `{ ok: true, text, tags }`, or `{ ok: false, kind, event }` with kind `base`, `range` or `result` |
| `bridge(text, tags, body)` | The tags of a new body, keeping the common prefix and suffix and marking the rest unaccounted |
| `countTags(tags)` | Counts per tag |
| `replayChain(versions)` | One entry per version of the `versions` array from `GET /api/refs/typing`, oldest first, each with its steps |
| `frameAt(entry, k)` | `{ text, tags, step }` after `k` steps |
| `runsOf(text, tags)` | `[{ tag, text }]` runs for drawing; never splits a surrogate pair |

**`typingReadable.js`.** `readableBlock(events, baseText)` joins runs of keystrokes into steps and returns them with the final text. A pause of `PAUSE_MS` (4000) starts a new step. `fmtOffset(ms)` formats an offset from the block's start, `showText(s)` makes line breaks and tabs visible, `stepsMarkdown(steps)` renders the steps as a markdown table.

**`typingView.js`.**

| Export | Contract |
|---|---|
| `TYPING_STATUS`, `statusMeta(status)` | `complete`, `partial`, `broken`, `untraced`, each with `word`, `icon`, `tone`, `title` |
| `TYPING_TAGS`, `TYPING_LEGEND` | Tag words (`typed`, `composed`, `pasted`, `dropped`, `program`, `unaccounted`, `earlier`) and the legend order |
| `breakLine(br)` | A break as one sentence and its class |
| `REPLAY_REASON` | Why the scrubber is not offered, by reason code |
| `fmtDuration(ms)`, `fmtStamp(iso)` | Formatting, in the reader's language |
| `whenText(iso)` | The instant for a tooltip: ISO in English, `fmtStamp` otherwise |
| `surfaceWord(surface)` | The surface a block was typed on: its label name in English, a word otherwise |
| `isStub(b)`, `isGone(b)`, `stubAddress(b)` | A block entry that is a locked stub, a thrown or erased one, and its address |
| `blockSummary(block)` | A block in a few words |
| `sectionState(res)` | What a typing section shows for one answer: `none`, `owner`, `replay`, `verdict`, `mixed` or `locked` |
| `verdictCounts(verdict)` | The counts a verdict line draws |

## Traps

- The chrome constants in `mediaFit.js` duplicate CSS values. Changing the window's header, well padding, rim or foot without changing them misplaces every fitted window.
- The magnet model returns positions for every body on each move. Paint all of them; painting only the dragged piece leaves pushed neighbours behind.
- A piece's width must be snapped with `snapWidth` before it enters the model, or its edges leave the grid and `overlaps` reports false positives.
- `dockDrag.js` writes the CSS `translate` property through `--win-dx`. Do not animate `transform` on a dock root for position; the open and close animation owns it.
- `typingDiff.js` and `typingReplay.js` each define the splice arithmetic. A change to the event format must be made in both, and in the API's replay.
- `typingBlock.js` and `typingReplay.js` each export `sha256hex` and `EMPTY_SHA256`. They must keep giving the same digest.
