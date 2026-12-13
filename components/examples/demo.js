document.querySelectorAll("[data-demo-empty]").forEach(b => b.addEventListener("click", () => {
  const on = b.getAttribute("aria-pressed") !== "true", id = b.dataset.demoEmpty.slice(1);
  b.setAttribute("aria-pressed", on);
  document.getElementById(id).hidden = on;
  document.getElementById(id + "-empty").hidden = !on;
  b.querySelector("span").textContent = on ? "Show sample data" : "Preview empty state";
}));
