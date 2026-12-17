# Decision: Self-Contained Vue Components and Dual-Output Native Helpers

Status: accepted
Date: 2026-12-17

## Context
Applied Entropy needs two definitive web UI component sets: Vue Components and Native Helpers. Previously, `vue/src/` had an inconsistent boundary: some widgets (`AeTabs`, `AeModal`, `AeToasts`) implemented behaviour natively in Vue while others (`AeCommand`, popover anchoring) relied implicitly on global `js/ae.js` document listeners. Meanwhile, `js/ae.js` was an untyped, untested monolithic IIFE file with no module exports.

## Decision
1. **Vue Components are 100% self-contained at runtime.** They never depend on Native Helpers DOM scripts or `data-ae-*` document listeners. Consistency between the two sets comes from sharing Core Styles (tokens, icons, `.ae-*` CSS) and optional pure-TypeScript headless logic (e.g. chart maths, date calculations, keyboard navigation helpers).
2. **Native Helpers stay HTML-first progressive enhancement** (rather than Custom Elements / Web Components), authored as modular TypeScript/CSS and built into dual outputs: zero-build drop-in static bundles for plain HTML pages, plus tree-shakeable ES modules with TypeScript types and programmatic helpers.
3. **Scope is Web & App UI only.** TV (`ae-tv-*`), Broadcast (`ae-bc-*`), and Platform Kits remain separate specialist layers.

## Consequences
- Vue apps never suffer double-bound listeners, hidden global script dependencies, or VDOM/DOM mutation conflicts.
- Static HTML pages and server-rendered apps keep zero-build `<link>` + `<script>` ergonomics while gaining strict typing, unit tests, and modular ESM imports.
- Shared complex logic (charts, calendars, filtering, positioning fallback) must be kept framework-agnostic in pure TypeScript so behaviour does not drift between Vue Components and Native Helpers.

## Supersedes
None
