<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/assets/readme-header-dark.svg">
  <img alt="Applied Entropy: Making something useful out of chaos." src="brand/assets/readme-header-light.svg" width="100%">
</picture>

The **Applied Entropy Design System**: brand identity assets, **Core Styles**, **Headless Core**, **Native Helpers**, **Vue Components**, **Showcase**, and **Platform Kits** for [mintopia](https://github.com/mintopia)'s open source and commercial software studio.

- [`DESIGN.md`](DESIGN.md): the **Design System** specification as tokens, rules, and prose
- [`GLOSSARY.md`](GLOSSARY.md): canonical project vocabulary
- [`docs/migration-1.0.md`](docs/migration-1.0.md): clean-slate 1.0 migration guide and consumer installation paths
- [`apps/showcase/`](apps/showcase/): unified **Showcase** (Brand Board, Guidelines, Foundations, side-by-side **Native Helpers** and **Vue Components** reference, 31 full-page examples, and **Platform Kits**)
- [`platforms/`](platforms/): non-web **Platform Kits** (SwiftUI, WinUI, GTK, Jetpack Compose, Compose for TV, Electron, Tauri, and TV Web)

## Workspace packages

| Package | Directory | Published | Role |
| --- | --- | --- | --- |
| `@applied-entropy/styles` | [`packages/styles/`](packages/styles/) | Public npm | **Core Styles**: layered CSS tokens (`@layer ae.tokens, ae.base, ae.components, ae.utilities`), `.ae-*` components, self-hosted `.woff2` fonts (`fonts.css`), Tabler CSS-mask icons (`icons.css`), and Tier 2 subpaths (`/charts`, `/logs`, `/media`, `/planning`, `/content`) |
| `@applied-entropy/core` | [`packages/core/`](packages/core/) | Public npm | **Headless Core**: zero-dependency pure TypeScript logic (chart geometry, calendar maths, roving focus, anchor positioning fallback, icon names) |
| `@applied-entropy/web` | [`packages/web/`](packages/web/) | Public npm | **Native Helpers**: HTML-first progressive enhancement (`init`, `observe`), programmatic factories, `confirm()`, `theme-init`, Tier 2 subpaths, and zero-build drop-in bundle |
| `@applied-entropy/vue` | [`packages/vue/`](packages/vue/) | Public npm | **Vue Components**: 100% self-contained Vue 3.5+ components (`Ae*`) and composables (`use*`) with zero runtime dependency on `@applied-entropy/web` |
| `@applied-entropy/tv` | [`packages/tv/`](packages/tv/) | Private | 10-foot TV specialist layer (`ae-tv-*`, 1920 x 1080 stage, remote focus, waves) |
| `@applied-entropy/broadcast` | [`packages/broadcast/`](packages/broadcast/) | Private | NodeCG stream graphics specialist bundle (`ae-bc-*`); see [`packages/broadcast/README.md`](packages/broadcast/README.md) |
| `@applied-entropy/showcase` | [`apps/showcase/`](apps/showcase/) | Private | Vite static **Showcase** deployed to GitHub Pages |

Brand source files live in `brand/`: SVG and PNG artwork in [`brand/assets/`](brand/assets/), Red Hat variable fonts in [`brand/fonts/`](brand/fonts/), print templates in [`brand/print/`](brand/print/), and asset generation scripts in [`brand/tools/`](brand/tools/).

## Quick start

### npm / Vite / Vue (ESM)

```sh
pnpm add @applied-entropy/styles @applied-entropy/vue
# or for Native Helpers without Vue:
pnpm add @applied-entropy/styles @applied-entropy/web
```

```ts
import "@applied-entropy/styles/all.css";
import { createApp } from "vue";
import { createAppliedEntropy } from "@applied-entropy/vue";
import App from "./App.vue";

createApp(App).use(createAppliedEntropy()).mount("#app");
```

### Zero-build HTML drop-in

Link `@applied-entropy/styles/all.css`, add `@applied-entropy/web/theme-init.min.js` in `<head>` to prevent a light/dark theme flash before first paint, and load `@applied-entropy/web/bundle` (`dist/ae.iife.js`):

```html
<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <link rel="icon" href="brand/assets/favicon.svg" type="image/svg+xml">
  <script src="node_modules/@applied-entropy/web/dist/theme-init.min.js"></script>
  <link rel="stylesheet" href="node_modules/@applied-entropy/styles/dist/all.css">
  <script defer src="node_modules/@applied-entropy/web/dist/ae.iife.js"></script>
</head>
```

See [`docs/migration-1.0.md`](docs/migration-1.0.md) for selective CSS imports, Tier 2 subpath exports (`/charts`, `/logs`, `/media`, `/planning`, `/content`), and SSR `theme-init` helpers.

### Local development

```sh
pnpm install
pnpm build
pnpm --filter @applied-entropy/showcase dev
```

Run workspace checks:

```sh
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
```

## Lockups

| | Light | Dark |
| --- | --- | --- |
| Stacked | <img src="brand/assets/lockup-stacked-light.svg" alt="Stacked lockup, light" height="90"> | <img src="brand/assets/lockup-stacked-dark.svg" alt="Stacked lockup, dark" height="90"> |
| Horizontal | <img src="brand/assets/lockup-horizontal-light.svg" alt="Horizontal lockup, light" height="40"> | <img src="brand/assets/lockup-horizontal-dark.svg" alt="Horizontal lockup, dark" height="40"> |
| Mono | <img src="brand/assets/lockup-stacked-mono-ink.svg" alt="Mono ink lockup" height="90"> | <img src="brand/assets/lockup-stacked-mono-white.svg" alt="Mono white lockup" height="90"> |

Use stacked where there is room, horizontal for navs and headers, and mono for one-colour print, embroidery, and engraving.

## The flask

| Full | Small | Mono | Reversed | Small reversed |
| --- | --- | --- | --- | --- |
| <img src="brand/assets/mark.svg" alt="Full flask mark" height="96"> | <img src="brand/assets/mark-small.svg" alt="Small flask mark" height="48"> | <img src="brand/assets/mark-mono-ink.svg" alt="Mono flask mark" height="96"> | <img src="brand/assets/mark-reversed.svg" alt="Reversed flask mark" height="96"> | <img src="brand/assets/mark-small-reversed.svg" alt="Small reversed flask mark" height="48"> |
| 48px and up | Under 48px | One-colour | On Ink / Slate | Under 48px on dark |

Also in `brand/assets/`: `favicon.svg` (flips to a white outline in dark mode), `app-icon.svg`, `avatar.svg`, `sticker.svg`, `web-hero.svg`, and the business card front and back.

### PNG exports

For tools that do not accept SVG. All live in `brand/assets/png/`, named `{layout}-{variant}.png`.

| | Flask | Lockup | Lockup + tagline |
| --- | --- | --- | --- |
| `dark` (transparent) | <img src="brand/assets/png/flask-dark.png" alt="" height="48"> | <img src="brand/assets/png/lockup-dark.png" alt="" height="36"> | <img src="brand/assets/png/lockup-tagline-dark.png" alt="" height="48"> |
| `light` (transparent) | <img src="brand/assets/png/flask-light.png" alt="" height="48"> | <img src="brand/assets/png/lockup-light.png" alt="" height="36"> | <img src="brand/assets/png/lockup-tagline-light.png" alt="" height="48"> |
| `dark-on-white` | <img src="brand/assets/png/flask-dark-on-white.png" alt="" height="48"> | <img src="brand/assets/png/lockup-dark-on-white.png" alt="" height="36"> | <img src="brand/assets/png/lockup-tagline-dark-on-white.png" alt="" height="48"> |
| `light-on-black` | <img src="brand/assets/png/flask-light-on-black.png" alt="" height="48"> | <img src="brand/assets/png/lockup-light-on-black.png" alt="" height="36"> | <img src="brand/assets/png/lockup-tagline-light-on-black.png" alt="" height="48"> |
| `dark-outlined` (white outline) | <img src="brand/assets/png/flask-dark-outlined.png" alt="" height="48"> | <img src="brand/assets/png/lockup-dark-outlined.png" alt="" height="36"> | <img src="brand/assets/png/lockup-tagline-dark-outlined.png" alt="" height="48"> |
| `light-outlined` (black outline) | <img src="brand/assets/png/flask-light-outlined.png" alt="" height="48"> | <img src="brand/assets/png/lockup-light-outlined.png" alt="" height="36"> | <img src="brand/assets/png/lockup-tagline-light-outlined.png" alt="" height="48"> |

Flask PNGs are 1024px tall; lockups are 2400px wide. The transparent `light` files are white on nothing, so they vanish against GitHub's light theme.

## Colour

The spectrum is the brand. It lives in the flask and thin accents, never behind text. Cyan is the only interactive colour, and cyan buttons always take Ink text.

| Token | Hex | Use |
| --- | --- | --- |
| Ink | `#0B0D17` | Text on light, dark background |
| Slate | `#1F2937` | Secondary dark surface |
| Neutral | `#6B7280` | Non-text UI greys |
| Surface | `#E5E7EB` | Borders on light |
| Canvas | `#F8FAFC` | Page background on light |
| Cyan | `#06B6D4` | Primary buttons on light |
| Cyan bright | `#22D3EE` | Primary buttons on dark |
| Cyan deep | `#0E7490` | Links on light |
| Cyan light | `#67E8F9` | Links on dark |

Spectrum, violet to purple, always a horizontal sweep:

<img src="brand/assets/spectrum.svg" alt="The Applied Entropy spectrum, violet through pink, red, orange, yellow, green, sky and blue to purple" width="100%">

`#C21CF0` `#FF2D8A` `#FF5A2D` `#FF9A00` `#FFE000` `#3EE05A` `#00C8FF` `#3D5AFE` `#8E2DE2`

## Type

One superfamily, self-hosted from `brand/fonts/` (OFL) and packaged as `.woff2` inside `@applied-entropy/styles/fonts.css`:

- **Red Hat Display** 800, tight tracking: headings and the wordmark
- **Red Hat Text** 400 to 700: body and UI
- **Red Hat Mono** 500: code, commands, and hex values only

The wordmark is always outlined artwork from `brand/assets/`. Never retype it.

## Web snippets

### Nav

Pair `.ae-logo--light` and `.ae-logo--dark` images so the logo follows the theme.

```html
<div class="ae-container">
  <nav class="ae-nav" aria-label="Main">
    <a class="ae-nav__brand" href="/">
      <img class="ae-logo--light" src="brand/assets/lockup-horizontal-light.svg" alt="Applied Entropy" width="196" height="32">
      <img class="ae-logo--dark" src="brand/assets/lockup-horizontal-dark.svg" alt="Applied Entropy" width="196" height="32">
    </a>
    <ul class="ae-nav__links">
      <li><a href="/projects">Projects</a></li>
      <li><a href="/docs">Docs</a></li>
    </ul>
  </nav>
</div>
<hr class="ae-spectrum-rule">
```

### Hero

Always dark, with `web-hero.svg` waves along the bottom (requires `@applied-entropy/styles/content` or `<AeHero>` from `@applied-entropy/vue/content`). Keep the headline short so copy stays above the waves.

```html
<header class="ae-hero">
  <div class="ae-container">
    <nav class="ae-nav" aria-label="Main">
      <a class="ae-nav__brand" href="/"><img src="brand/assets/lockup-horizontal-dark.svg" alt="Applied Entropy" width="196" height="32"></a>
      <ul class="ae-nav__links"><li><a href="/projects">Projects</a></li></ul>
      <a class="ae-btn ae-btn--primary ae-btn--sm" href="/start">Get started</a>
    </nav>
    <div class="ae-hero__body">
      <h1>Making something useful out of chaos.</h1>
      <p>Indie software studio. Open source and commercial.</p>
    </div>
  </div>
</header>
```

### Buttons, badges, and alerts

```html
<button class="ae-btn ae-btn--primary" type="button">View projects</button>
<button class="ae-btn ae-btn--ghost" type="button">Read the docs</button>
<button class="ae-btn ae-btn--danger" type="button">Delete cache</button>

<span class="ae-badge ae-badge--success">Stable</span>

<div class="ae-alert ae-alert--warning">
  <strong>Disk 91% full</strong>
  <p>Old entries will be evicted first.</p>
</div>
```

Every component has live side-by-side **Native Helpers** and **Vue Components** examples in the **Showcase** (`apps/showcase/`).

### Footer

Compact, for project sites and docs:

```html
<footer class="ae-footer">
  <div class="ae-container ae-footer__row">
    <a class="ae-footer__credit" href="https://appliedentropy.dev">
      <img class="ae-logo--light" src="brand/assets/mark-small.svg" alt="" width="20" height="24">
      <img class="ae-logo--dark" src="brand/assets/mark-small-reversed.svg" alt="" width="20" height="24">
      An Applied Entropy project
    </a>
    <ul class="ae-footer__links"><li><a href="/docs">Docs</a></li><li><a href="/source">Source</a></li></ul>
  </div>
</footer>
```

Studio pages use the larger `.ae-footer__main` variant with the tagline; see the **Showcase** Content reference.

### README header

For project READMEs, so GitHub follows the reader's theme:

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/assets/readme-header-dark.svg">
  <img alt="Applied Entropy" src="brand/assets/readme-header-light.svg">
</picture>
```

## Specialist layers

- **TV (10-foot)**: [`packages/tv/`](packages/tv/) (`@applied-entropy/tv`, `ae-tv-` prefix, 1920 x 1080 always-dark stage, remote focus, waves) with interactive reference and five full-screen examples in the **Showcase**.
- **Broadcast (NodeCG)**: [`packages/broadcast/`](packages/broadcast/) (`@applied-entropy/broadcast`, `ae-bc-` prefix) provides stream title cards, schedules, holding frames, lower thirds, and credits for OBS browser sources. Run `pnpm build && packages/broadcast/demo.sh`; see [`packages/broadcast/README.md`](packages/broadcast/README.md).

## Regenerating brand assets and icons

Every brand variant is generated from `brand/assets/mark.svg` and the Red Hat fonts in `brand/fonts/`. Do not hand-edit the outputs.

Needs `rsvg-convert` for the PNGs (`brew install librsvg`).

```sh
uv run --with fonttools --with uharfbuzz --with shapely python brand/tools/build_assets.py
```

Tune the hero waves in `brand/tools/hero-tuner.html`, then paste its settings into `HERO` in `brand/tools/build_assets.py`.

To regenerate the CSS-mask icon sheet and typed `AeIconName` union from `tooling/icons/manifest.json`:

```sh
pnpm build:icons
```

### App icons

Per-app icons for every platform (needs `rsvg-convert`; `iconutil` on macOS for `.icns`). `glyph.svg` is a [Tabler](https://tabler.io/icons) outline icon.

```sh
python3 brand/tools/build_app_icons.py glyph.svg out-dir --name app-name
python3 brand/tools/build_app_icons.py --self-test
```
