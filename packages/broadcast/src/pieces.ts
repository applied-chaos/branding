import type {
  BroadcastEventData,
  BroadcastLowerThird,
  BroadcastPieceName,
  BroadcastScheduleItem,
} from "./types.js";

export interface PieceRenderContext {
  variant: string;
  opts: Record<string, unknown>;
  now: Date;
  data: BroadcastEventData;
  lowerThird?: BroadcastLowerThird;
  asset(name: string): string;
}

export interface PieceDefinition {
  variants: string;
  bg(ctx: { variant: string }): "ink" | "overlay";
  waveLift(ctx: { variant: string; flag: <T>(key: string, fallback: T) => T }): number | null;
  backdrop?(ctx: { variant: string }): string;
  html(ctx: PieceRenderContext): string;
}

const ROMAN_NUMERALS: readonly (readonly [number, string])[] = [
  [1000, "M"],
  [900, "CM"],
  [500, "D"],
  [400, "CD"],
  [100, "C"],
  [90, "XC"],
  [50, "L"],
  [40, "XL"],
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"],
];

export function escapeHtml(value: unknown): string {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      case "'":
        return "&#39;";
      default:
        return ch;
    }
  });
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

export function formatRomanYear(year: number): string {
  let remaining = year;
  let result = "";
  for (const [value, symbol] of ROMAN_NUMERALS) {
    while (remaining >= value) {
      result += symbol;
      remaining -= value;
    }
  }
  return result;
}

export function findRunningIndex(items: readonly BroadcastScheduleItem[], now: Date): number {
  for (let i = items.length - 1; i >= 0; i--) {
    if (new Date(items[i]!.start) <= now) {
      return i;
    }
  }
  return -1;
}

export function findUpNext(
  items: readonly BroadcastScheduleItem[],
  now: Date,
): BroadcastScheduleItem | undefined {
  return items.find((item) => new Date(item.start) > now);
}

function readFlag<T>(opts: Record<string, unknown>, key: string, fallback: T): T {
  return (opts[key] as T | undefined) ?? fallback;
}

function renderHeader(
  title: string | undefined,
  showClock: boolean,
  asset: (name: string) => string,
): string {
  return (
    `<div class="ae-bc-header"><img src="${asset("mark-small-reversed.svg")}" alt="">${escapeHtml(title)}</div>` +
    (showClock ? `<div class="ae-bc-clock" data-ae-bc-clock></div>` : "")
  );
}

function renderCountdown(): string {
  return (
    `<div class="ae-bc-countdown ae-bc-rise">` +
    `<div class="ae-bc-countdown__label" data-ae-bc-countdown-label>Starting in</div>` +
    `<div class="ae-bc-countdown__time" data-ae-bc-countdown></div></div>`
  );
}

function renderError(title: string, detail: string): string {
  return `<div class="ae-bc-error" role="alert"><strong>${escapeHtml(title)}</strong>${escapeHtml(detail)}</div>`;
}

function renderNextLine(nextItem: BroadcastScheduleItem | undefined): string {
  if (!nextItem) {
    return "";
  }
  return `<p class="ae-bc-next ae-bc-rise"><span class="ae-bc-muted ae-bc-tab">Up next at ${formatTime(new Date(nextItem.start))}</span><b>${escapeHtml(nextItem.title)}</b></p>`;
}

