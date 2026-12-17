import "@applied-entropy/styles/all.css";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defineComponent, h, nextTick, ref } from "vue";
import {
  assertAccessible,
  assertVisualParity,
  mountFixture,
} from "../../../tooling/test-helpers/index.js";
import {
  AeButton,
  AeCommand,
  AeContextMenu,
  AeMenu,
  AeNotifications,
  AeUserMenu,
  useCommand,
  type AeMenuEntry,
} from "../src/index.js";

const cleanups: Array<() => void> = [];

beforeEach(() => {
  document.documentElement.dataset.theme = "light";
  useCommand().clear();
});

afterEach(() => {
  useCommand().clear();
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  delete document.documentElement.dataset.theme;
});

describe("AeMenu", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`matches Native Helpers visually and passes axe-core in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const fixture = mountFixture(`
        <main>
          <div id="native-wrap">
            <button class="ae-btn ae-btn--ghost" type="button" popovertarget="n-menu" aria-haspopup="menu" aria-expanded="true">Node actions</button>
            <div id="n-menu" class="ae-menu" popover="manual" role="menu" aria-label="Node actions">
              <div class="ae-menu__header">lan-cache-02</div>
              <button class="ae-menu__item" role="menuitem" type="button"><i class="ae-i ae-i-edit ae-menu__icon" aria-hidden="true"></i>Rename<kbd class="ae-menu__shortcut">Ctrl+R</kbd></button>
              <div class="ae-menu__divider" role="separator"></div>
              <button class="ae-menu__item ae-menu__item--danger" role="menuitem" type="button"><i class="ae-i ae-i-trash ae-menu__icon" aria-hidden="true"></i>Remove node</button>
            </div>
          </div>
          <div id="vue-wrap"></div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const items: AeMenuEntry[] = [
        { type: "header", label: "lan-cache-02" },
        { type: "item", id: "rename", label: "Rename", icon: "edit", shortcut: "Ctrl+R" },
        { type: "divider" },
        { type: "item", id: "remove", label: "Remove node", icon: "trash", danger: true },
      ];

      const wrapper = mount(AeMenu, {
        props: {
          label: "Node actions",
          items,
          popover: "manual",
          open: true,
        },
        slots: {
          trigger: ({ attrs }: { attrs: Record<string, unknown> }) =>
            h(AeButton, { variant: "ghost", ...attrs }, () => "Node actions"),
        },
        attachTo: fixture.root.querySelector("#vue-wrap")!,
      });
      cleanups.push(() => wrapper.unmount());
      await nextTick();

      const nativeMenu = fixture.root.querySelector<HTMLElement>("#n-menu")!;
      nativeMenu.showPopover();
      const vueMenu = wrapper.find(".ae-menu").element as HTMLElement;

      nativeMenu.getAnimations().forEach((a) => a.finish());
      vueMenu.getAnimations().forEach((a) => a.finish());

      assertVisualParity(nativeMenu, vueMenu, {
        ignore: ["insetBlockStart", "insetInlineStart"],
      });
      await assertAccessible(fixture.root);

      nativeMenu.hidePopover();
    });
  }

  it("supports keyboard nav skipping disabled items, type-ahead, checkable items, and forceFallback", async () => {
    const fixture = mountFixture(`<main id="host"></main>`);
    cleanups.push(fixture.cleanup);

    const onSelect = vi.fn();
    const onToggleItem = vi.fn();

    const items = ref<AeMenuEntry[]>([
      { type: "item", id: "rename", label: "Rename" },
      { type: "item", id: "restart", label: "Restart node", disabled: true },
      { type: "item", id: "duplicate", label: "Duplicate" },
      {
        type: "item",
        id: "offline",
        label: "Offline nodes",
        role: "menuitemcheckbox",
        checked: false,
      },
      {
        type: "item",
        id: "sort-name",
        label: "Sort by name",
        role: "menuitemradio",
        group: "sort",
        checked: true,
      },
      {
        type: "item",
        id: "sort-rate",
        label: "Rate",
        role: "menuitemradio",
        group: "sort",
        checked: false,
      },
    ]);

    const open = ref(false);
    const Host = defineComponent({
      setup() {
        return () =>
          h(
            AeMenu,
            {
              label: "Actions",
              items: items.value,
              forceFallback: true,
              open: open.value,
              "onUpdate:open": (v: boolean) => {
                open.value = v;
              },
              onSelect,
              onToggleItem,
            },
            {
              trigger: ({ attrs }: { attrs: Record<string, unknown> }) =>
                h(AeButton, { id: "v-menu-trig", variant: "ghost", ...attrs }, () => "Actions"),
            },
          );
      },
    });

    const wrapper = mount(Host, { attachTo: fixture.root.querySelector("#host")! });
    cleanups.push(() => wrapper.unmount());
    await nextTick();

    open.value = true;
    await nextTick();

    const menuEl = wrapper.find<HTMLElement>(".ae-menu").element;
    const buttons = menuEl.querySelectorAll<HTMLButtonElement>('[role^="menuitem"]');
    expect(document.activeElement).toBe(buttons[0]);

    // ArrowDown skips disabled index 1 -> index 2 ("Duplicate").
    menuEl.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(document.activeElement).toBe(buttons[2]);

    // Type-ahead "r" skips disabled "Restart node" -> "Rate" (index 5).
    menuEl.dispatchEvent(new KeyboardEvent("keydown", { key: "r", bubbles: true }));
    expect(document.activeElement).toBe(buttons[5]);

    // Clicking checkbox keeps menu open and emits toggleItem.
    buttons[3]!.click();
    await nextTick();
    expect(open.value).toBe(true);
    expect(onToggleItem).toHaveBeenCalledWith("offline", true);

    // Clicking regular item closes menu and emits select.
    buttons[2]!.click();
    await nextTick();
    expect(open.value).toBe(false);
    expect(onSelect).toHaveBeenCalledWith("duplicate");
  });
});

