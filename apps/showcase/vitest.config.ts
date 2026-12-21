import vue from "@vitejs/plugin-vue";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [vue()],
  server: {
    fs: {
      allow: ["../.."],
    },
  },
  optimizeDeps: {
    include: ["axe-core", "@vue/test-utils", "vue"],
  },
  test: {
    include: ["test/**/*.test.ts"],
    setupFiles: ["../../tooling/test-helpers/pointer-reset.ts"],
    browser: {
      enabled: true,
      provider: playwright(),
      headless: true,
      instances: [{ browser: "chromium" }],
    },
  },
});
