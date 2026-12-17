import { confirm } from "./confirm.js";
import {
  createCopyButton,
  initCopyButtons,
  type AeCopyButtonHandle,
  type AeCopyButtonOptions,
} from "./copy.js";
import { createDrawer, initDrawers, type AeDrawerHandle, type AeDrawerOptions } from "./drawer.js";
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
import { createModal, initModals, type AeModalHandle, type AeModalOptions } from "./modal.js";
import {
  createPopover,
  initPopovers,
  type AePopoverHandle,
  type AePopoverOptions,
} from "./popover.js";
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
import {
  clearToasts,
  createToastRegion,
  dismissToast,
  initToasts,
  toast,
  type AeToastRegionHandle,
  type AeToastRegionOptions,
} from "./toast.js";
import { createToolbar, initToolbars, type AeToolbarOptions } from "./toolbar.js";
import {
  createTooltip,
  initTooltips,
  type AeTooltipHandle,
  type AeTooltipOptions,
} from "./tooltip.js";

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
registerWidget("popover", initPopovers);
registerWidget("tooltip", initTooltips);
registerWidget("modal", initModals);
registerWidget("drawer", initDrawers);
registerWidget("toast", initToasts);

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
  isInitialized,
  markInitialized,
  observe,
  queryAllMatching,
  registerWidget,
  setTheme,
  syncThemeToggles,
  toast,
  toggleTheme,
  type AeCopyButtonHandle,
  type AeCopyButtonOptions,
  type AeDrawerHandle,
  type AeDrawerOptions,
  type AeInitContext,
  type AeInitHandle,
  type AeInitOptions,
  type AeLivePoliteness,
  type AeModalHandle,
  type AeModalOptions,
  type AeObserveOptions,
  type AePopoverHandle,
  type AePopoverOptions,
  type AePressGroupHandle,
  type AePressGroupOptions,
  type AeTagHandle,
  type AeTagOptions,
  type AeThemeOptions,
  type AeToastRegionHandle,
  type AeToastRegionOptions,
  type AeToggleButtonHandle,
  type AeToggleButtonOptions,
  type AeToolbarOptions,
  type AeTooltipHandle,
  type AeTooltipOptions,
  type AeWidgetInitializer,
};