describe("AeUserMenu", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`matches Native Helpers visually and passes axe-core in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const fixture = mountFixture(`
        <main>
          <div id="native-wrap">
            <button id="n-um-trig" class="ae-usermenu" type="button" popovertarget="n-um" aria-haspopup="menu" aria-expanded="false">
              <span class="ae-avatar ae-avatar--sm" aria-hidden="true">PN</span>
              <span class="ae-usermenu__name">Priya Nair</span>
              <i class="ae-i ae-i-chevron-down ae-usermenu__chevron" aria-hidden="true"></i>
            </button>
            <div id="n-um" class="ae-menu ae-menu--end" popover="manual" role="menu" aria-label="Account">
              <div class="ae-usermenu__identity" role="group" aria-label="Signed in as Priya Nair">
                <span class="ae-avatar ae-avatar--sm" aria-hidden="true">PN</span>
                <div class="ae-usermenu__text">
                  <span class="ae-usermenu__identity-name">Priya Nair</span>
                  <span class="ae-usermenu__handle">priya@lan-events.example</span>
                </div>
              </div>
              <button class="ae-menu__item" role="menuitem" type="button"><i class="ae-i ae-i-user ae-menu__icon" aria-hidden="true"></i>Profile</button>
              <div class="ae-menu__divider" role="separator"></div>
              <button class="ae-menu__item ae-menu__item--danger" role="menuitem" type="button"><i class="ae-i ae-i-logout ae-menu__icon" aria-hidden="true"></i>Sign out</button>
            </div>
          </div>
          <div id="vue-wrap"></div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const wrapper = mount(AeUserMenu, {
        props: {
          name: "Priya Nair",
          handle: "priya@lan-events.example",
          items: [
            { type: "item", id: "profile", label: "Profile", icon: "user" },
            { type: "divider" },
            { type: "item", id: "signout", label: "Sign out", icon: "logout", danger: true },
          ],
          popover: "manual",
        },
        attachTo: fixture.root.querySelector("#vue-wrap")!,
      });
      cleanups.push(() => wrapper.unmount());
      await nextTick();

      const nativeTrig = fixture.root.querySelector<HTMLElement>("#n-um-trig")!;
      const vueTrig = wrapper.find<HTMLElement>(".ae-usermenu").element;
      assertVisualParity(nativeTrig, vueTrig);
      await assertAccessible(fixture.root);
    });
  }

  it("supports compact trigger mode cleanly with axe-core", async () => {
    const fixture = mountFixture(`<main id="host"></main>`);
    cleanups.push(fixture.cleanup);

    const wrapper = mount(AeUserMenu, {
      props: {
        name: "Tomasz Kowalski",
        handle: "tomasz@trainboard.example",
        compact: true,
        items: [{ type: "item", id: "profile", label: "Profile", icon: "user" }],
      },
      attachTo: fixture.root.querySelector("#host")!,
    });
    cleanups.push(() => wrapper.unmount());
    await nextTick();

    expect(wrapper.find(".ae-usermenu").classes()).toContain("ae-usermenu--compact");
    await assertAccessible(fixture.root);
  });
});

