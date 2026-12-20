# Decision: Compact Density as a Token Override Behind One Attribute

Status: accepted
Date: 2026-12-20

## Context
Operator apps (homelab control panels: dashboards, tables of VMs, wizards) find the standard app scale (15px UI, 36px controls, 44px table rows) too roomy. Per-component modifiers (`.ae-table--compact` already exists) would need one class per component and still miss labels, menus and cards. Several components hard-coded their sizes, so tokens alone could not reach them.

## Decision
1. **One attribute, `data-density="compact"`**, on `<html>` or any container (usually `.ae-app`), mirroring `data-theme`. `AeAppShell` exposes it as `density="compact"`. There is no runtime helper: it is static markup, chosen per app, not a user toggle.
2. **Tokens, not modifiers.** The attribute only overrides custom properties in `ae.tokens`. Hard-coded app sizes moved onto tokens (`--ae-text-control`, `--ae-text-ui-label`, `--ae-text-card`, `--ae-control-pad-y`, `--ae-item-height`, `--ae-row-height`, `--ae-cell-pad-x`; 14px text onto `--ae-text-small`) with their old values, so the standard scale renders unchanged.
3. **Floors:** no text below 12px; no pointer target below 24px (WCAG 2.5.8).

## Consequences
- One switch reaches every component that uses tokens; components still hard-coding a size (brand names, display headings, barlist labels, horizontal tabs) stay standard until moved onto a token.
- A compact subtree inside a standard page re-applies the body size so inherited text shrinks too.
- Spacing tokens `--ae-space-4` to `--ae-space-6` shrink in compact; anything that uses them for layout tightens with it.

## Supersedes
None
