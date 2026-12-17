import {
  createCopyButton,
  initCopyButtons,
  type AeCopyButtonHandle,
  type AeCopyButtonOptions,
} from "./copy.js";
import {
  init,
  isInitialized,
  markInitialized,
  observe,
  queryAllMatching,
  registerWidget,
  type AeInitContext,
  type AeInitHandle,
  type AeInitOptions,
  type AeObserveOptions,
  type AeWidgetInitializer,
} from "./lifecycle.js";
import { announce, type AeLivePoliteness } from "./liveRegion.js";
import {
  createPressGroup,
  createToggleButton,
  initPressButtons,
  type AePressGroupHandle,
  type AePressGroupOptions,
  type AeToggleButtonHandle,
  type AeToggleButtonOptions,
} from "./press.js";
import { createTag, initTags, type AeTagHandle, type AeTagOptions } from "./tag.js";
import {
  getTheme,
  initThemeToggles,
  setTheme,
  syncThemeToggles,
  toggleTheme,
  type AeThemeOptions,
} from "./theme.js";
import { createToolbar, initToolbars, type AeToolbarOptions } from "./toolbar.js";

registerWidget("tracer", (root) => {
  for (const el of queryAllMatching<HTMLElement>(root, "[data-ae-tracer]")) {
    markInitialized(el, "tracer");
  }
});

registerWidget("theme-toggle", initThemeToggles);
registerWidget("press", initPressButtons);
registerWidget("copy", initCopyButtons);
registerWidget("tag", initTags);
registerWidget("toolbar", initToolbars);

export {
  announce,
  createCopyButton,
  createPressGroup,
  createTag,
  createToggleButton,
  createToolbar,
  getTheme,
  init,
  isInitialized,
  markInitialized,
  observe,
  queryAllMatching,
  registerWidget,
  setTheme,
  syncThemeToggles,
  toggleTheme,
  type AeCopyButtonHandle,
  type AeCopyButtonOptions,
  type AeInitContext,
  type AeInitHandle,
  type AeInitOptions,
  type AeLivePoliteness,
  type AeObserveOptions,
  type AePressGroupHandle,
  type AePressGroupOptions,
  type AeTagHandle,
  type AeTagOptions,
  type AeThemeOptions,
  type AeToggleButtonHandle,
  type AeToggleButtonOptions,
  type AeToolbarOptions,
  type AeWidgetInitializer,
};
