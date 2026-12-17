import { AETV, initTv } from "./index.js";

declare global {
  interface Window {
    AETV?: typeof AETV;
  }
}

window.AETV = AETV;

const boot = (): void => {
  initTv(document);
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot, { once: true });
} else {
  boot();
}

export default AETV;
