# Migrating to Applied Entropy 1.0

Applied Entropy 1.0 is a clean-slate release that replaces the legacy root stylesheet (`css/applied-entropy.css`), monolithic script (`js/ae.js`), static HTML showcase pages, and prototype `vue/` folder with a typed four-package pnpm workspace.

## Package architecture

| Legacy source | 1.0 package | Purpose |
| --- | --- | --- |
| `css/applied-entropy.css`, `css/applied-entropy-icons.css`, `fonts/` | `@applied-entropy/styles` | **Core Styles**: layered CSS tokens, base rules, `.ae-*` components, opt-in `.woff2` fonts (`fonts.css`), and Tabler CSS-mask icons (`icons.css`) |
| Shared maths and helpers | `@applied-entropy/core` | **Headless Core**: zero-dependency TypeScript logic (chart geometry, calendar maths, roving focus, anchor positioning fallback, icon names) |
| `js/ae.js` | `@applied-entropy/web` | **Native Helpers**: modular ESM progressive enhancement (`init`, `observe`), programmatic factories, `confirm()`, `theme-init`, and zero-build drop-in bundle |
| `vue/` | `@applied-entropy/vue` | **Vue Components**: 100% self-contained Vue 3.5+ components (`Ae*`) and composables (`use*`) with zero runtime dependency on `@applied-entropy/web` |
| `css/applied-entropy-tv.css`, `js/ae-tv.js` | `@applied-entropy/tv` (`private: true`) | 10-foot TV specialist layer inside the workspace |
| `broadcast/`, `css/applied-entropy-broadcast.css`, `js/ae-broadcast.js` | `@applied-entropy/broadcast` (`private: true`) | NodeCG broadcast specialist layer inside the workspace |
| `index.html`, `guidelines.html`, `styleguide.html`, `components/` | `apps/showcase` (`private: true`) | Unified interactive **Showcase** |

Brand artwork, fonts, print sheets, and asset build scripts now live under `brand/{assets,fonts,print,tools}/`.

## Consumer installation

### npm and Vite / TypeScript / Vue apps (ESM)

Install the packages you need:

```sh
pnpm add @applied-entropy/styles @applied-entropy/vue
# or for framework-free Native Helpers:
pnpm add @applied-entropy/styles @applied-entropy/web
```

Import **Core Styles** in your entry module. Use `@applied-entropy/styles/all.css` for tokens, base styles, components, self-hosted `.woff2` fonts, and icons together, or import them selectively:

```ts
// Convenience bundle: fonts + icons + Tier 1 Core Styles
import "@applied-entropy/styles/all.css";

// Or compose selectively:
import "@applied-entropy/styles";
import "@applied-entropy/styles/fonts.css";
import "@applied-entropy/styles/icons.css";

// Optional Tier 2 domain styles (tree-shakeable, opt-in):
import "@applied-entropy/styles/charts";
import "@applied-entropy/styles/logs";
import "@applied-entropy/styles/media";
import "@applied-entropy/styles/planning";
import "@applied-entropy/styles/content";
```

Register **Vue Components** (optional plugin for custom router links; `RouterLink` is auto-detected when Vue Router is installed):

```ts
import { createApp } from "vue";
import { createAppliedEntropy } from "@applied-entropy/vue";
import App from "./App.vue";

createApp(App).use(createAppliedEntropy()).mount("#app");
```

Initialise **Native Helpers** in an ESM app:

```ts
import { init, observe, confirm, toast } from "@applied-entropy/web";

const handle = init(document);
// For dynamically injected markup (HTMX, Turbo, partial renders):
const observer = observe(document.body);
```

### Zero-build HTML drop-in bundles

Static HTML and server-rendered pages can consume the built drop-in assets directly without a bundler:

```html
<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <script src="node_modules/@applied-entropy/web/dist/theme-init.min.js"></script>
  <link rel="stylesheet" href="node_modules/@applied-entropy/styles/dist/all.css">
  <script defer src="node_modules/@applied-entropy/web/dist/ae.iife.js"></script>
</head>
```

Package export subpaths for drop-in and bundler resolution:

- `@applied-entropy/styles/all.css`: combined fonts, icons, and Tier 1 Core Styles
- `@applied-entropy/web/bundle`: IIFE drop-in script (`dist/ae.iife.js`) exposing `window.AE` and calling `init(document)` automatically on load
- `@applied-entropy/web/theme-init.min.js`: minified synchronous `<head>` anti-FOUC script
- `@applied-entropy/web/theme-init`: ESM helper exporting `THEME_INIT_SNIPPET`, `getThemeInitSnippet(storageKey?)`, and `applyInitialTheme(storageKey?)` for SSR templates

## Breaking changes in 1.0

### 1. Tier 1 root exports vs Tier 2 domain subpaths

Core application UI lives on the root package entrypoints (`@applied-entropy/styles`, `@applied-entropy/core`, `@applied-entropy/web`, `@applied-entropy/vue`). Specialist domain modules live under five `sideEffects: false` subpaths so they never bloat core app bundles:

