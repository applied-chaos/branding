<script setup lang="ts">
import { art, initTv, type TvRuntimeHandle } from "@applied-entropy/tv";
import { onBeforeUnmount, onMounted, ref } from "vue";
import { brandAssets } from "../../lib/brandAssets.js";
import { renderPlaceholderQrContent, renderTvSceneSvg } from "../../lib/tvArtwork.js";

const rootEl = ref<HTMLElement | null>(null);
let tvHandle: TvRuntimeHandle | null = null;

const quickStartSnippet = `import "@applied-entropy/styles/all.css";
import "@applied-entropy/tv/styles.css";
import { initTv } from "@applied-entropy/tv";

// Or drop-in static bundles from @applied-entropy/tv/bundle (window.AETV)
const handle = initTv(document);`;

const quickStartHtml = `<div class="ae-tv-viewport ae-tv-viewport--screen">
  <div class="ae-tv-stage" data-ae-tv-fit>
    <div class="ae-tv-waves" data-ae-tv-waves></div>
    <div class="ae-tv-card" data-ae-tv-focus>…</div>
  </div>
</div>`;

const posterItems = [
  { seed: 0, title: "After the Outage", year: 2026 },
  { seed: 1, title: "Bandwidth", year: 2019 },
  { seed: 2, title: "Cold Boot", year: 2012, progress: 55 },
  { seed: 3, title: "Dead Reckoning", year: 2005, watched: true },
  { seed: 4, title: "Echo Chamber", year: 2020 },
  { seed: 5, title: "Far Signal", year: 2013 },
  { seed: 6, title: "Ghost Frames", year: 2006 },
  { seed: 7, title: "Harbour Lights", year: 2021 },
  { seed: 8, title: "Iron Lantern", year: 2014, focused: true },
  { seed: 9, title: "Jitter", year: 2007 },
  { seed: 10, title: "Keepalive", year: 2022 },
  { seed: 11, title: "Last Packet", year: 2015 },
  { seed: 12, title: "Midnight Static", year: 2008 },
  { seed: 13, title: "North of Noise", year: 2023 },
  { seed: 14, title: "Overclock", year: 2016 },
  { seed: 15, title: "Paper Moons", year: 2009 },
] as const;

const railLetters = "#ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

const tvExampleLinks = [
  {
    slug: "tv-menu",
    title: "TV menu",
    summary:
      "Cross bar with the classic layout for Settings and Profile, artwork preview for Music and Video, plus the single-purpose shell.",
  },
  {
    slug: "tv-sign-in",
    title: "TV sign in",
    summary:
      "RFC 8628 device authorisation code and QR with approved, expired, denied and offline outcomes.",
  },
  {
    slug: "tv-music",
    title: "TV music",
    summary: "Now playing with queue, seek bar, transport controls and ambient mode after idle.",
  },
  {
    slug: "tv-video",
    title: "TV video",
    summary:
      "Full-bleed player OSD, scrubbing preview, subtitles and audio drawer, and credits up-next countdown.",
  },
  {
    slug: "tv-browse",
    title: "TV browse",
    summary:
      "Curated hero and shelves, Films poster grid with filter chips and A–Z rail, and full-screen details.",
  },
] as const;

onMounted(() => {
  const el = rootEl.value;
  if (!el) {
    return;
  }

  el.querySelectorAll<HTMLElement>("[data-tv-art]").forEach((target) => {
    const parts = (target.dataset.tvArt ?? "").split(",").map(Number);
    target.insertAdjacentHTML("afterbegin", art(parts[0] ?? 0, parts[1] ?? 320, parts[2] ?? 180));
  });

  el.querySelectorAll<HTMLElement>("[data-tv-scene]").forEach((target) => {
    const id = target.dataset.tvScene ?? "v";
    const shift = Number(target.dataset.tvShift) || 0;
    target.innerHTML = renderTvSceneSvg(id, shift);
  });

  el.querySelectorAll<SVGSVGElement>("[data-tv-qr]").forEach((svg) => {
    svg.innerHTML = renderPlaceholderQrContent(svg.dataset.tvQr ?? "CMDDBWVK");
  });

  tvHandle = initTv(el, { keyboard: false });
});

onBeforeUnmount(() => {
  tvHandle?.destroy();
  tvHandle = null;
});
</script>

