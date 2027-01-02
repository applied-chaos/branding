# @applied-entropy/vue

## 1.13.0

### Minor Changes

- c31fc2b: `AeSegmented` takes an `option` slot for what each option shows, such as a badge. `AeStepper` takes `clamp`; set it to `false` to keep a typed value that is out of range and show an error, and it asks phones for a number pad when only whole numbers fit. `AeSearch` takes `mono` and `autoWidth`, and exposes `focus()`.
- 54f46b5: `AeTable` takes `stackLabels`; set it to `false` to leave column names off stacked rows. Its actions column now shows when the slot is given after it is mounted. `AeEmpty` takes `titleTag` for a heading and a `note` slot under its actions.

### Patch Changes

- f3cc498: `AeField` and `AeFieldset` give their error `role="alert"`, so screen readers announce one that appears.
- f3cc498: `AeListItem` shows and hides its `lead` and `trail` when those slots appear or go after it is mounted.
- @applied-entropy/core@1.13.0

## 1.12.0

### Minor Changes

- 74f4335: `AeCard` takes a `title` slot, several subtitle lines, `actionsLabel` and `moreAriaLabel`; the more link now shows beside `actions`.
- 653fb91: `AeChoiceCard` takes a `body` slot, spaced from its description, for content such as gauges.
- 74f4335: `AeField` `labelTag` can be `h3` or `h4`.
- 74f4335: `AeFieldset` takes `hideLegend`, and `AeCheckGroup` wraps a set of checkboxes or radios.
- f8753aa: `AeFieldset` takes `plain`, leaving its styling to the layout around it.
- 74f4335: `AeInputGroup` takes an `append` slot for content after the suffix.
- 74f4335: Add `AeLinearGauge`: the gauge's label and value above a meter, progress bar or nothing.
- 74f4335: `AeListItem` takes a `note` slot for a second meta line.
- f8753aa: An `AeMenu` checkbox or radio item takes `checkIcon`.
- 74f4335: Add `AeSidebarSwitcher`, the button that opens a sidebar's account or product menu.
- f8753aa: Add `AeStackbars` and `AeStackbarsRow`, the labelled list of stack bars.
- 74f4335: `AeStepper` takes `allowEmpty`, so the field can be blank (`null`). The component is now generic over its value: in a render function write `h(AeStepper<number>, …)`.
- 74f4335: `AeTable` columns take `labelHidden` and a per-row `cellClass`; `rowSelectable` disables rows and `hideBulk` drops the bulk bar.
- 74f4335: Add `AeTableLink` for a table's link or link-like button in a custom cell.
- 74f4335: Add `AeWizardSummary` for a wizard's review step.

### Patch Changes

- e214c62: `AeMenu` groups the items under a header, so screen readers read its name with them.
- 74f4335: `AeMenu` closes when a radio item that links somewhere is chosen.
- @applied-entropy/core@1.12.0

## 1.11.0

### Minor Changes

- ebfe61a: `AeDrawer` takes `stacked` to space the blocks in its body, with no extra gap above a first heading.

### Patch Changes

- @applied-entropy/core@1.11.0

## 1.10.2

### Patch Changes

- f079b54: `AeAlert` and `AeBanner` no longer warn "Invalid prop" when `icon` is an icon name.
- f079b54: Opening or closing `AeMenu`, `AePopover` and `AeNotifications` from their trigger, Escape or a press outside no longer raises a page error, and `aria-expanded` stays in step with the panel.
- @applied-entropy/core@1.10.2

## 1.10.1

### Patch Changes

- @applied-entropy/core@1.10.1

## 1.10.0

### Minor Changes

- aeec4d8: The app shell's navigation drawer takes focus when it opens and makes the page behind it inert, under the standard backdrop. A press on the backdrop closes it, as Escape and the menu button do.

  **Vue apps with client-side routing:** bind `v-model:drawer-open` on `AeAppShell` and set it to `false` after each navigation. Otherwise the drawer stays open and the new page can't be used until it's closed.

### Patch Changes

- aeec4d8: A sidebar longer than the screen opens scrolled to its current page. `AeSidebar` also follows a change of current page.
- @applied-entropy/core@1.10.0

## 1.9.0

### Minor Changes

- 9451ddc: Line, area and bar charts redraw to the width they are shown at, so axis labels keep their 12px or larger size instead of scaling with the SVG, and small charts show fewer ticks. Core adds `fitChartSize`.
- 9451ddc: Each chart is one tab stop. Arrow keys, Home and End move between points, bars, segments and heatmap cells; left and right move a week in a heatmap. Hand-written marks with `data-tip` and `tabindex` get the same through `attachChartTooltips` or `initCharts`. Core adds `syncChartTabStops`, `moveChartFocus` and `focusChartMark`.
- 1c9e6f5: Add an opt-in short view for long tables on phones: under 720px, `table[data-ae-short]` (Vue: `AeTable` `rowAttention`) shows only rows marked `data-attention`, or the first 5 when there are none, until its "Show all" button is used. Tables of 10 rows or fewer stay whole. The `createTable` handle gains `showAll()`.

