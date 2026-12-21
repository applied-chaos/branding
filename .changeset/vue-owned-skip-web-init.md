---
"@applied-entropy/web": patch
"@applied-entropy/vue": patch
---

Apps that use both packages no longer double-initialise Vue widgets. Vue components mark the elements they own with `data-ae-vue` (menus, popovers, notifications, split button, date picker, filter select, tabs, tooltips, modals, drawers, command, accordion, app shell, rating, stepper, colour input, dropzone, carousel, audio player), and the web auto-init (`queryAllMatching`) skips them. Fixes ArrowDown moving focus twice in a Vue `AeMenu`.
