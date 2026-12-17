import { createToastQueue, type AeToastItem, type AeToastOptions } from "@applied-entropy/core";
import { readonly, ref, shallowRef, type DeepReadonly, type Ref } from "vue";

const queue = createToastQueue();
const toastList = shallowRef<readonly AeToastItem[]>(queue.getItems());
const pushVersion = ref(0);

queue.subscribe((items) => {
  toastList.value = items;
});

export interface UseToastReturn {
  readonly toasts: Readonly<Ref<readonly AeToastItem[]>>;
  readonly pushVersion: DeepReadonly<Ref<number>>;
  toast: (options: AeToastOptions) => () => void;
  dismiss: (id: number) => void;
  pause: (id: number) => void;
  resume: (id: number) => void;
  clear: () => void;
}

export function useToast(): UseToastReturn {
  return {
    toasts: readonly(toastList) as Readonly<Ref<readonly AeToastItem[]>>,
    pushVersion: readonly(pushVersion),
    toast(options: AeToastOptions) {
      const result = queue.push(options);
      pushVersion.value += 1;
      return result.dismiss;
    },
    dismiss(id: number) {
      queue.dismiss(id);
    },
    pause(id: number) {
      queue.pause(id);
    },
    resume(id: number) {
      queue.resume(id);
    },
    clear() {
      queue.clear();
    },
  };
}
