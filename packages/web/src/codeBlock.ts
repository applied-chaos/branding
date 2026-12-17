import type { AeHandle } from "@applied-entropy/core";
import { createCopyButton, type AeCopyButtonHandle, type AeCopyButtonOptions } from "./copy.js";

export interface AeCodeBlockOptions extends AeCopyButtonOptions {
  wrap?: boolean;
  terminal?: boolean;
}

export interface AeCodeBlockHandle extends AeHandle<AeCodeBlockOptions> {
  copy: () => Promise<boolean>;
}

export function createCodeBlock(
  el: HTMLElement,
  options: AeCodeBlockOptions = {},
): AeCodeBlockHandle {
  let current: AeCodeBlockOptions = { ...options };

  if (current.wrap !== undefined) {
    el.classList.toggle("ae-code--wrap", current.wrap);
  }
  if (current.terminal !== undefined) {
    el.classList.toggle("ae-code--terminal", current.terminal);
  }

  const copyBtn = el.querySelector<HTMLElement>(".ae-code__copy, [data-ae-copy]");
  const readCode = (): string => {
    if (typeof current.value === "function") {
      return current.value();
    }
    if (typeof current.value === "string") {
      return current.value;
    }
    const codeEl = el.querySelector("pre > code, code");
    return codeEl?.textContent ?? "";
  };

  const copyHandle: AeCopyButtonHandle | null = copyBtn
    ? createCopyButton(copyBtn, {
        ...current,
        value: readCode,
      })
    : null;

  return {
    copy: () => (copyHandle ? copyHandle.copy() : Promise.resolve(false)),
    update(nextOptions?: Partial<AeCodeBlockOptions>) {
      if (!nextOptions) {
        return;
      }
      current = { ...current, ...nextOptions };
      if (nextOptions.wrap !== undefined) {
        el.classList.toggle("ae-code--wrap", nextOptions.wrap);
      }
      if (nextOptions.terminal !== undefined) {
        el.classList.toggle("ae-code--terminal", nextOptions.terminal);
      }
      copyHandle?.update({
        timeout: nextOptions.timeout,
        copiedLabel: nextOptions.copiedLabel,
        announcement: nextOptions.announcement,
        onCopy: nextOptions.onCopy,
        onError: nextOptions.onError,
      });
    },
    destroy() {
      copyHandle?.destroy();
    },
  };
}
