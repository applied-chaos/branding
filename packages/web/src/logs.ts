import type { AeHandle } from "@applied-entropy/core";
import {
  AE_LOG_LEVELS,
  formatLogTimestamp,
  isAeBuildStatus,
  isAeLogLevel,
  isScrolledNearBottom,
  matchesLogEntry,
  normalizeLogQuery,
  shouldAutoExpandBuildStep,
  splitHighlightSegments,
  type AeAuditEntry,
  type AeBuildLine,
  type AeBuildStatus,
  type AeBuildStep,
  type AeLogEntry,
  type AeLogLevel,
} from "@applied-entropy/core/logs";

function queryMatchingElements(root: ParentNode, selector: string): HTMLElement[] {
  const results: HTMLElement[] = [];
  if (root instanceof HTMLElement && root.matches(selector)) {
    results.push(root);
  }
  for (const el of root.querySelectorAll<HTMLElement>(selector)) {
    results.push(el);
  }
  return results;
}

export type { AeAuditEntry, AeBuildLine, AeBuildStatus, AeBuildStep, AeLogEntry, AeLogLevel };

export type AeLogsInitHandle = AeHandle;

export interface AeLogViewerOptions {
  maxLines?: number;
  emptyText?: string;
  follow?: boolean;
  wrap?: boolean;
  liveIntervalMs?: number;
}

export interface AeLogViewerState {
  levels: AeLogLevel[];
  query: string;
  follow: boolean;
  wrap: boolean;
  totalCount: number;
  matchCount: number;
}

export interface AeLogViewerHandle extends AeHandle<AeLogViewerOptions> {
  append: (entry: AeLogEntry) => void;
  setQuery: (query: string) => void;
  setLevels: (levels: Iterable<AeLogLevel>) => void;
  setFollow: (on: boolean) => void;
  setWrap: (on: boolean) => void;
  getState: () => AeLogViewerState;
}

export interface AeBuildLogOptions {
  autoExpandFailed?: boolean;
}

export interface AeBuildLogHandle extends AeHandle<AeBuildLogOptions> {
  expandAll: () => void;
  collapseAll: () => void;
  expandFailed: () => void;
}

export interface AeAuditLogOptions {
  emptyText?: string;
}

export interface AeAuditLogHandle extends AeHandle<AeAuditLogOptions> {
  filter: (category?: string, query?: string) => void;
}

const DEFAULT_MAX_LINES = 500;
const DEFAULT_LOG_EMPTY_TEXT = "No lines match the current filters.";
const DEFAULT_AUDIT_EMPTY_TEXT = "No audit entries match the current filters.";

const activeLogViewers = new WeakMap<HTMLElement, AeLogViewerHandle>();
const activeBuildLogs = new WeakMap<HTMLElement, AeBuildLogHandle>();
const activeAuditLogs = new WeakMap<HTMLElement, AeAuditLogHandle>();

function renderHighlightedText(target: HTMLElement, rawText: string, query: string): void {
  const segments = splitHighlightSegments(rawText, query);
  const nodes: Array<string | Node> = [];
  const doc = target.ownerDocument;
  for (const segment of segments) {
    if (segment.match) {
      const mark = doc.createElement("mark");
      mark.textContent = segment.text;
      nodes.push(mark);
    } else if (segment.text.length > 0) {
      nodes.push(segment.text);
    }
  }
  target.replaceChildren(...nodes);
}

function createLineElement(doc: Document, entry: AeLogEntry, lineNumber: number): HTMLDivElement {
  const line = doc.createElement("div");
  line.className = "ae-log-viewer__line";
  line.dataset.level = entry.level;
  line.dataset.n = String(entry.lineNumber ?? lineNumber);

  const time = doc.createElement("span");
  time.className = "ae-log-viewer__time";
  time.textContent = entry.timestamp ?? formatLogTimestamp(new Date());

  const level = doc.createElement("span");
  level.className = "ae-log-viewer__level";
  level.textContent = entry.level;

  const src = doc.createElement("span");
  src.className = "ae-log-viewer__src";
  src.textContent = entry.source ?? "";

  const msg = doc.createElement("span");
  msg.className = "ae-log-viewer__msg";
  msg.textContent = entry.message;

  line.append(time, level, src, msg);
  return line;
}

