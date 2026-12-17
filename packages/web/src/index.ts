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
  createCommandPalette,
  initCommandPalettes,
  type AeCommandPaletteHandle,
  type AeCommandPaletteOptions,
} from "./command.js";
import {
  createContextMenu,
  initContextMenus,
  type AeContextMenuHandle,
  type AeContextMenuOptions,
} from "./contextMenu.js";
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
import { createMenu, initMenus, type AeMenuHandle, type AeMenuOptions } from "./menu.js";
import { createModal, initModals, type AeModalHandle, type AeModalOptions } from "./modal.js";
import {
  createNotifications,
  initNotifications,
  type AeNotificationsHandle,
  type AeNotificationsOptions,
} from "./notifications.js";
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
import {
  createUserMenu,
  initUserMenus,
  type AeUserMenuHandle,
  type AeUserMenuOptions,
} from "./userMenu.js";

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
registerWidget("user-menu", initUserMenus);
registerWidget("menu", initMenus);
registerWidget("notifications", initNotifications);
registerWidget("context-menu", initContextMenus);
registerWidget("command", initCommandPalettes);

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
  type AeBannerHandle,
  type AeBannerOptions,
  type AeCodeBlockHandle,
  type AeCodeBlockOptions,
  type AeCommandPaletteHandle,
  type AeCommandPaletteOptions,
  type AeContextMenuHandle,
  type AeContextMenuOptions,
  type AeCopyButtonHandle,
  type AeCopyButtonOptions,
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
  type AeMenuHandle,
  type AeMenuOptions,
  type AeModalHandle,
  type AeModalOptions,
  type AeNotificationsHandle,
  type AeNotificationsOptions,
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
  type AeUserMenuHandle,
  type AeUserMenuOptions,
  type AeWidgetInitializer,
};
