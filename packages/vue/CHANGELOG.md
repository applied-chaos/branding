# @applied-entropy/vue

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
