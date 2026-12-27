# @ku6epxboctuk/ui-kit

Personal Svelte 5 UI kit: design tokens, headless behaviour and styled
components, extracted from three projects that each grew their own.

Status: token layer is done. Headless and component layers are being built.

Live gallery: https://ku6epxboctuk.is-a.dev/ui-kit/

## Layers

| Import                            | What it is                                                   | CSS         |
| --------------------------------- | ------------------------------------------------------------ | ----------- |
| `@ku6epxboctuk/ui-kit/tokens.css` | the token contract plus the `tool` theme, light and dark     | yes         |
| `@ku6epxboctuk/ui-kit/kawaii.css` | the second theme preset, light and dark                      | yes         |
| `src/headless/*`                  | `.svelte.ts` state machines, no styles, no markup            | none        |
| `src/components/*`                | Svelte components built on the headless layer and the tokens | own, scoped |

The tokens are the only way a component learns how it should look. A component
never hardcodes a colour, size or duration, and never checks which theme is
active.

## Tokens

71 custom properties, all prefixed `--ui-`, in six groups.

Surfaces:
`--ui-bg --ui-bg-muted --ui-surface --ui-panel --ui-field --ui-hover --ui-selected --ui-backdrop`

Text:
`--ui-fg --ui-fg-secondary --ui-fg-muted --ui-on-accent --ui-on-danger --ui-on-intent`

Lines:
`--ui-line --ui-line-strong --ui-line-w --ui-field-line --ui-field-line-w --ui-focus-ring-w --ui-focus-ring-offset --ui-focus-room`

`--ui-focus-room` is the space a focus ring needs outside a control: the ring
width, the offset and one pixel against subpixel rounding. It is always derived
from the other two, never set by hand.

`--ui-field-line` and `--ui-field-line-w` are the frame of an input, textarea or
field select. They stay one pixel of the strong line, so a field reads as a field
in both themes regardless of the theme-wide line weight.

A control's focus ring is drawn outside its box, so a scroll container clips it
unless the container keeps that room. Use `ScrollArea` for every overflow
container that holds kit controls; it owns the padding and cancels the layout
shift with a negative margin, so the ring stays whole and nothing moves. A plain
`overflow: auto` with real padding, as in `Modal`, is safe too.

Intent:
`--ui-accent --ui-accent-hover --ui-accent-ink --ui-accent-surface --ui-success --ui-success-surface --ui-warning --ui-warning-surface --ui-danger --ui-danger-surface --ui-info --ui-info-surface --ui-focus`

Shape:
`--ui-r-chip --ui-r-control --ui-r-panel --ui-r-pill --ui-shadow-color --ui-shadow-control --ui-shadow-raised --ui-shadow-panel --ui-shadow-pop`

Density and type:
`--ui-control-h-sm|md|lg --ui-space-4|8|12|16|20|24|32|40|48|56|64 --ui-font --ui-font-mono --ui-fs-xs|sm|md|lg|xl --ui-lh --ui-label-font --ui-label-transform --ui-label-track --ui-duration`

Spacing follows one rule: 4px steps up to 24px, then 8px layout steps to 64px.
Each token name equals its pixel value, so `--ui-space-20` covers a 20px inset
and a new step can be added without renumbering or changing existing values.
`scripts/scale.mjs` defines the rule and `scripts/check-tokens.mjs` enforces it
in both themes.

Plus `--ui-brand-seed`, the one input the `tool` theme is generated from.

Intent colours come in six tones only: neutral, accent, success, warning,
danger, info. Domain palettes, such as the task statuses of `xboct-log`, stay in
the application.

`tool` is generated from `tokens/tool.src.css`, where colours are authored as
`hct()`. `pnpm build:themes` transpiles them to plain hex and expands the shared
spacing scale from `scripts/scale.mjs`, so no consumer needs a PostCSS plugin.
`kawaii` is authored in `tokens/kawaii.src.css` in `oklch()` and generated the
same way. Both shipped files stay self-contained.

Both themes live in the `ui-tokens` cascade layer, so any unlayered rule from
the application wins without a specificity fight. The flip side: a bare
`:root { --ui-accent: ... }` now applies to light and dark alike, because it
outranks both kit blocks. Override per mode instead:

```css
:root,
:root[data-ui-mode="light"] {
	--ui-accent: #ff7868;
}

:root[data-ui-mode="dark"] {
	--ui-accent: #ff7868;
}
```

## Using it

```css
@import "@ku6epxboctuk/ui-kit/tokens.css";
@import "@ku6epxboctuk/ui-kit/kawaii.css";
```

```html
<html data-ui-theme="tool" data-ui-mode="dark"></html>
```

`tokens.css` already applies `tool` to `:root`. Pick another look by setting
`data-ui-theme` to `tool` or `kawaii` on any element, and `data-ui-mode` to
`light` or `dark`. Both attributes work on a nested container, which is how the
preview shows four panes on one page.

