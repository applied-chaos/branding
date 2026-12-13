/* Applied Entropy behaviour. Optional, no dependencies. Menus, modals, drawers, accordions and tooltips
   work without it; this adds keyboard support, anchoring fallback and the data-ae-* hooks below. */
(() => {
  const root = document.documentElement;
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const flip = (el, attr) => el.setAttribute(attr, String(el.getAttribute(attr) !== "true"));

  // Theme: <button data-ae-theme-toggle>; persists to localStorage("ae-theme").
  const isDark = () => root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  // Pressed state only on plain buttons; a menu or palette item that switches theme is an action.
  const syncTheme = () => $$("button[data-ae-theme-toggle]:not([role], .ae-command__item)").forEach(b => b.setAttribute("aria-pressed", String(isDark())));
  try { const t = localStorage.getItem("ae-theme"); if (t) root.dataset.theme = t; } catch {}
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", syncTheme);

  const anchors = CSS.supports("anchor-name: --a");
  let anchorId = 0;
  const place = (pop, invoker) => {
    const r = invoker.getBoundingClientRect(), p = pop.getBoundingClientRect();
    const end = pop.matches(".ae-menu--end, .ae-popover--end");
    let left = end ? r.right - p.width : r.left;
    left = Math.max(8, Math.min(left, innerWidth - p.width - 8));
    let top = r.bottom + 6;
    if (top + p.height > innerHeight - 8 && r.top - p.height - 6 > 8) top = r.top - p.height - 6;
    Object.assign(pop.style, { position: "fixed", margin: "0", inset: "auto", top: `${top}px`, left: `${left}px` });
  };
  const wire = invoker => {
    const pop = document.getElementById(invoker.getAttribute("popovertarget"));
    if (!pop || pop.dataset.aeWired || pop.matches("dialog, .ae-toasts, .ae-context-menu")) return;
    pop.dataset.aeWired = "1";
    if (anchors) {
      const name = `--ae-anchor-${++anchorId}`;
      invoker.style.anchorName = name;
      pop.style.positionAnchor = name;
    }
    pop.addEventListener("toggle", e => {
      invoker.setAttribute("aria-expanded", String(e.newState === "open"));
      if (e.newState !== "open") return;
      if (!anchors) place(pop, invoker);
      pop.querySelector('[role^="menuitem"]:not([aria-disabled="true"]), [autofocus]')?.focus();
    });
  };

  // Menus: arrow keys, Home/End and type-ahead inside [role=menu].
  const menuKeys = e => {
    const menu = e.target.closest('[role="menu"]');
    if (!menu) return;
    const items = $$('[role^="menuitem"]:not([aria-disabled="true"]):not([hidden])', menu);
    const i = items.indexOf(document.activeElement);
    const go = n => { e.preventDefault(); items[(n + items.length) % items.length]?.focus(); };
    if (e.key === "ArrowDown") go(i + 1);
    else if (e.key === "ArrowUp") go(i - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(items.length - 1);
    else if (e.key.length === 1 && /\S/.test(e.key)) {
      const hit = items.findIndex((el, j) => j > i && el.textContent.trim().toLowerCase().startsWith(e.key.toLowerCase()));
      if (hit >= 0) go(hit);
    }
  };

  // Tabs: [role=tablist] > [role=tab][aria-controls]; automatic activation.
  const selectTab = tab => {
    const list = tab.closest('[role="tablist"]');
    $$('[role="tab"]', list).forEach(t => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute("aria-controls"));
      if (panel) panel.hidden = !on;
    });
  };
  const tabKeys = e => {
    const tab = e.target.closest('[role="tab"]');
    if (!tab) return;
    const list = tab.closest('[role="tablist"]');
    const tabs = $$('[role="tab"]:not([aria-disabled="true"])', list);
    const vertical = list.getAttribute("aria-orientation") === "vertical";
    const keys = vertical ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"];
    let i = tabs.indexOf(tab);
    if (e.key === keys[0]) i--; else if (e.key === keys[1]) i++;
    else if (e.key === "Home") i = 0; else if (e.key === "End") i = tabs.length - 1;
    else return;
    e.preventDefault();
    const next = tabs[(i + tabs.length) % tabs.length];
    next.focus();
    selectTab(next);
  };

  // Toasts: AE.toast({ title, message, tone: "success"|"warning"|"danger"|"info", timeout }).
  const toast = ({ title, message = "", tone = "info", timeout = 5000 } = {}) => {
    let region = document.querySelector(".ae-toasts");
    if (!region) {
      region = Object.assign(document.createElement("div"), { className: "ae-toasts" });
      region.setAttribute("role", "status");
      region.setAttribute("aria-live", "polite");
      region.popover = "manual";
      document.body.append(region);
    }
    // Re-show to rise above any open modal in the top layer.
    if (region.popover) { if (region.matches(":popover-open")) region.hidePopover(); region.showPopover(); }
    const icon = { success: "circle-check", warning: "alert-triangle", danger: "alert-circle", info: "info-circle" }[tone];
    const el = document.createElement("div");
    el.className = `ae-toast ae-toast--${tone}`;
    el.innerHTML = `<i class="ae-i ae-i-${icon}" aria-hidden="true"></i><div class="ae-toast__body"><strong></strong><p></p></div>` +
      `<button class="ae-btn ae-btn--icon ae-btn--sm ae-btn--quiet" type="button" aria-label="Dismiss"><i class="ae-i ae-i-x" aria-hidden="true"></i></button>`;
    el.querySelector("strong").textContent = title;
    el.querySelector("p").textContent = message;
    if (!message) el.querySelector("p").remove();
    const close = () => {
      el.dataset.leaving = "";
      setTimeout(() => { el.remove(); if (!region.children.length && region.popover) region.hidePopover(); }, 200);
    };
    el.querySelector("button").addEventListener("click", close);
    region.append(el);
    if (timeout) setTimeout(close, timeout);
    return close;
  };

  // Filter: <input data-ae-filter="list-id"> hides [data-ae-filter-item] children that don't match.
  const filter = input => {
    const list = document.getElementById(input.dataset.aeFilter);
    const q = input.value.trim().toLowerCase();
    let shown = 0;
    $$("[data-ae-filter-item]", list).forEach(item => {
      const hit = item.textContent.toLowerCase().includes(q);
      item.hidden = !hit;
      shown += hit;
    });
    const empty = list.querySelector("[data-ae-filter-empty]");
    if (empty) empty.hidden = shown > 0;
  };

  // Counter: <textarea data-ae-counter="out-id" data-max="280">.
  const count = el => {
    const out = document.getElementById(el.dataset.aeCounter), max = +el.dataset.max, n = el.value.length, over = n > max;
    out.textContent = over ? `${n - max} over` : `${n} / ${max}`;
    out.toggleAttribute("data-over", over);
    el.setAttribute("aria-invalid", String(over));
  };
  // Range: paints the fill and updates <output for="id">.
  const range = r => {
    r.style.setProperty("--ae-range-pos", `${((r.value - r.min) / (r.max - r.min)) * 100}%`);
    const out = document.querySelector(`output[for="${r.id}"]`);
    if (out) out.textContent = `${r.value} ${r.dataset.unit ?? ""}`.trim();
  };
  // Check all: <input type=checkbox data-ae-check-all="group-id">; indeterminate when some are checked.
  const syncAll = all => {
    const kids = $$("input[type=checkbox]:not([data-ae-check-all])", document.getElementById(all.dataset.aeCheckAll));
    const on = kids.filter(k => k.checked).length;
    all.checked = on === kids.length;
    all.indeterminate = on > 0 && on < kids.length;
  };
  // Bulk table: <table data-ae-bulk="bar-id"> with a header checkbox and one per row; bar shows [data-count].
  const syncBulk = table => {
    const bar = document.getElementById(table.dataset.aeBulk), all = table.querySelector("thead input[type=checkbox]");
    const rows = $$("tbody input[type=checkbox]", table), n = rows.filter(r => r.checked).length;
    all.checked = n === rows.length;
    all.indeterminate = n > 0 && n < rows.length;
    bar.hidden = n === 0;
    const label = bar.querySelector("[data-count]");
    if (label) label.textContent = `${n} selected`;
  };
  // Sort: <table data-ae-sortable>, th[aria-sort] > button.ae-table__sort; cells may carry data-sort.
  const sort = th => {
    const table = th.closest("table"), col = th.cellIndex;
    const dir = th.getAttribute("aria-sort") === "ascending" ? "descending" : "ascending";
    $$("th[aria-sort]", table).forEach(h => {
      h.setAttribute("aria-sort", "none");
      const i = h.querySelector(".ae-i"); if (i) i.className = "ae-i ae-i--sm ae-i-arrows-sort";
    });
    th.setAttribute("aria-sort", dir);
    const icon = th.querySelector(".ae-i"); if (icon) icon.className = `ae-i ae-i--sm ae-i-sort-${dir}`;
    const value = row => { const c = row.cells[col]; return c.dataset.sort ?? c.textContent.trim(); };
    const body = table.tBodies[0];
    body.append(...[...body.rows].sort((a, b) => {
      const x = value(a), y = value(b), n = parseFloat(x), m = parseFloat(y);
      const order = isNaN(n) || isNaN(m) ? x.localeCompare(y, undefined, { numeric: true }) : n - m;
      return dir === "ascending" ? order : -order;
    }));
  };

  document.addEventListener("click", e => {
    const t = e.target;
    if (t.closest("[data-ae-theme-toggle]")) {
      root.dataset.theme = isDark() ? "light" : "dark";
      try { localStorage.setItem("ae-theme", root.dataset.theme); } catch {}
      syncTheme();
    }
    const tab = t.closest('[role="tab"]');
    if (tab && tab.getAttribute("aria-disabled") !== "true") selectTab(tab);
    // Toggle: <button data-ae-toggle="id" aria-expanded="false"> sets [data-open] on the target.
    const toggle = t.closest("[data-ae-toggle]");
    if (toggle) {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      document.getElementById(toggle.dataset.aeToggle)?.toggleAttribute("data-open", open);
    }
    // Press: <button data-ae-press aria-pressed="false">; exclusive inside [data-ae-press-group].
    const press = t.closest("[data-ae-press]:not(:disabled)");
    if (press) {
      const group = press.closest("[data-ae-press-group]");
      if (group) $$("[data-ae-press]", group).forEach(b => b.setAttribute("aria-pressed", String(b === press)));
      else flip(press, "aria-pressed");
    }
    const check = t.closest('[role="menuitemcheckbox"], [role="menuitemradio"]');
    if (check && check.getAttribute("aria-disabled") !== "true") {
      if (check.getAttribute("role") === "menuitemradio")
        $$('[role="menuitemradio"]', check.parentElement).forEach(r => r.setAttribute("aria-checked", String(r === check)));
      else flip(check, "aria-checked");
    }
    // Reveal: <button data-ae-reveal="input-id" aria-pressed="false"> shows or hides a password.
    const reveal = t.closest("[data-ae-reveal]");
    if (reveal) {
      const input = document.getElementById(reveal.dataset.aeReveal), show = input.type === "password";
      input.type = show ? "text" : "password";
      reveal.setAttribute("aria-pressed", String(show));
      reveal.setAttribute("aria-label", show ? "Hide password" : "Show password");
    }
    // Dismiss: <button data-ae-dismiss=".ae-alert"> hides its nearest matching ancestor.
    const dis = t.closest("[data-ae-dismiss]");
    if (dis) { const el = dis.closest(dis.dataset.aeDismiss); if (el) el.hidden = true; }
    const copy = t.closest("[data-ae-copy]");
    if (copy) {
      const src = document.getElementById(copy.dataset.aeCopy);
      navigator.clipboard?.writeText(src ? src.textContent : copy.dataset.aeCopy).then(() => {
        const label = copy.getAttribute("aria-label");
        copy.setAttribute("aria-label", "Copied");
        copy.dataset.copied = "";
        setTimeout(() => { copy.setAttribute("aria-label", label ?? "Copy"); delete copy.dataset.copied; }, 1500);
      });
    }
    const sorter = t.closest("table[data-ae-sortable] th[aria-sort] .ae-table__sort");
    if (sorter) sort(sorter.closest("th"));
    // Close a <dialog> on backdrop click when it opts in.
    if (t instanceof HTMLDialogElement && t.matches("[data-ae-light-dismiss]")) t.close();
    // Invoker commands fallback for browsers without command/commandfor.
    const cmd = t.closest("button[commandfor]");
    if (cmd && !("command" in HTMLButtonElement.prototype)) {
      const d = document.getElementById(cmd.getAttribute("commandfor"));
      const c = cmd.getAttribute("command");
      if (c === "show-modal") d?.showModal(); else if (c === "close") d?.close(); else if (c === "request-close") d?.requestClose?.() ?? d?.close();
    }
    const tm = t.closest("[data-ae-toast]");
    if (tm) toast(JSON.parse(tm.dataset.aeToast));
    // Menu items close their popover when chosen; checkable ones stay open.
    const item = t.closest('[role="menuitem"]');
    if (item && item.getAttribute("aria-disabled") !== "true") item.closest("[popover]")?.hidePopover();
  });

  document.addEventListener("keydown", e => {
    menuKeys(e);
    tabKeys(e);
    // Escape closes whatever a data-ae-toggle opened, and returns focus to the toggle.
    if (e.key === "Escape") {
      $$('[data-ae-toggle][aria-expanded="true"]').forEach(b => { b.click(); b.focus(); });
      $$(".ae-tooltip-host:hover, .ae-tooltip-host:focus-within").forEach(h => h.setAttribute("data-ae-dismissed", ""));
    }
    // Hotkey: <dialog data-ae-hotkey="k"> opens with Cmd/Ctrl + that key.
    if ((e.metaKey || e.ctrlKey) && !e.altKey) {
      const d = document.querySelector(`dialog[data-ae-hotkey="${e.key.toLowerCase()}"]`);
      if (d) { e.preventDefault(); d.open ? d.close() : d.showModal(); }
    }
    // Command palette: arrow keys move between the search box and visible results.
    const palette = e.target.closest(".ae-command");
    if (palette && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      const els = [palette.querySelector(".ae-command__input"), ...$$(".ae-command__item:not([hidden])", palette)];
      const i = els.indexOf(document.activeElement) + (e.key === "ArrowDown" ? 1 : -1);
      e.preventDefault();
      els[Math.max(0, Math.min(els.length - 1, i))]?.focus();
    }
  });

  // Escape-dismissed tooltips come back once the pointer and focus have left.
  for (const type of ["pointerout", "focusout"]) document.addEventListener(type, e => {
    const host = e.target.closest?.(".ae-tooltip-host[data-ae-dismissed]");
    if (host) requestAnimationFrame(() => { if (!host.matches(":hover, :focus-within")) host.removeAttribute("data-ae-dismissed"); });
  });

  document.addEventListener("input", e => {
    const t = e.target;
    if (t.matches("[data-ae-filter]")) filter(t);
    if (t.matches("[data-ae-counter]")) count(t);
    if (t.matches("input[type=range]")) range(t);
    // Typed confirmation: <input data-ae-confirm="lancache-01"> enables its dialog's [data-ae-confirm-action].
    if (t.matches("[data-ae-confirm]")) t.closest("dialog, form").querySelector("[data-ae-confirm-action]").disabled = t.value !== t.dataset.aeConfirm;
  });

  document.addEventListener("change", e => {
    const t = e.target;
    if (t.matches("[data-ae-check-all]")) {
      $$("input[type=checkbox]:not([data-ae-check-all])", document.getElementById(t.dataset.aeCheckAll)).forEach(k => { k.checked = t.checked; });
      t.indeterminate = false;
    }
    $$("[data-ae-check-all]").forEach(all => { if (document.getElementById(all.dataset.aeCheckAll)?.contains(t)) syncAll(all); });
    const bulk = t.closest("table[data-ae-bulk]");
    if (bulk) {
      if (t.closest("thead")) $$("tbody input[type=checkbox]", bulk).forEach(r => { r.checked = t.checked; });
      syncBulk(bulk);
    }
    const zone = t.closest(".ae-dropzone");
    const status = zone?.querySelector(".ae-dropzone__status");
    if (status && t.files) status.textContent = [...t.files].map(f => `${f.name} (${Math.ceil(f.size / 1024)} KB)`).join(", ");
  });

  // Dropzone highlight while a file is dragged over it.
  for (const [type, on] of [["dragenter", true], ["dragover", true], ["dragleave", false], ["drop", false]])
    document.addEventListener(type, e => e.target.closest?.(".ae-dropzone")?.toggleAttribute("data-dragover", on));

  // Context menu: <div data-ae-context-menu="menu-id"> opens that popover at the pointer.
  document.addEventListener("contextmenu", e => {
    const area = e.target.closest("[data-ae-context-menu]");
    if (!area) return;
    const menu = document.getElementById(area.dataset.aeContextMenu);
    e.preventDefault();
    if (menu.matches(":popover-open")) menu.hidePopover();
    menu.showPopover();
    const { width, height } = menu.getBoundingClientRect();
    // Keyboard-opened (Shift+F10, menu key) events have no pointer position: open at the area's corner.
    const r = area.getBoundingClientRect(), keyboard = e.clientX === 0 && e.clientY === 0;
    const x = keyboard ? r.left + 16 : e.clientX, y = keyboard ? r.top + 16 : e.clientY;
    menu.style.left = `${Math.max(8, Math.min(x, innerWidth - width - 8))}px`;
    menu.style.top = `${Math.max(8, Math.min(y, innerHeight - height - 8))}px`;
    menu.querySelector('[role="menuitem"]')?.focus();
  });

  // Reset filters and typed confirmations when their dialog closes.
  document.addEventListener("close", e => {
    $$("[data-ae-filter], [data-ae-confirm]", e.target).forEach(i => { i.value = ""; i.dispatchEvent(new Event("input", { bubbles: true })); });
  }, true);

  // Scrollspy: <nav data-ae-spy="scroller-id"> (or data-ae-spy="" for the page) marks the visible section's link.
  const spy = nav => {
    const pane = nav.dataset.aeSpy ? document.getElementById(nav.dataset.aeSpy) : null;
    const links = $$("a[href^='#']", nav);
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return;
      links.forEach(l => l.toggleAttribute("aria-current", l.hash === "#" + en.target.id));
      links.find(l => l.hasAttribute("aria-current"))?.setAttribute("aria-current", "location");
    }), { root: pane, rootMargin: "0px 0px -70% 0px" });
    links.forEach(l => { const s = document.getElementById(l.hash.slice(1)); if (s) io.observe(s); });
  };

  const init = () => {
    syncTheme();
    $$("[popovertarget]").forEach(wire);
    $$('[role="tablist"]').forEach(list => {
      const sel = list.querySelector('[role="tab"][aria-selected="true"]') ?? list.querySelector('[role="tab"]');
      if (sel) selectTab(sel);
    });
    $$("input[data-ae-indeterminate]").forEach(i => { i.indeterminate = true; });
    $$("[data-ae-counter]").forEach(count);
    $$("input[type=range]").forEach(range);
    $$("[data-ae-check-all]").forEach(syncAll);
    $$("table[data-ae-bulk]").forEach(syncBulk);
    $$("[data-ae-spy]").forEach(spy);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();

  window.AE = { toast, init };
})();
