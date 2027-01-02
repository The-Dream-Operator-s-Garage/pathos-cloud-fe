# Dashboard CSS: tokens, global classes, mixins and fonts

This pack covers the files in `css/`: what each holds, the design tokens by family with their exact names, the global classes any component may use, and the fonts. Read it before writing a style block, picking a colour or a size, or adding a token.

Paths are relative to `dashboard/src/`.

## Files

| Path | Role |
|---|---|
| `css/app.scss` | The one global stylesheet (listed in `dashboard/quasar.config.js`): loads the fonts, imports the four partials in order, sets the body background and base type. |
| `css/_tokens.scss` | Every design token: Sass variables (`$name`) for the palette and one `:root` block publishing them as CSS custom properties, plus the phone overrides. |
| `css/_mixins.scss` | Sass mixins for glass, carved surfaces, backgrounds, rings, scrollbars and the base chip. |
| `css/_utilities.scss` | Small single-purpose classes built on the tokens and mixins. |
| `css/_components.scss` | Global component classes shared across folders: dock windows and bars, traffic dots, side heads, the footer button, the return halo. |
| `css/quasar.variables.scss` | Maps Quasar's brand variables onto the tokens. |
| `css/fonts/nasalization.otf` | The display typeface, served from the bundle. |

Import order in `css/app.scss`: tokens, mixins, utilities, components. A component's own `<style>` block reads tokens as CSS custom properties (`var(--ink)`); only the scss partials and `css/quasar.variables.scss` can read the `$` variables.

## Fonts

| Token | Stack | Used for |
|---|---|---|
| `--font-display` | Nasalization, then Orbitron, then sans-serif | Brand type: every `.q-btn`, the `.text-h1` to `.text-h6` classes, the class `.nasalization`. |
| `--font-mono` | Space Mono, then monospace | Hashes, addresses, counters: the classes `.mono` and `.text-hash`. |
| `--font-body` | Inter, Helvetica Neue, system-ui, sans-serif | The body. |
| `--font-size-body` | 14px | |

Nasalization is declared with `@font-face` in `css/app.scss` from the local file. Space Mono is imported from Google Fonts in weights 400 and 700 (and 400 italic); no other weight exists, so a `font-weight` of 500 or 600 on mono text draws as one of those two. Quasar additionally loads Roboto and the two Material icon sets (`dashboard/quasar.config.js`, `extras`).

## Tokens

All custom properties are declared on `:root` in `css/_tokens.scss`. A palette token named `--indigo-6` has a Sass twin `$indigo-6`. Names below are exact.

### Ink, paper and surfaces (the neutral base)

| Family | Names |
|---|---|
| Ink (text and line colour) | `--ink`, `--ink-1`, `--ink-2`, `--ink-soft`, `--ink-mute`, `--ink-glow`, and the triplets `--ink-rgb`, `--ink-rgb-deep` for use inside `rgba()` |
| Paper | `--paper`, `--paper-card`, `--paper-mute`, `--paper-line`, `--paper-line-2` |
| Surface | `--surface-1` to `--surface-4`, `--surface-glass`, `--surface-glass-soft`, `--surface-glass-strong` |
| Smoke (scrims) | `--smoke`, `--smoke-mid`, `--smoke-strong` |
| Accent | `--accent` (equal to `--coral`), `--coral`, `--coral-soft`, `--coral-deep`, `--coral-rgb` |
| Status | `--positive`, `--negative`, `--info`, `--warning` |
| Cream | `--light-cream`, `--plaque-flat` (the flat cream of lips and plaques), `--plaque-coat` (the same as a layered coat) |

### Colour ramps

Numbered steps of one hue. Only the steps listed exist.

