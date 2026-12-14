/* Applied Entropy broadcast graphics, run as NodeCG graphics. Needs js/ae-tv.js (stage scaling, waves). Exposes window.AEBC.
   Markup: <body data-ae-bc="title|schedule|holding|lower-third|credits"> holding .ae-bc-viewport > .ae-bc-stage[data-ae-tv-fit].
   Content comes from the replicants event, lowerThird and rehearsal; variant and options from layout[name]. */
(() => {
  const ROOT = new URL("..", document.currentScript.src);
  const asset = name => new URL("assets/" + name, ROOT).href;
  const NAME = document.body.dataset.aeBc;
  const replicants = { event: nodecg.Replicant("event"), lowerThird: nodecg.Replicant("lowerThird"), rehearsal: nodecg.Replicant("rehearsal"), layout: nodecg.Replicant("layout") };
  let opts = {}, variant = "a";
  const flag = (k, d) => opts[k] ?? d;
  let offset = 0;
  const now = () => new Date(Date.now() + offset);

  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const hhmm = d => d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const at = s => new Date(s);
  const roman = n => [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]]
    .reduce((out, [v, s]) => { while (n >= v) { out += s; n -= v; } return out; }, "");

  const header = (title, clock = flag("clock", true)) =>
    `<div class="ae-bc-header"><img src="${asset("mark-small-reversed.svg")}" alt="">${esc(title)}</div>${clock ? `<div class="ae-bc-clock" data-ae-bc-clock></div>` : ""}`;
  const countdown = () => `<div class="ae-bc-countdown ae-bc-rise"><div class="ae-bc-countdown__label" data-ae-bc-countdown-label>Starting in</div><div class="ae-bc-countdown__time" data-ae-bc-countdown></div></div>`;

  const runningIndex = items => items.findLastIndex(s => at(s.start) <= now());
  const upNext = items => items.find(s => at(s.start) > now());
  const nextLine = n => n ? `<p class="ae-bc-next ae-bc-rise"><span class="ae-bc-muted ae-bc-tab">Up next at ${hhmm(at(n.start))}</span><b>${esc(n.title)}</b></p>` : "";

  const PIECES = {
    title: {
      variants: "abc",
      bg: () => "ink",
      waveLift: () => variant === "c" ? null : variant === "a" ? (flag("countdown", true) ? -150 : 0) : (flag("countdown", true) ? -60 : 180),
      html: d => {
        const e = d.event || {}, cd = hasCountdown() ? countdown() : "";
        const cls = `ae-bc-title ae-bc-title--${variant}${cd ? " has-countdown" : ""}`;
        if (variant === "a") return `<div class="${cls}"><img class="ae-bc-lockup ae-bc-rise" src="${asset("lockup-stacked-dark.svg")}" alt="Applied Entropy"><div class="ae-bc-rise"><h1 class="ae-bc-display">${esc(e.title)}</h1><p class="ae-bc-sub">${esc(e.subtitle)}</p></div>${cd}</div>`;
        if (variant === "b") return `<div class="${cls}"><img class="ae-bc-mark" src="${asset("mark-reversed.svg")}" alt="Applied Entropy"><h1 class="ae-bc-display ae-bc-rise">${esc(e.title)}</h1><p class="ae-bc-sub ae-bc-rise">${esc(e.subtitle)}</p>${cd}</div>`;
        return `<div class="${cls}"><img class="ae-bc-mark ae-bc-rise" src="${asset("mark-reversed.svg")}" alt="Applied Entropy"><h1 class="ae-bc-display ae-bc-rise">${esc(e.title)}</h1><div class="ae-bc-draw"></div><p class="ae-bc-sub ae-bc-rise">${esc(e.subtitle)}</p>${cd}</div>`;
      },
    },

    schedule: {
      variants: "ab",
      bg: () => "ink",
      waveLift: () => flag("waves", true) ? -140 : null,
      html: d => {
        const items = d.schedule || [], i = runningIndex(items), head = header(d.event?.title);
        const state = k => k < i ? "is-past" : k === i ? "is-now" : "";
        if (variant === "a") {
          const from = Math.max(0, i - 1);
          return head + `<h1 class="ae-bc-display ae-bc-schedule-heading ae-bc-rise">${esc(d.scheduleTitle || "Today")}</h1><div class="ae-bc-rows ae-bc-rise">${items.slice(from, from + 7).map((s, n) => {
            const k = from + n;
            return `<div class="ae-bc-row ${state(k)}"><div class="ae-bc-row__time">${hhmm(at(s.start))}</div><div><div class="ae-bc-row__title">${esc(s.title)}</div>${k < i || !s.subtitle ? "" : `<div class="ae-bc-row__sub">${esc(s.subtitle)}</div>`}</div></div>`;
          }).join("")}</div>`;
        }
        const k = Math.max(i, 0), n = items[k], nx = items[k + 1], from = Math.max(0, k - 2);
        if (!n) return head;
        return head + `<div class="ae-bc-now ae-bc-rise"><h1 class="ae-bc-display">${esc(n.title)}</h1><p class="ae-bc-now__range">${hhmm(at(n.start))}${nx ? ` to ${hhmm(at(nx.start))}` : ""}</p>${n.subtitle ? `<p class="ae-bc-sub">${esc(n.subtitle)}</p>` : ""}</div>
          <div class="ae-bc-day ae-bc-rise">${items.slice(from, from + 9).map((s, m) => `<div class="ae-bc-day__item ${state(from + m)}"><span>${hhmm(at(s.start))}</span><span>${esc(s.title)}</span></div>`).join("")}</div>`;
      },
    },

    holding: {
      variants: "abc",
      bg: () => variant === "c" ? "ink" : "overlay",
      waveLift: () => variant === "a" ? -240 : variant === "c" ? 0 : null,
      backdrop: () => variant === "a" ? `<div class="ae-bc-window ae-bc-window--hole"></div>` : variant === "b" ? `<div class="ae-bc-scrim-t"></div><div class="ae-bc-scrim-b"></div>` : "",
      html: d => {
        const n = flag("next", true) ? upNext(d.schedule || []) : null, msg = d.holding?.message || "We'll be right back";
        const head = header(d.event?.title);
        if (variant === "a") return head + (n ? `<div class="ae-bc-aside ae-bc-rise"><div class="ae-bc-aside__label">Up next at ${hhmm(at(n.start))}</div><div class="ae-bc-aside__title">${esc(n.title)}</div></div>` : "");
        return head + `<div class="ae-bc-message ae-bc-message--${variant}"><h1 class="ae-bc-display ae-bc-rise">${esc(msg)}</h1>${nextLine(n)}</div>`;
      },
    },

    "lower-third": {
      variants: "ab",
      bg: () => "overlay",
      waveLift: () => null,
      html: d => {
        const lt = replicants.lowerThird.value;
        const people = lt.title ? [{ title: lt.title, subtitle: lt.subtitle }] : lt.ids.map(id => d.people?.[id] || { missing: id });
        const missing = people.find(p => p.missing);
        if (!people.length || missing) return error(missing ? `No person "${missing.missing}" in the event data` : "No lower third chosen", "Pick people or type a name in the Lower third panel.");
        return `<div class="ae-bc-lt ae-bc-lt--${variant} ae-bc-lt--${lt.side}">${people.map(p =>
          `<div class="ae-bc-lt__item"><div class="ae-bc-lt__title">${esc(p.title)}</div>${p.subtitle ? `<div class="ae-bc-lt__sub">${esc(p.subtitle)}</div>` : ""}</div>`).join("")}</div>`;
      },
    },

    credits: {
      variants: "ab",
      bg: () => "ink",
      waveLift: () => flag("waves", true) ? -140 : null,
      html: d => {
        const c = d.credits || {}, roll = c.roll || [];
        const body = variant === "a"
          ? roll.map(g => `<h2>${esc(g.role)}</h2>${(g.names || []).map(n => `<div class="ae-bc-roll__name">${esc(n)}</div>`).join("")}`).join("")
          : roll.map(g => `<div class="ae-bc-roll__group"><h2>${esc(g.role)}</h2><div>${(g.names || []).map(n => `<div class="ae-bc-roll__name">${esc(n)}</div>`).join("")}</div></div>`).join("");
        return `<div class="ae-bc-roll ae-bc-roll--${variant}" data-ae-bc-roll><div class="ae-bc-roll__lead"></div>${body}
          <div class="ae-bc-roll__end" data-ae-bc-roll-end><img src="${asset("lockup-stacked-dark.svg")}" alt="Applied Entropy"><p>${esc(c.end || "Thanks for watching")}</p><p class="ae-bc-copyright">© Applied Entropy ${roman(now().getFullYear())}</p></div></div>`;
      },
    },
  };

  const piece = PIECES[NAME];
  const stage = document.querySelector(".ae-bc-stage");
  let data = null, backdrop, waves, content, rollRaf = 0;
  const redrawOnDataChange = piece !== PIECES["lower-third"] && piece !== PIECES.credits;

  function hasCountdown() { return flag("countdown", true) && !!data?.event?.start; }
  function error(title, detail) { return `<div class="ae-bc-error" role="alert"><strong>${esc(title)}</strong>${esc(detail)}</div>`; }

  function tick() {
    const t = now();
    stage.querySelectorAll("[data-ae-bc-clock]").forEach(e => {
      e.innerHTML = hhmm(t) + (flag("seconds", false) ? `<small>${String(t.getSeconds()).padStart(2, "0")}</small>` : "");
    });
    const cd = stage.querySelector("[data-ae-bc-countdown]");
    if (!cd) return;
    const left = Math.max(0, Math.ceil((at(data.event.start) - t) / 1000));
    const h = Math.floor(left / 3600), m = Math.floor(left % 3600 / 60), s = String(left % 60).padStart(2, "0");
    cd.textContent = left ? (h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`) : "";
    stage.querySelector("[data-ae-bc-countdown-label]").textContent = left ? "Starting in" : "Starting now";
  }

  function render() {
    content.innerHTML = data ? piece.html(data) : "";
    tick();
  }


  function roll() {
    cancelAnimationFrame(rollRaf);
    const el = stage.querySelector("[data-ae-bc-roll]"), end = stage.querySelector("[data-ae-bc-roll-end]");
    if (!el) return;
    const speed = flag("speed", 60);
    let y = 0, last = performance.now();
    const step = t => {
      const stop = end.offsetTop + (end.offsetHeight - 300) / 2 - 540;
      y = Math.min(stop, y + (t - last) / 1000 * speed);
      last = t;
      el.style.transform = `translateY(${-y}px)`;
      if (y < stop) rollRaf = requestAnimationFrame(step);
    };
    rollRaf = requestAnimationFrame(step);
  }

  function show() {
    render();
    stage.classList.remove("ae-bc-in");
    void stage.offsetWidth;
    stage.classList.add("ae-bc-in");
    roll();
  }

  function hide() {
    stage.classList.remove("ae-bc-in");
    cancelAnimationFrame(rollRaf);
  }

  function applyLayout(v) {
    opts = v?.[NAME] ?? {};
    variant = piece.variants.includes(opts.variant) ? opts.variant : "a";
    stage.classList.toggle("ae-bc-stage--overlay", piece.bg() === "overlay");
    backdrop.innerHTML = piece.backdrop?.() ?? "";
    const lift = piece.waveLift();
    waves.style.display = lift === null ? "none" : "";
    if (lift !== null) window.AETV.lift(waves, lift);
  }

  function boot() {
    if (!piece || !stage) return;
    backdrop = document.createElement("div");
    backdrop.style.display = "contents";
    waves = document.createElement("div");
    waves.className = "ae-tv-waves";
    content = document.createElement("div");
    content.className = "ae-bc-content";
    stage.append(backdrop, waves, content);
    applyLayout(replicants.layout.value);
    waves.dataset.aeTvLift = piece.waveLift() ?? 0;
    window.AETV.waves(waves);
    setInterval(tick, 1000);
    replicants.layout.on("change", (v, old) => {
      if (!old) return;
      applyLayout(v);
      stage.classList.contains("ae-bc-in") ? show() : render();
    });
    replicants.event.on("change", v => { data = v; if (redrawOnDataChange) render(); });
    replicants.rehearsal.on("change", v => { offset = v ? Date.parse(v) - Date.now() : 0; if (redrawOnDataChange) render(); });
    if (piece === PIECES["lower-third"]) replicants.lowerThird.on("change", (v, old) => { if (old) v.shown ? show() : hide(); });
    nodecg.listenFor("show", name => name === NAME && show());
    nodecg.listenFor("hide", name => name === NAME && hide());

    if (window.obsstudio) addEventListener("obsSourceVisibleChanged", e => e.detail.visible ? show() : hide());
    else addEventListener("keydown", e => { if (e.code === "Space") { e.preventDefault(); stage.classList.contains("ae-bc-in") ? hide() : show(); } });
    piece === PIECES["lower-third"] && !replicants.lowerThird.value.shown ? render() : show();
  }

  const ready = new Promise(res => document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", res) : res());
  Promise.all([ready, NodeCG.waitForReplicants(...Object.values(replicants))]).then(boot);
  window.AEBC = { show, hide };
})();
