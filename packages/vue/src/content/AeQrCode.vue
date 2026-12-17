<script setup lang="ts">
import {
  encodeQrCode,
  qrMatrixToPath,
  type AeQrErrorCorrection,
} from "@applied-entropy/core/content";
import { computed } from "vue";

export interface AeQrCodeProps {
  value: string;
  size?: number;
  ecLevel?: AeQrErrorCorrection;
  quietZone?: number;
  label?: string;
  caption?: string;
  secret?: string;
}

const props = withDefaults(defineProps<AeQrCodeProps>(), {
  size: 176,
  ecLevel: "M",
  quietZone: 4,
  label: undefined,
  caption: undefined,
  secret: undefined,
});

const safeQuiet = computed(() => Math.max(0, Math.floor(props.quietZone)));
const matrix = computed(() => encodeQrCode(props.value, { ecLevel: props.ecLevel }));
const totalSize = computed(() => matrix.value.size + safeQuiet.value * 2);
const pathData = computed(() => qrMatrixToPath(matrix.value, safeQuiet.value));
const accessibleLabel = computed(() => props.label ?? `QR code for ${props.value}`);
const figureStyle = computed(() => ({
  "--ae-qr-size": `${props.size}px`,
}));
</script>

<template>
  <figure class="ae-qr" :style="figureStyle">
    <svg
      xmlns="http://www.w3.org/2000/svg"
      :viewBox="`0 0 ${totalSize} ${totalSize}`"
      role="img"
      :aria-label="accessibleLabel"
      shape-rendering="crispEdges"
    >
      <title>{{ accessibleLabel }}</title>
      <rect :width="totalSize" :height="totalSize" fill="#ffffff" />
      <path :d="pathData" fill="#0b0d17" />
    </svg>
    <figcaption v-if="caption" class="ae-qr__caption">{{ caption }}</figcaption>
    <code v-if="secret" class="ae-qr__secret">{{ secret }}</code>
  </figure>
</template>
