---
"@applied-entropy/core": minor
"@applied-entropy/web": minor
"@applied-entropy/vue": minor
---

Add desktop multi-select gestures to bulk-selectable tables (`table[data-ae-bulk]`, Vue: `AeTable` `selectable`): Shift+click or Shift+Space on a row checkbox selects or clears every row from the last clicked row, and Cmd/Ctrl+click (or Shift+click) anywhere on a row outside its controls toggles (or extends to) that row without following `.ae-table__link`. Shift-clicks no longer select text, and each gesture fires one `ae:selection-change` (Vue: one `update:selectedKeys`). Core adds `selectTableRowRange`, `getTableSelectionGesture` and `AE_TABLE_ROW_CONTROL_SELECTOR`.
