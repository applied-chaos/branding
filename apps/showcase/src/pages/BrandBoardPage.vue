<script setup lang="ts">
import { brandAssets } from "../lib/brandAssets.js";

const emit = defineEmits<{
  navigate: [path: string, sectionAnchor?: string | null];
}>();

const spectrumStops = [
  "#C21CF0",
  "#FF2D8A",
  "#FF5A2D",
  "#FF9A00",
  "#FFE000",
  "#3EE05A",
  "#00C8FF",
  "#3D5AFE",
  "#8E2DE2",
];

const brandSwatches = [
  { name: "Ink", hex: "#0B0D17", note: "" },
  { name: "Slate", hex: "#1F2937", note: "" },
  { name: "Neutral", hex: "#6B7280", note: "" },
  { name: "Surface", hex: "#E5E7EB", note: "" },
  { name: "Canvas", hex: "#F8FAFC", note: "" },
  { name: "Cyan", hex: "#06B6D4", note: "CTA on light" },
  { name: "Cyan bright", hex: "#22D3EE", note: "CTA on dark" },
  { name: "Cyan deep", hex: "#0E7490", note: "Links on light" },
];
</script>

<template>
  <div class="ae-container">
    <header class="sc-board-hero">
      <div class="sc-board-hero__mark">
        <img
          class="ae-logo--light"
          :src="brandAssets.lockupStackedLight"
          alt="Applied Entropy logo: a heavy-outlined flask of rainbow liquid beside the stacked words Applied Entropy"
          width="540"
          height="185"
        />
        <img
          class="ae-logo--dark"
          :src="brandAssets.lockupStackedDark"
          alt="Applied Entropy logo, dark version"
          width="540"
          height="185"
        />
      </div>
      <div>
        <h1>Making something useful out of chaos.</h1>
        <p class="ae-lead">
          Applied Entropy is Jessica Smith's software studio, covering open source, commercial and
          hardware-adjacent work. This page is the source of truth for the mark, colour and type.
        </p>
        <div class="ae-spectrum-bar sc-board-hero__bar" role="presentation" />
        <div class="ae-cluster" style="margin-top: var(--ae-space-5)">
          <a
            class="ae-btn ae-btn--primary"
            href="#/guidelines"
            @click.prevent="emit('navigate', '/guidelines')"
          >
            Read Brand Guidelines
          </a>
          <a
            class="ae-btn ae-btn--ghost"
            href="#/foundations"
            @click.prevent="emit('navigate', '/foundations')"
          >
            Explore Foundations
          </a>
        </div>
      </div>
    </header>

    <section class="sc-section" aria-labelledby="board-lockups">
      <h2 id="board-lockups">Lockups</h2>
      <p class="ae-lead">
        Use the stacked lockup where there's room to breathe, and the horizontal lockup for nav
        bars, headers and anywhere height is tight. Use mono versions for one-colour print,
        embroidery and engraving.
      </p>
      <div class="ae-grid--2" style="margin-top: var(--ae-space-6)">
        <figure class="sc-figure">
          <div class="sc-tile sc-tile--light">
            <img
              :src="brandAssets.lockupStackedLight"
              alt="Stacked lockup on light"
              width="420"
              height="150"
            />
          </div>
          <figcaption>
            <strong>Stacked</strong> on light ·
            <a :href="brandAssets.lockupStackedLight" download="lockup-stacked-light.svg">SVG</a>
          </figcaption>
        </figure>

        <figure class="sc-figure">
          <div class="sc-tile sc-tile--ink">
            <img
              :src="brandAssets.lockupStackedDark"
              alt="Stacked lockup on dark"
              width="420"
              height="150"
            />
          </div>
          <figcaption>
            <strong>Stacked</strong> on dark ·
            <a :href="brandAssets.lockupStackedDark" download="lockup-stacked-dark.svg">SVG</a>
          </figcaption>
        </figure>

        <figure class="sc-figure sc-span-all">
          <div class="sc-tile sc-tile--light sc-tile--horizontal">
            <img
              :src="brandAssets.lockupHorizontalLight"
              alt="Horizontal lockup on light"
              width="640"
              height="88"
            />
          </div>
          <figcaption>
            <strong>Horizontal</strong> on light ·
            <a :href="brandAssets.lockupHorizontalLight" download="lockup-horizontal-light.svg">
              SVG
            </a>
          </figcaption>
        </figure>

        <figure class="sc-figure sc-span-all">
          <div class="sc-tile sc-tile--ink sc-tile--horizontal">
            <img
              :src="brandAssets.lockupHorizontalDark"
              alt="Horizontal lockup on dark"
              width="640"
              height="88"
            />
          </div>
          <figcaption>
            <strong>Horizontal</strong> on dark ·
            <a :href="brandAssets.lockupHorizontalDark" download="lockup-horizontal-dark.svg">
              SVG
            </a>
          </figcaption>
        </figure>

        <figure class="sc-figure">
          <div class="sc-tile sc-tile--light">
            <img
              :src="brandAssets.lockupStackedMonoInk"
              alt="One-colour ink lockup"
              width="420"
              height="150"
            />
          </div>
          <figcaption>
            <strong>Mono ink</strong>, one-colour print ·
            <a :href="brandAssets.lockupStackedMonoInk" download="lockup-stacked-mono-ink.svg">
              SVG
            </a>
          </figcaption>
        </figure>

        <figure class="sc-figure">
          <div class="sc-tile sc-tile--slate">
            <img
              :src="brandAssets.lockupStackedMonoWhite"
              alt="One-colour white lockup"
              width="420"
              height="150"
            />
          </div>
          <figcaption>
            <strong>Mono white</strong>, knockout ·
            <a :href="brandAssets.lockupStackedMonoWhite" download="lockup-stacked-mono-white.svg">
              SVG
            </a>
          </figcaption>
        </figure>
      </div>
    </section>

    <section class="sc-section" aria-labelledby="board-flask">
      <h2 id="board-flask">The flask</h2>
      <p class="ae-lead">
        Below 48px, switch to the small mark. It has a heavier outline, a single wave and no
        layering, so it stays crisp at 16 and 32px. The favicon switches its outline to white in
        dark mode.
      </p>
      <div class="sc-sizes-row" style="margin-top: var(--ae-space-6)">
        <div class="sc-sizes-tile">
          <figure>
            <img :src="brandAssets.mark" alt="Full-colour flask mark" width="160" height="192" />
            <figcaption><strong>Full</strong> · 48px+</figcaption>
          </figure>
          <figure>
            <img :src="brandAssets.markSmall" alt="Small flask mark" width="48" height="58" />
            <figcaption><strong>Small</strong> · 48px</figcaption>
          </figure>
          <figure>
            <img :src="brandAssets.markSmall" alt="" width="32" height="38" />
            <figcaption>32px</figcaption>
          </figure>
          <figure>
            <img :src="brandAssets.markSmall" alt="" width="16" height="19" />
            <figcaption>16px</figcaption>
          </figure>
          <figure>
            <img :src="brandAssets.markMonoInk" alt="Mono ink flask" width="96" height="115" />
            <figcaption><strong>Mono</strong></figcaption>
          </figure>
        </div>

        <figure class="sc-figure">
          <div class="sc-tile sc-tile--ink sc-tile--compact">
            <img
              :src="brandAssets.markReversed"
              alt="Reversed flask on dark"
              width="96"
              height="115"
            />
          </div>
          <figcaption>
            <strong>Reversed</strong> ·
            <a :href="brandAssets.markReversed" download="mark-reversed.svg">SVG</a>
          </figcaption>
        </figure>

        <figure class="sc-figure">
          <div class="sc-tile sc-tile--ink sc-tile--compact">
            <img
              :src="brandAssets.markSmallReversed"
              alt="Small reversed flask on dark"
              width="48"
              height="58"
            />
          </div>
          <figcaption>
            <strong>Small reversed</strong>, under 48px on dark ·
            <a :href="brandAssets.markSmallReversed" download="mark-small-reversed.svg">SVG</a>
          </figcaption>
        </figure>
      </div>
    </section>

    <section class="sc-section" aria-labelledby="board-colour">
      <h2 id="board-colour">Colour</h2>
      <p class="ae-lead">
        The spectrum is the brand. It lives in the flask, in accents and highlights, and never sits
        behind text. Neutrals carry everything else, and cyan is the one colour that means "do
        this".
      </p>
      <div class="sc-spectrum-big" role="presentation" />
      <div class="sc-stops">
        <span v-for="stop in spectrumStops" :key="stop">{{ stop }}</span>
      </div>

      <div class="sc-swatches">
        <div v-for="swatch in brandSwatches" :key="swatch.name" class="sc-swatch">
          <i class="sc-swatch__chip" :style="{ background: swatch.hex }" aria-hidden="true" />
          <div class="sc-swatch__meta">
            <strong>{{ swatch.name }}</strong>
            <code>{{ swatch.hex }}</code>
            <div v-if="swatch.note" class="ae-muted">{{ swatch.note }}</div>
          </div>
        </div>
      </div>

      <div class="ae-grid--2" style="margin-top: var(--ae-space-6)">
        <div>
          <h3>Buttons use ink text</h3>
          <p class="ae-muted">
            White on cyan fails contrast, so CTA buttons always use Ink (<code>#0B0D17</code>) text
            in both themes.
          </p>
        </div>
        <div>
          <h3>Links use their own cyan</h3>
          <p class="ae-muted">
            Cyan deep (<code>#0E7490</code>) on light passes AA for body text. On dark, use
            <code>#67E8F9</code>.
          </p>
        </div>
      </div>

      <div class="ae-cluster" style="margin-top: var(--ae-space-5)">
        <a class="ae-btn ae-btn--primary" href="https://github.com/mintopia">View projects</a>
        <a class="ae-btn ae-btn--ghost" href="https://mintopia.net">mintopia.net</a>
        <span>Flagship: <a href="https://lancache.net">lancache</a></span>
      </div>
    </section>

    <section class="sc-section" aria-labelledby="board-type">
      <h2 id="board-type">Type</h2>
      <p class="ae-lead">
        One open-source superfamily, Red Hat (SIL Open Font Licence), self-hosted via
        <code>@applied-entropy/styles/fonts.css</code>. Display carries the voice, Text carries
        reading, and Mono is only for code and terminals.
      </p>
      <div class="sc-specimen-list" style="margin-top: var(--ae-space-6)">
        <div class="sc-specimen">
          <div class="sc-specimen__label">
            <strong>Red Hat Display</strong>
            <span>ExtraBold 800, tracking -0.02em. Wordmark and headlines.</span>
          </div>
          <div class="sc-specimen__display">Applied Entropy</div>
        </div>
        <div class="sc-specimen">
          <div class="sc-specimen__label">
            <strong>Red Hat Text</strong>
            <span>Regular 400 and Semibold 600. Body, UI and captions.</span>
          </div>
          <p style="margin: 0; font-size: 19px">
            We build things, break things, and sometimes talk about it. Caching servers for LAN
            parties, libraries for broadcast switchers, train boards on tiny OLEDs.
          </p>
        </div>
        <div class="sc-specimen">
          <div class="sc-specimen__label">
            <strong>Red Hat Mono</strong>
            <span>Medium 500. Code, CLI output, READMEs.</span>
          </div>
          <pre
            tabindex="0"
            style="margin: 0"
          ><code>$ docker run lancachenet/monolithic:latest</code></pre>
        </div>
      </div>
    </section>

    <section class="sc-section" aria-labelledby="board-uses">
      <h2 id="board-uses">In use</h2>
      <p class="ae-lead">Ready-made assets for the places the brand appears most.</p>

      <div class="ae-grid--3" style="margin-top: var(--ae-space-6)">
        <figure class="sc-figure">
          <img
            :src="brandAssets.appIcon"
            alt="App icon: reversed flask on a dark rounded square"
            width="240"
            height="240"
          />
          <figcaption>
            <strong>App icon</strong> · 1024 ·
            <a :href="brandAssets.appIcon" download="app-icon.svg">SVG</a>
          </figcaption>
        </figure>

        <figure class="sc-figure">
          <img
            class="sc-round"
            :src="brandAssets.avatar"
            alt="GitHub avatar: flask on canvas, circle-safe"
            width="240"
            height="240"
          />
          <figcaption>
            <strong>Avatar</strong>, circle-safe ·
            <a :href="brandAssets.avatar" download="avatar.svg">SVG</a>
          </figcaption>
        </figure>

        <figure class="sc-figure">
          <img
            :src="brandAssets.sticker"
            alt="Die-cut sticker with flask over stacked wordmark"
            width="240"
            height="280"
          />
          <figcaption>
            <strong>Die-cut sticker</strong>, grey cut line ·
            <a :href="brandAssets.sticker" download="sticker.svg">SVG</a>
          </figcaption>
        </figure>
      </div>

      <div class="ae-stack" style="margin-top: var(--ae-space-6)">
        <figure class="sc-figure">
          <div
            class="sc-browser"
            role="img"
            aria-label="Website header: dark hero with nav, headline and spectrum waves along the bottom"
          >
            <div class="sc-browser__bar" aria-hidden="true">
              <span class="sc-browser__dot" />
              <span class="sc-browser__dot sc-browser__dot--amber" />
              <span class="sc-browser__dot sc-browser__dot--green" />
            </div>
            <div
              class="sc-browser__site"
              :style="{ backgroundImage: `url(${brandAssets.webHero})` }"
              aria-hidden="true"
            >
              <div class="sc-browser__nav">
                <img :src="brandAssets.lockupHorizontalDark" alt="" width="160" height="26" />
                <span>Projects</span>
                <span>Docs</span>
                <span>Blog</span>
                <span class="sc-browser__cta">Get started</span>
              </div>
              <span class="sc-browser__headline">Making something useful out of chaos.</span>
              <p class="sc-browser__sub">Indie software studio. Open source and commercial.</p>
            </div>
          </div>
          <figcaption>
            <strong>Website header</strong> ·
            <a :href="brandAssets.webHero" download="web-hero.svg">Wave artwork SVG</a>
          </figcaption>
        </figure>

        <figure class="sc-figure">
          <div class="sc-cards-stage">
            <div class="sc-cards-stage__stack">
              <img
                class="sc-cards-stage__back"
                :src="brandAssets.businessCardBack"
                alt="Business card back: contact details beside spectrum contour lines on Ink"
                width="850"
                height="550"
              />
              <img
                class="sc-cards-stage__front"
                :src="brandAssets.businessCardFront"
                alt="Business card front: horizontal lockup over Software Studio, spectrum liquid rising along the bottom edge"
                width="850"
                height="550"
              />
            </div>
          </div>
          <figcaption>
            <strong>Business card</strong>, 85 × 55 mm ·
            <a :href="brandAssets.businessCardFront" download="business-card-front.svg">
              Front SVG
            </a>
            ·
            <a :href="brandAssets.businessCardBack" download="business-card-back.svg">Back SVG</a>
          </figcaption>
        </figure>

        <figure class="sc-figure">
          <img
            :src="brandAssets.readmeHeaderLight"
            alt="README header, light"
            width="1280"
            height="320"
            style="border: 1px solid var(--ae-border); border-radius: 12px"
          />
          <figcaption>
            <strong>README header</strong>, light ·
            <a :href="brandAssets.readmeHeaderLight" download="readme-header-light.svg">SVG</a>
          </figcaption>
        </figure>

        <figure class="sc-figure">
          <img
            :src="brandAssets.readmeHeaderDark"
            alt="README header, dark"
            width="1280"
            height="320"
            style="border-radius: 12px"
          />
          <figcaption>
            <strong>README header</strong>, dark ·
            <a :href="brandAssets.readmeHeaderDark" download="readme-header-dark.svg">SVG</a>
          </figcaption>
        </figure>
      </div>
    </section>

    <section class="sc-section" aria-labelledby="board-readmes">
      <h2 id="board-readmes">For READMEs</h2>
      <p class="ae-lead">GitHub can switch the header to match the reader's theme:</p>
      <pre tabindex="0"><code>&lt;picture&gt;
  &lt;source media="(prefers-color-scheme: dark)" srcset="brand/assets/readme-header-dark.svg"&gt;
  &lt;img alt="Applied Entropy" src="brand/assets/readme-header-light.svg"&gt;
&lt;/picture&gt;</code></pre>
    </section>
  </div>
</template>
