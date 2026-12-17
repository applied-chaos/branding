import { validateFiles, type AeFileValidationOptions, type AeHandle } from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeFileInputOptions extends AeFileValidationOptions {
  onChange?: (files: File[]) => void;
  onError?: (error: string | null) => void;
}

export interface AeFileInputHandle extends AeHandle<AeFileInputOptions> {
  getFiles: () => File[];
  clear: () => void;
}

const activeFileInputs = new WeakMap<HTMLInputElement, AeFileInputHandle>();

export function createFileInput(
  input: HTMLInputElement,
  options: AeFileInputOptions = {},
): AeFileInputHandle {
  const existing = activeFileInputs.get(input);
  if (existing) {
    existing.update(options);
    return existing;
  }

  const controller = new AbortController();
  let current: AeFileInputOptions = { ...options };

  const getValidation = (): AeFileValidationOptions => ({
    accept: current.accept ?? (input.accept || undefined),
    maxSize: current.maxSize ?? (input.dataset.maxSize || undefined),
    maxFiles:
      current.maxFiles ?? (input.dataset.maxFiles ? Number(input.dataset.maxFiles) : undefined),
  });

  const getFiles = (): File[] => (input.files ? [...input.files] : []);

  input.addEventListener(
    "change",
    () => {
      const files = getFiles();
      const validation = validateFiles(files, getValidation());
      if (!validation.valid) {
        input.value = "";
        input.setAttribute("aria-invalid", "true");
        current.onError?.(validation.error);
        input.dispatchEvent(
          new CustomEvent("ae:file-error", { bubbles: true, detail: { error: validation.error } }),
        );
        return;
      }
      input.removeAttribute("aria-invalid");
      current.onError?.(null);
      current.onChange?.(files);
    },
    { signal: controller.signal },
  );

  const handle: AeFileInputHandle = {
    getFiles,
    clear() {
      input.value = "";
      input.removeAttribute("aria-invalid");
      current.onError?.(null);
      current.onChange?.([]);
    },
    update(nextOptions?: Partial<AeFileInputOptions>) {
      if (nextOptions) {
        current = { ...current, ...nextOptions };
      }
    },
    destroy() {
      controller.abort();
      activeFileInputs.delete(input);
    },
  };

  activeFileInputs.set(input, handle);
  return handle;
}

export function initFileInputs(root: ParentNode, _context: AeInitContext): () => void {
  const handles: AeFileInputHandle[] = [];
  for (const el of queryAllMatching<HTMLInputElement>(
    root,
    'input.ae-file-input[type="file"], input[data-ae-file-input][type="file"]',
  )) {
    if (activeFileInputs.has(el)) {
      continue;
    }
    markInitialized(el, "file-input");
    handles.push(createFileInput(el));
  }
  return () => {
    while (handles.length > 0) {
      handles.pop()?.destroy();
    }
  };
}
