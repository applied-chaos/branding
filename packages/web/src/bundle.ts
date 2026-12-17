import {
  announce,
  clearToasts,
  confirm,
  createCopyButton,
  createDrawer,
  createModal,
  createPopover,
  createPressGroup,
  createTag,
  createToastRegion,
  createToggleButton,
  createToolbar,
  createTooltip,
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
  createCopyButton,
  createDrawer,
  createModal,
  createPopover,
  createPressGroup,
  createTag,
  createToastRegion,
  createToggleButton,
  createToolbar,
  createTooltip,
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
