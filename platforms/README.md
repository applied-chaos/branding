# Platform Kits

Minimal copy-in starter themes for the application branding in `../DESIGN.md` ("Applications (desktop and mobile)"): tokens plus the signature pieces (spectrum rule, sidebar brand, About), not component libraries.

TV (10-foot) rules live in `../DESIGN.md` "TV (10-foot)"; `electron/` and `tauri/` also carry kiosk notes.

**Tokens come from `@applied-entropy/styles` (`packages/styles/src/tokens.css`); update the Platform Kits when tokens change.**

| Kit | Contains | Status |
|---|---|---|
| `swiftui/` | Dynamic colours, Font helpers, `SpectrumRule`, `SidebarBrand`, `AboutView`, scene snippet | macOS typechecked |
| `winui/` | Light/Dark ResourceDictionary, accent override, fonts, spectrum brush, title bar snippet | XML checked |
| `gtk/` | libadwaita light and dark CSS, fonts, `.ae-spectrum-rule`, About note | Not run |
| `compose/` | Material 3 schemes, Typography, `SpectrumRule`, `AboutScreen` | Not compiled |
| `compose-tv/` | Compose for TV (tv-material) always-dark scheme, TV type, focus ring and edge line, `SafeArea`, `HintBar`, `StatusCluster`, `AppHeader`, `Waves`; banner notes | Not compiled |
| `tv-web/` | Packaging notes for Android TV WebView, webOS, Tizen (viewport, Back and media keys) | Notes only, untested on devices |
| `electron/` | `main.js` windows and menu, `about.html` | `node --check` |
| `tauri/` | Window config, menu and About notes | JSON parsed |

## Installing the fonts

Red Hat Display, Text and Mono variable fonts live in `brand/fonts/` (OFL).

| Platform | How |
|---|---|
| macOS | Copy TTFs into the app bundle's Resources; set `ATSApplicationFontsPath` in Info.plist to that folder (or register with `CTFontManagerRegisterFontsForURL`). |
| iOS | Add TTFs to the target; list each file under `UIAppFonts` in Info.plist. |
| WinUI | Add to `Fonts/` as Content; reference `ms-appx:///Fonts/<file>.ttf#Red Hat Text`. |
| GTK | Ship in the Flatpak (`/app/share/fonts`) or install to `~/.local/share/fonts`; `fc-cache`. Or add the file at startup via fontconfig. |
| Android | Rename to snake_case in `res/font/` and reference `R.font.*`. |
| Electron, Tauri | Bundled via the stylesheet's `@font-face`. |
