export type AeLivePoliteness = "polite" | "assertive";

export function announce(message: string, politeness: AeLivePoliteness = "polite"): void {
  if (typeof document === "undefined" || !document.body || !message) {
    return;
  }

  let region = document.querySelector<HTMLElement>(`[data-ae-live-region="${politeness}"]`);
  if (!region) {
    region = document.createElement("span");
    region.className = "ae-visually-hidden";
    region.dataset.aeLiveRegion = politeness;
    region.setAttribute("role", politeness === "assertive" ? "alert" : "status");
    region.setAttribute("aria-live", politeness);
    region.setAttribute("aria-atomic", "true");
    document.body.append(region);
  }

  // Clear first so repeating the same announcement still fires assistive technology updates.
  region.textContent = "";
  region.textContent = message;
}
