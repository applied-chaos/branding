/* Applied Entropy TV: stage scaling, waves and remote focus. No dependencies. Exposes window.AETV.
   Markup hooks: [data-ae-tv-fit] [data-ae-tv-waves] [data-ae-tv-clock] [data-ae-tv-focus] [data-ae-tv-zone] [data-ae-tv-scroll].
   data-ae-tv-snap="selector" on a scroll container pins the focused element's matching ancestor (a shelf) to the top. */
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function stage(el) {
    const p = el.parentElement;
    if (!p || el.dataset.aeInit) return;
    el.dataset.aeInit = "1";
    const fit = () => {
      const s = Math.min(p.clientWidth / 1920, p.clientHeight / 1080);
      el.style.transform = `scale(${s})`;
      el.style.left = (p.clientWidth - 1920 * s) / 2 + "px";
      el.style.top = (p.clientHeight - 1080 * s) / 2 + "px";
    };
    fit();
    window.ResizeObserver ? new ResizeObserver(fit).observe(p) : addEventListener("resize", fit);
  }

  const R = [
    { yLeft: 960, yRight: 760, crest: 70, amp: 34, thickLeft: 150, thickRight: 70, speed: 0.55, phase: 0.0, gradient: "n", opacity: 0.55 },
    { yLeft: 990, yRight: 800, crest: 60, amp: 28, thickLeft: 110, thickRight: 60, speed: 0.45, phase: 2.1, gradient: "n", opacity: 0.4 },
    { yLeft: 1000, yRight: 840, crest: 80, amp: 30, thickLeft: 80, thickRight: 44, speed: 0.6, phase: 1.2, gradient: "s", opacity: 0.26 },
    { yLeft: 1020, yRight: 860, crest: 90, amp: 24, thickLeft: 52, thickRight: 30, speed: 0.75, phase: 3.3, gradient: "s", opacity: 0.42 },
    { yLeft: 1036, yRight: 880, crest: 100, amp: 20, thickLeft: 24, thickRight: 14, speed: 1, phase: 4.6, gradient: "s", opacity: 0.78 },
  ];
  const LOOP = 14, SWELL = 1;
  const SPECTRUM = ["violet", "pink", "red", "orange", "yellow", "green", "sky", "blue", "purple"];
  const waves = [];
  let t = 0, last = 0, raf = 0, uid = 0;

  function ribbon(r, lift) {
    const { yLeft: y0, yRight: y1, crest: crest0, amp: amp0, thickLeft: th0, thickRight: th1, speed: sp, phase: ph } = r, top = [], bot = [];
    const amp = amp0 * SWELL, crest = crest0 * (1 + 0.18 * SWELL * Math.sin(t * 0.5 + ph)), cx = 0.8 + 0.04 * Math.sin(t * 0.3 + ph * 0.5);
    for (let n = 0; n <= 64; n++) {
      const u = n / 64, x = (u * 1920).toFixed(1);
      const base = y0 + (y1 - y0) * u - crest * Math.exp(-(((u - cx) / 0.15) ** 2)) - crest * 0.35 * Math.exp(-(((u - 0.28) / 0.1) ** 2)) - lift;
      const y = base + amp * Math.sin(6.28 * u * 1.2 + ph + t * sp) + amp * 0.5 * Math.sin(6.28 * u * 2.6 - t * sp * 0.7 + ph) + amp * 0.25 * Math.sin(6.28 * u * 4.3 + t * sp * 1.6 + ph * 2);
      const th = (th0 + (th1 - th0) * u) * (1 + 0.3 * Math.sin(6.28 * u * 1.7 + t * sp * 0.5 + ph));
      top.push(`${x},${y.toFixed(1)}`); bot.unshift(`${x},${(y + th).toFixed(1)}`);
    }
    const line = "M" + top.join("L");
    return [line + "L" + bot.join("L") + "Z", line];
  }

  function draw(w) {
    let line;
    R.forEach((r, k) => { const [d, l] = ribbon(r, w.lift); w.paths[k].setAttribute("d", d); line = l; });
    w.paths[5].setAttribute("d", line);
    const gx = ((t * 260) % 2900) - 500;
    w.gloss.setAttribute("x1", gx); w.gloss.setAttribute("x2", gx + 500);
  }

  function frame(now) {
    raf = 0;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now; t += dt * (6.28 / LOOP);
    let busy = false;
    for (const w of waves) {
      const gap = w.target - w.lift;
      if (Math.abs(gap) > 0.1) { w.lift += gap * Math.min(1, dt * 1.5); w.dirty = true; } else w.lift = w.target;
      if (w.still ? w.dirty : w.visible) draw(w);
      w.dirty = Math.abs(w.target - w.lift) > 0.1;
      busy = busy || w.dirty || !w.still;
    }
    if (busy && !document.hidden) raf = requestAnimationFrame(frame);
  }

  function kick() {
    if (raf || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  document.addEventListener("visibilitychange", () => { last = performance.now(); kick(); });

  function mount(el) {
    if (el.dataset.aeInit) return;
    el.dataset.aeInit = "1";
    const id = "aetv" + uid++;
    el.insertAdjacentHTML("beforeend",
      `<svg viewBox="0 0 1920 1080" preserveAspectRatio="none" aria-hidden="true"><defs>
        <linearGradient id="${id}s" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1920" y2="0">${SPECTRUM.map((n, i) => `<stop offset="${i / 8}" style="stop-color:var(--ae-spectrum-${n})"/>`).join("")}</linearGradient>
        <linearGradient id="${id}n"><stop offset="0" style="stop-color:var(--ae-tv-wave-navy-a)"/><stop offset="1" style="stop-color:var(--ae-tv-wave-navy-b)"/></linearGradient>
        <linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="-500" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <filter id="${id}f"><feGaussianBlur stdDeviation="6"/></filter></defs>
        ${R.map((r, k) => `<path fill="url(#${id}${r.gradient})" opacity="${r.opacity}"${k === 2 ? ` filter="url(#${id}f)"` : ""}/>`).join("")}
        <path fill="none" stroke="url(#${id}g)" stroke-width="3" stroke-linecap="round"/></svg>`);
    const svg = el.lastElementChild, target = +el.dataset.aeTvLift || 0;
    const w = { el, paths: $$("path", svg), gloss: svg.querySelector(`[id="${id}g"]`), lift: target, target, dirty: true, visible: true, still: reduced || el.dataset.aeTvWaves === "static" };
    if (window.IntersectionObserver) new IntersectionObserver(([e]) => { w.visible = e.isIntersecting; kick(); }).observe(el);
    waves.push(w);
    kick();
  }

  // Positive lifts the ribbons, negative sinks them; the change eases in.
  function lift(el, n) {
    const w = waves.find(x => x.el === el);
    if (w) { w.target = n; w.dirty = true; kick(); }
  }

  const SEL = "[data-ae-tv-focus]", DIRS = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down" };
  const zoneMemory = new WeakMap();
  let cur = null, scope = document;

  const isBack = e => ["Escape", "Backspace", "GoBack", "BrowserBack"].includes(e.key) || e.keyCode === 461 || e.keyCode === 10009;
  const focusable = () => (scope.isConnected ? $$(SEL, scope) : (scope = document, $$(SEL))).filter(e => e.getClientRects().length && !e.closest("[inert]"));

  function scrollIntoScrollAncestors(el) {
    for (let c = el.closest("[data-ae-tv-scroll]"); c; c = c.parentElement && c.parentElement.closest("[data-ae-tv-scroll]")) {
      const r = c.getBoundingClientRect(), a = el.getBoundingClientRect(), k = r.width / c.offsetWidth || 1, p = 16 * k;
      const snap = c.dataset.aeTvSnap && el.closest(c.dataset.aeTvSnap);
      const dx = a.left < r.left + p ? a.left - r.left - p : a.right > r.right - p ? a.right - r.right + p : 0;
      const dy = snap ? snap.getBoundingClientRect().top - r.top - parseFloat(getComputedStyle(c).paddingTop) * k
        : a.top < r.top + p ? a.top - r.top - p : a.bottom > r.bottom - p ? a.bottom - r.bottom + p : 0;
      if (dx || dy) c.scrollBy({ left: dx / k, top: dy / k });
    }
  }

  function set(el) {
    if (!el) return;
    if (cur && cur !== el) cur.classList.remove("is-focused");
    cur = el;
    el.classList.add("is-focused");
    const zone = el.closest("[data-ae-tv-zone]");
    if (zone) zoneMemory.set(zone, el);
    scrollIntoScrollAncestors(el);
    el.dispatchEvent(new CustomEvent("ae-tv:focus", { bubbles: true }));
  }

  // Re-picks a focus target when the current one was removed or hidden by a redraw.
  function refresh() {
    const list = focusable();
    if (!list.length && cur) { cur.classList.remove("is-focused"); cur = null; }
    else if (!cur || !list.includes(cur)) set(list.find(e => e.hasAttribute("data-ae-tv-autofocus")) || list[0]);
  }

  // Confines focus to root (a drawer, a details screen). Returns a function that restores the previous scope and focus.
  function trap(root) {
    const prev = { scope, cur };
    scope = root;
    const list = focusable();
    set(list.find(e => e.hasAttribute("data-ae-tv-autofocus")) || list[0]);
    return () => { scope = prev.scope; prev.cur && prev.cur.isConnected ? set(prev.cur) : refresh(); };
  }

  function zoneRestoreTarget(best) {
    const zone = best.closest("[data-ae-tv-zone]"), memo = zone && zone !== cur.closest("[data-ae-tv-zone]") && zoneMemory.get(zone);
    return memo && memo.isConnected && focusable().includes(memo) ? memo : best;
  }

  function navigate(dir) {
    if (!cur || !cur.isConnected) return refresh();
    if (!cur.dispatchEvent(new CustomEvent("ae-tv:move", { bubbles: true, cancelable: true, detail: { dir } }))) return;
    const horiz = dir === "left" || dir === "right", sign = dir === "left" || dir === "up" ? -1 : 1;
    const a = cur.getBoundingClientRect(), mid = r => horiz ? [r.left + r.width / 2, r.top + r.height / 2] : [r.top + r.height / 2, r.left + r.width / 2];
    const [am, ac] = mid(a);
    let best = null, bestScore = Infinity;
    for (const pass of [true, false]) {
      for (const e of focusable()) {
        if (e === cur) continue;
        const b = e.getBoundingClientRect(), [bm, bc] = mid(b);
        if ((bm - am) * sign <= 0) continue;
        const overlap = horiz ? b.top < a.bottom && b.bottom > a.top : b.left < a.right && b.right > a.left;
        if (pass && !overlap) continue;
        const gap = Math.max(0, horiz ? (sign > 0 ? b.left - a.right : a.left - b.right) : (sign > 0 ? b.top - a.bottom : a.top - b.bottom));
        const score = gap + Math.abs(bc - ac) * (pass ? 1 : 2);
        if (score < bestScore) { best = e; bestScore = score; }
      }
      if (best) break;
    }
    if (!best) return;
    set(zoneRestoreTarget(best));
  }

  document.addEventListener("keydown", e => {
    if (!e.key || e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable || !focusable().length) return;
    const back = isBack(e);
    const menu = ["ContextMenu", "m", "M"].includes(e.key);
    if (!DIRS[e.key] && e.key !== "Enter" && !back && !menu) return;
    e.preventDefault();
    if (DIRS[e.key]) navigate(DIRS[e.key]);
    else if (e.key === "Enter") cur?.isConnected ? cur.click() : refresh();
    else (cur || document).dispatchEvent(new CustomEvent(back ? "ae-tv:back" : "ae-tv:menu", { bubbles: true, cancelable: true }));
  });

  // After ms without a key calls sleep(); the next key only calls wake(e), unless wake returns false.
  function idle(ms, { sleep, wake }) {
    let asleep = false, timer;
    const arm = () => { clearTimeout(timer); timer = setTimeout(go, ms); };
    const go = () => { if (sleep() === false) arm(); else { clearTimeout(timer); asleep = true; } };
    addEventListener("keydown", e => {
      if (asleep) { asleep = false; if (wake(e) !== false) { e.preventDefault(); e.stopImmediatePropagation(); } }
      arm();
    }, true);
    arm();
    return { arm, sleep: go };
  }

  let toastTimer;
  function toast(msg) {
    const el = document.querySelector(".ae-tv-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-open");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-open"), 1800);
  }

  const hints = list => {
    const host = document.querySelector(".ae-tv-hints");
    if (host) host.innerHTML = list.map(([k, t]) => `<span class="ae-tv-hint"><span class="ae-tv-key">${k}</span>${t}</span>`).join("");
  };

  const PALETTE = [["#1B2550", "#FF2D8A"], ["#0E3B43", "#FFE000"], ["#2A1340", "#00C8FF"], ["#3B1A0E", "#3EE05A"], ["#14281C", "#FF9A00"], ["#1F2937", "#C21CF0"], ["#331414", "#FFE000"], ["#102A3B", "#FF5A2D"]];
  // Placeholder artwork for examples and docs; products use real images.
  function art(seed, w = 320, h = 180) {
    const [a, b] = PALETTE[seed % 8], m = Math.min(w, h);
    return `<svg class="ae-tv-art" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="${w}" height="${h}" fill="${a}"/>
      <circle cx="${w * (0.3 + (seed * 7 % 40) / 100)}" cy="${h * (0.35 + (seed * 11 % 25) / 100)}" r="${m * (0.22 + (seed % 5) / 30)}" fill="${b}" opacity=".85"/>
      <path d="M0 ${h * 0.78} L${w * 0.35} ${h * (0.6 + (seed % 3) / 20)} L${w * 0.7} ${h * 0.74} L${w} ${h * 0.62} V${h} H0Z" fill="#0B0D17" opacity=".55"/>
      <circle cx="${w * (0.75 - (seed * 5 % 30) / 100)}" cy="${h * 0.22}" r="${m * 0.06}" fill="#F8FAFC" opacity=".8"/></svg>`;
  }

  // A bare lang="en" (or none) formats as British English; set a regional lang to override.
  const lang = () => (!document.documentElement.lang || document.documentElement.lang === "en" ? "en-GB" : document.documentElement.lang);
  const clock = () => $$("[data-ae-tv-clock]").forEach(e => { e.textContent = new Date().toLocaleTimeString(lang(), { hour: "2-digit", minute: "2-digit" }); });
  let clockTimer;

  const init = () => {
    $$("[data-ae-tv-fit]").forEach(stage);
    $$("[data-ae-tv-waves]").forEach(mount);
    clock();
    if (!clockTimer) clockTimer = setInterval(clock, 10000);
    if (focusable().length) refresh();
  };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();

  window.AETV = { stage, waves: mount, lift, focus: { set, refresh, trap, get current() { return cur; } }, idle, isBack, toast, hints, art };
})();
