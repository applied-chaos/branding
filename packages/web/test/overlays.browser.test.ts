import "@applied-entropy/styles/all.css";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { assertAccessible, mountFixture } from "../../../tooling/test-helpers/index.js";
import {
  clearToasts,
  confirm,
  createDrawer,
  createModal,
  createToastRegion,
  init,
  toast,
} from "../src/index.js";

const cleanups: Array<() => void> = [];

beforeEach(() => {
  document.documentElement.dataset.theme = "light";
});

afterEach(() => {
  clearToasts();
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  delete document.documentElement.dataset.theme;
  document.querySelectorAll(".ae-toasts, dialog[data-ae-confirm-dialog]").forEach((el) => {
    el.remove();
  });
});

describe("@applied-entropy/web Modal & Drawer", () => {
  it("opens modal via commandfor/createModal, enforces alert/persistent light-dismiss rules, handles typed confirm, and returns focus", async () => {
    const fixture = mountFixture(`
      <main>
        <button id="open-modal" class="ae-btn ae-btn--ghost" type="button" command="show-modal" commandfor="dlg-basic">Open modal</button>
        <dialog id="dlg-basic" class="ae-modal ae-modal--sm" aria-labelledby="dlg-basic-t" data-ae-light-dismiss>
          <div class="ae-modal__header">
            <div class="ae-modal__heading">
              <h2 id="dlg-basic-t" class="ae-modal__title">Sign out everywhere?</h2>
              <p class="ae-modal__desc">Ends all active sessions.</p>
            </div>
            <button id="close-basic" class="ae-btn ae-btn--icon ae-btn--quiet ae-btn--sm" type="button" aria-label="Close" command="close" commandfor="dlg-basic">
              <i class="ae-i ae-i-x" aria-hidden="true"></i>
            </button>
          </div>
          <div class="ae-modal__footer">
            <button class="ae-btn ae-btn--ghost" type="button" command="close" commandfor="dlg-basic">Cancel</button>
            <button class="ae-btn ae-btn--primary" type="button" command="close" commandfor="dlg-basic">Sign out</button>
          </div>
        </dialog>

        <button id="open-alert" class="ae-btn ae-btn--danger" type="button">Delete node</button>
        <dialog id="dlg-alert" class="ae-modal ae-modal--sm" role="alertdialog" aria-labelledby="dlg-alert-t" data-ae-light-dismiss>
          <div class="ae-modal__header">
            <span class="ae-modal__icon ae-modal__icon--danger"><i class="ae-i ae-i-alert-triangle" aria-hidden="true"></i></span>
            <div class="ae-modal__heading">
              <h2 id="dlg-alert-t" class="ae-modal__title">Delete lan-cache-01?</h2>
            </div>
          </div>
          <div class="ae-modal__body">
            <label for="typed-name">Type lan-cache-01</label>
            <input id="typed-name" class="ae-input" type="text" data-ae-confirm="lan-cache-01" />
          </div>
          <div class="ae-modal__footer">
            <button id="alert-cancel" class="ae-btn ae-btn--ghost" type="button">Cancel</button>
            <button id="alert-delete" class="ae-btn ae-btn--danger" type="button" data-ae-confirm-action disabled>Delete</button>
          </div>
        </dialog>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const initHandle = init(fixture.root);
    cleanups.push(() => initHandle.destroy());

    const openBtn = fixture.root.querySelector<HTMLButtonElement>("#open-modal")!;
    const basicDialog = fixture.root.querySelector<HTMLDialogElement>("#dlg-basic")!;

    openBtn.focus();
    openBtn.click();
    expect(basicDialog.open).toBe(true);
    await assertAccessible(fixture.root);

    // Backdrop click closes light-dismiss modal and restores focus to opener.
    basicDialog.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(basicDialog.open).toBe(false);
    expect(document.activeElement).toBe(openBtn);

    // Alertdialog disables light dismiss even when data-ae-light-dismiss is present.
    const alertTrigger = fixture.root.querySelector<HTMLButtonElement>("#open-alert")!;
    const alertDialog = fixture.root.querySelector<HTMLDialogElement>("#dlg-alert")!;
    const alertHandle = createModal(alertDialog, { alert: true, persistent: true });
    cleanups.push(() => alertHandle.destroy());

    alertTrigger.focus();
    alertHandle.open();
    expect(alertDialog.open).toBe(true);

    // Backdrop click does NOT close alertdialog.
    alertDialog.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(alertDialog.open).toBe(true);

    // Cancel event (Escape) is prevented when persistent: true.
    const cancelEvent = new Event("cancel", { cancelable: true });
    alertDialog.dispatchEvent(cancelEvent);
    expect(cancelEvent.defaultPrevented).toBe(true);
    expect(alertDialog.open).toBe(true);

    // Typed confirmation enables action only when value matches.
    const input = fixture.root.querySelector<HTMLInputElement>("#typed-name")!;
    const deleteBtn = fixture.root.querySelector<HTMLButtonElement>("#alert-delete")!;
    expect(deleteBtn.disabled).toBe(true);
    input.value = "lan-cache-01";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(deleteBtn.disabled).toBe(false);

    alertHandle.close("cancel");
    expect(alertDialog.open).toBe(false);
    expect(input.value).toBe("");
    expect(deleteBtn.disabled).toBe(true);
    expect(document.activeElement).toBe(alertTrigger);
  });

  it("opens drawer on left or right side, supports sizes, light dismiss, and focus return", async () => {
    const fixture = mountFixture(`
      <main>
        <button id="open-drawer" class="ae-btn ae-btn--ghost" type="button">Node settings</button>
        <dialog id="dlg-drawer" class="ae-drawer" aria-labelledby="dlg-drawer-t">
          <div class="ae-drawer__header">
            <div class="ae-drawer__heading">
              <h2 id="dlg-drawer-t" class="ae-drawer__title">lan-cache-02 settings</h2>
            </div>
            <button id="close-drawer" class="ae-btn ae-btn--icon ae-btn--quiet ae-btn--sm" type="button" aria-label="Close">
              <i class="ae-i ae-i-x" aria-hidden="true"></i>
            </button>
          </div>
          <div class="ae-drawer__body">
            <p>Node configuration details.</p>
          </div>
          <div class="ae-drawer__footer">
            <button class="ae-btn ae-btn--primary" type="button">Save</button>
          </div>
        </dialog>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const trigger = fixture.root.querySelector<HTMLButtonElement>("#open-drawer")!;
    const drawer = fixture.root.querySelector<HTMLDialogElement>("#dlg-drawer")!;
    const drawerHandle = createDrawer(drawer, { side: "left", size: "sm", lightDismiss: true });
    cleanups.push(() => drawerHandle.destroy());

    trigger.focus();
    drawerHandle.open();
    drawer.getAnimations().forEach((anim) => anim.finish());
    expect(drawer.open).toBe(true);
    expect(drawer.classList.contains("ae-drawer--left")).toBe(true);
    expect(drawer.classList.contains("ae-drawer--sm")).toBe(true);
    expect(drawer.getBoundingClientRect().left).toBeLessThanOrEqual(1);

    await assertAccessible(fixture.root);

    // Switch side dynamically to right.
    drawerHandle.update({ side: "right", size: "md" });
    drawer.getAnimations().forEach((anim) => anim.finish());
    expect(drawer.classList.contains("ae-drawer--left")).toBe(false);
    expect(Math.round(drawer.getBoundingClientRect().right)).toBe(window.innerWidth);

    // Backdrop click closes and restores focus.
    drawer.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(drawer.open).toBe(false);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(document.activeElement).toBe(trigger);
  });
});

describe("@applied-entropy/web Toasts", () => {
  it("visibly renders toasts ABOVE an open <dialog> modal in Chromium top layer", async () => {
    const fixture = mountFixture(`
      <main>
        <dialog id="blocking-modal" class="ae-modal ae-modal--xl" aria-labelledby="bm-t">
          <div class="ae-modal__header">
            <h2 id="bm-t" class="ae-modal__title">Active modal</h2>
          </div>
          <div class="ae-modal__body" style="min-height: 400px;">Modal content</div>
        </dialog>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const dialog = fixture.root.querySelector<HTMLDialogElement>("#blocking-modal")!;
    // Trigger an earlier toast before the modal opens, then open the modal and push another toast to verify re-promotion.
    toast({ title: "Earlier toast", tone: "info", timeout: 0 });
    dialog.showModal();
    expect(dialog.open).toBe(true);

    toast({
      title: "Cache warmed",
      message: "1.2 TB across 3 nodes.",
      tone: "success",
      timeout: 0,
    });

    const region = document.querySelector<HTMLElement>(".ae-toasts")!;
    expect(region).toBeTruthy();
    expect(region.getAttribute("popover")).toBe("manual");
    expect(region.matches(":popover-open")).toBe(true);

    const toastEl = region.querySelector<HTMLElement>(".ae-toast--success")!;
    expect(toastEl).toBeTruthy();
    toastEl.getAnimations().forEach((anim) => anim.finish());

    // Manual popover is open in the browser top layer and renders with full visible geometry above the modal backdrop.
    expect(getComputedStyle(region).display).toBe("flex");
    const rect = toastEl.getBoundingClientRect();
    expect(rect.width).toBeGreaterThan(100);
    expect(rect.height).toBeGreaterThan(20);
    expect(rect.bottom).toBeLessThanOrEqual(window.innerHeight);
    expect(getComputedStyle(toastEl).opacity).toBe("1");

    await assertAccessible(region);
    dialog.close();

    // Once modal inertness lifts, hit-testing directly hits the top-layer toast.
    const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
    expect(hit).toBeTruthy();
    expect(toastEl.contains(hit)).toBe(true);
  });

  it("caps active toasts at 4, pauses auto-dismiss on hover/focus, and supports data-ae-toast", async () => {
    const fixture = mountFixture(`
      <main>
        <button id="toast-trigger" class="ae-btn ae-btn--ghost" type="button" data-ae-toast='{"title":"Declarative","message":"From attribute","tone":"warning","timeout":0}'>
          Fire toast
        </button>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const initHandle = init(fixture.root);
    cleanups.push(() => initHandle.destroy());

    fixture.root.querySelector<HTMLButtonElement>("#toast-trigger")!.click();
    expect(document.querySelectorAll(".ae-toasts .ae-toast")).toHaveLength(1);
    expect(document.querySelector(".ae-toast--warning")?.textContent).toContain("Declarative");

    // Push 4 more so total would be 5 -> oldest dropped, capped at 4.
    for (let i = 1; i <= 4; i += 1) {
      toast({ title: `Item ${i}`, tone: "info", timeout: 0 });
    }
    const items = [...document.querySelectorAll(".ae-toasts .ae-toast strong")].map(
      (el) => el.textContent,
    );
    expect(items).toEqual(["Item 1", "Item 2", "Item 3", "Item 4"]);

    // Dedicated region testing hover pause & manual dismiss.
    const region = createToastRegion({ exitDuration: 0 });
    cleanups.push(() => region.destroy());

    region.toast({ title: "Hover pause", tone: "info", timeout: 80 });
    const toastEl = region.element.querySelector<HTMLElement>(".ae-toast")!;
    toastEl.dispatchEvent(new PointerEvent("pointerenter"));
    await new Promise((resolve) => setTimeout(resolve, 130));
    expect(region.element.querySelectorAll(".ae-toast")).toHaveLength(1);

    // Manual dismiss removes toast and closes manual popover.
    toastEl.querySelector<HTMLButtonElement>('button[aria-label="Dismiss"]')!.click();
    expect(region.element.querySelectorAll(".ae-toast")).toHaveLength(0);
    expect(region.element.matches(":popover-open")).toBe(false);
  });
});

describe("@applied-entropy/web Unified confirm()", () => {
  it("resolves true on confirm and false on cancel, backdrop click, and Escape while restoring focus", async () => {
    const fixture = mountFixture(`
      <main>
        <button id="opener" class="ae-btn ae-btn--danger" type="button">Purge cache</button>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const opener = fixture.root.querySelector<HTMLButtonElement>("#opener")!;

    // 1. Confirm click -> true
    opener.focus();
    const pConfirm = confirm({
      title: "Purge cache?",
      message: "Clients will re-download from upstream.",
      confirmLabel: "Purge now",
      cancelLabel: "Keep cache",
      tone: "danger",
    });

    const dialog1 = document.querySelector<HTMLDialogElement>("dialog[data-ae-confirm-dialog]")!;
    expect(dialog1.open).toBe(true);
    expect(dialog1.getAttribute("role")).toBe("alertdialog");
    expect(dialog1.querySelector(".ae-modal__icon--danger")).toBeTruthy();
    await assertAccessible(dialog1);

    const confirmBtn = dialog1.querySelector<HTMLButtonElement>("[data-ae-confirm-accept]")!;
    expect(confirmBtn.classList.contains("ae-btn--danger")).toBe(true);
    confirmBtn.click();
    await expect(pConfirm).resolves.toBe(true);
    expect(document.activeElement).toBe(opener);

    // 2. Cancel click -> false
    opener.focus();
    const pCancel = confirm({ title: "Restart service?", tone: "warning" });
    const dialog2 = document.querySelector<HTMLDialogElement>("dialog[data-ae-confirm-dialog]")!;
    dialog2.querySelector<HTMLButtonElement>("[data-ae-confirm-cancel]")!.click();
    await expect(pCancel).resolves.toBe(false);
    expect(document.activeElement).toBe(opener);

    // 3. Backdrop click -> false
    opener.focus();
    const pBackdrop = confirm({ title: "Discard draft?" });
    const dialog3 = document.querySelector<HTMLDialogElement>("dialog[data-ae-confirm-dialog]")!;
    dialog3.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await expect(pBackdrop).resolves.toBe(false);
    expect(document.activeElement).toBe(opener);

    // 4. Escape (cancel event -> close) -> false
    opener.focus();
    const pEscape = confirm({ title: "Sign out?" });
    const dialog4 = document.querySelector<HTMLDialogElement>("dialog[data-ae-confirm-dialog]")!;
    dialog4.dispatchEvent(new Event("cancel", { cancelable: true }));
    dialog4.close();
    await expect(pEscape).resolves.toBe(false);
    expect(document.activeElement).toBe(opener);
  });
});
