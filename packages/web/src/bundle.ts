import {
  announce,
  clearToasts,
  confirm,
  createAccordion,
  createAlert,
  createAnchorNav,
  createAppShell,
  createBanner,
  createCodeBlock,
  createCopyButton,
  createDisclosureToggle,
  createDismissible,
  createDrawer,
  createGauge,
  createModal,
  createPopover,
  createPressGroup,
  createTabs,
  createTag,
  createToastRegion,
  createToggleButton,
  createToolbar,
  createTooltip,
  createWizard,
  dismissToast,
  getTheme,
  init,
  observe,
  registerWidget,
  setTheme,
  syncThemeToggles,
  toast,
  toggleTheme,
} from "./index.js";

export {
  announce,
  clearToasts,
  confirm,
  createAccordion,
  createAlert,
  createAnchorNav,
  createAppShell,
  createBanner,
  createCodeBlock,
  createCopyButton,
  createDisclosureToggle,
  createDismissible,
  createDrawer,
  createGauge,
  createModal,
  createPopover,
  createPressGroup,
  createTabs,
  createTag,
  createToastRegion,
  createToggleButton,
  createToolbar,
  createTooltip,
  createWizard,
  dismissToast,
  getTheme,
  init,
  observe,
  registerWidget,
  setTheme,
  syncThemeToggles,
  toast,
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
