import "@applied-entropy/styles/all.css";
import "@applied-entropy/styles/charts";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { assertAccessible, mountFixture } from "../../../tooling/test-helpers/index.js";
import { createStackbarGroup, init } from "../src/index.js";

const cleanups: Array<() => void> = [];

beforeEach(() => {
  document.documentElement.dataset.theme = "light";
});

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  delete document.documentElement.dataset.theme;
});

const VMS = ["forgejo", "docker-1", "dns"];

function bar(name: string, unit: string, total: number, values: number[]): string {
  const used = values.reduce((a, b) => a + b, 0);
  const segs = values
    .map(
      (v, i) =>
        `<span role="img" aria-label="${VMS[i]} · ${v} ${unit} · ${Math.round((v / total) * 100)}% of ${total}" data-key="${VMS[i]}" data-s="${i + 1}" style="--ae-stackbar-w: ${v}"></span>`,
    )
    .join("");
  return `<li data-bar="${name}"><span>${name}</span><span class="ae-stackbar" role="group" aria-label="${name} ${used} of ${total}" style="--ae-stackbar-total: ${total}">${segs}</span><span class="ae-stackbars__value">${used} / ${total}</span></li>`;
}

function mountGroup(vcpu = [2, 8, 3]): HTMLElement {
  const fixture = mountFixture(`
    <main style="width:480px">
      <section class="ae-card" data-ae-stackbar-group aria-label="Cluster a">
        <ul class="ae-stackbars">
          ${bar("vCPU", "vCPU", 24, vcpu)}
          ${bar("Memory", "GiB", 64, [4, 16, 2])}
          ${bar("Storage", "GiB", 1000, [232, 300, 40])}
        </ul>
      </section>
    </main>
  `);
  cleanups.push(fixture.cleanup);
  const handle = init(fixture.root);
  cleanups.push(() => handle.destroy());
  return fixture.root.querySelector<HTMLElement>("[data-ae-stackbar-group]")!;
}

const barEl = (group: HTMLElement, name: string): HTMLElement =>
  group.querySelector<HTMLElement>(`[data-bar="${name}"] .ae-stackbar`)!;
const seg = (group: HTMLElement, name: string, key: string): HTMLElement =>
  barEl(group, name).querySelector<HTMLElement>(`[data-key="${key}"]`)!;