### Patch Changes

- 379163d: Breadcrumb names that are cut short get their full text as a `title`, and the focus ring on header breadcrumb links is no longer clipped. Core adds `bindBreadcrumbTitles`.
- 379163d: The date picker popover has `role="dialog"`, so its `aria-label` is allowed.
- 892aaa8: Filter lists keep keyboard focus: on the option after choosing it, in the search box or first enabled option after Clear, and on the first enabled option when a list without a search box opens.
- Updated dependencies [379163d]
- Updated dependencies [9451ddc]
- Updated dependencies [9451ddc]
- Updated dependencies [379163d]
- Updated dependencies [1c9e6f5]
  - @applied-entropy/core@1.9.0

## 1.8.1

### Patch Changes

- @applied-entropy/core@1.8.1

## 1.8.0

### Minor Changes

- 09ccd4a: Add `.ae-breadcrumb__item--context` (Vue: `AeBreadcrumb` `context`, `contextHref`, `contextTo`) to show the account or workspace first in an app header breadcrumb while the sidebar is hidden. Long header breadcrumbs now shorten with an ellipsis instead of being cut off.

### Patch Changes

- @applied-entropy/core@1.8.0

## 1.7.0

### Minor Changes

- 8f12b3e: Scrolling tab lists now bring the selected tab into view, on init and on selection change (Native `createTabs` / `data-ae` tabs and Vue `AeTabs`, including link tabs). Only the list scrolls, never the page. Core adds `revealInScroller(scroller, target)`.
- 8f12b3e: Tooltips now render in the top layer, so they show above open menus, popovers and dialogs. `createTooltip` / `[data-ae-tooltip]` tooltips and the Vue `AeTooltip` are manual popovers. `AeMenuItemEntry` gains `tooltip` (typically the reason an item is disabled). `aria-disabled` menu items that carry a description (`data-ae-tooltip`, or `tooltip` in Vue) stay reachable with the arrow keys so keyboard users can read the tooltip.

### Patch Changes

- 2d1a64b: Apps that use both packages no longer double-initialise Vue widgets. Vue components mark the elements they own with `data-ae-vue` (menus, popovers, notifications, split button, date picker, filter select, tabs, tooltips, modals, drawers, command, accordion, app shell, rating, stepper, colour input, dropzone, carousel, audio player), and the web auto-init (`queryAllMatching`) skips them. Fixes ArrowDown moving focus twice in a Vue `AeMenu`.
- Updated dependencies [8f12b3e]
  - @applied-entropy/core@1.7.0

## 1.6.0

### Minor Changes

- 668bfdf: Add `.ae-table__name` (Vue: column `name`): in a `.ae-table--fixed` table the name column takes `--ae-table-name-width` (default 30%), so tables in separate cards line up without inline widths. Vue's actions header cell now carries `.ae-table__actions`, so fixed tables keep the actions column at `--ae-table-actions-width`.

### Patch Changes

- @applied-entropy/core@1.6.0

## 1.5.0

### Minor Changes

- d28c003: Add compact density: `data-density="compact"` on `<html>` or a container (or `AeAppShell` `density="compact"`) sets body and prose text (`--ae-text-body`, 17px) to the UI size (`--ae-text-ui`, 15px) for app chrome. Nothing else changes; the standard scale is unchanged.

### Patch Changes

- @applied-entropy/core@1.5.0

## 1.4.0

### Minor Changes

- ea595bb: Combobox selection is tracked by option value, not input text, so options with identical labels in different groups stay distinct. Native markup sets the initial value with `data-value` on the root (or `data-selected` on an option) and submits via `data-name` (hidden input). `AeCombobox` gains a `name` prop. Clearing the text clears the selection.

### Patch Changes

- @applied-entropy/core@1.4.0

## 1.3.0

### Minor Changes

