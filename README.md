<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme-header-dark.svg">
  <img alt="Applied Entropy: Making something useful out of chaos." src="assets/readme-header-light.svg" width="100%">
</picture>

Brand assets, web stylesheet and guidelines for **Applied Entropy**, the software studio behind [mintopia](https://github.com/mintopia)'s open source and commercial work.

- [`index.html`](index.html): brand board (lockups, flask, colour, type, uses)
- [`guidelines.html`](guidelines.html): usage rules
- [`styleguide.html`](styleguide.html): foundations, and the index of the component library in [`components/`](components/) (navigation, menus, overlays, buttons, forms, data, layout, plus full-page examples)
- [`DESIGN.md`](DESIGN.md): the design system as tokens and prose

Open any of the HTML files straight from disk. There's no build step.

## Lockups

| | Light | Dark |
|---|---|---|
| Stacked | <img src="assets/lockup-stacked-light.svg" alt="Stacked lockup, light" height="90"> | <img src="assets/lockup-stacked-dark.svg" alt="Stacked lockup, dark" height="90"> |
| Horizontal | <img src="assets/lockup-horizontal-light.svg" alt="Horizontal lockup, light" height="40"> | <img src="assets/lockup-horizontal-dark.svg" alt="Horizontal lockup, dark" height="40"> |
| Mono | <img src="assets/lockup-stacked-mono-ink.svg" alt="Mono ink lockup" height="90"> | <img src="assets/lockup-stacked-mono-white.svg" alt="Mono white lockup" height="90"> |

Use stacked where there's room, horizontal for navs and headers, and mono for one-colour print, embroidery and engraving.

## The flask

| Full | Small | Mono | Reversed | Small reversed |
|---|---|---|---|---|
| <img src="assets/mark.svg" alt="Full flask mark" height="96"> | <img src="assets/mark-small.svg" alt="Small flask mark" height="48"> | <img src="assets/mark-mono-ink.svg" alt="Mono flask mark" height="96"> | <img src="assets/mark-reversed.svg" alt="Reversed flask mark" height="96"> | <img src="assets/mark-small-reversed.svg" alt="Small reversed flask mark" height="48"> |
| 48px and up | Under 48px | One-colour | On Ink / Slate | Under 48px on dark |

Also in `assets/`: `favicon.svg` (flips to a white outline in dark mode), `app-icon.svg`, `avatar.svg`, `sticker.svg`, `web-hero.svg` and the business card front and back.

### PNG exports

For tools that don't take SVG. All in `assets/png/`, named `{layout}-{variant}.png`.

| | Flask | Lockup | Lockup + tagline |
|---|---|---|---|
| `dark` (transparent) | <img src="assets/png/flask-dark.png" alt="" height="48"> | <img src="assets/png/lockup-dark.png" alt="" height="36"> | <img src="assets/png/lockup-tagline-dark.png" alt="" height="48"> |
| `light` (transparent) | <img src="assets/png/flask-light.png" alt="" height="48"> | <img src="assets/png/lockup-light.png" alt="" height="36"> | <img src="assets/png/lockup-tagline-light.png" alt="" height="48"> |
| `dark-on-white` | <img src="assets/png/flask-dark-on-white.png" alt="" height="48"> | <img src="assets/png/lockup-dark-on-white.png" alt="" height="36"> | <img src="assets/png/lockup-tagline-dark-on-white.png" alt="" height="48"> |
| `light-on-black` | <img src="assets/png/flask-light-on-black.png" alt="" height="48"> | <img src="assets/png/lockup-light-on-black.png" alt="" height="36"> | <img src="assets/png/lockup-tagline-light-on-black.png" alt="" height="48"> |
| `dark-outlined` (white outline) | <img src="assets/png/flask-dark-outlined.png" alt="" height="48"> | <img src="assets/png/lockup-dark-outlined.png" alt="" height="36"> | <img src="assets/png/lockup-tagline-dark-outlined.png" alt="" height="48"> |
| `light-outlined` (black outline) | <img src="assets/png/flask-light-outlined.png" alt="" height="48"> | <img src="assets/png/lockup-light-outlined.png" alt="" height="36"> | <img src="assets/png/lockup-tagline-light-outlined.png" alt="" height="48"> |

Flask PNGs are 1024px tall; lockups are 2400px wide. The transparent `light` files are white on nothing, so they vanish against GitHub's light theme.

## Colour

The spectrum is the brand. It lives in the flask and thin accents, never behind text. Cyan is the only interactive colour, and cyan buttons always take Ink text.

| Token | Hex | Use |
|---|---|---|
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

<img src="assets/spectrum.svg" alt="The Applied Entropy spectrum, violet through pink, red, orange, yellow, green, sky and blue to purple" width="100%">

`#C21CF0` `#FF2D8A` `#FF5A2D` `#FF9A00` `#FFE000` `#3EE05A` `#00C8FF` `#3D5AFE` `#8E2DE2`

## Type

One superfamily, self-hosted from `fonts/` (OFL):

- **Red Hat Display** 800, tight tracking: headings and the wordmark
- **Red Hat Text** 400–700: body and UI
- **Red Hat Mono** 500: code, commands and hex values only

The wordmark is always outlined artwork from `assets/`. Never retype it.

## Web snippets

Link the stylesheet. It brings the fonts, `--ae-*` tokens, light and dark themes, and `ae-*` components. It follows the OS theme; set `data-theme="light"` or `"dark"` on `<html>` to force one.

```html
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="css/applied-entropy.css">
```

With the theme toggle (`data-ae-theme-toggle`), put this in `<head>` so a saved choice applies before first paint instead of flashing the OS theme:

```html
<script>try{const t=localStorage.getItem("ae-theme");if(t)document.documentElement.dataset.theme=t}catch{}</script>
```

### Nav

Pair `.ae-logo--light` and `.ae-logo--dark` images so the logo follows the theme.

```html
<div class="ae-container">
  <nav class="ae-nav" aria-label="Main">
    <a class="ae-nav__brand" href="/">
      <img class="ae-logo--light" src="assets/lockup-horizontal-light.svg" alt="Applied Entropy" width="196" height="32">
      <img class="ae-logo--dark" src="assets/lockup-horizontal-dark.svg" alt="Applied Entropy" width="196" height="32">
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

Always dark, with `web-hero.svg` waves along the bottom. Keep the headline short so copy stays above the waves.

```html
<header class="ae-hero">
  <div class="ae-container">
    <nav class="ae-nav" aria-label="Main">
      <a class="ae-nav__brand" href="/"><img src="assets/lockup-horizontal-dark.svg" alt="Applied Entropy" width="196" height="32"></a>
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

### Buttons, badges and alerts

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

Sizes: `ae-btn--sm`, `ae-btn--lg`. Badges: `--accent`, `--success`. Alerts: `--info`, `--success`, `--warning`, `--danger`. Every other component, with live examples and copyable markup, is in [`styleguide.html`](styleguide.html) and [`components/`](components/). App pages sit in `.ae-page` (wide by default, `--narrow` 720px, `--full`), centred in the main column; `.ae-container` has the same content width for site pages. Sign-in and error pages use `.ae-screen` with `.ae-auth` or `.ae-error-page`. The sidebar folds to a 72px rail with `.ae-app--rail`, `--rail-auto` or a remembered toggle (`data-ae-rail-toggle`, `data-ae-rail-key`, `[` key). Set `lang="en-GB"` on `<html>`.

Icons need `css/applied-entropy-icons.css`; keyboard support and the `data-ae-*` hooks need `js/ae.js`.

TV (10-foot) apps add `css/applied-entropy-tv.css` (`ae-tv-` prefix, a 1920 × 1080 stage that is always dark) and `js/ae-tv.js` (stage scaling, remote focus, waves). See [`components/tv.html`](components/tv.html) and the five `components/examples/tv-*.html` screens.

Stream graphics (title card, schedule, holding frame, lower thirds, end credits) are a NodeCG bundle in [`broadcast/`](broadcast/): OBS browser sources run from the NodeCG dashboard. `broadcast/demo.sh` starts a demo; [`broadcast/README.md`](broadcast/README.md) has the setup.

### Footer

Compact, for project sites and docs:

```html
<footer class="ae-footer">
  <div class="ae-container ae-footer__row">
    <a class="ae-footer__credit" href="https://appliedentropy.dev">
      <img class="ae-logo--light" src="assets/mark-small.svg" alt="" width="20" height="24">
      <img class="ae-logo--dark" src="assets/mark-small-reversed.svg" alt="" width="20" height="24">
      An Applied Entropy project
    </a>
    <ul class="ae-footer__links"><li><a href="/docs">Docs</a></li><li><a href="/source">Source</a></li></ul>
  </div>
</footer>
```

Studio pages use the larger `.ae-footer__main` variant with the tagline; see the style guide.

### README header

For project READMEs, so GitHub follows the reader's theme:

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme-header-dark.svg">
  <img alt="Applied Entropy" src="assets/readme-header-light.svg">
</picture>
```

## Regenerating assets

Every variant is generated from `assets/mark.svg` and the Red Hat fonts. Don't hand-edit the outputs.

Needs `rsvg-convert` for the PNGs (`brew install librsvg`).

```sh
uv run --with fonttools --with uharfbuzz --with shapely python tools/build_assets.py
```

Tune the hero waves in `tools/hero-tuner.html`, then paste its settings into `HERO` in `tools/build_assets.py`.

### App icons

Per-app icons for every platform (needs `rsvg-convert`; `iconutil` on macOS for `.icns`). `glyph.svg` is a [Tabler](https://tabler.io/icons) outline icon.

```sh
python3 tools/build_app_icons.py glyph.svg out-dir --name app-name
python3 tools/build_app_icons.py --self-test
```
