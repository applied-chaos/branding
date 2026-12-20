---
"@applied-entropy/core": minor
"@applied-entropy/styles": minor
"@applied-entropy/web": minor
"@applied-entropy/vue": minor
---

Add drag-to-reorder table rows for ordered lists: `table[data-ae-reorder]` with a leading `.ae-table__handle` grip cell (Vue: `AeTable` `reorderable`). Rows move by pointer drag or Alt+Arrow Up/Down on the grip, with a polite announcement, and fire `ae:reorder` (Vue: `reorder`) with `{ from, to, order }`. Core adds `moveTableRow` and the shared reorder helpers.
