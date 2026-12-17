export interface AeUploadActionDetail {
  id: string;
  item: HTMLElement;
}

export function attachUploadListDelegation(root: ParentNode): () => void {
  const controller = new AbortController();

  root.addEventListener(
    "click",
    (event) => {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }

      const retryBtn = target.closest("[data-ae-upload-retry]");
      const cancelBtn = target.closest("[data-ae-upload-cancel]");
      const removeBtn = target.closest("[data-ae-upload-remove]");
      const actionEl = retryBtn ?? cancelBtn ?? removeBtn;
      if (!actionEl) {
        return;
      }

      const item = actionEl.closest<HTMLElement>(".ae-upload");
      if (!item) {
        return;
      }

      const detail: AeUploadActionDetail = {
        id: item.dataset.uploadId ?? "",
        item,
      };

      const eventName = retryBtn
        ? "ae-upload:retry"
        : cancelBtn
          ? "ae-upload:cancel"
          : "ae-upload:remove";

      const dispatched = new CustomEvent<AeUploadActionDetail>(eventName, {
        bubbles: true,
        cancelable: true,
        detail,
      });

      const allowed = item.dispatchEvent(dispatched);
      if (removeBtn && allowed) {
        item.remove();
      }
    },
    { signal: controller.signal },
  );

  return () => {
    controller.abort();
  };
}
