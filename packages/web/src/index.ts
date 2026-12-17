import {
  createAccordion,
  initAccordions,
  type AeAccordionHandle,
  type AeAccordionOptions,
  type AeAccordionToggleDetail,
} from "./accordion.js";
import { createCodeBlock, type AeCodeBlockHandle, type AeCodeBlockOptions } from "./codeBlock.js";
import {
  createCopyButton,
  initCopyButtons,
  type AeCopyButtonHandle,
  type AeCopyButtonOptions,
} from "./copy.js";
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
registerWidget("dismiss", initDismiss);
registerWidget("accordion", initAccordions);
registerWidget("gauge", initGauges);
registerWidget("toolbar", initToolbars);

export {
  announce,
  createAccordion,
  createAlert,
  createBanner,
  createCodeBlock,
  createCopyButton,
  createDismissible,
  createGauge,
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
  type AeAccordionHandle,
  type AeAccordionOptions,
  type AeAccordionToggleDetail,
  type AeAlertHandle,
  type AeAlertOptions,
  type AeBannerHandle,
  type AeBannerOptions,
  type AeCodeBlockHandle,
  type AeCodeBlockOptions,
  type AeCopyButtonHandle,
  type AeCopyButtonOptions,
  type AeDismissHandle,
  type AeDismissOptions,
  type AeGaugeHandle,
  type AeGaugeOptions,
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
