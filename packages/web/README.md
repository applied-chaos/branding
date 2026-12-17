# @applied-entropy/web

**Native Helpers** for the Applied Entropy **Design System**: HTML-first progressive enhancement (`init`, `observe`), programmatic factories, `confirm()`, `toast()`, theme bootstrap scripts, Tier 2 subpaths, and a zero-build IIFE drop-in bundle.

- **Showcase:** https://applied-chaos.github.io/branding/
- **Repository:** https://github.com/applied-chaos/branding

## Installation

```sh
pnpm add @applied-entropy/styles @applied-entropy/web
```

## Usage (ESM)

```ts
import "@applied-entropy/styles/all.css";
import { init, observe, toast } from "@applied-entropy/web";

const cleanup = init(document);
const stopObserving = observe(document.body);

toast({ title: "Saved", tone: "success" });
```

## Usage (Zero-build HTML drop-in)

Load `theme-init.min.js` synchronously in `<head>` to prevent a light/dark flash before first paint, then load the IIFE bundle:

```html
<script src="node_modules/@applied-entropy/web/dist/theme-init.min.js"></script>
<link rel="stylesheet" href="node_modules/@applied-entropy/styles/dist/all.css" />
<script defer src="node_modules/@applied-entropy/web/dist/ae.iife.js"></script>
```

## Entrypoints

| Subpath                                  | Contents                                                                                        |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `@applied-entropy/web`                   | Tier 1 `init()`, `observe()`, programmatic factories, `confirm()`, `toast()`, and theme helpers |
| `@applied-entropy/web/theme-init`        | Programmatic and SSR theme-init script helper                                                   |
| `@applied-entropy/web/theme-init.min.js` | Minified pre-paint theme bootstrap script for `<head>`                                          |
| `@applied-entropy/web/bundle`            | Zero-build browser IIFE bundle (`dist/ae.iife.js`)                                              |
| `@applied-entropy/web/charts`            | Tier 2 chart mounting and interactive tooltips                                                  |
| `@applied-entropy/web/logs`              | Tier 2 streaming log viewer, audit log, and build log helpers                                   |
| `@applied-entropy/web/media`             | Tier 2 lightbox, carousel, audio player, track list, and upload list helpers                    |
| `@applied-entropy/web/planning`          | Tier 2 calendar, Kanban, task list, and Gantt helpers                                           |
| `@applied-entropy/web/content`           | Tier 2 chat, comments, reactions, invoice print, and QR helpers                                 |

## Licence

MIT (see `LICENSE`).
