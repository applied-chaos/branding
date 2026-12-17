export default {
  extends: ["stylelint-config-standard"],
  ignoreFiles: [
    "**/dist/**",
    "**/node_modules/**",
    "brand/**",
    "css/**",
    "components/**",
    "broadcast/**",
    "vue/**",
    "platforms/**",
    "print/**",
  ],
  rules: {
    // Allow @layer statement before @import for explicit Cascade Layer ordering
    "no-invalid-position-at-import-rule": [
      true,
      {
        ignoreAtRules: ["layer"],
      },
    ],
    "import-notation": "string",
    // Support Applied Entropy BEM naming (.ae-block__element--modifier)
    "selector-class-pattern": [
      "^[a-z][a-z0-9-]*(?:__[a-z0-9-]+)?(?:--[a-z0-9-]+)?$",
      {
        message: "Expected class selector to follow lowercase BEM kebab-case.",
      },
    ],
    "custom-property-pattern": [
      "^ae-[a-z0-9-]+$",
      {
        message: "Expected custom property to use the --ae- prefix in kebab-case.",
      },
    ],
    "no-empty-source": null,
    // Chrome 114-119 requires -webkit-mask (ADR-0003); iOS Safari uses -webkit-text-size-adjust.
    "property-no-vendor-prefix": [
      true,
      {
        ignoreProperties: ["-webkit-mask", "-webkit-text-size-adjust"],
      },
    ],
  },
};
