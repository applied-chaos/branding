---
"@applied-entropy/core": minor
"@applied-entropy/styles": minor
"@applied-entropy/web": minor
"@applied-entropy/vue": minor
---

Add an opt-in short view for long tables on phones: under 720px, `table[data-ae-short]` (Vue: `AeTable` `rowAttention`) shows only rows marked `data-attention`, or the first 5 when there are none, until its "Show all" button is used. Tables of 10 rows or fewer stay whole. The `createTable` handle gains `showAll()`.
