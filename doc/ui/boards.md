# Dashboard boards and their cells

This pack covers `dashboard/src/components/dashboard`: the dashboard window, the board canvas with its recursive splits and slots, the board's card, mini and chip forms, the virtual cells, and the agent row. Read it before changing how a board is laid out, saved, nested or filled.

A dashboard (a board) is a skeleton instance whose layout is a tree of splits and leaves. A leaf holds one element of any kind, drawn as that element's mini panel, or a virtual cell (a tool that is not an element). The layout is saved as a whole and normalized by the API (`api/utils/dashboardLayout.js`).

## Files

| Path | Role |
|---|---|
| `dashboard/src/components/dashboard/DashboardDock.vue` | The dashboard window: tabs of open boards, edit switch, composer, share, agent row |
| `dashboard/src/components/dashboard/DashboardBoard.vue` | One board's canvas: loads the board, owns the layout tree, saves it |
| `dashboard/src/components/dashboard/DashboardSplit.vue` | One node of the layout tree, recursive: a split with its divider, or a slot |
| `dashboard/src/components/dashboard/DashboardSlot.vue` | A leaf: an element's mini, a virtual cell, or the picker when empty |
| `dashboard/src/components/dashboard/SlotPicker.vue` | Find any element for a slot by name or by pasted address |
| `dashboard/src/components/dashboard/DashboardComposer.vue` | The sheet that creates a board: name, template, at least one element |
| `dashboard/src/components/dashboard/DashboardCard.vue` | A board as a card (feed and window form) with the live board inside |
| `dashboard/src/components/dashboard/DashboardMini.vue` | A board as a mini panel, read-only, used when a board is nested or referenced |
| `dashboard/src/components/dashboard/DashboardMicro.vue` | A board as a nano chip |
| `dashboard/src/components/dashboard/SessionActivityCard.vue` | Virtual cell: the user's device sessions as a table |
| `dashboard/src/components/dashboard/ObsTableCard.vue` | Virtual cell: one observability table rendered by the server |
| `dashboard/src/components/dashboard/CuentistaRow.vue` | The agent row under the board: ask an agent about the open board |
| `dashboard/src/components/dashboard/NanoRefChip.vue` | An inert reference chip waiting beside the agent input |
| `dashboard/src/components/dashboard/dashboardHost.js` | The provide/inject key a board hands to everything below it |

Two more virtual cells live in `dashboard/src/components/trial`: `FeedTemplatesPanel` and `GhostReviewPanel` (see `dashboard/doc/ui/trial-storage-orgs.md`).

## Component tree

```
DashboardDock
├─ DashboardComposer            (while composing a new board)
├─ DashboardBoard               (the active tab)
│  └─ DashboardSplit            (recursive)
│     └─ DashboardSlot
│        ├─ ElementMini → …     (an element; a board leaf becomes DashboardMini → DashboardBoard nested)
│        ├─ SessionActivityCard | ObsTableCard | FeedTemplatesPanel | GhostReviewPanel
│        └─ SlotPicker          (empty, editing)
├─ CuentistaRow → NanoRefChip, MessageBubble, PollCard
└─ ConversationPicker           (share the board to a chat)
```

`DashboardDock` is mounted once by `dashboard/src/layouts/MainLayout.vue`. `DashboardCard` is mounted by `ElementCard` and `ElementFlyout`; `DashboardMini` by `ElementMini`.

## `DashboardDock.vue`

No props. It reads the dashboard store (`dashboard/src/stores/dashboard.js`): `tabs`, `activeTab`, `openTab`, `closeTab`, `nameTab`, `select`, `isEditing`, `setEditing`, and the window state (`isOpen`, `isMinimized`, `isMaximized`, `close`, `minimize`, `toggleMaximize`).

- On opening it calls `dashboardService.listMine` with `ensure: true`, which asks the API to make sure the user has a home board.
- The tab strip has one tab per open board and a last tab that opens `DashboardComposer`.
- The pencil switches edit mode for the active tab. If the board answers that the user cannot write it (`cannot-write`), edit mode is turned off.
- The share button opens `ConversationPicker` with the active board's address.
- Colours, head and inner corners are the grey windows' (`dashboard/doc/ui/shell.md` § The grey windows). The parts of a board read the same dials and fall back to brown outside such a window.
- It provides the render depth for the minis inside the board through `useRenderDepth`.

