---
"@applied-entropy/styles": minor
"@applied-entropy/core": minor
"@applied-entropy/web": minor
"@applied-entropy/vue": minor
---

Extend `ae-stackbar` for capacity bars. `--ae-stackbar-total` on the bar sizes segments against a capacity (CSS only) and shows the free remainder as track; over capacity (`data-over` + `--ae-stackbar-cap`) the bar fills, a tick marks capacity and the overflow is hatched. Keyed segments (`data-key`, `role="img"`, `aria-label`) in a `role="group"` bar link across bars inside `data-ae-stackbar-group` (in `ae.iife.js`): hover or focus highlights the key in every bar, one shared tooltip, arrow keys rove within a bar, Escape clears, `ae:stackbar-highlight` fires; `createStackbarGroup(el)` returns `{ highlight(keys), update, destroy }`. Vue adds `AeStackbar` (`segments`, `label`, `total`, `v-model:highlighted`, `segment-hover`, `segment-click`). Core adds `stackbarCapacity`, `applyStackbarCapacity`, `highlightStackbarKeys`, `syncStackbarTabStops` and `bindStackbarGroup`. The original weight-only markup is unchanged.
