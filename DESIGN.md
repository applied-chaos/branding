---
name: Applied Entropy
description: Making something useful out of chaos.
colors:
  ink: "#0B0D17"
  slate: "#1F2937"
  neutral: "#6B7280"
  surface: "#E5E7EB"
  canvas: "#F8FAFC"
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
  code:
    fontFamily: "Red Hat Mono, ui-monospace, monospace"
    fontSize: "16px"
    fontWeight: 500
    lineHeight: 1.6
rounded:
  sm: "6px"
  control: "10px"
  code: "12px"
  pill: "999px"
  tile: "16px"
  swatch: "14px"
  app-icon: "22.3%"
spacing:
  gutter-mobile: "16px"
  gutter-desktop: "40px"
  section: "72px"
  tile: "clamp(24px, 5vw, 56px)"
components:
  button-primary:
    backgroundColor: "{colors.cyan}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "12px 22px"
  button-primary-dark:
    backgroundColor: "{colors.cyan-bright}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "12px 22px"
  button-ghost:
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "12px 22px"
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
- Ink/slate/canvas neutrals with a single full-spectrum gradient as the brand colour.
- Heavy rounded outline (14/200 of the mark's width), thinned to 12 for white-on-dark versions.
- Cyan is the only interactive colour.
- One type superfamily: Red Hat Display, Text and Mono.
- Web work starts from `css/applied-entropy.css` (tokens prefixed `--ae-`, components prefixed `ae-`); `styleguide.html` shows every one live.
- Assets are generated, not hand-exported: `tools/build_assets.py` derives every variant from `assets/mark.svg`.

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
- **Canvas** (`canvas`): page background on light, text on dark.
- **Muted Text** (`muted-text` on light, `muted-text-dark` on dark): secondary prose and captions.

### Named Rules
**The Spectrum Is Never Behind Text Rule.** The gradient appears in the flask, accent bars, swatches and the generated artwork (hero waves, business-card liquid and contours) only. Never use it as a text background, and never as gradient text.

**The Ink-On-Cyan Rule.** Cyan buttons always carry Ink text. White on cyan fails contrast in both themes.

**The One Accent Rule.** Cyan is the only interactive colour. Spectrum hues never colour buttons or links.

## Typography

**Display Font:** Red Hat Display (fallback: system-ui)
**Body Font:** Red Hat Text (fallback: system-ui)
**Mono Font:** Red Hat Mono (fallback: ui-monospace)

**Character:** Dense, confident and slightly rounded, with open-source heritage. ExtraBold display gives the sticker-ready punch, and the Text cut keeps long reading calm. All three are OFL and self-hosted from `fonts/`.

### Hierarchy
- **Display** (800, clamp 40–76px, 0.95, −0.03em): hero statements and the wordmark.
- **Headline** (800, clamp 30–44px, 1.05, −0.025em): section heads.
- **Title** (800, 20px): sub-heads and specimen names.
- **Lead** (400, 19px, 1.5, Muted Text): the intro paragraph under a page title.
- **Body** (400, 17px, 1.6): prose. Fills its container; no character-width cap.
- **Label** (600, 15px): captions and figure labels, sentence case.
- **Code** (Mono 500, 16px): commands, CLI output and README snippets only.

### Named Rules
**The Mono Is For Code Rule.** Red Hat Mono appears only where the content is code, commands or hex values. It never dresses up headings or labels.

**The Outlined Wordmark Rule.** The wordmark always ships as outlines from `tools/build_assets.py` (Red Hat Display 800, −0.02em tracking, HarfBuzz-kerned). Never retype it live.

## Layout

The page is a single centred column, max 1240px, with a 16px gutter on mobile and 40px from 720px up. Sections are separated by a 1px divider and 72px of vertical padding. Grids collapse to one column below about 820px. Figures pair a tile with a caption beneath, never a label above. Nothing scrolls horizontally at 390px except code blocks, which scroll inside their own box.

## Elevation & Depth

The page is flat. Depth comes from tone (canvas, white tiles, ink tiles) and 1px borders, not shadows. The only shadows in the system live inside the flask: soft blurred fold shadows between liquid layers, drawn in a deeper, still-saturated copy of the spectrum (never black, which turns yellow to olive) and clipped to the layer behind, plus white gloss gradients on each crest.

### Named Rules
**The Depth Lives In The Liquid Rule.** Shadows, glow and gloss belong to the flask and the spectrum artwork. UI surfaces stay flat.

## Shapes

- **Controls:** gently rounded (10px).
- **Tiles:** 16px.
- **Swatches:** 14px.
- **App icon:** the 1024 squircle-equivalent (228px radius).
- **Flask:** round line joins throughout and a fully rounded pill rim.
- **Sticker:** die-cut follows the artwork silhouette with a 33-unit white border and a light grey (#D1D5DB) cut line.

## Components

### Buttons
- **Shape:** gently rounded (10px), 12px × 22px padding, Red Hat Text 700 16px.
- **Primary:** Signal Cyan fill with Ink text, using the bright cyan on dark.
- **Hover / Focus:** brightness lifts 8% on hover. Focus is a 3px cyan-family outline at a 3px offset.
- **Ghost:** transparent with a 2px Surface border and foreground text. On hover the border takes the foreground colour.

### Tiles
- **Corner Style:** 16px.
- **Background:** white (light), Ink (dark) or Slate (knockout), each with a 1px border matching its context.
- **Internal Padding:** clamp(24px, 5vw, 56px).
- **Role:** the stage for a logo or asset. Never nest tiles.

### Hero
- **`.ae-hero`:** always dark, regardless of theme. Ink with `web-hero.svg` (three glowing spectrum ribbons that rise from the bottom-left over a small crest to a main crest at the right edge, with faint navy ribbons behind; tune it in `tools/hero-tuner.html`, then paste its settings into `HERO` in `tools/build_assets.py`) anchored to the bottom. Copy sits above the waves, never on them. Reversed lockup in the nav, bright-cyan primary button.

### Footers
- **Compact (`.ae-footer` + `.ae-footer__row`):** project sites and docs. Small mark at 24px (`mark-small.svg`, or `mark-small-reversed.svg` on dark) with "An Applied Entropy project" in Red Hat Text, then the project's links and "© 2026 · licence". All 14px muted, 1px top border, 32px vertical padding. Never carries the tagline.
- **Studio (`.ae-footer__main` + `.ae-footer__brand`):** studio-owned pages only. Horizontal lockup at 32px (28px under 720px) with the optional tagline (`.ae-footer__tagline`: Display 800/740, 20px, foreground colour, ≤22ch, 16px below the lockup). The main links sit on the right; a bottom row below a 1px divider holds the copyright. `.ae-footer--ink` forces it dark; use the dark logo files there.
- **Tagline:** "Making something useful out of chaos." exactly, once per page, beside the full lockup only. Live text on the web; elsewhere use the generated `assets/png/lockup-tagline-*.png`. Leave it out of the footer when the hero or headline already uses it.
- **Never:** a footer logo larger than the nav logo, the stacked lockup, a spectrum bar or wave art, or the name typed in Display 800 to imitate the wordmark.

### Forms
- **Inputs:** 2px Border Strong outline, 10px radius, 44px minimum height. Focus adds a 3px cyan-family outline. Invalid fields switch the border to Danger and show a bold Danger message beneath.

### Badges and alerts
- **Badges:** pill-shaped (999px), 14px semibold, on Panel Sunken or a status tint.
- **Alerts:** 12px radius, 1px border in the status colour, status tint background, bold status-coloured heading over body-colour text.

### The Flask Mark (signature)
- **Full** (`mark.svg`): 48px and up, three layered waves cresting right of centre.
- **Small** (`mark-small.svg`, `favicon.svg`): under 48px. Heavier outline (22), a single wave and no layering. The favicon flips its outline to white in dark mode.
- **Mono** (`mark-mono-*.svg`): one-colour print. The top liquid layer becomes a solid fill.
- **Reversed** (`mark-reversed.svg`): white outline on Ink or Slate, thinned to 12 (rim 10.5).

**The Optical Weight Rule.** Light strokes on dark read heavier, so every white flask outline is about 15% thinner than its ink counterpart (12 vs 14), and white wordmarks are set at 740 instead of 800. `tools/build_assets.py` applies this automatically.

## Do's and Don'ts

### Do:
- **Do** regenerate every variant from `assets/mark.svg` with `tools/build_assets.py` after changing the mark.
- **Do** switch to the small mark below 48px.
- **Do** keep the liquid separated from the glass by a visible white gap.
- **Do** use the mono lockups for one-colour print, embroidery and engraving.
- **Do** use the PNGs in `assets/png/` (flask, lockup, lockup + tagline; light, dark, on white, on black, and outlined in white or black) where SVG isn't accepted.
- **Do** use `<picture>` with both README headers so GitHub follows the reader's theme.

### Don't:
- **Don't** add bubbles or other decoration to the flask. They were deliberately removed.
- **Don't** use the spectrum as a text background or as gradient text.
- **Don't** put white text on cyan.
- **Don't** set the wordmark in any face other than outlined Red Hat Display 800.
- **Don't** add drop shadows to UI surfaces. Depth lives in the liquid.
