// Example-page helper, not part of the library: the "Preview empty state" toggle.
// Button: data-demo-empty="#id" swaps #id for its sibling #id-empty.
document.querySelectorAll("[data-demo-empty]").forEach(b => b.addEventListener("click", () => {
  const on = b.getAttribute("aria-pressed") !== "true", id = b.dataset.demoEmpty.slice(1);
  b.setAttribute("aria-pressed", on);
  document.getElementById(id).hidden = on;
  document.getElementById(id + "-empty").hidden = !on;
  b.querySelector("span").textContent = on ? "Show sample data" : "Preview empty state";
}));