describe("AeNotifications", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`matches Native Helpers visually and passes axe-core in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const fixture = mountFixture(`
        <main>
          <div id="native-wrap">
            <button class="ae-btn ae-btn--ghost ae-btn--icon ae-notifications__bell" type="button" popovertarget="n-notifs" aria-haspopup="dialog" aria-expanded="true" aria-label="Notifications, 1 unread">
              <i class="ae-i ae-i-bell" aria-hidden="true"></i>
              <span class="ae-notifications__count" aria-hidden="true">1</span>
            </button>
            <div id="n-notifs" class="ae-notifications" popover="manual" role="dialog" aria-label="Notifications">
              <div class="ae-notifications__header">
                <h2 class="ae-notifications__title">Notifications</h2>
                <button class="ae-btn ae-btn--quiet ae-btn--sm" type="button">Mark all as read</button>
              </div>
              <ul class="ae-notifications__list">
                <li><button class="ae-notifications__item" type="button" data-unread>
                  <span class="ae-notifications__text"><strong>Cache warm finished</strong><span>8 min ago</span></span>
                </button></li>
              </ul>
            </div>
          </div>
          <div id="vue-wrap"></div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const wrapper = mount(AeNotifications, {
        props: {
          items: [{ id: "1", title: "Cache warm finished", time: "8 min ago", unread: true }],
          popover: "manual",
          open: true,
        },
        attachTo: fixture.root.querySelector("#vue-wrap")!,
      });
      cleanups.push(() => wrapper.unmount());
      await nextTick();

      const nativePanel = fixture.root.querySelector<HTMLElement>("#n-notifs")!;
      nativePanel.showPopover();
      const vuePanel = wrapper.find<HTMLElement>(".ae-notifications").element;

      nativePanel.getAnimations().forEach((a) => a.finish());
      vuePanel.getAnimations().forEach((a) => a.finish());

      assertVisualParity(nativePanel, vuePanel, {
        ignore: ["insetBlockStart", "insetInlineStart"],
      });
      await assertAccessible(fixture.root);

      nativePanel.hidePopover();
    });
  }

  it("emits markAllRead and select, and renders empty state accessibly", async () => {
    const fixture = mountFixture(`<main id="host"></main>`);
    cleanups.push(fixture.cleanup);

    const onSelect = vi.fn();
    const onMarkAllRead = vi.fn();
    const items = ref([
      { id: "n1", title: "Disk at 91%", time: "1 hour ago", unread: true },
      { id: "n2", title: "Portal reloaded", time: "Yesterday", unread: false },
    ]);

    const wrapper = mount(AeNotifications, {
      props: {
        items: items.value,
        open: true,
        popover: "manual",
        onSelect,
        onMarkAllRead,
      },
      attachTo: fixture.root.querySelector("#host")!,
    });
    cleanups.push(() => wrapper.unmount());
    await nextTick();

    expect(wrapper.find(".ae-notifications__bell").attributes("aria-label")).toBe(
      "Notifications, 1 unread",
    );
    await wrapper.find(".ae-notifications__item").trigger("click");
    expect(onSelect).toHaveBeenCalledWith(items.value[0]);

    await wrapper.find(".ae-notifications__header button").trigger("click");
    expect(onMarkAllRead).toHaveBeenCalledTimes(1);

    await wrapper.setProps({ items: [] });
    await nextTick();
    expect(wrapper.find(".ae-notifications__empty").exists()).toBe(true);
    expect(wrapper.find(".ae-notifications__bell").attributes("aria-label")).toBe(
      "Notifications, none unread",
    );
    await assertAccessible(fixture.root);
  });
});

