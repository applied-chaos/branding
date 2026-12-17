import {
  announce,
  clearToasts,
  confirm,
  createAccordion,
  createAlert,
  createBanner,
  createCodeBlock,
  createCommandPalette,
  createContextMenu,
  createCopyButton,
  createDismissible,
  createDrawer,
  createGauge,
  createMenu,
  createModal,
  createNotifications,
  createPopover,
  createPressGroup,
  createTag,
  createToastRegion,
  createToggleButton,
  createToolbar,
  createTooltip,
  createUserMenu,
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
  createBanner,
  createCodeBlock,
  createCommandPalette,
  createContextMenu,
  createCopyButton,
  createDismissible,
  createDrawer,
  createGauge,
  createMenu,
  createModal,
  createNotifications,
  createPopover,
  createPressGroup,
  createTag,
  createToastRegion,
  createToggleButton,
  createToolbar,
  createTooltip,
  createUserMenu,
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
