---
"@applied-entropy/web": minor
"@applied-entropy/vue": minor
"@applied-entropy/styles": patch
---

The app shell's navigation drawer takes focus when it opens and makes the page behind it inert, under the standard backdrop. A press on the backdrop closes it, as Escape and the menu button do.

**Vue apps with client-side routing:** bind `v-model:drawer-open` on `AeAppShell` and set it to `false` after each navigation. Otherwise the drawer stays open and the new page can't be used until it's closed.