| Ramp | Steps |
|---|---|
| `--grey-*` | 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| `--brown-*` | 1, 2, 3, 4, 5, 6, 7, 8, 10, and `--brown-7-rgb` |
| `--indigo-*` | 1 to 11, and `--indigo-6-rgb` |
| `--teal-*` | 1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13, and `--teal-7-rgb` |
| `--lime-*` | 1, 2, 3, 4, 6, 7, 8, 9, 10, 11, and `--lime-deep` |
| `--red-*` | 1, 3, 4, 7, 9, 10, 11, 13, and `--red-7-rgb` |
| `--orange-*` | 1, 2, 3, 4, 8, 10, 11, 12 |
| `--deep-orange-*` | 4, 11, 12 |
| `--yellow-*` | 1, 2, 3, 9, 10, 11, `--yellow-deep`, `--yellow-10-rgb` |
| `--deep-purple-*` | 1, 2, 9, 11 |
| `--pink-*` | 1, 9 |
| `--cyan-11` | single step |
| `--aqua-*` | 1 to 4, `--aqua-rgb` |
| Pastels | `--cake-green`, `--cake-lemon`, `--cake-pink`, `--cake-purple`, `--neon-blue`, `--neon-pink`, `--neon-lemon`, `--neon-mid-blue`, `--neon-mid-pink` |

Kind colours are not chosen from these ramps in a component. A component takes them from `kindFor(kind)` in `utils/kinds.js` and receives them as a local custom property: `--kind-accent` / `--kind-ink` on chips, `--mini-accent` / `--mini-ink` on minis, `--card-accent` / `--card-ink` on cards.

### Shape and depth

| Family | Names |
|---|---|
| Radius | `--radius-xs` (0.25em), `--radius-sm` (0.5em), `--radius-md` (0.85em), `--radius-lg` (1.25em), `--radius-xl` (2.5em), `--radius-pill`; `--window-r` (10px), the corner of the side viewer and the creation windows; `--window-inner-r` (6px), everything inside a grey window |
| Border | `--border-ink`, `--border-hair`, `--border-light`, `--border-line` (each a full `border` value) |
| Shadow | `--shadow-carved`, `--shadow-carved-pressed`, `--shadow-card`, `--shadow-soft`, `--shadow-raised`, `--shadow-side-edge`, `--rail-lip-cast` |

Radii are in `em` (except `--window-r`, `--window-inner-r` and the pill): they scale with the font size of the element they are used on.

### Element families

| Family | Names | Used by |
|---|---|---|
| Mini panels | `--mini-coat`, `--mini-coat-rgb`, `--mini-coat-alpha`, `--mini-rule`, `--mini-rule-hover`, `--mini-blur`, `--mini-well-gap`, `--mini-well-rule`, `--mini-well-r-top`, `--mini-well-pad-y`, `--mini-chip-zone-pad`, `--mini-chip-zone-gap` | `components/shared/MiniPanel.vue`, `components/shared/MiniHead.vue` |
| Cards | `--card-veil`, `--card-coat` | `components/shared/CardPanel.vue` |
| Embeds | `--embed-rule`, `--embed-rule-w`, `--embed-shadow` | `components/shared/EmbedFrame.vue` |
| Skeleton surfaces | `--skeleton-coat`, `--skeleton-key-coat`, `--skeleton-rule`, `--skeleton-rule-strong`, `--skeleton-ink`, `--skeleton-ink-mute`, `--skeleton-hover`, `--skeleton-accent`, `--skeleton-chip-ink` | skeleton tables and minis |
| Path surfaces | `--path-coat`, `--path-well`, `--path-rule`, `--path-rule-strong`, `--path-hover`, `--path-bond`, `--path-accent`, `--path-ink`, `--path-chip-ink` | path minis and lanes |
| Entity | `--entity-accent`, `--entity-ink` | entity chips and windows |
| Verdicts | `--verdict-ok`, `--verdict-ok-rim`, `--verdict-chained`, `--verdict-chained-rim`, `--verdict-chained-glow` | the integrity dots on chips |
| Return halo | `--halo-yellow`, `--halo-yellow-rgb` | the class `.nav-return-halo` |

### Dock colourways

