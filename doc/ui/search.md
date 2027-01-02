# Search bars

This pack covers `dashboard/src/components/search`: one small search bar per kind of element, the list they share with the side viewer's board, and the offer of a copied element. Read it before putting a search field for elements anywhere.

## Files

| Path | Role |
|---|---|
| `dashboard/src/components/search/ElementSearchBar.vue` | The bar: one kind's field, in that kind's colours, with its list as a menu |
| `dashboard/src/components/search/PostSearchBar.vue`, `EntitySearchBar.vue`, `LabelSearchBar.vue`, `NodeSearchBar.vue`, `PathSearchBar.vue`, `SkeletonSearchBar.vue`, `MomentSearchBar.vue`, `LinkSearchBar.vue` | The bar with its kind set. Use these |
| `dashboard/src/components/search/SearchDrop.vue` | The list of results, grouped by kind. The bars and `viewer/SideSearchBoard.vue` draw it |
| `dashboard/src/composables/useElementSearch.js` | The engine: requests, cache, groups, the active row |
| `dashboard/src/composables/useClipboardAddress.js` | The element whose address or hash is on the clipboard |
| `dashboard/src/utils/addressText.js` | `parseAddressText`: which element a piece of text names |
| `dashboard/test/search-bars.mjs` | The browser test of all of it, run through the driver |

## Putting one somewhere

```html
<EntitySearchBar />
<EntitySearchBar pick-only @pick="(row) => addPerson(row.id)" />
```

The first opens the picked person in the side viewer, or as a window where there is none; with Cmd or Ctrl held, always as a window. The second opens nothing and hands the row over. The bar fills the width its parent gives it. The list stands on the page's top layer, so a parent that clips its content does not cut it.

| Prop | Default | Meaning |
|---|---|---|
| `kind` | set by the wrapper | One of `SEARCH_KINDS` |
| `placeholder` | `shared.search.find.<kind>` | The words in the empty field |
| `pickOnly` | false | Hand the row over and open nothing |
| `clipboard` | `'focus'` | When to offer the copied element: `'focus'`, `'open'` (as the bar appears, and on focus) or `'off'` |
| `hostTone` | false | Wear the host's `--search-plate` and `--search-tone` in place of the kind's ink and colour |

It emits `pick` with `{ id, kind, address, hash, primary, secondary }` and has a `focus()` method. A host sets the height with `--search-h` (24px) and the letters with `--search-font` (0.8em).

## The engine

`useElementSearch({ scope, suggested, recent })` returns `q`, `open`, `active`, `pending`, `groups`, `flat`, `showing`, `run`, `move`. `scope` is a ref holding `'all'` or one kind. Each keystroke waits 160 ms, then asks `GET /api/refs/search` once per kind in scope, and `GET /api/search` for the words inside nodes from three characters. Answers are drawn as they land and kept for the session, for every bar on the page. A whole address is looked up as itself and nothing else.

## The copied element

`useClipboardAddress(kinds)` returns `hit`, `look()` and `forget()`. `look()` reads the clipboard and sets `hit` to the element it names, when that element is of one of the kinds `kinds()` returns and the reader may see it. The list then holds that one row while the field is empty.

Text that counts: `posts/<hash>` and `post/<hash>` (any kind but secrets, whole hash or its start), `pathos:<kind>/<hash>`, `[[pathos:<kind>/<hash>|label]]`, a link to one of this platform's pages, or a hash alone.

- The browser asks the person for permission the first time. The question is raised only after a press, and once dismissed it is not raised again until the page reloads.
- Firefox and Safari show a paste button on every read, so there the clipboard is never read. Pasting into the field finds the same element.
- Text that does not read as an address never leaves the browser. Of a hash, only the first 12 characters are sent; the rest is compared in the browser. A copied run of hex may be a key.

## Where they stand

| Host | Bar | What a pick does |
|---|---|---|
| Post maker | posts | Opens it |
| Schema builder | skeletons | Opens it |
| Label maker | labels | Selects it in the workshop |
| Capture | nodes | Opens it |
| Bugs | posts, in the window's own brown | Opens it |
| Chat composer | the kind picked there, in the window's ink | Puts the reference in the text |

The creation windows pass `clipboard="open"`. They sit in `maker/DockHeader.vue`, the head these windows share (`dashboard/doc/ui/makers.md`).
