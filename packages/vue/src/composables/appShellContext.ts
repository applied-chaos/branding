import type { AeRailMode } from "@applied-entropy/core";
import type { ComputedRef, InjectionKey } from "vue";

export interface AeAppShellContext {
  railCollapsed: ComputedRef<boolean>;
  railMode: ComputedRef<AeRailMode>;
  noPeek: ComputedRef<boolean>;
  drawerOpen: ComputedRef<boolean>;
  toggleRail: () => void;
  toggleDrawer: () => void;
}

export const AE_APP_SHELL_KEY: InjectionKey<AeAppShellContext> = Symbol("ae-app-shell");
