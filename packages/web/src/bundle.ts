import { init } from "./index.js";

export { init };

if (typeof document !== "undefined") {
  const run = () => {
    init(document);
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run, { once: true });
  } else {
    run();
  }
}
