import { readonly, shallowReactive } from "vue";
import type { Tone } from "./AeAlert.vue";

export interface Toast { id: number; title: string; message?: string; tone: Tone }
const MAX_TOASTS = 4;
let seq = 0;
const state = shallowReactive<Toast[]>([]);

export const toasts = readonly(state);

export function dismissToast(id: number) {
  const i = state.findIndex(t => t.id === id);
  if (i >= 0) state.splice(i, 1);
}

// timeout 0 keeps the toast until dismissed.
export function toast({ title, message, tone = "info", timeout = 5000 }: { title: string; message?: string; tone?: Tone; timeout?: number }) {
  const id = ++seq;
  while (state.length >= MAX_TOASTS) state.shift();
  state.push({ id, title, message, tone });
  if (timeout) setTimeout(() => dismissToast(id), timeout);
  return () => dismissToast(id);
}