describe("AeContextMenu", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`matches Native Helpers visually and passes axe-core in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const fixture = mountFixture(`
        <main>
          <div id="native-wrap">
            <div id="n-cm" class="ae-menu ae-context-menu" popover="manual" role="menu" aria-label="Node actions">
              <button class="ae-menu__item" role="menuitem" type="button">Open dashboard</button>
              <button class="ae-menu__item ae-menu__item--danger" role="menuitem" type="button">Purge cache</button>
            </div>
          </div>
          <div id="vue-wrap"></div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const wrapper = mount(AeContextMenu, {
        props: {
          label: "Node actions",
          area: true,
          targetLabel: "lan-cache-02",
          items: [
            { type: "item", id: "open", label: "Open dashboard" },
            { type: "item", id: "purge", label: "Purge cache", danger: true },
          ],
        },
        slots: {
          default: () => h("strong", "lan-cache-02"),
        },
        attachTo: fixture.root.querySelector("#vue-wrap")!,
      });
      cleanups.push(() => wrapper.unmount());
      await nextTick();

      const nativeCm = fixture.root.querySelector<HTMLElement>("#n-cm")!;
      nativeCm.showPopover();
      nativeCm.style.left = "40px";
      nativeCm.style.top = "40px";

      (wrapper.vm as unknown as { openAt: (x: number, y: number) => void }).openAt(40, 40);
      await nextTick();

      const vueCm = wrapper.find<HTMLElement>(".ae-context-menu").element;
      nativeCm.getAnimations().forEach((a) => a.finish());
      vueCm.getAnimations().forEach((a) => a.finish());

      assertVisualParity(nativeCm, vueCm, {
        ignore: ["insetBlockStart", "insetInlineStart"],
      });
      await assertAccessible(fixture.root);

      nativeCm.hidePopover();
    });
  }

  it("opens clamped on right-click and Shift+F10, skips disabled items, and restores focus on Escape", async () => {
    const fixture = mountFixture(`<main id="host"></main>`);
    cleanups.push(fixture.cleanup);

    const onSelect = vi.fn();
    const wrapper = mount(AeContextMenu, {
      props: {
        label: "Node actions",
        area: true,
        targetLabel: "lan-cache-02 actions",
        items: [
          { type: "item", id: "open", label: "Open dashboard" },
          { type: "item", id: "locked", label: "Locked action", disabled: true },
          { type: "item", id: "purge", label: "Purge cache", danger: true },
        ],
        onSelect,
      },
      slots: {
        default: () => h("strong", "lan-cache-02"),
      },
      attachTo: fixture.root.querySelector("#host")!,
    });
    cleanups.push(() => wrapper.unmount());
    await nextTick();

    const area = wrapper.find<HTMLElement>(".ae-context-area").element;
    area.dispatchEvent(
      new MouseEvent("contextmenu", {
        bubbles: true,
        cancelable: true,
        clientX: window.innerWidth - 2,
        clientY: window.innerHeight - 2,
      }),
    );
    await nextTick();

    const menu = wrapper.find<HTMLElement>(".ae-context-menu").element;
    expect(menu.matches(":popover-open")).toBe(true);
    const rect = menu.getBoundingClientRect();
    expect(rect.right).toBeLessThanOrEqual(window.innerWidth - 7);
    expect(rect.bottom).toBeLessThanOrEqual(window.innerHeight - 7);

    // ArrowDown skips disabled item.
    menu.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(document.activeElement).toBe(menu.querySelectorAll('[role="menuitem"]')[2]);

    // Escape closes and restores focus to area.
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await nextTick();
    expect(menu.matches(":popover-open")).toBe(false);
    expect(document.activeElement).toBe(area);

    // Shift+F10 opens at area corner.
    area.dispatchEvent(
      new KeyboardEvent("keydown", { key: "F10", shiftKey: true, bubbles: true, cancelable: true }),
    );
    await nextTick();
    expect(menu.matches(":popover-open")).toBe(true);
  });
});

