<script setup lang="ts">
import type { AeDrawerSide, AeDrawerSize, AeModalSize } from "@applied-entropy/core";
import {
  AeButton,
  AeConfirmHost,
  AeDrawer,
  AeModal,
  AeToasts,
  useConfirm,
  useToast,
} from "@applied-entropy/vue";
import { confirm as nativeConfirm, toast as nativeToast } from "@applied-entropy/web";
import { computed, ref } from "vue";
import ComponentDocFrame from "../../components/ComponentDocFrame.vue";
import DemoStage from "../../components/DemoStage.vue";
import type {
  ApiAttributeRow,
  ApiClassRow,
  ApiEventRow,
  ApiPropRow,
  ApiSlotRow,
} from "../../components/apiTypes.js";

const modalSize = ref<AeModalSize>("md");
const modalOpen = ref(false);
const alertOpen = ref(false);
const drawerSide = ref<AeDrawerSide>("right");
const drawerSize = ref<AeDrawerSize>("md");
const drawerOpen = ref(false);
const drawerStacked = ref(false);
const vueConfirmResult = ref("No choice yet");
const nativeConfirmResult = ref("No choice yet");

const { toast: vueToast } = useToast();
const { confirm: vueConfirm } = useConfirm();

const modalSizeClass = computed(() =>
  modalSize.value === "md" ? "" : ` ae-modal--${modalSize.value}`,
);

const modalNativeHtml = computed(
  () => `<div class="ae-cluster">
  <button class="ae-btn ae-btn--ghost" type="button" command="show-modal" commandfor="sc-dlg-std">Open modal (${modalSize.value})</button>
  <button class="ae-btn ae-btn--danger-ghost" type="button" command="show-modal" commandfor="sc-dlg-alert">Destructive alertdialog</button>
</div>
<dialog class="ae-modal${modalSizeClass.value}" id="sc-dlg-std" aria-labelledby="sc-dlg-std-t" aria-describedby="sc-dlg-std-d" data-ae-light-dismiss>
  <div class="ae-modal__header">
    <div class="ae-modal__heading">
      <h2 class="ae-modal__title" id="sc-dlg-std-t">Pause cache warming?</h2>
      <p class="ae-modal__desc" id="sc-dlg-std-d">lan-cache-02 is halfway through the Steam library: 640 GB of 1.2 TB.</p>
    </div>
    <button class="ae-btn ae-btn--icon ae-btn--quiet ae-btn--sm" type="button" aria-label="Close" command="close" commandfor="sc-dlg-std">
      <i class="ae-i ae-i-x" aria-hidden="true"></i>
    </button>
  </div>
  <div class="ae-modal__body">
    <p class="ae-muted">Clients keep working while warming is paused, and first downloads of uncached games come from upstream.</p>
    <button class="ae-btn ae-btn--ghost ae-btn--sm" type="button" data-ae-toast='{"title":"Toast above modal","message":"Promoted into the top layer.","tone":"info"}'>Trigger toast above modal</button>
  </div>
  <div class="ae-modal__footer">
    <button class="ae-btn ae-btn--ghost" type="button" command="close" commandfor="sc-dlg-std">Keep warming</button>
    <button class="ae-btn ae-btn--primary" type="button" command="close" commandfor="sc-dlg-std">Pause warming</button>
  </div>
</dialog>
<dialog class="ae-modal ae-modal--sm" id="sc-dlg-alert" role="alertdialog" aria-labelledby="sc-dlg-alert-t" aria-describedby="sc-dlg-alert-d">
  <div class="ae-modal__header">
    <span class="ae-modal__icon ae-modal__icon--danger"><i class="ae-i ae-i-alert-triangle" aria-hidden="true"></i></span>
    <div class="ae-modal__heading">
      <h2 class="ae-modal__title" id="sc-dlg-alert-t">Delete lan-cache-01?</h2>
      <p class="ae-modal__desc" id="sc-dlg-alert-d">Alert dialogs disable backdrop light-dismiss so destructive choices stay intentional.</p>
    </div>
  </div>
  <div class="ae-modal__footer">
    <button class="ae-btn ae-btn--ghost" type="button" command="close" commandfor="sc-dlg-alert" autofocus>Cancel</button>
    <button class="ae-btn ae-btn--danger" type="button" command="close" commandfor="sc-dlg-alert">Delete node</button>
  </div>
</dialog>`,
);

