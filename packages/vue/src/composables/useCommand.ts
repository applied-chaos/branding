import { createCommandStore, type AeCommandGroup } from "@applied-entropy/core";
import { readonly, shallowRef, type Ref } from "vue";

const store = createCommandStore();
const openRef = shallowRef<boolean>(store.isOpen());
const groupsRef = shallowRef<readonly AeCommandGroup[]>(store.getGroups());

store.subscribe((snapshot) => {
  openRef.value = snapshot.open;
  groupsRef.value = snapshot.groups;
});

export interface UseCommandReturn {
  readonly isOpen: Readonly<Ref<boolean>>;
  readonly groups: Readonly<Ref<readonly AeCommandGroup[]>>;
  open: () => void;
  close: () => void;
  toggle: () => void;
  register: (group: AeCommandGroup) => () => void;
  clear: () => void;
}

export function useCommand(): UseCommandReturn {
  return {
    isOpen: readonly(openRef),
    groups: readonly(groupsRef) as Readonly<Ref<readonly AeCommandGroup[]>>,
    open() {
      store.open();
    },
    close() {
      store.close();
    },
    toggle() {
      store.toggle();
    },
    register(group: AeCommandGroup) {
      return store.register(group);
    },
    clear() {
      store.clear();
    },
  };
}
