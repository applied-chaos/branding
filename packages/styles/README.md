# @applied-entropy/styles

**Core Styles** for the Applied Entropy **Design System**: layered CSS tokens (`@layer ae.tokens, ae.base, ae.components, ae.utilities`), `.ae-*` component stylesheets, self-hosted Red Hat `.woff2` variable fonts, and CSS-mask Tabler icons.

- **Showcase:** https://branding.appliedentropy.dev/
- **Repository:** https://github.com/applied-chaos/branding

## Installation

```sh
pnpm add @applied-entropy/styles
```

## Usage

Import the full stylesheet (tokens, base, fonts, icons, Tier 1, and Tier 2):

```ts
import "@applied-entropy/styles/all.css";
```

Or import only Tier 1 **Core Styles** plus the subpaths you use:

```ts
import "@applied-entropy/styles";
import "@applied-entropy/styles/fonts.css";
import "@applied-entropy/styles/icons.css";
import "@applied-entropy/styles/charts";
```

## Entrypoints

| Subpath                                   | Contents                                                                                   |
| ----------------------------------------- | ------------------------------------------------------------------------------------------ |
| `@applied-entropy/styles` / `./index.css` | Tokens, base, Tier 1 components, and utilities                                             |
| `@applied-entropy/styles/all.css`         | Everything (Tier 1, Tier 2, fonts, and icons)                                              |
| `@applied-entropy/styles/fonts.css`       | `@font-face` rules for self-hosted Red Hat Display, Text, and Mono `.woff2` variable fonts |
| `@applied-entropy/styles/icons.css`       | CSS-mask Tabler `.ae-i-*` icon stylesheet                                                  |
| `@applied-entropy/styles/charts`          | Tier 2 charts stylesheet                                                                   |
| `@applied-entropy/styles/diagram`         | Tier 2 node-and-edge diagram stylesheet                                                    |
| `@applied-entropy/styles/logs`            | Tier 2 log viewer, audit log, and build log stylesheet                                     |
| `@applied-entropy/styles/media`           | Tier 2 gallery, lightbox, carousel, media players, and upload list stylesheet              |
| `@applied-entropy/styles/planning`        | Tier 2 calendar, Kanban, task list, and Gantt stylesheet                                   |
| `@applied-entropy/styles/content`         | Tier 2 hero, bands, footer, pricing, invoice, chat, and comments stylesheet                |
| `@applied-entropy/styles/components/*`    | Individual per-component stylesheets                                                       |

## Licence

MIT (see `LICENSE`). Bundled Red Hat variable fonts are licensed under the SIL Open Font License 1.1 (`dist/fonts/OFL.txt`).
