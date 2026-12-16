<script setup lang="ts">
import { dismissToast, toasts } from "./toast";

const icons = { success: "circle-check", warning: "alert-triangle", danger: "alert-circle", info: "info-circle" } as const;
</script>

<template>
  <div class="ae-toasts" role="status" aria-live="polite" popover="manual">
    <div v-for="t in toasts" :key="t.id" :class="['ae-toast', `ae-toast--${t.tone}`]">
      <i :class="['ae-i', `ae-i-${icons[t.tone]}`]" aria-hidden="true"></i>
      <div class="ae-toast__body"><strong>{{ t.title }}</strong><p v-if="t.message">{{ t.message }}</p></div>
      <button class="ae-btn ae-btn--icon ae-btn--sm ae-btn--quiet" type="button" aria-label="Dismiss" @click="dismissToast(t.id)">
        <i class="ae-i ae-i-x" aria-hidden="true"></i>
      </button>
    </div>
  </div>
</template>
