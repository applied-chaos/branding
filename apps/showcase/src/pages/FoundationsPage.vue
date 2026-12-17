<script setup lang="ts">
import { AE_ICON_NAMES, type AeIconName } from "@applied-entropy/core";
import { useTheme } from "@applied-entropy/vue";
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { copyText } from "../lib/clipboard.js";

const { theme } = useTheme();

const semanticTokens = [
  "bg",
  "fg",
  "muted",
  "border",
  "border-strong",
  "panel",
  "panel-sunken",
  "hover",
  "selected",
  "overlay",
  "accent",
  "accent-fg",
  "link",
  "focus",
  "success",
  "warning",
  "danger",
  "info",
] as const;

const primitiveTokens = [
  "ink",
  "slate",
  "neutral",
  "surface",
  "canvas",
  "fg-on-ink",
  "cyan",
  "cyan-bright",
  "cyan-deep",
  "cyan-light",
] as const;

const spectrumTokens = [
  "spectrum-violet",
  "spectrum-pink",
  "spectrum-red",
  "spectrum-orange",
  "spectrum-yellow",
  "spectrum-green",
  "spectrum-sky",
  "spectrum-blue",
  "spectrum-purple",
] as const;

const seriesTokens = [
  "cat-1",
  "cat-2",
  "cat-3",
  "cat-4",
  "cat-5",
  "cat-6",
  "cat-7",
  "cat-8",
] as const;

const spaceIndices = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

const allTrackedTokens = [
  ...semanticTokens,
  ...primitiveTokens,
  ...spectrumTokens,
  ...seriesTokens,
  ...spaceIndices.map((i) => `space-${i}`),
];

const computedTokens = ref<Record<string, string>>({});

function readComputedTokens(): void {
  if (typeof document === "undefined") {
    return;
  }
  const styles = getComputedStyle(document.documentElement);
  const next: Record<string, string> = {};
  for (const name of allTrackedTokens) {
    next[name] = styles.getPropertyValue(`--ae-${name}`).trim();
  }
  computedTokens.value = next;
}

onMounted(() => {
  readComputedTokens();
});

watch(theme, () => {
  readComputedTokens();
});

const iconQuery = ref("");
const copyFormat = ref<"html" | "class" | "name">("html");
const copiedIcon = ref<AeIconName | null>(null);
const copyStatusMessage = ref("");
let copyTimer: ReturnType<typeof setTimeout> | null = null;

const filteredIcons = computed<readonly AeIconName[]>(() => {
  const q = iconQuery.value.trim().toLowerCase();
  if (!q) {
    return AE_ICON_NAMES;
  }
  return AE_ICON_NAMES.filter((name) => name.includes(q));
});

function formatIconCopy(name: AeIconName): string {
  if (copyFormat.value === "name") {
    return name;
  }
  if (copyFormat.value === "class") {
    return `ae-i ae-i-${name}`;
  }
  return `<i class="ae-i ae-i-${name}" aria-hidden="true"></i>`;
}

async function handleIconCopy(name: AeIconName): Promise<void> {
  const payload = formatIconCopy(name);
  await copyText(payload);
  copiedIcon.value = name;
  copyStatusMessage.value = `Copied ${payload}`;
  if (copyTimer !== null) {
    clearTimeout(copyTimer);
  }
  copyTimer = setTimeout(() => {
    copiedIcon.value = null;
  }, 1800);
}

function clearIconSearch(): void {
  iconQuery.value = "";
}

onBeforeUnmount(() => {
  if (copyTimer !== null) {
    clearTimeout(copyTimer);
  }
});

const shapeMotionRows = [
  { token: "--ae-radius-xs", value: "4px", use: "Small indicators and inner highlights" },
  { token: "--ae-radius-sm", value: "6px", use: "Inline code, kbd, small hover fills" },
  { token: "--ae-radius-control", value: "6px", use: "Buttons, inputs, menu items" },
  { token: "--ae-radius-card", value: "10px", use: "Cards, alerts, menus, code blocks" },
  { token: "--ae-radius-modal", value: "12px", use: "Modals and dialogs" },
  { token: "--ae-radius-tile", value: "16px", use: "Brand tiles that stage a logo or asset" },
  { token: "--ae-radius-pill", value: "999px", use: "Badges, tags, avatars, switches, progress" },
  { token: "--ae-control-sm / md / lg", value: "30 / 36 / 44px", use: "Control heights" },
  {
    token: "--ae-shadow-control / --ae-highlight",
    value: "1px soft / inset top",
    use: "Subtle control finish on buttons and inputs",
  },
  { token: "--ae-ring", value: "3px cyan, 25%", use: "Focus ring on inputs" },
  {
    token: "--ae-shadow-overlay",
    value: "Soft, offset",
    use: "Floating layers only: menus, popovers, modals, drawers, toasts",
  },
  { token: "--ae-ease", value: "cubic-bezier(0.22, 1, 0.36, 1)", use: "All transitions" },
  {
    token: "--ae-duration-fast / --ae-duration",
    value: "120 / 200ms",
    use: "Hover / state changes",
  },
];
</script>

