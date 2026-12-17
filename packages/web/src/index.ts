import {
  createAnchorNav,
  initAnchorNavs,
  type AeAnchorNavHandle,
  type AeAnchorNavOptions,
} from "./anchorNav.js";
import {
  createAppShell,
  initAppShells,
  type AeAppShellHandle,
  type AeAppShellOptions,
} from "./appShell.js";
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
import { createTabs, initTabs, type AeTabsHandle, type AeTabsOptions } from "./tabs.js";
import { createTag, initTags, type AeTagHandle, type AeTagOptions } from "./tag.js";
import {
  getTheme,
  initThemeToggles,
  setTheme,
  syncThemeToggles,
  toggleTheme,
  type AeThemeOptions,
} from "./theme.js";
import {
  createDisclosureToggle,
  initToggles,
  type AeDisclosureToggleHandle,
  type AeDisclosureToggleOptions,
} from "./toggle.js";
import { createToolbar, initToolbars, type AeToolbarOptions } from "./toolbar.js";
import { createWizard, initWizards, type AeWizardHandle, type AeWizardOptions } from "./wizard.js";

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
registerWidget("toggle", initToggles);
registerWidget("app-shell", initAppShells);
registerWidget("tabs", initTabs);
registerWidget("anchor-nav", initAnchorNavs);
registerWidget("wizard", initWizards);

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
  isInitialized,
  markInitialized,
  observe,
  queryAllMatching,
  registerWidget,
  setTheme,
  syncThemeToggles,
  toggleTheme,
  type AeAnchorNavHandle,
  type AeAnchorNavOptions,
  type AeAppShellHandle,
  type AeAppShellOptions,
  type AeCopyButtonHandle,
  type AeCopyButtonOptions,
  type AeDisclosureToggleHandle,
  type AeDisclosureToggleOptions,
  type AeInitContext,
  type AeInitHandle,
  type AeInitOptions,
  type AeLivePoliteness,
  type AeObserveOptions,
  type AePressGroupHandle,
  type AePressGroupOptions,
  type AeTabsHandle,
  type AeTabsOptions,
  type AeTagHandle,
  type AeTagOptions,
  type AeThemeOptions,
  type AeToggleButtonHandle,
  type AeToggleButtonOptions,
  type AeToolbarOptions,
  type AeWidgetInitializer,
  type AeWizardHandle,
  type AeWizardOptions,
};