const modalVueCode = computed(
  () => `<AeButton variant="ghost" @click="modalOpen = true">Open modal (${modalSize.value})</AeButton>

<AeModal
  v-model:open="modalOpen"
  size="${modalSize.value}"
  title="Pause cache warming?"
  description="lan-cache-02 is halfway through the Steam library: 640 GB of 1.2 TB."
>
  <p class="ae-muted">Clients keep working while warming is paused.</p>
  <template #footer="{ close }">
    <AeButton variant="ghost" @click="close()">Keep warming</AeButton>
    <AeButton variant="primary" @click="close('pause')">Pause warming</AeButton>
  </template>
</AeModal>`,
);

const drawerClassModifiers = computed(() => {
  const parts: string[] = [];
  if (drawerSide.value === "left") {
    parts.push("ae-drawer--left");
  }
  if (drawerSize.value !== "md") {
    parts.push(`ae-drawer--${drawerSize.value}`);
  }
  return parts.length > 0 ? ` ${parts.join(" ")}` : "";
});

const drawerNativeHtml = computed(
  () => `<button class="ae-btn ae-btn--ghost" type="button" command="show-modal" commandfor="sc-dlg-drawer">
  <i class="ae-i ae-i-settings" aria-hidden="true"></i>Open ${drawerSide.value} drawer (${drawerSize.value})
</button>
<dialog class="ae-drawer${drawerClassModifiers.value}" id="sc-dlg-drawer" aria-labelledby="sc-dlg-drawer-t" data-ae-light-dismiss>
  <div class="ae-drawer__header">
    <div class="ae-drawer__heading">
      <h2 class="ae-drawer__title" id="sc-dlg-drawer-t">lan-cache-02 settings</h2>
      <p class="ae-drawer__desc">Applies to this node only.</p>
    </div>
    <button class="ae-btn ae-btn--icon ae-btn--quiet ae-btn--sm" type="button" aria-label="Close" command="close" commandfor="sc-dlg-drawer">
      <i class="ae-i ae-i-x" aria-hidden="true"></i>
    </button>
  </div>
  <div class="ae-drawer__body${drawerStacked.value ? " ae-stack" : ""}">
    <h3>Cache</h3>
    <p>640 GB of 1.2 TB is warmed.</p>
    <h3>Network</h3>
    <p>Both links are up.</p>
  </div>
  <div class="ae-drawer__footer">
    <button class="ae-btn ae-btn--ghost" type="button" command="close" commandfor="sc-dlg-drawer">Cancel</button>
    <button class="ae-btn ae-btn--primary" type="button" command="close" commandfor="sc-dlg-drawer">Save changes</button>
  </div>
</dialog>`,
);

const drawerVueCode = computed(
  () => `<AeButton variant="ghost" icon="settings" @click="drawerOpen = true">
  Open ${drawerSide.value} drawer (${drawerSize.value})
</AeButton>

<AeDrawer
  v-model:open="drawerOpen"
  side="${drawerSide.value}"
  size="${drawerSize.value}"
  title="lan-cache-02 settings"
  description="Applies to this node only."${drawerStacked.value ? "\n  stacked" : ""}
>
  <h3>Cache</h3>
  <p>640 GB of 1.2 TB is warmed.</p>
  <h3>Network</h3>
  <p>Both links are up.</p>
  <template #footer="{ close }">
    <AeButton variant="ghost" @click="close()">Cancel</AeButton>
    <AeButton variant="primary" @click="close('save')">Save changes</AeButton>
  </template>
</AeDrawer>`,
);

const toastNativeHtml = `<div class="ae-cluster">
  <button class="ae-btn ae-btn--ghost" type="button" data-ae-toast='{"title":"Cache warmed","message":"1.2 TB across 3 nodes.","tone":"success"}'>Success</button>
  <button class="ae-btn ae-btn--ghost" type="button" data-ae-toast='{"title":"Syncing departures","message":"Checks National Rail every 30 seconds.","tone":"info"}'>Info</button>
  <button class="ae-btn ae-btn--ghost" type="button" data-ae-toast='{"title":"Disk at 91%","message":"lan-cache-01 has 180 GB free.","tone":"warning"}'>Warning</button>
  <button class="ae-btn ae-btn--ghost" type="button" data-ae-toast='{"title":"Could not reach ATEM","message":"No reply after 3 tries.","tone":"danger"}'>Danger</button>
</div>`;