export function createLogViewer(
  element: HTMLElement,
  options: AeLogViewerOptions = {},
): AeLogViewerHandle {
  const existing = activeLogViewers.get(element);
  if (existing) {
    existing.update(options);
    return existing;
  }

  let current: AeLogViewerOptions = { ...options };
  const controller = new AbortController();
  const body = element.querySelector<HTMLElement>(".ae-log-viewer__body");
  const search = element.querySelector<HTMLInputElement>("[data-ae-log-search]");
  const countEl = element.querySelector<HTMLElement>("[data-ae-log-count]");
  const pill = element.querySelector<HTMLButtonElement>("[data-ae-log-new]");
  const wrapBtn = element.querySelector<HTMLButtonElement>("[data-ae-log-wrap]");
  const followBtn = element.querySelector<HTMLButtonElement>("[data-ae-log-follow]");
  const chips = Array.from(element.querySelectorAll<HTMLButtonElement>("[data-ae-log-level]"));

  const hasChips = chips.length > 0;
  const activeLevels = new Set<AeLogLevel>();
  if (hasChips) {
    for (const chip of chips) {
      const level = chip.dataset.aeLogLevel;
      if (isAeLogLevel(level) && chip.getAttribute("aria-pressed") !== "false") {
        activeLevels.add(level);
      }
    }
  } else {
    for (const level of AE_LOG_LEVELS) {
      activeLevels.add(level);
    }
  }

  let query = normalizeLogQuery(search?.value ?? "");
  let lineCounter = body ? body.querySelectorAll(".ae-log-viewer__line").length : 0;
  let follow =
    current.follow ?? (followBtn ? followBtn.getAttribute("aria-pressed") !== "false" : true);
  let wrap = current.wrap ?? element.dataset.wrap === "true";
  let totalCount = lineCounter;
  let matchCount = lineCounter;
  let emptyEl: HTMLDivElement | null = null;
  let liveTimer: ReturnType<typeof setInterval> | null = null;
  let destroyed = false;

  const getLines = (): HTMLElement[] =>
    body ? Array.from(body.querySelectorAll<HTMLElement>(".ae-log-viewer__line")) : [];

  const scrollToEnd = (): void => {
    if (body) {
      body.scrollTop = body.scrollHeight;
    }
  };

  const syncChips = (): void => {
    for (const chip of chips) {
      const level = chip.dataset.aeLogLevel;
      if (isAeLogLevel(level)) {
        chip.setAttribute("aria-pressed", String(activeLevels.has(level)));
      }
    }
  };

  const setWrap = (on: boolean): void => {
    wrap = on;
    element.dataset.wrap = String(on);
    wrapBtn?.setAttribute("aria-pressed", String(on));
  };

  const setFollow = (on: boolean): void => {
    follow = on;
    followBtn?.setAttribute("aria-pressed", String(on));
    if (on) {
      scrollToEnd();
      if (pill) {
        pill.hidden = true;
      }
    }
  };

  const syncEmpty = (): void => {
    if (!body) {
      return;
    }
    const emptyText = current.emptyText ?? DEFAULT_LOG_EMPTY_TEXT;
    if (matchCount === 0 && totalCount > 0) {
      if (!emptyEl) {
        emptyEl = body.ownerDocument.createElement("div");
        emptyEl.className = "ae-log-viewer__empty";
        body.append(emptyEl);
      }
      emptyEl.textContent = emptyText;
    } else if (emptyEl) {
      emptyEl.remove();
      emptyEl = null;
    }
  };

  const syncCount = (): void => {
    if (countEl) {
      countEl.textContent = `${matchCount} / ${totalCount}`;
    }
  };

  const filterLine = (line: HTMLElement): boolean => {
    const msg = line.querySelector<HTMLElement>(".ae-log-viewer__msg");
    if (!msg) {
      return false;
    }
    const raw = (msg.dataset.aeRaw ??= msg.textContent ?? "");
    const rawLevel = line.dataset.level;
    const level: AeLogLevel = isAeLogLevel(rawLevel) ? rawLevel : "info";
    const source = line.querySelector<HTMLElement>(".ae-log-viewer__src")?.textContent ?? "";
    const matched = matchesLogEntry(
      { level, source, message: raw },
      { levels: hasChips ? activeLevels : null, query },
    );
    line.hidden = !matched;
    renderHighlightedText(msg, raw, matched ? query : "");
    return matched;
  };

  const applyFilter = (): void => {
    const lines = getLines();
    totalCount = lines.length;
    let hits = 0;
    for (const line of lines) {
      if (filterLine(line)) {
        hits += 1;
      }
    }
    matchCount = hits;
    syncEmpty();
    syncCount();
    if (follow) {
      scrollToEnd();
    }
  };

  const appendLineNode = (line: HTMLElement): void => {
    if (!body) {
      return;
    }
    emptyEl?.remove();
    emptyEl = null;
    body.append(line);

    const maxLines = current.maxLines ?? DEFAULT_MAX_LINES;
    let lines = getLines();
    while (lines.length > maxLines) {
      lines[0]?.remove();
      lines = getLines();
    }

    const hit = filterLine(line);
    const updatedLines = getLines();
    totalCount = updatedLines.length;
    matchCount = updatedLines.filter((item) => !item.hidden).length;
    syncEmpty();
    syncCount();

    if (follow) {
      scrollToEnd();
    } else if (pill && hit) {
      pill.hidden = false;
    }
  };

  const append = (entry: AeLogEntry): void => {
    if (destroyed || !body) {
      return;
    }
    lineCounter += 1;
    const line = createLineElement(body.ownerDocument, entry, lineCounter);
    appendLineNode(line);
  };

  element.addEventListener(
    "click",
    (event) => {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }
      const chip = target.closest<HTMLButtonElement>("[data-ae-log-level]");
      if (chip && element.contains(chip)) {
        const level = chip.dataset.aeLogLevel;
        if (isAeLogLevel(level)) {
          if (activeLevels.has(level)) {
            activeLevels.delete(level);
          } else {
            activeLevels.add(level);
          }
          syncChips();
          applyFilter();
        }
        return;
      }
      if (target.closest("[data-ae-log-wrap]")) {
        setWrap(!wrap);
        return;
      }
      if (target.closest("[data-ae-log-follow]")) {
        setFollow(!follow);
        return;
      }
      if (target.closest("[data-ae-log-new]")) {
        setFollow(true);
      }
    },
    { signal: controller.signal },
  );

  search?.addEventListener(
    "input",
    () => {
      query = normalizeLogQuery(search.value);
      applyFilter();
    },
    { signal: controller.signal },
  );

  body?.addEventListener(
    "scroll",
    () => {
      const nearBottom = isScrolledNearBottom(body.scrollHeight, body.scrollTop, body.clientHeight);
      if (follow && !nearBottom) {
        setFollow(false);
      } else if (!follow && nearBottom) {
        setFollow(true);
      }
    },
    { passive: true, signal: controller.signal },
  );

  const stopLiveFeed = (): void => {
    if (liveTimer !== null) {
      clearInterval(liveTimer);
      liveTimer = null;
    }
  };

  const startLiveFeed = (): void => {
    stopLiveFeed();
    const feed = element.querySelector<HTMLTemplateElement>("template[data-ae-log-feed]");
    const intervalMs = current.liveIntervalMs ?? Number(element.dataset.aeLogLive ?? 0);
    if (!feed || !Number.isFinite(intervalMs) || intervalMs <= 0) {
      return;
    }
    const templates = Array.from(feed.content.children).filter(
      (node): node is HTMLElement => node instanceof HTMLElement,
    );
    if (templates.length === 0) {
      return;
    }
    let cursor = 0;
    liveTimer = setInterval(() => {
      if (destroyed || !element.isConnected) {
        stopLiveFeed();
        return;
      }
      if (typeof document !== "undefined" && document.hidden) {
        return;
      }
      const sourceRow = templates[cursor % templates.length];
      cursor += 1;
      if (!sourceRow) {
        return;
      }
      const row = sourceRow.cloneNode(true) as HTMLElement;
      lineCounter += 1;
      row.dataset.n = String(lineCounter);
      const timeEl = row.querySelector<HTMLElement>(".ae-log-viewer__time");
      if (timeEl) {
        timeEl.textContent = formatLogTimestamp(new Date());
      }
      appendLineNode(row);
    }, intervalMs);
  };

  setWrap(wrap);
  syncChips();
  applyFilter();
  setFollow(follow);
  startLiveFeed();

  const handle: AeLogViewerHandle = {
    append,
    setQuery(nextQuery: string) {
      query = normalizeLogQuery(nextQuery);
      if (search && search.value !== nextQuery) {
        search.value = nextQuery;
      }
      applyFilter();
    },
    setLevels(levels: Iterable<AeLogLevel>) {
      activeLevels.clear();
      for (const level of levels) {
        if (isAeLogLevel(level)) {
          activeLevels.add(level);
        }
      }
      syncChips();
      applyFilter();
    },
    setFollow,
    setWrap,
    getState(): AeLogViewerState {
      return {
        levels: AE_LOG_LEVELS.filter((level) => activeLevels.has(level)),
        query,
        follow,
        wrap,
        totalCount,
        matchCount,
      };
    },
    update(nextOptions?: Partial<AeLogViewerOptions>) {
      if (nextOptions) {
        current = { ...current, ...nextOptions };
        if (nextOptions.wrap !== undefined) {
          setWrap(nextOptions.wrap);
        }
        if (nextOptions.follow !== undefined) {
          setFollow(nextOptions.follow);
        }
        if (nextOptions.liveIntervalMs !== undefined) {
          startLiveFeed();
        }
      }
      applyFilter();
    },
    destroy() {
      if (destroyed) {
        return;
      }
      destroyed = true;
      stopLiveFeed();
      controller.abort();
      activeLogViewers.delete(element);
    },
  };

  activeLogViewers.set(element, handle);
  return handle;
}

