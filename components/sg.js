/* Docs-site helpers: ?theme=dark|light, code panels under each .sg-example, in-page TOC nested under the current page link, scrollspied by ae.js. */
(() => {
  const theme = new URLSearchParams(location.search).get("theme");
  if (theme) document.documentElement.dataset.theme = theme;
  const strip = html => {
    const lines = html.replace(/^\n+|\s+$/g, "").split("\n");
    const indent = Math.min(...lines.filter(l => l.trim()).map(l => l.match(/^ */)[0].length));
    return lines.map(l => l.slice(indent)).join("\n");
  };
  // Runs deferred and before ae.js, so snippets show the markup as authored.
  {
    document.querySelectorAll(".sg-example:not([data-no-code])").forEach(ex => {
      const d = document.createElement("details");
      d.className = "sg-code";
      d.innerHTML = "<summary>HTML</summary><pre><code></code></pre>";
      d.querySelector("code").textContent = strip(ex.innerHTML.replace(/ data-ae-wired="1"| style="[^"]*anchor[^"]*"/g, ""));
      ex.after(d);
    });
    const here = document.querySelector(".sg-side a[aria-current='page']");
    const heads = document.querySelectorAll(".sg-section > h2[id]");
    if (here && heads.length) {
      const toc = document.createElement("ul");
      toc.className = "sg-toc";
      toc.dataset.aeSpy = "";
      for (const h of heads) toc.insertAdjacentHTML("beforeend", `<li><a href="#${h.id}">${h.textContent}</a></li>`);
      here.after(toc);
    }
  }
  document.addEventListener("ae:ready", () => { document.documentElement.dataset.sgReady = ""; }, { once: true });
})();