- d825a7a: Add `ae-cellmap`: a compact grid of square cells coloured by category (`data-tone` 1–6, `free`, `reserved`) or fill level (`data-level` 0–4), with a caption, legend counts, legend-hover dimming in pure CSS, one shared tooltip (`data-ae-cellmap`, in `ae.iife.js`), `createCellmap(el).highlight(keys)`, and `AeCellmap` in Vue. Core adds `cellmapLevel`, `countCellmapTones`, `summariseCellmapBlocks` and `bindCellmapTooltip`.
- ea83b4c: Add the Tier 2 `/diagram` subpath: read-only node-and-edge diagrams laid out by elkjs (layered, orthogonal edges, nested groups), with neighbourhood highlight on hover or focus, a hidden text list of connections, and loading, empty and error states. `@applied-entropy/web/diagram` ships as a self-contained ES module; `ae.iife.js` is unchanged.
- b0a04f7: Extend `ae-stackbar` for capacity bars. `--ae-stackbar-total` on the bar sizes segments against a capacity (CSS only) and shows the free remainder as track; over capacity (`data-over` + `--ae-stackbar-cap`) the bar fills, a tick marks capacity and the overflow is hatched. Keyed segments (`data-key`, `role="img"`, `aria-label`) in a `role="group"` bar link across bars inside `data-ae-stackbar-group` (in `ae.iife.js`): hover or focus highlights the key in every bar, one shared tooltip, arrow keys rove within a bar, Escape clears, `ae:stackbar-highlight` fires; `createStackbarGroup(el)` returns `{ highlight(keys), update, destroy }`. Vue adds `AeStackbar` (`segments`, `label`, `total`, `v-model:highlighted`, `segment-hover`, `segment-click`). Core adds `stackbarCapacity`, `applyStackbarCapacity`, `highlightStackbarKeys`, `syncStackbarTabStops` and `bindStackbarGroup`. The original weight-only markup is unchanged.
- f906f98: Add `.ae-input--auto` (Vue: `AeInput` `autoWidth`) so short values such as a port or a priority size to their content (`field-sizing: content`, minimum 8ch, maximum 100%) instead of filling the whole field. A `size` attribute, or a browser without `field-sizing`, falls back to the native `size` width.
- 32e1cba: Add `.ae-table--top` (Vue: `AeTable` `alignTop`) to align body cells to the top, for rows whose cells hold two lines.
- ea1962d: Add `.ae-table--fixed` (Vue: `AeTable` `fixed`, column `width`) so tables in separate cards keep the same column widths.
- 4aae57b: Add desktop multi-select gestures to bulk-selectable tables (`table[data-ae-bulk]`, Vue: `AeTable` `selectable`): Shift+click or Shift+Space on a row checkbox selects or clears every row from the last clicked row, and Cmd/Ctrl+click (or Shift+click) anywhere on a row outside its controls toggles (or extends to) that row without following `.ae-table__link`. Shift-clicks no longer select text, and each gesture fires one `ae:selection-change` (Vue: one `update:selectedKeys`). Core adds `selectTableRowRange`, `getTableSelectionGesture` and `AE_TABLE_ROW_CONTROL_SELECTOR`.
- d0a0168: Add drag-to-reorder table rows for ordered lists: `table[data-ae-reorder]` with a leading `.ae-table__handle` grip cell (Vue: `AeTable` `reorderable`). Rows move by pointer drag or Alt+Arrow Up/Down on the grip, with a polite announcement, and fire `ae:reorder` (Vue: `reorder`) with `{ from, to, order }`. Core adds `moveTableRow` and the shared reorder helpers.

### Patch Changes

- Updated dependencies [d825a7a]
- Updated dependencies [ea83b4c]
- Updated dependencies [b0a04f7]
- Updated dependencies [4aae57b]
- Updated dependencies [d0a0168]
  - @applied-entropy/core@1.3.0

## 1.2.2

### Patch Changes

- d4f2518: Combobox opens on pointer down on its input, like a native select, showing all options with the selected one active. Pressing again while open closes it.
- @applied-entropy/core@1.2.2

## 1.2.1

### Patch Changes

- 9f5e093: Combobox no longer filters by the selected option's label on open. All options show with the selected one active and scrolled into view; filtering starts once the text is edited.
- @applied-entropy/core@1.2.1

## 1.2.0

### Minor Changes

- bcab53c: Combobox supports option groups. Set `group` on `AeCombobox` options (Vue) or wrap options in `li.ae-combobox__group[role=presentation] > div[role=group][aria-labelledby]` with a `.ae-combobox__heading` and a `ul.ae-combobox__group-list[role=presentation]` for `data-ae-combobox`. Headings are not selectable or reachable by keyboard, search also matches the heading, and groups with no matches hide.

### Patch Changes

- @applied-entropy/core@1.2.0

## 1.1.2

### Patch Changes

- @applied-entropy/core@1.1.2

## 1.1.1

### Patch Changes

- @applied-entropy/core@1.1.1

## 1.1.0

### Minor Changes

- 8dfbd3a: Add `.ae-input-group--auto` (Vue: `AeInputGroup` `autoWidth`) so a search group can share a wrapping `ae-cluster` row with selects and buttons. Fix `td.ae-truncate` / `th.ae-truncate` rendering as `display: block` instead of table cells.

### Patch Changes

- @applied-entropy/core@1.1.0

## 1.0.1

### Patch Changes

- f152f32: Add package `README.md` documentation and MIT `LICENSE` files to all published packages.
- Updated dependencies [f152f32]
  - @applied-entropy/core@1.0.1

## 1.0.0

### Major Changes

- e538fc4: Release Applied Entropy 1.0.0: layered **Core Styles** (`@applied-entropy/styles`), zero-dependency **Headless Core** (`@applied-entropy/core`), HTML-first **Native Helpers** (`@applied-entropy/web` ESM + drop-in bundle + `theme-init`), and 100% self-contained **Vue Components** (`@applied-entropy/vue`) across Tier 1 root entrypoints and Tier 2 domain subpaths (`/charts`, `/logs`, `/media`, `/planning`, `/content`). See `docs/migration-1.0.md` for the full migration guide.

### Patch Changes

- Updated dependencies [e538fc4]
  - @applied-entropy/core@1.0.0
