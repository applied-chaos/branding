# Decision: elkjs for Diagram Layout

Status: accepted
Date: 2026-12-18

## Context
The Tier 2 `/diagram` subpath draws read-only node-and-edge diagrams: network topologies and dependency graphs with nested groups. Readable layouts need layer assignment, crossing minimisation, compound (nested) nodes and orthogonal edge routing. Writing that is a research project; [ADR 0003](0003-native-positioning-and-browser-testing.md) promised zero external runtime dependencies in `@applied-entropy/core` and `@applied-entropy/web`.

## Decision
1. **Use `elkjs`** (Eclipse Layout Kernel compiled to JS) with the layered algorithm, direction RIGHT (or DOWN), orthogonal routing, and `hierarchyHandling: INCLUDE_CHILDREN` for groups. Import `elkjs/lib/elk.bundled.js` (no web worker).
2. **Only diagram pages pay for it.** `elkjs` is a dependency of `@applied-entropy/core` but imported only by the `core/diagram` subpath, which keeps it external in its build. It is never reachable from any root entrypoint or `ae.iife.js`.
3. **`@applied-entropy/web/diagram` ships self-contained**: `dist/diagram.js` bundles `core/diagram` and `elkjs` so static HTML pages load it with one `<script type="module">` and no import map. Bundlers using `@applied-entropy/vue/diagram` resolve `elkjs` through core instead.

## Consequences
- This supersedes the "zero external runtime dependencies" consequence of ADR 0003 for the `/diagram` subpath only.
- `web/dist/diagram.js` is about 1.4 MB (445 kB gzipped). Layout is async; diagrams show a skeleton until ELK returns.
- `elkjs` is EPL-2.0. Our packages stay MIT; `web/dist/diagram.js` redistributes unmodified elkjs, whose source and licence are available from the elkjs project.
- Edge-label sizes are estimated from character count, not measured, so very long labels can sit slightly off-centre.

## Supersedes
ADR 0003, consequence "Zero external runtime dependencies", for `/diagram` only.
