<script setup lang="ts">
import { AeButton, AeIcon, AeKbd } from "@applied-entropy/vue";
import ComponentDocFrame from "../../components/ComponentDocFrame.vue";
import DemoStage from "../../components/DemoStage.vue";
import type { ApiClassRow, ApiPropRow, ApiSlotRow } from "../../components/apiTypes.js";

const iconNativeHtml = `<div class="ae-cluster">
  <i class="ae-i ae-i-flask ae-i--sm" aria-hidden="true"></i>
  <i class="ae-i ae-i-flask" aria-hidden="true"></i>
  <i class="ae-i ae-i-flask ae-i--lg" aria-hidden="true"></i>
  <i class="ae-i ae-i-shield-check ae-i--lg" role="img" aria-label="Verified"></i>
</div>`;

const iconVueCode = `<AeIcon name="flask" size="sm" />
<AeIcon name="flask" />
<AeIcon name="flask" size="lg" />
<AeIcon name="shield-check" size="lg" label="Verified" />`;

const kbdNativeHtml = `<div class="ae-cluster">
  <kbd class="ae-kbd">Esc</kbd>
  <kbd class="ae-kbd-combo"><kbd>Ctrl</kbd>+<kbd>K</kbd></kbd>
  <kbd class="ae-kbd-combo"><kbd><i class="ae-i ae-i--sm ae-i-command" aria-hidden="true"></i><span class="ae-visually-hidden">Command</span></kbd>+<kbd>K</kbd></kbd>
  <button class="ae-btn ae-btn--primary" type="button">Deploy<kbd class="ae-kbd-combo"><kbd>Ctrl</kbd>+<kbd>Enter</kbd></kbd></button>
</div>`;

const kbdVueCode = `<AeKbd>Esc</AeKbd>
<AeKbd :keys="['Ctrl', 'K']" />
<AeKbd :keys="[{ label: 'Command', icon: 'command' }, 'K']" />
<AeButton variant="primary">Deploy<AeKbd :keys="['Ctrl', 'Enter']" /></AeButton>`;

const propsApi: ApiPropRow[] = [
  {
    name: "name (AeIcon)",
    type: "AeIconName",
    description: "Compile-time validated Tabler outline icon name.",
  },
  {
    name: "size (AeIcon)",
    type: '"sm" | "md" | "lg"',
    default: '"md"',
    description: "Icon size: 1em (sm), 1.25em (md), or 1.5em (lg).",
  },
  {
    name: "label (AeIcon)",
    type: "string",
    description: "When set, switches from aria-hidden='true' to role='img' with aria-label.",
  },
  {
    name: "keys (AeKbd)",
    type: "readonly (string | { label: string; icon?: AeIconName })[]",
    description: "Renders a joined keycap combo inside .ae-kbd-combo.",
  },
  {
    name: "separator (AeKbd)",
    type: "string",
    default: '"+"',
    description: "Text separator inserted between keycaps.",
  },
];

const slotsApi: ApiSlotRow[] = [
  {
    name: "default / icon (AeIcon)",
    description: "Custom SVG escape hatch rendered without CSS mask clipping.",
  },
  { name: "default (AeKbd)", description: "Single key label when keys is not provided." },
];

const classesApi: ApiClassRow[] = [
  {
    className: ".ae-i / .ae-i-<name>",
    description: "CSS-mask icon inheriting currentcolor, with --sm, --lg, and --custom modifiers.",
  },
  { className: ".ae-kbd", description: "Single keycap styled in Red Hat Mono." },
  {
    className: ".ae-kbd-combo",
    description:
      "Outer kbd wrapping individual keycaps joined by '+' text; adapts inside primary buttons.",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="Icons and keyboard combos"
    description="Tabler outline icons ship as CSS masks inheriting text colour, paired with Red Hat Mono keycaps for keyboard shortcuts."
    package-path="@applied-entropy/vue · @applied-entropy/styles/icons.css"
    :props-api="propsApi"
    :slots-api="slotsApi"
    :classes-api="classesApi"
  >
    <DemoStage
      title="Icons"
      description="Decorative icons stay hidden from assistive technology; standalone status icons take a label."
      :native-html="iconNativeHtml"
      :vue-code="iconVueCode"
    >
      <template #vue>
        <div class="ae-cluster">
          <AeIcon name="flask" size="sm" />
          <AeIcon name="flask" />
          <AeIcon name="flask" size="lg" />
          <AeIcon name="shield-check" size="lg" label="Verified" />
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Keyboard shortcuts"
      description="Join keycaps with plain '+' text so screen readers announce the full shortcut cleanly."
      :native-html="kbdNativeHtml"
      :vue-code="kbdVueCode"
    >
      <template #vue>
        <div class="ae-cluster">
          <AeKbd>Esc</AeKbd>
          <AeKbd :keys="['Ctrl', 'K']" />
          <AeKbd :keys="[{ label: 'Command', icon: 'command' }, 'K']" />
          <AeButton variant="primary">
            Deploy
            <AeKbd :keys="['Ctrl', 'Enter']" />
          </AeButton>
        </div>
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
