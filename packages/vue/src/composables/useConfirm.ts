import {
  createConfirmQueue,
  type AeConfirmOptions,
  type AeConfirmRequest,
} from "@applied-entropy/core";
import { readonly, shallowRef, type Ref } from "vue";

const queue = createConfirmQueue();
const activeConfirm = shallowRef<AeConfirmRequest | null>(queue.getActive());

queue.subscribe((active) => {
  activeConfirm.value = active;
});

export interface UseConfirmReturn {
  confirm: (options: AeConfirmOptions) => Promise<boolean>;
}

export function useConfirm(): UseConfirmReturn {
  return {
    confirm(options: AeConfirmOptions) {
      return queue.request(options);
    },
  };
}

export function useConfirmHostState(): {
  readonly active: Readonly<Ref<AeConfirmRequest | null>>;
  resolveCurrent: (confirmed: boolean) => void;
  cancelAll: () => void;
} {
  return {
    active: readonly(activeConfirm) as Readonly<Ref<AeConfirmRequest | null>>,
    resolveCurrent(confirmed: boolean) {
      queue.resolveCurrent(confirmed);
    },
    cancelAll() {
      queue.cancelAll();
    },
  };
}
