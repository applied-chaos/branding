export type TvHintItem = readonly [keyCap: string, label: string];

interface AeWindowGlobal {
  AE?: {
    lang?: () => string;
  };
}

const PALETTE: readonly (readonly [string, string])[] = [
  ["#1B2550", "#FF2D8A"],
  ["#0E3B43", "#FFE000"],
  ["#2A1340", "#00C8FF"],
  ["#3B1A0E", "#3EE05A"],
  ["#14281C", "#FF9A00"],
  ["#1F2937", "#C21CF0"],
  ["#331414", "#FFE000"],
  ["#102A3B", "#FF5A2D"],
];

let toastTimer: ReturnType<typeof setTimeout> | undefined;

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function toast(message: string, root: ParentNode = document): void {
  const el = root.querySelector<HTMLElement>(".ae-tv-toast");
  if (!el) {
    return;
  }
  el.textContent = message;
  el.classList.add("is-open");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("is-open"), 1800);
}

export function hints(list: readonly TvHintItem[], root: ParentNode = document): void {
  const host = root.querySelector<HTMLElement>(".ae-tv-hints");
  if (!host) {
    return;
  }
  host.innerHTML = list
    .map(
      ([keyCap, label]) =>
        `<span class="ae-tv-hint"><span class="ae-tv-key">${escapeHtml(keyCap)}</span>${escapeHtml(label)}</span>`,
    )
    .join("");
}

export function art(seed: number, width = 320, height = 180): string {
  const pair = PALETTE[((seed % PALETTE.length) + PALETTE.length) % PALETTE.length]!;
  const [bg, accent] = pair;
  const minDim = Math.min(width, height);
  return (
    `<svg class="ae-tv-art" viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">` +
    `<rect width="${width}" height="${height}" fill="${bg}"/>` +
    `<circle cx="${width * (0.3 + ((seed * 7) % 40) / 100)}" cy="${height * (0.35 + ((seed * 11) % 25) / 100)}" r="${minDim * (0.22 + (seed % 5) / 30)}" fill="${accent}" opacity=".85"/>` +
    `<path d="M0 ${height * 0.78} L${width * 0.35} ${height * (0.6 + (seed % 3) / 20)} L${width * 0.7} ${height * 0.74} L${width} ${height * 0.62} V${height} H0Z" fill="#0B0D17" opacity=".55"/>` +
    `<circle cx="${width * (0.75 - ((seed * 5) % 30) / 100)}" cy="${height * 0.22}" r="${minDim * 0.06}" fill="#F8FAFC" opacity=".8"/></svg>`
  );
}

function getLang(): string {
  const aeGlobal = (globalThis as AeWindowGlobal).AE;
  return aeGlobal?.lang?.() ?? (document.documentElement.lang || "en-GB");
}

export function startClock(root: ParentNode = document): () => void {
  const update = (): void => {
    const formatted = new Date().toLocaleTimeString(getLang(), {
      hour: "2-digit",
      minute: "2-digit",
    });
    root.querySelectorAll<HTMLElement>("[data-ae-tv-clock]").forEach((el) => {
      el.textContent = formatted;
    });
  };
  update();
  const timer = setInterval(update, 10000);
  return () => clearInterval(timer);
}
