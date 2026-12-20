# @applied-entropy/core

Framework-agnostic **Headless Core** logic and shared TypeScript types for the Applied Entropy **Design System**. Zero runtime dependencies; consumed by both **Native Helpers** (`@applied-entropy/web`) and **Vue Components** (`@applied-entropy/vue`).

- **Showcase:** https://branding.appliedentropy.dev/
- **Repository:** https://github.com/applied-chaos/branding

## Installation

```sh
pnpm add @applied-entropy/core
```

## Entrypoints

All subpaths are marked `sideEffects: false` for tree-shaking:

| Subpath                          | Contents                                                                                                                                               |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `@applied-entropy/core`          | Theme state, roving focus, anchor positioning fallback, modal/drawer/menu/form/table/tree helpers, and typed `AeIconName` union                        |
| `@applied-entropy/core/charts`   | Line, area, bar, donut, heat map, and scale geometry helpers                                                                                           |
| `@applied-entropy/core/diagram`  | ELK layered layout (`layoutDiagram`), validation, edge descriptions, and neighbourhood lookup for node-and-edge diagrams. Depends on `elkjs` (EPL-2.0) |
| `@applied-entropy/core/logs`     | Log filtering, level helpers, search highlighting, and audit log utilities                                                                             |
| `@applied-entropy/core/media`    | Gallery, lightbox, carousel, media playback, and upload formatting helpers                                                                             |
| `@applied-entropy/core/planning` | Month/week calendar maths, Kanban moves, task tree progress, and Gantt timeline layout                                                                 |
| `@applied-entropy/core/content`  | Invoice totals, currency/date formatting, QR matrix generation, and chat/comment helpers                                                               |

## Licence

MIT (see `LICENSE`).