export function createBuildLog(
  element: HTMLElement,
  options: AeBuildLogOptions = {},
): AeBuildLogHandle {
  const existing = activeBuildLogs.get(element);
  if (existing) {
    existing.update(options);
    return existing;
  }

  let current: AeBuildLogOptions = { ...options };
  const controller = new AbortController();
  let destroyed = false;

  const getSteps = (): HTMLDetailsElement[] =>
    Array.from(element.querySelectorAll<HTMLDetailsElement>(".ae-build-log__step"));

  const shouldAutoExpand = (): boolean => {
    if (current.autoExpandFailed !== undefined) {
      return current.autoExpandFailed;
    }
    return element.dataset.aeAutoExpandFailed !== "false";
  };

  const expandAll = (): void => {
    for (const step of getSteps()) {
      step.open = true;
    }
  };

  const collapseAll = (): void => {
    for (const step of getSteps()) {
      step.open = false;
    }
  };

  const expandFailed = (): void => {
    for (const step of getSteps()) {
      const rawStatus = step.dataset.status;
      if (isAeBuildStatus(rawStatus) && shouldAutoExpandBuildStep({ status: rawStatus }, true)) {
        step.open = true;
      }
    }
  };

  if (shouldAutoExpand()) {
    expandFailed();
  }

  element.addEventListener(
    "click",
    (event) => {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }
      if (target.closest("[data-ae-build-expand-all]")) {
        expandAll();
      } else if (target.closest("[data-ae-build-collapse-all]")) {
        collapseAll();
      } else if (target.closest("[data-ae-build-expand-failed]")) {
        expandFailed();
      }
    },
    { signal: controller.signal },
  );

  const handle: AeBuildLogHandle = {
    expandAll,
    collapseAll,
    expandFailed,
    update(nextOptions?: Partial<AeBuildLogOptions>) {
      if (nextOptions) {
        current = { ...current, ...nextOptions };
      }
      if (shouldAutoExpand()) {
        expandFailed();
      }
    },
    destroy() {
      if (destroyed) {
        return;
      }
      destroyed = true;
      controller.abort();
      activeBuildLogs.delete(element);
    },
  };

  activeBuildLogs.set(element, handle);
  return handle;
}

