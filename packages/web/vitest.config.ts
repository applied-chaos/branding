import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

export default defineConfig({
  optimizeDeps: {
    include: ["axe-core"],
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
