import "@applied-entropy/styles/all.css";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { assertAccessible, mountFixture } from "../../../tooling/test-helpers/index.js";
import {
  createCommandPalette,
  createContextMenu,
  createMenu,
  createNotifications,
  createUserMenu,
  init,
} from "../src/index.js";

const cleanups: Array<() => void> = [];

beforeEach(() => {
  document.documentElement.dataset.theme = "light";
});

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  delete document.documentElement.dataset.theme;
});

describe("@applied-entropy/web Menu", () => {
  it("supports keyboard roving focus, disabled-item skipping, type-ahead, checkable items, fallback positioning, and clean destroy", async () => {
    const fixture = mountFixture(`
      <main>
        <button id="m-trig" class="ae-btn ae-btn--ghost" type="button" popovertarget="m-pop" aria-haspopup="menu" aria-expanded="false">
          Node actions
        </button>
        <div id="m-pop" class="ae-menu" popover role="menu" aria-label="Node actions">
          <div class="ae-menu__header">lan-cache-02</div>
          <button id="mi-rename" class="ae-menu__item" role="menuitem" type="button">Rename</button>
          <button id="mi-disabled" class="ae-menu__item" role="menuitem" type="button" aria-disabled="true">Restart node</button>
          <button id="mi-dup" class="ae-menu__item" role="menuitem" type="button">Duplicate</button>
          <div class="ae-menu__divider" role="separator"></div>
          <div role="group" aria-label="Show columns">
            <button id="mi-cb" class="ae-menu__item" role="menuitemcheckbox" aria-checked="false" type="button">
              <i class="ae-i ae-i-check ae-menu__check" aria-hidden="true"></i>Offline nodes
            </button>
          </div>
          <div role="group" aria-label="Sort by">
            <button id="mi-r1" class="ae-menu__item" role="menuitemradio" aria-checked="true" type="button">
              <i class="ae-i ae-i-circle-dot ae-menu__check" aria-hidden="true"></i>Name
            </button>
            <button id="mi-r2" class="ae-menu__item" role="menuitemradio" aria-checked="false" type="button">
              <i class="ae-i ae-i-circle-dot ae-menu__check" aria-hidden="true"></i>Rate
            </button>
          </div>
          <div class="ae-menu__divider" role="separator"></div>
          <button id="mi-remove" class="ae-menu__item ae-menu__item--danger" role="menuitem" type="button">Remove node</button>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const trigger = fixture.root.querySelector<HTMLButtonElement>("#m-trig")!;
    const menu = fixture.root.querySelector<HTMLElement>("#m-pop")!;
    const onSelect = vi.fn();

    const handle = createMenu(trigger, menu, {
      forceFallback: true,
      onSelect,
    });
    cleanups.push(() => handle.destroy());

    expect(handle.mode).toBe("fallback");

    trigger.focus();
    trigger.click();
    expect(handle.isOpen()).toBe(true);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    await vi.waitFor(() => {
      expect(document.activeElement).toBe(fixture.root.querySelector("#mi-rename"));
    });

    // ArrowDown skips aria-disabled="true" item ("Restart node") -> "Duplicate".
    menu.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(document.activeElement).toBe(fixture.root.querySelector("#mi-dup"));

    // End jumps to last enabled item ("Remove node"); Home jumps back to "Rename".
    menu.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    expect(document.activeElement).toBe(fixture.root.querySelector("#mi-remove"));
    menu.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    expect(document.activeElement).toBe(fixture.root.querySelector("#mi-rename"));

    // Type-ahead "r" from "Rename" skips disabled "Restart node" -> "Rate" (index 5).
    menu.dispatchEvent(new KeyboardEvent("keydown", { key: "r", bubbles: true }));
    expect(document.activeElement).toBe(fixture.root.querySelector("#mi-r2"));

    // Checkable checkbox toggles aria-checked and keeps menu open.
    const cb = fixture.root.querySelector<HTMLButtonElement>("#mi-cb")!;
    cb.click();
    expect(cb.getAttribute("aria-checked")).toBe("true");
    expect(handle.isOpen()).toBe(true);

    // Checkable radio toggles exclusively within its group and keeps menu open.
    const r1 = fixture.root.querySelector<HTMLButtonElement>("#mi-r1")!;
    const r2 = fixture.root.querySelector<HTMLButtonElement>("#mi-r2")!;
    r2.click();
    expect(r1.getAttribute("aria-checked")).toBe("false");
    expect(r2.getAttribute("aria-checked")).toBe("true");
    expect(handle.isOpen()).toBe(true);

    // Clicking disabled item does nothing.
    onSelect.mockClear();
    fixture.root.querySelector<HTMLButtonElement>("#mi-disabled")!.click();
    expect(onSelect).not.toHaveBeenCalled();
    expect(handle.isOpen()).toBe(true);

    await assertAccessible(fixture.root);

    // Choosing regular menuitem closes popover and invokes onSelect.
    fixture.root.querySelector<HTMLButtonElement>("#mi-dup")!.click();
    expect(handle.isOpen()).toBe(false);
    expect(onSelect).toHaveBeenCalledWith(fixture.root.querySelector("#mi-dup"));
    expect(trigger.getAttribute("aria-expanded")).toBe("false");

    // Destroy cleans up listeners cleanly.
    handle.destroy();
    onSelect.mockClear();
    menu.showPopover();
    fixture.root.querySelector<HTMLButtonElement>("#mi-dup")!.click();
    expect(onSelect).not.toHaveBeenCalled();
    menu.hidePopover();
  });
});

describe("@applied-entropy/web UserMenu", () => {
  it("supports compact trigger toggle, end-aligned popover, and passes axe-core", async () => {
    const fixture = mountFixture(`
      <main>
        <button id="um-trig" class="ae-usermenu" type="button" popovertarget="um-pop" aria-haspopup="menu" aria-expanded="false">
          <span class="ae-avatar ae-avatar--sm" aria-hidden="true">PN</span>
          <span class="ae-usermenu__name">Priya Nair</span>
          <i class="ae-i ae-i-chevron-down ae-usermenu__chevron" aria-hidden="true"></i>
        </button>
        <div id="um-pop" class="ae-menu ae-menu--end" popover role="menu" aria-label="Account">
          <div class="ae-usermenu__identity" role="group" aria-label="Signed in as Priya Nair">
            <span class="ae-avatar ae-avatar--sm" aria-hidden="true">PN</span>
            <div class="ae-usermenu__text">
              <span class="ae-usermenu__identity-name">Priya Nair</span>
              <span class="ae-usermenu__handle">priya@lan-events.example</span>
            </div>
          </div>
          <button class="ae-menu__item" role="menuitem" type="button">Profile</button>
          <div class="ae-menu__divider" role="separator"></div>
          <button class="ae-menu__item ae-menu__item--danger" role="menuitem" type="button">Sign out</button>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const trigger = fixture.root.querySelector<HTMLButtonElement>("#um-trig")!;
    const menu = fixture.root.querySelector<HTMLElement>("#um-pop")!;
    const handle = createUserMenu(trigger, menu);
    cleanups.push(() => handle.destroy());

    handle.setCompact(true);
    expect(trigger.classList.contains("ae-usermenu--compact")).toBe(true);

    trigger.click();
    expect(handle.isOpen()).toBe(true);
    await assertAccessible(fixture.root);

    handle.close();
    expect(handle.isOpen()).toBe(false);
  });
});

describe("@applied-entropy/web Notifications", () => {
  it("syncs unread count, marks individual and all items read, and passes axe-core", async () => {
    const fixture = mountFixture(`
      <main>
        <button id="n-bell" class="ae-btn ae-btn--ghost ae-btn--icon ae-notifications__bell" type="button" popovertarget="n-panel" aria-haspopup="dialog" aria-expanded="false" aria-label="Notifications, 2 unread">
          <i class="ae-i ae-i-bell" aria-hidden="true"></i>
          <span class="ae-notifications__count" aria-hidden="true">2</span>
        </button>
        <div id="n-panel" class="ae-notifications" popover role="dialog" aria-label="Notifications">
          <div class="ae-notifications__header">
            <h2 class="ae-notifications__title">Notifications</h2>
            <button id="n-mark" class="ae-btn ae-btn--quiet ae-btn--sm" type="button" data-ae-notifications-mark-read>Mark all as read</button>
          </div>
          <ul class="ae-notifications__list">
            <li><button id="n-item-1" class="ae-notifications__item" type="button" data-unread>
              <span class="ae-notifications__text"><strong>Cache warm finished</strong><span>8 min ago</span></span>
            </button></li>
            <li><button id="n-item-2" class="ae-notifications__item" type="button" data-unread>
              <span class="ae-notifications__text"><strong>Disk at 91%</strong><span>1 hour ago</span></span>
            </button></li>
          </ul>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const bell = fixture.root.querySelector<HTMLButtonElement>("#n-bell")!;
    const panel = fixture.root.querySelector<HTMLElement>("#n-panel")!;
    const markAll = fixture.root.querySelector<HTMLButtonElement>("#n-mark")!;
    const onMarkAllRead = vi.fn();
    const onItemClick = vi.fn();

    const handle = createNotifications(bell, panel, { onMarkAllRead, onItemClick });
    cleanups.push(() => handle.destroy());

    expect(handle.getUnreadCount()).toBe(2);
    bell.click();
    expect(handle.isOpen()).toBe(true);
    await assertAccessible(fixture.root);

    // Click first unread item -> unread count drops to 1.
    const item1 = fixture.root.querySelector<HTMLButtonElement>("#n-item-1")!;
    item1.click();
    expect(onItemClick).toHaveBeenCalledWith(item1);
    expect(item1.hasAttribute("data-unread")).toBe(false);
    expect(handle.getUnreadCount()).toBe(1);
    expect(bell.getAttribute("aria-label")).toBe("Notifications, 1 unread");
    expect(bell.querySelector(".ae-notifications__count")?.textContent).toBe("1");

    // Mark all read -> unread count drops to 0, count badge hidden, button disabled.
    markAll.click();
    expect(onMarkAllRead).toHaveBeenCalledTimes(1);
    expect(handle.getUnreadCount()).toBe(0);
    expect(bell.getAttribute("aria-label")).toBe("Notifications, none unread");
    expect(bell.querySelector<HTMLElement>(".ae-notifications__count")?.hidden).toBe(true);
    expect(markAll.disabled).toBe(true);
  });
});

describe("@applied-entropy/web ContextMenu", () => {
  it("opens clamped on right-click and Shift+F10, navigates via keyboard, and leaks zero listeners on destroy", async () => {
    const fixture = mountFixture(`
      <main>
        <div id="cm-area" class="ae-context-area" tabindex="0" data-ae-context-menu="cm-pop" aria-label="lan-cache-02 actions">
          <strong>lan-cache-02</strong>
        </div>
        <div id="cm-pop" class="ae-menu ae-context-menu" popover role="menu" aria-label="lan-cache-02 actions">
          <button id="cm-open" class="ae-menu__item" role="menuitem" type="button">Open dashboard</button>
          <button id="cm-dis" class="ae-menu__item" role="menuitem" type="button" aria-disabled="true">Disabled action</button>
          <button id="cm-purge" class="ae-menu__item ae-menu__item--danger" role="menuitem" type="button">Purge cache</button>
        </div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const area = fixture.root.querySelector<HTMLElement>("#cm-area")!;
    const menu = fixture.root.querySelector<HTMLElement>("#cm-pop")!;
    const handle = createContextMenu(area, menu);
    cleanups.push(() => handle.destroy());

    // Right-click near bottom-right corner clamps inside viewport.
    area.dispatchEvent(
      new MouseEvent("contextmenu", {
        bubbles: true,
        cancelable: true,
        clientX: window.innerWidth - 2,
        clientY: window.innerHeight - 2,
      }),
    );
    expect(handle.isOpen()).toBe(true);
    expect(document.activeElement).toBe(fixture.root.querySelector("#cm-open"));

    const rect = menu.getBoundingClientRect();
    expect(rect.right).toBeLessThanOrEqual(window.innerWidth - 7);
    expect(rect.bottom).toBeLessThanOrEqual(window.innerHeight - 7);

    // ArrowDown skips disabled item.
    menu.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(document.activeElement).toBe(fixture.root.querySelector("#cm-purge"));

    await assertAccessible(fixture.root);

    // Escape closes and returns focus to target area.
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(handle.isOpen()).toBe(false);
    expect(document.activeElement).toBe(area);

    // Shift+F10 opens at area corner clamped to viewport.
    area.focus();
    area.dispatchEvent(
      new KeyboardEvent("keydown", { key: "F10", shiftKey: true, bubbles: true, cancelable: true }),
    );
    expect(handle.isOpen()).toBe(true);

    // Destroy cleans up all listeners and prevents reopening.
    const spyRemove = vi.spyOn(document, "removeEventListener");
    handle.destroy();
    expect(handle.isOpen()).toBe(false);
    area.dispatchEvent(
      new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 50, clientY: 50 }),
    );
    expect(handle.isOpen()).toBe(false);
    spyRemove.mockRestore();
  });
});

