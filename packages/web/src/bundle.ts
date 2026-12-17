import {
  announce,
  createAutoGrow,
  createCharacterCounter,
  createCheckAllGroup,
  createCopyButton,
  createPasswordReveal,
  createPressGroup,
  createRange,
  createSaveBar,
  createSearch,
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
  createAutoGrow,
  createCharacterCounter,
  createCheckAllGroup,
  createCopyButton,
  createPasswordReveal,
  createPressGroup,
  createRange,
  createSaveBar,
  createSearch,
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