| Subpath | Contents |
| --- | --- |
| `/charts` | `AeChart`, `AeSparkline`, `AeBarList`, `AeDonutChart`, `AeHeatmap`, `AeChartLegend`, `mountChart`, `initCharts` |
| `/logs` | `AeLogViewer`, `AeAuditLog`, `AeBuildLog`, `createLogViewer`, `initLogs` |
| `/media` | `AeGallery`, `AeMasonry`, `AePicture`, `AeLightbox`, `AeCarousel`, `AeMediaCard`, `AeAudioPlayer`, `AeTrackList`, `AeAttachmentList`, `AeAvatarWall`, `AeUploadList` |
| `/planning` | `AeCalendar`, `AeKanban`, `AeTaskList`, `AeGantt` |
| `/content` | `AeHero`, `AeBand`, `AeSection`, `AeFooter`, `AeChangelog`, `AePricing`, `AePlan`, `AeInvoice`, `AeRibbon`, `AeProfileHeader`, `AeChat`, `AeComments`, `AeReactions`, `AeQuote`, `AeHowTo`, `AeFootnotes`, `AeQrCode` |

Example Vue import migration:

```ts
// Before (legacy prototype)
import { AeChart } from "@applied-entropy/vue";

// After (1.0)
import "@applied-entropy/styles/charts";
import { AeChart } from "@applied-entropy/vue/charts";
```

### 2. CSS Cascade Layers

All **Core Styles** are wrapped in explicit Cascade Layers:

```css
@layer ae.tokens, ae.base, ae.components, ae.utilities;
```

Unlayered consumer CSS overrides Core Styles naturally without `!important`. If your project uses its own `@layer` order, declare `@layer ae.tokens, ae.base, ae.components, ae.utilities;` ahead of your application layer.

### 3. `.ae-file` split into `.ae-file-input` and `.ae-attachment` / `.ae-attachments`

The legacy stylesheet defined `.ae-file` twice (once for `<input type="file">` and again for media attachment list rows). In 1.0 the two patterns are separated:

- **File input (Tier 1)**: `<input type="file" class="ae-input ae-file-input">` and `<AeFileInput>`
- **Attachment list (Tier 2 `/media`)**: `<ul class="ae-attachments"><li class="ae-attachment">...</li></ul>` and `<AeAttachmentList>`

### 4. Normalised `size` props (`"sm" | "md" | "lg"`)

Boolean size shortcuts have been replaced by a consistent `size?: "sm" | "md" | "lg"` prop across controls:

- `<AeStepper small />` becomes `<AeStepper size="sm" />`
- Buttons, inputs, badges, tags, spinners, and form controls share `AeSize` (`"sm" | "md" | "lg"`), defaulting to `"md"`.

### 5. `AeChart` defaults, locale/timeZone, and `mountChart()` parity

- Default `emptyText` is now `"No data available"` (replacing the legacy `"Bridge"` placeholder copy).
- Axis dates, tooltips, and accessible data tables accept configurable `locale` (defaulting to the document language with an `en-GB` fallback) and `timeZone`.
- `AeChart` manages tooltips and cursor tracking natively without relying on `@applied-entropy/web`.
- Native Helpers gain programmatic `mountChart(el, options)` (from `@applied-entropy/web/charts`) returning `{ update, destroy }` with full SVG, tooltip, and table disclosure parity with `<AeChart>`.

### 6. Self-contained `AeCommand` and top-layer `AeToasts`

- `AeCommand` no longer relies on `js/ae.js` `data-ae-*` document listeners. Keyboard shortcuts (`Cmd/Ctrl+K`), arrow-key navigation, filtering, and dialog dismissal are implemented inside `@applied-entropy/vue` using **Headless Core** helpers.
- `AeToasts` calls native `showPopover()` / `hidePopover()` on its `popover="manual"` container so toasts always render in the browser top layer above open `<dialog>` modals and pause auto-dismiss timers on hover or focus.

### 7. Auto-wired `<AeField>` and unified `confirm()` / `useConfirm()`

- `<AeField>` provides `id`, `aria-describedby`, `invalid`, `disabled`, and `required` state automatically to nested form controls (`<AeInput>`, `<AeSelect>`, `<AeTextarea>`, `<AeStepper>`, `<AeCombobox>`, `<AeDatePicker>`, `<AeOtpInput>`, `<AeTagsInput>`, and others) via `useFieldControl()`.
- Native Helpers export promise-based `confirm(options): Promise<boolean>` from `@applied-entropy/web`.
- Vue apps mount `<AeConfirmHost />` once at the application root and call `const { confirm } = useConfirm()` from `@applied-entropy/vue` for queued, accessible confirmation modals.

### 8. Anti-FOUC theme initialisation

Replace hand-copied inline `localStorage.getItem("ae-theme")` snippets with `@applied-entropy/web/theme-init` (for SSR frameworks) or `@applied-entropy/web/theme-init.min.js` (for static HTML `<head>` tags). Both read the saved `ae-theme` preference and fall back to `prefers-color-scheme` before first paint.