<template>
  <div class="ae-container sc-page-wrap">
    <header class="sc-page-intro">
      <h1>Foundations</h1>
      <p class="ae-lead">
        Layered tokens, self-hosted Red Hat typography, spacing, shape, motion, and Tabler CSS-mask
        icons shipped by <code>@applied-entropy/styles</code> and typed by
        <code>@applied-entropy/core</code>.
      </p>
      <pre tabindex="0"><code>import "@applied-entropy/styles/all.css";
import { AE_ICON_NAMES } from "@applied-entropy/core";
import { init } from "@applied-entropy/web";
import { useTheme } from "@applied-entropy/vue";</code></pre>
    </header>

    <section id="colour" class="sc-section" aria-labelledby="f-colour">
      <h2 id="f-colour">Colour</h2>
      <p>
        Semantic tokens switch automatically between light and dark themes (currently showing
        <strong>{{ theme }}</strong> theme values). Use semantic tokens inside components and
        primitives only when a fixed brand tone is needed.
      </p>

      <h3>Semantic tokens</h3>
      <div class="sc-swatches">
        <div v-for="name in semanticTokens" :key="name" class="sc-swatch" :data-token-swatch="name">
          <i
            class="sc-swatch__chip"
            :style="{ background: `var(--ae-${name})` }"
            aria-hidden="true"
          />
          <div class="sc-swatch__meta">
            <strong>{{ name }}</strong>
            <code>--ae-{{ name }}</code>
            <div>
              <code>{{ computedTokens[name] }}</code>
            </div>
          </div>
        </div>
      </div>

      <h3>Primitives</h3>
      <div class="sc-swatches">
        <div
          v-for="name in primitiveTokens"
          :key="name"
          class="sc-swatch"
          :data-token-swatch="name"
        >
          <i
            class="sc-swatch__chip"
            :style="{ background: `var(--ae-${name})` }"
            aria-hidden="true"
          />
          <div class="sc-swatch__meta">
            <strong>{{ name }}</strong>
            <code>--ae-{{ name }}</code>
            <div>
              <code>{{ computedTokens[name] }}</code>
            </div>
          </div>
        </div>
      </div>

      <h3>Spectrum</h3>
      <div class="ae-spectrum-bar" role="presentation" style="margin-top: var(--ae-space-3)" />
      <p class="ae-muted" style="margin-top: var(--ae-space-2); font-size: var(--ae-text-small)">
        As a gradient: the flask, brand artwork and the 3px <code>.ae-spectrum-rule</code> across
        the top of an app or site only. Never behind text, never inside a component.
      </p>
      <div class="sc-swatches">
        <div v-for="name in spectrumTokens" :key="name" class="sc-swatch" :data-token-swatch="name">
          <i
            class="sc-swatch__chip"
            :style="{ background: `var(--ae-${name})` }"
            aria-hidden="true"
          />
          <div class="sc-swatch__meta">
            <strong>{{ name.replace("spectrum-", "") }}</strong>
            <code>--ae-{{ name }}</code>
            <div>
              <code>{{ computedTokens[name] }}</code>
            </div>
          </div>
        </div>
      </div>

      <h3>Series colours</h3>
      <p>
        Charts, legends and calendar categories use the spectrum hues one at a time in this order so
        neighbouring series stay distinct under colour blindness.
      </p>
      <div class="sc-swatches">
        <div v-for="name in seriesTokens" :key="name" class="sc-swatch" :data-token-swatch="name">
          <i
            class="sc-swatch__chip"
            :style="{ background: `var(--ae-${name})` }"
            aria-hidden="true"
          />
          <div class="sc-swatch__meta">
            <strong>{{ name }}</strong>
            <code>--ae-{{ name }}</code>
            <div>
              <code>{{ computedTokens[name] }}</code>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="typography" class="sc-section" aria-labelledby="f-type">
      <h2 id="f-type">Typography</h2>
      <p>
        Self-hosted variable <code>.woff2</code> Red Hat Display, Text, and Mono with metric-matched
        local fallbacks. Only <code>.ae-prose</code> caps reading measure at <code>70ch</code>.
      </p>

      <div class="sc-specimen-list" style="margin-top: var(--ae-space-5)">
        <div class="sc-specimen">
          <div class="sc-specimen__label">
            <span>Display · <code>--ae-text-display</code></span>
          </div>
          <p
            style="
              margin: 0;
              font: var(--ae-weight-display) var(--ae-text-display) / 0.95 var(--ae-font-display);
              letter-spacing: -0.03em;
            "
          >
            Applied Entropy
          </p>
        </div>

        <div class="sc-specimen">
          <div class="sc-specimen__label">
            <span>Headline · <code>--ae-text-headline</code></span>
          </div>
          <p
            style="
              margin: 0;
              font: var(--ae-weight-display) var(--ae-text-headline) / 1.05 var(--ae-font-display);
              letter-spacing: -0.025em;
            "
          >
            Making something useful out of chaos
          </p>
        </div>

        <div class="sc-specimen">
          <div class="sc-specimen__label">
            <span>Page title · <code>--ae-text-page</code> (28px)</span>
          </div>
          <p
            style="
              margin: 0;
              font: var(--ae-weight-display) var(--ae-text-page) / 1.1 var(--ae-font-display);
            "
          >
            Cache nodes
          </p>
        </div>

        <div class="sc-specimen">
          <div class="sc-specimen__label">
            <span>Heading · <code>--ae-text-heading</code> (24px)</span>
          </div>
          <p
            style="
              margin: 0;
              font: var(--ae-weight-display) var(--ae-text-heading) / 1.2 var(--ae-font-display);
            "
          >
            Sign in to aperture
          </p>
        </div>

        <div class="sc-specimen">
          <div class="sc-specimen__label">
            <span>Title · <code>--ae-text-title</code> (20px)</span>
          </div>
          <p
            style="
              margin: 0;
              font: var(--ae-weight-display) var(--ae-text-title) / 1.3 var(--ae-font-display);
            "
          >
            Caching game downloads for LAN parties
          </p>
        </div>

        <div class="sc-specimen">
          <div class="sc-specimen__label">
            <span>Stat · <code>--ae-text-stat</code> (30px)</span>
          </div>
          <p
            class="ae-tabular"
            style="
              margin: 0;
              font: var(--ae-weight-display) var(--ae-text-stat) / 1 var(--ae-font-display);
            "
          >
            98.4%
          </p>
        </div>

        <div class="sc-specimen">
          <div class="sc-specimen__label">
            <span>Lead · <code>.ae-lead</code> (19px)</span>
          </div>
          <p class="ae-lead" style="margin: 0">
            We build things, break things, and sometimes talk about it.
          </p>
        </div>

        <div class="sc-specimen">
          <div class="sc-specimen__label">
            <span>Body · <code>--ae-text-body</code> (17px)</span>
          </div>
          <p style="margin: 0">
            lancache sits on your LAN and caches game downloads from Steam, Epic and friends, so the
            second person to download a 90GB game gets it at local network speed.
          </p>
        </div>

        <div class="sc-specimen">
          <div class="sc-specimen__label">
            <span>UI · <code>--ae-text-ui</code> (15px)</span>
          </div>
          <p style="margin: 0; font-size: var(--ae-text-ui)">
            Menus, tables, sidebars and dense application chrome.
          </p>
        </div>

        <div class="sc-specimen">
          <div class="sc-specimen__label">
            <span>Caption · <code>--ae-text-caption</code> (13px)</span>
          </div>
          <p class="ae-muted" style="margin: 0; font-size: var(--ae-text-caption)">
            Updated 2 minutes ago by Sam.
          </p>
        </div>

        <div class="sc-specimen">
          <div class="sc-specimen__label">
            <span>Micro · <code>--ae-text-micro</code> (12px minimum)</span>
          </div>
          <p style="margin: 0; font: 600 var(--ae-text-micro) / 1.4 var(--ae-font-text)">
            42 online
          </p>
        </div>

        <div class="sc-specimen">
          <div class="sc-specimen__label">
            <span>Code · <code>code</code> &amp; <code>kbd</code></span>
          </div>
          <p style="margin: 0">
            Run <code>docker compose up -d</code>, then press <kbd>Ctrl</kbd> + <kbd>C</kbd> to stop
            following logs.
          </p>
        </div>
      </div>
    </section>

    <section id="space" class="sc-section" aria-labelledby="f-space">
      <h2 id="f-space">Space, shape and motion</h2>
      <p>A 4px base scale. Tight inside a group, generous between groups.</p>

      <div class="sc-space-list">
        <div
          v-for="idx in spaceIndices"
          :key="idx"
          class="sc-space-row"
          :data-space-token="`space-${idx}`"
        >
          <code>--ae-space-{{ idx }}</code>
          <i
            class="sc-space-row__bar"
            :style="{ width: `var(--ae-space-${idx})` }"
            aria-hidden="true"
          />
          <span class="ae-muted ae-tabular">{{ computedTokens[`space-${idx}`] }}</span>
        </div>
      </div>

      <div class="sc-table-wrap" style="margin-top: var(--ae-space-6)">
        <table>
          <thead>
            <tr>
              <th scope="col">Token</th>
              <th scope="col">Value</th>
              <th scope="col">Use</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in shapeMotionRows" :key="row.token">
              <td>
                <code>{{ row.token }}</code>
              </td>
              <td>{{ row.value }}</td>
              <td>{{ row.use }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section id="icons" class="sc-section" aria-labelledby="f-icons">
      <h2 id="f-icons">Icons</h2>
      <p>
        Outline icons from <a href="https://tabler.io/icons">Tabler Icons</a> (MIT), 2px stroke with
        round joins to sit beside the flask's rounded line. Shipped as CSS masks in
        <code>@applied-entropy/styles/icons.css</code> and typed as <code>AeIconName</code> in
        <code>@applied-entropy/core</code>. Click any icon to copy it.
      </p>

      <div class="sc-icon-toolbar">
        <label class="ae-visually-hidden" for="icon-search-input">Search icons</label>
        <input
          id="icon-search-input"
          v-model="iconQuery"
          type="search"
          class="ae-input sc-icon-search"
          placeholder="Filter icons (e.g. flask, arrow, chart)..."
          data-icon-search
        />

        <div class="sc-segmented" role="group" aria-label="Copy format">
          <button
            type="button"
            class="sc-segmented__btn"
            :aria-pressed="copyFormat === 'html' ? 'true' : 'false'"
            @click="copyFormat = 'html'"
          >
            HTML
          </button>
          <button
            type="button"
            class="sc-segmented__btn"
            :aria-pressed="copyFormat === 'class' ? 'true' : 'false'"
            @click="copyFormat = 'class'"
          >
            Class
          </button>
          <button
            type="button"
            class="sc-segmented__btn"
            :aria-pressed="copyFormat === 'name' ? 'true' : 'false'"
            @click="copyFormat = 'name'"
          >
            Name
          </button>
        </div>

        <button
          v-if="iconQuery"
          type="button"
          class="ae-btn ae-btn--ghost ae-btn--sm"
          data-icon-clear
          @click="clearIconSearch"
        >
          Clear
        </button>

        <span class="ae-muted ae-tabular" style="font-size: var(--ae-text-small)" data-icon-count>
          {{
            iconQuery
              ? `${filteredIcons.length} of ${AE_ICON_NAMES.length} icons`
              : `${AE_ICON_NAMES.length} icons`
          }}
        </span>
      </div>

      <p
        class="ae-muted"
        style="min-height: 1.4em; font-size: var(--ae-text-small)"
        role="status"
        aria-live="polite"
        data-icon-status
      >
        {{ copyStatusMessage }}
      </p>

      <ul v-if="filteredIcons.length > 0" class="sc-icon-grid">
        <li v-for="name in filteredIcons" :key="name">
          <button
            type="button"
            class="sc-icon-tile"
            :class="{ 'sc-icon-tile--copied': copiedIcon === name }"
            :data-icon-tile="name"
            :aria-label="copiedIcon === name ? `Copied ${name}` : `Copy ${name} icon`"
            @click="handleIconCopy(name)"
          >
            <i class="ae-i sc-icon-tile__glyph" :class="`ae-i-${name}`" aria-hidden="true" />
            <span class="sc-icon-tile__name">{{ copiedIcon === name ? "Copied" : name }}</span>
          </button>
        </li>
      </ul>

      <div v-else class="ae-card" data-icon-empty>
        <div class="ae-card__body">
          <p style="margin: 0">
            No icons match <code>{{ iconQuery }}</code>.
          </p>
        </div>
      </div>
    </section>
  </div>
</template>