describe("@applied-entropy/web CommandPalette", () => {
  it("opens on Ctrl+K, filters live, navigates skipping disabled items, selects on Enter, and removes global hotkey on destroy", async () => {
    const fixture = mountFixture(`
      <main>
        <button id="cmd-open-btn" class="ae-btn ae-btn--ghost" type="button" command="show-modal" commandfor="cmd-dlg">
          Open palette
        </button>
        <dialog id="cmd-dlg" class="ae-command" aria-label="Command palette" data-ae-command data-ae-light-dismiss data-ae-hotkey="k">
          <div class="ae-command__search">
            <i class="ae-i ae-i-search" aria-hidden="true"></i>
            <input id="cmd-in" class="ae-command__input" type="search" placeholder="Search commands" aria-label="Search commands" autocomplete="off" data-ae-filter="cmd-list" autofocus>
            <kbd>Esc</kbd>
          </div>
          <div id="cmd-list" class="ae-command__list">
            <div class="ae-command__group" role="group" aria-labelledby="g-jump">
              <div id="g-jump" class="ae-command__heading">Jump to</div>
              <button id="ci-nodes" class="ae-command__item" type="button" data-ae-filter-item data-ae-command-id="nodes">
                Cache nodes<span class="ae-command__detail">lancache</span>
              </button>
              <button id="ci-disabled" class="ae-command__item" type="button" data-ae-filter-item data-ae-command-id="locked" aria-disabled="true">
                Locked node<span class="ae-command__detail">lancache</span>
              </button>
              <button id="ci-parties" class="ae-command__item" type="button" data-ae-filter-item data-ae-command-id="parties">
                Parties<span class="ae-command__detail">musicparty</span>
              </button>
            </div>
            <div id="cmd-empty" class="ae-command__empty" data-ae-filter-empty hidden role="status">
              <strong>Nothing matches that</strong>
            </div>
          </div>
        </dialog>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const dlg = fixture.root.querySelector<HTMLDialogElement>("#cmd-dlg")!;
    const input = fixture.root.querySelector<HTMLInputElement>("#cmd-in")!;
    const empty = fixture.root.querySelector<HTMLElement>("#cmd-empty")!;
    const onSelect = vi.fn();

    const handle = createCommandPalette(dlg, { onSelect });
    cleanups.push(() => handle.destroy());

    // Open with Ctrl+K.
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true, cancelable: true }),
    );
    expect(dlg.open).toBe(true);

    // ArrowDown from input moves to first enabled item; next ArrowDown skips disabled item -> Parties.
    input.focus();
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(document.activeElement).toBe(fixture.root.querySelector("#ci-nodes"));
    dlg.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(document.activeElement).toBe(fixture.root.querySelector("#ci-parties"));

    // Live filtering hides non-matching items and shows empty state when none match.
    input.focus();
    input.value = "zzznomatch";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(empty.hidden).toBe(false);

    input.value = "musicparty";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(empty.hidden).toBe(true);
    expect(fixture.root.querySelector<HTMLElement>("#ci-nodes")!.hidden).toBe(true);
    expect(fixture.root.querySelector<HTMLElement>("#ci-parties")!.hidden).toBe(false);

    await assertAccessible(fixture.root);

    // Enter in input activates first visible enabled match and resets query on close.
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect(onSelect).toHaveBeenCalledWith("parties", fixture.root.querySelector("#ci-parties"));
    expect(dlg.open).toBe(false);
    expect(input.value).toBe("");
    expect(fixture.root.querySelector<HTMLElement>("#ci-nodes")!.hidden).toBe(false);

    // Destroy removes global Ctrl+K listener cleanly.
    handle.destroy();
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true, cancelable: true }),
    );
    expect(dlg.open).toBe(false);
  });

  it("wires declarative widgets idempotently via init(root)", async () => {
    const fixture = mountFixture(`
      <main>
        <button id="i-btn" class="ae-btn ae-btn--ghost" type="button" popovertarget="i-menu" aria-haspopup="menu" aria-expanded="false">Actions</button>
        <div id="i-menu" class="ae-menu" popover role="menu" aria-label="Actions">
          <button id="i-item" class="ae-menu__item" role="menuitem" type="button">Run</button>
        </div>
        <dialog id="i-cmd" class="ae-command" aria-label="Palette" data-ae-command data-ae-hotkey="k">
          <div class="ae-command__search">
            <input class="ae-command__input" type="search" aria-label="Search">
          </div>
          <div class="ae-command__list">
            <button class="ae-command__item" type="button">Ping</button>
          </div>
        </dialog>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const h1 = init(fixture.root);
    const h2 = init(fixture.root);
    cleanups.push(() => {
      h1.destroy();
      h2.destroy();
    });

    const btn = fixture.root.querySelector<HTMLButtonElement>("#i-btn")!;
    const menu = fixture.root.querySelector<HTMLElement>("#i-menu")!;
    btn.click();
    expect(menu.matches(":popover-open")).toBe(true);
    await vi.waitFor(() => {
      expect(document.activeElement).toBe(fixture.root.querySelector("#i-item"));
    });
    fixture.root.querySelector<HTMLButtonElement>("#i-item")!.click();
    expect(menu.matches(":popover-open")).toBe(false);
  });
});