## `DashboardBoard.vue`

| Prop | Type | Default | Meaning |
|---|---|---|---|
| `dashboardId` | Number | null | The board by row id |
| `address` | String | `''` | Or by address: `skeletons/<hash>` or `dashboards/<hash>` |
| `editing` | Boolean | false | Show the edit strip, dividers' controls and pickers |
| `nested` | Boolean | false | Inside a `DashboardMini`: no strip, the host chain extended |
| `fill` | Boolean | false | The canvas takes the host's full height |

| Emit | Payload |
|---|---|
| `resolved` | The board row plus `leaves` (count of element refs) and `template` |
| `items` | The element refs of the leaves |
| `changed` | Nothing; a save landed |
| `cannot-write` | Nothing; `editing` was asked but the API answered `can_write: false` |

It exposes `load()`.

Loading: an address is first resolved to an id through `refService.summary`, then `dashboardService.get(id)` returns `{ dashboard, layout, template, can_write }`. The layout is `{ v: 2, root }`.

Saving: every `changed` from the tree schedules one `dashboardService.saveLayout(id, layout)` 350 ms later (a debounce), sending a plain copy of the tree. Nothing is saved when `can_write` is false.

The edit strip (editing, writable, not nested) also renames the board through `skeletonService.rename` and saves the board as a template through `dashboardService.saveAsTemplate`.

**Cycle guard.** The board provides `DASHBOARD_HOST` with `{ chain, slotKinds }`. `chain` is the list of addresses of every board above this one plus its own. A slot never offers or accepts an address that is in the chain, so a board cannot contain itself at any depth. `slotKinds` maps a template slot's field name to the kind it declares.

## `DashboardSplit.vue`

| Prop | Type | Default |
|---|---|---|
| `node` | Object, required | A node of the layout tree |
| `editing` | Boolean | false |
| `depth` | Number | 0 |
| `corners` | Array | all four (`tl`, `tr`, `br`, `bl`) |

Emits `changed`.

A node with two `children` draws two panes on a flex axis (`h` side by side, `v` stacked) and a divider between them. Any other node draws a `DashboardSlot`.

- Dragging the divider changes `ratio`, clamped with `clampRatio` so both panes keep `MIN_PANE_W` or `MIN_PANE_H`. `changed` is emitted when the drag ends.
- A double click on the divider resets the ratio to 0.5.
- The join button appears in edit mode only when one of the two panes is an empty leaf; it folds the split into the other pane with `joinSplit`.
- `corners` tells a pane which of its corners touch the board's outer corners, so only those are rounded.
- Slot events are applied here with the tree operations from `dashboard/src/utils/dashboardTree.js`: `split` calls `splitLeaf`, `clear` calls `clearLeaf`, `pick` calls `setLeaf`, `pick-virtual` calls `setVirtual`.

## `DashboardSlot.vue`

Props are the same four as `DashboardSplit`. Emits `split` (with a direction), `clear`, `pick` (with a ref) and `pick-virtual` (with a name).

What a leaf draws:

| Node | Drawn as |
|---|---|
| `virtual: 'session-activity'` | `SessionActivityCard` |
| `virtual: 'feed-templates'` | `FeedTemplatesPanel` |
| `virtual: 'ghost-review'` | `GhostReviewPanel` |
| `virtual: 'obs-table:skeletons/<hash>'` | `ObsTableCard` with that address |
| `leaf` set, render budget spent | The element's nano pill |
| `leaf` set | The element's mini panel (`ElementMini`) |
| empty, editing | `SlotPicker`, a drop target, and two buttons that place the `feed-templates` and `ghost-review` cells |

- The slot accepts an element dragged onto it and emits `pick`.
- The render budget comes from `useRenderBudget` and `budgetExhausted` in `dashboard/src/composables/useRenderDepth.js`. Each nested layer consumes one unit; when none is left the slot draws a pill instead of a mini.
- The slot publishes its own height as the CSS variable `--media-max-h`, the ceiling for media inside it, and carries the `data-media-budget` attribute.
- A template slot shows the field name and, from `slotKinds`, the kind it expects.

