import js from "@eslint/js";
import prettierConfig from "eslint-config-prettier";
import pluginVue from "eslint-plugin-vue";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: [
      "**/dist/**",
      "**/node_modules/**",
      "**/coverage/**",
      // Legacy root directories remain untouched until migration tickets remove them
      "assets/**",
      "brand/**",
      "broadcast/**",
      "components/**",
      "css/**",
      "fonts/**",
      "js/**",
      "platforms/**",
      "print/**",
      "tools/**",
      "vue/**",
      ".impeccable/**",
      ".grill/**",
      ".visual-companion/**",
      ".claude/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...pluginVue.configs["flat/recommended"],
  {
    files: ["**/*.{ts,mts,cts,vue}"],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.es2022,
      },
    },
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
        },
      ],
    },
  },
  {
    files: ["**/*.vue"],
    languageOptions: {
      parserOptions: {
        parser: tseslint.parser,
        extraFileExtensions: [".vue"],
        sourceType: "module",
      },
    },
  },
  {
    files: [
      "**/*.{mjs,cjs}",
      "**/scripts/**/*.{js,mjs}",
      "**/vite*.config.ts",
      "**/vitest.config.ts",
    ],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
  },
  {
    files: ["packages/broadcast/extension/**/*.js"],
    languageOptions: {
      sourceType: "commonjs",
      globals: {
        ...globals.node,
      },
    },
    rules: {
      "@typescript-eslint/no-require-imports": "off",
    },
  },
  {
    // ADR-0001 & ADR-0002: Vue Components are 100% self-contained and use zero <style> blocks
    files: ["packages/vue/src/**/*.{ts,vue}"],
    rules: {
      "vue/no-restricted-block": [
        "error",
        {
          element: "style",
          message:
            "Vue Components must rely on Core Styles (.ae-*) rather than <style> blocks (ADR-0002).",
        },
      ],
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@applied-entropy/web", "@applied-entropy/web/*"],
              message:
                "Vue Components must stay 100% self-contained with zero dependency on @applied-entropy/web (ADR-0001).",
            },
          ],
        },
      ],
    },
  },
  {
    // ADR-0002: Headless Core is framework-agnostic pure TypeScript
    files: ["packages/core/src/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "vue",
                "@applied-entropy/web",
                "@applied-entropy/web/*",
                "@applied-entropy/vue",
                "@applied-entropy/vue/*",
              ],
              message: "Headless Core must remain framework-agnostic (ADR-0002).",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["**/test/**/*.{ts,mts,cts}"],
    rules: {
      "vue/one-component-per-file": "off",
    },
  },
  prettierConfig,
);
