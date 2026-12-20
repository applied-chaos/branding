# Decision: Compact Density Sets Prose to the UI Size Behind One Attribute

Status: accepted
Date: 2026-12-20

## Context
In app chrome, body and prose text (`--ae-text-body`, 17px) sits beside 15px UI text and controls, which reads as too large on dense operator screens. The rest of the app scale is fine.

## Decision
1. **One attribute, `data-density="compact"`**, on `<html>` or any container (usually `.ae-app`), mirroring `data-theme`. `AeAppShell` exposes it as `density="compact"`. It is a site setting, fixed per app or site in static markup, not a per-user toggle, so there is no runtime helper or stored preference.
2. **One token:** compact sets `--ae-text-body` to `var(--ae-text-ui)`. A compact subtree inside a standard page re-applies the body size so inherited text follows. No other size changes.

## Consequences
- Standard rendering is unchanged.
- Everything that uses the body size (`body`, `.ae-prose`, `h4`) drops to 15px under compact; UI text, labels, tables, controls and spacing do not.
- A wider density scale (controls, rows, spacing) would be a new value or a new decision, not a change to compact.

## Supersedes
None