Fonts are not shipped. The `tool` theme expects `@fontsource/ibm-plex-sans` and
`@fontsource/ibm-plex-mono`, `kawaii` expects `@fontsource/nunito` and
`@fontsource/comfortaa`. If they are missing the stacks fall back and the layout
still holds.

## Headless layer

`src/headless` holds behaviour only: no markup, no CSS, no icons, no strings.
The state machines are `.svelte.ts`, so they use runes and stay reactive when a
component reads them.

```ts
import { createSelect } from "@ku6epxboctuk/ui-kit/headless/select.svelte.ts";
import { createTagInput } from "@ku6epxboctuk/ui-kit/headless/tags.svelte.ts";
import { placePopover } from "@ku6epxboctuk/ui-kit/headless/popover.svelte.ts";
```

`createSelect<T>(config)` owns `open`, `query`, `filtered`, `active` and
`activeIndex`, and returns
`show hide toggle setQuery move moveTo pick pickActive typeahead handleKeydown`.
`handleKeydown` returns whether it consumed the key, so the caller can fall
through. `typeahead(char)` activates the first label that starts with the letters
typed within half a second; feed it printable keys when the list has no search
input. Config: `items` and `getLabel` required, then `getKeywords`, `filter`,
`onPick`, `closeOnPick` (default true), `onOpen`, `onClose`, `onQuery`, `wrap`
(default true).

`createTagInput(config)` wraps a select of suggestions and returns
`text available chips select setText clear add commit remove handleKeydown`. A
commit splits on whitespace and commas, lowercases, drops duplicates and already
chosen tags, then reports the new list through `onChange`. `onUnknown` is
awaited for every committed tag that is not in `suggestions`.

`placePopover(anchor, box, viewport, options)` is the placement of a floating
panel: pure numbers in, `{top, left}` out. `placement` is start, end or side,
`gap` is the distance to the anchor, `margin` is the least distance to the
viewport edge. Both axes are clamped, and the panel goes above the anchor when
there is no room below.

Two things to know:

- `show()` and `hide()` reset the query without telling `onQuery`, so an owner
  that fetches on every keystroke has to clear its own results in `onOpen` and
  `onClose`.
- Keyboard handling is the machine's job, focus and scroll position are the
  component's. `activeIndex` is there for `aria-activedescendant`.

## Styled layer

`src/components` holds the components. Each one reads `--ui-*` tokens only and
exposes `class`, `data-ui` and `data-*` attributes as the escape hatches. None
of them import an icon or hold a user-facing string.

```svelte
import Button from "@ku6epxboctuk/ui-kit/components/Button.svelte";
```

`pnpm build` compiles `src/` into `dist/` with `svelte-package`. Runtime
JavaScript and declarations ship from `dist/`, and `exports` maps each subpath
through its `types` condition. A consumer needs no `paths`, no bundler alias
and no extra tsconfig flag: Node 26 imports plain JavaScript from
`node_modules`, and Svelte bundlers compile `.svelte` and `.svelte.js` modules
with their own compiler.

