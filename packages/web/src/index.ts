import {
  createCheckAllGroup,
  initCheckAllGroups,
  type AeCheckAllGroupHandle,
  type AeCheckAllGroupOptions,
} from "./checkAll.js";
import {
  createCopyButton,
  initCopyButtons,
  type AeCopyButtonHandle,
  type AeCopyButtonOptions,
} from "./copy.js";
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
registerWidget("password-reveal", initPasswordReveals);
registerWidget("search-clear", initSearches);
registerWidget("autogrow", initAutoGrow);
registerWidget("counter", initCounters);
registerWidget("check-all", initCheckAllGroups);
registerWidget("range", initRanges);
registerWidget("savebar", initSaveBars);

export {
  announce,
  captureFormSnapshot,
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
  isInitialized,
  markInitialized,
  observe,
  queryAllMatching,
  registerWidget,
  setTheme,
  syncThemeToggles,
  toggleTheme,
  type AeAutoGrowHandle,
  type AeAutoGrowOptions,
  type AeCharacterCounterHandle,
  type AeCharacterCounterOptions,
  type AeCheckAllGroupHandle,
  type AeCheckAllGroupOptions,
  type AeCopyButtonHandle,
  type AeCopyButtonOptions,
  type AeInitContext,
  type AeInitHandle,
  type AeInitOptions,
  type AeLivePoliteness,
  type AeObserveOptions,
  type AePasswordRevealHandle,
  type AePasswordRevealOptions,
  type AePressGroupHandle,
  type AePressGroupOptions,
  type AeRangeHandle,
  type AeRangeOptions,
  type AeSaveBarHandle,
  type AeSaveBarOptions,
  type AeSearchHandle,
  type AeSearchOptions,
  type AeTagHandle,
  type AeTagOptions,
  type AeThemeOptions,
  type AeToggleButtonHandle,
  type AeToggleButtonOptions,
  type AeToolbarOptions,
  type AeWidgetInitializer,
};