describe("Native Helpers: Stackbar", () => {
  it("sizes segments against --ae-stackbar-total and shows the free remainder as track", () => {
    const group = mountGroup();
    const track = barEl(group, "vCPU");
    const box = track.getBoundingClientRect();
    expect(seg(group, "vCPU", "forgejo").getBoundingClientRect().width).toBeCloseTo(
      (box.width * 2) / 24,
      0,
    );
    expect(seg(group, "vCPU", "docker-1").getBoundingClientRect().width).toBeCloseTo(
      (box.width * 8) / 24,
      0,
    );
    const lastRight = seg(group, "vCPU", "dns").getBoundingClientRect().right;
    expect(box.right - lastRight).toBeGreaterThan(box.width * 0.4);
    expect(getComputedStyle(track).backgroundColor).toBe("color(srgb 0.937255 0.945098 0.956863)");
    expect(track.hasAttribute("data-over")).toBe(false);
  });

  it("fills the bar and hatches past a capacity tick when over capacity", () => {
    const group = mountGroup([20, 8, 2]);
    const track = barEl(group, "vCPU");
    expect(track.hasAttribute("data-over")).toBe(true);
    expect(track.style.getPropertyValue("--ae-stackbar-cap")).toBe("80%");
    const box = track.getBoundingClientRect();
    expect(seg(group, "vCPU", "dns").getBoundingClientRect().right).toBeCloseTo(box.right, 0);
    const hatch = getComputedStyle(track, "::after");
    expect(hatch.backgroundImage).toContain("repeating-linear-gradient");
    expect(parseFloat(hatch.left)).toBeCloseTo(box.width * 0.8, 0);
    expect(getComputedStyle(track, "::before").height).toBe("18px");
  });

  it("links highlight across every bar in the group and shows one tooltip", async () => {
    const group = mountGroup();
    const events: Array<string | null> = [];
    group.addEventListener("ae:stackbar-highlight", (event) =>
      events.push((event as CustomEvent<{ key: string | null }>).detail.key),
    );
    await userEvent.hover(seg(group, "Memory", "forgejo"));
    for (const name of ["vCPU", "Memory", "Storage"]) {
      await expect.poll(() => getComputedStyle(seg(group, name, "docker-1")).opacity).toBe("0.25");
      expect(getComputedStyle(seg(group, name, "forgejo")).opacity).toBe("1");
    }
    const tips = group.querySelectorAll<HTMLElement>(".ae-stackbar__tooltip");
    expect(tips).toHaveLength(1);
    expect(tips[0]!.hasAttribute("data-open")).toBe(true);
    expect(tips[0]!.textContent).toBe("forgejo · 4 GiB · 6% of 64");
    expect(events).toEqual(["forgejo"]);
    await userEvent.unhover(group);
    await expect.poll(() => getComputedStyle(seg(group, "vCPU", "docker-1")).opacity).toBe("1");
    expect(events).toEqual(["forgejo", null]);
  });

  it("gives each bar one tab stop and roves segments with arrow keys; Escape clears", async () => {
    const group = mountGroup();
    for (const name of ["vCPU", "Memory", "Storage"]) {
      expect(barEl(group, name).querySelectorAll('[tabindex="0"]')).toHaveLength(1);
    }
    seg(group, "vCPU", "forgejo").focus();
    await userEvent.keyboard("{ArrowRight}");
    const docker = seg(group, "vCPU", "docker-1");
    expect(document.activeElement).toBe(docker);
    expect(docker.tabIndex).toBe(0);
    expect(seg(group, "vCPU", "forgejo").tabIndex).toBe(-1);
    expect(seg(group, "Storage", "docker-1").hasAttribute("data-highlighted")).toBe(true);
    const tip = group.querySelector(".ae-stackbar__tooltip")!;
    expect(tip.textContent).toBe("docker-1 · 8 vCPU · 33% of 24");
    const outline = getComputedStyle(docker);
    expect(outline.outlineStyle).toBe("solid");
    expect(outline.outlineColor).toBe("rgb(8, 145, 178)");
    await userEvent.keyboard("{End}");
    expect(document.activeElement).toBe(seg(group, "vCPU", "dns"));
    await userEvent.keyboard("{Escape}");
    expect(group.querySelectorAll("[data-highlight]")).toHaveLength(0);
    expect(tip.hasAttribute("data-open")).toBe(false);
  });

  it("highlights by key through createStackbarGroup(el).highlight", () => {
    const group = mountGroup();
    const handle = createStackbarGroup(group);
    handle.highlight(["dns"]);
    expect(group.querySelectorAll("[data-highlight]")).toHaveLength(3);
    expect(group.querySelectorAll("[data-highlighted]")).toHaveLength(3);
    handle.highlight(null);
    expect(group.querySelectorAll("[data-highlighted]")).toHaveLength(0);
  });

  it("colours from AE tokens in dark theme and passes axe-core in light and dark", async () => {
    const group = mountGroup([20, 8, 2]);
    await assertAccessible(group);
    document.documentElement.dataset.theme = "dark";
    expect(getComputedStyle(barEl(group, "vCPU")).backgroundColor).toBe(
      "color(srgb 0.054902 0.0627451 0.0980392)",
    );
    expect(getComputedStyle(seg(group, "vCPU", "docker-1")).backgroundColor).toBe(
      "rgb(194, 28, 240)",
    );
    await assertAccessible(group);
  });

  it("keeps the original weight-only markup filling the bar", async () => {
    const fixture = mountFixture(`
      <ul class="ae-stackbars" style="width:400px">
        <li><span>Hall A</span>
          <span class="ae-stackbar" role="img" aria-label="Hall A: Steam 40, Epic 60">
            <span data-s="1" style="--ae-stackbar-w: 40"></span><span data-s="2" style="--ae-stackbar-w: 60"></span>
          </span>
          <span class="ae-stackbars__value">100</span></li>
      </ul>`);
    cleanups.push(fixture.cleanup);
    const track = fixture.root.querySelector<HTMLElement>(".ae-stackbar")!;
    const [a, b] = [...track.children].map((el) => el.getBoundingClientRect());
    const box = track.getBoundingClientRect();
    expect(a!.width).toBeCloseTo((box.width - 2) * 0.4, 0);
    expect(b!.right).toBeCloseTo(box.right, 0);
    expect(getComputedStyle(track).backgroundColor).toBe("color(srgb 0 0 0 / 0)");
    expect(box.height).toBe(12);
    await assertAccessible(fixture.root);
  });
  it("puts the bar under its label and value in .ae-stackbars--stacked", () => {
    const fixture = mountFixture(`
      <ul class="ae-stackbars ae-stackbars--stacked" style="width: 320px">
        <li><span>vCPU</span><span class="ae-stackbar" role="img" aria-label="vCPU"><span data-s="1" style="--ae-stackbar-w: 2"></span></span><span class="ae-stackbars__value">2 / 24</span></li>
      </ul>
    `);
    cleanups.push(fixture.cleanup);
    const li = fixture.root.querySelector("li")!;
    const bar = li.querySelector<HTMLElement>(".ae-stackbar")!.getBoundingClientRect();
    const label = li.firstElementChild!.getBoundingClientRect();
    expect(bar.top).toBeGreaterThanOrEqual(label.bottom - 1);
    expect(bar.width).toBeCloseTo(li.getBoundingClientRect().width, 0);
  });
});
