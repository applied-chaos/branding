# Tauri (v2)

Use `css/applied-entropy.css` unchanged in the web view. `tauri.conf.json` is a `windows` snippet to merge into your config.

- `titleBarStyle: "Overlay"` and `hiddenTitle` are macOS-only: content runs under the native title bar with real traffic lights. On Windows and Linux the native frame stays (`decorations: true`); do not draw custom window buttons.
- Top-edge 3px rule, toolbar drag region, and sidebar: as in `../electron/README.md` (use `data-tauri-drag-region` on the toolbar row). On macOS leave about 78px clear for the window buttons.
- About: the hidden `about` window (320px, not resizable); show it from the menu handler. Reuse `../electron/about.html`, filling name and version from `getName()` / `getVersion()` in `@tauri-apps/api/app`.
- Menu (Rust, `tauri::menu`): macOS app menu in order About, Check for Updates…, Settings… (Cmd+,), Hide, Quit via `Submenu` + `MenuItem`; Help has "<App> Help" and "Applied Entropy". Windows: no menu bar, put Settings, Check for updates, About, Exit behind an overflow button in the title band. Linux: Preferences, Keyboard Shortcuts, About; Quit is Ctrl+Q only.
- Tray menu: Open, Settings, Quit; use `assets/tray-template.svg` as a template image on macOS.
