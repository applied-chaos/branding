# Applied Entropy Branding

The Applied Entropy design system, brand identity assets, and web UI libraries for Applied Entropy applications and sites.

## Language

**Design System**:
The complete Applied Entropy visual and interaction specification, spanning brand identity assets, **Core Styles**, **Headless Core**, **Native Helpers**, **Vue Components**, **Showcase**, and **Platform Kits**.
_Avoid_: Brand kit, UI kit (when referring to the whole system)

**Core Styles**:
The shared visual foundation of tokens, typography, icons, and component stylesheets that both **Native Helpers** and **Vue Components** render against.
_Avoid_: Base CSS, theme sheet, styleguide CSS

**Headless Core**:
The framework-agnostic logic and shared domain types consumed by both **Native Helpers** and **Vue Components** so interactive behaviour stays identical across sets.
_Avoid_: Shared utils, common lib

**Native Helpers**:
The framework-free web component set combining semantic HTML markup, **Core Styles**, progressive enhancement attributes, and programmatic JavaScript helpers.
_Avoid_: Vanilla JS, ae.js behaviour, HTML snippets

**Vue Components**:
The self-contained Vue 3 component library rendering **Core Styles** with typed reactive interfaces and composables.
_Avoid_: Vue wrappers, AE Vue

**Showcase**:
The live interactive documentation, component reference, and full-page examples demonstrating both **Native Helpers** and **Vue Components**.
_Avoid_: Styleguide, demo app, playground

**Density**:
Whether body and prose text render at the body size (standard, default) or the UI size (compact), set with `data-density="compact"`.
_Avoid_: Dense mode, size, scale (when meaning density)

**Platform Kit**:
A non-web starter theme for native desktop, mobile, or television platforms outside the web **Core Styles** packages.
_Avoid_: Native kit, OS theme
