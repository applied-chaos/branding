---
"@applied-entropy/styles": minor
"@applied-entropy/vue": minor
---

Add `.ae-input--auto` (Vue: `AeInput` `autoWidth`) so short values such as a port or a priority size to their content (`field-sizing: content`, minimum 8ch, maximum 100%) instead of filling the whole field. A `size` attribute, or a browser without `field-sizing`, falls back to the native `size` width.
