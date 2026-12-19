---
"@applied-entropy/styles": minor
"@applied-entropy/web": minor
"@applied-entropy/vue": minor
---

Combobox supports option groups. Set `group` on `AeCombobox` options (Vue) or wrap options in `li.ae-combobox__group[role=presentation] > div[role=group][aria-labelledby]` with a `.ae-combobox__heading` and a `ul.ae-combobox__group-list[role=presentation]` for `data-ae-combobox`. Headings are not selectable or reachable by keyboard, search also matches the heading, and groups with no matches hide.
