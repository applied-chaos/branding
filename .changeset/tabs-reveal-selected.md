---
"@applied-entropy/core": minor
"@applied-entropy/web": minor
"@applied-entropy/vue": minor
---

Scrolling tab lists now bring the selected tab into view, on init and on selection change (Native `createTabs` / `data-ae` tabs and Vue `AeTabs`, including link tabs). Only the list scrolls, never the page. Core adds `revealInScroller(scroller, target)`.
