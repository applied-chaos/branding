<script setup lang="ts">
import type { AeCommandGroup, AeNotificationItem, AeRailMode } from "@applied-entropy/core";
import {
  AeAppShell,
  AeBreadcrumb,
  AeButton,
  AeCommand,
  AeIcon,
  AeMenu,
  AeNavbar,
  AeNotifications,
  AeSearch,
  AeSidebar,
  AeUserMenu,
  useTheme,
  useToast,
  type AeAppShellVariant,
  type AeBreadcrumbItem,
  type AeNavItem,
  type AeSidebarSection,
} from "@applied-entropy/vue";
import { computed, ref } from "vue";
import { brandAssets } from "../../../lib/brandAssets.js";
import {
  createDemoNotifications,
  createProductMenuItems,
  createUserMenuItems,
} from "./demoData.js";

const props = withDefaults(
  defineProps<{
    variant?: AeAppShellVariant;
    railMode?: AeRailMode;
    railKey?: string;
    sidebarInk?: boolean;
    headerInk?: boolean;
    brandName?: string;
    brandContext?: string;
    brandHref?: string;
    activeProduct?: string;
    sidebarSections?: AeSidebarSection[];
    sidebarFooterUser?: boolean;
    headerTitle?: string;
    breadcrumbs?: AeBreadcrumbItem[];
    navbarItems?: AeNavItem[];
    showSearch?: boolean;
    searchPlaceholder?: string;
    searchOpensCommand?: boolean;
    showNotifications?: boolean;
    showHeaderUserMenu?: boolean;
    showHeaderThemeToggle?: boolean;
    showCommandPalette?: boolean;
    commandGroups?: readonly AeCommandGroup[];
  }>(),
  {
    variant: "frame",
    railMode: "auto",
    railKey: "lancache",
    sidebarInk: false,
    headerInk: false,
    brandName: "lancache",
    brandContext: undefined,
    brandHref: "#/examples/dashboard",
    activeProduct: "lancache",
    sidebarSections: () => [],
    sidebarFooterUser: false,
    headerTitle: undefined,
    breadcrumbs: undefined,
    navbarItems: () => [],
    showSearch: false,
    searchPlaceholder: "Search or jump to",
    searchOpensCommand: false,
    showNotifications: false,
    showHeaderUserMenu: true,
    showHeaderThemeToggle: false,
    showCommandPalette: false,
    commandGroups: () => [],
  },
);

const emit = defineEmits<{
  navigate: [path: string];
  command: [id: string];
  searchSubmit: [query: string];
}>();

const { isDark, toggleTheme } = useTheme();
const { toast } = useToast();

const notifications = ref<AeNotificationItem[]>(createDemoNotifications());
const searchQuery = ref("");
const commandOpen = ref(false);

const productItems = computed(() => createProductMenuItems(props.activeProduct));
const userMenuItems = computed(() =>
  createUserMenuItems({ includeCommand: props.showCommandPalette }),
);

function handleMarkAllRead(): void {
  notifications.value = notifications.value.map((item) => ({ ...item, unread: false }));
}

function handleNotificationSelect(item: AeNotificationItem): void {
  notifications.value = notifications.value.map((entry) =>
    entry.id === item.id ? { ...entry, unread: false } : entry,
  );
  if (item.href?.startsWith("#/")) {
    emit("navigate", item.href.slice(1));
  }
}

function handleUserMenuSelect(id: string): void {
  if (id === "profile") {
    emit("navigate", "/examples/profile");
  } else if (id === "settings") {
    emit("navigate", "/examples/settings");
  } else if (id === "invoice") {
    emit("navigate", "/examples/invoice");
  } else if (id === "command") {
    commandOpen.value = true;
  } else if (id === "theme") {
    toggleTheme();
  } else if (id === "examples") {
    emit("navigate", "/examples");
  } else if (id === "sign-out") {
    toast({
      title: "Sign out is not wired up",
      message: "This is an example page, so you stay signed in.",
      tone: "info",
    });
  }
}

