# Decision: Four-Package pnpm Workspace and Layered Core Styles

Status: accepted
Date: 2026-12-17

## Context
To ship definitive Native Helpers and Vue Components on public npm without duplicating complex behaviour or causing CSS specificity conflicts, we needed a clean package architecture, styling contract, and documentation setup inside `ae-branding`.

## Decision
1. **Six-package `pnpm` workspace (four public npm packages under `@applied-entropy/*`, two private specialist packages)**:
   - `packages/styles` (`@applied-entropy/styles`, public): modular CSS partials, tokens, opt-in self-hosted `.woff2` fonts (`fonts.css`), opt-in Tabler CSS-mask icons (`icons.css`), single combined CSS bundle, convenience `all.css`, Tier 2 domain subpaths (`/charts`, `/logs`, `/media`, `/planning`, `/content`), and per-component CSS entrypoints.
   - `packages/core` (`@applied-entropy/core`, public): framework-agnostic pure TypeScript logic (chart geometry, date/calendar maths, roving focus, anchor positioning fallback, filtering) and generated types (`AeIconName`, tokens).
   - `packages/web` (`@applied-entropy/web`, public): Native Helpers (event delegation, idempotent `init(root)`, opt-in `observe(root)`, typed programmatic factories returning `{ update, destroy }` handles, `theme-init` anti-FOUC snippet, promise-based `confirm()`, Tier 2 subpaths, plus drop-in static bundle).
   - `packages/vue` (`@applied-entropy/vue`, public): Vue 3.5+ Components (`Ae*` PascalCase, `use*` composables, `defineModel`, auto-wired `AeField`, TypeScript generics, auto-detected `RouterLink` with optional `createAppliedEntropy({ linkComponent })` plugin, Tier 2 subpaths).
   - `packages/tv` and `packages/broadcast` (`private: true`): TV 10-foot and Broadcast/NodeCG specialist layers kept inside the workspace (`broadcast` consuming `styles` and `tv` via `workspace:*`) and excluded from public npm releases.
   - Supporting workspace folders: `apps/showcase/` (single unified Design System site), `brand/{assets,fonts,print,tools}/`, `platforms/`, and `docs/`.
2. **CSS Cascade Layers and zero scoped CSS in Vue**: Core Styles wrap rules in `@layer ae.tokens, ae.base, ae.components, ae.utilities`. Vue Components contain zero `<style scoped>` blocks and rely strictly on Core Styles `.ae-*` classes so Native Helpers and Vue Components render pixel-identically.
3. **Tiered parity roadmap and subpath exports**: All ~85 web components reach parity across both sets, sequenced as Tier 1 (Core App UI, ~55 components, root export) followed by Tier 2 (Charts, Logs, Media, Planning, Content, ~30 components, subpath exports with `sideEffects: false`).
4. **Unified Showcase and two-branch release flow**: One Vite-built static site (`apps/showcase`) covers Brand Board, Guidelines, Foundations, side-by-side Native & Vue Component Showcase, Full-Page Examples, and TV/Platform Kit reference. Feature work merges to `develop`; merging `develop` into `main` triggers Changesets lockstep npm publish (with provenance) and GitHub Pages deployment.

## Consequences
- Server-rendered and non-JS apps can adopt `@applied-entropy/styles` alone without pulling JavaScript.
- Consumer stylesheets override Core Styles naturally via CSS Cascade Layers without `!important` hacks.
- Keeping icons as CSS masks plus generated `AeIconName` avoids SVG runtime duplication while giving Vue and TypeScript compile-time icon validation.
- Publishing four coordinated packages requires a clear versioning and release workflow across the workspace.

## Supersedes
None