const toastVueCode = `const { toast } = useToast();

toast({
  title: "Cache warmed",
  message: "1.2 TB across 3 nodes.",
  tone: "success",
});

<!-- Mount once near your app root -->
<AeToasts />`;

const confirmNativeHtml = `<div class="ae-cluster">
  <button class="ae-btn ae-btn--ghost" type="button" data-sc-native-confirm="info">Confirm restart</button>
  <button class="ae-btn ae-btn--danger" type="button" data-sc-native-confirm="danger">Confirm delete</button>
  <span class="ae-muted" data-sc-native-confirm-out style="font-size: var(--ae-text-caption)">No choice yet</span>
</div>`;

const confirmHtmlCode = `import { confirm } from "@applied-entropy/web";

const ok = await confirm({
  title: "Purge cache?",
  message: "Clients will re-download from upstream.",
  confirmLabel: "Purge cache",
  cancelLabel: "Keep cache",
  tone: "danger",
});`;

const confirmVueCode = `const { confirm } = useConfirm();

const ok = await confirm({
  title: "Purge cache?",
  message: "Clients will re-download from upstream.",
  confirmLabel: "Purge cache",
  cancelLabel: "Keep cache",
  tone: "danger",
});

<!-- Mount once near your app root -->
<AeConfirmHost />`;

function handleNativeConfirmReady(host: HTMLElement): void {
  const output = host.querySelector<HTMLElement>("[data-sc-native-confirm-out]");
  host.querySelectorAll<HTMLButtonElement>("[data-sc-native-confirm]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const isDanger = btn.dataset.scNativeConfirm === "danger";
      const ok = await nativeConfirm(
        isDanger
          ? {
              title: "Purge cache?",
              message: "Clients will re-download from upstream.",
              confirmLabel: "Purge cache",
              cancelLabel: "Keep cache",
              tone: "danger",
            }
          : {
              title: "Restart lancache?",
              message: "Active downloads will reconnect automatically.",
              confirmLabel: "Restart",
              cancelLabel: "Cancel",
              tone: "info",
            },
      );
      nativeConfirmResult.value = ok ? "Confirmed (true)" : "Cancelled (false)";
      if (output) {
        output.textContent = nativeConfirmResult.value;
      }
      if (ok) {
        nativeToast({ title: "Action confirmed", tone: isDanger ? "warning" : "success" });
      }
    });
  });
}

async function runVueConfirm(tone: "info" | "danger"): Promise<void> {
  const ok = await vueConfirm(
    tone === "danger"
      ? {
          title: "Purge cache?",
          message: "Clients will re-download from upstream.",
          confirmLabel: "Purge cache",
          cancelLabel: "Keep cache",
          tone: "danger",
        }
      : {
          title: "Restart lancache?",
          message: "Active downloads will reconnect automatically.",
          confirmLabel: "Restart",
          cancelLabel: "Cancel",
          tone: "info",
        },
  );
  vueConfirmResult.value = ok ? "Confirmed (true)" : "Cancelled (false)";
  if (ok) {
    vueToast({ title: "Action confirmed", tone: tone === "danger" ? "warning" : "success" });
  }
}

const propsApi: ApiPropRow[] = [
  {
    name: "open (v-model:open)",
    type: "boolean",
    default: "false",
    description: "Controls open state for AeModal and AeDrawer via native showModal() / close().",
  },
  {
    name: "size (AeModal / AeDrawer)",
    type: "'sm' | 'md' | 'lg' | 'xl' (modal) · 'sm' | 'md' | 'lg' (drawer)",
    default: "'md'",
    description: "Sets maximum dialog width.",
  },
  {
    name: "side (AeDrawer)",
    type: "'right' | 'left'",
    default: "'right'",
    description: "Viewport edge to dock the drawer against.",
  },
  {
    name: "stacked (AeDrawer)",
    type: "boolean",
    default: "false",
    description: "Spaces the blocks in the body evenly, as .ae-stack does.",
  },
  {
    name: "icon / tone / alert / persistent (AeModal)",
    type: "AeIconName / AeTone / boolean / boolean",
    default: "undefined / 'info' / false / false",
    description:
      "Adds a tinted header icon tile, sets role='alertdialog' (disabling light dismiss), or blocks Escape and backdrop close.",
  },
  {
    name: "AeConfirmOptions",
    type: "{ title, message?, confirmLabel?, cancelLabel?, tone?, icon?, lightDismiss? }",
    default: "Shared in @applied-entropy/core",
    description:
      "Shared contract for confirm() in Native Helpers and useConfirm() in Vue Components.",
  },
];

