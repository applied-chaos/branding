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
  createCheckAllGroup,
  initCheckAllGroups,
  type AeCheckAllGroupHandle,
  type AeCheckAllGroupOptions,
} from "./checkAll.js";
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
  createCharacterCounter,
  initCounters,
  type AeCharacterCounterHandle,
  type AeCharacterCounterOptions,
} from "./counter.js";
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
  createPasswordReveal,
  initPasswordReveals,
  type AePasswordRevealHandle,
  type AePasswordRevealOptions,
} from "./password.js";
import {
  createPressGroup,
  createToggleButton,
  initPressButtons,
  type AePressGroupHandle,
  type AePressGroupOptions,
  type AeToggleButtonHandle,
  type AeToggleButtonOptions,
} from "./press.js";
import { createRange, initRanges, type AeRangeHandle, type AeRangeOptions } from "./range.js";
import {
  captureFormSnapshot,
  createSaveBar,
  initSaveBars,
  type AeSaveBarHandle,
  type AeSaveBarOptions,
} from "./savebar.js";
import { createSearch, initSearches, type AeSearchHandle, type AeSearchOptions } from "./search.js";
import { createTabs, initTabs, type AeTabsHandle, type AeTabsOptions } from "./tabs.js";
import { createTable, initTables, type AeTableHandle, type AeTableOptions } from "./table.js";
import { createTag, initTags, type AeTagHandle, type AeTagOptions } from "./tag.js";
import {
  createAutoGrow,
  initAutoGrow,
  type AeAutoGrowHandle,
  type AeAutoGrowOptions,
} from "./textarea.js";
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
import {
  createTree,
  initTrees,
  type AeTreeHandle,
  type AeTreeOptions,
  type AeTreeRenameDetail,
  type AeTreeSelectDetail,
  type AeTreeToggleDetail,
} from "./tree.js";
import {
  createUserMenu,
  initUserMenus,
  type AeUserMenuHandle,
  type AeUserMenuOptions,
} from "./userMenu.js";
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
registerWidget("user-menu", initUserMenus);
registerWidget("menu", initMenus);
registerWidget("notifications", initNotifications);
registerWidget("context-menu", initContextMenus);
registerWidget("command", initCommandPalettes);
registerWidget("toggle", initToggles);
registerWidget("app-shell", initAppShells);
registerWidget("tabs", initTabs);
registerWidget("anchor-nav", initAnchorNavs);
registerWidget("wizard", initWizards);
registerWidget("password-reveal", initPasswordReveals);
registerWidget("search-clear", initSearches);
registerWidget("autogrow", initAutoGrow);
registerWidget("counter", initCounters);
registerWidget("check-all", initCheckAllGroups);
registerWidget("range", initRanges);
registerWidget("savebar", initSaveBars);
registerWidget("table", initTables);
registerWidget("tree", initTrees);

export {
  announce,
  captureFormSnapshot,
  clearToasts,
  confirm,
  createAccordion,
  createAlert,
  createAnchorNav,
  createAppShell,
  createAutoGrow,
  createBanner,
  createCharacterCounter,
  createCheckAllGroup,
  createCodeBlock,
  createCommandPalette,
  createContextMenu,
  createCopyButton,
  createDisclosureToggle,
  createDismissible,
  createDrawer,
  createGauge,
  createMenu,
  createModal,
  createNotifications,
  createPasswordReveal,
  createPopover,
  createPressGroup,
  createRange,
  createSaveBar,
  createSearch,
  createTable,
  createTabs,
  createTag,
  createToastRegion,
  createToggleButton,
  createToolbar,
  createTooltip,
  createTree,
  createUserMenu,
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
  type AeAutoGrowHandle,
  type AeAutoGrowOptions,
  type AeBannerHandle,
  type AeBannerOptions,
  type AeCharacterCounterHandle,
  type AeCharacterCounterOptions,
  type AeCheckAllGroupHandle,
  type AeCheckAllGroupOptions,
  type AeCodeBlockHandle,
  type AeCodeBlockOptions,
  type AeCommandPaletteHandle,
  type AeCommandPaletteOptions,
  type AeContextMenuHandle,
  type AeContextMenuOptions,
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
  type AeMenuHandle,
  type AeMenuOptions,
  type AeModalHandle,
  type AeModalOptions,
  type AeNotificationsHandle,
  type AeNotificationsOptions,
  type AeObserveOptions,
  type AePasswordRevealHandle,
  type AePasswordRevealOptions,
  type AePopoverHandle,
  type AePopoverOptions,
  type AePressGroupHandle,
  type AePressGroupOptions,
  type AeRangeHandle,
  type AeRangeOptions,
  type AeSaveBarHandle,
  type AeSaveBarOptions,
  type AeSearchHandle,
  type AeSearchOptions,
  type AeTableHandle,
  type AeTableOptions,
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
  type AeTreeHandle,
  type AeTreeOptions,
  type AeTreeRenameDetail,
  type AeTreeSelectDetail,
  type AeTreeToggleDetail,
  type AeUserMenuHandle,
  type AeUserMenuOptions,
  type AeWidgetInitializer,
  type AeWizardHandle,
  type AeWizardOptions,
};