Every component, with all of its props, types and defaults:
[docs/reference/components.md](https://github.com/Ku6epXBOCTuK/ui-kit/blob/main/docs/reference/components.md).
The file is
generated from `interface Props`, so it cannot drift from the code. A sentence
above a prop in the interface becomes that prop's description.

`Popover` places itself from the anchor rect: below by preference, above when
there is no room, and clamped into the viewport on both axes, so it never lands
at the screen edge. It shows itself only after placing, which is what keeps the
first frame correct. It owns the top layer, outside-click dismissal and Escape;
the trigger stays in the caller, because the trigger is the caller's markup.

`InfoPopover` is a hint on a small trigger. A mouse opens it on hover and leaves
close it; a tap pins it, and a second tap, a click outside or Escape closes it.
With a custom `trigger` snippet, the snippet owns the click and calls `toggle`;
the kit cannot guess which part of your markup is the tap target.

They extend the matching `HTMLButtonAttributes` / `HTMLInputAttributes`, so
`disabled`, `type`, `name`, `aria-*` and event handlers pass straight through.

`Select` cannot style the trigger for you, because the trigger is your snippet.
Put `data-part` on the parts you render and follow the public parts contract in
[`docs/reference/components.md`](docs/reference/components.md) and
`@ku6epxboctuk/ui-kit/manifest`. `TagInput` builds its trigger from the same
parts.

On open, `Select` moves focus into the list, or into the search input when
`searchable` is set, and points `aria-activedescendant` at the active option, so
a screen reader announces what the arrow keys land on. Closing puts focus back
where it was unless the user clicked elsewhere.

`Segmented` is a single-choice control, not a row of independent toggles:
`role=radiogroup` on the group, `role=radio` and `aria-checked` on the segments,
one tab stop, and arrows, Home and End select and move. `wide` stretches it,
`disabled` blocks it, and the checked segment uses the same accent mix as an
active `ToggleChip`.

`FilterChips` is the multi-select counterpart: a `role=group` of `ToggleChip`s
with `aria-pressed`, so several can be on at once. With `allLabel` it adds a
select-all chip that shows pressed only when every option is selected, selects
them all on a partial set and clears the set when everything is already on.
Option value types flow into `value` and `onchange` in both controls, so a
typed union needs no cast.

`Panel` is the container for grouped controls: a title, an optional
description, a body that stacks its children, and a footer separated by a line
for the form actions. `flush` drops the body padding for tables and scroll
areas.

`List` and `ListItem` are the list pair. `List` owns the frame and separators
in three variants: `boxed`, `cards` and `plain`. `ListItem` owns the row inset,
hover surface and layout, and reads the variant from its `List` through
context, so the container and rows cannot disagree. `children` fills the main
area (`data-part="content"`) and `end` pins actions to the right
(`data-part="end"`). `ListItem` extends `HTMLLiAttributes`, so `data-*`,
`draggable` and event handlers pass through.

`Modal` publishes the body inset as `--modal-pad` on `[data-ui="modal"]`, so
snippets can align full-bleed content without repeating the spacing step. A
`footer` snippet renders in a full-width `data-part="footer"` bar below the
scrollable body, for actions that must reach the modal edges.

## Scripts

- `pnpm build:themes` writes `tokens/tool.css` and `tokens/kawaii.css` from
  their `.src.css` sources, expanding `@ui-spacing` from `scripts/scale.mjs`.
  Run it after editing a source or the scale. `pnpm build:themes --check` fails
  when the shipped files are out of date.
- `pnpm check:tokens` asserts that both themes follow the spacing rule, define
  the same 71 names, that a dark block only overrides names from its own light
  block, that no `hct()` reaches a shipped file, and that every `var(--ui-*)`
  in the package and the preview resolves.
- `pnpm build` generates `src/manifest.ts` from the contract and compiles
  `src/` into `dist/` with `svelte-package`. Run it before publishing or
  checking the package.
- `pnpm test` runs the headless specs in `src/**/*.spec.svelte.ts`.
- `pnpm dev` serves the component gallery on port 4322 and opens it in the
  browser, with the four theme and mode combinations side by side plus a form
  page assembled only from the kit's components. `pnpm gallery` does the same
  without opening the browser.
- `pnpm build:gallery` writes a static build of the gallery to `.gallery-dist`.
  The `Deploy gallery` workflow publishes it to GitHub Pages on every push to
  `main`.
- `pnpm check` runs `svelte-check` against `tsconfig.json`.
- `pnpm docs:build` regenerates `docs/reference/components.md` from the
  `interface Props` of every component. Prop descriptions come from the doc
  comment above the prop.
- `pnpm docs:check` fails when the generated reference is out of date.
- `pnpm build:manifest` writes `src/manifest.ts` from the public hook contract.
- `pnpm check:manifest` fails when `src/manifest.ts` is out of date or when
  `data-part` hooks in component sources and the manifest contract diverge in
  either direction.
- `pnpm check:package` packs the tarball, installs it under `node_modules`, and
  imports the plain JavaScript exports on Node 26.
- `pnpm preview` serves the token page on
  [http://localhost:4321/preview/](http://localhost:4321/preview/) with all four
  theme and mode combinations side by side.

## Known properties of the source themes

`tool` keeps the accent and the success tone on neighbouring hues, so a success
badge and an accent badge look alike. That is how `easy-image-tools` looks
today; the kit reproduces it rather than fixing it silently. The same goes for
`--ui-info`, which is magenta in that project.

`kawaii` has no type scale in its source, so `--ui-fs-*` was derived from the
handful of hardcoded sizes the site uses. Treat those five steps as an
approximation until the site is migrated onto them.

## Migration

An application migrates in three moves:

1. Import the tokens and add one `compat.css` that aliases the project's current
   names onto the `--ui-*` ones. Nothing else changes yet, and the look stays
   identical.
2. Replace components one at a time with the kit versions, deleting the matching
   aliases as their last consumer goes.
3. Delete `compat.css` once it is only aliases nobody reads.

`xboct-log` is the first target. It is migrated now: the alias file is gone, the
app reads the `tool` tokens directly, and `pnpm check:tokens` guards the names.

## Census

Which components the four projects actually share, how often each is used, and
what belongs in the kit next:
[docs/census.md](https://github.com/Ku6epXBOCTuK/ui-kit/blob/main/docs/census.md).

## License

[MIT](./LICENSE) © Ku6epXBOCTuK