## `SlotPicker.vue`

| Prop | Type | Default |
|---|---|---|
| `exclude` | Array | `[]` (addresses not to offer; the host chain) |
| `kindHint` | String | `''` (the kind a template slot declares) |
| `placeholder` | String | a prompt |
| `compact`, `autofocus` | Boolean | false |

Emits `pick` with the element's address. Typing a name searches the user's boards (`dashboardService.listMine`, filtered in the browser) and then elements kind by kind through `refService.search`. Pasting an address (`kind/hash`, with or without the `pathos:` prefix, including the `dashboards/` and `posts/` aliases) offers the one element it resolves to.

## `DashboardComposer.vue`

No props. Emits `created` with the new board and `cancel`. It lists templates through `dashboardService.listTemplates` and creates through `dashboardService.create({ name, templateId, ref, fills })`. The create button is enabled once at least one element is chosen: `ref` for the plain template's single slot, or `fills` (field name to address) for a template with several slots.

## The board's three forms

| Component | Props | Notes |
|---|---|---|
| `DashboardCard` | `dashboard` (Object), `address`, `name` | Built on `useElementCard`. The body is a live `DashboardBoard`; the owner can arrange it in place through the card's edit act. Reads labels through `skeletonService.labels` |
| `DashboardMini` | `dashboard` (Object, required), `address`, `summary`, `labels` | A read-only `DashboardBoard` with `nested` set. Extends the host chain. When its own address is already in the chain, or the render budget is spent, it does not load the board and draws a schematic instead |
| `DashboardMicro` | the chip props: `id`, `path`, `hashStr`, `collapsed`, `linked`, `integrity`, `verify`, `expand`, `display` and others | A `MicroChip` in the `dashboards` kind |

## Virtual cells

**`SessionActivityCard.vue`** has no props. It lists the user's device sessions from `authService.sessions` as a table. The rows are database rows, not chain elements.

**`ObsTableCard.vue`** takes `address` (String, required): the address of an observability table instance. It calls `obsService.table(address)` each time it is shown and draws the returned title, note and markdown table; the screen heatmap table also carries grid lines. Nothing is cached between reads beyond the address-to-id lookup.

## Agent row

**`CuentistaRow.vue`**

| Prop | Type | Meaning |
|---|---|---|
| `dashboardRef` | String | The open board's address |
| `itemRefs` | Array | The addresses of the board's leaves |

Emits `applied`.

Collapsed it is one bar; expanded it shows a chat thread with an agent and an input. It finds the agent entity by name through `GET /api/refs/search`, opens the pair conversation with `chatService.open`, reads it with `chatService.feed` and sends with `chatService.send`. Each ask is sent with `shareRefs`: the board's address, its leaf addresses, and any element dropped onto the input. The agent can read only what is shared this way. Dropped elements wait as `NanoRefChip`s, which resolve nothing until the message is sent. New messages arrive through the events store. Polls in the thread are drawn with `PollCard`; when one is applied the row emits `applied` so the board reloads.

**`NanoRefChip.vue`** takes `address` (String, required) and emits `remove`. It draws the kind's icon and a short hash and performs no request.

## Traps

- The layout tree is mutated in place by the tree operations. Never replace `layout.root` with a copy while panes are mounted: they hold references into the original object.
- Save by emitting `changed` up to the board. A component that calls `saveLayout` itself races the board's debounce.
- A new virtual cell name must be accepted by `api/utils/dashboardLayout.js` as well as drawn by `DashboardSlot`; the API keeps at most 40 characters of an unknown name and requires an address after the colon for the cells that are about an element.
- A board host needs a definite height. `fill` makes the canvas take it; without a height on the host the splits collapse.
- Check the host chain before offering an address in any new picker inside a board, or a board can be nested into itself.
- Nesting is bounded by the render budget. With the budget spent a slot shows a pill and a mini shows a schematic; that is the intended end of the recursion, not an error.
