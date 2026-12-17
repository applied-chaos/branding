import { copyToClipboard } from "@applied-entropy/core";

export function copyText(text: string): Promise<boolean> {
  return copyToClipboard(text);
}
