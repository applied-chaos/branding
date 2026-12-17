<script setup lang="ts">
import { ref } from "vue";
import { brandAssets } from "../lib/brandAssets.js";

type DesktopOs = "mac" | "win" | "linux";
type PhoneOs = "ios" | "android";

const desktopOs = ref<DesktopOs>("mac");
const phoneOs = ref<PhoneOs>("ios");

const desktopOptions: readonly { value: DesktopOs; label: string }[] = [
  { value: "mac", label: "macOS" },
  { value: "win", label: "Windows 11" },
  { value: "linux", label: "Linux (GNOME)" },
];

const phoneOptions: readonly { value: PhoneOs; label: string }[] = [
  { value: "ios", label: "iPhone" },
  { value: "android", label: "Android" },
];

const desktopOsLabel: Record<DesktopOs, string> = {
  mac: "macOS (traffic-light controls, left)",
  win: "Windows 11 (caption buttons, right)",
  linux: "Linux GNOME (AdwHeaderBar, right)",
};

const starterKits = [
  {
    toolkit: "SwiftUI",
    platforms: "macOS, iOS",
    folder: "platforms/swiftui/",
    contents: "Dynamic colours, Font helpers, SpectrumRule, SidebarBrand, AboutView, scene snippet",
  },
  {
    toolkit: "WinUI",
    platforms: "Windows",
    folder: "platforms/winui/",
    contents:
      "Light/Dark ResourceDictionary, accent override, fonts, spectrum brush, title bar snippet",
  },
  {
    toolkit: "GTK / libadwaita",
    platforms: "Linux",
    folder: "platforms/gtk/",
    contents: "libadwaita light and dark CSS, fonts, .ae-spectrum-rule, About note",
  },
  {
    toolkit: "Jetpack Compose",
    platforms: "Android",
    folder: "platforms/compose/",
    contents: "Material 3 colour schemes, Typography, SpectrumRule, AboutScreen",
  },
  {
    toolkit: "Electron",
    platforms: "macOS, Windows, Linux",
    folder: "platforms/electron/",
    contents: "main.js frameless/overlay windows, standard menus, about.html using Core Styles",
  },
  {
    toolkit: "Tauri",
    platforms: "macOS, Windows, Linux",
    folder: "platforms/tauri/",
    contents: "Window config, standard menus, tray notes and Core Styles integration",
  },
];

const fontInstallRows = [
  {
    platform: "macOS",
    how: "Copy TTFs from brand/fonts/ into app Resources and set ATSApplicationFontsPath in Info.plist.",
  },
  {
    platform: "iOS",
    how: "Add TTFs to the target and list each file under UIAppFonts in Info.plist.",
  },
  {
    platform: "WinUI",
    how: "Add to Fonts/ as Content and reference ms-appx:///Fonts/<file>.ttf#Red Hat Text.",
  },
  {
    platform: "GTK",
    how: "Ship in Flatpak (/app/share/fonts) or install to ~/.local/share/fonts and run fc-cache.",
  },
  {
    platform: "Android",
    how: "Rename to snake_case in res/font/ and reference via R.font.*.",
  },
  {
    platform: "Electron, Tauri",
    how: "Bundled automatically via @applied-entropy/styles/fonts.css (.woff2).",
  },
];
</script>

