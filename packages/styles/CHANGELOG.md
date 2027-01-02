# @applied-entropy/styles

## 1.13.0

### Patch Changes

- c31fc2b: A field's label no longer turns grey when its stepper is at a limit, only when the control is disabled.

## 1.12.0

### Minor Changes

- 653fb91: `AeChoiceCard` takes a `body` slot, spaced from its description, for content such as gauges.
- f8753aa: Add the `ae-tall` utility, three quarters of the screen's height, for a box such as a console.

### Patch Changes

- 74f4335: Drawers and modals no longer inherit text alignment, wrapping or the cursor from where they sit, such as a table's actions cell.
- f8753aa: An `AeTable` in a flush card gets the same borders and corners as a bare table.
- 74f4335: Stacked tables hide empty cells on phones, so no label shows on its own.

## 1.11.0

No changes in this release.

## 1.10.2

No changes in this release.

## 1.10.1

### Patch Changes

- 9ce3e70: Dialogs inside `.ae-stack` keep their own margin, so modals are centred again and a drawer's footer is no longer cut off.

## 1.10.0

### Patch Changes

- aeec4d8: The app shell's navigation drawer takes focus when it opens and makes the page behind it inert, under the standard backdrop. A press on the backdrop closes it, as Escape and the menu button do.

  **Vue apps with client-side routing:** bind `v-model:drawer-open` on `AeAppShell` and set it to `false` after each navigation. Otherwise the drawer stays open and the new page can't be used until it's closed.

- c005358: Buttons show keyboard focus with the solid 3px `--ae-focus` outline used elsewhere, instead of a faint ring, and read-only fields show the same focus as editable ones.
- c9ab1dc: Fixes for narrow spaces: empty table states fit their card, wide diagrams fade at the edge that has more, linked card arrows stay beside the title, wizard footers wrap instead of cutting off buttons, and long names wrap in checkbox and radio labels and in modal and drawer footer buttons.
- c9ab1dc: Row action buttons in `.ae-table--stack` stay on one line above phone width, instead of stacking and making rows taller.

## 1.9.0

### Minor Changes

- 379163d: Add `data-ae-stackbar-table` for a `.ae-stackbars` list inside a stackbar group: a "View as table" disclosure with every segment's share, for touch screens. Core adds `stackbarShares`.
- 1c9e6f5: Add an opt-in short view for long tables on phones: under 720px, `table[data-ae-short]` (Vue: `AeTable` `rowAttention`) shows only rows marked `data-attention`, or the first 5 when there are none, until its "Show all" button is used. Tables of 10 rows or fewer stay whole. The `createTable` handle gains `showAll()`.
- 379163d: Tables on small screens: `.ae-table--stack` wraps its cells before scrolling, so the row menu stays in view on tablets; text in `.ae-table--fixed` no longer runs into the next column; long unbroken names wrap at 24rem; stacked rows with a checkbox line up their fields, and selected ones have no gaps.

### Patch Changes

- 379163d: Breadcrumb names that are cut short get their full text as a `title`, and the focus ring on header breadcrumb links is no longer clipped. Core adds `bindBreadcrumbTitles`.
- 892aaa8: Buttons with `aria-disabled="true"` and `data-ae-tooltip` show their tooltip on hover, and no longer activate from the keyboard.
- 892aaa8: Fieldset legends keep the field label colour when the charts stylesheet is loaded.
- 379163d: Phone fixes: wizard connectors no longer cross step markers, overflowing tab lists fade at the edge with more tabs, alert buttons sit clear of the text and are 44px high, build log lines wrap, and `.ae-dl--cols` leaves room for values in narrow cards.
- 379163d: The user menu button in an app header keeps its accessible name while the visible name is hidden at narrow widths.
- 892aaa8: Wizard review headings sit one level below the review step's title instead of always being `h4`.

## 1.8.1

### Patch Changes

- f4c6fbc: Long unbroken names wrap in `.ae-table--stack` rows on phones instead of making the table scroll sideways.

## 1.8.0

### Minor Changes

- 09ccd4a: Add `.ae-breadcrumb__item--context` (Vue: `AeBreadcrumb` `context`, `contextHref`, `contextTo`) to show the account or workspace first in an app header breadcrumb while the sidebar is hidden. Long header breadcrumbs now shorten with an ellipsis instead of being cut off.

## 1.7.0

### Minor Changes

- 8f12b3e: Tooltips now render in the top layer, so they show above open menus, popovers and dialogs. `createTooltip` / `[data-ae-tooltip]` tooltips and the Vue `AeTooltip` are manual popovers. `AeMenuItemEntry` gains `tooltip` (typically the reason an item is disabled). `aria-disabled` menu items that carry a description (`data-ae-tooltip`, or `tooltip` in Vue) stay reachable with the arrow keys so keyboard users can read the tooltip.

### Patch Changes

- 4e00050: Page header aside gauges wrap onto rows at narrow widths (auto-fit columns, 9.5rem minimum) so three linear gauges fit at 375px without clipping. Desktop layout is unchanged.

## 1.6.0

### Minor Changes

- 668bfdf: Add `.ae-table__name` (Vue: column `name`): in a `.ae-table--fixed` table the name column takes `--ae-table-name-width` (default 30%), so tables in separate cards line up without inline widths. Vue's actions header cell now carries `.ae-table__actions`, so fixed tables keep the actions column at `--ae-table-actions-width`.

## 1.5.0

### Minor Changes

- d28c003: Add compact density: `data-density="compact"` on `<html>` or a container (or `AeAppShell` `density="compact"`) sets body and prose text (`--ae-text-body`, 17px) to the UI size (`--ae-text-ui`, 15px) for app chrome. Nothing else changes; the standard scale is unchanged.