describe("AeCommand (100% self-contained without @applied-entropy/web)", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`matches Native Helpers visually and passes axe-core in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const fixture = mountFixture(`
        <main>
          <dialog id="n-cmd" class="ae-command" aria-label="Command palette">
            <div class="ae-command__search">
              <i class="ae-i ae-i-search" aria-hidden="true"></i>
              <input class="ae-command__input" type="search" placeholder="Search commands" aria-label="Search commands" autocomplete="off">
              <kbd>Esc</kbd>
            </div>
            <div class="ae-command__list">
              <div class="ae-command__group" role="group" aria-labelledby="ng-1">
                <div id="ng-1" class="ae-command__heading">Jump to</div>
                <button class="ae-command__item" type="button">
                  <i class="ae-i ae-i-server ae-command__icon" aria-hidden="true"></i>Cache nodes<span class="ae-command__detail">lancache</span><kbd class="ae-menu__shortcut">G N</kbd>
                </button>
              </div>
            </div>
            <div class="ae-command__footer">
              <span><kbd>Up</kbd> <kbd>Down</kbd> to move</span><span><kbd>Enter</kbd> to run</span><span><kbd>Esc</kbd> to close</span>
            </div>
          </dialog>
          <div id="vue-wrap"></div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const wrapper = mount(AeCommand, {
        props: {
          groups: [
            {
              label: "Jump to",
              items: [
                {
                  id: "nodes",
                  label: "Cache nodes",
                  icon: "server",
                  detail: "lancache",
                  shortcut: "G N",
                },
              ],
            },
          ],
          open: true,
        },
        attachTo: fixture.root.querySelector("#vue-wrap")!,
      });
      cleanups.push(() => wrapper.unmount());
      await nextTick();

      const nativeDlg = fixture.root.querySelector<HTMLDialogElement>("#n-cmd")!;
      nativeDlg.showModal();
      const vueDlg = wrapper.find<HTMLDialogElement>("dialog.ae-command").element;

      nativeDlg.getAnimations().forEach((a) => a.finish());
      vueDlg.getAnimations().forEach((a) => a.finish());

      assertVisualParity(nativeDlg, vueDlg);
      await assertAccessible(vueDlg);

      nativeDlg.close();
    });
  }

  it("operates completely standalone: Ctrl/Cmd+K, live search, keyboard nav skipping disabled items, useCommand(), and clean unmount", async () => {
    const fixture = mountFixture(
      `<main id="host"><button id="opener" type="button">Focus</button></main>`,
    );
    cleanups.push(fixture.cleanup);

    const onSelect = vi.fn();
    const dynAction = vi.fn();

    const wrapper = mount(AeCommand, {
      props: {
        groups: [
          {
            label: "Jump to",
            items: [
              { id: "nodes", label: "Cache nodes", detail: "lancache", shortcut: "G N" },
              { id: "locked", label: "Locked node", detail: "lancache", disabled: true },
              {
                id: "parties",
                label: "Parties",
                detail: "musicparty",
                keywords: ["jukebox"],
              },
            ],
          },
        ],
        onSelect,
      },
      attachTo: fixture.root.querySelector("#host")!,
    });
    cleanups.push(() => wrapper.unmount());
    await nextTick();

    const dlg = wrapper.find<HTMLDialogElement>("dialog.ae-command").element;
    expect(dlg.open).toBe(false);

    // Open via Ctrl+K without @applied-entropy/web ever being imported!
    fixture.root.querySelector<HTMLButtonElement>("#opener")!.focus();
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true, cancelable: true }),
    );
    await nextTick();
    expect(dlg.open).toBe(true);

    // ArrowDown from input -> first enabled item; second ArrowDown skips disabled item -> Parties.
    const input = wrapper.find<HTMLInputElement>(".ae-command__input").element;
    input.focus();
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(document.activeElement).toBe(dlg.querySelectorAll(".ae-command__item")[0]);

    dlg.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(document.activeElement).toBe(dlg.querySelectorAll(".ae-command__item")[2]);

    // Live filtering by keyword "jukebox" narrows to Parties only.
    await wrapper.find(".ae-command__input").setValue("jukebox");
    await nextTick();
    expect(dlg.querySelectorAll(".ae-command__item")).toHaveLength(1);

    // No-match query displays empty state.
    await wrapper.find(".ae-command__input").setValue("zzznomatch");
    await nextTick();
    expect(wrapper.find(".ae-command__empty").exists()).toBe(true);

    // Filter back to "musicparty" and press Enter in search input to select.
    await wrapper.find(".ae-command__input").setValue("musicparty");
    await nextTick();
    input.focus();
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    await nextTick();

    expect(onSelect).toHaveBeenCalledWith(
      "parties",
      expect.objectContaining({ id: "parties", label: "Parties" }),
    );
    expect(dlg.open).toBe(false);
    expect(input.value).toBe("");

    // useCommand() opens palette programmatically and registers dynamic groups.
    const cmd = useCommand();
    const unregister = cmd.register({
      label: "Dynamic",
      items: [{ id: "dyn", label: "Inspect cluster", action: dynAction }],
    });
    cmd.open();
    await nextTick();
    expect(dlg.open).toBe(true);
    expect(dlg.textContent).toContain("Inspect cluster");

    const dynBtn = Array.from(dlg.querySelectorAll<HTMLButtonElement>(".ae-command__item")).find(
      (b) => b.textContent?.includes("Inspect cluster"),
    )!;
    dynBtn.click();
    await nextTick();
    expect(dynAction).toHaveBeenCalledTimes(1);
    expect(dlg.open).toBe(false);
    unregister();

    // Unmount cleans up global Ctrl/Cmd+K listener cleanly.
    wrapper.unmount();
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "k", metaKey: true, bubbles: true, cancelable: true }),
    );
    await nextTick();
    expect(cmd.isOpen.value).toBe(false);
  });
});