<template>
  <div
    class="ae-container sc-page-wrap"
    data-platform-root
    :data-os="desktopOs"
    :data-phone="phoneOs"
  >
    <header class="sc-page-intro">
      <h1>Platform Kits</h1>
      <p class="ae-lead">
        The OS owns the frame; the brand owns the content. Window buttons, menu bars, native alerts
        and file pickers stay native in the system font, while everything inside uses Red Hat type,
        Applied Entropy semantic tokens and the 3px spectrum rule.
      </p>
    </header>

    <div class="sc-platform-bar">
      <div class="sc-platform-bar__group">
        <span id="pk-desktop-label" class="sc-platform-bar__label">Desktop</span>
        <div class="sc-segmented" role="group" aria-labelledby="pk-desktop-label">
          <button
            v-for="opt in desktopOptions"
            :key="opt.value"
            type="button"
            class="sc-segmented__btn"
            :data-os-option="opt.value"
            :aria-pressed="desktopOs === opt.value ? 'true' : 'false'"
            @click="desktopOs = opt.value"
          >
            {{ opt.label }}
          </button>
        </div>
      </div>

      <div class="sc-platform-bar__group">
        <span id="pk-phone-label" class="sc-platform-bar__label">Phone</span>
        <div class="sc-segmented" role="group" aria-labelledby="pk-phone-label">
          <button
            v-for="opt in phoneOptions"
            :key="opt.value"
            type="button"
            class="sc-segmented__btn"
            :data-phone-option="opt.value"
            :aria-pressed="phoneOs === opt.value ? 'true' : 'false'"
            @click="phoneOs = opt.value"
          >
            {{ opt.label }}
          </button>
        </div>
      </div>
    </div>

    <section class="sc-section" aria-labelledby="pk-window">
      <h2 id="pk-window">Desktop window</h2>
      <p>
        Content runs under a transparent title bar. The 3px spectrum rule crosses the very top edge,
        the toolbar sits in the title band clear of the OS window buttons, and the sidebar starts
        with the small flask (22px) and the app name.
      </p>

      <figure class="sc-figure">
        <div
          class="sc-os-stage"
          role="img"
          tabindex="0"
          :aria-label="`Trainboard desktop window mockup for ${desktopOsLabel[desktopOs]}`"
        >
          <div class="sc-os-window" aria-hidden="true">
            <div class="ae-spectrum-rule" />
            <div class="sc-os-window__chrome">
              <div v-if="desktopOs === 'mac'" class="ae-cluster" style="gap: 7px">
                <span class="sc-browser__dot" />
                <span class="sc-browser__dot sc-browser__dot--amber" />
                <span class="sc-browser__dot sc-browser__dot--green" />
              </div>
              <span style="font-weight: 600">Departures · {{ desktopOsLabel[desktopOs] }}</span>
              <span v-if="desktopOs !== 'mac'" class="ae-muted">
                {{ desktopOs === "win" ? "− □ ×" : "− ×" }}
              </span>
            </div>
            <div class="sc-os-window__body">
              <div class="sc-os-window__sidebar">
                <div class="sc-os-window__brand">
                  <img
                    class="ae-logo--light"
                    :src="brandAssets.markSmall"
                    alt=""
                    width="20"
                    height="24"
                  />
                  <img
                    class="ae-logo--dark"
                    :src="brandAssets.markSmallReversed"
                    alt=""
                    width="20"
                    height="24"
                  />
                  <span>Trainboard</span>
                </div>
                <span class="sc-os-window__nav-item sc-os-window__nav-item--current">
                  <i class="ae-i ae-i-clock ae-i--sm" /> London Bridge
                </span>
                <span class="sc-os-window__nav-item">
                  <i class="ae-i ae-i-clock ae-i--sm" /> Brighton
                </span>
                <span class="sc-os-window__nav-item">
                  <i class="ae-i ae-i-bookmark ae-i--sm" /> Commute home
                </span>
              </div>
              <div class="sc-os-window__content">
                <div class="ae-row" style="margin-bottom: var(--ae-space-3)">
                  <strong>London Bridge</strong>
                  <span class="ae-muted" style="font-size: var(--ae-text-caption)">
                    Updated 14:32
                  </span>
                </div>
                <div class="sc-table-wrap" style="margin: 0">
                  <table>
                    <thead>
                      <tr>
                        <th scope="col">Due</th>
                        <th scope="col">Destination</th>
                        <th scope="col">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>14:36</td>
                        <td>Brighton</td>
                        <td>
                          <span class="ae-badge ae-badge--success ae-badge--dot">On time</span>
                        </td>
                      </tr>
                      <tr>
                        <td>14:41</td>
                        <td>Horsham</td>
                        <td>
                          <span class="ae-badge ae-badge--warning ae-badge--dot">Exp 14:47</span>
                        </td>
                      </tr>
                      <tr>
                        <td>14:48</td>
                        <td>East Grinstead</td>
                        <td>
                          <span class="ae-badge ae-badge--success ae-badge--dot">On time</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
        <figcaption>
          Window controls, menu bar and taskbar belong to the OS. Everything inside uses Applied
          Entropy tokens and Red Hat type.
        </figcaption>
      </figure>

      <div class="sc-dd-grid">
        <div>
          <h3>Do</h3>
          <ul>
            <li>Use the OS's own window buttons, menu bar and taskbar.</li>
            <li>Mark the current sidebar item with a 2px cyan line, 600 weight and cyan icon.</li>
            <li>
              Follow the system light or dark setting and map it to <code>--ae-*</code> tokens.
            </li>
          </ul>
        </div>
        <div>
          <h3>Don't</h3>
          <ul>
            <li>Draw custom window buttons, a fake menu bar or an ink title bar.</li>
            <li>Tint the current sidebar item or put the spectrum behind text.</li>
            <li>Rebuild native controls in a native toolkit; set Signal Cyan as the accent.</li>
          </ul>
        </div>
      </div>
    </section>

    <section class="sc-section" aria-labelledby="pk-phone">
      <h2 id="pk-phone">Phone and About window</h2>
      <p>
        On phones, the 3px spectrum rule runs along the top edge above the status bar, with no flask
        inside the app (the app icon carries the mark). The About window uses an Ink band in both
        themes holding the reversed flask (64px), app name (Display 740, 24px), version in tabular
        figures, and the 3px spectrum rule beneath.
      </p>

      <div class="ae-grid--2" style="margin-top: var(--ae-space-5)">
        <figure class="sc-figure">
          <div
            class="sc-os-stage"
            role="img"
            :aria-label="`Phone layout preview for ${phoneOs === 'ios' ? 'iPhone' : 'Android'}`"
          >
            <div
              class="sc-phone-frame"
              :class="{ 'sc-phone-frame--android': phoneOs === 'android' }"
              aria-hidden="true"
            >
              <div class="sc-phone-screen">
                <div class="ae-spectrum-rule" />
                <div class="sc-phone-status">
                  <span>14:32</span>
                  <span>{{ phoneOs === "ios" ? "iPhone · 5G" : "Android · Wi-Fi" }}</span>
                </div>
                <div class="sc-phone-content">
                  <div class="sc-phone-title">London Bridge</div>
                  <p class="ae-muted" style="font-size: var(--ae-text-micro); margin-bottom: 10px">
                    Departures, updated 14:32
                  </p>
                  <div class="ae-card" style="padding: 10px; font-size: var(--ae-text-caption)">
                    <div class="ae-row">
                      <strong>14:36 Brighton</strong>
                      <span class="ae-badge ae-badge--success">On time</span>
                    </div>
                    <hr style="margin: 8px 0" />
                    <div class="ae-row">
                      <strong>14:41 Horsham</strong>
                      <span class="ae-badge ae-badge--warning">Exp 14:47</span>
                    </div>
                  </div>
                </div>
                <div class="sc-phone-tabs">
                  <span class="sc-phone-tabs__item--on">Board</span>
                  <span>Stations</span>
                  <span>Saved</span>
                  <span>Settings</span>
                </div>
              </div>
            </div>
          </div>
          <figcaption>
            <strong>{{ phoneOs === "ios" ? "iPhone" : "Android" }}</strong>: system tab bar on
            Panel, selected item in link colour.
          </figcaption>
        </figure>

        <figure class="sc-figure">
          <div
            class="sc-os-stage"
            role="img"
            aria-label="About window composition with always-ink header band, reversed flask, spectrum rule and links"
          >
            <div class="sc-os-window sc-os-window--about" aria-hidden="true">
              <div class="ae-spectrum-rule" />
              <div class="sc-about-band">
                <img :src="brandAssets.markReversed" alt="" width="64" height="64" />
                <strong>Trainboard</strong>
                <small>Version 1.4.0 (212)</small>
              </div>
              <div class="ae-spectrum-rule" />
              <div class="sc-about-body">
                <p style="margin-bottom: 10px">Live departures for the stations you use.</p>
                <p class="ae-muted" style="margin: 0">
                  An Applied Entropy project<br />
                  MIT licence · Source
                </p>
              </div>
            </div>
          </div>
          <figcaption>
            <strong>About window</strong>: 320px wide, always-Ink band, never stock macOS panel or
            <code>AdwAboutDialog</code>.
          </figcaption>
        </figure>
      </div>
    </section>

    <section class="sc-section" aria-labelledby="pk-icons">
      <h2 id="pk-icons">App icons and tray icons</h2>
      <p>
        Each app receives its own icon on the shared plate
        (<code>brand/assets/app-icon-plate.svg</code>): a Slate-to-Ink squircle, the flask's three
        spectrum layers across the bottom third, and one white Tabler outline glyph generated via
        <code>brand/tools/build_app_icons.py</code>.
      </p>

      <div class="ae-stack" style="margin-top: var(--ae-space-5)">
        <figure class="sc-figure">
          <div class="sc-os-stage">
            <div class="sc-dock-icons">
              <figure>
                <img
                  :src="brandAssets.appIcons.hd60s"
                  alt="HD60 S app icon"
                  width="112"
                  height="112"
                />
                <span>HD60 S</span>
              </figure>
              <figure>
                <img
                  :src="brandAssets.appIcons.musicparty"
                  alt="Music Party app icon"
                  width="112"
                  height="112"
                />
                <span>Music Party</span>
              </figure>
              <figure>
                <img
                  :src="brandAssets.appIcons.trainboard"
                  alt="Trainboard app icon"
                  width="112"
                  height="112"
                />
                <span>Trainboard</span>
              </figure>
            </div>
          </div>
          <figcaption>
            Per-app icons on the shared plate. Never reuse the studio <code>app-icon.svg</code> for
            an individual application.
          </figcaption>
        </figure>

        <figure class="sc-figure">
          <div class="sc-os-stage">
            <div class="sc-tray-bars">
              <div class="sc-tray-bar sc-tray-bar--light">
                <span class="sc-tray-bar__tag">macOS light: template, mono</span>
                <img :src="brandAssets.trayTemplate" alt="" width="18" height="18" />
                <span>Sun 14:32</span>
              </div>
              <div class="sc-tray-bar sc-tray-bar--dark">
                <span class="sc-tray-bar__tag">macOS dark &amp; GNOME: template, mono</span>
                <img
                  class="sc-invert"
                  :src="brandAssets.trayTemplate"
                  alt=""
                  width="18"
                  height="18"
                />
                <span>14:32</span>
              </div>
              <div class="sc-tray-bar sc-tray-bar--dark">
                <span class="sc-tray-bar__tag"
                  >Windows &amp; KDE trays: full-colour small mark</span
                >
                <img :src="brandAssets.markSmallReversed" alt="" width="18" height="18" />
                <span>14:32</span>
              </div>
            </div>
          </div>
          <figcaption>
            Use <code>brand/assets/tray-template.svg</code> for monochrome templates and
            <code>mark-small.svg</code> / <code>mark-small-reversed.svg</code> where colour is
            permitted.
          </figcaption>
        </figure>
      </div>
    </section>

    <section class="sc-section" aria-labelledby="pk-kits">
      <h2 id="pk-kits">Starter kits</h2>
      <p>
        Minimal copy-in theme starters in <code>platforms/</code> carrying tokens, typography, the
        spectrum rule, sidebar branding, and About views.
      </p>

      <div class="sc-table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Toolkit</th>
              <th scope="col">Platforms</th>
              <th scope="col">Folder</th>
              <th scope="col">Contents</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="kit in starterKits" :key="kit.toolkit">
              <td>
                <strong>{{ kit.toolkit }}</strong>
              </td>
              <td>{{ kit.platforms }}</td>
              <td>
                <code class="sc-nowrap">{{ kit.folder }}</code>
              </td>
              <td>{{ kit.contents }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3>Installing the fonts</h3>
      <p>
        Canonical Red Hat Display, Text and Mono variable <code>.ttf</code> files live in
        <code>brand/fonts/</code> (OFL).
      </p>
      <div class="sc-table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Platform</th>
              <th scope="col">How to bundle</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in fontInstallRows" :key="row.platform">
              <td>
                <strong>{{ row.platform }}</strong>
              </td>
              <td>{{ row.how }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="sc-section" aria-labelledby="pk-specialist">
      <h2 id="pk-specialist">TV (10-foot) and Broadcast</h2>
      <p>
        Television interfaces and OBS/NodeCG stream graphics remain separate specialist packages in
        this workspace rather than part of the public web UI root entrypoints.
      </p>
      <div class="ae-grid--2" style="margin-top: var(--ae-space-4)">
        <div class="ae-card">
          <div class="ae-card__body">
            <h3>TV (10-foot)</h3>
            <p class="ae-muted">
              Always-dark 1920 × 1080 scaled stage, 96 × 54 safe area, spatial remote focus,
              drifting waves, cross bar, shelves, music, video and device-code sign-in.
            </p>
            <p style="margin: 0 0 var(--ae-space-3); font-size: var(--ae-text-small)">
              Workspace package: <code>@applied-entropy/tv</code> (<code>packages/tv</code>) ·
              Native kits: <code>platforms/compose-tv/</code>, <code>platforms/tv-web/</code>
            </p>
            <div class="ae-cluster">
              <a class="ae-btn ae-btn--primary ae-btn--sm" href="#/components/tv">
                TV (10-foot) reference
              </a>
              <a class="ae-btn ae-btn--ghost ae-btn--sm" href="#/examples/tv-menu"
                >TV screen examples</a
              >
            </div>
          </div>
        </div>

        <div class="ae-card">
          <div class="ae-card__body">
            <h3>Broadcast</h3>
            <p class="ae-muted">
              Passive 1920 × 1080 stream graphics layered over TV primitives: title cards,
              schedules, holding frames, lower thirds and end credits driven by a NodeCG dashboard.
            </p>
            <p style="margin: 0; font-size: var(--ae-text-small)">
              Workspace package:
              <code>@applied-entropy/broadcast</code> (<code>packages/broadcast</code>)
            </p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