<template>
  <article ref="rootEl" class="sc-doc">
    <header class="sc-doc__header">
      <div class="sc-doc__head-row">
        <h1>TV (10-foot)</h1>
        <span class="sc-badge sc-badge--info">@applied-entropy/tv</span>
      </div>
      <p class="ae-lead" style="margin: 0">
        Screens for a remote and a couch: a 1920 × 1080 stage that scales whole to 720p and 4K,
        always dark, with one visible Cyan Bright focus and drifting waves in place of the spectrum
        rule.
      </p>
    </header>

    <section class="sc-section" aria-labelledby="tv-start">
      <h2 id="tv-start">Start here</h2>
      <p>
        Web-tech TV apps (Android TV and Google TV WebView, webOS, Tizen, a browser) and kiosk or
        HTPC builds (Electron or Tauri full screen). For native Android TV use
        <code>platforms/compose-tv/</code>. <strong>The Remote Rule:</strong> everything works with
        arrows, OK and Back. Exactly one thing has focus, always visible, never lost when the screen
        redraws. Back goes up one level: closes a drawer, leaves a zone, then at the app's root asks
        before exiting. After idle or ambient, the first key only wakes the screen. No passwords and
        no on-screen keyboard for sign-in.
      </p>
      <div class="sc-tv-pair">
        <pre tabindex="0" style="margin: 0"><code>{{ quickStartSnippet }}</code></pre>
        <pre tabindex="0" style="margin: 0"><code>{{ quickStartHtml }}</code></pre>
      </div>
      <p class="sc-tv-hint-note">
        Type at 1080p: screen titles Display 800, 52 to 80 px; shelf and group headings 26 to 28 px;
        item titles 30 to 32 px; secondary text 24 to 26 px; nothing below 19 px. Placeholder
        artwork on this page is rendered by <code>art()</code> from
        <code>@applied-entropy/tv</code>.
      </p>
    </section>

    <section class="sc-section" aria-labelledby="tv-stage">
      <h2 id="tv-stage">Stage, safe area and chrome</h2>
      <p>
        Design on a 1920 × 1080 stage and let <code>stage()</code> scale it whole into any window,
        letterboxed. It is always dark. Nothing focusable or written sits outside the 96 × 54 px
        safe area (the dashed line). Status (clock, network, user) is top right on every screen but
        video; the hint bar is bottom left and lists only keys that act on this screen.
      </p>
      <div class="sc-tv-stage-card">
        <div
          class="ae-tv-viewport sc-tv-frame"
          role="img"
          aria-label="TV 1080p stage with 5% safe area, header, status bar and hint bar"
        >
          <div class="ae-tv-stage" data-ae-tv-fit aria-hidden="true">
            <div class="ae-tv-waves" data-ae-tv-waves="static" />
            <div class="ae-tv-safe ae-tv-safe--show" />
            <div class="ae-tv-header">
              <img :src="brandAssets.markSmallReversed" alt="" />
              <b>Music Party</b>
            </div>
            <div class="ae-tv-status">
              <span class="ae-tv-status__time">21:40</span>
              <i class="ae-i ae-i-wifi" aria-hidden="true" />
              <span class="ae-tv-avatar">J</span>
            </div>
            <div class="ae-tv-hints">
              <span class="ae-tv-hint"><span class="ae-tv-key">OK</span>Open</span>
              <span class="ae-tv-hint"><span class="ae-tv-key">←→</span>Category</span>
              <span class="ae-tv-hint"><span class="ae-tv-key">↑↓</span>Item</span>
            </div>
          </div>
        </div>
      </div>
      <div class="sc-table-wrap" style="margin-top: var(--ae-space-4)">
        <table>
          <thead>
            <tr>
              <th scope="col">Class</th>
              <th scope="col">Does</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>.ae-tv-viewport</code></td>
              <td>
                Positioned parent the stage scales into. <code>--screen</code> fills the window.
              </td>
            </tr>
            <tr>
              <td><code>.ae-tv-stage</code></td>
              <td>
                The 1920 × 1080 canvas with Ink and dark tokens. Add <code>data-ae-tv-fit</code> for
                automatic scaling.
              </td>
            </tr>
            <tr>
              <td><code>.ae-tv-safe</code></td>
              <td>
                Safe area box; <code>--show</code> draws the dashed outline.
                <code>.ae-tv-region</code> is the same inset for content.
              </td>
            </tr>
            <tr>
              <td><code>.ae-tv-status</code></td>
              <td>
                Clock (<code>data-ae-tv-clock</code> keeps it current), network and user
                (<code>__time</code>, <code>__note</code>, <code>.ae-tv-avatar</code>).
              </td>
            </tr>
            <tr>
              <td><code>.ae-tv-hints</code></td>
              <td>
                Hint bar. Each <code>.ae-tv-hint</code> holds a 44 px outlined
                <code>.ae-tv-key</code> and label.
              </td>
            </tr>
            <tr>
              <td><code>.ae-tv-header</code></td>
              <td>Single-purpose app header: 48 px reversed flask and app name in Display 740.</td>
            </tr>
            <tr>
              <td><code>.ae-tv-title</code></td>
              <td>
                Screen title in Display 800, 72 px (<code>--sm</code> 52, <code>--md</code> 64,
                <code>--xl</code> 80).
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="sc-section" aria-labelledby="tv-waves">
      <h2 id="tv-waves">Waves</h2>
      <p>
        The hero ribbons stand in for the 3 px spectrum rule, which TV screens leave out. One 14 s
        loop at 1× swell with a gloss sweeping the front ribbon. They stay in a low band and never
        sit behind text: menus at base height, music 70 px lower, browse sunk to a strip, ambient 60
        px higher. Off during video; one still frame under reduced motion or with
        <code>data-ae-tv-waves="static"</code>.
      </p>
      <div class="sc-tv-pair">
        <div
          class="ae-tv-viewport sc-tv-frame"
          role="img"
          aria-label="Animated TV waves at base height for menus"
        >
          <div class="ae-tv-stage" data-ae-tv-fit aria-hidden="true">
            <div class="ae-tv-waves" data-ae-tv-waves />
            <div class="ae-tv-region" style="top: 160px">
              <div class="ae-tv-title ae-tv-title--md">Menus</div>
              <p class="ae-tv-lead">Base height, drifting on a 14 s loop.</p>
            </div>
          </div>
        </div>
        <div
          class="ae-tv-viewport sc-tv-frame"
          role="img"
          aria-label="Static TV waves sunk 190 pixels for browse screens"
        >
          <div class="ae-tv-stage" data-ae-tv-fit aria-hidden="true">
            <div class="ae-tv-waves" data-ae-tv-waves="static" data-ae-tv-lift="-190" />
            <div class="ae-tv-region" style="top: 160px">
              <div class="ae-tv-title ae-tv-title--md">Browse</div>
              <p class="ae-tv-lead">Sunk 190 px, a strip at the bottom edge.</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="sc-section" aria-labelledby="tv-focus">
      <h2 id="tv-focus">Focus and controls</h2>
      <p>
        Cyan Bright only, never scale or brightness alone. Lists and menus get a 4 px cyan line on
        the left edge with text 700 white and a cyan icon. Cards, posters, buttons and bars get a 4
        px cyan outline at a 6 px offset. Filled controls turn cyan with Ink icons.
      </p>
      <div class="sc-tv-stage-card">
        <div
          class="ae-tv-viewport sc-tv-frame"
          role="img"
          aria-label="TV focus treatments for list items, cards, buttons and filter chips"
        >
          <div class="ae-tv-stage" data-ae-tv-fit aria-hidden="true">
            <div class="ae-tv-region" style="top: 110px; width: 640px">
              <div class="ae-tv-heading">List item: cyan line</div>
              <div class="ae-tv-item is-focused">
                <i class="ae-i ae-i-player-play" />
                <div>
                  <div class="ae-tv-item__title">Now playing</div>
                  <div class="ae-tv-item__sub">Shuffle · Friday mix</div>
                </div>
              </div>
              <div class="ae-tv-item">
                <i class="ae-i ae-i-playlist" />
                <div><div class="ae-tv-item__title">Playlists</div></div>
              </div>
              <div class="ae-tv-item">
                <i class="ae-i ae-i-users" />
                <div><div class="ae-tv-item__title">Artists</div></div>
              </div>
            </div>
            <div class="ae-tv-region" style="top: 110px; left: 860px; width: 900px">
              <div class="ae-tv-heading">Card: cyan outline at 6 px</div>
              <div style="display: flex; gap: 56px; padding: 10px">
                <div class="ae-tv-card is-focused">
                  <div class="ae-tv-card__art"><i class="ae-i ae-i-music" /></div>
                  <div class="ae-tv-card__title">Midnight City</div>
                  <div class="ae-tv-card__sub">M83</div>
                </div>
                <div class="ae-tv-card">
                  <div class="ae-tv-card__art"><i class="ae-i ae-i-music" /></div>
                  <div class="ae-tv-card__title">Digital Love</div>
                  <div class="ae-tv-card__sub">Daft Punk</div>
                </div>
              </div>
            </div>
            <div class="ae-tv-region" style="top: 560px">
              <div class="ae-tv-heading">
                Buttons: filled turns cyan, ghost and square get the outline
              </div>
              <div class="ae-tv-actions" style="margin-top: 20px; padding: 10px">
                <span class="ae-tv-btn ae-tv-btn--primary is-focused">
                  <i class="ae-i ae-i-player-play" />Play
                </span>
                <span class="ae-tv-btn"><i class="ae-i ae-i-video" />Trailer</span>
                <span class="ae-tv-btn is-focused"><i class="ae-i ae-i-refresh" />From start</span>
                <span class="ae-tv-btn ae-tv-btn--square"><i class="ae-i ae-i-heart" /></span>
              </div>
            </div>
            <div class="ae-tv-region" style="top: 800px">
              <div class="ae-tv-heading">Filter chips</div>
              <div class="ae-tv-chips" style="padding: 6px">
                <span class="ae-tv-chip is-selected">All</span>
                <span class="ae-tv-chip is-focused">Recently added</span>
                <span class="ae-tv-chip">Unwatched</span>
                <span class="ae-tv-chip">In progress</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="sc-section" aria-labelledby="tv-crossbar">
      <h2 id="tv-crossbar">Cross bar</h2>
      <p>
        For apps with several sections. Category icons run along y 300, Tabler outline, 76 px
        focused and 56 px at 50% otherwise, label under the focused one only. The bar slides and the
        focus point stays at 27% width. Categories whose items have artwork add a preview on the
        right.
      </p>
      <div class="sc-tv-pair">
        <div class="ae-tv-viewport sc-tv-frame" role="img" aria-label="Classic TV cross bar layout">
          <div class="ae-tv-stage" data-ae-tv-fit aria-hidden="true">
            <div class="ae-tv-waves" data-ae-tv-waves="static" />
            <div class="ae-tv-xmb">
              <div class="ae-tv-cat" style="left: 270px">
                <i class="ae-i ae-i-photo" />
                <div class="ae-tv-cat__label">Photos</div>
              </div>
              <div class="ae-tv-cat is-current" style="left: 520px">
                <i class="ae-i ae-i-music" />
                <div class="ae-tv-cat__label">Music</div>
              </div>
              <div class="ae-tv-cat" style="left: 770px">
                <i class="ae-i ae-i-video" />
                <div class="ae-tv-cat__label">Video</div>
              </div>
              <div class="ae-tv-cat" style="left: 980px">
                <i class="ae-i ae-i-broadcast" />
                <div class="ae-tv-cat__label">Live</div>
              </div>
              <div class="ae-tv-xmb__items">
                <div class="ae-tv-item is-above" style="left: 474px; top: 160px">
                  <i class="ae-i ae-i-player-play" />
                  <div>
                    <div class="ae-tv-item__title">Now playing</div>
                    <div class="ae-tv-item__sub">Shuffle · Friday mix</div>
                  </div>
                </div>
                <div class="ae-tv-item is-focused" style="left: 474px; top: 420px">
                  <i class="ae-i ae-i-playlist" />
                  <div>
                    <div class="ae-tv-item__title">Playlists</div>
                    <div class="ae-tv-item__sub">24 playlists</div>
                  </div>
                </div>
                <div class="ae-tv-item" style="left: 474px; top: 536px">
                  <i class="ae-i ae-i-users" />
                  <div><div class="ae-tv-item__title">Artists</div></div>
                </div>
                <div class="ae-tv-item" style="left: 474px; top: 628px">
                  <i class="ae-i ae-i-disc" />
                  <div><div class="ae-tv-item__title">Albums</div></div>
                </div>
              </div>
            </div>
            <div class="ae-tv-status">
              <span class="ae-tv-status__time">21:40</span>
              <i class="ae-i ae-i-wifi" />
              <span class="ae-tv-avatar">J</span>
            </div>
          </div>
        </div>

        <div
          class="ae-tv-viewport sc-tv-frame"
          role="img"
          aria-label="TV cross bar layout with artwork preview on the right"
        >
          <div class="ae-tv-stage" data-ae-tv-fit aria-hidden="true">
            <div class="ae-tv-waves" data-ae-tv-waves="static" />
            <div class="ae-tv-xmb">
              <div class="ae-tv-cat" style="left: 270px">
                <i class="ae-i ae-i-music" />
                <div class="ae-tv-cat__label">Music</div>
              </div>
              <div class="ae-tv-cat is-current" style="left: 520px">
                <i class="ae-i ae-i-video" />
                <div class="ae-tv-cat__label">Video</div>
              </div>
              <div class="ae-tv-cat" style="left: 770px">
                <i class="ae-i ae-i-broadcast" />
                <div class="ae-tv-cat__label">Live</div>
              </div>
              <div class="ae-tv-xmb__items">
                <div class="ae-tv-item is-above" style="left: 474px; top: 160px">
                  <i class="ae-i ae-i-player-play" />
                  <div><div class="ae-tv-item__title">Continue watching</div></div>
                </div>
                <div class="ae-tv-item is-focused" style="left: 474px; top: 420px">
                  <i class="ae-i ae-i-movie" />
                  <div>
                    <div class="ae-tv-item__title">Films</div>
                    <div class="ae-tv-item__sub">286 films</div>
                  </div>
                </div>
                <div class="ae-tv-item" style="left: 474px; top: 536px">
                  <i class="ae-i ae-i-device-tv" />
                  <div><div class="ae-tv-item__title">Series</div></div>
                </div>
              </div>
              <div class="ae-tv-preview">
                <div class="ae-tv-preview__art" data-tv-art="11,624,351" />
                <div class="ae-tv-preview__title">Films</div>
                <div class="ae-tv-preview__meta">286 films</div>
              </div>
            </div>
            <div class="ae-tv-status">
              <span class="ae-tv-status__time">21:40</span>
              <i class="ae-i ae-i-wifi" />
              <span class="ae-tv-avatar">J</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="sc-section" aria-labelledby="tv-single">
      <h2 id="tv-single">Single-purpose shell, shelves and drawer</h2>
      <p>
        A one-job app drops the cross bar: the small reversed flask and app name sit top left,
        content follows, and Menu opens the options drawer (Settings, Profile, About, Exit). Drawers
        (600 px, right edge), toasts and the up-next card are floating layers taking the 1 px border
        and overlay shadow.
      </p>
      <div class="sc-tv-pair">
        <div
          class="ae-tv-viewport sc-tv-frame"
          role="img"
          aria-label="Single-purpose TV shell with header and horizontal shelves"
        >
          <div class="ae-tv-stage" data-ae-tv-fit aria-hidden="true">
            <div class="ae-tv-waves" data-ae-tv-waves="static" data-ae-tv-lift="-150" />
            <div class="ae-tv-header">
              <img :src="brandAssets.markSmallReversed" alt="" />
              <b>Music Party</b>
            </div>
            <div class="ae-tv-region" style="top: 160px">
              <div class="ae-tv-title ae-tv-title--md">Friday LAN party</div>
              <div class="ae-tv-muted" style="font-size: 26px; margin-top: 14px">
                Room K7Q2 · 38 guests · join at the bar QR code
              </div>
            </div>
            <div class="ae-tv-region" style="top: 290px">
              <div class="ae-tv-shelf">
                <div class="ae-tv-shelf__title">Up next</div>
                <div class="ae-tv-shelf__row">
                  <div class="ae-tv-card is-focused">
                    <div class="ae-tv-card__art"><i class="ae-i ae-i-music" /></div>
                    <div class="ae-tv-card__title">Midnight City</div>
                    <div class="ae-tv-card__sub">M83</div>
                  </div>
                  <div class="ae-tv-card">
                    <div class="ae-tv-card__art"><i class="ae-i ae-i-music" /></div>
                    <div class="ae-tv-card__title">Digital Love</div>
                    <div class="ae-tv-card__sub">Daft Punk</div>
                  </div>
                  <div class="ae-tv-card">
                    <div class="ae-tv-card__art"><i class="ae-i ae-i-music" /></div>
                    <div class="ae-tv-card__title">Intro</div>
                    <div class="ae-tv-card__sub">The xx</div>
                  </div>
                  <div class="ae-tv-card">
                    <div class="ae-tv-card__art"><i class="ae-i ae-i-music" /></div>
                    <div class="ae-tv-card__title">Teardrop</div>
                    <div class="ae-tv-card__sub">Massive Attack</div>
                  </div>
                </div>
              </div>
            </div>
            <div class="ae-tv-hints">
              <span class="ae-tv-hint"><span class="ae-tv-key">OK</span>Play</span>
              <span class="ae-tv-hint"><span class="ae-tv-key">Menu</span>Options</span>
              <span class="ae-tv-hint"><span class="ae-tv-key">Back</span>Exit</span>
            </div>
          </div>
        </div>

        <div
          class="ae-tv-viewport sc-tv-frame"
          role="img"
          aria-label="Single-purpose TV shell with options drawer and toast open"
        >
          <div class="ae-tv-stage" data-ae-tv-fit aria-hidden="true">
            <div class="ae-tv-waves" data-ae-tv-waves="static" data-ae-tv-lift="-150" />
            <div class="ae-tv-header">
              <img :src="brandAssets.markSmallReversed" alt="" />
              <b>Music Party</b>
            </div>
            <div class="ae-tv-drawer is-open">
              <div class="ae-tv-drawer__title">Options</div>
              <div class="ae-tv-item ae-tv-item--option is-focused">
                <i class="ae-i ae-i-settings" />
                <div><div class="ae-tv-item__title">Settings</div></div>
              </div>
              <div class="ae-tv-item ae-tv-item--option">
                <i class="ae-i ae-i-user-circle" />
                <div><div class="ae-tv-item__title">Profile</div></div>
              </div>
              <div class="ae-tv-item ae-tv-item--option">
                <i class="ae-i ae-i-info-circle" />
                <div><div class="ae-tv-item__title">About Music Party</div></div>
              </div>
              <div class="ae-tv-item ae-tv-item--option">
                <i class="ae-i ae-i-logout" />
                <div><div class="ae-tv-item__title">Exit</div></div>
              </div>
            </div>
            <div class="ae-tv-toast is-open">Plays Midnight City</div>
          </div>
        </div>
      </div>
    </section>

    <section class="sc-section" aria-labelledby="tv-grid">
      <h2 id="tv-grid">Poster grid, filter chips and A–Z rail</h2>
      <p>
        A library (Films, Albums) uses the 8-across poster grid at 176 × 264, title and year
        beneath, never on the art. A tick marks watched and a bar shows part-watched.
      </p>
      <div class="sc-tv-stage-card">
        <div
          class="ae-tv-viewport sc-tv-frame"
          role="img"
          aria-label="TV 8-column poster grid with filter chips and A-Z rail"
        >
          <div class="ae-tv-stage" data-ae-tv-fit aria-hidden="true">
            <div class="ae-tv-waves" data-ae-tv-waves="static" data-ae-tv-lift="-190" />
            <div class="ae-tv-pagehead">
              <span class="ae-tv-crumb">Video /</span>
              <div class="ae-tv-title ae-tv-title--sm">Films</div>
              <span class="ae-tv-count">286 films</span>
            </div>
            <div class="ae-tv-chips" style="position: absolute; left: 96px; top: 150px">
              <span class="ae-tv-chip is-selected">All</span>
              <span class="ae-tv-chip">Recently added</span>
              <span class="ae-tv-chip">Unwatched</span>
              <span class="ae-tv-chip">In progress</span>
              <span class="ae-tv-chip">Genres</span>
              <span class="ae-tv-chip">A–Z</span>
            </div>
            <div
              class="ae-tv-grid"
              style="position: absolute; left: 86px; top: 236px; width: 1660px; height: 740px"
            >
              <div class="ae-tv-grid__inner">
                <div
                  v-for="item in posterItems"
                  :key="item.seed"
                  class="ae-tv-poster"
                  :class="{ 'is-focused': 'focused' in item && item.focused }"
                >
                  <div class="ae-tv-poster__art" :data-tv-art="`${item.seed},176,264`">
                    <div v-if="'progress' in item && item.progress" class="ae-tv-progress">
                      <div :style="{ width: `${item.progress}%` }" />
                    </div>
                    <span v-if="'watched' in item && item.watched" class="ae-tv-tick">
                      <i class="ae-i ae-i-check" />
                    </span>
                  </div>
                  <div class="ae-tv-poster__title">{{ item.title }}</div>
                  <div class="ae-tv-poster__sub">{{ item.year }}</div>
                </div>
              </div>
            </div>
            <div class="ae-tv-rail" style="top: 250px; right: 96px">
              <span
                v-for="letter in railLetters"
                :key="letter"
                :class="{ 'is-focused': letter === 'J' }"
              >
                {{ letter }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="sc-section" aria-labelledby="tv-music">
      <h2 id="tv-music">Music</h2>
      <p>
        Cover left (520 px tile, 1 px border so dark art does not sink into Ink), title in Display
        800 68 px, artist and album, progress bar, transport controls with a 104 px white play disc,
        and Up next queue on the right. After 10 s idle it transitions to ambient mode above lifted
        waves.
      </p>
      <div class="sc-tv-pair">
        <div class="ae-tv-viewport sc-tv-frame" role="img" aria-label="TV music now playing screen">
          <div class="ae-tv-stage" data-ae-tv-fit aria-hidden="true">
            <div class="ae-tv-waves" data-ae-tv-waves="static" data-ae-tv-lift="-70" />
            <div class="ae-tv-header">
              <img :src="brandAssets.markSmallReversed" alt="" />
              <b>Music Party</b>
            </div>
            <div
              class="ae-tv-cover"
              style="position: absolute; left: 96px; top: 190px; width: 520px; height: 520px"
              data-tv-art="2,520,520"
            />
            <div style="position: absolute; left: 680px; top: 210px; width: 640px">
              <div class="ae-tv-now__title">Midnight Static</div>
              <div class="ae-tv-now__artist">Neon Harbour</div>
              <div class="ae-tv-now__album">Low Tide Lights · 2025</div>
              <div class="ae-tv-seek" style="margin-top: 56px">
                <div class="ae-tv-seek__track">
                  <div class="ae-tv-seek__fill" style="width: 30%" />
                </div>
                <div class="ae-tv-seek__times"><span>1:15</span><span>4:12</span></div>
              </div>
              <div class="ae-tv-transport" style="margin-top: 40px">
                <div class="ae-tv-ctl is-active"><i class="ae-i ae-i-arrows-shuffle" /></div>
                <div class="ae-tv-ctl"><i class="ae-i ae-i-player-skip-back" /></div>
                <div class="ae-tv-ctl ae-tv-ctl--play is-focused">
                  <i class="ae-i ae-i-player-pause" />
                </div>
                <div class="ae-tv-ctl"><i class="ae-i ae-i-player-skip-forward" /></div>
                <div class="ae-tv-ctl"><i class="ae-i ae-i-repeat" /></div>
              </div>
            </div>
            <div style="position: absolute; left: 1400px; top: 200px; width: 424px">
              <div class="ae-tv-heading">Up next</div>
              <div class="ae-tv-item ae-tv-item--media">
                <div class="ae-tv-item__thumb" data-tv-art="1,64,64" />
                <div class="ae-tv-item__text">
                  <div class="ae-tv-item__title">Copper Wires</div>
                  <div class="ae-tv-item__sub">The Packet Loss · added by Sam</div>
                </div>
              </div>
              <div class="ae-tv-item ae-tv-item--media">
                <div class="ae-tv-item__thumb" data-tv-art="3,64,64" />
                <div class="ae-tv-item__text">
                  <div class="ae-tv-item__title">Lantern Hours</div>
                  <div class="ae-tv-item__sub">Mira Vale · added by Priya</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          class="ae-tv-viewport sc-tv-frame"
          role="img"
          aria-label="TV music ambient idle state above lifted waves"
        >
          <div class="ae-tv-stage" data-ae-tv-fit aria-hidden="true">
            <div class="ae-tv-waves" data-ae-tv-waves="static" data-ae-tv-lift="60" />
            <div class="ae-tv-ambient" style="opacity: 1">
              <div class="ae-tv-cover ae-tv-ambient__cover" data-tv-art="2,160,160" />
              <div>
                <div class="ae-tv-ambient__title">Midnight Static</div>
                <div class="ae-tv-ambient__artist">Neon Harbour</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="sc-section" aria-labelledby="tv-video">
      <h2 id="tv-video">Video</h2>
      <p>
        The picture fills the screen. Controls fade in over top and bottom scrims only, with a
        focused seek bar, scrubbing thumbnail preview, subtitles and audio drawer, and credits
        up-next countdown card.
      </p>
      <div class="sc-tv-pair">
        <div
          class="ae-tv-viewport sc-tv-frame"
          role="img"
          aria-label="TV video player with OSD transport and seek bar"
        >
          <div class="ae-tv-stage" data-ae-tv-fit aria-hidden="true">
            <div class="ae-tv-picture" style="animation: none" data-tv-scene="ref-v1" />
            <div class="ae-tv-osd ae-tv-osd--transport is-visible">
              <div class="ae-tv-scrim ae-tv-scrim--top" />
              <div class="ae-tv-scrim ae-tv-scrim--bottom" />
              <div class="ae-tv-status">
                <span class="ae-tv-status__note">Ends at 22:31</span>
                <span class="ae-tv-status__time">21:40</span>
              </div>
              <div class="ae-tv-titleblock">
                <div class="ae-tv-titleblock__series">Signal Path · Series 2, episode 4</div>
                <div class="ae-tv-titleblock__title">The Long Tail</div>
                <div class="ae-tv-titleblock__sub">
                  <span class="ae-tv-badge">4K</span>
                  <span class="ae-tv-badge">HDR</span>
                  <span class="ae-tv-badge">5.1</span>
                  Subtitles: English
                </div>
              </div>
              <div class="ae-tv-osd__bar">
                <div class="ae-tv-seek ae-tv-seek--video is-focused">
                  <div class="ae-tv-seek__track">
                    <div class="ae-tv-seek__buffer" style="width: 36%" />
                    <div class="ae-tv-seek__fill" style="width: 28%" />
                    <div class="ae-tv-seek__chapter" style="left: 18%" />
                    <div class="ae-tv-seek__chapter" style="left: 41%" />
                    <div class="ae-tv-seek__chapter" style="left: 66%" />
                  </div>
                  <div class="ae-tv-seek__times"><span>12:42</span><span>-31:29</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          class="ae-tv-viewport sc-tv-frame"
          role="img"
          aria-label="TV video player credits up-next countdown card"
        >
          <div class="ae-tv-stage" data-ae-tv-fit aria-hidden="true">
            <div class="ae-tv-picture" style="animation: none" data-tv-scene="ref-v2" />
            <div class="ae-tv-upnext">
              <div class="ae-tv-upnext__img">
                <div style="height: 100%" data-tv-scene="ref-v3" data-tv-shift="240" />
                <div class="ae-tv-upnext__count" style="width: 60%" />
              </div>
              <div class="ae-tv-upnext__body">
                <div class="ae-tv-upnext__label">Next episode in <b>4</b></div>
                <div class="ae-tv-upnext__title">Episode 5 · Dead Air</div>
                <span class="ae-tv-btn ae-tv-btn--primary ae-tv-btn--sm is-focused">
                  <i class="ae-i ae-i-player-play" />Play now
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="sc-section" aria-labelledby="tv-signin">
      <h2 id="tv-signin">Sign-in</h2>
      <p>
        OAuth 2.0 device authorisation (RFC 8628), split layout. Short URL and 8-character code from
        <code>BCDFGHJKLMNPQRSTVWXZ</code> on the left; 480 px QR code on a white tile on the right.
        No passwords and no on-screen keyboard.
      </p>
      <div class="sc-tv-pair">
        <div
          class="ae-tv-viewport sc-tv-frame"
          role="img"
          aria-label="TV device code sign-in screen with QR code"
        >
          <div class="ae-tv-stage" data-ae-tv-fit aria-hidden="true">
            <div class="ae-tv-waves" data-ae-tv-waves="static" />
            <div class="ae-tv-header">
              <img :src="brandAssets.markSmallReversed" alt="" />
              <b>Music Party</b>
            </div>
            <div class="ae-tv-signin">
              <div class="ae-tv-title">Sign in</div>
              <p class="ae-tv-lead">Use your phone or computer. No typing on the TV.</p>
              <div class="ae-tv-step">
                <div class="ae-tv-step__num">1</div>
                <div class="ae-tv-step__what">
                  Go to<span class="ae-tv-url">appliedentropy.dev/tv</span>
                </div>
              </div>
              <div class="ae-tv-step">
                <div class="ae-tv-step__num">2</div>
                <div class="ae-tv-step__what">
                  Enter this code<br />
                  <span class="ae-tv-code is-focused">
                    <span>C</span><span>M</span><span>D</span><span>D</span>
                    <i />
                    <span>B</span><span>W</span><span>V</span><span>K</span>
                  </span>
                </div>
              </div>
              <div class="ae-tv-wait">
                <span class="ae-tv-dot" />
                <span>Waiting for you to approve · code changes in <b>14:59</b></span>
              </div>
            </div>
            <div class="ae-tv-signin__aside">
              <div class="ae-tv-qr">
                <svg viewBox="0 0 29 29" shape-rendering="crispEdges" data-tv-qr="CMDDBWVK" />
              </div>
              <div class="ae-tv-qr__caption">Or scan to open it with the code filled in</div>
            </div>
          </div>
        </div>

        <div
          class="ae-tv-viewport sc-tv-frame"
          role="img"
          aria-label="TV sign-in expired code outcome screen"
        >
          <div class="ae-tv-stage" data-ae-tv-fit aria-hidden="true">
            <div class="ae-tv-waves" data-ae-tv-waves="static" />
            <div class="ae-tv-header">
              <img :src="brandAssets.markSmallReversed" alt="" />
              <b>Music Party</b>
            </div>
            <div class="ae-tv-outcome">
              <i style="color: var(--ae-warning)" class="ae-i ae-i-clock" />
              <div class="ae-tv-title">That code ran out</div>
              <p class="ae-tv-lead">Codes last 15 minutes. Get a new one and try again.</p>
              <span class="ae-tv-btn ae-tv-btn--primary ae-tv-btn--lg is-focused">
                <i class="ae-i ae-i-refresh" />Get a new code
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="sc-section" aria-labelledby="tv-browse">
      <h2 id="tv-browse">Browse hero and details</h2>
      <p>
        Curated pages use hero + shelves with the focused item's backdrop fading left and down into
        Ink so text always sits on Ink. Details pages pair the backdrop with metadata, four lines of
        synopsis, a resume bar and primary Resume or Play action.
      </p>
      <div class="sc-tv-pair">
        <div class="ae-tv-viewport sc-tv-frame" role="img" aria-label="TV browse hero with shelves">
          <div class="ae-tv-stage" data-ae-tv-fit aria-hidden="true">
            <div class="ae-tv-waves" data-ae-tv-waves="static" data-ae-tv-lift="-190" />
            <div class="ae-tv-backdrop" data-tv-art="4,1240,700" />
            <div class="ae-tv-pagehead">
              <span class="ae-tv-crumb">Video /</span>
              <div class="ae-tv-title ae-tv-title--sm">Overview</div>
            </div>
            <div class="ae-tv-hero__body">
              <div class="ae-tv-hero__title">Dead Reckoning</div>
              <div class="ae-tv-meta">
                <span>2013</span><span>·</span><span>1 h 49 min</span>
                <span class="ae-tv-badge">12</span>
              </div>
              <p class="ae-tv-synopsis">
                A lighthouse keeper's logbook starts writing back. Two rival crews race to wire a
                town before the storm cuts it off.
              </p>
            </div>
            <div class="ae-tv-shelves" style="top: 526px; height: 440px">
              <div class="ae-tv-shelf">
                <div class="ae-tv-shelf__title">Continue watching</div>
                <div class="ae-tv-shelf__row">
                  <div class="ae-tv-card is-focused">
                    <div class="ae-tv-card__art"><i class="ae-i ae-i-movie" /></div>
                    <div class="ae-tv-card__title">Dead Reckoning</div>
                  </div>
                  <div class="ae-tv-card">
                    <div class="ae-tv-card__art"><i class="ae-i ae-i-movie" /></div>
                    <div class="ae-tv-card__title">Keepalive</div>
                  </div>
                  <div class="ae-tv-card">
                    <div class="ae-tv-card__art"><i class="ae-i ae-i-movie" /></div>
                    <div class="ae-tv-card__title">Red Shift</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          class="ae-tv-viewport sc-tv-frame"
          role="img"
          aria-label="TV item details view with resume bar and actions"
        >
          <div class="ae-tv-stage" data-ae-tv-fit aria-hidden="true">
            <div class="ae-tv-details">
              <div class="ae-tv-backdrop" data-tv-art="4,1100,1080" />
              <div class="ae-tv-details__body">
                <span class="ae-tv-crumb">Video / Films</span>
                <div class="ae-tv-title ae-tv-title--xl">Dead Reckoning</div>
                <div class="ae-tv-meta">
                  <span>2013</span><span>·</span><span>1 h 49 min</span>
                  <span class="ae-tv-badge">12</span>
                </div>
                <p class="ae-tv-synopsis ae-tv-synopsis--4">
                  A lighthouse keeper's logbook starts writing back. Two rival crews race to wire a
                  town before the storm cuts it off.
                </p>
                <div class="ae-tv-details__genres">Sci-fi · Drama</div>
                <div class="ae-tv-resume">
                  <div class="ae-tv-bar"><div style="width: 55%" /></div>
                  49 min left
                </div>
                <div class="ae-tv-actions">
                  <span class="ae-tv-btn ae-tv-btn--primary is-focused">
                    <i class="ae-i ae-i-player-play" />Resume
                  </span>
                  <span class="ae-tv-btn"><i class="ae-i ae-i-refresh" />From start</span>
                  <span class="ae-tv-btn"><i class="ae-i ae-i-video" />Trailer</span>
                  <span class="ae-tv-btn ae-tv-btn--square"><i class="ae-i ae-i-heart" /></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="sc-section" aria-labelledby="tv-examples">
      <h2 id="tv-examples">Interactive TV screen examples</h2>
      <p>
        Five full-screen interactive examples powered by <code>@applied-entropy/tv</code>. Use the
        arrow keys, Enter (OK), Escape (Back) and M (Menu), or the on-screen controls.
      </p>
      <ul class="sc-catalogue">
        <li v-for="example in tvExampleLinks" :key="example.slug">
          <a class="sc-catalogue__card" :href="`#/examples/${example.slug}`">
            <div class="sc-catalogue__head">
              <span class="sc-catalogue__title">{{ example.title }}</span>
              <span class="sc-badge sc-badge--success">Live</span>
            </div>
            <p class="sc-catalogue__summary">{{ example.summary }}</p>
          </a>
        </li>
      </ul>
    </section>
  </article>
</template>
