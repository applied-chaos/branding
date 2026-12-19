# @applied-entropy/styles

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