Each creation dock has a four-token colourway: `-flat` (the solid tile), `-contrast` (the ink), `-veil` and `-coat` (the window's layered background).

| Dock | Tokens |
|---|---|
| Post maker | `--maker-flat`, `--maker-contrast`, `--maker-veil`, `--maker-coat`, plus `--maker-pale`, `--maker-deep`. The contrast is `--indigo-10`, the post kind's `ink`, so the window matches a post in the side viewer |
| Capture | `--uploader-flat`, `--uploader-contrast`, `--uploader-veil`, `--uploader-coat` |
| Schema builder | `--schemas-flat`, `--schemas-contrast`, `--schemas-veil`, `--schemas-coat` |
| Label maker | `--labels-flat`, `--labels-contrast`, `--labels-veil`, `--labels-coat` |
| Bug dock | `--bugs-flat`, `--bugs-contrast`, `--bugs-veil`, `--bugs-coat` |
| Chat | `--chat-coat`, `--chat-ink`, `--chat-ink-mute`, `--chat-line`, `--chat-pale`, `--chat-mine`, `--chat-side`, `--chat-side-row`, `--chat-side-ink`, `--chat-side-mute`; the bubbles read `--chat-tone-1`, `--chat-tone-2`, `--chat-tone-3`, `--chat-tone-4`, `--chat-tone-10`, grey outside the window and cyan inside it |
| Identity | `--identity-veil`, `--identity-coat`, `--identity-head`, `--identity-head-ink`, `--identity-head-mute`, `--identity-frieze`, `--identity-frieze-wave` |

### Chrome dimensions

These are the numbers several components must agree on. Read the token; never restate the value.

| Token | Value | Meaning |
|---|---|---|
| `--media-tabs-h` | `--media-tabs-band` plus `--media-tabs-rim` (31px) | Height of the top rail. |
| `--header-y` | 0px, rewritten at runtime | How far the rail has slid down. |
| `--top-chrome-h` | `--header-y` plus `--media-tabs-h` | Where content under the rail starts. |
| `--media-tabs-check-cell` | 6px | The rail's square cell; also the snap unit of the feed container. |
| `--mtab-row-h` | 8px | Height of one row of parked-window tabs. |
| `--media-tabs-back-w`, `--media-tabs-pair-w`, `--media-tabs-hex-w`, `--media-tabs-sep`, `--media-tabs-wall-w`, `--media-tabs-park-h`, `--media-tabs-rail-gap`, `--media-tabs-lead`, `--media-tabs-frieze-pad`, `--media-tabs-frieze-h` | | Widths and gaps of the rail's pieces. |
| `--nav-bar-h` | 37px | Height of the footer bar. `--nav-footer-h` equals it. |
| `--nav-trail-h`, `--nav-chip-h`, `--nav-band-h` | 30px, the same, plus 2px | Height of the footer's chips and of the band they sit in. |
| `--nav-cell` | a fifth of the band (6px) | The footer's square cell. |
| `--nav-chat-cells`, `--nav-pins-cells` | 21, 17 | Width of the chat and pins strips in cells; `--chat-strip-w` and `--pins-strip-w` are derived. |
| `--nav-id-w`, `--nav-dash-w`, `--dock-rail-w` | 42px each (`--nav-id-w` widens on desktop, see below) | The identity slot, the dashboard button, the collapsed side column. |
| `--dock-bar-h` | 30px | Height of a dock or window title bar. |
| `--dock-stack-h` | 63vh | Default height of a dock window. |
| `--stack-w`, `--stack-head-w`, `--stack-free-r` | 240px, 228px, derived | The navigation stack's width, head and resting place. |
| `--side-item-h`, `--side-item-gap` | 36px, 4px | A row of the stack or pins list. |
| `--traffic-d`, `--traffic-gap`, `--traffic-w` | 14px, 8px, derived | The three window dots. |
| `--frieze-h` | 2.1vh | Thickness of the wave friezes. |
| `--strip-shoulder`, `--strip-tile-w`, `--strip-lane-radius`, `--strip-phone-w`, `--strip-coat`, `--strip-well`, `--strip-rule`, `--strip-ink` | | The footer's strips (chat, pins). |
| `--typing-piece-w`, `--typing-piece-join` | 0px until the typing piece mounts | Room the typing piece takes on the rail. |
| `--phone-feed-reserve` | 35px | The column a phone keeps free beside the feed. |

Footer band paint: `--nav-band-veil`, `--nav-band-rule`, `--nav-band-check`, `--nav-band-paint-tint`, `--nav-band-tile-edge`, `--nav-band-check-cream`, `--nav-band-check-line`, and `--nav-jig-t`.

Puzzle joints (the notched edges where footer and rail pieces meet): the `--jig-*` family (`--jig-d` is the joint's depth, equal to the rail cell; `--jig-shape`, `--jig-shape-2`, `--jig-shape-4`, the `--jig-band-*`, `--jig-flat-l*`, `--jig-flat-r*`, `--jig-cap-l*`, `--jig-cap-r*` masks and tones) and the `--foot-jig-*` family (`--foot-jig-piece`, `--foot-jig-chat`, `--foot-jig-pins`, `--foot-jig-id`, `--foot-jig-dash`, each with a `-rim`, plus `--foot-jig-piece-bevel` and `--foot-jig-piece-rim-1`).

### Overrides by scope and width

`css/_tokens.scss` ends with the only re-declarations:

| Where | Tokens |
|---|---|
| inside `.side-viewer__nav` | `--jig-d` and `--media-tabs-check-cell` follow `--side-viewer-cell`, and `--jig-shape`, `--jig-band-outer` are recut for it |
| `@media (min-width: 1024px)` | `--nav-id-w` is 164px |
| `@media (max-width: 600px)` | `--strip-phone-w` is nine footer cells and `--pins-strip-w` equals it; `--traffic-d` is 20px and `--traffic-gap` 10px |

The 600px breakpoint is the one `stores/windows.js` uses for `isMobile`.

## Mixins (`css/_mixins.scss`)

| Mixin | Produces |
|---|---|
| `glass($alpha, $blur)`, `glass-light($alpha)`, `glass-strong($alpha)` | A translucent white background with a backdrop blur. |
| `glass-dark($alpha)` | A translucent ink background with `--shadow-card`. |
| `carved($alpha)`, `carved-pressed` | A raised or pressed panel: `--border-ink`, `--radius-md`, the carved shadows. |
| `raised-border` | `--border-ink` with `--shadow-raised`. |
| `card` | `glass-light`, `--border-line`, `--radius-md`, a hover lift. |
| `inset-font`, `anti-inset-font` | Embossed and debossed text shadows. |
| `neon-bg-surface`, `neon-bg-aqua`, `neon-bg-cake`, `neon-bg-candy` | Radial gradient backgrounds. |
| `ink-ring($color, $alpha)` | A 1px border with a 3px soft ring. |
| `scrollbar-ink` | A thin ink scrollbar. |
| `chip` | The base pill: inline-flex, small padding, round ends. |

The mixins are used by `css/_utilities.scss` and `css/_components.scss`. A component's own style block does not have them unless it imports the partial itself; components reach the same effects through the utility classes.

## Utility classes (`css/_utilities.scss`)

| Group | Classes |
|---|---|
| Backgrounds | `.bg-base` (the default page bed), `.bg-surface`, `.bg-aqua`, `.bg-cake`, `.bg-candy`, `.bg-gral`, `.bg-grid`, `.neon-aqua`, `.neon-surface`, `.neon-cake`, `.neon-candy` |
| Glass | `.glass`, `.glass-light`, `.glass-soft`, `.glass-dark` |
| Type | `.nasalization`, `.mono`, `.inset-font`, `.anti-inset-font`, `.text-title`, `.text-hash`, `.overflowed` (one line with ellipsis) |
| Text colour | `.text-ink`, `.text-ink-soft`, `.text-accent`, `.text-dim` |
| Size steps | `.font-6`, `.font-7`, `.font-8`, `.font-9`, `.font-10`, `.font-12`, `.font-13` (0.6em to 1.3em) |
| Radius | `.rounded-xs`, `.rounded-sm`, `.rounded-md`, `.rounded-lg`, `.rounded-xl`, the sided `.rounded-u`, `.rounded-d`, `.rounded-l`, `.rounded-r`, and numbered aliases (`.rounded-1`, `.rounded-2`, `.rounded-3`, `.rounded-10`, `.rounded-u-1`, `.rounded-l-1`, `.rounded-l-2`, `.rounded-r-2`) |
| Borders | `.borders`, `.borders-light`, `.borders-line`, `.borders-soft`, `.grey-square`, `.grey-border-3`, `.grey-border-5`, `.grey-sides`, `.grey-bottom`, `.grey-sides-v`, `.blue-grey-square` |
| Layout | `.full`, `.child`, `.fit`, `.container-v`, `.hidden-overflow`, `.scrollbar-ink` |

`.text-accent` is the ink colour, not the coral accent.

## Global component classes (`css/_components.scss`)

| Class | What it is |
|---|---|
| `.dock-window` | The base of every dock window and of the stack and pins windows. Variants: `.dock-window--creation`, `.dock-window--chat`, `.dock-window--dashboard`, `.dock-window--grey`, `.dock-window--sizable`; states `is-max`, `is-split-left`, `is-split-right`, `is-edit`. |
| `.dock-bar` | A window's title bar, with `.dock-bar__icon`, `.dock-bar__title`, `.dock-bar__meta`, `.dock-bar__action`, and the variant `.dock-bar--park`. |
| `.traffic`, `.traffic__dot` | The three window dots; modifiers `traffic__dot--red`, `traffic__dot--yellow`, `traffic__dot--green`. |
| `.dock-tabs`, `.dock-tab` | The draft tabs inside a dock, with `.dock-tab__icon`, `.dock-tab__label`, `.dock-tab__x`. The post maker and the capture window wear the denser row of `maker/DockTabs.vue`. |
| `.dock-side-head` | The head button of a parked side window. |
| `.side-head` | The title row of the stack and pins panels, with `.side-head__title`, `.side-head__glyph`, `.side-head__label`, `.side-head__open`. |
| `.flyout-window`, `.flyout-window__frieze`, `.flyout-window__well` | The shared frame of floating windows. |
| `.nav-btn` | A footer bar button. |
| `.strip-grip`, `.strip-grip-rule` | The drag grip of a footer strip. |
| `.label-dock` | The label maker's window frame. |
| `.nav-return-halo` | The highlight put on the element a reader returned from; animated by the keyframes `nav-halo-fade`. |
| `.pioneer-gold` | The gold treatment of a pioneer entity's chip. |
| `.md-rendered` | Typography for a block of rendered markdown outside `MarkdownBody`'s own class. |
| `.pathos-card`, `.label-chip`, `.label-scroll-row`, `.path-breadcrumb`, `.my-menu-link`, `.maker-overlay`, `.maker-dialog`, `.interaction-bar`, `.interaction-group`, `.int-btn`, `.int-btn-text`, `.int-count`, `.int-sep`, `.picker-popup-light`, `.drawer-frieze` | Older shared pieces still referenced by pages and pickers. |
| transition `dock-slide` | The enter and leave classes `dock-slide-enter-active` and `dock-slide-leave-active` for a dock rising from the footer. |

State classes set on `<html>` by scripts, which global rules key on: `is-dock-edge` (a dock edge is being resized), `is-puzzle-seam`, `is-puzzle-gliding`, `has-typing-piece`, `is-feed-railed`, `is-pane-feed`, `is-pane-viewer`.

## Quasar brand mapping (`css/quasar.variables.scss`)

`$primary` is `$ink`, `$secondary` is `$aqua-4`, `$accent` is `$cake-purple`, `$dark` is `$ink-1`, `$dark-page` is `$ink`; `$positive`, `$negative`, `$info` and `$warning` are the tokens of the same name. Quasar's `color="primary"` is therefore the ink colour.

## Rules and traps

- Take every colour, radius, shadow and chrome dimension from a token. If a value is needed twice and has no token, add the token to `css/_tokens.scss`.
- A dial that only one component and its hosts use (for example `--frieze-check-cell` or `--kind-accent`) is declared by that component, not in `css/_tokens.scss`. Read it with a fallback: `var(--frieze-check-cell, 4px)`.
- Use the `-rgb` triplets for transparency: `rgba(var(--ink-rgb), 0.18)`. A hex token cannot be made translucent.
- An inner box is never rounder than its container. Nest radii from the same token family, down to square.
- Glass (`backdrop-filter`) creates a containing block for `position: fixed` descendants. Do not put a fixed child inside a glass panel.
- Space Mono has two weights; pick 400 or 700.
- `--frieze-h` is in `vh`, so wave friezes change thickness with the window height; cell-based pieces (`--nav-cell`, `--media-tabs-check-cell`) are whole pixels and must stay so.
- The dashboard lints without semicolons in script; scss keeps its semicolons.
