# @applied-entropy/vue

Self-contained **Vue Components** (Vue 3.5+) and composables for the Applied Entropy **Design System**, rendering **Core Styles** (`@applied-entropy/styles`) with typed reactive APIs and zero runtime dependency on `@applied-entropy/web`.

- **Showcase:** https://branding.appliedentropy.dev/
- **Repository:** https://github.com/applied-chaos/branding

## Installation

```sh
pnpm add @applied-entropy/styles @applied-entropy/vue
```

## Usage

```ts
import "@applied-entropy/styles/all.css";
import { createApp } from "vue";
import { createAppliedEntropy } from "@applied-entropy/vue";
import App from "./App.vue";

createApp(App).use(createAppliedEntropy()).mount("#app");
```

Import components and composables directly:

```vue
<script setup lang="ts">
import { AeButton, AeCard, useTheme, useToast } from "@applied-entropy/vue";

const { isDark, toggleTheme } = useTheme();
const { toast } = useToast();
</script>

<template>
  <AeCard title="Applied Entropy">
    <AeButton variant="primary" @click="toast({ title: 'Ready', tone: 'success' })">
      Notify
    </AeButton>
    <AeButton variant="ghost" @click="toggleTheme">
      {{ isDark ? "Light" : "Dark" }}
    </AeButton>
  </AeCard>
</template>
```

## Entrypoints

All subpaths are marked `sideEffects: false` for tree-shaking:

| Subpath                         | Contents                                                                                                                                                         |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@applied-entropy/vue`          | `createAppliedEntropy()` plugin, Tier 1 `Ae*` components, and `useTheme`, `useToast`, `useConfirm`, `useCommand`, `useDirtyForm`, `useLinkComponent` composables |
| `@applied-entropy/vue/charts`   | Tier 2 chart, bar list, donut, heat map, legend, and tooltip components                                                                                          |
| `@applied-entropy/vue/diagram`  | Tier 2 `AeDiagram` read-only node-and-edge diagram                                                                                                               |
| `@applied-entropy/vue/logs`     | Tier 2 `AeLogViewer`, `AeAuditLog`, and `AeBuildLog` components                                                                                                  |
| `@applied-entropy/vue/media`    | Tier 2 gallery, masonry, lightbox, carousel, audio player, track list, and upload list components                                                                |
| `@applied-entropy/vue/planning` | Tier 2 `AeCalendar`, `AeKanban`, `AeTaskList`, and `AeGantt` components                                                                                          |
| `@applied-entropy/vue/content`  | Tier 2 hero, band, section, footer, pricing, invoice, changelog, chat, comments, reactions, and QR components                                                    |

## Licence

MIT (see `LICENSE`).
