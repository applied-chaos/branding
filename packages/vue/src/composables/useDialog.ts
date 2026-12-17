import { onBeforeUnmount, onMounted, watch, type Ref } from "vue";

export interface UseDialogOptions {
  dialogRef: Ref<HTMLDialogElement | null>;
  open: Ref<boolean>;
  persistent: () => boolean;
  canLightDismiss: () => boolean;
  onCancel?: () => void;
  onClose?: (returnValue: string) => void;
}

export interface UseDialogReturn {
  show: () => void;
  hide: (returnValue?: string) => void;
  handleBackdropClick: (event: MouseEvent) => void;
  handleCancel: (event: Event) => void;
  handleClose: () => void;
}

export function useDialog(options: UseDialogOptions): UseDialogReturn {
  let opener: HTMLElement | null = null;

  function restoreOpener(): void {
    const target = opener;
    opener = null;
    if (target && target.isConnected) {
      target.focus();
    }
  }

  function syncDialog(nextOpen: boolean): void {
    const dialog = options.dialogRef.value;
    if (!dialog || dialog.open === nextOpen) {
      return;
    }
    if (nextOpen) {
      const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      if (active && !dialog.contains(active)) {
        opener = active;
      }
      dialog.showModal();
    } else {
      dialog.close();
      restoreOpener();
    }
  }

  function show(): void {
    options.open.value = true;
  }

  function hide(returnValue?: string): void {
    const dialog = options.dialogRef.value;
    if (dialog && dialog.open) {
      dialog.close(returnValue);
      restoreOpener();
    }
    options.open.value = false;
  }

  function handleBackdropClick(event: MouseEvent): void {
    if (options.canLightDismiss() && event.target === options.dialogRef.value) {
      hide("dismiss");
    }
  }

  function handleCancel(event: Event): void {
    if (options.persistent()) {
      event.preventDefault();
      return;
    }
    options.onCancel?.();
  }

  function handleClose(): void {
    options.open.value = false;
    restoreOpener();
    options.onClose?.(options.dialogRef.value?.returnValue ?? "");
  }

  watch(options.open, (nextOpen) => {
    syncDialog(nextOpen);
  });

  onMounted(() => {
    if (options.open.value) {
      syncDialog(true);
    }
  });

  onBeforeUnmount(() => {
    const dialog = options.dialogRef.value;
    if (dialog && dialog.open) {
      dialog.close();
    }
    opener = null;
  });

  return {
    show,
    hide,
    handleBackdropClick,
    handleCancel,
    handleClose,
  };
}
