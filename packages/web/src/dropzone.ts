import {
  formatDropzoneFileSize,
  getDefaultLocale,
  validateFiles,
  type AeFileValidationOptions,
  type AeHandle,
} from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeDropzoneOptions extends AeFileValidationOptions {
  locale?: string;
  onChange?: (files: File[]) => void;
  onError?: (error: string | null) => void;
}

export interface AeDropzoneHandle extends AeHandle<AeDropzoneOptions> {
  getFiles: () => File[];
  clear: () => void;
}

const activeDropzones = new WeakMap<HTMLElement, AeDropzoneHandle>();

function hasDraggedFiles(event: DragEvent): boolean {
  return [...(event.dataTransfer?.types ?? [])].includes("Files");
}

export function createDropzone(
  root: HTMLElement,
  options: AeDropzoneOptions = {},
): AeDropzoneHandle {
  const existing = activeDropzones.get(root);
  if (existing) {
    existing.update(options);
    return existing;
  }

  const input = root.querySelector<HTMLInputElement>('input[type="file"]');
  const statusEl = root.querySelector<HTMLElement>(".ae-dropzone__status");
  const controller = new AbortController();
  let current: AeDropzoneOptions = { ...options };
  let selectedFiles: File[] = input?.files ? [...input.files] : [];
  let dragDepth = 0;

  const getValidation = (): AeFileValidationOptions => ({
    accept: current.accept ?? (input?.accept || root.dataset.accept || undefined),
    maxSize: current.maxSize ?? (input?.dataset.maxSize || root.dataset.maxSize || undefined),
    maxFiles:
      current.maxFiles ??
      (input?.dataset.maxFiles
        ? Number(input.dataset.maxFiles)
        : root.dataset.maxFiles
          ? Number(root.dataset.maxFiles)
          : undefined),
  });

  const renderError = (message: string | null): void => {
    root.querySelector(":scope > .ae-error[data-ae-dropzone-error]")?.remove();
    if (!message) {
      input?.removeAttribute("aria-invalid");
      return;
    }
    input?.setAttribute("aria-invalid", "true");
    const err = document.createElement("span");
    err.className = "ae-error";
    err.setAttribute("role", "alert");
    err.setAttribute("data-ae-dropzone-error", "");
    const icon = document.createElement("i");
    icon.className = "ae-i ae-i-alert-circle";
    icon.setAttribute("aria-hidden", "true");
    err.append(icon, document.createTextNode(message));
    root.append(err);
  };

  const renderStatus = (files: File[]): void => {
    if (!statusEl) {
      return;
    }
    const locale = current.locale ?? getDefaultLocale();
    statusEl.textContent = files
      .map((file) => `${file.name} (${formatDropzoneFileSize(file.size, locale)})`)
      .join(", ");
  };

  const processFiles = (files: File[]): void => {
    const validation = validateFiles(files, getValidation());
    if (!validation.valid) {
      selectedFiles = [];
      if (input) {
        input.value = "";
      }
      renderError(validation.error);
      renderStatus([]);
      current.onError?.(validation.error);
      root.dispatchEvent(
        new CustomEvent("ae:dropzone-error", {
          bubbles: true,
          detail: { error: validation.error },
        }),
      );
      return;
    }

    selectedFiles = files;
    renderError(null);
    renderStatus(files);
    current.onError?.(null);
    current.onChange?.(files);
    root.dispatchEvent(
      new CustomEvent("ae:dropzone-change", {
        bubbles: true,
        detail: { files },
      }),
    );
  };

  input?.addEventListener(
    "change",
    () => {
      processFiles(input.files ? [...input.files] : []);
    },
    { signal: controller.signal },
  );

  root.addEventListener(
    "dragenter",
    (event) => {
      if (input?.disabled || !hasDraggedFiles(event)) {
        return;
      }
      event.preventDefault();
      dragDepth += 1;
      root.setAttribute("data-dragover", "");
    },
    { signal: controller.signal },
  );

  root.addEventListener(
    "dragover",
    (event) => {
      if (input?.disabled || !hasDraggedFiles(event)) {
        return;
      }
      event.preventDefault();
      root.setAttribute("data-dragover", "");
    },
    { signal: controller.signal },
  );

  root.addEventListener(
    "dragleave",
    () => {
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) {
        root.removeAttribute("data-dragover");
      }
    },
    { signal: controller.signal },
  );

  root.addEventListener(
    "drop",
    (event) => {
      dragDepth = 0;
      root.removeAttribute("data-dragover");
      if (input?.disabled || !hasDraggedFiles(event)) {
        return;
      }
      event.preventDefault();
      const dropped = event.dataTransfer?.files ? [...event.dataTransfer.files] : [];
      if (input && event.dataTransfer?.files) {
        try {
          input.files = event.dataTransfer.files;
        } catch {
          // Some browsers restrict assigning FileList; validate the dropped array directly.
        }
      }
      processFiles(dropped);
    },
    { signal: controller.signal },
  );

  const handle: AeDropzoneHandle = {
    getFiles() {
      return [...selectedFiles];
    },
    clear() {
      selectedFiles = [];
      if (input) {
        input.value = "";
      }
      renderError(null);
      renderStatus([]);
      current.onError?.(null);
      current.onChange?.([]);
    },
    update(nextOptions?: Partial<AeDropzoneOptions>) {
      if (nextOptions) {
        current = { ...current, ...nextOptions };
      }
    },
    destroy() {
      controller.abort();
      root.removeAttribute("data-dragover");
      activeDropzones.delete(root);
    },
  };

  activeDropzones.set(root, handle);
  return handle;
}

export function initDropzones(root: ParentNode, _context: AeInitContext): () => void {
  const handles: AeDropzoneHandle[] = [];
  const doc = root instanceof Document ? root : (root.ownerDocument ?? document);
  const targetController = new AbortController();

  for (const el of queryAllMatching<HTMLElement>(root, ".ae-dropzone, [data-ae-dropzone]")) {
    if (activeDropzones.has(el)) {
      continue;
    }
    markInitialized(el, "dropzone");
    handles.push(createDropzone(el));
  }

  for (const target of queryAllMatching<HTMLElement>(root, "[data-ae-drop]")) {
    markInitialized(target, "drop-target");
    target.addEventListener(
      "dragover",
      (event) => {
        if (
          !hasDraggedFiles(event) ||
          (event.target as HTMLElement | null)?.closest(".ae-dropzone")
        ) {
          return;
        }
        event.preventDefault();
        target.setAttribute("data-dragover", "");
      },
      { signal: targetController.signal },
    );
    target.addEventListener(
      "dragleave",
      (event) => {
        if (!target.contains(event.relatedTarget as Node | null)) {
          target.removeAttribute("data-dragover");
        }
      },
      { signal: targetController.signal },
    );
    target.addEventListener(
      "drop",
      (event) => {
        target.removeAttribute("data-dragover");
        if (
          !hasDraggedFiles(event) ||
          (event.target as HTMLElement | null)?.closest(".ae-dropzone")
        ) {
          return;
        }
        event.preventDefault();
        const zoneId = target.dataset.aeDrop;
        const input = zoneId
          ? doc.getElementById(zoneId)?.querySelector<HTMLInputElement>('input[type="file"]')
          : null;
        if (!input || !event.dataTransfer?.files) {
          return;
        }
        input.files = event.dataTransfer.files;
        input.dispatchEvent(new Event("change", { bubbles: true }));
      },
      { signal: targetController.signal },
    );
  }

  return () => {
    targetController.abort();
    while (handles.length > 0) {
      handles.pop()?.destroy();
    }
  };
}
