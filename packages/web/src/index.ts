import { confirm } from "./confirm.js";
import {
  createAccordion,
  initAccordions,
  type AeAccordionHandle,
  type AeAccordionOptions,
  type AeAccordionToggleDetail,
} from "./accordion.js";
import { initBreadcrumbs } from "./breadcrumb.js";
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
  createColorInput,
  initColorInputs,
  type AeColorInputHandle,
  type AeColorInputOptions,
} from "./colorInput.js";
import {
  createCombobox,
  initComboboxes,
  type AeComboboxHandle,
  type AeComboboxOptions,
} from "./combobox.js";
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
import {
  createDatePicker,
  initDatePickers,
  type AeDatePickerHandle,
  type AeDatePickerOptions,
  type AeDatePickerValue,
} from "./datePicker.js";
import { createDrawer, initDrawers, type AeDrawerHandle, type AeDrawerOptions } from "./drawer.js";
import {
  createDropzone,
  initDropzones,
  type AeDropzoneHandle,
  type AeDropzoneOptions,
} from "./dropzone.js";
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
import {
  createFileInput,
  initFileInputs,
  type AeFileInputHandle,
  type AeFileInputOptions,
} from "./fileInput.js";
import {
  createFilterSelect,
  initFilterSelects,
  mountFilterSelect,
  type AeFilterSelectHandle,
  type AeFilterSelectOption,
  type AeFilterSelectOptions,
} from "./filterSelect.js";
import { createCellmap, initCellmaps, type AeCellmapHandle } from "./cellmap.js";
import { createGauge, initGauges, type AeGaugeHandle, type AeGaugeOptions } from "./gauge.js";
import {
  createCharacterCounter,
  initCounters,
  type AeCharacterCounterHandle,
  type AeCharacterCounterOptions,
} from "./counter.js";
import {
  hasWidget,
  init as initRegistry,
  isInitialized,
  markInitialized,
  observe as observeRegistry,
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
  createOtpInput,
  initOtpInputs,
  type AeOtpInputHandle,
  type AeOtpInputOptions,
} from "./otpInput.js";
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
import { createRating, initRatings, type AeRatingHandle, type AeRatingOptions } from "./rating.js";
import {
  captureFormSnapshot,
  createSaveBar,
  initSaveBars,
  type AeSaveBarHandle,
  type AeSaveBarOptions,
} from "./savebar.js";
import { createSearch, initSearches, type AeSearchHandle, type AeSearchOptions } from "./search.js";
import { createStackbarGroup, initStackbarGroups, type AeStackbarGroupHandle } from "./stackbar.js";
import {
  createStepper,
  initSteppers,
  type AeStepperHandle,
  type AeStepperOptions,
} from "./stepper.js";
import { createTabs, initTabs, type AeTabsHandle, type AeTabsOptions } from "./tabs.js";
import { createTable, initTables, type AeTableHandle, type AeTableOptions } from "./table.js";
import { createTag, initTags, type AeTagHandle, type AeTagOptions } from "./tag.js";
import {
  createTagsInput,
  initTagsInputs,
  type AeTagsInputHandle,
  type AeTagsInputOptions,
} from "./tagsInput.js";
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

const DEFAULT_WIDGETS: ReadonlyArray<readonly [string, AeWidgetInitializer]> = [
  ["theme-toggle", initThemeToggles],
  ["press", initPressButtons],
  ["copy", initCopyButtons],
  ["tag", initTags],
  ["dismiss", initDismiss],
  ["accordion", initAccordions],
  ["gauge", initGauges],
  ["cellmap", initCellmaps],
  ["toolbar", initToolbars],
  ["popover", initPopovers],
  ["tooltip", initTooltips],
  ["stackbar-group", initStackbarGroups],
  ["breadcrumb", initBreadcrumbs],
  ["modal", initModals],
  ["drawer", initDrawers],
  ["toast", initToasts],
  ["user-menu", initUserMenus],
  ["menu", initMenus],
  ["notifications", initNotifications],
  ["context-menu", initContextMenus],
  ["command", initCommandPalettes],
  ["toggle", initToggles],
  ["app-shell", initAppShells],
  ["tabs", initTabs],
  ["anchor-nav", initAnchorNavs],
  ["wizard", initWizards],
  ["password-reveal", initPasswordReveals],
  ["search-clear", initSearches],
  ["autogrow", initAutoGrow],
  ["counter", initCounters],
  ["check-all", initCheckAllGroups],
  ["range", initRanges],
  ["savebar", initSaveBars],
  ["stepper", initSteppers],
  ["color-input", initColorInputs],
  ["tags-input", initTagsInputs],
  ["combobox", initComboboxes],
  ["filter-select", initFilterSelects],
  ["otp", initOtpInputs],
  ["rating", initRatings],
  ["file-input", initFileInputs],
  ["dropzone", initDropzones],
  ["date-picker", initDatePickers],
  ["table", initTables],
  ["tree", initTrees],
];

