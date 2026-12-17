import {
  announce,
  createAnchorNav,
  createAppShell,
  createCopyButton,
  createDisclosureToggle,
  createPressGroup,
  createTabs,
  createTag,
  createToggleButton,
  createToolbar,
  createWizard,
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
  createAnchorNav,
  createAppShell,
  createCopyButton,
  createDisclosureToggle,
  createPressGroup,
  createTabs,
  createTag,
  createToggleButton,
  createToolbar,
  createWizard,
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
