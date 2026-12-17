<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import { brandAssets } from "../lib/brandAssets.js";

const props = defineProps<{
  sectionAnchor: string | null;
}>();

const emit = defineEmits<{
  navigate: [path: string, sectionAnchor?: string | null];
}>();

const tocItems = [
  { id: "introduction", label: "Introduction" },
  { id: "logo", label: "The logo" },
  { id: "usage", label: "Logo usage" },
  { id: "footers", label: "Footers" },
  { id: "colour", label: "Colour" },
  { id: "typography", label: "Typography" },
  { id: "interface", label: "Interface" },
  { id: "voice", label: "Voice and tone" },
  { id: "applications", label: "Applications" },
  { id: "assets", label: "Assets and resources" },
] as const;

const activeSection = ref<string>(props.sectionAnchor ?? "introduction");

function scrollToSection(id: string): void {
  activeSection.value = id;
  emit("navigate", "/guidelines", id);
  const el = document.getElementById(id);
  el?.scrollIntoView({ behavior: "auto", block: "start" });
}

onMounted(() => {
  if (props.sectionAnchor) {
    document.getElementById(props.sectionAnchor)?.scrollIntoView({ behavior: "auto" });
  }
});

watch(
  () => props.sectionAnchor,
  (next) => {
    if (next) {
      activeSection.value = next;
      document.getElementById(next)?.scrollIntoView({ behavior: "auto" });
    }
  },
);

const spectrumSwatches = [
  { name: "Violet", hex: "#C21CF0" },
  { name: "Pink", hex: "#FF2D8A" },
  { name: "Red-orange", hex: "#FF5A2D" },
  { name: "Orange", hex: "#FF9A00" },
  { name: "Yellow", hex: "#FFE000" },
  { name: "Green", hex: "#3EE05A" },
  { name: "Sky", hex: "#00C8FF" },
  { name: "Blue", hex: "#3D5AFE" },
  { name: "Purple", hex: "#8E2DE2" },
];

const seriesSwatches = [
  { token: "cat-1", hue: "Sky" },
  { token: "cat-2", hue: "Violet" },
  { token: "cat-3", hue: "Orange" },
  { token: "cat-4", hue: "Blue" },
  { token: "cat-5", hue: "Pink" },
  { token: "cat-6", hue: "Green" },
  { token: "cat-7", hue: "Yellow" },
  { token: "cat-8", hue: "Red-orange" },
];

const neutralSwatches = [
  { name: "Ink", hex: "#0B0D17", note: "Text on light, dark background, outline" },
  { name: "Slate", hex: "#1F2937", note: "Secondary dark surface" },
  { name: "Neutral", hex: "#6B7280", note: "Non-text UI greys" },
  { name: "Muted text", hex: "#4B5563", note: "Captions, light / #9CA3AF dark" },
  { name: "Surface", hex: "#E5E7EB", note: "Borders on light" },
  { name: "Canvas", hex: "#F8FAFC", note: "Brand page ground" },
  { name: "Cyan", hex: "#06B6D4", note: "Buttons on light" },
  { name: "Cyan bright", hex: "#22D3EE", note: "Buttons on dark" },
  { name: "Cyan deep", hex: "#0E7490", note: "Links on light" },
  { name: "Cyan light", hex: "#67E8F9", note: "Links on dark" },
];

const contrastRows = [
  { pair: "Ink on Canvas", ratio: "18.5:1", result: "Pass AAA", pass: true },
  { pair: "Ink on Cyan (button)", ratio: "8.0:1", result: "Pass AAA", pass: true },
  { pair: "White on Cyan", ratio: "2.4:1", result: "Fail: never use", pass: false },
  { pair: "Cyan deep on Canvas (link)", ratio: "5.1:1", result: "Pass AA", pass: true },
  { pair: "Cyan light on Ink (link)", ratio: "13.4:1", result: "Pass AAA", pass: true },
  { pair: "Ink on app background (#F6F7F9)", ratio: "18.1:1", result: "Pass AAA", pass: true },
  { pair: "Cyan deep on app background", ratio: "5.0:1", result: "Pass AA", pass: true },
  {
    pair: "UI muted text on app background (#5B6072 on #F6F7F9)",
    ratio: "5.8:1",
    result: "Pass AA",
    pass: true,
  },
  {
    pair: "UI muted text on Ink (#8E94A6 on #0B0D17)",
    ratio: "6.4:1",
    result: "Pass AA",
    pass: true,
  },
];
</script>