let defaultWidgetsRegistered = false;

function ensureDefaultWidgetsRegistered(): void {
  if (defaultWidgetsRegistered) {
    return;
  }
  defaultWidgetsRegistered = true;
  for (const [name, initializer] of DEFAULT_WIDGETS) {
    if (!hasWidget(name)) {
      registerWidget(name, initializer);
    }
  }
}

function init(root?: ParentNode, options?: AeInitOptions): AeInitHandle {
  ensureDefaultWidgetsRegistered();
  return initRegistry(root, options);
}

function observe(root?: Node, options?: AeObserveOptions): () => void {
  ensureDefaultWidgetsRegistered();
  return observeRegistry(root, options);
}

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
  createCellmap,
  createCharacterCounter,
  createCheckAllGroup,
  createCodeBlock,
  createColorInput,
  createCombobox,
  createCommandPalette,
  createContextMenu,
  createCopyButton,
  createDatePicker,
  createDisclosureToggle,
  createDismissible,
  createDrawer,
  createDropzone,
  createFileInput,
  createFilterSelect,
  createGauge,
  createMenu,
  createModal,
  createNotifications,
  createOtpInput,
  createPasswordReveal,
  createPopover,
  createPressGroup,
  createRange,
  createRating,
  createSaveBar,
  createSearch,
  createStackbarGroup,
  createStepper,
  createTable,
  createTabs,
  createTag,
  createTagsInput,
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
  mountFilterSelect,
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
  type AeColorInputHandle,
  type AeColorInputOptions,
  type AeComboboxHandle,
  type AeComboboxOptions,
  type AeCommandPaletteHandle,
  type AeCommandPaletteOptions,
  type AeContextMenuHandle,
  type AeContextMenuOptions,
  type AeCopyButtonHandle,
  type AeCopyButtonOptions,
  type AeDatePickerHandle,
  type AeCellmapHandle,
  type AeDatePickerOptions,
  type AeDatePickerValue,
  type AeDisclosureToggleHandle,
  type AeDisclosureToggleOptions,
  type AeDismissHandle,
  type AeDismissOptions,
  type AeDrawerHandle,
  type AeDrawerOptions,
  type AeDropzoneHandle,
  type AeDropzoneOptions,
  type AeFileInputHandle,
  type AeFileInputOptions,
  type AeFilterSelectHandle,
  type AeFilterSelectOption,
  type AeFilterSelectOptions,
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
  type AeOtpInputHandle,
  type AeOtpInputOptions,
  type AePasswordRevealHandle,
  type AePasswordRevealOptions,
  type AePopoverHandle,
  type AePopoverOptions,
  type AePressGroupHandle,
  type AePressGroupOptions,
  type AeRangeHandle,
  type AeRangeOptions,
  type AeRatingHandle,
  type AeRatingOptions,
  type AeSaveBarHandle,
  type AeSaveBarOptions,
  type AeSearchHandle,
  type AeSearchOptions,
  type AeStackbarGroupHandle,
  type AeStepperHandle,
  type AeStepperOptions,
  type AeTableHandle,
  type AeTableOptions,
  type AeTabsHandle,
  type AeTabsOptions,
  type AeTagHandle,
  type AeTagOptions,
  type AeTagsInputHandle,
  type AeTagsInputOptions,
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
