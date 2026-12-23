---
name: Applied Entropy
description: Making something useful out of chaos.
colors:
  ink: "#0B0D17"
  slate: "#1F2937"
  neutral: "#6B7280"
  surface: "#E5E7EB"
  canvas: "#F8FAFC"
  fg-on-ink: "#EEF1F6"
  white: "#FFFFFF"
  muted-text: "#4B5563"
  muted-text-dark: "#9CA3AF"
  border-strong: "#CBD5E1"
  border-strong-dark: "#374151"
  panel-sunken: "#F1F5F9"
  panel-dark: "#111420"
  panel-sunken-dark: "#080A12"
  success: "#15803D"
  success-bg: "#ECFDF3"
  success-dark: "#4ADE80"
  success-bg-dark: "#0B2016"
  warning: "#B45309"
  warning-bg: "#FFFBEB"
  warning-dark: "#FBBF24"
  warning-bg-dark: "#241A06"
  danger: "#B91C1C"
  danger-bg: "#FEF2F2"
  danger-dark: "#F87171"
  danger-bg-dark: "#2A0E0E"
  info-bg: "#ECFEFF"
  info-bg-dark: "#072530"
  cyan: "#06B6D4"
  cyan-bright: "#22D3EE"
  cyan-deep: "#0E7490"
  cyan-light: "#67E8F9"
  spectrum-violet: "#C21CF0"
  spectrum-pink: "#FF2D8A"
  spectrum-red: "#FF5A2D"
  spectrum-orange: "#FF9A00"
  spectrum-yellow: "#FFE000"
  spectrum-green: "#3EE05A"
  spectrum-sky: "#00C8FF"
  spectrum-blue: "#3D5AFE"
  spectrum-purple: "#8E2DE2"
typography:
  display:
    fontFamily: "Red Hat Display, system-ui, sans-serif"
    fontSize: "clamp(40px, 6vw, 76px)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Red Hat Display, system-ui, sans-serif"
    fontSize: "clamp(30px, 4vw, 44px)"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Red Hat Display, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 800
    lineHeight: 1.3
  lead:
    fontFamily: "Red Hat Text, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Red Hat Text, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.6
  small:
    fontFamily: "Red Hat Text, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: "Red Hat Text, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1.4
  page-title:
    fontFamily: "Red Hat Display, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 800
    lineHeight: 1.1
  heading:
    fontFamily: "Red Hat Display, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 800
    lineHeight: 1.15
  stat:
    fontFamily: "Red Hat Display, system-ui, sans-serif"
    fontSize: "30px"
    fontWeight: 800
    lineHeight: 1
  ui:
    fontFamily: "Red Hat Text, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.45
  ui-label:
    fontFamily: "Red Hat Text, system-ui, sans-serif"
    fontSize: "13.5px"
    fontWeight: 600
    lineHeight: 1.4
  ui-meta:
    fontFamily: "Red Hat Text, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.4
  ui-caption:
    fontFamily: "Red Hat Text, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1.3
  code:
    fontFamily: "Red Hat Mono, ui-monospace, monospace"
    fontSize: "16px"
    fontWeight: 500
    lineHeight: 1.6
rounded:
  xs: "4px"
  sm: "6px"
  control: "6px"
  code: "10px"
  card: "10px"
  modal: "12px"
  pill: "999px"
  tile: "16px"
  swatch: "14px"
  app-icon: "22.3%"
spacing:
  gutter-mobile: "16px"
  gutter-desktop: "40px"
  container: "1240px"
  page-narrow: "720px"
  rail: "72px"
  section: "72px"
  tile: "clamp(24px, 5vw, 56px)"
components:
  button-primary:
    backgroundColor: "{colors.cyan}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "36px"
  button-primary-dark:
    backgroundColor: "{colors.cyan-bright}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "36px"
  button-ghost:
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "36px"
  tile-light:
    backgroundColor: "#FFFFFF"
    rounded: "{rounded.tile}"
    padding: "{spacing.tile}"
  tile-ink:
    backgroundColor: "{colors.ink}"
    rounded: "{rounded.tile}"
    padding: "{spacing.tile}"
---

# Design System: Applied Entropy

## Overview

**Creative North Star: "Controlled Chaos"**

Calm, near-black ink and cool neutrals hold one unruly thing: a flask of full-spectrum liquid that never sits still. The neutrals do the work and the spectrum does the talking. Every surface should read as quiet and precise right up until the flask appears, and then it's the brightest thing in view.

The mark is a heavy-outlined Erlenmeyer flask with a pill-shaped rim. A white gap separates the liquid from the glass, and the liquid is three overlapping wave layers that rise to a rounded crest right of centre, each with a saturated deep-tone fold shadow beneath and a gloss highlight on its crest. The colour bands lean diagonally. The outline is chunky enough to survive as a die-cut sticker, a 16px favicon and a one-colour print. The bar is indie makers like Pimoroni, Adafruit and Panic: characterful and printable, never corporate.

