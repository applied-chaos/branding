import { normalizeLocale } from "../locale.js";

export interface AeChatMessage {
  id: string;
  author?: string;
  text: string;
  time?: string;
  outgoing?: boolean;
  continuation?: boolean;
}

export type AeChatSubmitMode = "enter" | "mod-enter";

export interface AeChatKeyEventLike {
  key: string;
  shiftKey?: boolean;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  isComposing?: boolean;
}

export interface AeChatValidationOptions {
  maxLength?: number;
}

export interface AeChatValidationResult {
  valid: boolean;
  text: string;
  reason?: "empty" | "too-long";
}

export function validateChatMessage(
  raw: string,
  options: AeChatValidationOptions = {},
): AeChatValidationResult {
  const text = raw.trim();
  if (text.length === 0) {
    return { valid: false, text: "", reason: "empty" };
  }
  if (options.maxLength !== undefined && text.length > options.maxLength) {
    return { valid: false, text, reason: "too-long" };
  }
  return { valid: true, text };
}

export function shouldSubmitChatKey(
  event: AeChatKeyEventLike,
  mode: AeChatSubmitMode = "enter",
): boolean {
  if (event.key !== "Enter" || event.isComposing || event.altKey) {
    return false;
  }
  const hasMod = Boolean(event.metaKey || event.ctrlKey);
  if (mode === "mod-enter") {
    return hasMod && !event.shiftKey;
  }
  if (event.shiftKey) {
    return false;
  }
  return true;
}

export function formatChatTimestamp(date: Date = new Date(), locale?: string): string {
  return date.toLocaleTimeString(normalizeLocale(locale), {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function isChatContinuation(
  previous: AeChatMessage | undefined,
  current: AeChatMessage,
): boolean {
  if (!previous) {
    return false;
  }
  if (Boolean(previous.outgoing) !== Boolean(current.outgoing)) {
    return false;
  }
  if (current.outgoing) {
    return true;
  }
  return Boolean(previous.author) && previous.author === current.author;
}