export const BROADCAST_PIECES: Record<BroadcastPieceName, PieceDefinition> = {
  title: {
    variants: "abc",
    bg: () => "ink",
    waveLift: ({ variant, flag }) =>
      variant === "c"
        ? null
        : variant === "a"
          ? flag("countdown", true)
            ? -150
            : 0
          : flag("countdown", true)
            ? -60
            : 180,
    html: ({ variant, opts, data, asset }) => {
      const event = data.event ?? { title: "" };
      const hasCountdown = readFlag(opts, "countdown", true) && Boolean(event.start);
      const cd = hasCountdown ? renderCountdown() : "";
      const cls = `ae-bc-title ae-bc-title--${variant}${cd ? " has-countdown" : ""}`;
      if (variant === "a") {
        return `<div class="${cls}"><img class="ae-bc-lockup ae-bc-rise" src="${asset("lockup-stacked-dark.svg")}" alt="Applied Entropy"><div class="ae-bc-rise"><h1 class="ae-bc-display">${escapeHtml(event.title)}</h1><p class="ae-bc-sub">${escapeHtml(event.subtitle)}</p></div>${cd}</div>`;
      }
      if (variant === "b") {
        return `<div class="${cls}"><img class="ae-bc-mark" src="${asset("mark-reversed.svg")}" alt="Applied Entropy"><h1 class="ae-bc-display ae-bc-rise">${escapeHtml(event.title)}</h1><p class="ae-bc-sub ae-bc-rise">${escapeHtml(event.subtitle)}</p>${cd}</div>`;
      }
      return `<div class="${cls}"><img class="ae-bc-mark ae-bc-rise" src="${asset("mark-reversed.svg")}" alt="Applied Entropy"><h1 class="ae-bc-display ae-bc-rise">${escapeHtml(event.title)}</h1><div class="ae-bc-draw"></div><p class="ae-bc-sub ae-bc-rise">${escapeHtml(event.subtitle)}</p>${cd}</div>`;
    },
  },

  schedule: {
    variants: "ab",
    bg: () => "ink",
    waveLift: ({ flag }) => (flag("waves", true) ? -140 : null),
    html: ({ variant, opts, data, now, asset }) => {
      const items = data.schedule ?? [];
      const running = findRunningIndex(items, now);
      const head = renderHeader(data.event?.title, readFlag(opts, "clock", true), asset);
      const stateClass = (idx: number): string =>
        idx < running ? "is-past" : idx === running ? "is-now" : "";

      if (variant === "a") {
        const from = Math.max(0, running - 1);
        const rows = items
          .slice(from, from + 7)
          .map((item, offset) => {
            const idx = from + offset;
            const sub =
              idx < running || !item.subtitle
                ? ""
                : `<div class="ae-bc-row__sub">${escapeHtml(item.subtitle)}</div>`;
            return `<div class="ae-bc-row ${stateClass(idx)}"><div class="ae-bc-row__time">${formatTime(new Date(item.start))}</div><div><div class="ae-bc-row__title">${escapeHtml(item.title)}</div>${sub}</div></div>`;
          })
          .join("");
        return `${head}<h1 class="ae-bc-display ae-bc-schedule-heading ae-bc-rise">${escapeHtml(data.scheduleTitle || "Today")}</h1><div class="ae-bc-rows ae-bc-rise">${rows}</div>`;
      }

      const activeIdx = Math.max(running, 0);
      const current = items[activeIdx];
      const next = items[activeIdx + 1];
      if (!current) {
        return head;
      }
      const from = Math.max(0, activeIdx - 2);
      const dayItems = items
        .slice(from, from + 9)
        .map(
          (item, offset) =>
            `<div class="ae-bc-day__item ${stateClass(from + offset)}"><span>${formatTime(new Date(item.start))}</span><span>${escapeHtml(item.title)}</span></div>`,
        )
        .join("");

      return (
        head +
        `<div class="ae-bc-now ae-bc-rise"><h1 class="ae-bc-display">${escapeHtml(current.title)}</h1>` +
        `<p class="ae-bc-now__range">${formatTime(new Date(current.start))}${next ? ` to ${formatTime(new Date(next.start))}` : ""}</p>` +
        `${current.subtitle ? `<p class="ae-bc-sub">${escapeHtml(current.subtitle)}</p>` : ""}</div>` +
        `<div class="ae-bc-day ae-bc-rise">${dayItems}</div>`
      );
    },
  },

  holding: {
    variants: "abc",
    bg: ({ variant }) => (variant === "c" ? "ink" : "overlay"),
    waveLift: ({ variant }) => (variant === "a" ? -240 : variant === "c" ? 0 : null),
    backdrop: ({ variant }) =>
      variant === "a"
        ? `<div class="ae-bc-window ae-bc-window--hole"></div>`
        : variant === "b"
          ? `<div class="ae-bc-scrim-t"></div><div class="ae-bc-scrim-b"></div>`
          : "",
    html: ({ variant, opts, data, now, asset }) => {
      const nextItem = readFlag(opts, "next", true)
        ? findUpNext(data.schedule ?? [], now)
        : undefined;
      const message = data.holding?.message || "We'll be right back";
      const head = renderHeader(data.event?.title, readFlag(opts, "clock", true), asset);
      if (variant === "a") {
        return (
          head +
          (nextItem
            ? `<div class="ae-bc-aside ae-bc-rise"><div class="ae-bc-aside__label">Up next at ${formatTime(new Date(nextItem.start))}</div><div class="ae-bc-aside__title">${escapeHtml(nextItem.title)}</div></div>`
            : "")
        );
      }
      return `${head}<div class="ae-bc-message ae-bc-message--${variant}"><h1 class="ae-bc-display ae-bc-rise">${escapeHtml(message)}</h1>${renderNextLine(nextItem)}</div>`;
    },
  },

  "lower-third": {
    variants: "ab",
    bg: () => "overlay",
    waveLift: () => null,
    html: ({ variant, data, lowerThird }) => {
      const lt = lowerThird ?? { ids: [], title: "", subtitle: "", side: "left", shown: false };
      const people: Array<{ title?: string; subtitle?: string; missing?: string }> = lt.title
        ? [{ title: lt.title, subtitle: lt.subtitle }]
        : lt.ids.map((id) => data.people?.[id] ?? { missing: id });
      const missing = people.find((person) => person.missing);
      if (people.length === 0 || missing) {
        return renderError(
          missing ? `No person "${missing.missing}" in the event data` : "No lower third chosen",
          "Pick people or type a name in the Lower third panel.",
        );
      }
      const items = people
        .map(
          (person) =>
            `<div class="ae-bc-lt__item"><div class="ae-bc-lt__title">${escapeHtml(person.title)}</div>${person.subtitle ? `<div class="ae-bc-lt__sub">${escapeHtml(person.subtitle)}</div>` : ""}</div>`,
        )
        .join("");
      return `<div class="ae-bc-lt ae-bc-lt--${variant} ae-bc-lt--${lt.side}">${items}</div>`;
    },
  },

  credits: {
    variants: "ab",
    bg: () => "ink",
    waveLift: ({ flag }) => (flag("waves", true) ? -140 : null),
    html: ({ variant, data, now, asset }) => {
      const credits = data.credits ?? {};
      const roll = credits.roll ?? [];
      const body =
        variant === "a"
          ? roll
              .map(
                (group) =>
                  `<h2>${escapeHtml(group.role)}</h2>${(group.names ?? []).map((n) => `<div class="ae-bc-roll__name">${escapeHtml(n)}</div>`).join("")}`,
              )
              .join("")
          : roll
              .map(
                (group) =>
                  `<div class="ae-bc-roll__group"><h2>${escapeHtml(group.role)}</h2><div>${(group.names ?? []).map((n) => `<div class="ae-bc-roll__name">${escapeHtml(n)}</div>`).join("")}</div></div>`,
              )
              .join("");

      return (
        `<div class="ae-bc-roll ae-bc-roll--${variant}" data-ae-bc-roll><div class="ae-bc-roll__lead"></div>${body}` +
        `<div class="ae-bc-roll__end" data-ae-bc-roll-end><img src="${asset("lockup-stacked-dark.svg")}" alt="Applied Entropy">` +
        `<p>${escapeHtml(credits.end || "Thanks for watching")}</p>` +
        `<p class="ae-bc-copyright">© Applied Entropy ${formatRomanYear(now.getFullYear())}</p></div></div>`
      );
    },
  },
};