function handleProductSelect(id: string): void {
  if (id === "lancache") {
    emit("navigate", "/examples/dashboard");
  } else if (id === "aperture") {
    emit("navigate", "/examples/sign-in");
  } else if (id === "musicparty") {
    emit("navigate", "/examples/music");
  }
}

function handleSearchFocus(event: FocusEvent): void {
  if (props.searchOpensCommand && props.showCommandPalette) {
    (event.target as HTMLInputElement | null)?.blur();
    commandOpen.value = true;
  }
}

function handleSearchSubmit(): void {
  emit("searchSubmit", searchQuery.value);
}

function handleCommandSelect(id: string): void {
  if (id === "theme") {
    toggleTheme();
    return;
  }
  emit("command", id);
}

defineExpose({
  openCommand: () => {
    commandOpen.value = true;
  },
});
</script>

<template>
  <AeAppShell
    :variant="variant"
    :rail-mode="railMode"
    :rail-key="railKey"
    :header-ink="headerInk"
    :title="headerTitle"
    spectrum
  >
    <template v-if="variant !== 'navbar'" #sidebar>
      <AeSidebar :sections="sidebarSections" :ink="sidebarInk" collapsible>
        <template #top>
          <AeMenu
            v-if="brandContext"
            :items="productItems"
            label="Products"
            @select="handleProductSelect"
          >
            <template #trigger="{ attrs }">
              <button class="ae-sidebar__switcher" type="button" v-bind="attrs">
                <img
                  v-if="sidebarInk"
                  :src="brandAssets.markSmallReversed"
                  alt=""
                  width="32"
                  height="32"
                />
                <template v-else>
                  <img
                    class="ae-logo--light"
                    :src="brandAssets.markSmall"
                    alt=""
                    width="32"
                    height="32"
                  />
                  <img
                    class="ae-logo--dark"
                    :src="brandAssets.markSmallReversed"
                    alt=""
                    width="32"
                    height="32"
                  />
                </template>
                <span class="ae-sidebar__product">
                  <span class="ae-sidebar__product-name">{{ brandName }}</span>
                  <span class="ae-visually-hidden">, </span>
                  <span class="ae-sidebar__product-context">{{ brandContext }}</span>
                  <span class="ae-visually-hidden">, switch product</span>
                </span>
                <AeIcon name="selector" class="ae-sidebar__chevron" />
              </button>
            </template>
          </AeMenu>

          <a
            v-else
            class="ae-sidebar__brand"
            :href="brandHref"
            @click.prevent="emit('navigate', brandHref.replace(/^#/, ''))"
          >
            <img
              v-if="sidebarInk"
              :src="brandAssets.markSmallReversed"
              alt=""
              width="28"
              height="28"
            />
            <template v-else>
              <img
                class="ae-logo--light"
                :src="brandAssets.markSmall"
                alt=""
                width="28"
                height="28"
              />
              <img
                class="ae-logo--dark"
                :src="brandAssets.markSmallReversed"
                alt=""
                width="28"
                height="28"
              />
            </template>
            <span class="ae-sidebar__brand-name">{{ brandName }}</span>
          </a>
        </template>

        <template v-if="sidebarFooterUser" #footer>
          <AeUserMenu
            name="Jess Smith"
            initials="JS"
            handle="jess@example.net"
            placement="top-start"
            :items="userMenuItems"
            @select="handleUserMenuSelect"
          >
            <template #trigger="{ attrs }">
              <button
                class="ae-sidebar__user"
                type="button"
                v-bind="attrs"
                aria-label="Account menu for Jess Smith"
              >
                <span class="ae-avatar ae-avatar--sm" aria-hidden="true">JS</span>
                <span class="ae-sidebar__user-text">
                  <span class="ae-sidebar__user-name">Jess</span>
                  <span class="ae-sidebar__user-meta">Admin</span>
                </span>
                <AeIcon name="selector" class="ae-sidebar__chevron" />
              </button>
            </template>
          </AeUserMenu>
        </template>
      </AeSidebar>
    </template>

    <template v-if="variant === 'navbar'" #navbar>
      <AeNavbar :items="navbarItems" :ink="headerInk" :brand-href="brandHref" brand-mark>
        <template #brand>
          <img
            v-if="headerInk"
            :src="brandAssets.markSmallReversed"
            alt=""
            width="26"
            height="26"
          />
          <template v-else>
            <img
              class="ae-logo--light"
              :src="brandAssets.markSmall"
              alt=""
              width="26"
              height="26"
            />
            <img
              class="ae-logo--dark"
              :src="brandAssets.markSmallReversed"
              alt=""
              width="26"
              height="26"
            />
          </template>
          <span>{{ brandName }}</span>
        </template>

        <template v-if="showSearch" #search>
          <form @submit.prevent="handleSearchSubmit">
            <label class="ae-visually-hidden" for="ex-nav-search">{{ searchPlaceholder }}</label>
            <AeSearch
              id="ex-nav-search"
              v-model="searchQuery"
              :placeholder="searchPlaceholder"
              shortcut="Ctrl K"
              autocomplete="off"
              @focus="handleSearchFocus"
            />
          </form>
        </template>

        <template #actions>
          <AeButton
            v-if="showHeaderThemeToggle"
            variant="quiet"
            icon-only
            :icon="isDark ? 'sun' : 'moon'"
            :aria-label="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
            @click="toggleTheme()"
          />
          <AeNotifications
            v-if="showNotifications"
            :items="notifications"
            footer-label="View all activity"
            footer-href="#/examples/dashboard"
            @mark-all-read="handleMarkAllRead"
            @select="handleNotificationSelect"
          />
          <AeUserMenu
            v-if="showHeaderUserMenu"
            name="Jess"
            initials="JS"
            handle="jess@example.net"
            :items="userMenuItems"
            @select="handleUserMenuSelect"
          />
        </template>
      </AeNavbar>
    </template>

    <template v-else #header>
      <a
        class="ae-app__brand"
        :href="brandHref"
        :aria-label="brandName"
        @click.prevent="emit('navigate', brandHref.replace(/^#/, ''))"
      >
        <img v-if="headerInk" :src="brandAssets.markSmallReversed" alt="" width="26" height="26" />
        <template v-else>
          <img class="ae-logo--light" :src="brandAssets.markSmall" alt="" width="26" height="26" />
          <img
            class="ae-logo--dark"
            :src="brandAssets.markSmallReversed"
            alt=""
            width="26"
            height="26"
          />
        </template>
      </a>

      <div v-if="breadcrumbs && breadcrumbs.length > 0" class="ae-navbar__crumbs">
        <AeBreadcrumb :items="breadcrumbs" />
      </div>
      <p v-else-if="headerTitle" class="ae-app__title">{{ headerTitle }}</p>

      <div v-if="showSearch" class="ae-navbar__search" role="search">
        <label class="ae-visually-hidden" for="ex-hdr-search">{{ searchPlaceholder }}</label>
        <AeSearch
          id="ex-hdr-search"
          v-model="searchQuery"
          :placeholder="searchPlaceholder"
          :shortcut="searchOpensCommand ? 'Ctrl K' : undefined"
          autocomplete="off"
          @focus="handleSearchFocus"
        />
      </div>

      <div class="ae-navbar__actions">
        <AeButton
          v-if="showHeaderThemeToggle"
          variant="quiet"
          icon-only
          class="ae-app__optional"
          :icon="isDark ? 'sun' : 'moon'"
          :aria-label="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
          @click="toggleTheme()"
        />
        <AeNotifications
          v-if="showNotifications"
          :items="notifications"
          footer-label="View all activity"
          footer-href="#/examples/dashboard"
          @mark-all-read="handleMarkAllRead"
          @select="handleNotificationSelect"
        />
        <AeUserMenu
          v-if="showHeaderUserMenu"
          name="Jess"
          initials="JS"
          handle="jess@example.net"
          :items="userMenuItems"
          @select="handleUserMenuSelect"
        />
      </div>
    </template>

    <slot />

    <AeCommand
      v-if="showCommandPalette"
      v-model:open="commandOpen"
      :groups="commandGroups"
      placeholder="Search nodes, clients and commands"
      empty-title="Nothing matches that"
      empty-hint="Try a node name, settings or export."
      :global="false"
      @select="handleCommandSelect"
    />
  </AeAppShell>
</template>
