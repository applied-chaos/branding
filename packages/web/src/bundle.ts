import {
  announce,
  createAccordion,
  createAlert,
  createBanner,
  createCodeBlock,
  createCopyButton,
  createDismissible,
  createGauge,
  createPressGroup,
  createTag,
  createToggleButton,
  createToolbar,
  getTheme,
  init,
  observe,
  registerWidget,
  setTheme,
  syncThemeToggles,
  toggleTheme,
} from "./index.js";

export {
  announce,
  createAccordion,
  createAlert,
  createBanner,
  createCodeBlock,
  createCopyButton,
  createDismissible,
  createGauge,
  createPressGroup,
  createTag,
  createToggleButton,
  createToolbar,
  getTheme,
  init,
  observe,
  registerWidget,
  setTheme,
  syncThemeToggles,
  toggleTheme,
};

if (typeof document !== "undefined") {
  const run = () => {
    init(document);
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run, { once: true });
  } else {
    run();
  }
}
