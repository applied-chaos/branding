---
"@applied-entropy/web": minor
"@applied-entropy/vue": minor
---

Combobox selection is tracked by option value, not input text, so options with identical labels in different groups stay distinct. Native markup sets the initial value with `data-value` on the root (or `data-selected` on an option) and submits via `data-name` (hidden input). `AeCombobox` gains a `name` prop. Clearing the text clears the selection.