const eventsApi: ApiEventRow[] = [
  {
    name: "update:open / close / cancel",
    payload: "boolean / returnValue: string / void",
    description: "Emitted by AeModal and AeDrawer when open state changes or dialog closes.",
  },
];

const slotsApi: ApiSlotRow[] = [
  {
    name: "header / icon / default / footer",
    props: "{ close, titleId?, descId? }",
    description: "Customise header chrome, icon tile, scrollable body, and footer actions.",
  },
];

const attributesApi: ApiAttributeRow[] = [
  {
    attribute: "command / commandfor",
    values: "show-modal | close | request-close",
    description:
      "Native invoker commands with built-in progressive fallback in @applied-entropy/web.",
  },
  {
    attribute: "data-ae-light-dismiss / data-ae-persistent",
    values: "boolean attribute",
    description:
      "Enables backdrop-click close on non-alert dialogs or prevents backdrop and Escape dismissal.",
  },
  {
    attribute: "data-ae-toast",
    values: "JSON AeToastOptions | string",
    description: "Shows a top-layer toast when clicked.",
  },
];

const classesApi: ApiClassRow[] = [
  {
    className: ".ae-modal / .ae-drawer",
    description:
      "Native dialog containers with --sm, --lg, --xl (modal) and --left, --sm, --lg (drawer) modifiers.",
  },
  {
    className: ".ae-toasts[popover='manual'] / .ae-toast",
    description:
      "Top-layer toast stack capped at four active items with --info, --success, --warning, and --danger tones.",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="Modals, drawers, toasts, and confirm"
    description="Native dialog overlays trap focus and restore it on close; manual-popover toasts promote into the top layer above open modals; unified confirm() and useConfirm() share one Promise<boolean> contract."
    package-path="@applied-entropy/vue · @applied-entropy/web"
    :props-api="propsApi"
    :events-api="eventsApi"
    :slots-api="slotsApi"
    :attributes-api="attributesApi"
    :classes-api="classesApi"
  >
    <DemoStage
      title="Modal"
      description="Native <dialog> with sizes sm/md/lg/xl, optional tinted icon tile, alertdialog mode, and scrolling body."
      :native-html="modalNativeHtml"
      :vue-code="modalVueCode"
    >
      <template #controls>
        <label for="modal-size-select" style="font-weight: 600">Size</label>
        <select
          id="modal-size-select"
          v-model="modalSize"
          class="ae-select"
          style="max-width: 140px"
        >
          <option value="sm">sm (440px)</option>
          <option value="md">md (520px)</option>
          <option value="lg">lg (720px)</option>
          <option value="xl">xl (1040px)</option>
        </select>
      </template>

      <template #vue>
        <div class="ae-cluster">
          <AeButton variant="ghost" @click="modalOpen = true">
            Open modal ({{ modalSize }})
          </AeButton>
          <AeButton variant="danger-ghost" @click="alertOpen = true">
            Destructive alertdialog
          </AeButton>
        </div>

        <AeModal
          v-model:open="modalOpen"
          :size="modalSize"
          title="Pause cache warming?"
          description="lan-cache-02 is halfway through the Steam library: 640 GB of 1.2 TB."
        >
          <p class="ae-muted">
            Clients keep working while warming is paused, and first downloads of uncached games come
            from upstream.
          </p>
          <AeButton
            variant="ghost"
            size="sm"
            @click="
              vueToast({
                title: 'Toast above modal',
                message: 'Promoted into the top layer.',
                tone: 'info',
              })
            "
          >
            Trigger toast above modal
          </AeButton>
          <template #footer="{ close }">
            <AeButton variant="ghost" @click="close()">Keep warming</AeButton>
            <AeButton variant="primary" @click="close('pause')">Pause warming</AeButton>
          </template>
        </AeModal>

        <AeModal
          v-model:open="alertOpen"
          size="sm"
          icon="alert-triangle"
          tone="danger"
          alert
          title="Delete lan-cache-01?"
          description="Alert dialogs disable backdrop light-dismiss so destructive choices stay intentional."
        >
          <template #footer="{ close }">
            <AeButton variant="ghost" autofocus @click="close('cancel')">Cancel</AeButton>
            <AeButton variant="danger" @click="close('delete')">Delete node</AeButton>
          </template>
        </AeModal>
      </template>
    </DemoStage>

    <DemoStage
      title="Drawer"
      description="Slide-over native <dialog> docked to the right or left edge for settings and detail inspection."
      :native-html="drawerNativeHtml"
      :vue-code="drawerVueCode"
    >
      <template #controls>
        <label for="drawer-side-select" style="font-weight: 600">Side</label>
        <select
          id="drawer-side-select"
          v-model="drawerSide"
          class="ae-select"
          style="max-width: 120px"
        >
          <option value="right">right</option>
          <option value="left">left</option>
        </select>

        <label for="drawer-size-select" style="font-weight: 600">Size</label>
        <select
          id="drawer-size-select"
          v-model="drawerSize"
          class="ae-select"
          style="max-width: 140px"
        >
          <option value="sm">sm (320px)</option>
          <option value="md">md (440px)</option>
          <option value="lg">lg (640px)</option>
        </select>

        <label class="ae-check"><input v-model="drawerStacked" type="checkbox" /> Stacked</label>
      </template>

      <template #vue>
        <AeButton variant="ghost" icon="settings" @click="drawerOpen = true">
          Open {{ drawerSide }} drawer ({{ drawerSize }})
        </AeButton>

        <AeDrawer
          v-model:open="drawerOpen"
          :side="drawerSide"
          :size="drawerSize"
          title="lan-cache-02 settings"
          description="Applies to this node only."
          :stacked="drawerStacked"
        >
          <h3>Cache</h3>
          <p>640 GB of 1.2 TB is warmed.</p>
          <h3>Network</h3>
          <p>Both links are up.</p>
          <template #footer="{ close }">
            <AeButton variant="ghost" @click="close()">Cancel</AeButton>
            <AeButton variant="primary" @click="close('save')">Save changes</AeButton>
          </template>
        </AeDrawer>
      </template>
    </DemoStage>

    <DemoStage
      title="Toasts"
      description="Top-layer popover='manual' region promoted with showPopover() so toasts always render above open modals. Stacks at most four and pauses auto-dismiss on hover or focus."
      :native-html="toastNativeHtml"
      :vue-code="toastVueCode"
    >
      <template #vue>
        <div class="ae-cluster">
          <AeButton
            variant="ghost"
            @click="
              vueToast({
                title: 'Cache warmed',
                message: '1.2 TB across 3 nodes.',
                tone: 'success',
              })
            "
          >
            Success
          </AeButton>
          <AeButton
            variant="ghost"
            @click="
              vueToast({
                title: 'Syncing departures',
                message: 'Checks National Rail every 30 seconds.',
                tone: 'info',
              })
            "
          >
            Info
          </AeButton>
          <AeButton
            variant="ghost"
            @click="
              vueToast({
                title: 'Disk at 91%',
                message: 'lan-cache-01 has 180 GB free.',
                tone: 'warning',
              })
            "
          >
            Warning
          </AeButton>
          <AeButton
            variant="ghost"
            @click="
              vueToast({
                title: 'Could not reach ATEM',
                message: 'No reply after 3 tries.',
                tone: 'danger',
              })
            "
          >
            Danger
          </AeButton>
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Unified confirm"
      description="Promise<boolean> confirmation dialog resolving true on confirm and false on cancel, backdrop click, or Escape, while restoring focus."
      :native-html="confirmNativeHtml"
      :html-code="confirmHtmlCode"
      :vue-code="confirmVueCode"
      @native-ready="handleNativeConfirmReady"
    >
      <template #vue>
        <div class="ae-cluster">
          <AeButton variant="ghost" @click="runVueConfirm('info')">Confirm restart</AeButton>
          <AeButton variant="danger" @click="runVueConfirm('danger')">Confirm delete</AeButton>
          <span class="ae-muted" data-sc-vue-confirm-out style="font-size: var(--ae-text-caption)">
            {{ vueConfirmResult }}
          </span>
        </div>
      </template>
    </DemoStage>

    <AeToasts />
    <AeConfirmHost />
  </ComponentDocFrame>
</template>