<template>
  <div class="ae-container sc-page-wrap">
    <header class="sc-page-intro">
      <h1>Brand guidelines</h1>
      <p class="ae-lead">
        How to use the Applied Entropy logo, colour, type and voice, so that varied work still looks
        like it came from the same hands.
      </p>
    </header>

    <div class="sc-two-col">
      <nav class="sc-toc" aria-label="Contents">
        <p class="sc-toc__heading">Contents</p>
        <ol>
          <li v-for="item in tocItems" :key="item.id">
            <button
              type="button"
              :aria-current="activeSection === item.id ? 'location' : undefined"
              @click="scrollToSection(item.id)"
            >
              {{ item.label }}
            </button>
          </li>
        </ol>
      </nav>

      <div>
        <section id="introduction" class="sc-section" aria-labelledby="h-intro">
          <h2 id="h-intro">Introduction</h2>
          <div class="ae-prose">
            <p>
              Applied Entropy is Jessica Smith's software studio: one name over open-source,
              commercial and hardware-adjacent projects, from lancache to atemlib to Raspberry Pi
              train boards. These guidelines keep that varied work recognisably from the same hands.
            </p>
            <p>
              The name means harnessing chaos in a playful way: taking messy real-world problems and
              tinkering until they work. The identity puts that idea into one picture, a flask of
              unruly rainbow liquid held by calm, heavy outlines. The creative north star is
              <strong>Controlled Chaos</strong>: quiet neutrals everywhere, and the flask as the
              brightest thing in view.
            </p>
            <p>
              The brand speaks to developers on GitHub, users of the apps and tools, and people
              weighing up the studio for collaboration. It should feel made by a person, closer to
              Pimoroni, Adafruit or Panic than to a corporate SaaS logo.
            </p>
          </div>
        </section>

        <section id="logo" class="sc-section" aria-labelledby="h-logo">
          <h2 id="h-logo">The logo</h2>
          <p>
            The logo is a flask mark beside the wordmark "Applied Entropy". Both parts are fixed
            artwork: never redraw, retype or recolour them.
          </p>

          <div class="ae-grid--2">
            <figure class="sc-figure">
              <div class="sc-tile sc-tile--light">
                <img
                  :src="brandAssets.lockupStackedLight"
                  alt="Stacked lockup on white"
                  width="360"
                  height="130"
                />
              </div>
              <figcaption><strong>Stacked</strong> on light</figcaption>
            </figure>
            <figure class="sc-figure">
              <div class="sc-tile sc-tile--ink">
                <img
                  :src="brandAssets.lockupStackedDark"
                  alt="Stacked lockup on Ink"
                  width="360"
                  height="130"
                />
              </div>
              <figcaption><strong>Stacked</strong> on dark</figcaption>
            </figure>
          </div>

          <h3>The flask mark</h3>
          <div class="sc-anatomy">
            <div class="sc-tile sc-tile--light sc-tile--compact">
              <img :src="brandAssets.mark" alt="The flask mark" width="180" height="216" />
            </div>
            <ol>
              <li>
                <strong>Outline:</strong> a heavy, rounded Erlenmeyer flask in Ink, 14 units thick
                on a 200 × 240 grid.
              </li>
              <li>
                <strong>Rim:</strong> a separate pill-shaped lip above the neck, 12 units thick.
              </li>
              <li>
                <strong>Liquid:</strong> three overlapping layers of the full spectrum. The surface
                has a small bump on the left and rises to a rounded crest right of centre. Each
                layer has a soft fold shadow beneath and a gloss highlight along its crest. A clear
                gap always separates the liquid from the glass.
              </li>
            </ol>
          </div>

          <h3>The wordmark</h3>
          <p>
            The wordmark is Red Hat Display ExtraBold (800) with -0.02em tracking, converted to
            outlines. On dark backgrounds it is set at 740 so it looks the same optical weight.
          </p>

          <h3>Lockups</h3>
          <div class="sc-table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Lockup</th>
                  <th scope="col">Use it for</th>
                  <th scope="col">Files</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Stacked</strong></td>
                  <td>Hero areas, stickers, title slides, anywhere with room</td>
                  <td><code>lockup-stacked-light.svg</code>, <code>-dark.svg</code></td>
                </tr>
                <tr>
                  <td><strong>Horizontal</strong></td>
                  <td>Nav bars, headers, email signatures, tight vertical space</td>
                  <td><code>lockup-horizontal-light.svg</code>, <code>-dark.svg</code></td>
                </tr>
                <tr>
                  <td><strong>Mark only</strong></td>
                  <td>Favicons, avatars, app icons, social images</td>
                  <td>
                    <code>mark.svg</code>, <code>mark-reversed.svg</code>,
                    <code>mark-small.svg</code>, <code>mark-small-reversed.svg</code>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="ae-grid--2">
            <figure class="sc-figure">
              <div class="sc-tile sc-tile--canvas sc-tile--horizontal sc-tile--compact">
                <img
                  :src="brandAssets.lockupHorizontalLight"
                  alt="Horizontal lockup on light"
                  width="340"
                  height="54"
                />
              </div>
              <figcaption><strong>Horizontal</strong> on light</figcaption>
            </figure>
            <figure class="sc-figure">
              <div class="sc-tile sc-tile--slate sc-tile--horizontal sc-tile--compact">
                <img
                  :src="brandAssets.lockupHorizontalDark"
                  alt="Horizontal lockup on Slate"
                  width="340"
                  height="54"
                />
              </div>
              <figcaption><strong>Horizontal</strong> on dark</figcaption>
            </figure>
          </div>
        </section>

        <section id="usage" class="sc-section" aria-labelledby="h-usage">
          <h2 id="h-usage">Logo usage</h2>
          <p>
            Give the logo room, pick the version that matches the background, and switch to the
            small mark below 48px.
          </p>

          <h3>Clear space</h3>
          <p>
            Keep a margin equal to the width of the flask's neck on every side of any lockup.
            Nothing (text, edges, other logos) goes inside it.
          </p>
          <figure class="sc-figure">
            <div class="sc-tile sc-tile--canvas">
              <span class="sc-clear-box">
                <span class="sc-clear-box__inner">
                  <img
                    :src="brandAssets.lockupStackedLight"
                    alt="Stacked lockup surrounded by its clear-space margin"
                    width="480"
                    height="165"
                  />
                </span>
              </span>
            </div>
            <figcaption>The hatched margin equals the width of the flask's neck.</figcaption>
          </figure>

          <h3>Minimum sizes</h3>
          <div class="sc-table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Version</th>
                  <th scope="col">Screen</th>
                  <th scope="col">Print</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Full flask mark</td>
                  <td>48px tall</td>
                  <td>12mm tall</td>
                </tr>
                <tr>
                  <td>Small mark (<code>mark-small.svg</code>)</td>
                  <td>16px tall</td>
                  <td>5mm tall</td>
                </tr>
                <tr>
                  <td>Horizontal lockup</td>
                  <td>120px wide</td>
                  <td>30mm wide</td>
                </tr>
                <tr>
                  <td>Stacked lockup</td>
                  <td>80px tall</td>
                  <td>20mm tall</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3>Optical weight</h3>
          <p>
            Light strokes on dark backgrounds look heavier than dark strokes on light ones. White
            outlines are therefore 12 units instead of 14, and white wordmarks are weight 740
            instead of 800. The dark-version files already include this, so always use them rather
            than recolouring the light files.
          </p>

          <h3>Don't</h3>
          <div class="sc-dont-grid">
            <figure class="sc-figure">
              <div class="sc-dont__stage sc-tile--light">
                <img
                  :src="brandAssets.mark"
                  alt=""
                  width="100"
                  height="120"
                  style="transform: scaleX(1.5)"
                />
              </div>
              <figcaption>Stretch, skew or rotate it.</figcaption>
            </figure>
            <figure class="sc-figure">
              <div class="sc-dont__stage sc-tile--light">
                <img
                  :src="brandAssets.mark"
                  alt=""
                  width="100"
                  height="120"
                  style="filter: hue-rotate(140deg) saturate(0.6)"
                />
              </div>
              <figcaption>Recolour the outline or the liquid.</figcaption>
            </figure>
            <figure class="sc-figure">
              <div class="sc-dont__stage sc-tile--light">
                <img
                  :src="brandAssets.mark"
                  alt=""
                  width="100"
                  height="120"
                  style="filter: drop-shadow(8px 10px 6px rgb(0 0 0 / 45%))"
                />
              </div>
              <figcaption>Add drop shadows or glows.</figcaption>
            </figure>
            <figure class="sc-figure">
              <div class="sc-dont__stage" style="background: var(--ae-neutral)">
                <img :src="brandAssets.mark" alt="" width="100" height="120" />
              </div>
              <figcaption>Place it on mid-tone backgrounds.</figcaption>
            </figure>
            <figure class="sc-figure">
              <div class="sc-dont__stage sc-tile--ink">
                <img :src="brandAssets.mark" alt="" width="100" height="120" />
              </div>
              <figcaption>Use the light version on dark.</figcaption>
            </figure>
            <figure class="sc-figure">
              <div class="sc-dont__stage sc-tile--light">
                <span
                  style="
                    font:
                      700 28px / 1 Georgia,
                      serif;
                    color: var(--ae-ink);
                  "
                >
                  Applied Entropy
                </span>
              </div>
              <figcaption>Retype the wordmark in another font.</figcaption>
            </figure>
          </div>
          <p style="margin-top: var(--ae-space-4)">
            Also don't add bubbles, sparkles or other decoration to the flask, swap the spectrum for
            a single colour (except the mono versions), or change the spacing between the flask and
            the wordmark.
          </p>
        </section>

        <section id="footers" class="sc-section" aria-labelledby="h-footers">
          <h2 id="h-footers">Footers</h2>
          <p>
            There are two footers. Use the <strong>compact footer</strong> on project sites: it
            credits the studio and gets out of the way. Use the <strong>studio footer</strong> on
            Applied Entropy's own pages. That's the only place the logo and the tagline appear
            together.
          </p>

          <div class="sc-table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Where</th>
                  <th scope="col">Footer</th>
                  <th scope="col">Tagline</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Project sites, documentation, an app's about screen</td>
                  <td>Compact</td>
                  <td>No</td>
                </tr>
                <tr>
                  <td>Studio home page, about page, project index</td>
                  <td>Studio</td>
                  <td>Yes</td>
                </tr>
                <tr>
                  <td>A studio page whose hero or headline already uses the tagline</td>
                  <td>Studio</td>
                  <td>No</td>
                </tr>
                <tr>
                  <td>Someone else's project you contributed to</td>
                  <td>Compact, only if the owner wants credit</td>
                  <td>No</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="ae-stack">
            <figure class="sc-figure">
              <div class="sc-footer-preview sc-footer-preview--light">
                <div class="sc-footer__row">
                  <span class="sc-footer__credit" style="color: #4b5563">
                    <img :src="brandAssets.markSmall" alt="" width="20" height="24" />
                    An Applied Entropy project
                  </span>
                  <span style="color: #4b5563">Docs · Source · Issues · © 2026 · MIT licence</span>
                </div>
              </div>
              <figcaption><strong>Compact</strong>, light: <code>mark-small.svg</code></figcaption>
            </figure>

            <figure class="sc-figure">
              <div class="sc-footer-preview sc-footer-preview--ink">
                <img
                  :src="brandAssets.lockupHorizontalDark"
                  alt="Applied Entropy"
                  width="217"
                  height="32"
                />
                <p class="sc-footer-preview__tagline">Making something useful out of chaos.</p>
              </div>
              <figcaption>
                <strong>Studio</strong>, on Ink, with tagline. The tagline drops to weight 740
                automatically.
              </figcaption>
            </figure>
          </div>

          <h3>Using the tagline</h3>
          <ul>
            <li>
              <strong>Exact words:</strong> "Making something useful out of chaos." Keep the full
              stop and sentence case.
            </li>
            <li>
              <strong>Only with the full lockup:</strong> it goes beside the horizontal lockup and
              nowhere in a compact project footer.
            </li>
            <li>
              <strong>Once per page:</strong> if the hero, headline or README header already shows
              it, use the footer without it.
            </li>
            <li>
              <strong>Plain colour:</strong> foreground colour only. Never the spectrum, gradient
              text, cyan or muted grey.
            </li>
          </ul>
        </section>

        <section id="colour" class="sc-section" aria-labelledby="h-colour">
          <h2 id="h-colour">Colour</h2>
          <p>
            The full spectrum is the brand colour, neutrals carry every surface, and cyan is the
            only colour that means "do this". The spectrum is a gradient only in the flask, brand
            artwork and the 3px <code>.ae-spectrum-rule</code> across the top of an app or site.
          </p>

          <h3>Full spectrum</h3>
          <div class="ae-spectrum-bar" style="height: 44px; border-radius: var(--ae-radius-tile)" />
          <div class="sc-swatches">
            <div v-for="sw in spectrumSwatches" :key="sw.name" class="sc-swatch">
              <i class="sc-swatch__chip" :style="{ background: sw.hex }" aria-hidden="true" />
              <div class="sc-swatch__meta">
                <strong>{{ sw.name }}</strong>
                <code>{{ sw.hex }}</code>
              </div>
            </div>
          </div>

          <h3>Series colours</h3>
          <p>
            <strong>The Series Rule.</strong> Where data has genuinely different categories, use the
            spectrum hues one at a time as separate colours, <code>--ae-cat-1</code> to
            <code>--ae-cat-8</code>, ordered so neighbours stay distinct under colour blindness.
          </p>
          <div class="sc-swatches">
            <div v-for="cat in seriesSwatches" :key="cat.token" class="sc-swatch">
              <i
                class="sc-swatch__chip"
                :style="{ background: `var(--ae-${cat.token})` }"
                aria-hidden="true"
              />
              <div class="sc-swatch__meta">
                <strong>{{ cat.token }}</strong>
                <code>{{ cat.hue }}</code>
              </div>
            </div>
          </div>

          <h3>Neutrals and cyan</h3>
          <div class="sc-swatches">
            <div v-for="sw in neutralSwatches" :key="sw.name" class="sc-swatch">
              <i class="sc-swatch__chip" :style="{ background: sw.hex }" aria-hidden="true" />
              <div class="sc-swatch__meta">
                <strong>{{ sw.name }}</strong>
                <code>{{ sw.hex }}</code>
                <div class="ae-muted">{{ sw.note }}</div>
              </div>
            </div>
          </div>

          <h3>Contrast (WCAG 2.1)</h3>
          <div class="sc-table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Pairing</th>
                  <th scope="col">Ratio</th>
                  <th scope="col">Result</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in contrastRows" :key="row.pair">
                  <td>{{ row.pair }}</td>
                  <td>{{ row.ratio }}</td>
                  <td>
                    <span
                      class="sc-badge"
                      :class="row.pass ? 'sc-badge--success' : 'sc-badge--danger'"
                    >
                      {{ row.result }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section id="typography" class="sc-section" aria-labelledby="h-type">
          <h2 id="h-type">Typography</h2>
          <p>
            One open-source superfamily, Red Hat, covers everything: Display carries the voice, Text
            carries reading, and Mono is only for code.
          </p>

          <div class="sc-table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Role</th>
                  <th scope="col">Font</th>
                  <th scope="col">Size</th>
                  <th scope="col">Line height</th>
                  <th scope="col">Tracking</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Display</td>
                  <td>Display 800</td>
                  <td>40-76px (fluid)</td>
                  <td>0.95</td>
                  <td>-0.03em</td>
                </tr>
                <tr>
                  <td>Headline</td>
                  <td>Display 800</td>
                  <td>30-44px (fluid)</td>
                  <td>1.05</td>
                  <td>-0.025em</td>
                </tr>
                <tr>
                  <td>Title</td>
                  <td>Display 800</td>
                  <td>20px</td>
                  <td>1.3</td>
                  <td>0</td>
                </tr>
                <tr>
                  <td>Lead</td>
                  <td>Text 400</td>
                  <td>19px</td>
                  <td>1.5</td>
                  <td>0</td>
                </tr>
                <tr>
                  <td>Body</td>
                  <td>Text 400</td>
                  <td>17px</td>
                  <td>1.6</td>
                  <td>0</td>
                </tr>
                <tr>
                  <td>Label</td>
                  <td>Text 600</td>
                  <td>15px</td>
                  <td>1.4</td>
                  <td>0</td>
                </tr>
                <tr>
                  <td>Code</td>
                  <td>Mono 500</td>
                  <td>15-16px</td>
                  <td>1.6</td>
                  <td>0</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3>Rules</h3>
          <ul>
            <li>
              A character-width cap (<code>70ch</code>) belongs to long-form prose
              (<code>.ae-prose</code>) only. Intros, sections and cards fill their container.
            </li>
            <li>Headlines are sentence case. Never put an eyebrow or kicker above a heading.</li>
            <li>
              Red Hat Mono appears only where the content really is code, commands or hex values.
            </li>
            <li>
              All three families are licensed under the SIL Open Font Licence 1.1 and self-hosted as
              <code>.woff2</code> in <code>@applied-entropy/styles</code>.
            </li>
          </ul>
        </section>

        <section id="interface" class="sc-section" aria-labelledby="h-interface">
          <h2 id="h-interface">Interface</h2>
          <p>
            Application screens stay quiet. Ink-tinted neutrals do the work, cyan marks the one
            primary action, and the spectrum shrinks to a 3px rule across the top edge.
          </p>
          <div class="sc-table-wrap">
            <table class="sc-voice">
              <thead>
                <tr>
                  <th scope="col">Do</th>
                  <th scope="col">Don't</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    Mark the current nav item with a 2px cyan line and <code>aria-current</code>.
                  </td>
                  <td>Fill the current nav item with a tint, or rely on colour alone.</td>
                </tr>
                <tr>
                  <td>Put page structure open on the page; put tables and charts in cards.</td>
                  <td>Nest a card inside a card, or box a page header.</td>
                </tr>
                <tr>
                  <td>Use one cyan primary button per view with Ink text.</td>
                  <td>Show two cyan buttons, or put white text on cyan.</td>
                </tr>
                <tr>
                  <td>Float menus and modals with <code>--ae-shadow-overlay</code>.</td>
                  <td>Add shadows to cards, tiles, navbars or tables.</td>
                </tr>
                <tr>
                  <td>Show the spectrum only as the 3px rule and separate series colours.</td>
                  <td>Use the gradient in a chart, on text or inside a component.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section id="voice" class="sc-section" aria-labelledby="h-voice">
          <h2 id="h-voice">Voice and tone</h2>
          <p>
            Write like a person who builds things for fun and is honest about what broke: casual,
            playful, a little self-deprecating, and precise about the technical bits.
          </p>
          <p class="sc-tagline-pull">Making something useful out of chaos.</p>
          <div class="sc-table-wrap">
            <table class="sc-voice">
              <thead>
                <tr>
                  <th scope="col">Do</th>
                  <th scope="col">Don't</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>"We build things, break things, and sometimes talk about it."</td>
                  <td>"We deliver innovative, best-in-class solutions."</td>
                </tr>
                <tr>
                  <td>"Caches your game downloads so the LAN party starts on time."</td>
                  <td>"A revolutionary content-delivery platform."</td>
                </tr>
                <tr>
                  <td>"This bit is held together with hope. PRs welcome."</td>
                  <td>"Enterprise-grade reliability guaranteed."</td>
                </tr>
                <tr>
                  <td>Name the real project, number or hardware.</td>
                  <td>Make claims without evidence: no invented users, stars or testimonials.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <ul>
            <li>Use first person ("I" or "we"). It's a personal studio, not a faceless company.</li>
            <li>Write in British English: colour, organise, licence (noun).</li>
            <li>Use sentence case everywhere, including buttons and headings.</li>
          </ul>
        </section>

        <section id="applications" class="sc-section" aria-labelledby="h-apps">
          <h2 id="h-apps">Applications</h2>
          <p>
            Ready-made files cover the places the brand appears most. Use them as they are instead
            of rebuilding from the logo.
          </p>
          <div class="sc-table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Application</th>
                  <th scope="col">File</th>
                  <th scope="col">Spec</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>App icon</td>
                  <td><code>brand/assets/app-icon.svg</code></td>
                  <td>1024 × 1024, Slate-to-Ink gradient, 228px corner radius, reversed flask</td>
                </tr>
                <tr>
                  <td>GitHub / social avatar</td>
                  <td><code>brand/assets/avatar.svg</code></td>
                  <td>512 × 512, Canvas background, safe inside a circular crop</td>
                </tr>
                <tr>
                  <td>README header</td>
                  <td><code>brand/assets/readme-header-{light,dark}.svg</code></td>
                  <td>1280 × 320, horizontal lockup plus tagline</td>
                </tr>
                <tr>
                  <td>Business card</td>
                  <td><code>brand/assets/business-card-{front,back}.svg</code></td>
                  <td>85 × 55 mm; ask printer to extend background 3 mm for bleed</td>
                </tr>
                <tr>
                  <td>Die-cut sticker</td>
                  <td><code>brand/assets/sticker.svg</code></td>
                  <td>Flask over stacked wordmark, white border, grey cut line (#D1D5DB)</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3>Printing merch</h3>
          <ul>
            <li>
              <strong>Stickers:</strong> send <code>sticker.svg</code> and ask the printer to cut on
              the grey line (<code>#D1D5DB</code>), then remove it from the print layer. Vinyl with
              a gloss finish suits the spectrum best.
            </li>
            <li>
              <strong>One-colour items</strong> (screen-printed shirts, engraving, embroidery): use
              the mono ink or mono white lockups.
            </li>
            <li>
              <strong>Full-colour print:</strong> the spectrum is designed in RGB. Ask for a printed
              proof, because fluorescent stops (pink, yellow, sky) dull in CMYK.
            </li>
            <li>
              <strong>Business cards:</strong> print at 85 × 55 mm with 3 mm bleed and keep text at
              least 4 mm from trim.
            </li>
          </ul>
        </section>

        <section id="assets" class="sc-section" aria-labelledby="h-assets">
          <h2 id="h-assets">Assets and resources</h2>
          <p>
            Everything lives in the <code>applied-chaos/branding</code> workspace. SVGs and icons
            are generated from source files so never hand-edit generated outputs.
          </p>
          <div class="sc-table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Path / Package</th>
                  <th scope="col">Contents</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><code>brand/assets/</code></td>
                  <td>
                    Canonical logos, lockups, app icon plate, headers, stickers, and PNG exports
                  </td>
                </tr>
                <tr>
                  <td><code>brand/fonts/</code></td>
                  <td>Red Hat Display, Text and Mono variable fonts (OFL)</td>
                </tr>
                <tr>
                  <td><code>brand/tools/build_assets.py</code></td>
                  <td>
                    Rebuilds every SVG and PNG variant from <code>brand/assets/mark.svg</code>
                  </td>
                </tr>
                <tr>
                  <td><code>@applied-entropy/styles</code></td>
                  <td>
                    Layered Core Styles (<code
                      >@layer ae.tokens, ae.base, ae.components, ae.utilities</code
                    >)
                  </td>
                </tr>
                <tr>
                  <td><code>@applied-entropy/core</code></td>
                  <td>
                    Headless Core logic, anchor positioning fallback, and typed
                    <code>AeIconName</code>
                  </td>
                </tr>
                <tr>
                  <td><code>@applied-entropy/web</code></td>
                  <td>Native Helpers progressive enhancement runtime and drop-in bundle</td>
                </tr>
                <tr>
                  <td><code>@applied-entropy/vue</code></td>
                  <td>Self-contained Vue 3 Components and composables (<code>useTheme()</code>)</td>
                </tr>
                <tr>
                  <td><code>DESIGN.md</code></td>
                  <td>Machine-readable Design System specification</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>
