# @applied-entropy/core

## 1.13.0

No changes in this release.

## 1.12.0

No changes in this release.

## 1.11.0

No changes in this release.

## 1.10.2

No changes in this release.

## 1.10.1

No changes in this release.

## 1.10.0

No changes in this release.

## 1.9.0

### Minor Changes

- 379163d: Breadcrumb names that are cut short get their full text as a `title`, and the focus ring on header breadcrumb links is no longer clipped. Core adds `bindBreadcrumbTitles`.
- 9451ddc: Line, area and bar charts redraw to the width they are shown at, so axis labels keep their 12px or larger size instead of scaling with the SVG, and small charts show fewer ticks. Core adds `fitChartSize`.
- 9451ddc: Each chart is one tab stop. Arrow keys, Home and End move between points, bars, segments and heatmap cells; left and right move a week in a heatmap. Hand-written marks with `data-tip` and `tabindex` get the same through `attachChartTooltips` or `initCharts`. Core adds `syncChartTabStops`, `moveChartFocus` and `focusChartMark`.
- 379163d: Add `data-ae-stackbar-table` for a `.ae-stackbars` list inside a stackbar group: a "View as table" disclosure with every segment's share, for touch screens. Core adds `stackbarShares`.
- 1c9e6f5: Add an opt-in short view for long tables on phones: under 720px, `table[data-ae-short]` (Vue: `AeTable` `rowAttention`) shows only rows marked `data-attention`, or the first 5 when there are none, until its "Show all" button is used. Tables of 10 rows or fewer stay whole. The `createTable` handle gains `showAll()`.

## 1.8.1

No changes in this release.

## 1.8.0

No changes in this release.

## 1.7.0

### Minor Changes

- 8f12b3e: Scrolling tab lists now bring the selected tab into view, on init and on selection change (Native `createTabs` / `data-ae` tabs and Vue `AeTabs`, including link tabs). Only the list scrolls, never the page. Core adds `revealInScroller(scroller, target)`.

## 1.6.0

No changes in this release.

## 1.5.0

No changes in this release.

## 1.4.0

No changes in this release.

## 1.3.0

### Minor Changes

- d825a7a: Add `ae-cellmap`: a compact grid of square cells coloured by category (`data-tone` 1–6, `free`, `reserved`) or fill level (`data-level` 0–4), with a caption, legend counts, legend-hover dimming in pure CSS, one shared tooltip (`data-ae-cellmap`, in `ae.iife.js`), `createCellmap(el).highlight(keys)`, and `AeCellmap` in Vue. Core adds `cellmapLevel`, `countCellmapTones`, `summariseCellmapBlocks` and `bindCellmapTooltip`.
- ea83b4c: Add the Tier 2 `/diagram` subpath: read-only node-and-edge diagrams laid out by elkjs (layered, orthogonal edges, nested groups), with neighbourhood highlight on hover or focus, a hidden text list of connections, and loading, empty and error states. `@applied-entropy/web/diagram` ships as a self-contained ES module; `ae.iife.js` is unchanged.
- b0a04f7: Extend `ae-stackbar` for capacity bars. `--ae-stackbar-total` on the bar sizes segments against a capacity (CSS only) and shows the free remainder as track; over capacity (`data-over` + `--ae-stackbar-cap`) the bar fills, a tick marks capacity and the overflow is hatched. Keyed segments (`data-key`, `role="img"`, `aria-label`) in a `role="group"` bar link across bars inside `data-ae-stackbar-group` (in `ae.iife.js`): hover or focus highlights the key in every bar, one shared tooltip, arrow keys rove within a bar, Escape clears, `ae:stackbar-highlight` fires; `createStackbarGroup(el)` returns `{ highlight(keys), update, destroy }`. Vue adds `AeStackbar` (`segments`, `label`, `total`, `v-model:highlighted`, `segment-hover`, `segment-click`). Core adds `stackbarCapacity`, `applyStackbarCapacity`, `highlightStackbarKeys`, `syncStackbarTabStops` and `bindStackbarGroup`. The original weight-only markup is unchanged.
- 4aae57b: Add desktop multi-select gestures to bulk-selectable tables (`table[data-ae-bulk]`, Vue: `AeTable` `selectable`): Shift+click or Shift+Space on a row checkbox selects or clears every row from the last clicked row, and Cmd/Ctrl+click (or Shift+click) anywhere on a row outside its controls toggles (or extends to) that row without following `.ae-table__link`. Shift-clicks no longer select text, and each gesture fires one `ae:selection-change` (Vue: one `update:selectedKeys`). Core adds `selectTableRowRange`, `getTableSelectionGesture` and `AE_TABLE_ROW_CONTROL_SELECTOR`.
- d0a0168: Add drag-to-reorder table rows for ordered lists: `table[data-ae-reorder]` with a leading `.ae-table__handle` grip cell (Vue: `AeTable` `reorderable`). Rows move by pointer drag or Alt+Arrow Up/Down on the grip, with a polite announcement, and fire `ae:reorder` (Vue: `reorder`) with `{ from, to, order }`. Core adds `moveTableRow` and the shared reorder helpers.

## 1.2.2

No changes in this release.

## 1.2.1

No changes in this release.

## 1.2.0

No changes in this release.

## 1.1.2

No changes in this release.

## 1.1.1

No changes in this release.

## 1.1.0

No changes in this release.

## 1.0.1

### Patch Changes

- f152f32: Add package `README.md` documentation and MIT `LICENSE` files to all published packages.

## 1.0.0

### Major Changes

- e538fc4: Release Applied Entropy 1.0.0: layered **Core Styles** (`@applied-entropy/styles`), zero-dependency **Headless Core** (`@applied-entropy/core`), HTML-first **Native Helpers** (`@applied-entropy/web` ESM + drop-in bundle + `theme-init`), and 100% self-contained **Vue Components** (`@applied-entropy/vue`) across Tier 1 root entrypoints and Tier 2 domain subpaths (`/charts`, `/logs`, `/media`, `/planning`, `/content`). See `docs/migration-1.0.md` for the full migration guide.