The type is one superfamily, Red Hat, set heavy and tight for display and plainly for reading. The wordmark is Red Hat Display ExtraBold (800), converted to outlines.

**Key Characteristics:**
- Ink-tinted neutrals with a single full-spectrum gradient as the brand colour.
- Heavy rounded outline (14/200 of the mark's width), thinned to 12 for white-on-dark versions.
- Cyan is the only interactive colour.
- One type superfamily: Red Hat Display, Text and Mono.
- Web work starts from **Core Styles** (`@applied-entropy/styles`, tokens prefixed `--ae-`, components prefixed `ae-`, wrapped in `@layer ae.tokens, ae.base, ae.components, ae.utilities`), **Headless Core** (`@applied-entropy/core`), **Native Helpers** (`@applied-entropy/web`), and self-contained **Vue Components** (`@applied-entropy/vue`). The unified **Showcase** (`apps/showcase/`) demonstrates every component side by side alongside 31 full-page examples.
- Icons are Tabler Icons outline (MIT): 2px stroke, round caps and joins, to sit beside the flask's rounded line. They ship as CSS masks (`@applied-entropy/styles/icons.css`) with typed `AeIconName` generated by `pnpm build:icons` (`tooling/icons/build-icons.ts`).
- Assets are generated, not hand-exported: `brand/tools/build_assets.py` derives every variant from `brand/assets/mark.svg`.

## Colors

Cool, near-neutral greys carry the surfaces. The eight-stop spectrum is reserved for the flask and thin accents, and cyan is the one colour that means "act".

### Primary
- **Full Spectrum** (violet → pink → red → orange → yellow → green → sky → blue → purple, see `spectrum-*` tokens): the brand colour. Used in the flask liquid, accent bars and rare highlights. Always a horizontal sweep, violet at the left.

### Secondary
- **Signal Cyan** (`cyan`; `cyan-bright` on dark): primary buttons, focus rings and text selection.
- **Deep Cyan** (`cyan-deep`; `cyan-light` on dark): link text, the shades that pass AA as body-size text.

### Status
- **Success / Warning / Danger** (`success`, `warning`, `danger`, each with a `-bg` tint and a `-dark` pair): alerts, badges and destructive buttons only. Info reuses Deep Cyan. These are UI-state colours, never brand accents.

### Neutral
- **Ink** (`ink`): text on light, dark-mode background, flask outline.
- **Slate** (`slate`): secondary dark surface, top of the app-icon gradient, knockout tiles.
- **Neutral** (`neutral`): non-text UI greys, README tagline on light.
- **Surface** (`surface`): borders and dividers on light.
- **Canvas** (`canvas`): brand page background on light, text on dark. `fg-on-ink` (`--ae-fg-on-ink`) is the foreground on any Ink surface, including dark-theme app text. App UI uses the ink-tinted semantic set: background #F6F7F9, borders at 8% and 15% ink, hover at 4.5% ink (see `--ae-bg`, `--ae-border`, `--ae-border-strong`, `--ae-hover` in `packages/styles/src/tokens.css`).
- **Muted Text** (`muted-text` on light, `muted-text-dark` on dark): secondary prose and captions.

### Named Rules
**The Spectrum Is Never Behind Text Rule.** The gradient appears in the flask, accent bars, swatches, the generated artwork (hero waves, business-card liquid and contours) and the 3px `.ae-spectrum-rule` across the top of an app or site only. Never use it as a text background, never as gradient text, never inside a component and never as a gradient in data.

**The Series Rule.** Where data has genuinely different categories (services in a traffic mix, calendar categories), the spectrum hues are used one at a time as separate colours, `--ae-cat-1` to `--ae-cat-8`, in an order that keeps neighbours distinct under colour blindness. Always with a legend or direct label. When items outnumber the eight hues (a stackbar of 5–20 VMs), tones repeat: the 2px gaps, the tooltip and the linked highlight tell repeats apart, or group the small ones into one "Other" segment. A capacity overrun is never shown by colour alone: a tick marks capacity and everything past it is hatched.

**The Ink-On-Cyan Rule.** Cyan buttons always carry Ink text. White on cyan fails contrast in both themes.

**The One Accent Rule.** Cyan is the only interactive colour. Spectrum hues never colour buttons or links.

## Typography

**Display Font:** Red Hat Display (fallback: system-ui)
**Body Font:** Red Hat Text (fallback: system-ui)
**Mono Font:** Red Hat Mono (fallback: ui-monospace)

Each family lists a metric-matched local fallback ("Red Hat Display Fallback", "Red Hat Text Fallback", "Red Hat Mono Fallback": Arial or Menlo with `size-adjust` and ascent/descent overrides) so the swap to the web font does not reflow text.

**Character:** Dense, confident and slightly rounded, with open-source heritage. ExtraBold display gives the sticker-ready punch, and the Text cut keeps long reading calm. All three are OFL, stored in `brand/fonts/`, and self-hosted as `.woff2` via `@applied-entropy/styles/fonts.css`.

### Hierarchy
- **Display** (800, clamp 40–76px, 0.95, −0.03em): hero statements and the wordmark.
- **Headline** (800, clamp 30–44px, 1.05, −0.025em): section heads.
- **Title** (800, 20px): sub-heads and specimen names.
- **Lead** (400, 19px, 1.5, Muted Text): the intro paragraph under a page title.
- **Body** (400, 17px, 1.6): prose. Fills its container; only `.ae-prose` (long-form reading) caps its width, at 70ch.
- **Label** (600, 15px): captions and figure labels, sentence case.
- **Heading** (Display 800, 24px, `--ae-text-heading`): auth and card-scale headings. **Caption** (13px, `--ae-text-caption`) and **Micro** (12px, `--ae-text-micro`): help text, table heads, badges, counts and key caps; nothing in the app UI goes below 12px.
- **Code** (Mono 500, 16px): commands, CLI output and README snippets only.

### Named Rules
**The Mono Is For Code Rule.** Red Hat Mono appears only where the content is code, commands or hex values. It never dresses up headings or labels.

**The Reading Measure Rule.** A character-width cap (`ch` max-width) belongs to long-form prose (`.ae-prose`) only. Intros, descriptions, sections and cards fill their container; never narrow them to look editorial. Narrow widths that are not a reading measure stay: step flows (`.ae-howto`, wizard intros), empty-state text, dialogs, inputs, truncation and display headings (`.ae-hero h1`).

**The No Kicker Rule.** No eyebrow, kicker or badge label above a heading. The heading stands alone; context goes in the breadcrumb or the page header meta.

**The Outlined Wordmark Rule.** The wordmark always ships as outlines from `brand/tools/build_assets.py` (Red Hat Display 800, −0.02em tracking, HarfBuzz-kerned). Never retype it live.

## Layout

The page is a single centred column, max 1240px (`--ae-container`, `.ae-container`), with a 16px gutter on mobile and 40px from 720px up. Sections are separated by a 1px divider and 72px of vertical padding. Grids collapse to one column below about 820px. Figures pair a tile with a caption beneath, never a label above. Nothing scrolls horizontally at 390px except code blocks, which scroll inside their own box.

## Elevation & Depth

The page is flat. Depth comes from tone (canvas, white tiles, ink tiles) and 1px borders, not shadows. The only shadows in the system live inside the flask: soft blurred fold shadows between liquid layers, drawn in a deeper, still-saturated copy of the spectrum (never black, which turns yellow to olive) and clipped to the layer behind, plus white gloss gradients on each crest.

### Named Rules
**The Depth Lives In The Liquid Rule.** Shadows, glow and gloss belong to the flask and the spectrum artwork. UI surfaces stay flat.

**The Floating Layer Exception.** Things that float over the page (menus, popovers, tooltips, modals, drawers, toasts) take a 1px border plus `--ae-shadow-overlay`, one soft offset shadow. Nothing attached to the page ever does: cards, tiles, navbars and tables stay flat.

**The Subtle Finish.** Buttons and inputs carry a 1px soft control shadow (`--ae-shadow-control`); the cyan primary also takes a 1px inset top highlight (`--ae-highlight`) and a darker 1px border. It reads as a pressable object, not elevation.

## Shapes

- **Controls:** 6px.
- **Cards, alerts, menus, code blocks:** 10px. **Modals:** 12px.
- **Tiles:** 16px.
- **Pills (999px):** badges, tags, avatars, switches and progress bars only.
- **Swatches:** 14px.
- **App icon:** the 1024 squircle-equivalent (228px radius). Per-app icons use the same plate (see Applications).
- **Flask:** round line joins throughout and a fully rounded pill rim.
- **Sticker:** die-cut follows the artwork silhouette with a 33-unit white border and a light grey (#D1D5DB) cut line.

## Components

### Buttons
- **Shape:** 6px radius, 36px tall (30px small, 44px large), 14px horizontal padding, Red Hat Text 600 14.5px. 1px borders throughout.
- **Primary:** Signal Cyan fill with Ink text and the subtle finish; bright cyan on dark. Cyan is the primary action colour: one per view.
- **Ghost:** panel fill, 1px Border Strong, control shadow. Hover adds the hover tint.
- **Focus:** 3px cyan-family outline at a 3px offset; inputs use a cyan border plus a soft 3px ring instead.

### Tiles
- **Corner Style:** 16px.
- **Background:** white (light), Ink (dark) or Slate (knockout), each with a 1px border matching its context.
- **Internal Padding:** clamp(24px, 5vw, 56px).
- **Role:** the stage for a logo or asset. Never nest tiles.

### Hero
- **`.ae-hero`:** always dark, regardless of theme. Ink with `web-hero.svg` (three glowing spectrum ribbons that rise from the bottom-left over a small crest to a main crest at the right edge, with faint navy ribbons behind; tune it in `brand/tools/hero-tuner.html`, then paste its settings into `HERO` in `brand/tools/build_assets.py`) anchored to the bottom. Copy sits above the waves, never on them. Reversed lockup in the nav, bright-cyan primary button.

### Footers
- **Compact (`.ae-footer` + `.ae-footer__row`):** project sites and docs. Small mark at 24px (`mark-small.svg`, or `mark-small-reversed.svg` on dark) with "An Applied Entropy project" in Red Hat Text, linking to https://appliedentropy.dev, then the project's links and "© 2026 · licence". All 14px muted, 1px top border, 32px padding above and 16px below. Never carries the tagline.
- **Studio (`.ae-footer__main` + `.ae-footer__brand`):** studio-owned pages only. Horizontal lockup at 32px (28px under 720px) with the optional tagline (`.ae-footer__tagline`: Display 800/740, 20px, foreground colour, one line (balanced wrap only on narrow screens), 16px below the lockup). The main links sit on the right; a bottom row below a 1px divider holds the copyright. `.ae-footer--ink` forces it dark; use the dark logo files there.
- **Links:** the credit and the lockup always link to https://appliedentropy.dev, the studio site.
- **Tagline:** "Making something useful out of chaos." exactly, once per page, beside the full lockup only. Live text on the web; elsewhere use the generated `brand/assets/png/lockup-tagline-*.png`. Leave it out of the footer when the hero or headline already uses it.
- **Never:** a footer logo larger than the nav logo, the stacked lockup, a spectrum bar or wave art, or the name typed in Display 800 to imitate the wordmark.

### App UI library
The **Core Styles**, **Native Helpers**, and **Vue Components** cover application screens across Tier 1 root entrypoints and six Tier 2 subpaths (`/charts`, `/diagram`, `/logs`, `/media`, `/planning`, `/content`): navbar and secondary nav, sidebar and app shell, tabs, breadcrumbs, pagination, steps, dropdown and user menus, notifications, command palette, modals, drawers, popovers, tooltips, toasts, every form control, tables, lists, stats, progress, status, timelines, cellmaps (address and slot grids), empty states, skeletons, cards, page headers, split panes, accordions, banners, spinners, charts, node-and-edge diagrams, log viewers, galleries and lightbox, carousels, players, prose, pricing, invoices, chat, comments, wizards, calendars, date pickers, kanban, task lists, and file trees. The **Showcase** (`apps/showcase/`) presents side-by-side Native and Vue documentation plus 26 web full-page examples (app screens, sign-in flows including a full-page cover sign-in, and pricing/error pages) and 5 TV screens.
- **App frames (`.ae-app`):** full-height sidebar (`--sidebar`), navbar only (`--navbar`), or a full-height sidebar with the navbar to its right (`--frame`). Sidebars and navbars come light or ink (`--ink`). The 3px spectrum rule runs across the top. Breadcrumbs sit in the navbar or above the page title. The user menu sits top right in the navbar or in the sidebar footer.
- **Collapsible sidebar:** on wide screens the sidebar folds to the 72px rail (`--ae-rail`): a remembered user toggle (`data-ae-rail-toggle` in the `.ae-sidebar__tools` row, stored under the `.ae-app`'s `data-ae-rail-key`, `[` key), `.ae-app--rail` (always) or `.ae-app--rail-auto` (861 to 1279px), with hover or focus peeking it open over the content, Esc closing it (`.ae-app--rail-nopeek` turns that off and lends each control a tooltip instead). Every example with a sidebar carries the toggle. The drawer below 860px is unchanged. The peek uses the overlay shadow, as menus do.
- **Navigation drawer:** in a narrow shell the sidebar opens as a drawer below the header, over the standard backdrop. It takes focus, the page behind it is inert, and Escape, the menu button or a press on the backdrop closes it. Any sidebar opens scrolled to its current page.
- **Page widths (`.ae-page`):** wide by default (same content width as `.ae-container`), `.ae-page--narrow` (`--ae-page-narrow`, 720px, settings and single forms), `.ae-page--full` (tables, boards, logs). Centred in the main column, so it re-centres when the rail toggles. Only `.ae-prose` carries a character measure.
- **Standalone page layouts:** `.ae-screen` (full-height flex column, `main` centres its content) holds either `.ae-auth` (400px, sign-in and recovery flows: `.ae-auth__brand` lockup, a form, `.ae-auth__foot`) or `.ae-error-page` (480px: 120px illustration, `h1`, one line, `.ae-error-page__actions`). The error and maintenance pages carry no badge above the title. Showcase example pages provide demo-only empty-state toggles that are not part of the public packages.
- **Linked rows and cards:** a table whose first column opens a detail page uses `.ae-table--links`: the name (`.ae-table__link`) is a semibold, text-colour link stretched over the row, underlined only on hover or focus, menus and checkboxes above it. It is never the blue underlined link style. A card that summarises a detail page carries a muted link with a chevron (`.ae-card__more`) in its header, or a full-width footer link on long cards. The link names its destination ("All nodes"), never "More".
- **Ordered rows:** a list whose order matters (firewall rules, checked top to bottom) takes `data-ae-reorder` with a leading grip (`.ae-table__handle`, `.ae-table__grip`): drag by the grip or press Alt+Arrow Up/Down on it; the dragged row takes `--ae-selected` and the drop point a 2px accent line, never a shadow. Never combine it with column sorting.
- **Mixed containers:** page structure (page header, stats strip, form sections) sits open on the page, divided by rules and space; data objects (tables, charts, lists, alerts, choice cards) sit in cards (`.ae-card`, 10px, 1px border, flat). Never cards on cards. Tiles stay the brand stage for logos and assets.
- **Current nav item:** a 2px cyan line (left edge in vertical nav, underline in horizontal nav and tabs), text 600 and a cyan icon. Never a tint. **Menu highlight:** a tint (`--ae-overlay-hover`). Selected rows and choices use `--ae-selected`. Never colour alone: pair with `aria-current`, `aria-selected` or `aria-pressed`.
- **Breadcrumbs:** slashes, no icons, muted medium links, bold current page. In an app header the account or workspace comes first while the sidebar is hidden (`.ae-breadcrumb__item--context`); on phones only it and the current page show.
- **Type:** UI is Red Hat Text 15px (`--ae-text-ui`), labels 13.5px/600, help 13px; counts and key caps may drop to 12px, never below. Page titles are calm: Display 800 at 28px (`--ae-text-page`). Card titles Display 800 at about 17px. Numbers in stats use Display 800 (`--ae-text-stat`, 30px).
- **Stacked rows on phones:** under 720px, the labelled cells of `.ae-table--stack` sit two to a line, starting at the left edge and at halfway, so they line up from row to row. A value too long for half a line takes the room it needs.
- **Wide content on phones:** tables, tab lists, diagrams and cellmaps with links scroll sideways inside their own box and fade at the edge that has more. Linked cellmap cells are at least 44px, and keep their number of columns.
- **Long tables on phones:** under 720px, a table people check for problems can opt in to show only the rows needing attention (`data-ae-short`; `AeTable` `rowAttention`), or its first 5 rows when none do, above a "Show all" button. Rows are hidden, never moved, so "Show all" restores the normal order. Never for logs, audit trails or other lists read in time order.
- **Density:** standard by default. Compact density (`data-density="compact"` on `<html>` or the `.ae-app`; `AeAppShell` `density="compact"`) sets body and prose text (`--ae-text-body`, 17px) to the UI size (`--ae-text-ui`, 15px), so paragraphs in app chrome match the controls around them. Nothing else changes: labels, help, tables, badges, controls and spacing keep their sizes. It is a site setting, fixed per app or site, never a per-user toggle. Use it in apps (such as homelab control panels); keep content, docs and marketing pages standard.
- **Distilled:** one line of text per object; no decoration that repeats information (no counts the page already shows, no halo rings on status dots, no subtitle unless it adds something); one primary action per view.
- **Table heads** are a band (Panel Sunken, foreground, 600, 13px). Cells sit in the middle of the row; a table whose rows hold two-line cells (a name with a sub-line, several addresses) uses `.ae-table--top` so every cell starts on the same line. Tables repeated one per card use `.ae-table--fixed` so their columns line up: the name column header takes `.ae-table__name` (`--ae-table-name-width`, 30%; Vue column `name`), checkbox and actions columns keep fixed widths, and the rest share what is left. Never set column widths inline. **Alerts** are bordered (tone at about 55%) with a tint, compact, with an inline link action.
- **Overlays and feedback:** toasts stack at most four (oldest dropped) and pause their timer while hovered or focused. The lightbox shows a loading status after a short delay and "This image could not be loaded." on error (`data-state` on `.ae-lightbox`, message in `.ae-lightbox__status`). The dropzone checks `accept`, `data-max-size` and `data-max-files`, and the tag input `data-max-tags` and `data-max-length`, with a clear inline error.
- **Document setup:** every page sets `lang="en-GB"` and, with a theme toggle, includes `@applied-entropy/web/theme-init.min.js` (or `THEME_INIT_SNIPPET` from `@applied-entropy/web/theme-init`) in `<head>` to apply the saved `ae-theme` before first paint.
- **Behaviour** comes from native elements first (`popover`, `<dialog>`, `<details>`). **Native Helpers** (`@applied-entropy/web`) add keyboard support, anchoring fallback via **Headless Core** (`@applied-entropy/core`), and opt-in `data-ae-*` hooks; **Vue Components** (`@applied-entropy/vue`) implement all interactive behaviour natively with zero runtime dependency on `@applied-entropy/web`.

### Forms
- **Inputs:** 1px Border Strong, 6px radius, 36px tall, control shadow. Focus: cyan border and a soft 3px ring. Invalid fields switch the border to Danger with a danger ring and a bold Danger message beneath. Short values (a port, a priority) use `.ae-input--auto` / `.ae-select--auto` so the box fits the value, not the field.
- **Form sections (`.ae-form-section`):** a label column (title and one-line description) beside the fields, sections separated by rules, open on the page. Unsaved changes raise the ink save bar (`.ae-savebar`).

### Badges and alerts
- **Badges:** pill-shaped (999px), 12px semibold, on Panel Sunken or a status tint.
- **Alerts:** 10px radius, 1px border in the status colour at about 55%, status tint background, bold heading and muted body, one line where it fits.

### Applications (desktop and mobile)
Native apps (SwiftUI/AppKit, WinUI, GTK/libadwaita, Jetpack Compose) and web-tech apps (Electron, Tauri) on macOS, Windows, Linux, iPhone and Android. The **Showcase** Platform Kits page demonstrates every surface; `platforms/` holds a **Platform Kit** starter theme per toolkit.

**The Native Frame Rule.** The OS owns the frame; the brand owns the content. Window buttons, menu bars and menus, context menus, system alerts, file pickers, share sheets and notifications stay native and in the system font. Everything inside the window is Applied Entropy: Red Hat type, the semantic tokens, the components in this file. Never draw custom window buttons, a fake menu bar or an ink title bar.

- **Window:** content runs under a transparent title bar (macOS full-size content view, WinUI `ExtendsContentIntoTitleBar` with system caption buttons, flat `AdwHeaderBar`, Electron `titleBarStyle: "hiddenInset"` on macOS and `titleBarOverlay` on Windows). The 3px spectrum rule runs across the very top edge of the window. The toolbar row (page context, search, actions) sits in the title-bar band, clear of the window buttons.
- **Sidebar:** Panel Sunken, 1px right border. Small flask (22px, `mark-small.svg`) and app name (Display 800, 16px) at its top, below the window buttons. Current item follows the current nav item rule.
- **Theme:** follow the system light/dark setting; map to the `--ae-` semantic tokens. Bundle Red Hat Text, Display and Mono with the app.
- **Controls:** native apps use the toolkit's own controls with Signal Cyan as the accent colour and Red Hat type; they never rebuild buttons or switches. Electron and Tauri use **Core Styles** (`@applied-entropy/styles/all.css`) unchanged.
- **Phone:** the 3px spectrum rule along the top edge, above the status bar. Large title in Display 800 (28pt). No flask inside the app: the app icon carries the mark. System tab bar (iOS) or navigation bar (Android) on Panel, selected item in the link colour (Cyan Deep on light, Cyan Light on dark); Android keeps its pill indicator in `--ae-selected`.
- **About window:** ink band in both themes holding the reversed flask (64px), app name (Display, 740 on ink, 24px) and "Version X.Y.Z (build)" in muted tabular figures, the 3px spectrum rule beneath, then the panel: a one-line description, "An Applied Entropy project" linking to https://appliedentropy.dev, "Licence · Source" links and any disclaimer, all centred, 12 to 13px. 320px wide, not resizable. Opened from the app menu (macOS), the overflow menu (Windows) or the primary menu (GNOME); on phones it is the last row of Settings and uses the same composition full width. Never `AdwAboutDialog` or the stock macOS panel.
- **Settings:** a sidebar of panes beside grouped cards, like current System Settings, Windows Settings and GNOME preferences. Pane title Display 800 at 20px; groups are cards (10px, 1px border, flat) of rows with the label left (13px muted help beneath) and the control right; group headings 13px 600 muted, sentence case. Changes apply instantly: no Save button. Opens with ⌘, or Ctrl+,. Phones use the system grouped list with the same groups.
- **Menus:** native, standard order. macOS app menu: About, Check for Updates…, Settings… (⌘,), Hide, Quit. Help menu: "<App> Help" and "Applied Entropy". Windows: no menu bar unless the app is document-heavy; an overflow button in the title band holds Settings, Check for updates, About and Exit; Electron sets `autoHideMenuBar`. GNOME: primary menu at the right of the header bar: Preferences, Keyboard Shortcuts, About; Quit is Ctrl+Q only. Tray menus: Open, Settings, Quit.
- **App icon:** each app gets its own icon on the shared plate (`brand/assets/app-icon-plate.svg`): Slate-to-Ink squircle, the flask's three liquid layers across the bottom third showing the whole spectrum from violet at the left to purple at the right, and one white Tabler outline glyph (2.5 stroke on the 24 grid) centred at 34% height, 46% wide. The studio icon (`app-icon.svg`) is for the studio, not for apps. `brand/tools/build_app_icons.py` exports every platform format.
- **Recorded app exceptions:** LANRoam draws its Tabler `home-link` glyph at 1.5 stroke in the web sidebar, and its favicon is that glyph at 2.25 stroke on the plain Slate-to-Ink rounded square, without the liquid layers, so it holds at 16px.
- **Tray and menu-bar icon:** the small mark in one colour (`brand/assets/tray-template.svg`: outline plus solid wave) where the platform requires it: macOS template image, GNOME symbolic icon, Android status bar. Full-colour small mark where colour is allowed: Windows tray, KDE and AppIndicator trays, Android notification large icon. Show state in the menu text or a dot, never by tinting the icon.

### TV (10-foot)
Web-tech TV apps (Android TV and Google TV WebView, webOS, Tizen, a browser), kiosk and HTPC builds (Electron or Tauri full screen) and native Android TV (Compose for TV). Designed on a 1920 × 1080 stage that scales whole to 720p and 4K. Web work starts from `@applied-entropy/tv` (`packages/tv/`, `ae-tv-` prefix, stage scaling, remote focus, waves) on top of `@applied-entropy/styles`; the **Showcase** TV reference and five TV screens demonstrate every pattern. `platforms/compose-tv/` is the native **Platform Kit**.

**The Remote Rule.** Everything works with arrows, OK and Back. Exactly one thing has focus, always visible, never lost when the screen redraws. Back goes up one level: closes a drawer, leaves a zone, then at the app's root asks before exiting. Menu opens the options drawer. Home belongs to the system. After idle or ambient, the first key only wakes the screen. No passwords and no on-screen keyboard for sign-in.

- **Frame:** the TV OS owns the launcher, Home, volume and system notifications; the app owns the full screen. Always dark: Ink, whatever the system theme. The waves stand in for the 3px spectrum rule, which TV screens leave out.
- **Safe area:** 96 × 54 px (5%). Nothing focusable or written sits outside it.
- **Type (at 1080p):** screen titles Display 800, 52 to 80px; shelf and group headings 26 to 28px/600; item titles 30 to 32px; secondary text 24 to 26px; nothing below 19px.
- **Focus:** Cyan Bright only, never scale or brightness alone. Lists and menus: a 4px cyan line on the left edge, text 700 white, icon cyan. Cards, posters, buttons and bars: a 4px cyan outline at a 6px offset. Filled controls (primary button, play) turn cyan with Ink icons.
- **Hint bar:** bottom left in the safe area, key caps as 44px outlined pills, listing only the keys that act on this screen.
- **Status:** clock (Display 800, 34px, tabular), network and the user's avatar, top right, on every screen but video.
- **Waves:** the hero ribbons drift behind the screen on a 14 s loop at 1× swell, with a white gloss sweeping the front ribbon's crest. They stay in a low band and never sit behind text: menus at the base height, music 70px lower, browse sunk to a strip at the bottom edge, ambient 60px higher. Off during video; still under reduced motion; `data-ae-tv-waves="static"` on weak hardware.
- **Floating layers:** drawers (600px, right edge), toasts and the up-next card take the 1px border and overlay shadow, as elsewhere.

**Shells.** An app picks one.
- **Cross bar** (several sections): category icons in a row at y 300, Tabler outline, 76px focused and 56px at 50% otherwise, label under the focused one only. The bar slides; the focus point stays at 27% width. The focused category's items run down beneath it; items already passed rise above the bar at 40%. An item's second line shows on focus only, and each category remembers its last item. Order: Profile, Settings, the content categories, Search last. Classic by default; categories whose items have artwork (music, video, photos) add a preview on the right: artwork, title, one line of detail.
- **Single-purpose:** small reversed flask (48px) and app name (Display 740, 36px) top left, then the content. Menu opens the options drawer (Settings, Profile, About, Exit), which stands in for the cross bar's Profile and Settings.

**Screens.**
- **Sign-in:** OAuth 2.0 device authorisation (RFC 8628), split layout. Left: "Sign in", step 1 the short URL (Display 800, 52px), step 2 the code (Display 800, 96px, letter-spaced, 4 + 4 with a dash) in a panel box. Right: a 480px QR, black on a white tile, encoding `verification_uri_complete`. Codes are 8 characters from `BCDFGHJKLMNPQRSTVWXZ`. Poll at the server's `interval` and back off on `slow_down`; show a countdown to `expires_in` and fetch a fresh code on expiry, unasked. The waiting line has a static cyan dot. Approved shows "Welcome, <name>" and a short progress bar, then opens home; expired, denied and offline share one pattern: status icon, title, one line, one cyan button with focus.
- **Music:** cover (520px tile) left; title (Display 800, 68px), artist (36px), album (26px muted); the progress bar (white, cyan when focused, left and right skip 10 s); transport (shuffle, previous, play/pause as a 104px white disc, next, repeat; "on" shown by a dot); Up next on the right, five rows with "added by" for party queues. Play has focus on open. After 10 s idle it goes ambient: controls fade, a small cover with title and artist sits above the waves. Cover colours never tint the UI.
- **Video:** the picture fills the screen. Controls fade in over top and bottom scrims only: title block bottom left (series and episode, title, format badges, subtitle language), subtitles, audio and info buttons bottom right, rewind 10, play/pause and forward 10 centred above the bar. The bar sits 80px from the bottom with chapter gaps and buffered and played spans, focused on open, times beneath; scrubbing shows a thumbnail and time above the playhead and hides the rest. Clock with "Ends at" top right. Controls hide after 5 s of playing and stay while paused. Subtitles and audio open in the right drawer. In the credits, an up-next card counts down 10 s with Play now focused.
- **Browse:** curated pages (an overview, Recently added, Continue watching) use hero + shelves: the focused item's backdrop top right fading into Ink, title, year, length, certificate and two lines of synopsis on Ink beside it, shelves of 320 × 180 cards beneath. A library (Films, Albums) uses the poster grid: 8 across at 176 × 264, title and year beneath, a tick for watched and a bar for part-watched, two rows in view, filter chips above and an A–Z rail on the right for long lists. Details: backdrop right, title (Display 800, 80px), year · length · certificate, four lines of synopsis, genres, a resume bar, then one cyan Play or Resume with focus beside ghost From start, Trailer and Watchlist buttons.

### Broadcast
Graphics for passive web streams: title card, schedule, holding frame, lower thirds and end credits, each on the TV system's 1920 × 1080 stage and 96 × 54 safe area. `packages/broadcast/` (`@applied-entropy/broadcast`, `ae-bc-` prefix) is a private workspace NodeCG bundle built on `@applied-entropy/styles` and `@applied-entropy/tv`: the graphics are OBS browser sources, the dashboard picks each one's variant and options, takes lower thirds and edits the event data (seeded from `event.json`). `packages/broadcast/README.md` covers running it, OBS setup and the data.

- **Frame:** full screens (title, schedule, holding `c`, credits) are Ink with the waves low; overlays (lower thirds, holding `a` and `b`) are transparent and sit over the programme feed. The waves never run behind text.
- **Header:** small reversed flask (44px) and event title (Display 740, 36px) top left; clock (Display 800, 34px, tabular) top right. Same position on every piece that carries them.
- **Motion:** OBS showing the source plays the way in; OBS's own hide transition takes it out. Content rises 16px as it fades in, staggered 80ms; lower thirds wipe open (`a`) or rise and wipe (`b`); the title card's spectrum line draws under the title (`c`). Still under reduced motion.
- **Status:** shown by type and position, never a pulsing dot or badge. The current schedule item takes the 4px cyan edge and a faint tint in a list, cyan text in a short list; past items go muted. A countdown is a muted "Starting in" label over Display 800 numerals at 104px.
- **Copy:** "Up next at 17:30" then the title; time ranges as "12:30 to 14:00"; credits end on the stacked lockup, the closing line and "© Applied Entropy" with the year in Roman numerals.

### The Flask Mark (signature)
- **Full** (`mark.svg`): 48px and up, three layered waves cresting right of centre.
- **Small** (`mark-small.svg`, `favicon.svg`): under 48px. Heavier outline (22), a single wave and no layering. The favicon flips its outline to white in dark mode.
- **Mono** (`mark-mono-*.svg`): one-colour print. The top liquid layer becomes a solid fill.
- **Reversed** (`mark-reversed.svg`): white outline on Ink or Slate, thinned to 12 (rim 10.5).

**The Optical Weight Rule.** Light strokes on dark read heavier, so every white flask outline is about 15% thinner than its ink counterpart (12 vs 14), and white wordmarks are set at 740 instead of 800. `brand/tools/build_assets.py` applies this automatically.

## Do's and Don'ts

### Do:
- **Do** regenerate every variant from `brand/assets/mark.svg` with `brand/tools/build_assets.py` after changing the mark.
- **Do** switch to the small mark below 48px.
- **Do** keep the liquid separated from the glass by a visible white gap.
- **Do** use the mono lockups for one-colour print, embroidery and engraving.
- **Do** use the PNGs in `brand/assets/png/` (flask, lockup, lockup + tagline; light, dark, on white, on black, and outlined in white or black) where SVG isn't accepted.
- **Do** use `<picture>` with both README headers so GitHub follows the reader's theme.

### Don't:
- **Don't** add bubbles or other decoration to the flask. They were deliberately removed.
- **Don't** use the spectrum as a text background or as gradient text.
- **Don't** put white text on cyan.
- **Don't** set the wordmark in any face other than outlined Red Hat Display 800.
- **Don't** add drop shadows to page surfaces. Depth lives in the liquid; only floating layers and the subtle control finish take a shadow.
- **Don't** add a character-width cap to intros, descriptions, sections or cards; `.ae-prose` only.
- **Don't** put an eyebrow or kicker label above a heading.
- **Don't** style a table name that opens a detail page as a blue underlined link.
- **Don't** label a card link "More"; name where it goes.
- **Don't** put cards inside cards, or box page structure that can sit open on the page.