export function createAuditLog(
  element: HTMLElement,
  options: AeAuditLogOptions = {},
): AeAuditLogHandle {
  const existing = activeAuditLogs.get(element);
  if (existing) {
    existing.update(options);
    return existing;
  }

  let current: AeAuditLogOptions = { ...options };
  const controller = new AbortController();
  const categorySelect = element.querySelector<HTMLSelectElement>("[data-ae-audit-category]");
  const searchInput = element.querySelector<HTMLInputElement>("[data-ae-audit-search]");
  const tbody = element.querySelector<HTMLTableSectionElement>("tbody");
  let emptyRow: HTMLTableRowElement | null = null;
  let destroyed = false;

  const getRows = (): HTMLTableRowElement[] =>
    tbody
      ? Array.from(tbody.querySelectorAll<HTMLTableRowElement>("tr:not(.ae-audit-log__empty-row)"))
      : [];

  const applyFilter = (categoryOverride?: string, queryOverride?: string): void => {
    if (!tbody) {
      return;
    }
    const category = (categoryOverride ?? categorySelect?.value ?? "").trim().toLowerCase();
    const useCategory = category.length > 0 && category !== "all";
    const query = normalizeLogQuery(queryOverride ?? searchInput?.value ?? "");

    const rows = getRows();
    let visible = 0;

    for (const row of rows) {
      const rowCategory = (row.dataset.category ?? "").trim().toLowerCase();
      const categoryMatch = !useCategory || rowCategory === category;
      const textMatch = !query || (row.textContent ?? "").toLowerCase().includes(query);
      const hit = categoryMatch && textMatch;
      row.hidden = !hit;
      if (hit) {
        visible += 1;
      }
    }

    if (visible === 0 && rows.length > 0) {
      if (!emptyRow) {
        const doc = tbody.ownerDocument;
        const colCount = element.querySelectorAll("thead th").length || 1;
        emptyRow = doc.createElement("tr");
        emptyRow.className = "ae-audit-log__empty-row";
        const cell = doc.createElement("td");
        cell.className = "ae-audit-log__empty";
        cell.colSpan = colCount;
        emptyRow.append(cell);
        tbody.append(emptyRow);
      }
      const cell = emptyRow.querySelector("td");
      if (cell) {
        cell.textContent = current.emptyText ?? DEFAULT_AUDIT_EMPTY_TEXT;
      }
    } else if (emptyRow) {
      emptyRow.remove();
      emptyRow = null;
    }
  };

  categorySelect?.addEventListener("change", () => applyFilter(), { signal: controller.signal });
  searchInput?.addEventListener("input", () => applyFilter(), { signal: controller.signal });

  applyFilter();

  const handle: AeAuditLogHandle = {
    filter(category?: string, query?: string) {
      if (category !== undefined && categorySelect) {
        categorySelect.value = category;
      }
      if (query !== undefined && searchInput) {
        searchInput.value = query;
      }
      applyFilter(category, query);
    },
    update(nextOptions?: Partial<AeAuditLogOptions>) {
      if (nextOptions) {
        current = { ...current, ...nextOptions };
      }
      applyFilter();
    },
    destroy() {
      if (destroyed) {
        return;
      }
      destroyed = true;
      controller.abort();
      activeAuditLogs.delete(element);
    },
  };

  activeAuditLogs.set(element, handle);
  return handle;
}

export function initLogs(root: ParentNode = document): AeLogsInitHandle {
  const handles = new Set<AeHandle>();

  function scan(): void {
    for (const el of queryMatchingElements(root, "[data-ae-log-viewer]")) {
      handles.add(createLogViewer(el));
    }
    for (const el of queryMatchingElements(root, "[data-ae-build-log]")) {
      handles.add(createBuildLog(el));
    }
    for (const el of queryMatchingElements(root, "[data-ae-audit-log]")) {
      handles.add(createAuditLog(el));
    }
  }

  scan();

  let destroyed = false;
  return {
    update() {
      if (destroyed) {
        return;
      }
      scan();
      for (const handle of handles) {
        handle.update();
      }
    },
    destroy() {
      if (destroyed) {
        return;
      }
      destroyed = true;
      for (const handle of handles) {
        handle.destroy();
      }
      handles.clear();
    },
  };
}
