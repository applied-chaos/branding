import "@applied-entropy/styles/all.css";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { defineComponent, h, nextTick, ref } from "vue";
import {
  assertAccessible,
  assertVisualParity,
  mountFixture,
} from "../../../tooling/test-helpers/index.js";
import {
  AeButton,
  AeConfirmHost,
  AeDrawer,
  AeModal,
  AeToasts,
  useConfirm,
  useToast,
} from "../src/index.js";

const cleanups: Array<() => void> = [];

beforeEach(() => {
  document.documentElement.dataset.theme = "light";
  useToast().clear();
});

afterEach(() => {
  useToast().clear();
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  delete document.documentElement.dataset.theme;
});

describe("AeModal & AeDrawer", () => {
  for (const theme of ["light", "dark"] as const) {
    it(`matches Native modal & drawer visually and passes axe-core in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const fixture = mountFixture(`
        <main>
          <dialog id="n-modal" class="ae-modal ae-modal--sm" aria-labelledby="n-modal-t" aria-describedby="n-modal-d">
            <div class="ae-modal__header">
              <span class="ae-modal__icon ae-modal__icon--danger"><i class="ae-i ae-i-alert-triangle" aria-hidden="true"></i></span>
              <div class="ae-modal__heading">
                <h2 id="n-modal-t" class="ae-modal__title">Delete node?</h2>
                <p id="n-modal-d" class="ae-modal__desc">1.2 TB of cached downloads will be removed.</p>
              </div>
              <button class="ae-btn ae-btn--icon ae-btn--quiet ae-btn--sm" type="button" aria-label="Close">
                <i class="ae-i ae-i-x" aria-hidden="true"></i>
              </button>
            </div>
            <div class="ae-modal__body"><p>Confirm removal of lan-cache-01.</p></div>
            <div class="ae-modal__footer">
              <button class="ae-btn ae-btn--ghost" type="button">Cancel</button>
              <button class="ae-btn ae-btn--danger" type="button">Delete</button>
            </div>
          </dialog>
          <div id="vue-modal"></div>

          <dialog id="n-drawer" class="ae-drawer ae-drawer--sm" aria-labelledby="n-drawer-t">
            <div class="ae-drawer__header">
              <div class="ae-drawer__heading">
                <h2 id="n-drawer-t" class="ae-drawer__title">Node settings</h2>
              </div>
              <button class="ae-btn ae-btn--icon ae-btn--quiet ae-btn--sm" type="button" aria-label="Close">
                <i class="ae-i ae-i-x" aria-hidden="true"></i>
              </button>
            </div>
            <div class="ae-drawer__body"><p>Applies to this node only.</p></div>
            <div class="ae-drawer__footer">
              <button class="ae-btn ae-btn--primary" type="button">Save</button>
            </div>
          </dialog>
          <div id="vue-drawer"></div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const modalWrapper = mount(AeModal, {
        props: {
          open: true,
          title: "Delete node?",
          description: "1.2 TB of cached downloads will be removed.",
          size: "sm",
          icon: "alert-triangle",
          tone: "danger",
        },
        slots: {
          default: () => h("p", "Confirm removal of lan-cache-01."),
          footer: () => [
            h(AeButton, { variant: "ghost" }, () => "Cancel"),
            h(AeButton, { variant: "danger" }, () => "Delete"),
          ],
        },
        attachTo: fixture.root.querySelector("#vue-modal")!,
      });
      cleanups.push(() => modalWrapper.unmount());
      await nextTick();

      const nativeModal = fixture.root.querySelector<HTMLDialogElement>("#n-modal")!;
      nativeModal.showModal();
      const vueModal = modalWrapper.element as HTMLDialogElement;
      nativeModal.getAnimations().forEach((a) => a.finish());
      vueModal.getAnimations().forEach((a) => a.finish());

      assertVisualParity(nativeModal, vueModal);
      await assertAccessible(vueModal);
      nativeModal.close();
      await modalWrapper.setProps({ open: false });

      const drawerWrapper = mount(AeDrawer, {
        props: {
          open: true,
          title: "Node settings",
          size: "sm",
        },
        slots: {
          default: () => h("p", "Applies to this node only."),
          footer: () => h(AeButton, { variant: "primary" }, () => "Save"),
        },
        attachTo: fixture.root.querySelector("#vue-drawer")!,
      });
      cleanups.push(() => drawerWrapper.unmount());
      await nextTick();

      const nativeDrawer = fixture.root.querySelector<HTMLDialogElement>("#n-drawer")!;
      nativeDrawer.showModal();
      const vueDrawer = drawerWrapper.element as HTMLDialogElement;
      nativeDrawer.getAnimations().forEach((a) => a.finish());
      vueDrawer.getAnimations().forEach((a) => a.finish());

      assertVisualParity(nativeDrawer, vueDrawer);
      await assertAccessible(vueDrawer);
      nativeDrawer.close();
    });
  }

  it("handles v-model:open, alertdialog & persistent rules, drawer side, and focus return", async () => {
    const fixture = mountFixture(`
      <main>
        <button id="modal-opener" class="ae-btn ae-btn--ghost" type="button">Open modal</button>
        <button id="drawer-opener" class="ae-btn ae-btn--ghost" type="button">Open drawer</button>
        <div id="host"></div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const modalOpen = ref(false);
    const modalAlert = ref(false);
    const modalPersistent = ref(false);
    const drawerOpen = ref(false);

    const Host = defineComponent({
      setup() {
        return () => [
          h(
            AeModal,
            {
              open: modalOpen.value,
              "onUpdate:open": (v: boolean) => {
                modalOpen.value = v;
              },
              title: "Confirm action",
              alert: modalAlert.value,
              persistent: modalPersistent.value,
            },
            {
              default: () => h("p", "Modal body"),
            },
          ),
          h(
            AeDrawer,
            {
              open: drawerOpen.value,
              "onUpdate:open": (v: boolean) => {
                drawerOpen.value = v;
              },
              title: "Filters",
              side: "left",
              size: "lg",
            },
            {
              default: () => h("p", "Drawer body"),
            },
          ),
        ];
      },
    });

    const wrapper = mount(Host, { attachTo: fixture.root.querySelector("#host")! });
    cleanups.push(() => wrapper.unmount());

    const modalOpener = fixture.root.querySelector<HTMLButtonElement>("#modal-opener")!;
    const modalEl = fixture.root.querySelector<HTMLDialogElement>(".ae-modal")!;

    // Standard modal closes on backdrop click and returns focus.
    modalOpener.focus();
    modalOpen.value = true;
    await nextTick();
    expect(modalEl.open).toBe(true);

    modalEl.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await nextTick();
    expect(modalEl.open).toBe(false);
    expect(modalOpen.value).toBe(false);
    expect(document.activeElement).toBe(modalOpener);

    // Alert + persistent blocks backdrop click and Escape cancel event.
    modalAlert.value = true;
    modalPersistent.value = true;
    modalOpener.focus();
    modalOpen.value = true;
    await nextTick();
    expect(modalEl.getAttribute("role")).toBe("alertdialog");

    modalEl.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(modalEl.open).toBe(true);

    const cancelEvent = new Event("cancel", { cancelable: true });
    modalEl.dispatchEvent(cancelEvent);
    expect(cancelEvent.defaultPrevented).toBe(true);
    expect(modalEl.open).toBe(true);

    modalOpen.value = false;
    await nextTick();
    expect(modalEl.open).toBe(false);
    expect(document.activeElement).toBe(modalOpener);

    // Drawer opens on left side and returns focus on backdrop close.
    const drawerOpener = fixture.root.querySelector<HTMLButtonElement>("#drawer-opener")!;
    const drawerEl = fixture.root.querySelector<HTMLDialogElement>(".ae-drawer")!;
    drawerOpener.focus();
    drawerOpen.value = true;
    await nextTick();
    expect(drawerEl.open).toBe(true);
    expect(drawerEl.classList.contains("ae-drawer--left")).toBe(true);
    expect(drawerEl.classList.contains("ae-drawer--lg")).toBe(true);

    drawerEl.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await nextTick();
    expect(drawerEl.open).toBe(false);
    expect(document.activeElement).toBe(drawerOpener);
  });
});

describe("AeToasts & useToast()", () => {
  it("visibly renders Vue toasts ABOVE an open <AeModal> <dialog> in Chromium top layer, caps at 4, and pauses on hover", async () => {
    const fixture = mountFixture(`<main id="host"></main>`);
    cleanups.push(fixture.cleanup);

    const modalOpen = ref(true);
    const Host = defineComponent({
      setup() {
        return () => [
          h(
            AeModal,
            {
              open: modalOpen.value,
              "onUpdate:open": (v: boolean) => {
                modalOpen.value = v;
              },
              title: "Blocking modal",
              size: "xl",
            },
            {
              default: () => h("div", { style: "min-height: 360px" }, "Modal content"),
            },
          ),
          h(AeToasts),
        ];
      },
    });

    const wrapper = mount(Host, { attachTo: fixture.root.querySelector("#host")! });
    cleanups.push(() => wrapper.unmount());
    await nextTick();

    const modalEl = fixture.root.querySelector<HTMLDialogElement>(".ae-modal")!;
    expect(modalEl.open).toBe(true);

    const { toast } = useToast();
    // Push an initial toast while modal is open, then push a second to confirm re-promotion stays open in top layer.
    toast({ title: "Preparing", tone: "info", timeout: 0 });
    await nextTick();
    toast({
      title: "Cache warmed",
      message: "1.2 TB across 3 nodes.",
      tone: "success",
      timeout: 0,
    });
    await nextTick();

    const region = fixture.root.querySelector<HTMLElement>(".ae-toasts")!;
    expect(region.getAttribute("popover")).toBe("manual");
    expect(region.matches(":popover-open")).toBe(true);
    expect(getComputedStyle(region).display).toBe("flex");

    const toastEl = region.querySelector<HTMLElement>(".ae-toast--success")!;
    toastEl.getAnimations().forEach((a) => a.finish());
    const rect = toastEl.getBoundingClientRect();
    expect(rect.width).toBeGreaterThan(100);
    expect(rect.height).toBeGreaterThan(20);
    expect(getComputedStyle(toastEl).opacity).toBe("1");

    await assertAccessible(region);

    // Close modal -> elementFromPoint directly hits the top-layer toast.
    modalOpen.value = false;
    await nextTick();
    const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
    expect(hit).toBeTruthy();
    expect(toastEl.contains(hit)).toBe(true);

    // Capped queue: pushing 4 more drops earlier toasts and keeps the 4 newest.
    for (let i = 1; i <= 4; i += 1) {
      toast({ title: `Vue toast ${i}`, tone: "info", timeout: 0 });
    }
    await nextTick();
    const titles = [...region.querySelectorAll(".ae-toast strong")].map((el) => el.textContent);
    expect(titles).toEqual(["Vue toast 1", "Vue toast 2", "Vue toast 3", "Vue toast 4"]);

    // Hover pause preserves auto-dismiss toast while hovered.
    useToast().clear();
    await nextTick();
    expect(region.matches(":popover-open")).toBe(false);

    toast({ title: "Auto dismiss", tone: "warning", timeout: 80 });
    await nextTick();
    const hovered = region.querySelector<HTMLElement>(".ae-toast")!;
    hovered.dispatchEvent(new PointerEvent("pointerenter"));
    await new Promise((resolve) => setTimeout(resolve, 130));
    expect(region.querySelectorAll(".ae-toast")).toHaveLength(1);

    // Manual dismiss hides popover when last toast is removed.
    hovered.querySelector<HTMLButtonElement>('button[aria-label="Dismiss"]')!.click();
    await nextTick();
    expect(region.querySelectorAll(".ae-toast")).toHaveLength(0);
    expect(region.matches(":popover-open")).toBe(false);
  });

  for (const theme of ["light", "dark"] as const) {
    it(`matches Native toast visually in ${theme} theme`, async () => {
      document.documentElement.dataset.theme = theme;
      const fixture = mountFixture(`
        <main>
          <div id="native-toast">
            <div class="ae-toast ae-toast--success">
              <i class="ae-i ae-i-circle-check" aria-hidden="true"></i>
              <div class="ae-toast__body"><strong>Cache warmed</strong><p>1.2 TB across 3 nodes.</p></div>
              <button class="ae-btn ae-btn--icon ae-btn--sm ae-btn--quiet" type="button" aria-label="Dismiss">
                <i class="ae-i ae-i-x" aria-hidden="true"></i>
              </button>
            </div>
          </div>
          <div id="vue-host"></div>
        </main>
      `);
      cleanups.push(fixture.cleanup);

      const wrapper = mount(AeToasts, { attachTo: fixture.root.querySelector("#vue-host")! });
      cleanups.push(() => wrapper.unmount());
      useToast().toast({
        title: "Cache warmed",
        message: "1.2 TB across 3 nodes.",
        tone: "success",
        timeout: 0,
      });
      await nextTick();

      const nativeEl = fixture.root.querySelector<HTMLElement>("#native-toast .ae-toast")!;
      const vueEl = wrapper.find(".ae-toast").element as HTMLElement;
      nativeEl.getAnimations().forEach((a) => a.finish());
      vueEl.getAnimations().forEach((a) => a.finish());

      assertVisualParity(nativeEl, vueEl);
      await assertAccessible(fixture.root);
    });
  }
});

describe("AeConfirmHost & useConfirm()", () => {
  it("resolves true on confirm and false on cancel, backdrop click, and Escape while restoring focus", async () => {
    const fixture = mountFixture(`
      <main>
        <button id="vue-opener" class="ae-btn ae-btn--danger" type="button">Purge cache</button>
        <div id="confirm-host"></div>
      </main>
    `);
    cleanups.push(fixture.cleanup);

    const wrapper = mount(AeConfirmHost, {
      attachTo: fixture.root.querySelector("#confirm-host")!,
    });
    cleanups.push(() => wrapper.unmount());

    const opener = fixture.root.querySelector<HTMLButtonElement>("#vue-opener")!;
    const { confirm } = useConfirm();

    // 1. Confirm click -> true
    opener.focus();
    const pConfirm = confirm({
      title: "Purge cache?",
      message: "Clients will re-download from upstream.",
      confirmLabel: "Purge now",
      cancelLabel: "Keep cache",
      tone: "danger",
    });
    await nextTick();

    const dialog = wrapper.find("dialog").element as HTMLDialogElement;
    expect(dialog.open).toBe(true);
    expect(dialog.getAttribute("role")).toBe("alertdialog");
    expect(dialog.querySelector(".ae-modal__icon--danger")).toBeTruthy();
    await assertAccessible(dialog);

    const acceptBtn = dialog.querySelector<HTMLButtonElement>("[data-ae-confirm-accept]")!;
    expect(acceptBtn.classList.contains("ae-btn--danger")).toBe(true);
    acceptBtn.click();
    await expect(pConfirm).resolves.toBe(true);
    await nextTick();
    expect(document.activeElement).toBe(opener);

    // 2. Cancel click -> false
    opener.focus();
    const pCancel = confirm({ title: "Restart service?", tone: "warning" });
    await nextTick();
    dialog.querySelector<HTMLButtonElement>("[data-ae-confirm-cancel]")!.click();
    await expect(pCancel).resolves.toBe(false);
    await nextTick();
    expect(document.activeElement).toBe(opener);

    // 3. Backdrop click -> false
    opener.focus();
    const pBackdrop = confirm({ title: "Discard draft?" });
    await nextTick();
    dialog.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await expect(pBackdrop).resolves.toBe(false);
    await nextTick();
    expect(document.activeElement).toBe(opener);

    // 4. Escape (cancel event) -> false
    opener.focus();
    const pEscape = confirm({ title: "Sign out?" });
    await nextTick();
    dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
    await expect(pEscape).resolves.toBe(false);
    await nextTick();
    expect(document.activeElement).toBe(opener);
  });
});
