import type { AeNotificationItem } from "@applied-entropy/core";
import type { AeMenuEntry, AeNavItem, AeSidebarSection } from "@applied-entropy/vue";

export function createDemoNotifications(): AeNotificationItem[] {
  return [
    {
      id: "n-disk",
      title: "lan-cache-02 is at 94% disk",
      time: "Eviction starts at 95%. 12 minutes ago",
      unread: true,
      href: "#/examples/dashboard",
    },
    {
      id: "n-cached",
      title: "Helldivers 2 cached",
      time: "38 GB, 1 hour ago",
      unread: true,
      href: "#/examples/dashboard",
    },
  ];
}

export function createLancacheSidebarSections(
  active: "overview" | "nodes" | "logs" | "search" | "settings" | "files",
): AeSidebarSection[] {
  return [
    {
      heading: "Cache",
      collapsible: true,
      open: true,
      items: [
        {
          id: "overview",
          label: "Overview",
          icon: "layout-dashboard",
          href: "#/examples/dashboard",
          current: active === "overview",
        },
        {
          id: "nodes",
          label: "Cache nodes",
          icon: "server",
          href: "#/examples/dashboard",
          current: active === "nodes",
        },
        {
          id: "clients",
          label: "Clients",
          icon: "users",
          href: "#/examples/search",
        },
        {
          id: "storage",
          label: "Storage",
          icon: "database",
          children: [
            { id: "disks", label: "Disks", href: "#/examples/files" },
            { id: "eviction", label: "Eviction", href: "#/examples/settings" },
          ],
        },
      ],
    },
    {
      heading: "Network",
      collapsible: true,
      open: true,
      items: [
        { id: "dns", label: "Upstream DNS", icon: "world", href: "#/examples/settings" },
        { id: "firewall", label: "Firewall", icon: "shield", href: "#/examples/settings" },
        {
          id: "logs",
          label: "Logs",
          icon: "terminal-2",
          href: "#/examples/logs",
          badge: 3,
          badgeAccent: true,
          current: active === "logs",
        },
      ],
    },
    {
      heading: "System",
      collapsible: true,
      open: true,
      items: [
        {
          id: "search",
          label: "Search",
          icon: "search",
          href: "#/examples/search",
          current: active === "search",
        },
        {
          id: "settings",
          label: "Settings",
          icon: "settings",
          href: "#/examples/settings",
          current: active === "settings",
        },
      ],
    },
  ];
}

export function createLancacheNavbarItems(
  active: "overview" | "search" | "billing" | "plans" | "logs",
): AeNavItem[] {
  return [
    {
      id: "overview",
      label: "Overview",
      icon: "layout-dashboard",
      href: "#/examples/dashboard",
      current: active === "overview",
    },
    {
      id: "search",
      label: "Search",
      icon: "search",
      href: "#/examples/search",
      current: active === "search",
    },
    {
      id: "billing",
      label: "Billing",
      icon: "receipt",
      href: "#/examples/invoice",
      current: active === "billing",
    },
    {
      id: "plans",
      label: "Plans",
      icon: "tags",
      href: "#/examples/pricing",
      current: active === "plans",
    },
  ];
}

export function createProductMenuItems(activeProduct = "lancache"): AeMenuEntry[] {
  return [
    { type: "header", label: "Products" },
    {
      type: "item",
      id: "lancache",
      label: "lancache",
      icon: "flask",
      role: "menuitemradio",
      group: "products",
      checked: activeProduct === "lancache",
      href: "#/examples/dashboard",
    },
    {
      type: "item",
      id: "aperture",
      label: "aperture",
      icon: "wifi",
      role: "menuitemradio",
      group: "products",
      checked: activeProduct === "aperture",
      href: "#/examples/sign-in",
    },
    {
      type: "item",
      id: "musicparty",
      label: "musicparty",
      icon: "music",
      role: "menuitemradio",
      group: "products",
      checked: activeProduct === "musicparty",
      href: "#/examples/music",
    },
  ];
}

export function createUserMenuItems(options?: { includeCommand?: boolean }): AeMenuEntry[] {
  const entries: AeMenuEntry[] = [
    { type: "item", id: "profile", label: "Profile", icon: "user" },
    { type: "item", id: "settings", label: "Settings", icon: "settings" },
    { type: "item", id: "invoice", label: "Invoices", icon: "receipt" },
  ];
  if (options?.includeCommand) {
    entries.push({
      type: "item",
      id: "command",
      label: "Command palette",
      icon: "command",
      shortcut: "Ctrl K",
    });
  }
  entries.push(
    { type: "divider" },
    { type: "item", id: "theme", label: "Switch theme", icon: "moon" },
    { type: "item", id: "examples", label: "All examples", icon: "book" },
    { type: "divider" },
    { type: "item", id: "sign-out", label: "Sign out", icon: "logout", danger: true },
  );
  return entries;
}
