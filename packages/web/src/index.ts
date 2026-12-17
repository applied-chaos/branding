import { confirm } from "./confirm.js";
import {
  createAccordion,
  initAccordions,
  type AeAccordionHandle,
  type AeAccordionOptions,
  type AeAccordionToggleDetail,
} from "./accordion.js";
import { createCodeBlock, type AeCodeBlockHandle, type AeCodeBlockOptions } from "./codeBlock.js";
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
import { createDrawer, initDrawers, type AeDrawerHandle, type AeDrawerOptions } from "./drawer.js";
import {
  createAlert,
  createBanner,
  createDismissible,
  initDismiss,
  type AeAlertHandle,
  type AeAlertOptions,
  type AeBannerHandle,
  type AeBannerOptions,
  type AeDismissHandle,
  type AeDismissOptions,
} from "./dismiss.js";
import { createGauge, initGauges, type AeGaugeHandle, type AeGaugeOptions } from "./gauge.js";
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
  clearToasts,
  createToastRegion,
  dismissToast,
  initToasts,
  toast,
  type AeToastRegionHandle,
  type AeToastRegionOptions,
} from "./toast.js";
import {
  createDisclosureToggle,
  initToggles,
  type AeDisclosureToggleHandle,
  type AeDisclosureToggleOptions,
} from "./toggle.js";
import { createToolbar, initToolbars, type AeToolbarOptions } from "./toolbar.js";
import {
  createTooltip,
  initTooltips,
  type AeTooltipHandle,
  type AeTooltipOptions,
} from "./tooltip.js";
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
registerWidget("dismiss", initDismiss);
registerWidget("accordion", initAccordions);
registerWidget("gauge", initGauges);
registerWidget("toolbar", initToolbars);
registerWidget("popover", initPopovers);
registerWidget("tooltip", initTooltips);
registerWidget("modal", initModals);
registerWidget("drawer", initDrawers);
registerWidget("toast", initToasts);
registerWidget("toggle", initToggles);
registerWidget("app-shell", initAppShells);
registerWidget("tabs", initTabs);
registerWidget("anchor-nav", initAnchorNavs);
registerWidget("wizard", initWizards);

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
  isInitialized,
  markInitialized,
  observe,
  queryAllMatching,
  registerWidget,
  setTheme,
  syncThemeToggles,
  toast,
  toggleTheme,
  type AeAccordionHandle,
  type AeAccordionOptions,
  type AeAccordionToggleDetail,
  type AeAlertHandle,
  type AeAlertOptions,
  type AeAnchorNavHandle,
  type AeAnchorNavOptions,
  type AeAppShellHandle,
  type AeAppShellOptions,
  type AeBannerHandle,
  type AeBannerOptions,
  type AeCodeBlockHandle,
  type AeCodeBlockOptions,
  type AeCopyButtonHandle,
  type AeCopyButtonOptions,
  type AeDisclosureToggleHandle,
  type AeDisclosureToggleOptions,
  type AeDismissHandle,
  type AeDismissOptions,
  type AeDrawerHandle,
  type AeDrawerOptions,
  type AeGaugeHandle,
  type AeGaugeOptions,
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
  type AeTabsHandle,
  type AeTabsOptions,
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
  type AeWizardHandle,
  type AeWizardOptions,
};