### Patch Changes

- 51ee388: `.ae-table--fixed` no longer pushes every column after the first out of view in Firefox.

## 1.4.0

No changes in this release.

## 1.3.0

### Minor Changes

- d825a7a: Add `ae-cellmap`: a compact grid of square cells coloured by category (`data-tone` 1–6, `free`, `reserved`) or fill level (`data-level` 0–4), with a caption, legend counts, legend-hover dimming in pure CSS, one shared tooltip (`data-ae-cellmap`, in `ae.iife.js`), `createCellmap(el).highlight(keys)`, and `AeCellmap` in Vue. Core adds `cellmapLevel`, `countCellmapTones`, `summariseCellmapBlocks` and `bindCellmapTooltip`.
- ea83b4c: Add the Tier 2 `/diagram` subpath: read-only node-and-edge diagrams laid out by elkjs (layered, orthogonal edges, nested groups), with neighbourhood highlight on hover or focus, a hidden text list of connections, and loading, empty and error states. `@applied-entropy/web/diagram` ships as a self-contained ES module; `ae.iife.js` is unchanged.
- b0a04f7: Extend `ae-stackbar` for capacity bars. `--ae-stackbar-total` on the bar sizes segments against a capacity (CSS only) and shows the free remainder as track; over capacity (`data-over` + `--ae-stackbar-cap`) the bar fills, a tick marks capacity and the overflow is hatched. Keyed segments (`data-key`, `role="img"`, `aria-label`) in a `role="group"` bar link across bars inside `data-ae-stackbar-group` (in `ae.iife.js`): hover or focus highlights the key in every bar, one shared tooltip, arrow keys rove within a bar, Escape clears, `ae:stackbar-highlight` fires; `createStackbarGroup(el)` returns `{ highlight(keys), update, destroy }`. Vue adds `AeStackbar` (`segments`, `label`, `total`, `v-model:highlighted`, `segment-hover`, `segment-click`). Core adds `stackbarCapacity`, `applyStackbarCapacity`, `highlightStackbarKeys`, `syncStackbarTabStops` and `bindStackbarGroup`. The original weight-only markup is unchanged.
- f906f98: Add `.ae-input--auto` (Vue: `AeInput` `autoWidth`) so short values such as a port or a priority size to their content (`field-sizing: content`, minimum 8ch, maximum 100%) instead of filling the whole field. A `size` attribute, or a browser without `field-sizing`, falls back to the native `size` width.
- 31ee5ae: Add `.ae-stackbars--stacked`: label and value sit above a full-width bar, for narrow cards.
- 32e1cba: Add `.ae-table--top` (Vue: `AeTable` `alignTop`) to align body cells to the top, for rows whose cells hold two lines.
- ea1962d: Add `.ae-table--fixed` (Vue: `AeTable` `fixed`, column `width`) so tables in separate cards keep the same column widths.
- d0a0168: Add drag-to-reorder table rows for ordered lists: `table[data-ae-reorder]` with a leading `.ae-table__handle` grip cell (Vue: `AeTable` `reorderable`). Rows move by pointer drag or Alt+Arrow Up/Down on the grip, with a polite announcement, and fire `ae:reorder` (Vue: `reorder`) with `{ from, to, order }`. Core adds `moveTableRow` and the shared reorder helpers.

### Patch Changes

- d1ad3f9: Drop the page header's top padding when it opens `.ae-app__main`, which already pads the top, so app pages no longer start with a double gap.
- 5cd120c: `.ae-select--auto` keeps its content width inside an `.ae-field` instead of stretching to the column.
- c6c84da: Fix horizontal `.ae-steps` misaligning titles when one step is taller, for example when it holds an action.

## 1.2.2

No changes in this release.

## 1.2.1

No changes in this release.

## 1.2.0

### Minor Changes

- bcab53c: Combobox supports option groups. Set `group` on `AeCombobox` options (Vue) or wrap options in `li.ae-combobox__group[role=presentation] > div[role=group][aria-labelledby]` with a `.ae-combobox__heading` and a `ul.ae-combobox__group-list[role=presentation]` for `data-ae-combobox`. Headings are not selectable or reachable by keyboard, search also matches the heading, and groups with no matches hide.

## 1.1.2

### Patch Changes

- b5db8a4: `.ae-auth` headings now sit 16px above their text, so the gap reads clearly.

## 1.1.1

### Patch Changes

- d7a9fd8: `.ae-auth` headings now sit 8px above their text, and a lead `.ae-help` directly under the heading gets 16px before the next block, so auth cards no longer crowd plain text.

## 1.1.0

### Minor Changes

- 8dfbd3a: Add `.ae-input-group--auto` (Vue: `AeInputGroup` `autoWidth`) so a search group can share a wrapping `ae-cluster` row with selects and buttons. Fix `td.ae-truncate` / `th.ae-truncate` rendering as `display: block` instead of table cells.

## 1.0.1

### Patch Changes

- f152f32: Add package `README.md` documentation and MIT `LICENSE` files to all published packages.

## 1.0.0

### Major Changes

- e538fc4: Release Applied Entropy 1.0.0: layered **Core Styles** (`@applied-entropy/styles`), zero-dependency **Headless Core** (`@applied-entropy/core`), HTML-first **Native Helpers** (`@applied-entropy/web` ESM + drop-in bundle + `theme-init`), and 100% self-contained **Vue Components** (`@applied-entropy/vue`) across Tier 1 root entrypoints and Tier 2 domain subpaths (`/charts`, `/logs`, `/media`, `/planning`, `/content`). See `docs/migration-1.0.md` for the full migration guide.
