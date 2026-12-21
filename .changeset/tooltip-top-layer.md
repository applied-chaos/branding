---
"@applied-entropy/styles": minor
"@applied-entropy/web": minor
"@applied-entropy/vue": minor
---

Tooltips now render in the top layer, so they show above open menus, popovers and dialogs. `createTooltip` / `[data-ae-tooltip]` tooltips and the Vue `AeTooltip` are manual popovers. `AeMenuItemEntry` gains `tooltip` (typically the reason an item is disabled). `aria-disabled` menu items that carry a description (`data-ae-tooltip`, or `tooltip` in Vue) stay reachable with the arrow keys so keyboard users can read the tooltip.
