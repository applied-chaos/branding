export const DEFAULT_COPY_FEEDBACK_MS = 1500;

export interface AeClipboardLike {
  writeText: (text: string) => Promise<void>;
}

export interface AeIdLookup {
  getElementById: (id: string) => { textContent: string | null } | null;
}

export interface AeCopyOptions {
  clipboard?: AeClipboardLike | null;
  doc?: Document | null;
}

export function resolveCopySource(
  source: string,
  lookup: AeIdLookup | null = typeof document !== "undefined" ? document : null,
): string {
  if (!source) {
    return "";
  }
  if (lookup && !/\s/.test(source)) {
    const el = lookup.getElementById(source);
    if (el) {
      return el.textContent ?? "";
    }
  }
  return source;
}

function tryClipboardWrite(
  clipboard: AeClipboardLike | null,
  text: string,
): Promise<boolean> | null {
  if (!clipboard || typeof clipboard.writeText !== "function") {
    return null;
  }
  return clipboard.writeText(text).then(
    () => true,
    () => false,
  );
}

export async function copyToClipboard(text: string, options: AeCopyOptions = {}): Promise<boolean> {
  const clipboard =
    options.clipboard !== undefined
      ? options.clipboard
      : typeof navigator !== "undefined"
        ? (navigator.clipboard ?? null)
        : null;

  const writeAttempt = tryClipboardWrite(clipboard, text);
  if (writeAttempt && (await writeAttempt)) {
    return true;
  }

  const doc =
    options.doc !== undefined ? options.doc : typeof document !== "undefined" ? document : null;
  if (!doc || !doc.body || typeof doc.execCommand !== "function") {
    return false;
  }

  const textarea = doc.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  textarea.style.pointerEvents = "none";
  doc.body.append(textarea);
  const previousActive = doc.activeElement as HTMLElement | null;
  try {
    textarea.select();
    return doc.execCommand("copy");
  } catch {
    return false;
  } finally {
    textarea.remove();
    previousActive?.focus?.();
  }
}
