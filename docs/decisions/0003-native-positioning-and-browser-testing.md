# Decision: Native-First Positioning Fallback and Real-Browser Component Testing

Status: accepted
Date: 2026-12-17

## Context
Applied Entropy relies on native HTML primitives (`<dialog>`, Popover API, `<details>`) and modern CSS (`:has()`, `color-mix()`, `@layer`, CSS Anchor Positioning). Two risks surfaced during design: CSS Anchor Positioning is not yet universal across Safari and Firefox, and existing `happy-dom` unit tests missed a real browser defect (`AeToasts.vue` rendered `popover="manual"` without calling `showPopover()`).

## Decision
1. **Evergreen browser baseline with zero-dependency positioning fallback**: Target Chrome/Edge 114+, Safari 17+, and Firefox 125+. Use native CSS Anchor Positioning where `CSS.supports("anchor-name: --a")` holds, and fall back to a lightweight positioning helper in `@applied-entropy/core` otherwise, rather than taking a runtime dependency on `@floating-ui/dom`.
2. **Real-browser testing for UI packages**: Keep fast Vitest unit tests for `@applied-entropy/core`, and test `@applied-entropy/web` and `@applied-entropy/vue` in real Chromium via Vitest Browser Mode (Playwright) with `axe-core` accessibility checks and Native-vs-Vue visual parity assertions.

## Consequences
- Zero external runtime dependencies in `@applied-entropy/core` and `@applied-entropy/web`.
- Top-layer behaviour (`<dialog>`, `popover="manual"`), focus management, keyboard navigation, anchor fallback, and CSS Cascade Layer rendering are verified against a real rendering engine in CI.
- CI runs Playwright/Chromium for UI tests, trading a few seconds of runner setup time for high confidence.

## Supersedes
None
